import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { navLinks } from '../../data/photos'

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-30 px-4 py-4 sm:px-6">
      <nav
        aria-label="Main"
        className="relative mx-auto flex max-w-site items-center justify-between gap-6 rounded-full border border-white/90 bg-white/60 py-2.5 pl-[22px] pr-3 shadow-[0_10px_30px_-18px_rgba(14,17,22,.35)] backdrop-blur-[18px]"
      >
        <a href="#top" className="display flex items-center gap-2 text-[22px]">
          <span aria-hidden="true" className="h-[18px] w-3 rounded-[999px_999px_0_0] bg-[linear-gradient(160deg,#FFB79A,#B9A2FF_55%,#8FD0FF)]" />
          AdBoard
        </a>

        <div className="hidden gap-7 text-[15px] font-semibold md:flex">
          {navLinks.map((l) => (
            <a key={l.href} href={l.href} className="hover:text-cobalt">
              {l.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/studio"
            className="whitespace-nowrap rounded-full bg-ink px-4 py-[13px] text-[15px] font-bold text-white hover:bg-cobalt sm:px-[22px]"
          >
            Try your look
          </a>
          <button
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white md:hidden"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
              className="absolute left-0 right-0 top-[calc(100%+10px)] flex flex-col rounded-[28px] border border-white bg-white/95 p-3 shadow-[0_24px_48px_-24px_rgba(14,17,22,.4)] backdrop-blur-xl md:hidden"
            >
              {navLinks.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="display rounded-2xl px-4 py-3.5 text-[26px] hover:bg-porcelain"
                >
                  {l.label}
                </motion.a>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}
