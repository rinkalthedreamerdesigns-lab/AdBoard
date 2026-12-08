import { motion } from 'framer-motion'
import { styleTiles } from '../../data/photos'
import Photo from '../ui/Photo'
import Reveal from '../ui/Reveal'

export default function Styles({ onPick }) {
  return (
    <section id="styles" className="site flex flex-col gap-8 pb-10 pt-[72px]">
      <Reveal as="h2" className="h2">
        Explore by <span className="accent">mood</span>
      </Reveal>
      <div className="flex flex-wrap items-end gap-5">
        {styleTiles.map((t, i) => (
          <Reveal key={t.name} delay={i * 0.08} className={`flex ${t.size}`}>
            <motion.a
              href="#trending"
              onClick={() => onPick(t.name)}
              whileHover="hover"
              initial="rest"
              animate="rest"
              variants={{ rest: { y: 0 }, hover: { y: -8 } }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="relative h-full w-full overflow-hidden rounded-[32px] text-white"
            >
              <motion.div
                variants={{ rest: { scale: 1 }, hover: { scale: 1.08 } }}
                transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}
                className="absolute inset-0"
              >
                <Photo id={t.photo} alt={`${t.name} style: ${t.blurb}`} w={560} h={680} className="h-full w-full" />
              </motion.div>
              <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(14,17,22,0)_35%,rgba(14,17,22,.82)_100%)]" />
              <span className="absolute bottom-[26px] left-7 flex flex-col gap-1.5">
                <span className="display text-[38px]">{t.name}</span>
                <span className="text-[15px] text-[#E6E9EF]">{t.blurb}</span>
              </span>
            </motion.a>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
