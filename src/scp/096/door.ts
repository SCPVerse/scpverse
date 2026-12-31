// The moment he gets to somebody: a door seen from inside, two metres high, and he is 2.38 with arms of a metre and a half.
// Two rooms with the same door in the same place: Ivone's kitchen (the wall, the prints on a string and the table of the
// telephone scene) and the room the visitor sits in. No face was ever made: the wall over the door hides the head while he
// stands, and when he bends it hangs, so what comes in is the top of a skull. The light is the plane's, on his back.
import * as THREE from 'three'
import { INSIDE } from './out'

const smooth = (a: number, b: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return k * k * (3 - 2 * k)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

export type Room = 'house' | 'desk'

/** Where the elbow or the knee goes, between two ends, bent towards `pole`. */
const bend = (a: THREE.Vector3, b: THREE.Vector3, la: number, lb: number, pole: THREE.Vector3): THREE.Vector3 => {
  const d = b.clone().sub(a)
  const len = Math.min(la + lb - 0.002, Math.max(0.05, d.length()))
  b.copy(a).addScaledVector(d.normalize(), len)
  const part = (la * la - lb * lb + len * len) / (2 * len)
  const out = pole.clone().addScaledVector(d, -pole.dot(d)).normalize()
  return a.clone().addScaledVector(d, part).addScaledVector(out, Math.sqrt(Math.max(0, la * la - part * part)))
}
/** A skin over a line of rings: `at` gives the middle, its side and front, and how far out it goes at each angle. */
function sleeve(rings: number, seg: number, mat: THREE.Material, at: (u: number) => { p: THREE.Vector3; x: THREE.Vector3; z: THREE.Vector3; r: (a: number) => [number, number] }, flip = false) {
  const g = new THREE.BufferGeometry()
  const pos = new THREE.BufferAttribute(new Float32Array((rings + 1) * (seg + 1) * 3), 3)
  g.setAttribute('position', pos)
  const nor = new THREE.BufferAttribute(new Float32Array(pos.array.length), 3)
  g.setAttribute('normal', nor)
  const idx: number[] = []
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j; const b = a + seg + 1; idx.push(...(flip ? [a, b, a + 1, a + 1, b, b + 1] : [a, a + 1, b, a + 1, b + 1, b])) }
  g.setIndex(idx)
  const m = new THREE.Mesh(g, mat)
  m.castShadow = m.receiveShadow = true
  m.frustumCulled = false
  return {
    m,
    draw() {
      for (let i = 0, n = 0; i <= rings; i++) {
        const { p, x, z, r } = at(i / rings)
        for (let j = 0; j <= seg; j++, n++) {
          const [a, b] = r((j / seg) * Math.PI * 2)
          pos.setXYZ(n, p.x + x.x * a + z.x * b, p.y + x.y * a + z.y * b, p.z + x.z * a + z.z * b)
        }
      }
      pos.needsUpdate = true
      g.computeVertexNormals()
      // the seam where each ring closes
      for (let i = 0; i <= rings; i++) {
        const a = i * (seg + 1)
        const b = a + seg
        const v = V(nor.getX(a) + nor.getX(b), nor.getY(a) + nor.getY(b), nor.getZ(a) + nor.getZ(b)).normalize()
        nor.setXYZ(a, v.x, v.y, v.z)
        nor.setXYZ(b, v.x, v.y, v.z)
      }
    },
  }
}
/** A number read off a short list of [where, value], smoothly. */
const along = (list: number[][], u: number, k = 1) => {
  let i = 0
  while (i < list.length - 2 && u > list[i + 1][0]) i++
  return mix(list[i][k], list[i + 1][k], smooth(list[i][0], list[i + 1][0], u))
}
const bump = (d: number, w: number) => Math.exp(-(d * d) / (w * w))

/** Metres up the spine, half the width, half the depth. From between the legs to the top of the skull, in one skin. */
const TRUNK = [[0, 0, 0], [0.075, 0.004, 0.004], [0.105, 0.11, 0.075], [0.14, 0.15, 0.092], [0.2, 0.138, 0.082], [0.3, 0.1, 0.066], [0.36, 0.104, 0.07], [0.46, 0.146, 0.1], [0.6, 0.168, 0.118], [0.74, 0.162, 0.104], [0.82, 0.128, 0.08], [0.87, 0.075, 0.064], [0.92, 0.052, 0.054], [1.0, 0.048, 0.052], [1.04, 0.056, 0.068], [1.1, 0.084, 0.104], [1.4, 0.084, 0.104]]
const TOP = 1.3
const ARM = [[0, 0.05], [0.1, 0.056], [0.2, 0.05], [0.34, 0.036], [0.5, 0.0325], [0.575, 0.0335], [0.64, 0.0325], [0.76, 0.031], [0.93, 0.021], [1, 0.022]]
const LEG = [[0, 0.07], [0.1, 0.078], [0.3, 0.06], [0.45, 0.0505], [0.53, 0.0495], [0.62, 0.046], [0.72, 0.045], [0.92, 0.029], [1, 0.032]]

/** He, close enough for the bones to show. One skin, bent over a line of points, and the feet stay on the floor. */
function body() {
  const skin = new THREE.MeshLambertMaterial({ color: '#efeae0' })
  const root = new THREE.Group()
  // the searchlight falls straight on the tops of his feet
  const sole = new THREE.MeshLambertMaterial({ color: '#aca597' })
  const mesh = (g: THREE.BufferGeometry, to: THREE.Object3D = root) => {
    const m = new THREE.Mesh(g, to.name === 'foot' ? sole : skin)
    m.castShadow = m.receiveShadow = true
    to.add(m)
    return m
  }
  const ball = (r: number, to: THREE.Object3D, x: number, y: number, z: number, sx = 1, sy = 1, sz = 1) => {
    const m = mesh(new THREE.SphereGeometry(r, 20, 14), to)
    m.position.set(x, y, z)
    m.scale.set(sx, sy, sz)
    return m
  }
  // ---- the trunk, the neck and the skull. There is nothing at the front of it, and it is never turned this way
  const right = V(1, 0, 0)
  const front = V(0, 0, 1)
  const spine = { base: V(0, 0, 0), lean: (_: number) => 0, air: 0 }
  const STEPS = 60
  const pts = Array.from({ length: STEPS + 1 }, () => V(0, 0, 0))
  const trace = () => {
    pts[0].copy(spine.base)
    for (let i = 1; i <= STEPS; i++) {
      const a = spine.lean(((i - 0.5) / STEPS) * TOP)
      pts[i].copy(pts[i - 1]).addScaledVector(front, (Math.sin(a) * TOP) / STEPS)
      pts[i].y += (Math.cos(a) * TOP) / STEPS
    }
  }
  /** A point on the body: up the spine, to the side, to the front. */
  const spot = (y: number, x: number, z: number) => {
    const k = Math.min(STEPS - 0.001, (y / TOP) * STEPS)
    const i = Math.floor(k)
    const a = spine.lean(y)
    const p = pts[i].clone().lerp(pts[i + 1], k - i).addScaledVector(right, x).addScaledVector(front, Math.cos(a) * z)
    p.y -= Math.sin(a) * z
    return p
  }
  // the head hangs in the shade of his own back, and no lamp gets to it
  const shade = new THREE.Color('#a19fae')
  const hide = new THREE.MeshLambertMaterial({ color: '#efeae0', vertexColors: true })
  const dim = new THREE.MeshLambertMaterial({ color: new THREE.Color('#efeae0').multiply(shade) })
  // closer rings where the skull closes
  const high = (u: number) => TOP * (1 - (1 - u) ** 1.35)
  const trunk = sleeve(130, 56, hide, (u) => {
    const y = high(u)
    // the skull is narrow at the nape and widest near the crown: hanging, the broad end is down, and no one takes it for a chin
    const bowl = y < 1.2 ? 1 : Math.max(0, 1 - ((y - 1.2) / (TOP - 1.2)) ** 2.5) ** 0.45
    const up = smooth(1.05, 1.12, y)
    const w = mix(along(TRUNK, y), mix(0.068, 0.1, smooth(1.07, 1.21, y)) * bowl, up)
    const d = mix(along(TRUNK, y, 2), mix(0.086, 0.12, smooth(1.05, 1.18, y)) * bowl, up)
    const a = spine.lean(y)
    const ribs = smooth(0.4, 0.47, y) * (1 - smooth(0.7, 0.78, y))
    return {
      p: spot(Math.max(0.08, y), 0, 0), x: right, z: front.clone().multiplyScalar(Math.cos(a)).add(V(0, -Math.sin(a), 0)),
      r: (t) => {
        const cx = Math.cos(t)
        const cz = Math.sin(t)
        let out = 0
        // the ribs run down towards the front, and stop short of the breastbone and of the spine
        const side = smooth(0.1, 0.42, Math.abs(cx))
        out += ribs * side * 0.0075 * Math.sin((y + cz * 0.028) * 118)
        out -= ribs * 0.007 * bump(cx, 0.16) * (cz > 0 ? 1 : 0)
        // the hollow under them, the collarbones, the hips
        if (cz > 0) out -= 0.016 * bump(y - 0.37, 0.05) * bump(cx, 0.7)
        if (cz > 0) out += 0.011 * bump(y - 0.815 - Math.abs(cx) * 0.012, 0.011) * smooth(0.12, 0.3, Math.abs(cx))
        out += 0.012 * bump(y - 0.2, 0.035) * bump(Math.abs(cx) - 0.8, 0.22) * (cz > -0.2 ? 1 : 0)
        if (cz < 0) {
          // the spine, bone by bone up to the nape, and the shoulder blades
          const back = y > 0.16 && y < 1.03 ? 1 : 0
          out += back * bump(cx, 0.13) * (0.004 + 0.0085 * (0.5 + 0.5 * Math.cos((y / 0.047) * Math.PI * 2)))
          out -= back * 0.006 * bump(Math.abs(cx) - 0.3, 0.14)
          out += 0.022 * bump(y - 0.68, 0.085) * bump(Math.abs(cx) - 0.62, 0.2)
        }
        if (y > 1.02 && cz < 0.35) {
          // folds of skin at the nape
          const k = smooth(0.35, -0.2, cz)
          out -= k * 0.0065 * (bump(y - 1.055, 0.009) + bump(y - 1.085, 0.008)) * bump(cx, 0.75)
          // the two cords of the neck go up into the skull, with a hollow between them
          out += k * (0.005 * bump(Math.abs(cx) - 0.45, 0.24) - 0.005 * bump(cx, 0.26)) * smooth(1.02, 1.06, y) * (1 - smooth(1.08, 1.17, y))
        }
        const breath = 1 + spine.air * 0.012 * ribs
        return [cx * (w + out) * breath, cz * (d + out) * breath]
      },
    }
  }, true)
  const tint = new Float32Array(131 * 57 * 3)
  for (let i = 0, n = 0; i <= 130; i++) {
    const c = new THREE.Color('#ffffff').lerp(shade, smooth(0.66, 1.1, high(i / 130)))
    for (let j = 0; j <= 56; j++, n += 3) c.toArray(tint, n)
  }
  trunk.m.geometry.setAttribute('color', new THREE.BufferAttribute(tint, 3))
  root.add(trunk.m)
  const ears = [-1, 1].map(() => {
    const m = ball(0.026, root, 0, 0, 0, 0.36, 1.1, 0.66)
    m.material = dim
    return m
  })

  /** A limb between three points: straight in the bones, round at the joint. */
  const limb = (sizes: number[][]) => {
    const line = { pts: [V(0, 0, 0), V(0, 1, 0)], curve: new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 1, 0)], false, 'centripetal') }
    const x = V(1, 0, 0)
    const t = sleeve(64, 18, skin, (u) => {
      const p = line.curve.getPoint(u)
      const d = line.curve.getTangent(u)
      x.addScaledVector(d, -x.dot(d)).normalize()
      const r = along(sizes, u)
      return { p, x: x.clone(), z: d.clone().cross(x), r: (a) => [Math.cos(a) * r, Math.sin(a) * r] }
    })
    root.add(t.m)
    return (list: THREE.Vector3[], side: THREE.Vector3) => {
      line.curve = new THREE.CatmullRomCurve3(list, false, 'centripetal')
      x.copy(side)
      t.draw()
    }
  }
  const hand = (s: number) => {
    const g = new THREE.Group()
    root.add(g)
    ball(0.024, g, 0, -0.01, 0, 1, 1.7, 0.8)
    ball(0.046, g, 0, -0.06, 0, 0.94, 1.28, 0.36)
    const fingers = [-1.5, -0.5, 0.5, 1.5].map((k) => {
      const a = new THREE.Group()
      a.position.set(k * 0.0205, -0.102 + Math.abs(k) * 0.006, 0)
      mesh(new THREE.CapsuleGeometry(0.0108, 0.07, 5, 10).translate(0, -0.03, 0), a)
      const b = new THREE.Group()
      b.position.y = -0.066
      a.add(b)
      mesh(new THREE.CapsuleGeometry(0.0096, 0.086, 5, 10).translate(0, -0.04, 0), b)
      g.add(a)
      return { a, b, k }
    })
    const thumb = mesh(new THREE.CapsuleGeometry(0.0105, 0.085, 5, 10).translate(0, -0.045, 0), g)
    thumb.position.set(s * -0.03, -0.035, 0.006)
    thumb.rotation.z = s * -0.5
    return { g, fingers }
  }
  const foot = () => {
    const g = new THREE.Group()
    g.name = 'foot'
    root.add(g)
    ball(0.036, g, 0, 0.045, -0.015, 0.88, 1.2, 1.15)
    ball(0.075, g, 0, 0.026, 0.08, 0.56, 0.38, 1.5)
    for (let i = 0; i < 5; i++) {
      const t = mesh(new THREE.CapsuleGeometry(0.0095, 0.03, 3, 8), g)
      t.rotation.x = Math.PI / 2
      t.position.set((i - 2) * 0.0178, 0.012, 0.185 - Math.abs(i - 1.5) * 0.008)
    }
    return g
  }
  const arms = [-1, 1].map((s) => ({ s, draw: limb(ARM), hand: hand(s) }))
  const legs = [-1, 1].map((s) => ({ s, draw: limb(LEG), foot: foot() }))
  const q0 = new THREE.Quaternion()
  const basis = new THREE.Matrix4()
  const facing = (x: THREE.Vector3, y: THREE.Vector3) => q0.setFromRotationMatrix(basis.makeBasis(x, y, x.clone().cross(y)))
  return {
    root,
    /** x, z: where he stands. turn: which way he looks (0: in). low: 0 upright … 1 bent. grip: a hand on the frame.
     *  feet: [x, z, lift] of each. air: the breath. */
    pose(o: { x: number; z: number; turn: number; low: number; grip: number; curl: number; feet: number[][]; air: number }) {
      const { low } = o
      right.set(Math.cos(o.turn), 0, -Math.sin(o.turn))
      front.set(Math.sin(o.turn), 0, Math.cos(o.turn))
      spine.air = o.air
      // the hips stay high and the back rounds over; the head hangs under the shoulders
      const bent = [[0, 0.02, 0.2], [0.2, 0.02, 0.42], [0.45, 0.02, 0.9], [0.7, 0.06, 1.24], [0.85, 0.08, 1.5], [1.0, 0.16, 2.0], [1.1, 0.22, 2.4], [1.34, 0.24, 2.5]]
      spine.lean = (y) => mix(along(bent, y), along(bent, y, 2), low)
      spine.base.set(o.x, mix(1.084, 0.97, low), o.z).addScaledVector(front, low * -0.24)
      trace()
      trunk.draw()
      ears.forEach((e, i) => {
        const s = i ? 1 : -1
        e.position.copy(spot(1.115, s * 0.072, 0.02))
        const up = spot(1.2, 0, 0).sub(spot(1.1, 0, 0)).normalize()
        e.quaternion.copy(facing(right, up)).multiply(q0.setFromAxisAngle(V(0, 1, 0), s * 0.5))
      })
      legs.forEach((l, i) => {
        const [fx, fz, up] = o.feet[i]
        const h = spot(0.13, l.s * 0.088, 0)
        const a = V(fx, 0.075 + up, fz)
        const k = bend(h, a, 0.58, 0.56, front.clone().addScaledVector(right, l.s * 0.22))
        l.draw([h, h.clone().lerp(k, 0.5), k.clone().lerp(h, 0.08), k, k.clone().lerp(a, 0.1), k.clone().lerp(a, 0.55), a], right)
        l.foot.position.set(a.x, a.y - 0.075, a.z)
        l.foot.rotation.set(up * 2.2, o.turn + l.s * 0.14, 0)
      })
      arms.forEach((a) => {
        const inner = spot(0.8, a.s * 0.1, -0.01)
        const sh = spot(0.79, a.s * 0.215, 0.0)
        const loose = sh.clone().add(V(0, -1.25, 0)).addScaledVector(right, a.s * 0.045).addScaledVector(front, 0.05 + low * 0.1)
        // the fingertips trail on the boards and no lower
        loose.y = Math.max(0.235, loose.y)
        const g = a.s < 0 ? o.grip : 0
        const wrist = loose.lerp(V(-0.455, 1.36, 0.225), g)
        wrist.z += Math.sin(g * Math.PI) * -0.12
        const e = bend(sh, wrist, 0.68, 0.6, right.clone().multiplyScalar(a.s * 0.5).addScaledVector(front, -1).lerp(V(mix(0.45, 0.12, smooth(-0.62, -0.12, o.x)), mix(-0.1, -1.6, smooth(-0.62, -0.12, o.x)), mix(-1, -0.5, smooth(-0.62, -0.12, o.x))), g))
        a.draw([inner, sh, sh.clone().lerp(e, 0.45), e.clone().lerp(sh, 0.08), e, e.clone().lerp(wrist, 0.1), e.clone().lerp(wrist, 0.6), wrist], right)
        const h = a.hand
        h.g.position.copy(wrist)
        const up = e.clone().sub(wrist).normalize()
        const across = right.clone().addScaledVector(up, -right.dot(up)).normalize()
        h.g.quaternion.copy(facing(across, up))
        if (g > 0) {
          // round the edge of the wall, the fingers lying on this side of it
          const f = V(0.97, -0.14, 0.1).normalize()
          h.g.quaternion.slerp(facing(f.clone().cross(V(0, 0, 1)).normalize(), f).clone(), g)
        }
        h.fingers.forEach(({ a: p, b, k }, i) => {
          const c = g > 0.5 ? smooth(i * 0.16, i * 0.16 + 0.5, o.curl) : 1
          p.rotation.set(mix(g > 0.5 ? 0.9 : -0.12, g > 0.5 ? 0.08 : -0.16, c), 0, k * mix(0.045, 0.085, g))
          b.rotation.x = mix(0.3, g > 0.5 ? -0.12 : -0.2, c)
        })
      })
    },
  }
}

export interface Doorway { render(e: number, w: number, h: number, still: boolean): void; stop(): void }
/** e: seconds since he got to it. Drawn with the plane's own renderer, so there is one canvas. */
export function doorway(r: THREE.WebGLRenderer, room: Room): Doorway {
  const house = room === 'house'
  const sc = new THREE.Scene()
  sc.background = new THREE.Color(house ? '#172338' : '#39464c')
  sc.fog = new THREE.Fog(house ? '#172338' : '#39464c', 5, house ? 26 : 15)
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 80)
  const mats = new Map<string, THREE.MeshLambertMaterial>()
  const lit = (c: string) => mats.get(c) ?? (mats.set(c, new THREE.MeshLambertMaterial({ color: c })), mats.get(c)!)
  const cube = new THREE.BoxGeometry(1, 1, 1)
  const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
    const o = new THREE.Mesh(g, m)
    o.position.set(x, y, z)
    o.castShadow = cast
    o.receiveShadow = true
    sc.add(o)
    return o
  }
  /** A block given by its edges. */
  const block = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, cast = true) => {
    const o = add(cube, lit(c), (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, cast)
    o.scale.set(x1 - x0, y1 - y0, z1 - z0)
    return o
  }
  const T = 0.15 // half the wall
  const K = house
    ? { wall: '#d9cdb4', low: '#8fa39b', lowb: '#83978f', cap: '#efe6d0', frame: '#3d7389', leaf: '#3d7389', panel: '#34647a', floor: ['#8a7355', '#7f694c', '#94805f', '#86704f'], beam: '#6b5840' }
    : { wall: '#5f7078', low: '#3f4e55', lowb: '#39474e', cap: '#2b353b', frame: '#9aa6ab', leaf: '#7e8b91', panel: '#707d83', floor: ['#4b565b', '#475257', '#4f5a5f', '#495459'], beam: '#333d42' }

  // the wall with a hole of one metre by two
  block(-6, -0.5, 0, 3.1, -T, T, K.wall)
  block(0.5, 6, 0, 3.1, -T, T, K.wall)
  block(-0.5, 0.5, 2, 3.1, -T, T, K.wall)
  // boards up to the waist, and the rail over them
  for (const s of [-1, 1]) {
    const from = 0.62
    for (let i = 0; i < (house ? 30 : 5); i++) {
      const w = house ? 0.17 : 1.05
      const a = from + i * w
      block(...(s > 0 ? [a, a + w - 0.008] : [-a - w + 0.008, -a]) as [number, number], 0.12, 0.98, T, T + 0.022, i % 3 ? K.low : K.lowb, false)
    }
    block(...(s > 0 ? [0.6, 6] : [-6, -0.6]) as [number, number], 0.98, 1.035, T, T + 0.05, K.cap)
    block(...(s > 0 ? [0.6, 6] : [-6, -0.6]) as [number, number], 0, 0.12, T, T + 0.04, house ? '#6f8780' : K.cap)
  }
  // the frame of the door
  for (const s of [-1, 1]) block(...(s > 0 ? [0.5, 0.61] : [-0.61, -0.5]) as [number, number], 0, 2.11, T, T + 0.035, K.frame)
  block(-0.61, 0.61, 2, 2.11, T, T + 0.035, K.frame)
  for (const s of [-1, 1]) block(...(s > 0 ? [0.485, 0.5] : [-0.5, -0.485]) as [number, number], 0, 2, -T, T, K.panel)
  block(-0.5, 0.5, 1.985, 2, -T, T, K.panel)
  block(-0.5, 0.5, 0, 0.03, -T, T, house ? '#a89a80' : '#9aa6ab') // the step
  // the leaf, open outwards
  const leaf = new THREE.Group()
  const part = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string) => {
    const o = new THREE.Mesh(cube, lit(c))
    o.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    o.scale.set(x1 - x0, y1 - y0, z1 - z0)
    o.castShadow = o.receiveShadow = true
    leaf.add(o)
  }
  part(-0.98, 0, 0.03, 1.98, -0.02, 0.02, K.leaf)
  for (const [y0, y1] of house ? [[0.2, 0.85], [1.05, 1.8]] : [[0.2, 1.2]]) part(-0.84, -0.14, y0, y1, 0.02, 0.03, K.panel)
  part(-0.92, -0.86, 0.98, 1.06, 0.02, 0.075, '#d8b23c')
  leaf.position.set(0.47, 0, -T - 0.03)
  leaf.rotation.y = -1.36
  sc.add(leaf)

  // the floor, board by board, and what is outside
  if (house) for (let i = 0; i < 26; i++) {
    const x = -4.2 + i * 0.32
    const cut = 0.6 + ((i * 7) % 5) * 0.72
    block(x, x + 0.312, -0.05, 0, T, T + cut, K.floor[i % 4])
    block(x, x + 0.312, -0.05, 0, T + cut + 0.008, 6, K.floor[(i * 3 + 1) % 4])
  }
  else for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) block(-4.5 + i, -3.51 + i, -0.05, 0, T + j, T + j + 0.99, K.floor[(i * 3 + j) % 4])
  block(-6, 6, -0.2, -0.045, T, 6.2, house ? '#4e3d2a' : '#2b353b', false)
  block(-6, 6, 3.0, 3.1, T, 6.2, house ? '#c9bfa8' : '#4a585f', false)
  if (house) for (let i = -2; i <= 2; i++) block(i * 1.5 - 0.07, i * 1.5 + 0.07, 2.84, 3.0, T, 6, K.beam)

  const swing: ((t: number) => void)[] = []
  if (house) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), lit('#4d5a3e'))
    g.position.set(0, -0.08, -30 - T)
    g.receiveShadow = true
    sc.add(g)
    block(-1.35, 1.35, -0.09, 0, -30, -T, '#a8987a', false)
    for (let i = 0; i < 16; i++) {
      const s = i % 2 ? 1 : -1
      const t = add(new THREE.ConeGeometry(0.1 + (i % 3) * 0.04, 0.28 + (i % 4) * 0.07, 5), lit(i % 3 ? '#5d6b48' : '#77704f'), s * (1.5 + ((i * 13) % 7) * 0.16), 0.03, -1.2 - i * 0.55)
      t.rotation.z = s * 0.2
    }
    // the window, the sea and the lamp of the lighthouse going round
    const wx = -2.55
    block(wx - 0.62, wx + 0.62, 1.12, 2.24, T - 0.01, T + 0.01, '#1c2c45', false)
    block(wx - 0.6, wx + 0.6, 1.13, 1.44, T, T + 0.014, '#213a55', false)
    const ray = new THREE.BufferGeometry()
    ray.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0.6, 1.93, 0, -0.6, 2.16, 0, -0.6, 1.72, 0]), 3))
    ray.computeVertexNormals()
    const beam = add(ray, new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.3, depthWrite: false }), wx, 0, T + 0.018, false)
    beam.receiveShadow = false
    swing.push((t) => { (beam.material as THREE.MeshBasicMaterial).opacity = 0.05 + 0.4 * Math.max(0, Math.sin(t * 0.9)) ** 3 })
    for (const [x0, x1, y0, y1] of [[-0.7, 0.7, 2.22, 2.32], [-0.7, 0.7, 1.04, 1.13], [-0.7, -0.6, 1.1, 2.25], [0.6, 0.7, 1.1, 2.25], [-0.022, 0.022, 1.1, 2.25], [-0.6, 0.6, 1.66, 1.7]]) block(wx + x0, wx + x1, y0, y1, T, T + 0.05, '#fbf8ef')
    block(wx - 0.78, wx + 0.78, 1.02, 1.06, T, T + 0.14, '#fbf8ef')
    // her photographs on a string, seen from behind, one peg with nothing on it
    const at = (k: number) => V(mix(0.82, 3.5, k), 2.32 - Math.sin(k * Math.PI) * 0.17, T + 0.07)
    const line = new THREE.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => at(i / 8)))
    add(new THREE.TubeGeometry(line, 30, 0.005, 5), lit('#7a4708'), 0, 0, 0)
    for (const [i, k] of [0.13, 0.29, 0.45, 0.61, 0.78].entries()) {
      const p = at(k)
      const c = new THREE.Group()
      c.position.copy(p)
      const peg = new THREE.Mesh(cube, lit('#c8553d'))
      peg.scale.set(0.022, 0.07, 0.022)
      peg.castShadow = true
      c.add(peg)
      if (i !== 2) {
        const sheet = new THREE.Mesh(cube, lit('#fbfaf5'))
        sheet.scale.set(0.25, 0.31, 0.004)
        sheet.position.y = -0.17
        const strip = new THREE.Mesh(cube, lit('#ddd5c1'))
        strip.scale.set(0.25, 0.03, 0.005)
        strip.position.y = -0.31
        for (const o of [sheet, strip]) o.castShadow = o.receiveShadow = true
        c.add(sheet, strip)
      }
      sc.add(c)
      const tilt = (i - 2) * 0.025
      swing.push((t) => { c.rotation.set(0.05 + Math.sin(t * 1.1 + i) * 0.05, 0, tilt + Math.sin(t * 0.8 + i * 1.7) * 0.02) })
    }
    // the table, with the photograph on its face, a cup, and the chair she got up from
    const tx = -1.75, tz = 1.35
    block(tx - 0.62, tx + 0.62, 0.72, 0.765, tz - 0.42, tz + 0.42, '#b98b4f')
    block(tx - 0.56, tx + 0.56, 0.63, 0.72, tz - 0.36, tz + 0.36, '#a47840')
    for (const a of [-1, 1]) for (const b of [-1, 1]) block(tx + a * 0.55 - 0.03, tx + a * 0.55 + 0.03, 0, 0.72, tz + b * 0.35 - 0.03, tz + b * 0.35 + 0.03, '#96703c')
    const print = block(tx - 0.02, tx + 0.29, 0.766, 0.77, tz + 0.02, tz + 0.27, '#fbfaf5')
    print.rotation.y = 0.24
    const mug = add(new THREE.CylinderGeometry(0.042, 0.036, 0.09, 18), lit('#c8553d'), tx + 0.36, 0.81, tz - 0.16)
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.008, 6, 14), lit('#c8553d'))
    ear.position.x = 0.048
    ear.castShadow = true
    mug.add(ear)
    const cx = -0.98, cz = 1.95
    for (const [x0, x1, y0, y1, z0, z1] of [[-0.2, 0.2, 0.43, 0.46, -0.2, 0.2], [-0.2, -0.165, 0, 0.43, -0.2, -0.165], [0.165, 0.2, 0, 0.43, -0.2, -0.165], [-0.2, -0.165, 0, 0.43, 0.165, 0.2], [0.165, 0.2, 0, 0.92, 0.165, 0.2], [0.165, 0.2, 0.43, 0.92, -0.2, -0.165], [0.17, 0.195, 0.8, 0.9, -0.17, 0.17], [0.17, 0.195, 0.6, 0.68, -0.17, 0.17]]) block(cx + x0, cx + x1, y0, y1, cz + z0, cz + z1, '#8a6239')
    // her red coat on its hook
    block(1.05, 1.75, 1.72, 1.8, T, T + 0.03, '#96703c')
    for (const x of [1.18, 1.4, 1.62]) add(new THREE.SphereGeometry(0.022, 10, 8), lit('#d8b23c'), x, 1.74, T + 0.06)
    const cl = [[0.05, 0.03], [0.1, 0], [0.135, -0.05], [0.15, -0.3], [0.185, -0.7], [0.205, -0.92], [0.19, -0.925]].map(([x, y]) => new THREE.Vector2(x, y))
    const coat = add(new THREE.LatheGeometry(cl.reverse(), 24), lit('#a33a2c'), 1.2, 1.72, T + 0.085)
    coat.scale.z = 0.4
    for (const s of [-1, 1]) {
      const sl = add(new THREE.CylinderGeometry(0.05, 0.062, 0.62, 14), lit('#943327'), 1.2 + s * 0.172, 1.35, T + 0.09)
      sl.rotation.z = s * 0.1
      sl.scale.z = 0.8
      // the shoulder: the sleeve is sewn on, and hangs from there
      const top = add(new THREE.SphereGeometry(0.062, 16, 12), lit('#a33a2c'), 1.2 + s * 0.125, 1.65, T + 0.088)
      top.scale.set(1.15, 0.9, 0.72)
      top.rotation.z = s * -0.5
      add(new THREE.CylinderGeometry(0.064, 0.064, 0.05, 14), lit('#7a281e'), 1.2 + s * 0.203, 1.055, T + 0.09).scale.z = 0.8
      block(1.2 + s * 0.095 - 0.045, 1.2 + s * 0.095 + 0.045, 1.02, 1.035, T + 0.14, T + 0.158, '#7a281e')
    }
    block(1.196, 1.204, 0.82, 1.62, T + 0.13, T + 0.166, '#7a281e', false)
    for (let i = 0; i < 4; i++) add(new THREE.SphereGeometry(0.011, 10, 8), lit('#d8b23c'), 1.222, 1.52 - i * 0.15, T + 0.15 + i * 0.006)
    const hood = add(new THREE.SphereGeometry(0.085, 18, 12), lit('#8f3024'), 1.2, 1.69, T + 0.1)
    hood.scale.set(1.25, 0.6, 0.8)
  } else {
    // a corridor of the Site, with its tubes
    block(-1.3, 6, -0.06, 0, -16, -T, '#6a757a', false)
    block(-1.3, 1.6, 2.7, 2.8, -16, -T, '#59666c', false)
    block(-1.4, -1.3, 0, 2.8, -16, -T, '#7b888d', false)
    block(-1.3, -1.28, 0, 1.0, -16, -T, '#54646b', false)
    block(1.5, 1.6, 0, 2.8, -16, -T, '#6f7c82', false)
    block(1.48, 1.5, 0, 1.0, -16, -T, '#4c5b62', false)
    for (let i = 0; i < 4; i++) add(cube, new THREE.MeshBasicMaterial({ color: '#f1f7f2', fog: false }), -0.35, 2.67, -4.2 - i * 3).scale.set(0.2, 0.05, 1.3)
    // the wall of the control room: a map with the line on it, a clock that says nothing, a shelf of boxes
    block(0.95, 2.35, 1.2, 2.12, T, T + 0.012, '#ece5d3')
    block(2.16, 2.35, 1.2, 2.12, T + 0.012, T + 0.014, '#bcd0d6', false)
    for (const [a, b, c, k] of [[1.3, 0.92, 0.1, '#6f93a8'], [1.62, 0.92, -0.16, '#b9ab8c'], [1.9, 0.92, 0.12, '#b9ab8c']] as [number, number, number, string][]) { const o = block(a - 0.004, a + 0.004, 1.66 - b / 2, 1.66 + b / 2, T + 0.012, T + 0.015, k, false); o.rotation.z = c }
    for (const [x, y] of [[1.22, 1.665], [1.56, 1.65], [1.84, 1.635]]) for (let i = 0; i < 9; i++) block(x + (i % 3) * 0.022 - 0.03, x + (i % 3) * 0.022 - 0.016, y + Math.floor(i / 3) * 0.022 - 0.03, y + Math.floor(i / 3) * 0.022 - 0.016, T + 0.013, T + 0.018, '#d9881c', false)
    const red = block(1.05, 2.24, 1.655, 1.672, T + 0.013, T + 0.02, '#b3231a', false)
    red.rotation.z = -0.05
    for (const [x, y] of [[1.0, 2.07], [2.3, 2.07], [1.0, 1.25], [2.3, 1.25]]) add(new THREE.SphereGeometry(0.016, 10, 8), lit('#b3231a'), x, y, T + 0.02)
    block(-2.7, -1.0, 1.52, 1.56, T, T + 0.3, '#8a9499')
    for (const [i, c] of ['#b98b4f', '#a47840', '#c79a5e', '#6f7f52', '#b98b4f', '#24557a'].entries()) {
      const x = -2.62 + i * 0.265
      block(x, x + 0.235, 1.56, 1.86 + (i % 3) * 0.04, T + 0.02, T + 0.27, c)
      block(x + 0.05, x + 0.185, 1.66, 1.74, T + 0.27, T + 0.275, '#f3eee1', false)
    }
  }

  // ---------------------------------------------------------------- the light: his back has it, the room has very little
  sc.add(new THREE.HemisphereLight(house ? '#7f93bd' : '#93a7ae', house ? '#4a3826' : '#2b3338', house ? 0.62 : 0.72))
  const map = innerWidth < 700 ? 1024 : 2048
  const back = new THREE.SpotLight(house ? '#dfe8ff' : '#eef8f1', house ? 6.4 : 5, 0, house ? 0.2 : 0.34, 0.5, 0)
  back.position.set(house ? 1.5 : 0.7, house ? 5.6 : 4.0, house ? -10 : -6)
  back.target.position.set(0, 0.6, 0)
  back.castShadow = true
  back.shadow.mapSize.set(map, map)
  back.shadow.camera.near = 2
  back.shadow.camera.far = 20
  back.shadow.bias = -0.0008
  back.shadow.normalBias = 0.03
  back.shadow.radius = 2
  sc.add(back, back.target)
  // one lamp in the room, high over the table: the wall over the door keeps his head and shoulders in the dark until he is through
  const lamp = new THREE.SpotLight(house ? '#ffd3a0' : '#ffdfba', house ? 2.3 : 1.7, 0, 0.92, 0.9, 0)
  lamp.position.set(-2.2, 2.78, 1.3)
  lamp.target.position.set(-0.7, 0.7, 0.3)
  lamp.castShadow = true
  lamp.shadow.mapSize.set(map, map)
  lamp.shadow.camera.near = 0.3
  lamp.shadow.camera.far = 9
  lamp.shadow.bias = -0.0008
  lamp.shadow.normalBias = 0.03
  lamp.shadow.radius = 2.4
  sc.add(lamp, lamp.target)

  const he = body()
  sc.add(he.root)

  return {
    render(e, w, h, still) {
      const wide = w / h
      const t = e
      // along the wall from the left until he fills the door, and the wall over it hides his head. It is too low for him: he
      // goes back beside it, a hand comes round the frame, and only then does he come in, bent. The bending is never seen
      const x = mix(-1.75, 0.02, smooth(0.7, 2.9, e)) - 0.9 * smooth(4.2, 5.3, e) * (1 - smooth(6.2, 8.1, e))
      const low = smooth(4.9, 6.1, e)
      const go = smooth(8.5, INSIDE, e)
      // bent, his head is half a metre in front of his feet: behind the wall he stands that much further off
      const z = mix(-0.44, 0.62, go) - 0.62 * smooth(4.7, 5.5, e) * (1 - smooth(7.0, 8.2, e))
      const turn = mix(1.5, 0, smooth(2.2, 3.2, e)) + 0.5 * smooth(5.2, 6, e) * (1 - smooth(7, 8.1, e))
      // each foot stays where it is until it is its turn
      const step = (i: number) => {
        const k = x / 0.44 + i * 0.5
        const f = k - Math.floor(k)
        const m = smooth(0.25, 0.85, f)
        return [(Math.floor(k) + m - i * 0.5 + 0.12) * 0.44 - 0.05, Math.sin(m * Math.PI) * 0.03]
      }
      const one = smooth(8.5, 9.5, e)
      const two = smooth(9.7, INSIDE, e)
      const settled = smooth(7.9, 8.3, e)
      const feet = [[one, -0.13, -0.4, 0.7], [two, 0.14, -0.5, 0.46]].map(([k, side, z0, z1], i) => {
        const [fx, up] = step(i)
        return [mix(fx + side * Math.cos(turn), x + side, settled), mix(z0, z1, k) + (z - mix(-0.44, 0.62, go)), up * (1 - settled) + Math.sin(k * Math.PI) * 0.1]
      })
      const breath = still ? 0 : Math.sin(e * 1.9)
      he.pose({ x, z, turn, low, grip: smooth(4.9, 5.7, e) * (1 - smooth(9.1, 10.3, e)), curl: smooth(5.4, 6.4, e), feet, air: breath })
      for (const f of swing) f(still ? 1.7 : t + 1)
      const tall = wide < 0.9
      cam.aspect = wide
      cam.fov = tall ? 47 : 38
      cam.position.set(tall ? 0.12 : 0.35, 1.62, 4.2 + (still ? 0.1 : smooth(5, INSIDE, e) * 0.18))
      cam.lookAt(0, tall ? 1.02 : 1.0, 0)
      cam.setViewOffset(w, h, tall ? 0 : w * -0.06, 0, w, h)
      cam.updateProjectionMatrix()
      r.render(sc, cam)
    },
    stop() {
      sc.traverse((o) => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((q) => q.dispose())
      })
      back.shadow.map?.dispose()
      lamp.shadow.map?.dispose()
    },
  }
}
