import { useMemo, useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'
import { Drafted, Strokes } from './Drafted'
import { C, glow } from './palette'
import { STATION, SLOT, objectOffset, around, cursor } from './world'
import { ease } from '../lib/scroll'
import { strip } from '../lib/ecg'
import { heart } from './heart'

// A build object: drafted in at its station, then carried to its rack slot during "deploy".
function Deployable({ id, order, children }) {
  const ref = useRef()
  const from = useMemo(() => new THREE.Vector3(), [])
  useFrame(() => {
    const f = cursor()
    from.copy(STATION[id]).setX(STATION[id].x + objectOffset)
    // staggered flights so they arrive one after another
    const t = ease.inOut(around(f, 'deploy', 0.08 + order * 0.1, 0.55 + order * 0.1))
    const slot = SLOT[id]
    ref.current.position.lerpVectors(from, slot.pos, t)
    const s = 1 + (slot.scale - 1) * t
    ref.current.scale.setScalar(s)
    // a slight bank while flying, settling square to the rack
    ref.current.rotation.y = Math.sin(t * Math.PI) * -0.5
  })
  return <group ref={ref}>{children}</group>
}

/** Draw-in for the object at `id`: starts as the cursor approaches, done just after arrival. */
const drawFor = (id, a = -0.5, b = 0.15) => () => ease.out(around(cursor(), id, a, b))

// ---------- Fluent Notes ----------
const noteGeo = new THREE.BoxGeometry(1.5, 1.5, 0.03)
function handwriting(lines, w, seed) {
  const pts = []
  for (let i = 0; i < lines; i++) {
    const y = 0.45 - i * 0.22
    const len = w * (0.45 + ((Math.sin(seed * 7 + i * 3.1) + 1) / 2) * 0.5)
    pts.push(-0.55, y, 0.02, -0.55 + len, y, 0.02)
  }
  return pts
}
function checklist() {
  const pts = []
  for (let i = 0; i < 3; i++) {
    const y = 0.35 - i * 0.3
    const s = 0.1
    // box
    pts.push(-0.55, y, 0.02, -0.55 + s, y, 0.02, -0.55 + s, y, 0.02, -0.55 + s, y - s, 0.02)
    pts.push(-0.55 + s, y - s, 0.02, -0.55, y - s, 0.02, -0.55, y - s, 0.02, -0.55, y, 0.02)
    // label
    pts.push(-0.35, y - s / 2, 0.02, 0.35 - i * 0.12, y - s / 2, 0.02)
    // tick on the first item
    if (i === 0) pts.push(-0.53, y - 0.05, 0.02, -0.5, y - 0.09, 0.02, -0.5, y - 0.09, 0.02, -0.44, y - 0.01, 0.02)
  }
  return pts
}

function Note({ position, rotation, draw, lines, peel = false }) {
  const pivot = useRef()
  const hover = useRef(false)
  useFrame((_, dt) => {
    if (!pivot.current) return
    // the top note peels away from its top edge when hovered
    const target = peel && hover.current ? -0.55 : 0
    pivot.current.rotation.x += (target - pivot.current.rotation.x) * Math.min(1, dt * 8)
  })
  return (
    <group position={position} rotation={rotation}>
      <group ref={pivot} position={[0, 0.75, 0]}>
        <group
          position={[0, -0.75, 0]}
          onPointerOver={(e) => {
            e.stopPropagation()
            hover.current = true
            document.body.style.cursor = peel ? 'grab' : ''
          }}
          onPointerOut={() => {
            hover.current = false
            document.body.style.cursor = ''
          }}
        >
          <Drafted geometry={noteGeo} getDraw={draw} color={C.bone} />
          <Strokes points={lines} getDraw={draw} color={C.steel} opacity={0.8} />
        </group>
      </group>
    </group>
  )
}

export function Notes() {
  const draw = useMemo(() => drawFor('notes'), [])
  const a = useMemo(() => handwriting(4, 1.0, 1), [])
  const b = useMemo(() => checklist(), [])
  const c = useMemo(() => handwriting(3, 1.0, 4), [])
  return (
    <Deployable id="notes" order={0}>
      <Note position={[-0.55, 0.35, -0.2]} rotation={[0, 0, 0.08]} draw={draw} lines={a} />
      <Note position={[0.45, -0.25, 0]} rotation={[0, 0, -0.05]} draw={draw} lines={b} />
      <Note position={[0.05, 0.1, 0.25]} rotation={[0, 0, 0.02]} draw={draw} lines={c} peel />
    </Deployable>
  )
}

// ---------- Alohomora: the vault ----------
// Open/close state is shared with the DOM button through window events.
export const vault = { angle: 0, spun: 0, open: 0, wantOpen: false }

const doorGeo = new THREE.CylinderGeometry(1.15, 1.15, 0.28, 28, 1).rotateX(Math.PI / 2)
const frameGeo = new THREE.BoxGeometry(2.9, 2.9, 0.55)
const dialGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.12, 24, 1).rotateX(Math.PI / 2)
const boxGeo = new THREE.BoxGeometry(0.55, 0.32, 0.5)

function dialTicks() {
  const pts = []
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2
    const r0 = i % 5 === 0 ? 0.42 : 0.46
    pts.push(Math.cos(a) * r0, Math.sin(a) * r0, 0, Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0)
  }
  return pts
}
function spokes() {
  const pts = []
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 2
    pts.push(Math.cos(a) * 0.55, Math.sin(a) * 0.55, 0, Math.cos(a) * 0.95, Math.sin(a) * 0.95, 0)
  }
  return pts
}

export function Vault() {
  const draw = useMemo(() => drawFor('vault'), [])
  const door = useRef()
  const dial = useRef()
  const drag = useRef(null)
  const ticks = useMemo(dialTicks, [])
  const spk = useMemo(spokes, [])

  useEffect(() => {
    const spin = () => (vault.wantOpen = !vault.wantOpen)
    window.addEventListener('vault-toggle', spin)
    return () => window.removeEventListener('vault-toggle', spin)
  }, [])

  useFrame((_, dt) => {
    // keyboard / button path: spin the dial for the visitor
    if (vault.wantOpen && vault.spun < 1) {
      vault.angle -= dt * 5
      vault.spun = Math.min(1, vault.spun + dt * 0.9)
    }
    if (!vault.wantOpen && vault.open < 0.01) vault.spun = Math.min(vault.spun, 0.99)
    const target = vault.wantOpen && vault.spun >= 1 ? 1 : 0
    const before = vault.open
    vault.open += (target - vault.open) * Math.min(1, dt * 3)
    if ((before < 0.5) !== (vault.open < 0.5)) window.dispatchEvent(new CustomEvent('vault-state', { detail: vault.open >= 0.5 }))
    dial.current.rotation.z = vault.angle
    door.current.rotation.y = -vault.open * 1.75
  })

  const onDown = (e) => {
    e.stopPropagation()
    e.target.setPointerCapture(e.pointerId)
    drag.current = e.clientX
  }
  const onMove = (e) => {
    if (drag.current === null) return
    const dx = e.clientX - drag.current
    drag.current = e.clientX
    vault.angle -= dx * 0.012
    vault.spun = Math.min(1, vault.spun + Math.abs(dx) / 900)
    if (vault.spun >= 1) vault.wantOpen = true
  }
  const onUp = (e) => {
    drag.current = null
    e.target.releasePointerCapture?.(e.pointerId)
  }

  return (
    <Deployable id="vault" order={1}>
      <Drafted geometry={frameGeo} getDraw={draw} position={[0, 0, -0.35]} occlude={false} hidden={false} />
      {/* what is inside: three lockboxes, seen once the door swings */}
      <group position={[0, -0.2, -0.45]}>
        <Drafted geometry={boxGeo} getDraw={draw} position={[-0.6, 0.35, 0]} color={C.steelDim} />
        <Drafted geometry={boxGeo} getDraw={draw} position={[0.1, 0.35, 0]} color={C.steelDim} />
        <Drafted geometry={boxGeo} getDraw={draw} position={[-0.25, -0.1, 0]} color={C.steelDim} />
      </group>
      {/* the door hinges on its left edge */}
      <group position={[-1.15, 0, 0]}>
        <group ref={door}>
          <group position={[1.15, 0, 0]}>
            <Drafted geometry={doorGeo} getDraw={draw} color={C.bone} threshold={10} />
            <Strokes points={spk} getDraw={draw} position={[0, 0, 0.15]} />
            <group
              ref={dial}
              position={[0, 0, 0.2]}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerOver={() => (document.body.style.cursor = 'grab')}
              onPointerOut={() => (document.body.style.cursor = '')}
            >
              <Drafted geometry={dialGeo} getDraw={draw} color={C.bone} threshold={10} />
              <Strokes points={ticks} getDraw={draw} position={[0, 0, 0.07]} color={C.bone} />
              {/* generous invisible hit area for the drag */}
              <mesh visible={false}>
                <circleGeometry args={[0.75, 24]} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </Deployable>
  )
}

// ---------- The monitoring tools: three live screens (demo data) ----------
const screenGeo = new THREE.BoxGeometry(2.1, 1.3, 0.06)

function Chart({ w, h, seed, color = C.bone, glowK = 1 }) {
  const ref = useRef()
  const n = 48
  const data = useMemo(() => new Float32Array(n), [])
  const pos = useMemo(() => new Float32Array(n * 3), [])
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return g
  }, [pos])
  const mat = useMemo(() => new THREE.LineBasicMaterial({ color: glow(color, glowK), toneMapped: false }), [color, glowK])
  const acc = useRef(0)
  useFrame((state, dt) => {
    acc.current += dt
    if (acc.current < 0.12) return
    acc.current = 0
    // shift left, append a new reading: smooth noise around a baseline
    data.copyWithin(0, 1)
    const t = state.clock.elapsedTime
    data[n - 1] = 0.5 + Math.sin(t * 0.7 + seed) * 0.18 + Math.sin(t * 2.3 + seed * 3) * 0.08 + (Math.random() - 0.5) * 0.12
    for (let i = 0; i < n; i++) {
      pos[i * 3] = -w / 2 + (i / (n - 1)) * w
      pos[i * 3 + 1] = -h / 2 + Math.min(1, Math.max(0, data[i])) * h
      pos[i * 3 + 2] = 0
    }
    geo.attributes.position.needsUpdate = true
  })
  useEffect(() => {
    for (let i = 0; i < n; i++) data[i] = 0.5
  }, [data])
  return <line ref={ref} geometry={geo} material={mat} />
}

function Screen({ position, rotation, draw, seed, title }) {
  const bars = useMemo(() => {
    const pts = []
    for (let i = 0; i < 6; i++) {
      const x = 0.3 + i * 0.1
      const hgt = 0.12 + ((Math.sin(seed * 5 + i) + 1) / 2) * 0.28
      pts.push(x, -0.5, 0.04, x, -0.5 + hgt, 0.04)
    }
    // header rule and title stub
    pts.push(-0.95, 0.5, 0.04, 0.95, 0.5, 0.04, -0.95, 0.56, 0.04, -0.95 + title * 0.12, 0.56, 0.04)
    return pts
  }, [seed, title])
  return (
    <group position={position} rotation={rotation}>
      <Drafted geometry={screenGeo} getDraw={draw} color={C.bone} />
      <Strokes points={bars} getDraw={draw} />
      <group position={[-0.3, 0.02, 0.04]}>
        <Chart w={1.2} h={0.75} seed={seed} />
      </group>
    </group>
  )
}

export function Screens() {
  const draw = useMemo(() => drawFor('tools'), [])
  return (
    <Deployable id="tools" order={2}>
      <Screen position={[-1.6, 0.45, -0.6]} rotation={[0, 0.45, 0]} draw={draw} seed={1} title={6} />
      <Screen position={[0.45, 0.1, 0]} rotation={[0, 0, 0]} draw={draw} seed={2} title={9} />
      <Screen position={[0.2, -1.35, 0.4]} rotation={[-0.15, -0.1, 0]} draw={draw} seed={3} title={5} />
    </Deployable>
  )
}

// ---------- ECG: paper grid + waveform; later the live monitor above the racks ----------
function ecgGrid(w, h, step) {
  const pts = []
  for (let x = -w / 2; x <= w / 2 + 1e-6; x += step) pts.push(x, -h / 2, -0.01, x, h / 2, -0.01)
  for (let y = -h / 2; y <= h / 2 + 1e-6; y += step) pts.push(-w / 2, y, -0.01, w / 2, y, -0.01)
  return pts
}

export function Waveform() {
  const lineRef = useRef()
  const N = 360
  const W = 4.4
  const AMP = 1.1
  const draw = useMemo(() => drawFor('ecg', -0.45, 0.3), [])
  const grid = useMemo(() => ecgGrid(W, 2.4, 0.4), [])
  const base = useMemo(() => strip(N, 3, W, AMP), [])
  const live = useMemo(() => Float32Array.from(base.flat()), [base])
  const sweep = useRef(0)

  useFrame((_, dt) => {
    const line = lineRef.current
    if (!line) return
    const geo = line.geometry
    const segs = N - 1
    const f = cursor()
    const liveMix = around(f, 'alive', -0.6, -0.1)
    if (liveMix <= 0) {
      // back before the live monitor: restore the clean three-beat strip once
      if (sweep.current > 0) {
        sweep.current = 0
        live.set(base.flat())
        geo.setPositions(live)
      }
      geo.instanceCount = Math.floor(segs * draw())
      return
    }
    // live sweep monitor: each new point samples the heart at its own moment, so no QRS spike is skipped
    geo.instanceCount = segs
    const count = Math.max(1, Math.round(N * 0.5 * dt))
    for (let k = 0; k < count; k++) {
      const i = sweep.current % N
      live[i * 3] = base[i][0]
      live[i * 3 + 1] = heart.sample((k + 1) / count) * AMP
      live[i * 3 + 2] = 0
      sweep.current += 1
    }
    geo.setPositions(live)
  })

  return (
    <Deployable id="ecg" order={3}>
      <Strokes points={grid} getDraw={draw} color={C.steelDim} opacity={0.35} />
      <Line ref={lineRef} points={base} color={glow(C.arterial, 2.4)} lineWidth={2.2} toneMapped={false} />
    </Deployable>
  )
}

