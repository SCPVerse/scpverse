// SCP-1000: the cutting room, all of it paper cut with scissors, each piece with its white edge. The things to stick on are
// drawn in the units of the photographs (1200 by 900), so that the same drawing lies in the tray, in the hand and on the print.
import type { Lang } from '../../i18n'
import { SPINE, type Shot } from './scp1000-photo'
import type { Prop } from './scp1000-lines'

const n = (v: number) => String(Math.round(v * 10) / 10)
/** A piece of paper: the white edge first, then the colour. */
const cut = (d: string, f: string, e = 7) => `<path class="edge" d="${d}" fill="#fffaf0" stroke="#fffaf0" stroke-width="${e}" stroke-linejoin="round"/><path d="${d}" fill="${f}"/>`
const line = (d: string, c: string, w: number, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${more}/>`
const box = (x: number, y: number, w: number, h: number, r = 0) => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${-(w - 2 * r)}q${-r} 0 ${-r} ${-r}v${-(h - 2 * r)}q0 ${-r} ${r} ${-r}z`
const dot = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${n(x)}" cy="${n(y)}" r="${r}" fill="${f}"${more}/>`
const disc = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`
const text = (x: number, y: number, s: number, t: string, f: string, more = '') => `<text x="${x}" y="${y}" font-size="${s}" fill="${f}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="900"${more}>${t}</text>`
const svg = (w: number, h: number, body: string, cls = '') => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${body}</svg>`

// ------------------------------------------------ the things to stick on, centred on 0, 0
const slider = `<g>${cut('M-19 -26Q-19 -36 0 -36Q19 -36 19 -26L13 18Q0 26 -13 18z', '#e9b53a', 6)}${line('M-9 -20H9', '#8a5d10', 5)}${cut('M-8 12H8L12 66Q0 76 -12 66z', '#f3cd62', 5)}${dot(0, 56, 5, '#8a5d10')}</g>`
/** The zip along the back, sewn as far as `k`. */
export const zipAt = (k: number, side = 0) => {
  const N = 46
  const m = Math.max(1, Math.round(N * k))
  let l = ''
  let teeth = ''
  for (let i = 0; i <= m; i++) {
    const [x, y] = SPINE(i / N)
    l += `${i ? 'L' : 'M'}${n(x)} ${n(y)}`
    if (i < m) {
      const [a, b, r] = SPINE((i + 0.5) / N)
      const s = i % 2 ? 1 : -1
      teeth += `M${n(a)} ${n(b)}l${n(-Math.sin(r) * 9 * s)} ${n(Math.cos(r) * 9 * s)}`
    }
  }
  const [x, y, r] = SPINE(side || k)
  return line(l, '#fffaf0', 47, ' class="edge"') + line(l, '#b8412a', 40) + line(l, '#8e2c1b', 21) + `<path d="${teeth}" stroke="#f6d885" stroke-width="6.5" fill="none"/><g class="cr-pull" transform="translate(${n(x)} ${n(y)}) rotate(${n((r * 180) / Math.PI - 90)}) scale(1.15)">${slider}</g>`
}
const ZIP = (() => {
  let t = ''
  for (let i = 0; i < 21; i++) t += `M0 ${-122 + i * 12}h${i % 2 ? 10 : -10}`
  return cut(box(-23, -132, 46, 268, 5), '#b8412a') + line('M0 -126V130', '#8e2c1b', 22) + `<path d="${t}" stroke="#f6d885" stroke-width="7" fill="none"/><g transform="translate(0 -96) scale(1.15)">${slider}</g>`
})()
const TAG = `<g transform="rotate(-7)">${line('M-70 -40Q-96 -84 -58 -92', '#6b4a2f', 6)}${cut('M-92 -30L-66 -56H92V56H-66L-92 30z', '#fff6df')}${dot(-70, 0, 9, '#c9a878')}${line('M-40 -26l7 40h40l7 -40M-36 -14q10 8 20 0t20 0', '#2d3a4a', 6)}${line('M36 -24h40v38h-40zM42 -18l28 26M70 -18l-28 26', '#2d3a4a', 6)}${line('M-40 36H74', '#c9511f', 7)}</g>`
const PRICE = `<g transform="rotate(-9)">${line('M-84 -8Q-150 -40 -190 -96', '#6b4a2f', 6)}${cut('M-116 0L-78 -56H112V56H-78z', '#f2b632')}${dot(-82, 0, 11, '#7a3b14')}${text(22, 25, 72, '3,99', '#7a1f12')}</g>`
const WATCH = `${cut('M-66 -23Q0 -36 66 -23V25Q0 40 -66 25z', '#7a3b14')}${line('M-54 0H-48M48 0H54', '#f3cd62', 7)}${cut(disc(0, 2, 47), '#e9b53a')}${dot(0, 2, 36, '#fff6df')}${line('M0 2V-22M0 2L17 12', '#2b1a12', 7)}${line('M0 -30v3M28 2h-3M0 34v-3M-28 2h3', '#2b1a12', 5)}`
const PLUG = `${line('M8 40Q-10 92 60 92Q132 88 122 30Q110 -26 78 2', '#fffaf0', 23, ' class="edge"')}${line('M8 40Q-10 92 60 92Q132 88 122 30Q110 -26 78 2', '#3b2a22', 15)}${line('M-28 -74V-34M22 -74V-34', '#fffaf0', 19, ' class="edge"')}${line('M-28 -74V-34M22 -74V-34', '#d9c08a', 12)}${cut('M-52 -36H46V2Q46 44 -3 46Q-52 44 -52 2z', '#5b3a29')}${line('M-30 4H24', '#8a6249', 7)}`
const SIGN = (L: Lang) => `<g transform="rotate(3)">${cut('M-148 -84H94V-112L172 -34L94 44V16H-148z', '#c9511f')}${text(-30, -13, 66, 'MOTEL', '#fff3d6', ' textLength="212" lengthAdjust="spacingAndGlyphs"')}${cut(box(-126, 30, 214, 66, 4), '#fff3d6')}${text(-19, 78, L === 'en' ? 40 : 42, L === 'en' ? 'VACANCY' : 'HÁ VAGAS', '#2c5a56', ' textLength="186" lengthAdjust="spacingAndGlyphs"')}</g>`
const SHOE = `<g transform="rotate(-6)">${cut('M-138 34Q-150 -20 -128 -72Q-108 -84 -82 -74Q-54 -40 -14 -46Q22 -8 86 6Q142 14 146 42Q146 62 136 68H-128Q-140 60 -138 34z', '#e8e0c8')}${line('M-128 -60Q-100 -20 -98 40', '#c9511f', 13)}${line('M-70 30L-34 -34M-38 34L-6 -24M-6 38L22 -8', '#c9511f', 13)}<path d="M-142 44H146V62Q146 76 132 76H-128Q-142 74 -142 60z" fill="#3b2a22"/>${line('M-122 76V62M-94 76V62M-66 76V62M-38 76V62M-10 76V62M18 76V62M46 76V62M74 76V62M102 76V62', '#e8e0c8', 6)}</g>`
export const item = (k: Prop, L: Lang, s: Shot = 'back') => (k === 'shoe' ? SHOE : k === 'zip' ? ZIP : k === 'tag' ? (s === 'cast' ? (L === 'en' ? PRICE.replace('3,99', '3.99') : PRICE) : TAG) : k === 'watch' ? WATCH : k === 'plug' ? PLUG : SIGN(L))
export const VIEW: Record<Prop, string> = { shoe: '-165 -110 330 210', zip: '-150 -146 300 292', tag: '-130 -110 250 190', watch: '-84 -66 168 134', plug: '-80 -96 232 206', sign: '-176 -140 372 260' }
export const thing = (k: Prop, L: Lang, s: Shot = 'back') => `<svg viewBox="${k === 'tag' && s === 'cast' ? '-130 -90 260 170' : VIEW[k]}" aria-hidden="true" focusable="false">${item(k, L, s)}</svg>`

/** Where each thing goes: x, y, turn, size. */
export const SPOT: Record<Shot, Partial<Record<Prop, [number, number, number, number]>>> = {
  cast: { shoe: [330, 440, 0, 1], tag: [660, 628, 0, 1] },
  back: { zip: [607, 420, 0, 1], tag: [752, 594, 8, 0.86], watch: [409, 690, 4, 0.86], plug: [676, 706, 0, 1], sign: [984, 566, 2, 1] },
  front: { zip: [716, 560, 4, 1], tag: [716, 560, 7, 0.92], watch: [372, 440, -2, 0.96], plug: [838, 806, 0, 1], sign: [1022, 236, -2, 0.94] },
}
const TREAD = (() => {
  let d = ''
  for (let i = 0; i < 9; i++) d += `M${244 + i * 21} ${352 + Math.abs(i - 4) * 5}l11 40l-11 40l11 40l-11 ${46 - Math.abs(i - 4) * 5}`
  return `<g class="cr-tread"><path d="M234 440Q232 336 330 334Q434 340 436 430Q438 540 336 552Q238 546 234 440z" fill="#1b2a3c" opacity=".34"/><path d="${d}" fill="none" stroke="#fff" stroke-width="9" opacity=".7" transform="translate(-3 -4)"/><path d="${d}" fill="none" stroke="#16222f" stroke-width="9" opacity=".78"/><ellipse cx="336" cy="444" rx="38" ry="25" fill="#c9d4d8"/><ellipse cx="336" cy="444" rx="38" ry="25" fill="none" stroke="#16222f" stroke-width="5"/>${text(336, 456, 34, '44', '#16222f')}</g>`
})()
const wire = (s: Shot) => (s === 'back' ? 'M722 628Q764 760 878 760Q1004 756 968 850' : 'M838 806Q770 884 650 872Q560 858 520 910')
/** What the visitor has stuck on a print, as the inside of a 1200 by 900 drawing. */
export const glued = (s: Shot, list: Prop[], L: Lang, zip = 1) =>
  list.map((k) => {
    if (k === 'shoe') return TREAD.replace('>44<', L === 'en' ? '>11<' : '>44<')
    if (k === 'zip') return s === 'back' ? zipAt(zip, zip >= 1 ? 0.03 : 0) : ''
    const p = SPOT[s][k]!
    if (k === 'plug') {
      const at = s === 'back' ? [968, 822, 178] : [842, 790, 28]
      return line(wire(s), '#fffaf0', 25, ' class="edge"') + line(wire(s), '#2b211c', 16) + `<g transform="translate(${at[0]} ${at[1]}) rotate(${at[2]}) scale(.8)">${PLUG.replace(/<path[^>]*M8 40[^>]*>/g, '')}</g>`
    }
    return `<g transform="translate(${p[0]} ${p[1]}) rotate(${p[2]}) scale(${p[3]})">${item(k, L, s)}</g>`
  }).join('')

// ------------------------------------------------ the room
/** The nickname in letters cut from magazines. */
export const name = (t: string) => {
  const pal = [['#c9511f', '#fff3d6'], ['#fff3d6', '#3b2a22'], ['#2c5a56', '#f2d48a'], ['#f2d48a', '#7a1f12'], ['#7a1f12', '#fff3d6'], ['#3b2a22', '#f2b632']]
  const fam = ['Archivo', 'Big Shoulders Stencil', 'Fredoka', 'Archivo', 'Courier Prime', 'Sofia Sans']
  return [...t.toUpperCase()].map((c, i) => `<i aria-hidden="true" style="--b:${pal[(i * 5 + 1) % 6][0]};--f:${pal[(i * 5 + 1) % 6][1]};--r:${[-4, 3, -2, 5, -3, 2, 4, -5, 2][i % 9]}deg;--y:${[0, 5, -3, 3, -4, 4, -1, 2, -2][i % 9]}px;font-family:'${fam[(i * 7 + 2) % 6]}',Archivo,sans-serif${c === '-' ? ';--w:.5em' : ''}">${c}</i>`).join('')
}
/** The intern, from the waist up. The forearm turns at the elbow: over one eye, or down behind the table. */
export const intern = svg(260, 300, `
  ${cut('M64 118Q46 26 128 18Q212 22 198 120Q196 152 178 158H82Q66 150 64 118z', '#4a2c17')}
  ${cut('M22 300Q20 214 78 194Q130 176 182 194Q238 212 238 300z', '#d9722b')}
  ${cut('M56 300Q54 220 88 196L116 300zM204 300Q206 220 172 196L146 300z', '#6b4a24')}
  ${line('M66 230h26M64 246h34M62 262h40M62 278h44M194 230h-26M196 246h-34M198 262h-40M198 278h-44', '#7f5a30', 4)}
  ${cut('M102 152H158V196Q130 214 102 196z', '#d9722b', 5)}${line('M104 172Q130 184 156 172', '#b4571b', 5)}
  <g class="cr-head">${cut('M86 94Q86 50 130 48Q174 50 174 94Q174 150 130 164Q86 150 86 94z', '#d59a6c', 5)}
    <path d="M80 104Q74 44 130 36Q188 42 180 104Q176 74 156 68Q120 78 98 64Q86 78 86 118z" fill="#4a2c17"/>
    <path d="M85 92l1 34q9 -6 7 -30zM175 92l-1 34q-9 -6 -7 -30z" fill="#4a2c17"/>
    <g class="cr-eye"><ellipse cx="111" cy="100" rx="9.500" ry="7.500" fill="#fffaf0"/><circle class="cr-pup" cx="112" cy="101" r="4.600" fill="#2b1a12"/></g>
    <g class="cr-eye"><ellipse cx="149" cy="100" rx="9.500" ry="7.500" fill="#fffaf0"/><circle class="cr-pup" cx="150" cy="101" r="4.600" fill="#2b1a12"/></g>
    ${line('M100 88q10 -7 21 -1M139 87q11 -6 21 1', '#3b2313', 4.500, ' class="cr-brow"')}${line('M130 104l-5 15q5 4 10 0', '#a96d45', 4)}
    ${line('M113 131Q130 122 147 131', '#4a2c17', 6)}<path class="cr-lip" d="M116 137Q130 142 144 137Q138 148 130 148Q122 148 116 137z" fill="#7a2c1c"/></g>
  ${cut('M196 200Q236 214 238 262Q236 288 214 290Q196 284 196 262z', '#c4641f', 6)}
  <g class="cr-fore">${cut('M200 262L166 158Q176 146 192 152L238 252Q230 284 208 282z', '#d9722b', 6)}${cut('M168 164Q140 146 126 116Q122 98 128 84Q138 78 142 94Q142 74 152 72Q161 74 160 92Q164 78 172 82Q179 90 174 106Q184 104 188 114Q192 140 190 156z', '#d59a6c', 5)}${line('M141 96l6 20M159 94l0 20M174 106l-4 14', '#a96d45', 3.500)}</g>`, 'cr-boy-s')

export const tvCase = svg(300, 232, `${line('M150 26L96 2M152 26L214 0', '#5b3a29', 5)}${cut(box(8, 24, 284, 196, 14), '#8a4b22')}<path d="${box(8, 24, 284, 196, 14)}" fill="none" stroke="#6b3718" stroke-width="5"/>${line('M20 40H280M20 206H280', '#a3602f', 4)}<path d="${box(20, 40, 206, 162, 20)}" fill="#2b1a12"/><path d="${box(236, 44, 44, 154, 6)}" fill="#e2c48b"/>${dot(258, 68, 14, '#3b2a22')}${dot(258, 106, 14, '#3b2a22')}${line('M258 68V58M258 106L265 99', '#f2b632', 5)}${line('M244 136H272M244 148H272M244 160H272M244 172H272M244 184H272', '#6b3718', 4)}`)
/** The commercial: a man in a hairy suit and a box of cereal. */
const suit = (L: Lang) => {
  let sun = ''
  for (let i = 0; i < 9; i++) sun += `M600 520L${n(600 + 1300 * Math.cos(i * 0.698))} ${n(520 + 1300 * Math.sin(i * 0.698))}L${n(600 + 1300 * Math.cos(i * 0.698 + 0.349))} ${n(520 + 1300 * Math.sin(i * 0.698 + 0.349))}z`
  return `<path d="M0 0H1200V900H0z" fill="#f2b632"/><path d="${sun}" fill="#e88b2e"/>
  <g class="cr-suit"><path d="M330 860Q300 560 340 420Q360 290 470 280Q590 290 612 420Q650 560 612 860H520L500 700H444L420 860z" fill="#7a4a28"/><path d="M352 400Q240 380 210 210L270 196Q300 300 400 330zM596 400Q690 440 760 560L712 594Q640 500 570 470z" fill="#7a4a28"/>
  <path d="M352 210Q360 90 470 84Q582 92 590 210Q590 320 470 326Q352 318 352 210z" fill="#8f5a32"/><ellipse cx="470" cy="226" rx="74" ry="72" fill="#d59a6c"/><circle cx="442" cy="206" r="13" fill="#2b1a12"/><circle cx="500" cy="206" r="13" fill="#2b1a12"/><path d="M432 244Q470 296 510 244z" fill="#7a1f12"/>
  <path d="M470 330V640" stroke="#f3e2b4" stroke-width="22" stroke-dasharray="11 9"/><path d="M455 330h30v56h-30z" fill="#c9511f"/><path d="M400 850h112v46H388zM520 850h112l12 46H520z" fill="#fffaf0"/></g>
  <g transform="translate(840 560) rotate(6)"><path d="M-150 -230H150V230H-150z" fill="#c9311f"/><path d="M-150 -230H150V-90H-150z" fill="#fff3d6"/>${text(0, -138, 62, L === 'en' ? 'BIG' : 'PATINHA', '#c9311f', ' textLength="250" lengthAdjust="spacingAndGlyphs"')}${text(0, 12, 62, L === 'en' ? 'FLAKES' : 'CROCANTE', '#ffd76a', ' textLength="260" lengthAdjust="spacingAndGlyphs"')}<path d="M-50 70Q-60 190 0 196Q60 190 50 70Q0 40 -50 70z" fill="#ffd76a"/>${[-44, -18, 10, 38].map((v, i) => dot(v, 48 - (i % 3) * 6, 13, '#ffd76a')).join('')}</g>`
}
export const advert = suit
export const crowd = `<g class="cr-crowd">${[[80, 96], [250, 118], [420, 92], [590, 122], [770, 100], [940, 118], [1110, 96]].map(([a, r], i) => `<g style="--d:${-(i % 3) * 0.13}s"><path d="M${a - r * 1.25} 930Q${a - r} ${860 - r * 0.5} ${a} ${850 - r * 0.6}Q${a + r} ${860 - r * 0.5} ${a + r * 1.25} 930z" fill="#120b08"/>${i % 3 === 1 ? dot(a, 800 - r * 1.1, r * 0.86, '#120b08') : ''}${dot(a, 800 - r * 0.6, r * 0.72, '#120b08')}</g>`).join('')}</g>`

/** The recorder. The reels turn; the paper strip and the knob are laid over it by the page. */
const reel = (x: number, c: string) => `<g transform="translate(${x} 222)">${cut(disc(0, 0, 168), c)}<g class="cr-reel">${dot(0, 0, 140, '#3b2a22')}${[0, 120, 240].map((a) => `<path d="M-34 -46Q0 -70 34 -46L46 -104Q0 -132 -46 -104z" fill="${c}" transform="rotate(${a})"/>`).join('')}${dot(0, 0, 30, '#fff3d6')}${line('M0 -14V14M-14 0H14', '#3b2a22', 7)}</g></g>`
export const recorder = (L: Lang) => svg(1200, 900, `${cut(box(6, 6, 1188, 888, 34), '#2c5a56', 12)}<path d="${box(28, 28, 1144, 844, 22)}" fill="none" stroke="#1f423f" stroke-width="8"/>${line('M205 392Q400 404 600 400T995 392', '#3b2a22', 10)}${reel(205, '#e2c48b')}${reel(995, '#e2c48b')}<path d="${box(60, 428, 1080, 172, 8)}" fill="#1f423f"/>${cut(disc(600, 752, 124), '#1f423f', 8)}${Array.from({ length: 13 }, (_, i) => { const a = ((-135 + i * 22.5) * Math.PI) / 180; return line(`M${n(600 + Math.sin(a) * 134)} ${n(752 - Math.cos(a) * 134)}L${n(600 + Math.sin(a) * (i % 6 ? 146 : 156))} ${n(752 - Math.cos(a) * (i % 6 ? 146 : 156))}`, '#f2d48a', 7) }).join('')}<text x="330" y="838" font-size="52" text-anchor="middle" font-family="Sofia Sans, sans-serif" font-weight="700" fill="#fff3d6">${L === 'en' ? 'slow' : 'devagar'}</text><text x="870" y="838" font-size="52" text-anchor="middle" font-family="Sofia Sans, sans-serif" font-weight="700" fill="#fff3d6">${L === 'en' ? 'fast' : 'rápido'}</text>`)
export const knob = svg(240, 240, `${cut(disc(120, 120, 102), '#c9511f', 8)}${dot(120, 120, 76, '#e0702f')}${line('M120 28V88', '#fff3d6', 17)}${line('M84 104Q92 78 116 76', '#f0a06a', 8)}`)
/** What the audience is shown when the recording goes on air. */
export const hen = `<path d="M0 0H1200V900H0z" fill="#2c7f86"/><path d="M0 700H1200V900H0z" fill="#e0a13a"/><g class="cr-suit"><path d="M360 470Q300 300 210 260Q300 220 420 330Q560 420 700 330L730 190Q760 100 850 110Q930 130 930 230L1000 262L926 300Q930 560 760 680Q560 760 430 640Q370 570 360 470z" fill="#fffaf0"/><path d="M768 118Q750 50 800 62Q820 20 856 54Q906 30 902 92Q930 100 912 140Q850 96 768 118z" fill="#c9311f"/><path d="M924 292Q966 330 930 372Q900 350 910 300z" fill="#c9311f"/><circle cx="850" cy="196" r="19" fill="#2b1a12"/><path d="M930 222L1012 262L926 292z" fill="#f2b632"/><path d="M480 470Q560 600 700 520Q660 640 560 630Q480 600 480 470z" fill="#e2d3b4"/><path d="M560 700V800M560 800H500M560 800H620M680 690V800M680 800H620M680 800H740" stroke="#c9711f" stroke-width="22" fill="none"/></g>`

export const pane = svg(240, 262, `${cut(box(26, 6, 188, 196, 3), '#6b3f1e')}<path class="cr-day" d="M38 18H202V190H38z" fill="#f0a04a"/><path class="cr-day" d="M38 132Q80 106 120 126T202 114V190H38z" fill="#b9562a"/><g class="cr-dusk"><path d="M38 18H202V190H38z" fill="#16243c"/>${dot(166, 54, 15, '#dfe9ee')}<path d="M38 190V126l12 -26l12 30l14 -44l15 46l13 -30l12 34l16 -46l14 44l12 -28l14 34l10 -22V190z" fill="#0a121f"/></g><path d="M115 18h10V190h-10zM38 98H202v9H38z" fill="#6b3f1e"/>
  ${cut('M6 0H78Q74 90 46 204H6zM234 0H162Q166 90 194 204H234z', '#d9a21b')}${line('M24 6Q26 100 20 198M44 6Q44 100 32 198M216 6Q214 100 220 198M196 6Q196 100 208 198', '#b98212', 4)}
  ${cut(box(12, 200, 216, 17, 2), '#8a5428')}
  <g transform="translate(120 202)"><g class="cr-dry">${line('M0 -34Q2 -66 -8 -78Q-24 -88 -32 -66', '#8f6b3a', 6)}${line('M0 -36Q10 -54 22 -52', '#8f6b3a', 5)}<path d="M-32 -68q-9 6 -8 18q10 -2 11 -13zM22 -53q12 -3 15 6q-10 5 -15 -1z" fill="#a4793d"/></g>
  <g class="cr-bloom">${line('M0 -34Q-4 -62 2 -92', '#4f7a35', 7)}<path d="M-1 -58q-22 -2 -26 -18q20 -2 27 13zM1 -66q18 -4 23 -18q-19 -1 -24 12z" fill="#5f8c3e"/><g class="cr-petals" transform="translate(2 -104)">${Array.from({ length: 8 }, (_, i) => `<ellipse cx="0" cy="-20" rx="10" ry="19" fill="${i % 2 ? '#f6f8ff' : '#dbe6f7'}" stroke="#a9bbd6" stroke-width="1.500" transform="rotate(${i * 45})"/>`).join('')}${dot(0, 0, 10, '#f2c23a')}</g></g>
  ${cut('M-30 -38H30L23 0H-23z', '#b5502a')}<path d="M-34 -44H34V-31H-34z" fill="#c9633a"/></g>`)

/** Scissors, tape and what fell from them. */
export const scraps = svg(240, 230, `<g transform="rotate(-24 120 120)">${cut('M96 118L36 22Q46 16 54 24L118 104z', '#c4d1d6', 5)}${cut('M124 118L176 18Q166 14 158 24L104 104z', '#dfe7ea', 5)}${dot(111, 110, 7, '#6b7a80')}${line('M104 122Q74 132 74 164Q80 190 100 178Q114 160 110 124', '#fffaf0', 21)}${line('M104 122Q74 132 74 164Q80 190 100 178Q114 160 110 124', '#c9511f', 14)}${line('M116 122Q146 130 148 162Q144 190 122 178Q108 160 112 124', '#fffaf0', 21)}${line('M116 122Q146 130 148 162Q144 190 122 178Q108 160 112 124', '#c9511f', 14)}</g>${cut('M176 176l34 -16l10 26l-30 20z', '#f2b632', 5)}${cut('M14 198l40 -8l-6 28l-30 4z', '#2c5a56', 5)}${cut('M196 60l26 8l-12 24l-20 -10z', '#7a1f12', 5)}${cut('M20 60l22 -4l4 24z', '#fff3d6', 5)}`)

export const stampArt = svg(170, 200, `${cut('M58 96Q72 74 62 50Q58 14 85 12Q112 14 108 50Q98 74 112 96z', '#7a3b14')}${line('M74 40Q72 26 84 24', '#c98a5a', 6)}${cut('M30 94H140V128H30z', '#a3602f')}${cut('M18 126H152V152H18z', '#c9311f')}<path d="M10 156H160V178H10z" fill="#3b2a22"/><path d="M18 160H152V168H18z" fill="#7a1f12"/>`)
export const mark = (t: string) => svg(330, 110, `<g fill="none" stroke="currentColor"><path d="${box(6, 6, 318, 98, 10)}" stroke-width="8"/><path d="${box(16, 16, 298, 78, 5)}" stroke-width="3"/></g><text x="165" y="73" font-size="49" font-family="Archivo, sans-serif" font-weight="900" text-anchor="middle" fill="currentColor" textLength="270" lengthAdjust="spacingAndGlyphs">${t}</text>`)
/** An old photograph of a raised hand, only its upper half: the drawer is full of them. */
const old = (x: number, y: number, r: number, v: number, tag: string) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M-46 -60H46V70H-46z" fill="#eef1ee"/><path d="M-40 -54H40V70H-40z" fill="${['#1b2937', '#223244', '#141f2c'][v % 3]}"/><g fill="#b9c8cf"><path d="M-14 40V-2Q-14 -12 -8 -12V-32Q-8 -38 -4 -38T0 -32V-38Q0 -44 4 -44T8 -38V-32Q8 -38 12 -38T16 -30V-6L24 -14Q30 -16 30 -9L18 14V40z"/></g>${tag}</g>`
export const drawerArt = svg(300, 200, `<path d="${box(8, 8, 284, 184, 5)}" fill="#6b3718"/><g class="cr-dr-in"><path d="M20 20H280V176H20z" fill="#1e120b"/>${old(66, 92, -8, 0, '')}${old(124, 84, 5, 1, line('M-12 32H20', '#c9511f', 7))}${old(182, 90, -4, 2, '')}${old(238, 86, 9, 0, line('M-34 -44l16 14M-18 -44l-16 14', '#d9a21b', 5))}</g><g class="cr-dr-front">${cut(box(12, 14, 276, 168, 4), '#a3602f')}${line('M30 40H270M30 156H270', '#8a4b22', 4)}${cut(box(108, 82, 84, 28, 12), '#e9b53a')}<path d="M118 94H182" stroke="#8a5d10" stroke-width="6"/></g>`)
export const envelope = (t: string) => svg(460, 280, `${cut(box(8, 10, 444, 260, 4), '#d9a965')}<path d="M10 12L230 160L450 12z" fill="#e6bd80" stroke="#b9864a" stroke-width="3"/><path d="M10 268L176 124M450 268L284 124" stroke="#b9864a" stroke-width="3" fill="none"/>${cut(box(118, 176, 224, 58, 2), '#fff6df', 4)}<text x="230" y="212" font-size="21" text-anchor="middle" font-family="Courier Prime, monospace" font-weight="700" fill="#2b1a12"${t.length > 17 ? ' textLength="206" lengthAdjust="spacingAndGlyphs"' : ''}>${t}</text>${cut(disc(230, 140, 22), '#9c2a1c', 4)}<path d="M221 140l7 8l12 -15" stroke="#f0b9a8" stroke-width="4" fill="none"/>`)
