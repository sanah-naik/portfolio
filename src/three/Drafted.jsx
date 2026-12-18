import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { C } from './palette'

// Technical-drawing rendering of a solid:
//  - an invisible occluder writes depth (pushed back slightly with polygonOffset)
//  - visible edges draw solid where they pass the depth test
//  - hidden edges draw dashed where they fail it (depthFunc: GreaterDepth)
// `getDraw()` returns 0..1 and reveals edges progressively, like a pen drafting the part.

const occluderMat = new THREE.MeshBasicMaterial({
  colorWrite: false,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 1,
})

export function Drafted({ geometry, getDraw, color = C.steel, hidden = true, threshold = 20, occlude = true, opacity = 1, ...props }) {
  const visibleRef = useRef()
  const hiddenRef = useRef()
  const edges = useMemo(() => {
    const e = new THREE.EdgesGeometry(geometry, threshold)
    // dashed material needs per-vertex distances; LineSegments computes them per pair
    return e
  }, [geometry, threshold])

  const visibleMat = useMemo(
    () => new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity }),
    [color, opacity],
  )
  const hiddenMat = useMemo(
    () =>
      new THREE.LineDashedMaterial({
        color,
        dashSize: 0.05,
        gapSize: 0.045,
        transparent: true,
        opacity: 0.32 * opacity,
        depthFunc: THREE.GreaterDepth,
        depthWrite: false,
      }),
    [color, opacity],
  )

  useEffect(() => {
    hiddenRef.current?.computeLineDistances()
  }, [edges])

  useEffect(
    () => () => {
      edges.dispose()
      visibleMat.dispose()
      hiddenMat.dispose()
    },
    [edges, visibleMat, hiddenMat],
  )

  const total = edges.attributes.position.count
  const last = useRef(-1)
  useFrame(() => {
    const d = getDraw ? getDraw() : 1
    if (d === last.current) return
    last.current = d
    const n = Math.floor((total * d) / 2) * 2
    edges.setDrawRange(0, n)
    if (visibleRef.current) visibleRef.current.visible = n > 0
    if (hiddenRef.current) hiddenRef.current.visible = n > 0 && hidden
  })

  return (
    <group {...props}>
      {occlude && <mesh geometry={geometry} material={occluderMat} renderOrder={-1} />}
      <lineSegments ref={visibleRef} geometry={edges} material={visibleMat} />
      {hidden && <lineSegments ref={hiddenRef} geometry={edges} material={hiddenMat} />}
    </group>
  )
}

/** Plain line segments from a flat array of [x,y,z, x,y,z, ...] pairs, with the same draw-in. */
export function Strokes({ points, getDraw, color = C.steel, opacity = 1, ...props }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(points, 3))
    return g
  }, [points])
  const mat = useMemo(() => new THREE.LineBasicMaterial({ color, transparent: true, opacity }), [color, opacity])
  useEffect(
    () => () => {
      geo.dispose()
      mat.dispose()
    },
    [geo, mat],
  )
  const total = points.length / 3
  useFrame(() => {
    const d = getDraw ? getDraw() : 1
    geo.setDrawRange(0, Math.floor((total * d) / 2) * 2)
  })
  return <lineSegments geometry={geo} material={mat} {...props} />
}
