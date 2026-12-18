import { useEffect, useRef, useState } from 'react'

const HOLD_MS = 600
const LOCK_MS = 300

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Eight rays around the tip, drawn outward by the spark animation.
const RAYS = Array.from({ length: 8 }, (_, i) => {
  const a = (i / 8) * Math.PI * 2 + Math.PI / 8
  return { x1: 32 + Math.cos(a) * 7, y1: 32 + Math.sin(a) * 7, x2: 32 + Math.cos(a) * 30, y2: 32 + Math.sin(a) * 30 }
})

// Click (or tap, or Enter) casts the unlocking spell; press and hold casts the locking one.
// Unlock: spark at the tip, the shackle pops, the features reveal one by one (about 700ms).
// Lock: a short shake and the shackle snaps shut (about 300ms).
export default function Wand({ features }) {
  const [open, setOpen] = useState(false)
  const [charging, setCharging] = useState(false)
  const [locking, setLocking] = useState(false)
  const [spell, setSpell] = useState('')
  const [spark, setSpark] = useState(0)
  const [status, setStatus] = useState('')

  const timer = useRef(0)
  const lockTimer = useRef(0)
  const pressing = useRef(false)
  const held = useRef(false)

  useEffect(
    () => () => {
      clearTimeout(timer.current)
      clearTimeout(lockTimer.current)
    },
    [],
  )

  const unlock = () => {
    setSpell('Alohomora')
    if (open) {
      setStatus('Already open. Hold the wand to lock it again.')
      return
    }
    if (!reduced()) setSpark(performance.now())
    setLocking(false)
    setOpen(true)
    setStatus('Unlocked.')
  }

  const relock = () => {
    setSpell('Colloportus')
    if (!open) {
      setStatus('Already locked. Click the wand to open it.')
      return
    }
    setOpen(false)
    setSpark(0)
    setLocking(true)
    clearTimeout(lockTimer.current)
    lockTimer.current = setTimeout(() => setLocking(false), LOCK_MS)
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
    <div className={`wand-stage${open ? ' is-open' : ''}${locking ? ' is-locking' : ''}`}>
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
          <svg className="wand-art" viewBox="0 0 48 240" aria-hidden="true">
            <defs>
              <linearGradient id="wand-wood" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#a8754f" />
                <stop offset="0.45" stopColor="#8a5a38" />
                <stop offset="1" stopColor="#5e3a22" />
              </linearGradient>
              <linearGradient id="wand-handle" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#7a4c2e" />
                <stop offset="0.45" stopColor="#5f3a22" />
                <stop offset="1" stopColor="#3f2615" />
              </linearGradient>
            </defs>
            <circle className="wand-ring-track" cx="24" cy="14" r="11" />
            <circle className="wand-ring" cx="24" cy="14" r="11" pathLength="1" />
            {/* shaft: a long taper from a fine tip to the handle */}
            <path d="M22.9 14 Q24 12.6 25.1 14 L28.4 156 L19.6 156 Z" fill="url(#wand-wood)" />
            <path className="wand-grain" d="M23.6 26 L24.5 150 M25 60 L25.9 140" />
            {/* handle: two carved swells between turned rings, ending in a rounded pommel */}
            <path
              d="M19.2 160 C16.6 170 16.6 180 18.8 188 C16.6 196 16.6 206 19.2 214 L28.8 214 C31.4 206 31.4 196 29.2 188 C31.4 180 31.4 170 28.8 160 Z"
              fill="url(#wand-handle)"
            />
            <rect x="18.4" y="155" width="11.2" height="5" rx="1.5" fill="#4a2c18" />
            <rect x="17.6" y="186" width="12.8" height="4" rx="1.5" fill="#4a2c18" />
            <rect x="18.4" y="213" width="11.2" height="4" rx="1.5" fill="#4a2c18" />
            <ellipse cx="24" cy="223" rx="6.6" ry="6" fill="url(#wand-handle)" />
            <path className="wand-grain" d="M21.5 166 C20.8 174 20.8 180 21.5 184 M21.5 194 C20.8 202 20.8 207 21.5 211" />
          </svg>
          {spark > 0 && (
            <svg className="spark" key={spark} viewBox="0 0 64 64" aria-hidden="true">
              {RAYS.map((r, i) => (
                <line key={i} {...r} />
              ))}
              <circle cx="32" cy="32" r="4" />
            </svg>
          )}
        </button>
        <span className="spell" key={spell + status} aria-hidden="true">
          {spell}
        </span>
      </div>

      <div className="vault-panel">
        <div className="vault-head">
          <svg className="padlock" viewBox="0 0 44 52" aria-hidden="true">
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
        {/* always laid out, so unlocking never shifts the page; the keyboard route to lock */}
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

      <p className="wand-hint" id="wand-hint">
        Click or tap the wand to unlock. Press and hold it to lock.
      </p>
      <p className="visually-hidden" aria-live="polite">
        {status}
      </p>
    </div>
  )
}
