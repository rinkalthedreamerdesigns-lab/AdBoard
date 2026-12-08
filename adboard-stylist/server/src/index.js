import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'
import multer from 'multer'
import { config, services } from './config.js'
import './db.js'
import { session } from './session.js'
import { api } from './routes/api.js'
import { HttpError } from './errors.js'
import { purgeExpired } from './storage.js'

const app = express()
app.disable('x-powered-by')
if (config.isProd) app.set('trust proxy', 1)

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        // Sample photography is served from Unsplash's image CDN.
        imgSrc: ["'self'", 'data:', 'blob:', 'https://images.unsplash.com'],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      },
    },
  }),
)
// Used by hosting platforms to check the server is up. Creates no session.
app.get('/healthz', (req, res) => res.json({ ok: true }))
app.use(express.json({ limit: '300kb' }))
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 240, standardHeaders: true, legacyHeaders: false }))
app.use('/api', session, api)
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found.' }))

// In production the server also serves the built client.
if (fs.existsSync(path.join(config.clientDist, 'index.html'))) {
  app.use(express.static(config.clientDist))
  app.get('*', (req, res) => res.sendFile(path.join(config.clientDist, 'index.html')))
}

// Errors: visitor-safe messages only; details go to the server log.
app.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    const tooBig = error.code === 'LIMIT_FILE_SIZE'
    return res.status(tooBig ? 413 : 400).json({ error: tooBig ? 'That image is larger than 10 MB. Choose a smaller one.' : 'The upload could not be read.' })
  }
  if (error.type === 'entity.too.large') return res.status(413).json({ error: 'That request is too large.' })
  if (error instanceof HttpError) return res.status(error.status).json({ error: error.message, code: error.code })
  console.error(error)
  res.status(500).json({ error: 'Something went wrong on the server. Try again.' })
})

purgeExpired()
setInterval(purgeExpired, 30 * 60 * 1000).unref()

app.listen(config.port, () => {
  const s = services()
  console.log(`AdBoard server on http://localhost:${config.port}`)
  if (s.testMode) console.log('  TEST MODE: every AI result is fixed sample data. No AI service is called.')
  else {
    const names = { claude: `Claude, model ${config.claudeModel}`, gemini: `Gemini, model ${config.geminiModel}` }
    console.log(`  Photo analysis: ${s.analysis ? `connected (${names[s.analysisProvider]})` : 'NOT connected, set ANTHROPIC_API_KEY or GEMINI_API_KEY'}`)
    console.log(`  Virtual try-on: ${config.fashnKey ? `connected (FASHN, model ${config.fashnModel})` : 'NOT connected, set FASHN_API_KEY'}`)
  }
})
