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

function Slab({ layer, refs, onHover, index }) {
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

function Scene({ ctl, labels, onHover }) {
  const group = useRef(null)
  const slabs = useMemo(() => LAYERS.map(() => ({})), [])
  const camera = useThree((s) => s.camera)
  const invalidate = useThree((s) => s.invalidate)
  const size = useThree((s) => s.size)
  const st = useRef({ e: ctl.current.exploded ? 1 : 0, rx: 0, ry: 0, hl: [0, 0, 0, 0], shift: 0, lift: 0, zoom: 1, boxes: [], fitted: false }).current
  const v = useMemo(() => new THREE.Vector3(), [])
  const aim = useMemo(
    () => ({ pos: camera.position.clone(), dir: new THREE.Vector3(), right: new THREE.Vector3(), up: new THREE.Vector3(), target: new THREE.Vector3() }),
    [camera],
  )

  // slides the view across and up the screen by st.shift and st.lift world units, and zooms it
  const placeCamera = () => {
    aim.dir.subVectors(LOOK, aim.pos).normalize()
    aim.right.crossVectors(aim.dir, camera.up).normalize()
    aim.up.crossVectors(aim.right, aim.dir).normalize()
    camera.position.copy(aim.pos).addScaledVector(aim.right, st.shift).addScaledVector(aim.up, st.lift)
    aim.target.copy(LOOK).addScaledVector(aim.right, st.shift).addScaledVector(aim.up, st.lift)
    camera.lookAt(aim.target)
    camera.zoom = st.zoom
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }

  /* Frames the stack so the open stack and its labels fill the canvas without spilling out:
     measures the exploded slabs and the labels, then zooms and centres. Runs once per size. */
  const fit = (width, height) => {
    const els = labels.current
    if (!width || !height || LAYERS.some((_, i) => !els[i])) return false
    st.boxes = LAYERS.map((_, i) => [els[i].offsetWidth, els[i].offsetHeight])
    const padX = 8
    const bleed = 32 // a label may run a little into the page gutter (at least 45px wide here)
    const padY = 18
    for (let pass = 0; pass < 6; pass++) {
      placeCamera()
      let minX = Infinity
      let maxX = -Infinity
      let minY = Infinity
      let maxY = -Infinity
      LAYERS.forEach((_, i) => {
        const yc = (1.5 - i) * (H + GAP_OPEN)
        let anchor = null
        for (const sx of [-1, 1])
          for (const sy of [-1, 0, 1])
            for (const sz of [-1, 1]) {
              v.set((sx * W) / 2, yc + (sy * H) / 2, (sz * D) / 2).project(camera)
              const x = ((v.x + 1) / 2) * width
              const y = ((1 - v.y) / 2) * height
              minX = Math.min(minX, x)
              maxX = Math.max(maxX, x)
              minY = Math.min(minY, y)
              maxY = Math.max(maxY, y)
              if (sy === 0 && (!anchor || x > anchor[0])) anchor = [x, y]
            }
        maxX = Math.max(maxX, anchor[0] + st.boxes[i][0])
      })
      const k = Math.min((width - padX + bleed - padX) / (maxX - minX), (height - 2 * padY) / (maxY - minY))
      const perPx = (2 * camera.position.distanceTo(aim.target) * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / (height * st.zoom)
      st.shift += ((minX + maxX) / 2 - (padX + width + bleed) / 2) * perPx
      st.lift += (height / 2 - (minY + maxY) / 2) * perPx
      st.zoom = THREE.MathUtils.clamp(st.zoom * k, 0.4, 1.6)
    }
    placeCamera()
    return true
  }

  useLayoutEffect(() => {
    ctl.current.invalidate = invalidate
  }, [ctl, invalidate])

  // a new size frames the stack again
  useLayoutEffect(() => {
    st.fitted = false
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

    if (!st.fitted) st.fitted = fit(state.size.width, state.size.height)
    let busy = !st.fitted || Math.abs(st.e - eTarget) > 0.002 || Math.abs(st.ry - c.rot.y) > 0.001 || Math.abs(st.rx - c.rot.x) > 0.001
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

    // each label hangs off its slab's right-hand corner by a short leader line
    g.updateMatrixWorld()
    const { width, height } = state.size
    const toScreen = () => {
      v.project(camera)
      return [((v.x + 1) / 2) * width, ((1 - v.y) / 2) * height]
    }
    slabs.forEach((s, i) => {
      let best = null
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          s.mesh.localToWorld(v.set((sx * W) / 2, 0, (sz * D) / 2))
          const p = toScreen()
          if (!best || p[0] > best[0]) best = p
        }
      const el = labels.current[i]
      const box = st.boxes[i] // measured in fit(), so the frame loop never forces a layout
      if (el && box) el.style.transform = `translate(${best[0].toFixed(1)}px, ${(best[1] - box[1] / 2).toFixed(1)}px)`
    })
    slabs[0].mesh.localToWorld(v.set(0, H / 2, 0))
    const top = toScreen()
    c.topCenter = { x: top[0], y: top[1] }

    // slabs moving under a still pointer: re-check which one it is over
    if (Math.abs(st.e - eTarget) > 0.002) state.events.update?.()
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
          <Slab key={layer.name} index={i} layer={layer} refs={slabs[i]} onHover={onHover} />
        ))}
      </group>
      <mesh rotation-x={-Math.PI / 2} position-y={-1.95} receiveShadow raycast={noRaycast}>
        <planeGeometry args={[14, 14]} />
        <shadowMaterial transparent opacity={0.06} />
      </mesh>
    </>
  )
}

export default function Stack3D({ ctl, labels, onHover, onReady, running }) {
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
      <Scene ctl={ctl} labels={labels} onHover={onHover} />
    </Canvas>
  )
}
