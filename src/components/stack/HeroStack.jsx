import { useCallback, useEffect, useRef, useState } from 'react'
import StackSvg from './StackSvg'
import { LAYERS, goToLayer } from './layers'
import { prefersReducedMotion } from '../../lib/motion'

/* The hero's centrepiece: Interface, API, Database and Server as four stacked slabs.
   The flat drawing renders straight away; on a desktop with WebGL the 3D scene loads
   once the page is idle and fades in over it, so the headline never waits for it. */

const DESKTOP = '(min-width: 900px)'
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export default function HeroStack() {
  const wrap = useRef(null)
  const labels = useRef([])
  const ctl = useRef({
    exploded: false,
    active: null,
    rot: { x: 0, y: 0 },
    dragging: false,
    reduced: false,
    pulseStart: 0,
    topCenter: null,
    invalidate: null,
  })

  const [desktop, setDesktop] = useState(() => window.matchMedia(DESKTOP).matches)
  const [reduced] = useState(prefersReducedMotion)
  const [Scene3D, setScene3D] = useState(null)
  const [ready, setReady] = useState(false)
  const [active, setActive] = useState(null)
  const [hovering, setHovering] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [focusIn, setFocusIn] = useState(false)
  const [seen, setSeen] = useState(false)
  const [visible, setVisible] = useState(true)

  // Under reduced motion it rests open, so every label shows without any movement.
  const exploded = reduced || hovering || scrolled || focusIn || (!desktop && seen)
  const live = Boolean(Scene3D && desktop && ready)

  ctl.current.reduced = reduced
  useEffect(() => {
    ctl.current.exploded = exploded
    ctl.current.active = active
    ctl.current.invalidate?.()
  }, [exploded, active, live])

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP)
    const on = () => setDesktop(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // spreads apart as soon as the visitor starts scrolling, closes again back at the top
  useEffect(() => {
    if (!desktop) return
    const on = () => setScrolled(window.scrollY > 24)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [desktop])

  // rendering pauses off-screen; phones open the drawing once it is in view
  useEffect(() => {
    const el = wrap.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.intersectionRatio >= 0.5) setSeen(true)
      },
      { threshold: [0, 0.5] },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // load the 3D only on a desktop with WebGL, after the page is idle
  useEffect(() => {
    if (!desktop || Scene3D || !hasWebGL()) return
    let cancelled = false
    const load = () =>
      import('./Stack3D')
        .then((m) => !cancelled && setScene3D(() => m.default))
        .catch(() => {}) // the drawing stays
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 1500 })
      : window.setTimeout(load, 300)
    return () => {
      cancelled = true
      window.cancelIdleCallback ? window.cancelIdleCallback(idle) : window.clearTimeout(idle)
    }
  }, [desktop, Scene3D])

  // once, on load: the dot after "alive" travels to the stack and runs down through the layers
  useEffect(() => {
    if (!live || reduced) return
    let dot = null
    const timer = window.setTimeout(() => {
      const stop = document.querySelector('.hero .stop')
      const t = ctl.current.topCenter
      if (!stop || !t || !wrap.current || window.scrollY > 40) return
      const s = stop.getBoundingClientRect()
      const w = wrap.current.getBoundingClientRect()
      const dx = w.left + t.x - (s.left + s.width / 2)
      const dy = w.top + t.y - (s.top + s.height / 2)
      dot = document.createElement('span')
      dot.className = 'stack-pulse'
      Object.assign(dot.style, { left: `${s.left}px`, top: `${s.top}px`, width: `${s.width}px`, height: `${s.height}px` })
      document.body.appendChild(dot)
      const run = dot.animate(
        [
          { transform: 'translate(0, 0) scale(1)' },
          { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 36}px) scale(0.9)`, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.6)`, opacity: 1, offset: 0.9 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.3)`, opacity: 0 },
        ],
        { duration: 540, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' },
      )
      run.onfinish = () => dot?.remove()
      window.setTimeout(() => {
        ctl.current.pulseStart = performance.now()
        ctl.current.invalidate?.()
      }, 480)
    }, Math.max(250, 1000 - performance.now()))
    return () => {
      window.clearTimeout(timer)
      dot?.remove()
    }
  }, [live, reduced])

  // drag to turn, within limits; it eases back to its resting angle on release
  const onPointerDown = useCallback(
    (e) => {
      if (!live || e.button !== 0) return
      const c = ctl.current
      const sx = e.clientX
      const sy = e.clientY
      let moved = false
      const move = (ev) => {
        const dx = ev.clientX - sx
        const dy = ev.clientY - sy
        if (!moved && Math.hypot(dx, dy) < 4) return
        moved = true
        c.dragging = true
        wrap.current?.classList.add('is-dragging')
        c.rot.y = clamp(dx * 0.006, -0.65, 0.65)
        c.rot.x = clamp(dy * 0.003, -0.18, 0.22)
        c.invalidate?.()
      }
      const up = () => {
        window.removeEventListener('pointermove', move)
        window.removeEventListener('pointerup', up)
        window.removeEventListener('pointercancel', up)
        c.dragging = false
        c.rot.x = 0
        c.rot.y = 0
        wrap.current?.classList.remove('is-dragging')
        c.invalidate?.()
      }
      window.addEventListener('pointermove', move)
      window.addEventListener('pointerup', up)
      window.addEventListener('pointercancel', up)
    },
    [live],
  )

  const hoverProps = (i) => ({
    onMouseEnter: () => setActive(i),
    onMouseLeave: () => setActive(null),
    onFocus: () => setActive(i),
    onBlur: () => setActive(null),
  })

  return (
    <div
      ref={wrap}
      role="group"
      aria-label="My stack: interface, API, database and server. Each layer links to related work."
      className={[
        'hero-stack',
        live && 'is-live',
        exploded && 'is-open',
        active != null && 'is-pointing',
      ]
        .filter(Boolean)
        .join(' ')}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovering(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setHovering(false)}
      onPointerDown={onPointerDown}
      onFocus={() => setFocusIn(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocusIn(false)}
    >
      <div className="stack-poster" inert={live} aria-hidden={live || undefined}>
        <StackSvg exploded={exploded} active={active} onHover={setActive} interactive={!live} />
      </div>
      {Scene3D && desktop && (
        <Scene3D
          ctl={ctl}
          labels={labels}
          wrap={wrap}
          onHover={setActive}
          onGo={goToLayer}
          onReady={() => setReady(true)}
          running={visible && !reduced}
        />
      )}
      {live && (
        <div className="stack-labels">
          {LAYERS.map((L, i) => (
            <a
              key={L.name}
              ref={(el) => (labels.current[i] = el)}
              className={`stack-label${active === i ? ' is-active' : ''}`}
              href={`#${L.target}`}
              aria-label={`${L.name}: see ${L.dest}`}
              {...hoverProps(i)}
            >
              <span className="stack-label-name">{L.name}</span>
              <span className="stack-label-dest">{L.dest}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
