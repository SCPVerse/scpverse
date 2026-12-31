// SCP-003 for the rest of the site: its stretch of corridor in the building. A table, a stone, the pale board, and one hand on it.
import type { Text } from '../../ui/scp-page'
import { at, box, C, dk, E, glow, height, many, P, paper, R, S, shade, vent, type Draw, type Shape } from '../../views/rooms/art'

const NAIL = '#efd6c0'
const SHELL = '#7a4128'
export const room003: Draw = (w, h) => {
  const f = h - 9
  const cx = w * 0.5
  const tw = Math.min(150, w * 0.62)
  const ty = f - Math.min(40, h * 0.3)
  const sw = tw * 0.62
  const bw = sw * 0.8
  const bh = Math.min(44, h * 0.3)
  const n = Math.max(3, Math.floor(bw / 13))
  return box(w, h, '#4a3a41', '#2c2126', { dado: '#3a2c33' })
    + vent(w * 0.8, 24, Math.min(30, w * 0.13), '#241a1f') + paper(w * 0.1, h * 0.26, 18, 23, -2, '#d8c8bb')
    // the lamps are out: the light comes from the stone
    + glow(cx, ty - bh * 0.6, Math.min(74, h * 0.52), '#e2dcff')
    + shade(cx, f, tw * 0.55) + R(cx - tw / 2, ty, tw, 6, '#6b5257', 1) + R(cx - tw / 2, ty + 6, tw, 3, '#38282d') + R(cx - tw / 2 + 7, ty + 9, 5, f - ty - 9, '#38282d') + R(cx + tw / 2 - 12, ty + 9, 5, f - ty - 9, '#38282d')
    // the stone stands tilted, so that it can be seen from the door
    + P(`M${cx - sw / 2} ${ty}l4 ${-bh - 13}h${sw - 9}l5 ${bh + 13}z`, '#8b7d84') + P(`M${cx - sw / 2 + 4} ${ty - bh - 13}h${sw - 9}l1 3h${-sw + 8}z`, '#b5a7ad')
    + many(Math.floor(sw / 11), (i) => S(`M${cx - sw / 2 + 9 + i * 11} ${ty - 2}v-4l3 2`, '#f2edff', 1.4))
    + R(cx - bw / 2, ty - bh - 8, bw, bh, NAIL, 3) + R(cx - bw / 2, ty - 11, bw, 3, dk(NAIL, 0.25), 1)
    + S(`M${cx - bw * 0.42} ${ty - bh}h${bw * 0.2}l5 6v${bh * 0.3}M${cx - bw * 0.42} ${ty - bh + 5}h${bw * 0.14}l5 6v${bh * 0.4}M${cx + bw * 0.42} ${ty - bh * 0.42}h${-bw * 0.2}l-5 -5`, SHELL, 1.8)
    + E(cx + bw * 0.24, ty - bh * 0.72 - 5, bw * 0.09, bh * 0.19, '#4b1b1b') + E(cx - bw * 0.3, ty - bh * 0.3 - 6, bw * 0.12, bh * 0.11, '#5e2618') + S(`M${cx + bw * 0.24} ${ty - bh * 0.88 - 5}v${bh * 0.32}`, '#200b09', 1)
    + many(n, (i) => R(cx - bw * 0.4 + i * ((bw * 0.8) / n), ty - 15, 4.5, 6, '#fff3e4', 2))
    // what has begun to come out of it
    + S(`M${cx - sw / 2 + 5} ${ty - 12}q-14 -2 -20 7t-19 4M${cx + sw / 2 - 5} ${ty - bh}q13 -6 19 1t18 -5M${cx + sw / 2 - 3} ${ty - 9}q10 4 16 -1t15 5M${cx - sw / 2 + 7} ${ty - bh}q-9 -9 -17 -5`, SHELL, 3)
    // somebody in a dark coat, one bare hand on it
    + arm(cx + bw * 0.06, ty - bh * 0.46, w, f)
    + at(cx - bw * 0.1, ty - bh - 19, C(0, 0, 1.8, '#120709') + E(2.4, -1.7, 2.8, 1.1, '#e8dfe6', 'opacity=".7"'), 'a-bob', '--y:4px;--t:1.9s')
}
const arm = (x: number, y: number, w: number, f: number) => {
  const t = height()
  const px = Math.min(w - 20, x + t * 0.92)
  const sy = f - t * 0.76
  return shade(px, f, 15) + P(`M${px - 11} ${f}l2 ${-t * 0.8}q9 -7 18 0l2 ${t * 0.8}z`, '#1f161b') + C(px - 1, f - t * 0.92, t * 0.098, '#6d3f2e') + P(`M${px - 8} ${f - t * 0.93}q-1 -10 8 -9q9 1 7 11q-3 4 -5 1q1 -6 -10 -3z`, '#160d10')
    + S(`M${px - 5} ${sy}L${px - t * 0.3} ${(sy + y) / 2 + 9}L${x + 15} ${y + 5}`, '#1f161b', 8) + S(`M${x + 15} ${y + 5}L${x + 5} ${y}`, '#6d3f2e', 5) + S(`M${x + 5} ${y}l-7 -5M${x + 5} ${y}l-8 -1M${x + 5} ${y}l-7 3M${x + 6} ${y}l-3 -7`, '#6d3f2e', 2)
}
export const ink003: [string, string] = ['#4a3a41', NAIL]
export const shape003: Shape = 'box'
/** Taped beside the door, in the corridor. */
export const note003: Text = { en: 'Hair, nails, clothes. We look at everything before you go in. Yes, again, even if you only stepped out for coffee.', 'pt-BR': 'Cabelo, unha, roupa. A gente olha tudo antes de você entrar. Sim, de novo, mesmo que só tenha saído para tomar café.' }
export const hear003 = 'lampada'
