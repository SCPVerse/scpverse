// SCP-184: what goes in the box. Six miniatures, each one a shape you can tell across a dark room, and the ways a copy of
// them can be made of the wrong thing. Also the piece itself: twelve faces, twelve holes, twenty little spheres.
import * as THREE from 'three'
import { rnd } from '../../views/tapes/kit'
import type { Lang } from '../../i18n'

export type ThingId = 'chair' | 'book' | 'cup' | 'clock' | 'lamp' | 'plant'
export const THINGS: ThingId[] = ['chair', 'book', 'cup', 'clock', 'lamp', 'plant']
/** What a copy is made of. `ok` is what it should be. */
export type Stuff = 'ok' | 'wood' | 'glass' | 'brick' | 'card' | 'metal'
/** The first mistake it makes with each one, and what comes after. */
export const WRONG: Record<ThingId, [Stuff, Stuff]> = { chair: ['glass', 'brick'], book: ['glass', 'wood'], cup: ['wood', 'brick'], clock: ['brick', 'card'], lamp: ['wood', 'brick'], plant: ['brick', 'glass'] }
/** Half of its width on the floor, in centimetres. */
export const REACH: Record<ThingId, number> = { chair: 2.5, book: 2.4, cup: 2.3, clock: 2.2, lamp: 2.3, plant: 2.2 }
export const PIECE = 4.9

const canvas = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, wrap = true) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  if (wrap) t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.anisotropy = 8
  return t
}
const speck = (g: CanvasRenderingContext2D, w: number, h: number, n: number, c: string[], len: number, a: number, seed = 0) => {
  for (let i = 0; i < n; i++) {
    g.globalAlpha = a * (0.4 + rnd(i + seed) * 0.6)
    g.fillStyle = c[i % c.length]
    g.fillRect(rnd(i * 3 + seed) * w, rnd(i * 5 + 9 + seed) * h, 1 + rnd(i + 77) * len, 1 + rnd(i + 31) * 1.2)
  }
  g.globalAlpha = 1
}
const board = (g: CanvasRenderingContext2D, w: number, h: number, base: string, seed = 0) => {
  g.fillStyle = base
  g.fillRect(0, 0, w, h)
  // the flutes inside show through, always the same way
  for (let x = 0; x < w; x += 8) {
    g.fillStyle = `rgb(90 52 20 / ${0.05 + (x % 16 ? 0.035 : 0)})`
    g.fillRect(x, 0, 4, h)
  }
  speck(g, w, h, (w * h) / 260, ['#7a4c22', '#f3d6a4', '#5c3818'], 9, 0.28, seed)
}
/** What is printed on the shoebox, and what becomes of it copy after copy. */
const PRINT: Record<Lang, [string, string][]> = {
  en: [['FIRM STEP', '38'], ['FIRM STEP', '83'], ['FRIM TSEP', '8'], ['FMRI PTSE', '333']],
  'pt-BR': [['PASSO FIRME', '38'], ['PASSO FIRME', '83'], ['PSASO FRIME', '8'], ['OSSAP MEFIR', '333']],
}
export const brand = (L: Lang) => PRINT[L][0]
/** One sheet of wall is 36 by 11 cm. `n` is how many times it has been copied. */
export const wallTex = (L: Lang, n: number) => canvas(1440, 440, (g) => {
  board(g, 1440, 440, ['#c99a62', '#c79660', '#c08d58', '#b98652'][n], n * 40)
  const [a, b] = PRINT[L][n]
  g.fillStyle = '#8c2f22'
  g.fillRect(0, 372, 1440, 26)
  if (n > 1) g.fillRect(0, 60, 1440, 10)
  g.save()
  g.translate(480, 236)
  if (n === 2) g.rotate(-0.12)
  if (n === 3) g.scale(1.1, 1.7)
  g.textAlign = 'center'
  g.font = '800 116px Archivo, sans-serif'
  g.fillText(a, 60, 0)
  g.font = '600 40px "Sofia Sans", sans-serif'
  g.fillText(['· 38 ·', '· 83 ·', '8 8', '· · · · ·'][n], 60, 62)
  g.restore()
  g.lineWidth = 10
  g.strokeStyle = '#8c2f22'
  g.beginPath()
  g.arc(1164, 196, 92, 0, 7)
  g.stroke()
  g.font = `800 ${b.length > 2 ? 78 : 112}px Archivo, sans-serif`
  g.textAlign = 'center'
  g.fillText(b, 1164, 236)
})
export const floorTex = (dark = false) => canvas(512, 512, (g) => board(g, 512, 512, dark ? '#a87c4c' : '#c0915a', 7))
export const brickTex = () => canvas(512, 512, (g) => {
  g.fillStyle = '#b9a58e'
  g.fillRect(0, 0, 512, 512)
  for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) {
    const i = r * 7 + c
    g.fillStyle = ['#a2452f', '#b15238', '#8f3a28', '#aa4d34', '#bb6144'][Math.floor(rnd(i + 3) * 5)]
    g.fillRect(c * 128 + (r % 2 ? 64 : 0) + 4, r * 64 + 4, 120, 56)
  }
  speck(g, 512, 512, 1500, ['#5e2416', '#d98a6a'], 4, 0.4)
})
export const woodTex = () => canvas(512, 512, (g) => {
  g.fillStyle = '#b07a42'
  g.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 70; i++) {
    g.strokeStyle = i % 3 ? `rgb(92 50 18 / ${0.14 + rnd(i) * 0.24})` : 'rgb(236 190 130 / 0.3)'
    g.lineWidth = 1 + rnd(i + 4) * 5
    const y = rnd(i * 2) * 512
    g.beginPath()
    for (let x = 0; x <= 512; x += 32) g.lineTo(x, y + Math.sin((x / 512) * Math.PI * 2 + i) * 9)
    g.stroke()
  }
  g.strokeStyle = 'rgb(70 34 10 / 0.6)'
  for (const [x, y] of [[150, 170], [390, 380]]) for (let r = 4; r < 34; r += 7) (g.lineWidth = 3), g.beginPath(), g.ellipse(x, y, r * 1.7, r, 0, 0, 7), g.stroke()
})
const dial = () => canvas(256, 256, (g) => {
  g.fillStyle = '#fbf4e2'
  g.fillRect(0, 0, 256, 256)
  g.strokeStyle = g.fillStyle = '#2a201c'
  g.lineCap = 'round'
  for (let i = 0; i < 12; i++) {
    const a = (i / 6) * Math.PI
    g.lineWidth = i % 3 ? 5 : 12
    g.beginPath()
    g.moveTo(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104)
    g.lineTo(128 + Math.sin(a) * 88, 128 - Math.cos(a) * 88)
    g.stroke()
  }
  for (const [a, l, w] of [[-1.05, 52, 15], [1.05, 78, 10]]) (g.lineWidth = w), g.beginPath(), g.moveTo(128, 128), g.lineTo(128 + Math.sin(a) * l, 128 - Math.cos(a) * l), g.stroke()
}, false)

export interface Kit {
  mats: Record<string, THREE.Material>
  thing(id: ThingId, s: Stuff, dirty?: number): THREE.Group
  piece(s: Stuff | 'real'): THREE.Group
  drop(): void
}
export function makeKit(): Kit {
  const geos: THREE.BufferGeometry[] = []
  const G = <T extends THREE.BufferGeometry>(g: T) => (geos.push(g), g)
  const std = (color: string, roughness = 0.6, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...more })
  const [wt, bt, ct, dt] = [woodTex(), brickTex(), floorTex(), dial()]
  const mats: Record<string, THREE.Material> = {
    teal: std('#1f7d7a', 0.45), cream: std('#fbf1dc', 0.5), red: std('#c23a2c', 0.4), paper: std('#f7ecd2', 0.9), blue: std('#2f5fa8', 0.35), white: std('#fdfaf2', 0.22), green: std('#3f8a4a', 0.55, { side: THREE.DoubleSide }), clay: std('#c8643c', 0.8), soil: std('#4a2f20', 1),
    yellow: std('#efb62e', 0.4), steel: std('#d9dde0', 0.25, { metalness: 0.9 }), dial: new THREE.MeshStandardMaterial({ map: dt, roughness: 0.5 }), dark: std('#2a201c', 0.5),
    glow: std('#ffe3a6', 0.7, { emissive: '#ffb648', emissiveIntensity: 1.5 }), dead: std('#e9c98c', 0.8),
    wood: std('#ffffff', 0.62, { map: wt }), brick: std('#ffffff', 0.92, { map: bt }), card: std('#ffffff', 0.92, { map: ct }), metal: std('#b9bfc3', 0.3, { metalness: 0.95 }),
    glass: std('#a9dcd6', 0.06, { metalness: 0.1, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 3 }),
    real: std('#cfccc4', 0.27, { metalness: 0.86, envMapIntensity: 2.3 }), balls: std('#dedad0', 0.17, { metalness: 0.92, envMapIntensity: 2.4 }),
  }
  const cyl = (a: number, b: number, h: number, n = 28) => new THREE.CylinderGeometry(a, b, h, n)
  const V = (x: number, y: number) => new THREE.Vector2(x, y)
  type Part = [THREE.BufferGeometry, string]
  const leaf = (len: number, wide: number, turn: number, tilt: number, y: number) => {
    const g = new THREE.SphereGeometry(1, 14, 10).scale(wide, 0.09, len / 2).translate(0, 0, len / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setY(i, p.getY(i) - (z * z) / (len * 3.2)) }
    g.computeVertexNormals()
    return g.rotateX(-tilt).rotateY(turn).translate(0, y, 0)
  }
  const make: Record<ThingId, () => Part[]> = {
    chair: () => [
      [new THREE.BoxGeometry(4, 0.5, 3.8).translate(0, 2.7, 0.1), 'teal'],
      ...[-1, 1].flatMap((s): Part[] => [[cyl(0.24, 0.2, 2.5, 10).translate(s * 1.7, 1.25, 1.7), 'teal'], [cyl(0.24, 0.2, 6.9, 10).translate(s * 1.7, 3.45, -1.6), 'teal']]),
      ...[4.1, 5.2, 6.3].map((y): Part => [new THREE.BoxGeometry(3.7, 0.62, 0.3).translate(0, y, -1.6), 'teal']),
      [new THREE.BoxGeometry(3.4, 0.24, 0.24).translate(0, 1.2, 1.7), 'teal'],
    ],
    book: () => {
      // half open and standing, so that it reads as a book from any side
      const out: Part[] = []
      for (const s of [-1, 1]) {
        const cover = new THREE.BoxGeometry(3.6, 5, 0.28).translate(1.8 * s, 2.5, 0).rotateY(s * 0.62)
        const pages = new THREE.BoxGeometry(3.2, 4.6, 0.62).translate(1.66 * s, 2.5, 0.45).rotateY(s * 0.62)
        out.push([cover, 'red'], [pages, 'paper'])
      }
      out.push([cyl(0.34, 0.34, 5, 12).translate(0, 2.5, -0.12), 'red'])
      return out.map(([g, m]): Part => [g.translate(0, 0, 0.9), m])
    },
    cup: () => [
      [new THREE.LatheGeometry([V(0.01, 0.3), V(1.1, 0.3), V(1.15, 0.6), V(1.75, 1.5), V(2, 3.5), V(1.84, 3.5), V(1.6, 1.6), V(1.0, 0.85), V(0.01, 0.8)], 40), 'white'],
      [new THREE.TorusGeometry(0.85, 0.22, 12, 28).translate(2.5, 2.2, 0), 'white'],
      [new THREE.LatheGeometry([V(0.01, 0.05), V(1.4, 0.05), V(2.7, 0.5), V(2.72, 0.62), V(1.4, 0.26), V(0.01, 0.26)], 40), 'white'],
      [new THREE.LatheGeometry([V(1.9, 2.7), V(1.945, 2.7), V(2.005, 3.2), V(1.96, 3.2)], 40), 'blue'],
    ],
    clock: () => [
      [cyl(2.1, 2.1, 1.7, 40).rotateX(Math.PI / 2).translate(0, 2.7, 0), 'yellow'],
      [new THREE.CircleGeometry(1.82, 40).translate(0, 2.7, 0.87), 'dial'],
      [new THREE.TorusGeometry(1.95, 0.2, 10, 40).translate(0, 2.7, 0.85), 'yellow'],
      ...[-1, 1].flatMap((s): Part[] => [[new THREE.SphereGeometry(0.95, 20, 10, 0, 7, 0, Math.PI / 2).rotateZ(-s * 0.55).translate(s * 1.25, 4.6, 0), 'steel'], [cyl(0.2, 0.13, 1.3, 8).rotateZ(-s * 0.5).translate(s * 1.35, 0.55, 0), 'dark']]),
      [cyl(0.12, 0.12, 1.1, 8).translate(0, 5.1, 0), 'dark'],
      [new THREE.SphereGeometry(0.3, 12, 8).translate(0, 5.7, 0), 'dark'],
    ],
    lamp: () => [
      [cyl(1.5, 1.7, 0.5).translate(0, 0.25, 0), 'dark'],
      [cyl(0.2, 0.2, 4, 10).translate(0, 2.4, 0), 'dark'],
      [new THREE.SphereGeometry(0.55, 14, 10).translate(0, 1.2, 0), 'red'],
      [new THREE.CylinderGeometry(1.15, 2.25, 2.7, 32, 1, true).translate(0, 5.2, 0), 'glow'],
      [new THREE.TorusGeometry(2.25, 0.07, 6, 32).rotateX(Math.PI / 2).translate(0, 3.85, 0), 'red'],
    ],
    plant: () => [
      [new THREE.LatheGeometry([V(0.01, 0), V(1.25, 0), V(1.75, 2), V(1.95, 2), V(1.95, 2.6), V(1.6, 2.6), V(1.55, 2.3), V(0.01, 2.3)], 32), 'clay'],
      [cyl(1.6, 1.6, 0.1).translate(0, 2.3, 0), 'soil'],
      ...[0, 1, 2, 3, 4, 5, 6].map((i): Part => [leaf(3.1 + (i % 3) * 0.45, 0.62, i * 0.9 + 0.3, 0.75 + (i % 2) * 0.45, 2.3), 'green']),
    ],
  }
  const done = new Map<ThingId, Part[]>()
  const parts = (id: ThingId) => {
    if (!done.has(id)) done.set(id, make[id]().map(([g, m]) => {
      // a common measure for whatever stuff it turns out to be made of
      const h = G(g.index ? g.toNonIndexed() : g)
      return [h, m]
    }))
    return done.get(id)!
  }
  const boxed = new Map<THREE.BufferGeometry, THREE.BufferGeometry>()
  /** The same shape with its grain in centimetres. */
  const grain = (g: THREE.BufferGeometry) => {
    let b = boxed.get(g)
    if (!b) {
      b = G(g.clone())
      const [p, n, u] = [b.attributes.position, b.attributes.normal, new Float32Array(b.attributes.position.count * 2)]
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]
        u.set(y > x && y > z ? [p.getX(i) / 7, p.getZ(i) / 7] : x > z ? [p.getZ(i) / 7, p.getY(i) / 7] : [p.getX(i) / 7, p.getY(i) / 7], i * 2)
      }
      b.setAttribute('uv', new THREE.BufferAttribute(u, 2))
      boxed.set(g, b)
    }
    return b
  }

  // ------------------------------------------------ the piece
  let pieceG: [THREE.BufferGeometry, THREE.BufferGeometry, THREE.BufferGeometry] | null = null
  const pieceGeo = () => {
    if (pieceG) return pieceG
    const phi = (1 + Math.sqrt(5)) / 2
    const vs: THREE.Vector3[] = []
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      for (const c of [-1, 1]) vs.push(new THREE.Vector3(a, b, c))
      vs.push(new THREE.Vector3(0, a / phi, b * phi), new THREE.Vector3(a / phi, b * phi, 0), new THREE.Vector3(a * phi, 0, b / phi))
    }
    const R = 4.5
    vs.forEach((v) => v.setLength(R))
    const ns: THREE.Vector3[] = []
    for (const a of [-1, 1]) for (const b of [-1, 1]) ns.push(new THREE.Vector3(0, a * phi, b), new THREE.Vector3(a, 0, b * phi), new THREE.Vector3(a * phi, b, 0))
    const plates: THREE.BufferGeometry[] = []
    const rims: THREE.BufferGeometry[] = []
    ns.forEach((n, i) => {
      n.normalize()
      const near = [...vs].sort((p, q) => q.dot(n) - p.dot(n)).slice(0, 5)
      const h = near[0].dot(n)
      const u = near[0].clone().addScaledVector(n, -h).normalize()
      const w = n.clone().cross(u)
      const flat = near.map((v) => V(v.dot(u), v.dot(w))).sort((p, q) => p.angle() - q.angle())
      const s = new THREE.Shape(flat)
      // every hole is a different width, as on the picture of the file
      const r = 0.78 + (i % 4) * 0.2
      s.holes.push(new THREE.Path().absarc(0, 0, r, 0, Math.PI * 2, true))
      const m = new THREE.Matrix4().makeBasis(u, w, n).setPosition(n.clone().multiplyScalar(h - 0.42))
      plates.push(new THREE.ExtrudeGeometry(s, { depth: 0.42, bevelEnabled: false, curveSegments: 28 }).applyMatrix4(m))
      rims.push(new THREE.TorusGeometry(r + 0.16, 0.09, 6, 30).applyMatrix4(m.clone().setPosition(n.clone().multiplyScalar(h))))
    })
    const join = (l: THREE.BufferGeometry[]) => {
      const f = l.map((g) => (g.index ? g.toNonIndexed() : g))
      const out = new THREE.BufferGeometry()
      for (const [k, size] of [['position', 3], ['normal', 3], ['uv', 2]] as const) {
        const a = new Float32Array(f.reduce((s, g) => s + g.attributes[k].array.length, 0))
        let o = 0
        f.forEach((g) => (a.set(g.attributes[k].array as Float32Array, o), (o += g.attributes[k].array.length)))
        out.setAttribute(k, new THREE.BufferAttribute(a, size))
      }
      return G(out)
    }
    // it stands on one face
    const down = new THREE.Quaternion().setFromUnitVectors(ns[0].clone(), new THREE.Vector3(0, -1, 0))
    const lift = near0(vs, ns[0])
    const place = (g: THREE.BufferGeometry) => g.applyQuaternion(down).translate(0, lift + 0.5, 0)
    pieceG = [place(join(plates)), place(join(rims)), place(join(vs.map((v) => new THREE.SphereGeometry(0.56, 16, 12).translate(v.x, v.y, v.z))))]
    return pieceG
  }
  const near0 = (vs: THREE.Vector3[], n: THREE.Vector3) => Math.max(...vs.map((v) => v.dot(n)))

  const mesh = (g: THREE.BufferGeometry, m: THREE.Material, glass = false) => {
    const o = new THREE.Mesh(g, m)
    o.castShadow = !glass
    o.receiveShadow = !glass
    return o
  }
  return {
    mats,
    thing(id, s) {
      const o = new THREE.Group()
      for (const [g, m] of parts(id)) o.add(mesh(s === 'ok' ? g : grain(g), mats[s === 'ok' ? m : s], s === 'glass'))
      return o
    },
    piece(s) {
      const [a, b, c] = pieceGeo()
      const o = new THREE.Group()
      const m = s === 'real' ? mats.real : mats[s === 'ok' ? 'metal' : s]
      const g = s === 'glass'
      o.add(mesh(s === 'real' || g ? a : grain(a), m, g), mesh(b, m, g))
      // the copies forget the little spheres
      if (s === 'real') o.add(mesh(c, mats.balls))
      return o
    },
    drop() {
      geos.forEach((g) => g.dispose())
      Object.values(mats).forEach((m) => { (m as THREE.MeshStandardMaterial).map?.dispose(); m.dispose() })
    },
  }
}
