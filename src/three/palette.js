import * as THREE from 'three'

// Same values as the CSS tokens. Glowing colours are pushed above 1.0 so only they cross the bloom threshold.
export const C = {
  oxblood: new THREE.Color('#2b0f16'),
  steel: new THREE.Color('#8c97a0'),
  steelDim: new THREE.Color('#5d656c'),
  bone: new THREE.Color('#ede6da'),
  arterial: new THREE.Color('#e8253a'),
  oxygen: new THREE.Color('#5fe1d6'),
}

export const glow = (color, k) => color.clone().multiplyScalar(k)
