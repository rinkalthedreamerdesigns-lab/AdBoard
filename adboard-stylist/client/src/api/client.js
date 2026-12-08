/** Thin wrapper around the Express API. Throws Error(message) with a .code. */
async function request(path, { method = 'GET', json, form } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: json ? { 'content-type': 'application/json' } : undefined,
      body: json ? JSON.stringify(json) : form,
    })
  } catch {
    const error = new Error('Could not reach the AdBoard server. Check that it is running, then try again.')
    error.code = 'offline'
    throw error
  }
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(body.error || 'Something went wrong. Try again.')
    error.code = body.code
    throw error
  }
  return body
}

const formOf = (fields) => {
  const form = new FormData()
  Object.entries(fields).forEach(([k, v]) => form.append(k, v))
  return form
}

export const api = {
  me: () => request('/me'),
  uploadPhoto: (file) => request('/photo', { method: 'POST', form: formOf({ consent: 'true', photo: file }) }),
  deletePhoto: () => request('/photo', { method: 'DELETE' }),
  analyze: () => request('/analyze', { method: 'POST' }),
  saveProfile: (patch) => request('/profile', { method: 'PUT', json: patch }),
  recommend: () => request('/recommendations', { method: 'POST' }),
  saveRecommendations: (data) => request('/recommendations', { method: 'PUT', json: { data } }),
  saveOutfit: (outfit) => request('/outfits', { method: 'POST', json: { outfit } }),
  removeOutfit: (id) => request(`/outfits/${id}`, { method: 'DELETE' }),
  startTryOn: (file, category) => request('/tryon', { method: 'POST', form: formOf({ category, garment: file }) }),
  tryOnStatus: (id) => request(`/tryon/${id}`),
  deleteEverything: () => request('/me', { method: 'DELETE' }),
}
