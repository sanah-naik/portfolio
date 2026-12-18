import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { EffectComposer, Bloom } from '@react-three/postprocessing'
import { preloadFont } from 'troika-three-text'
import * as THREE from 'three'
import { C } from './palette'
import { poses, cameraAt, cursor, setAspect } from './world'
import { heart } from './heart'
import { tickVelocity } from '../lib/scroll'
import { mark, fail } from '../lib/boot'
import { CodeField, MONO_FONT } from './CodeField'
import { Notes, Vault, Screens, Waveform } from './Objects'
import { Room } from './Room'

function Rig() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  const list = useRef(poses())
  const pos = useMemo(() => new THREE.Vector3(), [])
  const look = useMemo(() => new THREE.Vector3(), [])
  const smoothLook = useRef(null)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    setAspect(size.width / size.height)
    list.current = poses()
  }, [size])

  useEffect(() => {
    const move = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])

  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1)
    tickVelocity(d)
    heart.tick(d)
    cameraAt(cursor(), list.current, pos, look)
    // a little parallax from the pointer, so the drawing feels like an object in a room
    pos.x += pointer.current.x * 0.25
    pos.y += -pointer.current.y * 0.15
    const k = 1 - Math.exp(-d * 6)
    camera.position.lerp(pos, k)
    if (!smoothLook.current) smoothLook.current = look.clone()
    smoothLook.current.lerp(look, k)
    camera.lookAt(smoothLook.current)
  })
  return null
}

// Marks the last boot steps once the GPU has compiled everything and drawn real frames.
function BootSignals() {
  const { gl, scene, camera } = useThree()
  const frames = useRef(0)
  useEffect(() => {
    let alive = true
    preloadFont({ font: MONO_FONT, characters: 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789(){}[]<>.,;:\'"=+-_/\\*!?@#$%& ' }, () => {
      if (!alive) return
      gl.compileAsync?.(scene, camera).then(() => alive && mark('compile')) ?? mark('compile')
    })
    return () => {
      alive = false
    }
  }, [gl, scene, camera])
  useFrame(() => {
    frames.current++
    if (frames.current === 3) mark('racks')
  })
  return null
}

export default function Scene({ onRackClick }) {
  const [hq, setHq] = useState(true)
  const [dpr, setDpr] = useState([1, 1.5])

  useEffect(() => {
    mark('scene')
  }, [])

  return (
    <Canvas
      className="scene"
      flat
      dpr={dpr}
      camera={{ fov: 42, near: 0.1, far: 80, position: [0, 0, 9] }}
      gl={{ antialias: true, powerPreference: 'high-performance', stencil: false }}
      onCreated={({ gl }) => {
        gl.setClearColor(C.oxblood)
        gl.domElement.addEventListener('webglcontextlost', () => fail('The 3D view lost its graphics context.'))
      }}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      aria-hidden="true"
    >
      <fog attach="fog" args={[C.oxblood, 12, 46]} />
      <PerformanceMonitor
        onDecline={() => {
          setDpr(1)
          setHq(false)
        }}
        onIncline={() => setDpr([1, 1.5])}
        flipflops={3}
        onFallback={() => {
          setDpr(1)
          setHq(false)
        }}
      />
      <Rig />
      <BootSignals />
      <CodeField />
      <Notes />
      <Vault />
      <Screens />
      <Waveform />
      <Room onRackClick={onRackClick} />
      {hq && (
        <EffectComposer multisampling={0} disableNormalPass>
          <Bloom mipmapBlur luminanceThreshold={1} luminanceSmoothing={0.2} intensity={1.1} radius={0.7} />
        </EffectComposer>
      )}
    </Canvas>
  )
}
