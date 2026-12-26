// The bench as a place: blue linoleum, a tiled wall, one lamp. At the back of it stays what each trial left behind.
// It draws only when something moves. The loupe is a second look through the same camera, painted over the first.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { clamp, drop, lerp, lino, mesh, steel, tiles, V } from './pvbancada-mat'

export interface Hand { x: number; y: number; touch: boolean }
export interface Frame { at: [number, number, number]; w: number; h: number; pitch: number; yaw?: number }
/** What is on the table now, and what the hand can do with it. */
export interface Act {
  group: THREE.Group
  frame: Frame
  /** One step of time. True while there is something moving. */
  tick(dt: number, now: number): boolean
  /** True when the hand caught something. */
  down?(h: Hand): boolean
  move?(h: Hand): void
  up?(h: Hand): void
  hover?(h: Hand | null): string | void
  key?(k: string): boolean
  stop?(): void
}
const T = Math.tan((32 / 2) * (Math.PI / 180))
export const WALL = -4.4

export class Stage {
  scene = new THREE.Scene()
  cam = new THREE.PerspectiveCamera(32, 1, 0.1, 80)
  gl: THREE.WebGLRenderer
  W = 1
  H = 1
  act: Act | null = null
  /** The loupe: where it is, how wide, whether it is out. */
  lens = { on: false, x: 0, y: 0, r: 90, z: 2.5 }
  back = new THREE.Group()
  marks = new THREE.Group()
  private key: THREE.SpotLight
  private fill: THREE.HemisphereLight
  private moon: THREE.DirectionalLight
  private light = 1
  private lit = 1
  private raf = 0
  private last = 0
  private from = { p: V(), t: V() }
  private to = { p: V(), t: V() }
  private go = 1
  private look = V()
  private rt = new THREE.WebGLRenderTarget(384, 384, { samples: 4, type: THREE.HalfFloatType })
  private over = new THREE.Scene()
  private flat = new THREE.OrthographicCamera(0, 1, 0, 1, -1, 1)
  private glass: THREE.Mesh
  constructor(public host: HTMLElement, public ring: HTMLElement, public calm: boolean) {
    this.gl = new THREE.WebGLRenderer({ antialias: true })
    const r = this.gl
    r.setPixelRatio(Math.min(2, devicePixelRatio || 1))
    r.toneMapping = THREE.ACESFilmicToneMapping
    r.toneMappingExposure = 1.05
    r.shadowMap.enabled = true
    r.shadowMap.type = THREE.PCFShadowMap
    r.autoClear = false
    host.prepend(r.domElement)
    const pm = new THREE.PMREMGenerator(r)
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture
    pm.dispose()
    this.scene.background = new THREE.Color('#10161c')
    this.key = new THREE.SpotLight('#ffe6c2', 210, 34, 0.62, 0.55, 1.75)
    this.key.position.set(-3.4, 9.2, 5.2)
    this.key.target.position.set(0, 0.4, -0.4)
    this.key.castShadow = true
    this.key.shadow.mapSize.set(2048, 2048)
    this.key.shadow.bias = -0.0004
    this.key.shadow.normalBias = 0.012
    this.key.shadow.radius = 3
    this.fill = new THREE.HemisphereLight('#dfe9f2', '#2a3f58', 0.75)
    this.moon = new THREE.DirectionalLight('#8fb4e8', 0)
    this.moon.position.set(5, 5, 2)
    this.scene.add(this.key, this.key.target, this.fill, this.moon, this.back, this.marks)
    const top = mesh(new THREE.PlaneGeometry(34, 16).rotateX(-Math.PI / 2), lino(), 0, 0, WALL + 8)
    const wall = mesh(new THREE.PlaneGeometry(34, 9), tiles(), 0, 4.5, WALL)
    const trim = mesh(new THREE.BoxGeometry(34, 0.16, 0.12), steel('#8f999f', 0.4), 0, 0.08, WALL + 0.06)
    top.castShadow = wall.castShadow = false
    this.scene.add(top, wall, trim)
    this.glass = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshBasicMaterial({ map: this.rt.texture, side: THREE.DoubleSide, depthTest: false }))
    // the overlay camera counts pixels from the top, as the page does
    const uv = this.glass.geometry.getAttribute('uv')
    for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i))
    this.over.add(this.glass)
  }

  // ------------------------------------------------------------ time
  kick = () => {
    if (!this.raf) this.raf = requestAnimationFrame(this.loop)
  }
  private loop = (now: number) => {
    this.raf = 0
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016)
    let more = this.act?.tick(dt, now) ?? false
    if (this.go < 1) {
      this.go = this.calm ? 1 : Math.min(1, this.go + dt / 0.85)
      const k = this.go * this.go * (3 - 2 * this.go)
      this.cam.position.lerpVectors(this.from.p, this.to.p, k)
      this.look.lerpVectors(this.from.t, this.to.t, k)
      this.cam.lookAt(this.look)
      more = true
    }
    if (Math.abs(this.light - this.lit) > 0.003) {
      this.lit = lerp(this.lit, this.light, Math.min(1, dt * 9))
      more = true
    } else this.lit = this.light
    const k = this.lit
    this.key.intensity = 210 * k
    this.fill.intensity = lerp(0.1, 0.75, k)
    this.moon.intensity = lerp(0.5, 0, k)
    this.scene.environmentIntensity = lerp(0.045, 0.55, k)
    this.draw()
    this.last = more ? now : 0
    if (more) this.kick()
  }
  private draw(): void {
    const { gl, cam, lens } = this
    this.ring.hidden = !lens.on
    if (lens.on) {
      const R = lens.r
      this.ring.style.transform = `translate(${lens.x - R}px, ${lens.y - R}px)`
      const s = R / lens.z
      cam.setViewOffset(this.W, this.H, lens.x - s, lens.y - s, s * 2, s * 2)
      gl.setRenderTarget(this.rt)
      gl.clear()
      gl.render(this.scene, cam)
      gl.setRenderTarget(null)
      cam.clearViewOffset()
    }
    gl.clear()
    gl.render(this.scene, cam)
    if (lens.on) {
      this.glass.position.set(lens.x, lens.y, 0)
      this.glass.scale.setScalar(lens.r)
      gl.render(this.over, this.flat)
    }
  }

  // ------------------------------------------------------------ the camera
  fit = () => {
    const w = this.host.clientWidth, h = this.host.clientHeight
    if (!w || !h) return
    this.W = w
    this.H = h
    this.gl.setSize(w, h, false)
    this.cam.aspect = w / h
    this.cam.updateProjectionMatrix()
    this.flat.left = 0
    this.flat.right = w
    this.flat.top = 0
    this.flat.bottom = h
    this.flat.updateProjectionMatrix()
    this.lens.r = clamp(Math.min(w, h) * 0.14, 46, 100)
    this.lens.z = w > 700 ? 2.6 : 3.2
    this.ring.style.setProperty('--r', `${this.lens.r}px`)
    if (this.act) this.aim(this.act.frame, true)
  }
  aim(f: Frame, now = false): void {
    // the head of the page and its line of what to do take the top of the stage
    const head = clamp((this.W > 700 ? 104 : 74) / this.H, 0.08, 0.26)
    // and on a wide screen the names of the objects take the bottom
    const foot = this.W > 700 ? 76 / this.H : 0.01
    const dist = Math.max(f.h / (2 * T * (1 - head - foot)), f.w / (2 * T * this.cam.aspect))
    const t = V(...f.at)
    const p = V(Math.sin(f.yaw ?? 0) * Math.cos(f.pitch), Math.sin(f.pitch), Math.cos(f.yaw ?? 0) * Math.cos(f.pitch)).multiplyScalar(dist).add(t)
    const up = V(0, Math.cos(f.pitch), 0).multiplyScalar(dist * T * (head - foot))
    this.from.p.copy(this.cam.position)
    this.from.t.copy(this.look)
    this.to.p.copy(p).add(up)
    this.to.t.copy(t).add(up)
    if (now || this.calm) {
      this.cam.position.copy(this.to.p)
      this.look.copy(this.to.t)
      this.cam.lookAt(this.look)
      this.go = 1
    } else this.go = 0
    this.kick()
  }

  put(a: Act, now = false): void {
    this.clear()
    this.act = a
    this.scene.add(a.group)
    this.aim(a.frame, now)
  }
  clear(): void {
    if (!this.act) return
    this.act.stop?.()
    this.scene.remove(this.act.group)
    drop(this.act.group)
    this.act = null
    this.lens.on = false
  }
  lamp(on: boolean): void {
    this.light = on ? 1 : 0
    if (this.calm) this.lit = this.light
    this.kick()
  }

  // ------------------------------------------------------------ hand and space
  private ray = new THREE.Raycaster()
  private cast(h: { x: number; y: number }): THREE.Ray {
    this.cam.updateMatrixWorld()
    this.ray.setFromCamera(new THREE.Vector2((h.x / this.W) * 2 - 1, 1 - (h.y / this.H) * 2), this.cam)
    return this.ray.ray
  }
  /** Where the finger points on a level surface at this height. */
  level(h: { x: number; y: number }, y = 0): THREE.Vector3 {
    return this.cast(h).intersectPlane(new THREE.Plane(V(0, 1, 0), -y), V()) ?? V(0, y, 0)
  }
  /** Where it points on an upright surface at this depth. */
  upright(h: { x: number; y: number }, z = 0): THREE.Vector3 {
    return this.cast(h).intersectPlane(new THREE.Plane(V(0, 0, 1), -z), V()) ?? V(0, 0, z)
  }
  px(v: THREE.Vector3): { x: number; y: number } {
    this.cam.updateMatrixWorld()
    const q = v.clone().project(this.cam)
    return { x: ((q.x + 1) / 2) * this.W, y: ((1 - q.y) / 2) * this.H }
  }
  gap(h: { x: number; y: number }, v: THREE.Vector3): number {
    const q = this.px(v)
    return Math.hypot(q.x - h.x, q.y - h.y)
  }
  /** Pixels in one unit of the world, there. */
  unit(v: THREE.Vector3): number {
    return this.H / (2 * T * this.cam.position.distanceTo(v))
  }
  end(): void {
    cancelAnimationFrame(this.raf)
    this.raf = -1
    this.act?.stop?.()
    drop(this.scene)
    this.scene.environment?.dispose()
    this.rt.dispose()
    drop(this.over)
    this.gl.dispose()
    this.gl.forceContextLoss()
    this.gl.domElement.remove()
  }
}
