// SCP-1032 away from its page: the cell in the building, the note beside the door, and the cover.
import { B as Bar, C as Dot, G as Turn, O as Ring, P as Fill, S as Line, X as Many, type Emblem } from '../../ui/cover-ink'
import { at, box, C, dk, E, glow, lt, man, many, mug, P, R, S, shade, steam, table, type Draw } from '../../views/rooms/art'
import type { Text } from '../../ui/scp-page'

export const ink1032: [string, string] = ['#3a3d55', '#b9bec6']
export const hear1032 = 'relogio'
export const note1032: Text = { en: 'Do not try to help. Write down the time.', 'pt-BR': 'Não tente ajudar. Anote a hora.' }

/** One table, a clock with far too many hands, and the guard on her feet, with the notebook. */
export const room1032: Draw = (w, h) => {
  const f = h - 9
  const u = Math.min(1, h / 150)
  const tw = Math.min(w * 0.62, 132 * u)
  const tx = w * 0.4 - tw / 2
  const ty = f - 32 * u
  const r = Math.min(30 * u, tw * 0.25)
  const cx = tx + tw * 0.62
  const cy = ty - r * 1.42
  const lx = tx + 13 * u
  const silver = '#c9d0d4'
  return box(w, h, '#3a3d55', '#54283a', { dado: '#2c2f45' })
    + many(Math.floor(w / 26), (i) => many(4, (k) => R(i * 26 + (k % 2) * 13 + 2, 14 + k * 17 * u, 23, 14 * u, '#ffffff', 0, 'opacity=".035"')))
    // the camera never stops looking
    + S(`M${w * 0.16} 7V${15 * u}`, '#1d2130', 4) + R(w * 0.16 - 9, 14 * u, 22, 9 * u, '#62707d', 1) + R(w * 0.16 + 12, 13 * u, 5, 11 * u, '#1d2130') + C(w * 0.16 - 5, 19 * u, 1.3, '#e0402e')
    + shade(tx + tw / 2, f, tw * 0.55) + table(tx, ty, tw, '#8f2440', h) + R(tx - 2, ty - 1, tw + 4, 5 * u, '#a92f4e')
    // the desk lamp, the only light in here
    + glow(lx + 9 * u, ty - 22 * u, 34 * u, '#ffd98a') + E(lx + 2, ty - 1, 9 * u, 2.5 * u, '#17463f') + S(`M${lx} ${ty - 2}q${-7 * u} ${-18 * u} ${5 * u} ${-29 * u}`, '#d8a648', 2.2) + C(lx + 10 * u, ty - 25 * u, 4 * u, '#fff3c4') + `<g transform="rotate(-22 ${lx + 8 * u} ${ty - 30 * u})">${P(`M${lx - 4 * u} ${ty - 26 * u}q${2 * u} ${-10 * u} ${12 * u} ${-10 * u}t${12 * u} ${10 * u}z`, '#2f8a70')}</g>`
    // the clock
    + S(`M${cx - r * 0.6} ${cy + r * 0.8}l${-r * 0.24} ${r * 0.6}M${cx + r * 0.6} ${cy + r * 0.8}l${r * 0.24} ${r * 0.6}`, dk(silver, 0.3), 4 * u) + `<g class="hv">${E(cx - r * 0.56, cy - r * 1.12, r * 0.42, r * 0.3, silver, `transform="rotate(-34 ${cx - r * 0.56} ${cy - r * 1.12})"`)}${E(cx + r * 0.56, cy - r * 1.12, r * 0.42, r * 0.3, dk(silver, 0.25), `transform="rotate(34 ${cx + r * 0.56} ${cy - r * 1.12})"`)}${S(`M${cx} ${cy - r}v${-r * 0.4}`, dk(silver, 0.35), 3)}</g>`
    + C(cx, cy, r * 1.12, dk(silver, 0.28)) + C(cx - r * 0.05, cy - r * 0.05, r * 1.02, lt(silver, 0.3)) + C(cx, cy, r * 0.92, '#eef2f3')
    + many(26, (i) => { const a = i * 2.399; const l = r * (0.24 + (i / 25) * 0.62); return S(`M${cx} ${cy}L${(cx + Math.sin(a) * l).toFixed(1)} ${(cy - Math.cos(a) * l).toFixed(1)}`, ['#1b2944', '#24262c', '#701a26', '#17463f'][i % 4], 0.7 + i * 0.035) })
    + at(cx, cy, S(`M0 0V${-r * 0.5}`, '#b3261c', 1.200), 'a-spin', '--t:9s') + C(cx, cy, 1.8 * u, silver)
    + mug(tx + tw * 0.25, ty - 1) + steam(tx + tw * 0.25 + 2, ty - 10 * u)
    // she stands, that's the job
    + (w > 96 ? man(Math.min(w - 20, tx + tw + 20 * u), f, { f: -1, coat: '#2d4768', s: 3, hr: 3, hair: 'bun', a: 38, b: 6, ac: 'a-nod', hold: R(-5, -4, 10, 12, '#f6ecd2', 1) + S('M-3 0h6M-3 3h6', '#59555f', 0.9) }) : '')
}

/** The cover: hands in a fan on a silver dial, and a lens over the one that is almost there. */
export const emblem1032: Emblem = ['w', 'l', ({ d, l }) => {
  const hands = [[196, 96, 5], [222, 150, 7], [248, 118, 5], [268, 164, 8], [292, 104, 5], [312, 146, 7], [128, 158, 8], [104, 92, 5], [80, 132, 6], [58, 112, 5], [152, 118, 6], [174, 142, 7], [36, 140, 6]]
  return Fill('M0 0h400v440H0z', '#7a1d37') + Many(9, (i) => Bar(`M0 ${i * 50 + 20}H400`, '#8c2743', 3))
    + Fill('M84 116C62 62 128 14 186 60L108 126zM316 116C338 62 272 14 214 60L292 126z', '#c3cbd0') + Fill('M316 116C338 62 272 14 214 60L232 74C274 48 304 78 298 118z', '#87949e') + Line('M200 74V40', '#87949e', 14)
    + Dot(200, 238, 186, '#87949e') + Dot(194, 232, 178, '#dfe5e8') + Dot(200, 238, 164, '#f1f4f5') + Ring(200, 238, 164, '#59656f', 5)
    + Fill('M186 82h28l-14 26z', '#c8261b')
    + hands.map(([a, r, w], i) => Turn(`rotate(${a} 200 238)`, Fill(`M${200 - w / 2} 250V${238 - r + 18}L200 ${238 - r}L${200 + w / 2} ${238 - r + 18}V250z`, ['#1b2944', '#24262c', '#701a26', '#17463f'][i % 4]))).join('')
    // the one under the glass, as wide as a road, with a line nobody can read from here
    + Turn('rotate(-14 200 238)', Fill('M195 250V120L200 98L205 120V250z', '#1b2944'))
    + Dot(200, 238, 15, '#87949e') + Dot(197, 235, 9, l)
    + Turn('rotate(-38 158 158)', Fill('M146 238h24v26h-24z', '#d8a648') + Fill('M143 262h30l7 128q-22 16 -44 0z', '#2a1712'))
    + Dot(158, 158, 92, '#d8a648') + Dot(158, 158, 78, '#cfd7da')
    + `<svg x="80" y="80" width="156" height="156" viewBox="-78 -78 156 156"><g transform="rotate(-14)">${Fill('M-32 -90H32V90H-32z', '#1b2944') + Fill('M-32 -90H-24V90H-32z', '#6f8fc6')}${Many(6, (i) => Line(`M${-13 + (i % 2) * 2} ${-62 + i * 24}h${22 - (i % 3) * 5}`, '#f6f9ff', 8))}</g>${`<circle r="84" fill="none" stroke="${d}" stroke-opacity="0.25" stroke-width="20"/>`}</svg>`
    + Line('M112 128Q124 104 148 98', '#ffffff', 8, 'opacity=".7"')
}]
