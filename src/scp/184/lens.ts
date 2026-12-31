// SCP-184: what the lens at the tip of the cable sees, and the pictures of the box from outside. One renderer does both:
// the inside is drawn only when something moved, and the outside is photographed onto plain canvases.
import * as THREE from 'three'
import { rnd } from '../../views/tapes/kit'
import type { Lang } from '../../i18n'
import { areas, DOORS, fit, GAP, HEART, holeZ, KH, openOf, roomAt, ROOMS, shape, tallOf, TALL, type Block, type Node, type Pt, type RoomId } from './plan'
import { brickTex, brand, floorTex, makeKit, PIECE, REACH, THINGS, wallTex, woodTex, WRONG, type Stuff, type ThingId } from './things'

export interface Placed { id: ThingId; /** From the middle of the box, seen from the hole. */ x: number; z: number }
/** Ways to look at the box from outside: height of the eye, turn, and pixels in a centimetre. */
export interface View { el: number; yaw: number; ppc: number }
export const proj = (v: View, x: number, y: number, z: number): [number, number] => [
  (x * Math.cos(v.yaw) - z * Math.sin(v.yaw)) * v.ppc,
  -(-x * Math.sin(v.yaw) * Math.sin(v.el) + y * Math.cos(v.el) - z * Math.cos(v.yaw) * Math.sin(v.el)) * v.ppc,
]
export interface Seen { node: Node; x: number; y: number; ahead: boolean; clear: boolean }
interface Copy { g: THREE.Group; x: number; z: number; r: number; room: RoomId; what: string; stuff: Stuff | 'real'; from: number; shake: number }
/** Which way a miniature looks in the box: to the visitor and to the hole at once. */
const FACE = -0.82

export type Lens = ReturnType<typeof makeLens>
export function makeLens(cv: HTMLCanvasElement, L: Lang, calm: boolean) {
  const gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true })
  gl.toneMapping = THREE.NeutralToneMapping
  gl.toneMappingExposure = 1
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  gl.shadowMap.autoUpdate = false
  const kit = makeKit()
  const trash: { dispose(): void }[] = []
  const keep = <T extends { dispose(): void }>(o: T) => (trash.push(o), o)

  // ------------------------------------------------ what shiny things reflect: an open sky over a yard
  const pm = new THREE.PMREMGenerator(gl)
  const sky = new THREE.Scene()
  sky.add(new THREE.Mesh(new THREE.BoxGeometry(80, 60, 80), new THREE.MeshBasicMaterial({ color: '#9a7b58', side: THREE.BackSide })))
  for (const [w, h, x, y, z, k, c] of [[40, 26, 0, 28, 0, 5, '#fff2dc'], [14, 24, 34, 8, 14, 2.4, '#cfe2ee'], [30, 10, -32, 2, -10, 1.2, '#ffd9a4'], [60, 60, 0, -28, 0, 0.35, '#7a5230']] as const) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide }))
    m.position.set(x, y, z)
    m.lookAt(0, 0, 0)
    sky.add(m)
  }
  const env = pm.fromScene(sky, 0.03)

  // ------------------------------------------------ inside
  const scene = new THREE.Scene()
  scene.environment = env.texture
  scene.environmentIntensity = 0.17
  scene.background = new THREE.Color('#1a0f08')
  scene.fog = new THREE.Fog('#1a0f08', 50, 210)
  const cam = new THREE.PerspectiveCamera(74, 1, 0.35, 320)
  cam.rotation.order = 'YXZ'
  scene.add(cam)
  const torch = new THREE.SpotLight('#fff1d8', 21, 260, 1.02, 0.75, 0.55)
  torch.castShadow = true
  torch.shadow.mapSize.set(1024, 1024)
  torch.shadow.camera.near = 0.6
  torch.shadow.camera.far = 230
  torch.shadow.bias = -0.0012
  torch.shadow.normalBias = 0.06
  torch.shadow.radius = 3
  scene.add(torch, torch.target)
  const day = new THREE.SpotLight('#ffe7bd', 0, 130, 0.62, 0.9, 0.5)
  scene.add(day, day.target)
  const bulb = new THREE.PointLight('#ffb958', 0, 70, 0.9)
  scene.add(bulb)

  const flat = (map: THREE.Texture, more: THREE.MeshStandardMaterialParameters = {}) => keep(new THREE.MeshStandardMaterial({ map: keep(map), roughness: 0.93, side: THREE.DoubleSide, ...more }))
  const prints = [0, 1, 2, 3].map((n) => flat(wallTex(L, n)))
  const floorM = flat(floorTex())
  const roofM = flat(floorTex(true))
  const brickM = flat(brickTex())
  const woodM = flat(woodTex())
  const edgeM = keep(new THREE.MeshStandardMaterial({ color: '#8a5f36', roughness: 1, side: THREE.DoubleSide }))
  const paperM = keep(new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, side: THREE.DoubleSide }))
  /** What each room is papered with: one material, or one for each wall. */
  const wallOf = (id: RoomId, edge: number): [THREE.Material, number, number] =>
    id === 'box' || id === 'a' ? [prints[0], 36, 11] : id === 'b' ? [prints[1], 36, 11] : id === 'c' ? (edge % 3 === 1 ? [brickM, 16, 16] : edge % 3 === 2 ? [woodM, 22, 22] : [prints[2], 36, 11]) : id === 'k' ? (edge % 2 ? [brickM, 12, 12] : [prints[3], 25, 6.4]) : [paperM, 7.4, 7.4]
  const floorOf = (id: RoomId) => (id === 'c' ? brickM : id === 'd' ? woodM : floorM)

  interface Built { g: THREE.Group; key: string }
  const built = new Map<RoomId, Built>()
  const strip = (g: THREE.Object3D) => g.traverse((o) => (o as THREE.Mesh).geometry?.dispose())
  const quads = () => {
    const pos: number[] = []
    const uv: number[] = []
    return {
      add(a: number[], b: number[], c: number[], d: number[], u: [number, number, number, number]) {
        pos.push(...a, ...b, ...c, ...a, ...c, ...d)
        uv.push(u[0], u[2], u[1], u[2], u[1], u[3], u[0], u[2], u[1], u[3], u[0], u[3])
      },
      mesh(m: THREE.Material) {
        const g = new THREE.BufferGeometry()
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
        g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
        g.computeVertexNormals()
        const o = new THREE.Mesh(g, m)
        o.castShadow = o.receiveShadow = true
        return o
      },
    }
  }
  const build = (id: RoomId, t: number) => {
    const pts = shape(id, t)
    const was = built.get(id)
    if (!pts) {
      if (was) strip(was.g), scene.remove(was.g), built.delete(id)
      return
    }
    const doors = DOORS.filter((d) => (d.room === id || d.to === id) && openOf(d, t) > 0)
    const key = pts.flat().map((v) => v.toFixed(2)).join() + doors.map((d) => d.id).join()
    if (was?.key === key) return
    if (was) strip(was.g), scene.remove(was.g)
    const g = new THREE.Group()
    const H = tallOf(id)
    pts.forEach((p, i) => {
      const n = pts[(i + 1) % pts.length]
      const l = Math.hypot(n[0] - p[0], n[1] - p[1])
      if (l < 0.05) return
      const [ux, uz] = [(n[0] - p[0]) / l, (n[1] - p[1]) / l]
      const [m, su, sv] = wallOf(id, i)
      const q = quads()
      const put = (a: number, b: number, y0: number, y1: number) => b - a > 0.02 && y1 - y0 > 0.02 && q.add([p[0] + ux * a, y0, p[1] + uz * a], [p[0] + ux * b, y0, p[1] + uz * b], [p[0] + ux * b, y1, p[1] + uz * b], [p[0] + ux * a, y1, p[1] + uz * a], [(a - l / 2) / su + 0.5, (b - l / 2) / su + 0.5, y0 / sv, y1 / sv])
      const cuts = doors.map((d) => {
        const s = d.room === id ? 0 : GAP
        const [x, z] = [d.x + d.nx * s - p[0], d.z + d.nz * s - p[1]]
        return { d, k: x * ux + z * uz, off: Math.abs(x * uz - z * ux) }
      }).filter((c) => c.off < 0.3 && c.k > 0 && c.k < l).sort((a, b) => a.k - b.k)
      let at = 0
      for (const { d, k } of cuts) {
        put(at, k - d.w / 2, 0, H)
        put(k - d.w / 2, k + d.w / 2, d.h, H)
        at = k + d.w / 2
      }
      put(at, l, 0, H)
      g.add(q.mesh(m))
    })
    for (const [m, y] of [[floorOf(id), 0], [id === 'd' ? floorM : roofM, H]] as const) {
      const geo = new THREE.ShapeGeometry(new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], p[1])))).rotateX(Math.PI / 2).translate(0, y, 0)
      const [a, u] = [geo.attributes.position, geo.attributes.uv]
      for (let i = 0; i < a.count; i++) u.setXY(i, a.getX(i) / 24, a.getZ(i) / 24)
      geo.computeVertexNormals()
      const o = new THREE.Mesh(geo, m)
      o.receiveShadow = true
      g.add(o)
    }
    scene.add(g)
    built.set(id, { g, key })
  }

  // ------------------------------------------------ doors: a cut in the cardboard, folded back
  const leaves = DOORS.map((d) => {
    const g = new THREE.Group()
    const depth = d.to ? GAP : 0.7
    const q = quads()
    const at = (s: number, n: number, y: number) => [d.x - d.nz * s + d.nx * n, y, d.z + d.nx * s + d.nz * n]
    const w = d.w / 2
    q.add(at(-w, 0, 0), at(-w, depth, 0), at(-w, depth, d.h), at(-w, 0, d.h), [0, 1, 0, 1])
    q.add(at(w, 0, 0), at(w, depth, 0), at(w, depth, d.h), at(w, 0, d.h), [0, 1, 0, 1])
    q.add(at(-w, 0, d.h), at(w, 0, d.h), at(w, depth, d.h), at(-w, depth, d.h), [0, 1, 0, 1])
    q.add(at(-w, 0, 0.01), at(w, 0, 0.01), at(w, depth, 0.01), at(-w, depth, 0.01), [0, 1, 0, 1])
    g.add(q.mesh(edgeM))
    if (!d.to) {
      const b = quads()
      b.add(at(-w, depth, 0), at(w, depth, 0), at(w, depth, d.h), at(-w, depth, d.h), [0, 0.5, 0, 0.55])
      g.add(b.mesh(brickM))
    }
    const hinge = new THREE.Group()
    hinge.position.set(...(at(w, -0.05, 0) as [number, number, number]))
    const leaf = new THREE.Mesh(keep(new THREE.BoxGeometry(d.w - 0.2, d.h - 0.2, 0.3).translate(-d.w / 2 + 0.1, d.h / 2 + 0.05, 0)), kit.mats.card)
    const knob = new THREE.Mesh(keep(new THREE.SphereGeometry(0.42, 14, 10).translate(-d.w + 1.3, d.h * 0.46, 0.4)), kit.mats.red)
    leaf.castShadow = leaf.receiveShadow = knob.castShadow = true
    hinge.add(leaf, knob)
    // along the wall, looking back into the room the door was cut from
    const base = Math.atan2(-d.nx, -d.nz)
    g.add(hinge)
    scene.add(g)
    return { d, g, set: (o: number) => { g.visible = o > 0; hinge.rotation.y = base + o * (d.to ? 2.6 : 1.15) } }
  })

  // ------------------------------------------------ copies
  let copies: Copy[] = []
  let real: Copy | null = null
  let picture: THREE.Texture | null = null
  const put = (g: THREE.Group, room: RoomId, x: number, z: number, r: number, what: string, stuff: Stuff | 'real', o: { y?: number; s?: number; turn?: number; tilt?: number; roll?: number; from?: number; solid?: boolean } = {}) => {
    const s = o.s ?? 1
    g.position.set(x, o.y ?? 0, z)
    g.scale.setScalar(s)
    g.rotation.set(o.tilt ?? 0, o.turn ?? FACE, o.roll ?? 0)
    scene.add(g)
    const c: Copy = { g, x, z, r: o.solid === false ? 0 : r * s, room, what, stuff, from: o.from ?? 0, shake: 0 }
    copies.push(c)
    return c
  }
  const at = (room: keyof typeof HEART, x: number, z: number): Pt => {
    const h = HEART[room]
    return [h.x + x * Math.cos(h.r) + z * Math.sin(h.r), h.z - x * Math.sin(h.r) + z * Math.cos(h.r)]
  }
  /** Fills every room with what the visitor put in the first one. `first` is which of the three goes wrong first. */
  const furnish = (list: Placed[], piece: Pt, seed: number, here: boolean) => {
    copies.forEach((c) => scene.remove(c.g))
    copies = []
    real = null
    const first = Math.floor(rnd(seed) * 3)
    // in the third room the wrong one takes the spot nearest the way in, or it would hide behind the others
    const door = DOORS.find((d) => d.id === 'e')!
    const dist = (p: Placed) => { const [x, z] = at('b', p.x, p.z); return Math.hypot(x - door.x, z - door.z) }
    const near = list.length ? list.indexOf([...list].sort((a, b) => dist(a) - dist(b))[0]) : 0
    const spotB = (i: number) => list[i === first ? near : i === near ? first : i]
    list.forEach((p, i) => {
      const w = WRONG[p.id]
      put(kit.thing(p.id, 'ok'), 'box', p.x, p.z, REACH[p.id], p.id, 'ok')
      put(kit.thing(p.id, 'ok'), 'a', ...at('a', p.x, p.z), REACH[p.id], p.id, 'ok', { from: 74 })
      const sb: Stuff = i === first ? w[0] : 'ok'
      put(kit.thing(p.id, sb), 'b', ...at('b', spotB(i).x, spotB(i).z), REACH[p.id], p.id, sb, { turn: FACE + Math.PI / 2, from: 88 })
      // in the odd room nothing is right: neither the stuff, nor the size, nor which way is up
      const r = (k: number) => rnd(seed + i * 17 + k)
      const [cx, cz] = at('c', p.x * 1.5, p.z * 1.25)
      const big = [1.7, 0.62, 1.15][i]
      put(kit.thing(p.id, w[1]), 'c', cx, cz, REACH[p.id], p.id, w[1], { s: Math.min(big, 10.4 / 7), turn: r(1) * 6, tilt: i === 1 ? 0.5 : 0, y: i === 0 ? -0.8 : 0, from: 112 })
      put(kit.thing(p.id, w[0]), 'c', cx + 3.2, cz + 1.4, REACH[p.id], p.id, w[0], { s: 0.8, turn: r(2) * 6, roll: 0.42, solid: false, from: 116 })
      put(kit.thing(p.id, w[1]), 'c', 82 + i * 12, -58 + r(3) * 8, REACH[p.id], p.id, w[1], { y: TALL, roll: Math.PI, turn: r(4) * 6, solid: false, from: 118 })
    })
    const [a, b, c] = list
    if (a && b && c) {
      // the last room is built with them: a stair of one, papered with another, the third growing from the ceiling
      for (let i = 0; i < 6; i++) put(kit.thing(a.id, i % 2 ? 'wood' : 'card'), 'd', 39.5 + (i % 2 ? 1.2 : -1.2), 17 + i * 3.7, REACH[a.id], a.id, 'wood', { y: i * 1.5, s: 0.92, turn: Math.PI, from: 126 })
      for (let i = 0; i < 8; i++) put(kit.thing(c.id, WRONG[c.id][i % 2]), 'd', 33.5 + (i % 2) * 11.5, -31 + Math.floor(i / 2) * 12, REACH[c.id], c.id, WRONG[c.id][i % 2], { y: TALL, roll: Math.PI, s: 0.75 + rnd(seed + i) * 0.4, turn: i, solid: false, from: 126 })
      for (let i = 0; i < 3; i++) put(kit.thing(b.id, 'brick'), 'd', 45, -31.5, REACH[b.id], b.id, 'brick', { y: i * 3.7, s: 0.8, turn: i * 0.9, solid: i === 0, from: 126 })
      paperOf(b.id)
    }
    const [px, pz] = piece
    if (here) real = put(kit.piece('real'), 'box', px, pz, PIECE, 'real', 'real', { turn: 0.3 })
    put(kit.piece('ok'), 'a', ...at('a', px, pz), PIECE, 'piece', 'metal', { turn: 0.9, from: 76 })
    put(kit.piece('wood'), 'b', ...at('b', px, pz), PIECE, 'piece', 'wood', { turn: 2, from: 92 })
    put(kit.piece('glass'), 'c', ...at('c', px + 1, pz + 1), PIECE, 'piece', 'glass', { turn: 1.4, tilt: 0.2, from: 114 })
    put(kit.piece('brick'), 'd', 34.5, -2.5, PIECE, 'piece', 'brick', { s: 0.5, from: 126 })
    // the first room was already copied with a cable in it
    const line = new THREE.Group()
    const cg = keep(new THREE.CylinderGeometry(0.42, 0.42, 2.1, 8).rotateX(Math.PI / 2))
    const way: Pt[] = [[122, 17], [122, 34.4], [92, 34.4]]
    way.slice(1).forEach((q, i) => {
      const p = way[i]
      const l = Math.hypot(q[0] - p[0], q[1] - p[1])
      for (let k = 0; k < l; k += 2) {
        const o = new THREE.Mesh(cg, k % 10 < 2 ? kit.mats.brick : kit.mats.wood)
        o.position.set(p[0] + ((q[0] - p[0]) * k) / l + Math.sin(k * 0.5) * 0.5, 0.42, p[1] + ((q[1] - p[1]) * k) / l + 1.4)
        o.rotation.y = Math.atan2(q[0] - p[0], q[1] - p[1]) + Math.cos(k * 0.5) * 0.2
        o.receiveShadow = true
        line.add(o)
      }
    })
    put(line, 'k', 0, 0, 0, 'cable', 'wood', { turn: 0, solid: false, from: 122 })
  }

  // ------------------------------------------------ our own cable, on the floor behind the tip
  const MAX = 1400
  const STEP = 1
  const rope = new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(0.42, 0.42, STEP * 1.25, 8).rotateX(Math.PI / 2)), keep(new THREE.MeshStandardMaterial({ roughness: 0.45 })), MAX)
  rope.frustumCulled = false
  rope.receiveShadow = true
  rope.count = 0
  scene.add(rope)
  const [M, Q, P3, ONE, UP] = [new THREE.Matrix4(), new THREE.Quaternion(), new THREE.Vector3(), new THREE.Vector3(1, 1, 1), new THREE.Vector3(0, 1, 0)]
  const [yellow, black] = [new THREE.Color('#ffc61a'), new THREE.Color('#221a14')]
  const lay = (pts: Pt[], from: number) => {
    for (let i = Math.max(1, from); i < pts.length && i < MAX; i++) {
      const [a, b] = [pts[i - 1], pts[i]]
      Q.setFromAxisAngle(UP, Math.atan2(b[0] - a[0], b[1] - a[1]))
      rope.setMatrixAt(i - 1, M.compose(P3.set((a[0] + b[0]) / 2, i < 9 ? 0.42 + ((9 - i) / 8) ** 2 * 5 : 0.42, (a[1] + b[1]) / 2), Q, ONE))
      rope.setColorAt(i - 1, i % 10 ? yellow : black)
    }
    // the last centimetres are the lens itself
    rope.count = Math.max(0, Math.min(MAX, pts.length - 1) - 4)
    rope.instanceMatrix.needsUpdate = true
    if (rope.instanceColor) rope.instanceColor.needsUpdate = true
    wake()
  }

  // ------------------------------------------------ the way out, seen from inside
  const hole = new THREE.Mesh(keep(new THREE.CircleGeometry(1.7, 32)), keep(new THREE.MeshBasicMaterial({ color: '#fff3d6' })))
  hole.rotation.y = Math.PI
  const rim = new THREE.Mesh(keep(new THREE.RingGeometry(1.7, 2.05, 32)), edgeM)
  rim.rotation.y = Math.PI
  scene.add(hole, rim)

  let now = 0
  let room: RoomId = 'box'
  const visible = () => {
    // this room, the ones its doors give on, and the ones seen through those
    const near = new Set<RoomId>([room])
    for (let n = 0; n < 2; n++) for (const d of DOORS) if (d.to && openOf(d, now) > 0) {
      if (near.has(d.room) && !near.has(d.to)) near.add(d.to)
      else if (near.has(d.to) && !near.has(d.room)) near.add(d.room)
    }
    for (const id of ROOMS) if (built.get(id)) built.get(id)!.g.visible = near.has(id)
    for (const c of copies) {
      const s = shape(c.room, now)
      let on = near.has(c.room) && !!s && now >= c.from && !c.g.userData.gone
      if (on && s && c.room !== 'k') {
        const [xs, zs] = [s.map((p) => p[0]), s.map((p) => p[1])]
        on = c.x > Math.min(...xs) + 1 && c.x < Math.max(...xs) - 1 && c.z > Math.min(...zs) + 1 && c.z < Math.max(...zs) - 1
      }
      c.g.visible = on
    }
    const lit = copies.filter((c) => c.g.visible && c.what === 'lamp' && c.stuff === 'ok').sort((a, b) => Math.hypot(a.x - cam.position.x, a.z - cam.position.z) - Math.hypot(b.x - cam.position.x, b.z - cam.position.z))[0]
    bulb.intensity = lit ? 9 : 0
    if (lit) bulb.position.set(lit.x, 6.4, lit.z)
  }
  const time = (t: number) => {
    now = t
    ROOMS.forEach((id) => build(id, t))
    leaves.forEach((l) => l.set(openOf(l.d, t)))
    const z = holeZ(t)
    hole.position.set(0, 5.5, z - 0.06)
    rim.position.set(0, 5.5, z - 0.05)
    day.position.set(0, 5.6, z - 0.4)
    day.target.position.set(0, 3.4, z - 40)
    visible()
    wake()
  }

  // ------------------------------------------------ the eye
  const held = new THREE.Group()
  held.position.set(0, -4.6, -7.4)
  held.scale.setScalar(0.62)
  held.visible = false
  cam.add(held)
  let y = 5
  const eye = (x: number, z: number, yaw: number, pitch = -0.05, snap = false) => {
    room = roomAt([x, z], now)
    const want = room === 'k' ? KH * 0.55 : 4.9
    y = snap || calm ? want : y + (want - y) * 0.18
    cam.position.set(x, y, z)
    cam.rotation.set(pitch, yaw, 0)
    const [s, c] = [Math.sin(yaw), Math.cos(yaw)]
    torch.position.set(x - c * 1.1 + s * 0.2, Math.min(y + 1.6, tallOf(room) - 0.5), z + s * 1.1 + c * 0.2)
    torch.target.position.set(x - s * 30, y - 1.5, z - c * 30)
    visible()
    wake()
  }

  let dirty = 2
  let size = 0
  let have = -1
  const wake = () => void (dirty = Math.max(dirty, 1))
  const ratio = Math.min(devicePixelRatio || 1, 1.75)
  const draw = () => {
    if (!size) return
    if (have !== size) {
      gl.setPixelRatio(ratio)
      gl.setSize(size, size, false)
      have = size
    }
    gl.shadowMap.needsUpdate = true
    gl.render(scene, cam)
  }

  // ------------------------------------------------ the box, from outside
  const yard = new THREE.Scene()
  yard.environment = env.texture
  yard.environmentIntensity = 0.36
  const sun = new THREE.DirectionalLight('#fff0d2', 2.7)
  sun.position.set(-22, 40, 20)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 5, far: 110 })
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.06
  sun.shadow.radius = 5
  const soft = new THREE.HemisphereLight('#dfeaf2', '#8a6a48', 0.75)
  yard.add(sun, sun.target, soft)
  const ground = new THREE.Mesh(keep(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2)), keep(new THREE.ShadowMaterial({ color: '#2a1408', opacity: 0.42 })))
  ground.receiveShadow = true
  yard.add(ground)
  const flatCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 400)
  const outer = new THREE.Group()
  const lid = new THREE.Group()
  const [backs, front] = [new THREE.Group(), new THREE.Group()]
  {
    const card = kit.mats.card
    const add = (to: THREE.Group, g: THREE.BufferGeometry, m: THREE.Material | THREE.Material[] = card) => {
      const o = new THREE.Mesh(keep(g), m)
      o.castShadow = o.receiveShadow = true
      to.add(o)
      return o
    }
    const cm = (g: THREE.BufferGeometry, s = 24) => {
      const [p, n, u] = [g.attributes.position, g.attributes.normal, g.attributes.uv]
      for (let i = 0; i < p.count; i++) {
        const [a, b, c] = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))]
        if (b > a && b > c) u.setXY(i, p.getX(i) / s, p.getZ(i) / s)
        else u.setXY(i, (a > c ? p.getZ(i) : p.getX(i)) / s, p.getY(i) / s)
      }
      return g
    }
    add(backs, cm(new THREE.BoxGeometry(30, 0.4, 18).translate(0, 0.2, 0)))
    add(backs, cm(new THREE.BoxGeometry(30, 11, 0.4).translate(0, 5.5, -8.8)))
    add(backs, cm(new THREE.BoxGeometry(0.4, 11, 18).translate(-14.8, 5.5, 0)))
    // the end with the hole in it
    const s = new THREE.Shape([new THREE.Vector2(-9, 0), new THREE.Vector2(9, 0), new THREE.Vector2(9, 11), new THREE.Vector2(-9, 11)])
    s.holes.push(new THREE.Path().absarc(0, 5.5, 1.7, 0, 7, true))
    add(backs, cm(new THREE.ExtrudeGeometry(s, { depth: 0.4, bevelEnabled: false, curveSegments: 28 }).rotateY(Math.PI / 2).translate(14.6, 0, 0)))
    const night = add(backs, new THREE.CircleGeometry(1.7, 28).rotateY(Math.PI / 2).translate(14.5, 5.5, 0), keep(new THREE.MeshBasicMaterial({ color: '#150b05' })))
    night.castShadow = false
    const f = new THREE.BoxGeometry(30, 11, 0.4).translate(0, 5.5, 8.8)
    add(front, cm(f))
    const label = new THREE.PlaneGeometry(29.6, 11).translate(0, 5.5, 9.02)
    const u = label.attributes.uv
    for (let i = 0; i < u.count; i++) u.setX(i, 0.09 + u.getX(i) * 0.82)
    add(front, label, prints[0]).castShadow = false
    outer.add(backs, front)
    add(lid, cm(new THREE.BoxGeometry(31, 0.4, 19).translate(0, 11.4, 0)))
    for (const z of [-9.4, 9.4]) add(lid, cm(new THREE.BoxGeometry(31, 3.2, 0.3).translate(0, 10, z)), kit.mats.red)
    for (const x of [-15.4, 15.4]) add(lid, cm(new THREE.BoxGeometry(0.3, 3.2, 19).translate(x, 10, 0)), kit.mats.red)
  }
  const stand = new THREE.Group()
  {
    const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(keep(g), m); o.castShadow = o.receiveShadow = true; stand.add(o) }
    add(new THREE.CylinderGeometry(4.6, 5.2, 2.4, 40).translate(0, 1.2, 0), kit.mats.dark)
    add(new THREE.CylinderGeometry(3.4, 3.4, 0.7, 40).translate(0, 2.75, 0), kit.mats.metal)
    add(new THREE.TorusGeometry(4.75, 0.3, 10, 40).rotateX(Math.PI / 2).translate(0, 1.3, 0), kit.mats.clay)
  }
  /** Photographs one object onto a canvas whose middle is the point (0, `mid`, 0). */
  const shoot = (to: HTMLCanvasElement, o: THREE.Object3D, v: View, w: number, h: number, mid = 0, shadow = true) => {
    const r = Math.min(devicePixelRatio || 1, 2)
    gl.setPixelRatio(r)
    gl.setSize(w, h, false)
    have = -1
    yard.add(o)
    ground.visible = shadow
    Object.assign(flatCam, { left: -w / 2 / v.ppc, right: w / 2 / v.ppc, top: h / 2 / v.ppc, bottom: -h / 2 / v.ppc })
    flatCam.updateProjectionMatrix()
    flatCam.position.set(Math.sin(v.yaw) * Math.cos(v.el) * 150, Math.sin(v.el) * 150 + mid, Math.cos(v.yaw) * Math.cos(v.el) * 150)
    flatCam.lookAt(0, mid, 0)
    gl.shadowMap.needsUpdate = true
    gl.setClearColor(0, 0)
    gl.render(yard, flatCam)
    if (to.width !== Math.round(w * r) || to.height !== Math.round(h * r)) (to.width = Math.round(w * r)), (to.height = Math.round(h * r))
    const g = to.getContext('2d')!
    g.clearRect(0, 0, to.width, to.height)
    g.drawImage(cv, 0, 0, to.width, to.height)
    yard.remove(o)
    wake()
  }
  const paperOf = (id: ThingId) => {
    const c = document.createElement('canvas')
    const o = kit.thing(id, 'ok')
    o.rotation.y = 0.5
    shoot(c, o, { el: 0.2, yaw: 0, ppc: 26 }, 256, 256, 3.1, false)
    const w = document.createElement('canvas')
    w.width = w.height = 512
    const g = w.getContext('2d')!
    g.fillStyle = '#d9c39a'
    g.fillRect(0, 0, 512, 512)
    for (const [x, z] of [[0, 0], [256, 0], [0, 256], [256, 256]]) {
      g.save()
      g.translate(x + 128, z + 128)
      if (x) g.scale(-1, 1)
      if (x === z) g.rotate(x ? 3.14 : 0)
      g.drawImage(c, -124, -124, 248, 248)
      g.restore()
    }
    picture?.dispose()
    picture = new THREE.CanvasTexture(w)
    picture.colorSpace = THREE.SRGBColorSpace
    picture.wrapS = picture.wrapT = THREE.RepeatWrapping
    paperM.map = picture
    paperM.needsUpdate = true
  }

  /** The programs are made while the page answers. Without this the first pictures stop everything until they are done. */
  const warm = () => {
    const all = [outer, lid, stand, kit.piece('real'), ...THINGS.map((id) => kit.thing(id, 'ok'))]
    const was = all.map((o) => o.parent)
    yard.add(...all)
    const done = Promise.all([gl.compileAsync(yard, flatCam), gl.compileAsync(scene, cam)]).then(() => {}, () => {})
    all.forEach((o, i) => (was[i] ? was[i]!.add(o) : yard.remove(o)))
    return done
  }

  const v3 = new THREE.Vector3()
  return {
    warm, furnish, time, eye, lay, wake, shoot, brand: brand(L),
    size(px: number) { size = px; wake() },
    /** True while something moves by itself, so that the page keeps drawing. */
    frame(dt: number) {
      let busy = false
      for (const c of copies) if (c.shake > 0) {
        c.shake = Math.max(0, c.shake - dt * 2.4)
        c.g.rotation.z = (c.g.userData.roll ??= c.g.rotation.z) + (calm ? 0 : Math.sin(c.shake * 16) * 0.09 * c.shake)
        busy = true
      }
      if (busy) wake()
      if (dirty > 0) dirty--, draw()
    },
    /** Draws at once and hands the picture over, for a dissolve. */
    still(to: HTMLCanvasElement) {
      draw()
      to.width = cv.width
      to.height = cv.height
      to.getContext('2d')!.drawImage(cv, 0, 0)
    },
    blocks: (): Block[] => copies.filter((c) => c.r > 0 && now >= c.from && !c.g.userData.gone && shape(c.room, now)).map((c, i) => ({ x: c.x, z: c.z, r: c.r, what: `${i}` })),
    touched(b: Block) {
      const c = copies.find((q) => q.x === b.x && q.z === b.z)!
      if (c.shake > 0.35) return null
      c.shake = 1
      return c
    },
    copies: () => copies,
    /** The real one, while it is in there. */
    piece: () => real,
    take() {
      if (!real) return
      real.g.userData.gone = true
      real.g.visible = false
      held.add(kit.piece('real'))
      held.visible = true
      visible()
      wake()
    },
    empty() { held.clear(); held.visible = false; wake() },
    sky(c: string, k: number) {
      day.color.set(c)
      day.intensity = 16 * k
      ;(hole.material as THREE.MeshBasicMaterial).color.set(c).multiplyScalar(0.35 + k * 1.1)
      wake()
    },
    look(list: Node[]): Seen[] {
      cam.updateMatrixWorld()
      const zone = areas(now)
      return list.map((node) => {
        v3.set(node.mark[0], node.y, node.mark[1]).project(cam)
        const p = cam.position
        const far = Math.hypot(node.mark[0] - p.x, node.mark[1] - p.z)
        let clear = true
        const end: Pt = node.at
        for (let k = 1; k < 8 && clear; k++) {
          const q: Pt = [p.x + ((end[0] - p.x) * k) / 8, p.z + ((end[1] - p.z) * k) / 8]
          const f = fit(q, zone, [])
          clear = Math.hypot(f.p[0] - q[0], f.p[1] - q[1]) < 1.2
        }
        return { node, x: (v3.x * 0.5 + 0.5) * size, y: (-v3.y * 0.5 + 0.5) * size, ahead: v3.z < 1 && Math.hypot(v3.x, v3.y) < 0.9, clear: clear && far > 5 }
      })
    },
    get room() { return room },
    thing: (id: ThingId) => { const g = kit.thing(id, 'ok'); g.rotation.set(-0.3, 0.75, 0, 'XYZ'); return g },
    realPiece: () => { const g = kit.piece('real'); g.rotation.y = 0.5; return g },
    onStand: (with_: boolean) => { const g = new THREE.Group(); g.add(stand); if (with_) { const p = kit.piece('real'); p.position.y = 3.05; p.rotation.y = 0.5; g.add(p) } return g },
    box: (part: 'back' | 'front' | 'open' | 'shut' | 'lid') => {
      const g = new THREE.Group()
      if (part === 'back' || part === 'open' || part === 'shut') g.add(backs)
      if (part === 'front' || part === 'open' || part === 'shut') g.add(front)
      if (part === 'lid' || part === 'shut') g.add(lid)
      return g
    },
    drop() {
      built.forEach((b) => strip(b.g))
      leaves.forEach((l) => strip(l.g))
      trash.forEach((d) => d.dispose())
      picture?.dispose()
      kit.drop()
      rope.dispose()
      env.dispose()
      pm.dispose()
      gl.dispose()
      gl.forceContextLoss()
    },
  }
}
