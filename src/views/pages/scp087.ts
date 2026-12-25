// SCP-087 (S11, J8, M11): a door, a lamp on a hook and a note. Three descents in the order of the
// exploration documents; what happened on each hangs by the door as a report. Where one of them met the face, the next
// one finds a mark: a cut wall, then a hole. From the third nobody comes back up: the face is on the way, and the stairs
// only go down. The fourth is a sheet of black bars. Then something knocks, until somebody lines the door with foam.
import './scp087.css'
import * as THREE from 'three'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { knock } from '../../data/traces'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { hush as shush, loop as around, sfx, voice } from '../../audio/samples'
import { CALLS, FELL, HELP, HERE, LAMP, T, TRIPS, type Call, type Log, type Mark, type Mode, type Trip } from './scp087-text'

type Logs = Partial<Record<Mode, Log>>
const logs = () => getNote<Logs>('087.trips', {})
const nextTrip = () => TRIPS.find((t) => !logs()[t.id])
/** Where the first two met the face, counted in landings. It is what the ones after them find. */
const marks = (): Record<Mark, number> => {
  const cut = Math.max(FELL + 2, Math.min(11, logs().one?.f ?? 8))
  return { cut, hole: Math.max(cut + 1, Math.min(13, logs().two?.f ?? 11)) }
}
const STEP = 0.18 // rise, metres
const TREAD = STEP / Math.tan((38 * Math.PI) / 180)
const N = 13
const RUN = N * TREAD
const FLIGHT = N * STEP
const TURN = 4 // a landing is worth four steps of walking
const PER = N + TURN

function concrete(): THREE.Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const g = c.getContext('2d')!
  g.fillStyle = '#8d9087'
  g.fillRect(0, 0, 512, 512)
  let r = 5
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 9000; i++) {
    const v = 90 + rnd() * 90
    g.fillStyle = `rgb(${v} ${v + 3} ${v - 6} / ${0.08 + rnd() * 0.2})`
    g.beginPath()
    g.arc(rnd() * 512, rnd() * 512, rnd() * rnd() * 14, 0, 7)
    g.fill()
  }
  for (let i = 0; i < 26; i++) {
    // water has been running down these walls
    const x = rnd() * 512
    const y = rnd() * 512
    const h = 200 + rnd() * 260
    const wd = 2 + rnd() * 20
    for (const o of [0, -512]) {
      // twice, so the stain carries on where the texture repeats
      const q = g.createLinearGradient(0, y + o, 0, y + o + h)
      q.addColorStop(0, 'rgb(34 38 32 / 0)')
      q.addColorStop(0.2, 'rgb(34 38 32 / 0.3)')
      q.addColorStop(1, 'rgb(34 38 32 / 0)')
      g.fillStyle = q
      g.fillRect(x, y + o, wd, h)
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  return t
}
function faceTexture(): THREE.Texture {
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const g = c.getContext('2d')!
  const q = g.createRadialGradient(122, 112, 8, 128, 128, 110)
  q.addColorStop(0, 'rgb(150 146 128 / 1)')
  q.addColorStop(0.55, 'rgb(92 88 74 / 0.95)')
  q.addColorStop(0.95, 'rgb(20 19 15 / 0)')
  g.fillStyle = q
  g.beginPath()
  g.ellipse(128, 128, 78, 112, 0, 0, 7)
  g.fill()
  for (const x of [98, 158]) {
    const d = g.createRadialGradient(x, 108, 3, x, 108, 30)
    d.addColorStop(0, 'rgb(12 11 8 / 1)')
    d.addColorStop(0.6, 'rgb(12 11 8 / 0.85)')
    d.addColorStop(1, 'rgb(12 11 8 / 0)')
    g.fillStyle = d
    g.fillRect(x - 30, 78, 60, 60)
    const e = g.createRadialGradient(x, 109, 2, x, 109, 13)
    e.addColorStop(0, 'rgb(226 222 202 / 1)')
    e.addColorStop(0.7, 'rgb(190 184 160 / 1)')
    e.addColorStop(1, 'rgb(120 112 90 / 0)')
    g.fillStyle = e
    g.fillRect(x - 14, 95, 28, 28)
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const c2 = (k: 'capNear' | 'capHeart' | 'capSob' | 'capLow' | 'capClick' | 'capKnock' | 'capHiss') => ({ en: T.en[k], 'pt-BR': T['pt-BR'][k] })
  const well = $('.st-well')
  const stage = $('.st-stage')
  const line = $('.st-line')
  const rad = $('.st-rad')
  const end = $('.st-end')
  const act = $<HTMLButtonElement>('.st-act')
  const lampB = $<HTMLButtonElement>('.st-lamp')
  const cv = $<HTMLCanvasElement>('canvas')
  const rest = [...main.children].filter((e) => e !== well) as HTMLElement[]

  let gl: THREE.WebGLRenderer | null = null
  try {
    gl = new THREE.WebGLRenderer({ canvas: cv, antialias: true })
  } catch {
    stage.classList.add('is-flat')
  }
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x020302)
  const fog = (scene.fog = new THREE.Fog(0x020302, 1.5, 5.4))
  const cam = new THREE.PerspectiveCamera(68, 1, 0.05, 20)
  const tex = concrete()
  const mat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 1.4, roughness: 0.92 })
  const edge = new THREE.MeshStandardMaterial({ map: tex, color: 0xc7c8bb, roughness: 0.8 })
  const wall = mat.clone()
  wall.side = THREE.DoubleSide
  const shaft = new THREE.Group()
  const step = new THREE.BoxGeometry(1.44, STEP * 1.6, TREAD * 1.25)
  const nose = new THREE.BoxGeometry(1.44, 0.025, 0.045)
  const count = 6 * N
  const steps = new THREE.InstancedMesh(step, mat, count)
  const noses = new THREE.InstancedMesh(nose, edge, count)
  const m = new THREE.Matrix4()
  // six flights: two above the pair you are in, two below. The shaft repeats every two flights.
  let k = 0
  const slab = new THREE.CylinderGeometry(1.5, 1.5, 0.2, 28, 1, false, 0, Math.PI)
  const drum = new THREE.CylinderGeometry(1.5, 1.5, FLIGHT, 28, 1, true, 0, Math.PI)
  for (let f = -2; f < 4; f++) {
    const even = f % 2 === 0
    const x = even ? 0.77 : -0.77
    for (let i = 0; i < N; i++) {
      const y = -f * FLIGHT - (i + 1) * STEP
      const z = even ? -(i + 0.5) * TREAD : -RUN + (i + 0.5) * TREAD
      m.makeTranslation(x, y - STEP * 0.8, z)
      steps.setMatrixAt(k, m)
      m.makeTranslation(x, y + 0.008, z + (even ? -TREAD * 0.5 : TREAD * 0.5))
      noses.setMatrixAt(k++, m)
    }
    const p = new THREE.Mesh(slab, mat)
    p.rotation.y = even ? Math.PI / 2 : -Math.PI / 2
    p.position.set(0, -(f + 1) * FLIGHT - 0.1, even ? -RUN : 0)
    const d = new THREE.Mesh(drum, wall)
    d.rotation.y = p.rotation.y
    d.position.set(0, -(f + 1) * FLIGHT + FLIGHT / 2, even ? -RUN : 0)
    shaft.add(p, d)
    const d2 = d.clone()
    d2.position.y -= FLIGHT
    shaft.add(d2)
  }
  const H = FLIGHT * 7
  const mid = -FLIGHT
  const uv = (g: THREE.PlaneGeometry) => {
    const a = g.attributes.uv
    for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * (RUN / 2.34), a.getY(i) * 7)
    return g
  }
  for (const x of [-1.49, 1.49]) {
    const w = new THREE.Mesh(uv(new THREE.PlaneGeometry(RUN, H)), wall)
    w.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2
    w.position.set(x, mid, -RUN / 2)
    shaft.add(w)
  }
  for (const x of [-0.05, 0.05]) {
    const w = new THREE.Mesh(uv(new THREE.PlaneGeometry(RUN, H)), mat)
    w.rotation.y = x < 0 ? -Math.PI / 2 : Math.PI / 2
    w.position.set(x, mid, -RUN / 2)
    shaft.add(w)
  }
  for (const z of [0, -RUN]) {
    const e = new THREE.Mesh(new THREE.BoxGeometry(0.1, H, 0.02), edge)
    e.position.set(0, mid, z)
    shaft.add(e)
  }
  shaft.add(steps, noses)
  scene.add(shaft)
  const lamp = new THREE.SpotLight(0xffe9c0, 9, 7, 0.62, 1, 1.25)
  const near2 = new THREE.PointLight(0xffdca0, 0.35, 3, 1.4)
  cam.add(lamp, near2, lamp.target)
  lamp.position.set(0.24, -0.18, 0)
  lamp.target.position.set(0, -0.5, -3)
  scene.add(cam)
  const face = new THREE.Sprite(new THREE.SpriteMaterial({ map: faceTexture(), transparent: true, opacity: 0, fog: false, depthWrite: false }))
  face.scale.set(0.5, 0.5, 1)
  scene.add(face)

  // what is down here
  const gash = new THREE.Shape()
  gash.moveTo(-0.27, -0.06)
  gash.quadraticCurveTo(0, 0.13, 0.27, 0.02)
  gash.quadraticCurveTo(0, 0.02, -0.27, -0.06)
  const cutM = new THREE.Mesh(new THREE.ShapeGeometry(gash, 20), new THREE.MeshStandardMaterial({ color: 0x050605, roughness: 0.08, metalness: 0.7 }))
  const blob = new THREE.Shape()
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2
    const q = 0.27 + Math.sin(a * 3 + 1) * 0.05 + Math.sin(a * 5) * 0.035 + Math.max(0, Math.sin(a * 2 - 0.6)) * 0.07
    if (i) blob.lineTo(Math.cos(a) * q, Math.sin(a) * q)
    else blob.moveTo(Math.cos(a) * q, Math.sin(a) * q)
  }
  const flatOn = (geo: THREE.BufferGeometry, mt: THREE.Material) => {
    const g = new THREE.Group()
    const p = new THREE.Mesh(geo, mt)
    p.rotation.x = -Math.PI / 2
    g.add(p)
    return g
  }
  const smear = flatOn(new THREE.ShapeGeometry(blob), new THREE.MeshStandardMaterial({ color: 0x40361a, roughness: 0.14, metalness: 0.1, transparent: true, opacity: 0.9 }))
  smear.scale.set(1.25, 1, 0.8)
  const hole = flatOn(new THREE.CircleGeometry(0.5, 30), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }))
  // very far down, it comes on for two seconds and goes out
  const glint = new THREE.Mesh(new THREE.CircleGeometry(0.022, 14), new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0, fog: false, depthWrite: false }))
  glint.rotation.x = -Math.PI / 2
  glint.position.set(0.06, 0.004, 0.05)
  hole.add(glint)
  // the concrete broke unevenly round it
  const lip = new THREE.Shape()
  const rim = new THREE.Path()
  for (let i = 0; i <= 48; i++) {
    const a = (i / 48) * Math.PI * 2
    const q = 0.555 + Math.sin(a * 7) * 0.02 + Math.sin(a * 11 + 2) * 0.016
    if (i) lip.lineTo(Math.cos(a) * q, Math.sin(a) * q)
    else lip.moveTo(Math.cos(a) * q, Math.sin(a) * q)
    if (i) rim.lineTo(Math.cos(a) * 0.49, Math.sin(a) * 0.49)
    else rim.moveTo(Math.cos(a) * 0.49, Math.sin(a) * 0.49)
  }
  lip.holes.push(rim)
  const lipM = new THREE.Mesh(new THREE.ShapeGeometry(lip), new THREE.MeshStandardMaterial({ color: 0xb9b8a4, roughness: 1 }))
  lipM.rotation.x = -Math.PI / 2
  lipM.position.y = 0.003
  hole.add(lipM)
  // the first step after the cut, smashed
  const rubble = new THREE.Group()
  const gap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.012, TREAD * 0.96), new THREE.MeshStandardMaterial({ color: 0x0b0c0a, roughness: 1 }))
  gap.position.set(0, 0.004, 0)
  rubble.add(gap)
  for (let i = 0; i < 26; i++) {
    const q = (n: number) => Math.abs(Math.sin((i + 1) * n) * 43758.5) % 1
    const c = new THREE.Mesh(new THREE.DodecahedronGeometry(0.022 + q(12.9) * 0.055, 0), i % 3 ? mat : edge)
    c.scale.set(1, 0.7, 1.2)
    c.rotation.set(q(3.1) * 6, q(7.7) * 6, 0)
    c.position.set((q(78.2) - 0.5) * 1.24, 0.02 + q(5.3) * 0.02, (q(41.7) - 0.4) * TREAD * 1.3)
    rubble.add(c)
  }
  const leds = new THREE.Group()
  const dot = new THREE.MeshBasicMaterial({ color: 0xc9ffd9, fog: false })
  const haze = new THREE.MeshBasicMaterial({ color: 0x8dffb4, transparent: true, opacity: 0.13, depthWrite: false })
  for (let f = -3; f < 4; f++) {
    const e = f % 2 === 0
    const one = new THREE.Group()
    one.userData.f = f
    for (const [r0, mt, o] of [[0.035, dot, 0], [0.17, haze, 0.01]] as const) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(r0, 18), mt)
      d.position.set(e ? -0.8 : 0.8, -(f + 1) * FLIGHT + 1.5, e ? -RUN - 1.2 + o : 1.2 - o)
      if (!e) d.rotation.y = Math.PI
      one.add(d)
    }
    leds.add(one)
  }
  scene.add(cutM, rubble, smear, hole, leds)
  cutM.visible = rubble.visible = smear.visible = hole.visible = leds.visible = false

  if (gl) {
    gl.toneMapping = THREE.ACESFilmicToneMapping
    gl.toneMappingExposure = 1.05
  }
  const size = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    if (!w || !h) return // the door is still shut
    gl?.setPixelRatio(Math.min(1.75, devicePixelRatio || 1))
    gl?.setSize(w, h, false)
    cam.aspect = w / h
    cam.fov = w < h ? 84 : 66
    cam.updateProjectionMatrix()
  }
  size()
  addEventListener('resize', size)
  // the programs are made while the door is still shut, so that opening it does not stop the page
  if (gl) void gl.compileAsync(scene, cam).catch(() => 0)

  /** Where the feet are after `u` steps, inside the repeating pair of flights. */
  const foot = (u: number) => {
    const f = Math.floor(u / PER)
    const q = u - f * PER
    const odd = f % 2 !== 0
    const y = -f * FLIGHT - Math.min(q, N) * STEP
    let x = 0.77
    let z = -Math.min(q, N) * TREAD
    let yaw = 0
    if (q > N) {
      const a = ((q - N) / TURN) * Math.PI
      x = 0.77 * Math.cos(a)
      z = -RUN - 0.8 * Math.sin(a)
      yaw = a
    }
    if (odd) {
      x = -x
      z = -RUN - z
      yaw += Math.PI
    }
    return { x, y, z, yaw, f, q }
  }
  // test switch: ?near=x shows the state to a script, ?near=dim starts with ten seconds of light
  const near = import.meta.env.DEV ? new URLSearchParams(location.search).get('near') : null
  let trip: Trip = TRIPS[0]
  let u = 0
  let seen = -1
  let stepAt = 0
  let idle = 0
  let inside = false
  let over = false
  let sobAt = 0
  let quiet = false
  let go = 0 // held or tapped: 1 down, -1 up
  let pend = 0 // steps still owed to the wheel or the finger
  let turn = 0 // 0 looks down the stairs, 1 looks up
  let way = 0 // the end the head was last sent to: a short tap still gets it there
  let light = LAMP
  let lit = true
  let done = false
  let deep = 0
  let since = 0
  let darkT = 0
  let meet = 9
  let met = false
  /** The third descent. 1: enough, go back up. 2: it is on the way up, and the stairs only go down. */
  let snare = 0
  let fledAt = 0
  let fled = 0
  let holeT = 0
  let own: Record<number, string> = {}
  let mark = marks()
  let spot = ''
  let half = false
  const lights = new Set<number>()
  let faceAt: number[] = []
  let facing = -1
  let offT = 0
  let warned = false
  let rushT = 0
  /** Seconds on the floor after a stumble. A button still held walks on by itself afterwards. */
  let down = 0
  let drain = 0
  let dip = 0 // a stumble: the eyes drop and come back
  let saidAt = 0
  let ups: number[] = []
  const speed = () => 5.6
  const say = (t: string) => {
    if (line.textContent === t) return
    line.textContent = t
    saidAt = performance.now()
    line.classList.remove('is-in')
    void line.offsetWidth
    line.classList.add('is-in')
  }
  const sob = () => {
    // far, muffled and always at the same volume, except for whoever is running down
    const near = snare === 2 ? Math.min(1, 0.25 + (u - fledAt) / PER / 5) : 0
    const loud = 1 + near * 2.6
    const p = Math.random() * 0.5 - 0.25
    const n = 2 + Math.floor(Math.random() * 3)
    cap(c2(near > 0.7 ? 'capNear' : 'capSob'))
    for (let i = 0; i < n; i++) {
      const f = 420 + Math.random() * 90 - i * 28
      note({ f, to: f * 0.72, type: 'triangle', dur: 0.36 + Math.random() * 0.2, vol: 0.022 * loud, at: i * 0.42, pan: p, attack: 0.09 })
      note({ f: f * 2.02, to: f * 1.5, dur: 0.3, vol: 0.006 * loud, at: i * 0.42, pan: p, attack: 0.09 })
      hush({ f: 1300 + near * 900, to: 800, q: 2, dur: 0.24, vol: 0.02 * loud, at: i * 0.42 + 0.3, pan: p, attack: 0.08 })
    }
  }
  // ---- the team, on the radio: clear by the door, and less of it gets through with every flight
  let calls: Call[] = []
  let radT = 0
  let trap: 'none' | 'told' | 'safe' = 'none'
  /** Broken floor still ahead, by landing. Stop first and nothing happens. */
  let traps: [Mark, number][] = []
  /** 1 by the door, 0 where nothing gets through. */
  const signal = () => Math.max(0, Math.min(1, 1.12 - u / PER / 12.5))
  /** The same words, with the ones that did not get through gone. */
  const broken = (t: string, sig: number) => {
    const lost = (1 - sig) * 0.86
    let o = ''
    t.split(' ').forEach((w, i, a) => {
      const h = Math.abs(Math.sin((i + 1) * 78.23 + a.length * 12.9) * 43758.5) % 1
      const gone = sig < 0.85 && h < lost
      if (!gone) o += `${o ? ' ' : ''}${w}`
      else if (!o.endsWith('…')) o += `${o ? ' ' : ''}…`
    })
    return o
  }
  const crackle = (sig: number, at = 0) => {
    const n = Math.round((1 - sig) * 5)
    for (let i = 0; i < n; i++) hush({ f: 1700 + Math.random() * 900, q: 0.8, dur: 0.08 + Math.random() * 0.2, vol: 0.03 + (1 - sig) * 0.03, at: at + i * 0.34 + Math.random() * 0.1, pan: 0.25 })
  }
  const call = (c: Call) => {
    const sig = signal()
    const id = ++radT
    const t = c.t[L]
    const heard = t ? broken(t, sig) : ''
    // under a certain depth, all that is left is the hiss
    const dead = !t || sig < 0.12
    rad.querySelector('span')!.textContent = dead ? s.noise : heard
    rad.style.setProperty('--sig', sig.toFixed(2))
    rad.classList.toggle('is-bad', sig < 0.6)
    rad.classList.add('is-on')
    sfx('botao', { vol: 0.12, rate: 1.5, pan: 0.25 })
    crackle(sig, 0.1)
    if (sig < 0.6) cap(c2('capHiss'), 0.25)
    const read = 2600 + (dead ? 0 : heard.length * 62)
    const off = (ms: number) => ctx.later(ms, () => {
      if (id !== radT) return
      rad.classList.remove('is-on')
      sfx('botao', { vol: 0.07, rate: 1.7, pan: 0.25 })
    })
    if (dead) return void off(read)
    void voice(`087.${c.k}`, { through: 'radio', vol: 0.35 + sig * 0.45, pan: 0.25 }).then((v) => {
      if (id !== radT || !inside) return v.stop()
      off(v.on ? Math.max(read, v.seconds * 1000 + 700) : read)
      // half way down the sentence the signal goes
      if (v.on && sig < 0.6) ctx.later(v.seconds * (0.35 + sig * 0.8) * 1000, () => {
        if (id !== radT) return
        shush()
        crackle(0)
      })
    })
  }
  /** The heart in the dark: fourteen minutes on the tape, a few seconds here. */
  const WAIT = 3.4
  const heart = () => {
    cap(c2('capHeart'))
    for (let i = 0; i < 9; i++) for (const o of [0, 0.11]) note({ f: 58, to: 40, dur: 0.12, vol: o ? 0.07 : 0.1, at: 0.3 + i * 0.34 + o, attack: 0.01 })
    hush({ f: 900, to: 300, q: 3, dur: 0.16, vol: 0.12, at: 3.1 })
  }
  let overT = 0
  const silence = () => {
    radT++
    rad.classList.remove('is-on')
    shush()
  }
  const paintLamp = () => {
    lampB.textContent = lit ? s.off : s.on
    lampB.setAttribute('aria-pressed', String(lit))
  }
  const flip = () => {
    if (!inside || over || light <= 0) return
    lit = !lit
    offT = darkT = 0
    sfx('botao', { vol: 0.3, rate: lit ? 1.1 : 0.9 })
    cap(c2('capClick'))
    if (!lit && facing < 0) say(s.dark)
    paintLamp()
  }

  // ---- in and out
  const enter = (id: Mode) => {
    trip = TRIPS.find((q) => q.id === id)!
    u = 0.4
    turn = way = 0
    done = met = half = quiet = false
    snare = fledAt = fled = holeT = 0
    light = near === 'dim' ? 10 : LAMP
    lit = true
    over = false
    overT = 0
    seen = -1
    deep = 1
    since = idle = pend = go = darkT = offT = 0
    warned = false
    spot = ''
    facing = -1
    lights.clear()
    mark = marks()
    // always past what the last one found; and a descent that is already on file ends where it ended
    const old = logs()[id]
    const past = old ? (old.m ?? Math.min(old.f, trip.meet[1])) : 0
    const drawn = trip.meet[0] + Math.floor(Math.random() * (trip.meet[1] - trip.meet[0] + 1))
    meet = Math.max(past || drawn, id === 'two' ? mark.cut + 1 : id === 'three' ? mark.hole + 1 : 0) - 1
    traps = id === 'two' ? [['cut', mark.cut]] : id === 'three' ? [['cut', mark.cut], ['hole', mark.hole]] : []
    own = { ...(s.own[id] as Record<number, string>) }
    for (const [k, n] of traps) own[n] = k === 'hole' ? s.hole : id === 'two' ? s.cut2 : s.cut3
    faceAt = []
    ups = Object.keys(s.ups[id]).map(Number).sort((a, b) => b - a)
    leds.visible = id === 'two'
    face.material.opacity = 0
    line.textContent = ''
    end.replaceChildren()
    end.hidden = true
    calls = CALLS[id].map((c) => ({ ...c, f: c.f === 'meet' ? meet + 1 : typeof c.f === 'string' ? mark[c.f] + (c.plus ?? 0) : c.f }))
    trap = 'none'
    inside = true
    root.classList.add('is-in')
    document.documentElement.style.overflow = 'hidden'
    rest.forEach((e) => (e.inert = true))
    well.hidden = false
    stage.classList.remove('is-cut')
    size()
    paintLamp()
    stage.focus({ preventScroll: true })
    sfx('chave', { vol: 0.25 })
    sfx('porta-pesada', { vol: 0.4, rate: 0.9, at: 0.35 })
    tube.set(0, 2)
    cancelAnimationFrame(raf)
    before = performance.now()
    raf = requestAnimationFrame(loop)
  }
  const leave = () => {
    // on this side of the door nothing moves: no loop
    inside = false
    cancelAnimationFrame(raf)
    silence()
    sfx('porta-metal', { vol: 0.3 })
    tube.set(0.07, 2)
    draft.set(0, 1.5)
    drops.set(0, 1.5)
    root.classList.remove('is-in')
    document.documentElement.style.overflow = ''
    rest.forEach((e) => (e.inert = false))
    well.hidden = true
    paintDoor()
    scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
    main.querySelector<HTMLElement>('.st-go, [data-trip]')?.focus({ preventScroll: true })
  }
  const paintDoor = () => {
    const ok = logs()
    const next = nextTrip()
    const foam = getNote('087.foam', false)
    $('.st-lead').textContent = next ? s.lead : foam ? s.padded : s.sealed
    const b = $<HTMLButtonElement>('.st-go')
    b.hidden = !next && foam
    b.dataset.trip = next?.id ?? ''
    b.textContent = next ? s.go : s.foam
    $('.st-door').classList.toggle('is-shut', !next)
    $('.st-door').classList.toggle('is-foam', !next && foam)
    $('.st-note').hidden = !next
    if (next) $('.st-note').innerHTML = `<b>${s.trip} ${next.n}</b> ${next.note[L]}`
    $('.st-reps').innerHTML = TRIPS.filter((t) => ok[t.id])
      .map((t) => `<li><b>${s.rep} ${t.n}</b>${s.told[t.id]({ ...ok[t.id]!, ...marks() }).map((x) => `<p>${x}</p>`).join('')}${next ? '' : `<button type="button" data-trip="${t.id}">${s.again}</button>`}</li>`)
      .join('') + (next ? '' : `<li><b>${s.rep} IV</b><p class="st-bars"><span class="sr-only">${s.bars}</span>${[92, 74, 97, 58].map((w) => `<i style="width:${w}%"></i>`).join('')}</p><p>${s.four}</p></li>`)
  }
  /** What comes back from the stairs is a sheet of paper. */
  const finish = (win: boolean) => {
    over = true
    go = pend = 0
    silence()
    sfx('papel', { vol: 0.25, at: 0.3 })
    const l: Log = { f: Math.max(deep, 1), l: lights.size, m: meet + 1 }
    const told = () => s.told[trip.id]({ ...l, ...mark })
    const last = win && !logs().three && trip.id === 'three'
    // the picture is cut; there is only the paper
    stage.classList.toggle('is-cut', trip.id === 'three' && win)
    if (win) {
      setNote('087.trips', { ...logs(), [trip.id]: l })
      if (last) knock()
      // out in the corridor again; from the third, only the end of the tape
      if (trip.id !== 'three') [0, 5, 9].forEach((k, i) => note({ f: 262 * 2 ** (k / 12), dur: 1.4, vol: 0.05, at: i * 0.22, type: 'triangle', attack: 0.05 }))
    } else note({ f: 60, to: 44, dur: 3, vol: 0.12, attack: 0.8 })
    const el = document.createElement('section')
    el.className = 'st-sheet'
    el.innerHTML = `<h2>${s.rep} ${trip.n}</h2>${(win ? told() : s.dead(Math.floor(u / PER) + 1)).map((x) => `<p>${x}</p>`).join('')}<button type="button">${win ? s.hang : s.retry}</button>`
    el.querySelector('button')!.addEventListener('click', leave)
    end.replaceChildren(el)
    end.hidden = false
    focusEnd(el)
  }

  /** What the button under the thumb does right now. */
  const chance = (f: number, q: number): 'led' | 'exit' | null => {
    if (over) return null
    if (u < 0.6 && turn > 0.5 && !done) return 'exit'
    if (trip.id === 'two' && !done && landing(f, q) >= 0) return 'led'
    return null
  }
  /** The landing within arm's reach that has no light yet, or -1. */
  const landing = (f: number, q: number) => (q > N - 2.2 && !lights.has(f) ? f : f > 0 && q < 1.6 && !lights.has(f - 1) ? f - 1 : -1)
  let can: ReturnType<typeof chance> = null
  act.addEventListener('click', () => {
    if (can === 'exit') return leave()
    if (!can) return
    const f = Math.floor(u / PER)
    lights.add(landing(f, u - f * PER))
    if (lights.size === 1) say(s.stuck)
    sfx('botao', { vol: 0.22, rate: 1.5 })
    stage.focus({ preventScroll: true })
  })

  // the corridor's tube on this side; on the other, air that moves and water inside the wall
  const tube = around('lampada', 0.07)
  const draft = around('vento', 0, { rate: 0.55 })
  const drops = around('goteira', 0, { rate: 0.7, pan: -0.3 })
  let raf = 0
  let before = performance.now()
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(0.1, (now - before) / 1000)
    before = now
    if (!inside) return
    const hold = !!root.querySelector('.mn-p:not([hidden])')
    const was = u
    if (!over && !hold) {
      since += dt
      // ---- walking: a held button, or what the wheel and the finger asked for
      down = Math.max(0, down - dt)
      // no lamp: feeling the way, better where somebody left a little light
      const max = down ? 0 : speed() * (lit ? 1 : lights.has(Math.floor(u / PER)) || lights.has(Math.floor(u / PER) - 1) ? 0.7 : 0.35) * dt
      const want = go ? go * max * (go < 0 ? 0.9 : 1) : Math.sign(pend) * Math.min(Math.abs(pend), max)
      if (!go) pend -= want
      else pend = 0
      // it is standing there: you may turn to it, you may not pass
      if (!(snare === 2 && want < 0)) u = Math.max(0, u + want)
      if (want) way = want < 0 ? 1 : 0
      if (want) turn += (way - turn) * (reduced ? 1 : Math.min(1, dt * 5))
      // you had begun to turn when you saw it: the head finishes the movement, whatever the hand does
      else if (snare === 2) turn += ((turn > 0.4 ? 1 : 0) - turn) * (reduced ? 1 : Math.min(1, dt * 5))
      else turn += (way - turn) * (reduced ? 1 : Math.min(1, dt * 5))
      if (u === 0 && was > 0) {
        go = pend = 0
        if (done) return finish(true)
        if (deep > 1) say(s.early)
      }
      // ---- the lamp
      // the dark drinks: slowly by the door, twice as fast at the tenth flight. It weighs on the way down already
      drain = (lit ? (done ? 1 : 0.38 + Math.min(14, u / PER) * 0.042) : 0.15) * (reduced ? 0.4 : 1)
      light -= dt * drain
      if (light < LAMP * 0.5 && !half) {
        half = true
        if (now - saidAt > 3400) say(s.half)
      }
      if (light < LAMP * 0.12 && !warned) {
        warned = true
        say(s.low)
      }
      if (light <= 0) {
        light = 0
        lit = false
        paintLamp()
        paintHud()
        return finish(snare === 2)
      }
      // thirteen, says the recording, on the way up as on the way down
      if (!lit && done && facing < 0 && u > PER && !lights.has(Math.floor(u / PER))) {
        darkT += dt
        if (darkT > 6) {
          darkT = -60
          say(s.grew)
        }
      }
    }
    const v = Math.abs(u - was) / Math.max(dt, 0.001)
    idle = v < 0.05 ? idle + dt : 0
    // ---- broken floor: stop first, or the lamp pays for it
    const at = traps[0]
    if (at && !done && !over && !hold) {
      const edge = at[1] * PER - TURN * 0.35
      if (trap === 'told' && idle > 0.25) trap = 'safe'
      if (was < edge && u >= edge) {
        const ok = trap === 'safe'
        trap = 'none'
        traps.shift()
        say(at[0] === 'cut' ? (ok ? s.safe7 : s.trip7) : ok ? s.safe9 : s.trip9)
        if (ok) sfx('passo-concreto', { vol: 0.25, rate: 0.8 })
        else {
          light = Math.max(6, light - LAMP * 0.11)
          rushT = 1.6
          dip = reduced ? 0 : 1
          down = 1.2
          pend = 0
          sfx('impacto', { vol: 0.25 })
          sfx('metal', { vol: 0.2, at: 0.12 })
        }
      }
    }
    if (Math.floor(u) !== Math.floor(was) && now > stepAt) {
      stepAt = now + 130
      sfx('passo-concreto', { vol: 0.24, rate: 0.95, pan: Math.floor(u) % 2 ? 0.12 : -0.12 })
      // the second pair of feet
      if (snare === 2) sfx('passo-concreto', { vol: 0.12, rate: 0.8, at: 0.24 })
    }
    const p = foot(u)
    const pair = Math.floor(p.f / 2)
    const base = pair * 2 * FLIGHT
    const bob = reduced ? 0 : Math.sin(u * Math.PI * 2) * 0.012
    dip = Math.max(0, dip - dt / 0.7)
    cam.position.set(p.x, p.y + base + 1.62 + bob - Math.sin(dip * Math.PI) * 0.34, p.z)
    cam.rotation.set(0, 0, 0, 'YXZ')
    cam.rotation.y = p.yaw + Math.PI * turn
    const lookDown = cam.aspect < 1 ? -0.52 : -0.6
    cam.rotation.x = lookDown + (0.2 - lookDown) * turn
    if (p.f !== seen) {
      const down = p.f > seen
      seen = p.f
      const n = p.f + 1
      if (!done && !over && down) {
        if (n > deep) deep = n
        record('scp-087', Math.max(n, 1))
        const here = snare ? '' : own[n]
        // what is on a landing is told on the way to it, not a flight early
        spot = here && n > 2 ? here : ''
        const l = here || (snare || n === meet + 1 ? '' : s.lines[n])
        if (!spot && l) say(l)
        if (snare === 1 && !(n % 2)) say(s.enough)
      }
      // how deep it is, in the air
      const k = Math.min(1, p.f / 12)
      draft.set(0.05 + k * 0.13, 3)
      drops.set(0.03 + k * 0.05, 3)
      const c = calls.find((q) => (done ? q.home === n : q.f === n))
      if (c && !over && (done ? !down : down)) {
        calls = calls.filter((q) => q !== c)
        // the thought comes first, the radio answers it
        ctx.later(done || own[n] === s.hole || own[n] === s.cut2 ? 150 : 1500, () => inside && !over && (done ? !!c.home : !met) && call(c))
      }
    }
    if (spot && !done && p.q > (traps[0]?.[1] === p.f + 1 ? 3 : 7.5)) {
      if (traps[0]?.[1] === p.f + 1) {
        trap = 'told'
        // the push of the last swipe does not carry anybody over the edge
        pend = Math.min(pend, 1.5)
      }
      say(spot)
      spot = ''
    }
    // what the climb tells you waits its turn, so nothing talks over the thing on the landing
    if (done && !over && facing < 0 && ups.length && p.f + 1 <= ups[0] && now - saidAt > 3400) {
      const n = ups.shift()!
      say(s.ups[trip.id][n])
    }
    // ---- things that stay where they were put
    const put = (o: THREE.Object3D, f: number, on: boolean, side: number, h: number, out: number, yaw: number) => {
      o.visible = on && Math.abs(f - p.f) < 3
      if (!o.visible) return
      const odd = f % 2 !== 0
      const z = -RUN - out
      o.position.set(odd ? -side : side, -(f + 1) * FLIGHT + base + h, odd ? -RUN - z : z)
      o.rotation.y = yaw + (odd ? Math.PI : 0)
    }
    put(cutM, mark.cut - 1, trip.id !== 'one', 0.62, 1, 1.3, -0.42)
    put(smear, FELL - 1, trip.id === 'three', 0.35, 0.012, 0.7, 0.4)
    put(hole, mark.hole - 1, trip.id === 'three', 0.42, 0.012, 0.86, 0)
    rubble.visible = cutM.visible
    if (rubble.visible) {
      // the first tread of the flight after the cut
      const e = mark.cut % 2 === 0
      rubble.position.set(e ? 0.77 : -0.77, -mark.cut * FLIGHT - STEP + base + 0.01, e ? -0.5 * TREAD : -RUN + 0.5 * TREAD)
      rubble.rotation.y = e ? Math.PI : 0
    }
    if (hole.visible && p.f === mark.hole - 1 && p.q > 9) holeT += dt
    ;(glint.material as THREE.MeshBasicMaterial).opacity = reduced ? 0 : Math.max(0, Math.min(1, (holeT - 1) * 4, (3.2 - holeT) * 4))
    if (leds.visible) leds.children.forEach((o) => (o.visible = lights.has(pair * 2 + (o.userData.f as number))))
    // ---- it stands on the landing below, and that is when the way back starts
    if (trip.id === 'three' && !over && !hold) {
      if (!snare && p.f === meet && p.q > 7) {
        snare = 1
        say(s.enough)
      }
      if (snare === 1 && turn > 0.45) {
        // it was there all along
        snare = 2
        fledAt = u
        go = pend = 0
        quiet = false
        silence()
        say(reduced ? s.calmBehind : s.behind)
        note({ f: 44, to: 39, dur: 3, vol: 0.12, attack: 1 })
        cap(c2('capLow'))
        const back = calls.find((q) => q.back)
        if (back) ctx.later(1700, () => inside && !over && call(back))
        ctx.later(4200, () => inside && !over && turn > 0.4 && say(s.only))
      }
      if (snare === 2) {
        const n = Math.floor((u - fledAt) / PER)
        if (n > fled) {
          fled = n
          const t = (s.flee as Record<number, string>)[n]
          if (t) say(t)
        }
        if (u - fledAt > 6 * PER) {
          // a step missed in the dark, and the picture ends where the recording does
          say(s.fall)
          sfx('impacto', { vol: 0.25 })
          sfx('metal', { vol: 0.2, at: 0.12 })
          over = true
          go = pend = 0
          dip = reduced ? 0 : 1
          lit = false
          paintLamp()
          silence()
          sob()
          ctx.later(reduced ? 1600 : 4200, () => inside && finish(true))
        }
      }
    }
    if (!over && !done && trip.id !== 'three' && p.f === meet && p.q > 1.6) {
      done = met = true
      // on the second climb it waits on the landing where the third descent will find something on the floor
      faceAt = trip.id === 'two' ? [FELL] : []
      say(reduced ? s.wait : s.face)
      note({ f: 46, to: 41, dur: 3.4, vol: 0.12, attack: 0.9 })
      cap(c2('capLow'))
      ctx.later(3600, () => inside && !over && turn < 0.5 && say(s.climb))
      silence()
      const back = calls.find((q) => q.back)
      if (back) ctx.later(1700, () => inside && !over && call(back))
    }
    if (met && !over && (turn > 0.4 || p.f !== meet || p.q > 9.4)) met = false
    face.material.depthTest = snare !== 2
    if (snare === 2) {
      // always on the way up, a little closer each time; it only comes in as you turn. In the end, over the lens
      const a = p.yaw + Math.PI * (over ? turn : 1)
      const far = over ? 0.72 : Math.max(0.85, 1.35 - fled * 0.09)
      face.position.set(cam.position.x - Math.sin(a) * far, cam.position.y + (over ? 0.02 : 0.24), cam.position.z - Math.cos(a) * far)
      if (over) cam.rotation.x += (0.03 - cam.rotation.x) * Math.min(1, overT / 1.6)
      const to = reduced ? 0 : over ? Math.min(0.9, Math.max(0, overT - 1.4) * 0.5) : turn > 0.4 ? 0.92 : 0
      face.material.opacity += (to - face.material.opacity) * (1 - Math.exp(-dt * 2.4))
      if (over) overT += dt
    } else if (met && !over) {
      const e = foot((meet + 1) * PER - TURN / 2)
      face.position.set(e.x, e.y + base + 1.5, e.z + (meet % 2 ? 0.3 : -0.3))
      face.material.opacity += ((reduced ? 0 : 0.92) - face.material.opacity) * (1 - Math.exp(-dt * 1.6))
    } else if (!over) {
      if (facing < 0 && done && faceAt.includes(p.f) && p.q < 12) {
        facing = p.f
        offT = 0
        say(reduced ? s.calmAhead : s.ahead)
        note({ f: 46, to: 41, dur: 3.4, vol: 0.12, attack: 0.9 })
        cap(c2('capLow'))
      }
      let see = 0
      if (facing >= 0) {
        const e = foot(facing * PER - TURN / 2)
        face.position.set(e.x, e.y + base + 1.5, e.z)
        see = reduced ? 0 : 0.9
        if (!lit && !hold) {
          if (!offT) heart()
          offT += dt
        } else offT = 0
        const passed = p.f < facing || (p.f === facing && p.q < 1.4)
        if (offT > WAIT || passed) {
          faceAt = faceAt.filter((q) => q !== facing)
          facing = -1
          see = 0
          darkT = 0
          if (passed && offT < WAIT) {
            light = Math.max(4, light - LAMP * 0.14)
            rushT = 1.4
            say(s.past)
          } else say(s.gone)
        }
      }
      face.material.opacity += (see - face.material.opacity) * (1 - Math.exp(-dt * (see ? 1.4 : 7)))
    } else face.material.opacity *= 0.9
    if (!over && idle > 7 && (p.f > 7 || snare === 2) && facing < 0) {
      if (!quiet) say(snare === 2 ? s.other : s.still)
      quiet = true
    } else if (idle < 0.2) quiet = false
    // it starts at the first landing, and stops for whoever is on the last flight, on the way out
    if (now > sobAt && !over && (done ? p.f > 0 : u > N)) {
      sobAt = now + (3800 + Math.random() * 3600) * (snare === 2 ? 0.55 : 1)
      sob()
    }
    const next = chance(p.f, p.q)
    if (next !== can) {
      can = next
      act.hidden = !can
      if (can) act.textContent = can === 'led' ? s.led : s.exit
    }
    rushT = Math.max(0, rushT - dt)
    // close to the landing wall the beam would burn out
    const wall = turn < 0.5 ? (p.q > N ? 1 : (p.q - 7) / 6) : p.q < 2 || p.q > N ? 1 : (6 - p.q) / 6
    const deepK = Math.min(1, u / PER / 13)
    const power = Math.min(1, 0.35 + (light / LAMP) * 1.25) * (rushT > 0 ? 0.45 : 1) * (1 - deepK * 0.2)
    fog.far = 5.4 - deepK * 0.7
    const aim = lit && light > 0 ? (9 - 5.5 * Math.max(0, Math.min(1, wall))) * power * (reduced ? 1 : 0.94 + Math.sin(now / 900) * 0.03 + Math.sin(now / 137) * 0.012) : 0
    lamp.intensity += (aim - lamp.intensity) * Math.min(1, dt * 9)
    near2.intensity += ((lit && light > 0 ? 0.35 * power : 0.045) - near2.intensity) * Math.min(1, dt * 9)
    // a face nobody can see yet is not worth a drawing
    face.visible = face.material.opacity > 0.002
    gl?.render(scene, cam)
    paintHud()
  }
  let hud = 2
  const paintHud = () => {
    if (hud === go) return
    hud = go
    downB.classList.toggle('is-on', go > 0)
    upB.classList.toggle('is-on', go < 0)
  }

  // ---- hands
  const downB = $<HTMLButtonElement>('.st-dn')
  const upB = $<HTMLButtonElement>('.st-up')
  for (const [b, d] of [[downB, 1], [upB, -1]] as const) {
    let t0 = 0
    let had = false
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return
      b.setPointerCapture(e.pointerId)
      had = go === d
      go = d
      t0 = performance.now()
    })
    // a short tap keeps you walking, a second one stops; a long press walks while it lasts
    const up = () => {
      if (!t0) return
      if (performance.now() - t0 > 320 || had) go = 0
      t0 = 0
    }
    b.addEventListener('pointerup', up)
    b.addEventListener('pointercancel', up)
    b.addEventListener('contextmenu', (e) => e.preventDefault())
    b.addEventListener('click', (e) => {
      if (e.detail === 0) go = go === d ? 0 : d // from the keyboard
    })
  }
  lampB.addEventListener('click', flip)
  const wheel = (e: WheelEvent) => {
    if ((e.target as HTMLElement).closest('.mn-p, .st-end')) return
    e.preventDefault()
    go = 0
    pend = Math.max(-9, Math.min(9, pend + (e.deltaMode ? e.deltaY * 30 : e.deltaY) / 45))
  }
  root.addEventListener('wheel', (e) => inside && wheel(e), { passive: false })
  let ty: number | null = null
  stage.addEventListener('touchstart', (e) => (ty = e.touches[0].clientY), { passive: true })
  stage.addEventListener('touchmove', (e) => {
    e.preventDefault()
    const y = e.touches[0].clientY
    if (ty !== null) {
      go = 0
      pend = Math.max(-14, Math.min(14, pend + (ty - y) / 22))
    }
    ty = y
  }, { passive: false })
  const WALK: Record<string, number> = { ArrowDown: 1, KeyS: 1, PageDown: 1, ArrowUp: -1, KeyW: -1, PageUp: -1 }
  const key = (e: KeyboardEvent) => {
    if (!inside || over || e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest?.('input, dialog, .mn-p')) return
    const d = WALK[e.code]
    if (d) {
      e.preventDefault()
      if (e.type === 'keyup') go = go === d ? 0 : go
      else go = d
    } else if (e.type === 'keydown' && e.code === 'KeyL' && !e.repeat) flip()
  }
  const blur = () => (go = 0)
  addEventListener('keydown', key)
  addEventListener('keyup', key)
  addEventListener('blur', blur)
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-trip]')
    if (b?.dataset.trip) return enter(b.dataset.trip as Mode)
    if ((e.target as HTMLElement).closest('.st-go')) pad()
  })
  // on this side of the door, after the last descent: a knock every second or two, until there is foam in the way
  const knocks = () => {
    if (!inside && !nextTrip() && !getNote('087.foam', false) && !document.hidden) {
      for (let i = 0, at = 0; i < 5; i++, at += 1 + Math.random()) sfx('batida-porta', { vol: 0.22, rate: 0.85, at })
      cap(c2('capKnock'))
    }
    ctx.later(12_000, knocks)
  }
  const pad = () => {
    setNote('087.foam', true)
    setNote('trace.087', 0) // nor anywhere else on the site
    sfx('tecido', { vol: 0.4 })
    // one more, already far away
    sfx('batida-porta', { vol: 0.06, rate: 0.6, at: 1.2 })
    paintDoor()
    main.querySelector<HTMLElement>('[data-trip]:not(.st-go)')?.focus({ preventScroll: true })
  }
  ctx.later(2000, knocks)
  const help = [
    stuck(() => ($('.st-tip').textContent = s.idle), { when: () => !inside && !!nextTrip() && scrollY < 200 }),
    stuck(() => call(HELP), { after: 9, when: () => inside && !over && u < 2 && !done }),
  ]
  ctx.onEnd(() => help.forEach((h) => h.stop()))
  ctx.onEnd(() => (shush(), [tube, draft, drops].forEach((l) => l.stop())))
  paintDoor()
  if (near) Object.assign(stage, { game: () => ({ u, f: Math.floor(u / PER) + 1, q: u % PER, light, lit, done, facing, meet: meet + 1, snare, fled, mark, traps: traps.length, turn, lights: lights.size, over, can, inside, drain, sig: signal(), trap, radio: rad.classList.contains('is-on') ? rad.textContent : '' }) })
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    document.documentElement.style.overflow = ''
    root.classList.remove('is-in')
    removeEventListener('resize', size)
    removeEventListener('keydown', key)
    removeEventListener('keyup', key)
    removeEventListener('blur', blur)
    scene.traverse((o) => {
      const q = o as THREE.Mesh
      q.geometry?.dispose()
      ;(q.material as THREE.Material | undefined)?.dispose?.()
    })
    ;[tex, face.material.map!].forEach((q) => q.dispose())
    gl?.dispose()
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '087',
    body: (L) => {
      const s = T[L]
      return `<section class="st-door" aria-labelledby="st-h"><div class="st-t"><h1 id="st-h">SCP-087</h1><p class="st-lead">${s.lead}</p><button type="button" class="st-go">${s.go}</button><p class="st-tip" role="status"></p></div>
        <div class="st-hook"><svg viewBox="0 0 110 190" aria-hidden="true"><path d="M40 0h20v12H50v14h-5V12h-5z" fill="#3b4440"/><path d="M48 22c-16 26 20 30 6 56" fill="none" stroke="#2b322e" stroke-width="4"/><path d="M26 76h52v64H26z" fill="#c9a23a"/><path d="M54 76h24v64H54z" fill="#a8842a"/><path d="M26 140h52l12 30H14z" fill="#2b322e"/><path d="M14 170h76v9H14z" fill="#fff2c4"/><path d="M43 94h18v24H43z" fill="#1b201d"/></svg><p class="st-note"></p></div>
        <svg class="st-d" viewBox="0 0 420 760" aria-hidden="true"><path d="M0 0h420v760H0z" fill="#5d655c"/><path d="M34 34h352v726H34z" fill="#1c211c"/><path d="M34 34h352v726H34z" fill="url(#st-g)"/><path d="M50 50h304v710H50z" fill="#7f8c7e"/><path d="M50 50h304v14H50zM50 50h12v710H50z" fill="#99a697"/><path d="M50 620h304v104H50z" fill="#66715f"/><path d="M112 172h180v74H112z" fill="#e9e4d2"/><text x="202" y="219" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="${L === 'en' ? 28 : 25}" fill="#22261f">${L === 'en' ? 'JANITOR' : 'ZELADORIA'}</text><path d="M306 396h26v86h-26z" fill="#c9c6b4"/><circle cx="319" cy="414" r="9" fill="#33382f"/><path d="M262 436h60v11h-60z" fill="#d9d6c4"/><path d="M354 50h32v710h-32z" fill="#040604"/><g class="st-foam"><path d="M352 50h34v710h-34z" fill="#b9ab7c"/><path d="M356 50${'q18 9 0 18t0 18'.repeat(19)}V760h-6V50z" fill="#e2d6a6"/></g><defs><linearGradient id="st-g" x1="0" x2="1"><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000"/></linearGradient></defs></svg>
        <ul class="st-reps"></ul></section>
      <section class="st-well" hidden><div class="st-stage" tabindex="-1" role="img" aria-label="${s.aria}"><canvas></canvas></div>
        <div class="st-hud"><p class="st-rad" role="status" aria-label="${s.team}"><svg viewBox="0 0 26 40" width="22" height="34" aria-hidden="true"><path d="M5 0h4v12H5z"/><path d="M2 11h22v29H2z"/><path d="M6 16h14v5H6zM6 24h14v2H6zM6 28h14v2H6zM6 32h14v2H6z" fill="#10130f"/></svg><span></span></p>
          <p class="st-line" role="status"></p>
          <div class="st-ctl"><button type="button" class="st-act" hidden></button><button type="button" class="st-dn">${s.down}</button><button type="button" class="st-up">${s.up}</button><button type="button" class="st-lamp"></button><a href="#/">${s.out}</a></div></div>
        <div class="st-end" hidden></div></section>`
    },
    mount,
    scene: (c, out, noise) => {
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 160
      g.gain.value = 0.14
      n.connect(f).connect(g).connect(out)
      const o = c.createOscillator()
      const v = c.createGain()
      o.frequency.value = 38
      v.gain.value = 0.1
      o.connect(v).connect(out)
      n.start()
      o.start()
      return { nodes: [n, o] }
    },
    file: {
      about: [
        { en: 'An unlit staircase behind a door on a university campus. Thirteen steps at 38 degrees, a semicircular landing, a turn, and again.', 'pt-BR': 'Uma escada sem luz atrás de uma porta, num campus universitário. Treze degraus a 38 graus, um patamar em meia-lua, uma volta, e tudo de novo.' },
        { en: 'What sounds like a child pleads for help from about 200 metres below. Nobody who went down got any closer. The deepest visit went far past the building and the ground it stands on.', 'pt-BR': 'O que parece ser uma criança pede socorro, uns 200 metros abaixo. Ninguém que desceu chegou mais perto. A descida mais longa passou muito do prédio e do chão embaixo dele.' },
        { en: 'All four explorers met a face with no pupils, nostrils or mouth. It is not the one crying.', 'pt-BR': 'As quatro pessoas que exploraram a escada encontraram um rosto sem pupilas, narinas ou boca. Não é ele que chora.' },
      ],
      contain: [
        { en: 'A reinforced steel door, made to look like a janitor’s closet. Its lock only opens with the right voltage and the key turned the wrong way.', 'pt-BR': 'Uma porta de aço reforçado, com cara de armário de limpeza. A fechadura só abre com a voltagem certa e a chave girada ao contrário.' },
        { en: 'After the fourth exploration, nobody goes in. People heard knocking from the inside, so the door was padded with six centimetres of foam.', 'pt-BR': 'Depois da quarta exploração, ninguém entra. Ouviram batidas vindas de dentro, e a porta ganhou seis centímetros de espuma.' },
      ],
    },
    ours: { en: 'The staircase you walk, the lamp that runs out in two minutes, the lines and the sounds are SCPVerse creations, and so are the radio that fails with depth (in the file the team hears everything until the third descent goes silent) and lining the door yourself. The three descents follow exploration documents I, II and III, much shortened: in the file the lamp lasted about a day, and the face, the cut and the hole were on the 51st and 89th landings. The fourth document is all blacked out there too.', 'pt-BR': 'A escada que você desce, a lâmpada que acaba em dois minutos, as frases e os sons são criação do SCPVerse. O rádio que falha com a profundidade também (na ficha, a equipe ouve tudo até a terceira descida ficar muda), e forrar a porta com as próprias mãos. As três descidas seguem os documentos de exploração I, II e III, bem encurtados: na ficha, a lâmpada durava cerca de um dia, e o rosto, o corte e o buraco ficavam nos patamares 51 e 89. O quarto documento também está todo coberto lá.' },
  })
}
