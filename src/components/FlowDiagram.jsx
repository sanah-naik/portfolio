import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion'

/* Small line diagrams for the client cards. Each one plays once when it scrolls into view, then rests on its
   finished state, which is also what shows without motion. Hover or tap plays it again. */

function Survey() {
  return (
    <svg viewBox="0 0 340 170" className="flow-art">
      <g className="wire">
        <path d="M90 50H128" />
        <path d="M212 50H250" />
        <path d="M162 72V118" />
        <path d="M178 72V118" />
      </g>
      <rect className="box" x="6" y="28" width="84" height="44" rx="3" />
      <text x="48" y="55">Surveyor</text>
      <rect className="box box--strong" x="128" y="28" width="84" height="44" rx="3" />
      <text x="170" y="55">Web app</text>
      <g className="cert">
        <path className="box" d="M250 18h56l12 12v52h-68z" />
        <path className="box" d="M306 18v12h12" />
        <text x="284" y="44" className="small">Certificate</text>
        <path className="tick" pathLength="1" d="M273 60l7 7 15-15" />
      </g>
      <rect className="box" x="128" y="118" width="84" height="44" rx="3" />
      <text x="170" y="145">Virtual twin</text>
      <circle className="packet p-read" cx="90" cy="50" r="4.5" />
      <circle className="packet p-cert" cx="212" cy="50" r="4.5" />
      <circle className="packet p-down" cx="162" cy="72" r="4.5" />
      <circle className="packet p-up" cx="178" cy="118" r="4.5" />
    </svg>
  )
}

function Sap() {
  return (
    <svg viewBox="0 0 340 170" className="flow-art">
      <g className="wire">
        <path d="M110 64H230" />
        <path d="M230 106H110" />
      </g>
      <rect className="box box--strong" x="6" y="40" width="104" height="90" rx="3" />
      <text x="58" y="82">3DEXPERIENCE</text>
      <text x="58" y="100" className="small">sourcing</text>
      <rect className="box box--strong" x="230" y="40" width="104" height="90" rx="3" />
      <text x="282" y="82">SAP</text>
      <text x="282" y="100" className="small">purchasing</text>
      <rect className="box gate" x="156" y="48" width="28" height="74" rx="3" />
      <text x="170" y="142" className="small">checked</text>
      <path className="tick" pathLength="1" d="M162 30l6 6 11-12" />
      <rect className="packet p-out" x="110" y="60" width="8" height="8" />
      <rect className="packet p-back" x="222" y="102" width="8" height="8" />
    </svg>
  )
}

const ENVS = ['Dev', 'QA', 'UAT', 'Prod']
const PARTS = ['Database', 'App server', 'Search index', 'Web apps', 'Dashboards']

function Install() {
  return (
    <svg viewBox="0 0 340 170" className="flow-art">
      {ENVS.map((e, c) => (
        <text key={e} x={140 + c * 54} y="18" className="small">
          {e}
        </text>
      ))}
      {PARTS.map((p, r) => (
        <text key={p} x="6" y={48 + r * 26} className="row-label">
          {p}
        </text>
      ))}
      {ENVS.map((e, c) =>
        PARTS.map((p, r) => {
          const x = 140 + c * 54
          const y = 44 + r * 26
          return (
            <g key={e + p} style={{ '--d': `${(c * PARTS.length + r) * 110}ms` }}>
              <rect className="box cell" x={x - 8} y={y - 8} width="16" height="16" rx="2" />
              <path className="tick tick--cell" pathLength="1" d={`M${x - 5} ${y}l3.5 3.5 6.5-7`} />
            </g>
          )
        }),
      )}
    </svg>
  )
}

const DIAGRAMS = { survey: Survey, sap: Sap, install: Install }

const LABELS = {
  survey:
    'A surveyor’s reading goes into the web app, which produces a certificate. The web app and the ship’s virtual twin send data both ways.',
  sap: 'Sourcing data goes from 3DEXPERIENCE to SAP, and supplier data comes back. Both directions pass a validation check.',
  install:
    'An install checklist: database, app server, search index, web apps and dashboards, ticked off in the development, QA, user testing and production environments.',
}

const PLAY_MS = { survey: 3200, sap: 3200, install: 2400 }

export default function FlowDiagram({ type }) {
  const ref = useRef(null)
  const startedAt = useRef(-Infinity)
  const Art = DIAGRAMS[type]

  // replays only once the current play has finished, so a hover or tap never makes it jump back
  const play = () => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    const now = performance.now()
    if (now - startedAt.current < PLAY_MS[type]) return
    startedAt.current = now
    el.classList.remove('is-playing')
    void el.getBoundingClientRect() // restart the CSS animations
    el.classList.add('is-playing')
  }

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion() || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          play()
          io.disconnect()
        }
      },
      { threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  if (!Art) return null
  return (
    <figure ref={ref} className={`flow flow--${type}`} role="img" aria-label={LABELS[type]} onPointerEnter={play} onClick={play}>
      <Art />
    </figure>
  )
}
