// What a nail leaves in raw plaster (SCP-2439): the words of the prisoners, wide and pressed hard; the other hand, tall and thin;
// and a few drawings. Every stroke is a separate pull of the nail, so it runs past its corners. The words come from r2439.ts.

/** Strokes on a grid 4 wide and 6 high: pairs of digits x y, one group for each time the nail is lifted. */
const G: Record<string, string> = {
  A: '062046 1434', B: '003041323303 0006 033344453606', C: '4130100105163645', D: '003041453606 0006', E: '40000646 0333', F: '400006 0333', G: '41301001051636454323', H: '0006 4046 0343', I: '0006', J: '3035261605', K: '0006 400346', L: '000646', M: '0600234046',
  N: '06004640', O: '103041453616050110', P: '06003041423303', Q: '103041453616050110 2446', R: '06003041423303 1346', S: '4130100102334445361605', T: '0040 2026', U: '000516364540', V: '002640', W: '0016233640', X: '0046 4006', Y: '002340 2326', Z: '00400646', 
  0: '103041453616050110 3115', 1: '012026', 2: '0110304142060646', 3: '00402344453606', 4: '30044434 3036', 5: '4000023344453606', 6: '40100105163645443303', 7: '004016', 8: '1030413313020110 133344453616050413', 9: '4231201102133342 4246', '.': '0606', ',': '2517',
}
export type Hand = 'them' | 'other'
const dice = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647 - 0.5
}
const f = (n: number) => n.toFixed(2)

/** A line, or several, cut into the wall. `gone`: with the scratches that cancel it. */
export function scratch(lines: string[], hand: Hand, gone = false): string {
  const tall = hand === 'other' ? 1.5 : 1, slim = hand === 'other' ? 0.8 : 1, gap = hand === 'other' ? 1.5 : 1.8
  const j = hand === 'other' ? 0.2 : 0.3, over = hand === 'other' ? 0.34 : 0.2, times = hand === 'other' ? 2 : 3
  const r = dice([...lines.join('|')].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 2147483000, 7) + 1)
  const step = 6 * tall + 3.6
  let d = '', cut = '', W = 0
  const pull = (x0: number, y0: number, x1: number, y1: number) => {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = ((x1 - x0) / L) * over, uy = ((y1 - y0) / L) * over
    for (let k = 0; k < times; k++) d += `M${f(x0 - ux * (0.5 + r()) + r() * j)} ${f(y0 - uy * (0.5 + r()) + r() * j)}L${f(x1 + ux * (1 + r()) + r() * j)} ${f(y1 + uy * (1 + r()) + r() * j)}`
  }
  lines.forEach((line, row) => {
    let x = 0
    const y0 = row * step
    for (const c of line) {
      const [base, mark] = c.normalize('NFD')
      if (!G[base]) { x += 2.8; continue }
      const drop = r() * 0.5
      let wide = 0
      for (const s of G[base].split(' ')) {
        const q = (s.match(/\d\d/g) ?? []).map((p): [number, number] => { wide = Math.max(wide, +p[0]); return [x + +p[0] * slim, y0 + drop + +p[1] * tall] })
        for (let i = 1; i < q.length; i++) pull(...q[i - 1], ...q[i])
      }
      const m = x + (wide * slim) / 2, top = y0 + drop
      if (mark === '\u0301') pull(m - 0.2, top - 0.8, m + 0.9, top - 1.9)
      if (mark === '\u0303') { pull(m - 1.6, top - 0.7, m - 0.7, top - 1.6); pull(m - 0.7, top - 1.6, m + 0.6, top - 0.9); pull(m + 0.6, top - 0.9, m + 1.6, top - 1.8) }
      if (mark === '\u0302') { pull(m - 1, top - 0.7, m, top - 1.7); pull(m, top - 1.7, m + 1, top - 0.7) }
      if (mark === '\u0327') pull(m, top + 6 * tall + 0.2, m - 0.5, top + 6 * tall + 1.4)
      x += wide * slim + gap
    }
    W = Math.max(W, x - gap)
  })
  const H = (lines.length - 1) * step + 6 * tall
  if (gone) for (let k = 0; k < 3; k++) cut += `M${f(-0.9 + r())} ${f(1.7 + k * 1.1 + r())}L${f(W + 0.9 + r())} ${f(1.2 + k * 1.3 + r() * 1.6)}`
  return `<svg class="w-s is-${hand}${gone ? ' is-gone' : ''}" viewBox="-1.3 -2.4 ${f(W + 2.6)} ${f(H + 4.4)}" style="--r:${f((W + 2.6) / (H + 4.4))}" aria-hidden="true" focusable="false"><path class="w-lo" d="${d}${cut}" transform="translate(.13 .17)"/><path class="w-in" d="${d}"/>${cut && `<path class="w-cut" d="${cut}"/>`}</svg>`
}

const draw = (cls: string, box: string, d: string) => `<svg class="w-dr is-${cls}" viewBox="${box}" aria-hidden="true" focusable="false"><path class="w-lo" d="${d}" transform="translate(1.6 2.2)"/><path class="w-in" d="${d}"/></svg>`
/** The camera that is not in this room, struck out. */
export const camera = () => draw('cam', '0 0 230 170', 'M24 52 148 30 158 92 34 113ZM26 55 147 33M158 48 196 32 205 88 164 78M88 104 92 138M60 142 128 137M70 70a11 11 0 1 0 22-3 11 11 0 1 0-22 3M8 146 214 12M14 154 222 20M10 18 210 150M18 12 218 142')
/** The old one with the nose over the wall. */
export const kilroy = () => draw('kil', '0 0 300 150', 'M4 92 120 90M176 91 296 88M8 96 118 95M180 95 292 93M112 90C106 34 124 14 149 13 176 14 192 38 186 90M134 90C130 126 137 140 149 140 162 139 166 122 162 90M135 58v13M136 57v14M163 56v13M164 57v13M62 91C60 72 76 70 75 91 76 70 91 72 88 91M210 90C209 71 224 70 223 90 225 70 239 72 236 90M140 14 132 2M150 13 151 0M158 14 168 3')
/** One turn after another, and the last place still free. */
export const turns = () => {
  const man = (x: number, k: number) => `M${x + 9} ${22 + k}a10 10 0 1 0-20 1 10 10 0 1 0 20-1M${x} ${33 + k} ${x + 1} ${76 + k}M${x - 17} ${48 + k} ${x + 17} ${45 + k}M${x + 1} ${75 + k} ${x - 14} ${108 + k}M${x + 1} ${75 + k} ${x + 15} ${107 + k}`
  return draw('men', '0 0 330 125', [28, 82, 136, 190, 244].map((x, i) => man(x, [2, 0, 3, 1, 2][i]) + (i < 4 ? `M${x - 20} 112 ${x + 21} 12M${x - 17} 116 ${x + 25} 16` : '')).join('') + 'M280 116 322 113')
}
/** What is outside: a house, and three people in front of it. */
export const home = () => draw('home', '0 0 310 170', 'M20 152 22 72 78 24 138 70 137 152ZM10 80 78 22M76 22 149 78M62 152 63 106 93 105 94 152M104 88 126 87 127 106 105 107ZM112 36 113 14 127 14 128 60M4 154 304 150M190 76a9 9 0 1 0-18 1 9 9 0 1 0 18-1M181 86v38l-12 27M181 124l12 27M166 100l32-3M236 70a9 9 0 1 0-18 1 9 9 0 1 0 18-1M227 80v44l-12 27M227 124l12 27M210 98l34 3M278 104a8 8 0 1 0-16 1 8 8 0 1 0 16-1M270 113v20l-8 17M270 133l9 17M258 120l25-2')

/** The lamp of the room, and what runs out of it. */
export const lamp = () => `<svg class="w-lamp" viewBox="0 0 320 330" aria-hidden="true" focusable="false"><path d="M160 14v78" stroke="#2f1a1c" stroke-width="9"/><path d="M122 6h76v16h-76z" fill="#5c1c26"/><path d="M128 84h64l10 34h-84z" fill="#2f1a1c"/>
  <path d="M118 116h84c44 20 74 56 84 104H34c10-48 40-84 84-104z" fill="#8c2f39"/><path d="M118 116h30c-40 24-66 60-72 104H34c10-48 40-84 84-104z" fill="#c2505a"/><path d="M34 220h252l-8 16H42z" fill="#5c1c26"/><ellipse cx="160" cy="238" rx="66" ry="30" fill="#fffaf0"/><ellipse cx="160" cy="232" rx="90" ry="8" fill="#5c1c26"/>
  <path d="M196 220h92c4 26-6 32-8 52-2 22-16 22-18 2-1-14-10-15-11 2-2 34-4 54-14 54s-12-24-13-56c-1-18-12-14-14-2-3 14-13 12-13-6z" fill="#17645f"/><path d="M234 236c-2 20 0 44 2 66M272 232c1 12-1 22-3 34" fill="none" stroke="#a6ecdc" stroke-width="5" stroke-linecap="round"/></svg>`
export const bucket = () => `<svg class="w-bk" viewBox="0 0 420 330" aria-hidden="true" focusable="false"><ellipse cx="190" cy="298" rx="184" ry="27" fill="#0a2f30"/><path d="M96 302C40 300 14 292 22 284s60-8 80 2z" fill="#17645f"/><path d="M300 20 214 190" stroke="#e9b48f" stroke-width="13" stroke-linecap="round"/>
  <path d="M84 130h190l-24 166H108z" fill="#e8ddd2"/><path d="M84 130h64l-10 166h-30z" fill="#fffaf0"/><path d="M220 130h54l-24 166h-44z" fill="#bfaea6"/><ellipse cx="179" cy="130" rx="95" ry="22" fill="#5c1c26"/><ellipse cx="179" cy="134" rx="83" ry="16" fill="#17645f"/><path d="M118 134c20 7 60 9 96 4" fill="none" stroke="#a6ecdc" stroke-width="5" stroke-linecap="round"/><path d="M86 134C100 236 262 236 272 134" fill="none" stroke="#5c1c26" stroke-width="6"/>
  <path d="M330 282c-6-28 0-58 20-74 24 14 40 44 40 76 0 14-58 16-60-2z" fill="#f6e6d6"/><path d="M344 284c-2-24 0-44 6-66M362 288c2-24 0-44-8-66M378 284c-2-20-8-38-18-54" stroke="#b99c8c" stroke-width="4" fill="none"/><path d="M300 20 352 212" stroke="#e9b48f" stroke-width="12" stroke-linecap="round"/></svg>`
