// The page of SCP-3008 (/scp/3008, under its cover): the shop's own catalogue. The price of each thing is the time he has been inside,
// and the man of the diary says what he used it for. The time only goes up, until the front door.
// Facts: the file and the diary in it. The catalogue, its sale lines, the pictures and the words of the man are ours.
// Never on this page: the real brand, its uniform, a name for the man, anything of the game (W., Nair, Rui, Yara, Caio), and, before the
// front door, that he gets out. The ten seconds are between him and the staff: never write that he lived them.
import type { Lang } from '../../i18n'

type Say = [en: string, pt: string]
type Pt = [x: number, y: number]

// ---- a small shop in perspective, in metres: x to the right, y up from the floor, z away from the visitor
const GREEN = '#1f5c50', BOTTLE = '#17332e', KAKI = '#e2542c', WOOD = '#d9a86c', OAK = '#b67c46', DARK = '#6d4530', PLUM = '#6c3a55', CREAM = '#fbf2e0', FOG = '#f3dcb6', NIGHT = '#0c1719'
const mix = (a: string, b: string, k: number) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('')
const poly = (p: Pt[], fill: string) => `<path d="M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}z" fill="${fill}"/>`
class Shop {
  private parts: [number, string][] = []
  private lit: [number, string][] = []
  constructor(readonly w: number, readonly h: number, readonly eye = 1.7, readonly hy = h * 0.46, readonly f = w * 0.72, readonly hx = w / 2, readonly haze = 60) {}
  at(x: number, y: number, z: number): Pt { return [this.hx + (x * this.f) / z, this.hy - ((y - this.eye) * this.f) / z] }
  far(c: string, z: number) { return mix(c, FOG, Math.min(0.82, z / this.haze)) }
  add(z: number, s: string) { this.parts.push([z, s]) }
  flat(p: [number, number, number][], c: string, z = Math.max(...p.map((q) => q[2]))) { this.add(z, poly(p.map((q) => this.at(...q)), this.far(c, z))) }
  /** A box standing at x, y, with its front at z. Only the faces that can be seen are drawn. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: string, order = z) {
    const A = (a: number, b: number, e: number) => this.at(a, b, e), F = (k: string) => this.far(k, z), X = x + w, Y = y + h, Z = z + d
    let s = ''
    if (Y < this.eye) s += poly([A(x, Y, z), A(X, Y, z), A(X, Y, Z), A(x, Y, Z)], F(mix(c, '#ffffff', 0.24)))
    if (y > this.eye) s += poly([A(x, y, z), A(X, y, z), A(X, y, Z), A(x, y, Z)], F(mix(c, '#2a1410', 0.4)))
    if (x > 0) s += poly([A(x, y, z), A(x, Y, z), A(x, Y, Z), A(x, y, Z)], F(mix(c, '#2a1410', 0.28)))
    if (X < 0) s += poly([A(X, y, z), A(X, Y, z), A(X, Y, Z), A(X, y, Z)], F(mix(c, '#2a1410', 0.28)))
    this.add(order, s + poly([A(x, y, z), A(X, y, z), A(X, Y, z), A(x, Y, z)], F(c)))
  }
  /** Something drawn flat, in metres, standing on the point given. */
  stand(x: number, y: number, z: number, s: string, order = z) { const [a, b] = this.at(x, y, z), k = this.f / z; this.add(order, `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${k.toFixed(2)})">${s}</g>`) }
  /** Floor, ceiling and the rows of lights. Row 0 is the farthest: that is where the dark starts. */
  room(floor: string, ceil = '#8f4f3e', top = 4.4, near = 1.2, end = 70) {
    const [, fy] = this.at(0, 0, end), [, cy] = this.at(0, top, end)
    this.add(999, `<rect width="${this.w}" height="${this.h}" fill="${FOG}"/><rect y="${fy.toFixed(1)}" width="${this.w}" height="${(this.h - fy).toFixed(1)}" fill="${floor}"/><rect width="${this.w}" height="${Math.max(0, cy).toFixed(1)}" fill="${ceil}"/>`)
    const rows = [40, 26, 18, 12.5, 8.6, 6, 4.2, 2.9].filter((z) => z >= near)
    rows.forEach((z, i) => { let s = ''; for (let x = -5; x <= 5; x++) s += poly([this.at(x * 3.2 - 0.16, top, z), this.at(x * 3.2 + 0.16, top, z), this.at(x * 3.2 + 0.16, top, z * 1.3), this.at(x * 3.2 - 0.16, top, z * 1.3)], '#fff6d6'); this.add(998 - i, `<g class="ct-row" style="--k:${Math.min(3, Math.floor(i / 2))}">${s}</g>`) })
  }
  /** What is only there once the lights are off, over the dark: lamps, and whoever has been standing at the back. */
  night(z: number, s: string) { this.lit.push([z, s]) }
  tall(x: number, z: number, h: number, c = '#3d4f4d', cls = '') { const [a, b] = this.at(x, 0, z); this.night(z, `<g class="${cls}"><g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${(this.f / z).toFixed(2)})">${staff(h, mix(c, NIGHT, 0.3), mix(c, NIGHT, 0.55), mix(c, '#cfd6c4', 0.42))}</g></g>`) }
  glow(x: number, y: number, z: number, r: number, id: string) { const [a, b] = this.at(x, y, z), k = this.f / z; this.night(z + 0.01, `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="${(r * k).toFixed(1)}" fill="url(#${id})"/>`) }
  svg(cls: string, dark = false) {
    const far = (a: [number, string], b: [number, string]) => b[0] - a[0], all = (p: [number, string][]) => p.sort(far).map((q) => q[1]).join('')
    return `<svg class="${cls}" viewBox="0 0 ${this.w} ${this.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${all(this.parts)}${dark ? `${[0, 1, 2, 3].map((k) => `<rect class="ct-dim" style="--k:${k}" width="${this.w}" height="${this.h}" fill="${NIGHT}"/>`).join('')}<g class="ct-lit">${all(this.lit)}</g>` : ''}</svg>`
  }
}
/** One of the staff, in metres: tall body, long arms, short legs, no face. */
const staff = (h: number, shirt = KAKI, legs = '#3a2f2b', skin = '#e9c6a2') => { const k = h / 2.1; return `<g transform="scale(${k.toFixed(3)})"><path d="M-.2-.62h.17V0h-.2zM.03-.62h.17L.23 0h-.2z" fill="${legs}"/><path d="M-.24-1.66q.24-.1.48 0l.02 1.08h-.52z" fill="${shirt}"/><path d="M-.23-1.62l-.13.62-.03.56M.23-1.62l.13.62.03.56" fill="none" stroke="${skin}" stroke-width=".1" stroke-linecap="round" stroke-linejoin="round"/><path d="M-.23-1.6l-.09.42M.23-1.6l.09.42" fill="none" stroke="${shirt}" stroke-width=".14" stroke-linecap="round"/><circle cx="-.4" cy="-.38" r=".085" fill="${skin}"/><circle cx=".4" cy="-.38" r=".085" fill="${skin}"/><path d="M-.05-1.78h.1v.14h-.1z" fill="${skin}"/><ellipse cx="0" cy="-1.91" rx=".13" ry=".18" fill="${skin}"/></g>` }
/** Somebody of the town, with a face and an arm up. */
const wave = (shirt: string, hair: string, side: 1 | -1) => `<g transform="scale(${side} 1)"><path d="M-.17-.8h.15V0h-.17zM.02-.8h.15L.19 0h-.17z" fill="#2b2a33"/><path d="M-.21-1.4q.21-.08.42 0l.01.66h-.44z" fill="${shirt}"/><path d="M.18-1.34l.2-.2.02-.32" fill="none" stroke="${shirt}" stroke-width=".11" stroke-linecap="round" stroke-linejoin="round"/><circle cx=".4" cy="-1.92" r=".065" fill="#c98f68"/><path d="M-.18-1.33l-.1.3.05.28" fill="none" stroke="${shirt}" stroke-width=".11" stroke-linecap="round" stroke-linejoin="round"/><circle cx="0" cy="-1.58" r=".145" fill="#c98f68"/><path d="M-.15-1.58q0-.18.15-.18t.15.18q-.1-.08-.3 0z" fill="${hair}"/><path d="M-.055-1.57v.02M.055-1.57v.02M-.05-1.5q.05.04.1 0" fill="none" stroke="#2b2a33" stroke-width=".024" stroke-linecap="round"/></g>`
const LAMP = (on: boolean) => `<path d="M-.16 0h.32v-.04h-.32zM-.02-.04h.04v-1.3h-.04z" fill="#26211d"/><path d="M-.17-1.32h.34l.1-.36h-.54z" transform="matrix(1 0 0 -1 0 -3)" fill="${on ? '#fff0ae' : '#f3e6cf'}"/>`
const TABLELAMP = (on: boolean) => `<path d="M-.07 0h.14l-.03-.2h-.08z" fill="${KAKI}"/><path d="M-.12-.42h.24l.07.24h-.38z" fill="${on ? '#fff0ae' : '#f3e6cf'}"/>`
const glows = (id: string) => `<radialGradient id="${id}"><stop offset="0" stop-color="#ffd98a" stop-opacity=".78"/><stop offset=".35" stop-color="#f2a55c" stop-opacity=".34"/><stop offset="1" stop-color="#f2a55c" stop-opacity="0"/></radialGradient>`
const BOOKS = [KAKI, GREEN, PLUM, '#e9c27a', '#ee8160', '#8fa98f', '#b93c17', '#f3e6cf']
const bookcase = (s: Shop, x: number, z: number, w = 1.6, h = 2.1, seed = 0) => {
  s.box(x, 0, z, w, h, 0.4, WOOD)
  const n = 5, sh = (h - 0.12) / n
  let g = ''
  for (let r = 0; r < n; r++) {
    g += `<path d="M.07 ${(-0.08 - r * sh).toFixed(2)}h${(w - 0.14).toFixed(2)}v${(-sh + 0.05).toFixed(2)}H.07z" fill="${s.far(DARK, z)}"/>`
    for (let i = 0, a = 0.1; a < w - 0.24 && i < 14; i++) { const v = (seed * 7 + r * 5 + i * 3) % 8, bw = 0.07 + (v % 3) * 0.022, bh = sh * (0.56 + (v % 4) * 0.08); if ((i + r + seed) % 7 !== 5) g += `<path d="M${a.toFixed(2)} ${(-0.08 - r * sh).toFixed(2)}h${bw.toFixed(2)}v${(-bh).toFixed(2)}h${(-bw).toFixed(2)}z" fill="${s.far(BOOKS[v], z)}"/>`; a += bw + 0.012 }
  }
  s.stand(x, 0, z, g, z - 0.01)
}
/** The tall shelves of the warehouse, with cartons. */
const rack = (s: Shop, x: number, z: number, w = 2.6, h = 3.4, seed = 1) => {
  for (let r = 0; r < 4; r++) { const y = 0.12 + (r * h) / 4; s.box(x, y - 0.08, z, w, 0.08, 1, KAKI, z + 0.02); for (let i = 0; i < 3; i++) { const v = (seed * 3 + r * 2 + i * 5) % 7; if (v !== 4) s.box(x + 0.12 + (i * w) / 3, y, z + 0.1, w / 3 - 0.2, 0.36 + (v % 3) * 0.12, 0.7, [OAK, WOOD, '#c58f58'][v % 3], z + 0.01) } }
  s.box(x, 0, z, 0.08, h, 0.08, GREEN); s.box(x + w, 0, z, 0.08, h, 0.08, GREEN)
}
const sign = (s: Shop, x: number, y: number, z: number, w: number, words: string, size: number, h = 0.46) => {
  s.box(x - w / 2 + 0.2, y + h, z, 0.02, 3, 0.02, '#26211d'); s.box(x + w / 2 - 0.2, y + h, z, 0.02, 3, 0.02, '#26211d'); s.box(x - w / 2, y, z, w, h, 0.06, GREEN, z - 0.02)
  s.stand(x, y, z, `<text y="${(-h / 2 + size * 0.36).toFixed(2)}" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="800" font-size="${size}" fill="${CREAM}">${words}</text>`, z - 0.03)
}
const bed = (s: Shop, x: number, z: number, w = 1.7) => { s.box(x, 0, z + 2, w, 1.05, 0.08, OAK); s.box(x, 0.12, z, w, 0.2, 2, WOOD); s.box(x + 0.04, 0.32, z + 0.02, w - 0.08, 0.2, 1.96, CREAM, z - 0.01); s.box(x - 0.03, 0.36, z - 0.04, w + 0.06, 0.2, 1.42, KAKI, z - 0.02); for (const a of [0.16, w / 2 + 0.08]) s.box(x + a, 0.53, z + 1.52, w / 2 - 0.26, 0.12, 0.36, '#fffaf0', z + 0.001) }

// ---- the pictures
const picBed = () => {
  const s = new Shop(1000, 900, 1.65, 380, 760, 470)
  s.room('#c98d57')
  for (const [i, z] of [16, 12, 9.4].entries()) { rack(s, 1.7, z, 2.6, 3.4, i); rack(s, 4.7, z, 2.6, 3.4, i + 2) }
  s.box(-7, 0, 7, 8.1, 2.9, 0.12, GREEN)
  s.flat([[-3, 0.01, 2.2], [1.5, 0.01, 2.2], [1.5, 0.01, 6], [-3, 0.01, 6]], PLUM)
  bed(s, -1.35, 3.7, 2)
  s.box(-2.15, 0, 5.1, 0.6, 0.55, 0.5, OAK); s.box(0.85, 0, 5.1, 0.6, 0.55, 0.5, OAK)
  s.stand(1.15, 0.55, 5.3, TABLELAMP(false)); s.stand(-1.85, 0.55, 5.3, TABLELAMP(false))
  s.glow(1.15, 0.86, 5.3, 1.9, 'ct-g1')
  const [a, b] = s.at(1.15, 0.55, 5.3); s.night(5.3, `<g transform="translate(${a} ${b}) scale(${s.f / 5.3})">${TABLELAMP(true)}</g>`)
  s.tall(1.62, 11.5, 2.3)
  return s.svg('ct-pic', true)
}
const picLadder = () => {
  const s = new Shop(1200, 640, 4.6, 190, 700, 600, 120)
  s.room('#eec793', '#8f4f3e', 7.4, 1.2, 160)
  for (let z = 58; z > 7; z *= 0.83) for (let i = -7; i <= 7; i++) { const x = i * 4.2 + (Math.round(z) % 2) * 0.8; if (Math.abs(x) * s.f / z > 760 || (z < 17 && z > 8 && Math.abs(x + 2.2) < 2.6)) continue; const v = (i * 5 + Math.round(z * 3) + 70) % 6; if (v < 3) { s.box(x, 0, z, 2.6, 2.2, 0.8, v ? WOOD : GREEN); s.box(x + 0.1, 0.9, z - 0.02, 2.4, 0.7, 0.02, v === 1 ? PLUM : OAK, z - 0.02) } else if (v < 5) { s.box(x, 0.66, z, 2.4, 0.09, 1.2, v === 3 ? OAK : CREAM); for (const a of [0, 2.3]) s.box(x + a, 0, z, 0.1, 0.66, 0.1, DARK) } else bed(s, x, z, 1.8) }
  s.stand(-1.7, 0, 11, staff(2.1), 10.4)
  s.add(0, `<path d="M820 640l26-250M1010 640l-26-250" stroke="${GREEN}" stroke-width="20" stroke-linecap="round"/><path d="M812 598h206l6 34H806zM828 500h176l4 28H824z" fill="#efc48b"/><path d="M826 392h178l16 38H810z" fill="${KAKI}"/><path d="M810 430h210v12H810z" fill="#a83a1b"/>`)
  return s.svg('ct-pic')
}
const picCases = (n: string) => {
  const s = new Shop(1440, 420, 1.55, 235, 760, 720, 46)
  s.room('#dcae78', '#8f4f3e', 3.7)
  for (let z = 30, i = 0; z > 2.6; z -= z > 12 ? 3 : 1.75, i++) for (const e of [-1, 1]) { const x = e < 0 ? -3.1 : 1.5; bookcase(s, x, z, 1.6, 2.1, i + (e > 0 ? 3 : 0)); bookcase(s, e < 0 ? -4.9 : 3.3, z, 1.6, 2.1, i + 5) }
  sign(s, 0, 2.4, 5.4, 2.7, n, 0.27)
  return s.svg('ct-pic')
}
const picGate = (words: string) => {
  const s = new Shop(1440, 720, 1.5, 420, 900, 720, 80)
  s.room('#c98d57', '#7d4335', 4.6)
  const Z = 9.6
  for (let i = -8; i <= 8; i++) if (Math.abs(i) > 0) { const x = i * 1.06 + (i > 0 ? 0.06 : -1.12), v = (i * 3 + 30) % 5; if (v === 0) { s.box(x, 0, Z, 1.06, 2.05, 0.4, WOOD); bookcase(s, x, Z - 0.02, 1.06, 2.05, i + 9) } else if (v === 1) { s.box(x, 0, Z, 1.06, 2.2, 0.3, KAKI); s.box(x + 0.08, 0.1, Z - 0.05, 0.9, 1.5, 0.05, CREAM, Z - 0.05) } else if (v === 2) { s.box(x, 0, Z, 1.06, 1.9, 0.3, OAK); for (const a of [0.08, 0.86]) for (const y of [0.1, 1.7]) s.box(x + a, y, Z - 0.5, 0.1, 0.1, 0.5, DARK, Z - 0.1) } else if (v === 3) { s.box(x, 0, Z, 1.06, 2.1, 0.4, GREEN); for (const y of [0.35, 0.9, 1.45]) s.box(x + 0.12, y, Z - 0.03, 0.82, 0.42, 0.03, mix(GREEN, CREAM, 0.2), Z - 0.03) } else { s.box(x, 0, Z, 1.06, 1.95, 0.3, PLUM); s.box(x + 0.1, 0.9, Z - 0.03, 0.86, 0.9, 0.03, mix(PLUM, CREAM, 0.22), Z - 0.03) }
    if (v !== 1) s.box(x + 0.06, 2.05, Z + 0.05, 0.94, 0.5 + (v % 3) * 0.18, 0.3, [OAK, WOOD, '#c58f58', DARK, KAKI][(v + 2) % 5], Z + 0.05) }
  s.box(-1.06, 2.5, Z, 2.12, 0.3, 0.3, OAK)
  s.flat([[-1.06, 0, Z + 0.3], [1.06, 0, Z + 0.3], [1.06, 2.5, Z + 0.3], [-1.06, 2.5, Z + 0.3]], '#f7cf8a')
  s.box(1.06, 0, Z - 1.3, 0.1, 2.45, 1.3, OAK, Z - 0.6); s.box(-1.16, 0, Z - 1.3, 0.1, 2.45, 1.3, OAK, Z - 0.6)
  sign(s, 0, 3.15, Z - 0.4, 4.7, words, 0.33, 0.56)
  s.stand(-0.62, 0, Z - 0.2, wave('#ee8160', '#3a2f2b', -1), Z - 0.7); s.stand(0.62, 0, Z - 0.2, wave('#8fa98f', '#6d4530', 1), Z - 0.7)
  // at night the town is what is lit
  const [gx, gy] = s.at(-1.06, 2.5, Z), [hx, hy] = s.at(1.06, 0, Z), k = s.f / (Z - 0.2)
  s.night(20, `<ellipse cx="720" cy="${gy.toFixed(0)}" rx="640" ry="300" fill="url(#ct-g2)"/><path d="M${gx} ${gy}H${hx}V${hy}H${gx}zM${gx} ${hy}L${gx - 120} 720H${hx + 120}L${hx} ${hy}z" fill="#ffd98a" fill-opacity=".72"/>`)
  for (const e of [-1, 1] as const) { const [a, b] = s.at(e * 0.62, 0, Z - 0.2); s.night(9, `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${k.toFixed(2)})">${wave(e < 0 ? '#ee8160' : '#8fa98f', '#3a2f2b', e)}</g>`) }
  for (const x of [-6.9, -4.6, -2.3, 2.3, 4.6, 6.9]) { const [a, b] = s.at(x, 2.75, Z); s.night(12, `<circle cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="70" fill="url(#ct-g2)"/><circle cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="8" fill="#fff0ae"/>`) }
  s.night(8, signLit(s, 0, 3.15, Z - 0.4, 4.7, words, 0.33, 0.56))
  s.tall(-3.3, 5.6, 2.3, '#33464a', 'ct-gl'); s.tall(3.9, 6.6, 1.35, '#33464a', 'ct-gr')
  return s.svg('ct-pic', true)
}
const signLit = (s: Shop, x: number, y: number, z: number, w: number, words: string, size: number, h: number) => { const [a, b] = s.at(x, y, z), k = s.f / z; return `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${k.toFixed(2)})"><path d="M${-w / 2}-${h}h${w}v${h}h${-w}z" fill="${GREEN}"/><text y="${(-h / 2 + size * 0.36).toFixed(2)}" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="800" font-size="${size}" fill="${CREAM}">${words}</text></g>` }
const picPhone = () => {
  const s = new Shop(760, 900, 1.7, 470, 620, 300, 70)
  s.room('#c98d57', '#8f4f3e', 4.9)
  // the wooden thing that goes up to the ceiling, days away
  s.stand(-1.9, 0, 30, `<path d="M-1.1 0L-.72-4.9H.72L1.1 0z" fill="${OAK}"/><path d="M-1-1h2M-.92-2h1.84M-.85-3h1.7M-.78-4h1.56M-1 0L.85-2M1 0L-.85-2M-.9-2L.75-4M.9-2L-.75-4" stroke="${DARK}" stroke-width=".13" fill="none"/><path d="M-.22-2.7h.44v.5h-.44zM-.5-3.7h.3v.36h-.3zM.2-1.7h.36v.4H.2z" fill="#fff0ae"/>`, 20)
  for (const [i, z] of [24, 18, 13.5].entries()) { rack(s, 1, z, 2.6, 2.5, i); s.box(-5.6, 0, z, 2.4, 0.9, 1, [GREEN, PLUM, OAK][i]) }
  s.box(0.92, 0, 3.4, 3, 5, 0.3, GREEN)
  s.stand(1.72, 1.62, 3.38, `<path d="M-.3-.42h.6v.92h-.6z" fill="#c74a24"/><path d="M-.3-.42h.6v.05h-.6z" fill="#ee8160"/><path d="M.02-.32h.22v.16H.02z" fill="${FOG}"/>${[0, 1, 2, 3].flatMap((r) => [0, 1, 2].map((c) => `<circle cx="${0.05 + c * 0.08}" cy="${-0.06 + r * 0.09}" r=".028" fill="${CREAM}"/>`)).join('')}<path d="M-.24-.33q.09-.06.18 0l.01.17h-.05v.4h.05l-.01.17q-.09.06-.18 0z" fill="#2b2a33"/><path d="M-.15.42c0 .3.02.5.14.5s.02-.3.12-.3.02.46.16.3 0-.5 0-.44" fill="none" stroke="#2b2a33" stroke-width=".03"/>`, 3)
  return s.svg('ct-pic')
}
const picMower = () => {
  const s = new Shop(800, 640, 1.5, 270, 620, 400)
  s.room('#c98d57', '#7d4335', 4.6)
  for (const [i, x] of [-4.3, -2.6, -0.9, 0.8, 2.5].entries()) { const c = [WOOD, GREEN, OAK, PLUM, WOOD][i]; s.box(x, 0, 5, 1.68, 2.9, 0.2, c); s.box(x + 0.1, 0.12, 4.98, 1.48, 1.02, 0.02, mix(c, '#2a1410', 0.12), 4.98); s.box(x + 0.1, 1.9, 4.98, 1.48, 0.86, 0.02, mix(c, '#2a1410', 0.12), 4.98) }
  const holes: [number, number][] = [[-1.75, 1.52], [0.05, 1.52], [1.68, 1.52]]
  for (const [x, y] of holes) s.stand(x, y, 4.95, `<path d="M-.3-.17l.5-.04.12.2-.08.2-.5.02-.1-.2z" fill="${mix(FOG, '#c98d57', 0.35)}" stroke="${DARK}" stroke-width=".04"/>`, 4.9)
  s.stand(0.55, 0, 3, `<path d="M-1.35-1.12L-.55-.3" stroke="#2b2a33" stroke-width=".055" fill="none" stroke-linecap="round"/><path d="M-1.5-1.16h.32" stroke="${KAKI}" stroke-width=".07" stroke-linecap="round"/><path d="M-.72-.38q.1-.16.4-.16h.62q.26 0 .32.36h-1.36z" fill="${KAKI}"/><path d="M-.26-.54h.44v-.17h-.44z" fill="#2b2a33"/><path d="M-.78-.2h1.46v.07h-1.46z" fill="#b93c17"/><circle cx="-.6" cy="-.13" r=".15" fill="#2b2a33"/><circle cx="-.6" cy="-.13" r=".06" fill="${CREAM}"/><circle cx=".5" cy="-.13" r=".15" fill="#2b2a33"/><circle cx=".5" cy="-.13" r=".06" fill="${CREAM}"/>`)
  for (const [i, [x, y]] of holes.entries()) { const [a, b] = s.at(x, y, 4.95), k = s.f / 4.95; s.night(5, `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${k.toFixed(1)})"><path d="M-.3-.17l.5-.04.12.2-.08.2-.5.02-.1-.2z" fill="#22343a"/>${i === 1 ? '' : `<path d="M${i ? '.02' : '-.12'}.2q-.06-.34.1-.34t.12.34z" fill="#93a08f"/>`}</g>`) }
  s.glow(2.2, 1.45, 4, 1.9, 'ct-g3')
  const [a, b] = s.at(2.2, 0, 4); s.night(4, `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${(s.f / 4).toFixed(1)})">${LAMP(true)}</g>`); s.stand(2.2, 0, 4, LAMP(false))
  return s.svg('ct-pic', true)
}
const picTrolley = (words: string) => {
  const s = new Shop(800, 640, 1.5, 250, 640, 400)
  s.room('#e8c492', '#8f4f3e', 4.6)
  for (const [i, z] of [20, 15, 11].entries()) { rack(s, -6.6, z, 2.6, 3.2, i); rack(s, 3, z, 2.6, 3.2, i + 1) }
  sign(s, 0, 2.75, 8, 3, words, 0.36, 0.56)
  s.box(-1.1, 0.24, 3.1, 1.9, 0.08, 1, WOOD); for (const [x, z] of [[-1, 3.15], [0.6, 3.15], [-1, 3.95], [0.6, 3.95]]) s.stand(x + 0.05, 0, z, '<circle cy="-.12" r=".12" fill="#2b2a33"/><circle cy="-.12" r=".045" fill="#fbf2e0"/>', z + 0.02)
  s.stand(0.8, 0.3, 3.14, `<path d="M0 0V-.95H.02" stroke="${KAKI}" stroke-width=".06" fill="none"/>`); s.stand(0.8, 0.3, 4.1, `<path d="M0 0V-.95" stroke="#b93c17" stroke-width=".06" fill="none"/>`)
  const [a, b] = s.at(0.8, 1.25, 3.14), [c, d] = s.at(0.8, 1.25, 4.1); s.add(3, `<path d="M${a} ${b}L${c} ${d}" stroke="${KAKI}" stroke-width="13" stroke-linecap="round"/>`)
  return s.svg('ct-pic')
}
const chair = (c: string) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M34 40L78 176M84 96L28 176" stroke="#2b2a33" stroke-width="7"/><path d="M36 92h56" stroke="${mix(c, '#2a1410', 0.3)}" stroke-width="13"/><path d="M34 88h58" stroke="${c}" stroke-width="11"/><path d="M26 14L40 66" stroke="${c}" stroke-width="17"/></g>`
const picChairs = () => `<div class="ct-pack" aria-hidden="true">${[0, 6].map((n) => `<svg viewBox="0 0 660 190" focusable="false">${Array.from({ length: 6 }, (_, i) => `<g transform="translate(${i * 110 + 2} 4)">${chair([KAKI, GREEN, OAK, PLUM][((i + n) * 3 + ((i + n) >> 2)) % 4])}</g>`).join('')}</svg>`).join('')}</div>`
const DRONE = `<svg class="ct-drone" viewBox="0 0 400 170" aria-hidden="true" focusable="false"><g fill="#fbf2e0" fill-opacity=".34"><ellipse cx="66" cy="38" rx="64" ry="9"/><ellipse cx="334" cy="38" rx="64" ry="9"/><ellipse cx="122" cy="62" rx="50" ry="7"/><ellipse cx="278" cy="62" rx="50" ry="7"/></g><path d="M66 42v16l92 26M334 42v16l-92 26M122 64v10l44 12M278 64v10l-44 12" fill="none" stroke="#fbf2e0" stroke-width="8" stroke-linejoin="round"/><path d="M146 78q54-26 108 0l-10 34H156z" fill="#f3e6cf"/><path d="M156 112h88l4-13H152z" fill="#cfd6c4"/><path d="M160 112l-18 44M240 112l18 44M126 156h32M242 156h32" stroke="#fbf2e0" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="182" y="112" width="36" height="28" rx="6" fill="#0c1719"/><circle cx="200" cy="126" r="9" fill="#ee8160"/><circle cx="200" cy="126" r="4" fill="#0c1719"/></svg>`
const picBox = (words: string) => {
  const s = new Shop(760, 1000, 1.6, 470, 620, 400)
  s.room('#c98d57', '#7d4335', 4.6)
  for (const [i, x] of [-6.2, -4.5, -2.8, 1.5, 3.2, 4.9].entries()) { const c = [WOOD, GREEN, OAK, PLUM, WOOD, GREEN][i], h = [2.9, 2.6, 1.9, 1.5, 2.4, 2.8][i]; s.box(x, 0, 8, 1.66, h, 0.3, c); s.box(x + 0.12, 0.14, 7.98, 1.42, h * 0.4, 0.02, mix(c, '#2a1410', 0.14), 7.98) }
  for (const [x, z, w, r] of [[-1, 7.4, 1.5, -14], [0.5, 7.1, 1.3, 9], [-0.2, 7.8, 1.2, 38]]) s.stand(x, 0, z, `<path transform="rotate(${r})" d="M${-w / 2} 0h${w}v-.16h${-w}z" fill="${r > 30 ? PLUM : OAK}"/>`)
  s.box(-0.75, 0, 3.3, 1.5, 0.86, 1, OAK)
  s.stand(0, 0, 3.29, `<path d="M-.12-.86h.24V0h-.24z" fill="#e9c27a"/><text x="-.64" y="-.2" font-family="Archivo,sans-serif" font-weight="800" font-size=".15" fill="${DARK}">${words}</text>`, 3.2)
  s.stand(0, 0.86, 3.3, `<path d="M-.75 0l-.3-.2.34-.16.4.17zM.75 0l.3-.2-.34-.16-.4.17z" fill="${WOOD}"/>`, 3.1)
  s.stand(-1.55, 0, 4, LAMP(false)); s.glow(-1.55, 1.45, 4, 2.1, 'ct-g4')
  const [c, d] = s.at(0, 0, 3.29); s.night(3.2, `<g transform="translate(${c.toFixed(1)} ${d.toFixed(1)}) scale(${(s.f / 3.29).toFixed(1)})"><path d="M-.75-.86h1.5V0h-1.5z" fill="#8a5a34"/><path d="M-.75-.86l-.3-.2.34-.16.4.17zM.75-.86l.3-.2-.34-.16-.4.17z" fill="#a06c40"/><path d="M-.12-.86h.24V0h-.24z" fill="#b08a52"/><text x="-.64" y="-.2" font-family="Archivo,sans-serif" font-weight="800" font-size=".15" fill="#2e1b12">${words}</text></g>`)
  const [a, b] = s.at(-1.55, 0, 4); s.night(4, `<g transform="translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${(s.f / 4).toFixed(1)})">${LAMP(true)}</g>`)
  s.tall(-0.7, 13, 2.4); s.tall(0.4, 15, 1.5); s.tall(1.1, 12, 2.1); s.tall(-0.15, 19, 2.3)
  return s.svg('ct-pic', true)
}
const NOTEBOOK = `<svg class="ct-book" viewBox="0 0 300 380" aria-hidden="true" focusable="false"><path d="M34 26h226a12 12 0 0 1 12 12v316H46a14 14 0 0 1-14-14z" fill="#0f2521"/><path d="M42 336h222v14H50q-10 0-10-7t2-7z" fill="#f3e6cf"/><path d="M30 28q0-12 12-12h210a12 12 0 0 1 12 12v308H44q-14 0-14 12z" fill="${GREEN}"/><path d="M30 28q0-12 12-12h16v320H44q-14 0-14 12z" fill="${BOTTLE}"/><path d="M228 16h14v320h-14z" fill="${KAKI}"/><path d="M92 82h104v62H92z" fill="#f3e6cf"/><path d="M104 104h76M104 122h50" stroke="#a99a80" stroke-width="4"/></svg>`
const picDoor = () => {
  const s = new Shop(620, 860, 1.6, 470, 620, 310, 40)
  s.room('#3a3a38', '#1c2526', 3.8)
  return `<svg class="ct-pic" viewBox="0 0 620 860" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path d="M0 0h620v860H0z" fill="#24433d"/><path d="M0 0h620v128H0z" fill="${BOTTLE}"/><path d="M0 128h620v10H0z" fill="${KAKI}"/><path d="M0 742h620v118H0z" fill="#4b4a48"/><path d="M96 176h428v566H96z" fill="#0f1c1e"/><path d="M112 192h190v550H112zM318 192h190v550H318z" fill="#f7cf8a"/><g opacity=".9"><path d="M112 192h190v120L222 340 112 260zM318 192h190v68L398 340l-80-28z" fill="#8f4f3e"/><path d="M112 742v-110l110-190 80-20v320zM508 742v-110L398 442l-80-20v320z" fill="#dcae78"/><path d="M150 192h26l74 142-8 2zM470 192h-26l-74 142 8 2zM262 192h22l12 126-8 2zM358 192h-22l-12 126 8 2z" fill="#fff6d6"/><path d="M112 300l66 56v106l-66 98zM508 300l-66 56v106l66 98z" fill="${OAK}"/><path d="M112 372l66 32M112 452l66-8M508 372l-66 32M508 452l-66-8" stroke="${DARK}" stroke-width="6"/></g><path d="M282 440h8v90h-8zM330 440h8v90h-8z" fill="${BOTTLE}"/><path d="M96 742h428l70 118H26z" fill="#f7cf8a" fill-opacity=".34"/></svg>`
}

export function catalogue(L: Lang): string {
  const t = (s: Say) => (L === 'en' ? s[0] : s[1]).replace(/\bSCP-\d+/g, '<span class="ct-nb">$&</span>')
  const NONE: Say = ['Not priced', 'Sem preço']
  const tag = (s: Say) => `<p class="ct-tag"><span>${t(s)}</span></p>`
  const head = (id: string, h: Say, sale: Say, price?: Say) => `<header class="ct-hd"><h2 id="ct-${id}">${t(h)}</h2><p class="ct-sale">${t(sale)}</p>${price ? tag(price) : ''}</header>`
  /** What the man says: the first line by hand, the rest in the letters of the page. */
  const me = (hand: Say, ...rest: Say[]) => `<div class="ct-me"><p class="ct-hand">${t(hand)}</p>${rest.map((p) => `<p>${t(p)}</p>`).join('')}</div>`
  const note = (p: Say) => `<div class="ct-note"><b>${t(['Note from the Foundation', 'Nota da Fundação'])}</b><p>${t(p)}</p></div>`
  const part = (id: string, html: string) => `<section class="ct-${id}" aria-labelledby="ct-${id}">${html}</section>`
  const scene = (html: string) => `<div class="ct-scene">${html}</div>`
  const cased = (n: number) => `<article class="ct-one"${n < 3 ? ' aria-hidden="true"' : ''}>${picCases(t([`BOOKCASES ${n + 40}`, `ESTANTES ${n + 40}`]))}<div class="ct-strip">${n < 3 ? `<p class="ct-h2">${t(['Bookcase', 'Estante'])}</p><p class="ct-sale">${t(['Adjustable shelves.', 'Prateleiras reguláveis.'])}</p>${tag(n < 2 ? ['two more days', 'mais dois dias'] : ['the same two days', 'os mesmos dois dias'])}` : head('cases', ['Bookcase', 'Estante'], ['Adjustable shelves.', 'Prateleiras reguláveis.'], ['the same two days', 'os mesmos dois dias'])}</div></article>`
  const plates = (n: number, words: Say) => `<li><div aria-hidden="true">${'<i></i>'.repeat(n)}</div><p>${t(words)}</p></li>`

  return `<div class="ct"><svg width="0" height="0" class="ct-defs" aria-hidden="true" focusable="false"><defs>${['ct-g1', 'ct-g2', 'ct-g3', 'ct-g4'].map(glows).join('')}</defs></svg>
  ${part('bed', `${scene(picBed())}<div class="ct-col">${head('bed', ['Double bed', 'Cama de casal'], ['Comes already made.', 'Já vem arrumada.'], ['two nights', 'duas noites'])}
    <p class="ct-lead">${t(['A man walks into a furniture shop and loses sight of the door. He notices nothing. When he turns back, there are bookcases where the exit was. The shop has no end, and at night the faceless staff attack.', 'Um homem entra numa loja de móveis e perde a porta de vista. Não percebe nada. Quando volta, há estantes no lugar da saída. A loja não acaba, e à noite os funcionários sem rosto atacam.'])}</p>
    <p class="ct-how">${t(['This is the shop’s catalogue. The prices are his time inside. He does the talking.', 'Este é o catálogo da loja. O preço é o tempo dele lá dentro. Quem fala é ele.'])}</p>
    ${me(['At first I took it for a prank.', 'No começo achei que era pegadinha.'], ['Two days now, and I haven’t seen another person.', 'Já são dois dias, e não vi mais ninguém.'], ['At ten at night the lights went out with a bang that nearly stopped my heart. Total darkness. At least the place is full of beds.', 'Às dez da noite as luzes apagaram com um estrondo que quase me matou do coração. Escuridão total. Pelo menos aqui é cheio de camas.'])}</div>`)}

  ${part('meat', `<div>${head('meat', ['Meatballs', 'Almôndegas'], ['Served warm.', 'Servidas quentes.'], NONE)}</div><svg class="ct-dish" viewBox="0 0 420 210" aria-hidden="true" focusable="false"><ellipse cx="210" cy="150" rx="200" ry="52" fill="#f3e6cf"/><ellipse cx="210" cy="143" rx="200" ry="52" fill="#fffaf0"/><ellipse cx="210" cy="141" rx="146" ry="34" fill="#e9c27a"/>${[[132, 122], [186, 112], [242, 113], [292, 124], [158, 140], [214, 136], [268, 141]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="29" fill="#6d3a22"/><path d="M${x - 17} ${y - 13}q13-14 29-5" stroke="#b0683d" stroke-width="7" fill="none" stroke-linecap="round"/>`).join('')}<path d="M164 62q-14-18 0-32t0-28M214 56q-14-18 0-32t0-22M262 62q-14-18 0-32t0-28" stroke="#fbf2e0" stroke-width="6" fill="none" stroke-linecap="round" stroke-opacity=".7"/></svg>
    ${me(['Warm, fresh, and no sign of a cook.', 'Quentes, frescas e nem sinal de cozinheiro.'], ['At least I won’t starve.', 'Pelo menos de fome eu não morro.'])}`)}

  ${part('ladder', `${scene(picLadder())}<div class="ct-row3">${head('ladder', ['Stepladder', 'Escada'], ['See further.', 'Veja mais longe.'], ['three days', 'três dias'])}
    ${me(['Shelves and tables, for ever.', 'Prateleiras e mesas, até não acabar mais.'], ['I found a ladder and climbed it to see where I was.', 'Achei uma escada e subi para ver onde estava.'], ['Someone was moving, so I went over. More than two metres tall, long arms, short legs, staff uniform, no face. It ignored me completely.', 'Alguém se mexia, e eu fui atrás. Mais de dois metros, braços compridos, pernas curtas, uniforme da loja, nenhum rosto. Me ignorou por completo.'])}
    <dl class="ct-spec"><dt>${t(['Floor space', 'Área da loja'])}</dt><dd>${t(['At least 10 square kilometres measured so far. No outer wall found in any direction. It may be infinite.', 'Pelo menos 10 quilômetros quadrados medidos até agora. Nenhuma parede externa encontrada, em direção nenhuma. Pode ser infinita.'])}</dd><dt>${t(['Staff', 'Funcionários'])}</dt><dd>${t(['Too tall or too short. By day they wander about and don’t answer. They hit back if attacked.', 'Altos demais ou baixos demais. De dia andam sem rumo e não respondem. Se forem atacados, reagem.'])}</dd></dl></div>`)}

  ${part('cases', `${cased(1)}${cased(2)}${cased(3)}<div class="ct-under">${me(['Two days of the same bookcase.', 'Dois dias da mesma estante.'], ['I must be moving, because the signs overhead go past. None of them says Exit.', 'Eu devo estar andando, porque as placas no teto vão passando. Nenhuma diz Saída.'])}<p class="ct-hand ct-cut"><s>${t(['If I do get out of he', 'Se um dia eu sair daq'])}</s></p></div>`)}

  <div class="ct-hours"><p class="ct-h2">${t(['Opening hours', 'Horário de funcionamento'])}</p><p>${t(['The lights keep the hours of the original shop. Once they go off, the staff attack anything alive. As they do, they say things like this, in English:', 'As luzes seguem o horário da loja original. Quando apagam, os funcionários atacam tudo o que é vivo. Enquanto atacam, falam em inglês, e o que dizem é mais ou menos isto:'])}</p><p class="ct-say">${t(['“The store is now closed. Please exit the building.”', '“A loja está fechada. Por favor, saia do prédio.”'])}</p></div>

  ${part('gate', `${scene(picGate(t(['EXCHANGE AND RETURNS', 'TROCAS E DEVOLUÇÕES'])))}<div class="ct-two"><div>${head('gate', ['Gate', 'Portão'], ['Made of shelves, beds and tables.', 'Feito de estantes, camas e mesas.'], ['six nights', 'seis noites'])}</div>
    ${me(['They were trying to kill me, very politely.', 'Tentavam me matar, com toda a educação.'], ['On my sixth night two of the staff came at me in the dark, saying the store was closed and I had to leave. I ran.', 'Na minha sexta noite, dois funcionários vieram para cima de mim no escuro, dizendo que a loja estava fechada e que eu tinha de sair. Eu corri.'], ['Then I saw a whole town, lit up, behind a wall of furniture. Two people were waving me in through the open gate. It closed, and the staff slammed into it, still polite.', 'Aí vi uma vila inteira, acesa, atrás de um muro de móveis. O portão estava aberto, e duas pessoas acenavam para eu entrar. Ele se fechou, e os funcionários bateram nele, ainda educados.'], ['The town is called Exchange, after the sign above it. More than fifty people, all with faces. I had started to think I’d gone mad. With company, I don’t.', 'A vila se chama Trocas, por causa da placa que está em cima. Mais de cinquenta pessoas, todas com rosto. Eu já achava que tinha enlouquecido. Com gente em volta, não acho mais.'])}</div>`)}

  ${part('phone', `<div class="ct-col">${head('phone', ['Wall phone', 'Telefone de parede'], ['You’ll hear a voice.', 'Dá para ouvir uma voz.'], ['ten days', 'dez dias'])}
    ${me(['Chris says he has been here for years.', 'Chris diz que está aqui há anos.'], ['Years. Most people have stopped counting.', 'Anos. Quase todo mundo parou de contar.'], ['By day we go out for food and water. Shops and restaurants fill up again on their own. How, we don’t know.', 'De dia saímos atrás de comida e água. Lojas e restaurantes se enchem de novo sozinhos. Como, não se sabe.'], ['Out with Sandra and Jerry today, I tried a phone. A voice said random words that made no sense. Sandra says they’re all like that.', 'Hoje saí com Sandra e Jerry e testei um telefone. Uma voz dizia palavras soltas, sem sentido. Sandra diz que são todos assim.'], ['Far off, a tower of what looks like wood reaches the ceiling. At night it lights up.', 'Bem longe, uma torre que parece de madeira vai até o teto. À noite ela acende.'], ['There’s talk of people who got out, and of people who saw the exit and watched it vanish. I believe it.', 'Contam de gente que saiu, e de gente que viu a saída sumir na sua frente. Eu acredito.'])}
    <p class="ct-hand ct-luck">${t(['They say I was very lucky to sleep a week in the open. That’s me: lucky, lucky, lucky.', 'Dizem que tive muita sorte de dormir uma semana ao relento. Esse sou eu: sortudo, sortudo, sortudo.'])}</p></div>${scene(picPhone())}`)}

  <div class="ct-pair">${part('mower', `${scene(picMower())}${head('mower', ['Lawn mower', 'Cortador de grama'], ['The blade comes off.', 'A lâmina sai.'])}${me(['Last night twenty or thirty of them came.', 'Ontem à noite vieram uns vinte ou trinta.'], ['They calmly asked us to leave while they tried to smash the wall with their hands. We fought back through holes in it, with restaurant knives, hatchets made from mower blades, a fire axe and the crossbow Wasim built. They don’t bleed, but they go down like anyone.', 'Pediam com calma que a gente saísse, enquanto tentavam quebrar o muro com as mãos. A gente se defendeu por buracos no muro, com facas de restaurante, machadinhas feitas de lâminas de cortador, um machado de incêndio e a besta que Wasim fez. Eles não sangram, mas caem como gente.'])}`)}
  ${part('cart', `${scene(picTrolley(t(['PICKUP', 'RETIRADA'])))}${head('cart', ['Box trolley', 'Carrinho de caixas'], ['For the heavy things.', 'Para o que pesa.'])}${me(['In the morning we take the bodies away.', 'De manhã levamos os corpos embora.'], ['I’m told the dead attract more of them at night. We take them to Pickup, where there are hundreds, maybe thousands, in a pile. They don’t rot. Inside they are only skin, no muscle, no bone. Were they ever alive?', 'Dizem que um morto atrai mais deles à noite. Levamos para Retirada, onde há centenas, talvez milhares, numa pilha. Eles não apodrecem. Por dentro são só pele, sem músculo, sem osso. Será que um dia foram vivos?'])}`)}</div>

  ${part('chairs', `${head('chairs', ['Folding chair', 'Cadeira dobrável'], ['Pack of twelve.', 'Pacote com doze.'])}${picChairs()}${me(['Twelve people came to the gate this afternoon.', 'Doze pessoas chegaram ao portão hoje à tarde.'], ['In the night the staff tore their town, Trolleys, apart. They are the only ones left of more than a hundred people. We let them in, of course. Between us we could name over twenty towns.', 'De noite, os funcionários destruíram a vila delas, Carrinhos. De mais de cem pessoas, só sobraram essas. Deixamos entrar, claro. Juntando o que cada um sabia, deu mais de vinte vilas.'], ['Nobody here has turned on anybody. The towns visit, and trade when something runs short. Maybe people are better than we think. I’ll go with that.', 'Aqui não houve briga entre nós. As vilas se visitam e fazem trocas quando falta alguma coisa. Talvez as pessoas sejam melhores do que a gente pensa. Fico com essa.'])}`)}

  ${part('drone', `<div class="ct-sky">${DRONE}</div><div class="ct-two"><div>${head('drone', ['A drone', 'Um drone'], ['Not one of our products.', 'Não é produto da loja.'], ['two months', 'dois meses'])}</div>${me(['It didn’t stop.', 'Ele não parou.'], ['A drone with a camera flew past today. I thought help was coming. They tell me one passed a few months ago too, and everyone is still here.', 'Um drone com câmera passou hoje. Achei que vinha ajuda. Me contaram que há alguns meses passou outro, e todos continuam aqui.'], ['The staff attack once or twice a week. A couple of weeks ago they killed Jared. We did our best, but none of us is a doctor.', 'Os funcionários atacam uma ou duas vezes por semana. Faz umas duas semanas, mataram Jared. Fizemos o que deu, mas não há médico entre nós.'], ['Days later it struck me that none of us is looking for the way out.', 'Dias depois me dei conta de que a gente não está procurando a saída.'])}</div>
    ${note(['The date roughly matches our first successful drone flight in there. It filmed a walled town under a sign for Exchange and Returns. We could not find it again. Where the earlier drones came from is unknown.', 'A data bate, mais ou menos, com o nosso primeiro voo de drone que deu certo lá dentro. Ele filmou uma vila com muro, embaixo de uma placa de Trocas e Devoluções. Não conseguimos achá-la de novo. De onde vieram os drones anteriores, não se sabe.'])}`)}

  ${part('table', `<div class="ct-two">${head('table', ['Dinner table', 'Mesa de jantar'], ['Seats everyone.', 'Cabe todo mundo.'])}${me(['Tonight I asked people what they miss.', 'Hoje, no jantar, perguntei do que as pessoas sentem falta.'], ['Husbands, wives, children, dogs. Franklin says he has a pet llama. I have my doubts. Everyone was sad afterwards. And some of them don’t remember the same world as me:', 'Maridos, mulheres, filhos, cachorros. Franklin diz que tem uma lhama. Tenho minhas dúvidas. Ficou todo mundo triste. E alguns não se lembram do mesmo mundo que eu:'])}</div>
    <ul class="ct-plates">${plates(3, ['Three had never heard of the International Space Station', 'Três nunca tinham ouvido falar da Estação Espacial Internacional'])}${plates(2, ['Two thought someone else was Prime Minister', 'Dois achavam que o primeiro-ministro era outra pessoa'])}${plates(1, ['One had never heard of the Statue of Liberty', 'Uma pessoa nunca tinha ouvido falar da Estátua da Liberdade'])}</ul>
    <div class="ct-idea"><p class="ct-hand">${t(['What if we each came from a different world?', 'E se cada um de nós veio de um mundo diferente?'])}</p><p>${t(['Sarah’s has no Statue of Liberty. In Wasim’s, the station was never launched. It would explain why help hasn’t come. In each world only one person is missing, and the news moves on.', 'No da Sarah não existe a Estátua da Liberdade. No do Wasim, a estação nunca foi lançada. Isso explicaria por que não vêm nos procurar. Em cada mundo sumiu uma pessoa só, e o noticiário já mudou de assunto.'])}</p></div>`)}

  ${part('box', `${scene(picBox(t(['SUPPLIES', 'MANTIMENTOS'])))}<div class="ct-col">${head('box', ['Box of supplies', 'Caixa de mantimentos'], ['Contents may vary.', 'O conteúdo pode variar.'], ['six months', 'seis meses'])}
    ${me(['Six months yesterday.', 'Ontem fez seis meses.'], ['New people still turn up, one every couple of weeks. But the attacks are worse: three or four a week, with twice as many staff.', 'Ainda chega gente nova, uma pessoa a cada duas semanas, mais ou menos. Mas os ataques pioraram: três ou quatro por semana, com o dobro de funcionários.'])}
    ${note(['In that period, no new people entered the shop we are watching.', 'Nesse período, não entrou gente nova na loja que nós vigiamos.'])}
    <div class="ct-me"><p>${t(['Now it’s almost every night. The bodies pile up until the others can nearly climb the wall.', 'Agora é quase toda noite. Os corpos se amontoam até os outros quase conseguirem subir no muro.'])}</p><p class="ct-hand ct-stop">${t(['Exchange is…', 'Trocas está…'])}</p>
    <p>${t(['I think Exchange is finished. Last night wrecked the wall, and now we know why it got worse. A box of supplies had a piece of one of the staff in it, and a piece draws them as much as a whole body. We have no idea how it got there.', 'Acho que Trocas acabou. O ataque de ontem destruiu o muro, e agora sabemos por que piorou. Uma caixa de mantimentos tinha um pedaço de um funcionário dentro, e um pedaço atrai tanto quanto um corpo inteiro. Não fazemos ideia de como foi parar ali.'])}</p><p>${t(['There’s no time to fix the wall before dark. Candace has called a meeting. Maybe we’ll try to reach Checkouts, another town.', 'Não dá tempo de consertar o muro antes de escurecer. Candace chamou uma reunião. Talvez a gente tente chegar a Caixas, outra vila.'])}</p></div></div>`)}

  ${part('book', `${NOTEBOOK}<div>${head('book', ['Notebook', 'Caderno'], ['Ruled.', 'Pautado.'])}${me(['How long can I keep being lucky?', 'Até quando dura a minha sorte?'], ['It’s late, and I don’t think we’ll have time. Maybe some of us will make it. I did last a week out there in the dark.', 'Já é tarde, e acho que não vai dar tempo. Talvez alguns consigam. Eu aguentei uma semana lá fora, no escuro.'], ['I’m writing this to say goodbye. If it turns out to be the last page, I hope you’re reading it from outside this place.', 'Escrevo para me despedir. Se esta for a última página, tomara que você esteja lendo do lado de fora deste lugar.'])}</div>`)}

  ${part('door', `${scene(picDoor())}<div class="ct-col">${head('door', ['Front door', 'Porta da frente'], ['There are ways out. They don’t stay in one place.', 'Existem saídas. Elas não ficam paradas num lugar.'], ['ten seconds', 'dez segundos'])}
    ${note(['That was the last entry. We assume that on the way to Checkouts one of the staff chased him, he lost the group and came across the exit.', 'Essa foi a última página. Supomos que, a caminho de Caixas, um funcionário o perseguiu, ele se perdeu do grupo e deu com a saída.'])}
    <p class="ct-time"><b>00:37</b> ${t(['A man came out through the front door.', 'Um homem saiu pela porta da frente.'])}</p><div class="ct-secs" aria-hidden="true">${'<i></i>'.repeat(10)}</div>
    <p class="ct-time">${t(['Ten seconds later, one of the staff came out after him.', 'Dez segundos depois, um funcionário saiu atrás dele.'])}</p>
    <p>${t(['It caught him and killed him before armed guards killed it. In this file, it is the only time one of them has been seen coming out. The man was carrying the notebook, one of the shop’s own.', 'O funcionário o alcançou e o matou antes que guardas armados o abatessem. Nesta ficha, é a única vez em que se viu um deles sair. O homem trazia o caderno, que era da própria loja.'])}</p></div>`)}

  <section class="ct-after" aria-labelledby="ct-after"><div><h2 id="ct-after">${t(['Returns', 'Devoluções'])}</h2><p>${t(['Fourteen people have managed to leave since the Foundation arrived. Each was held, questioned and released with their memory erased.', 'Catorze pessoas conseguiram sair desde que a Fundação chegou. Cada uma foi detida, interrogada e solta com a memória apagada.'])}</p><p>${t(['The Foundation bought the land, turned it into a Site and diverted the roads. It watches the entrance at all times, and people go in only for tests.', 'A Fundação comprou o terreno, fez dele um Sítio e desviou as estradas. Vigia a entrada o tempo todo, e só se entra ali para testes.'])}</p></div>
    <p class="ct-fear">${t(['His greatest fear was on the last page: to die that night and wake up inside again, in the morning.', 'O maior medo dele estava na última página: morrer naquela noite e acordar lá dentro de novo, de manhã.'])}</p></section>

  <aside class="ct-out" aria-labelledby="ct-out"><h2 id="ct-out">${t(['Not in this catalogue', 'Fora deste catálogo'])}</h2>
    <ul><li>${t(['Any other door, or a hole in the wall, leads into the ordinary shop.', 'Qualquer outra porta, ou um buraco na parede, dá na loja comum.'])}</li><li>${t(['He never felt the temperature change in there.', 'Ele nunca sentiu a temperatura mudar lá dentro.'])}</li><li>${t(['He and Sarah once followed one of the staff by day. It wasn’t going anywhere.', 'Ele e Sarah seguiram um funcionário de dia, uma vez. Ele não ia a lugar nenhum.'])}</li></ul>
    <ul><li><a href="/scp/087">SCP-087</a> ${t(['A staircase that doesn’t end either.', 'Uma escada que também não acaba.'])}</li><li><a href="/scp/002">SCP-002</a> ${t(['Another furnished place that keeps people.', 'Outro lugar mobiliado que fica com as pessoas.'])}</li></ul></aside>
</div>`
}

/** The lights go off, row by row and only once, when a picture that has a night reaches the middle of the screen. In calm mode it is night from the start. */
const closed = new Set<number>()
export function closing(root: HTMLElement, reduced: boolean): (() => void) | void {
  const all = [...root.querySelectorAll<HTMLElement>('.ct-scene')].filter((e) => e.querySelector('.ct-dim'))
  // the page is written again for the other language, or for whoever comes back from the game: what was dark is still dark
  all.forEach((e, i) => { if (reduced || closed.has(i)) e.classList.add('is-night', 'is-still') })
  if (reduced) return
  const io = new IntersectionObserver((seen) => seen.forEach((e) => {
    if (!e.isIntersecting) return
    e.target.classList.add('is-night')
    closed.add(all.indexOf(e.target as HTMLElement))
    io.unobserve(e.target)
  }), { rootMargin: '99999px 0px -50% 0px' })
  all.forEach((e, i) => closed.has(i) || io.observe(e))
  return () => io.disconnect()
}
