import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text } from '@react-three/drei'
import * as THREE from 'three'
import monoUrl from '@fontsource/martian-mono/files/martian-mono-latin-300-normal.woff?url'
import { codeFragments } from '../content'
import { C } from './palette'
import { STATION, ROOM, objectOffset, around, cursor } from './world'
import { ease, span } from '../lib/scroll'

export const MONO_FONT = monoUrl

// Deterministic scatter so the opening frame is the same on every visit.
function rand(i) {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function targetFor(to) {
  if (to === 'deploy') return new THREE.Vector3(ROOM.x, 0.5, ROOM.z)
  return STATION[to].clone().setX(STATION[to].x + objectOffset)
}

function Fragment({ text, to, i }) {
  const ref = useRef()
  const home = useMemo(
    () => new THREE.Vector3(-6.5 + rand(i) * 14, -3.6 + rand(i + 50) * 7.2, -8 + rand(i + 99) * 6.5),
    [i],
  )
  const target = useMemo(() => targetFor(to), [to])
  const drift = useMemo(() => 0.15 + rand(i + 7) * 0.35, [i])
  const tmp = useMemo(() => new THREE.Vector3(), [])
  // nearer fragments are brighter, like depth of field without the blur
  const baseOpacity = useMemo(() => 0.1 + ((home.z + 8) / 6.5) * 0.2, [home])

  useFrame((state) => {
    const m = ref.current
    if (!m) return
    const f = cursor()
    const t = state.clock.elapsedTime
    const c =
      to === 'deploy' ? ease.inOut(around(f, 'deploy', -0.3, 0.45)) : ease.inOut(around(f, to, -0.9 - rand(i) * 0.15, -0.1))
    tmp.copy(home)
    tmp.x += Math.sin(t * drift + i) * 0.25
    tmp.y += Math.cos(t * drift * 0.8 + i * 2) * 0.12
    m.position.lerpVectors(tmp, target, c)
    // compile: the line shrinks into the object and fades out on arrival
    m.scale.setScalar(1 - c * 0.85)
    // idle lines dim once the visitor leaves the opening; a line in flight stays visible until it lands
    const idle = 1 - span(f, 0.35, 1.1)
    const flight = Math.sin(Math.min(1, c) * Math.PI) * 1.6
    m.fillOpacity = baseOpacity * Math.min(1, Math.max(idle * (1 - c), flight)) * (1 - ease.out(Math.max(0, (c - 0.75) / 0.25)))
    m.visible = m.fillOpacity > 0.003
  })

  return (
    <Text ref={ref} font={MONO_FONT} fontSize={0.15} color={C.steel} anchorX="center" anchorY="middle">
      {text}
    </Text>
  )
}

export function CodeField() {
  // every fragment appears twice, scattered differently, so the opening field feels full
  const items = useMemo(() => [...codeFragments, ...codeFragments].map((f, i) => ({ ...f, i })), [])
  return (
    <group>
      {items.map((f) => (
        <Fragment key={f.i} {...f} />
      ))}
    </group>
  )
}
