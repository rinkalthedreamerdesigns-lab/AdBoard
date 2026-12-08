import { motion } from 'framer-motion'
import Reveal from '../ui/Reveal'

const steps = [
  {
    n: '01', title: 'Upload a photo',
    text: 'Take a selfie or pick a full-length picture from your gallery.',
    card: 'bg-white', num: 'text-cobalt', body: 'text-body', offset: '',
  },
  {
    n: '02', title: 'Get outfits that suit you',
    text: 'AdBoard reads your photo and lines up clothing picked for you.',
    card: 'bg-ink text-white', num: 'text-peach', body: 'text-fog', offset: 'md:mt-5',
  },
  {
    n: '03', title: 'See it on you',
    text: 'Tap any outfit and watch it appear on your own picture. Save or share the ones you love.',
    card: 'bg-aurora', num: 'text-ink', body: 'text-[#2A303B]', offset: 'md:mt-10',
  },
]

export default function HowItWorks() {
  return (
    <section id="how" className="site flex flex-col gap-11 pb-16 pt-20">
      <Reveal className="flex flex-wrap items-end justify-between gap-5">
        <h2 className="h2 max-w-[12ch]">
          Three steps to <span className="accent">your</span> look
        </h2>
        <p className="max-w-[38ch] text-[17px] leading-[1.55] text-body">
          No measuring tape and no fitting-room queue. The whole flow takes one photo and a few taps.
        </p>
      </Reveal>
      <div className="flex flex-wrap gap-6">
        {steps.map((s, i) => (
          <Reveal key={s.n} delay={i * 0.12} className={`flex flex-[1_1_280px] ${s.offset}`}>
            <motion.article
              whileHover={{ y: -8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className={`flex w-full flex-col gap-3.5 rounded-[28px] p-[30px] ${s.card}`}
            >
              <span className={`display text-[76px] ${s.num}`}>{s.n}</span>
              <h3 className="display text-[28px] leading-[1.05]">{s.title}</h3>
              <p className={`text-base leading-[1.55] ${s.body}`}>{s.text}</p>
            </motion.article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
