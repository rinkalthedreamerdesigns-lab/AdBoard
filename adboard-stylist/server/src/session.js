import crypto from 'node:crypto'
import { config } from './config.js'
import { db } from './db.js'

const COOKIE = 'adb_sid'

const readCookie = (req) => {
  const match = (req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`))
  return match ? match[1] : null
}

/**
 * Anonymous device session. A random id in an httpOnly cookie ties uploads
 * and saved data to this browser; there are no accounts or passwords.
 */
export function session(req, res, next) {
  const now = Date.now()
  let id = readCookie(req)
  const known = id && db.prepare('SELECT id FROM sessions WHERE id = ?').get(id)

  if (!known) {
    id = crypto.randomBytes(32).toString('hex')
    db.prepare('INSERT INTO sessions (id, created_at, last_seen) VALUES (?, ?, ?)').run(id, now, now)
  } else {
    db.prepare('UPDATE sessions SET last_seen = ? WHERE id = ?').run(now, id)
  }

  res.cookie(COOKIE, id, {
    httpOnly: true,
    sameSite: 'lax',
    secure: config.isProd,
    maxAge: config.ttlHours * 60 * 60 * 1000,
    path: '/',
  })
  req.sessionId = id
  next()
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/' })
}
