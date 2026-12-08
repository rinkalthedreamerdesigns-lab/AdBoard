const WORDS = ['Upload', 'match', 'Try on', 'lehengas', 'Kurtas', 'co-ords', 'Sarees', 'denim', 'Blazers', 'festive']

/** Endless moving type strip. The list is doubled so the loop is seamless. */
export default function Marquee() {
  const row = [...WORDS, ...WORDS]
  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-ink bg-white py-[18px]">
      <div className="display flex w-max animate-marquee gap-10 whitespace-nowrap text-[38px]">
        {row.map((word, i) => (
          <span key={i} className={i % 2 ? 'accent' : ''}>
            {word}
          </span>
        ))}
      </div>
    </div>
  )
}
