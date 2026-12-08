import { ArrowRight, Upload } from 'lucide-react'
import Reveal from '../ui/Reveal'

const tips = [
  { dot: 'bg-cobalt', text: 'Stand straight, head to toe in frame' },
  { dot: 'bg-[#FF8A5C]', text: 'Face a window or other even light' },
  { dot: 'bg-ink', text: 'Choose a plain background' },
]

export default function UploadPhoto() {
  return (
    <section id="upload" className="site flex flex-wrap items-center gap-x-14 gap-y-10 py-12">
      <Reveal className="min-w-0 flex-[1_1_420px]">
        <a
          href="/studio"
          className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-[36px] border-2 border-dashed border-line bg-white/55 p-9 text-center transition-colors hover:border-cobalt hover:bg-white"
        >
          <span aria-hidden="true" className="flex h-32 w-24 animate-float items-center justify-center rounded-[999px_999px_14px_14px] bg-aurora">
            <Upload size={34} strokeWidth={1.6} />
          </span>
          <span className="display text-[30px] leading-[1.05]">Upload your photo</span>
          <span className="text-[15px] text-body">Opens the Studio, where you choose and confirm your picture</span>
        </a>
      </Reveal>
      <Reveal delay={0.1} className="flex min-w-0 flex-[1_1_380px] flex-col gap-6">
        <h2 className="display text-[clamp(36px,4.6vw,64px)]">
          Start with <span className="accent">one</span> photo
        </h2>
        <p className="max-w-[44ch] text-[17px] leading-[1.55] text-body">
          A clear picture gives the most accurate result. Three things help:
        </p>
        <ul className="flex flex-col gap-3 text-base font-semibold">
          {tips.map((t) => (
            <li key={t.text} className="flex items-center gap-3 rounded-2xl bg-white px-[18px] py-3.5">
              <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${t.dot}`} />
              {t.text}
            </li>
          ))}
        </ul>
        <a href="/studio" className="flex w-fit items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-bold text-white hover:bg-cobalt">
          Open the Studio <ArrowRight aria-hidden="true" size={16} />
        </a>
        <p className="text-sm text-mute">
          Your photo is only processed after you agree in the Studio, and you can delete it at any time.
        </p>
      </Reveal>
    </section>
  )
}
