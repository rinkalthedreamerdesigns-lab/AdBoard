import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../api/client'

const StudioContext = createContext(null)
export const useStudio = () => useContext(StudioContext)

const EMPTY = { services: { analysis: false, analysisProvider: null, tryon: false, testMode: false }, photo: null, analysis: null, overrides: {}, profile: null, preferences: {}, recommendations: null, outfits: [], options: {}, categories: [], occasions: [], catalogue: [], ttlHours: 24 }

/**
 * Holds everything the Studio shows. All of it comes from the server:
 * nothing here is invented on the client.
 */
export function StudioProvider({ children }) {
  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [busy, setBusy] = useState({})
  const [errors, setErrors] = useState({})
  const [tryOn, setTryOn] = useState(null) // { id, status, url, error }
  const poll = useRef(null)

  const merge = (next) => setData((d) => ({ ...d, ...next }))

  /** Runs an API call with busy and error tracking under `key`. */
  const run = useCallback(async (key, call) => {
    setBusy((b) => ({ ...b, [key]: true }))
    setErrors((e) => ({ ...e, [key]: '' }))
    try {
      const result = await call()
      if (result && 'services' in result) merge(result)
      return result
    } catch (error) {
      setErrors((e) => ({ ...e, [key]: error.message }))
      return null
    } finally {
      setBusy((b) => ({ ...b, [key]: false }))
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      merge(await api.me())
    } catch (error) {
      setLoadError(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
    return () => clearTimeout(poll.current)
  }, [load])

  const watchTryOn = useCallback((id) => {
    clearTimeout(poll.current)
    const tick = async () => {
      try {
        const status = await api.tryOnStatus(id)
        setTryOn(status)
        if (status.status === 'pending') poll.current = setTimeout(tick, 3000)
      } catch (error) {
        setTryOn({ id, status: 'failed', error: error.message })
      }
    }
    poll.current = setTimeout(tick, 3000)
  }, [])

  const actions = useMemo(
    () => ({
      reload: load,
      uploadPhoto: (file) => {
        setTryOn(null)
        return run('photo', () => api.uploadPhoto(file))
      },
      deletePhoto: () => {
        setTryOn(null)
        return run('photo', () => api.deletePhoto())
      },
      analyze: () => run('analyze', () => api.analyze()),
      saveOverrides: (overrides) => run('profile', () => api.saveProfile({ overrides })),
      savePreferences: (preferences) => run('preferences', () => api.saveProfile({ preferences })),
      recommend: () => run('recommend', () => api.recommend()),
      saveRecommendations: (recs) => {
        const { edited, updatedAt, ...clean } = recs
        return run('editRecs', () => api.saveRecommendations(clean))
      },
      saveOutfit: (outfit) => run('outfits', () => api.saveOutfit(outfit)),
      removeOutfit: (id) => run('outfits', () => api.removeOutfit(id)),
      startTryOn: async (file, category) => {
        setTryOn(null)
        const started = await run('tryon', () => api.startTryOn(file, category))
        if (started) {
          setTryOn(started)
          watchTryOn(started.id)
        }
      },
      deleteEverything: async () => {
        clearTimeout(poll.current)
        const done = await run('wipe', () => api.deleteEverything())
        if (done) {
          setTryOn(null)
          await load()
        }
        return done
      },
    }),
    [load, run, watchTryOn],
  )

  const byId = useMemo(() => new Map(data.catalogue.map((p) => [p.id, p])), [data.catalogue])
  const product = useCallback((id) => byId.get(id) || null, [byId])

  const value = { ...data, product, loading, loadError, busy, errors, tryOn, ...actions }
  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>
}
