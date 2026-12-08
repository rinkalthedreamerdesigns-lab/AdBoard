import { config } from '../config.js'
import { HttpError } from '../errors.js'

const API_URL = `${config.anthropicBaseUrl}/v1/messages`

/**
 * Sends one request to Claude and returns the structured answer.
 * `image` is an optional JPEG buffer; `tool` carries the JSON schema.
 */
export async function callStructured({ system, text, image, tool, maxTokens }) {
  const content = [
    ...(image ? [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: image.toString('base64') } }] : []),
    { type: 'text', text },
  ]
  if (!config.anthropicKey) {
    throw new HttpError(503, 'AI analysis is not connected. Add an API key to server/.env and restart the server.', 'analysis_not_configured')
  }

  let response
  try {
    response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': config.anthropicKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: config.claudeModel,
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content }],
        tools: [tool],
        tool_choice: { type: 'tool', name: tool.name },
      }),
      signal: AbortSignal.timeout(90_000),
    })
  } catch (error) {
    const timedOut = error.name === 'TimeoutError'
    throw new HttpError(504, timedOut ? 'The AI service took too long to answer. Try again.' : 'Could not reach the AI service. Check the server\'s internet connection.', 'analysis_unreachable')
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    console.error('[claude]', response.status, body?.error?.type, body?.error?.message)
    const message =
      response.status === 401 ? 'The AI service rejected the API key. Check ANTHROPIC_API_KEY in server/.env.'
      : response.status === 404 ? `The AI model "${config.claudeModel}" was not found. Check CLAUDE_MODEL in server/.env.`
      : response.status === 429 ? 'The AI service is rate-limited right now. Wait a minute and try again.'
      : response.status >= 500 ? 'The AI service is having problems. Try again shortly.'
      : 'The AI service could not process this request.'
    throw new HttpError(502, message, 'analysis_failed')
  }

  const data = await response.json()
  const block = data.content?.find((b) => b.type === 'tool_use' && b.name === tool.name)
  if (!block || data.stop_reason === 'max_tokens') {
    throw new HttpError(502, 'The AI service returned an incomplete answer. Try again.', 'analysis_incomplete')
  }
  return block.input
}

