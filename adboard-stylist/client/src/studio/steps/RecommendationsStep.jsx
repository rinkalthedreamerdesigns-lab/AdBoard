import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Check, Pencil, Sparkles, Trash2, X } from 'lucide-react'
import { useStudio } from '../StudioContext'
import Photo from '../../components/ui/Photo'
import { ErrorNote, ServiceNotice, Spinner, StepHeader } from '../components/bits'

const STYLE_CHOICES = ['Minimal', 'Classic', 'Streetwear', 'Ethnic', 'Bohemian', 'Sporty', 'Bold colour', 'Smart casual', 'Vintage', 'Romantic']
const FITS = ['', 'Relaxed', 'Regular', 'Tailored', 'Oversized']
const BUDGETS = ['', 'Budget', 'Mid-range', 'Premium']

function Preferences() {
  const { preferences, savePreferences, busy, errors } = useStudio()
  const [form, setForm] = useState({ range: 'No preference', styles: [], fit: '', budget: '', avoid: '', notes: '' })
  const [saved, setSaved] = useState(false)
  useEffect(() => setForm((f) => ({ ...f, ...preferences, styles: preferences.styles || [] })), [preferences])

  const set = (patch) => { setSaved(false); setForm((f) => ({ ...f, ...patch })) }
  const toggle = (style) => set({ styles: form.styles.includes(style) ? form.styles.filter((s) => s !== style) : [...form.styles, style] })
  const submit = async (e) => {
    e.preventDefault()
    if (await savePreferences(form)) setSaved(true)
  }

  return (
    <form onSubmit={submit} className="panel flex flex-col gap-5">
      <h2 className="text-[19px] font-bold">Your preferences</h2>
      <fieldset className="flex flex-col gap-2">
        <legend className="label mb-2">Clothing range</legend>
        <div className="flex flex-wrap gap-2">
          {['Womenswear', 'Menswear', 'No preference'].map((r) => (
            <label key={r} className={`btn cursor-pointer border border-ink ${form.range === r ? 'bg-ink text-white' : 'hover:bg-porcelain'}`}>
              <input type="radio" name="range" value={r} checked={form.range === r} onChange={() => set({ range: r })} className="sr-only" />{r}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="flex flex-col gap-2">
        <legend className="label mb-2">Styles you like</legend>
        <div className="flex flex-wrap gap-2">
          {STYLE_CHOICES.map((s) => (
            <button key={s} type="button" aria-pressed={form.styles.includes(s)} onClick={() => toggle(s)} className={`btn border border-ink !px-4 ${form.styles.includes(s) ? 'bg-ink text-white' : 'hover:bg-porcelain'}`}>{s}</button>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2"><span className="label">Preferred fit</span>
          <select className="field" value={form.fit} onChange={(e) => set({ fit: e.target.value })}>{FITS.map((f) => <option key={f} value={f}>{f || 'No preference'}</option>)}</select>
        </label>
        <label className="flex flex-col gap-2"><span className="label">Budget</span>
          <select className="field" value={form.budget} onChange={(e) => set({ budget: e.target.value })}>{BUDGETS.map((b) => <option key={b} value={b}>{b || 'No preference'}</option>)}</select>
        </label>
        <label className="flex flex-col gap-2"><span className="label">Colours or items to avoid</span>
          <input className="field" maxLength={200} value={form.avoid} onChange={(e) => set({ avoid: e.target.value })} placeholder="e.g. neon colours, sleeveless tops" />
        </label>
        <label className="flex flex-col gap-2"><span className="label">Anything else</span>
          <input className="field" maxLength={400} value={form.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="e.g. hot climate, modest cuts, office dress code" />
        </label>
      </div>
      <ErrorNote>{errors.preferences}</ErrorNote>
      <div className="flex items-center gap-3">
        <button type="submit" className="btn-ghost" disabled={busy.preferences}>{busy.preferences ? <Spinner label="Saving" /> : 'Save preferences'}</button>
        {saved && <span role="status" className="flex items-center gap-1.5 text-sm font-bold text-[#0F5A2B]"><Check aria-hidden="true" size={16} /> Saved</span>}
      </div>
    </form>
  )
}

const TYPE_LABEL = { top: 'Top', bottom: 'Bottom', layer: 'Jacket or blazer', dress: 'Dress', ethnic: 'Ethnic wear', shoes: 'Shoes', accessory: 'Accessory' }

function ItemCard({ item, onSave, onRemove, disabled }) {
  const { product, catalogue } = useStudio()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item)
  useEffect(() => setDraft(item), [item])
  const p = product(item.product_id)
  if (!p) return null

  if (editing) {
    return (
      <div className="flex flex-col gap-2.5 rounded-[22px] bg-porcelain p-4">
        <label className="flex flex-col gap-1.5"><span className="label">Swap for another product</span>
          <select className="field" value={draft.product_id} onChange={(e) => setDraft({ ...draft, product_id: e.target.value })}>
            {catalogue.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.range})</option>)}
          </select>
        </label>
        <label className="flex flex-col gap-1.5"><span className="label">Your note</span><textarea className="field" rows={2} maxLength={240} value={draft.why} onChange={(e) => setDraft({ ...draft, why: e.target.value })} /></label>
        <div className="flex gap-2">
          <button type="button" className="btn-primary" onClick={() => { onSave({ ...draft, edited: true }); setEditing(false) }}><Check aria-hidden="true" size={16} /> Save</button>
          <button type="button" className="btn-ghost" onClick={() => { setDraft(item); setEditing(false) }}><X aria-hidden="true" size={16} /> Cancel</button>
        </div>
      </div>
    )
  }
  return (
    <motion.article layout whileHover={{ y: -4 }} className="group flex gap-4 rounded-[22px] bg-porcelain p-3">
      <Photo id={p.photo} alt={p.name} w={132} h={176} className="h-[176px] w-[132px] shrink-0 rounded-[999px_999px_14px_14px]" imgClassName="group-hover:scale-[1.08]" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5 py-1">
        <p className="flex flex-wrap items-center gap-2 text-xs font-bold text-mute">
          <span className="uppercase tracking-[0.12em]">{TYPE_LABEL[p.type]}</span>
          <span className="rounded-full bg-white px-2 py-0.5">Sample product</span>
          {item.edited && <span className="rounded-full bg-ink px-2 py-0.5 text-white">Chosen by you</span>}
        </p>
        <h4 className="text-[17px] font-bold leading-tight">{p.name}</h4>
        <p className="flex items-center gap-2 text-sm text-body"><span aria-hidden="true" style={{ background: p.hex }} className="h-3.5 w-3.5 rounded-full shadow-[inset_0_0_0_1px_rgba(14,17,22,.2)]" />{p.colour}</p>
        {item.why && <p className="text-sm leading-normal text-body"><strong className="text-ink">{item.edited ? 'Note:' : 'Why:'}</strong> {item.why}</p>}
        <div className="mt-auto flex gap-2 pt-1">
          <button type="button" disabled={disabled} onClick={() => setEditing(true)} className="btn-ghost !min-h-[36px] !px-3 !text-sm"><Pencil aria-hidden="true" size={14} /> Edit</button>
          <button type="button" disabled={disabled} onClick={onRemove} className="btn-ghost !min-h-[36px] !px-3 !text-sm"><Trash2 aria-hidden="true" size={14} /> Remove</button>
        </div>
      </div>
    </motion.article>
  )
}

export default function RecommendationsStep({ goTo }) {
  const { services, recommendations: recs, busy, errors, recommend, saveRecommendations } = useStudio()

  const updateItem = (category, index, next) => {
    const categories = recs.categories.map((c) =>
      c.category !== category ? c : { ...c, items: next ? c.items.map((it, i) => (i === index ? next : it)) : c.items.filter((_, i) => i !== index) },
    )
    saveRecommendations({ ...recs, categories })
  }

  return (
    <div className="flex flex-col gap-8">
      <StepHeader eyebrow="Step 3 of 6" title="Picked" accent="for you">
        Tell the stylist what you like, then generate recommendations from your profile and preferences. Picks come
        from the sample catalogue, and your stated preferences always outrank what the photo suggests.
      </StepHeader>

      <Preferences />

      {!services.analysis && (
        <ServiceNotice title="The recommendation engine is not connected" envNames={['ANTHROPIC_API_KEY', 'GEMINI_API_KEY']}>
          Recommendations are written by the AI service, so none can be generated yet.
        </ServiceNotice>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" disabled={!services.analysis || busy.recommend} onClick={recommend}>
          <Sparkles aria-hidden="true" size={18} /> {recs ? 'Regenerate recommendations' : 'Generate recommendations'}
        </button>
        <p className="text-sm text-mute">{services.testMode ? 'Test mode: loads sample recommendations. Nothing is sent.' : 'Sends your profile and preferences as text. Your photo is not sent again.'}{recs && ' Regenerating replaces your edits.'}</p>
      </div>
      <ErrorNote>{errors.recommend}</ErrorNote>
      <ErrorNote>{errors.editRecs}</ErrorNote>

      {busy.recommend && (
        <div role="status" aria-label="Writing your recommendations" className="grid gap-4 md:grid-cols-2">
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-40" />)}
          <p className="text-[15px] font-bold md:col-span-2"><Spinner label="The stylist is writing your recommendations. This usually takes under a minute." /></p>
        </div>
      )}

      {recs && !busy.recommend && (
        <div className="flex flex-col gap-8">
          <div className="rounded-[28px] bg-ink p-7 text-white">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="label !text-fog">Your direction</h2>
              {recs.edited && <span className="rounded-full border border-[#5A6170] px-2.5 py-1 text-xs font-bold text-fog">Includes your edits</span>}
              {recs.test && <span className="rounded-full bg-[#FDECEA] px-2.5 py-1 text-xs font-bold text-[#8C1D18]">Test data</span>}
            </div>
            <p className="display mt-3 text-[clamp(22px,2.6vw,32px)] leading-[1.15]">{recs.summary}</p>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-[22px] bg-white/[0.07] p-5">
                <h3 className="label !text-fog">Fits and silhouettes</h3>
                <ul className="mt-3 flex flex-col gap-3">
                  {recs.fits.map((f) => <li key={f.title} className="text-[15px] leading-normal"><strong>{f.title}.</strong> <span className="text-fog">{f.why}</span></li>)}
                </ul>
              </div>
              <div className="rounded-[22px] bg-aurora p-5 text-ink">
                <h3 className="label !text-[#2A303B]">Styles to explore</h3>
                <ul className="mt-3 flex flex-col gap-3">
                  {recs.styles.map((s) => <li key={s.name} className="text-[15px] leading-normal"><strong>{s.name}.</strong> {s.why}</li>)}
                </ul>
              </div>
            </div>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {recs.categories.map((c) => (
              <section key={c.category} className="panel flex flex-col gap-4">
                <h3 className="display text-[26px] leading-[1.05]">{c.category}</h3>
                {c.items.map((item, i) => (
                  <ItemCard key={i} item={item} disabled={busy.editRecs} onSave={(next) => updateItem(c.category, i, next)} onRemove={() => updateItem(c.category, i, null)} />
                ))}
                {c.items.length === 0 && <p className="text-[15px] text-mute">You removed these. Regenerate to get new ones.</p>}
              </section>
            ))}
          </div>
          <button type="button" className="btn-primary w-fit" onClick={() => goTo(3)}>See your colour palette <ArrowRight aria-hidden="true" size={16} /></button>
        </div>
      )}
    </div>
  )
}
