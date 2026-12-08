import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Trash2 } from 'lucide-react'
import { prefersReducedMotion } from '../lib/gsap'
import { StudioProvider, useStudio } from '../studio/StudioContext'
import { ErrorNote, Spinner, TestModeBanner } from '../studio/components/bits'
import PhotoStep from '../studio/steps/PhotoStep'
import AnalysisStep from '../studio/steps/AnalysisStep'
import RecommendationsStep from '../studio/steps/RecommendationsStep'
import PaletteStep from '../studio/steps/PaletteStep'
import OutfitsStep from '../studio/steps/OutfitsStep'
import TryOnStep from '../studio/steps/TryOnStep'

const STEPS = [
  { id: 'photo', label: 'Photo', Component: PhotoStep },
  { id: 'profile', label: 'Style profile', Component: AnalysisStep },
  { id: 'picks', label: 'Recommendations', Component: RecommendationsStep },
  { id: 'palette', label: 'Colour palette', Component: PaletteStep },
  { id: 'outfits', label: 'Outfits', Component: OutfitsStep },
  { id: 'tryon', label: 'Try-on', Component: TryOnStep },
]

function DeleteEverything() {
  const { deleteEverything, busy, errors } = useStudio()
  const [asking, setAsking] = useState(false)
  const [done, setDone] = useState(false)

  if (done) return <p role="status" className="text-sm font-bold text-[#0F5A2B]">All your data was deleted.</p>
  if (!asking) {
    return <button type="button" className="btn-ghost !min-h-[40px] !px-4 !text-sm" onClick={() => setAsking(true)}><Trash2 aria-hidden="true" size={15} /> Delete my data</button>
  }
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-white p-3 text-sm">
      <p className="font-semibold">Delete your photo, profile, recommendations, saved outfits and try-on results? This cannot be undone.</p>
      <div className="flex gap-2">
        <button type="button" className="btn-danger !min-h-[40px] !px-4 !text-sm" disabled={busy.wipe} onClick={async () => { if (await deleteEverything()) { setDone(true); setAsking(false) } }}>
          {busy.wipe ? <Spinner label="Deleting" /> : 'Delete everything'}
        </button>
        <button type="button" className="btn-ghost !min-h-[40px] !px-4 !text-sm" onClick={() => setAsking(false)}>Keep it</button>
      </div>
      <ErrorNote>{errors.wipe}</ErrorNote>
    </div>
  )
}

function StudioShell() {
  const studio = useStudio()
  const [step, setStep] = useState(0)

  const complete = [
    Boolean(studio.photo),
    Boolean(studio.profile && Object.values(studio.profile).some((a) => a.value)),
    Boolean(studio.recommendations),
    Boolean(studio.recommendations),
    studio.outfits.length > 0,
    studio.tryOn?.status === 'done',
  ]

  const goTo = (index) => {
    setStep(index)
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }

  const Current = STEPS[step].Component

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-site items-center justify-between gap-4 rounded-full border border-white/90 bg-white/60 py-2.5 pl-[22px] pr-3 shadow-[0_10px_30px_-18px_rgba(14,17,22,.35)] backdrop-blur-[18px]">
          <a href="/" className="display flex items-center gap-2 text-[22px]">
            <span aria-hidden="true" className="h-[18px] w-3 rounded-[999px_999px_0_0] bg-[linear-gradient(160deg,#FFB79A,#B9A2FF_55%,#8FD0FF)]" />
            AdBoard <span className="accent text-[22px]">Studio</span>
          </a>
          <a href="/" className="btn-ghost !min-h-[40px] !px-4 !text-sm">Back to site</a>
        </div>
      </header>

      <div className="site grid grid-cols-[minmax(0,1fr)] gap-8 pb-20 pt-4 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
          <nav aria-label="Studio steps">
            <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
              {STEPS.map((s, i) => (
                <li key={s.id} className="shrink-0">
                  <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => goTo(i)} className={`flex min-h-[48px] w-full items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-bold transition-colors ${i === step ? 'bg-ink text-white' : 'bg-white/60 hover:bg-white'}`}>
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs ${complete[i] ? 'bg-cobalt text-white' : i === step ? 'bg-white text-ink' : 'bg-porcelain text-mute'}`}>
                      {complete[i] ? <Check aria-hidden="true" size={14} strokeWidth={3} /> : i + 1}
                    </span>
                    <span className="whitespace-nowrap">{s.label}</span>
                    {complete[i] && <span className="sr-only">(done)</span>}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <div className="flex flex-col gap-2 rounded-2xl bg-white/60 p-4 text-sm">
            <p className="label">AI services</p>
            {studio.services.testMode ? (
              <p className="font-bold text-[#8C1D18]">Test mode: sample data, no AI calls</p>
            ) : (
              <>
                <p className="flex items-center gap-2 font-semibold"><span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${studio.services.analysis ? 'bg-[#1E9E55]' : 'bg-[#C98A00]'}`} />Analysis: {studio.services.analysis ? ({ claude: 'Claude', gemini: 'Gemini' })[studio.services.analysisProvider] : 'not connected'}</p>
                <p className="flex items-center gap-2 font-semibold"><span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${studio.services.tryon ? 'bg-[#1E9E55]' : 'bg-[#C98A00]'}`} />Try-on: {studio.services.tryon ? 'FASHN' : 'not connected'}</p>
              </>
            )}
          </div>
          <DeleteEverything />
        </aside>

        <main className="min-w-0">
          {studio.loading ? (
            <div role="status" className="flex flex-col gap-4"><div className="skeleton h-16 w-2/3" /><div className="skeleton h-72" /><span className="sr-only">Loading your Studio</span></div>
          ) : studio.loadError ? (
            <div className="flex flex-col items-start gap-4">
              <ErrorNote>{studio.loadError}</ErrorNote>
              <button type="button" className="btn-primary" onClick={studio.reload}>Try again</button>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {studio.services.testMode && <TestModeBanner />}
              <AnimatePresence mode="wait">
              <motion.div key={STEPS[step].id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
                <Current goTo={goTo} />
              </motion.div>
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default function Studio() {
  useEffect(() => {
    document.title = 'AdBoard Studio · your AI stylist'
  }, [])
  return (
    <StudioProvider>
      <StudioShell />
    </StudioProvider>
  )
}
