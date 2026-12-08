import { useEffect, useRef } from 'react'
import { gsap, prefersReducedMotion } from '../../lib/gsap'

/** Moves its content slightly against the scroll direction. */
export default function Parallax({ distance = 46, className = '', children, ...rest }) {
  const ref = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        { y: distance },
        {
          y: -distance,
          ease: 'none',
          scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true },
        },
      )
    })
    return () => ctx.revert()
  }, [distance])

  return (
    <div ref={ref} className={className} {...rest}>
      {children}
    </div>
  )
}
