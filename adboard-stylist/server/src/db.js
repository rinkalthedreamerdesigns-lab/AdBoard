import fs from 'node:fs'
import path from 'node:path'
// Node's built-in SQLite: nothing to download or compile.
import { DatabaseSync } from 'node:sqlite'
import { config } from './config.js'

fs.mkdirSync(config.uploadDir, { recursive: true })

export const db = new DatabaseSync(path.join(config.dataDir, 'adboard.sqlite'))
db.exec('PRAGMA journal_mode = WAL')
db.exec('PRAGMA foreign_keys = ON')

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    created_at INTEGER NOT NULL,
    last_seen INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS photos (
    session_id TEXT PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,
    id TEXT NOT NULL,
    file TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS profiles (
    session_id TEXT PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,
    analysis TEXT,
    overrides TEXT NOT NULL DEFAULT '{}',
    preferences TEXT NOT NULL DEFAULT '{}',
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS recommendations (
    session_id TEXT PRIMARY KEY REFERENCES sessions(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    edited INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS outfits (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    data TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS tryons (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
    provider_id TEXT,
    status TEXT NOT NULL,
    file TEXT,
    error TEXT,
    created_at INTEGER NOT NULL
  );
`)

export const json = (text, fallback = null) => {
  try {
    return text ? JSON.parse(text) : fallback
  } catch {
    return fallback
  }
}

export function ensureProfile(sessionId) {
  db.prepare(
    'INSERT OR IGNORE INTO profiles (session_id, updated_at) VALUES (?, ?)',
  ).run(sessionId, Date.now())
  return db.prepare('SELECT * FROM profiles WHERE session_id = ?').get(sessionId)
}
