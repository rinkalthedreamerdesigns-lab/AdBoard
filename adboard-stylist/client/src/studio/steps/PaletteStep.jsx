import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Plus, X } from 'lucide-react'
import { useStudio } from '../StudioContext'
import { ErrorNote, StepHeader } from '../components/bits'

const GROUPS = [
  { key: 'best', title: 'Best matching colours', text: 'Your most flattering shades. Wear these close to your face.' },
  { key: 'neutrals', title: 'Neutrals', text: 'The base of your wardrobe: trousers, jackets, shoes.' },
  { key: 'complementary', title: 'Complementary colours', text: 'Accents that lift the best colours.' },
  { key: 'experiment', title: 'Colours to experiment with', text: 'Bolder choices worth trying in small doses.' },
]

function AddSwatch({ onAdd, disabled }) {
  const [open, setOpen] = useState(false)
  const [hex, setHex] = useState('#2B3BFF')
  const [name, setName] = useState('')
  if (!open) {
    return <button type="button" disabled={disabled} onClick={() => setOpen(true)} className="flex h-[92px] w-[76px] flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-line text-xs font-bold text-mute hover:border-cobalt hover:text-cobalt"><Plus aria-hidden="true" size={18} /> Add</button>
  }
  return (
    <form className="flex flex-wrap items-end gap-2 rounded-2xl bg-porcelain p-3" onSubmit={(e) => { e.preventDefault(); onAdd({ name: name.trim() || hex.toUpperCase(), hex, edited: true }); setOpen(false); setName('') }}>
      <label className="flex flex-col gap-1"><span className="label">Colour</span><input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-white" /></label>
      <label className="flex flex-col gap-1"><span className="label">Name</span><input className="field !w-36" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" /></label>
      <button type="submit" className="btn-primary !px-4">Add</button>
      <button type="button" className="btn-ghost !px-4" onClick={() => setOpen(false)}>Cancel</button>
    </form>
  )
}

export default function PaletteStep({ goTo }) {
  const { recommendations: recs, busy, errors, saveRecommendations } = useStudio()

  if (!recs) {
    return (
      <div className="flex flex-col gap-8">
        <StepHeader eyebrow="Step 4 of 6" title="My colour" accent="palette" />
        <div className="panel flex flex-col items-start gap-4 text-[15px] text-body">
          Your palette is created together with your recommendations. Generate those first.
          <button type="button" className="btn-primary" onClick={() => goTo(2)}>Go to recommendations</button>
        </div>
      </div>
    )
  }

  const setGroup = (key, swatches) => saveRecommendations({ ...recs, palette: { ...recs.palette, [key]: swatches } })
  const combos = recs.palette.best.slice(0, 3).map((top, i) => ({ top, bottom: recs.palette.neutrals[i % Math.max(recs.palette.neutrals.length, 1)] })).filter((c) => c.bottom)

  return (
    <div className="flex flex-col gap-8">
      <StepHeader eyebrow="Step 4 of 6" title="My colour" accent="palette">
        Generated from your style profile and preferences. Remove any colour you dislike or add your own; the palette is
        yours to edit.
      </StepHeader>
      <ErrorNote>{errors.editRecs}</ErrorNote>

      <div className="grid gap-5 lg:grid-cols-2">
        {GROUPS.map((g) => (
          <section key={g.key} className="panel flex flex-col gap-4">
            <div><h2 className="display text-[24px] leading-[1.1]">{g.title}</h2><p className="mt-1.5 text-[15px] text-body">{g.text}</p></div>
            <motion.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }} className="flex flex-wrap gap-3">
              {recs.palette[g.key].map((s, i) => (
                <motion.li key={`${s.hex}-${i}`} variants={{ hidden: { opacity: 0, y: 18, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }} whileHover={{ y: -6 }} className="group relative flex w-[76px] flex-col gap-1.5">
                  <span style={{ background: s.hex }} className="h-[64px] rounded-2xl shadow-[inset_0_0_0_1px_rgba(14,17,22,.12)]" />
                  <span className="text-xs font-bold leading-tight">{s.name}</span>
                  <span className="font-mono text-[11px] uppercase text-mute">{s.hex}</span>
                  <button type="button" aria-label={`Remove ${s.name}`} disabled={busy.editRecs} onClick={() => setGroup(g.key, recs.palette[g.key].filter((_, j) => j !== i))} className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-ink text-white opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"><X aria-hidden="true" size={14} /></button>
                </motion.li>
              ))}
              <li><AddSwatch disabled={busy.editRecs} onAdd={(s) => setGroup(g.key, [...recs.palette[g.key], s])} /></li>
            </motion.ul>
          </section>
        ))}
      </div>

      {combos.length > 0 && (
        <section className="flex flex-col gap-4">
          <h2 className="display text-[28px]">Combinations that work</h2>
          <div className="flex flex-wrap gap-5">
            {combos.map((c, i) => (
              <motion.div key={i} whileHover={{ y: -6 }} className="flex flex-[1_1_200px] flex-col gap-3 rounded-[28px] bg-white p-4">
                <div className="flex h-[150px] overflow-hidden rounded-[20px] shadow-[inset_0_0_0_1px_rgba(14,17,22,.1)]">
                  <span style={{ background: c.top.hex }} className="flex-[3]" />
                  <span style={{ background: c.bottom.hex }} className="flex-[2]" />
                </div>
                <p className="text-[15px] font-bold">{c.top.name} with {c.bottom.name}</p>
              </motion.div>
            ))}
          </div>
          <p className="text-sm text-mute">The wider block is the main colour; the narrower one is the neutral to pair it with.</p>
        </section>
      )}
      <button type="button" className="btn-primary w-fit" onClick={() => goTo(4)}>Build outfits <ArrowRight aria-hidden="true" size={16} /></button>
    </div>
  )
}
