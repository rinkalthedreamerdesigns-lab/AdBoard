import Reveal from '../ui/Reveal'

const palette = ['#27348B', '#F2A900', '#C2185B', '#9DB8A0']
const glass = 'flex w-full flex-col gap-[18px] rounded-[28px] border border-white/15 bg-white/[0.07] p-7'
const label = 'text-sm font-bold uppercase tracking-[0.14em]'

export default function Recommendations() {
  return (
    <section id="picks" className="mx-3 mt-8 rounded-[48px] bg-ink px-6 py-[72px] text-white">
      <div className="mx-auto flex max-w-site flex-col gap-12">
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="h2 max-w-[13ch]">
            Picked for you, <span className="accent !text-peach">not</span> for everyone
          </h2>
          <span className="rounded-full border border-[#5A6170] px-3.5 py-2 text-[13px] font-semibold text-fog">
            Example result
          </span>
        </Reveal>
        <div className="flex flex-wrap gap-5">
          <Reveal className="flex flex-[1_1_260px]">
            <div className={glass}>
              <h3 className={`${label} text-fog`}>Colours that flatter you</h3>
              <div className="flex gap-2.5">
                {palette.map((c) => (
                  <span key={c} style={{ background: c }} className="h-[72px] flex-1 rounded-[14px]" />
                ))}
              </div>
              <p className="text-[15px] leading-normal text-fog">Deep indigo, marigold, rose and sage.</p>
            </div>
          </Reveal>
          <Reveal delay={0.1} className="flex flex-[1_1_260px]">
            <div className={glass}>
              <h3 className={`${label} text-fog`}>Cuts that fit you</h3>
              <p className="display text-[34px] leading-[1.05]">Straight kurtas, relaxed trousers, cropped jackets</p>
            </div>
          </Reveal>
          <Reveal delay={0.2} className="flex flex-[1_1_260px]">
            <div className="flex w-full flex-col gap-[18px] rounded-[28px] bg-aurora p-7 text-ink">
              <h3 className={`${label} text-[#2A303B]`}>Your style type</h3>
              <p className="display text-[34px] leading-[1.05]">
                Modern <span className="accent">classic</span>
              </p>
              <p className="text-[15px] leading-normal text-[#2A303B]">Clean lines with one bold colour per outfit.</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
