import { useEffect, useRef, useState } from 'react'
import { beat } from '../lib/ecg'

const GRID = 20 // px per small square
const DRAW_MS = 1500

// Build the trace at the element's real pixel size so it is never stretched,
// with roughly one beat per 300 px like a monitor strip.
function tracePath(w, h) {
  const beats = Math.max(2, Math.round(w / 300))
  const n = Math.max(240, Math.round(w * 1.5))
  const base = h * 0.66
  const amp = h * 0.56
  let p = ''
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    p += (i ? 'L' : 'M') + (t * w).toFixed(1) + ' ' + (base - beat(t * beats + 0.55) * amp).toFixed(1)
  }
  return p
}

export default function EcgTrace() {
  const svg = useRef(null)
  const line = useRef(null)
  const drawn = useRef(false)
  const [size, setSize] = useState(null)

  useEffect(() => {
    const el = svg.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      setSize((s) => (s && Math.abs(s.w - r.width) < 1 ? s : { w: Math.round(r.width), h: Math.round(r.height) }))
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Hide the line until it is on screen, then sweep it in once, at a monitor's constant speed.
  useEffect(() => {
    const path = line.current
    if (!path || drawn.current) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !('IntersectionObserver' in window)) {
      drawn.current = true
      return
    }
    const len = path.getTotalLength()
    path.style.strokeDasharray = `${len} ${len}`
    path.style.strokeDashoffset = `${len}`
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        drawn.current = true
        const anim = path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], {
          duration: DRAW_MS,
          easing: 'linear',
          fill: 'forwards',
        })
        anim.onfinish = () => {
          path.style.strokeDasharray = ''
          path.style.strokeDashoffset = ''
          anim.cancel()
        }
      },
      { threshold: 0.35 },
    )
    io.observe(svg.current)
    return () => io.disconnect()
  }, [size])

  return (
    <figure className="ecg">
      <svg ref={svg} role="img" aria-label="An ECG trace of a steady, normal heartbeat" viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}>
        <defs>
          <pattern id="ecg-grid" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
            <path d={`M${GRID} 0 V${GRID} M0 ${GRID} H${GRID}`} className="ecg-grid-line" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ecg-grid)" />
        {size && <path ref={line} d={tracePath(size.w, size.h)} className="ecg-line" />}
      </svg>
    </figure>
  )
}
