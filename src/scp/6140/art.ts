// The one landscape of SCP-6140. Every shape is drawn once, with its colour by day. At night style.css paints all of them with the same dark
// blue, so what frightens is only the outline: nothing is swapped, moved or redrawn between the night and the day.
// The clothes, the tools and the statues are plain on purpose. Nothing here is meant to look "foreign".
const q = (day: string, shape: string) => shape.replace(/^<(\w+)/, `<$1 class="q" style="--c:${day}"`)
const path = (day: string, d: string) => q(day, `<path d="${d}"/>`)
const dot = (day: string, x: number, y: number, r: number) => q(day, `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}"/>`)
const box = (day: string, x: number, y: number, w: number, h: number, r = 0) => q(day, `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ''}/>`)
const rnd = (n: number) => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s) }
const f1 = (n: number) => n.toFixed(1)

type P = [number, number]
/** A limb that gets thinner: the outline of a bent line, from width a to width b. */
function limb(day: string, [x0, y0]: P, [cx, cy]: P, [x1, y1]: P, a: number, b: number): string {
  const l: string[] = [], r: string[] = [], N = 12
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = 1 - t, x = u * u * x0 + 2 * u * t * cx + t * t * x1, y = u * u * y0 + 2 * u * t * cy + t * t * y1
    const dx = 2 * u * (cx - x0) + 2 * t * (x1 - cx), dy = 2 * u * (cy - y0) + 2 * t * (y1 - cy), k = (a + (b - a) * t) / 2 / (Math.hypot(dx, dy) || 1)
    l.push(`${f1(x - dy * k)} ${f1(y + dx * k)}`)
    r.unshift(`${f1(x + dy * k)} ${f1(y - dx * k)}`)
  }
  return path(day, `M${l.join('L')}L${r.join('L')}Z`)
}
const on = (p: P, c: P, e: P, t: number): P => [(1 - t) ** 2 * p[0] + 2 * (1 - t) * t * c[0] + t * t * e[0], (1 - t) ** 2 * p[1] + 2 * (1 - t) * t * c[1] + t * t * e[1]]
const svg = (c: string, w: number, h: number, inner: string) => `<svg class="${c}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`

/* 1. Seven statues of women on a round monument over a green mound. In the dark: a robe, a head and a crown of seven points. */
export function mothers(): string {
  const S = ['#efe4cb', '#e2d4b4', '#f3ead6'], D = '#b9a683'
  const tall = [168, 206, 236, 268, 236, 206, 168], xs = [352, 400, 449, 500, 551, 600, 648]
  const woman = (x: number, h: number, i: number): string => {
    const b = 372, top = b - h, s = S[i % 3], sh = top + 34, w = 27
    const robe = path(s, `M${x - w} ${b}C${x - w + 4} ${b - h * 0.45} ${x - 15} ${sh + 34} ${x - 15} ${sh + 12}Q${x - 14} ${sh} ${x} ${sh - 2}Q${x + 14} ${sh} ${x + 15} ${sh + 12}C${x + 15} ${sh + 34} ${x + w - 4} ${b - h * 0.45} ${x + w} ${b}Z`)
    const fold = [-11, 0, 11].map((d) => path(D, `M${x + d * 0.4 - 1} ${sh + 58}L${x + d * 1.5 - 1.6} ${b - 6}h3.2L${x + d * 0.4 + 1} ${sh + 58}Z`)).join('')
    const head = dot(s, x, top + 17, 12) + path(D, `M${x - 12.5} ${top + 19}Q${x - 13} ${top + 3} ${x} ${top + 3}Q${x + 13} ${top + 3} ${x + 12.5} ${top + 19}Q${x + 8} ${top + 9} ${x} ${top + 9}Q${x - 8} ${top + 9} ${x - 12.5} ${top + 19}Z`)
    const face = dot('#8d7a58', x - 4, top + 18, 1.3) + dot('#8d7a58', x + 4, top + 18, 1.3) + path('#8d7a58', `M${x - 3} ${top + 23}q3 2.4 6 0q-3 1 -6 0Z`)
    // what each one holds, inside her own outline: a bowl, a book, sheaves, a key
    const arms = path(D, `M${x - 14} ${sh + 16}Q${x - 10} ${sh + 40} ${x} ${sh + 40}Q${x + 10} ${sh + 40} ${x + 14} ${sh + 16}L${x + 10} ${sh + 16}Q${x + 7} ${sh + 33} ${x} ${sh + 33}Q${x - 7} ${sh + 33} ${x - 10} ${sh + 16}Z`)
    const thing = [path('#c98b4a', `M${x - 9} ${sh + 25}h18q-2 11 -9 11q-7 0 -9 -11Z`), box('#6e8fa6', x - 7, sh + 22, 14, 17, 1), path('#d8b04a', `M${x - 6} ${sh + 20}l6 22l6 -22q-6 5 -12 0Z`), dot('#c98b4a', x, sh + 32, 7)][i % 4]
    return robe + fold + head + face + arms + thing
  }
  const hill = path('#7fa85a', 'M20 1000C70 900 96 800 168 722C226 660 300 642 372 616L628 616C700 642 774 660 832 722C904 800 930 900 980 1000Z')
  const terr = [[70, 905], [122, 812], [186, 722]].map(([a, y], i) => path(['#93bb68', '#9cc471', '#a9cf7c'][i], `M${a + 12} ${y}Q500 ${y - 34} ${988 - a} ${y}L${994 - a} ${y + 13}Q500 ${y - 20} ${a + 6} ${y + 13}Z`)).join('')
  const stairs = path('#e9dcc0', 'M462 616L538 616L584 1000L416 1000Z') + Array.from({ length: 13 }, (_, i) => { const y = 634 + i * 28, w = 39 + ((y - 616) / 384) * 45; return box('#c4b28d', Math.round(500 - w), y, Math.round(w * 2), 5) }).join('')
  const drum = path('#e7dabd', 'M364 622C334 560 336 470 356 404L644 404C664 470 666 560 636 622Z') + path('#d3c29c', 'M588 404L644 404C664 470 666 560 636 622L590 622C612 560 612 470 588 404Z')
    + [408, 592].map((x) => path('#7b93a3', `M${x - 15} 548V492q15 -19 30 0V548Z`)).join('') + path('#5f4a35', 'M476 622V522Q500 488 524 522V622Z') + box('#c4b28d', 352, 452, 296, 7)
  const top = path('#d9c9a4', 'M322 404L334 372L666 372L678 404Z') + box('#bda985', 322, 396, 356, 9)
  const bloom = Array.from({ length: 46 }, (_, i) => { const x = 150 + rnd(i) * 700; return Math.abs(x - 500) < 74 ? '' : dot(['#e8674f', '#f5c84b', '#f3f0e6', '#c86aa0'][i % 4], x, 700 + rnd(i + 70) * 250, 5 + rnd(i + 9) * 4) }).join('')
  return svg('e-fig is-mothers', 1000, 1000, hill + terr + bloom + stairs + drum + [0, 6, 1, 5, 2, 4, 3].map((i) => woman(xs[i], tall[i], i)).join('') + top)
}

/* 2. Fruit trees pruned like a cup, in March, before the leaves. In the dark: hands with too many fingers. */
export function orchard(): string {
  const tree = (x: number, b: number, k: number, seed: number): string => {
    const bark = '#7a5a44', pale = '#97745a', at = (px: number, py: number): P => [x + px * k, b + py * k]
    const fork = at(0, -250), out = [limb(bark, at(6, 10), at(-16, -120), fork, 74 * k, 58 * k)], buds: string[] = []
    // each finger leans out, stands up and bends back in
    const F: [P, P, number][] = [[[-300, -330], [-196, -640], 38], [[-150, -430], [-84, -742], 38], [[26, -470], [18, -782], 36], [[176, -420], [116, -730], 38], [[310, -310], [214, -610], 38]]
    F.forEach(([c, e, w], i) => {
      const C = at(...c), E = at(...e)
      out.push(limb(i % 2 ? bark : pale, fork, C, E, w * k, 7 * k))
      for (const [j, t] of [0.42, 0.6, 0.76].entries()) {
        const p = on(fork, C, E, t), d = (j + i) % 2 ? 1 : -1, r = rnd(seed + i * 9 + j)
        const tip: P = [p[0] + d * (44 + r * 38) * k, p[1] - (72 + r * 46) * k]
        out.push(limb(bark, p, [p[0] + d * 52 * k, p[1] - 14 * k], tip, 15 * k, 4 * k))
        for (let n = 0; n < 5; n++) { const s = on(p, [p[0] + d * 52 * k, p[1] - 14 * k], tip, 0.3 + n * 0.15); buds.push(dot(n % 2 ? '#f7c3cf' : '#fbe3e6', s[0] + (rnd(seed + n * 3 + j) - 0.5) * 15 * k, s[1] + (rnd(seed + n * 7 + i) - 0.5) * 15 * k, +((7.5 + rnd(n + i + j) * 4) * k).toFixed(1))) }
      }
    })
    // the lime painted on the trunk against pests
    return out.join('') + limb('#f2ede0', at(7, 6), at(-6, -60), at(-6, -118), 72 * k, 66 * k) + buds.join('')
  }
  const ladder = limb('#c79a5e', [716, 1000], [748, 800], [776, 604], 13, 9) + limb('#c79a5e', [800, 1000], [808, 800], [812, 604], 13, 9) + Array.from({ length: 8 }, (_, i) => box('#b1854c', 727 + i * 7, 950 - i * 45, 76 - i * 5, 8)).join('')
  const basket = path('#c79a5e', 'M590 1000L578 930H672L660 1000Z') + box('#a87a43', 574, 924, 102, 12, 5)
  return svg('e-fig is-orchard', 1000, 1000, tree(120, 1000, 0.62, 5) + tree(905, 1000, 0.6, 31) + tree(470, 1000, 1.12, 12) + ladder + basket)
}

/* 3. The monument to the two who led the revolt. One lifts a farm hoe, the other a chain that is broken. In the dark: an axe and a flail. */
export function heroes(): string {
  const B = '#a9743c', L = '#c9935a', D = '#7d5329'
  const man = (x: number, m: number, thing: string): string => {
    const a = (px: number, py: number): P => [x + px * m, py]
    const legs = limb(B, a(-18, 470), a(-40, 580), a(-58, 706), 50, 32) + limb(D, a(20, 470), a(46, 580), a(56, 706), 50, 32) + limb(D, a(-70, 704), a(-84, 704), a(-98, 708), 22, 16) + limb(D, a(46, 704), a(66, 704), a(84, 708), 22, 16)
    const coat = path(B, `M${x - 52} 262Q${x} 238 ${x + 52} 262L${x + 46} 400L${x + 66} 520Q${x} 546 ${x - 66} 520L${x - 46} 400Z`) + path(L, `M${x - 52 * m} 262Q${x - 24 * m} 246 ${x - 6 * m} 246L${x - 14 * m} 528Q${x - 42 * m} 532 ${x - 66 * m} 520L${x - 46 * m} 400Z`) + box(D, x - 50, 396, 100, 14)
    const head = limb(B, [x, 262], [x, 240], [x, 222], 28, 26) + dot(L, x, 196, 34) + path(D, `M${x - 35} 198Q${x - 38} 156 ${x} 156Q${x + 38} 156 ${x + 35} 198Q${x + 22} 176 ${x} 176Q${x - 22} 176 ${x - 35} 198Z`) + dot(D, x - 11, 200, 3) + dot(D, x + 11, 200, 3)
    // the near arm is the raised one; the other goes to the shoulder of the companion
    const up = limb(L, a(-46, 276), a(-96, 236), a(-102, 178), 32, 26) + limb(L, a(-102, 182), a(-108, 120), a(-88, 66), 26, 20) + dot(L, ...a(-86, 58), 15)
    const down = limb(D, a(46, 276), a(86, 304), a(112, 268), 30, 24)
    return thing + down + legs + coat + head + up
  }
  const hoe = limb('#8a6a4a', [246, 470], [262, 200], [272, -70], 13, 12) + path('#8c969b', 'M262 -76L286 -76L288 -54Q236 -46 182 -8Q196 -66 262 -76Z')
  const link = (x: number, y: number, r: number) => q('#8c969b', `<ellipse cx="${x}" cy="${y}" rx="9" ry="16" transform="rotate(${r} ${x} ${y})"/>`)
  const chain = link(748, 40, 0) + link(760, 64, -34) + link(776, 86, -20) + link(781, 114, 8) + link(774, 142, 20) + link(731, 28, 50) + link(712, 8, 38) + link(700, -18, 12)
  const base = path('#ded2b8', 'M210 712H790L806 760H194Z') + box('#cfc1a1', 226, 760, 548, 150) + path('#ded2b8', 'M176 910H824L846 960H154Z') + box('#cfc1a1', 120, 958, 760, 50)
  const plate = box('#8b7a58', 372, 796, 256, 78, 3) + box('#e9dfc8', 396, 818, 208, 7) + box('#e9dfc8', 420, 842, 160, 7)
  const wreath = [[270, 900], [742, 904]].map(([x, y], w) => Array.from({ length: 14 }, (_, i) => dot(i % 3 ? '#5c8f4b' : ['#e8674f', '#f5c84b'][w], x + Math.cos(i * 0.449) * 34, y + Math.sin(i * 0.449) * 34, 11)).join('')).join('')
  return `<svg class="e-fig is-heroes" viewBox="0 -90 1000 1090" aria-hidden="true">${man(372, 1, hoe)}${man(634, -1, chain)}${base}${plate}${wreath}</svg>`
}

/* 4. People in the street on a weekday morning. In the dark: a host with things sticking out of it. */
export function street(): string {
  const skin = ['#8f5f3f', '#c98f66', '#e8b994', '#a97149', '#f0cba8', '#75492f'], hair = ['#2b211c', '#5a3a22', '#8b8b88', '#1f1b1e', '#a7662f'], top = ['#d9543f', '#2f7f8f', '#f0b53c', '#5b6fb5', '#4f8f57', '#e88a6a', '#8a5a94', '#eee6d6'], leg = ['#33415c', '#4b4340', '#2f4a4a', '#6b5a48']
  const who = (i: number, x: number, h: number, thing: string): string => {
    const s = skin[i % 6], c = top[(i * 3 + 1) % 8], l = leg[i % 4], b = 430, hd = b - h, u = h / 200, cx = x, sh = hd + 46 * u, hip = hd + 108 * u
    const d = i % 2 ? 1 : -1, P = (px: number, py: number): P => [cx + px * u * d, hd + py * u]
    const skirt = i % 5 === 2
    const legs = skirt ? path(c, `M${cx - 21 * u} ${hip - 6}L${cx - 34 * u} ${hip + 44 * u}H${cx + 34 * u}L${cx + 21 * u} ${hip - 6}Z`) + limb(s, P(-10, 148), P(-11, 170), P(-12, 200), 13 * u, 11 * u) + limb(s, P(10, 148), P(12, 170), P(14, 200), 13 * u, 11 * u)
      : limb(l, P(-9, 104), P(-12, 150), P(-18, 200), 23 * u, 15 * u) + limb(l, P(9, 104), P(14, 150), P(20, 200), 23 * u, 15 * u)
    const coat = path(c, `M${cx - 25 * u} ${sh + 4 * u}Q${cx} ${sh - 9 * u} ${cx + 25 * u} ${sh + 4 * u}L${cx + 23 * u} ${hip + 8 * u}H${cx - 23 * u}Z`)
    const neck = limb(s, P(0, 50), P(0, 40), P(0, 30), 13 * u, 13 * u), head = dot(s, cx, hd + 21 * u, +(17 * u).toFixed(1))
    const cut = path(hair[i % 5], i % 3 === 0 ? `M${cx - 18 * u} ${hd + 46 * u}Q${cx - 24 * u} ${hd} ${cx} ${hd + 2 * u}Q${cx + 24 * u} ${hd} ${cx + 18 * u} ${hd + 46 * u}L${cx + 12 * u} ${hd + 18 * u}Q${cx} ${hd + 8 * u} ${cx - 12 * u} ${hd + 18 * u}Z` : `M${cx - 18 * u} ${hd + 22 * u}Q${cx - 19 * u} ${hd + 1 * u} ${cx} ${hd + 1 * u}Q${cx + 19 * u} ${hd + 1 * u} ${cx + 18 * u} ${hd + 22 * u}Q${cx + 9 * u} ${hd + 11 * u} ${cx - 2 * u} ${hd + 12 * u}Z`)
    const eyes = dot('#2a1c16', cx - 5 * u + 2 * d, hd + 22 * u, 1.9) + dot('#2a1c16', cx + 5 * u + 2 * d, hd + 22 * u, 1.9)
    const arm = (e: P, w: P) => limb(c, P(22, 56), P(...e), P(...w), 15 * u, 11 * u) + dot(s, ...P(...w), +(6.5 * u).toFixed(1))
    const rest = limb(c, P(-22, 56), P(-32, 84), P(-26, 112), 15 * u, 11 * u) + dot(s, ...P(-26, 116), +(6.5 * u).toFixed(1))
    const T: Record<string, () => string> = {
      broom: () => limb('#b98d55', P(36, 190), P(38, 60), P(44, -84), 7, 6) + path('#d9b45c', `M${P(32, -78).join(' ')}L${P(56, -80).join(' ')}L${P(68, -142).join(' ')}L${P(28, -140).join(' ')}Z`) + arm([36, 70], [39, 82]),
      umbrella: () => limb('#3f5f86', P(34, 96), P(42, 20), P(48, -72), 5, 13) + limb('#3f5f86', P(48, -72), P(49, -84), P(50, -100), 11, 2) + arm([44, 80], [35, 88]),
      wave: () => arm([48, 34], [46, -14]) + [-7, -2, 3, 8].map((k) => limb(s, P(46 + k * 0.6, -14), P(46 + k, -24), P(46 + k * 1.4, -34), 5, 4)).join(''),
      child: () => limb('#e88a6a', P(-14, 44), P(-16, 18), P(-12, -14), 20, 30) + limb('#e88a6a', P(14, 44), P(16, 18), P(12, -14), 20, 30) + path('#f0b53c', `M${cx - 19 * u} ${hd - 6 * u}L${cx - 14 * u} ${hd - 50 * u}H${cx + 14 * u}L${cx + 19 * u} ${hd - 6 * u}Z`) + dot(s, cx, hd - 64 * u, +(15 * u).toFixed(1)) + path(hair[0], `M${cx - 16 * u} ${hd - 62 * u}Q${cx} ${hd - 92 * u} ${cx + 16 * u} ${hd - 62 * u}Q${cx} ${hd - 74 * u} ${cx - 16 * u} ${hd - 62 * u}Z`) + limb('#f0b53c', P(12, -44), P(34, -56), P(42, -88), 10, 7) + arm([34, 62], [18, 34]),
      bag: () => arm([32, 84], [27, 112]) + box('#eadfca', cx + (d > 0 ? 14 : -48) * u, hip + 8 * u, 34 * u, 40 * u) + limb('#d99a4e', [cx + 24 * u * d, hip + 12 * u], [cx + 28 * u * d, hip - 14 * u], [cx + 40 * u * d, hip - 44 * u], 10, 7),
      skis: () => limb('#c4483a', P(30, 176), P(26, 20), P(16, -150), 9, 8) + limb('#c4483a', P(40, 176), P(38, 20), P(32, -146), 9, 8) + limb('#c4483a', P(16, -150), P(14, -166), P(4, -172), 8, 4) + limb('#c4483a', P(32, -146), P(30, -164), P(20, -172), 8, 4) + arm([38, 74], [32, 80]),
      none: () => limb(c, P(22, 56), P(33, 84), P(26, 112), 15 * u, 11 * u) + dot(s, ...P(26, 116), +(6.5 * u).toFixed(1)),
    }
    return legs + rest + neck + coat + head + cut + eyes + T[thing]()
  }
  const crowd: [number, number, string][] = [[60, 176, 'none'], [150, 190, 'umbrella'], [236, 168, 'bag'], [330, 196, 'broom'], [420, 174, 'none'], [505, 186, 'child'], [606, 170, 'bag'], [690, 192, 'skis'], [780, 176, 'none'], [872, 206, 'wave'], [968, 178, 'bag'], [1052, 190, 'broom'], [1140, 172, 'none'], [1222, 194, 'umbrella'], [1310, 178, 'child'], [1412, 188, 'skis'], [1500, 170, 'none'], [1580, 190, 'umbrella'], [1676, 176, 'bag'], [1750, 188, 'none']]
  const back = Array.from({ length: 21 }, (_, i) => who(i + 3, 14 + i * 90, 150 + rnd(i) * 26, 'none')).join('')
  return svg('e-street', 1800, 430, `<g transform="translate(0 -22)">${back}</g>` + crowd.map(([x, h, t], i) => who(i, x, h, t)).join(''))
}

/* 0. The sign by the road. In the dark, a board with nothing to read. The name has its outline from the start; only the light is missing. */
export const board = (lines: string[]) => svg('e-fig is-sign', 1000, 1000, box('#8d969b', 188, 610, 30, 390) + box('#8d969b', 782, 610, 30, 390) + box('#eef2ef', 60, 380, 880, 300, 22) + box('#2d6a4a', 76, 396, 848, 268, 14)
  + lines.map((s, i) => q('#ffffff', `<text x="500" y="${lines.length > 1 ? 512 + i * 100 : 560}" text-anchor="middle">${s}</text>`)).join('') + path('#7fa85a', 'M110 1000q20 -80 34 -4q18 -96 40 -2q20 -70 38 6ZM730 1000q24 -90 44 -4q16 -70 40 0q22 -84 44 4Z'))

/* Behind everything: mountains. In front: fields and the road that goes past the four places. */
export function mountains(): string {
  const ridge = (day: string, snow: string, n: number, b: number, h: number, seed: number): string => {
    const pts: P[] = Array.from({ length: n + 1 }, (_, i) => [(i / n) * 2400, b - (i % 2 ? h * (0.62 + rnd(seed + i) * 0.38) : h * (0.1 + rnd(seed + i) * 0.22))])
    const caps = pts.filter((_, i) => i % 2).map(([x, y], i) => path(snow, `M${f1(x)} ${f1(y)}L${f1(x + 34 + rnd(i) * 10)} ${f1(y + 46)}L${f1(x + 12)} ${f1(y + 36)}L${f1(x - 4)} ${f1(y + 54)}L${f1(x - 18)} ${f1(y + 36)}L${f1(x - 36)} ${f1(y + 48)}Z`)).join('')
    return path(day, `M0 400L${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L')}L2400 400Z`) + (snow ? caps : '')
  }
  return `<svg class="e-far" viewBox="0 0 2400 400" preserveAspectRatio="none" aria-hidden="true"><g class="is-f1">${ridge('#8fb2cc', '#f7fafc', 15, 400, 330, 4)}</g><g class="is-f2">${ridge('#6d97b1', '', 21, 400, 200, 40)}</g></svg>`
}
export function ground(): string {
  const rows = Array.from({ length: 60 }, (_, i) => path(['#87ad5c', '#a8c56e', '#94b963', '#b9cf7a'][i % 4], `M${i * 84} 34L${i * 84 + 70} 34L${i * 84 + 20} 112L${i * 84 - 70} 112Z`)).join('')
  return `<svg class="e-soil" viewBox="0 0 5000 260" preserveAspectRatio="none" aria-hidden="true">${path('#9abf68', `M0 260V26${Array.from({ length: 25 }, (_, i) => `Q${i * 200 + 100} ${i % 2 ? 4 : 30} ${(i + 1) * 200} ${14 + (i % 3) * 5}`).join('')}V260Z`)}${rows}${path('#cdbf9f', 'M0 112H5000V200H0Z')}${Array.from({ length: 50 }, (_, i) => box('#f3ead2', i * 100 + 20, 153, 52, 5)).join('')}${path('#86ab58', 'M0 200H5000V260H0Z')}</svg>`
}
