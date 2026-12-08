const head = 'text-xs font-semibold uppercase tracking-[0.14em] text-mute'
const col = 'flex flex-col gap-3 text-[15px] font-semibold'

export default function Footer() {
  return (
    <footer className="site flex flex-col gap-10 pb-9 pt-14">
      <div className="flex flex-wrap justify-between gap-x-16 gap-y-8">
        <p className="max-w-[34ch] flex-[1_1_280px] text-[17px] leading-[1.55] text-body">
          AdBoard is an AI fitting room. Upload a photo, get outfits that suit you, and see them on yourself.
        </p>
        <nav aria-label="Product" className={col}>
          <span className={head}>Product</span>
          <a href="#how" className="hover:text-cobalt">How it works</a>
          <a href="#tryon" className="hover:text-cobalt">Virtual try-on</a>
          <a href="#styles" className="hover:text-cobalt">Styles</a>
          <a href="#trending" className="hover:text-cobalt">Trending</a>
        </nav>
        <nav aria-label="Company" className={col}>
          <span className={head}>Company</span>
          <a href="#why" className="hover:text-cobalt">Why AdBoard</a>
          <a href="#voices" className="hover:text-cobalt">Reviews</a>
          <a href="#upload" className="hover:text-cobalt">Get started</a>
          <a href="#top" className="hover:text-cobalt">Back to top</a>
        </nav>
        <div className={col}>
          <span className={head}>Say hello</span>
          <span>[contact email]</span>
          <span>[Instagram handle]</span>
        </div>
      </div>
      <div aria-hidden="true" className="display whitespace-nowrap bg-wordmark bg-clip-text text-[clamp(84px,20vw,220px)] leading-[0.8] tracking-[-0.06em] text-transparent">
        AdBoard
      </div>
      <p className="text-[13px] text-mute">
        © 2026 AdBoard. A product of The Dreamer Designs. Sample photography from{' '}
        <a href="https://unsplash.com" className="underline hover:text-cobalt">Unsplash</a> photographers; see CREDITS.md.
      </p>
    </footer>
  )
}
