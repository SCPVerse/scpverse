// SCP-1499: what is drawn flat. The room with the doctor and the two agents, the mask from the front and from the inside,
// the box, and the plan: the same lines printed in the newspaper and drawn by ear on the doctor's paper.
import { esc } from '../../ui/scp-page'
import type { Lang } from '../../i18n'
import { PLAN, type Tell } from './scp1499-land'
import { T, TELLS } from './scp1499-lines'

const f1 = (v: number) => v.toFixed(1)
const rnd = (i: number) => { const v = Math.sin(i * 78.2 + 9.1) * 43758.5453; return v - Math.floor(v) }

// ------------------------------------------------------------------ the people
/** Forty-five, grey coming in, headphones on. She looks at the paper, never at the visitor's face. */
export const doctor = `<svg viewBox="0 0 260 270" aria-hidden="true">
  <path d="M34 270Q36 196 78 184L112 174H150L184 184Q226 196 230 270z" fill="#f4f5f0"/><path d="M34 270Q36 196 78 184L92 180Q72 214 72 270z" fill="#d9ddd5"/>
  <path d="M104 176H158L150 214Q131 226 112 214z" fill="#5f7a5c"/><path d="M106 150H156V186Q131 204 106 186z" fill="#8a5637"/><path d="M106 160Q131 184 156 160V174Q131 194 106 174z" fill="#704329"/>
  <path d="M104 176L94 182 118 232 131 212zM158 176L168 182 144 232 131 212z" fill="#fff"/><path d="M104 176L94 182 118 232 131 212zM158 176L168 182 144 232 131 212z" fill="none" stroke="#c8cdc3" stroke-width="2"/>
  <rect x="166" y="226" width="34" height="26" rx="2" fill="#fff" stroke="#c8cdc3" stroke-width="2"/><path d="M172 235H194M172 242H188" stroke="#7d8a7a" stroke-width="3"/>
  <g class="gm-head"><path d="M76 92Q70 28 131 26Q192 28 186 92Q188 128 178 146L168 132 94 132 84 146Q74 128 76 92z" fill="#4c4a47"/>
    <path d="M86 88Q86 48 131 48Q176 48 176 88V112Q174 158 131 162Q88 158 86 112z" fill="#9b6541"/><path d="M86 104Q88 158 131 162Q174 158 176 104Q170 146 131 148Q92 146 86 104z" fill="#80492c" opacity=".55"/>
    <path d="M80 96Q78 44 131 40Q184 44 182 96Q176 66 150 60Q118 74 88 74Q82 82 80 96z" fill="#5b5854"/><path d="M96 58Q120 44 146 46M92 66Q116 58 138 56" stroke="#a5a39c" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M98 90Q108 84 118 89M144 89Q154 84 164 90" stroke="#3a302a" stroke-width="4.500" fill="none" stroke-linecap="round"/>
    <path class="gm-lid" d="M99 103Q108 108 118 103M144 103Q154 108 163 103" stroke="#2a1c15" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M129 104Q124 120 127 124Q132 127 137 124" stroke="#6b3b22" stroke-width="3.500" fill="none" stroke-linecap="round"/>
    <path class="gm-lips" d="M116 138Q131 143 146 138Q131 148 116 138z" fill="#6b2f26" stroke="#6b2f26" stroke-width="2.500" stroke-linejoin="round"/>
    <path d="M76 98Q72 20 131 18Q190 20 186 98" fill="none" stroke="#23262a" stroke-width="9"/><rect x="64" y="84" width="25" height="44" rx="11" fill="#2f3530"/><rect x="173" y="84" width="25" height="44" rx="11" fill="#2f3530"/><rect x="68" y="90" width="8" height="32" rx="4" fill="#93a889"/><rect x="186" y="90" width="8" height="32" rx="4" fill="#93a889"/></g>
</svg>`
/** Her hand on the pencil. It moves by itself while the visitor walks somewhere she cannot see. */
export const hand = `<svg viewBox="0 0 130 90" aria-hidden="true"><path d="M130 24Q96 14 70 30L44 44Q32 50 36 58L66 74Q92 84 130 74z" fill="#f4f5f0"/><path d="M130 24Q96 14 78 28L74 72Q96 82 130 74z" fill="#e2e5dd"/>
  <path d="M72 32Q48 34 34 46Q26 54 32 62Q40 72 62 72L76 70z" fill="#9b6541"/><path d="M36 50Q46 44 54 48M34 58Q44 52 54 57M38 66Q46 61 56 65" stroke="#704329" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M8 78L62 22" stroke="#b2452b" stroke-width="7" stroke-linecap="round"/><path d="M8 78L15 71" stroke="#e8c9a0" stroke-width="7"/><path d="M6 80L9 77" stroke="#b2452b" stroke-width="4" stroke-linecap="round"/></svg>`

const guard = (skin: string, hair: string, f: number) => `<g transform="scale(${f} 1)"><path d="M-46 190Q-52 92 -30 82L-12 74H12L30 82Q52 92 46 190z" fill="#46524c"/><path d="M-46 190Q-52 92 -30 82L-16 76Q-30 120 -26 190z" fill="#38433e"/><path d="M-13 58H13V80Q0 90 -13 80z" fill="${skin}"/><path d="M-14 74L0 92 14 74 18 80 4 104H-4L-18 80z" fill="#2c3531"/>
  <path d="M-23 28Q-24 2 0 1Q24 2 23 28V42Q20 66 0 67Q-20 66 -23 42z" fill="${skin}"/><path d="M-26 26Q-28 -9 0 -10Q28 -9 26 26L20 14H-20z" fill="${hair}"/><path d="M-28 12H30Q34 18 26 19H-26z" fill="#2c3531"/><path d="M-27 14Q-28 -13 0 -14Q28 -13 27 14z" fill="#46524c"/>
  <path d="M-13 31H-6M6 31H13" stroke="#20160f" stroke-width="4" stroke-linecap="round"/><path d="M-7 52H7" stroke="#20160f" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M-46 118Q-6 142 26 128M46 118Q14 146 -22 138" stroke="#56645d" stroke-width="19" stroke-linecap="round" fill="none"/><circle cx="29" cy="127" r="9" fill="${skin}"/><circle cx="-25" cy="138" r="9" fill="${skin}"/><rect x="14" y="98" width="17" height="12" fill="#93a889"/></g>`

// ------------------------------------------------------------------ the room
export interface Space { W: number; H: number; tall: boolean; /** back edge of the table */ T: number; /** where the doctor sits */ dx: number; /** how tall she is */ ds: number }
export function space(W: number, H: number): Space {
  const tall = W < 700 || W / H < 0.95
  const T = Math.round(tall ? Math.max(276, H * 0.44) : H * 0.55)
  return { W, H, tall, T, dx: tall ? W * 0.63 : W * 0.56, ds: tall ? Math.min(168, T - 150) : Math.min(360, T * 0.68) }
}
export function room(s: Space, mins: number): string {
  const { W, H, T, tall } = s
  const cx = tall ? 58 : W * 0.4, cy = tall ? T - 84 : T * 0.42, r = tall ? 30 : 50
  const hand2 = (a: number, l: number, w: number) => `<path d="M${f1(cx)} ${f1(cy)}L${f1(cx + Math.sin(a) * l)} ${f1(cy - Math.cos(a) * l)}" stroke="#23262a" stroke-width="${w}" stroke-linecap="round"/>`
  const door = tall ? W * 0.86 : W * 0.85, dw = tall ? 76 : 160, top = tall ? T - 170 : T * 0.2
  const g = tall ? 0.62 : T / 520
  return `<defs><linearGradient id="gm1499-w" x2="0" y2="1"><stop stop-color="#eceee8"/><stop offset="1" stop-color="#d3d8cf"/></linearGradient><linearGradient id="gm1499-t" x2="0" y2="1"><stop stop-color="#b9beb4"/><stop offset=".12" stop-color="#cdd1c8"/><stop offset="1" stop-color="#dfe2da"/></linearGradient></defs>
  <rect width="${W}" height="${T + 4}" fill="url(#gm1499-w)"/><rect y="${f1(T * 0.66)}" width="${W}" height="${f1(T * 0.36)}" fill="#bdc9b6"/><path d="M0 ${f1(T * 0.66)}H${W}" stroke="#93a889" stroke-width="${tall ? 4 : 6}"/>
  <rect x="${f1(door - dw / 2 - 9)}" y="${f1(top - 9)}" width="${dw + 18}" height="${T}" fill="#8b988a"/><rect x="${f1(door - dw / 2)}" y="${f1(top)}" width="${dw}" height="${T}" fill="#a9b6a5"/><rect x="${f1(door - dw * 0.22)}" y="${f1(top + dw * 0.18)}" width="${f1(dw * 0.44)}" height="${f1(dw * 0.44)}" rx="4" fill="#eef4ee" stroke="#6f7d6e" stroke-width="4"/>
  ${tall ? `<g transform="translate(${f1(door + 20)} ${f1(T - 190 * g + 6)}) scale(${g.toFixed(3)})">${guard('#7a4a30', '#1d1512', 1)}</g>` : `<g transform="translate(${f1(door - dw * 0.72)} ${f1(T - 190 * g * 1.18 + 4)}) scale(${(g * 1.18).toFixed(3)})">${guard('#7a4a30', '#1d1512', 1)}</g><g transform="translate(${f1(door + dw * 0.66)} ${f1(T - 190 * g * 1.12 + 4)}) scale(${(g * 1.12).toFixed(3)})">${guard('#d9a37c', '#6d4a2c', -1)}</g>`}
  <circle cx="${f1(cx)}" cy="${f1(cy)}" r="${r + 6}" fill="#6f7d6e"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${r}" fill="#fbfcf8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${f1(cx + Math.sin(i * 0.5236) * r * 0.82)} ${f1(cy - Math.cos(i * 0.5236) * r * 0.82)}L${f1(cx + Math.sin(i * 0.5236) * r * 0.94)} ${f1(cy - Math.cos(i * 0.5236) * r * 0.94)}" stroke="#23262a" stroke-width="${i % 3 ? 2 : 4}"/>`).join('')}${hand2(((mins % 720) / 720) * 6.2832, r * 0.5, 5)}${hand2(((mins % 60) / 60) * 6.2832, r * 0.76, 3)}<circle cx="${f1(cx)}" cy="${f1(cy)}" r="4" fill="#b2452b"/>
  <rect y="${T}" width="${W}" height="${H - T}" fill="url(#gm1499-t)"/><path d="M0 ${T}H${W}" stroke="#8e978b" stroke-width="3"/><path d="M0 ${T + 5}H${W}" stroke="#eef0ea" stroke-width="4"/>`
}
/** The field radio on the table, with its little window lit while the mask is on. */
export const radio = `<svg viewBox="0 0 210 130" aria-hidden="true"><ellipse cx="106" cy="124" rx="98" ry="6" fill="#5d6a5c" opacity=".35"/><path d="M178 20L198 -50" stroke="#3b423c" stroke-width="4" stroke-linecap="round"/><rect x="8" y="18" width="190" height="104" rx="9" fill="#6d7d63"/><rect x="8" y="18" width="190" height="14" rx="7" fill="#8a9a7f"/><rect x="22" y="42" width="92" height="66" rx="5" fill="#4b5745"/>${Array.from({ length: 6 }, (_, i) => `<path d="M31 ${52 + i * 9}H105" stroke="#7c8c71" stroke-width="4" stroke-linecap="round"/>`).join('')}<rect class="gm-dial" x="126" y="42" width="58" height="26" rx="3" fill="#2f3a2f"/><path class="gm-needle" d="M155 66L148 46" stroke="#e9e6c0" stroke-width="3" stroke-linecap="round"/><circle cx="140" cy="92" r="13" fill="#2f3530"/><circle cx="172" cy="92" r="9" fill="#2f3530"/><path d="M140 92L133 83" stroke="#dfe4d4" stroke-width="3" stroke-linecap="round"/></svg>`
/** The metal box. open: the lid is up and there is only the shape of the mask in the foam. */
export const box = (open: boolean) => `<svg viewBox="0 0 360 ${open ? 250 : 190}" preserveAspectRatio="none" aria-hidden="true">${open
  ? `<path d="M22 92L48 6H312L338 92z" fill="#5f7059"/><path d="M36 86L58 16H302L324 86z" fill="#3e4a3b"/><path d="M8 92H352V112H8z" fill="#39443a"/><path d="M26 96H334L328 108H32z" fill="#23291f"/><ellipse cx="180" cy="102" rx="54" ry="5" fill="#12160f"/><rect x="8" y="108" width="344" height="140" rx="5" fill="#7f9274"/><rect x="8" y="108" width="344" height="9" fill="#a9bb9d"/><path d="M8 236H352V248H8z" fill="#5f7059"/><rect x="272" y="100" width="60" height="26" rx="4" fill="#c9cfc3"/><path d="M282 126V138H322V126" fill="none" stroke="#c9cfc3" stroke-width="7"/>`
  : `<rect x="8" y="6" width="344" height="176" rx="6" fill="#7f9274"/><rect x="8" y="6" width="344" height="46" rx="6" fill="#93a889"/><path d="M8 52H352" stroke="#5f7059" stroke-width="5"/><path d="M8 172H352V182H8z" fill="#5f7059"/><rect x="148" y="32" width="64" height="36" rx="4" fill="#c9cfc3"/><path d="M164 66V56a16 14 0 0 1 32 0V66" fill="none" stroke="#39443a" stroke-width="7"/><rect x="156" y="64" width="48" height="38" rx="5" fill="#d9b44a"/><circle cx="180" cy="80" r="5" fill="#39443a"/><path d="M180 82V92" stroke="#39443a" stroke-width="4"/>`}</svg>`

/** A GP-5 from the front: a grey rubber helmet, two round glasses, a can under the chin. */
export const mask = `<svg viewBox="0 0 220 280" aria-hidden="true"><defs><radialGradient id="gm1499-r" cx=".42" cy=".28" r=".85"><stop stop-color="#d5d8cd"/><stop offset=".55" stop-color="#a9afa2"/><stop offset="1" stop-color="#6d7469"/></radialGradient><radialGradient id="gm1499-g" cx=".36" cy=".3" r=".9"><stop stop-color="#7d8f74"/><stop offset=".5" stop-color="#37443a"/><stop offset="1" stop-color="#1b221d"/></radialGradient></defs>
  <ellipse class="gm-shade" cx="112" cy="268" rx="88" ry="10" fill="#5d6a5c" opacity=".4"/>
  <path d="M24 122Q16 14 110 12Q204 14 196 122Q194 168 172 200Q160 222 148 226H72Q60 222 48 200Q26 168 24 122z" fill="url(#gm1499-r)"/><path d="M24 122Q26 168 48 200Q60 222 72 226H92Q60 200 48 150Q40 110 48 60Q22 84 24 122z" fill="#6d7469" opacity=".45"/>
  <path d="M64 40Q110 20 156 40M56 60Q110 34 164 60" stroke="#8b9186" stroke-width="3" fill="none" opacity=".7"/><path d="M38 150Q50 176 66 190M182 150Q170 176 154 190" stroke="#7a8176" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M84 146Q110 132 136 146L146 196Q110 214 74 196z" fill="#b7bcb0"/><path d="M84 146Q110 132 136 146L138 158Q110 146 82 158z" fill="#d5d8cd"/>
  ${[66, 154].map((cx) => `<circle cx="${cx}" cy="106" r="41" fill="#5b6259"/><circle cx="${cx}" cy="106" r="37" fill="#c6cabf"/><circle cx="${cx}" cy="106" r="31" fill="#3a413a"/><circle cx="${cx}" cy="106" r="28.500" fill="url(#gm1499-g)"/><path d="M${cx - 17} 97Q${cx - 13} 85 ${cx} 83" stroke="#dfe8d6" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/><path d="M${cx - 33} 122L${cx - 27} 118M${cx + 33} 122L${cx + 27} 118M${cx} 68V75" stroke="#7d8479" stroke-width="4"/>`).join('')}
  <circle cx="110" cy="170" r="14" fill="#5b6259"/><circle cx="110" cy="170" r="9" fill="#2f3530"/><path d="M104 170H116M110 164V176" stroke="#7d8479" stroke-width="2.500"/>
  <path d="M80 200H140V216H80z" fill="#4b5745"/><rect x="66" y="212" width="88" height="54" rx="8" fill="#6d7d63"/><path d="M66 224H154M66 236H154M66 248H154" stroke="#57664e" stroke-width="4"/><path d="M70 214H88V264H70z" fill="#90a184" opacity=".7"/></svg>`

/** The shape one looks through: two round glasses that the eyes have made into one, or a single wide one on a telephone. */
export function hole(s: Space): { d: string; cx: number; cy: number } {
  const { W, H, tall } = s
  if (tall) {
    const [x0, y0, x1, y1] = [9, 62, W - 9, H - 168]
    const r = Math.min((x1 - x0) / 2, (y1 - y0) / 2, 158)
    return { d: `M${x0 + r} ${y0}H${x1 - r}Q${x1} ${y0} ${x1} ${y0 + r}V${y1 - r}Q${x1} ${y1} ${x1 - r} ${y1}H${x0 + r}Q${x0} ${y1} ${x0} ${y1 - r}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}z`, cx: W / 2, cy: (y0 + y1) / 2 }
  }
  const r = Math.min(W * 0.288, H * 0.425), d = r * 0.68, cy = H * 0.445
  const q = Math.sqrt(r * r - d * d)
  return { d: `M${W / 2} ${f1(cy - q)}A${f1(r)} ${f1(r)} 0 1 0 ${W / 2} ${f1(cy + q)}A${f1(r)} ${f1(r)} 0 1 0 ${W / 2} ${f1(cy - q)}z`, cx: W / 2, cy }
}
/** The inside of the mask, as large as the screen, with the holes to see through. */
export function inside(s: Space): string {
  const { W, H } = s
  const h = hole(s)
  const [rx, ry] = [W * 0.75, H * 0.78]
  const oval = `M${W / 2 - rx} ${h.cy}A${f1(rx)} ${f1(ry)} 0 1 0 ${W / 2 + rx} ${h.cy}A${f1(rx)} ${f1(ry)} 0 1 0 ${W / 2 - rx} ${h.cy}z`
  const fold = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * 6.283 + 0.2; const p = (k: number) => `${f1(W / 2 + Math.cos(a + k * 0.03) * rx * k)} ${f1(h.cy + Math.sin(a + k * 0.03) * ry * k)}`; return `M${p(0.72)}L${p(0.98)}` }).join('')
  return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true"><defs><radialGradient id="gm1499-i" gradientUnits="userSpaceOnUse" cx="${W / 2}" cy="${f1(h.cy)}" r="${f1(Math.max(rx, ry))}"><stop offset=".25" stop-color="#4b534a"/><stop offset=".62" stop-color="#2b302b"/><stop offset="1" stop-color="#121512"/></radialGradient>
    <radialGradient id="gm1499-f" gradientUnits="userSpaceOnUse" cx="${W / 2}" cy="${f1(h.cy)}" r="${f1(W * (s.tall ? 0.78 : 0.46))}" gradientTransform="translate(0 ${f1(h.cy * (1 - (s.tall ? 0.95 : 0.8)))}) scale(1 ${s.tall ? 0.95 : 0.8})"><stop offset=".12" stop-color="#e4e6d4" stop-opacity=".3"/><stop offset=".62" stop-color="#e4e6d4" stop-opacity=".74"/><stop offset="1" stop-color="#eef0e2" stop-opacity=".96"/></radialGradient></defs>
    <path class="gm-fog" d="${h.d}" fill="url(#gm1499-f)"/>
    <path d="${oval}${h.d}" fill="url(#gm1499-i)" fill-rule="evenodd"/><path d="${fold}" stroke="#141814" stroke-width="7" stroke-linecap="round" opacity=".5"/>
    <path d="${h.d}" fill="none" stroke="#151915" stroke-width="${s.tall ? 24 : 40}"/><path d="${h.d}" fill="none" stroke="#7f887b" stroke-width="${s.tall ? 13 : 20}"/><path d="${h.d}" fill="none" stroke="#b9c0b3" stroke-width="${s.tall ? 3 : 4}" transform="translate(${W / 2} ${f1(h.cy)}) scale(1.012) translate(${-W / 2} ${f1(-h.cy)})"/><path d="${h.d}" fill="none" stroke="#1f2520" stroke-width="${s.tall ? 5 : 8}" transform="translate(${W / 2} ${f1(h.cy)}) scale(.988) translate(${-W / 2} ${f1(-h.cy)})"/>
    <path class="gm-leak" d="${h.d}" fill="none" stroke="#fbfff4" stroke-width="${s.tall ? 10 : 16}" transform="translate(${W / 2} ${f1(h.cy)}) scale(1.05) translate(${-W / 2} ${f1(-h.cy)})"/></svg>`
}

// ------------------------------------------------------------------ the plan: ahead is to the right
export const PW = 1070
export const PH = 340
const X = (y: number) => 5 + y * 10
const Y = (px: number) => 170 + px * 9
/** One line, straight in print and by hand on her paper. */
const ln = (pts: [number, number][], by: boolean, seed: number) => {
  if (!by) return `M${pts.map(([a, b]) => `${f1(X(b))} ${f1(Y(a))}`).join('L')}`
  let d = ''
  pts.forEach(([a, b], i) => {
    const [px, py] = [X(b) + (rnd(seed + i) - 0.5) * 6, Y(a) + (rnd(seed + i + 40) - 0.5) * 6]
    if (!i) { d += `M${f1(px)} ${f1(py)}`; return }
    const [a0, b0] = pts[i - 1]
    d += `Q${f1((X(b0) + X(b)) / 2 + (rnd(seed + i * 3) - 0.5) * 9)} ${f1((Y(a0) + Y(a)) / 2 + (rnd(seed + i * 5) - 0.5) * 9)} ${f1(px)} ${f1(py)}`
  })
  return d
}
const rect = (x0: number, y0: number, x1: number, y1: number): [number, number][] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]]
interface Mark { d: string; w?: number; fill?: boolean }
const parts = (by: boolean): Record<string, Mark[]> => {
  const [h0, hy0, h1, hy1] = PLAN.hall
  const sq = (x: number, y: number, r: number, s: number) => ln(rect(x - r, y - r, x + r, y + r), by, s)
  const t = (ys: number[], s: number) => ys.map((y, i) => ln([[-18, y], [18, y]], by, s + i * 7)).join('')
  return {
    room: [{ d: ln([[1.4, 9], [4, 9], [4, 0], [-6, 0], [-6, 9], [-1.4, 9]], by, 1), w: 5 }],
    cubes: [{ d: PLAN.boxes.map(([x, y, s], i) => sq(x, y, s / 2, 200 + i * 9)).join(''), w: 3.5 }],
    stair: [{ d: ln([[-1.4, 9], [-1.4, 19]], by, 11) + ln([[1.4, 9], [1.4, 19]], by, 13), w: 4 }, { d: Array.from({ length: 9 }, (_, i) => ln([[-1.4, 9.9 + i * 1.03], [1.4, 9.9 + i * 1.03]], by, 20 + i * 3)).join(''), w: 2.5 }],
    street: [{ d: ln([[-1.4, 19], [-11, 19], [-11, 56.6]], by, 60) + ln([[1.4, 19], [11, 19], [11, 56.6]], by, 66), w: 5 }],
    kiosk: [{ d: PLAN.cubes.map(([x, y], i) => sq(x, y, 1, 300 + i * 9)).join(''), w: 3 }],
    towers: [{ d: PLAN.towers.map(([x, y], i) => sq(x, y, 1.1, 90 + i * 9)).join(''), fill: true }],
    dots: [{ d: Array.from({ length: 17 }, (_, i) => `M${f1(X(20.5 + i * 1.9))} ${f1(Y(2.9))}h.1`).join(''), w: 7 }],
    blades: [{ d: Array.from({ length: 14 }, (_, i) => ln([[-10.4 + i * 1.6, 53], [-10.4 + i * 1.6, 55]], by, 120 + i * 3)).join(''), w: 4 }],
    pit: [{ d: t([59.6, 61.2, 64.6, 66.2], 160), w: 3 }],
    bridge: [{ d: ln([[-2.2, 56.8], [-2.2, 69.2]], by, 150) + ln([[2.2, 56.8], [2.2, 69.2]], by, 155), w: 5 }],
    front: [{ d: ln([[-14, 69.4], [-14, 76]], by, 170) + ln([[14, 69.4], [14, 76]], by, 173) + ln([[7, 76], [-17, 76], [-17, 98]], by, 176) + ln([[9.4, 76], [17, 76], [17, 98]], by, 180), w: 5 }],
    side: [{ d: ln([[7, 76], [7, 82]], by, 183) + ln([[9.4, 76], [9.4, 82]], by, 186) + ln([[-17, 82], [7, 82]], by, 189) + ln([[9.4, 82], [17, 82]], by, 192), w: 4 }],
    hall: [{ d: ln([[-17, 97.8], [17, 97.8]], by, 195) + t([100.2, 101.8], 198), w: 3.5 }, { d: ln([[h0, hy0 + 22], [h1, hy1 + 6]], by, 199), w: 4 }],
  }
}
const draw = (m: Mark[], c: string) => m.map((q) => (q.fill ? `<path d="${q.d}" fill="${c}"/>` : `<path d="${q.d}" fill="none" stroke="${c}" stroke-width="${q.w ?? 4}" stroke-linecap="round" stroke-linejoin="round"/>`)).join('')
const svg = (b: string, cls: string) => `<svg class="${cls}" viewBox="0 0 ${PW} ${PH}" aria-hidden="true">${b}</svg>`
const word = (t: string, x: number, y: number, s: number, c: string, a = 'middle', f = 'Sofia Sans', w = 700, halo = '') => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="${f}, sans-serif" font-weight="${w}" font-size="${s}" fill="${c}"${halo ? ` stroke="${halo}" stroke-width="7" paint-order="stroke" stroke-linejoin="round"` : ''}>${esc(t)}</text>`

/** The station, as the newspaper prints it. */
/** How big a word has to be, in the units of the drawing, to be read at `wide` pixels: few and large when there is little room. */
export const letters = (wide: number) => ({ few: wide < 660, size: wide < 660 ? Math.max(24, 15.2 / (wide / PW)) : 24 })
export function printed(L: Lang, wide: number): string {
  const p = parts(false), c = '#23262a', b = '#f3f1e6'
  const M = T.map
  const { few, size: s } = letters(wide)
  const names = few
    ? word(M.cubes[L], 2, 54, s, c, 'start') + word(M.blades[L], 475, 50, s, c, 'middle', 'Sofia Sans', 700, b) + word(M.crowd[L], 900, 118, s, c, 'middle', 'Sofia Sans', 700, b)
    : word(M.cubes[L], 2, 102, s, c, 'start') + word(M.stair[L], 145, 146, s, c) + word(M.towers[L], 360, 58, s, c) + word(M.blades[L], 535, 58, s, c, 'middle', 'Sofia Sans', 700, b) + word(M.bridge[L], 635, 118, s, c, 'middle', 'Sofia Sans', 700, b) + word(M.crowd[L], 904, 100, s, c) + word(M.door[L], 742, 285, s, c, 'middle', 'Sofia Sans', 700, b)
  return svg(`<rect x="${X(82)}" y="${Y(-17)}" width="160" height="${17 * 18}" fill="#dcdacb"/><rect x="${X(19)}" y="${Y(-11)}" width="340" height="198" fill="#e6e4d6"/>` + ['room', 'cubes', 'stair', 'street', 'kiosk', 'towers', 'dots', 'blades', 'pit'].map((k) => draw(p[k], c)).join('') + `<rect x="${X(56.8)}" y="${Y(-2.2)}" width="124" height="${4.4 * 9}" fill="${b}"/>` + ['bridge', 'front', 'side', 'hall'].map((k) => draw(p[k], c)).join('') + `<path d="M${X(84.6) - 11} ${Y(8.2) - 11}l22 22m0 -22l-22 22" stroke="${c}" stroke-width="7" stroke-linecap="round"/>` + names, 'gm-map')
}
export interface Trail { path: [number, number][]; offs: [number, number][]; told: Tell[]; far: number }
/** What she drew by ear: only what the visitor has walked through or told her. */
export function drawn(o: Trail, L: Lang, wide: number, last = false): string {
  const { few, size } = letters(wide)
  const p = parts(true), c = '#5a5f58', red = '#b2452b'
  const told = new Set(o.told)
  const f = o.far
  let s = draw(p.room, c)
  if (told.has('cubes')) s += draw(p.cubes, c)
  if (f > 9.6) s += draw(p.stair, c)
  if (f > 20) s += draw(p.street, c)
  if (told.has('towers')) s += draw(p.towers, c)
  if (told.has('dots')) s += draw(p.dots, c)
  if (told.has('blades') || f > 55) s += draw(p.blades, c)
  if (told.has('pit') || f > 72) s += draw(p.pit, c)
  if (told.has('bridge') || f > 57) s += draw(p.bridge, c)
  if (told.has('great') || f > 76.5) s += draw(p.front, c)
  if (f > 78) s += draw(p.side, c)
  if (f > 82) s += draw(p.hall, c)
  if (told.has('two')) s += `<path d="M${X(50.6) - 9} ${Y(-0.6)}l18 0M${X(50.6) - 9} ${Y(0.8)}l18 0M${X(50.6)} ${Y(-1.4)}V${Y(1.7)}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`
  if (o.path.length > 1) {
    const way = o.path.map(([x, y], i) => `${i ? 'L' : 'M'}${f1(X(y))} ${f1(Y(x))}`).join('')
    s += `<path d="${way}" fill="none" stroke="${red}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`
  }
  for (const [x, y] of o.offs) s += `<circle cx="${f1(X(y))}" cy="${f1(Y(x))}" r="13" fill="none" stroke="${red}" stroke-width="5"/>`
  const w = (k: Tell, x: number, y: number, a = 'middle') => (told.has(k) && (!last || k === o.told[o.told.length - 1]) ? word(TELLS[k].word[L], x, y, few ? size : 25, red, a, 'Sofia Sans', 700, '#fdfbf2') : '')
  // the platform is narrow on a phone: two lines, inside its walls
  const at = TELLS.crowd.word[L].lastIndexOf(' ')
  const crowd = told.has('crowd') ? [TELLS.crowd.word[L].slice(0, at), TELLS.crowd.word[L].slice(at + 1)].map((t, i) => word(t, 905, 168 + i * size * 0.92, size, red, 'middle', 'Sofia Sans', 700, '#fdfbf2')).join('') : ''
  s += few && !last
    ? w('cubes', 2, 322, 'start') + w('towers', 350, 322) + w('blades', 520, 322) + crowd
    : w('cubes', 2, 240, 'start') + w('towers', 270, 300) + w('dots', 400, 300) + w('two', 320, 330) + w('blades', 545, 300) + w('bridge', 704, 142, 'start') + w('pit', 597, 330, 'end') + w('great', 834, 42, 'start') + w('crowd', 902, 190)
  return svg(s, 'gm-draw')
}

/** The other side without three dimensions, for a browser that has none. */
export function flat(n: number): string {
  let s = '<rect width="1000" height="700" fill="#d0cca7"/><rect width="1000" height="260" fill="#a1a787" opacity=".55"/>'
  for (const [k, c, h] of [[0, '#a9a88a', 1.25], [1, '#74755f', 1.05], [2, '#33362d', 1]] as [number, string, number][]) for (let i = 0; i < 9; i++) {
    const x = i * 125 + rnd(i + k * 20 + n) * 90 - 40, w = 26 + k * 17 + rnd(i + k) * 16, t = 430 - (170 + rnd(i * 3 + k + n) * 250) * h
    if (k === 2 && Math.abs(x - 480) < 150) continue
    s += `<path d="M${f1(x - w)} 560L${f1(x - w * 0.7)} ${f1(t + 120)}L${f1(x - w * 0.8)} ${f1(t + 116)}L${f1(x - w * 0.36)} ${f1(t + 40)}L${f1(x)} ${f1(t - 40)}L${f1(x + w * 0.4)} ${f1(t + 44)}L${f1(x + w * 0.8)} ${f1(t + 104)}L${f1(x + w * 0.64)} ${f1(t + 122)}L${f1(x + w)} 560z" fill="${c}"/>`
  }
  s += '<rect y="500" width="1000" height="200" fill="#3d3f35"/>'
  for (let i = 0; i < 3 + (n % 3); i++) {
    const x = 330 + i * 150 + rnd(n + i) * 60, b = 560 + i * 18, h = 170 + i * 20
    s += `<path d="M${f1(x - 16)} ${b}L${f1(x - 6)} ${f1(b - h * 0.5)}L${f1(x - 20)} ${f1(b - h * 0.36)}L${f1(x - 17)} ${f1(b - h * 0.8)}Q${f1(x)} ${f1(b - h * 0.86)} ${f1(x - 3)} ${f1(b - h * 0.88)}Q${f1(x - 9)} ${f1(b - h)} ${f1(x)} ${f1(b - h)}Q${f1(x + 9)} ${f1(b - h)} ${f1(x + 3)} ${f1(b - h * 0.88)}Q${f1(x + 4)} ${f1(b - h * 0.86)} ${f1(x + 17)} ${f1(b - h * 0.8)}L${f1(x + 21)} ${f1(b - h * 0.36)}L${f1(x + 6)} ${f1(b - h * 0.5)}L${f1(x + 18)} ${b}z" fill="#1a1c17"/>${Array.from({ length: 6 }, (_, k) => `<circle cx="${f1(x + (rnd(k + i) - 0.5) * 22)}" cy="${f1(b - h * (0.55 + rnd(k * 3 + i) * 0.4))}" r="2.600" fill="#eceabd"/>`).join('')}`
  }
  return `<svg viewBox="0 0 1000 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`
}
