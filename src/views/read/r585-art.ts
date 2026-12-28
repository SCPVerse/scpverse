// Drawings of SCP-585: the stone cut open, painted on canvas, and the sharpener, its shavings and what was left of it.
const rnd = (seed: number) => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
/** The beds of rock by depth in metres, the same in the three stones: one bedrock. */
const BEDS: [number, string, string][] = [[0, '#9ea8aa', '#7f8b8f'], [2.6, '#8b979b', '#6c7a80'], [4.1, '#a9adaa', '#878d8b'], [9.3, '#7f8a92', '#626e78'], [14.8, '#a7a298', '#878176'], [20.6, '#8d8b88', '#6d6b69'], [27.2, '#a59a8d', '#84786b'], [33.4, '#8a7f7a', '#6b605c'], [38.9, '#a88f7e', '#87705f'], [45.2, '#957565', '#74574a'], [60, '#957565', '#74574a']]

/** Half a cylinder of stone, sawn along its length, with the hole down the middle. `box` holds the slices; `m` is one metre in px. */
export function paintCore(box: HTMLElement, m: number, seed: number): void {
  const W = box.clientWidth, H = box.clientHeight, K = Math.min(2, window.devicePixelRatio || 1), T = 1500, out: HTMLCanvasElement[] = []
  if (!W || !H) return
  for (let y0 = 0, n = 0; y0 < H; y0 += T, n++) {
    const c = document.createElement('canvas'), h = Math.min(T, H - y0), r = rnd(seed * 31 + n)
    c.width = Math.round(W * K); c.height = Math.round(h * K); c.style.cssText = `top:${y0}px;height:${h}px`
    const x = c.getContext('2d')!
    x.scale(K, K); x.translate(0, -y0)
    BEDS.slice(0, -1).forEach(([d, col], i) => {
      const a = d * m, b = BEDS[i + 1][0] * m
      if (b < y0 - 40 || a > y0 + h + 40) return
      x.fillStyle = col; x.beginPath(); x.moveTo(0, a - (i ? 9 : 0)); x.bezierCurveTo(W * 0.3, a - 2, W * 0.7, a + (i ? 12 : 0), W, a + (i ? 5 : 0)); x.lineTo(W, b + 20); x.lineTo(0, b + 20); x.fill()
    })
    // grains
    for (let i = 0; i < (W * h) / 34; i++) {
      const a = r() * W, b = y0 + r() * h, s = 0.6 + r() * r() * 3.4, bed = BEDS.findIndex((q) => q[0] * m > b) - 1, t = r()
      x.fillStyle = t < 0.5 ? BEDS[Math.max(0, bed)][2] : t < 0.8 ? 'rgb(255 255 255 / 0.4)' : 'rgb(32 38 42 / 0.5)'
      x.beginPath(); x.ellipse(a, b, s, s * 0.7, r() * 3, 0, 7); x.fill()
    }
    // thin beds, veins of quartz and the places where the stone broke on the way up
    for (let b = y0 + r() * 90; b < y0 + h; b += 40 + r() * 170) { x.strokeStyle = r() < 0.3 ? 'rgb(255 255 255 / 0.75)' : 'rgb(40 46 50 / 0.32)'; x.lineWidth = 0.8 + r() * 2.4; const t = (r() - 0.5) * 40; x.beginPath(); x.moveTo(0, b); x.bezierCurveTo(W * 0.3, b + t, W * 0.6, b - t * 0.4, W, b + t * 0.6); x.stroke() }
    for (let b = Math.ceil((y0 + 200) / 640) * 640 + r() * 120; b < Math.min(y0 + h - 30, H - 60); b += 640) { x.beginPath(); x.moveTo(0, b); for (let i = 1; i <= 8; i++) x.lineTo((W * i) / 8, b + (r() - 0.5) * 11); x.strokeStyle = '#262d30'; x.lineWidth = 3.2; x.stroke(); x.translate(0, 2.6); x.strokeStyle = 'rgb(255 255 255 / 0.45)'; x.lineWidth = 1.2; x.stroke(); x.translate(0, -2.6) }
    // the round back of the cylinder shows at both sides of the flat cut
    const g = x.createLinearGradient(0, 0, W, 0)
    g.addColorStop(0, 'rgb(20 26 29 / 0.78)'); g.addColorStop(0.075, 'rgb(20 26 29 / 0.42)'); g.addColorStop(0.08, 'rgb(255 255 255 / 0.45)'); g.addColorStop(0.1, 'rgb(255 255 255 / 0)'); g.addColorStop(0.9, 'rgb(20 26 29 / 0)'); g.addColorStop(0.92, 'rgb(20 26 29 / 0.5)'); g.addColorStop(1, 'rgb(20 26 29 / 0.85)')
    x.fillStyle = g; x.fillRect(0, y0, W, h)
    // the hole, down to the very end of the stone
    const w0 = 3.4, end = H - 1
    x.fillStyle = 'rgb(255 255 255 / 0.5)'; x.beginPath(); x.moveTo(W / 2 - w0 - 1.4, 0); x.lineTo(W / 2 + w0 + 1.4, 0); x.lineTo(W / 2 + 1, end); x.lineTo(W / 2 - 1, end); x.fill()
    x.fillStyle = '#14191b'; x.beginPath(); x.moveTo(W / 2 - w0, 0); x.lineTo(W / 2 + w0, 0); x.lineTo(W / 2 + w0 * 0.42, H * 0.92); x.lineTo(W / 2, end); x.lineTo(W / 2 - w0 * 0.42, H * 0.92); x.fill()
    out.push(c)
  }
  box.replaceChildren(...out)
}

const PINK = '#ff4b8c', DARK = '#b8175a', LIGHT = '#ff93ba', INK = '#1b2426'
const svg = (cls: string, w: number, h: number, inner: string) => `<svg class="c-art ${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inner}</svg>`
const pencil = (len: number) => `<path d="M0-11h${len}v22H0z" fill="#ffc21a"/><path d="M0-11h${len}v7H0z" fill="#ffdb70"/><path d="M0 4h${len}v7H0z" fill="#d9940a"/><path d="M0-11-30 0 0 11q5-4 0-7 5-4 0-8 5-3 0-7z" fill="#f0cf9c"/><path d="M-30 0-19-4v8z" fill="${INK}"/>`

/** The sharpener as a child would know it: a block, a blade on top, one small hole and one large. */
const block = `<path d="M40 92 92 38h262l-34 54z" fill="${LIGHT}"/><path d="M320 92l34-54v112l-34 64z" fill="${DARK}"/><rect x="40" y="92" width="280" height="122" rx="7" fill="${PINK}"/><path d="M52 104h256" stroke="#ffc0d7" stroke-width="5" stroke-linecap="round"/>
  <path d="m92 82 34-35h72l-26 35z" fill="#c9d3d6"/><path d="m92 82 34-35h14l-34 35z" fill="#eff4f5"/><circle cx="147" cy="64" r="8" fill="#6d7a80"/><path d="m141 67 12-6" stroke="${INK}" stroke-width="2.500"/>
  <path d="m214 82 28-35h84l-22 35z" fill="#c9d3d6"/><path d="m214 82 28-35h16l-28 35z" fill="#eff4f5"/><circle cx="276" cy="64" r="8" fill="#6d7a80"/><path d="m270 67 12-6" stroke="${INK}" stroke-width="2.500"/>
  <circle cx="112" cy="156" r="24" fill="${DARK}"/><circle cx="114" cy="158" r="19" fill="#3a0a20"/><circle cx="232" cy="156" r="40" fill="${DARK}"/><circle cx="235" cy="158" r="34" fill="#3a0a20"/>`
export const hero = svg('is-hero', 380, 260, `<ellipse cx="190" cy="232" rx="170" ry="16" fill="rgb(27 36 38 / 0.14)"/><g transform="translate(6 12)">${block}</g>`)
/** Twenty turns: the pencil writes. A row of loops, the way anyone tries out a point. */
export const loops = (() => { let d = 'M6 74'; for (let i = 0; i < 11; i++) { const a = 6 + i * 46, k = 1 - (i % 3) * 0.09; d += `C${a + 34} ${78 - i} ${a + 62} ${14 / k} ${a + 36} ${12 / k}S${a + 14} ${80 + (i % 2) * 3} ${a + 46} 74` } return `<svg class="c-art is-loop" viewBox="0 0 530 96" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="${d}" stroke="#5c686c" stroke-width="4.200"/></g></svg>` })()
/** Thirty turns: the same pencil at the end of the cut. The tip is at 14 14 of the box. */
export const point = svg('is-point', 260, 420, `<g transform="translate(14 14) rotate(58)"><g transform="scale(-1 1) rotate(180)"><g transform="translate(93 0) scale(3.100)">${pencil(130)}</g></g></g>`)

/** One curl for each turn: the wood goes, the danger does not. */
export const shavings = svg('is-shav', 460, 190, [66, 44, 28, 16, 8].map((s, i) => { const a = [70, 194, 288, 356, 408][i]; return `<g transform="translate(${a} 96)" fill="none" stroke-linecap="round"><path d="M${-s * 0.8} ${s * 0.5}C${-s} ${-s} ${s} ${-s} ${s * 0.8} ${s * 0.1}S${-s * 0.4} ${s * 0.9} ${-s * 0.3} ${s * 0.1}" stroke="#f0cf9c" stroke-width="${s * 0.36}"/><path d="M${-s * 0.92} ${s * 0.4}C${-s * 1.1} ${-s * 1.1} ${s * 1.1} ${-s * 1.1} ${s * 0.95} ${s * 0.1}" stroke="#ffc21a" stroke-width="${Math.max(1.6, s * 0.1)}"/></g>` }).join(''))
export const broken = svg('is-brok', 460, 150, `<g transform="translate(150 70) scale(1.300)"><path d="M0-11h238v22H0z" fill="#ffc21a"/><path d="M0-11h238v7H0z" fill="#ffdb70"/><path d="M0 4h238v7H0z" fill="#d9940a"/><path d="m0-11-20 8 3 3-4 4L0 11q5-4 0-7 5-4 0-8 5-3 0-7z" fill="#f0cf9c"/><path d="m-20-3 3 3-4 4-4-3 2-3z" fill="${INK}"/></g><path d="M18 96 92 66l-3 11 7 7z" fill="${INK}"/><path d="M18 96 92 66l-2 6z" fill="#76858a"/>`)
/** Two holes and the way each one turns. */
export const holes = (small: string, large: string) => svg('is-hole', 460, 330, `<rect x="16" y="86" width="428" height="190" rx="12" fill="${PINK}"/><path d="M34 102h392" stroke="#ffc0d7" stroke-width="6" stroke-linecap="round"/><circle cx="128" cy="184" r="32" fill="${DARK}"/><circle cx="130" cy="186" r="25" fill="#3a0a20"/><circle cx="312" cy="184" r="56" fill="${DARK}"/><circle cx="315" cy="187" r="48" fill="#3a0a20"/>
  <g fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M76 158a58 58 0 0 1 104 2"/><path d="m186 136-5 26-25-8"/><path d="M394 156a86 86 0 0 0-160-6"/><path d="m230 122 2 30 27-8"/></g><g font-family="Sofia Sans, sans-serif" font-size="25" font-weight="700" fill="${INK}" text-anchor="middle"><text x="128" y="62">${small}</text><text x="312" y="62">${large}</text></g>`)
/** The core matters, not what is around it. */
export const cores = svg('is-core', 460, 170, [['#f0cf9c', '#ffc21a', 1], ['#f7f7f2', '#8fd0dc', 1], [INK, INK, 1], ['#f0cf9c', '#d9a868', 0]].map(([a, b, g], i) => `<g transform="translate(${62 + i * 112} 76)"><path d="M-40 0v54q40 26 80 0V0z" fill="${b}"/><circle r="40" fill="${b}"/><circle r="34" fill="${a}"/>${g ? `<circle r="13" fill="${INK}"/><path d="M-6-6q6-6 12-2" stroke="#8b999e" stroke-width="3" fill="none" stroke-linecap="round"/>` : `<path d="M-18 0q18-20 36 0M-26 6q26-32 52 0M-10-2q10-8 20 0" fill="none" stroke="#c99b62" stroke-width="2.500"/><path d="m-46 76 92-92" stroke="${DARK}" stroke-width="8" stroke-linecap="round"/>`}</g>`).join(''))
export const under = svg('is-und', 460, 210, `<rect x="14" y="26" width="432" height="164" rx="14" fill="${DARK}"/><rect x="14" y="14" width="432" height="164" rx="14" fill="${PINK}"/><g font-family="Sofia Sans, sans-serif" font-size="62" font-weight="800" text-anchor="middle"><text x="232" y="120" fill="${DARK}">The Factory</text><text x="229" y="116" fill="${LIGHT}">The Factory</text></g>`)
/** The pencil on its string, one metre above the rock and drawn to the same scale. */
export const hang = `<svg class="c-hang" viewBox="0 0 40 140" aria-hidden="true"><path d="M20 0v20" stroke="${INK}" stroke-width="1.500"/><g transform="translate(20 34) rotate(-90) scale(.21)"><g transform="translate(-16 0)">${pencil(68)}</g></g></svg>`
/** What was left of SCP-585-1. */
export const drop = svg('is-drop', 460, 260, `<ellipse cx="232" cy="222" rx="180" ry="20" fill="rgb(60 14 0 / 0.32)"/><path d="M64 214c-26-28 20-46 48-50 24-4 28-44 60-56 40-16 62 4 88 20 30 18 34 34 66 38 44 6 88 24 66 46-16 16-90 20-166 20S82 232 64 214z" fill="${DARK}"/><path d="M70 206c-20-24 22-38 48-42 26-6 28-42 58-54 38-14 58 6 84 22 30 18 34 32 66 36 40 6 76 20 58 36-18 14-84 18-154 18S86 224 70 206z" fill="${PINK}"/>
  <path d="M130 168c30-8 26-40 56-48" fill="none" stroke="#ffc0d7" stroke-width="9" stroke-linecap="round"/><path d="M196 150c4-22 48-22 54 4 2 14-10 20-26 20s-30-8-28-24z" fill="#3a0a20"/><path d="m276 132 62-46 22 26-56 48c-12-4-20-14-28-28z" fill="#c9d3d6"/><path d="m276 132 62-46 8 9-62 47z" fill="#eff4f5"/><circle cx="318" cy="124" r="7" fill="#6d7a80"/>`)
/** The flask where the pencil stays: glass inside glass, nothing in between. */
export const flask = svg('is-flask', 200, 330, `<path d="M70 26h60v54q46 26 46 88v120q0 22-22 22H46q-22 0-22-22V168q0-62 46-88z" fill="rgb(255 255 255 / 0.5)" stroke="${INK}" stroke-width="5"/><path d="M82 34h36v54q40 22 40 80v112q0 12-12 12H54q-12 0-12-12V168q0-58 40-80z" fill="rgb(255 255 255 / 0.55)" stroke="${INK}" stroke-width="2.500"/><rect x="62" y="8" width="76" height="26" rx="5" fill="#4a575b"/><path d="M100 262 94 128h12z" fill="${INK}"/><path d="M100 262 97 128h3z" fill="#7f8d92"/><path d="M52 176q2-40 26-62" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`)
