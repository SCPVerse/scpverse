// SCP-2602: what is in the envelope. Three black and white prints, and the brick-red pencil that marks what is odd in them.
const n = (v: number) => Math.round(v * 10) / 10
const P = (d: string, f: string, more = '') => `<path d="${d}" fill="${f}" ${more}/>`
const S = (d: string, s: string, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
const R = (x: number, y: number, w: number, h: number, f: string, more = '') => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" fill="${f}" ${more}/>`
const E = (x: number, y: number, a: number, b: number, f: string, more = '') => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(a)}" ry="${n(b)}" fill="${f}" ${more}/>`
const many = (k: number, f: (i: number) => string) => Array.from({ length: k }, (_, i) => f(i)).join('')
const INK = ['#16191a', '#25292a', '#3a3f3f', '#565c5b', '#7b817e', '#a3a8a2', '#c8cbc3', '#e6e7df']
/** A line of the red pencil. `i` is when it is drawn. */
const pen = (d: string, i = 0, w = 3.4) => `<path class="xb-red" pathLength="1" style="--i:${i}" d="${d}" fill="none" stroke="#b8432b" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`

function entrance(): string {
  const fl = 214
  const tiles = many(9, (r) => {
    const a = fl + (146 * r * r) / 81
    const b = fl + (146 * (r + 1) * (r + 1)) / 81
    const at = (y: number, c: number) => 240 + (c - 8) * (12 + (y - fl) * 0.42)
    return many(16, (c) => ((r + c) % 2 ? P(`M${n(at(a, c))} ${n(a)}H${n(at(a, c + 1))}L${n(at(b, c + 1))} ${n(b)}H${n(at(b, c))}z`, INK[4 + (r > 4 ? 1 : 0)]) : ''))
  })
  const spine = (i: number, x: number, y: number, h: number) => R(x, y - h, 9 + (i % 3) * 2, h, INK[[2, 5, 3, 6, 1, 4, 7][i % 7]]) + R(x, y - h + 5, 9 + (i % 3) * 2, 2, INK[6], 'opacity=".5"')
  const shelf = (y: number, k: number, s: number) => { let x = -72; return many(k, (i) => { const o = spine(i + s, x, y, 27 + ((i * 7 + s) % 5) * 3); x += 10 + ((i + s) % 3) * 2; return o }) }
  return R(0, 0, 480, 360, INK[5]) + R(0, 0, 480, 30, INK[3]) + R(0, 30, 480, 5, INK[6])
    // the way in, too bright for the film
    + P('M176 214V92a64 58 0 0 1 128 0v122z', INK[2]) + P('M186 214V96a54 50 0 0 1 108 0v118z', INK[7]) + S('M240 47v167M187 98h106', INK[3], 5) + R(196, 116, 36, 40, '#fff') + R(248, 116, 36, 40, '#fff')
    + many(2, (i) => R(i ? 388 : 34, 35, 58, 180, INK[6]) + R(i ? 388 : 34, 35, 10, 180, INK[7]) + R((i ? 388 : 34) + 46, 35, 12, 180, INK[4]) + R((i ? 388 : 34) - 8, 35, 74, 12, INK[7]) + R((i ? 388 : 34) - 8, 202, 74, 13, INK[4]))
    + R(316, 92, 56, 66, INK[2]) + R(320, 96, 48, 58, INK[6]) + many(4, (i) => R(325 + (i % 2) * 21, 101 + Math.floor(i / 2) * 26, 17, 21, INK[7])) + `<circle cx="136" cy="92" r="21" fill="${INK[1]}"/><circle cx="136" cy="92" r="17" fill="${INK[7]}"/>` + S('M136 92V80M136 92l9 5', INK[0], 2.4)
    + R(0, fl, 480, 146, INK[6]) + tiles + P('M186 214h108l66 146H120z', '#fff', 'opacity=".36"') + R(0, fl - 1, 480, 3, INK[3])
    + `<g class="xb-hot-a">${E(240, 326, 96, 12, INK[0], 'class="xb-shadow" opacity=".5"')}<g class="xb-cart"><g transform="translate(240 286)">`
    + R(-86, -118, 7, 122, INK[1]) + R(79, -118, 7, 122, INK[1]) + S('M-83 -116q-24 -4 -24 12', INK[1], 6) + shelf(-64, 12, 0) + R(-82, -64, 164, 7, INK[1]) + shelf(-6, 12, 3) + R(-82, -6, 164, 8, INK[0]) + R(-82, -6, 164, 2, INK[4])
    + many(2, (i) => `<g transform="translate(${i ? 72 : -72} 11)"><circle r="9" fill="${INK[0]}"/><circle r="3.500" fill="${INK[5]}"/></g>`) + '</g></g></g>'
    + pen('M340 308l-7 -0M340 308V328M334 328h12M336 308h9', 0) + pen('M352 318q18 -14 30 -34', 1) + pen('M174 336q66 14 132 0', 2)
}

function hall(): string {
  const cx = 240
  const cy = 252
  const seat = (i: number) => { const a = ((i + 0.5) / 12) * Math.PI * 2; return [cx + Math.cos(a) * 188, cy + Math.sin(a) * 62, Math.sin(a)] }
  const stool = (i: number) => { const [x, y, d] = seat(i); const k = 0.86 + d * 0.22; return `<g transform="translate(${n(x)} ${n(y)}) scale(${n(k * 10) / 10})">${E(0, 15, 17, 5, INK[0], 'opacity=".4"')}${P('M-13 -2h26l-3 17h-20z', INK[3])}${E(0, -3, 15, 6, INK[6])}</g>` }
  const back = many(12, (i) => (seat(i)[2] < 0 ? stool(i) : ''))
  const front = many(12, (i) => (seat(i)[2] >= 0 ? stool(i) : ''))
  const shelf = (m: string) => `<g transform="${m}">${P('M0 34L112 70V206L0 268z', INK[1])}${many(5, (r) => { const a = 48 + r * 42; const b = 78 + r * 25; return P(`M6 ${a}L106 ${b}V${b + 20}L6 ${a + 35}z`, INK[0]) + S(`M6 ${a + 36}L106 ${b + 21}`, INK[4], 2.6) })}</g>`
  return R(0, 0, 480, 360, INK[4]) + P('M0 0H480L368 70H112z', INK[2]) + many(5, (i) => S(`M${i * 120} 0L${112 + i * 64} 70`, INK[1], 4)) + R(112, 70, 256, 138, INK[5])
    + many(3, (i) => P(`M${136 + i * 76} 190v-70a28 30 0 0 1 56 0v70z`, INK[7]) + S(`M${164 + i * 76} 92v98M${137 + i * 76} 128h54M${137 + i * 76} 158h54`, INK[4], 2.6))
    + P('M112 206H368L480 280V360H0V280z', INK[3]) + many(3, (i) => P(`M${140 + i * 76} 208h48L${200 + (i - 1) * 190 + 30} 360H${200 + (i - 1) * 190 - 60}z`, INK[5], 'opacity=".5"')) + shelf('') + shelf('translate(480 0) scale(-1 1)')
    + many(2, (i) => S(`M${160 + i * 160} 34V74`, INK[0], 3) + P(`M${142 + i * 160} 90q18 -30 36 0z`, INK[1]) + E(160 + i * 160, 90, 18, 4, '#fff'))
    + back + '<g class="xb-hot-b">' + E(cx, cy + 44, 158, 34, INK[0], 'opacity=".42"') + P(`M${cx - 58} ${cy + 6}h116l12 40H${cx - 70}z`, INK[2]) + P(`M${cx - 150} ${cy - 4}q2 58 150 60q148 -2 150 -60z`, INK[3]) + S(`M${cx - 120} ${cy + 26}l16 8M${cx + 40} ${cy + 46}l24 -6M${cx + 100} ${cy + 24}l10 12`, INK[2], 2.6)
    + E(cx, cy - 4, 150, 40, INK[6]) + S(`M${cx - 96} ${cy - 14}q40 12 74 4t60 10M${cx + 30} ${cy + 18}q34 -10 62 -4`, INK[5], 2.6) + E(cx - 26, cy - 14, 84, 14, '#fff', 'opacity=".3"') + '</g>' + front
    + many(12, (i) => { const [x, y] = seat(i); return pen(`M${n(x - 8)} ${n(y - 6)}l6 7l12 -16`, i, 4) })
}

/** Looking down. Each flight is one side of a square that turns and gets smaller. */
export const FLIGHTS = 11
function stairs(): string {
  const k = 0.845
  const p = (i: number, s = 1) => { const a = -Math.PI * 0.75 + (i * Math.PI) / 2 + 0.09; const r = 342 * k ** i * s; return [n(240 + Math.cos(a) * r * 1.06), n(188 + Math.sin(a) * r * 0.84)] }
  const tone = (i: number) => { const v = Math.round(214 - i * 15.500); return (m: number) => `rgb(${Math.round(v * m)} ${Math.round((v + 3) * m)} ${Math.round(v * m * 0.98)})` }
  // the landing somebody took the picture from
  let o = R(0, 0, 480, 360, INK[5]) + many(12, (i) => S(`M${-20 + i * 46} -10L${-70 + i * 52} 370`, INK[4], 2.4)) + many(16, (i) => S(`M${n(-20 + ((i * 7) % 12) * 46)} ${20 + i * 23}h44`, INK[4], 2))
  o += S(`M${p(0)}L${p(1)}L${p(2)}L${p(3)}L${p(4)}`, INK[1], 13)
  for (let i = 0; i <= FLIGHTS; i++) {
    const c = tone(i)
    const [a, b, q, r] = [p(i), p(i + 1), p(i + 1, 0.8), p(i, 0.8)]
    const [e, f] = [p(i + 5), p(i + 4)]
    // the wall below the banister, then the steps
    o += P(`M${r}L${q}L${e}L${f}z`, c(0.42))
    if (i === FLIGHTS) break
    o += `<g class="xb-fl" style="--i:${i}">` + P(`M${a}L${b}L${q}L${r}z`, c(1))
    const st = 9
    for (let j = 1; j < st; j++) { const t = j / st; o += S(`M${n(a[0] + (b[0] - a[0]) * t)} ${n(a[1] + (b[1] - a[1]) * t)}L${n(r[0] + (q[0] - r[0]) * t)} ${n(r[1] + (q[1] - r[1]) * t)}`, c(0.62), Math.max(0.8, 3 - i * 0.2)) }
    o += S(`M${r}L${q}`, c(0.24), Math.max(1.2, 7 - i * 0.5)) + '</g>'
  }
  const [cx, cy] = [240, 188]
  o += `<g class="xb-hot-c"><circle cx="${cx}" cy="${cy}" r="46" fill="#050707" opacity=".5"/><circle cx="${cx}" cy="${cy}" r="26" fill="#050707"/><circle class="xb-deep" cx="${cx}" cy="${cy}" r="5" fill="#d8dccf"/></g>`
  for (let i = 0; i < FLIGHTS; i++) { const [a, q] = [p(i, 0.9), p(i + 1, 0.9)]; const m = [(a[0] + q[0]) / 2, (a[1] + q[1]) / 2]; const l = Math.max(3.500, 12 * k ** i); const d = i % 2 ? [l, 0] : [0, l]; o += pen(`M${n(m[0] - d[0])} ${n(m[1] - d[1] + (i ? 0 : 3))}L${n(m[0] + d[0])} ${n(m[1] + d[1])}`, i, Math.max(2, 5 - i * 0.3)) }
  return o
}
/** The print, and where on it the odd thing is, in per cent: left, top, width, height. */
export const PRINT: { svg: () => string; hot: [number, number, number, number] }[] = [
  { svg: entrance, hot: [27, 44, 48, 50] },
  { svg: hall, hot: [10, 50, 80, 42] },
  { svg: stairs, hot: [32, 32, 36, 42] },
]
