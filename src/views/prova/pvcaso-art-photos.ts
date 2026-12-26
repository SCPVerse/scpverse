// The ten photographs of the case desk (`kind: 'photo'` in pvcaso-cases.ts), the last piece of each night.
// Each follows the description written above its case. All of them are SCPVerse drawings: none copies an existing picture.
import { PHOTOS2 } from './pvcaso-art-photos2'
import { at, cam, d, dim, e, l, limb, many, op, p, patch, pg, r, rnd, shot, type Q, type V } from './pvcaso-art-photos-kit'

/* The empty cell, from its open door. */
const cell = () => {
  const c = cam({ at: [0, 1.32, 0], f: 300, cy: 66 }), F = (x: number, z: number) => c(x, 0, z), k = rnd(7), W = 1.9, B = 5.5, D = 1.72
  // the crust, with an uneven edge that climbs the wall a little
  const edge: Q[] = []
  for (let i = 0; i <= 16; i++) edge.push(c(-W, 0.02 + k() * 0.05, D + ((B - D) * i) / 16))
  for (let i = 0; i <= 44; i++) edge.push(c(-W + (2 * W * i) / 44, 0.05 + k() * 0.06 + 0.05 * Math.sin(i * 0.7) ** 2, B))
  for (let i = 0; i <= 16; i++) edge.push(c(W, 0.02 + k() * 0.05, B - ((B - D) * i) / 16))
  const spots = (m: number, f: string, seed: number, s: number) => { const q = rnd(seed); return many(m, () => p(patch(-1.7 + q() * 3.4, D + 0.1 + q() * 3.5, s * (0.5 + q()), s * (0.5 + q() * 0.8), q() * 1e6, F, 0.7, 9), f)) }
  // dried and split, like mud: plates with a dark gap between them
  const crack = () => { const q = rnd(91); return many(34, () => { const x = -1.6 + q() * 3.2, z = 1.8 + q() * 2.9, s = 0.12 + q() * 0.1, a = q() * 6; return l(d([F(x, z), F(x + Math.cos(a) * s, z + Math.sin(a) * s), F(x + Math.cos(a + 0.5) * s * 1.9, z + Math.sin(a + 0.5) * s * 1.9)], true) + `M${F(x, z)}L${F(x + Math.cos(a + 2.4) * s, z + Math.sin(a + 2.4) * s)}`, '#250d0a', 4 / z) }) }
  // the two grooves: they start square, where it stood, and bend once towards the door
  const mid = (t: number) => 0.2 - 0.2 * t, zz = (t: number) => 3.75 - (3.75 - 1.5) * t
  const groove = (o: number, w: number, j: number, seed: number, from = 0) => { const q = rnd(seed), a: Q[] = [], b: Q[] = []; for (let i = 0; i <= 22; i++) { const t = from + ((1 - from) * i) / 22, x = mid(t) + o; a.push(F(x - w / 2 - q() * j, zz(t))); b.unshift(F(x + w / 2 + q() * j, zz(t))) } return [...a, ...b] }
  const pair = (f: (o: number, i: number) => string) => f(-0.2, 1) + f(0.2, 2)
  return shot('#23271f', -2.6,
    pg([c(-W, 3, B), c(W, 3, B), c(W, 0, B), c(-W, 0, B)], '#83867a') + p(patch(0.5, 1.5, 1, 0.8, 3, (x, y) => c(x, y, B), 0.5), '#8e9184') + p(patch(-1.3, 1.9, 0.4, 0.9, 9, (x, y) => c(x, y, B), 0.6), '#73766b')
    + pg([c(-W, 3, B), c(-W, 0, B), c(-W, 0, 1.4), c(-W, 3, 1.4)], '#595d54') + pg([c(W, 3, B), c(W, 0, B), c(W, 0, 1.4), c(W, 3, 1.4)], '#6d7066')
    + [-0.63, 0.63].map((x) => l(d([c(x, 0, B), c(x, 3, B)], true), '#6a6d62', 1.6)).join('') + l(d([c(-W, 1.45, B), c(W, 1.45, B)], true), '#6a6d62', 1.6) + [3.2, 4.4].map((z) => l(d([c(-W, 0, z), c(-W, 3, z)], true), '#4a4e46', 1.8) + l(d([c(W, 0, z), c(W, 3, z)], true), '#5b5e55', 1.8)).join('')
    + [-1.5, -0.95, -0.3, 0.3, 0.95, 1.5].map((x) => { const a = c(x, 1.05, B), b = c(x, 1.85, B); return e(a[0], a[1], 1.7, '#4b4e46') + e(b[0], b[1], 1.7, '#4b4e46') }).join('')
    + (() => { const a = c(0, 2.12, B); return e(a[0], a[1], 34, '#a3a595', 17) + r(a[0] - 13, a[1] - 5, 26, 9, '#f4f3dc', 'rx="3"') + l(`M${a[0] - 13} ${a[1] - 6}v11M${a[0] - 4} ${a[1] - 6}v11M${a[0] + 5} ${a[1] - 6}v11M${a[0] + 13} ${a[1] - 6}v11M${a[0] - 15} ${a[1] - 6}h30`, '#3c4038', 1.6) })()
    + pg([F(-W, B), F(W, B), F(W, 1.4), F(-W, 1.4)], '#98968a') + pg([...edge, F(W, 1.55), F(-W, 1.55)], '#3f1c16')
    + p(patch(0, 3.2, 1.5, 1.2, 40, F, 0.4, 15), '#4f241b') + p(patch(0.1, 2.3, 1.25, 0.62, 44, F, 0.5, 15), '#5d2c20') + spots(26, '#3a1712', 11, 0.16) + spots(22, '#6f3827', 12, 0.1) + spots(26, '#85492f', 13, 0.045) + spots(20, '#2b100d', 15, 0.05) + crack()
    // the crust lifts like old paint: a dark lip and a light one
    + many(15, () => { const x = -1.6 + k() * 3.2, z = 1.9 + k() * 2.6, s = 0.07 + k() * 0.09; const a = F(x - s, z), b = F(x + s, z + 0.03), m = F(x, z - s * 0.8); return p(`M${a}Q${m} ${b}Q${m[0]} ${m[1] - 5} ${a}z`, '#8c4f38') + l(`M${a}Q${m[0]} ${m[1] + 1} ${b}`, '#260d0b', 1.6) })
    + pair((o, i) => pg(groove(o, 0.115, 0.03, i * 5), '#1f0b09')) + pair((o, i) => pg(groove(o + 0.006, 0.085, 0.014, i * 9, 0.012), '#8f8c7e')) + pair((o, i) => pg(groove(o + 0.03, 0.022, 0.008, i * 13, 0.03), '#bab7a6')) + pair((o, i) => pg(groove(o - 0.03, 0.012, 0.006, i * 17, 0.03), '#5f5d53'))
    + pair((o, i) => { const q = rnd(i * 77); return many(11, () => { const t = q(), x = mid(t) + o - 0.03 + q() * 0.06; return l(`M${F(x, zz(t))}L${F(x + 0.004, zz(Math.min(1, t + 0.1)))}`, '#6b4a3a', 0.6 + t * 1.6) }) })
    // what the drag pushed aside
    + pair((o, i) => { const q = rnd(i * 31); return many(20, (j) => { const t = 0.05 + j / 21, s = q() < 0.5 ? -1 : 1, a = F(mid(t) + o + s * (0.075 + q() * 0.05), zz(t)), w = 1 + t * 4.2 * (0.3 + q()); return p(`M${a[0] - w} ${a[1]}l${w * 0.6}-${w * 0.9} ${w} ${w * 0.1} ${w * 0.4} ${w * 0.9}z`, ['#7e3f2b', '#a05e42', '#5b271c'][j % 3]) }) })
    // threshold, frame and the open leaf
    + pg([F(-1, D), F(1, D), F(1, 1.5), F(-1, 1.5)], '#8d9793') + l(d([F(-1, D), F(1, D)], true), '#c5cdc6', 2.4) + pg([F(-1.4, 1.5), F(1.4, 1.5), F(1.6, 0.9), F(-1.6, 0.9)], '#4d534d') + l(d([F(-1, 1.5), F(1, 1.5)], true), '#2c312d', 4)
    + pair((o, i) => { const a = F(o - 0.05, D), b = F(o - 0.07, 1.5), g = F(o + 0.05, D), h = F(o + 0.07, 1.5); return l(`M${a}L${b}M${g}L${h}`, '#c3ccc3', 1.3) + l(`M${F(o, D)}L${F(o + 0.02 * i, 1.38)}`, '#59615c', 1.4) })
    + pg([c(-0.84, 0, 1.5), c(-0.84, 3, 1.5), c(-0.84, 3, D), c(-0.84, 0, D)], '#5f6f6d') + pg([c(0.84, 0, 1.5), c(0.84, 3, 1.5), c(0.84, 3, D), c(0.84, 0, D)], '#8ea19c')
    + pg([c(-0.84, 0, 1.5), c(-0.84, 3, 1.5), c(-1.02, 3, 1.5), c(-1.02, 0, 1.5)], '#a9bbb4') + pg([c(0.84, 0, 1.5), c(0.84, 3, 1.5), c(1.02, 3, 1.5), c(1.02, 0, 1.5)], '#c3d2c9') + pg([c(1.02, 0, 1.5), c(1.02, 3, 1.5), c(2, 3, 1.5), c(2, 0, 1.5)], '#7d8478')
    + l(d([c(0.84, 0, 1.5), c(0.84, 3, 1.5)], true), '#eef4ea', 2) + l(d([c(-0.84, 0, 1.5), c(-0.84, 3, 1.5)], true), '#3f4d4b', 2)
    + pg([c(-1.02, 0.02, 1.5), c(-1.02, 3, 1.5), c(-1.1, 3, 0.5), c(-1.1, 0.02, 0.5)], '#3f5150') + pg([c(-1.02, 0.02, 1.5), c(-1.02, 3, 1.5), c(-1.03, 3, 1.42), c(-1.03, 0.02, 1.42)], '#8fa39d')
    // the hasp by the right jamb, with no padlock in it
    + r(405, 118, 36, 21, '#5c6a67') + r(405, 116, 36, 20, '#93a5a0') + e(411, 126, 2.2, '#4a5755') + e(435, 126, 2.2, '#4a5755') + l('M416 126q0-10 7-10t7 10', '#3a4644', 4) + l('M417 124q1-7 6-7', '#e3ece4', 1.4) + p('M405 139l-22 3-3 13 4 9 21-6z', '#7c8f8a') + r(384, 146, 13, 6, '#2c3634', 'rx="3"')
    // the flake of paint
    + p('M342 314l12 3 25-2 10-9-6-2z', '#2c3936') + p('M340 309l5-10 14 1 5-4 19 3 3 8-9 1-5 5-16-2-7 2z', '#e9b02c') + p('M345 299l14 1 5-4 19 3-4 3-18 1-3 3-15-1z', '#ffd968') + p('M383 299l3 8-9 1-5 5 1-8 8-3z', '#8d8a7e') + l('M352 306l5-1M366 306l4 1', '#b37f14', 1.2),
    dim('ph1v', 245, 205, 330, '#080d0b', 0.85, 0.42))
}

/* One wall, from its two rooms: two prints held together with tape. The second stain is the first one turned round. */
const stain = (() => {
  // the head hangs forward, lower than the back; the arms hang too
  const parts: V[][] = [
    [[77, 48, 11], [71, 58, 12], [66, 69, 8]], [[80, 54, 8], [92, 52, 9], [104, 60, 13]],
    [[100, 60, 13], [110, 74, 19], [113, 94, 18], [109, 116, 14], [107, 134, 14]],
    [[104, 132, 10], [97, 154, 8.5], [93, 174, 7.5], [94, 198, 6], [93, 218, 6], [82, 222, 4]], [[112, 132, 10], [119, 154, 8.5], [121, 176, 7], [128, 200, 5.5], [131, 218, 6], [121, 223, 4]],
    [[98, 68, 8], [84, 92, 6.5], [74, 116, 5.5], [70, 140, 4.5], [68, 154, 6]], [[121, 72, 8], [138, 96, 6.5], [146, 120, 5.5], [147, 144, 4.5], [148, 156, 6]],
    [[66, 156, 2.2], [61, 166, 2], [60, 176, 1.5]], [[68, 157, 2.2], [66, 170, 2], [66, 181, 1.5]], [[71, 156, 2.2], [71, 168, 2], [72, 177, 1.5]],
    [[146, 157, 2.2], [142, 168, 2], [142, 178, 1.5]], [[149, 158, 2.2], [148, 171, 2], [149, 183, 1.5]], [[151, 156, 2.2], [154, 167, 2], [155, 175, 1.5]],
  ]
  const all = (f: string, g: number, j: number, s: number) => parts.map((b, i) => p(limb(b, g * (b[0][2] < 3 ? 0.5 : 1), j, s + i), f)).join('')
  const run = rnd(5), drips = many(17, (i) => { const x = [62, 70, 86, 98, 108, 118, 127, 142, 150][i % 9] + run() * 6, y = 100 + run() * 70; return i % 9 < 2 || i % 9 > 6 ? '' : `M${x.toFixed(1)} ${y.toFixed(1)}v${(30 + run() * 40).toFixed(1)}` })
  const spat = many(26, (i) => { const a = run() * 6.28, h = 66 + run() * 22, x = 106 + Math.cos(a) * h * 0.72, y = 128 + Math.sin(a) * h * 1.25; return y > 214 || y < 62 ? '' : p(patch(x, y, 1.6 + run() * 3, 1.6 + run() * 3.6, i, undefined, 0.6, 7), i % 3 ? '#8a451c' : '#23130f') })
  return p(patch(107, 229, 74, 9, 3, undefined, 0.3, 16), '#7a3a17') + op(0.35, all('#a8602c', 7, 8, 1)) + all('#8a451c', 4.5, 5.5, 30) + all('#4a2413', 2, 3, 60) + l(drips, '#8a451c', 5) + l(drips, '#120e11', 2.2) + spat
    + p(patch(107, 229, 60, 6, 9, undefined, 0.3, 16), '#120e11') + all('#120e11', 0, 1.5, 90) + l('M96 50q14 1 25 17M71 47q5-6 12-3M82 96q-7 12-10 24M142 104q4 9 4 20M92 160q-3 12-1 26M122 160q1 12 5 28', '#51465a', 2.2) + l('M107 53q8 4 13 11M124 78q4 9 2 20', '#9a90a5', 1.5) + l('M62 230q22 4 52 3', '#6b6070', 1.8)
})()
const twoWalls = () => {
  const wall = (id: string, base: string, lit: string[], lx: number, seed: number, extra: string, flip: boolean) => {
    const q = rnd(seed)
    return r(5, 7, 206, 280, '#0c1514', 'opacity="0.55" rx="2"') + r(0, 0, 206, 280, '#f7f2e2', 'rx="2"') + r(0, 275, 206, 5, '#d8cfb6') + `<clipPath id="${id}"><path d="M11 12h184v226H11z"/></clipPath><g clip-path="url(#${id})">` + r(0, 0, 206, 280, base)
      + e(lx, 120, 175, lit[0], 170) + e(lx, 118, 125, lit[1], 126) + e(lx, 116, 80, lit[2], 86)
      + l('M72-4V222M134-4V222M0 78H210M0 150H210', '#00000030', 1.8) + many(9, (i) => e(41 + (i % 3) * 62, 40 + Math.floor(i / 3) * 72, 2.6, '#0000004d')) + many(9, () => l(`M${q() * 200} ${q() * 210}l${6 + q() * 16} ${q() * 5}`, '#00000022', 1.5))
      + r(0, 222, 206, 30, '#4b4a43') + p('M0 222h206v5H0z', '#2f2f2b') + extra + (flip ? `<g transform="translate(206 0) scale(-1 1)">${stain}</g>` : stain) + '</g>'
  }
  const tape = (x: number, y: number, rot: number, w = 66) => at(x, y, p(`M${-w / 2}-11l3 3-3 4 3 4-3 4 3 4-3 3H${w / 2}l-3-3 3-4-3-4 3-4-3-4 3-3z`, '#e9d69a', 'opacity="0.86"') + r(-w / 2 + 4, -7, w - 8, 4, '#fbf0c4', 'opacity="0.7"'), 1, rot)
  // a rod with a band every ten centimetres, no numbers on it
  const rod = (x: number) => many(11, (i) => r(x, 14 + i * 19, 6, 19, i % 2 ? '#c5402b' : '#f3ecd8')) + r(x + 6, 14, 2, 210, '#00000040')
  return shot('#2f4b45', 0, r(-20, -20, 520, 400, '#35564e') + e(230, 160, 250, '#406459', 200) + e(230, 150, 170, '#4b7265', 140) + l('M-10 330L490 300', '#2a443e', 3) + l('M-10 336L490 306', '#5a8476', 2)
    + at(27, 42, wall('ph2a', '#8d8b7e', ['#a19e8e', '#b9b5a2', '#d2cdb6'], 60, 4, rod(22) + l('M190 0v222', '#6b6a60', 9) + l('M187 0v222', '#a5a392', 2) + r(182, 60, 17, 6, '#55544c') + r(182, 170, 17, 6, '#55544c'), false), 1, -3.2)
    + at(248, 32, wall('ph2b', '#6f7f86', ['#83949a', '#9caeb1', '#b9c9c6'], 146, 8, rod(178) + r(0, 60, 26, 164, '#3c4a4f') + r(0, 88, 28, 5, '#6d7d80') + r(0, 140, 28, 5, '#6d7d80') + r(2, 64, 18, 24, '#b98a4a') + r(4, 108, 16, 32, '#8f6a38') + r(0, 188, 24, 36, '#a2773d'), true), 1, 2.6)
    + tape(240, 66, -2, 62) + tape(238, 196, 3, 58) + tape(238, 300, -4, 62) + dim('ph2v', 236, 178, 330, '#0b1a18', 0.8, 0.5))
}

/* The steel corridor and the back of somebody who is almost as tall as the lamp. */
const paleBack = () => {
  const c = cam({ at: [0.42, 1.42, 0], f: 330, cx: 262, cy: 176 }), W = 1.35, H = 2.95, Z = 4.75, X = -0.62, F = c(X, 0, Z), k = 330 / Z / 100
  const q4 = (x: number, y0: number, y1: number, z0: number, z1: number, f: string, o = '') => pg([c(x, y0, z0), c(x, y1, z0), c(x, y1, z1), c(x, y0, z1)], f, o)
  const zs = [1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.5, 9, 11, 14], L = c(X + 0.13, 2.41, Z), T = c(X + 0.13, H, Z)
  const tone = (a: string[], i: number) => a[Math.min(a.length - 1, i)]
  const wl = ['#1e383d', '#29494d', '#3b6063', '#5d8480', '#5a817e', '#3c6063', '#284649', '#1b3337', '#13262a'], wr = ['#24434a', '#305359', '#416a6d', '#587f7f', '#527979', '#3b5f64', '#284649', '#1b3337', '#13262a'], fl = ['#1a2b2e', '#263b3d', '#3a5250', '#6d8176', '#6a7e74', '#3a5250', '#253a3c', '#182a2d', '#101e21']
  const man = p('M-15-114Q-19-88-16-62Q-18-36-13-12L-15-5Q-14-1-7-2L-5-13Q-3-38-6-60Q-3-88-1-110z', '#a9b0a4') + p('M-15-114Q-19-88-16-62Q-18-36-13-12L-11-12Q-13-36-12-62Q-14-90-9-112z', '#7b8a84')
    // near leg, the heel leaving the floor
    + p('M0-114Q-2-88 4-62Q3-38 7-16L4-6Q6 3 14 3Q19 2 17-6L14-17Q18-40 14-62Q19-88 16-114z', '#ddd9c8') + p('M0-114Q-2-88 4-62Q3-38 7-16L10-16Q7-38 8-62Q4-88 7-112z', '#a6ada1') + p('M5-6Q6 3 14 3Q19 2 17-6Q11-2 5-6z', '#8c8f84') + l('M5-61q4 3 8 0M-15-60q4 3 8 0', '#7f8a83', 1.6)
    // arms: a metre and a half each
    + p('M-23-189Q-32-180-33-160Q-34-138-37-116Q-40-92-37-66L-39-50Q-41-38-38-34L-35-44L-35-31L-32-44L-31-32L-29-46L-28-40L-28-60Q-30-90-29-114Q-25-140-20-166z', '#b4b9ac') + p('M-23-189Q-32-180-33-160Q-34-138-37-116Q-40-92-37-66L-34-62Q-36-92-33-116Q-30-140-28-162z', '#7f8d87')
    + p('M23-189Q32-181 33-160Q35-138 39-116Q41-92 38-66L41-50Q43-38 40-33L37-44L37-30L34-43L32-31L31-46L29-39L30-60Q31-90 30-114Q26-140 20-166z', '#ece8d6') + p('M20-168Q26-140 30-114Q31-90 30-60L33-60Q34-90 33-115Q30-142 26-168z', '#adb3a6') + l('M-36-116q3 3 6 1M31-115q4 2 7-1', '#7f8a83', 1.6)
    // trunk
    + p('M-8-196Q-22-194-26-184Q-25-166-19-152Q-13-138-13-128Q-18-118-17-108Q0-101 18-108Q18-118 13-128Q13-140 19-152Q25-166 26-184Q22-194 8-196z', '#ddd9c8') + p('M-8-196Q-22-194-26-184Q-25-166-19-152Q-13-138-13-128Q-18-118-17-108Q-10-105-5-105Q-8-118-5-130Q-9-150-10-168Q-12-184-3-194z', '#a9b0a4')
    + p('M8-196Q22-194 26-184L22-178Q14-187 4-188z', '#fbf8ea') + p('M-14-184Q-6-176-7-162Q-13-160-18-168z', '#87948d') + p('M15-184Q7-176 8-162Q14-160 19-168z', '#b0b5a8') + p('M16-183Q10-176 10-168Q16-170 19-176z', '#f5f1e1')
    + l('M-15-154q7 3 12 1M-13-147q6 3 10 1M-12-140q5 3 9 1M5-153q6 2 11-1M4-146q6 2 9-1M4-139q5 2 8-1', '#b3b8aa', 1.5) + many(15, (i) => e(0.6, -193 + i * 5.6, 1.7, i % 2 ? '#a3aa9f' : '#f7f4e6', 1.9)) + l('M0-110v6', '#7f8a83', 2)
    // the back of the head, bowed a little
    + p('M-5-206Q-6-198-10-194L10-194Q6-198 6-206z', '#a9b0a4') + p('M-13-221Q-14-238 0-238Q14-238 13-221Q13-210 10-204Q8-198 9-192H-9Q-8-198-10-204Q-13-210-13-221z', '#dcd8c7') + p('M-13-221Q-14-238 0-238Q-7-231-8-219Q-8-208-5-203Q-4-197-5-192H-9Q-8-198-10-204Q-13-210-13-221z', '#acb3a7') + p('M-6-236Q0-239 6-236Q12-232 12-224Q4-231-6-236z', '#fffdf0') + p('M-1-213Q3-206 2-192H-2Q-3-206-1-213z', '#a7aea2') + l('M-5-207Q-4-199-6-193M6-207Q5-199 7-193', '#b3b8ab', 1.5)
  return shot('#0c181b', 2.2,
    many(zs.length - 1, (i) => { const j = zs.length - 2 - i, a = zs[j], b = zs[j + 1]; return q4(-W, 0, H, a, b, tone(wl, j)) + q4(W, 0, H, a, b, tone(wr, j)) + pg([c(-W, 0, a), c(W, 0, a), c(W, 0, b), c(-W, 0, b)], tone(fl, j)) + pg([c(-W, H, a), c(W, H, a), c(W, H, b), c(-W, H, b)], tone(wl, j + (j < 3 ? -1 : 1)) ?? '#16292d')
      + [-W, W].map((x) => l(d([c(x, 0, b), c(x, H, b)], true), '#0f2023', 5 / b + 0.7) + l(d([c(x, 0, b - 0.03), c(x, H, b - 0.03)], true), '#8fb3ab', 2.4 / b, 'opacity="0.5"') + many(j < 7 ? 6 : 0, (m) => { const u = c(x, 0.25 + m * 0.5, b - 0.12); return e(u[0], u[1], 5 / b, '#a9c6bd', 7 / b, 'opacity="0.6"') })).join('') + l(d([c(-W, 0, b), c(W, 0, b)], true), '#12262a', 3 / b + 0.4) })
    + pg([c(-W, 0, 14), c(W, 0, 14), c(W, H, 14), c(-W, H, 14)], '#071013') + [-W, W].map((x) => q4(x, 0.95, 1.08, 1, 14, '#c5563a', 'opacity="0.75"') + q4(x, 0, 0.14, 1, 14, '#0f2023')).join('')
    // a closed door on the right, a pipe along the ceiling
    + q4(W, 0, 2.15, 2.9, 3.95, '#1d3a40') + q4(W, 0.05, 2.07, 3, 3.86, '#6b9490') + q4(W, 1.35, 1.75, 3.25, 3.6, '#12262a') + q4(W, 0.95, 1.02, 3.05, 3.25, '#dfe9de') + pg([c(0.8, H - 0.05, 1), c(1, H - 0.05, 1), c(1, H - 0.05, 14), c(0.8, H - 0.05, 14)], '#41625f') + pg([c(0.8, H - 0.05, 1), c(0.86, H - 0.05, 1), c(0.86, H - 0.05, 9), c(0.8, H - 0.05, 9)], '#5f837d')
    // the pool under the lamp
    + p(patch(X + 0.3, Z, 1.0, 1.15, 2, (x, z) => c(Math.max(-W, Math.min(W, x)), 0, z), 0.04, 24), '#a3ab93') + p(patch(X + 0.25, Z, 0.62, 0.7, 2, (x, z) => c(Math.max(-W, x), 0, z), 0.04, 24), '#cfcfae')
    + p(d([-1, -0.85, -0.65, -0.4, -0.15, 0.15, 0.4, 0.65, 0.85, 1].map((t) => c(-W, 2.25 * (1 - t * t), Z + t * (t < 0 ? 1.05 : 1.35)))), '#7fa297') + q4(-W, 0.95, 1.08, Z - 0.8, Z + 1.05, '#d4694a') + q4(-W, 0, 0.14, Z - 1.05, Z + 1.35, '#29403f')
    // almost straight under the lamp, its shadow is a puddle at the feet that just reaches the wall
    + p(patch(X - 0.2, Z + 0.02, 0.5, 0.24, 5, (x, z) => c(Math.max(-W, x), 0, z), 0.1, 14), '#33443f')
    + l(`M${L[0]} ${L[1] - 16}L${T}`, '#0b1517', 2.4) + at(F[0], F[1], man, +k.toFixed(3)) + e(L[0], L[1] - 1, 26, '#fff6c9', 11, 'opacity="0.35"') + p(`M${L[0] - 17} ${L[1] - 5}q3-13 17-13t17 13z`, '#18292c') + p(`M${L[0] - 12} ${L[1] - 9}q4-7 12-7-5 3-6 7z`, '#6f918b') + e(L[0], L[1] - 5, 14, '#fffbe0', 3.8),
    dim('ph3v', 212, 186, 320, '#050d10', 0.9, 0.35))
}

/* Ward two: the lamp is behind the curtain, and so is he. */
const curtain = () => {
  const c = cam({ at: [0, 1.4, 0], f: 330, cy: 120 }), F = (x: number, z: number) => c(x, 0, z), Z = 3.9, k = rnd(21)
  const top = 6, bot = c(0, 0.16, Z)[1], x0 = 62, x1 = 446, folds = 17, w = (x1 - x0) / folds
  const cloth = ['#b48a4e', '#c9a05c', '#dcb870', '#eccf87', '#f7e2a4', '#fdf0c2']
  const tone = (x: number, s = 0) => cloth[Math.max(0, Math.min(5, Math.round(5.2 - Math.abs(x - 262) / 42 + s)))]
  const hem = (a: number) => bot + Math.sin(a * 2.1) * 3
  // him, from the hood to the hem, facing left
  const him = p('M262 44Q250 43 243 52Q238 59 238 68Q218 72 202 84Q188 95 181 111Q194 103 208 98Q225 92 240 90Q242 97 246 101L245 108Q229 112 220 128Q211 144 203 164L190 180L176 186Q169 189 171 196L177 201L188 200L197 195Q209 186 217 172Q214 200 207 226L311 226Q308 190 301 166Q299 140 294 126Q289 112 277 108L276 101Q283 92 283 74Q281 46 262 44z', '#2a1c33')
    + p('M150 204Q150 199 156 199H200Q206 199 207 204L212 232Q212 237 207 237H149Q144 237 144 232z', '#2a1c33') + l('M163 200q0-11 15-11t15 11', '#2a1c33', 4.5)
  const sheet = 'M126 274Q128 250 150 246Q166 243 176 252Q190 232 216 222Q246 211 282 216Q312 219 328 232Q340 222 356 222Q382 224 390 244Q400 252 404 274L410 306Q396 300 386 307Q370 300 356 308Q338 300 322 309Q300 301 284 309Q262 301 246 308Q226 300 210 307Q190 300 176 306Q156 300 140 306Q130 300 120 304z'
  return shot('#0f2326', -1.8,
    r(-40, -60, 560, 340, '#1d3b3e') + r(-40, 130, 560, 130, '#17312f') + r(-40, 126, 560, 5, '#325a55') + pg([F(-4, 4.4), F(4, 4.4), F(2.4, 0.9), F(-2.4, 0.9)], '#22403f') + many(6, (j) => many(12, (i) => ((i + j) % 2 ? '' : pg([F(-3 + i * 0.5, 4.4 - j * 0.5), F(-2.5 + i * 0.5, 4.4 - j * 0.5), F(-2.5 + i * 0.5, 3.9 - j * 0.5), F(-3 + i * 0.5, 3.9 - j * 0.5)], '#2d5350'))))
    // light that escapes under the hem
    + p(`M${x0 + 20} ${bot + 14}L${x1 - 20} ${bot + 14}L${x1 + 40} 330L${x0 - 30} 330z`, '#6d7f58', 'opacity="0.55"') + p(`M${x0 + 90} ${bot + 14}L${x1 - 70} ${bot + 14}L${x1 - 50} 322L${x0 + 70} 322z`, '#b7a765', 'opacity="0.5"') + r(x0 + 4, bot - 6, x1 - x0 - 8, 22, '#e9cf86') + p(`M218 ${bot - 4}h36v17q-22 4-38 0zM268 ${bot - 4}h34v17q-16 4-34 0z`, '#2a1c33')
    // the next bed, asleep and empty
    + l('M-10 214h52M-10 178h46M36 168v106M8 178v36', '#5f817b', 4) + r(-20, 206, 62, 16, '#a9bcae') + r(-20, 220, 62, 9, '#6f8a80') + r(4, 140, 24, 32, '#cfd6c2') + l('M9 149h14M9 156h14M9 163h8', '#6f8a80', 2)
    // the curtain
    + many(folds, (i) => { const a = x0 + i * w, b = a + w; return p(`M${a} ${top}L${b} ${top}L${b + 0.4} ${hem(i + 1)}Q${a + w / 2} ${bot + 7} ${a} ${hem(i)}z`, tone(a + w / 2)) + p(`M${a + w * 0.62} ${top}L${b + 0.3} ${top}L${b + 0.3} ${hem(i + 1)}L${a + w * (0.7 + k() * 0.12)} ${bot + 4}z`, tone(a + w / 2, -1.1)) + p(`M${a + w * 0.16} ${top}h${w * 0.2}L${a + w * 0.3} ${bot + 2}z`, tone(a + w / 2, 1)) })
    + op(0.9, him) + `<clipPath id="ph4c">${him}</clipPath><g clip-path="url(#ph4c)">` + many(folds, (i) => { const a = x0 + i * w; return p(`M${a + w * 0.66} 40h${w * 0.3}L${a + w * 0.96} ${bot + 2}h${-w * 0.2}z`, '#120a1c', 'opacity="0.45"') + p(`M${a + w * 0.18} 40h${w * 0.14}L${a + w * 0.28} ${bot + 2}z`, '#a87f63', 'opacity="0.2"') }) + '</g>'
    + r(-30, 0, 540, 6, '#89a49b') + r(-30, 5, 540, 3, '#0f2326') + many(folds + 1, (i) => l(`M${x0 + i * w} 5v7`, '#e6e3c8', 2.4))
    // the stretcher, dark on our side, lit from behind along the top
    + '<g transform="translate(122 56) scale(0.82)">' + e(268, 346, 168, '#0b191b', 11) + l('M150 306L170 340M388 306L368 340M170 324H368', '#4f6d69', 5) + l('M150 306L170 340M388 306L368 340', '#8aa79f', 1.6) + [166, 372].map((x) => e(x, 343, 9, '#0a1517') + e(x, 343, 3.6, '#8aa79f')).join('') + r(108, 284, 322, 13, '#8aa79f', 'rx="5"') + r(108, 292, 322, 6, '#3f5a57', 'rx="3"') + r(112, 268, 312, 18, '#4d6663', 'rx="6"')
    // four legs folded under the cloth, a hoof that nobody covered
    + p('M128 280l-24 5-5 9 11 5 26-6z', '#5b3f2e') + p('M108 284l-12 5-3 9 8 3 11-4z', '#1a1012') + l('M96 298l8-10', '#5b3f2e', 1.6)
    + p(sheet, '#8ea39c') + p('M126 274Q128 250 150 246Q166 243 176 252Q190 232 216 222Q246 211 282 216Q312 219 328 232Q340 222 356 222Q382 224 390 244Q400 252 404 274Q392 256 372 244Q352 236 332 248Q300 228 262 232Q220 236 192 262Q172 254 152 258Q134 262 126 274z', '#f8e7b4') + p('M176 252Q166 262 164 280L158 302L172 304Q176 276 190 262z', '#667c78') + p('M328 232Q318 250 322 280L318 306L332 303Q334 266 346 240z', '#667c78') + p('M226 262Q220 284 224 304L236 304Q232 282 242 262zM276 256Q274 284 282 306L292 304Q286 280 290 258zM372 256Q372 282 378 302L388 304Q386 276 384 256z', '#748a84') + l('M204 258Q236 240 284 246M196 278Q206 266 220 260M352 250Q366 248 378 258M140 270Q150 264 162 268', '#c2cbb8', 2.4) + '</g>',
    dim('ph4v', 262, 160, 330, '#06110f', 0.85, 0.45))
}

/* The flash in the tunnel: three of them, all turning away. */
const beast = (o: { head: number; jaw: number; near: V[][]; far: V[][] }, id: string) => {
  const S = ['#3d0a11', '#74141d', '#a8252f', '#d65a52', '#ffe3dc'], body: V[] = [[96, -66, 16], [78, -80, 28], [44, -88, 28], [6, -88, 32], [-32, -92, 35], [-62, -98, 24], [-84, -100, 17]]
  const claws = (g: V[]) => { const [x, y] = g[g.length - 1]; return [-9, -2, 5].map((h) => p(`M${x + h - 4} ${y - 1}l-9 7 12-3z`, '#f0dcc0')).join('') }
  const leg = (g: V[], near: boolean) => p(limb(g), near ? S[1] : S[0]) + claws(g) + (near ? p(limb(g.map(([x, y, w]): V => [x - w * 0.22, y - w * 0.12, w * 0.62])), S[2]) + l(d(g.slice(0, 4).map(([x, y]): Q => [x, y]), true), '#f2b5a4', 2.6, 'opacity="0.45"') + l(`M${g[1][0] - g[1][2] * 0.6} ${g[1][1] - 8}Q${g[1][0] - g[1][2] * 0.5} ${g[1][1] + 4} ${g[2][0] - g[2][2] * 0.5} ${g[2][1] - 4}`, S[4], 2) : '')
  const spine = many(13, (i) => { const t = i / 12, x = -78 + t * 164, y = -118 - Math.sin(t * 2.6 + 0.3) * 8 + (t > 0.75 ? (t - 0.75) * 90 : 0), h = 15 + Math.sin(t * 3.1) * 17; return p(`M${x - 6} ${y + 7}Q${x + 2} ${y - h * 0.5} ${x + 12} ${y - h}Q${x + 9} ${y - h * 0.4} ${x + 7} ${y + 8}z`, i % 2 ? '#5f1018' : '#8a1a23') + l(`M${x + 3} ${y - h * 0.3}L${x + 11} ${y - h * 0.94}`, '#ffb9a8', 1.4) })
  const teeth = (x0: number, x1: number, c: number, y0: number, y1: number, h: number) => many(c, (i) => { const t = i / (c - 1), x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t, k = h * (0.7 + 0.45 * Math.abs(Math.sin(i * 2.3))); return p(`M${x - 1.7} ${y}L${x - 1} ${y + k}L${x + 1.7} ${y}z`, '#fff3d6') })
  const head = at(-84, -102, at(0, 4, p('M10-6Q-14 6-34 8L-92 6Q-101 8-97 15Q-60 26-22 22Q4 20 14 6z', S[1]) + p('M-6 10Q-40 13-94 9Q-60 18-26 15z', S[3]) + teeth(-90, -30, 14, 7, 9, -13), 1, -o.jaw)
    + p('M14-20Q-8-32-34-26Q-70-19-100-10Q-109-6-104 2Q-70 6-34 8Q-4 12 14 8z', S[1]) + p('M10-21Q-10-30-34-24Q-70-17-99-8Q-70-6-36-4Q-6-2 12-8z', S[2]) + p('M0-24Q-16-28-36-22Q-62-16-84-10Q-60-13-36-14Q-12-15 0-24z', S[3]) + l('M-8-24Q-24-26-44-19M-58-15l-12 3', S[4], 2.8) + l('M-100 1Q-68 5-34 7Q-16 8-6 4', S[0], 2.4) + l('M-97-4l-4 1', S[0], 2.6) + teeth(-99, -28, 17, 1, 7, 15), 1, o.head)
  return o.far.map((g) => leg(g, false)).join('') + spine + head + p(limb(body), S[1]) + `<clipPath id="${id}"><path d="${limb(body)}"/></clipPath><g clip-path="url(#${id})">` + p('M-110-140Q-40-140 100-110L110-84Q50-104 0-98Q-50-92-100-98z', S[2]) + p('M-60-40Q0-66 100-46V-30H-60z', S[0])
    // see-through: ribs, a spine, something dark further in
    + op(0.5, p(patch(8, -78, 24, 14, 4), '#3a0a12')) + many(8, (i) => l(`M${-36 + i * 11} -112Q${-48 + i * 11} -88 ${-32 + i * 11} -64`, '#ffc2ae', 3, 'opacity="0.5"')) + l('M-84-104Q-30-118 20-108T98-78', '#ffd2bf', 5, 'opacity="0.5" stroke-dasharray="4 6"') + '</g>'
    + l('M-56-119Q-34-124-12-117M10-117Q34-118 52-111M66-104l12 6', S[4], 3.4) + l('M-44-108Q-30-111-20-107', '#ffffff', 2.6) + o.near.map((g) => leg(g, true)).join('')
}
const tunnel = () => {
  const c = cam({ at: [0.1, 1.35, 0], f: 320, cx: 236, cy: 152 }), W = 2.5, F = (x: number, z: number) => c(x, 0, z)
  const arc = (z: number, g = 0) => Array.from({ length: 19 }, (_, i) => { const a = (i / 18) * Math.PI; return c(-Math.cos(a) * (W - g), 1.3 + Math.sin(a) * (1.95 - g), z) })
  const zs = [0.9, 1.7, 2.6, 3.6, 4.7, 6, 7.6, 10, 14], wall = ['#c9c4ad', '#b3af9b', '#97968a', '#757970', '#525b58', '#333f41', '#1d282c', '#11191d'], flo = ['#a9a592', '#96937f', '#7b7b6c', '#5d6259', '#404a48', '#273236', '#172125', '#0d1418']
  const ring = (i: number) => { const a = zs[i], b = zs[i + 1], A = arc(a), B = arc(b)
    return pg([F(-W, a), F(W, a), F(W, b), F(-W, b)], flo[i]) + pg([F(-W, a), A[0], B[0], F(-W, b)], wall[i]) + pg([F(W, a), A[18], B[18], F(W, b)], wall[i]) + many(18, (m) => pg([A[m], A[m + 1], B[m + 1], B[m]], wall[i], `stroke="${wall[i]}" stroke-width="0.7"`)) + pg([F(-W, a), A[0], A[1], A[2], A[3], B[3], B[2], B[1], B[0], F(-W, b)], '#0a1216', 'opacity="0.2"') + pg([F(W, a), A[18], B[18], F(W, b)], '#0a1216', 'opacity="0.2"') + pg([F(W, a), c(W, 0.35, a), c(W, 0.35, b), F(W, b)], '#0a1216', 'opacity="0.35"') + pg([F(-W, a), c(-W, 0.35, a), c(-W, 0.35, b), F(-W, b)], '#0a1216', 'opacity="0.35"') + l(d([F(-W, b), ...B, F(W, b)], true), '#0f181b', 7 / b + 0.5, 'opacity="0.7"') + l(d(arc(b - 0.05), true), '#fff9e0', 2.6 / b, 'opacity="0.35"') }
  const at3 = (x: number, z: number, k: number, flip: number, rot: number, s: string) => { const q = F(x, z), m = (320 / z / 100) * k; return e(q[0], q[1] - 2, 112 * m, '#071014', 13 * m, 'opacity="0.8"') + `<g transform="translate(${q[0]} ${q[1]}) rotate(${rot}) scale(${(m * flip).toFixed(3)} ${m.toFixed(3)})">${s}</g>` }
  const walk = beast({ head: -14, jaw: 17, near: [[[-36, -78, 23], [-52, -46, 14], [-44, -20, 9], [-60, -5, 9]], [[74, -72, 27], [48, -46, 17], [76, -24, 9], [58, -5, 9]]], far: [[[-14, -76, 18], [2, -44, 12], [-10, -20, 8], [-24, -9, 8]], [[92, -66, 22], [104, -42, 14], [122, -24, 8], [106, -8, 8]]] }, 'ph5a')
  const crouch = beast({ head: 12, jaw: 10, near: [[[-38, -78, 23], [-14, -50, 14], [-34, -26, 9], [-50, -5, 9]], [[74, -72, 27], [92, -44, 17], [104, -20, 9], [88, -5, 9]]], far: [[[-46, -80, 18], [-78, -54, 12], [-88, -28, 8], [-104, -12, 8]], [[66, -66, 22], [36, -40, 14], [50, -20, 8], [34, -8, 8]]] }, 'ph5b')
  const rear = beast({ head: 9, jaw: 20, near: [[[-34, -80, 23], [-26, -50, 14], [-44, -24, 9], [-58, -5, 9]], [[74, -72, 27], [60, -44, 17], [84, -22, 9], [68, -5, 9]]], far: [[[-52, -84, 18], [-70, -58, 12], [-66, -34, 8], [-82, -18, 8]], [[94, -66, 22], [84, -40, 14], [100, -22, 8], [86, -10, 8]]] }, 'ph5c')
  const wet = (x: number, z: number, a: number, b: number, s: number, f: string) => p(patch(x, z, a, b, s, F, 0.5), f)
  const q = rnd(6)
  return shot('#0b1216', 3.4, r(-60, -60, 600, 480, '#0b1216') + many(zs.length - 1, (i) => ring(zs.length - 2 - i))
    // a cable along the wall and the three broken lamps
    + l(d(Array.from({ length: 24 }, (_, i): Q => { const z = 1 + i * 0.32; return c(W - 0.04, 1.5 - 0.07 * Math.abs(Math.sin(i * 0.785)), z) }), true), '#1c2629', 3.4) + many(4, (i) => { const u = c(W - 0.04, 1.5, 1 + i * 1.28); return r(u[0] - 3, u[1] - 4, 6, 8, '#2c3638') })
    + [2.2, 3.5, 5.2].map((z) => { const u = c(0, 3.17, z), k = 3.2 / z; return l(`M${u[0] - 15 * k} ${u[1]}h${30 * k}`, '#2c3638', 6 * k) + l(`M${u[0] - 12 * k} ${u[1]}q0 ${18 * k} ${12 * k} ${18 * k}t${12 * k} ${-18 * k}M${u[0]} ${u[1]}v${17 * k}`, '#3d494a', 2 * k) + p(`M${u[0] - 6 * k} ${u[1] + 2 * k}l${2 * k} ${7 * k} ${3 * k} ${-3 * k} ${2 * k} ${5 * k} ${4 * k} ${-9 * k}z`, '#eef3e2') }).join('')
    + wet(-0.7, 2.5, 0.75, 0.42, 3, '#5f6458') + wet(-0.7, 2.5, 0.55, 0.28, 3, '#e9ead6') + wet(1.1, 3, 0.8, 0.36, 8, '#4d544d') + wet(1.15, 2.95, 0.5, 0.16, 8, '#9aa294') + wet(0.2, 4, 1.1, 0.3, 12, '#3a4543')
    + at3(-0.35, 6.4, 1.3, -1, -19, rear) + at3(-1.62, 5.3, 1, 1, 2, walk) + at3(1.42, 4.9, 1, -1, -1, crouch)
    + many(16, () => { const a = F(-1 + q() * 2, 1.9 + q() * 1.4); return p(`M${a}l${3 + q() * 5}-${2 + q() * 3} ${1 + q() * 3} ${3 + q() * 2}z`, q() < 0.5 ? '#ffffff' : '#c9d3cb') }),
    dim('ph5v', 240, 196, 330, '#04090c', 0.72, 0.5))
}

export const PHOTOS: Record<string, string> = {
  'empty-cell-floor': cell(),
  'wall-two-sides': twoWalls(),
  'pale-back': paleBack(),
  'curtain-beak': curtain(),
  'tunnel-red-pack': tunnel(),
  ...PHOTOS2,
}
