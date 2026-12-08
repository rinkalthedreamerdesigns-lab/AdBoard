import 'dotenv/config'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

export const config = {
  port: Number(process.env.PORT) || 8787,
  isProd: process.env.NODE_ENV === 'production',
  dataDir: path.join(root, 'data'),
  uploadDir: path.join(root, 'data', 'uploads'),
  clientDist: path.resolve(root, '..', 'client', 'dist'),
  anthropicKey: (process.env.ANTHROPIC_API_KEY || '').trim(),
  claudeModel: (process.env.CLAUDE_MODEL || 'claude-sonnet-5-5').trim(),
  // Optional: point at a proxy or gateway instead of the public APIs.
  anthropicBaseUrl: (process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com').replace(/\/+$/, ''),
  fashnBaseUrl: (process.env.FASHN_BASE_URL || 'https://api.fashn.ai').replace(/\/+$/, ''),
  geminiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-3.5-flash').trim(),
  geminiBaseUrl: (process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com').replace(/\/+$/, ''),
  // TEST_MODE=true swaps every AI call for fixed sample data. Nothing is sent anywhere.
  testMode: /^(1|true|yes)$/i.test((process.env.TEST_MODE || '').trim()),
  aiProvider: (process.env.AI_PROVIDER || '').trim().toLowerCase(),
  fashnKey: (process.env.FASHN_API_KEY || '').trim(),
  fashnModel: (process.env.FASHN_MODEL || 'tryon-v1.6').trim(),
  ttlHours: Number(process.env.DATA_TTL_HOURS) || 24,
  maxUploadBytes: 10 * 1024 * 1024,
}

/** Which service analyses photos and writes recommendations: test | claude | gemini | null. */
export function analysisProvider() {
  if (config.testMode) return 'test'
  if (config.aiProvider === 'gemini') return config.geminiKey ? 'gemini' : null
  if (config.aiProvider === 'claude') return config.anthropicKey ? 'claude' : null
  if (config.anthropicKey) return 'claude'
  if (config.geminiKey) return 'gemini'
  return null
}

export const services = () => ({
  analysis: Boolean(analysisProvider()),
  analysisProvider: analysisProvider(),
  tryon: config.testMode || Boolean(config.fashnKey),
  testMode: config.testMode,
})
