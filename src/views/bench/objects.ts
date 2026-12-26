// S3: the objects on the bench, modelled in code (three.js, MIT). Shapes and measures are SCPVerse's;
// each fact comes from the article it names.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { Text } from '../../ui/scp-page'

export interface Spot {
  /** Point on the object and the way it faces: found only when it is turned to you. */
  at: [number, number, number]
  n: [number, number, number]
  label: Text
  fact: Text
}
export interface BenchObject {
  id: string
  name: Text
  /** What the report calls it. */
  title: Text
  size: Text
  /** Ruler: from, to, in the object's own space. */
  rule: [[number, number, number], [number, number, number]]
  spots: Spot[]
  end: Text
  /** For files that are not among the site's own: class and author, for the report and the credit. */
  src?: { cls: 'safe' | 'euclid' | 'keter'; author: string }
  build(): THREE.Group
}
const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
  const o = new THREE.Mesh(g, m)
  o.position.set(x, y, z)
  o.castShadow = o.receiveShadow = true
  return o
}

function toaster(): THREE.Group {
  const g = new THREE.Group()
  const chrome = new THREE.MeshStandardMaterial({ color: '#d9dee0', metalness: 1, roughness: 0.17 })
  const black = new THREE.MeshStandardMaterial({ color: '#17181a', roughness: 0.55 })
  const hot = new THREE.MeshStandardMaterial({ color: '#3a1408', emissive: '#ff5a1e', emissiveIntensity: 0.7, roughness: 0.8 })
  g.add(mesh(new RoundedBoxGeometry(2.8, 1.7, 1.5, 8, 0.34), chrome))
  g.add(mesh(new RoundedBoxGeometry(2.9, 0.26, 1.6, 4, 0.1), black, 0, -0.84))
  // who is looking, in the metal: a person with a loupe, whose head is not quite a head
  const mirror = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.2), new THREE.MeshStandardMaterial({
    transparent: true, opacity: 0.5, metalness: 0.6, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2,
    map: surface(680, 480, (c) => {
      c.filter = 'blur(13px) saturate(0.45)'
      const box = (x: number, y: number, w: number, h: number, r: number, f: string) => {
        c.fillStyle = f
        c.beginPath()
        c.roundRect(x, y, w, h, r)
        c.fill()
      }
      box(205, 268, 270, 260, 90, '#3f5a6e')
      box(312, 220, 56, 80, 16, '#8b5a3c')
      box(244, 88, 192, 142, 40, '#8b5a3c')
      box(266, 80, 148, 16, 8, '#2a1a14')
      box(268, 62, 58, 30, 9, '#c98a45')
      box(352, 62, 58, 30, 9, '#c98a45')
      box(434, 118, 24, 34, 8, '#2a1a14')
      box(290, 146, 22, 24, 11, '#17110e')
      box(366, 146, 22, 24, 11, '#17110e')
      box(318, 194, 44, 9, 4, '#4d2c20')
      box(452, 300, 44, 130, 20, '#3f5a6e')
      c.lineWidth = 15
      c.strokeStyle = '#2b3236'
      c.fillStyle = 'rgb(225 240 245 / 0.75)'
      c.beginPath()
      c.arc(492, 256, 46, 0, 7)
      c.fill()
      c.stroke()
    }),
  }))
  mirror.position.set(0, -0.02, 0.752)
  g.add(mirror)
  for (const z of [-0.3, 0.3]) {
    g.add(mesh(new RoundedBoxGeometry(2.1, 0.05, 0.3, 3, 0.02), black, 0, 0.845, z))
    g.add(mesh(new THREE.BoxGeometry(1.95, 0.02, 0.05), hot, 0, 0.868, z))
  }
  // lever, dial
  g.add(mesh(new THREE.BoxGeometry(0.03, 0.95, 0.1), black, 1.4, 0.05, 0))
  g.add(mesh(new RoundedBoxGeometry(0.26, 0.16, 0.5, 4, 0.06), black, 1.5, 0.42, 0))
  const dial = mesh(new THREE.CylinderGeometry(0.17, 0.19, 0.12, 40), black, 1.44, -0.4, 0)
  dial.rotation.z = -Math.PI / 2
  g.add(dial)
  // screws on the back; one is missing
  for (const [x, y] of [[-1.05, 0.4], [1.05, 0.4], [-1.05, -0.4], [1.05, -0.4]]) {
    const gone = x > 0 && y > 0
    const s = mesh(new THREE.CylinderGeometry(gone ? 0.07 : 0.085, gone ? 0.07 : 0.085, 0.05, 24), gone ? black : chrome, x, y, gone ? -0.736 : -0.76)
    s.rotation.x = Math.PI / 2
    g.add(s)
    if (!gone) g.add(mesh(new THREE.BoxGeometry(0.12, 0.02, 0.02), black, x, y, -0.787))
  }
  for (const x of [-1.1, 1.1]) for (const z of [-0.5, 0.5]) g.add(mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 20), black, x, -1.02, z))
  const cord = new THREE.CatmullRomCurve3([[-1.35, -0.75, -0.3], [-1.8, -0.98, -0.4], [-2.1, -1.02, 0.3], [-1.75, -1.02, 0.95], [-2.3, -1.02, 1.3]].map((p) => new THREE.Vector3(...(p as [number, number, number]))))
  g.add(mesh(new THREE.TubeGeometry(cord, 60, 0.055, 10), black))
  g.add(mesh(new RoundedBoxGeometry(0.34, 0.2, 0.26, 3, 0.05), black, -2.42, -1.0, 1.36))
  return g
}

function key(): THREE.Group {
  const g = new THREE.Group()
  const brass = new THREE.MeshStandardMaterial({ color: '#b98d43', metalness: 1, roughness: 0.32 })
  const dark = new THREE.MeshStandardMaterial({ color: '#6d5122', metalness: 1, roughness: 0.5 })
  const shaft = mesh(new THREE.CylinderGeometry(0.115, 0.115, 2.7, 32), brass, 0.55)
  shaft.rotation.z = Math.PI / 2
  g.add(shaft)
  for (const [x, r] of [[-0.72, 0.2], [-0.56, 0.16], [-0.42, 0.2], [1.02, 0.15]]) {
    const c = mesh(new THREE.TorusGeometry(r, 0.055, 14, 36), dark, x)
    c.rotation.y = Math.PI / 2
    g.add(c)
  }
  // the bow: three rings and a small pierced heart of a plate
  for (const a of [Math.PI / 2, Math.PI, -Math.PI / 2]) g.add(mesh(new THREE.TorusGeometry(0.4, 0.085, 16, 60), brass, -1.35 + Math.cos(a) * 0.44, Math.sin(a) * 0.44))
  g.add(mesh(new THREE.TorusGeometry(0.2, 0.06, 14, 40), dark, -1.35))
  g.add(mesh(new THREE.SphereGeometry(0.1, 24, 16), brass, -1.35))
  const bit = new THREE.Shape([[0, 0], [0, -0.72], [0.17, -0.72], [0.17, -0.45], [0.27, -0.45], [0.27, -0.72], [0.42, -0.72], [0.42, -0.3], [0.52, -0.3], [0.52, -0.6], [0.66, -0.6], [0.66, 0]].map(([x, y]) => new THREE.Vector2(x, y)))
  const b = mesh(new THREE.ExtrudeGeometry(bit, { depth: 0.13, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), brass, 1.14, -0.06, -0.065)
  g.add(b)
  g.add(mesh(new THREE.SphereGeometry(0.13, 24, 16), dark, 1.9))
  return g
}

function pills(): THREE.Group {
  const g = new THREE.Group()
  const can = new THREE.MeshPhysicalMaterial({ color: '#e9eef0', transparent: true, opacity: 0.34, roughness: 0.22, side: THREE.DoubleSide, depthWrite: false })
  const lid = new THREE.MeshStandardMaterial({ color: '#f1f2f0', roughness: 0.55 })
  const red = new THREE.MeshStandardMaterial({ color: '#c81f1c', roughness: 0.28 })
  const paper = new THREE.MeshStandardMaterial({ color: '#efeade', roughness: 0.9, side: THREE.DoubleSide })
  const ink = new THREE.MeshBasicMaterial({ color: '#26221c' })
  const caps = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.1, 0.13, 6, 16), red, 47)
  caps.castShadow = true
  const d = new THREE.Object3D()
  let n = 0
  // 47 of them, in loose layers
  for (let y = 0; n < 47; y++) {
    for (const [r, k] of [[0.62, 9], [0.27, 4]] as const)
      for (let i = 0; i < k && n < 47; i++) {
        const a = (i / k) * Math.PI * 2 + y * 0.6
        d.position.set(Math.cos(a) * r, -1.0 + y * 0.215 + Math.sin(i * 7) * 0.03, Math.sin(a) * r)
        d.rotation.set(Math.PI / 2 + Math.sin(i * 3 + y) * 0.4, a + i, Math.sin(i * 5) * 0.8)
        d.updateMatrix()
        caps.setMatrixAt(n++, d.matrix)
      }
  }
  g.add(caps)
  const body = mesh(new THREE.CylinderGeometry(0.86, 0.86, 2.15, 64, 1, true), can, 0, -0.08)
  body.castShadow = false
  body.renderOrder = 2
  g.add(body)
  g.add(mesh(new THREE.CylinderGeometry(0.86, 0.84, 0.05, 64), lid, 0, -1.17))
  g.add(mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.42, 64), lid, 0, 1.18))
  for (let i = 0; i < 44; i++) {
    const a = (i / 44) * Math.PI * 2
    const r = mesh(new THREE.BoxGeometry(0.045, 0.36, 0.03), lid, Math.cos(a) * 0.93, 1.18, Math.sin(a) * 0.93)
    r.rotation.y = -a
    g.add(r)
  }
  const lab = mesh(new THREE.CylinderGeometry(0.872, 0.872, 0.95, 48, 1, true, -0.85, 1.7), paper, 0, 0.12)
  g.add(lab)
  for (const [y, w] of [[0.38, 0.9], [0.2, 0.6], [0.06, 0.95], [-0.08, 0.72]]) {
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.876, 0.876, y > 0.3 ? 0.09 : 0.035, 30, 1, true, -w * 0.72, w * 1.3), ink)
    l.position.y = y + 0.05
    g.add(l)
  }
  return g
}

/** A canvas as a surface: weave, print, or both. */
const surface = (w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) => {
  const cv = document.createElement('canvas')
  cv.width = w
  cv.height = h
  paint(cv.getContext('2d')!)
  const t = new THREE.CanvasTexture(cv)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)

function canteen(): THREE.Group {
  const g = new THREE.Group()
  const weave = surface(512, 512, (c) => {
    c.fillStyle = '#8d8258'
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 512; i += 4) {
      c.fillStyle = `rgb(40 34 14 / ${0.12 + ((i * 7) % 5) * 0.03})`
      c.fillRect(i, 0, 2, 512)
      c.fillStyle = `rgb(236 222 170 / ${0.06 + ((i * 11) % 5) * 0.025})`
      c.fillRect(0, i, 512, 2)
    }
  })
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping
  weave.repeat.set(3, 2)
  const cloth = new THREE.MeshStandardMaterial({ map: weave, bumpMap: weave, bumpScale: 1.4, roughness: 0.96 })
  const tin = new THREE.MeshStandardMaterial({ color: '#b9c0c0', metalness: 1, roughness: 0.34 })
  const hide = new THREE.MeshStandardMaterial({ color: '#1d1916', roughness: 0.5 })
  const brass = new THREE.MeshStandardMaterial({ color: '#a8813c', metalness: 1, roughness: 0.4 })
  const cork = new THREE.MeshStandardMaterial({ color: '#a87c4c', roughness: 0.95 })
  const base = new THREE.MeshStandardMaterial({ color: '#d8dbd9', roughness: 0.6 })
  // two shallow bowls, seam to seam, in their cover
  const body = mesh(new THREE.SphereGeometry(1.12, 72, 48), cloth, 0, 0.06)
  body.scale.z = 0.46
  g.add(body)
  const seam = mesh(new THREE.TorusGeometry(1.12, 0.035, 12, 96), cloth, 0, 0.06)
  g.add(seam)
  const stitch = new THREE.MeshStandardMaterial({ color: '#d9cfa2', roughness: 0.9 })
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2
    for (const z of [0.09, -0.09]) {
      const t = mesh(new THREE.CapsuleGeometry(0.011, 0.05, 3, 6), stitch, Math.cos(a) * 1.1, 0.06 + Math.sin(a) * 1.1, z)
      t.rotation.z = a
      g.add(t)
    }
  }
  // the neck comes out of the cloth: bare tin, a cork with a cap, a little chain
  g.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.34, 40), tin, 0, 1.28))
  g.add(mesh(new THREE.TorusGeometry(0.205, 0.04, 12, 40).rotateX(Math.PI / 2), tin, 0, 1.45))
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.14, 32), cork, 0, 1.5))
  g.add(mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 32), tin, 0, 1.59))
  const ring = mesh(new THREE.TorusGeometry(0.08, 0.02, 10, 24), tin, 0, 1.68)
  g.add(ring)
  const chain = new THREE.CatmullRomCurve3([V(0.07, 1.68, 0.02), V(0.3, 1.52, 0.1), V(0.42, 1.24, 0.12), V(0.3, 1.15, 0.13)])
  for (let i = 0; i <= 12; i++) {
    const l = mesh(new THREE.TorusGeometry(0.034, 0.011, 8, 16), tin)
    l.position.copy(chain.getPoint(i / 12))
    l.rotation.set(i % 2 ? Math.PI / 2 : 0, i % 2 ? 0 : 0.6, 0.5)
    g.add(l)
  }
  // strap: over the shoulder of the flask, down both sides, falling behind
  const strap = (pts: THREE.Vector3[]) => {
    const path = new THREE.CatmullRomCurve3(pts)
    const cut = new THREE.Shape([[-0.028, -0.13], [0.028, -0.13], [0.028, 0.13], [-0.028, 0.13]].map(([x, y]) => new THREE.Vector2(x, y)))
    return mesh(new THREE.ExtrudeGeometry(cut, { steps: 90, extrudePath: path }), hide)
  }
  g.add(strap([V(-1.12, 0.36, 0), V(-1.42, 0.66, -0.16), V(-1.2, 1.2, -0.5), V(-0.3, 1.02, -0.78), V(0.5, 0.86, -0.84), V(1.22, 1.16, -0.5), V(1.42, 0.66, -0.16), V(1.12, 0.36, 0)]))
  for (const x of [-1.13, 1.13]) {
    g.add(mesh(new RoundedBoxGeometry(0.07, 0.42, 0.3, 3, 0.03), hide, x, 0.16))
    const b = mesh(new THREE.TorusGeometry(0.15, 0.026, 10, 4), brass, x * 1.02, 0.4)
    b.rotation.set(0, Math.PI / 2, Math.PI / 4)
    g.add(b)
    for (const y of [0.03, 0.2]) g.add(mesh(new THREE.SphereGeometry(0.035, 14, 10), brass, x * 1.035, y))
  }
  // the moulded pedestal that keeps it upright
  g.add(mesh(new RoundedBoxGeometry(1.9, 0.34, 1.24, 6, 0.1), base, 0, -1.02))
  const lip = mesh(new THREE.TorusGeometry(0.62, 0.09, 14, 60), base, 0, -0.86)
  lip.rotation.x = Math.PI / 2
  lip.scale.y = 0.62
  g.add(lip)
  return g
}

function bear(): THREE.Group {
  const g = new THREE.Group()
  const plush = new THREE.MeshStandardMaterial({ color: '#a5713d', roughness: 1 })
  const pale = new THREE.MeshStandardMaterial({ color: '#dcbb86', roughness: 1 })
  const dark = new THREE.MeshStandardMaterial({ color: '#17120e', roughness: 0.18 })
  const nose = new THREE.MeshStandardMaterial({ color: '#2a1a12', roughness: 0.75 })
  // each part: centre, radii, colour, and how it leans
  type Part = [number, number, number, number, number, number, THREE.MeshStandardMaterial, number]
  const parts: Part[] = [
    [0, -0.3, 0, 0.62, 0.7, 0.54, plush, 0], [0, -0.32, 0.17, 0.44, 0.5, 0.42, pale, 0],
    [0, 0.68, 0.04, 0.56, 0.5, 0.49, plush, 0], [0, 0.55, 0.42, 0.24, 0.19, 0.2, pale, 0],
    [-0.42, 1.08, 0, 0.2, 0.2, 0.11, plush, 0], [0.42, 1.08, 0, 0.2, 0.2, 0.11, plush, 0],
    [-0.42, 1.07, 0.06, 0.12, 0.12, 0.07, pale, 0], [0.42, 1.07, 0.06, 0.12, 0.12, 0.07, pale, 0],
    [-0.7, -0.12, 0.16, 0.19, 0.44, 0.2, plush, -0.5], [0.76, 0.3, 0.14, 0.19, 0.44, 0.2, plush, 2.5],
    [-0.38, -0.92, 0.46, 0.25, 0.25, 0.48, plush, 0], [0.38, -0.92, 0.46, 0.25, 0.25, 0.48, plush, 0],
    [-0.38, -0.9, 0.86, 0.17, 0.18, 0.1, pale, 0], [0.38, -0.9, 0.86, 0.17, 0.18, 0.1, pale, 0],
    [0, -0.72, -0.5, 0.13, 0.13, 0.12, plush, 0],
  ]
  const tuft = new THREE.ConeGeometry(0.016, 0.1, 5).translate(0, 0.045, 0)
  const o = new THREE.Object3D()
  const up = V(0, 1, 0)
  const n = V(0, 0, 0)
  let seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (const [x, y, z, a, b, c, m, lean] of parts) {
    const p = mesh(new THREE.SphereGeometry(1, 40, 28), m, x, y, z)
    p.scale.set(a, b, c)
    p.rotation.z = lean
    g.add(p)
    // fur: short tufts, combed a little downwards
    const k = Math.round((a * b + b * c + a * c) * 1500)
    const fur = new THREE.InstancedMesh(tuft, m, k)
    fur.receiveShadow = true
    for (let i = 0; i < k; i++) {
      const t = Math.acos(1 - (2 * (i + 0.5)) / k)
      const f = i * 2.39996 + rnd() * 0.3
      n.set(Math.sin(t) * Math.cos(f), Math.cos(t), Math.sin(t) * Math.sin(f))
      o.position.set(n.x * a, n.y * b, n.z * c).applyAxisAngle(V(0, 0, 1), lean).add(p.position)
      n.set(n.x / a, n.y / b, n.z / c).normalize().applyAxisAngle(V(0, 0, 1), lean)
      n.add(V((rnd() - 0.5) * 0.7, -0.5 + (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.7)).normalize()
      o.quaternion.setFromUnitVectors(up, n)
      o.scale.setScalar(0.7 + rnd() * 0.6)
      o.updateMatrix()
      fur.setMatrixAt(i, o.matrix)
    }
    g.add(fur)
  }
  for (const x of [-0.2, 0.2]) g.add(mesh(new THREE.SphereGeometry(0.066, 24, 18), dark, x, 0.78, 0.49))
  const snout = mesh(new THREE.SphereGeometry(0.09, 24, 18), nose, 0, 0.63, 0.63)
  snout.scale.set(1.15, 0.75, 0.6)
  g.add(snout)
  const thread = (pts: THREE.Vector3[], r = 0.013) => g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, r, 8), nose))
  thread([V(0, 0.58, 0.655), V(0, 0.5, 0.65)])
  thread([V(-0.12, 0.49, 0.61), V(-0.05, 0.455, 0.645), V(0, 0.5, 0.65), V(0.05, 0.455, 0.645), V(0.12, 0.49, 0.61)])
  // the seam down the back
  thread([V(0, 0.3, -0.5), V(0, 0, -0.565), V(0, -0.3, -0.6), V(0, -0.56, -0.575)], 0.018)
  for (let i = 0; i < 9; i++) thread([V(-0.06, 0.22 - i * 0.09, -0.555 - Math.sin((i / 8) * 3) * 0.05), V(0.06, 0.2 - i * 0.09, -0.555 - Math.sin((i / 8) * 3) * 0.05)], 0.012)
  return g
}

function toothbrush(): THREE.Group {
  const g = new THREE.Group()
  const blue = new THREE.MeshPhysicalMaterial({ color: '#a9d2e6', roughness: 0.28, clearcoat: 0.6 })
  const hair = [new THREE.MeshStandardMaterial({ color: '#f4f6f4', roughness: 0.7 }), new THREE.MeshStandardMaterial({ color: '#7fb9d6', roughness: 0.7 })]
  // the handle seen from above, a little waisted where the thumb goes
  const top: [number, number][] = [[-2.1, 0.16], [-1.6, 0.21], [-0.9, 0.2], [-0.2, 0.15], [0.35, 0.09], [0.95, 0.085], [1.2, 0.17], [1.6, 0.2], [1.98, 0.17]]
  const line = new THREE.CatmullRomCurve3(top.map(([x, z]) => V(x, z, 0))).getPoints(70)
  const s = new THREE.Shape()
  s.moveTo(line[0].x, line[0].y)
  line.slice(1).forEach((p) => s.lineTo(p.x, p.y))
  s.quadraticCurveTo(2.14, 0, 1.98, -0.17)
  line.slice(0, -1).reverse().forEach((p) => s.lineTo(p.x, -p.y))
  s.quadraticCurveTo(-2.24, 0, -2.1, 0.16)
  const body = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 6, curveSegments: 20 }), blue, 0, 0.05)
  body.rotation.x = Math.PI / 2
  g.add(body)
  // tufts, in the order of an ordinary brush
  for (let i = 0; i < 9; i++)
    for (let k = 0; k < 4; k++) {
      const edge = i === 0 || i === 8
      if (edge && (k === 0 || k === 3)) continue
      const h = 0.42 + (i % 2 ? 0.04 : 0)
      const x = 1.2 + i * 0.09
      const z = -0.135 + k * 0.09
      const strands = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.0065, 0.0065, h, 5), hair[i > 2 && i < 6 ? 1 : 0], 19)
      strands.castShadow = true
      const o = new THREE.Object3D()
      for (let j = 0; j < 19; j++) {
        const r = 0.034 * Math.sqrt(j / 19)
        const a = j * 2.4
        o.position.set(x + Math.cos(a) * r, 0.1 + h / 2, z + Math.sin(a) * r)
        o.rotation.set(Math.sin(a) * r * 1.6, 0, -Math.cos(a) * r * 1.6)
        o.updateMatrix()
        strands.setMatrixAt(j, o.matrix)
      }
      g.add(strands)
    }
  // the stencilled line, spelt as it is on the object
  const print = new THREE.MeshStandardMaterial({
    transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2,
    map: surface(1024, 128, (c) => {
      c.fillStyle = '#17445c'
      c.font = '700 76px "Courier Prime", monospace'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText("The World's Best TothBrush", 512, 66, 1000)
    }),
  })
  const text = new THREE.Mesh(new THREE.PlaneGeometry(1.86, 0.232), print)
  text.rotation.x = -Math.PI / 2
  text.position.set(-1.12, 0.104, 0)
  g.add(text)
  // a rest, so that it can be turned without touching the table
  const holder = new THREE.Group()
  holder.add(g)
  holder.rotation.x = 0.5
  const out = new THREE.Group()
  out.add(holder)
  return out
}

export const OBJECTS: BenchObject[] = [
  {
    id: '426',
    name: tr('Toaster', 'Torradeira'),
    title: tr('Test of me, SCP-426', 'Exame de mim, SCP-426'),
    size: tr('I am 28 cm wide.', 'Eu tenho 28 cm de largura.'),
    rule: [[-1.4, -1.08, 1.0], [1.4, -1.08, 1.0]],
    build: toaster,
    spots: [
      { at: [0, 0.87, 0], n: [0, 1, 0], label: tr('My slots', 'Minhas fendas'), fact: tr('I toast bread, as long as I am plugged in. Nothing else about me is out of the ordinary.', 'Eu torro pão, desde que me liguem na tomada. No resto, sou uma torradeira comum.') },
      { at: [1.05, 0.4, -0.78], n: [0, 0, -1], label: tr('My missing screw', 'Meu parafuso que falta'), fact: tr('They took a screw out of me and showed it to someone who knew nothing. He called it “my screw”.', 'Tiraram um parafuso de mim e mostraram a alguém que não sabia de nada. Ele o chamou de “meu parafuso”.') },
      { at: [0, 0, 0.76], n: [0, 0, 1], label: tr('My reflection', 'Meu reflexo'), fact: tr('After two months near me, people begin to believe they are a toaster.', 'Depois de dois meses perto de mim, a pessoa passa a acreditar que é uma torradeira.') },
      { at: [-1.4, 0.1, 0], n: [-1, 0, 0], label: tr('My bare side', 'Meu lado liso'), fact: tr('No maker’s mark. I was a wedding present, and the box had no card.', 'Nenhuma marca de fabricante. Fui um presente de casamento, e a caixa não tinha cartão.') },
      { at: [1.5, 0.3, 0], n: [1, 0, 0], label: tr('My lever', 'Minha alavanca'), fact: tr('Somebody put bread in me and waited a week for it to pop up.', 'Alguém pôs pão em mim e esperou uma semana até ele pular.') },
    ],
    end: tr('I have been examined. If you noticed nothing odd in this report, please tell a supervisor.', 'Fui examinada. Se você não notou nada de estranho neste relatório, avise a supervisão.'),
  },
  {
    id: '005',
    name: tr('Key', 'Chave'),
    title: tr('Examination of SCP-005', 'Exame do SCP-005'),
    size: tr('7.1 cm long.', '7,1 cm de comprimento.'),
    rule: [[-2.15, -1.08, 0.5], [2.05, -1.08, 0.5]],
    build: key,
    spots: [
      { at: [-1.35, 0.5, 0.08], n: [0, 0, 1], label: tr('Bow', 'Cabeça'), fact: tr('Ornate, but mass-produced: the kind made in the 1920s.', 'Enfeitada, mas feita em série: do tipo que se fabricava nos anos 1920.') },
      { at: [1.45, -0.5, 0.08], n: [0, 0, 1], label: tr('Bit', 'Dentes'), fact: tr('Opens any lock, mechanical or digital.', 'Abre qualquer fechadura, mecânica ou digital.') },
      { at: [0.4, 0.12, 0], n: [0, 1, 0], label: tr('Shaft', 'Haste'), fact: tr('A civilian used it to walk into a high-security building. That is how it was found.', 'Um civil a usou para entrar num prédio de alta segurança. Foi assim que a acharam.') },
      { at: [-1.35, 0, -0.1], n: [0, 0, -1], label: tr('Back of the bow', 'Verso da cabeça'), fact: tr('If the lock is disguised and the person holding the key does not recognise it, it fails about half the time.', 'Se a fechadura estiver disfarçada e quem segura a chave não a reconhecer, ela falha em cerca de metade das vezes.') },
      { at: [2.02, 0, 0], n: [1, 0, 0], label: tr('Tip', 'Ponta'), fact: tr('For that reason the file calls it sentient, for now.', 'Por isso a ficha a chama de senciente, por enquanto.') },
    ],
    end: tr('Object returned to its case. The case has no lock.', 'Objeto devolvido ao estojo. O estojo não tem fechadura.'),
  },
  {
    id: '500',
    name: tr('Pills', 'Comprimidos'),
    title: tr('Examination of SCP-500', 'Exame do SCP-500'),
    size: tr('9 cm tall.', '9 cm de altura.'),
    rule: [[1.25, -1.2, 0.2], [1.25, 1.4, 0.2]],
    build: pills,
    spots: [
      { at: [0, 0.12, 0.88], n: [0, 0, 1], label: tr('Label', 'Rótulo'), fact: tr('One pill cures every disease a person has, within two hours.', 'Um comprimido cura todas as doenças da pessoa em até duas horas.') },
      { at: [0, 1.4, 0], n: [0, 1, 0], label: tr('Lid', 'Tampa'), fact: tr('Only level 4 staff may open it. Someone below that was caught wanting to cure a hangover.', 'Só o nível 4 pode abrir. Uma pessoa sem permissão já tentou curar uma ressaca.') },
      { at: [0, -0.5, -0.88], n: [0, 0, -1], label: tr('Contents', 'Conteúdo'), fact: tr('Forty-seven red pills when the file was last updated. The first note counted fifty-seven.', 'Quarenta e sete comprimidos vermelhos na última atualização. A primeira anotação contava cinquenta e sete.') },
      { at: [-0.88, 0.1, 0], n: [-1, 0, 0], label: tr('Fill line', 'Nível'), fact: tr('Every attempt to make more has failed. SCP-038 can copy them, but the copies work about a third of the time.', 'Toda tentativa de fabricar mais falhou. O SCP-038 consegue copiar, mas as cópias funcionam em cerca de 30% das vezes.') },
      { at: [0.88, -0.6, 0], n: [1, 0, 0], label: tr('Gap in the pile', 'Falha na pilha'), fact: tr('One pill went into SCP-914 on Fine. What came out has its own number, SCP-427.', 'Um comprimido entrou no SCP-914, no ajuste Fine. O que saiu tem número próprio: SCP-427.') },
    ],
    end: tr('Count at the start: 47. Count at the end: 47. Checked twice.', 'Contagem no começo: 47. Contagem no fim: 47. Conferida duas vezes.'),
  },
  {
    id: '109',
    name: tr('Canteen', 'Cantil'),
    title: tr('Examination of SCP-109', 'Exame do SCP-109'),
    size: tr('19 cm across.', '19 cm de largura.'),
    rule: [[-1.15, -1.36, 0.8], [1.15, -1.36, 0.8]],
    src: { cls: 'euclid', author: 'Proxtown' },
    build: canteen,
    spots: [
      { at: [0, 1.68, 0], n: [0, 1, 0], label: tr('Mouth', 'Bocal'), fact: tr('You can pour and pour: there are always about 2.8 litres of water left inside.', 'Pode despejar à vontade: sempre restam uns 2,8 litros de água lá dentro.') },
      { at: [0, 0.1, 0.52], n: [0, 0, 1], label: tr('Cover', 'Capa'), fact: tr('Thick cotton over a tin alloy. A United States Army canteen from about 1899.', 'Algodão grosso sobre uma liga de estanho. Um cantil do Exército dos Estados Unidos, de cerca de 1899.') },
      { at: [1.18, 0.2, 0], n: [1, 0, 0], label: tr('Strap', 'Alça'), fact: tr('Black leather. Hang it from a scale and it reads 3.16 kg, however much has been poured out.', 'Couro preto. Pendurado na balança, marca 3,16 kg, não importa quanto já tenha saído.') },
      { at: [0, 0, -0.52], n: [0, 0, -1], label: tr('Cold side', 'Lado frio'), fact: tr('The water is slightly blue-grey and carries some tin. It stays at 19 °C until it is in another container.', 'A água é meio azul-acinzentada e tem um pouco de estanho. Fica a 19 °C até passar para outro recipiente.') },
      { at: [-0.55, -1.02, 0.62], n: [0, 0, 1], label: tr('Base', 'Base'), fact: tr('It is kept upright on a moulded stand. On Fridays, one of the researchers takes some of the water for an okra plant.', 'Fica em pé num suporte moldado. Às sextas, alguém da pesquisa leva um pouco da água para um pé de quiabo.') },
    ],
    end: tr('Upside down over the sink for forty minutes. The sink has been emptied six times. The canteen has not.', 'Quarenta minutos de cabeça para baixo na pia. A pia foi esvaziada seis vezes. O cantil, nenhuma.'),
  },
  {
    id: '1048',
    name: tr('Bear', 'Urso'),
    title: tr('Examination of SCP-1048', 'Exame do SCP-1048'),
    size: tr('33 cm tall.', '33 cm de altura.'),
    rule: [[1.25, -1.17, 0.2], [1.25, 1.28, 0.2]],
    src: { cls: 'keter', author: 'trennerdios' },
    build: bear,
    spots: [
      { at: [0, -0.32, 0.6], n: [0, 0, 1], label: tr('Stuffing', 'Enchimento'), fact: tr('Cloth, thread and stuffing. In every test it was the same as any teddy bear, except that it walks.', 'Tecido, linha e enchimento. Em todos os testes, igual a qualquer urso de pelúcia, só que anda.') },
      { at: [-0.86, -0.35, 0.2], n: [-1, 0, 0.2], label: tr('Arm', 'Braço'), fact: tr('It shows affection by hugging people round the shin, which is as high as it can reach.', 'Demonstra carinho abraçando a canela das pessoas, que é até onde alcança.') },
      { at: [0.98, 0.6, 0.2], n: [1, 0.2, 0.2], label: tr('Paw', 'Pata'), fact: tr('It can hold a crayon. Twice it left the cleaning staff a drawing, like a small child’s.', 'Consegue segurar giz de cera. Duas vezes deixou para a equipe de limpeza um desenho, como o de uma criança pequena.') },
      { at: [0, 0.62, 0.66], n: [0, 0, 1], label: tr('Mouth', 'Boca'), fact: tr('It does not speak. It answers yes and no with gestures, and ignores any question about where it came from.', 'Não fala. Responde sim e não com gestos, e ignora qualquer pergunta sobre de onde veio.') },
      { at: [0, -0.2, -0.6], n: [0, 0, -1], label: tr('Back seam', 'Costura das costas'), fact: tr('For seven months it was everybody’s favourite. Then it was found to be building other bears out of whatever it could get. Three are known. Nobody saw it work.', 'Por sete meses foi o preferido de todos. Aí descobriram que ele montava outros ursos com o que encontrasse. Conhecem-se três. Ninguém o viu trabalhar.') },
    ],
    end: tr('This one is a shop-bought copy. The real one is loose somewhere in Site-24, where teddy bears are now forbidden.', 'Este é uma cópia comprada em loja. O verdadeiro está solto em algum lugar do Sítio-24, onde ursos de pelúcia agora são proibidos.'),
  },
  {
    id: '063',
    name: tr('Toothbrush', 'Escova'),
    title: tr('Examination of SCP-063', 'Exame do SCP-063'),
    size: tr('17 cm long.', '17 cm de comprimento.'),
    rule: [[-2.15, -1.08, 0.5], [2.05, -1.08, 0.5]],
    src: { cls: 'safe', author: 'Kain Pathos Crow' },
    build: toothbrush,
    spots: [
      { at: [-1.1, 0.1, 0.05], n: [0, 0.88, 0.48], label: tr('Lettering', 'Letreiro'), fact: tr('It calls itself the best in the world, with a letter missing from “tooth”.', 'Diz ser a melhor do mundo, com uma letra a menos na palavra “tooth”, dente em inglês.') },
      { at: [1.56, 0.48, 0.27], n: [0, 0.88, 0.48], label: tr('Bristles', 'Cerdas'), fact: tr('Whatever is dead or was never alive disappears where they pass: metal, stone, plaque. No dust, no trace.', 'O que está morto ou nunca foi vivo some por onde elas passam: metal, pedra, tártaro. Não sobra pó nem marca.') },
      { at: [-2.15, 0, 0], n: [-1, 0, 0], label: tr('Handle', 'Cabo'), fact: tr('Somebody has to use it every 24 hours. Otherwise, the things within 60 cm of it warp and turn to dust.', 'Alguém precisa usá-la a cada 24 horas. Se não, o que estiver a até 60 cm dela entorta e vira pó.') },
      { at: [-0.9, -0.1, -0.05], n: [0, -0.88, -0.48], label: tr('Underside', 'Verso'), fact: tr('Ordinary plastic. It was taken from a thief in St. Petersburg who used it to open safes.', 'Plástico comum. Foi tirada de um ladrão de São Petersburgo que abria cofres com ela.') },
      { at: [0.65, 0.08, 0.04], n: [0, 0.88, 0.48], label: tr('Neck', 'Pescoço'), fact: tr('People who brushed with it say that their teeth have never felt so clean. It lives in a researcher’s bathroom, in Site-19.', 'Quem escovou com ela diz que nunca sentiu os dentes tão limpos. Fica no banheiro de alguém da pesquisa, no Sítio-19.') },
    ],
    end: tr('Bristles kept facing up during the whole examination, except once. The bench has a new groove.', 'Cerdas para cima durante todo o exame, menos uma vez. A bancada tem um sulco novo.'),
  },
]
