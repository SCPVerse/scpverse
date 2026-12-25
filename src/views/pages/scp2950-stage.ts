// SCP-2950: the front of the room in 3D. A wall in two dull colours, a floor, one low work lamp, and the thing.
// The shadow is cast by a body of its own that nobody sees, so it can be ahead of what stands in the light.
import * as THREE from 'three'
import { between, bookX, EYE, frame, LAMP, PLATE, shadeOf, SIZE, TUBES, WALL, type Frame, type Look } from './scp2950-forms'

export interface Stage {
  size(f: Frame): void
  draw(l: Look): void
  stop(): void
}
const GRID = 12
/** A plate: a soft-edged pad between four corners. Thin, it is sheet metal; thick, it is a chest. */
function plateGeo() {
  const g = new THREE.BufferGeometry()
  const n = (GRID + 1) ** 2
  const idx: number[] = []
  for (let f = 0; f < 2; f++)
    for (let i = 0; i < GRID; i++)
      for (let j = 0; j < GRID; j++) {
        const a = f * n + i * (GRID + 1) + j
        const [b, c, d] = [a + 1, a + GRID + 1, a + GRID + 2]
        idx.push(...(f ? [a, d, c, a, b, d] : [a, c, d, a, d, b]))
      }
  g.setIndex(idx)
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3))
  return g
}
const P = [0, 1, 2, 3].map(() => new THREE.Vector3())
const N = new THREE.Vector3()
const U = new THREE.Vector3()
const V = new THREE.Vector3()
function setPlate(g: THREE.BufferGeometry, o: Float32Array, at: number) {
  for (let i = 0; i < 4; i++) P[i].set(o[at + i * 3], o[at + i * 3 + 1], o[at + i * 3 + 2])
  const [t, r, sag] = [o[at + 12], o[at + 13], o[at + 14]]
  U.subVectors(P[1], P[0])
  V.subVectors(P[3], P[0])
  N.crossVectors(U, V).normalize()
  const pos = g.attributes.position as THREE.BufferAttribute
  const n = (GRID + 1) ** 2
  for (let i = 0; i <= GRID; i++)
    for (let j = 0; j <= GRID; j++) {
      // points crowd towards the rim, where the metal turns
      let u = Math.sin(((j / GRID) * 2 - 1) * Math.PI * 0.5)
      let v = Math.sin(((i / GRID) * 2 - 1) * Math.PI * 0.5)
      const e = Math.max(Math.abs(u), Math.abs(v))
      const cu = Math.max(0, Math.abs(u) - (1 - r))
      const cv = Math.max(0, Math.abs(v) - (1 - r))
      if (cu && cv) {
        const m = Math.max(cu, cv) / Math.hypot(cu, cv)
        u = Math.sign(u) * (1 - r + cu * m)
        v = Math.sign(v) * (1 - r + cv * m)
      }
      const p = (u + 1) / 2
      const q = (v + 1) / 2
      const puff = (t / 2) * Math.cbrt(Math.max(0, 1 - e ** 3))
      const bend = sag * (1 - u * u)
      const k = i * (GRID + 1) + j
      for (let f = 0; f < 2; f++) {
        const s = (f ? -puff : puff) + bend
        const c = (a: 'x' | 'y' | 'z') => (P[0][a] * (1 - p) + P[1][a] * p) * (1 - q) + (P[3][a] * (1 - p) + P[2][a] * p) * q + N[a] * s
        pos.setXYZ(f * n + k, c('x'), c('y'), c('z'))
      }
    }
  pos.needsUpdate = true
  g.computeVertexNormals()
  g.computeBoundingSphere()
}

export function stage(cv: HTMLCanvasElement): Stage | null {
  let gl: THREE.WebGLRenderer
  try {
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true })
  } catch {
    return null
  }
  const trash: { dispose(): void }[] = []
  const keep = <A extends { dispose(): void }>(o: A) => (trash.push(o), o)
  gl.shadowMap.enabled = true
  gl.shadowMap.type = THREE.PCFShadowMap
  gl.toneMapping = THREE.ACESFilmicToneMapping
  gl.toneMappingExposure = 1.05
  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#050505')
  const cam = new THREE.PerspectiveCamera()
  cam.position.set(0, EYE.y, EYE.d)

  // ---- the room
  const paintOf = (c: string, rough = 0.92) => keep(new THREE.MeshStandardMaterial({ color: c, roughness: rough }))
  const slab = (w: number, h: number, m: THREE.Material, x: number, y: number, z: number, flat = false) => {
    const o = new THREE.Mesh(keep(new THREE.PlaneGeometry(w, h)), m)
    o.position.set(x, y, z)
    if (flat) o.rotation.x = -Math.PI / 2
    o.receiveShadow = true
    scene.add(o)
    return o
  }
  slab(14, 5, paintOf('#cdc3a6'), 0, 0.92 + 2.5, WALL)
  slab(14, 0.92, paintOf('#8f947d'), 0, 0.46, WALL)
  const trim = new THREE.Mesh(keep(new THREE.BoxGeometry(14, 0.022, 0.012)), paintOf('#6d5f48', 0.6))
  trim.position.set(0, 0.92, WALL + 0.004)
  const skirt = new THREE.Mesh(keep(new THREE.BoxGeometry(14, 0.09, 0.02)), paintOf('#5a5344', 0.6))
  skirt.position.set(0, 0.045, WALL + 0.01)
  skirt.receiveShadow = trim.receiveShadow = true
  scene.add(trim, skirt)
  // linoleum, forty centimetres a tile
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const q = tile.getContext('2d')!
  for (let i = 0; i < 4; i++) {
    q.fillStyle = i % 3 ? '#8b8470' : '#958d77'
    q.fillRect((i % 2) * 128, Math.floor(i / 2) * 128, 128, 128)
  }
  for (let i = 0; i < 900; i++) {
    q.fillStyle = `rgb(${i % 2 ? '60 54 42' : '190 182 160'} / 0.16)`
    q.fillRect((i * 97.3) % 256, (i * 41.7) % 256, 2 + (i % 4), 1.5)
  }
  q.strokeStyle = 'rgb(50 44 34 / 0.4)'
  q.strokeRect(0, 0, 128, 128)
  q.strokeRect(128, 128, 128, 128)
  const tex = keep(new THREE.CanvasTexture(tile))
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(14 / 0.8, 7 / 0.8)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  slab(14, 7, keep(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.62 })), 0, 0, WALL + 3.5, true)

  // ---- light
  const air = new THREE.HemisphereLight('#fff4dc', '#8a7c62', 0.5)
  const fillIn = new THREE.DirectionalLight('#fff2d8', 0.35)
  fillIn.position.set(1.5, 4, 5)
  const lamp = new THREE.SpotLight('#ffeec9', 30, 9, 1.12, 0.75, 1.25)
  lamp.castShadow = true
  const fine = matchMedia('(pointer: coarse)').matches ? 1024 : 2048
  lamp.shadow.mapSize.set(fine, fine)
  lamp.shadow.camera.near = 0.3
  lamp.shadow.camera.far = 5
  lamp.shadow.bias = -0.0015
  lamp.shadow.radius = 2
  scene.add(air, fillIn, lamp, lamp.target)

  // ---- the thing, and the one that throws its shadow
  const unit = keep(new THREE.CylinderGeometry(1, 1, 1, 14, 1, true))
  const ball = keep(new THREE.SphereGeometry(1, 14, 10))
  const M = new THREE.Matrix4()
  const Q = new THREE.Quaternion()
  const UP = new THREE.Vector3(0, 1, 0)
  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const d = new THREE.Vector3()
  const S = new THREE.Vector3()
  const body = (seen: boolean) => {
    const mat = (c: string, rough: number, metal: number) => keep(new THREE.MeshStandardMaterial(seen ? { color: c, roughness: rough, metalness: metal } : { colorWrite: false, depthWrite: false, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }))
    const tubes = new THREE.InstancedMesh(unit, mat('#ffffff', 0.42, 0.3), TUBES)
    const ends = new THREE.InstancedMesh(ball, tubes.material, TUBES * 2)
    const pm = mat('#8d7852', 0.5, 0.15)
    const plates = [0, 1].map(() => new THREE.Mesh(keep(plateGeo()), pm))
    const all = [tubes, ends, ...plates]
    all.forEach((m) => {
      m.frustumCulled = false
      m.castShadow = !seen
      scene.add(m)
    })
    if (seen) {
      const c = new THREE.Color()
      for (let i = 0; i < TUBES; i++) {
        c.set('#6f5f45')
        tubes.setColorAt(i, c)
        ends.setColorAt(i * 2, c)
        ends.setColorAt(i * 2 + 1, c)
      }
    }
    keep(tubes)
    keep(ends)
    const o = new Float32Array(SIZE)
    const rubber = new THREE.Color('#2b2823')
    const metal = new THREE.Color('#6f5f45')
    const mix = new THREE.Color()
    return (l: Look, sc = 1) => {
      if (seen) between(o, l.a, l.b, l.k, l)
      else shadeOf(o, l)
      for (let i = 0; i < TUBES; i++) {
        const n = i * 7
        a.set(o[n], o[n + 1], o[n + 2]).multiplyScalar(sc)
        b.set(o[n + 3], o[n + 4], o[n + 5]).multiplyScalar(sc)
        const r = o[n + 6] * sc
        d.subVectors(b, a)
        const len = Math.max(1e-4, d.length())
        Q.setFromUnitVectors(UP, d.divideScalar(len))
        M.compose(S.addVectors(a, b).multiplyScalar(0.5).clone(), Q, new THREE.Vector3(r, len, r))
        tubes.setMatrixAt(i, M)
        ends.setMatrixAt(i * 2, M.makeScale(r, r, r).setPosition(a))
        ends.setMatrixAt(i * 2 + 1, M.makeScale(r, r, r).setPosition(b))
      }
      tubes.instanceMatrix.needsUpdate = ends.instanceMatrix.needsUpdate = true
      if (seen) {
        // rubber feet belong to furniture
        const w = (f: string) => (f === 'dog' ? 0 : 1)
        mix.copy(metal).lerp(rubber, w(l.a) * (1 - Math.min(1, l.k)) + w(l.b) * Math.min(1, l.k))
        for (let i = 12; i < 16; i++) {
          tubes.setColorAt(i, mix)
          ends.setColorAt(i * 2, mix)
          ends.setColorAt(i * 2 + 1, mix)
        }
        tubes.instanceColor!.needsUpdate = ends.instanceColor!.needsUpdate = true
      }
      if (sc !== 1) for (let i = PLATE; i < SIZE; i++) if ((i - PLATE) % 15 !== 13) o[i] *= sc
      plates.forEach((m, n) => setPlate(m.geometry, o, PLATE + n * 15))
    }
  }
  const thing = body(true)
  const dark = body(false)

  // ---- the lamp: a work light on a low stand, seen from behind
  const kit = new THREE.Group()
  const iron = paintOf('#33352f', 0.55)
  const put = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0) => {
    const o = new THREE.Mesh(keep(g), m)
    o.position.set(x, y, z)
    o.rotation.x = rx
    kit.add(o)
    return o
  }
  put(new THREE.CylinderGeometry(0.075, 0.105, 0.11, 28), paintOf('#6a7060', 0.45), 0, 0.3, 0.02, Math.PI / 2 + 0.12).rotation.x = -Math.PI / 2 + 0.12
  put(new THREE.CylinderGeometry(0.03, 0.06, 0.05, 20), iron, 0, 0.292, 0.095).rotation.x = -Math.PI / 2 + 0.12
  const lens = keep(new THREE.MeshBasicMaterial({ color: '#fff3d2' }))
  const rim = put(new THREE.TorusGeometry(0.104, 0.007, 8, 40), lens, 0, 0.307, -0.034, 0.12)
  put(new THREE.CylinderGeometry(0.009, 0.009, 0.2, 10), iron, 0, 0.13, 0.02)
  put(new THREE.BoxGeometry(0.24, 0.016, 0.14), iron, 0, 0.03, 0.02)
  for (const s of [-1, 1]) put(new THREE.CylinderGeometry(0.02, 0.02, 0.02, 14), iron, s * 0.095, 0.018, 0.06).rotation.z = Math.PI / 2
  kit.position.z = LAMP.z
  scene.add(kit)

  // ---- what is left lying about
  const book = new THREE.Group()
  const cover = keep(new THREE.MeshStandardMaterial({ color: '#0d6b4c', roughness: 0.5 }))
  const pages = paintOf('#efe5cb')
  const bk = (w: number, h: number, dd: number, m: THREE.Material, x: number, y: number) => {
    const o = new THREE.Mesh(keep(new THREE.BoxGeometry(w, h, dd)), m)
    o.position.set(x, y, 0)
    o.receiveShadow = false
    book.add(o)
  }
  bk(0.24, 0.007, 0.3, cover, 0, 0.004)
  bk(0.226, 0.034, 0.286, pages, 0.004, 0.0245)
  bk(0.24, 0.007, 0.3, cover, 0, 0.045)
  bk(0.007, 0.048, 0.3, cover, -0.12, 0.0245)
  book.rotation.y = 0.5
  scene.add(book)
  const note = new THREE.Group()
  const env = new THREE.Mesh(keep(new THREE.BoxGeometry(0.2, 0.004, 0.12)), paintOf('#fbf6e6'))
  const flap = new THREE.Mesh(keep(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-0.1, 0.06), new THREE.Vector2(0, -0.012), new THREE.Vector2(0.1, 0.06)]))), paintOf('#d3c7a8'))
  flap.rotation.x = -Math.PI / 2
  flap.position.y = 0.003
  note.add(env, flap)
  // leaning on the back of the chair, so the room can see it
  note.position.set(0.035, 0.535, -0.06)
  note.rotation.set(1.18, -0.42, 0.12, 'YXZ')
  scene.add(note)

  let f = frame(1, 1)
  return {
    size(n) {
      f = n
      gl.setPixelRatio(Math.min(devicePixelRatio || 1, f.narrow ? 1.75 : 2))
      gl.setSize(f.w, f.h, false)
      const near = 0.5
      const m = near / EYE.d
      const hw = (f.w / f.s / 2) * m
      cam.projectionMatrix.makePerspective(-hw, hw, (f.top - EYE.y) * m, (f.bottom - EYE.y) * m, near, 14)
      cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    },
    draw(l) {
      thing(l)
      // on a telephone the shadow would not fit the wall
      dark(l, f.narrow && l.b !== 'book' ? 0.74 : 1)
      kit.position.x = l.lamp
      lamp.position.set(l.lamp, LAMP.y, LAMP.z - 0.06)
      lamp.target.position.set(l.lamp * 0.25, 0.62, WALL)
      lamp.intensity = 9.5 * l.lit
      air.intensity = 0.012 + 0.62 * l.lit
      fillIn.intensity = 0.006 + 0.34 * l.lit
      lens.color.setRGB(0.05 + 1.4 * l.lit, 0.05 + 1.25 * l.lit, 0.045 + 0.95 * l.lit)
      rim.visible = true
      book.visible = l.book !== 0
      book.position.set(bookX(f, l.book), 0, 0.3)
      note.visible = l.note > 0
      gl.render(scene, cam)
    },
    stop() {
      trash.forEach((o) => o.dispose())
      gl.dispose()
    },
  }
}
