// The sealed box: every drawing. Flat colour for the bench, wax crayon for what comes out of the slit.
import type { Tool } from './pvcaixa-words'
const INK = '#16201f', FUR = '#a9713d', FUR2 = '#7f4f26', STEEL = '#8d9a9c', DARK = '#0d1212'

// ------------------------------------------------------------------ the tools, 100 x 76
export const TOOL: Record<Tool, string> = {
  '063': '<path d="M8 48l58-22 5 11-58 22q-6 2-8-3t3-8z" fill="#f4efe2" stroke="#6b7a76" stroke-width="2"/><path d="M66 26l22-9q5-2 7 3l1 4-26 13z" fill="#d8452f"/><path d="M69 25l-5-14 26-10 5 14z" fill="#8fd0c4"/><path d="M71 24l-5-13M77 22l-5-13M83 19l-5-13M89 17l-5-13" stroke="#4f978b" stroke-width="2"/>',
  '109': '<circle cx="50" cy="44" r="29" fill="#8a8a5a"/><circle cx="50" cy="44" r="29" fill="none" stroke="#5c5c38" stroke-width="4"/><path d="M42 8h16v10H42z" fill="#c9cdc6"/><path d="M39 4h22v7H39z" fill="#3b2c22"/><path d="M23 32Q8 6 40 10M77 32Q92 6 60 10" fill="none" stroke="#241b16" stroke-width="5"/><path d="M50 32c7 10 10 14 10 19a10 10 0 0 1-20 0c0-5 3-9 10-19z" fill="#a8cfd8"/>',
  '426': '<rect x="12" y="24" width="76" height="42" rx="12" fill="#cfd6d6"/><path d="M12 48h76v6q0 12-12 12H24q-12 0-12-12z" fill="#9aa5a6"/><path d="M27 25V13q0-7 8-7h9q8 0 8 7v12zM56 25V16q0-6 7-6h7q7 0 7 6v9z" fill="#c98b45"/><path d="M31 25V15q0-5 5-5h7q5 0 5 5v10z" fill="#eac48a"/><rect x="88" y="34" width="8" height="7" rx="2" fill="#241b16"/><rect x="20" y="66" width="12" height="5" fill="#241b16"/><rect x="68" y="66" width="12" height="5" fill="#241b16"/>',
  '500': '<path d="M33 22h34v44q0 5-5 5H38q-5 0-5-5z" fill="#e08a2a" opacity=".9"/><rect x="29" y="8" width="42" height="15" rx="3" fill="#f4efe2"/><rect x="33" y="33" width="34" height="19" fill="#f4efe2"/><path d="M38 39h24M38 45h15" stroke="#16201f" stroke-width="2.4"/><rect x="74" y="58" width="22" height="12" rx="6" fill="#c22a1f"/><path d="M85 58h5q6 0 6 6t-6 6h-5z" fill="#e8513f"/>',
  '005': '<g stroke="#5c410c" stroke-width="11" fill="none"><circle cx="24" cy="38" r="17"/><path d="M42 35h46v6H42zM73 42h5v13h-5zM84 42h5v9h-5z" stroke-width="5"/></g><circle cx="24" cy="38" r="17" fill="none" stroke="#d9a83a" stroke-width="7"/><circle cx="24" cy="38" r="6" fill="none" stroke="#d9a83a" stroke-width="4"/><path d="M41 34h48v8H41z" fill="#d9a83a"/><path d="M72 42h7v14h-7zM83 42h7v10h-7z" fill="#d9a83a"/><path d="M41 34h48v2.500H41z" fill="#f3d57c"/>',
}

// ------------------------------------------------------------------ wax crayon, 200 x 150
/** Two passes that do not quite meet, the way a small hand draws. */
const cr = (d: string, c: string, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w * 0.5}" stroke-linecap="round" stroke-dasharray="7 3 2 4" transform="translate(2.400 -1.800)" opacity=".75"/>`
const B = '#8a4b1f', RED = '#d23a26', BLUE = '#2f6fb0', GREEN = '#3f8a4a', YEL = '#e2a915', K = '#2b2622'
const bear = (x: number, y: number, k = 1, nose = K) => `<g transform="translate(${x} ${y}) scale(${k})">${cr('M-17 -24q17 -13 34 0q9 14 -2 27q-15 9 -30 0q-11 -13 -2 -27z', B)}${cr('M-17 -24q-10 -3 -8 -12q9 -6 15 6M17 -24q10 -3 8 -12q-9 -6 -15 6', B)}${cr('M-12 6q-10 20 0 32h24q10 -12 0 -32', B)}${cr('M-7 -13v2M7 -13v2', K, 6)}${cr('M-6 -2q6 6 12 0', K, 3.5)}<circle cx="0" cy="-7" r="${nose === K ? 3 : 9}" fill="${nose}"/>${cr('M-14 14l-14 8M14 14l14 -8M-7 39v8M7 39v8', B)}</g>`
const man = (x: number, y: number, back = false) => cr(`M${x - 10} ${y - 34}q10 -12 20 0q3 14 -10 16q-13 -2 -10 -16zM${x} ${y - 17}v32M${x} ${y - 6}l-17 10M${x} ${y - 6}l17 -6M${x} ${y + 15}l-10 22M${x} ${y + 15}l10 22`, BLUE) + (back ? '' : cr(`M${x - 4} ${y - 30}v1M${x + 4} ${y - 30}v1`, K, 5) + cr(`M${x - 4} ${y - 24}q4 4 8 0`, K, 3))
const heart = (x: number, y: number) => cr(`M${x} ${y + 14}q-18 -13 -11 -22q8 -6 11 4q3 -10 11 -4q7 9 -11 22z`, RED)
const PAPER: Record<string, string> = {
  '063': bear(92, 74, 1.25) + cr('M126 60q24 -10 32 14q2 28 -24 28q-25 -5 -8 -42zM132 68l22 24M150 66l-20 28', '#7a8588') + cr('M22 134h152', GREEN),
  '109': cr('M20 112q12 -11 24 0q12 11 24 0q12 -11 24 0q12 11 24 0q12 -11 24 0q12 11 24 0q8 -7 14 -4M28 130q12 -11 24 0q12 11 24 0q12 -11 24 0q12 11 24 0q12 -11 24 0', BLUE) + cr('M44 88h112l-20 24H66z', RED) + bear(98, 52, 0.85) + cr('M30 22l-5 12M58 14l-5 12M150 18l-5 12M176 32l-5 12', BLUE, 4),
  '426': cr('M46 62q0 -13 14 -13h72q14 0 14 13v44q0 12 -14 12H60q-14 0 -14 -12zM152 72v14', '#7a8588') + cr('M66 49V30q12 -12 26 0v19M104 49V34q11 -11 24 0v15', YEL) + cr('M78 76v3M114 76v3', K, 6) + cr('M76 92q20 17 40 0', K) + heart(170, 32),
  '500': bear(84, 76, 1.35, RED) + cr('M152 18q17 -4 18 13q-6 16 -20 9q-10 -12 2 -22zM160 4v6M186 28h-7M178 10l-5 5M178 48l-5 -5', YEL),
  clue: cr('M34 26h132v104H34zM60 26v-9h80v9', '#6c777a') + [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a} 100 80)">${cr('M100 64q-14 -14 0 -26q14 12 0 26', RED)}</g>`).join('') + `<circle cx="100" cy="80" r="17" fill="#fffdf4"/><circle cx="100" cy="75" r="7" fill="${K}"/><path d="M97 77h6l4 15H93z" fill="${K}"/>` + cr('M192 82h-46M156 73l-11 9l11 9', YEL, 7),
  open: man(100, 78) + bear(48, 88, 0.85) + bear(152, 88, 0.85, RED) + heart(100, 16) + cr('M14 138h172', GREEN),
  sent: man(58, 80, true) + cr('M112 62h60v54h-60zM124 74h36', '#6c777a') + bear(142, 98, 0.36) + cr('M14 126h172', GREEN) + cr('M150 26q-12 14 -2 18q12 -2 2 -18', BLUE, 4),
}
export const paper = (id: string) => `<svg viewBox="0 0 200 150" aria-hidden="true"><rect width="200" height="150" fill="#fffdf4"/><path d="M0 0h200v6l-200 3z" fill="#efe6cd"/>${PAPER[id]}</svg>`

// ------------------------------------------------------------------ the bench and the box, 900 x 520
const rivet = (x: number, y: number) => `<circle cx="${x}" cy="${y + 1.500}" r="5" fill="#5b6668"/><circle cx="${x}" cy="${y}" r="4.500" fill="#b9c3c4"/>`
const flower = `<g class="cx-fl"><g fill="#c9a24a" stroke="#7c5c1c" stroke-width="2">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 -9q-15 -13 0 -31q15 18 0 31z" transform="rotate(${a})"/>`).join('')}</g><circle r="13" fill="#e4c374" stroke="#7c5c1c" stroke-width="2"/><g class="cx-kh"><circle cy="-2.500" r="4.200" fill="${DARK}"/><path d="M-2 -1h4l2.500 9h-9z" fill="${DARK}"/></g></g>`
const plush = `<g><path d="M-34 66q-9 -48 34 -48t34 48z" fill="${FUR}"/><circle cx="-27" cy="-37" r="13" fill="${FUR2}"/><circle cx="27" cy="-37" r="13" fill="${FUR2}"/><circle cx="-27" cy="-36" r="6.500" fill="#d9a673"/><circle cx="27" cy="-36" r="6.500" fill="#d9a673"/><ellipse cy="-13" rx="36" ry="33" fill="${FUR}"/><ellipse cy="0" rx="16" ry="12" fill="#e0b586"/><path d="M-6 -6h12l-6 7z" fill="${INK}"/><path d="M0 1v4M-6 7q6 5 12 0" stroke="${INK}" stroke-width="2.400" fill="none" stroke-linecap="round"/><g class="cx-eyes"><circle cx="-13" cy="-18" r="4.500" fill="${INK}"/><circle cx="13" cy="-18" r="4.500" fill="${INK}"/></g><path d="M-28 34q-22 6 -25 -18" stroke="${FUR2}" stroke-width="15" stroke-linecap="round" fill="none"/><path d="M-60 -8l14 32" stroke="#d23a26" stroke-width="7" stroke-linecap="round"/></g>`
/** The one it has just finished. Whatever was not given is paper and crayon. */
function built(parts: string[]): string {
  const has = (k: string) => parts.includes(k)
  const toast = (x: number, r: number) => `<g transform="translate(${x} -40) rotate(${r})"><path d="M-14 14V-5q-6 -15 14 -15t14 15v19z" fill="#8a5524"/><path d="M-9.500 9.500V-4q-4 -10 9.500 -10t9.500 10v13.500z" fill="#e6bd82"/></g>`
  const note = (x: number) => `<circle cx="${x}" cy="-37" r="13" fill="#fffdf4" stroke="${B}" stroke-width="3"/>`
  const head = has('109')
    ? `<path d="M-37 -14q-2 -31 33 -33q38 -1 41 31q1 34 -36 36q-36 0 -38 -34z" fill="#dfe3dc"/><path d="M-32 -26l27 -15 12 17 -25 13zM8 -38l24 12 -5 21 -22 -8zM-30 -1l22 -8 14 20 -22 6zM12 2l22 -6 -8 20 -15 3z" fill="#f7f5ea"/><path d="M-26 -22l16 -9M14 -30l12 6M-20 6l14 -6M18 8l10 -4" stroke="#8fb4cc" stroke-width="2.500"/><path d="M-18 20l-2 9M10 21l1 12" stroke="#9cc4d6" stroke-width="3.500" stroke-linecap="round"/>`
    : `<path d="M-35 -42l70 -3 2 60 -71 4z" fill="#fffdf4"/><path d="M-35 -42l70 -3 2 60 -71 4z" fill="none" stroke="${B}" stroke-width="3" stroke-dasharray="9 4"/>`
  const belly = has('063') ? `<circle cy="46" r="21" fill="${STEEL}"/><circle cy="46" r="21" fill="none" stroke="#5b6668" stroke-width="3"/><path d="M-12 37q10 -9 20 -5" stroke="#dfe6e6" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M-16 32h32v30h-32z" fill="#fffdf4"/><path d="M-10 40l20 14M10 40l-20 14" stroke="${RED}" stroke-width="3"/>`
  const nose = has('500') ? '<g transform="rotate(-8)"><rect x="-13" y="-10" width="26" height="14" rx="7" fill="#c22a1f"/><path d="M0 -10h6q7 0 7 7t-7 7h-6z" fill="#ee6b58"/></g>' : `<circle cy="-3" r="5" fill="${K}"/>`
  return `<g>${`<path d="M-33 68q-9 -46 33 -46t33 46z" fill="#b8a98c"/><path d="M-20 26l6 7M-9 23l3 8M9 23l-3 8M20 26l-6 7" stroke="${INK}" stroke-width="2.200"/>`}${has('426') ? toast(-25, -16) + toast(25, 14) : note(-25) + note(25)}${head}${belly}<circle cx="-14" cy="-19" r="6" fill="${INK}"/><circle cx="14" cy="-20" r="4" fill="${INK}"/><path d="M-10 9l5 4 5 -4 5 4 5 -4" stroke="${INK}" stroke-width="2.600" fill="none"/>${nose}<g class="cx-wave"><path d="M28 36q24 0 23 -30" stroke="${has('063') ? STEEL : '#b8a98c'}" stroke-width="14" stroke-linecap="round" fill="none"/></g></g>`
}
export function bench(o: { used: string[]; end: '' | 'open' | 'sent' }): string {
  const has = (k: string) => o.used.includes(k), wet = has('109'), hole = has('063')
  return `<svg class="cx-svg" viewBox="170 46 560 412" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    <defs><linearGradient id="cx-l" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".55"/><stop offset="1" stop-color="#ffe9b0" stop-opacity=".06"/></linearGradient><clipPath id="cx-c"><path d="M0 0h900v176H0z"/></clipPath><clipPath id="cx-h"><circle cx="372" cy="342" r="30"/></clipPath></defs>
    <rect x="-1600" y="-600" width="4100" height="1000" fill="#1f3a3b"/><path d="M450 -90L30 520H870z" fill="url(#cx-l)"/>
    <rect x="-1600" y="372" width="4100" height="700" fill="#d8b27c"/><rect x="-1600" y="372" width="4100" height="9" fill="#efcf9f"/><path d="M-1600 426h4100M-1600 474h4100M-1600 530h4100" stroke="#c39a62" stroke-width="2"/>
    ${wet ? '<path d="M206 446q30 -24 128 -20q120 -12 244 2q96 -2 124 18q-20 26 -140 22q-110 14 -214 0q-130 6 -142 -22z" fill="#a8cfd8"/><path d="M262 440q50 -10 120 -8" stroke="#e5f5f7" stroke-width="4" stroke-linecap="round" fill="none"/>' : ''}
    <ellipse cx="450" cy="428" rx="196" ry="17" fill="#5d3f1c" opacity=".35"/>
    <g class="cx-box${o.end === 'sent' ? ' is-gone' : ''}">
      ${o.end === 'open' ? `<g class="cx-lid"><path d="M322 66h256l12 104H310z" fill="#6d797b"/><path d="M322 66h256l1.500 13H320.500z" fill="#93a0a2"/></g><path d="M314 146h272l16 30H298z" fill="${DARK}"/><g clip-path="url(#cx-c)"><g class="cx-up" transform="translate(388 124)"><g>${plush}</g></g><g class="cx-up is-2" transform="translate(512 120)"><g>${built(o.used)}</g></g></g>` : '<path d="M330 140h240l30 36H300z" fill="#a7b3b5"/><path d="M330 140h240l3 4H327z" fill="#ccd5d6"/>'}
      <path d="M298 174h304v252H298z" fill="${STEEL}"/><path d="M298 174h304v11H298z" fill="#b4bfc0"/><path d="M298 408h304v18H298z" fill="#6d797b"/><path d="M584 185h18v223h-18z" fill="#7b888a"/>
      ${[322, 386, 450, 514, 578].map((x) => rivet(x, 198) + rivet(x, 396)).join('')}${[248, 298, 348].map((y) => rivet(316, y) + rivet(584, y)).join('')}
      <rect x="376" y="222" width="148" height="17" rx="3" fill="${DARK}"/><path d="M372 218h156" stroke="#5b6668" stroke-width="3"/>
      ${o.end === 'sent' ? `<g class="cx-tape"><path d="M352 214l196 6-2 26-196-6z" fill="#d8b884" opacity=".94"/></g><g class="cx-bye"><path d="M500 232q8 -30 34 -38" stroke="${hole ? '#a8b4b6' : '#b8a98c'}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M526 184l4 -13M538 188l11 -8" stroke="${hole ? '#a8b4b6' : '#b8a98c'}" stroke-width="7" stroke-linecap="round"/></g>` : ''}
      ${wet && !o.end ? '<path d="M392 236q-4 60 2 108M508 236q6 78 -2 176M470 238q3 24 0 40" stroke="#a8cfd8" stroke-width="7" stroke-linecap="round" fill="none"/>' : ''}
      ${hole ? `<circle cx="372" cy="342" r="30" fill="${DARK}"/>${o.end ? '' : `<g clip-path="url(#cx-h)"><g class="cx-peek"><ellipse cx="372" cy="352" rx="34" ry="30" fill="#3f2712"/><circle cx="372" cy="341" r="8" fill="#050505"/><circle cx="375" cy="338" r="2.600" fill="#fff"/></g></g>`}<circle cx="372" cy="342" r="30" fill="none" stroke="#5b6668" stroke-width="2.500"/>${wet && !o.end ? '<path class="cx-jet" d="M356 362q-58 6 -76 74" stroke="#a8cfd8" stroke-width="10" stroke-linecap="round" fill="none"/>' : ''}` : ''}
      <g transform="translate(450 316)">${flower}</g>
      ${has('426') ? '<g fill="#9a622c"><path d="M470 434l9 -3 3 6 -8 3zM500 441l7 -2 1 5 -6 2zM446 440l5 -2 3 4 -5 2zM526 433l6 1 -2 5 -5 -2z"/></g>' : ''}
      ${has('500') && !o.end ? `<g class="cx-paw"><path d="M488 230q6 14 0 26" stroke="${FUR2}" stroke-width="20" stroke-linecap="round"/><path d="M481 260q8 7 16 0" stroke="#d9a673" stroke-width="5" stroke-linecap="round" fill="none"/></g>` : ''}
    </g></svg>`
}
