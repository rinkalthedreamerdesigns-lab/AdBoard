import { config } from '../config.js'
import { HttpError } from '../errors.js'

// Gemini's structured output supports a subset of JSON Schema; drop the rest.
function forGemini(schema) {
  if (Array.isArray(schema)) return schema.map(forGemini)
  if (!schema || typeof schema !== 'object') return schema
  const out = {}
  for (const [key, value] of Object.entries(schema)) {
    if (key === 'pattern') continue
    out[key] = forGemini(value)
  }
  return out
}

const parseJson = (text) => {
  const cleaned = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```$/, '')
  return JSON.parse(cleaned)
}

async function post(body) {
  const url = `${config.geminiBaseUrl}/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent`
  try {
    return await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': config.geminiKey },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(90_000),
    })
  } catch (error) {
    const timedOut = error.name === 'TimeoutError'
    throw new HttpError(504, timedOut ? 'The AI service took too long to answer. Try again.' : 'Could not reach the AI service. Check the server\'s internet connection.', 'analysis_unreachable')
  }
}

/**
 * Sends one request to Google Gemini and returns the structured answer.
 * Same contract as claude.js: optional JPEG `image`, schema in `tool`.
 */
export async function callStructured({ system, text, image, tool, maxTokens }) {
  if (!config.geminiKey) {
    throw new HttpError(503, 'AI analysis is not connected. Add an API key to server/.env and restart the server.', 'analysis_not_configured')
  }
  const schema = forGemini(tool.input_schema)
  const base = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{
      role: 'user',
      parts: [
        ...(image ? [{ inlineData: { mimeType: 'image/jpeg', data: image.toString('base64') } }] : []),
        { text },
      ],
    }],
  }
  // Current request shape, then the older one for models that still expect it.
  const shapes = [
    { maxOutputTokens: maxTokens, responseFormat: { text: { mimeType: 'APPLICATION_JSON', schema } } },
    { maxOutputTokens: maxTokens, responseMimeType: 'application/json', responseJsonSchema: schema },
  ]

  let response
  for (const generationConfig of shapes) {
    response = await post({ ...base, generationConfig })
    if (response.status !== 400) break
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    console.error('[gemini]', response.status, body?.error?.status, body?.error?.message)
    const message =
      response.status === 400 && /api key/i.test(body?.error?.message || '') ? 'The AI service rejected the API key. Check GEMINI_API_KEY in server/.env.'
      : response.status === 401 || response.status === 403 ? 'The AI service rejected the API key. Check GEMINI_API_KEY in server/.env.'
      : response.status === 404 ? `The AI model "${config.geminiModel}" was not found. Check GEMINI_MODEL in server/.env.`
      : response.status === 429 ? 'The free AI quota is used up for now. Wait a minute (or until tomorrow) and try again.'
      : response.status >= 500 ? 'The AI service is having problems. Try again shortly.'
      : 'The AI service could not process this request.'
    throw new HttpError(502, message, 'analysis_failed')
  }

  const data = await response.json()
  const candidate = data.candidates?.[0]
  const answer = candidate?.content?.parts?.map((part) => part.text || '').join('')
  if (!answer) {
    const blocked = data.promptFeedback?.blockReason || candidate?.finishReason
    console.error('[gemini] empty answer', blocked)
    throw new HttpError(502, 'The AI service declined to answer for this photo. Try a different picture.', 'analysis_incomplete')
  }
  try {
    return parseJson(answer)
  } catch {
    throw new HttpError(502, 'The AI service returned an incomplete answer. Try again.', 'analysis_incomplete')
  }
}
