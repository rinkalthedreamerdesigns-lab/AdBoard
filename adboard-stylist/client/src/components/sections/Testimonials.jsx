import { motion } from 'framer-motion'
import Reveal from '../ui/Reveal'

// Placeholders. Replace with real customer reviews before launch.
const quotes = [
  { quote: '[Customer quote about finding an outfit that suited them]', by: '[Customer name, city]', card: 'bg-white', text: 'text-ink' },
  { quote: '[Customer quote about trying clothes without a fitting room]', by: '[Customer name, city]', card: 'border border-white bg-white/55 backdrop-blur-md', text: 'text-ink' },
  { quote: '[Store owner quote about shoppers using the display]', by: '[Retailer name, store]', card: 'bg-ink', text: 'text-white' },
]

export default function Testimonials() {
  return (
    <section id="voices" className="site flex flex-col gap-9 pb-[72px]">
      <Reveal as="h2" className="h2">
        In their <span className="accent">words</span>
      </Reveal>
      <div className="flex flex-wrap gap-5">
        {quotes.map((q, i) => (
          <Reveal key={q.quote} delay={i * 0.1} className="flex flex-[1_1_280px]">
            <motion.figure
              whileHover={{ y: -8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className={`flex w-full flex-col gap-5 rounded-[28px] p-[30px] ${q.card} ${q.text}`}
            >
              <blockquote className="font-serif text-[25px] italic leading-[1.2]">{q.quote}</blockquote>
              <figcaption className="text-sm font-bold">{q.by}</figcaption>
            </motion.figure>
          </Reveal>
        ))}
      </div>
      <p className="text-[13px] text-mute">Placeholders. Add real customer reviews before launch.</p>
    </section>
  )
}
