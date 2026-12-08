import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Bookmark, BookmarkCheck, Trash2 } from 'lucide-react'
import { useStudio } from '../StudioContext'
import Photo from '../../components/ui/Photo'
import { ErrorNote, StepHeader } from '../components/bits'

const TYPE_LABEL = { top: 'Top', bottom: 'Bottom', layer: 'Layer', dress: 'Dress', ethnic: 'Ethnic wear', shoes: 'Shoes', accessory: 'Accessory' }

export default function OutfitsStep({ goTo }) {
  const { recommendations: recs, occasions, outfits, product, busy, errors, saveOutfit, removeOutfit } = useStudio()
  const [occasion, setOccasion] = useState(occasions[0] || 'Daily wear')

  if (!recs) {
    return (
      <div className="flex flex-col gap-8">
        <StepHeader eyebrow="Step 5 of 6" title="Outfit" accent="generator" />
        <div className="panel flex flex-col items-start gap-4 text-[15px] text-body">
          Outfits are built from your recommendations. Generate those first.
          <button type="button" className="btn-primary" onClick={() => goTo(2)}>Go to recommendations</button>
        </div>
      </div>
    )
  }

  const outfit = recs.outfits.find((o) => o.occasion === occasion)
  const pieces = outfit ? outfit.piece_ids.map(product).filter(Boolean) : []
  const isSaved = outfit && outfits.some((o) => o.name === outfit.name && o.occasion === outfit.occasion)

  return (
    <div className="flex flex-col gap-8">
      <StepHeader eyebrow="Step 5 of 6" title="Outfit" accent="generator">
        One complete outfit for each occasion, put together from the sample catalogue to suit your palette and profile.
        Save the ones you like to your dashboard.
      </StepHeader>

      <div role="tablist" aria-label="Occasion" className="flex flex-wrap gap-2">
        {occasions.map((o) => (
          <button key={o} type="button" role="tab" aria-selected={o === occasion} onClick={() => setOccasion(o)} className={`btn border border-ink ${o === occasion ? 'bg-ink text-white' : 'hover:bg-white'}`}>{o}</button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {outfit && pieces.length > 0 ? (
          <motion.div key={occasion} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.3 }} className="panel flex flex-col gap-6">
            <div><p className="label">{outfit.occasion}</p><h2 className="display mt-2 text-[clamp(28px,3.4vw,42px)]">{outfit.name}</h2></div>
            <motion.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08 } } }} className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
              {pieces.map((p) => (
                <motion.li key={p.id} variants={{ hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } }} whileHover={{ y: -6 }} className="group flex flex-col gap-2.5">
                  <Photo id={p.photo} alt={p.name} w={240} h={320} className="aspect-[3/4] rounded-[20px]" imgClassName="group-hover:scale-[1.08]" />
                  <p className="text-xs font-bold uppercase tracking-[0.12em] text-mute">{TYPE_LABEL[p.type]}</p>
                  <p className="text-[15px] font-bold leading-tight">{p.name}</p>
                </motion.li>
              ))}
            </motion.ul>
            <p className="max-w-[70ch] text-[15px] leading-normal text-body"><strong className="text-ink">Why it suits you:</strong> {outfit.why}</p>
            <ErrorNote>{errors.outfits}</ErrorNote>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn-primary" disabled={isSaved || busy.outfits} onClick={() => saveOutfit(outfit)}>
                {isSaved ? <><BookmarkCheck aria-hidden="true" size={17} /> Saved</> : <><Bookmark aria-hidden="true" size={17} /> Save outfit</>}
              </button>
              <button type="button" className="btn-ghost" onClick={() => goTo(5)}>Try clothing on my photo <ArrowRight aria-hidden="true" size={16} /></button>
              <span className="text-sm text-mute">Sample products, shown with stock photography.</span>
            </div>
          </motion.div>
        ) : (
          <p className="panel text-[15px] text-body">No outfit was generated for this occasion. Regenerate your recommendations to fill it in.</p>
        )}
      </AnimatePresence>

      <section className="flex flex-col gap-4">
        <h2 className="display text-[28px]">Saved outfits</h2>
        {outfits.length === 0 ? (
          <p className="text-[15px] text-mute">Nothing saved yet. Outfits you save appear here and stay with this browser.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {outfits.map((o) => {
              const saved = (o.piece_ids || []).map(product).filter(Boolean)
              return (
                <motion.article layout key={o.id} whileHover={{ y: -4 }} className="flex items-center gap-4 rounded-[22px] bg-white p-3.5">
                  <div className="flex shrink-0 -space-x-3">
                    {saved.slice(0, 3).map((p) => <Photo key={p.id} id={p.photo} alt="" w={112} h={144} className="h-[72px] w-14 rounded-xl ring-2 ring-white" />)}
                  </div>
                  <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-[0.12em] text-mute">{o.occasion}</p><h3 className="truncate text-[16px] font-bold">{o.name}</h3><p className="truncate text-sm text-body">{saved.map((p) => p.name).join(' · ')}</p></div>
                  <button type="button" aria-label={`Remove ${o.name}`} disabled={busy.outfits} onClick={() => removeOutfit(o.id)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-porcelain"><Trash2 aria-hidden="true" size={17} /></button>
                </motion.article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
