// The lift of SCP-6820, seen from inside, and the six people in it on 7 January 2022. The light always comes from the other side of
// them (the picture on the doors, the gap when the doors give), so they are read by their outline and by what they do with their arms.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ease, Kit, mix, v3 } from './r6820-mesh'
import type { Pose } from './r6820-pose'

const Z = 21, W = 1.45, H = 2.7, D = 4.9
const q = (k: number, a: number, b: number) => Math.min(1, Math.max(0, (k - a) / (b - a)))

type P3 = [number, number, number]
interface Who { id: string; x: number; z: number; h: number; turn: number; head: number; coat: number; long?: boolean; hair: 'bun' | 'bob' | 'short' | 'bald'; tint: number; skin: number
  /** Elbow and hand of the left arm and of the right one, for somebody 1.75 m tall. Forward is −z. */
  arms: [P3, P3, P3, P3]; tablet?: P3
  /** Where they stand once the doors are open: to the sides, facing the hall. */
  to?: P3 }
const PEOPLE: Who[] = [
  // hands in the pockets
  { id: '7', x: -1.0, z: 21.95, h: 1.8, turn: 0.18, head: 0.1, coat: 0x2b3640, hair: 'short', tint: 0x2a1d18, skin: 0xc98d64, arms: [[-0.35, 1.1, 0.07], [-0.21, 0.9, -0.05], [0.35, 1.1, 0.07], [0.21, 0.9, -0.05]] },
  // arms crossed
  { id: '3', x: -0.34, z: 22.15, h: 1.64, turn: 0.12, head: -0.2, coat: 0xb98427, hair: 'bun', tint: 0x1f1512, skin: 0x8f5a3c, arms: [[-0.31, 1.07, -0.04], [0.07, 1.13, -0.2], [0.31, 1.07, -0.04], [-0.07, 1.17, -0.2]], to: [-0.74, 0, 21.72] },
  // one hand on the hip, the other one open
  { id: 'g', x: 0.36, z: 21.8, h: 1.7, turn: -0.1, head: 0.15, coat: 0x9c1026, long: true, hair: 'bob', tint: 0x3a1c14, skin: 0xe0b08a, arms: [[-0.42, 1.13, 0.1], [-0.2, 0.99, 0], [0.33, 1.1, 0.02], [0.4, 0.92, -0.2]], to: [0.6, 0, 21.66] },
  // the tablet that puts the cameras on the wall
  { id: 'c', x: 1.02, z: 22.2, h: 1.84, turn: -0.28, head: 0.05, coat: 0xe4decd, long: true, hair: 'bald', tint: 0xb9b6ad, skin: 0xe0b08a, arms: [[-0.3, 1.08, -0.08], [-0.13, 1.12, -0.3], [0.3, 1.08, -0.08], [0.13, 1.12, -0.3]], tablet: [0, 1.17, -0.33], to: [1.1, 0, 22.0] },
  // a hand over the mouth, bent forward
  { id: '10', x: -0.88, z: 23.15, h: 1.72, turn: -0.2, head: -0.35, coat: 0x3d5a3f, hair: 'short', tint: 0x8b8378, skin: 0xc98d64, arms: [[-0.33, 1.08, 0.02], [-0.3, 0.8, -0.06], [0.34, 1.16, -0.1], [0.05, 1.55, -0.15]] },
  // turned to whoever is beside, a tablet hanging from the hand
  { id: '12', x: 0.72, z: 23.3, h: 1.77, turn: 0.25, head: 0.6, coat: 0x33436b, hair: 'bob', tint: 0x3a2418, skin: 0x8f5a3c, arms: [[-0.35, 1.12, 0.05], [-0.3, 0.84, -0.12], [0.33, 1.08, 0.03], [0.32, 0.78, -0.03]], tablet: [-0.31, 0.765, -0.13] },
]

/** One mesh with soft edges: people are round, the machine is not. */
function person(o: Who): THREE.BufferGeometry {
  const all: THREE.BufferGeometry[] = [], c = new THREE.Color(), u = o.h / 1.75
  const add = (g: THREE.BufferGeometry, color: number, m?: THREE.Matrix4) => {
    const k = g.index ? g.toNonIndexed() : g
    if (m) k.applyMatrix4(m)
    k.deleteAttribute('uv')
    c.set(color)
    const n = k.attributes.position.count, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
    k.setAttribute('color', new THREE.BufferAttribute(a, 3))
    all.push(k)
  }
  const ball = (color: number, x: number, y: number, z: number, a: number, b: number, d: number, m?: THREE.Matrix4) => { const k = new THREE.Matrix4().compose(v3(x, y, z).multiplyScalar(u), new THREE.Quaternion(), v3(a, b, d).multiplyScalar(u)); add(new THREE.SphereGeometry(1, 18, 12), color, m ? m.clone().multiply(k) : k) }
  const limb = (a: P3, b: P3, r0: number, r1: number, color: number) => { const p = v3(...a).multiplyScalar(u), d = v3(...b).multiplyScalar(u).sub(p); add(new THREE.CylinderGeometry(r1 * u, r0 * u, d.length(), 12, 1, true), color, new THREE.Matrix4().compose(p.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize()), v3(1, 1, 1))) }
  const dark = 0x15181b, sleeve = new THREE.Color(o.coat).multiplyScalar(0.94).getHex()
  for (const s of [-1, 1]) {
    limb([s * 0.085, 0.84, 0], [s * 0.115, 0.07, s * 0.02], 0.095, 0.062, dark); ball(0x0b0c0d, s * 0.12, 0.045, -0.05, 0.052, 0.045, 0.125)
    const [el, hand] = s < 0 ? [o.arms[0], o.arms[1]] : [o.arms[2], o.arms[3]], sh: P3 = [s * 0.184, 1.368, 0], cuff: P3 = [mix(el[0], hand[0], 0.76), mix(el[1], hand[1], 0.76), mix(el[2], hand[2], 0.76)]
    ball(o.coat, ...sh, 0.071, 0.071, 0.071); limb(sh, el, 0.07, 0.054, sleeve); ball(sleeve, ...el, 0.057, 0.057, 0.057); limb(el, cuff, 0.056, 0.047, sleeve); limb(cuff, hand, 0.03, 0.034, o.skin); ball(o.skin, ...hand, 0.043, 0.058, 0.043); ball(o.skin, hand[0] - s * 0.032, hand[1] + 0.012, hand[2] - 0.026, 0.016, 0.034, 0.018)
  }
  // the coat: long for whoever works in a laboratory
  const hem: [number, number][] = o.long ? [[0.235, 0.46], [0.2, 0.78]] : [[0.19, 0.74], [0.186, 0.84]]
  add(new THREE.LatheGeometry([...hem, [0.172, 1.02], [0.2, 1.22], [0.214, 1.34], [0.19, 1.415], [0.125, 1.46], [0.07, 1.485], [0.066, 1.53]].map(([a, b]) => new THREE.Vector2(a * u, b * u)), 24), o.coat, new THREE.Matrix4().makeScale(1.08, 1, 0.66))
  limb([0, 1.47, 0], [0, 1.6, -0.012], 0.054, 0.05, o.skin)
  // the head turns by itself
  const h = new THREE.Matrix4().makeRotationY(o.head).setPosition(0, 0, -0.01)
  ball(o.skin, 0, 1.655, -0.012, 0.074, 0.105, 0.09, h); for (const s of [-1, 1]) ball(o.skin, s * 0.077, 1.645, 0, 0.012, 0.028, 0.02, h)
  if (o.hair === 'bald') add(new THREE.SphereGeometry(1, 20, 8, 0, Math.PI * 2, Math.PI * 0.47, Math.PI * 0.24), o.tint, h.clone().multiply(new THREE.Matrix4().compose(v3(0, 1.665, 0.004).multiplyScalar(u), new THREE.Quaternion(), v3(0.081, 0.1, 0.096).multiplyScalar(u))))
  else { ball(o.tint, 0, 1.685, 0.014, 0.083, 0.092, 0.092, h); if (o.hair === 'bob') { ball(o.tint, 0, 1.63, 0.02, 0.094, 0.11, 0.088, h) } else ball(o.tint, 0, 1.63, 0.03, 0.066, 0.075, 0.066, h) }
  if (o.hair === 'bun') ball(o.tint, 0, 1.765, 0.07, 0.05, 0.046, 0.05, h)
  const g = mergeGeometries(all)!
  all.forEach((k) => k.dispose())
  return g
}

/** The cage: cream panels in a yellow frame, like the lift of the drawing. */
export function cage(k: Kit): void {
  const wall = 0xb8a98a, rim = 0xc98f2e, dark = 0x2a2622
  k.who = 2
  k.box(2 * W, 0.12, D, 0, -0.06, Z + D / 2, 0x2b2825).box(2 * W, 0.12, D, 0, H + 0.06, Z + D / 2, 0x6a6252).box(2 * W, H, 0.1, 0, H / 2, Z + D, wall)
  for (const s of [-1, 1]) {
    k.box(0.1, H, D, s * (W + 0.05), H / 2, Z + D / 2, dark)
    for (let i = 0; i < 8; i++) k.box(0.04, H - 0.62, 0.5, s * (W - 0.01), H / 2 + 0.06, Z + 0.42 + i * 0.6, wall)
    k.box(0.05, 0.22, D, s * (W - 0.01), 0.11, Z + D / 2, rim)
    k.bar(v3(s * (W - 0.1), 0.98, Z + 0.25), v3(s * (W - 0.1), 0.98, Z + D - 0.2), 0.026, 0xd7ddd6, 8)
    k.box(0.36, H, 0.24, s * (W - 0.1), H / 2, Z - 0.02, rim)
  }
  // the buttons
  k.box(0.03, 0.62, 0.2, W - 0.05, 1.3, Z + 0.72, 0x1b1f1e)
  for (let i = 0; i < 6; i++) k.box(0.02, 0.05, 0.05, W - 0.075, 1.08 + i * 0.09, Z + 0.72, i ? 0x8f887a : 0xffd98a, { mat: i ? 'body' : 'glow' })
  k.box(2 * W, 0.62, 0.24, 0, H - 0.1, Z - 0.02, rim).box(1.2, 0.05, 0.7, 0, H - 0.03, Z + 1.4, 0xffe9bd, { mat: 'glow' })
  // the wall of the hall round the way out of the lift
  k.who = 0
  k.box(14, 12, 0.6, -8.4, 4, Z - 0.1, 0x50645d).box(14, 12, 0.6, 8.4, 4, Z - 0.1, 0x50645d).box(3, 7.4, 0.6, 0, 6.4, Z - 0.1, 0x50645d)
}
/** One leaf of the doors, of brushed metal, with its edge on the side where the two meet. */
export function leaf(s: number): Kit {
  const k = new Kit()
  k.who = 2
  k.box(1.185, 2.3, 0.07, 0, 1.15, 0, 0x8b938f).box(0.98, 1.02, 0.02, 0, 1.6, 0.04, 0xa0a8a3).box(0.98, 0.8, 0.02, 0, 0.6, 0.04, 0xa0a8a3)
  for (let i = 0; i < 5; i++) k.box(0.98, 0.014, 0.01, 0, 0.35 + i * 0.12, 0.054, 0x6e7672)
  k.box(0.05, 2.3, 0.085, -s * 0.568, 1.15, 0, 0x3c4340).box(1.1, 0.16, 0.02, 0, 1.03, 0.045, 0xc98f2e)
  return k
}

/** What the camera down there sees. on: the picture is there. shut: hands cover the glass. */
function footage() {
  const cv = document.createElement('canvas'), w = (cv.width = 384), h = (cv.height = 232), c = cv.getContext('2d')!
  const tex = new THREE.CanvasTexture(cv)
  tex.colorSpace = THREE.SRGBColorSpace
  const body = (x: number, y: number, s: number, arm: number) => {
    c.beginPath(); c.ellipse(x, y - 62 * s, 8 * s, 10 * s, 0, 0, 7); c.fill()
    c.beginPath(); c.moveTo(x - 17 * s, y - 46 * s); c.quadraticCurveTo(x, y - 58 * s, x + 17 * s, y - 46 * s); c.lineTo(x + 13 * s, y); c.lineTo(x - 13 * s, y); c.fill()
    // the arm that waves ends too soon
    c.lineWidth = 7 * s; c.lineCap = 'butt'; c.beginPath(); c.moveTo(x + 14 * s, y - 42 * s); c.lineTo(x + 31 * s, y - 52 * s); c.lineTo(x + (31 + arm * 9) * s, y - 82 * s); c.stroke()
  }
  return {
    tex,
    draw(t: number, shut: number) {
      const g = c.createRadialGradient(w / 2, h * 0.46, 4, w / 2, h * 0.46, w * 0.62)
      g.addColorStop(0, '#ff6a4a'); g.addColorStop(0.16, '#d81c1c'); g.addColorStop(1, '#3a0406')
      c.fillStyle = g; c.fillRect(0, 0, w, h)
      // the corridor
      c.strokeStyle = 'rgba(30,2,4,.75)'; c.lineWidth = 3
      for (let i = 0; i < 6; i++) { const k = 0.1 + 0.9 * (i / 5) ** 1.8; c.strokeRect(w / 2 - (w * k) / 2, h * 0.46 - h * 0.46 * k, w * k, h * k) }
      c.beginPath(); for (const [a, b] of [[0, 0], [w, 0], [0, h], [w, h]]) { c.moveTo(a, b); c.lineTo(w / 2 + (a - w / 2) * 0.1, h * 0.46 + (b - h * 0.46) * 0.1) } c.stroke()
      c.fillStyle = 'rgba(40,2,5,.8)'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2 + s * 76, h * 0.2); c.lineTo(w / 2 + s * 122, h * 0.05); c.lineTo(w / 2 + s * 122, h * 0.98); c.lineTo(w / 2 + s * 76, h * 0.77); c.fill() }
      // the crew
      c.fillStyle = c.strokeStyle = '#120103'
      const n = Math.round(shut * 8)
      for (let i = 0; i < n; i++) body(w * (0.12 + ((i * 0.37) % 0.8)), h * (0.86 + (i % 3) * 0.08), 1 + (i % 3) * 0.35, Math.sin(t * 2 + i))
      body(w * 0.52, h * 1.02, 1.75, Math.sin(t * 2.6))
      // and what is left of their hands
      if (shut > 0.35) { const k = (shut - 0.35) / 0.65; c.fillStyle = '#0c0102'; for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, r = mix(300, 46 + (i % 3) * 22, Math.min(1, k * 1.25 - (i % 4) * 0.06)); c.beginPath(); c.ellipse(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r * 0.62, 86, 52, a, 0, 7); c.fill() } }
      for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(255,170,150,.13)' : 'rgba(0,0,0,.2)'; c.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 5, 1.5) }
      c.fillStyle = 'rgba(0,0,0,.16)'; for (let y = 0; y < h; y += 4) c.fillRect(0, y, w, 1.4)
      c.fillStyle = '#ffd9cc'; c.font = '700 13px Archivo, sans-serif'; c.fillText('CAM 13', 12, 20); c.fillText('2022-01-07', w - 86, 20)
      tex.needsUpdate = true
    },
  }
}

export interface Ride {
  /** t: the clock of the hall, still in calm mode. */
  /** slim: a tall screen, where the three of them stand closer. */
  move(p: Pose, t: number, slim: boolean): void
  /** How open the doors are for whoever stands inside, besides what the pose says. */
  spot: { at: THREE.Vector3; color: number; power: number }
}
export function makeRide(scene: THREE.Scene, keep: <T extends { dispose(): void }>(d: T) => T): Ride {
  const rim = { value: new THREE.Color(0) }
  const cloth = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, envMapIntensity: 0.12, fog: false }))
  cloth.onBeforeCompile = (s) => {
    s.uniforms.uRim = rim
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRim;').replace('#include <opaque_fragment>', 'float edge_=1.-saturate(dot(normal,normalize(vViewPosition)));outgoingLight+=uRim*edge_*edge_*edge_*edge_;\n#include <opaque_fragment>')
  }
  const lit = keep(new THREE.MeshBasicMaterial({ color: 0xbfe6ff, fog: false }))
  const slab = keep(new THREE.BoxGeometry(0.25, 0.17, 0.012))
  const people = PEOPLE.map((o) => {
    const g = new THREE.Group(), m = new THREE.Mesh(keep(person(o)), cloth), u = o.h / 1.75
    m.castShadow = false; m.receiveShadow = false
    g.add(m)
    if (o.tablet) { const s = new THREE.Mesh(slab, lit); s.position.set(...o.tablet).multiplyScalar(u); if (o.id === 'c') s.rotation.x = -0.7; else s.rotation.set(0.15, 1.25, 0); g.add(s) }
    scene.add(g)
    return g
  })
  // what the two of them were holding stays on the floor, still on
  const left = [[-0.74, 23.0, 0.5], [0.52, 23.25, -0.3]].map(([x, z, a]) => { const m = new THREE.Mesh(slab, lit); m.position.set(x, 0.02, z); m.rotation.set(-Math.PI / 2, 0, a); scene.add(m); return m })

  const film = footage(), wall = new THREE.Mesh(keep(new THREE.PlaneGeometry(2.24, 1.36)), keep(new THREE.MeshBasicMaterial({ map: keep(film.tex), fog: false, toneMapped: false, transparent: true })))
  wall.position.set(0, 1.55, Z + 0.04)
  scene.add(wall)

  // the limbs: five sides, and each one comes from behind whoever is watching
  const red = keep(new THREE.MeshStandardMaterial({ color: 0xc50e1a, emissive: 0x6e050c, emissiveIntensity: 0.9, roughness: 0.38, flatShading: true, fog: false }))
  const limbs = ([[[-1.5, 2.75, 26.6], [-0.88, 1.24, 23.15], 0.6, 0.15], [[1.75, 0.35, 26.4], [0.72, 1.28, 23.3], 0.42, 0.16], [[-0.7, 3.0, 26.2], [1.38, 2.3, 21.5], 0, 0.1], [[1.6, 3.1, 25.9], [-1.4, 1.75, 21.7], 0, 0.085]] as [P3, P3, number, number][]).map(([a, b, more, w]) => {
    const from = v3(...a), d = v3(...b).sub(from), long = d.length() + more, m = new THREE.Mesh(keep(new THREE.CylinderGeometry(0.012, w, long, 5).translate(0, long / 2, 0)), red)
    d.normalize(); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d)
    scene.add(m)
    return { m, from, d, long }
  })

  // the light of the shaft that goes by in the joints of the walls
  const joints = keep(new THREE.MeshBasicMaterial({ color: 0xffd9a0, fog: false, transparent: true })), bars = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(keep(new THREE.BoxGeometry(0.03, 0.34, 0.085)), joints); m.position.set((i % 2 ? 1 : -1) * (W - 0.004), 0, Z + 0.72 + (i >> 1) * 1.2); scene.add(m); return m })

  const spot = { at: v3(0, 1.5, Z + 0.4), color: 0xff3a28, power: 0 }
  let drawn = -1
  return {
    spot,
    move(p, t, slim) {
      const inside = p.car > 0.4, go = p.leave, taken = p.stab > 0.6
      people.forEach((g, i) => {
        const o = PEOPLE[i]
        g.visible = inside
        g.position.set(o.x, 0, o.z); g.rotation.set(0, o.turn, 0)
        if (o.id === '7') { const k = ease(p.seven); g.position.z += k * 4.4; g.position.x -= Math.sin(p.seven * Math.PI) * 0.12; g.rotation.y = o.turn + q(p.seven, 0, 0.25) * Math.PI; g.visible = inside && p.seven < 0.98 }
        if (o.id === '10' || o.id === '12') { g.visible = inside && !taken; g.position.y = q(p.stab, 0.32, 0.55) * 0.11; g.rotation.x = -q(p.stab, 0.3, 0.42) * 0.12 }
        if (o.to && go > 0) {
          // they make way, and stand still in front of it
          const k = ease(q(go, i * 0.06, 0.7 + i * 0.06))
          g.position.set(mix(o.x, o.to[0] * (slim ? 0.8 : 1), k), Math.abs(Math.sin(k * 9)) * 0.02, mix(o.z, o.to[2], k)); g.rotation.y = mix(o.turn, -o.to[0] * 0.12, k)
        }
      })
      // against the light of the hall they are only an outline
      cloth.color.setScalar(1 - 0.86 * ease(go))
      left.forEach((m) => { m.visible = inside && taken })
      // the picture on the doors
      const on = q(p.feed, 0, 0.4) * q(p.feed, 2.4, 2), step = Math.floor(t * 9) + p.feed * 100
      wall.visible = inside && on > 0.01
      if (wall.visible) { (wall.material as THREE.MeshBasicMaterial).opacity = on; if (step !== drawn) { drawn = step; film.draw(t, q(p.feed, 1, 2)) } }
      // the limbs come in, hold, and go back the way they came
      const k = ease(q(p.stab, 0.06, 0.36)) * (1 - ease(q(p.stab, 0.66, 0.92)))
      limbs.forEach(({ m, from, d, long }, i) => { m.visible = inside && k > 0.005; m.position.copy(from).addScaledVector(d, (k - 1) * long * (1 + i * 0.06)) })
      const ride = inside ? 1 - p.halt : 0
      joints.opacity = 0.8 * ride
      bars.forEach((m, i) => { m.visible = ride > 0.02; m.position.y = 0.35 + ((t * 1.5 * (0.3 + ride) + i * 0.71) % 1) * 2 })
      const open = Math.min(1, p.doors * 2)
      const film_ = on * (1 - 0.8 * q(p.feed, 1.4, 2))
      spot.at.set(0, 1.55, Z + 0.35)
      spot.color = open > 0.1 ? 0xff5a3c : 0xff3a28; spot.power = inside ? Math.max(film_ * 5.5, open * mix(5, 2.2, go), k * 3.5) : 0
      rim.value.set(open > 0.1 ? 0xff6a48 : 0xff4a34).multiplyScalar(Math.max(film_, open, k * 0.8) * 0.62 + 0.1)
    },
  }
}
