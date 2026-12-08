import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../lib/gsap'

const HEADER_OFFSET = -96

/**
 * Smooth scrolling with Lenis, kept in sync with GSAP ScrollTrigger.
 * Also makes every in-page link (href="#id") scroll to its section.
 * Falls back to native scrolling when the visitor prefers reduced motion.
 */
export default function useSmoothScroll() {
  useEffect(() => {
    const reduced = prefersReducedMotion()
    let lenis = null
    let tick = null

    if (!reduced) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      tick = (time) => lenis.raf(time * 1000)
      gsap.ticker.add(tick)
      gsap.ticker.lagSmoothing(0)
    }

    const onClick = (event) => {
      const link = event.target.closest('a[href^="#"]')
      if (!link) return
      const id = link.getAttribute('href').slice(1)
      const target = id ? document.getElementById(id) : document.body
      if (!target) return
      event.preventDefault()
      if (lenis) lenis.scrollTo(target, { offset: HEADER_OFFSET })
      else {
        const top = target.getBoundingClientRect().top + window.scrollY + HEADER_OFFSET
        window.scrollTo({ top: Math.max(top, 0) })
      }
    }
    document.addEventListener('click', onClick)

    return () => {
      document.removeEventListener('click', onClick)
      if (tick) gsap.ticker.remove(tick)
      if (lenis) lenis.destroy()
    }
  }, [])
}
