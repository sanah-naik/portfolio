import { LAYERS } from './layers'
import { iconPath } from './icons'

/* The same four-layer stack as a flat isometric drawing. It is what phones get, what shows
   without WebGL, and the poster on desktop while the 3D scene loads. */

const HW = 90 // half width of a slab's top face
const HH = 41 // half height of a slab's top face
const DEPTH = 13
const CX = 100
const restY = (i) => 130 + i * 24
const openY = (i) => 60 + i * 72

const top = `M${-HW} 0L0 ${-HH}L${HW} 0L0 ${HH}Z`
const left = `M${-HW} 0L0 ${HH}L0 ${HH + DEPTH}L${-HW} ${DEPTH}Z`
const right = `M0 ${HH}L${HW} 0L${HW} ${DEPTH}L0 ${HH + DEPTH}Z`
const hit = `M${-HW} 0L0 ${-HH}L${HW} 0L${HW} ${DEPTH}L0 ${HH + DEPTH}L${-HW} ${DEPTH}Z`
// maps a ±1 square onto the top face, so the icons lie flat on it
const face = `matrix(${HW / 2} ${-HH / 2} ${HW / 2} ${HH / 2} 0 0)`

export default function StackSvg({ exploded, active, onHover, interactive = true }) {
  const y = (i) => (exploded ? openY(i) : restY(i))
  return (
    <svg className={`stack-svg${exploded ? ' is-open' : ''}`} viewBox="0 0 380 340" aria-hidden={!interactive || undefined}>
      {/* drawn bottom first, so each slab sits over the one beneath it */}
      {LAYERS.map((_, k) => {
        const i = LAYERS.length - 1 - k
        const L = LAYERS[i]
        return (
          <g
            key={L.name}
            className={`ss-slab${active === i ? ' is-active' : ''}`}
            style={{ transform: `translate(${CX}px, ${y(i)}px)` }}
          >
            <path className="ss-left" d={left} />
            <path className="ss-right" d={right} />
            <path className="ss-top" d={top} />
            <g transform={face}>
              <g transform="translate(-0.3 -0.12) scale(1.15 -1.7)">
                <path className="ss-icon" d={iconPath(L.icon)} vectorEffect="non-scaling-stroke" />
              </g>
            </g>
          </g>
        )
      })}
      {/* links in reading order, so Tab goes Interface, API, Database, Server */}
      {interactive &&
        LAYERS.map((L, i) => (
          <a
            key={L.name}
            href={`#${L.target}`}
            className="ss-link"
            aria-label={`${L.name}: see ${L.dest}`}
            style={{ transform: `translate(${CX}px, ${y(i)}px)` }}
            onMouseEnter={() => onHover?.(i)}
            onMouseLeave={() => onHover?.(null)}
            onFocus={() => onHover?.(i)}
            onBlur={() => onHover?.(null)}
          >
            <path className="ss-hit" d={hit} />
            <text className="ss-name" x={HW + 16} y={-1}>
              {L.name}
            </text>
            <text className="ss-dest" x={HW + 16} y={16}>
              {L.dest}
            </text>
          </a>
        ))}
    </svg>
  )
}
