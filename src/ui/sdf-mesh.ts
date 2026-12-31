// A carved shape (sdf.ts) as a three.js geometry.
import * as THREE from 'three'
import { carve, type Clay, type Skin } from './sdf'

export * from './sdf'
export function toMesh(s: Skin): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3))
  for (const k of ['ma', 'mb', 'mx', 'w'] as const) g.setAttribute(k, new THREE.BufferAttribute(s[k], 1))
  g.setIndex(new THREE.BufferAttribute(s.idx, 1))
  g.computeVertexNormals()
  return g
}
export const sculpt = (c: Clay) => toMesh(carve(c))
