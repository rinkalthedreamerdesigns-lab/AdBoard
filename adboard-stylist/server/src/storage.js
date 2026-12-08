import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'
import { config } from './config.js'
import { db } from './db.js'

// Session ids never appear in file paths; a hash keeps folders unguessable.
const folderFor = (sessionId) =>
  path.join(config.uploadDir, crypto.createHash('sha256').update(sessionId).digest('hex').slice(0, 32))

export const filePath = (sessionId, file) => path.join(folderFor(sessionId), path.basename(file))

const SIGNATURES = [
  (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, // JPEG
  (b) => b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), // PNG
  (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP', // WebP
]

export const looksLikeImage = (buffer) => buffer.length > 12 && SIGNATURES.some((test) => test(buffer))

/**
 * Re-encodes an upload as JPEG: fixes rotation, caps the size and drops
 * metadata such as GPS location before anything is stored or sent to an AI.
 */
export async function normaliseImage(buffer) {
  return sharp(buffer)
    .rotate()
    .resize({ width: 1568, height: 1568, fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 88 })
    .toBuffer()
}

export function saveFile(sessionId, buffer, ext = 'jpg') {
  const dir = folderFor(sessionId)
  fs.mkdirSync(dir, { recursive: true })
  const file = `${crypto.randomUUID()}.${ext}`
  fs.writeFileSync(path.join(dir, file), buffer, { mode: 0o600 })
  return file
}

export function removeFile(sessionId, file) {
  if (file) fs.rmSync(filePath(sessionId, file), { force: true })
}

export const readFile = (sessionId, file) => fs.readFileSync(filePath(sessionId, file))

export function removeSessionFiles(sessionId) {
  fs.rmSync(folderFor(sessionId), { recursive: true, force: true })
}

/** Deletes sessions (and their files) that have been idle longer than the TTL. */
export function purgeExpired() {
  const cutoff = Date.now() - config.ttlHours * 60 * 60 * 1000
  const stale = db.prepare('SELECT id FROM sessions WHERE last_seen < ?').all(cutoff)
  for (const { id } of stale) {
    removeSessionFiles(id)
    db.prepare('DELETE FROM sessions WHERE id = ?').run(id)
  }
  return stale.length
}
