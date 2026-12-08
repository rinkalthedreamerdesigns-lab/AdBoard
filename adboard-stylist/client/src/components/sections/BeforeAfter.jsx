import { useId, useRef, useState } from 'react'
import { ChevronsLeftRight } from 'lucide-react'
import { comparison } from '../../data/photos'
import Photo from '../ui/Photo'
import Reveal from '../ui/Reveal'

export default function BeforeAfter() {
  const id = useId()
  const frame = useRef(null)
  const dragging = useRef(false)
  const [pos, setPos] = useState(50)

  const moveTo = (clientX) => {
    const r = frame.current.getBoundingClientRect()
    setPos(Math.round(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100))))
  }

  return (
    <section id="compare" className="site flex flex-wrap-reverse items-center gap-x-16 gap-y-10 py-12">
      <Reveal className="flex min-w-0 flex-[1_1_380px] flex-col gap-[22px]">
        <h2 className="display text-[clamp(36px,4.6vw,64px)]">
          Same you. <span className="accent">New</span> wardrobe.
        </h2>
        <p className="max-w-[42ch] text-[17px] leading-[1.55] text-body">
          Drag the handle to compare two outfits on one model. The slider also works with the arrow keys.
        </p>
        <p className="max-w-[46ch] rounded-2xl bg-white px-4 py-3 text-sm leading-normal text-body">
          <strong className="text-ink">Sample photography.</strong> Both pictures are real photos from one shoot, not an
          AI result. Your own before and after is generated in the Studio.
        </p>
        <label htmlFor={id} className="text-sm font-bold">Comparison position</label>
        <input
          id={id}
          type="range"
          min="0"
          max="100"
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="h-11 w-[min(100%,360px)] accent-cobalt"
        />
      </Reveal>

      <Reveal delay={0.1} className="min-w-0 flex-[1_1_380px]">
        <div
          ref={frame}
          onPointerDown={(e) => {
            dragging.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            moveTo(e.clientX)
          }}
          onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          className="relative mx-auto aspect-[4/5] w-full max-w-[520px] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[36px] bg-white"
        >
          <Photo id={comparison.after.photo} alt={`Second outfit: ${comparison.after.label}`} w={520} h={650} className="absolute inset-0 h-full w-full" imgClassName="grayscale" />
          <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
            <Photo id={comparison.before.photo} alt={`First outfit: ${comparison.before.label}`} w={520} h={650} className="absolute inset-0 h-full w-full" imgClassName="grayscale" />
          </div>
          <span className="absolute left-[18px] top-[18px] rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white">{comparison.before.label}</span>
          <span className="absolute right-[18px] top-[18px] rounded-full bg-white px-3 py-1.5 text-xs font-bold">{comparison.after.label}</span>
          <div aria-hidden="true" className="absolute inset-y-0 -ml-[1.5px] w-[3px] bg-white shadow-[0_0_0_1px_rgba(14,17,22,.2)]" style={{ left: `${pos}%` }}>
            <span className="absolute left-1/2 top-1/2 -ml-[22px] -mt-[22px] flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_8px_20px_-6px_rgba(14,17,22,.5)]">
              <ChevronsLeftRight size={20} />
            </span>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
