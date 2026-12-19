import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/* A figure that counts to its value once, when it comes into view.
   "30 → 5 min" counts the second number down from the first; a plain number counts up from 0.
   The final text is rendered first, so it is what shows without script or motion,
   and screen readers only ever get the final value. */

function parse(figure) {
  let m = figure.match(/^(\d+)( → )(\d+)(.*)$/)
  if (m) return { head: m[1] + m[2], from: +m[1], to: +m[3], tail: m[4] }
  m = figure.match(/^(\d+)(.*)$/)
  if (m) return { head: '', from: 0, to: +m[1], tail: m[2] }
  return null
}

const DURATION = 600
const easeOut = (t) => 1 - Math.pow(1 - t, 3)

export default function CountUp({ figure }) {
  const num = useRef(null)
  const spec = parse(figure)

  useEffect(() => {
    const el = num.current
    // single digits would only flicker, so they simply show their value
    if (!el || !spec || Math.abs(spec.to - spec.from) < 10 || prefersReducedMotion() || !('IntersectionObserver' in window))
      return
    el.textContent = spec.from
    let raf = 0
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        // The clock starts on the first frame's own timestamp: a frame time can be earlier than
        // performance.now() read here, which made t negative and the figure dip below zero.
        const lo = Math.min(spec.from, spec.to)
        const hi = Math.max(spec.from, spec.to)
        let start = null
        const tick = (now) => {
          if (start === null) start = now
          const t = Math.min(1, Math.max(0, (now - start) / DURATION))
          const v = Math.round(spec.from + (spec.to - spec.from) * easeOut(t))
          el.textContent = t >= 1 ? spec.to : Math.min(hi, Math.max(lo, v))
          if (t < 1) raf = requestAnimationFrame(tick)
        }
        raf = requestAnimationFrame(tick)
      },
      { threshold: 0.8 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      el.textContent = spec.to
    }
  }, [figure]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!spec) return figure
  return (
    <>
      <span aria-hidden="true">
        {spec.head}
        <span ref={num}>{spec.to}</span>
        {spec.tail}
      </span>
      <span className="visually-hidden">{figure}</span>
    </>
  )
}
