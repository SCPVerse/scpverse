// SCP-1867: the things in the reading room. The papers of the five drawers, what he asks for, the chair, the room itself.
import { esc } from '../../ui/scp-page'
import type { Lang } from '../../i18n'
import { flatSlug } from './scp1867-room'
import { T, type Gift, type Piece } from './scp1867-lines'

const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const svg = (box: string, body: string, cls = '') => `<svg viewBox="${box}"${cls ? ` class="${cls}"` : ''} aria-hidden="true">${body}</svg>`
const line = (d: string, c: string, w: number, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
const fill = (d: string, c: string, more = '') => `<path d="${d}" fill="${c}" ${more}/>`

// ------------------------------------------------ what comes out of the drawers
const ink = '#2c4a78'
/** The little drawing he left in the margin of each journal. */
const DOODLE: Record<string, string> = {
  ice: line('M6 70q20 -8 40 0t40 0 30 -3M14 84q18 -6 36 0t44 -2M22 98q16 -5 30 0t34 -1', ink, 2.4) + line('M28 60q12 -9 30 -8l28 2q8 2 6 6H30zM28 60q-12 2 -14 -6q4 -7 13 -3M52 52l-6 -16M46 36l34 -8', ink, 2.4) + line('M58 116q0 -8 7 -8v-12q8 3 9 9', ink, 2.2),
  duel: line('M22 98L74 34M26 38L84 98', ink, 2.6) + line('M54 24q26 -10 40 14l-22 -4l-8 6l-10 -16zM4 44q4 -26 32 -28l-10 14l2 10l-24 4z', ink, 2.4) + line('M84 98q8 8 12 -2M22 98q-8 8 -12 -2M46 112v6M58 108v6M34 110v6', ink, 2.2),
  fog: line('M44 104q-20 -2 -20 -22t22 -22q24 0 24 22t-26 22M34 62l-4 -12 11 8M54 60l6 -10 3 13', ink, 2.4) + line('M40 80v2M52 80v2M44 90q4 3 8 -1M58 88q18 -6 24 4t18 0M62 96q14 0 18 8t20 0M60 78q14 -10 20 -2t18 -4', ink, 2.2),
  echo: line('M4 102L34 40l16 26L72 22l34 80', ink, 2.4) + line('M62 42l10 8 8 -8M28 52l7 6 6 -5', ink, 2) + line('M40 100q2 -12 14 -12h18q8 0 8 12M44 88q-8 -4 -7 -12M50 88q12 -12 24 0', ink, 2.4),
  light: line('M12 62h92q-2 38 -30 40H42q-28 -2 -30 -40zM34 102l-6 12M82 102l6 12M18 62q0 -30 14 -32q10 0 9 10', ink, 2.4) + line('M58 44v-14M46 48l-9 -9M70 48l9 -9M53 52a6 6 0 1 0 10 0a6 6 0 1 0 -10 0', ink, 2.4),
}
const fern = (() => {
  let s = line('M58 176Q52 100 66 20', '#6f6a35', 3)
  for (let i = 0; i < 9; i++) {
    const y = 156 - i * 15
    const w = 32 - i * 2.6
    s += fill(`M${57 + i * 0.6} ${y}q${-w * 0.6} ${-12} ${-w} ${-3}q${w * 0.5} 8 ${w} 3zM${57 + i * 0.6} ${y}q${w * 0.6} ${-13} ${w} ${-5}q${-w * 0.5} 9 ${-w} 5z`, i % 2 ? '#8d8a45' : '#7a7a3c')
  }
  return s + many(6, (i) => fill(`M66 24q${Math.cos(i * 1.05) * 26} ${Math.sin(i * 1.05) * 26 - 4} ${Math.cos(i * 1.05 + 0.5) * 9} ${Math.sin(i * 1.05 + 0.5) * 9}z`, i % 2 ? '#8b6aa0' : '#a184b4')) + '<circle cx="66" cy="22" r="5" fill="#c9a24a"/>'
})()
const PLATE = svg('0 0 240 170', `<rect width="240" height="170" fill="#15110f"/><g class="gl-lit"><rect width="240" height="170" fill="#cfc4a6"/>${fill('M0 60Q50 30 96 52T190 40T240 54V0H0z', '#ece4cc')}${fill('M0 104Q60 86 120 98T240 92V170H0z', '#8d8468')}${many(26, (i) => line(`M${i * 9.6 + 3} ${168 - (i % 4) * 4}q${(i % 3) - 1} -12 ${((i % 5) - 2) * 2} -${18 + (i % 4) * 5}`, i % 2 ? '#5e5846' : '#746c54', 2))}
  ${fill('M52 138q-8 -46 30 -46t30 46z', '#4b4436')}${fill('M76 92q0 -10 6 -10t6 10zM52 112q-20 -8 -14 -22l5 -2q0 14 12 14z', '#4b4436')}${line('M111 108q18 -4 16 12t-18 12', '#4b4436', 5)}${line('M64 104q4 -6 10 -7', '#a89e80', 3)}
  ${fill('M140 138q-10 -4 -8 -24q3 -22 24 -23q24 0 26 24q1 20 -9 23z', '#6a614c')}${many(13, (i) => line(`M${136 + i * 3.4} ${104 + ((i * 7) % 22)}l${(i % 3) - 1} 7`, '#8d8468', 2))}${fill('M140 98q-6 -10 2 -13l7 8zM170 94q4 -11 11 -7l-2 12z', '#6a614c')}<circle cx="150" cy="108" r="2.6" fill="#1d1812"/><circle cx="164" cy="108" r="2.6" fill="#1d1812"/><ellipse cx="172" cy="117" rx="4" ry="3" fill="#1d1812"/>
  ${many(7, (i) => `<ellipse cx="${188 + i * 9}" cy="${114 - i * 7}" rx="${9 + i * 4}" ry="${6 + i * 3}" fill="#f7f2e2" opacity="${(0.75 - i * 0.07).toFixed(2)}"/>`)}</g>
  <rect x="1.500" y="1.500" width="237" height="167" fill="none" stroke="#0b0908" stroke-width="3"/><path d="M0 0h60L0 90z" fill="#fff" opacity=".08"/>`)
const ART: Partial<Record<Piece['look'], string>> = {
  flower: svg('0 0 120 184', fern + '<path d="M30 118h54v9H30zM44 58h42v8H44z" fill="#f6efdc" opacity=".9"/>'),
  plate: PLATE,
  jar: svg('0 0 120 170', `<defs><clipPath id="gl-jar1867"><path d="M22 40Q10 48 10 64V146Q10 164 28 164H92Q110 164 110 146V64Q110 48 98 40z"/></clipPath></defs><path d="M22 40Q10 48 10 64V146Q10 164 28 164H92Q110 164 110 146V64Q110 48 98 40z" fill="#7f9aa0"/><g clip-path="url(#gl-jar1867)">${many(9, (i) => `<ellipse class="gl-fog" style="--l:-${i * 1.7}s" cx="${20 + ((i * 37) % 84)}" cy="${62 + ((i * 29) % 100)}" rx="${26 + (i % 3) * 9}" ry="${12 + (i % 4) * 4}" fill="${i % 2 ? '#fff' : '#e6eef0'}" opacity=".62"/>`)}</g><path d="M22 40Q10 48 10 64V146Q10 164 28 164H92Q110 164 110 146V64Q110 48 98 40z" fill="none" stroke="#e9f4f4" stroke-width="4"/>${fill('M26 14Q60 6 94 14V42H26z', '#a9713c')}${line('M28 24h64M28 32h64', '#7d4f26', 3)}${line('M22 70v62', '#fff', 5, 'opacity=".7"')}`),
  cathedral: svg('0 0 240 170', `<rect width="240" height="170" fill="#e9d6ac"/><rect x="8" y="8" width="224" height="154" fill="#b9d3d6"/>${fill('M8 132h224v30H8z', '#9c8d6c')}${fill('M66 150V78l12 -58 12 58v10h20V78l12 -58 12 58v10l46 6v56z', '#5a5348')}${fill('M176 94l-42 -22 0 22z', '#6d6557')}${many(8, (i) => fill(`M${70 + (i % 4) * 4.4 + (i > 3 ? 44 : 0)} 144v-${i % 2 ? 40 : 46}q1.500 -5 3 0v${i % 2 ? 40 : 46}z`, '#d9c48c'))}<circle cx="100" cy="106" r="8" fill="#d9c48c"/>${many(4, (i) => fill(`M${142 + i * 9} 144v-26q2 -6 5 0v26z`, '#d9c48c'))}${many(4, (i) => line(`M${36 + i * 48} 152v-9M${33 + i * 48} 152h7`, '#3a342b', 3))}`),
  book: svg('0 0 150 176', `${fill('M16 12H126L140 24V170H30L16 158z', '#f1e6c8')}${many(7, (i) => line(`M${128 + i * 1.700} ${26 + i}V${162 + i}`, '#c9b98c', 1))}${fill('M10 10Q10 4 18 4H122Q128 4 128 10V156H18Q10 156 10 162z', '#1f5a4c')}${fill('M10 162Q10 156 18 156H128V170H18Q10 170 10 162z', '#f1e6c8')}${line('M22 16H116V144H22z', '#d8a648', 2)}${line('M46 116L92 46M92 116L46 46M40 104l14 12M98 104l-14 12', '#d8a648', 4)}`),
  novel: svg('0 0 150 176', `${fill('M20 150Q6 158 14 170Q70 160 138 172Q146 160 134 150z', '#efe2be')}${many(5, (i) => line(`M18 ${156 + i * 3}q60 -9 118 ${i}`, '#c2ad7c', 1.300))}${fill('M14 24Q40 8 78 16T140 12Q132 80 138 152Q90 142 60 150T12 154Q20 90 14 24z', '#8a3040')}${line('M28 34Q70 22 126 28M28 134Q70 126 126 132', '#e3bd77', 3)}${line('M50 88q14 -16 28 0t28 0', '#e3bd77', 4)}${fill('M96 148l2 26 7 -8 7 8 -2 -26z', '#2f9d9a')}${many(6, (i) => `<ellipse cx="${36 + i * 17}" cy="${52 + ((i * 31) % 62)}" rx="${6 + (i % 3) * 3}" ry="${4 + (i % 2) * 3}" fill="#6f2231" opacity=".55"/>`)}`),
}
export function piece(p: Piece, L: Lang, story: string): string {
  const b = esc(p.body[L])
  const head = `<h3>${esc(p.head[L])}</h3>`
  if (p.look === 'telegram') return `<article class="it is-telegram"><h3><b>${T.wire[L]}</b>${esc(p.head[L])}</h3><p class="sr-only">${b}</p><p aria-hidden="true">${b.split(/(?<=STOP|PT) /).map((s) => `<span>${s}</span>`).join(' ')}</p></article>`
  if (p.look === 'journal') return `<article class="it is-journal">${head}${svg('0 0 112 124', DOODLE[story])}<p>${b}</p></article>`
  if (p.look === 'plate') return `<article class="it is-plate has-art">${ART.plate}<div>${head}<p class="gl-dark">${T.dark[L]}</p><p class="gl-seen" hidden>${b}</p></div></article>`
  const a = ART[p.look]
  return `<article class="it is-${p.look}${a ? ' has-art' : ''}">${a ?? ''}${a ? '<div>' : ''}${head}<p>${b}</p>${a ? '</div>' : ''}</article>`
}

// ------------------------------------------------ what he asks for
export const GIFT: Record<Gift, string> = {
  cane: svg('0 0 70 330', `${line('M24 324V60', '#2a1510', 11)}${line('M22 318V66', '#6b3a26', 3)}${fill('M18 312h12v14H18z', '#d8a648')}${line('M24 62Q22 18 44 16T60 40', '#d8a648', 13)}${line('M22 56Q22 22 42 20', '#f6dc9c', 3)}${line('M18 72h12', '#f0ca78', 5)}`),
  hat: svg('0 0 160 120', `<ellipse cx="80" cy="102" rx="76" ry="15" fill="#120d0c"/><ellipse cx="80" cy="98" rx="74" ry="13" fill="#2b211f"/>${fill('M36 98Q42 50 32 12Q80 -2 128 12Q118 50 124 98Q80 110 36 98z', '#1d1614')}${fill('M38 94Q40 80 39 74Q80 86 121 74Q120 80 122 94Q80 106 38 94z', '#a8322a')}<ellipse cx="80" cy="12" rx="48" ry="8" fill="#3a2d2a"/>${line('M48 24Q54 48 52 70', '#6d5a55', 6, 'opacity=".7"')}`),
  lens: svg('0 0 200 260', `${line('M136 146L176 236', '#3f1710', 22)}${line('M133 148L172 234', '#8a3a26', 8)}${line('M126 124L136 146', '#d8a648', 16)}<circle cx="88" cy="88" r="80" fill="#e9fffb" fill-opacity=".1" stroke="#a87626" stroke-width="13"/><circle cx="88" cy="88" r="81" fill="none" stroke="#f0ca78" stroke-width="5"/>${line('M34 74Q42 40 76 30', '#fff', 7, 'opacity=".75"')}`),
  rug: svg('0 0 130 190', `${fill('M4 10Q60 -4 126 8Q120 60 126 160Q96 172 66 164T8 168Q14 90 4 10z', '#2d5a78')}<g opacity=".75">${many(4, (i) => line(`M${20 + i * 30} 6Q${24 + i * 29} 90 ${22 + i * 30} 164`, i % 2 ? '#c8452e' : '#e9d6a0', i % 2 ? 9 : 4))}${many(5, (i) => line(`M6 ${26 + i * 32}Q66 ${16 + i * 32} 123 ${26 + i * 32}`, i % 2 ? '#e9d6a0' : '#c8452e', i % 2 ? 4 : 9))}</g>${many(12, (i) => line(`M${12 + i * 10} 165q-3 9 1 18`, '#e9d6a0', 3))}`),
  tea: svg('0 0 150 120', `<g class="gl-steam">${line('M58 34q-9 -9 0 -18t0 -16', '#fff', 5, 'opacity=".75"')}${line('M80 32q-9 -9 0 -18t0 -14', '#fff', 5, 'opacity=".75"')}</g><ellipse cx="70" cy="106" rx="66" ry="12" fill="#cfc0a2"/><ellipse cx="70" cy="102" rx="66" ry="12" fill="#fffaf0"/><ellipse cx="70" cy="101" rx="34" ry="6" fill="#d9cbb0"/>${line('M112 58q28 -6 24 16t-34 18', '#fffaf0', 9)}${fill('M24 46H116Q114 98 82 101H58Q26 98 24 46z', '#fffaf0')}<ellipse cx="70" cy="46" rx="46" ry="9" fill="#efe4cc"/><ellipse cx="70" cy="47" rx="40" ry="6.500" fill="#a4561f"/>${line('M30 64q10 10 20 0t20 0 20 0 20 0', '#2f8f8c', 4)}${line('M36 76q8 7 17 0t17 0 17 0 15 0', '#c8452e', 3)}`),
}
export const TRAY = svg('0 0 260 70', `<ellipse cx="130" cy="42" rx="126" ry="25" fill="#8d9599"/><ellipse cx="130" cy="36" rx="126" ry="25" fill="#e4e9ea"/><ellipse cx="130" cy="37" rx="104" ry="18" fill="#c5cdd0"/><path d="M40 32Q90 20 150 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`)

/** The chair from behind, as whoever is going to pull it sees it. */
export const chair = (L: Lang) => `${svg('0 0 320 430', `<ellipse cx="160" cy="408" rx="146" ry="20" fill="#2a0f08" opacity=".3"/>
  ${fill('M44 330l-10 80h20l14 -80zM276 330l10 80h-20l-14 -80z', '#4d1a12')}${fill('M94 340l-4 50h14l6 -50zM226 340l4 50h-14l-6 -50z', '#3a120c')}
  ${fill('M18 214Q-2 214 4 250Q10 316 30 346H290Q310 316 316 250Q322 214 302 214Q284 214 282 240H38Q36 214 18 214z', '#17493e')}
  ${fill('M52 350Q34 190 48 92Q58 16 160 14Q262 16 272 92Q286 190 268 350Q160 366 52 350z', '#1f6152')}
  ${fill('M70 334Q56 190 67 100Q76 36 160 34Q244 36 253 100Q264 190 250 334Q160 348 70 334z', '#26735f')}
  ${line('M52 350Q34 190 48 92Q58 16 160 14Q262 16 272 92Q286 190 268 350', '#7a2e1f', 9)}
  ${many(23, (i) => { const a = Math.PI * (1 + i / 22); return `<circle cx="${(160 + Math.cos(a) * 97).toFixed(1)}" cy="${(112 + Math.sin(a) * 82).toFixed(1)}" r="4" fill="#e3b45a"/>` })}
  ${many(6, (i) => `<circle cx="${110 + (i % 3) * 50}" cy="${250 + Math.floor(i / 3) * 46}" r="5" fill="#174c40"/>`)}
  ${fill('M30 340H290L284 362H36z', '#7a2e1f')}`)}<span class="gl-note">${T.note[L]}</span>`

// ------------------------------------------------ the room, seen from the door. 0,0 is the floor under the cabinet
export const ROOM = `<svg class="gl-wall" viewBox="-2400 -1250 4800 2050" aria-hidden="true"><defs>
  <pattern id="gl-wp1867" width="150" height="210" patternUnits="userSpaceOnUse"><g fill="none" stroke="#cda86c" stroke-width="5" stroke-linecap="round" opacity=".5"><path d="M75 208Q34 160 75 105Q116 50 75 2"/><path d="M58 164Q18 166 14 126Q44 122 60 146M92 62Q132 64 138 24Q106 20 90 44"/><path d="M96 118q30 6 36 34M54 88q-30 -4 -38 -32"/></g><g fill="#cda86c" opacity=".5"><circle cx="134" cy="160" r="8"/><circle cx="14" cy="48" r="8"/><circle cx="106" cy="190" r="5"/><circle cx="42" cy="16" r="5"/></g></pattern>
  <linearGradient id="gl-ray1867" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stop-color="#fff6d6" stop-opacity=".75"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></linearGradient></defs>
  <rect x="-2400" y="-2600" width="4800" height="2600" fill="#e4cb98"/><rect x="-2400" y="-2600" width="4800" height="2600" fill="url(#gl-wp1867)"/>
  <g class="gl-rail"><rect x="-2400" y="-1108" width="4800" height="22" fill="#8a3a26"/><rect x="-2400" y="-1086" width="4800" height="7" fill="#5c1f14"/></g>
  <rect x="-2400" y="-316" width="4800" height="316" fill="#7f3020"/><rect x="-2400" y="-332" width="4800" height="24" fill="#a34a33"/><rect x="-2400" y="-308" width="4800" height="6" fill="#571d13"/>
  ${many(20, (i) => `<rect x="${-2380 + i * 240}" y="-272" width="204" height="206" fill="#6e2619"/><rect x="${-2370 + i * 240}" y="-262" width="184" height="186" fill="#8a3825"/>`)}<rect x="-2400" y="-40" width="4800" height="40" fill="#5c1f14"/>
  <rect x="-2400" y="0" width="4800" height="800" fill="#b0683c"/>${many(33, (i) => line(`M${(i - 16) * 110} 0L${(i - 16) * 330} 800`, '#8c4b28', 5))}${many(7, (i) => line(`M-2400 ${10 + i * i * 14}h4800`, '#8c4b28', 2, 'opacity=".35"'))}
  <ellipse cx="0" cy="250" rx="1040" ry="232" fill="#143f4a"/><ellipse cx="0" cy="246" rx="1000" ry="216" fill="#1f6f78"/><ellipse cx="0" cy="246" rx="930" ry="196" fill="none" stroke="#f0dcae" stroke-width="14"/><ellipse cx="0" cy="246" rx="860" ry="176" fill="none" stroke="#e07a4a" stroke-width="8"/><ellipse cx="0" cy="246" rx="520" ry="96" fill="none" stroke="#f0dcae" stroke-width="8"/>
  <g transform="translate(-1090 -1010)"><rect x="-26" y="-26" width="402" height="722" fill="#f7edd4"/><rect width="350" height="670" fill="#fdf3c9"/><path d="M0 470Q90 400 180 450T350 420V670H0z" fill="#b9c98a"/><path d="M0 540Q120 480 350 530V670H0z" fill="#8fae6d"/><path d="M175 0V670M0 224H350M0 448H350" stroke="#f7edd4" stroke-width="16"/>
    <path d="M-70 -60H40Q60 300 -20 760H-90z" fill="#2c6a63"/><path d="M420 -60H310Q290 300 370 760H440z" fill="#2c6a63"/><path d="M-40 -40Q-20 340 -60 760M-6 -40Q14 340 -34 760M390 -40Q370 340 410 760M356 -40Q336 340 384 760" fill="none" stroke="#1e4f4a" stroke-width="7"/><rect x="-110" y="-84" width="570" height="30" rx="15" fill="#d8a648"/></g>
  <path d="M-1090 -1010H-740L390 0H-410z" fill="url(#gl-ray1867)" opacity=".55"/><path d="M-410 0H390L790 420H-70z" fill="#ffeeb8" opacity=".16"/>
  <g transform="translate(448 -789) scale(.68)"><path d="M-40 -96L0 -300L40 -96" fill="none" stroke="#5c1f14" stroke-width="4"/><ellipse rx="112" ry="142" fill="#8d6320"/><ellipse rx="106" ry="136" fill="#e0b25a"/><ellipse rx="84" ry="112" fill="#5c1f14"/><ellipse rx="79" ry="107" fill="#79cdc7"/><path d="M-70 40Q-40 -30 40 -26Q84 0 70 48Q40 104 0 106Q-46 102 -70 40z" fill="#f1dcb6"/>${flatSlug(0, 22, 136, 64, 0.6)}</g>
  <g transform="translate(560 -857.5) scale(.875)"><rect width="620" height="980" fill="#5c1f14"/><rect x="-14" y="-24" width="648" height="34" fill="#8a3a26"/>${many(5, (r) => `<rect x="26" y="${34 + r * 178}" width="568" height="158" fill="#34100a"/>${many(19, (i) => { const n = (i * 7 + r * 5) % 9; return n === 4 ? '' : `<rect x="${32 + i * 29.4}" y="${34 + r * 178 + 18 + n * 5}" width="${24 + (i % 3) * 2}" height="${140 - n * 5}" fill="${['#a34a33', '#e4cb98', '#1f6152', '#2d5a78', '#c98a3a', '#7d2340'][(i * i + r * 2 + i) % 6]}"/><rect x="${32 + i * 29.4}" y="${34 + r * 178 + 40 + n * 5}" width="${24 + (i % 3) * 2}" height="6" fill="#f0ca78" opacity=".7"/>` })}`)}</g>
  <g transform="translate(-404 0)"><rect x="-8" y="-322" width="16" height="300" fill="#4d1a12"/><path d="M-52 0Q-40 -34 0 -38Q40 -34 52 0z" fill="#4d1a12"/><ellipse cy="-330" rx="112" ry="17" fill="#5c1f14"/><ellipse cy="-338" rx="112" ry="17" fill="#a34a33"/></g>
</svg>`
