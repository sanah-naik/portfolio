import { useEffect, useRef, useState } from 'react'

const HOLD_MS = 600

// Click (or tap, or Enter) casts the unlocking spell; press and hold casts the locking one.
// The panel of Alohomora's real features is what gets unlocked.
export default function Wand({ features }) {
  const [open, setOpen] = useState(false)
  const [charging, setCharging] = useState(false)
  const [spell, setSpell] = useState(null)
  const [trail, setTrail] = useState(null)
  const [status, setStatus] = useState('')

  const stage = useRef(null)
  const tip = useRef(null)
  const lock = useRef(null)
  const timer = useRef(0)
  const pressing = useRef(false)
  const held = useRef(false)

  useEffect(() => () => clearTimeout(timer.current), [])

  const say = (name) => setSpell({ name, key: performance.now() })

  // the spark path runs from the wand tip to the padlock, measured at cast time so it fits any layout
  const drawTrail = () => {
    const s = stage.current?.getBoundingClientRect()
    const a = tip.current?.getBoundingClientRect()
    const b = lock.current?.getBoundingClientRect()
    if (!s || !a || !b) return
    const x1 = a.left + a.width / 2 - s.left
    const y1 = a.top + a.height / 2 - s.top
    const x2 = b.left + b.width / 2 - s.left
    const y2 = b.top + b.height / 2 - s.top
    const cx = (x1 + x2) / 2
    const cy = Math.min(y1, y2) - 48
    setTrail({ d: `M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}`, x: x2, y: y2, key: performance.now() })
  }

  const unlock = () => {
    say('Alohomora')
    if (open) {
      setStatus('Already open. Hold the wand to lock it again.')
      return
    }
    drawTrail()
    setOpen(true)
    setStatus('Unlocked.')
  }

  const relock = () => {
    say('Colloportus')
    if (!open) {
      setStatus('Already locked. Click the wand to open it.')
      return
    }
    setOpen(false)
    setTrail(null)
    setStatus('Locked again.')
  }

  const start = () => {
    pressing.current = true
    held.current = false
    setCharging(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      held.current = true
      setCharging(false)
      relock()
    }, HOLD_MS)
  }

  const end = () => {
    if (!pressing.current) return
    pressing.current = false
    clearTimeout(timer.current)
    setCharging(false)
    if (!held.current) unlock()
  }

  const cancel = () => {
    pressing.current = false
    clearTimeout(timer.current)
    setCharging(false)
  }

  const isActivate = (e) => e.key === 'Enter' || e.key === ' '

  return (
    <div className={`wand-stage${open ? ' is-open' : ''}`} ref={stage}>
      <div className="wand-col">
        <button
          type="button"
          className={`wand${charging ? ' is-charging' : ''}`}
          aria-label={open ? 'Wand. Hold to lock the panel.' : 'Wand. Click to unlock the panel.'}
          aria-describedby="wand-hint"
          onPointerDown={(e) => {
            if (e.button !== 0) return
            try {
              e.currentTarget.setPointerCapture(e.pointerId)
            } catch {
              // capture is a nicety; the hold still works without it
            }
            start()
          }}
          onPointerUp={end}
          onPointerCancel={cancel}
          onContextMenu={(e) => e.preventDefault()}
          onKeyDown={(e) => {
            if (!isActivate(e)) return
            e.preventDefault()
            if (!e.repeat) start()
          }}
          onKeyUp={(e) => {
            if (!isActivate(e)) return
            e.preventDefault()
            end()
          }}
          onBlur={cancel}
        >
          <svg className="wand-art" viewBox="0 0 48 220" aria-hidden="true">
            <circle className="wand-ring-track" cx="24" cy="14" r="11" />
            <circle className="wand-ring" cx="24" cy="14" r="11" pathLength="1" />
            <circle ref={tip} cx="24" cy="14" r="3.5" className="wand-tip" />
            <path className="wand-shaft" d="M24 18 L29 150 L19 150 Z" />
            <rect className="wand-grip" x="17" y="148" width="14" height="64" rx="5" />
            <path className="wand-band" d="M17 158 H31 M17 202 H31" />
          </svg>
        </button>
        <span className="spell" key={spell?.key} aria-hidden="true">
          {spell?.name}
        </span>
      </div>

      <div className="vault-panel">
        <div className="vault-head">
          <svg ref={lock} className="padlock" viewBox="0 0 44 52" aria-hidden="true">
            <path className="padlock-shackle" d="M12 25 V15 a10 10 0 0 1 20 0 V25" />
            <rect className="padlock-body" x="4" y="24" width="36" height="26" rx="4" />
            <circle className="padlock-hole" cx="22" cy="36" r="3" />
          </svg>
          <span className="vault-state">{open ? 'Unlocked' : 'Locked'}</span>
        </div>
        <ul className="vault-list">
          {features.map((f, i) => (
            <li key={f} style={{ '--i': i }}>
              {f}
            </li>
          ))}
        </ul>
        {/* always laid out, so unlocking never shifts the page */}
        <button
          type="button"
          className="text-button"
          onClick={relock}
          disabled={!open}
          style={{ visibility: open ? 'visible' : 'hidden' }}
        >
          Lock it again
        </button>
      </div>

      {trail && (
        <svg className="trail" key={trail.key} aria-hidden="true">
          <path d={trail.d} pathLength="1" />
          <circle cx={trail.x} cy={trail.y} r="18" />
        </svg>
      )}

      <p className="wand-hint" id="wand-hint">
        Click or tap the wand to unlock. Press and hold it to lock.
      </p>
      <p className="visually-hidden" aria-live="polite">
        {status}
      </p>
    </div>
  )
}
