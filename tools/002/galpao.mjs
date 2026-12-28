// node tools/002/galpao.mjs test|...   The warehouse: the still view, the breaths, the door, and what is moved about.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { trace } from './trace.mjs'
import { TALL, WIDE, hall } from './hall.mjs'
import { clean, develop, keep, load, png } from './post.mjs'
export const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../rascunho/002/luz')
/** The first photograph, as light, for what is seen through the hatch. */
export const window0 = (n = 'antes') => { const f = path.join(OUT, n + '.luz'); if (!fs.existsSync(f)) return null; const l = clean(load(f)), p = new Float32Array(new SharedArrayBuffer(l.rgb.length * 4)); p.set(l.rgb); return { w: l.w, h: l.h, p } }
export const LOOK = { exposure: 1.25, wb: [0.98, 1, 1.03], glow: 0.22, grain: 0.03, vig: 0.2, sat: 1 }
if (process.argv[2] === 'test') {
  const [, , , view = 'wide', q = '0.4', spp = '32', extra = '{}'] = process.argv, W = view === 'wide' ? [1600, 1000] : [900, 1560]
  const s = hall({ view, tubes: view === 'wide', things: ['cage', 'bed', 'person'], fine: 700, ...JSON.parse(extra) }); s.tex = window0()
  const im = await trace(s, { ...(view === 'wide' ? WIDE : TALL), ...(JSON.parse(extra).cam || {}) }, { w: Math.round(W[0] * +q), h: Math.round(W[1] * +q), spp: +spp, bounces: 6, clamp: 8, crop: JSON.parse(extra).crop, aspect: W[0] / W[1] })
  keep(path.join(OUT, `teste-${view}.luz`), im); png(path.join(OUT, `teste-${view}.png`), develop(clean(im), LOOK))
}

/** Everything the page needs of the warehouse, for one view. node tools/002/galpao.mjs lote wide|tall [parts] [--spp] */
const SIZE = { wide: [1600, 1000], tall: [1080, 1872] }
/** Which part of the frame each picture covers: x0, y0, x1, y1. */
export const CROP = {
  wide: { lump: [0.255, 0.115, 0.895, 0.815], door: [0.315, 0.38, 0.6, 0.86] },
  tall: { lump: [0.0, 0.345, 0.985, 0.745], door: [0.115, 0.5, 0.56, 0.87] },
}
const DOORS = [0, 0.03, 0.07, 0.12, 0.18, 0.25, 0.33, 0.42, 0.51], WHEELS = [0.04, 0.08, 0.12, 0.16], BREATHS = 9
if (process.argv[2] === 'lote') {
  const view = process.argv[3], parts = (process.argv[4] || 'plate,breath,door,things').split(','), k = +(process.argv[5] || 1), q = +(process.argv[6] || 1), [FW, FH] = SIZE[view], cam = view === 'wide' ? WIDE : TALL, tex = window0(), tubes = view === 'wide', asp = FW / FH
  const { THREE } = await import('./geo.mjs'), { SPOT } = await import('./hall.mjs'), { mouth } = await import('./lump.mjs')
  const meta = path.join(OUT, `galpao-${view}.json`), M = fs.existsSync(meta) ? JSON.parse(fs.readFileSync(meta)) : {}, note = (n, v) => { M[n] = v; fs.writeFileSync(meta, JSON.stringify(M, null, 1)) }
  const shoot = async (o, crop, spp, more = {}) => { const s = hall({ view, tubes, ...o }); s.tex = tex; return trace(s, cam, { w: Math.round((crop[2] - crop[0]) * FW * (more.k || q)), h: Math.round((crop[3] - crop[1]) * FH * (more.k || q)), spp: Math.round(spp * k), bounces: 6, clamp: 6, crop, aspect: asp, ...more }) }
  const vig = (im, crop) => { im.crop = crop; return im }, dev = (im, crop, a) => develop(clean(im), { ...LOOK, grain: 0, vig: 0, glow: a ? 0 : LOOK.glow, alpha: a })
  const full = [0, 0, 1, 1]
  if (parts.includes('plate')) { const im = await shoot({}, full, 150); keep(path.join(OUT, `g-${view}-plate.luz`), im); png(path.join(OUT, `g-${view}-plate.png`), dev(vig(im, full), full)); note('plate', full) }
  if (parts.includes('breath')) for (let i = 1; i <= BREATHS; i++) { const c = CROP[view].lump, im = await shoot({ breath: i / BREATHS }, c, 100); png(path.join(OUT, `g-${view}-b${i}.png`), dev(im, c)); note('lump', c) }
  if (parts.includes('door')) { const c = CROP[view].door; let i = 0; for (const o of [...DOORS.map((door) => ({ door })), ...WHEELS.map((wheel) => ({ door: 0, wheel }))]) { const im = await shoot({ ...o, light: Math.min(1, 0.25 + (o.door || 0) * 2.2) * (o.door ? 1 : 0.4) }, c, 130); png(path.join(OUT, `g-${view}-${i < DOORS.length ? 'd' + i : 'w' + (i - DOORS.length + 1)}.png`), dev(im, c)); i++ } note('door', c) }
  // the same open hatch once the room has gained the lamp and the rug
  if (parts.includes('after')) { const c = CROP[view].door, s = hall({ view, tubes }); s.tex = window0('um'); const im = await trace(s, cam, { w: Math.round((c[2] - c[0]) * FW * q), h: Math.round((c[3] - c[1]) * FH * q), spp: Math.round(130 * k), bounces: 6, clamp: 6, crop: c, aspect: asp }); png(path.join(OUT, `g-${view}-after.png`), dev(im, c)) }
  if (parts.includes('things')) {
    const mo = mouth(), S = SPOT[view], at = [mo.at[0] + Math.sin(mo.az) * 0.78 + 0.05, 0, mo.at[2] + Math.cos(mo.az) * 0.78], mid = [0.55, 0, 3.6]
    // the frame round a thing: the box of its own points, seen by the camera
    const C = new THREE.PerspectiveCamera(cam.fov, asp, 0.1, 100); C.position.set(...cam.at); C.lookAt(...cam.to); C.updateMatrixWorld(); C.updateProjectionMatrix()
    const see = (p) => { const v = new THREE.Vector3(...p).project(C); return [(v.x + 1) / 2, (1 - v.y) / 2] }
    const LIST = { cage0: [{ things: ['cage'], eat: 0 }, S.cage, 'cage'], cage1: [{ things: ['cage'], eat: 1 }, S.cage, 'cage'], cage2: [{ things: ['cage'], eat: 2 }, S.cage, 'cage'], bed: [{ things: ['bed'] }, S.bed, 'bed'], stand: [{ things: ['person'] }, S.person, 'person'], walk: [{ things: ['person'], pose: 'walk', personAt: mid, face: Math.PI + 0.42 }, mid, 'person'], step: [{ things: ['person'], pose: 'step', personAt: at, face: mo.az + Math.PI }, at, 'person'], belt: [{ things: ['belt'] }, S.belt, 'belt'], ...(view === 'wide' ? { beltup: [{ things: ['belt'] }, S.belt, 'belt'] } : {}) }
    const pick = process.argv[7] ? process.argv[7].split(',') : Object.keys(LIST)
    for (const n of pick) {
      const [o, p, g] = LIST[n], s = hall({ view, lump: false, ...o }), gi = s.groups.indexOf(g); let x0 = 9, y0 = 9, x1 = -9, y1 = -9
      s.g.forEach(([v], i) => { if (v !== gi) return; const P = s.p[i]; for (let a = 0; a < P.length; a += 9) { const [x, y] = see([P[a], P[a + 1], P[a + 2]]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } })
      const w = x1 - x0, h = y1 - y0, c = [x0 - w * 0.14 - 0.01, y0 - 0.01, x1 + w * 0.14 + 0.01, y1 + h * 0.06 + 0.012].map((v) => Math.round(v * 1000) / 1000), kk = n === 'beltup' ? 2.4 : n === 'belt' ? 1.7 : q
      const im = await shoot(o, c, 130, { only: [g], k: kk }), sk = 0.5, a = await shoot(o, c, 70, { floorOnly: 'floor', k: kk * sk }), b = await shoot({}, c, 70, { floorOnly: 'floor', k: kk * sk })
      // the shadow is what the floor loses when the thing is there
      const W = a.w, H = a.h, sh = new Float32Array(W * H), wt = new Float32Array(W * H), lum = (q1, i) => q1.rgb[i * 3] + q1.rgb[i * 3 + 1] + q1.rgb[i * 3 + 2]
      for (let i = 0; i < W * H; i++) if (a.a[i] > 0.6 && b.a[i] > 0.6) { sh[i] = lum(a, i) / a.a[i]; wt[i] = lum(b, i) / b.a[i] }
      const soft = (f, r) => { const t = new Float32Array(f.length), u = new Float32Array(f.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let j = -r; j <= r; j++) { const q1 = x + j; if (q1 >= 0 && q1 < W) v += f[y * W + q1] } t[y * W + x] = v } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = 0; for (let j = -r; j <= r; j++) { const q1 = y + j; if (q1 >= 0 && q1 < H) v += t[q1 * W + x] } u[y * W + x] = v } return u }
      const A = soft(sh, 3), B = soft(wt, 3), A2 = soft(sh, 9), B2 = soft(wt, 9), cl = clean(im, { steps: 3 }), N = im.w * im.h, un = { ...cl, rgb: new Float32Array(N * 3) }; for (let i = 0; i < N; i++) for (let j = 0; j < 3; j++) un.rgb[i * 3 + j] = im.a[i] > 0.004 ? cl.rgb[i * 3 + j] / im.a[i] : 0
      const d = develop(un, { ...LOOK, grain: 0, vig: 0, glow: 0, alpha: im.a })
      for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) { const i = y * im.w + x, u = Math.min(W - 1, (x * sk) | 0), v = Math.min(H - 1, (y * sk) | 0), j = v * W + u, r = B[j] > 1e-4 ? A[j] / B[j] : B2[j] > 1e-4 ? A2[j] / B2[j] : 1, ed = Math.min(1, Math.min(x, im.w - 1 - x) / (im.w * 0.09), Math.min(y, im.h - 1 - y) / (im.h * 0.035)), s1 = Math.max(0, Math.min(0.88, (1 - Math.min(1, r) - 0.045) * 1.06)) * (y1 ? ed : 1) * (n === 'beltup' ? 0 : 1), al = im.a[i], o1 = al + s1 * (1 - al); for (let q1 = 0; q1 < 3; q1++) d.p[i * 4 + q1] = o1 > 0 ? Math.round((d.p[i * 4 + q1] * al) / o1) : 0; d.p[i * 4 + 3] = Math.round(o1 * 255) }
      png(path.join(OUT, `g-${view}-${n}.png`), d); note(n, { crop: c, at: p })
    }
  }
}
