import Reveal from '../ui/Reveal'

const reasons = [
  ['It starts with you', 'Recommendations come from your own photo, so the first screen already feels personal.'],
  ['See before you buy', 'Every outfit appears on your picture, which removes the guesswork of shopping from a hanger.'],
  ['No fitting-room queue', 'Try a whole rack in the time it takes to change once.'],
  ['Works on any screen', 'Use it on your phone at home or on the display in store.'],
]

export default function WhyAdBoard() {
  return (
    <section id="why" className="site flex flex-wrap gap-x-16 gap-y-10 pb-[72px] pt-6">
      <Reveal as="h2" className="h2 flex-[1_1_340px]">
        Why shoppers <span className="accent">choose</span> AdBoard
      </Reveal>
      <div className="flex min-w-0 flex-[2_1_520px] flex-col border-b border-ink">
        {reasons.map(([title, text], i) => (
          <Reveal key={title} delay={i * 0.06} className="flex flex-wrap gap-x-8 gap-y-2 border-t border-ink py-5">
            <h3 className="display flex-[1_1_220px] text-[26px] leading-[1.1]">{title}</h3>
            <p className="flex-[2_1_300px] text-base leading-[1.55] text-body">{text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
