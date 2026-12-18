// A plain mutable store: the 3D scene reads it every frame without re-rendering React.
// Sections register their DOM element; we turn page scroll into per-section progress.

export const scroll = {
  y: 0,
  max: 1,
  velocity: 0, // px per second, smoothed
  sections: new Map(), // id -> { el, start, end } in px of scrollY
}

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

export function measure() {
  const vh = window.innerHeight
  scroll.max = Math.max(1, document.documentElement.scrollHeight - vh)
  for (const s of scroll.sections.values()) {
    const top = s.el.getBoundingClientRect().top + window.scrollY
    // 0 when the section's top crosses the viewport's middle line, 1 when its bottom does.
    s.start = top - vh * 0.5
    s.end = top + s.el.offsetHeight - vh * 0.5
  }
}

/** 0..1 progress through a section, measured at the viewport's middle line. */
export function local(id) {
  const s = scroll.sections.get(id)
  if (!s) return 0
  return clamp01((scroll.y - s.start) / Math.max(1, s.end - s.start))
}

/** Is the viewport's middle line inside the section? */
export function inside(id) {
  const s = scroll.sections.get(id)
  return !!s && scroll.y >= s.start && scroll.y < s.end
}

export function register(id, el) {
  scroll.sections.set(id, { el, start: 0, end: 1 })
  return () => scroll.sections.delete(id)
}

let last = 0
let lastY = 0
export function startScrollTracking() {
  const onScroll = () => {
    scroll.y = window.scrollY
  }
  const onResize = () => measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onResize)
  const ro = new ResizeObserver(onResize)
  ro.observe(document.body)
  onScroll()
  measure()
  return () => {
    window.removeEventListener('scroll', onScroll)
    window.removeEventListener('resize', onResize)
    ro.disconnect()
  }
}

/** Call once per frame with delta seconds; updates the smoothed velocity. */
export function tickVelocity(dt) {
  if (dt <= 0) return
  const raw = Math.abs(scroll.y - lastY) / dt
  lastY = scroll.y
  // ease toward the raw value; fast rise, slower fall so the heart "settles"
  const k = raw > scroll.velocity ? 0.25 : 0.04
  scroll.velocity += (raw - scroll.velocity) * k
  last += dt
}

export const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  smooth: (t) => t * t * (3 - 2 * t),
}

/** Remap v from [a,b] to 0..1, clamped. */
export const span = (v, a, b) => clamp01((v - a) / (b - a))
