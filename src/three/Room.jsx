import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { Drafted, Strokes } from './Drafted'
import { C, glow } from './palette'
import { RACK, RACK_X, ROOM, CORE, around, cursor, indexOf } from './world'
import { heart } from './heart'
import { ease } from '../lib/scroll'

const rackGeo = new THREE.BoxGeometry(RACK.w, RACK.h, RACK.d)
const MISSIONS = ['maritime', 'automotive', 'platform']
const LED_ROWS = 14
const LED_COLS = 2

// Rack units: a horizontal rule every 0.32 on the front face, plus the two mounting rails.
function rackFace() {
  const pts = []
  const z = RACK.d / 2 + 0.005
  const x0 = -RACK.w / 2 + 0.18
  const x1 = RACK.w / 2 - 0.18
  for (let y = -RACK.h / 2 + 0.3; y < RACK.h / 2 - 0.2; y += 0.32) pts.push(x0, y, z, x1, y, z)
  pts.push(x0, -RACK.h / 2 + 0.1, z, x0, RACK.h / 2 - 0.1, z, x1, -RACK.h / 2 + 0.1, z, x1, RACK.h / 2 - 0.1, z)
  return pts
}

// Cables: from the heart monitor down to each rack top, plus a floor run linking the racks.
function cablePaths() {
  const top = RACK.base + RACK.h
  const paths = RACK_X.map((x, i) => {
    const end = new THREE.Vector3(x + (i - 1) * 0.3, top, ROOM.z)
    const mid = new THREE.Vector3((CORE.x + end.x) / 2, CORE.y + 0.9, ROOM.z + 0.3)
    return new THREE.CatmullRomCurve3([CORE.clone(), mid, end])
  })
  // floor run, rack to rack, sagging between them
  const y = RACK.base + 0.05
  paths.push(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(RACK_X[1], y, ROOM.z + 0.9),
      new THREE.Vector3((RACK_X[0] + RACK_X[1]) / 2, y - 0.25, ROOM.z + 1.2),
      new THREE.Vector3(RACK_X[0], y, ROOM.z + 0.9),
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(RACK_X[1], y, ROOM.z + 0.9),
      new THREE.Vector3((RACK_X[2] + RACK_X[1]) / 2, y - 0.25, ROOM.z + 1.2),
      new THREE.Vector3(RACK_X[2], y, ROOM.z + 0.9),
    ]),
  )
  return paths
}

// A pulse is a short bright piece of the cable that travels from the core outward on each beat.
function Pulse({ curve, delay, drawRef }) {
  const ref = useRef()
  const pts = useMemo(() => new Float32Array(10 * 3), [])
  useFrame(() => {
    const line = ref.current
    if (!line) return
    const alive = drawRef.current
    const t = (heart.sinceBeat - delay) / 0.55
    if (alive <= 0 || t < 0 || t > 1.25) {
      line.visible = false
      return
    }
    line.visible = true
    for (let i = 0; i < 10; i++) {
      const u = Math.min(1, Math.max(0, t - i * 0.025))
      const p = curve.getPointAt(u)
      pts[i * 3] = p.x
      pts[i * 3 + 1] = p.y
      pts[i * 3 + 2] = p.z
    }
    line.geometry.setPositions(pts)
    line.material.opacity = alive * (1 - Math.max(0, t - 1) * 4)
  })
  return (
    <Line
      ref={ref}
      points={[
        [0, 0, 0],
        [0, 0, 0],
      ]}
      color={glow(C.arterial, 3)}
      lineWidth={3}
      transparent
      toneMapped={false}
      visible={false}
    />
  )
}

// LEDs: instanced squares. Status is form as well as light: dim dashes before the system is
// alive, lit squares after, and each rack flashes as the pulse reaches it.
function Leds({ x, rackIndex, aliveRef }) {
  const ref = useRef()
  const count = LED_ROWS * LED_COLS
  const dummy = useMemo(() => new THREE.Object3D(), [])
  const col = useMemo(() => new THREE.Color(), [])
  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => Math.sin(i * 12.9898 + rackIndex * 78.233) * 43758.5453 % 1), [count, rackIndex])
  useEffect(() => {
    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / LED_COLS)
      const c = i % LED_COLS
      dummy.position.set(x + RACK.w / 2 - 0.42 + c * 0.14, RACK.base + 0.45 + r * 0.32, ROOM.z + RACK.d / 2 + 0.02)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceMatrix.needsUpdate = true
  }, [count, dummy, x])

  useFrame((state) => {
    const alive = aliveRef.current
    // the pulse reaches outer racks slightly later than the middle one
    const arrive = rackIndex === 1 ? 0.3 : 0.5
    const flash = Math.max(0, 1 - Math.abs(heart.sinceBeat - arrive) * 5)
    const t = state.clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const flicker = 0.75 + 0.25 * Math.sin(t * (2 + Math.abs(seeds[i]) * 5) + i)
      if (alive <= 0) col.copy(C.steelDim).multiplyScalar(0.6)
      else col.copy(C.oxygen).multiplyScalar(alive * (0.9 * flicker + flash * 2.4))
      ref.current.setColorAt(i, col)
      // dim LEDs are flat dashes; live ones are squares
      dummy.position.set(x + RACK.w / 2 - 0.42 + (i % LED_COLS) * 0.14, RACK.base + 0.45 + Math.floor(i / LED_COLS) * 0.32, ROOM.z + RACK.d / 2 + 0.02)
      dummy.scale.set(1, alive > 0.5 ? 1 : 0.3, 1)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    }
    ref.current.instanceColor.needsUpdate = true
    ref.current.instanceMatrix.needsUpdate = true
  })
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <planeGeometry args={[0.07, 0.07]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  )
}

export function Room({ onRackClick }) {
  const face = useMemo(rackFace, [])
  const cables = useMemo(cablePaths, [])
  const cablePts = useMemo(() => cables.map((c) => c.getPoints(40)), [cables])
  const draw = useMemo(() => () => ease.out(around(cursor(), 'deploy', -0.2, 0.6)), [])
  const aliveRef = useRef(0)
  const focus = useRef([0, 0, 0])
  const rackRefs = useRef([])

  useFrame(() => {
    const f = cursor()
    aliveRef.current = ease.out(around(f, 'alive', -0.4, 0.1))
    // the rack whose mission is on screen reads bone; the others stay steel
    MISSIONS.forEach((m, i) => {
      const k = Math.max(0, 1 - Math.abs(f - (indexOf(m) + 0.35)) * 1.6)
      focus.current[i] = k
    })
  })

  return (
    <group>
      {RACK_X.map((x, i) => (
        <group
          key={x}
          ref={(el) => (rackRefs.current[i] = el)}
          position={[x, RACK.base + RACK.h / 2, ROOM.z]}
          onClick={(e) => {
            e.stopPropagation()
            onRackClick?.(MISSIONS[i])
          }}
          onPointerOver={() => (document.body.style.cursor = 'pointer')}
          onPointerOut={() => (document.body.style.cursor = '')}
        >
          <Drafted geometry={rackGeo} getDraw={draw} color={C.steel} />
          <Strokes points={face} getDraw={draw} color={C.steelDim} opacity={0.7} />
          <RackFocus index={i} focus={focus} />
        </group>
      ))}
      {RACK_X.map((x, i) => (
        <Leds key={`l${x}`} x={x} rackIndex={i} aliveRef={aliveRef} />
      ))}
      {cablePts.map((pts, i) => (
        <Cable key={i} points={pts} draw={draw} />
      ))}
      {cables.map((c, i) => (
        <Pulse key={`p${i}`} curve={c} delay={i < 3 ? 0 : 0.3} drawRef={aliveRef} />
      ))}
      {/* floor line: the room's only ground, a drafting baseline */}
      <Strokes points={[ROOM.x - 12, RACK.base, ROOM.z + 2, ROOM.x + 12, RACK.base, ROOM.z + 2]} getDraw={draw} color={C.steelDim} opacity={0.5} />
    </group>
  )
}

// A bone outline drawn just outside the rack in focus: the selected state is a line, not a fill.
const focusGeo = new THREE.BoxGeometry(RACK.w + 0.16, RACK.h + 0.16, RACK.d + 0.16)
function RackFocus({ index, focus }) {
  const ref = useRef()
  const edges = useMemo(() => new THREE.EdgesGeometry(focusGeo), [])
  const mat = useMemo(() => new THREE.LineDashedMaterial({ color: C.bone, dashSize: 0.12, gapSize: 0.08, transparent: true, opacity: 0 }), [])
  useEffect(() => {
    ref.current.computeLineDistances()
  }, [])
  useFrame(() => {
    mat.opacity = focus.current[index]
  })
  return <lineSegments ref={ref} geometry={edges} material={mat} />
}

function Cable({ points, draw }) {
  const ref = useRef()
  useFrame(() => {
    const g = ref.current?.geometry
    if (g) g.instanceCount = Math.floor((points.length - 1) * draw())
  })
  return <Line ref={ref} points={points} color={C.steel} lineWidth={1.2} transparent opacity={0.75} />
}
