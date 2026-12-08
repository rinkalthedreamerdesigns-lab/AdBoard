import { ArrowRight } from 'lucide-react'
import MagneticButton from '../ui/MagneticButton'
import Parallax from '../ui/Parallax'
import Reveal from '../ui/Reveal'

export default function FinalCTA() {
  return (
    <section id="start" className="relative mx-3 overflow-hidden rounded-[48px] bg-ink px-6 py-[88px] text-white">
      <Parallax aria-hidden="true" className="absolute left-1/2 top-[30%] -ml-[360px] h-[720px] w-[720px]">
        <div className="h-full w-full rounded-full bg-[radial-gradient(circle,#2B3BFF_0%,rgba(185,162,255,.55)_38%,transparent_68%)] opacity-70 blur-[30px]" />
      </Parallax>
      <Reveal className="relative mx-auto flex max-w-[1100px] flex-col items-center gap-7 text-center">
        <h2 className="display text-[clamp(44px,7vw,100px)]">
          Your mirror is <span className="accent !text-peach">ready</span>
        </h2>
        <p className="max-w-[44ch] text-[19px] leading-[1.55] text-[#DDE1E7]">
          One photo is all it takes to see your next favourite outfit on you.
        </p>
        <MagneticButton
          href="/studio"
          className="flex items-center gap-2.5 rounded-full bg-white px-[38px] py-[22px] text-[19px] font-bold text-ink transition-colors hover:bg-cobalt hover:text-white"
        >
          Upload your photo <ArrowRight aria-hidden="true" size={20} strokeWidth={2} />
        </MagneticButton>
      </Reveal>
    </section>
  )
}
