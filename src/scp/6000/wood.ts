// The wood of SCP-6000: one drawing as tall as the story, behind the words. Trunks run down it from the first line to the last. At the
// top they are crooked and lean into the text; further down they straighten into posts, their branches meet and become boards, and books
// fill the bays. Everything is measured from where the text landed, so a board always lies under the piece of story that stands on it.
// s(y) is how much of a tree is already furniture (0 to 1); fit() cuts the left and right edge of the text along the crooked trunks.
const rnd = (n: number) => { let a = n; return () => { a = (a * 1664525 + 1013904223) >>> 0; return a / 4294967296 } }
const lerp = (a: number, b: number, k: number) => a + (b - a) * k
const smooth = (a: number, b: number, v: number) => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k) }
const f = (n: number) => n.toFixed(1)
const wob = (y: number, p: number) => 0.5 + 0.27 * Math.sin(y / 171 + p) + 0.15 * Math.sin(y / 83 + p * 2.3) + 0.08 * Math.sin(y / 37 + p * 5)

interface Trunk { mid(y: number): number; half(y: number): number; near: boolean; p: number }
const BLANK = ['#7a4e2e', '#8a5c38', '#6b4327', '#96683f', '#5f3b24'], FULL = ['#8c3b2c', '#3f6b52', '#2f5670', '#a87b2f', '#6d3f58', '#7a4e2e', '#4a6a35', '#b0693a']

/** Books standing on a board, from x0 to x1. `gap` leaves the hole of the one that was taken. */
export function books(x0: number, x1: number, y: number, tall: number, seed: number, titled: boolean, full: number, gap?: [number, number]): string {
  const r = rnd(seed), out: string[] = []
  let x = x0 + 3 + r() * 8
  while (x < x1 - 14) {
    const w = 13 + r() * 21, h = tall * (0.66 + r() * 0.34)
    if (gap && x + w > gap[0] && x < gap[1]) { x = gap[1]; continue }
    if (x + w > x1 - 3) break
    if (r() > full) { x += w * (1 + r() * 2.4); continue }
    const c = (titled ? FULL : BLANK)[Math.floor(r() * (titled ? 8 : 5))]
    out.push(`<path fill="${c}" d="M${f(x)} ${f(y)}v${f(-h)}h${f(w)}v${f(h)}z"/><path fill="#fff" opacity=".13" d="M${f(x)} ${f(y)}v${f(-h)}h3v${f(h)}z"/><path fill="#000" opacity=".25" d="M${f(x + w - 3)} ${f(y)}v${f(-h)}h3v${f(h)}z"/>`)
    if (titled) out.push(`<path fill="#f0d9a0" opacity=".75" d="M${f(x + 5)} ${f(y - h * 0.82)}h${f(w - 10)}v3h${f(10 - w)}zM${f(x + w / 2 - 1.5)} ${f(y - h * 0.7)}h3v${f(h * (0.2 + r() * 0.2))}h-3zM${f(x + 5)} ${f(y - h * 0.14)}h${f(w - 10)}v2h${f(10 - w)}z"/>`)
    x += w + 1
  }
  return out.join('')
}

/** A leaf that slowly becomes a page, with or without writing on it. */
function leaf(x: number, y: number, size: number, turn: number, s: number, ink: boolean, tone: number): string {
  const a = size, b = size * lerp(0.44, 0.7, s), c = lerp(0.05, 0.92, s)
  const shape = `M${f(-a / 2)} 0C${f(-a * 0.42 - a * 0.08 * s)} ${f(-b * 0.62 * (0.4 + c))} ${f(a * 0.2)} ${f(-b * 0.75)} ${f(a / 2)} ${f(-b * 0.5 * s)}L${f(a / 2)} ${f(b * 0.5 * s)}C${f(a * 0.2)} ${f(b * 0.75)} ${f(-a * 0.42 - a * 0.08 * s)} ${f(b * 0.62 * (0.4 + c))} ${f(-a / 2)} 0Z`
  const col = s > 0.55 ? '#e9dcb8' : ink ? ['#b9cf83', '#a9c574', '#c9d897'][tone] : ['#2f6b43', '#3d7d4c', '#25583a'][tone]
  const lines = ink ? [-0.2, 0, 0.2].map((k, i) => `M${f(-a * 0.24)} ${f(b * k)}q3-4 6 0t6 0t6 0${a > 40 ? 't6 0' : ''}${i === 1 && a > 34 ? 't6 0' : ''}`).join('') : `M${f(-a / 2)} 0L${f(a * 0.42)} 0`
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(turn)})"><path fill="${col}" d="${shape}"/><path fill="none" stroke="${ink ? '#26351c' : '#0e2a1c'}" stroke-width="${ink ? 1.5 : 1.2}" opacity="${ink ? 0.8 : 0.5}" d="${lines}"/></g>`
}

export function grow(story: HTMLElement, svg: SVGSVGElement): void {
  const W = story.clientWidth, small = W < 760, col = story.querySelector<HTMLElement>('.g-col')!
  const colL = col.offsetLeft, colR = colL + col.offsetWidth
  const cuts = [...story.querySelectorAll<HTMLElement>('.g-say')], top = (e: HTMLElement) => e.offsetTop + col.offsetTop
  let H = story.offsetHeight
  const s = (y: number) => smooth(H * 0.09, H * 0.5, y)
  const reach = small ? 25 : 118, rest = small ? 12 : 44
  // the edge of the trunk nearest to the words, on each side
  const eL = (y: number) => colL - rest + reach * (1 - s(y)) * wob(y, 0.6)
  const eR = (y: number) => colR + rest - reach * (1 - s(y)) * wob(y, 3.9)
  const kept = new Map<HTMLElement, number[]>()
  // cutting the edge changes the height, and the height moves the trunks: again until it holds still. From the
  // third time on a cut may only get wider, or a line could come and go forever
  for (let pass = 0, was = ''; pass < 12; pass++) {
    for (const e of cuts) {
      const y0 = top(e), h = e.offsetHeight
      for (const side of ['l', 'r'] as const) {
        const cut = e.querySelector<HTMLElement>(`.g-cut.is-${side}`)
        if (!cut) continue
        const old = pass > 2 ? kept.get(cut) : undefined, now: number[] = [], pts: string[] = [], air = small ? 13 : 30
        let most = 0
        for (let y = -20; y <= h + 6; y += 20) {
          const w = Math.max(0, old?.[now.length] ?? 0, side === 'l' ? eL(y0 + y) - colL + air : colR - eR(y0 + y) + air)
          now.push(w)
          most = Math.max(most, w)
          pts.push(`${side === 'l' ? f(w) : `calc(100% - ${f(w)}px)`} ${y}px`)
        }
        kept.set(cut, now)
        cut.style.width = `${f(most)}px`
        cut.style.height = `${h}px`
        const [a, b] = side === 'l' ? ['0', '0'] : ['100%', '100%']
        cut.style.shapeOutside = most < 1 ? 'none' : `polygon(${a} -20px, ${pts.join(', ')}, ${b} ${h + 6}px)`
      }
    }
    H = story.offsetHeight
    const now = `${H} ${cuts.map(top).join()}`
    if (now === was) break
    was = now
  }
  const half = (w: number, thin: number, p: number) => (y: number) => lerp(w * (0.86 + 0.28 * wob(y * 1.4, p + 2)), thin, s(y)) / 2
  const hw = small ? half(54, 13, 1) : half(88, 28, 1)
  const trunks: Trunk[] = [
    { near: true, p: 0.6, half: hw, mid: (y) => eL(y) - hw(y) },
    { near: true, p: 3.9, half: hw, mid: (y) => eR(y) + hw(y) },
  ]
  if (!small) {
    const side = colL - rest
    for (const [at, w, p] of [[0.5, 60, 1.7], [0.04, 100, 5.2]] as const) if (side * (0.92 - at) > 96) {
      const h2 = half(w, 24, p)
      trunks.push({ near: false, p, half: h2, mid: (y) => side * at + (wob(y, p) - 0.5) * 96 * (1 - s(y)) }, { near: false, p: p + 2, half: h2, mid: (y) => W - side * at + (wob(y, p + 2) - 0.5) * 96 * (1 - s(y)) })
    }
  }
  trunks.sort((a, b) => a.mid(H) - b.mid(H))

  // boards: one under every piece of the story, and in the side bays enough of them in between
  const under = [...story.querySelectorAll<HTMLElement>('[data-board]')].map((e) => ({ y: top(e) + e.offsetHeight + (small ? 18 : 20), row: e.dataset.board, h: e.offsetHeight }))
  const sky = story.querySelector<HTMLElement>('.g-sky')!, skyY = top(sky), skyH = sky.offsetHeight
  story.style.setProperty('--sky', `${skyY}px`)
  const filled = under.find((b) => b.row === 'blank')?.y ?? H, named = under.find((b) => b.row === 'named')?.y ?? H
  const back: string[] = [], wood: string[] = [], front: string[] = []
  const r = rnd(60)

  const board = (x0: number, x1: number, y: number, p: number) => {
    const k = s(y), mid = (x0 + x1) / 2, L = x1 - x0
    if (k > 0.34) {
      const sag = (1 - k) * (small ? 16 : 34), th = lerp(8, small ? 13 : 19, k), tilt = (1 - k) * 26 * (p % 2 ? 1 : -1)
      wood.push(`<path fill="url(#g-bark)" d="M${f(x0)} ${f(y - tilt)}Q${f(mid - L * 0.1)} ${f(y + sag)} ${f(x1)} ${f(y + tilt)}v${f(th)}Q${f(mid)} ${f(y + sag + th * lerp(1.8, 1, k))} ${f(x0)} ${f(y - tilt + th)}Z"/><path fill="none" stroke="#fff3d6" stroke-opacity="${f(0.1 + k * 0.25)}" stroke-width="2" d="M${f(x0)} ${f(y - tilt + 1)}Q${f(mid - L * 0.1)} ${f(y + sag + 1)} ${f(x1)} ${f(y + tilt + 1)}"/><path fill="#000" opacity="${f(k * 0.35)}" d="M${f(x0)} ${f(y + th)}h${f(L)}v10h${f(-L)}z"/>`)
      return
    }
    // still two branches that have not met
    for (const d of [1, -1]) {
      const len = L * (0.2 + 0.8 * k) * (0.75 + 0.3 * wob(y, p)), a = d > 0 ? x0 : x1, up = (small ? 5 : 13) * (1 - k) * (0.4 + r()), n = 2 + Math.floor(r() * 4), th = lerp(15, 11, k)
      const e = a + d * len
      wood.push(`<path fill="url(#g-bark)" d="M${f(a - d * 8)} ${f(y - 6)}Q${f(a + d * len * 0.5)} ${f(y + 9)} ${f(e)} ${f(y - up)}Q${f(a + d * len * 0.5)} ${f(y + 9 + th)} ${f(a - d * 8)} ${f(y + th + 5)}Z"/>`)
      for (let i = 0; i < n; i++) {
        const u = 0.4 + r() * 0.62, low = r() > 0.45, left = d > 0
        front.push(leaf(a + d * len * u, y - up * u * u + (low ? 6 + r() * 12 : small ? 3 : -3 * r()), (small ? 19 : 22) + r() * 18, d * (low ? 20 + r() * 50 : small ? 0 : -15 - r() * 40) + (d < 0 ? 180 : 0), k * 0.5, left ? y > H * 0.13 && r() > 0.35 : r() > 0.12, i % 3))
      }
    }
  }
  const all: number[] = []
  under.forEach((b, i) => {
    const from = i ? under[i - 1].y : 260, n = Math.max(1, Math.round((b.y - from) / 205))
    for (let j = 1; j <= n; j++) all.push(from + ((b.y - from) * j) / n)
    for (let t = 0; t < trunks.length - 1; t++) if (trunks[t].near && trunks[t + 1].near) board(trunks[t].mid(b.y) + trunks[t].half(b.y) - 2, trunks[t + 1].mid(b.y) - trunks[t + 1].half(b.y) + 2, b.y, i)
    if (b.row === 'blank' || b.row === 'named' || b.row === 'hole') {
      const x0 = eL(b.y), x1 = eR(b.y), c = (x0 + x1) / 2
      back.push(books(x0, x1, b.y, b.h * 0.94, 7 + i, b.row !== 'blank', b.row === 'blank' ? 0.93 : 1, b.row === 'hole' ? [c - (small ? 26 : 34), c + (small ? 26 : 34)] : undefined))
    }
  })
  all.forEach((y, i) => {
    for (let t = 0; t < trunks.length - 1; t++) {
      if (trunks[t].near && trunks[t + 1].near) continue
      const x0 = trunks[t].mid(y) + trunks[t].half(y) - 2, x1 = trunks[t + 1].mid(y) - trunks[t + 1].half(y) + 2
      board(x0, x1, y, i + t)
      const room = Math.min(150, y - (all[i - 1] ?? 0) - 34)
      if (y > filled - 260 && room > 40) back.push(books(x0, x1, y, room, i * 31 + t, y > named - 200, lerp(0.5, 1, smooth(filled - 260, skyY, y))))
    }
  })

  // trunks: the outline, and the grain that comes straight with it
  for (const t of trunks) {
    const a: string[] = [], b: string[] = [], grain: string[][] = [[], [], [], []]
    for (let y = -30; y <= H + 30; y += 26) {
      const m = t.mid(y), h = t.half(y)
      a.push(`${f(m - h)} ${y}`)
      b.unshift(`${f(m + h)} ${y}`)
      grain.forEach((g, i) => g.push(`${f(m + h * (-0.66 + i * 0.44) + (wob(y * 2.1, i * 3 + t.p) - 0.5) * h * 0.5 * (1 - s(y)))} ${y}`))
    }
    wood.push(`<path fill="url(#g-bark)" d="M${a.join('L')}L${b.join('L')}Z"/><path fill="none" stroke="#000" stroke-opacity=".22" stroke-width="2.200" d="${grain.map((g) => `M${g.join('L')}`).join('')}"/><path fill="none" stroke="#fff3d6" stroke-opacity=".16" stroke-width="3" d="M${a.map((p) => { const [x, y] = p.split(' '); return `${f(+x + 2)} ${y}` }).join('L')}"/>`)
  }

  // leaves on the trunks: bare on one side of the first screen, written on the other, and pages by the time they thin out
  const crowd = small ? 90 : 330
  for (let i = 0; i < crowd; i++) {
    const right = r() > 0.42, y = Math.pow(r(), 1.45) * H * 0.62, k = s(y)
    if (!right && y < 900 && r() > 0.12) continue
    const edge = right ? eR(y) : eL(y), wide = right ? W - edge : edge
    const x = right ? edge + r() * wide : edge - r() * wide
    if (r() < k * 0.75) continue
    front.push(leaf(x, y + 40, (small ? 22 : 30) + r() * (small ? 12 : 30), r() * 360, k, right ? r() > 0.2 : r() < 0.15 + k, i % 3))
  }

  // the false ceiling: stars, and a few of them joined
  const stars: string[] = [], n = small ? 130 : 420
  for (let i = 0; i < n; i++) {
    const x = r() * W, y = lerp(skyY - 420, H, r()), a = smooth(skyY - 420, skyY + 60, y) * (0.35 + r() * 0.65)
    // no star behind a line of words
    if (x > colL - 8 && x < colR + 8 && (y < skyY + skyH * 0.32 || y > skyY + skyH)) continue
    stars.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.7 + r() * 1.4)}" opacity="${a.toFixed(2)}"/>`)
  }
  const span = colR - colL - 20, ox = (W - span) / 2, oy = skyY + skyH * 0.34, sh = skyH * 0.6
  const at = (p: number[]) => [ox + p[0] * span, oy + p[1] * sh]
  const SNAKE = [[0.02, 0.3], [0.11, 0.08], [0.2, 0.22], [0.26, 0.5], [0.36, 0.62], [0.45, 0.42], [0.53, 0.2], [0.63, 0.24], [0.69, 0.5], [0.79, 0.62], [0.88, 0.44], [0.95, 0.24], [0.99, 0.36]].map(at)
  const TREE = [[0.47, 1.0], [0.48, 0.8], [0.4, 0.74], [0.48, 0.8], [0.56, 0.72]].map(at)
  const join = (q: number[][]) => `<path fill="none" stroke="#bcd3ea" stroke-opacity=".5" stroke-width="1.300" d="M${q.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}"/>${q.map((p, i) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${i % 3 ? 3 : 4.6}"/>`).join('')}`

  svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
  svg.setAttribute('width', String(W))
  svg.setAttribute('height', String(H))
  svg.innerHTML = `<defs><linearGradient id="g-bark" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}"><stop offset="0" stop-color="#4b5235"/><stop offset=".14" stop-color="#5d5136"/><stop offset=".3" stop-color="#8a6a42"/><stop offset=".48" stop-color="#c39a62"/><stop offset=".72" stop-color="#b98a51"/><stop offset=".86" stop-color="#8a5230"/><stop offset="1" stop-color="#7a4226"/></linearGradient></defs>
    <g fill="#f3f1df">${stars.join('')}${join(SNAKE)}${join(TREE)}</g><g>${back.join('')}</g><g>${wood.join('')}</g><g>${front.join('')}</g>`
}
