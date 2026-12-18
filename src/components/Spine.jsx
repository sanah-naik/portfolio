import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/* One plain line down the left margin, from the first section to the last entry of the timeline.
   It draws as far as the reader has scrolled; scrolling itself is never touched.
   Dots marked [data-spine-dot] fill in once the line reaches them.
   On narrow screens the margin line is hidden and only the timeline's own line draws. */

const REACH = 0.62 // the line's tip sits this far down the screen

export default function Spine() {
  const rail = useRef(null)

  useEffect(() => {
    const railEl = rail.current
    const main = railEl?.parentElement
    if (!railEl || !main) return
    const reduced = prefersReducedMotion()
    let m = null
    let raf = 0

    const docTop = (el) => el.getBoundingClientRect().top + window.scrollY
    const centre = (el) => {
      const r = el.getBoundingClientRect()
      return r.top + window.scrollY + r.height / 2
    }

    const measure = () => {
      const dots = [...document.querySelectorAll('[data-spine-dot]')]
      const tlDots = dots.filter((d) => d.closest('.timeline'))
      const timeline = document.querySelector('.timeline')
      const band = document.getElementById('client-work')
      if (!dots.length || !timeline || !band) return
      const mainTop = docTop(main)
      const start = centre(dots[0])
      const end = centre(dots[dots.length - 1])
      const tlStart = centre(tlDots[0])
      const tlTop = docTop(timeline)
      m = {
        start,
        len: end - start,
        dots: dots.map((d) => [d, centre(d)]),
        tlStart,
        tlLen: end - tlStart,
      }
      railEl.style.setProperty('--top', `${start - mainTop}px`)
      railEl.style.setProperty('--len', `${end - start}px`)
      railEl.style.setProperty('--band-a', `${docTop(band) - start}px`)
      railEl.style.setProperty('--band-b', `${docTop(band) + band.offsetHeight - start}px`)
      timeline.style.setProperty('--tl-top', `${tlStart - tlTop}px`)
      timeline.style.setProperty('--tl-len', `${end - tlStart}px`)
      update()
    }

    const update = () => {
      raf = 0
      if (!m) return
      const tip = reduced ? Infinity : window.scrollY + window.innerHeight * REACH
      const clamp = (v, max) => Math.max(0, Math.min(max, v))
      railEl.style.setProperty('--p', `${clamp(tip - m.start, m.len)}px`)
      document.querySelector('.timeline')?.style.setProperty('--tp', `${clamp(tip - m.tlStart, m.tlLen)}px`)
      for (const [d, y] of m.dots) d.classList.toggle('is-reached', tip >= y)
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }

    measure()
    const ro = new ResizeObserver(() => measure())
    ro.observe(document.body)
    document.fonts?.ready.then(measure)
    if (!reduced) window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="spine-rail" aria-hidden="true">
      <div ref={rail} className="spine">
        <div className="spine-fill" />
      </div>
    </div>
  )
}
