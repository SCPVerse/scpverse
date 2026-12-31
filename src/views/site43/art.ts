// S24. Drawings of the Site-43 cutaway. All ours, drawn in code. Each cell is 480 by 260, floor at 236.
const K = '#2b1713'
const rect = (x: number, y: number, w: number, h: number, f: string, r = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${r ? ` rx="${r}"` : ''} ${more}/>`
const circ = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`
const path = (d: string, f = 'none', s = '', w = 0, more = '') => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''} ${more}/>`
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')

/** A person standing on y, h tall. `t`: where the arm points. */
export function who(x: number, y: number, h: number, coat: string, skin = '#c98a62', hair = K, arm = 0, cls = ''): string {
  const u = h / 100
  return `<g class="who ${cls}" transform="translate(${x} ${y}) scale(${u})">
    ${path('M-10 0V-34M10 0V-34', 'none', K, 13)}${path('M-19 -30L-15 -74Q0 -84 15 -74L19 -30Z', coat)}
    ${path(arm > 0 ? 'M13 -69L36 -56' : arm < 0 ? 'M-13 -69L-36 -56' : 'M14 -69L22 -44', 'none', coat, 9)}${path(arm > 0 ? 'M-14 -69L-21 -44' : arm < 0 ? 'M14 -69L21 -44' : 'M-14 -69L-22 -44', 'none', coat, 9)}
    ${rect(-4, -84, 8, 10, skin)}${circ(0, -92, 11, skin)}${path('M-12 -92Q-12 -106 0 -106Q12 -106 12 -92Q6 -99 -12 -92Z', hair)}</g>`
}
const base = (wall: string, floor: string, dado = '') => rect(0, 0, 480, 260, wall) + (dado ? rect(0, 150, 480, 90, dado) : '') + rect(0, 236, 480, 24, floor)
const lamp = (x: number, c = '#fff3c4') => rect(x - 2, 0, 4, 22, K) + path(`M${x - 24} 38L${x - 12} 20H${x + 12}L${x + 24} 38Z`, K) + path(`M${x - 22} 38H${x + 22}L${x + 70} 236H${x - 70}Z`, c, '', 0, 'opacity="0.28"')

export const ROOM: Record<string, () => string> = {
  // history: shelves of paper, a ladder
  archive: () => base('#f2b632', '#a4551f') + many(3, (r) => rect(16, 24 + r * 68, 300, 7, K) + many(23, (i) => { const h = 34 + ((i * 7 + r * 5) % 5) * 4; return rect(20 + i * 12.8, 24 + r * 68 - h + (r ? 0 : 0) + 0, 10.5, h, ['#c43c2c', '#fff0dc', '#1f6f74', '#e88a9a', '#7a3a22'][(i * 3 + r) % 5]) })).replace(/y="-\d+"/g, 'y="0"')
    + path('M250 236L286 30M282 236L318 30M256 200H288M262 166H294M268 132H300M274 98H306M280 64H312', 'none', K, 5) + who(296, 132, 74, '#fff0dc', '#8a5236', '#5a2b1e', -1) + rect(352, 176, 116, 9, K) + rect(362, 185, 7, 51, K) + rect(452, 185, 7, 51, K) + rect(372, 164, 44, 12, '#fff0dc') + rect(376, 154, 44, 10, '#c43c2c') + lamp(420) + who(440, 236, 88, '#1f6f74', '#e0ac84', '#c9c0b4', -1),
  // memetics: a wall with a sign nobody should look at straight
  memetic: () => base('#e88a9a', '#8a2f44') + rect(150, 30, 180, 130, '#fff0dc') + many(6, (i) => circ(240, 95, 58 - i * 10, i % 2 ? '#fff0dc' : '#c43c2c')) + rect(142, 22, 196, 146, 'none', 0, `stroke="${K}" stroke-width="7"`) + who(90, 236, 104, '#fff0dc', '#e0ac84', '#c43c2c', 1) + many(3, (i) => who(300 + i * 58, 236, 92, ['#1f6f74', '#f2b632', '#5a2b1e'][i], ['#8a5236', '#e0ac84', '#c98a62'][i], K, 0) + rect(290 + i * 58, 146, 20, 8, K)),
  // ghost measurers
  ghost: () => base('#1f6f74', '#123f44') + path('M300 236Q296 110 346 96Q398 108 392 236Q376 214 362 232Q346 214 332 232Q316 216 300 236Z', '#e8fff6', '', 0, 'class="gh" opacity="0.82"') + circ(332, 138, 6, '#123f44') + circ(362, 138, 6, '#123f44') + path('M270 236V60M264 60H276M264 96H276M264 132H276M264 168H276M264 204H276', 'none', '#f2b632', 5) + who(210, 236, 100, '#f28a4b', '#e0ac84', '#5a2b1e', 1) + path('M112 236L130 168L148 236M130 168V236', 'none', K, 5) + rect(108, 138, 46, 32, K, 3) + circ(160, 154, 10, '#c43c2c') + who(70, 236, 96, '#fff0dc', '#8a5236', K, 1),
  // canteen
  canteen: () => base('#bfe3c8', '#3f8a6b', '#8fcaa4') + lamp(120) + lamp(330) + rect(40, 186, 190, 9, '#c43c2c') + rect(70, 195, 8, 41, K) + rect(192, 195, 8, 41, K) + rect(276, 186, 190, 9, '#c43c2c') + rect(306, 195, 8, 41, K) + rect(428, 195, 8, 41, K) + who(66, 232, 84, '#1f6f74', '#8a5236', K, 1) + who(204, 232, 84, '#f2b632', '#e0ac84', '#5a2b1e', -1) + who(300, 232, 84, '#fff0dc', '#c98a62', K, 1) + who(442, 232, 84, '#e88a9a', '#e0ac84', '#c9c0b4', -1) + circ(110, 180, 10, '#fff0dc') + circ(158, 180, 10, '#fff0dc') + rect(342, 164, 14, 22, '#fff0dc', 2) + rect(388, 170, 24, 16, '#f2b632', 3) + path('M348 158Q344 150 350 144', 'none', '#fff0dc', 4),
  // the train bay
  train: () => base('#c9c0b4', '#5b5049') + many(9, (i) => rect(i * 56, 0, 6, 236, '#b0a598')) + rect(0, 230, 480, 7, K) + rect(26, 110, 220, 96, '#c43c2c', 6) + path('M246 206V136L286 150V206Z', '#c43c2c') + rect(40, 126, 46, 34, '#ffe9a8', 3) + rect(100, 122, 132, 10, '#fff0dc') + rect(26, 176, 260, 10, '#fff0dc') + many(5, (i) => circ(56 + i * 50, 216, 15, K) + circ(56 + i * 50, 216, 5, '#c9c0b4')) + circ(282, 172, 7, '#ffe9a8') + rect(340, 120, 128, 84, '#1f6f74', 3) + many(4, (i) => rect(350 + i * 30, 132, 20, 60, '#17565a')) + circ(366, 216, 13, K) + circ(442, 216, 13, K) + path('M290 214H304M322 214H336', 'none', K, 6) + who(312, 230, 78, '#f2b632', '#8a5236', '#f2b632', -1),
  // stickers, vinyl, tapes: the cupboard of small things
  small: () => base('#f28a4b', '#7a3a22') + rect(24, 40, 130, 196, K, 4) + rect(34, 50, 110, 176, '#6b5a50', 3) + circ(118, 138, 17, '#c9c0b4') + path('M118 124V152M104 138H132', 'none', K, 4) + rect(52, 78, 44, 60, '#fff0dc') + rect(58, 86, 32, 8, '#c43c2c') + `<text x="74" y="122" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="24" fill="${K}">18</text>` + who(200, 236, 98, '#fff0dc', '#c98a62', K, -1),
  vinyl: () => base('#5a2b6b', '#331640') + rect(110, 176, 250, 60, '#f2b632', 4) + rect(118, 184, 234, 44, '#c98a1f') + circ(220, 128, 84, K, 'class="sp-v"') + many(5, (i) => circ(220, 128, 76 - i * 9, 'none', 'stroke="#4a322b" stroke-width="2"')) + circ(220, 128, 25, '#e88a9a') + circ(220, 128, 4, K) + path('M220 108Q236 112 238 128', 'none', '#fff0dc', 3) + path('M346 60L330 130L276 150', 'none', '#fff0dc', 7) + who(414, 236, 100, '#fff0dc', '#8a5236', K, -1),
  tapes: () => base('#1d4f73', '#0f2c42') + many(2, (r) => rect(20, 96 + r * 78, 220, 7, '#fff0dc') + many(4, (i) => rect(28 + i * 52, 64 + r * 78, 46, 32, K, 3) + rect(36 + i * 52, 71 + r * 78, 30, 9, ['#fff0dc', '#e88a9a', '#f2b632', '#bfe3c8'][(i + r) % 4]))) + rect(290, 104, 150, 106, K, 10) + rect(302, 114, 126, 84, '#bfe3c8', 12) + path('M302 180Q340 160 365 178T428 172V198H302Z', '#8fcaa4') + who(364, 196, 66, '#e88a9a', '#e0ac84', '#c43c2c', 1) + rect(272, 210, 190, 8, '#fff0dc') + rect(290, 218, 8, 18, '#fff0dc') + rect(436, 218, 8, 18, '#fff0dc'),
  // 34 doors
  doors: () => base('#d8d2c4', '#6b5a50') + many(2, (r) => many(8, (i) => rect(14 + i * 58, 26 + r * 106, 46, 88, ['#1f6f74', '#1f6f74', '#c43c2c', '#1f6f74'][(i * 3 + r) % 4], 3) + rect(22 + i * 58, 36 + r * 106, 30, 13, '#ffe9a8', 2) + circ(51 + i * 58, 74 + r * 106, 3.5, '#fff0dc'))) + rect(0, 118, 480, 8, '#8d8172') + path('M0 236H480', 'none', K, 4) + who(236, 236, 78, K, '#c98a62', K, 1) + who(448, 118, 74, K, '#8a5236', K, -1),
  // occultism: a drawing on the floor, everyone in lab coats
  occult: () => base('#4a1f3d', '#2d1024') + `<ellipse cx="240" cy="222" rx="150" ry="20" fill="none" stroke="#f28ab0" stroke-width="4"/>` + path('M98 220L380 214L170 238L240 202L312 238Z', 'none', '#f28ab0', 3) + path('M240 216Q214 170 240 130Q222 96 244 62Q266 96 252 128Q276 170 240 216Z', '#f28ab0', '', 0, 'class="fla"') + path('M240 210Q228 176 242 146Q256 176 240 210Z', '#ffe9a8', '', 0, 'class="fla"') + who(76, 236, 104, '#fff0dc', '#8a5236', K, 1) + who(404, 236, 104, '#fff0dc', '#e0ac84', '#c43c2c', -1) + rect(424, 60, 40, 54, '#fff0dc') + path('M432 74H456M432 86H456M432 98H448', 'none', K, 3),
  // AAF-D: the technician and the one in the glass
  mirror: () => base('#8fb8b0', '#3c5f5a') + many(3, (i) => rect(20 + i * 74, 40, 58, 196, '#5d8a82', 26) + rect(28 + i * 74, 88 + i * 16, 42, 140 - i * 16, ['#e05aa0', '#f2b632', '#9adbe0'][i], 18)) + path('M49 40V14H480M123 40V14M197 40V14', 'none', '#5d8a82', 12) + rect(262, 40, 118, 172, K, 4) + rect(270, 48, 102, 156, '#cfe9e6', 2) + path('M276 90L316 50M276 120L346 50', 'none', '#fff', 5, 'opacity="0.7"') + `<g class="dg"><path d="M296 204Q294 126 320 120Q348 126 346 204Z" fill="#7b7f80"/><path d="M304 100Q302 74 321 74Q340 74 338 100Q336 122 321 122Q306 122 304 100Z" fill="#7b7f80"/><path d="M311 92L317 96M326 96L332 91M311 108Q321 116 333 106" fill="none" stroke="#3b3e40" stroke-width="4" stroke-linecap="round"/></g>` + who(422, 236, 100, '#f28a4b', '#e0ac84', '#8a7a6a', -1) + path('M392 236L402 160', 'none', K, 5) + path('M380 236H404', 'none', '#fff0dc', 10),
  // 8 September: the calendar, all alarms at once
  breach: () => base('#c43c2c', '#6b1a14') + rect(168, 34, 144, 152, '#fff0dc', 4) + rect(168, 34, 144, 34, K, 4) + `<text x="240" y="160" text-anchor="middle" font-family="Archivo" font-weight="850" font-size="104" fill="#c43c2c">8</text>` + many(6, (i) => circ(192 + i * 19, 51, 4, '#fff0dc')) + path('M0 206Q60 186 110 210T240 204T370 212T480 200V236H0Z', '#e05aa0', '', 0, 'class="sl"') + circ(60, 60, 20, '#ffe9a8', 'class="al"') + circ(420, 60, 20, '#ffe9a8', 'class="al"') + path('M36 60H18M60 34V18M84 60H102M396 60H378M420 34V18M444 60H462', 'none', '#ffe9a8', 5) + who(94, 214, 82, K, '#c98a62', K, -1) + who(392, 214, 82, K, '#8a5236', K, 1),
  // the incinerator with a window: Ilse Reynders reads inside
  window: () => base('#7a4a2e', '#3c2115') + many(6, (r) => many(9, (i) => rect(i * 58 - (r % 2) * 28, r * 40, 54, 36, '#8a5636'))) + circ(200, 128, 96, K) + circ(200, 128, 82, '#ffd9a0') + many(8, (i) => circ(200 + 89 * Math.cos((i * Math.PI) / 4), 128 + 89 * Math.sin((i * Math.PI) / 4), 5, '#c9c0b4')) + `<clipPath id="wd"><circle cx="200" cy="128" r="82"/></clipPath><g clip-path="url(#wd)">${rect(110, 176, 180, 50, '#e0a860')}${who(196, 214, 122, '#1d4f73', '#f0c8a4', '#5a2b1e', 0)}${rect(172, 144, 26, 34, '#c43c2c')}${rect(200, 144, 26, 34, '#c43c2c')}${path('M199 144V178', 'none', '#fff0dc', 3)}</g>` + path('M144 92L186 60', 'none', '#fff', 7, 'opacity="0.6"') + who(390, 236, 102, '#fff0dc', '#8a5236', K, -1) + rect(330, 160, 24, 32, '#1f6f74'),
}

/** Park, water company and shore; the lake opens to the right. 1440 by 460. */
export const surface = () => `<svg viewBox="0 0 1440 460" preserveAspectRatio="xMinYMax slice" aria-hidden="true">
  ${circ(1080, 230, 92, '#fff3d6')}
  ${path('M0 330Q220 286 470 318T900 330L900 460H0Z', '#c9885f')}
  ${many(16, (i) => { const x = 372 + i * 38 + ((i * 17) % 19), h = 120 + ((i * 53) % 70), y = 372 - i * 0.5; return rect(x - 4, y - 20, 8, 34, K) + path(`M${x} ${y - h}L${x + 30} ${y - h * 0.5}H${x + 14}L${x + 38} ${y - 14}H${x - 38}L${x - 14} ${y - h * 0.5}H${x - 30}Z`, i % 3 ? '#1f5a48' : '#2f7a58') })}
  ${path('M0 364Q300 348 640 362T980 420L1010 460H0Z', '#5e9a5a')}${path('M860 386Q950 398 1010 460H900Z', '#f6d79a')}
  ${path('M960 424H1440V460H990Z', '#0b6e75')}${path('M1000 430H1100M1160 440H1290M1330 430H1420', 'none', '#7cc9c4', 4)}
</svg>`

export const plant = (sign: string) => `<svg class="s43-plant" viewBox="0 0 300 330" aria-hidden="true">
  ${path('M214 330L226 150M286 330L274 150M220 240H280M222 200L276 290M278 200L224 290', 'none', K, 6)}${rect(208, 70, 84, 84, '#c43c2c', 10)}${path('M204 74Q250 34 296 74Z', '#8a2318')}${rect(208, 104, 84, 12, '#fff0dc')}
  ${rect(10, 210, 186, 120, '#fff0dc')}${path('M0 214L103 158L206 214Z', '#8a2318')}${rect(74, 252, 58, 78, K)}${rect(80, 258, 46, 72, '#4a322b')}${rect(24, 246, 34, 34, '#7cc9c4')}${rect(148, 246, 34, 34, '#7cc9c4')}
  ${rect(18, 216, 170, 24, '#0b6e75')}<text x="103" y="233" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="15" fill="#fff0dc">${sign}</text></svg>`

/** The bed of the lake, and what lives on it: feline, horned, scaled, with a copper tail. 1440 by 760. */
export const lake = () => `<svg viewBox="0 0 1440 760" preserveAspectRatio="xMaxYMin slice" aria-hidden="true">
  <defs><linearGradient id="lk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b6e75"/><stop offset="1" stop-color="#062f3b"/></linearGradient></defs>
  ${path('M990 0Q900 60 860 170Q800 330 640 420Q560 480 620 560Q760 650 1000 640Q1240 620 1440 660V0Z', 'url(#lk)')}
  ${path('M1040 0L960 300M1180 0L1130 380M1330 0L1330 300', 'none', '#7cc9c4', 26, 'opacity="0.13"')}
  <g class="pan"><path class="pan-t" d="M842 470Q770 452 748 494Q730 534 776 540Q812 540 804 508" fill="none" stroke="#e07a3a" stroke-width="15" stroke-linecap="round"/>
    ${path('M836 486Q820 440 878 428Q960 404 1040 424Q1070 388 1116 392Q1160 398 1170 432Q1166 462 1126 470Q1096 486 1060 484Q1020 510 960 502Q880 508 836 486Z', '#031c26')}
    ${path('M880 494Q852 530 872 562M930 502Q914 538 938 566M1030 494Q1050 530 1034 562M1070 484Q1096 516 1084 548', 'none', '#031c26', 24)}
    ${path('M1108 396Q1096 350 1130 334Q1118 366 1134 392M1146 398Q1154 356 1188 352Q1168 376 1164 408', '#031c26')}
    ${many(9, (i) => path(`M${880 + i * 18} ${428 - Math.sin(i / 3) * 10}l8 -22l10 20Z`, '#031c26'))}${many(14, (i) => path(`M${880 + (i % 7) * 26 + (i > 6 ? 12 : 0)} ${452 + (i > 6 ? 18 : 0)}q9 12 18 0`, 'none', '#0e4a58', 3))}
    ${circ(1142, 426, 7, '#ffd34d', 'class="pan-e"')}${path('M1166 442L1190 436M1164 450L1188 456', 'none', '#0e4a58', 3)}</g>
    ${many(7, (i) => path(`M${860 + i * 88} ${646 - (i % 3) * 6}q-12 -40 4 -70q14 36 2 70`, '#1f6f5a'))}
</svg>`

/** The part with nothing in it. 1440 by 900. */
export const rock = () => `<svg viewBox="0 0 1440 900" preserveAspectRatio="none" aria-hidden="true">
  ${['#a4532c', '#94482a', '#7f3b25', '#6f3322', '#5a281d', '#481f19'].map((c, i) => path(`M0 ${i * 150}Q${300 + i * 40} ${i * 150 - 50 + (i % 2) * 90} 720 ${i * 150 + 10}T1440 ${i * 150 - 10}V900H0Z`, i ? c : c)).join('')}
  ${many(40, (i) => { const x = (i * 367) % 1400, y = 60 + ((i * 211) % 800); return path(`M${x} ${y}l${18 + (i % 4) * 9} ${-6 + (i % 5) * 3}`, 'none', i % 2 ? '#c27a4c' : '#3a1a15', 5, 'opacity="0.5"') })}
</svg>`

/** AAF-W: nobody knows where it ends. 1440 by 900. */
export const cavern = () => `<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  ${rect(0, 0, 1440, 900, '#1d0c10')}${path('M60 120Q260 20 520 90T980 70T1400 160Q1450 420 1360 700Q1100 880 720 840T90 740Q0 420 60 120Z', '#5a1f2b')}${path('M180 200Q420 110 700 170T1240 210Q1330 420 1230 640Q940 790 640 750T210 650Q120 420 180 200Z', '#8a2f36')}
  ${many(7, (i) => { const x = 250 + i * 150, h = 130 + ((i * 71) % 130), y = 700 - ((i * 37) % 40); return rect(x, y - h, 84, h, i % 2 ? '#d9573a' : '#f2923a', 40) + rect(x + 14, y - h + 26, 12, h - 60, '#ffd08a', 6) + rect(x + 34, y - h - 60, 16, 64, '#7a2a24') })}
  <g class="grow">${['M120 300H420V240H760V310H1080V230H1330', 'M160 470H340V400H620V480H900V390H1290', 'M210 800H560V640M700 800V560H1000V800H1260', 'M480 90V240M1080 90V310M900 480V640'].map((d) => path(d, 'none', '#ffb36b', 13, 'pathLength="1"')).join('')}</g>
  ${who(716, 702, 62, '#fff0dc', '#e0ac84', '#e8e2da', 1)}</svg>`
