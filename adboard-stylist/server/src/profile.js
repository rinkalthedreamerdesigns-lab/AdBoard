import { OPTIONS } from './ai/schemas.js'
import { db, ensureProfile, json } from './db.js'

export const ATTRIBUTES = Object.keys(OPTIONS)

/**
 * Merges the AI analysis with the visitor's corrections.
 * Each attribute ends up as { value, confidence, note, source } where source
 * is "ai", "user" (corrected) or "skipped" (visitor asked us not to use it).
 */
export function effectiveProfile(analysis, overrides) {
  const out = {}
  for (const key of ATTRIBUTES) {
    const ai = analysis?.[key]
    const mine = overrides?.[key]
    if (mine?.skipped) out[key] = { value: null, source: 'skipped' }
    else if (mine?.value) out[key] = { value: mine.value, source: 'user' }
    else if (ai) out[key] = { ...ai, source: 'ai' }
    else out[key] = { value: null, source: 'missing' }
  }
  return out
}

export function cleanOverrides(input) {
  const out = {}
  for (const key of ATTRIBUTES) {
    const entry = input?.[key]
    if (!entry) continue
    if (entry.skipped === true) out[key] = { skipped: true }
    else if (OPTIONS[key].includes(entry.value)) out[key] = { value: entry.value }
  }
  return out
}

const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '')
const list = (value, max = 10) =>
  Array.isArray(value) ? value.filter((v) => typeof v === 'string').map((v) => v.trim().slice(0, 40)).filter(Boolean).slice(0, max) : []

export function cleanPreferences(input = {}) {
  return {
    range: ['Menswear', 'Womenswear', 'No preference'].includes(input.range) ? input.range : 'No preference',
    styles: list(input.styles),
    fit: text(input.fit, 40),
    budget: text(input.budget, 40),
    avoid: text(input.avoid, 200),
    notes: text(input.notes, 400),
  }
}

export function loadState(sessionId) {
  const profile = ensureProfile(sessionId)
  const photo = db.prepare('SELECT id, created_at FROM photos WHERE session_id = ?').get(sessionId)
  const recs = db.prepare('SELECT data, edited, updated_at FROM recommendations WHERE session_id = ?').get(sessionId)
  const outfits = db.prepare('SELECT id, data, created_at FROM outfits WHERE session_id = ? ORDER BY created_at DESC').all(sessionId)
  const analysis = json(profile.analysis)
  const overrides = json(profile.overrides, {})
  return {
    photo: photo ? { id: photo.id, url: `/api/photo/file?v=${photo.id}`, createdAt: photo.created_at } : null,
    analysis,
    overrides,
    profile: analysis || Object.keys(overrides).length ? effectiveProfile(analysis, overrides) : null,
    preferences: json(profile.preferences, {}),
    recommendations: recs ? { ...json(recs.data), edited: Boolean(recs.edited), updatedAt: recs.updated_at } : null,
    outfits: outfits.map((o) => ({ id: o.id, ...json(o.data, {}) })),
  }
}
