// The confetti of SCP-4991. One set of paper slips, folded down the middle, from the first screen to the last: they only grow in number,
// and the two halves of the fold slowly take the shape of wings. A slip that tumbles and a wing that beats are the same movement here.
// They shrink to nothing before they reach any text (every .tx of the page), so they never cross a word.
// Calm: the slips are printed on the page, each one drawn as its own height asks, and nothing moves.
const HUES = ['#f27d9b', '#5fc7a2', '#6bb0ee', '#ab8fe6', '#ff9b6a', '#f7f3ff']
const SHADE = ['#cf5a7b', '#3fa581', '#458fd2', '#8a6cc9', '#df7947', '#d5cfe6']
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s) }
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (v: number) => { const t = clamp(v); return t * t * (3 - 2 * t) }
const mix = (a: number, b: number, t: number) => a + (b - a) * t

interface Slip { x: number; y: number; w: number; r: number; hue: number; f: number; near: number }

/** Half of the fold, from a straight strip (m = 0) to a narrow wing swept back (m = 1). `w` is its reach. */
function half(c: CanvasRenderingContext2D, w: number, m: number): void {
  const p = (ax: number, ay: number, bx: number, by: number): [number, number] => [mix(ax, bx, m) * w, mix(ay, by, m) * w]
  c.beginPath()
  c.moveTo(...p(0, -0.4, 0.02, -0.3))
  c.bezierCurveTo(...p(0.35, -0.4, 0.45, -0.52), ...p(0.7, -0.4, 1.2, -0.12), ...p(1, -0.4, 1.42, 0.5))
  c.bezierCurveTo(...p(1, -0.15, 1.5, 0.72), ...p(1, 0.15, 1.36, 0.86), ...p(1, 0.4, 1.2, 0.78))
  c.bezierCurveTo(...p(0.7, 0.4, 0.8, 0.62), ...p(0.35, 0.4, 0.3, 0.2), ...p(0, 0.4, 0.02, -0.04))
  c.closePath()
  c.fill()
}

export function confetti(cv: HTMLCanvasElement, main: HTMLElement, reduced: boolean): () => void {
  const c = cv.getContext('2d')!
  const N = 340
  const slips: Slip[] = Array.from({ length: N }, (_, i) => ({ x: rnd(i + 1), y: rnd(i + 500), w: mix(8, 19, rnd(i + 900) ** 1.6), r: rnd(i + 1300) * 6.28, hue: Math.floor(rnd(i + 1700) * 6), f: rnd(i + 2100) * 6.28, near: mix(0.25, 0.8, rnd(i + 2500)) }))
  let W = 0, H = 0, boxes: { l: number; t: number; r: number; b: number }[] = [], from = 0, to = 1, truth = [0, 0], birds = 0, raf = 0, t = 0, last = 0, fall = 0

  const measure = () => {
    const d = Math.min(devicePixelRatio || 1, 2), at = (e: Element) => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top + scrollY, r: b.right, b: b.bottom + scrollY } }
    W = document.documentElement.clientWidth
    H = innerHeight
    cv.width = W * d
    cv.height = H * d
    c.setTransform(d, 0, 0, d, 0, 0)
    boxes = [...main.querySelectorAll('.tx')].map(at)
    const asks = at(main.querySelector('.c-asks')!), end = at(main.querySelector('.c-true')!)
    from = asks.t
    to = asks.b
    truth = [end.t, end.b]
    const gap = at(main.querySelector('.is-birds .c-gap')!)
    birds = (gap.t + gap.b) / 2
    if (reduced) draw()
  }

  function draw(): void {
    const Y = scrollY
    c.clearRect(0, 0, W, H)
    const seen = boxes.filter((b) => b.b > Y - 40 && b.t < Y + H + 40)
    const mid = Y + H / 2, S = clamp((mid - from) / (to - from)), still = mid > truth[0] && mid < truth[1]
    const flock = reduced ? 0 : ease(1 - Math.abs(mid - birds) / (H * 0.7))
    const dark = document.documentElement.dataset.light === 'dark', small = W < 700, room = H + 120
    for (let i = 0; i < N; i++) {
      const s = slips[i], par = reduced ? 1 : s.near
      const y0 = s.y * room - Y * par + (reduced ? 0 : fall * (0.5 + s.near)), y = (((y0 % room) + room) % room) - 60
      const g = reduced ? clamp((Y + y - from) / (to - from)) : S
      const many = (small ? 0.34 : 1) * mix(0.09, 1, g ** 1.5) + flock * 0.35
      let k = clamp((many * N - i) / 6)
      if (!k) continue
      // the edges of the page first; the flock takes the whole width
      const edge = s.x < 0.5 ? (s.x * 2) ** 1.5 / 2 : 1 - ((1 - s.x) * 2) ** 1.5 / 2
      let x = mix(edge, s.x, Math.max(flock, small ? 0.75 : 0.25)) * W
      const m = ease((g - 0.12) / 0.72), hover = reduced ? 0 : m * 13
      x += Math.sin(t * 0.9 + s.f) * hover + (reduced ? 0 : Math.sin(t * 0.5 + s.f * 2) * 7)
      const yy = y + Math.cos(t * 1.3 + s.f * 3) * hover
      const w = s.w * mix(1, 1.35, m) * (small ? 0.85 : 1), reach = w * 1.9 + 8
      for (const b of seen) {
        const dx = Math.max(b.l - x, 0, x - b.r), dy = Math.max(b.t - Y - yy, 0, yy - (b.b - Y)), far = Math.hypot(dx, dy)
        k = Math.min(k, clamp((far - reach) / 26))
        if (!k) break
      }
      if (!k) continue
      const beat = t * mix(1.7, 6, m) * (0.8 + s.near * 0.4) + s.f
      // a slip turns all the way over; a wing only opens and closes
      const fold = mix(Math.cos(beat), 0.72 + 0.28 * Math.sin(beat), m)
      c.save()
      c.translate(x, yy)
      // at first every strip tumbles its own way; by the end they have all turned to the middle, where the text is
      const turn = Math.atan2(H / 2 - yy, W / 2 - x) + Math.PI / 2 + Math.sin(s.r) * 0.45, own = s.r + (reduced ? 0 : t * 0.35 * (i % 2 ? 1 : -1)), way = Math.atan2(Math.sin(turn - own), Math.cos(turn - own))
      c.rotate(own + way * ease((m - 0.35) / 0.6))
      c.scale(k, k)
      const hue = s.hue
      c.save()
      c.scale(mix(1, fold, reduced ? 0.4 : 1), 1)
      c.fillStyle = HUES[hue]
      half(c, w, m)
      c.restore()
      c.save()
      c.scale(-mix(1, mix(fold, 0.72 + 0.28 * Math.sin(beat), m), reduced ? 0.4 : 1), 1)
      c.fillStyle = SHADE[hue]
      half(c, w, m)
      c.restore()
      const body = ease((m - 0.45) / 0.45)
      if (body) {
        c.globalAlpha = body
        c.fillStyle = c.strokeStyle = dark || Y + yy > truth[1] ? '#e3cfa0' : '#40304f'
        const l = w * body
        c.beginPath()
        c.ellipse(0, w * 0.42, w * 0.13, l * 0.72, 0, 0, 7)
        c.ellipse(0, -w * 0.32, w * 0.16, l * 0.2, 0, 0, 7)
        c.fill()
        c.lineWidth = Math.max(0.8, w * 0.055)
        c.beginPath()
        for (const d of [-1, 1]) {
          c.moveTo(0, -l * 0.45); c.lineTo(d * w * 0.3, -l * 0.98)
          c.moveTo(0, -l * 0.1); c.lineTo(d * w * 0.5, -l * 0.42); c.lineTo(d * w * 0.62, -l * 0.8)
          c.moveTo(0, l * 0.3); c.lineTo(d * w * 0.42, l * 0.74); c.lineTo(d * w * 0.4, l * 1.2)
        }
        c.stroke()
      }
      c.restore()
    }
    if (!reduced && still) calmDown = Math.min(1, calmDown + 0.04)
    else calmDown = Math.max(0, calmDown - 0.04)
  }
  /** When the page says that there was no game, every wing stops. */
  let calmDown = 0
  const tick = (now: number) => {
    const d = Math.min(0.05, (now - last) / 1000 || 0)
    last = now
    const g = clamp((scrollY + H / 2 - from) / (to - from))
    t += d * (1 - calmDown)
    fall += d * mix(26, 0, ease(g / 0.6)) * (1 - calmDown)
    draw()
    raf = requestAnimationFrame(tick)
  }
  const ro = new ResizeObserver(measure)
  ro.observe(main)
  addEventListener('resize', measure)
  measure()
  if (reduced) addEventListener('scroll', draw, { passive: true })
  else raf = requestAnimationFrame(tick)
  return () => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    removeEventListener('resize', measure)
    removeEventListener('scroll', draw)
  }
}
