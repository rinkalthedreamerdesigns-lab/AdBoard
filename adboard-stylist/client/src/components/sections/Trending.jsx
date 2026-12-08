import { AnimatePresence, motion } from 'framer-motion'
import { categories, trending } from '../../data/photos'
import Photo from '../ui/Photo'
import Reveal from '../ui/Reveal'

export default function Trending({ category, onCategory }) {
  const items = category === 'All' ? trending : trending.filter((t) => t.cat === category)

  return (
    <section id="trending" className="flex flex-col gap-7 pb-16 pt-8">
      <div className="site flex flex-wrap items-end justify-between gap-5">
        <Reveal as="h2" className="h2">
          Trending <span className="accent">this</span> week
        </Reveal>
        <div role="group" aria-label="Filter by style" className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={c === category}
              onClick={() => onCategory(c)}
              className={`min-h-[44px] rounded-full border border-ink px-[18px] text-sm font-bold transition-colors duration-200 ${
                c === category ? 'bg-ink text-white' : 'bg-transparent text-ink hover:bg-white'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-label="Trending outfits, sample products"
        className="flex snap-x snap-mandatory scroll-px-6 gap-5 overflow-x-auto px-6 pb-7 pt-3 [scrollbar-width:thin]"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {items.map((t) => (
            <motion.article
              key={t.id}
              layout
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              whileHover={{ y: -8 }}
              transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
              className="group flex flex-[0_0_264px] snap-start flex-col gap-3.5 rounded-[28px] bg-white p-3.5 hover:shadow-[0_28px_48px_-28px_rgba(14,17,22,.4)]"
            >
              <Photo id={t.photo} alt={t.name} w={236} h={300} className="aspect-[236/300] rounded-arch-sm" imgClassName="group-hover:scale-[1.08]" />
              <div className="flex items-baseline justify-between gap-2.5 px-1.5">
                <h3 className="text-[17px] font-bold leading-tight">{t.name}</h3>
                <span className="shrink-0 text-[13px] text-mute">{t.cat}</span>
              </div>
              <div className="mt-auto flex items-center justify-between gap-2.5 px-1.5 pb-1.5">
                <span className="rounded-full bg-porcelain px-2.5 py-1 text-xs font-bold text-mute">Sample product</span>
                <a href="/studio" className="rounded-full bg-ink px-[18px] py-3 text-sm font-bold text-white hover:bg-cobalt">
                  Try this
                </a>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>
      <p className="site text-[13px] text-mute">Sample products with stock photography. Connect your catalogue to show real items and prices.</p>
    </section>
  )
}
