// From light to a picture: clean the noise, expose, bend the tones like film, a little glow round the lamps, grain. And a PNG writer.
import zlib from 'node:zlib'
import fs from 'node:fs'

/** Edge-aware smoothing in rings (à trous) of the light alone: the colour of things is taken out first and put back after. */
export function clean(im, { steps = 4, sl = 3, sz = 0.03, sn = 40, sa = 14 } = {}) {
  const { w, h, rgb, alb, nrm, z } = im, n = w * h, L = new Float32Array(n * 3), O = new Float32Array(n * 3)
  const al = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) { al[i] = Math.max(alb[i], 0.02); L[i] = Math.log1p(Math.max(0, rgb[i]) / al[i]) }
  // what does not match any of its neighbours is a stray ray
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) for (let c = 0; c < 3; c++) { let m = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) m = Math.max(m, L[((y + j) * w + x + i) * 3 + c]); const k = (y * w + x) * 3 + c; if (L[k] > m) L[k] = m }
  const K = [0.375, 0.25, 0.0625]
  let A = L, B = O
  for (let s = 0; s < steps; s++) {
    const d = 1 << s, lum = sl / (1 + s * 1.1)
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const p = y * w + x, a = p * 3, zp = z[p]; let r = 0, g = 0, b = 0, t = 0
      const l0 = A[a] + A[a + 1] + A[a + 2]
      for (let j = -2; j < 3; j++) { const yy = y + j * d; if (yy < 0 || yy >= h) continue
        for (let i = -2; i < 3; i++) { const xx = x + i * d; if (xx < 0 || xx >= w) continue
          const q = yy * w + xx, e = q * 3
          const dn = Math.max(0, 1 - (nrm[a] * nrm[e] + nrm[a + 1] * nrm[e + 1] + nrm[a + 2] * nrm[e + 2])), dz = Math.abs(z[q] - zp) / (zp * sz * Math.max(1, Math.hypot(i, j) * d * 0.5) + 1e-4), da = Math.abs(alb[a] - alb[e]) + Math.abs(alb[a + 1] - alb[e + 1]) + Math.abs(alb[a + 2] - alb[e + 2]), dl = Math.abs(A[e] + A[e + 1] + A[e + 2] - l0)
          const k = K[Math.abs(i)] * K[Math.abs(j)] * Math.exp(-dn * sn - dz - da * sa * 0.12 - dl * lum); r += A[e] * k; g += A[e + 1] * k; b += A[e + 2] * k; t += k } }
      B[a] = r / t; B[a + 1] = g / t; B[a + 2] = b / t
    }
    const q = A; A = B; B = q === L ? new Float32Array(n * 3) : q
  }
  const out = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) out[i] = Math.expm1(A[i]) * al[i]
  return { ...im, rgb: out }
}
const blur = (src, w, h, r) => { // three boxes, close to a bell
  let a = src, b = new Float32Array(src.length)
  for (let p = 0; p < 2; p++) { for (const [n, m, s, t] of [[h, w, w * 3, 3], [w, h, 3, w * 3]]) { for (let y = 0; y < n; y++) for (let c = 0; c < 3; c++) { const o = y * s + c; let v = 0; for (let i = -r; i <= r; i++) v += a[o + Math.min(m - 1, Math.max(0, i)) * t]; for (let x = 0; x < m; x++) { b[o + x * t] = v / (2 * r + 1); v += a[o + Math.min(m - 1, x + r + 1) * t] - a[o + Math.max(0, x - r) * t] } } [a, b] = [b, a === src ? new Float32Array(src.length) : a] } }
  return a
}
const curve = (x) => { x = Math.max(0, x); return Math.min(1, (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14)) } // ACES, the short form
const enc = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)
/** o: exposure, wb (three gains), glow, grain, vig, sat, gray, lift. Gives 8-bit pixels, with alpha when asked. */
export function develop(im, o = {}) {
  const { w, h } = im, n = w * h, ex = o.exposure ?? 1, wb = o.wb || [1, 1, 1], P = new Uint8Array(n * (o.alpha ? 4 : 3)), rgb = Float32Array.from(im.rgb)
  if (o.glow) { const hi = new Float32Array(n * 3), t = o.at ?? 1.2; for (let i = 0; i < n; i++) { const m = Math.max(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]) * ex, k = Math.max(0, m - t) / (m || 1); for (let c = 0; c < 3; c++) hi[i * 3 + c] = Math.min(rgb[i * 3 + c] * k, 8 / ex) } const a = blur(hi, w, h, Math.round(w * 0.012)), b = blur(hi, w, h, Math.round(w * 0.05)); for (let i = 0; i < n * 3; i++) rgb[i] += (a[i] * 0.55 + b[i] * 0.6 * (i % 3 === 0 ? 1.15 : 0.95)) * o.glow }
  // the same grain in every photograph: between two of them only the room may change
  let s = 77321; const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) | 0; return (s >>> 0) / 4294967296 }
  const G = new Float32Array(n); if (o.grain) { const q = new Float32Array(n); for (let i = 0; i < n; i++) q[i] = rnd() + rnd() + rnd() - 1.5; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; G[i] = q[i] * 0.55 + 0.25 * (q[Math.max(0, i - 1)] + q[Math.min(n - 1, i + 1)] + q[Math.max(0, i - w)] + q[Math.min(n - 1, i + w)]) * 0.9 } }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x, u = (x / w) * 2 - 1, v = (y / h) * 2 - 1, vg = 1 - (o.vig || 0) * Math.min(1, (u * u + v * v) * 0.5) ** 1.3; let c = [0, 1, 2].map((k) => curve(rgb[i * 3 + k] * ex * wb[k] * vg))
    const l = c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722, sat = o.gray ? 0 : o.sat ?? 1; c = c.map((q) => l + (q - l) * sat)
    if (o.gray) { const g = o.gray; c = [l * g[0], l * g[1], l * g[2]] }
    const lift = o.lift || 0, k = (o.grain || 0) * (0.35 + 1.3 * Math.sqrt(Math.max(0, l)) * (1 - l * 0.75)) * (1 - 0.85 * Math.min(1, l) ** 3)
    const d = o.alpha ? 4 : 3; for (let q = 0; q < 3; q++) P[i * d + q] = Math.max(0, Math.min(255, Math.round(255 * (enc(Math.min(1, Math.max(0, c[q]))) * (1 - lift) + lift * (o.liftc ? o.liftc[q] : 1) + G[i] * k)))); if (o.alpha) P[i * 4 + 3] = Math.round(255 * Math.min(1, o.alpha[i]))
  }
  return { w, h, p: P, ch: o.alpha ? 4 : 3 }
}
const T = new Uint32Array(256).map((_, i) => { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (b) => { let c = 0xffffffff; for (const q of b) c = T[(c ^ q) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
export function png(file, { w, h, p, ch }) {
  const row = w * ch, raw = Buffer.alloc((row + 1) * h); for (let y = 0; y < h; y++) { raw[y * (row + 1)] = 0; Buffer.from(p.buffer, p.byteOffset + y * row, row).copy(raw, y * (row + 1) + 1) }
  const part = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]) }, H = Buffer.alloc(13); H.writeUInt32BE(w); H.writeUInt32BE(h, 4); H[8] = 8; H[9] = ch === 4 ? 6 : 2
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), part('IHDR', H), part('IDAT', zlib.deflateSync(raw, { level: 6 })), part('IEND', Buffer.alloc(0))]))
}
/** Keeps the light itself, to develop again without tracing. */
export const keep = (file, im) => { const head = Buffer.from(JSON.stringify({ w: im.w, h: im.h }).padEnd(64)); fs.writeFileSync(file, Buffer.concat([head, ...['rgb', 'alb', 'nrm', 'z', 'a'].map((k) => Buffer.from(im[k].buffer, im[k].byteOffset, im[k].byteLength))])) }
export const load = (file) => { const b = fs.readFileSync(file), { w, h } = JSON.parse(b.subarray(0, 64).toString()), n = w * h; let o = 64; const get = (k) => { const a = new Float32Array(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n * k * 4)); o += n * k * 4; return a }; return { w, h, rgb: get(3), alb: get(3), nrm: get(3), z: get(1), a: get(1) } }
