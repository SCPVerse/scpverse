// SCP-120: the other side. Six places, one picture each, 1440 by 900 and cut at the sides on a telephone: whatever
// matters stands between x 470 and x 970. `.ok` is what the right delivery changes.
import type { Lang } from '../../i18n'
import { ART } from './scp120-things'
import type { Item, Place } from './scp120-lines'

const p = (d: string, f: string, o = '') => `<path d="${d}" fill="${f}" ${o}/>`
const s = (d: string, c: string, w = 3, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`
const r = (x: number, y: number, w: number, h: number, f: string, q = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" ${o}/>`
const c = (x: number, y: number, q: number, f: string, o = '') => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${o}/>`
const e = (x: number, y: number, a: number, b: number, f: string, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`
const g = (cls: string, inner: string, t = '') => `<g class="${cls}" ${t ? `transform="${t}"` : ''}>${inner}</g>`
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')
const lg = (id: string, a: string, b: string, m = '') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/>${m ? `<stop offset="0.6" stop-color="${m}"/>` : ''}<stop offset="1" stop-color="${b}"/></linearGradient>`
const txt = (x: number, y: number, t: string, size: number, f: string, font: string, o = '') => `<text x="${x}" y="${y}" fill="${f}" font-family="${font}" font-weight="800" font-size="${size}" ${o}>${t}</text>`
const STENCIL = "'Big Shoulders Stencil', 'Sofia Sans', sans-serif"
const SANS = "'Sofia Sans', sans-serif"

/** A grown person at work, feet at 0 0, 190 tall. One arm says hello. */
const who = (x: number, y: number, k: number, coat: string, legs: string, skin: string, head: string, dark: string, wave = true) => `<g transform="translate(${x} ${y}) scale(${k})">${e(0, 0, 36, 6, 'rgb(20 16 20 / 0.24)')}
  ${p('M-19 -4L-16 -88H16L19 -4H4L1 -66L-4 -4z', legs)}${p('M-24 0Q-24 -9 -14 -9H-2V0zM24 0Q24 -9 14 -9H3V0z', dark)}
  ${s('M-21 -136Q-33 -112 -28 -86', coat, 13)}${c(-28, -80, 6.5, skin)}
  ${p('M-24 -80Q-27 -128 -20 -142Q-10 -152 0 -152T20 -142Q27 -128 24 -80z', coat)}${s('M0 -148V-82', 'rgb(0 0 0 / 0.2)', 2.4)}
  <g class="${wave ? 'pl-wave' : ''}">${wave ? s('M20 -136L42 -152L48 -182', coat, 13) + c(49, -190, 6.5, skin) : s('M21 -136Q33 -112 28 -86', coat, 13) + c(28, -80, 6.5, skin)}</g>
  ${r(-6, -160, 12, 14, skin)}${e(0, -172, 14.5, 17, skin)}${head}${c(-5, -171, 1.7, '#2a1c16')}${c(6, -171, 1.700, '#2a1c16')}${s('M-3 -163Q1 -160 5 -163', '#2a1c16', 1.7)}</g>`

const flag = (x: number, y: number, k: number, f: string) => `<g transform="translate(${x} ${y}) scale(${k})">${s('M0 0V-60', '#5b4a44', 4)}<g class="pl-flap">${p('M0 -60Q18 -68 34 -58V-36Q18 -46 0 -38z', f)}</g></g>`

const ship = () => `<defs>${lg('pl1a', '#17393b', '#2c5f5c')}${lg('pl1b', 'rgb(214 240 250 / 0.62)', 'rgb(214 240 250 / 0)')}</defs>
  <g class="pl-roll">${r(-120, -90, 1680, 1080, 'url(#pl1a)')}
  ${many(9, (i) => p(`M${-60 + i * 190} -80h34L${-26 + i * 190} 700h-34z`, '#3f7a74') + p(`M${-60 + i * 190} -80h9L${-51 + i * 190} 700h-9z`, '#64a199'))}
  ${r(-120, 330, 1680, 16, '#3f7a74')}${many(24, (i) => c(-70 + i * 64, 338, 3.4, '#17393b'))}
  ${p('M560 -80H860L884 96H536z', '#0f2a2c')}${p('M584 -80H836L856 78H564z', '#8fd0ee')}${p('M584 20Q640 -8 690 22T800 14L845 34L856 78H564z', '#f3fbff')}
  ${p('M564 78H856L1010 700H410z', 'url(#pl1b)')}
  ${s('M742 78V700M798 78V700', '#c8b24a', 9)}${many(14, (i) => s(`M742 ${112 + i * 43}H798`, '#c8b24a', 7))}
  ${p('M-120 690H1560V990H-120z', '#5a4632')}${many(7, (i) => s(`M-120 ${716 + i * 34}H1560`, '#45351f', 4))}
  <g>${r(170, 470, 270, 224, '#a9793f', 4)}${s('M176 480L434 686M434 480L176 686', '#83592a', 14)}${r(200, 330, 200, 140, '#c29450', 4)}${s('M170 552H440M200 400H400', '#e7e2cf', 9)}</g>
  ${r(1010, 420, 300, 274, '#a9793f', 4)}${s('M1016 430L1304 688M1304 430L1016 688', '#83592a', 14)}
  ${r(462, 506, 236, 190, '#c29450', 4)}${s('M462 516H698M462 686H698', '#83592a', 11)}${txt(580, 612, 'DEMETER', 58, '#4b2f12', STENCIL, 'text-anchor="middle"')}
  ${g('pl-lamp', s('M500 -80V210', '#0f2a2c', 6) + p('M462 240Q466 206 500 206T538 240z', '#e0c04a') + c(500, 246, 15, '#fff3c0') + c(500, 246, 62, 'rgb(255 240 180 / 0.2)'))}
  ${g('ok', r(536, 440, 92, 66, '#39474f', 6) + c(564, 474, 18, '#1d262b') + r(590, 456, 28, 14, '#ffe9a6', 2) + s('M616 440L632 384', '#1d262b', 5) + s('M650 404Q664 386 650 368M668 414Q692 386 668 356', '#ffe9a6', 6))}
  ${who(884, 760, 1.42, '#f0a52a', '#22495c', '#8a5a3c', p('M-17 -178Q-16 -196 0 -196T17 -178Q0 -184 -17 -178z', '#1c3f52') + r(-19, -181, 38, 6, '#12303f', 3), '#17242a')}</g>`

const greenland = () => `<defs>${lg('pl2a', '#b9d5e6', '#f4f9fb')}${lg('pl2b', '#ffffff', '#cfe0ea')}</defs>
  ${r(0, 0, 1440, 900, 'url(#pl2a)')}${c(320, 300, 150, 'rgb(255 250 226 / 0.55)')}${c(320, 300, 46, '#fffbe6')}
  ${p('M0 430Q220 392 480 418T980 398T1440 424V560H0z', '#dbe9f1')}${p('M700 462Q900 392 1080 396T1440 380V470H700z', '#a9c4d6')}
  ${p('M0 470Q360 440 720 456T1440 450V900H0z', 'url(#pl2b)')}
  ${p('M760 458H850L1290 900H700z', '#bcd0dc')}${many(5, (i) => p(`M${803 + i * 9 + i * i * 6} ${480 + i * 26 + i * i * 14}h${5 + i * 4}l${6 + i * 5} ${14 + i * 7}h-${6 + i * 5}z`, '#f7fbfd'))}
  ${flag(748, 474, 0.42, '#e0442f')}${flag(738, 520, 0.66, '#e0442f')}${flag(722, 600, 1, '#e0442f')}${flag(880, 474, 0.42, '#e0442f')}
  <g>${p('M440 640V476L572 392L704 476V640z', '#b8322a')}${many(6, (i) => s(`M${462 + i * 44} ${466 - (i < 3 ? i * 26 : (5 - i) * 26)}V640`, '#962119', 4))}${p('M420 486L572 382L724 486L712 502L572 408L432 502z', '#fbfdfe')}${r(618, 398, 22, 50, '#54464a')}
  ${r(472, 520, 66, 58, '#fbfdfe', 2)}${r(480, 528, 50, 42, '#55778c')}${r(600, 516, 66, 124, '#fbfdfe', 2)}${r(607, 523, 52, 117, '#4a6b80')}
  ${g('ok', r(480, 528, 50, 42, '#ffd25e') + r(607, 523, 52, 117, '#ffc23c') + p('M600 640H668L720 700H590z', 'rgb(255 210 94 / 0.4)') + g('pl-smoke', c(632, 372, 15, '#fff') + c(646, 344, 21, '#fff') + c(668, 312, 27, '#fff')))}
  ${s('M505 528V570M480 549H530', '#fbfdfe', 5)}${p('M400 660Q560 616 740 658L760 700H380z', '#f4fafc')}</g>
  <g transform="translate(1150 590)">${e(20, 74, 150, 10, 'rgb(60 90 110 / 0.25)')}${s('M-60 70H70M-20 44L-34 70M40 44L52 70', '#4a5a62', 7)}${p('M-150 -10L-176 -66H-140L-112 -14Q0 -36 92 -14Q122 0 92 26Q0 52 -112 20z', '#f0a52a')}${p('M-60 -40H70L84 -26H-80z', '#d3551f')}${r(34, -18, 30, 16, '#d5ecf6', 4)}${s('M118 -34V40', '#4a5a62', 6)}</g>
  ${who(862, 768, 1.42, '#2a6f8e', '#2f3c48', '#d9a27c', p('M-20 -164Q-24 -196 0 -196T20 -164Q18 -186 0 -186T-20 -164z', '#f3efe4') + p('M-15 -178Q0 -186 15 -178V-184Q0 -196 -15 -184z', '#2a6f8e'), '#1d262c')}
  ${g('pl-drift', many(9, (i) => s(`M${i * 190 - 60} ${620 + ((i * 67) % 240)}q60 -10 150 0`, '#ffffff', 4 + (i % 3) * 2, 'opacity="0.8"')))}`

const peak = (x: number, y: number, w: number, h: number, a: string, b: string, z = '#eef6fb') => p(`M${x - w} ${y + h}L${x} ${y}L${x + w * 1.1} ${y + h}z`, a) + p(`M${x} ${y}L${x + w * 1.1} ${y + h}H${x + w * 0.1}L${x - w * 0.12} ${y + h * 0.5}z`, b) + p(`M${x} ${y}L${x - w * 0.4} ${y + h * 0.4}L${x - w * 0.2} ${y + h * 0.34}L${x - w * 0.08} ${y + h * 0.46}L${x + w * 0.1} ${y + h * 0.32}L${x + w * 0.26} ${y + h * 0.44}L${x + w * 0.46} ${y + h * 0.42}z`, z)
const himalaya = () => `<defs>${lg('pl4a', '#0f2657', '#8fb4e0', '#3a66ab')}${lg('pl4b', '#f6faff', '#b9cde6')}</defs>
  ${r(0, 0, 1440, 900, 'url(#pl4a)')}${many(12, (i) => c((i * 311) % 1440, 40 + ((i * 97) % 210), 1.8, '#dfeaff'))}
  ${peak(260, 250, 300, 330, '#5d7fb4', '#3d5c94')}${peak(1190, 220, 330, 360, '#5d7fb4', '#3d5c94')}${peak(640, 300, 230, 290, '#7494c4', '#4d6da4')}${peak(890, 214, 260, 380, '#6788bd', '#42629b')}
  ${g('pl-cloud', many(10, (i) => e(i * 170 - 60, 566 + (i % 3) * 16, 170, 46, i % 2 ? '#e3edf8' : '#cfdff1')))}
  ${r(0, 570, 1440, 120, '#cfdff1')}${p('M0 640Q240 588 520 620T1040 604T1440 650V900H0z', 'url(#pl4b)')}${p('M0 720Q400 676 760 712T1440 700V900H0z', '#dbe7f4')}
  ${s('M430 720V250M1010 716V262', '#4a3a30', 11)}
  <g class="pl-sheet">${p('M350 272Q560 226 720 236T1090 262L1062 316Q900 290 720 298T388 318z', '#5e6b52')}${p('M430 260Q500 246 566 241L548 282Q490 290 446 300zM690 246Q760 244 800 252L776 286Q730 284 700 288zM930 256L1010 262L996 294L940 288z', '#7f8c6d')}${p('M388 318Q560 296 720 298T1062 316L1056 336Q900 312 720 320T396 340z', '#46513c')}</g>
  ${p('M464 724L586 520L716 724z', '#d9601f')}${p('M586 520L716 724H640z', '#b34812')}${p('M560 724L586 566L616 724z', '#5c2206')}
  ${g('ok', p('M464 724L586 520L716 724z', 'rgb(255 205 96 / 0.55)') + p('M560 724L586 566L616 724z', '#ffdf8a') + e(588, 734, 150, 14, 'rgb(255 214 120 / 0.55)'))}
  ${s('M464 724L424 748M716 724L752 748', '#f2e6cf', 3)}
  <g transform="translate(868 758)">${p('M-96 20L-72 -22H92L108 20z', '#8a6338')}${many(4, (i) => s(`M${-84 + i * 8} ${10 - i * 10}L${102 - i * 5} ${10 - i * 10}`, '#6a4824', 3))}${p('M-96 20Q-60 -2 -34 20zM40 -22Q70 -40 98 -20z', '#f4f8fd')}${e(-40, -10, 17, 11, '#77808c')}${e(56, 4, 19, 12, '#66707c')}</g>
  ${r(924, 640, 86, 66, '#7c8a5c', 3)}${s('M924 662H1010M967 640V706', '#5b6742', 5)}${p('M918 640Q966 622 1016 640z', '#fff')}`

const dune = (y: number, a: number, f: string, k = 0) => p(`M0 ${y}Q${220 + k} ${y - a} ${470 + k} ${y - 8}T${940 + k} ${y - a * 0.4}T1440 ${y - a * 0.7}V900H0z`, f)
const sahara = (L: Lang) => `<defs>${lg('pl6a', '#f2b646', '#fdeaae')}</defs>
  ${r(0, 0, 1440, 900, 'url(#pl6a)')}${c(1130, 190, 130, 'rgb(255 255 240 / 0.4)')}${c(1130, 190, 62, '#fffdf0')}
  ${dune(470, 90, '#e9a93f')}${dune(530, 70, '#d99130', 160)}${p('M630 522Q760 470 900 520Q800 540 700 600z', '#c27a20')}${dune(610, 30, '#eeb653', -90)}
  ${r(196, 380, 130, 104, '#7f97a0', 10)}${s('M210 484L196 640M312 484L326 640M206 560H318', '#6a4a2a', 9)}
  ${p('M452 690L462 430Q464 418 476 418H764Q776 418 778 430L788 690z', '#c98d4d')}${p('M452 690L462 430Q464 418 476 418H520L512 690z', '#dfa765')}${many(7, (i) => r(490 + i * 42, 440, 12, 12, '#7a4b20', 2))}
  ${p('M566 690V546Q566 512 600 512T634 546V690z', '#5b3414')}${r(690, 540, 48, 44, '#5b3414', 3)}${txt(614, 494, L === 'en' ? 'POST 6' : 'POSTO 6', 36, '#6a3c14', STENCIL, 'text-anchor="middle"')}
  ${s('M1000 700V468', '#6a4a2a', 10)}<g class="pl-cloth">${p('M770 440Q880 500 1012 462L1040 520Q900 560 764 500z', '#f6efdc')}${p('M804 454L846 470L840 526L794 512zM892 480L940 480L948 536L890 534zM978 472L1012 462L1040 520L998 530z', '#c2492f')}</g>
  ${p('M764 700H1040L1100 740H720z', 'rgb(110 60 14 / 0.3)')}
  <g transform="translate(520 706)">${r(-22, -60, 20, 62, '#55686f', 3)}${s('M-12 -56H20Q28 -56 28 -44', '#55686f', 9)}${g('pl-pump', s('M-12 -62L-64 -86', '#39474f', 8))}${r(8, -12, 44, 30, '#8a5a2b', 4)}${g('ok pl-drip', e(29, -30, 5, 9, '#4f9ec4') + r(12, -12, 36, 8, '#4f9ec4', 3))}</g>
  ${who(880, 762, 1.42, '#f6efdc', '#b7a47c', '#6d4327', p('M-19 -160Q-24 -196 0 -196T19 -160Q15 -178 0 -180T-19 -160z', '#3d6b8c') + p('M-19 -166Q-26 -150 -18 -140L-10 -152z', '#3d6b8c'), '#5b3414', false)}`

const gobi = () => `<defs>${lg('pl7a', '#4b3040', '#f0a860', '#b86a48')}${lg('pl7b', '#8a5f3e', '#4e3322')}</defs>
  ${r(0, 0, 1440, 900, 'url(#pl7a)')}${e(300, 508, 330, 60, 'rgb(255 214 140 / 0.5)')}${c(300, 500, 40, '#ffe2a0')}
  ${p('M0 520Q300 498 560 512T1440 506V900H0z', 'url(#pl7b)')}
  <g class="pl-grow">${p('M640 516Q700 420 800 440Q880 344 990 400Q1090 300 1210 372Q1320 318 1460 352V640Q1180 590 1000 560T640 516z', '#1d1216')}${p('M800 440Q880 344 990 400Q920 420 880 520L800 516z', '#2e1c1f')}${p('M990 400Q1090 300 1210 372Q1110 410 1070 540L980 530z', '#2e1c1f')}</g>
  ${many(7, (i) => { const x = 640 + i * 50; const y = 704 - i * 27; const k = 1 - i * 0.1; return `<g transform="translate(${x} ${y}) scale(${k})" opacity="${i > 4 ? 0.28 : 1}">${s('M0 0V-84', i > 4 ? '#0f090b' : '#efe2c4', 8)}${i > 4 ? '' : r(-4, -84, 26, 16, '#e0442f')}</g>` })}
  ${many(26, (i) => e((i * 211) % 1440, 640 + ((i * 83) % 250), 8 + (i % 4) * 5, 4 + (i % 3), i % 2 ? '#a97850' : '#3e281b'))}
  <g transform="translate(84 6)">${p('M250 690V560Q250 552 260 552H470Q480 552 480 560V690z', '#7d5a42')}${p('M232 556L262 528H468L498 556z', '#3e281b')}${r(292, 588, 52, 40, '#ffce73', 2)}${s('M318 588V628', '#3e281b', 4)}${r(392, 584, 50, 106, '#3e281b', 2)}${s('M452 528V330M430 366H474M436 392H468', '#2b1d18', 6)}${g('ok', g('pl-beacon', c(452, 322, 34, 'rgb(255 92 60 / 0.35)') + c(452, 322, 11, '#ff6a48')))}</g>
  ${who(916, 800, 1.42, '#a5502c', '#33302f', '#b98258', p('M-20 -174Q-20 -198 0 -198T20 -174z', '#5a3a26') + p('M-22 -186H22V-179Q0 -174 -22 -179z', '#8a6644'), '#1f1613', false)}
  ${g('pl-drift', many(7, (i) => s(`M${i * 230 - 90} ${600 + ((i * 71) % 260)}q80 -14 180 0`, '#d9a06a', 4, 'opacity="0.45"')))}`

const moon = () => `<defs>${lg('pl9a', '#d6dadb', '#9da5a8')}<clipPath id="pl9w"><circle cx="716" cy="360" r="206"/></clipPath></defs>
  ${r(0, 0, 1440, 900, 'url(#pl9a)')}${many(8, (i) => s(`M${i * 206} 0V690`, '#a8b0b3', 5) + many(6, (j) => c(i * 206 + 16, 40 + j * 120, 4, '#8b9497')))}
  ${r(0, 640, 1440, 30, '#7e898d')}${c(716, 360, 246, '#7e898d')}${c(716, 360, 232, '#c6cccd')}${c(716, 360, 212, '#4c5559')}
  <g clip-path="url(#pl9w)">${r(500, 140, 440, 440, '#050507')}${many(26, (i) => c(516 + ((i * i * 61 + i * 37) % 400), 156 + ((i * i * 43 + i * 91) % 262), 1 + (i % 3) * 0.6, '#fff'))}
  <g transform="translate(-14 62)">${c(812, 244, 38, '#2c6fc0')}${p('M784 226Q800 208 820 214Q826 230 808 236Q800 250 790 246zM820 250Q842 240 848 254Q838 274 822 270z', '#6fae6b')}${p('M780 250Q800 256 820 247T843 240M794 268Q812 262 830 266', 'none', 'stroke="#fff" stroke-width="5" stroke-linecap="round"')}${p('M812 206A38 38 0 0 1 812 282A52 52 0 0 0 812 206z', 'rgb(5 5 7 / 0.62)')}</g>
  ${p('M500 470Q580 436 660 462T820 446T940 466V600H500z', '#8f8f8d')}${p('M500 500Q620 480 720 500T940 492V600H500z', '#b4b3af')}${e(610, 534, 46, 9, '#8a8986')}${e(610, 531, 40, 6, '#6f6e6c')}${e(820, 520, 26, 5, '#8a8986')}${s('M560 566q30 -8 60 0M690 552q18 -6 40 0', '#8a8986', 4)}</g>
  ${many(12, (i) => c(716 + Math.cos(i * 0.5236) * 239, 360 + Math.sin(i * 0.5236) * 239, 6, '#5d676b'))}
  ${txt(716, 634, 'MARE IMBRIUM', 32, '#3a4448', SANS, 'text-anchor="middle"')}
  ${r(0, 670, 1440, 230, '#737d81')}${many(12, (i) => s(`M${i * 130} 670L${i * 170 - 230} 900`, '#626c70', 4))}
  ${r(250, 470, 190, 24, '#e9ecec', 4)}${r(250, 494, 190, 176, '#8b9599', 3)}${r(268, 442, 60, 28, '#f6f3ec', 8)}
  ${g('ok', `<g transform="translate(4 92)">${p('M474 470l44 -6l4 32l-44 6zM528 484l42 5l-4 30l-42 -5z', '#fbf5e6') + s('M476 472L498 486L517 466M530 486L546 504L568 491', '#b9a987', 2.4) + c(494, 462, 4, '#c3412d') + c(548, 480, 4, '#c3412d')}</g>` + g('pl-air', r(1010, 420, 84, 84, '#f6f3ec', 42) + s('M1052 462L1076 440', '#2d8a86', 7) + c(1052, 462, 7, '#39474f')))}
  ${who(884, 790, 1.42, '#e8e3d6', '#c9c3b4', '#e0b08e', p('M-16 -174Q-20 -196 0 -197T16 -174Q10 -188 0 -187T-16 -174z', '#6a3d22') + s('M12 -184Q26 -178 22 -160', '#6a3d22', 7), '#4c5559')}`

const DRAW: Record<Place, (L: Lang) => string> = { 1: ship, 2: greenland, 4: himalaya, 6: sahara, 7: gobi, 9: moon }
/** Where the things land, from the middle outwards: x and y of the ground under them. */
const LAND: Record<Place, [number, number]> = { 1: [566, 800], 2: [566, 806], 4: [566, 838], 6: [560, 812], 7: [560, 826], 9: [560, 820] }

export function place(n: Place, items: Item[], ok: boolean, L: Lang): string {
  const [x, y] = LAND[n]
  const step = Math.min(96, 330 / Math.max(1, items.length))
  // the ship’s new radio is already up on the crate, working
  const things = items.filter((k) => !(n === 1 && ok && k === 'radio')).map((k, i) => `<g transform="translate(${x + i * step - 48} ${y - 92 + (i % 2) * 14})">${e(50, 92, 40, 7, 'rgb(20 16 20 / 0.25)')}<g class="pl-it" style="--i:${i}">${ART[k]}</g></g>`).join('')
  return `<svg class="pl-svg${ok ? ' is-ok' : ''}" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${DRAW[n](L)}${things}</svg>`
}
