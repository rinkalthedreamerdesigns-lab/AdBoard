import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Upload } from 'lucide-react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'
import { heroLooks } from '../../data/photos'
import MagneticButton from '../ui/MagneticButton'
import Photo from '../ui/Photo'

export default function Hero() {
  const scope = useRef(null)
  const [index, setIndex] = useState(0)
  const look = heroLooks[index]

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } })
      tl.from('[data-line]', { yPercent: 110, duration: 1.1, stagger: 0.12 })
        .from('[data-fade]', { y: 24, opacity: 0, duration: 0.8, stagger: 0.1 }, '-=0.7')
        .fromTo(
          '[data-mirror]',
          { clipPath: 'inset(100% 0% 0% 0%)' },
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.3, ease: 'power3.inOut', clearProps: 'clipPath' },
          0.1,
        )
        .from('[data-float]', { scale: 0, opacity: 0, duration: 0.8, stagger: 0.12, ease: 'back.out(1.6)' }, '-=0.5')
    }, scope)
    return () => ctx.revert()
  }, [])

  return (
    <section id="top" ref={scope} className="site flex flex-wrap items-center gap-x-14 gap-y-12 pb-14 pt-8">
      <div className="flex min-w-0 flex-[1.3_1_520px] flex-col gap-[26px]">
        <p data-fade className="eyebrow">AI fitting room</p>
        <h1 className="display text-[clamp(52px,7.8vw,116px)]">
          <span className="line-mask"><span data-line className="block">Wear it</span></span>
          <span className="line-mask"><span data-line className="block"><span className="accent">before</span> you</span></span>
          <span className="line-mask"><span data-line className="block">own it.</span></span>
        </h1>
        <p data-fade className="max-w-[46ch] text-[19px] leading-[1.55] text-body">
          Upload one photo. AdBoard finds outfits that suit you and shows each one on your own picture, so you
          choose with your eyes and not your imagination.
        </p>
        <div data-fade className="flex flex-wrap items-stretch gap-3.5">
          <a
            href="/studio"
            className="flex min-h-[44px] flex-[1_1_280px] items-center gap-3.5 rounded-[22px] border-[1.5px] border-dashed border-line bg-white/55 px-[18px] py-3.5 transition-colors hover:border-cobalt hover:bg-white"
          >
            <Upload aria-hidden="true" size={28} strokeWidth={1.6} />
            <span className="flex flex-col gap-0.5">
              <span className="text-[15px] font-bold">Upload your photo</span>
              <span className="text-[13px] text-mute">Opens the Studio. JPG, PNG or WebP</span>
            </span>
          </a>
          <MagneticButton
            href="/studio"
            className="flex items-center gap-2.5 rounded-full bg-ink px-[30px] py-[18px] text-[17px] font-bold text-white transition-colors hover:bg-cobalt"
          >
            Try your look <ArrowRight aria-hidden="true" size={18} strokeWidth={2} />
          </MagneticButton>
        </div>
      </div>

      <div className="relative flex min-w-0 flex-[1_1_380px] flex-col items-center gap-[22px]">
        <div
          data-mirror
          className="relative aspect-[400/520] w-[min(100%,400px)] overflow-hidden rounded-arch bg-aurora shadow-[inset_0_0_0_10px_rgba(255,255,255,.55),0_50px_80px_-50px_rgba(43,59,255,.45)]"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={look.id}
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-[10px] overflow-hidden rounded-[999px_999px_20px_20px]"
            >
              <Photo id={look.photo} alt={`Model wearing ${look.name}`} w={400} h={520} eager className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
          <div
            aria-hidden="true"
            className="absolute inset-x-[8%] h-0.5 animate-scan bg-[linear-gradient(90deg,transparent,#fff,transparent)] shadow-[0_0_22px_6px_rgba(255,255,255,.8)]"
          />
        </div>

        <div data-float aria-hidden="true" className="absolute right-[2%] top-[4%]">
          <div className="h-[84px] w-[84px] animate-float rounded-full bg-[radial-gradient(circle_at_30%_28%,#fff_0%,#C9D2FF_32%,#2B3BFF_100%)] shadow-[0_30px_40px_-20px_rgba(43,59,255,.6)]" />
        </div>
        <div data-float aria-hidden="true" className="absolute bottom-[24%] left-[-2%] [transform:rotateX(55deg)]">
          <div className="h-16 w-16 animate-float-slow rounded-full border-[14px] border-peach shadow-[inset_0_-6px_10px_rgba(14,17,22,.15),0_20px_30px_-16px_rgba(255,140,100,.7)]" />
        </div>
        <div data-float className="absolute left-0 top-[30%]">
          <div className="animate-float rounded-2xl border border-white bg-white/75 px-4 py-2.5 text-[13px] font-bold shadow-[0_16px_30px_-18px_rgba(14,17,22,.4)] backdrop-blur-[14px] [animation-delay:-1s] [animation-duration:8s]">
            Now showing
            <br />
            <span className="font-medium text-body">{look.name}</span>
          </div>
        </div>

        <div role="group" aria-label="Choose a look" className="flex flex-wrap justify-center gap-3">
          {heroLooks.map((l, i) => (
            <button
              key={l.id}
              type="button"
              aria-label={l.name}
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={`h-14 w-14 overflow-hidden rounded-full border-[3px] border-porcelain transition-[box-shadow,transform] duration-200 hover:scale-110 ${
                i === index ? 'shadow-[0_0_0_3px_#0E1116]' : 'shadow-[0_0_0_1px_rgba(14,17,22,.25)]'
              }`}
            >
              <Photo id={l.photo} alt="" w={112} h={112} eager className="h-full w-full" />
            </button>
          ))}
        </div>
        <p className="text-xs text-mute">Sample photography</p>
      </div>
    </section>
  )
}
