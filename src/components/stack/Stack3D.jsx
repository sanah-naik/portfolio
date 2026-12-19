import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Edges } from '@react-three/drei/core/Edges.js'
import { Line } from '@react-three/drei/core/Line.js'
import * as THREE from 'three'
import { LAYERS } from './layers'
import { ICONS } from './icons'

/* The hero's full stack: four matte slabs built in code, lit like a product render.
   Everything that changes per frame is read from `ctl` (a ref the wrapper writes to),
   so hovering, dragging and exploding never re-render React. */

const W = 2.6
const D = 1.7
const H = 0.26
const GAP_REST = 0.1
const GAP_OPEN = 0.62
const LOOK = new THREE.Vector3(0.55, -0.05, 0)

const CREAM = new THREE.Color('#fbf9f3')
const TINT = new THREE.Color('#dce8f5')
const NAVY = new THREE.Color('#16283b')
const BLUE = new THREE.Color('#3368a0')

const noRaycast = () => null

function Slab({ layer, refs, onHover, onGo, index }) {
  return (
    <mesh
      ref={(m) => (refs.mesh = m)}
      castShadow
      receiveShadow
      onPointerOver={(e) => {
        e.stopPropagation()
        onHover(index)
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 6) return // that was a drag, not a click
        onGo(index)
      }}
    >
      <boxGeometry args={[W, H, D]} />
      <meshStandardMaterial ref={(m) => (refs.mat = m)} color={CREAM} roughness={0.9} metalness={0} emissive={BLUE} emissiveIntensity={0} />
      <Edges ref={(m) => (refs.edges = m)} threshold={20} color={NAVY} lineWidth={1.4} />
      <Line
        ref={(m) => (refs.icon = m)}
        raycast={noRaycast}
        segments
        points={ICONS[layer.icon]}
        color={NAVY}
        lineWidth={1.3}
        position={[-0.74, H / 2 + 0.004, 0.24]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </mesh>
  )
}

function Scene({ ctl, labels, wrap, onHover, onGo }) {
  const group = useRef(null)
  const slabs = useMemo(() => LAYERS.map(() => ({})), [])
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  const size = useThree((s) => s.size)
  const st = useRef({ e: ctl.current.exploded ? 1 : 0, rx: 0, ry: 0, hl: [0, 0, 0, 0], lastE: -1, shift: 0, boxes: [] }).current
  const v = useMemo(() => new THREE.Vector3(), [])
  const aim = useMemo(() => ({ pos: camera.position.clone(), right: new THREE.Vector3(), target: new THREE.Vector3() }), [camera])

  // slides the view sideways (in screen space) by st.shift world units
  const placeCamera = () => {
    aim.right.subVectors(LOOK, aim.pos).cross(camera.up).normalize()
    camera.position.copy(aim.pos).addScaledVector(aim.right, st.shift)
    aim.target.copy(LOOK).addScaledVector(aim.right, st.shift)
    camera.lookAt(aim.target)
  }

  useLayoutEffect(() => {
    ctl.current.invalidate = invalidate
  }, [ctl, invalidate])

  // on every resize, start centred again and let the labels push the view back if they need room
  useLayoutEffect(() => {
    st.shift = 0
    st.boxes = []
    placeCamera()
    invalidate()
  }, [size.width, size.height]) // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((state, delta) => {
    const c = ctl.current
    const dt = Math.min(delta, 1 / 20)
    const reduced = c.reduced
    const damp = (a, b, l) => (reduced ? b : THREE.MathUtils.damp(a, b, l, dt))
    const eTarget = c.exploded ? 1 : 0

    st.e = damp(st.e, eTarget, 7)
    const follow = c.dragging ? 16 : 5 // tight while held, a soft ease back on release
    st.ry = damp(st.ry, c.rot.y, follow)
    st.rx = damp(st.rx, c.rot.x, follow)

    const t = state.clock.elapsedTime
    const g = group.current
    g.rotation.set(st.rx, st.ry, 0)
    g.position.y = reduced ? 0 : Math.sin(t * 0.9) * 0.04

    let busy = Math.abs(st.e - eTarget) > 0.002 || Math.abs(st.ry - c.rot.y) > 0.001 || Math.abs(st.rx - c.rot.x) > 0.001
    const gap = GAP_REST + (GAP_OPEN - GAP_REST) * st.e
    const now = performance.now()

    slabs.forEach((s, i) => {
      s.mesh.position.y = (1.5 - i) * (H + gap)
      const target = c.active === i ? 1 : 0
      st.hl[i] = damp(st.hl[i], target, 14)
      if (Math.abs(st.hl[i] - target) > 0.002) busy = true
      // the pulse from the headline's dot passes down through the layers once
      let p = 0
      if (c.pulseStart) {
        const ph = (now - c.pulseStart - i * 130) / 380
        if (ph < 1) busy = true
        if (ph > 0 && ph < 1) p = Math.sin(ph * Math.PI)
      }
      const h = Math.max(st.hl[i], p)
      s.mat.color.lerpColors(CREAM, TINT, h)
      s.mat.emissiveIntensity = 0.12 * h
      s.edges.material.color.lerpColors(NAVY, BLUE, h)
      s.icon.material.color.lerpColors(NAVY, BLUE, h)
    })

    // labels sit just right of each slab, wherever the slab is on screen
    g.updateMatrixWorld()
    const { width, height } = state.size
    const toScreen = () => {
      v.project(camera)
      return [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height]
    }
    let reach = 0
    slabs.forEach((s, i) => {
      let best = null
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          s.mesh.localToWorld(v.set((sx * W) / 2, 0, (sz * D) / 2))
          const p = toScreen()
          if (!best || p[0] > best[0]) best = p
        }
      const el = labels.current[i]
      if (!el) return
      // measured once per size, so the frame loop never forces a layout
      const box = st.boxes[i] || (st.boxes[i] = [el.offsetWidth, el.offsetHeight])
      const x = best[0] + 14
      el.style.transform = `translate(${x.toFixed(1)}px, ${(best[1] - box[1] / 2).toFixed(1)}px)`
      reach = Math.max(reach, x + box[0])
    })
    // a label may run a little into the page gutter, never past it
    const room = width + 24
    if (reach > room && !c.dragging && Math.abs(st.ry) < 0.02) {
      const worldPerPx = (2 * camera.position.distanceTo(aim.target) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / height
      st.shift += (reach - room + 2) * worldPerPx
      placeCamera()
      busy = true
    }
    slabs[0].mesh.localToWorld(v.set(0, H / 2, 0))
    const top = toScreen()
    c.topCenter = { x: top[0], y: top[1] }

    if (Math.abs(st.e - st.lastE) > 0.001) {
      wrap.current?.style.setProperty('--e', st.e.toFixed(3))
      st.lastE = st.e
    }
    if (busy) state.invalidate()
  })

  return (
    <>
      <hemisphereLight args={['#ffffff', '#e6e0d3', 1.9]} />
      {/* a soft fill from the viewer's side keeps the side faces cream, not grey */}
      <directionalLight position={[7, 2.5, 9]} intensity={0.75} />
      <directionalLight
        position={[1.5, 8, 2.5]}
        intensity={1.25}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-normalBias={0.02}
        shadow-radius={6}
        shadow-intensity={0.5}
      />
      <group ref={group}>
        {LAYERS.map((layer, i) => (
          <Slab key={layer.name} index={i} layer={layer} refs={slabs[i]} onHover={onHover} onGo={onGo} />
        ))}
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={-1.95} receiveShadow raycast={noRaycast}>
        <planeGeometry args={[14, 14]} />
        <shadowMaterial transparent opacity={0.06} />
      </mesh>
    </>
  )
}

export default function Stack3D({ ctl, labels, wrap, onHover, onGo, onReady, running }) {
  return (
    <Canvas
      className="stack-canvas"
      style={{ position: 'absolute', inset: 0 }}
      dpr={[1, 1.5]}
      flat
      shadows="percentage"
      frameloop={running ? 'always' : 'demand'}
      camera={{ position: [6.4, 4.8, 7.6], fov: 28.5, near: 1, far: 40 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={() => requestAnimationFrame(() => requestAnimationFrame(onReady))}
      onPointerMissed={() => onHover(null)}
    >
      <Scene ctl={ctl} labels={labels} wrap={wrap} onHover={onHover} onGo={onGo} />
    </Canvas>
  )
}
