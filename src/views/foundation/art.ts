// The drawings of "What the Foundation is" (TE3, 30/12/2026): the room behind the window of the gatehouse, with its shelves of
// boxes; the three classes as three rooms at the end of a day; everybody with their own version of the same number; and the
// three ways out. Kit of the Site and of the gatehouse (gatehouse.ts).
import { standing } from '../../ui/intern'
import { plate } from '../../ui/place-signs'
import type { Lang } from '../../i18n'
import { boards, crateBox, hang, sunbeam, windowPane } from '../../ui/gatehouse'
import { cellArt, doorArt } from '../first/art'
import { at, C, clock, dk, E, many, man, mug, P, paper, plant, R, S } from '../rooms/art'

/** The room: 1440 by 700, the writing on the left, the shelves on the right. */
export const roomArt = () => {
  const F = 610, sx = 1022, sw = 386, rows = [214, 352, 490]
  const post = (x: number) => R(x, 78, 15, F - 78, '#8a5228') + R(x, 78, 4, F - 78, '#b87a45') + R(x + 11, 78, 4, F - 78, '#6b3c1c')
  const board = (y: number) => R(sx - 8, y, sw + 16, 13, '#a8683a') + R(sx - 8, y, sw + 16, 4, '#cf935c') + R(sx, y + 13, sw, 12, '#2b160c', 0, 'opacity=".28"')
  const eyes = (x: number, y: number) => R(x, y, 46, 17, '#24120a', 3) + `<g class="fnd-e">${C(x + 14, y + 8.500, 3.600, '#fff')}${C(x + 31, y + 8.500, 3.600, '#fff')}</g>`
  return `<svg class="fnd-room" viewBox="0 0 1440 700" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${boards(-1200, 2700, -500, F, 760)}${sunbeam(690, F)}
    ${R(sx, 78, sw, F - 90, '#6b3c1c')}${R(sx, 78, sw, F - 90, '#2b160c', 0, 'opacity=".25"')}${many(6, (i) => R(sx + 80 * i + 40, 78, 2, F - 90, '#4e2a12'))}${R(sx - 14, 62, sw + 28, 18, '#a8683a', 2)}${R(sx - 14, 62, sw + 28, 5, '#cf935c')}
    ${crateBox(1040, 62, 84, 40, '#c98d4e', { mark: 24 })}${at(1186, 62, `<g transform="scale(1.700)">${plant(0, 0)}</g>`)}${crateBox(1318, 62, 66, 50, '#b87a42')}
    ${rows.map(board).join('')}
    ${crateBox(1044, 214, 66, 72, '#b87a42')}${crateBox(1132, 214, 112, 92, '#a96a36', { mark: 36 })}${crateBox(1276, 214, 92, 66, '#c98d4e', { mark: 26 })}${crateBox(1284, 148, 56, 34, '#dba05c', { label: false })}
    ${crateBox(1042, 352, 122, 96, '#d29a58', { label: false })}${eyes(1078, 292)}${plate('euclid', 1064, 334, 14)}${crateBox(1196, 352, 76, 62, '#b87a42')}${R(1338, 288, 18, 64, '#5a6a9a', 2)}${R(1358, 282, 16, 70, '#c43c2c', 2)}${R(1376, 294, 14, 58, '#2f7f77', 2)}${many(3, (i) => R(1341 + i * 19, 306, 11, 10, '#fff3da'))}
    ${crateBox(1046, 490, 74, 66, '#b87a42', { mark: 24 })}${crateBox(1146, 490, 112, 90, '#c98d4e')}${plate('keter', 1230, 464, 17)}${S('M1146 432h112M1202 400v90', '#5d747c', 7)}${C(1202, 432, 10, '#8d9fa5')}${at(1276, 490, `<g transform="scale(2.300)">${mug(0, 0, '#c43c2c')}</g>`)}${clock(1378, 464, 22)}
    ${crateBox(1044, 606, 104, 76, '#a96a36')}${plate('safe', 1128, 578, 15)}${crateBox(1180, 606, 82, 62, '#c98d4e', { mark: 28 })}${paper(1306, 582, 44, 22, -4)}${paper(1302, 576, 44, 22, 3)}
    ${post(sx - 8)}${post(sx + sw - 7)}
    ${S(`M1318 ${F + 8}L1252 84M1386 ${F + 8}L1310 84`, '#c98d4e', 9)}${S(`M1322 ${F + 8}L1256 84M1390 ${F + 8}L1314 84`, '#8a5228', 3)}${many(8, (i) => S(`M${1262 + i * 8} ${128 + i * 62}h62`, '#c98d4e', 8) + S(`M${1262 + i * 8} ${131 + i * 62}h62`, '#8a5228', 2.500))}
    ${windowPane(826, 112, 164, 132)}
    ${R(-1200, -500, 2700, 1260, '#160b16', 0, 'class="gh-nt"')}
    ${hang(1150, 54, F, '#1f6d78')}
    ${E(918, F + 22, 92, 12, '#0d0806', 'opacity=".3"')}${standing(918, F + 22, 344)}
    ${E(1068, F + 44, 54, 8, '#0d0806', 'opacity=".28"')}${crateBox(1030, F + 42, 76, 58, '#b87a42')}${at(1050, F - 16, `<g transform="rotate(-4)">${R(0, -12, 46, 12, '#c43c2c')}${R(4, -22, 40, 10, '#2f7f77')}${R(2, -31, 44, 9, '#f0b83a')}</g>`)}</svg>`
}

/* ---- the three classes, at the end of a day ---- */
const W = 380, H = 270, F = 226
const cell = (wall: string, body: string) => `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${R(0, 0, W, H, wall)}${R(0, F, W, H - F, dk(wall, 0.45))}${R(0, F - 8, W, 8, dk(wall, 0.28))}${many(3, (i) => R(90 + i * 100, 0, 3, F - 8, dk(wall, 0.1)))}${body}</svg>`
export const classArt = [
  // locked, lights off, home
  cell('#4f8a78', `${P(`M284 34h72v${F - 34}h-72z`, '#2a1810')}${P(`M292 42h56v${F - 42}h-56z`, '#f6c987')}${P('M292 120q20-16 56-8v114h-56z', '#e39a68')}${C(326, 82, 11, '#fff1c9')}${P(`M292 ${F}h56l-60 44H150z`, '#ffe9a8', '', 0, 'opacity=".3"')}${R(262, 116, 13, 20, '#fff3da', 2)}${R(266, 126, 5, 8, '#8a7a5c', 1)}
    ${E(118, F + 12, 80, 9, '#0d0806', 'opacity=".3"')}${crateBox(54, F + 10, 116, 92, '#c98d4e', { label: false })}${S(`M54 ${F - 36}h116`, '#8d9fa5', 10)}${R(98, F - 46, 28, 30, '#e6b23e', 4)}${S(`M104 ${F - 46}v-8q0-8 8-8t8 8v8`, '#8d9fa5', 5)}${C(112, F - 33, 4, '#5b3518')}${plate('safe', 146, F - 8, 17)}
    ${man(314, F + 4, { coat: '#c8703c', h: 128, s: 1, hr: 0, a: 22, b: 118, hold: '' })}${R(290, F - 40, 24, 18, '#5b3018', 3)}`),
  // locked, and the ear against the side of the box
  cell('#8a7ab0', `${S('M196 0v30', '#1d1512', 3)}${P('M170 44q4-16 26-16t26 16z', '#33454c')}${P(`M176 44L70 ${F}h252L216 44z`, '#fff6cf', '', 0, 'opacity=".18"')}${E(196, 44, 20, 4, '#fff6cf')}
    ${E(150, F + 12, 92, 10, '#0d0806', 'opacity=".3"')}${crateBox(74, F + 10, 134, 112, '#c98d4e', { label: false })}${S(`M74 ${F - 70}h134`, '#8d9fa5', 8)}${R(96, F - 56, 76, 28, '#24120a', 4)}<g class="fnd-e">${C(120, F - 42, 5, '#fff')}${C(146, F - 42, 5, '#fff')}</g>${plate('euclid', 178, F - 10, 17)}${S('M58 128l-14-10M56 150H38M60 172l-14 8', '#fff3da', 4)}
    ${man(272, F + 8, { f: -1, coat: '#fdfbf2', open: '#c8321e', h: 146, s: 3, hr: 1, hair: 'bun', a: 62, b: 104, hold: '' })}${paper(302, F - 26, 26, 34, 8)}${P('M262 40q0-20 18-20t18 18q0 12-14 18v10M284 78v2', 'none', '#fff3da', 7)}`),
  // locked, and out
  cell('#b4584a', `${C(342, 32, 9, '#ffd27a')}${C(342, 32, 22, '#ffd27a', 'opacity=".3" class="fnd-e"')}${P(`M342 32L170 ${F}H20z`, '#ffd27a', '', 0, 'opacity=".14"')}
    ${E(150, F + 12, 96, 10, '#0d0806', 'opacity=".3"')}${P(`M84 ${F - 62}q-34-60 6-92 30-24 48 4 16-34 50-20 36 18 18 60-10 26-20 52z`, '#5d2b7a')}${P(`M170 ${F - 62}q34-40 12-86 28 8 30 34-2 24-22 52z`, '#43205a')}<g class="fnd-k">${C(118, 92, 9, '#fff')}${C(150, 84, 11, '#fff')}${C(180, 96, 7, '#fff')}${C(121, 94, 4, '#17110d')}${C(154, 87, 5, '#17110d')}${C(182, 98, 3, '#17110d')}</g>${P('M110 118q34 24 78 2-8 30-42 28-28-2-36-30z', '#1d0c28')}${P('M120 124l7 12 7-9zM146 129l7 12 7-12zM170 126l5 9 6-13z', '#fff3da')}
    ${crateBox(84, F + 10, 118, 74, '#c98d4e', { label: false })}${P(`M84 ${F - 64}l18-14 10 16 16-20 14 18 20-14 12 16 28-10v12H84z`, '#5b3018')}${S(`M84 ${F - 24}h40l8 10M170 ${F - 30}l32 6`, '#8d9fa5', 8)}${plate('keter', 178, F - 4, 15)}${at(226, F + 12, `<g transform="rotate(16)">${R(-6, -8, 86, 12, '#dba05c')}${R(-6, 2, 86, 4, '#9a5f2e')}</g>`)}
    ${P(`M88 ${F - 60}q-40 6-50 40-6 24-26 26 10 12 28 2 18-12 20-34 10-16 32-16z`, '#5d2b7a')}${C(34, F - 16, 3, '#8a4fae')}${C(44, F - 30, 3.500, '#8a4fae')}
    ${man(306, F + 10, { coat: '#fdfbf2', open: '#2f7f77', h: 140, s: 0, hr: 2, a: 150, b: 128, hold: '' })}${paper(262, 92, 20, 26, -20)}${paper(340, 108, 18, 24, 24)}${S('M276 60l-8-14M296 54v-16M316 58l8-14', '#fff3da', 4)}`),
]

/* ---- the same number, three stories ---- */
export const versionsArt = () => {
  const F = 392
  const sheet = (x: number, y: number, r: number, c: string, d: string) => at(x, y, `<g transform="rotate(${r})">${R(-60, -80, 124, 168, '#2b160c', 1, 'opacity=".25"')}${R(-64, -86, 124, 168, c, 1)}${P('M60 60v22H38z', '#d9c49a')}<text x="-2" y="-56" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="22" fill="#24140f">SCP-001</text>${R(-48, -44, 92, 4, '#a08a62')}${R(-48, -35, 66, 4, '#c9b48c')}${d}${C(-2, -86, 7, '#c8321e')}${C(-4, -88, 2.500, '#ff9a80')}</g>`)
  const board = R(24, 22, 572, 262, '#6d3d22', 4) + R(24, 22, 572, 5, '#a8683a') + R(38, 36, 544, 234, '#c9905a') + many(60, (i) => C(46 + ((i * 97) % 528), 44 + ((i * 53) % 218), 1.500 + (i % 3) * 0.6, i % 2 ? '#a8703f' : '#e0ae78'))
  return `<svg viewBox="0 0 620 440" aria-hidden="true">${R(0, 0, 620, 440, '#c8705a')}${many(7, (i) => R(i * 96, 0, 3, F, '#b8604c'))}${R(0, F, 620, 48, '#6b3226')}${R(0, F - 10, 620, 10, '#8f4636')}${board}
    ${sheet(134, 158, -5, '#fff3da', C(-2, 24, 25, '#f0a030') + many(8, (i) => { const a = (i * Math.PI) / 4; return S(`M${(-2 + Math.cos(a) * 32).toFixed(1)} ${(24 + Math.sin(a) * 32).toFixed(1)}L${(-2 + Math.cos(a) * 41).toFixed(1)} ${(24 + Math.sin(a) * 41).toFixed(1)}`, '#f0a030', 5) }) + P('M12 4a25 25 0 0 1-22 44 32 32 0 0 0 22-44z', '#d07a18'))}
    ${sheet(312, 150, 2, '#ffe7bd', P('M-34 60V14L-2-16l32 30v46z', '#2f7285') + P('M12-3l18 17v46H12z', '#1f5264') + P('M-40 18L-2-20l38 38-6 6L-2-7l-32 31z', '#c8321e') + R(-14, 28, 20, 32, '#ffe9a8') + C(2, 45, 2, '#5b3518'))}
    ${sheet(490, 158, 6, '#fff3da', P('M-44 24q42-44 84 0-42 44-84 0z', '#fffdf6', '#24140f', 4) + C(-2, 24, 17, '#7a4fa0') + C(-2, 24, 8, '#17110d') + C(3, 19, 3, '#fff'))}${S('M134 72Q222 104 312 64 402 104 492 72', '#c8321e', 2.500)}
    ${man(88, F + 20, { coat: '#f0b53a', h: 170, s: 1, hr: 3, a: 146, b: 60 })}${man(214, F + 32, { coat: '#2f7f77', h: 176, s: 0, hr: 2, hair: 'bob', a: 92, b: 112 })}${man(322, F + 30, { f: -1, coat: '#7a4fa0', h: 172, s: 4, hr: 3, hair: 'bald', a: 84, b: 34, hold: S('M0 0l12-3', '#24140f', 2) })}
    ${E(442, F + 26, 44, 6, '#0d0806', 'opacity=".25"')}${S(`M418 ${F + 24}L432 ${F - 40}M470 ${F + 24}L456 ${F - 40}`, '#8a5228', 7)}${S(`M423 ${F}h42`, '#6b3c1c', 5)}${R(424, F - 46, 40, 8, '#c98d4e', 2)}${man(444, F - 44, { coat: '#5a6a9a', h: 158, s: 3, hr: 0, hair: 'curly', a: 128, b: 10, noshade: true })}${man(552, F + 26, { f: -1, coat: '#c8321e', h: 166, s: 2, hr: 1, hair: 'bun', a: 42, b: 70, hold: mug(-3, 4) })}</svg>`
}

/* ---- the three ways out ---- */
const roof = () => `${P('M0 0h400v190H0z', '#f2a07a')}${P('M0 0h400v60H0z', '#ea8d6c')}${P('M0 134l70-56 56 34 72-62 84 66 46-26 72 44v60H0z', '#dd8763')}${P('M126 112l72-62 26 20-20-4-14 12-18-4z', '#f6d8c2')}${P('M252 34q8-14 24-10 12-10 24 2 16-2 18 10h-66z', '#fff3da', '', 0, 'opacity=".7"')}
  ${C(196, 80, 68, '#fbe3bd')}${P('M196 12a68 68 0 0 1 0 136 92 92 0 0 0 30-136z', '#e9bf8f')}${P('M196 12q-44 68 0 136M196 12q44 68 0 136M132 58q64 18 128 0M130 98q66 18 132 0', 'none', '#dfae7c', 1.600)}${P('M150 38q20-20 44-16 4 12-12 16 6 12-10 18-2 14-14 10-16-10-8-28zM176 74q26-10 36 6 6 22-14 46-18-6-16-24-12-10-6-28zM232 42q18 2 22 18-10 8-20 0-10-8-2-18zM236 86q14-4 18 8-6 12-16 8z', '#b3563a')}${P('M160 158q36-16 72 0v10h-72z', '#5d6b70')}${P('M200 146q26 4 32 12v10h-32z', '#46545a')}
  ${R(0, 166, 400, 24, '#e8e2d2')}${R(0, 166, 400, 5, '#fffaf0')}${R(0, 184, 400, 6, '#b9ab97')}${R(322, 84, 4, 82, '#33454c')}${S('M312 100h24M316 114h16', '#33454c', 3)}${C(324, 80, 6, '#ff5a3c')}${C(324, 80, 13, '#ff5a3c', 'opacity=".3"')}${at(290, 166, `<g transform="scale(1.300)">${plant(0, 0)}</g>`)}${man(88, 170, { h: 112, coat: '#fdfbf2', open: '#5a6a9a', s: 0, a: 112, b: 20 })}${man(36, 170, { h: 106, coat: '#c8321e', s: 3, hr: 1, hair: 'bun', a: 40, b: 40, hold: mug(-3, 4) })}`
export const outArt = (L: Lang) => [
  `${R(0, 0, 400, 190, '#a9bdb4')}${R(0, 156, 400, 5, '#7d8f88')}${R(0, 161, 400, 29, '#56635f')}${(['504', '999', '426'] as const).map((k, i) => cellArt(k, i === 2 ? 'euclid' : 'safe', false).replace('<svg ', `<svg x="${26 + i * 120}" y="18" width="108" height="${(108 * 494) / 420}" `)).join('')}`,
  `${R(0, 0, 400, 190, '#5b3a2c')}${many(6, (i) => R(i * 72, 0, 3, 168, '#4e3024'))}${R(0, 162, 400, 6, '#2d1b13')}${R(0, 168, 400, 22, '#7a5138')}${[0, 1, 2].map((i) => doorArt(i, L).replace('<svg ', `<svg x="${46 + i * 110}" y="4" width="92" height="166" `)).join('')}`,
  roof(),
].map((a) => `<svg viewBox="0 0 400 190" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${a}</svg>`)
