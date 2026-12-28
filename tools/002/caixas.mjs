// node tools/002/caixas.mjs   Where each thing is in the photographs, in percent of the frame (for src/views/pages/scp002-see.ts).
import { THREE } from './geo.mjs'
import { BASE, CAM, NEW, room } from './room.mjs'
import { FIELD, field } from './field.mjs'
import { mouth } from './lump.mjs'
const box = (s, cam, asp, want) => {
  const C = new THREE.PerspectiveCamera(cam.fov, asp, 0.05, 200); C.position.set(...cam.at); C.lookAt(...cam.to); C.updateMatrixWorld(); C.updateProjectionMatrix(); const out = {}
  s.g.forEach(([g], i) => { const n = s.groups[g]; if (!want.includes(n)) return; const b = (out[n] ??= [9, 9, -9, -9]), P = s.p[i]; for (let k = 0; k < P.length; k += 3) { const v = new THREE.Vector3(P[k], P[k + 1], P[k + 2]).project(C); if (v.z > 1) continue; let { x, y } = v; for (let q = 0; q < 4; q++) { const r = x * x + y * y, f = 1 + cam.barrel * r; x = v.x / f; y = v.y / f } b[0] = Math.min(b[0], (x + 1) / 2); b[2] = Math.max(b[2], (x + 1) / 2); b[1] = Math.min(b[1], (1 - y) / 2); b[3] = Math.max(b[3], (1 - y) / 2) } })
  return Object.fromEntries(Object.entries(out).map(([k, b]) => [k, b.map((v) => +(v * 100).toFixed(1))]))
}
console.log(JSON.stringify(box(room([...BASE, ...NEW]), CAM, 1040 / 1144, [...BASE, ...NEW])))
console.log(JSON.stringify(box(field({}), FIELD, 1040 / 1144, ['guard', 'strap'])))
console.log(JSON.stringify(mouth()))
