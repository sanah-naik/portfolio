import { useEffect, useRef, useState } from 'react'
import { beat } from '../lib/ecg'

const GRID = 20 // px per small square

// Build the trace at the element's real pixel size so it is never stretched,
// with roughly one beat per 260 px like a monitor strip.
function tracePath(w, h) {
  const beats = Math.max(2, Math.round(w / 260))
  const n = Math.max(200, Math.round(w * 1.2))
  const base = h * 0.64
  const amp = h * 0.52
  let p = ''
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1)
    p += (i ? 'L' : 'M') + (t * w).toFixed(1) + ' ' + (base - beat(t * beats + 0.55) * amp).toFixed(1)
  }
  return p
}

export default function EcgTrace() {
  const ref = useRef(null)
  const [size, setSize] = useState(null)
  const [drawn, setDrawn] = useState(false)

  useEffect(() => {
    const el = ref.current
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

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!('IntersectionObserver' in window)) {
      setDrawn(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setDrawn(true)
          io.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <figure className="ecg">
      <svg ref={ref} role="img" aria-label="An ECG trace of a steady, normal heartbeat" viewBox={size ? `0 0 ${size.w} ${size.h}` : undefined}>
        <defs>
          <pattern id="ecg-grid" width={GRID} height={GRID} patternUnits="userSpaceOnUse">
            <path d={`M${GRID} 0 V${GRID} M0 ${GRID} H${GRID}`} className="ecg-grid-line" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ecg-grid)" />
        {size && <path d={tracePath(size.w, size.h)} pathLength="1" className={`ecg-line${drawn ? ' is-drawn' : ''}`} />}
      </svg>
    </figure>
  )
}
