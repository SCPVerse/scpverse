// The walk after the scroll, seen from above: the main walkway of the library with the rows of shelves running off on both
// sides, a lamp on every fifth one, and a flag at each camp. All the books are the same size, so the spines are too.
import { rng } from './r4001-hand'

const r = rng(31), n = (v: number) => v.toFixed(1)
const COVERS = ['#5a4a3e', '#4a5361', '#6b4437', '#46564f', '#6a5b45', '#3f4759', '#77604a', '#54404a']
/** One row of shelves from above: two lines of books, back to back. `lit` brings the colours up. */
const row = (y: number, lit: number) => {
  let s = `<rect y="${y}" width="420" height="58" fill="#1a1c28"/>`
  for (const at of [y + 5, y + 31]) for (let x = 2; x < 416;) { const w = 6 + r() * 5; s += `<rect x="${n(x)}" y="${n(at + r() * 3)}" width="${n(w - 1)}" height="${n(19 + r() * 3)}" fill="${COVERS[Math.floor(r() * 8)]}" opacity="${n(Math.max(0.2, lit * (1 - x / 620)))}"/>`; x += w }
  return `${s}<rect y="${y}" width="9" height="58" fill="#7b5233" opacity="${Math.min(1, lit + 0.2)}"/>`
}
/** The shelves along one edge of the walkway; the other edge is the same drawing turned round. */
export const shelves = `<svg class="k-side is-l" aria-hidden="true"><defs>
  <radialGradient id="k4sg"><stop offset="0" stop-color="#ffd694" stop-opacity=".8"/><stop offset=".2" stop-color="#eba962" stop-opacity=".36"/><stop offset="1" stop-color="#b9713c" stop-opacity="0"/></radialGradient>
  <pattern id="k4sh" width="420" height="440" patternUnits="userSpaceOnUse">${[0.3, 0.5, 0.95, 0.5, 0.3].map((l, i) => row(12 + i * 88, l)).join('')}<circle cx="6" cy="217" r="190" fill="url(#k4sg)"/><circle cx="4" cy="217" r="7" fill="#fff0cf"/></pattern></defs><rect width="420" height="100%" fill="url(#k4sh)"/></svg><svg class="k-side is-r" aria-hidden="true"><rect width="420" height="100%" fill="url(#k4sh)"/></svg>`

/** Molly at her post with the newest names, and Marvin coming in over the shelves with a book. */
export const robots = (title: string): string => `<svg class="k-robots" viewBox="0 0 520 330" aria-hidden="true">
  <g transform="translate(268 24) rotate(-7)"><path fill="#a9c3e6" d="M30 52C-6 4-64-10-112 2-96 18-86 22-72 26-88 28-98 28-108 26-92 46-66 54-40 56-50 60-58 62-68 62-44 78-4 80 30 74Z"/><path fill="#cfe0f2" d="M74 52C108 2 142-14 176-12 166 6 158 14 146 22 158 22 166 20 174 16 162 40 142 52 122 58 130 60 136 60 144 58 126 76 98 80 74 74Z"/>
  <rect x="24" y="34" width="56" height="62" rx="16" fill="#e6e8ee"/><path d="M66 36C78 40 80 48 80 60V84C80 92 72 96 64 96Z" fill="#b4bccd"/><rect x="30" y="4" width="44" height="32" rx="12" fill="#e6e8ee"/><rect x="35" y="11" width="34" height="16" rx="8" fill="#14202e"/><circle cx="45" cy="19" r="4.500" fill="#ffd694"/><circle cx="59" cy="19" r="4.500" fill="#ffd694"/><path d="M52 4V-8" stroke="#b4bccd" stroke-width="4"/><circle cx="52" cy="-11" r="5" fill="#eba962"/>
  <path d="M34 92 28 118M70 92 76 118" stroke="#b4bccd" stroke-width="7" stroke-linecap="round"/><path fill="#7d2f22" d="M10 112H94V130H10Z"/><path fill="#ece7d8" d="M14 116H94V126H14Z"/></g>
  <path fill="#1a1c28" d="M0 196H520V330H0Z"/><path fill="#7b5233" d="M0 192H520V204H0ZM0 318H520V330H0Z"/>
  ${Array.from({ length: 17 }, (_, i) => i > 6 && i < 11 ? '' : `<rect x="${4 + i * 30}" y="212" width="28" height="106" fill="${COVERS[(i * 5) % 8]}"/><path d="M${8 + i * 30} 226H${28 + i * 30}M${8 + i * 30} 304H${28 + i * 30}" stroke="#0b1120" stroke-opacity=".45" stroke-width="3"/>`).join('')}
  <path fill="#0b1120" d="M214 204H334V318H214Z"/>
  <rect x="222" y="212" width="38" height="106" fill="#c9a86c"/><text transform="translate(247 311) rotate(-90)" font-family="Sofia Sans Extra Condensed" font-weight="700" font-size="20" fill="#14202e" textLength="92" lengthAdjust="spacingAndGlyphs">${title}</text>
  <g transform="translate(272 226)"><rect x="4" y="34" width="50" height="50" rx="14" fill="#e6e8ee"/><path d="M42 35C52 38 54 44 54 52V74C54 80 48 84 40 84Z" fill="#b4bccd"/><rect x="7" y="4" width="44" height="32" rx="12" fill="#e6e8ee"/><rect x="12" y="11" width="34" height="16" rx="8" fill="#14202e"/><circle cx="22" cy="19" r="4.500" fill="#8dbabb"/><circle cx="36" cy="19" r="4.500" fill="#8dbabb"/><rect x="0" y="82" width="58" height="10" rx="5" fill="#4c7f86"/><path d="M12 56H44M12 66H34" stroke="#4c7f86" stroke-width="5"/></g></svg>`

/** The book on the carpet, its first page torn at the spine and sewn back with a needle and thread. */
export const sewn = `<svg class="k-sewn" viewBox="0 0 600 470" aria-hidden="true"><ellipse cx="300" cy="402" rx="268" ry="40" fill="#04070f" opacity=".6"/>
  <path fill="#6b2a20" d="M22 88 292 62 300 74 308 62 578 88 566 408 300 398 34 408Z"/>
  <path fill="#c9c3b2" d="M40 84C120 62 220 58 300 82 380 58 480 62 560 84L550 390C470 372 380 370 300 390 220 370 130 372 50 390Z"/>
  <path fill="#f1ede0" d="M44 78C124 56 222 54 296 80L296 384C220 362 130 364 54 382Z"/><path fill="#e4dfcf" d="M304 80C378 54 476 56 556 78L546 382C470 364 380 362 304 384Z"/>
  <path fill="#faf7ee" d="M330 92 344 84C410 68 480 68 548 82L534 374C468 358 400 360 338 376L332 352 342 330 328 306 340 282 330 254 344 232 328 206 338 180 328 156 342 132Z"/><path d="M330 92 342 132 328 156 338 180 328 206 344 232 330 254 340 282 328 306 342 330 332 352 338 376" fill="none" stroke="#a39c88" stroke-width="3"/>
  <g stroke="#8a8474" stroke-width="5" stroke-linecap="round" fill="none"><path d="M80 118C130 106 190 106 258 122M80 146C130 134 190 134 258 150M80 174C130 162 190 162 258 178M80 202C130 190 190 190 258 206M80 230C130 218 190 218 258 234M80 258C130 246 190 246 226 254"/><path d="M372 124C420 112 460 112 516 120M372 154C420 142 460 142 516 150M372 184C420 172 460 172 516 180M372 214C420 202 460 202 516 210M372 244C420 232 460 232 516 240M372 274C420 262 460 262 516 270M372 304C410 295 440 293 470 295"/></g>
  <path d="M308 104 356 114M310 132 360 140M306 162 356 166M310 192 362 196M306 222 358 224M310 250 360 254M306 280 356 282M310 310 362 312M308 340 356 338M308 104 360 140M310 132 356 166M306 162 362 196M310 192 358 224M306 222 360 254M310 250 356 282M306 280 362 312M310 310 356 338" stroke="#b0301f" stroke-width="3.500" stroke-linecap="round" fill="none"/>
  <path d="M356 338C396 400 452 350 470 408S420 452 380 436" stroke="#b0301f" stroke-width="3.500" fill="none"/><path d="M384 430 322 456 378 442Z" fill="#dfe5ec" stroke="#8d97a6" stroke-width="2"/></svg>`
