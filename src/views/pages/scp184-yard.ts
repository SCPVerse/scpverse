// SCP-184: the square, the clock and the shelf, drawn by hand. The box, the lid and the miniatures are photographs taken
// by scp184-lens.ts.
import type { Lang } from '../../i18n'
import { rnd } from '../tapes/kit'
import { T } from './scp184-lines'

const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const n1 = (v: number) => +v.toFixed(1)
/** A small square with trees. The sculpture is a stand with nothing on it: what goes there is on the bench today. */
export const park = () => {
  const crown = (x: number, y: number, r: number, c: string, s: number) => `<path d="M${x - r} ${y}${many(9, (i) => { const a = Math.PI + (i + 1) * (Math.PI / 9); return `Q${n1(x + Math.cos(a - 0.17) * r * (1.16 + rnd(s + i) * 0.14))} ${n1(y + Math.sin(a - 0.17) * r * 1.2)} ${n1(x + Math.cos(a) * r)} ${n1(y + Math.sin(a) * r * 0.98)}` })}Q${x + r * 0.6} ${y + r * 0.5} ${x} ${y + r * 0.42}T${x - r} ${y}z" fill="${c}"/>`
  const tree = (x: number, y: number, r: number, c: string, d: string, s: number) => `<path d="M${x - r * 0.1} ${y + r * 1.7}L${x - r * 0.06} ${y}h${r * 0.14}L${x + r * 0.13} ${y + r * 1.7}z" fill="#6b4a34"/>${crown(x, y, r, d, s)}${crown(x - r * 0.12, y - r * 0.12, r * 0.8, c, s + 5)}`
  return `<svg class="ar-park" viewBox="0 0 1440 640" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="ar-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc3d6"/><stop offset="1" stop-color="#f4e3bd"/></linearGradient></defs>
    <path d="M0 0h1440v640H0z" fill="url(#ar-sky)"/>
    ${many(12, (i) => crown(i * 132 - 10, 400 + (i % 3) * 14, 96 + (i % 4) * 14, i % 2 ? '#7fa58a' : '#93b494', i * 3))}
    <path d="M0 440Q360 414 720 430T1440 420V640H0z" fill="#9db068"/><path d="M0 516Q500 470 900 500T1440 486V640H0z" fill="#dcc394"/><path d="M0 604Q560 560 1000 590T1440 576V640H0z" fill="#8fa35c"/>
    ${tree(150, 300, 128, '#d28a35', '#b06a26', 2)}${tree(1300, 270, 142, '#c9782f', '#a55c22', 9)}${tree(1010, 340, 78, '#86a052', '#6a8440', 21)}
    <g transform="translate(560 0)"><path d="M0 548V196" stroke="#3a4a48" stroke-width="10"/><path d="M-16 548h32" stroke="#3a4a48" stroke-width="16"/><circle cy="180" r="26" fill="#f2ead2"/><circle class="ar-post" cy="180" r="26" fill="#ffe39a"/><circle class="ar-post" cy="180" r="120" fill="#ffdc8a" opacity=".2"/></g>
    <g transform="translate(760 0)"><ellipse cy="548" rx="120" ry="14" fill="#7a5a34" opacity=".35"/><path d="M-84 548v-24h168v24zM-66 524V398H66V524z" fill="#cfc6b4"/><path d="M20 524V398H66V524zM52 548v-24h32v24z" fill="#a89e8b"/><path d="M-76 398v-16H76v16z" fill="#e4dccb"/><path d="M-40 420h58M-40 436h40" stroke="#8f8471" stroke-width="5"/>
      <path d="M-34 382v-20h68v20z" fill="#3b3634"/><path d="M-40 362h80v-8h-80z" fill="#b5bcc0"/><path d="M-62 382C-74 300-40 262 0 262S74 300 62 382" fill="none" stroke="#7d8d8c" stroke-width="9"/></g>
    <g class="ar-woman" transform="translate(905 552)"><ellipse rx="40" ry="6" fill="#7a5a34" opacity=".35"/><path d="M-12 0V-44M10 0V-44" stroke="#3b3a4e" stroke-width="12" stroke-linecap="round"/><path d="M-24 -38L-15 -112Q0 -124 15 -112L24 -38z" fill="#2f6f8f"/><path d="M-19 -84H19L22 -56H-22z" fill="#e8b23a"/><circle cy="-136" r="17" fill="#a9714c"/><path d="M-18 -136Q-20 -158 0 -157T18 -136Q8 -148 -4 -146T-18 -136z" fill="#dcd8d0"/><circle cx="-16" cy="-146" r="8" fill="#dcd8d0"/>
      <g class="ar-broom"><path d="M10 -104Q34 -92 40 -74" stroke="#2f6f8f" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M34 -116L58 -16" stroke="#8a5f36" stroke-width="5"/><path d="M50 -22L68 -26L78 -1H50z" fill="#d6a13e"/><circle cx="41" cy="-74" r="6" fill="#a9714c"/><circle cx="35" cy="-104" r="6" fill="#a9714c"/></g></g>
    ${many(16, (i) => `<path d="M0 0q7-9 14 0q-7 7-14 0z" fill="${['#c9782f', '#a55c22', '#d9a13c'][i % 3]}" transform="translate(${n1(960 + rnd(i) * 190)} ${n1(544 + rnd(i + 9) * 18)}) rotate(${n1(rnd(i + 4) * 360)})"/>`)}
    <g class="ar-leaves">${many(5, (i) => `<path style="--i:${i}" d="M0 0q9-11 18 0q-9 9-18 0z" fill="${i % 2 ? '#c9782f' : '#d9a13c'}" transform="translate(${120 + i * 270} 0)"/>`)}</g>
  </svg>`
}
/** An alarm clock that somebody left on the bench. Only the hands move, and only one way. */
export const clockSvg = () => `<svg viewBox="-60 -66 120 126" aria-hidden="true"><path d="M-32 44l-10 12M32 44l10 12" stroke="#5a2018" stroke-width="8" stroke-linecap="round"/><path d="M-48 -34a20 20 0 0 1 32 -20zM48 -34a20 20 0 0 0 -32 -20z" fill="#d9dde0" stroke="#7d8588" stroke-width="2"/><path d="M0 -50v-10" stroke="#5a2018" stroke-width="6"/>
  <circle r="52" fill="#b8392a"/><circle r="52" fill="none" stroke="#7e2219" stroke-width="3"/><circle r="43" fill="#fbf4e2"/>${many(12, (i) => `<path d="M0 -39v${i % 3 ? 5 : 9}" stroke="#2a201c" stroke-width="${i % 3 ? 2 : 3.6}" transform="rotate(${i * 30})"/>`)}
  <path class="ar-h" d="M0 6V-20" stroke="#2a201c" stroke-width="6.500" stroke-linecap="round"/><g class="ar-m"><path d="M0 9V-32" stroke="#b8392a" stroke-width="5" stroke-linecap="round"/><circle cy="-30" r="7.500" fill="#b8392a"/><path d="M-3 -30l3 -3.500l3 3.500" fill="none" stroke="#fff" stroke-width="2"/></g><circle r="4.500" fill="#2a201c"/></svg>`
/** Hers: what else spent some time around the piece. */
export const OLD: { id: 'tin' | 'bag' | 'dog'; art: string }[] = [
  { id: 'tin', art: '<svg viewBox="0 0 150 110" aria-hidden="true"><path d="M14 34h122v66q0 6-6 6H20q-6 0-6-6z" fill="#2f6f8f"/><path d="M14 54h122v26H14z" fill="#f1dfb6"/><path d="M8 20q0-8 8-8h118q8 0 8 8v16H8z" fill="#3d88ab"/><path d="M8 30h134v6H8z" fill="#245a75"/><circle cx="46" cy="67" r="9" fill="#c98a4a"/><circle cx="75" cy="67" r="9" fill="#a5642e"/><circle cx="104" cy="67" r="9" fill="#c98a4a"/></svg>' },
  { id: 'bag', art: '<svg viewBox="0 0 170 124" aria-hidden="true"><path d="M62 22V10q0-6 6-6h34q6 0 6 6v12" fill="none" stroke="#4a2c1c" stroke-width="8"/><rect x="6" y="20" width="158" height="98" rx="10" fill="#8f4a30"/><path d="M38 20h14v98H38zM118 20h14v98h-14z" fill="#5e2c1c"/><path d="M6 64h158" stroke="#5e2c1c" stroke-width="3"/><rect x="38" y="57" width="14" height="14" fill="#d9b45a"/><rect x="118" y="57" width="14" height="14" fill="#d9b45a"/></svg>' },
  { id: 'dog', art: '<svg viewBox="0 0 160 140" aria-hidden="true"><path d="M22 62L80 14l58 48v74H22z" fill="#c9843f"/><path d="M80 14l66 56-9 9L80 32 23 79l-9-9z" fill="#a83a2a"/><path d="M52 136V96q0-28 28-28t28 28v40z" fill="#241208"/><path d="M22 88h30M22 112h30M108 88h30M108 112h30" stroke="#9a5f28" stroke-width="3"/></svg>' },
]
export const body = (L: Lang) => `<section class="ar" aria-labelledby="ar-h">
  <div class="ar-back">${park()}</div>
  <div class="ar-bench" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
  <h1 id="ar-h">SCP-184<small>${T.name[L]}</small></h1>
  <div class="ar-table">
    <canvas class="ar-stand" aria-hidden="true"></canvas>
    <div class="ar-ruler" aria-hidden="true"><b>10</b><b>20</b><b>30</b></div>
    <div class="ar-box" aria-hidden="true"><canvas class="is-back"></canvas><canvas class="is-front"></canvas></div>
    <i class="ar-ring" aria-hidden="true"></i>
    <div class="ar-things" role="group"></div>
    <button type="button" class="ar-piece" aria-label="${T.piece[L]}" hidden><canvas aria-hidden="true"></canvas></button>
    <button type="button" class="ar-lid" aria-label="${T.lid[L]}" hidden><canvas aria-hidden="true"></canvas></button>
  </div>
  <div class="ar-dusk" aria-hidden="true"></div>
  <svg class="ar-cable" aria-hidden="true"><path id="ar-c" class="c0"/><path class="c1"/><path class="c2"/><g></g></svg>
  <div class="ar-lens" hidden>
    <div class="ar-eye" role="application" tabindex="0" aria-label="${T.lens[L]}"><canvas class="ar-gl" aria-hidden="true"></canvas><canvas class="ar-fade" aria-hidden="true"></canvas></div>
    <div class="ar-marks"></div>
    <p class="ar-cm" aria-hidden="true"></p>
  </div>
  <button type="button" class="ar-clock" role="slider" aria-label="${T.clock[L]}" aria-valuemin="0" aria-valuemax="240" aria-valuenow="0" hidden>${clockSvg()}</button>
  <div class="ar-do" hidden><button type="button" class="ar-mag" aria-pressed="false"></button><button type="button" class="ar-pull"></button></div>
  <form class="ar-name" hidden><label><span class="sr-only">${T.label[L]}</span><input type="text" maxlength="30" autocomplete="off" placeholder="${T.hint[L]}"></label><button type="submit">${T.shelve[L]}</button></form>
  <div class="ar-shelf" hidden></div>
  <p class="ar-say" role="status" hidden><b></b><span></span></p>
  <p class="ar-sr sr-only" role="status"></p>
</section>`
