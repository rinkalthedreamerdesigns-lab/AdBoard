import crypto from 'node:crypto'
import { Router } from 'express'
import multer from 'multer'
import rateLimit from 'express-rate-limit'
import { config, services } from '../config.js'
import { db, ensureProfile, json } from '../db.js'
import { HttpError, wrap } from '../errors.js'
import { clearSession } from '../session.js'
import { looksLikeImage, normaliseImage, readFile, removeFile, removeSessionFiles, saveFile, filePath } from '../storage.js'
import { cleanOverrides, cleanPreferences, effectiveProfile, loadState } from '../profile.js'
import { analysePhoto, modelLabel, recommend } from '../ai/stylist.js'
import { checkTryOn, downloadResult, startTryOn } from '../ai/fashn.js'
import { CATEGORIES, OCCASIONS, OPTIONS } from '../ai/schemas.js'
import { CATALOGUE, isProduct } from '../catalogue.js'

export const api = Router()

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: config.maxUploadBytes, files: 1 } })
// AI calls cost money: keep them to a sensible number per browser.
const aiLimit = rateLimit({ windowMs: 10 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, keyGenerator: (req) => req.sessionId, message: { error: 'Too many AI requests. Wait a few minutes and try again.' } })

async function imageFromUpload(file) {
  if (!file) throw new HttpError(400, 'No image was received. Choose a JPG, PNG or WebP file.')
  if (!looksLikeImage(file.buffer)) throw new HttpError(415, 'That file is not a supported image. Use a JPG, PNG or WebP photo.')
  try {
    return await normaliseImage(file.buffer)
  } catch {
    throw new HttpError(415, 'That image could not be read. Try saving it again as a JPG.')
  }
}

const state = (req) => ({ services: services(), ...loadState(req.sessionId) })

api.get('/me', (req, res) => {
  res.json({ ...state(req), options: OPTIONS, categories: CATEGORIES, occasions: OCCASIONS, catalogue: CATALOGUE, ttlHours: config.ttlHours })
})

// ---- Photo ---------------------------------------------------------------

api.post('/photo', upload.single('photo'), wrap(async (req, res) => {
  if (req.body.consent !== 'true') throw new HttpError(400, 'Tick the consent box before uploading a photo.')
  const jpeg = await imageFromUpload(req.file)
  const old = db.prepare('SELECT file FROM photos WHERE session_id = ?').get(req.sessionId)
  const file = saveFile(req.sessionId, jpeg)
  db.prepare('INSERT OR REPLACE INTO photos (session_id, id, file, created_at) VALUES (?, ?, ?, ?)').run(req.sessionId, crypto.randomUUID(), file, Date.now())
  if (old) removeFile(req.sessionId, old.file)
  // A new photo makes the old analysis stale. Keep preferences.
  ensureProfile(req.sessionId)
  db.prepare("UPDATE profiles SET analysis = NULL, overrides = '{}', updated_at = ? WHERE session_id = ?").run(Date.now(), req.sessionId)
  res.status(201).json(state(req))
}))

api.get('/photo/file', (req, res) => {
  const photo = db.prepare('SELECT file FROM photos WHERE session_id = ?').get(req.sessionId)
  if (!photo) return res.status(404).json({ error: 'No photo uploaded.' })
  res.set('Cache-Control', 'private, no-store')
  res.sendFile(filePath(req.sessionId, photo.file))
})

api.delete('/photo', (req, res) => {
  const photo = db.prepare('SELECT file FROM photos WHERE session_id = ?').get(req.sessionId)
  if (photo) removeFile(req.sessionId, photo.file)
  for (const t of db.prepare('SELECT file FROM tryons WHERE session_id = ?').all(req.sessionId)) removeFile(req.sessionId, t.file)
  db.prepare('DELETE FROM photos WHERE session_id = ?').run(req.sessionId)
  db.prepare('DELETE FROM tryons WHERE session_id = ?').run(req.sessionId)
  res.json(state(req))
})

// ---- Analysis and profile -------------------------------------------------

api.post('/analyze', aiLimit, wrap(async (req, res) => {
  const photo = db.prepare('SELECT file FROM photos WHERE session_id = ?').get(req.sessionId)
  if (!photo) throw new HttpError(400, 'Upload a photo first.')
  const analysis = await analysePhoto(readFile(req.sessionId, photo.file))
  ensureProfile(req.sessionId)
  db.prepare("UPDATE profiles SET analysis = ?, overrides = '{}', updated_at = ? WHERE session_id = ?").run(JSON.stringify({ ...analysis, model: modelLabel(), test: config.testMode, analysedAt: Date.now() }), Date.now(), req.sessionId)
  res.json(state(req))
}))

api.put('/profile', (req, res) => {
  ensureProfile(req.sessionId)
  if (req.body.overrides) db.prepare('UPDATE profiles SET overrides = ?, updated_at = ? WHERE session_id = ?').run(JSON.stringify(cleanOverrides(req.body.overrides)), Date.now(), req.sessionId)
  if (req.body.preferences) db.prepare('UPDATE profiles SET preferences = ?, updated_at = ? WHERE session_id = ?').run(JSON.stringify(cleanPreferences(req.body.preferences)), Date.now(), req.sessionId)
  res.json(state(req))
})

// ---- Recommendations ------------------------------------------------------

api.post('/recommendations', aiLimit, wrap(async (req, res) => {
  const row = ensureProfile(req.sessionId)
  const analysis = json(row.analysis)
  const overrides = json(row.overrides, {})
  const preferences = json(row.preferences, {})
  const hasProfile = (analysis && analysis.suitable !== false) || Object.keys(overrides).length > 0
  if (!hasProfile && !preferences.styles?.length) {
    throw new HttpError(400, 'Analyse a photo or set your style preferences first, so there is something to personalise from.')
  }
  const data = await recommend({ profile: effectiveProfile(analysis?.suitable === false ? null : analysis, overrides), preferences })
  db.prepare('INSERT OR REPLACE INTO recommendations (session_id, data, edited, updated_at) VALUES (?, ?, 0, ?)').run(req.sessionId, JSON.stringify({ ...data, model: modelLabel(), test: config.testMode }), Date.now())
  res.json(state(req))
}))

// Manual edits by the visitor (rename, remove, add colours).
api.put('/recommendations', (req, res, next) => {
  const existing = db.prepare('SELECT data FROM recommendations WHERE session_id = ?').get(req.sessionId)
  if (!existing) return next(new HttpError(400, 'Generate recommendations before editing them.'))
  const data = req.body?.data
  if (!data || typeof data !== 'object' || !data.palette || !Array.isArray(data.categories) || !Array.isArray(data.outfits)) {
    return next(new HttpError(400, 'The edited recommendations are not in the expected shape.'))
  }
  // Edited picks must still point at real products.
  data.categories = data.categories.map((c) => ({ ...c, items: (c.items || []).filter((it) => isProduct(it.product_id)) }))
  data.outfits = data.outfits.map((o) => ({ ...o, piece_ids: (o.piece_ids || []).filter(isProduct) }))
  db.prepare('UPDATE recommendations SET data = ?, edited = 1, updated_at = ? WHERE session_id = ?').run(JSON.stringify(data), Date.now(), req.sessionId)
  res.json(state(req))
})

// ---- Saved outfits --------------------------------------------------------

api.post('/outfits', (req, res, next) => {
  const o = req.body?.outfit
  const pieces = Array.isArray(o?.piece_ids) ? o.piece_ids.filter(isProduct).slice(0, 5) : []
  if (typeof o?.name !== 'string' || !o.name.trim() || pieces.length < 2) return next(new HttpError(400, 'That outfit is missing details and could not be saved.'))
  const outfit = { name: o.name.slice(0, 80), occasion: String(o.occasion || '').slice(0, 40), why: String(o.why || '').slice(0, 400), piece_ids: pieces }
  const count = db.prepare('SELECT COUNT(*) AS n FROM outfits WHERE session_id = ?').get(req.sessionId).n
  if (count >= 50) return next(new HttpError(400, 'You have 50 saved outfits. Remove one before saving another.'))
  db.prepare('INSERT INTO outfits (id, session_id, data, created_at) VALUES (?, ?, ?, ?)').run(crypto.randomUUID(), req.sessionId, JSON.stringify(outfit), Date.now())
  res.status(201).json(state(req))
})

api.delete('/outfits/:id', (req, res) => {
  db.prepare('DELETE FROM outfits WHERE id = ? AND session_id = ?').run(req.params.id, req.sessionId)
  res.json(state(req))
})

// ---- Virtual try-on -------------------------------------------------------

const tryOnView = (t) => ({
  id: t.id,
  status: t.status,
  error: t.error || null,
  url: t.status === 'done' ? `/api/tryon/${t.id}/image` : null,
  test: t.provider_id === 'test',
})

api.post('/tryon', aiLimit, upload.single('garment'), wrap(async (req, res) => {
  const photo = db.prepare('SELECT file FROM photos WHERE session_id = ?').get(req.sessionId)
  if (!photo) throw new HttpError(400, 'Upload your photo first.')
  const garmentJpeg = await imageFromUpload(req.file)
  const category = ['auto', 'tops', 'bottoms', 'one-pieces'].includes(req.body.category) ? req.body.category : 'auto'
  // Test mode never calls the try-on service.
  const providerId = config.testMode ? 'test' : await startTryOn({ personJpeg: readFile(req.sessionId, photo.file), garmentJpeg, category })
  const id = crypto.randomUUID()
  db.prepare('INSERT INTO tryons (id, session_id, provider_id, status, created_at) VALUES (?, ?, ?, ?, ?)').run(id, req.sessionId, providerId, 'pending', Date.now())
  res.status(202).json(tryOnView({ id, status: 'pending', provider_id: providerId }))
}))

api.get('/tryon/:id', wrap(async (req, res) => {
  let t = db.prepare('SELECT * FROM tryons WHERE id = ? AND session_id = ?').get(req.params.id, req.sessionId)
  if (!t) throw new HttpError(404, 'That try-on was not found.')
  if (t.status === 'pending' && t.provider_id === 'test') {
    // Test mode: after a short wait, hand back the visitor's own photo, unchanged.
    const photo = db.prepare('SELECT file FROM photos WHERE session_id = ?').get(req.sessionId)
    if (!photo) db.prepare("UPDATE tryons SET status = 'failed', error = ? WHERE id = ?").run('Your photo was deleted.', t.id)
    else if (Date.now() - t.created_at > 4000) {
      const file = saveFile(req.sessionId, readFile(req.sessionId, photo.file))
      db.prepare("UPDATE tryons SET status = 'done', file = ? WHERE id = ?").run(file, t.id)
    }
    t = db.prepare('SELECT * FROM tryons WHERE id = ?').get(t.id)
  } else if (t.status === 'pending') {
    const result = await checkTryOn(t.provider_id)
    if (result.state === 'done') {
      const file = saveFile(req.sessionId, await downloadResult(result.url), 'png')
      db.prepare("UPDATE tryons SET status = 'done', file = ? WHERE id = ?").run(file, t.id)
    } else if (result.state === 'failed') {
      db.prepare("UPDATE tryons SET status = 'failed', error = ? WHERE id = ?").run(result.error, t.id)
    } else if (Date.now() - t.created_at > 5 * 60 * 1000) {
      db.prepare("UPDATE tryons SET status = 'failed', error = ? WHERE id = ?").run('The try-on took too long. Try again.', t.id)
    }
    t = db.prepare('SELECT * FROM tryons WHERE id = ?').get(t.id)
  }
  res.json(tryOnView(t))
}))

api.get('/tryon/:id/image', (req, res) => {
  const t = db.prepare("SELECT file FROM tryons WHERE id = ? AND session_id = ? AND status = 'done'").get(req.params.id, req.sessionId)
  if (!t) return res.status(404).json({ error: 'No result image.' })
  res.set('Cache-Control', 'private, no-store')
  res.sendFile(filePath(req.sessionId, t.file))
})

// ---- Delete everything ----------------------------------------------------

api.delete('/me', (req, res) => {
  removeSessionFiles(req.sessionId)
  db.prepare('DELETE FROM sessions WHERE id = ?').run(req.sessionId)
  clearSession(res)
  res.json({ deleted: true })
})
