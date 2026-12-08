import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Info } from 'lucide-react'
import { demoLooks } from '../../data/photos'
import Parallax from '../ui/Parallax'
import Photo from '../ui/Photo'
import Reveal from '../ui/Reveal'

export default function TryOnDemo() {
  const [index, setIndex] = useState(0)
  const look = demoLooks[index]

  return (
    <section id="tryon" className="site flex flex-wrap items-center gap-x-16 gap-y-12 pb-16 pt-20">
      <Parallax className="relative mx-auto w-full min-w-0 flex-[0_1_360px]">
        <div className="relative aspect-[360/480] overflow-hidden rounded-arch bg-white shadow-[0_50px_80px_-50px_rgba(14,17,22,.4)]">
          <AnimatePresence initial={false}>
            <motion.div
              key={look.id}
              initial={{ clipPath: 'inset(0 0 100% 0)' }}
              animate={{ clipPath: 'inset(0 0 0% 0)' }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute inset-0"
            >
              <Photo id={look.photo} alt={`Model wearing ${look.name}`} w={360} h={480} className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
        </div>
      </Parallax>

      <Reveal className="flex min-w-0 flex-[1_1_460px] flex-col gap-7">
        <h2 className="h2">
          Tap an outfit. <span className="accent">Watch</span> it change.
        </h2>
        <p className="flex max-w-[52ch] items-start gap-3 rounded-2xl bg-white px-4 py-3.5 text-[15px] leading-normal text-body">
          <Info aria-hidden="true" size={20} className="mt-0.5 shrink-0 text-cobalt" />
          <span>
            <strong className="text-ink">Sample looks.</strong> These are stock photos of different models, shown to
            demonstrate browsing. Try-on with your own photo happens in the Studio.
          </span>
        </p>
        <div role="group" aria-label="Looks to browse" className="flex flex-col gap-2">
          {demoLooks.map((l, i) => {
            const active = i === index
            return (
              <motion.button
                key={l.id}
                type="button"
                aria-pressed={active}
                onClick={() => setIndex(i)}
                whileHover={{ x: 6 }}
                whileTap={{ scale: 0.98 }}
                className={`flex min-h-[60px] items-center gap-4 rounded-[18px] py-1.5 pl-1.5 pr-[18px] text-left transition-colors duration-200 ${
                  active ? 'bg-ink text-white' : 'bg-white text-ink'
                }`}
              >
                <Photo id={l.photo} alt="" w={96} h={96} className="h-12 w-12 shrink-0 rounded-xl" />
                <span className="flex-1 text-base font-bold">{l.name}</span>
                <span className="text-[13px] opacity-75">{l.tag}</span>
              </motion.button>
            )
          })}
        </div>
        <a href="/studio" className="flex w-fit items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-[15px] font-bold text-white hover:bg-cobalt">
          Try it on your photo <ArrowRight aria-hidden="true" size={16} />
        </a>
      </Reveal>
    </section>
  )
}
