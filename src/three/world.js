import * as THREE from 'three'
import { local, scroll, ease, span } from '../lib/scroll'

// Section order. Must match the DOM sections in Immersive.jsx.
export const ORDER = ['hero', 'notes', 'vault', 'tools', 'ecg', 'deploy', 'maritime', 'automotive', 'platform', 'alive', 'contact']

// Build stations sit in a line along +x; the rack room is deep behind them (−z).
export const STATION = {
  hero: new THREE.Vector3(0, 0, 0),
  notes: new THREE.Vector3(9, 0, 0),
  vault: new THREE.Vector3(18, 0, 0),
  tools: new THREE.Vector3(27, 0, 0),
  ecg: new THREE.Vector3(36, 0, 0),
}

export const ROOM = new THREE.Vector3(18, 0, -26)
export const RACK_X = [-5, 0, 5].map((dx) => ROOM.x + dx)
export const RACK = { w: 2.4, h: 5, d: 1.6, base: -2.5 }
// The heart monitor hangs above the middle rack; every cable starts there.
export const CORE = new THREE.Vector3(ROOM.x, 3.9, ROOM.z + 0.4)

// Where each build object ends up after "deploy": mounted on a rack face.
const face = ROOM.z + RACK.d / 2 + 0.15
export const SLOT = {
  notes: { pos: new THREE.Vector3(RACK_X[0], 1.2, face), scale: 0.32 },
  vault: { pos: new THREE.Vector3(RACK_X[0], -0.9, face), scale: 0.3 },
  tools: { pos: new THREE.Vector3(RACK_X[2], 0.6, face), scale: 0.36 },
  ecg: { pos: new THREE.Vector3(CORE.x, CORE.y, CORE.z), scale: 0.7 },
}

// Objects sit right of centre so the text column can own the left.
export let objectOffset = 2.3
export function setAspect(aspect) {
  objectOffset = aspect > 1.6 ? 2.6 : aspect > 1.25 ? 2.1 : 1.5
}

function pose(px, py, pz, lx, ly, lz) {
  return { pos: new THREE.Vector3(px, py, pz), look: new THREE.Vector3(lx, ly, lz) }
}

export function poses() {
  const o = objectOffset
  const st = (s) => pose(s.x + o * 0.1, s.y + 0.25, 7.2, s.x + o * 0.1, s.y, 0)
  const rack = (x) => pose(x - 1.9, 0.5, ROOM.z + 8.5, x - 1.9, 0.2, ROOM.z)
  return [
    pose(0.4, 0.1, 8.5, 0.4, 0, 0), // hero: wide on the code field
    st(STATION.notes),
    st(STATION.vault),
    st(STATION.tools),
    st(STATION.ecg),
    pose(ROOM.x + 4, 4, 16, ROOM.x, 0, -12), // deploy: pull back, see everything fly in
    rack(RACK_X[0]),
    rack(RACK_X[1]),
    rack(RACK_X[2]),
    pose(ROOM.x, 1.2, ROOM.z + 13, ROOM.x, 0.8, ROOM.z), // alive: the whole room
    pose(ROOM.x - 1, 0.4, ROOM.z + 15, ROOM.x - 1, 0.2, ROOM.z),
  ]
}

/**
 * Continuous position along the section list: 3.4 means 40% through "tools".
 * Drives everything that moves *between* sections.
 */
export function cursor() {
  let idx = 0
  for (let i = 0; i < ORDER.length; i++) {
    const s = scroll.sections.get(ORDER[i])
    if (s && scroll.y >= s.start) idx = i
  }
  return idx + local(ORDER[idx])
}

export const indexOf = (id) => ORDER.indexOf(id)

/** 0..1 as the cursor travels from (index of id + a) to (index of id + b). */
export const around = (f, id, a, b) => span(f, indexOf(id) + a, indexOf(id) + b)

const tmpA = new THREE.Vector3()
const tmpB = new THREE.Vector3()
/** Camera pose for a cursor value: hold for the first half of a section, then glide to the next. */
export function cameraAt(f, list, outPos, outLook) {
  const i = Math.min(Math.floor(f), list.length - 1)
  const j = Math.min(i + 1, list.length - 1)
  const t = ease.inOut(span(f - i, 0.45, 1))
  outPos.copy(tmpA.copy(list[i].pos).lerp(list[j].pos, t))
  outLook.copy(tmpB.copy(list[i].look).lerp(list[j].look, t))
}
