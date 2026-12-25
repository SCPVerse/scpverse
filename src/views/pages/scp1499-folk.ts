// SCP-1499, whoever lives over there: tall, black, with too many eyes and mouths, and each with something grown on that no
// other one has. They never harm anybody. When one of them sees the visitor, it is the one that backs away.
import * as THREE from 'three'
import { floorAt, FOG, PLAN, type Eye, type Land } from './scp1499-land'

type V3 = [number, number, number]
/** What has grown on this one: coils at the head, a block at the hand, a hump, a disc, a thorn, a block on a rod. */
export const KINDS = 6
const near = (a: number, b: number, k: number, dt: number) => b + (a - b) * Math.exp(-k * dt)
const turnTo = (a: number, b: number, k: number, dt: number) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * (1 - Math.exp(-k * dt)) }
const rnd = (i: number) => { const v = Math.sin(i * 91.3 + 17.7) * 43758.5453; return v - Math.floor(v) }

/** One body, looking along +z. part: 0 trunk, 1 and 2 legs, 3 and 4 arms, 5 head. kind: 0 skin, 1 eye, 2 mouth. */
function body(kind: number): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], part: number[] = [], sort: number[] = [], mid: number[] = []
  const put = (g: THREE.BufferGeometry, p: number, k = 0, c?: V3) => {
    const q = g.index ? g.toNonIndexed() : g
    q.computeVertexNormals()
    const a = q.getAttribute('position'), b = q.getAttribute('normal')
    for (let i = 0; i < a.count; i++) {
      const v: V3 = [a.getX(i), a.getY(i), a.getZ(i)]
      pos.push(...v); nor.push(b.getX(i), b.getY(i), b.getZ(i)); part.push(p); sort.push(k); mid.push(...(c ?? v))
    }
    q.dispose(); g.dispose()
  }
  /** A limb from a to b. */
  const limb = (a: V3, b: V3, r0: number, r1: number, p: number, n = 7, flat = 1) => {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b)
    const l = A.distanceTo(B)
    const g = new THREE.CylinderGeometry(r1, r0, l, n, 2, false)
    g.scale(1, 1, flat)
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()))
    const m = A.add(B).multiplyScalar(0.5)
    g.translate(m.x, m.y, m.z)
    put(g, p)
  }
  const ball = (c: V3, r: V3, p: number, d = 1) => { const g = new THREE.IcosahedronGeometry(1, d); g.scale(...r); g.translate(...c); put(g, p) }
  const eye = (c: V3, r: number, p: number) => { const g = new THREE.SphereGeometry(r, 7, 5); g.translate(...c); put(g, p, 1, c) }
  const mouth = (c: V3, w: number, p: number, a = 0) => { const g = new THREE.SphereGeometry(1, 8, 5); g.scale(w, w * 0.42, 0.03); g.rotateZ(a); g.translate(...c); put(g, p, 2, c) }
  const wide = kind === 4 ? 1.12 : 1
  // trunk, bent a little forward
  limb([0, 1.38, 0], [0, 1.95, 0.05], 0.2, 0.25, 0, 8, 0.72)
  limb([0, 1.92, 0.05], [0, 2.42, 0.02], 0.25, 0.15, 0, 8, 0.72)
  ball([0, 2.33, 0.02], [0.37 * wide, 0.12, 0.17], 0)
  ball([0, 1.42, 0], [0.23, 0.2, 0.18], 0)
  // neck and head: too long
  limb([0, 2.38, 0.02], [0, 2.72, 0.1], 0.085, 0.06, 5, 6)
  ball([0, 2.88, 0.12], [0.135, 0.215, 0.165], 5, 2)
  for (const s of [-1, 1]) {
    const leg = s < 0 ? 1 : 2, arm = s < 0 ? 3 : 4
    limb([0.13 * s, 1.42, 0], [0.15 * s, 0.74, 0.05], 0.125, 0.075, leg)
    limb([0.15 * s, 0.76, 0.05], [0.15 * s, 0.05, -0.02], 0.08, 0.05, leg)
    ball([0.15 * s, 0.05, 0.08], [0.07, 0.05, 0.19], leg)
    limb([0.36 * s * wide, 2.33, 0], [0.43 * s, 1.68, -0.04], 0.082, 0.055, arm)
    limb([0.43 * s, 1.7, -0.04], [0.42 * s, 1.02, 0.08], 0.058, 0.04, arm)
    // four fingers
    for (let f = 0; f < 4; f++) limb([0.42 * s + (f - 1.5) * 0.025, 1.04, 0.08], [0.42 * s + (f - 1.5) * 0.05, 0.78 - (f % 3) * 0.03, 0.13], 0.017, 0.008, arm, 4)
  }
  // what only this one has
  if (kind === 0) { const g = new THREE.TorusGeometry(0.21, 0.035, 6, 14, Math.PI); g.translate(0, 2.92, 0.12); put(g, 5); ball([-0.2, 2.86, 0.12], [0.07, 0.11, 0.1], 5); ball([0.2, 2.86, 0.12], [0.07, 0.11, 0.1], 5) }
  if (kind === 1) { const g = new THREE.BoxGeometry(0.2, 0.56, 0.74); g.translate(0.44, 0.55, 0.1); put(g, 4); limb([0.44, 0.84, -0.12], [0.44, 0.92, 0.1], 0.03, 0.03, 4, 5); limb([0.44, 0.92, 0.1], [0.44, 0.84, 0.32], 0.03, 0.03, 4, 5) }
  if (kind === 2) { ball([0, 2.02, -0.28], [0.29, 0.42, 0.23], 0); ball([0.02, 1.72, -0.33], [0.2, 0.15, 0.15], 0); limb([-0.2, 2.36, -0.1], [-0.17, 1.8, 0.2], 0.035, 0.035, 0, 5); limb([0.2, 2.36, -0.1], [0.17, 1.8, 0.2], 0.035, 0.035, 0, 5) }
  if (kind === 3) { const g = new THREE.CylinderGeometry(0.36, 0.38, 0.045, 14); g.translate(0, 3.0, 0.1); put(g, 5); const u = new THREE.CylinderGeometry(0.15, 0.19, 0.2, 10); u.translate(0, 3.1, 0.1); put(u, 5) }
  if (kind === 4) { limb([0, 1.85, 0], [0, 0.72, -0.02], 0.27, 0.4, 0, 9, 0.8); limb([-0.42, 1.12, 0.1], [-0.5, 0.02, 0.36], 0.03, 0.012, 3, 5); limb([-0.42, 1.1, 0.1], [-0.47, 0.42, 0.26], 0.075, 0.03, 3, 6) }
  if (kind === 5) { const g = new THREE.BoxGeometry(0.44, 0.7, 0.28); g.rotateX(-0.5); g.translate(0.4, 0.44, -0.62); put(g, 0); limb([0.4, 0.72, -0.46], [0.42, 1.12, -0.06], 0.022, 0.022, 0, 4) }
  // eyes, in no order, and mouths where there should be none
  for (const [c, r, p] of [
    [[-0.055, 2.93, 0.275], 0.032, 5], [[0.06, 2.9, 0.275], 0.027, 5], [[0.0, 3.0, 0.262], 0.02, 5], [[0.085, 2.99, 0.235], 0.017, 5], [[-0.1, 2.83, 0.24], 0.018, 5],
    [[-0.13, 2.27, 0.17], 0.034, 0], [[0.09, 2.18, 0.2], 0.026, 0], [[0.19, 2.3, 0.15], 0.018, 0], [[-0.05, 1.98, 0.225], 0.038, 0], [[0.13, 1.88, 0.205], 0.022, 0], [[-0.15, 1.74, 0.17], 0.026, 0], [[0.04, 1.6, 0.185], 0.019, 0],
    [[-0.42, 1.95, 0.05], 0.026, 3], [[-0.44, 1.45, 0.06], 0.02, 3], [[0.41, 2.08, 0.07], 0.022, 4], [[0.44, 1.6, 0.045], 0.026, 4],
    [[-0.14, 1.12, 0.13], 0.027, 1], [[0.14, 0.95, 0.125], 0.022, 2], [[0.16, 0.5, 0.09], 0.017, 2],
  ] as [V3, number, number][]) eye(c, r, p)
  mouth([0, 2.76, 0.265], 0.06, 5); mouth([-0.06, 2.1, 0.212], 0.095, 0, 0.25); mouth([0.07, 1.72, 0.205], 0.08, 0, -0.35); mouth([-0.13, 1.26, 0.135], 0.045, 1); mouth([0.42, 1.8, 0.055], 0.038, 4, 1.4); mouth([-0.1, 1.87, 0.21], 0.05, 0, 1)
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3))
  g.setAttribute('mid', new THREE.Float32BufferAttribute(mid, 3))
  g.setAttribute('part', new THREE.Float32BufferAttribute(part, 1))
  g.setAttribute('sort', new THREE.Float32BufferAttribute(sort, 1))
  return g
}

const VERT = `attribute vec3 mid; attribute float part; attribute float sort;
uniform float ph, amp, eyes, mouths, point, head, nod, fear;
varying vec3 vN; varying float vS; varying float vD; varying float vY;
void rx(inout vec3 p, inout vec3 n, vec3 o, float a){ float c = cos(a), s = sin(a); p -= o; p.yz = vec2(c*p.y - s*p.z, s*p.y + c*p.z); p += o; n.yz = vec2(c*n.y - s*n.z, s*n.y + c*n.z); }
void main(){
  vec3 p = position, n = normal;
  if (sort > .5 && sort < 1.5) p = mix(mid, p, eyes);
  if (sort > 1.5) p.y = mid.y + (p.y - mid.y) * (.18 + mouths * 1.5);
  if (part > .5 && part < 2.5) {
    float s = sin(ph + (part > 1.5 ? 3.1416 : 0.)) * amp;
    float b = max(0., cos(ph + (part > 1.5 ? 3.1416 : 0.))) * amp;
    if (p.y < .78) rx(p, n, vec3(0., .75, .05), b * 1.1);
    rx(p, n, vec3(0., 1.4, 0.), -s);
  } else if (part > 2.5 && part < 4.5) {
    float s = sin(ph + (part < 3.5 ? 3.1416 : 0.)) * amp * .7;
    if (p.y < 1.72) rx(p, n, vec3(0., 1.69, -.04), -.12 - fear * 1.5);
    float up = part > 3.5 ? point : 0.;
    rx(p, n, vec3(0., 2.33, 0.), -s - fear * .55 - up * 1.5);
  } else if (part > 4.5) {
    rx(p, n, vec3(0., 2.4, .02), nod);
    float c = cos(head), s = sin(head); p.xz = vec2(c*p.x + s*(p.z - .02), -s*p.x + c*(p.z - .02)) + vec2(0., .02); n.xz = vec2(c*n.x + s*n.z, -s*n.x + c*n.z);
  }
  p.y += abs(sin(ph)) * amp * .05;
  vN = normalize((modelMatrix * vec4(n, 0.)).xyz); vS = sort; vY = position.y;
  vec4 m = modelViewMatrix * vec4(p, 1.); vD = length(m.xyz); gl_Position = projectionMatrix * m;
}`
const FRAG = `precision highp float; varying vec3 vN; varying float vS; varying float vD; varying float vY; uniform float glow, fade; ${FOG}
void main(){
  float up = .5 + .5 * vN.y;
  vec3 c = mix(vec3(.028,.03,.026), vec3(.085,.087,.072), up * up * .8 + .12 * abs(vN.x));
  c += vec3(.5,.46,.32) * glow * max(0., -vN.z * .8 + .2) * .5;
  float d = vD;
  if (vS > .5 && vS < 1.5) { c = vec3(.93,.92,.74); d *= .55; }
  if (vS > 1.5) c = vec3(.42,.4,.31);
  gl_FragColor = vec4(mix(fogged(c, d), vec3(.03), fade), 1.);
}`

export type Mood = 'walk' | 'hush' | 'turn' | 'back' | 'away' | 'stand'
export interface One {
  x: number; y: number; dir: number; kind: number
  mood: Mood; t: number; path: [number, number][]; at: number; v: number
  ph: number; amp: number; eyes: number; mouth: number; head: number; point: number; fear: number
  /** Out of the picture for now. */
  gone: boolean
  seen: boolean
  group: 'street' | 'stair' | 'two' | 'four' | 'hall'
  m: THREE.Mesh
  u: Record<string, { value: number }>
  /** height of this one */
  s: number
}
export interface Folk {
  readonly all: One[]
  /** How loud the throats near the visitor are, 0..1, and from which side. */
  throats: { v: number; pan: number }[]
  step(dt: number, e: Eye | null): void
  /** The one that is about to turn, or turning, close enough to matter. */
  readonly watch: One | null
  /** Still pictures: put everybody somewhere for this frame. */
  pose(n: number, e: Eye): void
  crowd: { st: 'none' | 'sing' | 'come' | 'still' | 'point' | 'all'; t: number; x: number; glow: number }
  end(): void
}
export interface Ears { quiet(o: One): void; turned(o: One): void; seen(o: One, close: boolean): void; hall(st: Folk['crowd']['st']): void; stairs(): void; bridge(): void }

export function makeFolk(land: Land, ears: Ears): Folk {
  const bodies = Array.from({ length: KINDS }, (_, i) => body(i))
  const base = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: {} })
  const all: One[] = []
  const add = (group: One['group'], x: number, y: number, dir: number, kind: number, path: [number, number][] = [], v = 1.25): One => {
    const u: One['u'] = {}
    for (const k of ['ph', 'amp', 'eyes', 'mouths', 'point', 'head', 'nod', 'fear', 'glow', 'fade']) u[k] = { value: 0 }
    const mat = base.clone()
    mat.uniforms = u
    const m = new THREE.Mesh(bodies[kind % KINDS], mat)
    m.frustumCulled = true
    const s = 0.94 + rnd(all.length + kind) * 0.2
    m.scale.set(s, s, s)
    land.scene.add(m)
    const o: One = { x, y, dir, kind, mood: path.length ? 'walk' : 'stand', t: 0, path, at: 0, v, ph: rnd(all.length) * 6, amp: 0, eyes: 0.35, mouth: 0.3, head: 0, point: 0, fear: 0, gone: false, seen: false, group, m, u, s }
    all.push(o)
    return o
  }
  // two rings round the towers, one the other way, and one small ring between the cubes
  const L: [number, number][] = [[-7.8, 21.6], [-7.8, 49.6], [-3.3, 49.6], [-3.3, 21.6]]
  const R: [number, number][] = [[7.7, 49.4], [7.7, 21.8], [3.6, 21.8], [3.6, 49.4]]
  const S: [number, number][] = [[-2.6, 31], [2.4, 31], [3.1, 38], [-2.7, 38]]
  const put = (p: [number, number][], i: number, k: number, v: number) => { const o = add('street', p[i][0], p[i][1], 0, k, p, v); o.at = (i + 1) % p.length; return o }
  put(L, 1, 1, 1.35); put(L, 3, 3, 1.2); put(R, 0, 4, 1.15); put(R, 2, 0, 1.4); put(S, 1, 5, 1.05)
  const far = put(S, 3, 2, 1.1)
  far.y = 41
  // two that are holding on to each other
  add('two', -0.13, 50.6, -Math.PI / 2, 2)
  add('two', 0.53, 50.6, Math.PI / 2, 3)
  // two who cross at the foot of the stairs
  const st1 = add('stair', -4.4, 20.9, -Math.PI / 2, 1, [[-4.4, 20.9], [6.8, 21.3]], 1.25), st2 = add('stair', -5.8, 21.5, -Math.PI / 2, 0, [[-5.8, 21.5], [5.6, 22]], 1.25)
  // four who go over the bridge together
  const four = [[-0.7, 60.5, 5], [0.7, 60.1, 3], [-0.75, 58.6, 4], [0.65, 58, 1]].map(([x, y, k]) => add('four', x, y, 0, k, [[x, y], [x, 69.5], [x * 1.4, 75.4], [x, 77.2]], 1.2))
  // everybody in the hall looks the same way
  const hall: One[] = []
  for (let i = 0; i < 30; i++) {
    const row = Math.floor(i / 6)
    const o = add('hall', -14 + (i % 6) * 5.1 + (row % 2) * 2.2 + (rnd(i) - 0.5) * 1.6, 88.6 + row * 1.85 + (rnd(i + 9) - 0.5) * 0.9, (rnd(i + 3) - 0.5) * 0.35, i % KINDS)
    o.gone = true
    hall.push(o)
  }
  /** The one that points. */
  const chief = hall[4]
  chief.x = 6.1; chief.y = 89.9; chief.kind = 2; chief.m.geometry = bodies[2]; chief.m.scale.setScalar(1.12); chief.s = 1.12
  for (const o of hall) if (o !== chief && Math.abs(o.x - 7) < 1.6 && o.y < 91) o.x += o.x < 7 ? -2.6 : 2.6

  const crowd: Folk['crowd'] = { st: 'none', t: 0, x: -200, glow: 0 }
  const throats = [{ v: 0, pan: 0 }, { v: 0, pan: 0 }, { v: 0, pan: 0 }]
  let clock = 0
  let next = 9
  let calmUntil = 0
  let bridged = 0
  let stairs = 0
  let watch: One | null = null
  let away = true

  const go = (o: One, dt: number) => {
    const to = o.path[o.at]
    if (!to) return false
    const dx = to[0] - o.x, dy = to[1] - o.y
    const d = Math.hypot(dx, dy)
    if (d < 0.35) { o.at++; if (o.at >= o.path.length) { if (o.group === 'street') o.at = 0; else return false } return true }
    // forward is (-sin, cos), as for the visitor
    o.dir = turnTo(o.dir, Math.atan2(-dx, dy), 4, dt)
    const v = o.v * (o.mood === 'away' ? 2.3 : 1)
    o.x += -Math.sin(o.dir) * v * dt
    o.y += Math.cos(o.dir) * v * dt
    o.ph += v * dt * 2.15
    o.amp = near(o.amp, Math.min(0.62, 0.3 + v * 0.12), 6, dt)
    return true
  }
  const faceTo = (o: One, e: Eye) => Math.atan2(-(e.x - o.x), e.y - o.y)
  const scare = (o: One, close: boolean) => {
    if (o.mood === 'back' || o.mood === 'away') return
    o.mood = 'back'; o.t = 0; o.seen = true
    calmUntil = clock + 15
    next = clock + 17
    ears.seen(o, close)
  }
  const flee = (o: One) => {
    o.mood = 'away'; o.t = 0
    const side = o.x < 0 ? -1 : 1
    if (o.group === 'four') { o.at = Math.max(o.at, 1); return }
    // to the nearest gap between the outer towers and there it stays a while
    o.path = [[side * 7.8, o.y + (o.y > 36 ? -2 : 2)], [side * 8.6, o.y > 36 ? 26 : 46]]
    o.at = 0
  }
  const rings = new Map(all.filter((o) => o.group === 'street').map((o) => [o, o.path]))

  const one = (o: One, dt: number, e: Eye | null) => {
    o.t += dt
    const d = e ? Math.hypot(e.x - o.x, e.y - o.y) : 99
    let eyes = 0.3, mouth = 0.28 + 0.25 * Math.max(0, Math.sin(clock * 1.7 + o.kind * 2)), head = 0, fear = 0
    if (o.mood === 'walk') {
      if (!go(o, dt)) { o.mood = 'stand'; if (o.group !== 'street') o.gone = true }
      // somebody is standing in the way
      if (e && d < 2.6 && land.sees(o.x, o.y, e.x, e.y)) scare(o, true)
    } else if (o.mood === 'hush' || o.mood === 'turn') {
      mouth = 0
      o.amp = near(o.amp, 0, 7, dt)
      if (o.mood === 'turn' && e) {
        o.dir = turnTo(o.dir, faceTo(o, e), 2.6, dt)
        eyes = 1
        if (o.t > 0.75 && d < 19 && land.sees(o.x, o.y, e.x, e.y)) scare(o, false)
        else if (o.t > 2.7) { o.mood = 'walk'; watch = null; next = clock + 9 + rnd(clock) * 5 }
      } else if (o.t > 2) { o.mood = 'turn'; o.t = 0; ears.turned(o) }
      if (e && d < 1.9) scare(o, true)
    } else if (o.mood === 'back') {
      eyes = 1.5; fear = 1; mouth = 0.9
      if (e) o.dir = turnTo(o.dir, faceTo(o, e), 9, dt)
      if (o.t < 1.5) { const v = 1.5 * (1 - o.t / 1.5); const n = land.hits(o.x + Math.sin(o.dir) * v * dt, o.y - Math.cos(o.dir) * v * dt, 0.4); o.x = n[0]; o.y = n[1]; o.ph -= v * dt * 2.4; o.amp = near(o.amp, 0.3, 6, dt) } else o.amp = near(o.amp, 0, 6, dt)
      if (o.t > 2.6) { flee(o); watch = null; for (const q of all) if (q !== o && q.group === 'street' && q.mood === 'walk') flee(q) }
    } else if (o.mood === 'away') {
      fear = 0.35
      if (!go(o, dt) || (o.group === 'street' && o.at === 0 && o.t > 3)) o.amp = near(o.amp, 0, 5, dt)
      if (o.group === 'street' && clock > calmUntil) {
        const p = rings.get(o)!
        o.path = p
        o.at = p.map((q, i) => [Math.hypot(q[0] - o.x, q[1] - o.y), i]).sort((a, b) => a[0] - b[0])[0][1]
        o.mood = 'walk'
      }
      if (o.group === 'four' && o.at >= o.path.length) o.gone = true
    }
    if (o.group === 'two') {
      // they hold on to each other, and sway. When they are watched from close by, they let go and stare
      o.amp = 0; fear = 0.9; mouth = 0.4 + 0.4 * Math.sin(clock * 1.3 + o.kind)
      if (o.mood === 'back') { eyes = 1.4 } else o.dir += Math.sin(clock * 0.9) * 0.02 * dt
      if (e && d < 2.2) { eyes = 1.3; head = Math.atan2(Math.sin(faceTo(o, e) - o.dir), Math.cos(faceTo(o, e) - o.dir)); head = Math.max(-1.3, Math.min(1.3, head)) }
    }
    o.eyes = near(o.eyes, eyes, 5, dt)
    o.mouth = near(o.mouth, mouth, 9, dt)
    o.head = near(o.head, head, 4, dt)
    o.fear = near(o.fear, fear, 6, dt)
  }

  const hallStep = (dt: number, e: Eye | null) => {
    const inside = !!e && e.y > 80.6
    const c = crowd
    c.t += dt
    const set = (st: typeof c.st) => { c.st = st; c.t = 0; ears.hall(st) }
    if (inside && c.st === 'none') set('sing')
    if (c.st === 'none') return
    if (!e && c.st !== 'point' && c.st !== 'all') { if (c.t > 4) { c.st = 'none'; c.x = -200; c.glow = 0 } return }
    if (c.st === 'sing' && c.t > 9 && e && e.y > 81.6) set('come')
    if (c.st === 'come') {
      // slow all the way: the round lights go by at less than two a second
      const v = Math.min(3.6, Math.max(0.22, (13.4 - Math.max(c.x, -32)) * 0.42))
      if (c.x < -32) c.x = -32
      if (c.t > 2.6) c.x = Math.min(13, c.x + v * dt)
      c.glow = near(c.glow, c.x > -31 ? 0.62 : Math.min(0.5, c.t * 0.2), 1.1, dt)
      if (c.x > 12.6) set('still')
    }
    if (c.st === 'still' && c.t > 3) set('point')
    if (c.st === 'point' && c.t > 4.2) set('all')
    if (c.st === 'still' || c.st === 'point' || c.st === 'all') c.glow = near(c.glow, 0.34, 0.8, dt)
    for (const o of hall) {
      const sing = c.st === 'sing' || c.st === 'come'
      let mouth = sing ? 0.85 + 0.1 * Math.sin(clock * 0.8 + o.x) : 0
      let eyes = 0.25, point = 0
      let to = o.dir
      const wait = o === chief ? 0 : 0.5 + (Math.hypot(o.x - chief.x, o.y - chief.y) / 16) * 4
      if (e && ((o === chief && (c.st === 'point' || c.st === 'all')) || (c.st === 'all' && c.t > wait))) {
        to = faceTo(o, e); eyes = o === chief ? 1.35 : 1.1; mouth = 0
        if (o === chief && (c.st === 'all' || c.t > 1.7)) point = 1
        // coming closer does not work: they give way
        const d = Math.hypot(e.x - o.x, e.y - o.y)
        if (d < 3.6) { o.x += Math.sin(o.dir) * 0.7 * dt; o.y -= Math.cos(o.dir) * 0.7 * dt; o.fear = near(o.fear, 1, 4, dt) }
      }
      o.dir = turnTo(o.dir, to, o === chief ? 1.5 : 1.2, dt)
      o.eyes = near(o.eyes, eyes, 3, dt)
      o.mouth = near(o.mouth, mouth, 5, dt)
      o.point = near(o.point, point, 2.2, dt)
      o.u.glow.value = c.glow
      if (sing && !sway) o.head = Math.sin(clock * 0.5 + o.x * 0.7) * 0.08
    }
  }
  let sway = false

  const show = (e: Eye | null) => {
    for (const o of all) {
      const inHall = o.group === 'hall'
      o.m.visible = !o.gone && !!e && (inHall ? e.y > 74 : Math.abs(o.y - e.y) < 62 && !(e.y > 82 && o.y < 74))
      if (!o.m.visible) continue
      o.m.position.set(o.x, floorAt(o.x, o.y), -o.y)
      o.m.rotation.y = o.dir + Math.PI
      const u = o.u
      u.ph.value = o.ph; u.amp.value = o.amp; u.eyes.value = o.eyes; u.mouths.value = o.mouth; u.point.value = o.point; u.head.value = o.head; u.fear.value = o.fear
      // into the dark of the big door
      u.fade.value = o.group === 'four' ? Math.max(0, Math.min(1, (o.y - 75) / 1.6)) : 0
    }
    land.long(crowd.x > -200 && crowd.st !== 'sing' ? crowd.x : null, crowd.st === 'sing' ? 0 : crowd.glow)
  }
  const listen = (e: Eye | null) => {
    const q = !e ? [] : all.filter((o) => !o.gone && o.group !== 'hall').map((o) => ({ o, d: Math.hypot(o.x - e.x, o.y - e.y) })).filter((a) => a.d < 24).sort((a, b) => a.d - b.d).slice(0, 3)
    throats.forEach((t, i) => {
      const a = q[i]
      if (!a || !e) return void (t.v = 0)
      const through = land.sees(a.o.x, a.o.y, e.x, e.y) ? 1 : 0.55
      t.v = watch && watch.mood !== 'back' ? 0 : ((a.o.mood === 'back' ? 0.25 : 1) * through) / (1 + (a.d / 6) ** 2)
      const b = Math.atan2(-(a.o.x - e.x), a.o.y - e.y) - e.yaw
      t.pan = -Math.sin(b) * 0.85
    })
  }

  return {
    all, throats, crowd,
    get watch() { return watch },
    step(dt, e) {
      clock += dt
      // whoever has just arrived gets to look around first
      if (!e) away = true
      else if (away) {
        away = false
        next = Math.max(next, clock + 6)
        // and nobody is standing right there: they had already walked on
        for (const o of all) if (o.group === 'street' && o.mood === 'walk') for (let i = 0; i < 160 && Math.hypot(o.x - e.x, o.y - e.y) < 4.6; i++) go(o, 0.1)
      }
      const inStreet = !!e && e.y > 18.6 && e.y < 55
      if (e && !stairs && e.y > 10.5 && e.y < 19) { stairs = 1; ears.stairs(); for (const o of [st1, st2]) o.gone = false, (o.at = 1) }
      if (!stairs) { st1.gone = st2.gone = true }
      if (e && !bridged && e.y > 50) bridged = 1
      if (e && bridged === 1 && e.y > 60.5 && e.y < 68) {
        // the last of the four stops in the middle of the bridge, where there is nothing to hide behind but the mask itself
        const o = four[3]
        if (!o.gone && o.mood === 'walk') { bridged = 2; o.mood = 'hush'; o.t = 0; watch = o; ears.bridge(); ears.quiet(o) }
      }
      if (inStreet && !watch && clock > next && clock > calmUntil) {
        const o = all.filter((q) => q.group === 'street' && q.mood === 'walk').map((q) => ({ q, d: Math.hypot(q.x - e!.x, q.y - e!.y) })).filter((a) => a.d < 17 && a.d > 3.4).sort((a, b) => a.d - b.d)[0]?.q
        if (o) { o.mood = 'hush'; o.t = 0; watch = o; ears.quiet(o) } else next = clock + 2
      }
      if (watch && (watch.mood === 'away' || watch.gone)) watch = null
      for (const o of all) {
        if (o.group === 'hall') { o.gone = !e || e.y < 74; continue }
        if (o.gone) continue
        if (o.group === 'stair' && !stairs) continue
        if (o.group === 'four' && !bridged) { o.mouth = 0.4; continue }
        one(o, dt, e)
      }
      hallStep(dt, e)
      show(e)
      listen(e)
    },
    pose(n, e) {
      sway = true
      clock += 3.7
      // n goes up by one each time the still picture changes: they are somewhere else, and nobody saw them move
      for (const o of all) {
        if (o.group === 'street') {
          const p = rings.get(o)!
          const per = p.reduce((s, q, i) => s + Math.hypot(p[(i + 1) % p.length][0] - q[0], p[(i + 1) % p.length][1] - q[1]), 0)
          let d = ((n * 0.37 + rnd(o.kind + 4)) % 1) * per
          for (let i = 0; i < p.length; i++) {
            const a = p[i], b = p[(i + 1) % p.length]
            const l = Math.hypot(b[0] - a[0], b[1] - a[1])
            if (d <= l) { o.x = a[0] + ((b[0] - a[0]) * d) / l; o.y = a[1] + ((b[1] - a[1]) * d) / l; o.dir = Math.atan2(-(b[0] - a[0]), b[1] - a[1]); break }
            d -= l
          }
          if (Math.hypot(o.x - e.x, o.y - e.y) < 4) o.y += 7
          o.amp = 0.5; o.ph = n * 1.3 + o.kind; o.mouth = 0.4; o.eyes = 0.3; o.fear = 0
        }
        if (o.group === 'two') { o.fear = 0.9; o.mouth = 0.4 }
        if (o.group === 'stair') { o.gone = !(e.y > 9 && e.y < 19); o.x = -1 + o.kind * 1.6; o.y = 21.4; o.amp = 0.5; o.ph = 1 }
        if (o.group === 'four') { o.gone = e.y > 63; const k = e.y > 56 ? 6.5 : 0; o.y = o.path[0][1] + k; o.dir = 0; o.amp = 0.45; o.ph = n + o.kind }
        if (o.group === 'hall') {
          o.gone = e.y < 74
          const c = crowd.st
          const all2 = c === 'all'
          if (c === 'sing' || c === 'none') { o.dir = (rnd(o.x + 3) - 0.5) * 0.35; o.point = 0; o.eyes = 0.25 }
          o.mouth = c === 'sing' || c === 'come' ? 0.9 : 0
          if (o === chief && (c === 'point' || all2)) { o.dir = faceTo(o, e); o.point = 1; o.eyes = 1.3 } else if (all2) { o.dir = faceTo(o, e); o.eyes = 1.1 }
          o.u.glow.value = crowd.glow
        }
      }
      show(e)
    },
    end() { bodies.forEach((g) => g.dispose()); all.forEach((o) => (o.m.material as THREE.Material).dispose()); base.dispose() },
  }
}
export { PLAN }
