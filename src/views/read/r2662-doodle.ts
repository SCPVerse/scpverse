// His own drawings, in printer blue: no face anywhere (the file gives none), so there is always a newspaper, a door or a
// shower curtain in front. A tentacle is a curve that gets thinner, with a row of suckers down one side.
type P = [number, number]
const f = (v: number) => v.toFixed(1)
const INK = '#1d4fb8', WASH = '#cfe1fb'

/** From a to b, bulging by `sag` to one side and curling at the tip. */
function arm(a: P, c: P, d: P, b: P, w0 = 25, w1 = 8, side = 1): string {
  const n = 26
  const L: P[] = [], R: P[] = [], dots: string[] = []
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t
    const p = (k: 0 | 1) => u * u * u * a[k] + 3 * u * u * t * c[k] + 3 * u * t * t * d[k] + t * t * t * b[k]
    const q = (k: 0 | 1) => 3 * u * u * (c[k] - a[k]) + 6 * u * t * (d[k] - c[k]) + 3 * t * t * (b[k] - d[k])
    const dx = q(0), dy = q(1), l = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * t) / 2
    const nx = -dy / l, ny = dx / l
    L.push([p(0) + nx * w, p(1) + ny * w])
    R.push([p(0) - nx * w, p(1) - ny * w])
    if (i > 4 && i < n && i % 2) dots.push(`<circle cx="${f(p(0) + nx * w * side * 0.42)}" cy="${f(p(1) + ny * w * side * 0.42)}" r="${f(w * 0.27)}"/>`)
  }
  const to = (q: P[]) => q.map((v) => `${f(v[0])} ${f(v[1])}`).join('L')
  return `<path d="M${to(L)}A${f(w1 / 2)} ${f(w1 / 2)} 0 0 0 ${to(R.reverse())}" fill="${WASH}"/><g fill="#fff" stroke-width="1.8">${dots.join('')}</g>`
}
const svg = (cls: string, w: number, h: number, inner: string) => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><g fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`

/** The things he is busy with. Each is drawn round the point where the tip of the tentacle holds it. */
const THINGS: Record<string, string> = {
  cup: `<path d="M-24-8H20V18Q20 34 4 34H-8Q-24 34-24 18Z" fill="#fff"/><path d="M20-2Q38-2 36 12T19 20"/><path d="M-14-20Q-20-30-12-38M2-20Q-4-32 5-42"/>`,
  pad: `<path d="M-42 0Q-44-20-26-20H26Q44-20 42 0L46 20Q46 32 34 28L20 14H-20L-34 28Q-46 32-46 20Z" fill="#fff"/><path d="M-27-10V6M-35-2H-19"/><circle cx="22" cy="-7" r="4" fill="${INK}"/><circle cx="32" cy="3" r="4" fill="${INK}"/>`,
  screen: `<path d="M-60-92H60V-8H-60Z" fill="#fff"/><path d="M-50-82H50V-20H-50Z" fill="${WASH}"/><path d="M-14-8-22 12H22L14-8"/><path d="M-36-34-20-52-6-40 14-66 34-46"/><path d="M-52 30H34V20H-52Z" fill="#fff"/>`,
  can: `<path d="M-6-14H34V26H-6Z" fill="#fff"/><path d="M-6 6-34-12M-40-16-28-4M34-6Q54-4 34 18"/><path d="M-44 0-48 12M-38 4-40 18M-32 8-32 22"/>`,
  plant: `<path d="M-22 0H22L16 34H-16Z" fill="#fff"/><path d="M0 0V-46M0-14Q-30-14-32-40Q-6-38 0-14M0-24Q26-26 28-52Q4-48 0-24" fill="${WASH}"/>`,
  pan: `<path d="M-58 0Q-54 18-36 18H20Q38 18 42 0Z" fill="#fff"/><path d="M42 2H82"/><path d="M-30-2Q-40-14-20-18Q-12-30 4-20Q24-18 14-2Z" fill="#fff"/><circle cx="-8" cy="-10" r="6" fill="#ffd45e"/>`,
  sign: `<path d="M0 40V-24"/><path d="M-78-86H78V-22H-78Z" fill="#fff"/>`,
  pen: `<path d="M-6 30-14 44-2 34 26-22 16-28Z" fill="#fff"/><path d="M-54 48H30M-54 56H6"/>`,
  duck: `<path d="M-34 6Q-32 28-6 28H8Q32 28 32 4Q18 12 8 2Q18-22-4-26Q-24-26-22-4Q-36-10-34 6Z" fill="#ffd45e"/><path d="M-22-10-36-6-22-2" fill="#fff"/><circle cx="-10" cy="-14" r="2" fill="${INK}"/>`,
  sock: `<path d="M-16-34H14V4Q14 12 26 18Q36 26 24 34H0Q-16 34-16 16Z" fill="#fff"/><path d="M-16-22H14M-16-12H14M4 34Q4 20 14 14"/>`,
}
interface Job { k: string; at: P; c: P; d: P; tip?: P }
const put = (j: Job) => `<g transform="translate(${j.at[0]} ${j.at[1]})">${THINGS[j.k]}</g>`

/** Him, sitting down, behind an open newspaper. (0, 0) is the middle of the paper. */
const HIM = `<path d="M-74-60Q-76-150 0-152Q76-150 74-60" fill="${WASH}"/><path d="M-92-30Q-116 40-104 96H104Q116 40 92-30Z" fill="${WASH}"/>
  <path d="M-70 92Q-84 150-50 156L30 160Q50 176 40 190H72Q88 160 62 140L10 122M70 92Q88 130 58 164L52 206H92Q104 196 90 186L98 150Q112 120 100 92" fill="${WASH}"/>
  <path d="M0-74V70L-128 78V-70Q-60-84 0-74Q60-84 128-70V78L0 70" fill="#fff"/><path d="M-112-50H-18M-112-40H-18" stroke-width="7"/><path d="M-112-20H-70M-112-8H-70M-112 4H-70M-112 16H-70M-112 28H-70M-112 40H-70M-112 52H-70M-18-20H-60V24H-18ZM-60 38H-18M-60 50H-18M18-48H112M18-36H112M18-24H112M18-12H56M18 0H56M18 12H56M18 24H56M18 36H56M18 48H56M70-12H112V40H70Z" stroke-width="2.500"/>
  <path d="M-150 4Q-150-16-132-16H-118M-150 4Q-150 22-132 22H-118M-118 4H-138M150 4Q150-16 132-16H118M150 4Q150 22 132 22H118M118 4H138" fill="${WASH}"/>`
const idle = (at: P, s: number, list: [P, P, P][]) => list.map(([c, d, b]) => arm(at, [at[0] + c[0] * s, at[1] + c[1]], [at[0] + d[0] * s, at[1] + d[1]], [at[0] + b[0] * s, at[1] + b[1]], 22, 6, s)).join('')

/** Ten things at once, across the whole inside of the leaflet, folds and all. */
export function busyWide(word: string): string {
  const o: P = [620, 232]
  const L: P = [o[0] - 62, o[1] - 20], R: P = [o[0] + 62, o[1] - 20]
  const jobs: Job[] = [
    { k: 'screen', at: [92, 150], c: [430, 30], d: [260, 300], tip: [118, 176] },
    { k: 'pad', at: [252, 82], c: [470, 60], d: [380, 20], tip: [282, 78] },
    { k: 'cup', at: [396, 128], c: [510, 180], d: [470, 70], tip: [422, 138] },
    { k: 'pen', at: [330, 340], c: [470, 260], d: [420, 400], tip: [348, 326] },
    { k: 'sock', at: [196, 330], c: [440, 330], d: [330, 210], tip: [206, 306] },
    { k: 'sign', at: [842, 128], c: [740, 180], d: [770, 210], tip: [842, 154] },
    { k: 'can', at: [998, 88], c: [780, 60], d: [900, 10], tip: [1040, 86] },
    { k: 'pan', at: [1090, 238], c: [830, 240], d: [980, 180], tip: [1172, 240] },
    { k: 'duck', at: [890, 330], c: [760, 280], d: [800, 400], tip: [872, 346] },
  ]
  const arms = jobs.map((j) => { const left = j.at[0] < o[0]; return arm(left ? L : R, j.c, j.d, j.tip ?? j.at, 26, 8, left ? 1 : -1) }).join('')
  return svg('e-busy is-wide', 1240, 460, `${idle(L, -1, [[[60, -120], [120, -170], [90, -205]], [[30, -90], [60, -210], [20, -214]], [[110, 60], [160, 150], [120, 190]]])}${idle(R, 1, [[[60, -120], [130, -150], [110, -200]], [[30, -90], [50, -210], [10, -212]], [[110, 60], [150, 170], [110, 196]]])}${arms}
    <g transform="translate(948 196)">${THINGS.plant}</g>${jobs.map(put).join('')}
    <text x="842" y="83" text-anchor="middle" fill="${INK}" stroke="none" font-family="Archivo" font-weight="800" font-size="28.5">${word}</text>
    <g transform="translate(${o[0]} ${o[1]})">${HIM}</g><path d="M470 440H780" stroke-width="2.500"/>`)
}
/** The same ten, gathered round him for a narrow sheet. */
export function busyTall(word: string): string {
  const o: P = [300, 372]
  const L: P = [o[0] - 62, o[1] - 20], R: P = [o[0] + 62, o[1] - 20]
  const jobs: Job[] = [
    { k: 'screen', at: [84, 150], c: [160, 300], d: [200, 200], tip: [110, 178] },
    { k: 'pad', at: [226, 66], c: [190, 250], d: [280, 170], tip: [246, 80] },
    { k: 'cup', at: [46, 290], c: [170, 370], d: [130, 230], tip: [70, 298] },
    { k: 'pen', at: [84, 560], c: [120, 420], d: [180, 560], tip: [102, 546] },
    { k: 'sock', at: [52, 440], c: [150, 380], d: [130, 330], tip: [62, 414] },
    { k: 'sign', at: [380, 134], c: [420, 280], d: [340, 230], tip: [380, 160] },
    { k: 'can', at: [500, 170], c: [460, 330], d: [600, 260], tip: [546, 174] },
    { k: 'pan', at: [488, 452], c: [450, 330], d: [600, 380], tip: [572, 454] },
    { k: 'duck', at: [500, 580], c: [450, 420], d: [420, 560], tip: [482, 594] },
  ]
  return svg('e-busy is-tall', 600, 640, `${jobs.map((j) => { const left = j.at[0] < o[0]; return arm(left ? L : R, j.c, j.d, j.tip ?? j.at, 26, 8, left ? 1 : -1) }).join('')}
    <g transform="translate(446 296)">${THINGS.plant}</g>${jobs.map(put).join('')}
    <text x="380" y="89" text-anchor="middle" fill="${INK}" stroke="none" font-family="Archivo" font-weight="800" font-size="28.5">${word}</text><g transform="translate(${o[0]} ${o[1]})">${HIM}</g>`)
}
/** The cover: his door, open a hand's width, and what waves from behind it. */
export const door = (): string => svg('e-door', 420, 300, `<path d="M118 292V22H302V292" fill="#fff"/><path d="M138 292V42H282V292Z" fill="${INK}"/>
  ${arm([176, 200], [120, 180], [70, 250], [52, 150], 27, 8, 1)}${arm([180, 250], [120, 300], [40, 292], [24, 238], 25, 7, 1)}${arm([180, 130], [130, 150], [96, 110], [104, 64], 24, 7, 1)}
  <path d="M168 60 282 42V292L168 276Z" fill="#fff"/><path d="M186 82 266 70V146L186 152ZM186 176 266 172V262L186 252Z"/><circle cx="182" cy="166" r="6" fill="${INK}"/>
  <path d="M60 128 44 116M50 146 32 142M70 122 68 104" stroke-width="2.500"/><path d="M20 292H400"/><path d="M322 292H392L386 278H328Z" fill="${WASH}"/>`)
/** The last panel: the ink is running out, and he is on the floor of the shower with the water on. */
export const shower = (): string => svg('e-shower', 420, 590, `<g transform="translate(0 66) scale(1 1.07)"><path d="M26 60H396"/><path d="M396 26H330V60M306 60H354L346 78H314Z" fill="#fff"/>
  <path d="M312 92 306 128M326 92 324 140M340 92 344 130M354 92 362 136M308 154 302 194M328 164V206M350 156 356 198M316 224 312 258M344 222 350 262"/>
  ${arm([120, 446], [60, 420], [90, 370], [44, 338], 26, 7, 1)}${arm([250, 446], [330, 400], [330, 492], [404, 462], 26, 8, -1)}${arm([260, 330], [320, 330], [330, 270], [388, 300], 24, 7, -1)}
  <path d="M46 60Q56 180 42 300T56 478H276Q262 380 276 280T266 60" fill="#fff"/><path d="M82 60Q92 260 78 478M120 60Q112 250 124 478M158 60Q168 260 154 478M196 60Q188 250 200 478M232 60Q242 260 230 478" stroke-width="2"/>
  <path d="M52 60V48M96 60V48M140 60V48M184 60V48M228 60V48M262 60V48"/>${arm([150, 40], [150, -30], [210, -20], [206, 128], 24, 8, 1)}<path d="M168 116 246 104 258 190 180 202Z" fill="#fff"/><path d="M180 132 236 124M182 146 208 142M184 158 210 154M186 170 212 166M220 140 240 137 244 166 224 169Z" stroke-width="2.500"/>
  <path d="M96 478Q86 450 112 450H140Q156 460 146 478ZM174 478Q164 450 190 450H218Q234 460 224 478Z" fill="${WASH}"/><path d="M14 480H408M290 480Q320 464 362 480"/></g>`)
/** A tentacle reaching in from the side of the table, holding a card. */
export const hand = (): string => svg('e-hand', 460, 200, arm([470, 60], [360, 40], [300, 190], [150, 118], 58, 16, 1) + `<path d="M150 118Q118 100 126 74"/>`)
/** On the table: the coffee, seen from above. */
export const mug = (): string => `<svg class="e-mug" viewBox="0 0 260 240" aria-hidden="true"><ellipse cx="126" cy="140" rx="112" ry="100" fill="#2d6b63" opacity=".28"/><path d="M196 92 246 70Q258 70 256 86L206 120Z" fill="#f2b632" stroke="#8d6410" stroke-width="3"/><circle cx="114" cy="116" r="100" fill="#f2b632" stroke="#8d6410" stroke-width="3"/><circle cx="114" cy="116" r="82" fill="#5b3216"/><path d="M50 100Q62 52 114 48" stroke="#a36a3a" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="142" cy="146" r="8" fill="#8a552c"/><circle cx="158" cy="132" r="5" fill="#8a552c"/></svg>`
/** And breakfast, half eaten. */
export const plate = (): string => `<svg class="e-plate" viewBox="0 0 320 250" aria-hidden="true"><ellipse cx="138" cy="146" rx="112" ry="98" fill="#2d6b63" opacity=".28"/><circle cx="124" cy="124" r="104" fill="#fffef8" stroke="#8fb3ad" stroke-width="3"/><circle cx="124" cy="124" r="72" fill="none" stroke="#c9dcd8" stroke-width="3"/><path d="M78 96Q86 66 120 76Q158 62 164 96Q186 118 160 138Q142 164 114 150Q74 158 74 126Q62 110 78 96Z" fill="#fff" stroke="#c9b98a" stroke-width="2.500"/><circle cx="118" cy="114" r="23" fill="#f7b92c"/><path d="M108 104Q114 98 122 100" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M148 172 196 142 204 178 174 192Q170 178 148 172Z" fill="#d99a4a" stroke="#8d5a1f" stroke-width="3" stroke-linejoin="round"/><path d="M262 34V92M250 34V70Q250 88 262 92Q274 88 274 70V34M262 92V220" stroke="#5f7f7a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`
/** The three visits, one small drawing each: what he was doing when they came in. */
export const visit: Record<'bath' | 'table' | 'bed', () => string> = {
  bath: () => svg('e-visit', 340, 250, `<path d="M20 30H250M300 14H262V34M244 34H282L276 50H250Z"/><path d="M250 60 244 92M262 60 260 104M274 60 278 94M250 112 246 142M276 114 280 146" stroke-width="2.500"/>
    ${arm([110, 40], [100, -16], [150, -6], [168, 62], 22, 7, 1)}${arm([150, 172], [200, 160], [200, 120], [226, 132], 22, 7, -1)}
    <path d="M36 30Q42 100 34 190H176Q168 110 178 30Z" fill="#fff"/><path d="M62 30Q68 110 60 190M92 30Q86 110 94 190M122 30Q128 110 120 190M150 30Q146 110 152 190M36 30V20M72 30V20M108 30V20M144 30V20M176 30V20" stroke-width="2"/>
    <path d="M14 192H202L190 214 216 208 210 232 240 216 258 240 270 214 300 226 292 204 326 192" fill="#fff"/><path d="M202 192 214 178 224 194 242 170 250 194 270 176 276 194 294 184" stroke-width="2.500"/><path d="M238 158 232 146M262 164 268 152M284 172 294 164" stroke-width="2.500"/>`),
  table: () => svg('e-visit', 340, 250, `<g transform="translate(120 104) scale(.8)">${idle([-62, -20], -1, [[[50, -110], [90, -120], [70, -90]]])}${idle([62, -20], 1, [[[50, -110], [80, -120], [60, -96]]])}${HIM}</g><path d="M0 178H340V194H0Z" fill="#fff"/><path d="M24 194V244M316 194V244"/>
    <g transform="translate(30 142) scale(.9)">${THINGS.cup}</g><path d="M210 176Q214 162 262 162T316 176Z" fill="#fff"/><path d="M236 112H290V162H236Z" fill="${WASH}"/><path d="M263 112V162M236 134H290M263 112Q240 90 240 104T263 112Q288 90 286 104T263 112"/><path d="M226 98 216 88M302 98 312 88M264 82V68" stroke-width="2.500"/>`),
  bed: () => svg('e-visit', 340, 250, `<path d="M24 60V230M24 150H316M316 120V230" stroke-width="5"/><path d="M34 118Q30 96 60 96H92Q112 98 108 122L104 148H36Z" fill="#fff"/>${arm([120, 140], [90, 90], [50, 130], [40, 176], 22, 7, 1)}
    <path d="M76 122Q80 78 118 84Q144 90 142 124Z" fill="${WASH}"/><path d="M96 148Q104 108 160 104Q250 86 308 122V202Q290 192 270 202T230 202T190 202T150 202T110 202Q98 194 96 184Z" fill="#fff"/><path d="M150 122Q210 104 282 126M136 150Q204 134 296 154" stroke-width="2"/>
    ${arm([170, 196], [160, 236], [120, 214], [112, 238], 20, 7, 1)}${arm([226, 196], [222, 244], [262, 218], [272, 240], 20, 7, -1)}${arm([286, 194], [300, 170], [338, 196], [318, 226], 18, 6, 1)}
    <path d="M140 60H160L140 82H160M176 30H204L176 60H204" stroke-width="4"/>`),
}
/** What holds the extra sheet: one staple, driven in a little crooked. */
export const staple = (): string => `<svg class="e-staple" viewBox="0 0 70 26" aria-hidden="true"><path d="M8 20 12 9 60 5 62 16" fill="none" stroke="#16302c" stroke-opacity=".35" stroke-width="5" transform="translate(2 4)"/><path d="M8 18 10 8 60 5 61 15" fill="none" stroke="#8d989c" stroke-width="5" stroke-linejoin="round"/><path d="M12 7 58 4" stroke="#e6ecee" stroke-width="1.500"/></svg>`
