import { useEffect, useId, useRef, useState } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { AlertTriangle, ChevronsLeftRight, FlaskConical, Loader2, PlugZap, Upload } from 'lucide-react'

export const PROVIDER = { claude: "Anthropic's Claude API", gemini: "Google's Gemini API" }

export const human = (value) => (value ? String(value).replace(/_/g, ' ') : '')

export function ErrorNote({ children }) {
  if (!children) return null
  return (
    <p role="alert" className="flex items-start gap-2.5 rounded-2xl bg-[#FDECEA] px-4 py-3 text-[15px] font-semibold text-[#8C1D18]">
      <AlertTriangle aria-hidden="true" size={18} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

/** Shown when an AI provider has no API key. The feature stays off; nothing is faked. */
export function ServiceNotice({ title, envNames, children }) {
  const code = 'rounded bg-white/70 px-1.5 py-0.5 font-mono text-[13px]'
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-[#E0B252] bg-[#FFF6DD] px-4 py-3.5 text-[15px] leading-normal text-[#5C4300]">
      <PlugZap aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
      <div>
        <strong className="block text-[#3D2C00]">{title}</strong>
        {children} Add {envNames.map((name, i) => <span key={name}>{i > 0 && ' or '}<code className={code}>{name}</code></span>)} to{' '}
        <code className={code}>server/.env</code> and restart the server. To try the screens without any key, set{' '}
        <code className={code}>TEST_MODE=true</code> instead.
      </div>
    </div>
  )
}

/** Permanent banner while TEST_MODE is on. */
export function TestModeBanner() {
  return (
    <div role="status" className="flex items-start gap-3 rounded-2xl border-2 border-dashed border-[#B3261E] bg-[#FDECEA] px-4 py-3.5 text-[15px] leading-normal text-[#5F1410]">
      <FlaskConical aria-hidden="true" size={20} className="mt-0.5 shrink-0" />
      <div>
        <strong className="block text-[#8C1D18]">Test mode: sample data only</strong>
        No AI service is being called. The style profile, recommendations, palette and outfits are fixed samples that are
        the same for every photo, and the try-on returns your own photo unchanged.
      </div>
    </div>
  )
}

export function Spinner({ label }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Loader2 aria-hidden="true" size={18} className="animate-spin" />
      {label}
    </span>
  )
}

/** Sweeping light bar. Only ever rendered while a real request is in flight. */
export function ScanOverlay({ label }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-[inherit] bg-ink/25 backdrop-blur-[1px]">
      <div aria-hidden="true" className="absolute inset-x-0 h-24 -translate-y-1/2 animate-scan-fast bg-[linear-gradient(180deg,transparent,rgba(43,59,255,.45),transparent)]" />
      <div aria-hidden="true" className="absolute inset-x-[6%] h-0.5 animate-scan-fast bg-white shadow-[0_0_24px_8px_rgba(255,255,255,.85)]" />
      <p role="status" className="absolute inset-x-0 bottom-5 mx-auto w-fit rounded-full bg-white px-4 py-2 text-sm font-bold">
        <Spinner label={label} />
      </p>
    </div>
  )
}

/** Click-to-browse and drag-and-drop file picker. Calls onFile with an image File. */
export function FileDrop({ onFile, title, hint, className = '' }) {
  const id = useId()
  const [over, setOver] = useState(false)
  const [problem, setProblem] = useState('')

  const take = (file) => {
    if (!file) return
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return setProblem('Use a JPG, PNG or WebP image.')
    if (file.size > 10 * 1024 * 1024) return setProblem('That image is larger than 10 MB. Choose a smaller one.')
    setProblem('')
    onFile(file)
  }

  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        take(e.dataTransfer.files?.[0])
      }}
      className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-[28px] border-2 border-dashed p-8 text-center transition-colors ${
        over ? 'border-cobalt bg-white' : 'border-line bg-white/60 hover:border-cobalt hover:bg-white'
      } ${className}`}
    >
      <span aria-hidden="true" className="flex h-24 w-[72px] animate-float items-center justify-center rounded-[999px_999px_12px_12px] bg-aurora">
        <Upload size={28} strokeWidth={1.6} />
      </span>
      <span className="display text-[26px] leading-[1.05]">{over ? 'Release to add it' : title}</span>
      <span className="text-sm text-body">{hint}</span>
      {problem && <span role="alert" className="text-sm font-bold text-[#B3261E]">{problem}</span>}
      <input id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { take(e.target.files?.[0]); e.target.value = '' }} />
    </label>
  )
}

/** Draggable before/after comparison of two real images. */
export function CompareSlider({ before, after }) {
  const id = useId()
  const frame = useRef(null)
  const dragging = useRef(false)
  const [pos, setPos] = useState(50)
  const moveTo = (x) => {
    const r = frame.current.getBoundingClientRect()
    setPos(Math.round(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100))))
  }
  return (
    <div className="flex flex-col gap-3">
      <div
        ref={frame}
        onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); moveTo(e.clientX) }}
        onPointerMove={(e) => dragging.current && moveTo(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        className="relative mx-auto aspect-[3/4] w-full max-w-[460px] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-[28px] bg-porcelain"
      >
        <img src={after} alt="After: AI try-on result" draggable="false" className="absolute inset-0 h-full w-full object-contain" />
        <div className="absolute inset-0 bg-porcelain" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={before} alt="Before: your original photo" draggable="false" className="absolute inset-0 h-full w-full object-contain" />
        </div>
        <span className="absolute left-4 top-4 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-white">Before</span>
        <span className="absolute right-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold">After</span>
        <div aria-hidden="true" className="absolute inset-y-0 -ml-[1.5px] w-[3px] bg-white shadow-[0_0_0_1px_rgba(14,17,22,.2)]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 -ml-[22px] -mt-[22px] flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-[0_8px_20px_-6px_rgba(14,17,22,.5)]">
            <ChevronsLeftRight size={20} />
          </span>
        </div>
      </div>
      <label htmlFor={id} className="sr-only">Comparison position</label>
      <input id={id} type="range" min="0" max="100" value={pos} onChange={(e) => setPos(Number(e.target.value))} className="mx-auto h-11 w-full max-w-[460px] accent-cobalt" />
    </div>
  )
}

export function StepHeader({ eyebrow, title, accent, after = '', children }) {
  const ref = useRef(null)
  // GSAP: the heading rises in when a step opens.
  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from(ref.current.children, { y: 28, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out' })
    })
    return () => ctx.revert()
  }, [])
  return (
    <header ref={ref} className="flex flex-col gap-3">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="display text-[clamp(32px,4vw,54px)]">
        {title} <span className="accent">{accent}</span>
        {after}
      </h1>
      {children && <p className="max-w-[62ch] text-[17px] leading-[1.55] text-body">{children}</p>}
    </header>
  )
}
