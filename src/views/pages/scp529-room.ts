// SCP-529 away from her page: the cover, the room of the building in section, and the visit she pays to other pages.
// Whoever keeps the shared lists imports from here.
import { C as Dot, E as Oval, G, P as Fill, R as Box, S as Line, X, type Emblem } from '../../ui/cover-ink'
import { at, box, C, E, K, lamp, P, R, S, shade, type Draw } from '../site-art'

/** The cover: grey, with stripes, and a plain black where she ends. No dashes and no seam: the file says it is clean. */
export const emblem529: Emblem = ['a', 'd', ({ d, l }) =>
  Box(0, 388, 400, 212, '#e7d7b0') + Box(0, 380, 400, 10, '#7b4a24') +
  Fill('M196 404V306h40v98z', '#5f6168') + Fill('M118 226Q150 194 214 198H338V322H214Q176 330 168 404H128Q122 330 118 300z', '#92949a') +
  X(4, (i) => Line(`M${222 + i * 31} 202q6 32 0 62`, '#3a3b42', 13)) + Line('M136 332q18 8 38 0M132 356q18 8 38 0', '#3a3b42', 9) + Oval(148, 402, 30, 13, l) +
  Fill('M122 250Q112 300 124 330L150 290z', l) + Oval(338, 260, 18, 63, '#000') +
  G('translate(138 172)', Fill('M-66 -22L-60 -104L-12 -60zM66 -22L60 -104L12 -60z', '#4b4c53') + Fill('M-54 -44L-51 -84L-24 -58zM54 -44L51 -84L24 -58z', '#d99a92') + Oval(0, 0, 74, 64, '#92949a') + Line('M0 -58v28M-22 -54l5 24M22 -54l-5 24M-70 2h20M-66 20h18M70 2h-20M66 20h-18', '#3a3b42', 9) + Oval(0, 32, 32, 22, l) + X(2, (i) => Oval(i ? 29 : -29, -4, 17, 15, d) + Oval(i ? 29 : -29, -4, 13.5, 12, '#a9bf52') + Oval(i ? 29 : -29, -4, 5.5, 11, d) + Dot(i ? 25 : -33, -9, 3, l)) + Fill('M-9 16h18l-9 11z', '#c26f66') + Line('M0 26v6q-8 9 -16 3M0 32q8 9 16 3', d, 4) + Line('M-26 32l-52 -8M-26 38l-52 6M26 32l52 -8M26 38l52 6', l, 3))]

/** Half a cat in 100 × 90, standing on y = 0, facing left. */
const small = (c = '#8f9197') =>
  P('M8 0V-26h12V0z', '#5f6168') + P('M-16 0V-30Q-18-50 4-52H46V-20H4Q-2-18-3 0z', c) + S('M14-50v17M25-51v18M36-51v17M-15-14h11', '#3a3b42', 4.5) + E(-11, -2.5, 8.5, 3.5, '#eeeae2') + E(46, -36, 5, 16, '#000')
const face = (c = '#8f9197') =>
  P('M-17-8l1-22 13 11zM17-8l-1-22-13 11z', '#4b4c53') + E(0, 0, 20, 17, c) + S('M0-15v7M-6-14l1 6M6-14l-1 6', '#3a3b42', 2.5) + E(0, 8, 9, 6, '#eeeae2') + C(-8, -1, 3.6, '#a9bf52') + C(8, -1, 3.6, '#a9bf52') + C(-8, -1, 1.9, K) + C(8, -1, 1.9, K) + P('M-3 4h6l-3 3.5z', '#c26f66')
/** The room: a corridor, a lunch box and a cat who wants to be stroked. */
export const room529: Draw = (w, h) => {
  const f = h - 9
  const x = w * 0.5
  const k = Math.min(1.25, h / 118)
  return box(w, h, '#f2c95c', '#c9a96a', { dado: '#e2a93c' }) + lamp(x, h, { c: '#fff2cf', len: 6 }) + shade(x, f, 40) + R(w * 0.8, h * 0.24, 26, 32, '#fffdf3', 1) + S(`M${w * 0.8 + 5} ${h * 0.24 + 8}h15M${w * 0.8 + 5} ${h * 0.24 + 14}h12`, '#2d2a3c', 1.6) + S(`M${w * 0.8 + 5} ${h * 0.24 + 23}h16`, '#b3261a', 2.2) +
    R(w * 0.14, f - 20, 36, 20, '#2f7f80', 3) + R(w * 0.14 + 2, f - 38, 32, 18, '#1c5558', 3) + R(w * 0.14 + 18, f - 26, 13, 7, '#ffb52e') +
    at(x, f, `<g transform="scale(${k.toFixed(2)})">${small()}${at(-12, -58, face(), 'a-sway', '--r:5deg;--t:3.600s')}</g>`)
}

// ------------------------------------------------------------------ the visit
let out: (() => void) | null = null
/** She crosses the corner of the page the visitor is on, once: comes in, sits, looks, and goes the way she came. */
export async function strollBy(): Promise<void> {
  out?.()
  const w = innerWidth < 820 ? 128 : 176
  const h = Math.round(w * 0.86)
  // never over words or buttons
  const busy = [0.2, 0.5, 0.8].some((a) => [0.25, 0.7].some((b) => document.elementsFromPoint(innerWidth - w * a, innerHeight - h * b).some((e) => e.matches('a, button, input, select, textarea, p, li, h1, h2, h3, h4, label, img'))))
  if (busy) return
  const { drawCat, gait, PER, SIT, STAND } = await import('./scp529-cat')
  const cv = document.createElement('canvas')
  const dpr = Math.min(2, devicePixelRatio || 1)
  cv.width = w * dpr
  cv.height = h * dpr
  cv.setAttribute('aria-hidden', 'true')
  Object.assign(cv.style, { position: 'fixed', right: '0', bottom: '0', width: `${w}px`, height: `${h}px`, zIndex: '4', pointerEvents: 'none' })
  document.body.append(cv)
  const g = cv.getContext('2d')!
  const u = h / 330
  const [from, to] = [w + 160 * u, w * 0.46]
  const T = (from - to) / u / 150 // seconds to walk in
  const start = performance.now()
  let raf = 0
  const stop = () => { cancelAnimationFrame(raf); cv.remove(); out = null }
  out = stop
  const frame = (now: number) => {
    const t = (now - start) / 1000
    if (t > T * 2 + 6) return stop()
    raf = requestAnimationFrame(frame)
    const back = t > T + 5.6
    const gone = back ? t - T - 5.6 : Math.min(t, T)
    const walked = gone * 150
    const sit = Math.max(0, Math.min(1, (t - T) / 0.5, (T + 5.4 - t) / 0.5))
    const p = { ...STAND, ...(t < T || back ? gait({ ...STAND, yaw: -0.8, gx: -0.5 }, walked * PER) : {}) }
    if (!back && t >= T) for (const k of Object.keys(p) as (keyof typeof p)[]) p[k] = STAND[k] + ({ ...SIT, yaw: 0, lid: (t * 0.37) % 1 < 0.05 ? 1 : 0.15 }[k] - STAND[k]) * sit * sit * (3 - 2 * sit)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    g.clearRect(0, 0, w, h)
    g.translate(back ? to + walked * u : from - walked * u, h - 5)
    // she turns round on the spot
    const turn = back ? Math.max(-1, 1 - gone * 9) : 1
    g.scale(u * (Math.abs(turn) < 0.12 ? 0.12 * Math.sign(turn || 1) : turn), u)
    drawCat(g, p, { calm: true })
  }
  raf = requestAnimationFrame(frame)
}
