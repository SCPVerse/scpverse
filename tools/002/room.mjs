// The room inside SCP-002, always seen from the hatch. Metres. x to the right, y up, z away from the hatch.
import { Scene } from './trace.mjs'
import { THREE, V, at, ball, cushion, noise, quad, rbox, sheet, swell, tube, turn } from './geo.mjs'

const W = 2, D = 4.25, HT = 2.45
const WIN = { x: 1.03, y: 1.5, w: 1.0, h: 1.12 }
export const LAMP_A = [-1.62, 3.72], LAMP_B = [1.62, 2.86]
/** Everything that can be in the room, in the order it came. The first five were there when the first photograph was taken. */
export const BASE = ['curtain', 'sofa', 'table', 'chair'], NEW = ['lampA', 'rug', 'lampB', 'tv', 'radio', 'bean', 'books', 'toys', 'plant']

export function room(things, o = {}) {
  const s = new Scene(), has = new Set(things), I = [0, 0, 0]
  s.on = new Set([...things, 'shell'])
  const add = (g, m, mat, grp) => s.add(g, m, mat, grp)
  // ---- shell
  const f = (a, b, c, d, m) => add(quad(a, b, c, d), null, m, 'shell'), z0 = -1.7
  f([-W, 0, z0], [W, 0, z0], [W, 0, D], [-W, 0, D], 'floor'); f([-W, HT, z0], [-W, HT, D], [W, HT, D], [W, HT, z0], 'ceil')
  f([-W, 0, z0], [-W, 0, D], [-W, HT, D], [-W, HT, z0], 'paper'); f([W, 0, z0], [W, HT, z0], [W, HT, D], [W, 0, D], 'paper')
  const a = WIN.x - WIN.w / 2, b = WIN.x + WIN.w / 2, c = WIN.y - WIN.h / 2, d = WIN.y + WIN.h / 2
  f([-W, 0, D], [W, 0, D], [W, c, D], [-W, c, D], 'paper'); f([-W, d, D], [W, d, D], [W, HT, D], [-W, HT, D], 'paper'); f([-W, c, D], [a, c, D], [a, d, D], [-W, d, D], 'paper'); f([b, c, D], [W, c, D], [W, d, D], [b, d, D], 'paper')
  f([-W, 0, z0], [-W, HT, z0], [W, HT, z0], [W, 0, z0], 'black')
  for (const [p, q] of [[[0, 0.055, D - 0.009], [2 * W, 0.11, 0.018]], [[-W + 0.009, 0.055, D / 2], [0.018, 0.11, D]], [[W - 0.009, 0.055, D / 2], [0.018, 0.11, D]], [[0, HT - 0.03, D - 0.02], [2 * W, 0.06, 0.04]], [[-W + 0.02, HT - 0.03, D / 2], [0.04, 0.06, D]], [[W - 0.02, HT - 0.03, D / 2], [0.04, 0.06, D]]]) add(rbox(...q, 0.006), at(p), 'trim', 'shell')
  // ---- the window, 14 cm deep in the wall
  const dp = 0.14
  f([a, c, D], [b, c, D], [b, c, D + dp], [a, c, D + dp], 'frame'); f([a, d, D], [a, d, D + dp], [b, d, D + dp], [b, d, D], 'frame'); f([a, c, D], [a, c, D + dp], [a, d, D + dp], [a, d, D], 'frame'); f([b, c, D], [b, d, D], [b, d, D + dp], [b, c, D + dp], 'frame')
  const bar = (x, y, w, h) => add(rbox(w, h, 0.045, 0.006), at([x, y, D + 0.1]), 'frame', 'shell')
  bar(a + 0.025, WIN.y, 0.05, WIN.h); bar(b - 0.025, WIN.y, 0.05, WIN.h); bar(WIN.x, c + 0.025, WIN.w, 0.05); bar(WIN.x, d - 0.025, WIN.w, 0.05); bar(WIN.x, WIN.y, 0.06, WIN.h); bar(WIN.x, WIN.y + 0.18, WIN.w, 0.035)
  add(rbox(WIN.w + 0.18, 0.035, 0.17, 0.01), at([WIN.x, c - 0.014, D - 0.03]), 'frame', 'shell')
  for (const [x, w, y, h] of [[a - 0.035, 0.07, WIN.y, WIN.h + 0.14], [b + 0.035, 0.07, WIN.y, WIN.h + 0.14], [WIN.x, WIN.w + 0.14, d + 0.035, 0.07]]) add(rbox(w, h, 0.025, 0.006), at([x, y, D - 0.012]), 'frame', 'shell')
  f([a, c, D + dp], [b, c, D + dp], [b, d, D + dp], [a, d, D + dp], 'fog')
  s.lights.push({ kind: 'quad', at: [a, c, D + dp - 0.004], a: [WIN.w, 0, 0], b: [0, WIN.h, 0], n: [0, 0, -1], area: WIN.w * WIN.h, c: [5.6, 6.0, 6.2], power: 6, skip: 0.004 })
  // the hatch behind the camera is open, and the warehouse is lit
  s.lights.push({ kind: 'quad', at: [-0.55, 0.85, -1.66], a: [1.1, 0, 0], b: [0, 1.15, 0], n: [0, 0, 1], area: 1.265, c: [5.6, 5.5, 5.2], power: 4 })
  if (o.hatch !== false) { // the iron rim we are looking through
    add(new THREE.TorusGeometry(0.86, 0.24, 28, 110), at([0.02, 1.33, -0.36], [0, 0, 0], [1, 1, 0.45]), 'rim', 'shell')
    for (let i = 0; i < 14; i++) { const t = (i / 14) * Math.PI * 2; add(new THREE.CylinderGeometry(0.02, 0.022, 0.03, 6), at([0.02 + Math.cos(t) * 0.72, 1.33 + Math.sin(t) * 0.72, -0.45], [Math.PI / 2, 0, 0]), 'iron', 'shell') }
  }

  if (has.has('curtain')) {
    add(tube([[a - 0.32, d + 0.13, D - 0.1], [WIN.x, d + 0.13, D - 0.1], [Math.min(b + 0.34, W - 0.03), d + 0.13, D - 0.1]], 0.012, 8, 12), null, 'brass', 'curtain')
    add(ball(0.026), at([a - 0.33, d + 0.13, D - 0.1]), 'brass', 'curtain')
    for (const [x0, x1, sd] of [[a - 0.27, a + 0.13, 1], [b - 0.12, Math.min(b + 0.29, W - 0.05), 2]]) {
      const y1 = d + 0.12, y0 = 0.52, wd = x1 - x0
      add(sheet((u, v) => { const tie = Math.exp(-(((v - 0.42) / 0.2) ** 2)) * 0.26, uu = u + (u - 0.5) * -tie, amp = 0.026 + 0.012 * v, ph = u * Math.PI * 2 * 6.5 + sd; return [x0 + uu * wd + 0.006 * Math.sin(v * 5 + sd), y0 + v * (y1 - y0) + 0.008 * Math.sin(ph), D - 0.1 + amp * Math.sin(ph + 0.35 * Math.sin(v * 3)) + 0.008 * noise(u * 9, v * 3, sd)] }, 150, 40), null, 'curtain', 'curtain')
      for (let i = 0; i < 7; i++) add(new THREE.TorusGeometry(0.019, 0.003, 6, 16), at([x0 + ((i + 0.5) / 7) * wd, d + 0.128, D - 0.1], [0, Math.PI / 2, 0]), 'brass', 'curtain')
    }
  }
  if (has.has('sofa')) {
    const m = at([-0.56, 0, 3.66], I), p = (q, r = I) => at(q, r, 1, m), w = 1.62, dd = 0.82
    add(rbox(w - 0.1, 0.24, dd - 0.06, 0.035, 5), p([0, 0.25, 0]), 'sofa', 'sofa')
    add(swell(rbox(w - 0.2, 0.52, 0.2, 0.08, 6), (x, y, z) => 0.006 * noise(x * 6, y * 6, z * 6)), p([0, 0.6, 0.31], [0.1, 0, 0]), 'sofa', 'sofa')
    for (const q of [-1, 1]) {
      add(swell(rbox(0.19, 0.4, dd, 0.085, 7), (x, y, z) => 0.006 * noise(x * 7 + q, y * 7, z * 7)), p([q * (w / 2 - 0.09), 0.36, -0.01]), 'sofa', 'sofa')
      add(cushion(0.66, 0.17, 0.62, 0.3, 0.022, q + 2), p([q * 0.323, 0.43, -0.09]), 'sofa', 'sofa')
      add(cushion(0.65, 0.17, 0.42, 0.34, 0.0, q + 5), p([q * 0.32, 0.67, 0.17], [-Math.PI / 2 + 0.26, 0, q * 0.03]), 'sofa', 'sofa')
      for (const z of [-1, 1]) add(turn([[0.014, 0], [0.018, 0.02], [0.028, 0.13], [0.03, 0.14]], 20), p([q * (w / 2 - 0.13), 0, z * 0.32]), 'woody', 'sofa')
      // the piping round the arm's face
      const r = 0.088, ys = [0.2, 0.47], ring = []; for (let i = 0; i <= 20; i++) { const t = (i / 20) * Math.PI; ring.push([q * (w / 2 - 0.09) + Math.cos(t) * r, ys[1] + Math.sin(t) * r, -dd / 2 - 0.008]) } add(tube([[q * (w / 2 - 0.09) + r, ys[0], -dd / 2 - 0.008], ...ring, [q * (w / 2 - 0.09) - r, ys[0], -dd / 2 - 0.008]], 0.0055, 90, 8), m, 'welt', 'sofa')
    }
    // one old cushion of the same cloth, thrown
  }
  if (has.has('table')) {
    const m = at([1.52, 0, 2.62], I), p = (q, r = I) => at(q, r, 1, m)
    add(rbox(0.78, 0.032, 1.12, 0.012, 4), p([0, 0.735, 0]), 'woodz', 'table'); add(rbox(0.66, 0.1, 0.022, 0.004), p([0, 0.668, -0.48]), 'woodx', 'table'); add(rbox(0.66, 0.1, 0.022, 0.004), p([0, 0.668, 0.48]), 'woodx', 'table'); add(rbox(0.022, 0.1, 0.96, 0.004), p([-0.32, 0.668, 0]), 'woodz', 'table'); add(rbox(0.022, 0.1, 0.96, 0.004), p([0.32, 0.668, 0]), 'woodz', 'table')
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(turn([[0.014, 0], [0.016, 0.02], [0.021, 0.3], [0.027, 0.6], [0.03, 0.72]], 24), p([x * 0.315, 0, z * 0.475]), 'woody', 'table')
  }
  if (has.has('chair')) {
    const m = at([0.93, 0, 2.42], [0, 1.18, 0]), p = (q, r = I) => at(q, r, 1, m) // its back to the middle of the room
    add(swell(rbox(0.41, 0.03, 0.4, 0.014, 5), (x, y, z) => (y > 0 ? -0.008 * Math.exp(-((x / 0.13) ** 2 + (z / 0.13) ** 2)) : 0)), p([0, 0.445, 0]), 'woodz', 'chair')
    for (const x of [-1, 1]) {
      add(tube([[x * 0.175, 0.44, 0.165], [x * 0.18, 0.22, 0.175], [x * 0.19, 0, 0.185]], 0.0145, 20, 12), m, 'woody', 'chair')
      add(tube([[x * 0.19, 0, -0.215], [x * 0.18, 0.24, -0.185], [x * 0.178, 0.45, -0.18], [x * 0.178, 0.68, -0.205], [x * 0.172, 0.9, -0.25]], 0.0155, 40, 12), m, 'woody', 'chair')
      add(tube([[x * 0.18, 0.22, 0.17], [x * 0.18, 0.225, -0.18]], 0.0085, 6, 10), m, 'woody', 'chair')
    }
    for (const [y, z, h] of [[0.86, -0.243, 0.075], [0.7, -0.212, 0.05], [0.57, -0.196, 0.04]]) add(sheet((u, v) => { const t = (u - 0.5) * 2; return [t * 0.176, y + (v - 0.5) * h, z - 0.018 * (1 - t * t)] }, 14, 2), m, 'woodx', 'chair'), add(sheet((u, v) => { const t = (0.5 - u) * 2; return [t * 0.176, y + (v - 0.5) * h, z - 0.018 * (1 - t * t) - 0.014] }, 14, 2), m, 'woodx', 'chair'), add(tube([[-0.176, y + h / 2, z - 0.007], [0, y + h / 2, z - 0.025], [0.176, y + h / 2, z - 0.007]], 0.007, 16, 8), m, 'woodx', 'chair')
    add(tube([[-0.18, 0.24, 0.172], [0.18, 0.24, 0.172]], 0.0085, 6, 10), m, 'woodx', 'chair')
  }
  const lampOn = (x, y, z, r0, r1, h, k, c) => { s.lights.push({ kind: 'ball', at: [x, y + h * 0.42, z], r: 0.035, c: [60 * c, 40 * c, 18 * c], power: 5 * k * c }, { kind: 'cone', at: [x, y, z], r0, r1, h, c: [2.5 * c, 1.55 * c, 0.65 * c], power: 5 * k * c, skip: 0.006 }) }
  if (has.has('lampA')) {
    const [x, z] = LAMP_A, m = at([x, 0, z])
    add(turn([[0.001, 0.034], [0.06, 0.036], [0.1, 0.03], [0.142, 0.024], [0.15, 0.012], [0.148, 0], [0.001, 0]], 64, true, 6), m, 'turned', 'lampA')
    add(turn(POLE, 56, true, 6), m, o.close ? 'bone' : 'turned', 'lampA')
    add(turn([[0.006, 1.24], [0.012, 1.26], [0.012, 1.33], [0.018, 1.335], [0.018, 1.38], [0.006, 1.385]], 20), m, 'brass', 'lampA')
    shade(add, m, 1.25, 0.215, 0.135, 0.3, 'shade', 'lampA'); add(ball(0.034), at([x, 1.25 + 0.126, z]), 'bulb', 'lampA')
    lampOn(x, 1.25, z, 0.215, 0.135, 0.3, 1, 1)
  }
  if (has.has('lampB')) {
    const [x, z] = LAMP_B, y = 0.752, m = at([x, y, z])
    add(turn([[0.001, 0], [0.062, 0], [0.066, 0.012], [0.05, 0.03], [0.074, 0.075], [0.088, 0.12], [0.07, 0.175], [0.03, 0.21], [0.021, 0.23], [0.024, 0.24], [0.001, 0.242]], 56, true, 6), m, 'ceram', 'lampB'); add(turn([[0.008, 0.24], [0.008, 0.3], [0.013, 0.305], [0.013, 0.33]], 14), m, 'brass', 'lampB')
    shade(add, m, 0.27, 0.155, 0.09, 0.2, 'shadeb', 'lampB'); add(ball(0.026), at([x, y + 0.27 + 0.084, z]), 'bulb', 'lampB')
    lampOn(x, y + 0.27, z, 0.155, 0.09, 0.2, 0.7, 0.62)
  }
  if (has.has('rug')) for (const g of rug(o.fine)) add(g, at([-0.2, 0.012, 2.28], [0, 0.06, 0]), o.close ? 'hair' : 'rug', 'rug')
  if (has.has('rug') && o.close) for (let i = 0; i < 420; i++) { // hairs that got away from the braid
    const h = (k) => noise(i * 1.37 + k, k * 2.71, 5.5) * 1.6, x = -0.27 + h(1) * 0.5, z = 1.72 + h(2) * 0.16, a = h(3) * 3 + (i % 3 ? 0 : 1.5), L = 0.02 + 0.03 * Math.abs(h(4)), up = 0.022 + 0.004 * Math.abs(h(5)), c = h(6) * 0.014
    add(tube([[x - Math.cos(a) * L, 0.016, z - Math.sin(a) * L], [x - Math.sin(a) * c, up + 0.003 + 0.007 * Math.abs(h(7)), z + Math.cos(a) * c], [x + Math.cos(a) * L, 0.017, z + Math.sin(a) * L]], 0.00016, 14, 4), null, 'stray', 'rug')
  }
  if (has.has('tv')) {
    const m = at([-1.4, 0, 2.4], [0, -0.98 + Math.PI, 0]), p = (q, r = I) => at(q, r, 1, m) // the front looks along local z
    add(rbox(0.68, 0.52, 0.4, 0.03, 5), p([0, 0.56, 0]), 'tvw', 'tv')
    add(swell(rbox(0.47, 0.4, 0.03, 0.045, 7), () => 0), p([-0.075, 0.565, 0.193]), 'dark', 'tv')
    add(sheet((u, v) => { const x = u - 0.5, y = v - 0.5, r = 0.46, c = Math.max(Math.abs(x), Math.abs(y)) * 2, k = c ? Math.min(1, 1 - 0.09 * (Math.abs(x * 2) ** 6 * Math.abs(y * 2) ** 6)) : 1; void r; return [-0.075 + x * 0.41 * k, 0.565 + y * 0.335 * k, 0.212 + 0.018 * (1 - (x * x + y * y) * 2)] }, 30, 26), m, 'tvscreen', 'tv')
    for (const [i, y] of [[0, 0.69], [1, 0.6]]) { add(new THREE.CylinderGeometry(0.026, 0.028, 0.026, 28), p([0.245, y, 0.208], [Math.PI / 2, 0, 0]), 'knob', 'tv'); add(rbox(0.006, 0.04, 0.012, 0.002), p([0.245, y, 0.222], [0, 0, 0.6 - i]), 'dark', 'tv') }
    for (let i = 0; i < 6; i++) add(rbox(0.09, 0.006, 0.006, 0.002), p([0.245, 0.4 + i * 0.022, 0.202]), 'dark', 'tv')
    for (const x of [-1, 1]) for (const z of [-1, 1]) add(tube([[x * 0.26, 0.31, z * 0.13], [x * 0.3, 0, z * 0.17]], 0.013, 4, 12), m, 'woody', 'tv')
    for (const x of [-1, 1]) add(tube([[0.02 * x, 0.83, -0.05], [0.17 * x, 1.14, -0.07]], 0.0028, 4, 8), m, 'chrome', 'tv'), add(ball(0.006, 10, 8), p([0.17 * x, 1.14, -0.07]), 'chrome', 'tv')
    add(turn([[0.001, 0.03], [0.03, 0.022], [0.042, 0.004], [0.042, 0]], 24), p([0, 0.82, -0.05]), 'dark', 'tv')
    const n = V(0, 0, 1).transformDirection(m), o0 = V(-0.075 - 0.2, 0.565 - 0.165, 0.234).applyMatrix4(m), ax = V(0.4, 0, 0).transformDirection(m).multiplyScalar(0.4); s.lights.push({ kind: 'quad', at: o0.toArray(), a: ax.toArray(), b: [0, 0.33, 0], n: n.toArray(), area: 0.132, c: [0.5, 0.68, 0.82], power: 0.5, skip: 0.03 })
  }
  if (has.has('radio')) {
    const m = at([1.4, 0.752, 2.3], [0, Math.PI + 0.62, 0]), p = (q, r = I) => at(q, r, 1, m)
    add(rbox(0.3, 0.19, 0.12, 0.028, 6), p([0, 0.1, 0]), 'radio', 'radio'); add(rbox(0.15, 0.13, 0.01, 0.012, 4), p([0.055, 0.1, 0.06]), 'grille', 'radio')
    add(quad([-0.13, 0.115, 0.0615], [-0.04, 0.115, 0.0615], [-0.04, 0.155, 0.0615], [-0.13, 0.155, 0.0615]), m, 'dial', 'radio'); for (const x of [-0.11, -0.06]) add(new THREE.CylinderGeometry(0.017, 0.019, 0.02, 22), p([x, 0.065, 0.066], [Math.PI / 2, 0, 0]), 'knob', 'radio')
    add(tube([[-0.12, 0.185, 0], [-0.11, 0.232, 0], [0, 0.245, 0], [0.11, 0.232, 0], [0.12, 0.185, 0]], 0.0065, 40, 10), m, 'knob', 'radio'); add(tube([[0.135, 0.19, -0.04], [0.21, 0.47, -0.05]], 0.0022, 4, 8), m, 'chrome', 'radio')
  }
  if (has.has('books')) {
    const m = at([1.33, 0.752, 2.86]); let y = 0
    for (const [k, w, h, d1, r] of [['bookA', 0.17, 0.034, 0.235, 0.32], ['bookB', 0.155, 0.028, 0.215, 0.1], ['bookC', 0.135, 0.036, 0.195, 0.52]]) { const q = at([0, y, 0], [0, r, 0], 1, m), p = (a1) => at(a1, I, 1, q); for (const e of [0.0015, h - 0.0015]) add(new THREE.BoxGeometry(w, 0.003, d1), p([0, e, 0]), k, 'books'); add(rbox(0.006, h, d1, 0.0025), p([-w / 2, h / 2, 0]), k, 'books'); add(new THREE.BoxGeometry(w - 0.008, h - 0.006, d1 - 0.012), p([0.001, h / 2, 0]), 'page', 'books'); y += h + 0.0005 }
  }
  if (has.has('bean')) {
    const g = turn([[0.001, 0.015], [0.2, 0.005], [0.35, 0.05], [0.42, 0.16], [0.4, 0.28], [0.32, 0.4], [0.22, 0.5], [0.12, 0.56], [0.05, 0.585], [0.03, 0.62], [0.001, 0.625]], 180, true, 9), P = g.attributes.position
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const t = Math.atan2(z, x), r = Math.hypot(x, z), pleat = 1 - 0.075 * Math.abs(Math.cos(t * 3)) ** 9 * Math.min(1, r / 0.2), sat = 0.17 * Math.exp(-(((x + 0.04) / 0.2) ** 2 + ((z + 0.1) / 0.2) ** 2)) * Math.min(1, y / 0.35), n = 0.02 * noise(x * 6, y * 6, z * 6) + 0.008 * noise(x * 19, y * 12, z * 19); x *= pleat * (1 + n); z *= pleat * (1 + n); y = y - sat + n * 0.4; P.setXYZ(i, x, Math.max(0.002, y), z + 0.12 * Math.max(0, y - 0.3)) }
    g.computeVertexNormals(); add(g, at([0.74, 0, 1.78], [0, 0.5, 0], 0.9), 'bean', 'bean')
  }
  if (has.has('toys')) toys(add)
  if (has.has('plant')) {
    const m = at([WIN.x + 0.2, c + 0.004, D - 0.045], [0, 0, 0], 1.5); add(turn([[0.001, 0], [0.042, 0], [0.056, 0.075], [0.062, 0.078], [0.062, 0.096], [0.054, 0.097], [0.051, 0.085], [0.001, 0.083]], 40, false), m, 'pot', 'plant'); add(new THREE.CircleGeometry(0.052, 20), at([0, 0.084, 0], [-Math.PI / 2, 0, 0], 1, m), 'soil', 'plant')
    for (let i = 0; i < 15; i++) { const t = i * 2.4, L = 0.13 + 0.07 * ((i * 37) % 10) / 10, up = 0.55 + 0.45 * ((i * 53) % 10) / 10, wd = 0.021; add(sheet((u, v) => { const r = v * L, q = Math.sin(Math.PI * Math.min(1, v * 0.96 + 0.04)) ** 0.75, w1 = (u - 0.5) * 2 * wd * q, x = Math.cos(t) * r * (1.1 - up * 0.5) - Math.sin(t) * w1, z = Math.sin(t) * r * (1.1 - up * 0.5) + Math.cos(t) * w1; return [x, 0.084 + up * r * 1.25 - 1.9 * r * r * (1.4 - up) + Math.abs(u - 0.5) * 0.012, z] }, 6, 14), m, 'leaf', 'plant') }
  }
  return s
}
/** The lamp's column: turned like a table leg, or carved like a long bone with its two heads. */
const POLE = [[0.03, 0.034], [0.034, 0.05], [0.026, 0.075], [0.04, 0.11], [0.05, 0.15], [0.042, 0.2], [0.024, 0.24], [0.031, 0.262], [0.022, 0.285], [0.0205, 0.42], [0.019, 0.58], [0.022, 0.7], [0.034, 0.735], [0.022, 0.765], [0.0195, 0.86], [0.021, 1.0], [0.027, 1.08], [0.043, 1.13], [0.046, 1.165], [0.034, 1.2], [0.018, 1.225], [0.016, 1.25]]
function shade(add, m, y, r0, r1, h, mat, grp) {
  const n = 184; add(sheet((u, v) => { const t = u * Math.PI * 2, r = r0 + (r1 - r0) * v + 0.0022 * Math.sin(t * 46); return [Math.cos(t) * r, y + h * v, Math.sin(t) * r] }, n * 2, 8), m, mat, grp)
  for (const [r, q] of [[r0, 0], [r1, h]]) add(new THREE.TorusGeometry(r, 0.004, 8, 90), at([0, y + q, 0], [Math.PI / 2, 0, 0], 1, m), 'trimcloth', grp)
}
/** Braids laid in ovals, one round the other. Each strand is a tube; its number goes in the whole part of v. */
function rug(fine) {
  const out = [], rings = 15, gap = 0.0465, a0 = 0.32, R = 0.0135
  for (let r = 0; r < rings; r++) {
    const rad = 0.018 + r * gap, L = 4 * a0 + 2 * Math.PI * rad, wave = 0.088, turns = Math.max(3, Math.round(L / wave)), n = Math.round(turns * (fine ? 26 : 11)), k = fine ? 14 : 7
    // a point on the oval at s metres, with its outward side
    const on = (s) => { s = ((s % L) + L) % L; if (s < 2 * a0) return [-a0 + s, rad, 0, 1]; s -= 2 * a0; const h = Math.PI * rad; if (s < h) { const t = Math.PI / 2 - s / rad; return [a0 + Math.cos(t) * rad, Math.sin(t) * rad, Math.cos(t), Math.sin(t)] } s -= h; if (s < 2 * a0) return [a0 - s, -rad, 0, -1]; s -= 2 * a0; const t = -Math.PI / 2 - s / rad; return [-a0 + Math.cos(t) * rad, Math.sin(t) * rad, Math.cos(t), Math.sin(t)] }
    for (let j = 0; j < 3; j++) {
      const c = [], P = [], U = [], I = []
      for (let i = 0; i <= n; i++) { const s = (i / n) * L, ph = (i / n) * turns * Math.PI * 2 + (j * Math.PI * 2) / 3, q = on(s), side = Math.sin(ph) * 0.0125, up = Math.sin(ph * 2) * 0.0068; c.push([q[0] * 1.32 + q[2] * side, up, q[1] * 0.92 + q[3] * side, s * 1.2]) }
      for (let i = 0; i <= n; i++) {
        const p = c[i], b = c[i === n ? 1 : i + 1], a = c[i ? i - 1 : n - 1], t = V(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(), up = V(0, 1, 0), sd = V().crossVectors(t, up).normalize(), u2 = V().crossVectors(sd, t)
        for (let q = 0; q <= k; q++) { const w = (q / k) * Math.PI * 2, cs = Math.cos(w) * R * 1.12, sn = Math.sin(w) * R * 0.72; P.push(p[0] + sd.x * cs + u2.x * sn, p[1] + sd.y * cs + u2.y * sn, p[2] + sd.z * cs + u2.z * sn); U.push(p[3], r * 3 + j + Math.min(0.999, q / k)) }
      }
      for (let i = 0; i < n; i++) for (let q = 0; q < k; q++) { const o = i * (k + 1) + q; I.push(o, o + k + 1, o + 1, o + 1, o + k + 1, o + k + 2) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); out.push(g)
    }
  }
  return out
}
/** Four toys on the rug: a duck on wheels, a ball, a spinning top and three rings on a peg. */
function toys(add) {
  const g = 'toys', y = 0.032, I = [0, 0, 0]
  { const m = at([-0.66, y, 1.98], [0, 0.55, 0], 1.45), p = (q, r = I, s = 1) => at(q, r, s, m); add(rbox(0.15, 0.018, 0.075, 0.007), p([0, 0.034, 0]), 'red', g); for (const x of [-0.05, 0.05]) for (const z of [-0.043, 0.043]) add(new THREE.CylinderGeometry(0.024, 0.024, 0.013, 26), p([x, 0.024, z], [Math.PI / 2, 0, 0]), 'blue', g)
    add(ball(0.05, 36, 24), p([0.004, 0.088, 0], I, [1.3, 0.86, 0.84]), 'duck', g); add(ball(0.032, 30, 20), p([-0.052, 0.148, 0]), 'duck', g); add(ball(0.03, 24, 16), p([-0.034, 0.12, 0], I, [0.8, 1, 0.75]), 'duck', g); add(ball(0.016, 20, 12), p([-0.09, 0.143, 0], I, [1.4, 0.5, 1]), 'tomato', g); add(new THREE.ConeGeometry(0.026, 0.05, 20), p([0.074, 0.106, 0], [0, 0, -1.0]), 'duck', g); for (const z of [-1, 1]) add(ball(0.0045, 10, 8), p([-0.07, 0.157, z * 0.025]), 'dark', g), add(ball(0.03, 20, 14), p([0.018, 0.092, z * 0.036], [0, 0, -0.2], [1.1, 0.6, 0.4]), 'cream', g) }
  add(ball(0.098, 60, 36), at([-0.2, y + 0.095, 2.02], [0.5, 0.3, 0.9]), 'ballm', g)
  { const m = at([0.2, y + 0.002, 1.93], [0.28, 0.2, 0.42], 1.5); add(turn([[0.001, 0], [0.007, 0.01], [0.05, 0.05], [0.056, 0.062], [0.05, 0.074]], 50), m, 'green', g); add(turn([[0.05, 0.074], [0.03, 0.084], [0.012, 0.09], [0.008, 0.1], [0.008, 0.138], [0.012, 0.146], [0.001, 0.15]], 40), m, 'duck', g); add(turn([[0.0572, 0.055], [0.0585, 0.062], [0.0572, 0.069]], 50), m, 'cream', g) }
  { const m = at([-0.42, y, 2.42], I, 1.45); add(new THREE.CylinderGeometry(0.062, 0.066, 0.014, 40), at([0, 0.007, 0], I, 1, m), 'duck', g); [[0.05, 'blue'], [0.041, 'cream'], [0.032, 'tomato']].forEach(([r, c], i) => add(new THREE.TorusGeometry(r - 0.002, 0.0175 - i * 0.001, 16, 44), at([0, 0.032 + i * 0.033, 0], [Math.PI / 2, 0, 0], 1, m), c, g)); add(turn([[0.009, 0.01], [0.009, 0.128], [0.015, 0.136], [0.013, 0.152], [0.001, 0.158]], 24), m, 'green', g) }
}
export const CAM = { at: [0.02, 1.46, -1.22], to: [0.02, 1.08, 3], fov: 59, lens: 0.004, focus: 3.6, barrel: 0.018 }
