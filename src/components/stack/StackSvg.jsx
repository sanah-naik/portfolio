import { LAYERS } from './layers'
import { iconPath } from './icons'

/* The same four-layer stack as a flat isometric drawing. It is what phones get, what shows
   without WebGL, and the poster on desktop while the 3D scene loads. Each label hangs off
   its slab's right-hand corner by a short leader line and moves with it. */

const HW = 90 // half width of a slab's top face
const HH = 41 // half height of a slab's top face
const DEPTH = 13
const CX = 100
const LEAD = 26 // leader line length
const restY = (i) => 130 + i * 24
const openY = (i) => 60 + i * 72

const top = `M${-HW} 0L0 ${-HH}L${HW} 0L0 ${HH}Z`
const left = `M${-HW} 0L0 ${HH}L0 ${HH + DEPTH}L${-HW} ${DEPTH}Z`
const right = `M0 ${HH}L${HW} 0L${HW} ${DEPTH}L0 ${HH + DEPTH}Z`
// maps a ±1 square onto the top face, so the icons lie flat on it
const face = `matrix(${HW / 2} ${-HH / 2} ${HW / 2} ${HH / 2} 0 0)`
const mid = DEPTH / 2

export default function StackSvg({ exploded, active, onHover }) {
  const y = (i) => (exploded ? openY(i) : restY(i))
  return (
    <svg className={`stack-svg${exploded ? ' is-open' : ''}`} viewBox="0 0 330 340" aria-hidden="true">
      {/* drawn bottom first, so each slab sits over the one beneath it */}
      {LAYERS.map((_, k) => {
        const i = LAYERS.length - 1 - k
        const L = LAYERS[i]
        return (
          <g
            key={L.name}
            className={`ss-slab${active === i ? ' is-active' : ''}`}
            style={{ transform: `translate(${CX}px, ${y(i)}px)` }}
            onMouseEnter={() => onHover?.(i)}
            onMouseLeave={() => onHover?.(null)}
          >
            <path className="ss-left" d={left} />
            <path className="ss-right" d={right} />
            <path className="ss-top" d={top} />
            <g transform={face}>
              <g transform="translate(-0.3 -0.12) scale(1.15 -1.7)">
                <path className="ss-icon" d={iconPath(L.icon)} vectorEffect="non-scaling-stroke" />
              </g>
            </g>
            <path className="ss-lead" d={`M${HW + 4} ${mid}H${HW + LEAD}`} />
            <circle className="ss-lead-dot" cx={HW + 1.5} cy={mid} r="2" />
            <text className="ss-name" x={HW + LEAD + 6} y={mid + 5.5}>
              {L.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
