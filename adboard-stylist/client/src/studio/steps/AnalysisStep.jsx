import { motion } from 'framer-motion'
import { ArrowRight, RotateCcw, ScanFace, UserPen } from 'lucide-react'
import { useStudio } from '../StudioContext'
import { ErrorNote, PROVIDER, ScanOverlay, ServiceNotice, StepHeader, human } from '../components/bits'

const ATTRIBUTES = [
  { key: 'skin_depth', label: 'Skin tone', needs: 'Shown as it appears in this photo.' },
  { key: 'undertone', label: 'Estimated undertone', needs: 'Lighting and filters change this a lot.' },
  { key: 'face_shape', label: 'Face shape', needs: 'Needs a clear, front-facing face.' },
  { key: 'proportions', label: 'Body proportions', needs: 'Needs a full-length photo.' },
]

const CONFIDENCE = {
  low: 'bg-[#FFF1D6] text-[#6B4A00]',
  medium: 'bg-[#E5E9FF] text-[#1B2AA8]',
  high: 'bg-[#DDF3E4] text-[#0F5A2B]',
}

function AttributeCard({ attr, entry, ai, options, onChange, disabled }) {
  const unsure = ['uncertain', 'not_assessable'].includes(entry?.value)
  const selectId = `attr-${attr.key}`
  return (
    <motion.div layout className="panel flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <h3 className="label">{attr.label}</h3>
        {entry?.source === 'ai' && <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${CONFIDENCE[entry.confidence]}`}>{entry.confidence} confidence</span>}
        {entry?.source === 'user' && <span className="flex items-center gap-1 rounded-full bg-ink px-2.5 py-1 text-xs font-bold text-white"><UserPen aria-hidden="true" size={12} /> Set by you</span>}
        {entry?.source === 'skipped' && <span className="rounded-full bg-porcelain px-2.5 py-1 text-xs font-bold text-mute">Skipped</span>}
      </div>
      <p className={`display text-[30px] capitalize leading-[1.05] ${entry?.source === 'skipped' || !entry?.value ? 'text-mute' : ''}`}>
        {entry?.source === 'skipped' ? 'Not used' : entry?.value ? human(entry.value) : 'Not analysed'}
      </p>
      <p className="text-sm leading-normal text-body">
        {entry?.source === 'ai' ? entry.note : entry?.source === 'user' && ai ? `AI estimate was "${human(ai.value)}".` : attr.needs}
        {entry?.source === 'ai' && unsure && ' You can set it yourself below.'}
      </p>
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <label htmlFor={selectId} className="sr-only">Correct {attr.label}</label>
        <select id={selectId} className="field !w-auto flex-1" disabled={disabled} value={entry?.source === 'user' ? entry.value : ''} onChange={(e) => onChange(e.target.value ? { value: e.target.value } : null)}>
          <option value="">Correct this…</option>
          {options.filter((o) => !['uncertain', 'not_assessable'].includes(o)).map((o) => <option key={o} value={o}>{human(o).replace(/^./, (c) => c.toUpperCase())}</option>)}
        </select>
        {entry?.source === 'skipped' || entry?.source === 'user' ? (
          <button type="button" className="btn-ghost !px-4" disabled={disabled} onClick={() => onChange(null)}><RotateCcw aria-hidden="true" size={15} /> Reset</button>
        ) : (
          <button type="button" className="btn-ghost !px-4" disabled={disabled} onClick={() => onChange({ skipped: true })}>Skip</button>
        )}
      </div>
    </motion.div>
  )
}

export default function AnalysisStep({ goTo }) {
  const { services, photo, analysis, overrides, profile, options, busy, errors, analyze, saveOverrides } = useStudio()
  const unsuitable = analysis && analysis.suitable === false

  const change = (key, value) => {
    const next = { ...overrides }
    if (value) next[key] = value
    else delete next[key]
    saveOverrides(next)
  }

  return (
    <div className="flex flex-col gap-8">
      <StepHeader eyebrow="Step 2 of 6" title="Your style" accent="profile">
        The stylist looks at your photo and estimates four things that guide colour and cut. These are estimates, not
        facts about you: correct anything that looks wrong, or skip what you would not like used.
      </StepHeader>

      {!services.analysis && (
        <ServiceNotice title="AI analysis is not connected" envNames={['ANTHROPIC_API_KEY', 'GEMINI_API_KEY']}>
          No photo can be analysed until an image-analysis key is set. You can still set the four attributes yourself below.
        </ServiceNotice>
      )}

      <div className="flex flex-wrap items-start gap-8">
        <div className="flex min-w-0 flex-[0_1_300px] flex-col gap-4">
          {photo ? (
            <div className="relative overflow-hidden rounded-arch bg-white">
              <img src={photo.url} alt="Your uploaded photo" className="aspect-[3/4] w-full object-cover" />
              {busy.analyze && <ScanOverlay label={services.testMode ? 'Loading test data' : 'Analysing your photo'} />}
            </div>
          ) : (
            <div className="panel flex flex-col items-start gap-3 text-[15px] text-body">
              No photo yet.
              <button type="button" className="btn-primary" onClick={() => goTo(0)}>Upload a photo</button>
            </div>
          )}
          {photo && (
            <>
              <button type="button" className="btn-primary" disabled={!services.analysis || busy.analyze} onClick={analyze}>
                <ScanFace aria-hidden="true" size={18} /> {analysis ? 'Analyse again' : 'Analyse my photo'}
              </button>
              <p className="text-sm leading-normal text-mute">
                {services.testMode ? 'Test mode: your photo is not sent anywhere and the result is sample data.' : services.analysis ? `Pressing this sends your photo to ${PROVIDER[services.analysisProvider]} for analysis.` : 'Disabled until an AI service is connected.'}
              </p>
            </>
          )}
          <ErrorNote>{errors.analyze}</ErrorNote>
        </div>

        <div className="flex min-w-0 flex-[1_1_420px] flex-col gap-5">
          {unsuitable && (
            <ErrorNote>
              This photo could not be analysed. {analysis.unsuitable_reason}{' '}
              <button type="button" className="underline" onClick={() => goTo(0)}>Change photo</button>
            </ErrorNote>
          )}
          {analysis && !unsuitable && analysis.image_notes && (
            <p className="rounded-2xl bg-white px-4 py-3 text-[15px] leading-normal text-body"><strong className="text-ink">{analysis.test ? 'Test data:' : 'About this photo:'}</strong> {analysis.image_notes}</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            {ATTRIBUTES.map((attr) => (
              <AttributeCard
                key={attr.key}
                attr={attr}
                entry={unsuitable && profile?.[attr.key]?.source === 'ai' ? null : profile?.[attr.key]}
                ai={unsuitable ? null : analysis?.[attr.key]}
                options={options[attr.key] || []}
                disabled={busy.profile || busy.analyze}
                onChange={(value) => change(attr.key, value)}
              />
            ))}
          </div>
          <ErrorNote>{errors.profile}</ErrorNote>
          <button type="button" className="btn-primary w-fit" onClick={() => goTo(2)}>Continue to recommendations <ArrowRight aria-hidden="true" size={16} /></button>
        </div>
      </div>
    </div>
  )
}
