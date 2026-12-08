import { config } from '../config.js'
import { HttpError } from '../errors.js'

const BASE = `${config.fashnBaseUrl}/v1`
const notConfigured = () =>
  new HttpError(503, 'Virtual try-on is not connected. Add FASHN_API_KEY to server/.env and restart the server.', 'tryon_not_configured')

const headers = () => ({ 'content-type': 'application/json', authorization: `Bearer ${config.fashnKey}` })
const dataUri = (jpeg) => `data:image/jpeg;base64,${jpeg.toString('base64')}`

async function request(path, init) {
  let response
  try {
    response = await fetch(`${BASE}${path}`, { ...init, headers: headers(), signal: AbortSignal.timeout(60_000) })
  } catch {
    throw new HttpError(504, 'Could not reach the try-on service. Try again.', 'tryon_unreachable')
  }
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    console.error('[fashn]', response.status, body)
    const message =
      response.status === 401 ? 'The try-on service rejected the API key. Check FASHN_API_KEY in server/.env.'
      : response.status === 429 ? 'The try-on service is busy or out of credits. Try again later.'
      : body?.message || body?.error?.message || 'The try-on service could not process this request.'
    throw new HttpError(502, message, 'tryon_failed')
  }
  return body
}

/** Starts a try-on job and returns the provider's prediction id. */
export async function startTryOn({ personJpeg, garmentJpeg, category }) {
  if (!config.fashnKey) throw notConfigured()
  const inputs =
    config.fashnModel === 'tryon-max'
      ? { model_image: dataUri(personJpeg), product_image: dataUri(garmentJpeg) }
      : { model_image: dataUri(personJpeg), garment_image: dataUri(garmentJpeg), category }
  const body = await request('/run', {
    method: 'POST',
    body: JSON.stringify({ model_name: config.fashnModel, inputs }),
  })
  if (!body.id) throw new HttpError(502, body?.error?.message || 'The try-on service did not start the job.', 'tryon_failed')
  return body.id
}

/** Returns { state: 'pending' | 'done' | 'failed', url?, error? }. */
export async function checkTryOn(providerId) {
  if (!config.fashnKey) throw notConfigured()
  const body = await request(`/status/${encodeURIComponent(providerId)}`, { method: 'GET' })
  if (body.status === 'completed' && body.output?.[0]) return { state: 'done', url: body.output[0] }
  if (['failed', 'canceled', 'time_out'].includes(body.status)) {
    return { state: 'failed', error: body.error?.message || 'The try-on could not be generated for this pair of images.' }
  }
  return { state: 'pending' }
}

/** Downloads a finished result so it is served from this app, not a third-party URL. */
export async function downloadResult(url) {
  const parsed = new URL(url)
  const trusted = parsed.hostname.endsWith('fashn.ai') || parsed.host === new URL(config.fashnBaseUrl).host
  const secure = parsed.protocol === 'https:' || parsed.host === new URL(config.fashnBaseUrl).host
  if (!trusted || !secure) {
    throw new HttpError(502, 'The try-on service returned an unexpected result address.', 'tryon_failed')
  }
  const response = await fetch(parsed, { signal: AbortSignal.timeout(60_000) })
  if (!response.ok) throw new HttpError(502, 'Could not download the try-on result.', 'tryon_failed')
  return Buffer.from(await response.arrayBuffer())
}
