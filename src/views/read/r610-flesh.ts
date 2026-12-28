// What the cameras of SCP-610 saw, drawn: a street, a table, a hot village, a hole, a tunnel, a church. Never a body and never a
// face: the growth is only on houses, ground and walls. One helper draws it everywhere, as cords that fork, lit from one side.
type P = [number, number]
const rng = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
const f = (n: number) => n.toFixed(1)

/** A cord through these points, thick at the start and thin at the end. */
function cord(p: P[], w0: number, w1: number): string {
  const L: P[] = [], R: P[] = []
  p.forEach(([x, y], i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)]
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    const w = (w0 + (w1 - w0) * (i / (p.length - 1))) * (1 + 0.22 * Math.sin(i * 1.9 + x)) / 2
    L.push([x - ((b[1] - a[1]) / d) * w, y + ((b[0] - a[0]) / d) * w])
    R.unshift([x + ((b[1] - a[1]) / d) * w, y - ((b[0] - a[0]) / d) * w])
  })
  const q = [...L, ...R]
  return `M${f(q[0][0])} ${f(q[0][1])}` + q.slice(1).map(([x, y], i) => { const n = q[Math.min(q.length - 1, i + 2)]; return `Q${f(x)} ${f(y)} ${f((x + n[0]) / 2)} ${f((y + n[1]) / 2)}` }).join('') + 'Z'
}
/** A cord that winds from a point and forks. It turns slowly, like something soft. `flat` squeezes it, for ground seen from low down. */
function grow(r: () => number, x: number, y: number, to: number, len: number, w: number, deep: number, flat = 1): string {
  const p: P[] = [[x, y]]
  let d = '', a = to, turn = (r() - 0.5) * 0.5
  for (let i = 0; i < len; i += 14) {
    turn = turn * 0.82 + (r() - 0.5) * 0.3 + (to - a) * 0.035
    a += turn
    x += Math.cos(a) * 14
    y += Math.sin(a) * 14 * flat
    p.push([x, y])
    if (deep && i > w && i < len * 0.75 && r() < 0.13) d += grow(r, x, y, a + (r() < 0.5 ? -1 : 1) * (0.4 + r() * 0.5), len * (0.35 + r() * 0.35), w * (1 - i / len) * 0.8 + 3, deep - 1, flat)
  }
  return cord(p, w, Math.max(3, w * 0.16)) + d
}
const bulb = (x: number, y: number, a: number, b: number) => `M${f(x - a)} ${f(y)}A${f(a)} ${f(b)} 0 1 0 ${f(x + a)} ${f(y)}A${f(a)} ${f(b)} 0 1 0 ${f(x - a)} ${f(y)}Z`
/** Many cords from one place. */
const burst = (seed: number, x: number, y: number, a0: number, a1: number, n: number, len: number, w: number, deep = 2, flat = 1) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => grow(r, x + (r() - 0.5) * w * 2, y + (r() - 0.5) * w * flat, a0 + ((a1 - a0) * (i + r() * 0.6)) / n, len * (0.6 + r() * 0.5), w * (0.6 + r() * 0.5), deep, flat)).join('') + bulb(x, y, w * 1.5, w * 1.2 * Math.max(0.35, flat)) }
/** A swollen mass over something: a closed outline with uneven edges. */
function mass(seed: number, pts: P[]): string {
  const r = rng(seed), q: P[] = []
  pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 42)); for (let k = 0; k < n; k++) q.push([a[0] + ((b[0] - a[0]) * k) / n + (r() - 0.5) * 24, a[1] + ((b[1] - a[1]) * k) / n + (r() - 0.5) * 20]) })
  const m = (i: number): P => { const a = q[i % q.length], b = q[(i + 1) % q.length]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }
  return `M${m(0).map(f).join(' ')}` + q.map((_, i) => `Q${q[(i + 1) % q.length].map(f).join(' ')} ${m(i + 1).map(f).join(' ')}`).join('') + 'Z'
}
/** One light for all of it: broad folds, a soft edge, a dull wet shine. id, colour of the light, height of the relief, size of the folds. */
const light = (id: string, c: string, up = 7, soft = 5) => `<filter id="${id}" x="0" y="0" width="100%" height="100%" filterUnits="objectBoundingBox" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="${soft}" result="b"/><feGaussianBlur in="SourceAlpha" stdDeviation="${soft * 4}" result="b2"/><feTurbulence type="fractalNoise" baseFrequency=".011 .017" numOctaves="2" seed="8" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.5 0 0 0 -.15" result="na"/><feComposite in="b2" in2="na" operator="arithmetic" k1=".55" k2=".3" result="w"/><feComposite in="b" in2="w" operator="arithmetic" k2=".42" k3=".75" result="h"/><feDiffuseLighting in="h" surfaceScale="${up * 2.4}" diffuseConstant="1.08" lighting-color="${c}" result="l"><feDistantLight azimuth="236" elevation="50"/></feDiffuseLighting><feSpecularLighting in="h" surfaceScale="${up * 2}" specularConstant=".32" specularExponent="16" lighting-color="#fff2e0" result="g"><feDistantLight azimuth="236" elevation="50"/></feSpecularLighting><feComposite in="l" in2="g" operator="arithmetic" k2="1" k3=".55" result="q"/><feComposite in="q" in2="SourceAlpha" operator="in" result="o"/><feOffset in="SourceAlpha" dx="4" dy="7"/><feGaussianBlur stdDeviation="5"/><feColorMatrix values="0 0 0 0 .03 0 0 0 0 .05 0 0 0 0 .06 0 0 0 .6 0" result="s"/><feMerge><feMergeNode in="s"/><feMergeNode in="o"/></feMerge></filter>`
const flesh = (id: string, d: string) => `<path d="${d}" filter="url(#${id})"/>`
const pic = (k: string, w: number, h: number, inside: string, at = 'xMidYMid') => `<svg class="q-pic is-${k}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${at} slice" aria-hidden="true">${inside}</svg>`

/** A log house of the region: pale carved window frames, plank gable. */
function house(x: number, y: number, w: number, h: number, tone: [string, string, string]): string {
  const [log, dark, frame] = tone, n = Math.round(h / 17), roof = h * 0.62
  const win = (a: number) => `<path d="M${a - 8} ${y - h * 0.72}h${w * 0.2 + 16}v${h * 0.46}h${-(w * 0.2 + 16)}z" fill="${frame}"/><path d="M${a - 14} ${y - h * 0.72}l${w * 0.1 + 14} -18 ${w * 0.1 + 14} 18z" fill="${frame}"/><path d="M${a} ${y - h * 0.68}h${w * 0.2}v${h * 0.38}h${-w * 0.2}z" fill="#0b161c"/><path d="M${a + w * 0.1 - 2} ${y - h * 0.68}h4v${h * 0.38}h-4zM${a} ${y - h * 0.52}h${w * 0.2}v4h${-w * 0.2}z" fill="${frame}"/>`
  return `<path d="M${x} ${y}V${y - h}H${x + w}V${y}Z" fill="${log}"/>${Array.from({ length: n }, (_, i) => `<path d="M${x - 6} ${f(y - (i + 1) * (h / n))}h${w + 12}v4h${-(w + 12)}z" fill="${dark}"/>`).join('')}
  <path d="M${x - 26} ${y - h}L${x + w / 2} ${y - h - roof}L${x + w + 26} ${y - h}Z" fill="${dark}"/><path d="M${x + 4} ${y - h - 6}L${x + w / 2} ${y - h - roof + 24}L${x + w - 4} ${y - h - 6}Z" fill="${log}"/>${[0.3, 0.4, 0.5, 0.6, 0.7].map((k) => `<path d="M${x + w * k} ${y - h - 8}v${-(roof - 30) * (1 - Math.abs(k - 0.5) * 2)}" stroke="${dark}" stroke-width="3"/>`).join('')}
  <path d="M${x - 26} ${y - h}L${x + w / 2} ${y - h - roof}L${x + w + 26} ${y - h}l-14 10L${x + w / 2} ${y - h - roof + 20}L${x - 12} ${y - h + 10}Z" fill="${frame}" opacity=".5"/>${win(x + w * 0.14)}${win(x + w * 0.62)}`
}

/** The street, read from left to right: a house as it was, a house reached, a house gone under. */
export const street = pic('street', 1440, 900, `<defs>${light('q-f1', '#c9a58c')}${light('q-f1b', '#d8b69c', 9, 3)}<linearGradient id="q-s1" x2="0" y2="1"><stop stop-color="#0d1c26"/><stop offset=".5" stop-color="#2f5063"/><stop offset=".78" stop-color="#8fa9a6"/></linearGradient><linearGradient id="q-s2" x2="0" y2="1"><stop stop-color="#33423f"/><stop offset="1" stop-color="#0e1819"/></linearGradient></defs>
  <path d="M0 0H1440V900H0Z" fill="url(#q-s1)"/><path d="M0 560L110 512 240 536 380 470 520 520 690 462 860 524 1010 480 1180 530 1310 488 1440 520V680H0Z" fill="#4a6a75"/><path d="M0 590L200 560 420 584 640 548 900 588 1150 556 1440 590V690H0Z" fill="#34525c"/>
  <path d="M0 572H1440V900H0Z" fill="url(#q-s2)"/><path d="M0 622Q500 588 1440 612V626Q500 602 0 640Z" fill="#4d5d56" opacity=".5"/>
  <g transform="translate(0 -74)">${house(110, 668, 280, 124, ['#4d4a40', '#2b2b27', '#8fb1b8'])}
  <path d="M420 600V676M452 602V676M484 598V676M516 604V676M408 622H532M408 650H532" stroke="#23292a" stroke-width="7"/>
  ${house(596, 672, 286, 126, ['#484339', '#27251f', '#7b9ba0'])}${house(1030, 690, 330, 146, ['#3c362d', '#201d19', '#6d8587'])}
  ${flesh('q-f1', mass(5, [[996, 700], [1012, 600], [1050, 540], [1130, 500], [1215, 452], [1290, 480], [1350, 540], [1420, 560], [1460, 600], [1450, 720], [1200, 730]]) + burst(21, 880, 690, -1.9, -2.9, 5, 170, 22) + burst(31, 1010, 700, 2.9, 3.5, 6, 520, 30, 2, 0.35))}
  <path d="M1086 600q30-22 58 2l-4 50q-26 16-52-2z" fill="#0c1417"/><path d="M1262 606q24-18 46 4l-6 40q-20 10-38-4z" fill="#0c1417"/>
  ${flesh('q-f1b', burst(43, 1230, 520, 0.6, 2.7, 9, 200, 18) + burst(47, 1110, 540, 2.2, 5.2, 6, 130, 15) + burst(53, 1300, 690, 2.4, 3.6, 7, 420, 24, 2, 0.4) + burst(59, 850, 690, -1.5, -2.6, 4, 210, 13))}</g>`, 'xMaxYMax')
/** In front of the title: the cords go over the last letters and leave them readable. */
export const over = pic('over', 1440, 300, `<defs>${light('q-f2', '#d6b49b', 8, 4)}</defs>${flesh('q-f2', burst(71, 1462, 262, 2.95, 3.3, 4, 330, 36, 1, 0.4) + burst(77, 1470, 60, 2, 2.9, 3, 150, 24, 1, 0.9) + burst(79, 1420, 300, 3.05, 3.25, 3, 820, 24, 1, 0.1))}`, 'xMaxYMax')

/** The table with the three plates. The camera is low: it is a small robot in the doorway. */
export const table = pic('table', 1440, 760, `<defs>${light('q-f3', '#b3917a', 7, 5)}${light('q-f3b', '#caa68e', 9, 3)}<radialGradient id="q-t1" cx=".5" cy=".3" r=".75"><stop stop-color="#5d6a60"/><stop offset=".6" stop-color="#2c3936"/><stop offset="1" stop-color="#0e1617"/></radialGradient></defs>
  <path d="M0 0H1440V760H0Z" fill="url(#q-t1)"/><path d="M0 560H1440V760H0Z" fill="#1a2222"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<path d="M${540 + i * 40} 560L${-200 + i * 204} 760" stroke="#0d1414" stroke-width="4"/>`).join('')}
  <path d="M620 90H820V300H620Z" fill="#8aa7a8"/><path d="M640 110H800V280H640Z" fill="#a9c6cb"/><path d="M640 230q50-40 90-14t70-10v74H640z" fill="#6c8b8f"/><path d="M714 110h12v170h-12zM640 186h160v10H640z" fill="#7c9a9c"/><path d="M606 70q60 60 26 260h-40zM834 70q-60 60-26 260h40z" fill="#46605c"/>
  <path d="M70 300H400V330H70ZM90 210H110V600H90ZM380 210H400V600H380Z" fill="#23211c"/><path d="M96 470H396V540H96Z" fill="#33413f"/>
  ${flesh('q-f3', mass(11, [[-20, 300], [80, 380], [240, 420], [420, 470], [450, 560], [360, 620], [-20, 640]]) + mass(13, [[1460, 120], [1330, 180], [1270, 330], [1290, 470], [1220, 590], [1460, 660]]) + burst(15, 1300, 300, 2.3, 3.6, 7, 330, 26) + burst(17, 1260, 600, 2.8, 3.4, 5, 420, 30, 2, 0.3))}
  <path d="M466 470H974L1040 520H400Z" fill="#6a5a45"/><path d="M400 520H1040V552H400Z" fill="#40362a"/><path d="M440 552h34l-12 170h-30zM966 552h34l8 170h-30z" fill="#2f2820"/><path d="M430 500H1012M446 486H994" stroke="#54462f" stroke-width="2" opacity=".7"/>
  ${[560, 720, 880].map((x) => `<ellipse cx="${x + 5}" cy="501" rx="66" ry="13" fill="#231d15" opacity=".6"/><ellipse cx="${x}" cy="494" rx="64" ry="13" fill="#dfe6dd"/><ellipse cx="${x}" cy="493" rx="46" ry="8" fill="#a9b7b1"/><ellipse cx="${x}" cy="494" rx="60" ry="11" fill="none" stroke="#5b83a0" stroke-width="2"/>`).join('')}
  ${flesh('q-f3b', burst(23, 1380, 130, 2.2, 3.4, 6, 460, 26) + burst(25, -10, 330, -0.6, 0.6, 6, 330, 24) + burst(27, 1250, 640, 3, 3.3, 4, 560, 22, 2, 0.2) + burst(29, 200, 630, -0.2, 0.2, 4, 380, 18, 2, 0.25))}`)

/** The second village: a ring of pillars in hot haze, and something round held up over the well. */
export const ringed = pic('ringed', 1440, 820, `<defs>${light('q-f4', '#b0906f', 6, 4)}${light('q-f4b', '#cda584', 11, 9)}<linearGradient id="q-h1" x2="0" y2="1"><stop stop-color="#33403e"/><stop offset=".45" stop-color="#8d8a6e"/><stop offset=".62" stop-color="#c3b184"/></linearGradient><radialGradient id="q-h2"><stop stop-color="#f3dfae" stop-opacity=".75"/><stop offset="1" stop-color="#f3dfae" stop-opacity="0"/></radialGradient></defs>
  <path d="M0 0H1440V820H0Z" fill="url(#q-h1)"/><path d="M0 500L180 452 360 480 560 430 760 474 980 436 1200 476 1440 446V560H0Z" fill="#9c9672"/><path d="M0 520H1440V820H0Z" fill="#6f6248"/>
  <g opacity=".75">${house(330, 540, 150, 62, ['#7a7155', '#5f573f', '#8e8a6d'])}${house(1010, 536, 160, 66, ['#7a7155', '#5f573f', '#8e8a6d'])}</g>
  <circle cx="760" cy="360" r="330" fill="url(#q-h2)"/>
  ${flesh('q-f4', mass(33, [[300, 560], [330, 480], [410, 440], [500, 490], [520, 560]]) + mass(35, [[980, 560], [1010, 470], [1100, 430], [1190, 490], [1210, 560]]) + burst(37, 760, 566, 2.9, 3.4, 5, 560, 26, 2, 0.25) + burst(39, 760, 566, -0.3, 0.3, 5, 560, 26, 2, 0.25)
    + [[90, 640, 1.2], [214, 590, 0.8], [560, 556, 0.5], [640, 552, 0.45], [890, 552, 0.45], [968, 556, 0.5], [1240, 594, 0.8], [1356, 646, 1.2]].map(([x, y, k], i) => mass(90 + i, [[x - 26 * k, y], [x - 20 * k, y - 120 * k], [x, y - 172 * k], [x + 22 * k, y - 118 * k], [x + 30 * k, y]])).join(''))}
  ${flesh('q-f4b', cord([[610, 566], [660, 500], [700, 440]], 34, 20) + cord([[910, 566], [860, 500], [820, 440]], 34, 20) + cord([[760, 580], [764, 520], [760, 450]], 30, 22) + mass(41, [[760, 220], [848, 250], [888, 330], [860, 416], [790, 458], [700, 440], [642, 380], [640, 300], [690, 240]]))}
  <ellipse class="q-ring" cx="762" cy="346" rx="250" ry="34" fill="none" stroke="#f6e7bf" stroke-width="9" stroke-linecap="round" stroke-dasharray=".1 17 .1 11 .1 23" opacity=".6"/>
  ${flesh('q-f4', burst(61, 720, 800, 2.9, 3.4, 7, 900, 44, 2, 0.16) + burst(63, 720, 800, -0.3, 0.3, 7, 900, 44, 2, 0.16))}`)

/** The hole, from right above it. */
export const hole = pic('hole', 1000, 1000, `<defs>${light('q-f5', '#8f7a6a', 6, 4)}<radialGradient id="q-o1"><stop offset=".5" stop-color="#020506"/><stop offset=".8" stop-color="#131a1a"/><stop offset="1" stop-color="#2b2f29"/></radialGradient></defs>
  <path d="${mass(3, [[500, 90], [760, 170], [900, 420], [860, 700], [640, 900], [380, 890], [140, 720], [90, 440], [230, 190]])}" fill="#2f342d"/><path d="${mass(4, [[500, 150], [710, 220], [840, 440], [800, 680], [620, 830], [400, 820], [200, 680], [160, 450], [280, 240]])}" fill="#1d2322"/>
  ${Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 360 + ((i * 53) % 13), w = 80 + ((i * 47) % 130), o = 330 + ((i * 29) % 90); return `<path d="M0 -6L${w} -${4 + (i % 3)}V${4 + (i % 2) * 3}L0 6Z" fill="${['#4a4236', '#393329', '#5a5549', '#2c2923'][i % 4]}" transform="translate(${f(500 + o * Math.cos((a * Math.PI) / 180))} ${f(485 + o * Math.sin((a * Math.PI) / 180))}) rotate(${f(a + 180 + ((i * 71) % 90) - 45)})"/>` }).join('')}
  <path d="${mass(6, [[500, 220], [650, 280], [750, 460], [720, 640], [590, 750], [420, 740], [280, 640], [250, 460], [340, 290]])}" fill="url(#q-o1)"/>
  ${flesh('q-f5', burst(81, 500, 180, 0.6, 2.4, 5, 220, 14) + burst(83, 190, 560, -0.8, 0.8, 5, 200, 14) + burst(85, 830, 560, 2.3, 4, 5, 210, 14))}`)

/** The tunnel in the light of the drone. The deer hangs further in: a shape, unhurt. */
export const tunnel = pic('tunnel', 900, 1200, `<defs>${light('q-f6', '#c09c82', 9, 6)}${light('q-f6b', '#d9b599', 9, 3)}<radialGradient id="q-u1" cx=".5" cy=".46" r=".6"><stop stop-color="#e8dfc0"/><stop offset=".22" stop-color="#9a8f74"/><stop offset=".6" stop-color="#3b3a32"/><stop offset="1" stop-color="#0a1011"/></radialGradient><radialGradient id="q-u2" cx=".5" cy=".46" r=".62"><stop offset=".3" stop-color="#0a1011" stop-opacity="0"/><stop offset="1" stop-color="#060b0c" stop-opacity=".94"/></radialGradient></defs>
  <path d="M0 0H900V1200H0Z" fill="url(#q-u1)"/>
  <g transform="translate(446 556) scale(1.3)" fill="#1b1a16" stroke="#1b1a16" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M-70 0C-74-20-54-30-28-27-6-25 16-28 30-30 44-34 52-48 58-66 60-74 68-78 76-76 84-74 92-66 98-62 102-59 100-54 94-54 86-54 80-53 76-50 70-36 62-14 46 2 36 12 18 14 2 12-18 10-34 16-48 16-62 16-68 10-70 0Z"/><path d="M66-74C58-80 54-86 52-92 60-92 68-86 70-78Z" stroke="none"/><path fill="none" stroke-width="7" d="M-60 8Q-68 30-54 44M-44 12Q-46 32-34 46M38 6Q46 28 36 42M26 10Q30 30 18 42"/><path fill="none" stroke-width="4.500" d="M-54 44L-60 78M-34 46L-38 80M36 42L42 76M18 42L22 76"/><path fill="none" stroke-width="3" d="M72-76C66-96 74-112 88-124M69-94L56-108M73-108L64-122M78-76C84-92 98-100 112-102M90-93L94-110M-70-6L-80 4"/></g>
  <g filter="url(#q-f6)">${[[0, 0], [1, 1], [2, 2]].map(([i]) => { const k = 1 - i * 0.24, o = (a: number, m: number): P => [450 + Math.cos(a) * 520 * k * m, 556 + Math.sin(a) * 660 * k * m]; const A = Array.from({ length: 22 }, (_, j) => (j / 22) * Math.PI * 2); return `<path fill-rule="evenodd" d="${mass(100 + i, A.map((a) => o(a, 1.25)))}${mass(110 + i, A.map((a) => o(a, 0.72 + 0.05 * Math.sin(a * 5 + i))).reverse())}"/>` }).reverse().join('')}<path d="${cord([[250, 160], [330, 330], [400, 450], [420, 548]], 74, 12) + cord([[660, 140], [580, 340], [510, 460], [484, 550]], 78, 12) + cord([[430, 90], [454, 320], [446, 440], [452, 540]], 60, 9) + cord([[130, 860], [270, 740], [372, 640], [410, 588]], 70, 10) + cord([[780, 880], [640, 740], [546, 640], [498, 590]], 74, 10)}"/></g>
  ${flesh('q-f6b', burst(121, 120, 1100, -1.2, 0.1, 5, 380, 36) + burst(123, 800, 60, 1.6, 3, 5, 380, 36))}
  <path d="M0 0H900V1200H0Z" fill="url(#q-u2)"/>`)

/** The church under the ground: three benches, a pulpit, six wheels in the dark of the ceiling, candles by the door. */
export const church = pic('church', 1440, 860, `<defs>${light('q-f7', '#8a6f58', 7, 5)}<radialGradient id="q-c1" cx=".5" cy=".56" r=".62"><stop stop-color="#d49a4c"/><stop offset=".3" stop-color="#7b5a35"/><stop offset=".72" stop-color="#22221f"/><stop offset="1" stop-color="#0b1112"/></radialGradient><radialGradient id="q-c2"><stop stop-color="#ffe2a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffb64d" stop-opacity="0"/></radialGradient></defs>
  <path d="M0 0H1440V860H0Z" fill="url(#q-c1)"/><path d="M0 0L330 210V640L0 860ZM1440 0L1110 210V640L1440 860Z" fill="#0f1616" opacity=".72"/><path d="M0 860L330 640H1110L1440 860Z" fill="#2b2218"/><path d="M420 860L530 640M620 860L660 640M820 860L780 640M1020 860L910 640M190 860L390 640M1250 860L1050 640" stroke="#17120d" stroke-width="3"/>
  <path d="M590 640V350Q720 200 850 350V640Z" fill="#1b130c"/><path d="M612 640V362Q720 236 828 362V640Z" fill="#0a0d0d"/>
  ${[[560, 470], [540, 540], [880, 470], [900, 540], [566, 400], [874, 400]].map(([x, y]) => `<circle cx="${x}" cy="${y - 16}" r="74" fill="url(#q-c2)"/><path d="M${x - 5} ${y}h10v34h-10z" fill="#efe3c2"/><path d="M${x} ${y - 24}q9 14 0 23q-9-9 0-23z" fill="#fff6d8"/><path d="M${x - 13} ${y + 34}h26v6h-26z" fill="#1b130c"/>`).join('')}
  ${flesh('q-f7', mass(131, [[-20, -20], [1460, -20], [1300, 90], [1130, 60], [960, 120], [720, 70], [500, 126], [320, 66], [130, 104]]) + burst(133, 220, 60, 0.9, 2.2, 5, 260, 20) + burst(135, 1220, 60, 0.9, 2.2, 5, 260, 20))}
  ${[[300, 196, 1.15], [520, 150, 0.8], [660, 176, 0.62], [790, 176, 0.62], [930, 150, 0.8], [1150, 196, 1.15]].map(([x, y, k]) => `<path d="M${x} ${y - 160 * k}V${y - 20 * k}M${x - 60 * k} ${y}L${x} ${y - 40 * k}L${x + 60 * k} ${y}" stroke="#0b0d0c" stroke-width="${4 * k}" fill="none"/><ellipse cx="${x}" cy="${y}" rx="${84 * k}" ry="${22 * k}" fill="none" stroke="#3b2a19" stroke-width="${13 * k}"/><ellipse cx="${x}" cy="${y - 3}" rx="${84 * k}" ry="${22 * k}" fill="none" stroke="#a87a42" stroke-width="${3 * k}"/><path d="M${x - 78 * k} ${y}H${x + 78 * k}M${x - 40 * k} ${y - 18 * k}L${x + 40 * k} ${y + 18 * k}M${x + 40 * k} ${y - 18 * k}L${x - 40 * k} ${y + 18 * k}" stroke="#4a351f" stroke-width="${6 * k}"/>`).join('')}
  ${[[380, 700, 1], [780, 700, 1], [540, 800, 1.3]].map(([x, y, k]) => `<path d="M${x} ${y - 74 * k}h${280 * k}v${40 * k}h${-280 * k}zM${x - 12 * k} ${y - 24 * k}h${304 * k}v${16 * k}h${-304 * k}zM${x} ${y - 78 * k}h${14 * k}v${100 * k}h${-14 * k}zM${x + 266 * k} ${y - 78 * k}h${14 * k}v${100 * k}h${-14 * k}z" fill="#120d09"/><path d="M${x} ${y - 78 * k}h${280 * k}v${5 * k}h${-280 * k}z" fill="#c98f45"/>`).join('')}`)
