// The set pieces of SCP-6000 to read: the tear, the floor under the soil, the millipede, the fence and what came after it, the bird, the
// green book, Adam in the light, the grey book. All drawn here; nobody has a face.
import type { Lang } from '../../i18n'
import type { Art } from './r6000-text'

const svg = (w: number, h: number, inner: string, cls = '') => `<svg class="g-art ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${inner}</svg>`
const many = (n: number, fn: (i: number) => string) => Array.from({ length: n }, (_, i) => fn(i)).join('')

/** Half a kilometre of torn air, lying across the forest, with bare shelves on the other side. */
export function tear(): string {
  const hole = 'M10 168C90 150 120 176 210 128C280 92 330 118 420 84C520 48 610 74 720 40C820 12 900 52 1010 50C1100 52 1150 92 1240 96C1310 102 1350 138 1432 132C1360 168 1300 160 1230 196C1150 236 1080 214 980 246C880 276 800 250 700 264C600 276 540 240 430 238C330 238 290 204 200 200C130 196 90 178 10 168Z'
  const shelf = (x: number, w: number, y: number, h: number) => `<path fill="none" stroke="#b98d57" stroke-width="7" d="M${x} ${y}h${w}v${h}h${-w}z"/><path stroke="#b98d57" stroke-width="5" d="${many(4, (i) => `M${x} ${y + ((i + 1) * h) / 5}h${w}`)}"/>`
  return `<svg class="g-tear" viewBox="0 0 1440 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>
    <clipPath id="g-hole"><path d="${hole}"/></clipPath>
    <linearGradient id="g-oil" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#7ff0d0"/><stop offset=".2" stop-color="#f6e27a"/><stop offset=".38" stop-color="#ff8fb4"/><stop offset=".56" stop-color="#9a8bff"/><stop offset=".74" stop-color="#58d6ff"/><stop offset=".9" stop-color="#c8f58a"/><stop offset="1" stop-color="#ffb37a"/></linearGradient>
    <linearGradient id="g-oil2" x1="1" y1="0" x2="0" y2=".6"><stop offset="0" stop-color="#ff9ac0"/><stop offset=".3" stop-color="#8fe8ff"/><stop offset=".55" stop-color="#f9ef9a"/><stop offset=".8" stop-color="#8d7bff"/><stop offset="1" stop-color="#74ffc4"/></linearGradient>
    <filter id="g-soft" x="-5%" y="-40%" width="110%" height="180%"><feGaussianBlur stdDeviation="15"/></filter></defs>
    <path d="${hole}" fill="none" stroke="url(#g-oil)" stroke-width="46" opacity=".6" filter="url(#g-soft)"/>
    <g clip-path="url(#g-hole)"><path fill="#0b0a10" d="M0 0h1440v300H0z"/><g opacity=".95">${shelf(250, 120, 60, 260)}${shelf(410, 96, 80, 210)}${shelf(540, 74, 96, 160)}${shelf(640, 54, 110, 122)}${shelf(716, 40, 120, 92)}${shelf(780, 54, 110, 122)}${shelf(862, 74, 96, 160)}${shelf(970, 96, 80, 210)}${shelf(1106, 120, 60, 260)}</g><path fill="#c79c66" opacity=".5" d="M0 300L700 208h50l690 92z"/></g>
    <path d="${hole}" fill="none" stroke="url(#g-oil)" stroke-width="13" stroke-linejoin="round"/><path class="g-shine" d="${hole}" fill="none" stroke="url(#g-oil2)" stroke-width="13" stroke-linejoin="round"/><path d="${hole}" fill="none" stroke="#fffdf0" stroke-width="2.500" opacity=".9"/></svg>`
}

const seg = (x: number, y: number, i: number) => `<path stroke="#7c1d18" stroke-width="4" stroke-linecap="round" fill="none" d="M${x - 5} ${y + 12}q${i % 2 ? -10 : 2} 14 ${i % 2 ? -13 : -3} 27M${x + 6} ${y + 12}q${i % 2 ? 2 : -8} 14 ${i % 2 ? 3 : -8} 25"/><ellipse cx="${x}" cy="${y}" rx="14.500" ry="17" fill="${i % 2 ? '#c23a2b' : '#b02f25'}"/><path d="M${x - 8} ${y - 10}q8-7 16 0" stroke="#f08a6c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`
/** The archivist. Up close it runs from post to post; at the end it is far off, with one pincer up. */
function millipede(n: number, wave: boolean): string {
  const y = (i: number) => 66 + Math.sin(i / 2.7) * 13, x = (i: number) => 24 + i * 21
  const hx = x(n) + 2, hy = y(n) - (wave ? 14 : 2)
  const claw = (up: boolean) => (up ? `M${hx + 12} ${hy - 6}q16-14 10-38m0 0q-12 2-13 13m13-13q13 1 14 13` : `M${hx + 15} ${hy + 4}q20-2 24 9m-24 2q12 8 20 0`)
  return `${many(n, (i) => seg(x(i), y(i), i))}<ellipse cx="${hx}" cy="${hy}" rx="19" ry="18" fill="#c23a2b"/><path d="M${hx + 6} ${hy - 16}q14-14 30-10M${hx + 11} ${hy - 12}q16-6 30 2" stroke="#7c1d18" stroke-width="3" fill="none" stroke-linecap="round"/><path d="${claw(wave)}" stroke="#e0573f" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${hx + 9}" cy="${hy - 4}" r="3" fill="#2a0806"/>`
}

const mesh = (x: number, w: number) => `<g stroke="#c9d2cf" stroke-width="1.600" opacity=".75">${many(9, (i) => `<path d="M${x + (i * w) / 9} 34l${w / 9 + 14} 106M${x + ((i + 1) * w) / 9} 34l${-w / 9 - 14} 106"/>`)}</g>`
const post = (x: number) => `<path fill="#9aa5a2" d="M${x} 16h8v130h-8z"/><path stroke="#9aa5a2" stroke-width="4" d="M${x + 4} 18l16-13"/>`
const copter = (x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})" fill="#e8ecdf"><ellipse cx="0" cy="0" rx="24" ry="11"/><path d="M18-4l48-5v5l-46 8zM62-16h5v16h-5zM-2-17h4v8h-4z"/><path d="M-48-19h96v3h-96z" opacity=".7"/><path d="M-18 15h34v3h-34z"/></g>`

function bird(): string {
  const wing = 'M300 118C250 40 150 10 26 34C60 44 70 54 74 66C50 66 40 72 30 82C62 82 80 90 92 102C74 104 66 110 60 120C110 118 140 128 168 146C210 168 262 168 300 150Z'
  const words = many(6, (i) => `<path d="M${112 + i * 12} ${46 + i * 17}q5-7 10 0t10 0t10 0t10 0t10 0t10 0${i < 5 ? 't10 0t10 0' : ''}"/>`)
  return svg(640, 210, `${[0, 1].map((k) => `<g${k ? ' transform="translate(640 0) scale(-1 1)"' : ''}><path fill="#efe4c4" d="${wing}"/><path fill="none" stroke="#a8915c" stroke-width="2" d="M74 66q90-14 190 60M92 102q80-2 160 40"/><g fill="none" stroke="#2c2417" stroke-width="2.600" stroke-linecap="round">${words}</g></g>`).join('')}
    <path fill="#c9a24b" d="M292 112q28-26 56 0l6 46q-10 24-34 46q-24-22-34-46z"/><path fill="#c9a24b" d="M302 108q-4-34 20-36q22 2 18 36z"/><path fill="#3a2c14" d="M322 74l-7-14 16 2z"/><path fill="#3a2c14" d="M314 90h4v4h-4zM326 90h4v4h-4z"/><path fill="#8a6a2a" d="M306 190l-14 20h12l10-12 6 12 8-12 10 12h12l-16-20z"/>`)
}

/** A book seen from the front, a little turned. The only words the drawings have are the two titles. */
const cover = (w: number, h: number, ink: string, face: string, spine: string, title: string, size: number) => `<path fill="#efe6cf" d="M16 ${h - 6}l${w - 8} 0v-10h${8 - w}z"/><path fill="${spine}" d="M0 6q8-6 16-6v${h - 8}q-10 0-16 8z"/><path fill="${face}" d="M14 0h${w - 16}q4 0 4 4v${h - 16}q0 4-4 4H14z"/><path fill="none" stroke="${ink}" stroke-opacity=".6" stroke-width="2" d="M28 14h${w - 44}v${h - 40}H28z"/><text x="${(w + 12) / 2}" y="${h * 0.42}" text-anchor="middle" font-size="${size}" fill="${ink}">${title}</text>`

export function art(k: Art, L: Lang): string {
  if (k === 'floor') return svg(640, 250, `
    <path fill="#4d3b26" d="M0 92q90-14 190-6t210-2t240 6v64H0z"/><path fill="#6c8a45" d="M0 92q90-14 190-6t210-2t240 6v11q-140-14-240-8t-210 4t-190-6z"/>
    ${many(26, (i) => `<path fill="${['#7d9a4c', '#a9b46a', '#59713a'][i % 3]}" d="M${8 + i * 25} ${92 - (i % 4) * 2}q9-13 21-4q-9 10-21 4z"/>`)}${many(22, (i) => `<circle cx="${20 + ((i * 97) % 600)}" cy="${112 + ((i * 41) % 36)}" r="${2 + (i % 3)}" fill="${i % 2 ? '#2f2316' : '#7a6242'}"/>`)}
    <path fill="none" stroke="#2f2316" stroke-width="5" stroke-linecap="round" d="M70 96q10 30 46 34t36 22M548 96q-14 26-42 30t-30 26M596 100q-6 26 8 48"/>
    <path fill="#b88c55" d="M0 152h640v98H0z"/>${[0, 1, 2].map((i) => `<path fill="${['#c79a61', '#bb8d54', '#c29359'][i]}" d="M0 ${152 + i * 33}h640v31H0z"/><path fill="none" stroke="#7c5830" stroke-width="1.600" opacity=".7" d="M0 ${162 + i * 33}q160-9 320 0t320 0M0 ${174 + i * 33}q120 7 260 0t380 1"/>${[150, 430].map((x) => `<path stroke="#5d4022" stroke-width="3" d="M${x + i * 76} ${152 + i * 33}v31"/><circle cx="${x + i * 76 - 9}" cy="${168 + i * 33}" r="2.500" fill="#4b3219"/><circle cx="${x + i * 76 + 9}" cy="${168 + i * 33}" r="2.500" fill="#4b3219"/>`).join('')}`).join('')}
    <path fill="#0d0b08" opacity=".4" d="M238 152q90-10 176 0z"/><path fill="#22282a" d="M268 0h74l4 84q34 16 58 24q12 6 10 26H262q-6-20 2-44z"/><path fill="#101415" d="M258 134h158v17H258z"/><path fill="none" stroke="#6b7678" stroke-width="4" stroke-linecap="round" d="M316 30l26 4M314 48l30 4M312 66l34 4M314 84l38 8"/>`)
  if (k === 'milli') return svg(640, 130, millipede(27, false), 'is-wide')
  if (k === 'wave') return `<div class="g-far"><svg class="g-art" viewBox="0 0 330 130" aria-hidden="true" focusable="false">${millipede(12, true)}</svg></div>`
  if (k === 'fence') return svg(640, 158, `<path fill="#33452a" d="M0 142q160-10 320 0t320-2v18H0z"/>${mesh(4, 158)}${mesh(162, 158)}${mesh(320, 158)}${mesh(478, 158)}${[0, 158, 316, 474, 632].map(post).join('')}<path fill="none" stroke="#c9d2cf" stroke-width="2" d="M4 10h632M4 24h632"/>${many(21, (i) => `<path stroke="#c9d2cf" stroke-width="2" d="M${20 + i * 30} 5l8 10m0-10l-8 10"/>`)}`, 'is-wide')
  if (k === 'gone') return svg(640, 230, `${copter(120, 66, 0.9)}${copter(300, 36, 0.62)}${copter(424, 58, 0.44)}${copter(524, 24, 0.3)}<g transform="translate(0 72)"><path fill="#6d5334" d="M0 142q160-10 320 0t320-2v18H0z"/>${mesh(4, 158)}${mesh(478, 158)}<path fill="none" stroke="#c9d2cf" stroke-width="2" d="M4 10h158q30 60 52 128M478 10h158"/>${[0, 158, 474, 632].map(post).join('')}<g><path fill="#c39a62" d="M196 40h12v104h-12zM432 40h12v104h-12zM196 34h248v10H196zM208 86h224v8H208z"/>${many(13, (i) => `<path fill="${['#7a4e2e', '#96683f', '#5f3b24'][i % 3]}" d="M${214 + i * 16} 86v-${28 + ((i * 7) % 13)}h13v${28 + ((i * 7) % 13)}zM${216 + i * 16} 142v-${30 + ((i * 5) % 14)}h12v${30 + ((i * 5) % 14)}z"/>`)}</g></g>`, 'is-wide')
  if (k === 'bird') return bird()
  if (k === 'green') return svg(320, 250, `<g transform="translate(56 0) rotate(3 100 90)">${cover(200, 176, '#e9dca0', '#2f6e4c', '#1f4c34', '', 0)}<text x="106" y="72" text-anchor="middle" font-size="24" fill="#f3e8b4">${L === 'en' ? 'IN' : 'EM'}</text><text x="106" y="102" text-anchor="middle" font-size="${L === 'en' ? 22 : 19}" fill="#f3e8b4">${L === 'en' ? 'PROGRESS' : 'ANDAMENTO'}</text></g><path fill="#c39a62" d="M40 188l240-14v14L40 204zM150 196h24v40h-24zM112 236h100v12H112z"/>`, 'is-book')
  if (k === 'grey') return svg(320, 216, `<g transform="translate(62 6)">${cover(190, 200, '#2b2d30', '#a9adb0', '#7f8488', 'SCP-6000', 26)}</g>`, 'is-book')
  // flash: a man seen from behind, small, on his way in
  return svg(640, 250, `<defs><radialGradient id="g-burst"><stop offset="0" stop-color="#fffef0"/><stop offset=".25" stop-color="#fdf3b8" stop-opacity=".85"/><stop offset=".6" stop-color="#a9f0dd" stop-opacity=".3"/><stop offset="1" stop-color="#a9f0dd" stop-opacity="0"/></radialGradient></defs><ellipse cx="320" cy="122" rx="300" ry="122" fill="url(#g-burst)"/><g fill="#1b2620"><path d="M96 0h30l-6 250H86zM170 0h16l4 250h-24zM484 0h20l-2 250h-26zM548 0h34l8 250h-46z"/></g><path fill="#16201c" d="M320 84a13 14 0 1 1 .1 0zM300 92q20-10 40 0l7 56-9 2-5-32 2 40 4 66h-14l-5-60-6 60h-14l5-66 2-40-6 32-9-2z"/>`)
}
