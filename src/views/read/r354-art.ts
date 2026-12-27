// What stands on the ground of SCP-354: spruces, the new site behind them, four pencil drawings, the hose, the old photograph.
const rng = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647)
const f = (n: number) => n.toFixed(1)

/** A black spruce: thin, uneven, its branches hanging. */
function spruce(x: number, y: number, h: number, r: () => number): string {
  const w = h * (0.13 + r() * 0.05)
  const rows = Math.round(9 + h / 26)
  const side = (s: number) => Array.from({ length: rows }, (_, i) => {
    const t = (i + 1) / rows
    const reach = w * Math.pow(t, 0.8) * (0.62 + r() * 0.5)
    return [`L${f(x + s * reach)} ${f(y - h + h * 0.94 * t + reach * 0.34)}`, `L${f(x + s * reach * 0.34)} ${f(y - h + h * 0.94 * t - 1)}`]
  })
  const a = side(1).flat().join('')
  const b = side(-1).map((p) => p.reverse()).reverse().flat().join('')
  return `<path d="M${f(x)} ${f(y - h)}${a}L${f(x + 2)} ${f(y)}H${f(x - 2)}${b}Z"/>`
}
function row(seed: number, count: number, y: number, low: number, high: number, gap?: [number, number]): string {
  const r = rng(seed)
  return Array.from({ length: count }, (_, i) => {
    const x = ((i + r() * 0.9) / count) * 1640 - 20
    const h = low + r() * r() * (high - low) + (high - low) * 0.2
    return gap && x > gap[0] && x < gap[1] ? '' : spruce(x, y + r() * 8, h, r)
  }).join('')
}
export const woods = () => `<svg class="r-woods" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <g fill="#a9b3ae">${row(11, 74, 392, 70, 190)}</g>
  <g><path d="M1010 270h330v130h-330z" fill="#a6aaa6"/><path d="M1010 270h330v9h-330z" fill="#b9bdb8"/><path d="M1206 228h84v44h-84z" fill="#9b9f9c"/><path d="M1286 150h3v80h-3z" fill="#8d928f"/><path d="M1036 306h284v10h-284z" fill="#7e8583"/><path d="M1064 306h22v10h-22zM1190 306h22v10h-22z" fill="#e8dcae"/></g>
  <g fill="#7f8d86">${row(29, 58, 402, 90, 230, [1040, 1270])}</g>
  <g fill="#46564e">${row(53, 40, 412, 110, 300, [560, 1300])}</g>
  <g fill="#1f2e28">${row(97, 26, 424, 150, 400, [330, 1390])}</g></svg>`

const P = (d: string, w = 2.6) => `<path d="${d}" stroke-width="${w}"/>`
const hatch = (x: number, y: number, n: number, dx: number, lx: number, ly: number, w = 1.3) => Array.from({ length: n }, (_, i) => P(`M${x + i * dx} ${y + (i % 3)}l${lx} ${ly}`, w)).join('')
/** Quick drawings with a carpenter's pencil, by somebody who had them described. */
export const sketches: Record<'bat' | 'ball' | 'cat' | 'arms', string> = {
  bat: P('M100 62C96 52 92 44 88 36L95 45H105L112 36C108 44 104 52 100 62') + P('M100 60C88 66 86 88 92 104C95 111 98 114 100 120C102 114 105 111 108 104C114 88 112 66 100 60') + P('M91 72C76 54 60 42 42 34C26 44 14 64 8 92C20 84 32 84 40 94C48 84 60 86 66 98C72 90 82 90 91 98') + P('M109 72C124 54 140 42 158 34C174 44 186 64 192 92C180 84 168 84 160 94C152 84 140 86 134 98C128 90 118 90 109 98')
    + P('M42 34C38 54 38 76 40 94M42 34C54 56 62 76 66 98M158 34C162 54 162 76 160 94M158 34C146 56 138 76 134 98', 1.5) + hatch(94, 72, 5, 3, -3, 26) + hatch(16, 74, 7, 9, 8, -22) + hatch(130, 60, 7, 8, 6, 22) + P('M95 51l3 1M105 51l-3 1', 3),
  ball: P('M52 78C52 48 74 28 101 28C130 28 150 50 150 78C150 106 128 126 100 126C74 126 52 106 52 78') + P('M54 74C70 90 130 92 148 72', 1.6) + P('M80 46C86 40 94 38 102 38', 3.4) + hatch(72, 100, 13, 5.6, 9, 17) + hatch(100, 90, 9, 5, 8, 16) + P('M4 40L46 58M0 78H40M8 118L48 100M196 40L156 58M200 78H162M192 118L154 100', 2) + P('M62 142C84 148 118 148 140 142', 1.5),
  cat: P('M40 72C34 66 28 58 30 46L40 54H50L60 44C64 54 62 64 58 70C78 62 112 62 130 72C146 80 150 92 152 108L158 132H146L138 110C130 104 120 102 112 104L110 132H98L96 106C84 108 76 106 70 102L66 132H54L52 96C44 92 38 84 40 72') + P('M148 86C166 82 180 66 176 42C174 34 182 28 188 34', 2.6) + P('M58 70L74 84L92 66L106 88L126 70L136 94M74 84L70 102M106 88L112 104M52 96L74 84', 1.5) + P('M37 62l6 2M50 64l6-3', 3) + hatch(80, 88, 8, 6, -5, 12) + P('M20 134H176', 1.4) + P('M92 66l-4 -14l12 13M118 68l2-15l9 19', 2),
  arms: P('M6 128C40 122 68 130 100 126C134 122 164 130 196 126', 1.8) + P('M30 126C22 92 14 62 30 38C38 26 52 34 46 46C42 54 36 50 38 46M46 126C38 96 32 70 38 60') + P('M66 126C58 86 60 44 74 18C82 6 96 14 90 26C86 32 80 28 82 24M84 126C76 92 78 58 84 38') + P('M104 126C108 96 98 74 108 52C116 38 130 48 122 58M120 126C124 104 116 84 118 66') + P('M136 126C146 92 132 58 146 30C152 16 168 22 162 34C158 42 152 38 154 32M154 126C160 96 150 68 156 46') + P('M170 126C176 104 170 90 180 74C186 66 194 72 190 80M182 126C186 110 182 98 186 88')
    + [[36, 106], [30, 84], [28, 64], [70, 104], [68, 80], [72, 56], [110, 104], [106, 82], [144, 106], [143, 82], [144, 58], [175, 108]].map(([x, y]) => P(`M${x} ${y}c3 -3 7 -2 7 1c0 3 -5 4 -7 1`, 1.4)).join('') + P('M20 138C60 134 130 142 184 136', 1.4),
}
export const sketch = (k: keyof typeof sketches) => `<svg class="r-sk" viewBox="0 0 200 150" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${sketches[k]}</svg>`

/** The old photograph, drawn: the same trees, and a pool small enough to look round. The pencil mark is where the stake is. */
export const photo = (label: string) => `<svg class="r-ph" viewBox="0 0 320 214" role="img" aria-label="${label}">
  <path d="M0 0h320v214H0z" fill="#f1ece0"/><g><path d="M12 12h296v190H12z" fill="#c9c6b4"/><path d="M12 80h296v122H12z" fill="#a1957b"/>
  <g fill="#6f7664" transform="translate(12 -46) scale(.185 .32)">${row(29, 46, 402, 90, 230)}</g><path d="M12 84C90 78 220 90 308 82V96C210 104 100 92 12 98z" fill="#8a836a"/>
  <ellipse cx="170" cy="146" rx="62" ry="17" fill="#8d6350" opacity=".6"/><ellipse cx="172" cy="146" rx="48" ry="11" fill="#7e3a30"/><path d="M142 143h34M168 149h30" stroke="#b98476" stroke-width="1.6"/></g>
  <path d="M236 116L223 136M223 136l1-11M223 136l9-6" fill="none" stroke="#23262a" stroke-width="4" stroke-linecap="round"/></svg>`

/** The hose, from the pump that was never switched on to the liquid. */
export const hose = () => {
  const d = 'M-30 66C120 20 250 34 330 96C410 158 560 176 640 122C716 70 800 92 820 170C828 204 826 226 822 250'
  return `<svg class="r-hose" viewBox="0 0 900 260" aria-hidden="true"><g fill="none" stroke-linecap="butt"><path d="${d}" stroke="#2a100c" stroke-width="40" opacity=".35" transform="translate(6 15)"/><path d="${d}" stroke="#6f5a33" stroke-width="36"/><path d="${d}" stroke="#b79a5b" stroke-width="30"/><path d="${d}" stroke="#d3bb80" stroke-width="13" transform="translate(-2 -5)"/><path d="${d}" stroke="#7d6538" stroke-width="30" stroke-dasharray="1.500 8" opacity=".5"/></g>
  <g transform="translate(330 96) rotate(38)"><path d="M-26 -23h52v46h-52z" fill="#777c7c"/><path d="M-26 -23h52v14h-52z" fill="#a9adab"/><path d="M-10 -27h9v54h-9zM8 -27h9v54H8z" fill="#5b6061"/></g></svg>`
}
