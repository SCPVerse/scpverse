// SCP-343: the drawing pad. The portrait is already in the visitor's eye: wherever the pencil goes over the paper, the
// line that belongs there comes out. Three goes, one after the other. Nothing is redrawn while nobody draws.
import { pencil, type Face } from './scp343-face'

interface Pt { x: number; y: number; w: number; s: number }
const K = 1.42
const X0 = 150
const Y0 = 142
const INK = '#3b3a3d'

export function makePad(btn: HTMLButtonElement, tool: HTMLElement, man: Face, on: { down(v: boolean): void; mark(): void; key(): void }, reduced: boolean) {
  const cv = btn.querySelector('canvas')!
  const g = cv.getContext('2d')!
  const ruler = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  const goes: Pt[][] = pencil(man).map((list) => list.flatMap(([d, w], s) => {
    ruler.setAttribute('d', d)
    const len = ruler.getTotalLength()
    const n = Math.max(2, Math.ceil(len / 3.2))
    return Array.from({ length: n + 1 }, (_, i) => {
      const q = ruler.getPointAtLength((len * i) / n)
      // a hand, not a machine
      return { x: X0 + q.x * K + Math.sin(i * 0.61 + s * 3) * 0.7, y: Y0 + q.y * K + Math.cos(i * 0.47 + s * 5) * 0.7, w: w * (0.95 + Math.sin(i * 0.9 + s) * 0.25), s }
    })
  }))
  let ink = goes.map((p) => new Uint8Array(p.length))
  let now = -1
  let count = 0
  let done: (() => void) | null = null
  let k = 1
  let [ox, oy] = [0, 0]
  let raf = 0
  let lift = 0

  const seg = (p: Pt, q: Pt) => {
    g.lineWidth = ((p.w + q.w) / 2) * 1.25
    g.beginPath()
    g.moveTo(p.x, p.y)
    g.lineTo(q.x, q.y)
    g.stroke()
  }
  const near = (v: number, i: number) => {
    const p = goes[v]
    if (i > 0 && p[i - 1].s === p[i].s && ink[v][i - 1]) seg(p[i - 1], p[i])
    if (i < p.length - 1 && p[i + 1].s === p[i].s && ink[v][i + 1]) seg(p[i], p[i + 1])
  }
  const paint = () => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, cv.width, cv.height)
    const r = cv.width / Math.max(1, btn.clientWidth)
    g.setTransform(k * r, 0, 0, k * r, ox * r, oy * r)
    g.lineCap = 'round'
    g.lineJoin = 'round'
    g.strokeStyle = INK
    // where the next lines will be, as faint as a construction line
    if (now >= 0) {
      g.globalAlpha = 0.17
      goes[now].forEach((p, i, a) => void (i && a[i - 1].s === p.s && seg(a[i - 1], p)))
    }
    g.globalAlpha = 0.92
    goes.forEach((a, v) => a.forEach((p, i) => void (i && a[i - 1].s === p.s && ink[v][i] && ink[v][i - 1] && seg(a[i - 1], p))))
  }
  const size = () => {
    const [w, h] = [btn.clientWidth, btn.clientHeight]
    if (!w || !h) return
    const r = Math.min(2, devicePixelRatio || 1)
    cv.width = Math.round(w * r)
    cv.height = Math.round(h * r)
    k = Math.min(w / 292, h / 346)
    ox = (w - 300 * k) / 2
    oy = (h - 356 * k) / 2
    paint()
  }
  const finish = () => {
    if (!done) return
    const f = done
    done = null
    const v = now
    const rest = [...goes[v].keys()].filter((i) => !ink[v][i])
    now = -1
    // the pencil finds what was missed by itself
    const step = Math.max(1, Math.ceil(rest.length / (reduced ? 1 : 16)))
    const more = () => {
      rest.splice(0, step).forEach((i) => void (ink[v][i] = 1))
      paint()
      if (rest.length) return void (raf = requestAnimationFrame(more))
      f()
    }
    more()
  }
  const add = (i: number) => {
    if (ink[now][i]) return
    ink[now][i] = 1
    count++
    near(now, i)
  }
  const check = (before: number) => {
    if (count !== before) on.mark()
    if (count >= goes[now].length * 0.86) finish()
  }
  const rub = (a: number[], b: number[], r: number) => {
    if (now < 0) return
    const before = count
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    const l = dx * dx + dy * dy
    goes[now].forEach((p, i) => {
      if (ink[now][i]) return
      const t = l ? Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / l)) : 0
      if (Math.hypot(p.x - a[0] - dx * t, p.y - a[1] - dy * t) < r) add(i)
    })
    check(before)
  }

  const at = (e: PointerEvent) => {
    const r = btn.getBoundingClientRect()
    return [((e.clientX - r.left) - ox) / k, ((e.clientY - r.top) - oy) / k]
  }
  const move = (e: PointerEvent) => {
    const r = tool.parentElement!.getBoundingClientRect()
    tool.style.transform = `translate(${(e.clientX - r.left).toFixed(1)}px, ${(e.clientY - r.top).toFixed(1)}px)`
  }
  let last: number[] | null = null
  const eyes = (v: boolean) => {
    clearTimeout(lift)
    if (v) on.down(true)
    else lift = window.setTimeout(() => on.down(false), 380)
  }
  const onDown = (e: PointerEvent) => {
    if (e.button || now < 0) return
    btn.setPointerCapture(e.pointerId)
    tool.classList.add('is-on')
    move(e)
    last = at(e)
    eyes(true)
    rub(last, last, e.pointerType === 'mouse' ? 24 : 30)
  }
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse' || last) move(e)
    if (!last) return
    for (const q of e.getCoalescedEvents?.() ?? [e]) {
      const p = at(q)
      rub(last, p, e.pointerType === 'mouse' ? 24 : 30)
      last = p
    }
  }
  const onUp = (e: PointerEvent) => {
    if (!last) return
    last = null
    eyes(false)
    if (e.pointerType !== 'mouse') tool.classList.remove('is-on')
  }
  const onKey = (e: KeyboardEvent) => {
    if (!['Enter', ' '].includes(e.key) && !e.key.startsWith('Arrow')) return
    e.preventDefault()
    if (now < 0) return
    on.key()
    eyes(true)
    const before = count
    const v = now
    let n = Math.ceil(goes[v].length / 26)
    let tip = -1
    for (let i = 0; i < goes[v].length && n; i++) if (!ink[v][i]) add((tip = i)), n--
    if (tip >= 0) {
      const p = goes[v][tip]
      tool.classList.add('is-on')
      tool.style.transform = `translate(${(btn.offsetLeft + ox + p.x * k).toFixed(1)}px, ${(btn.offsetTop + oy + p.y * k).toFixed(1)}px)`
    }
    check(before)
  }
  const onKeyUp = (e: KeyboardEvent) => { if (['Enter', ' '].includes(e.key) || e.key.startsWith('Arrow')) eyes(false) }
  btn.addEventListener('pointerdown', onDown)
  btn.addEventListener('pointermove', onMove)
  btn.addEventListener('pointerup', onUp)
  btn.addEventListener('pointercancel', onUp)
  // a stroke that ends moving is a fling to the browser, and the next tap would only stop it, without a click
  btn.addEventListener('touchmove', (e) => { if ((last || now >= 0) && e.cancelable) e.preventDefault() }, { passive: false })
  btn.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && (move(e), tool.classList.add('is-on')))
  btn.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && !last && tool.classList.remove('is-on'))
  btn.addEventListener('keydown', onKey)
  btn.addEventListener('keyup', onKeyUp)

  const save = () => ink.map((a) => (a.every(Boolean) ? '*' : a.some(Boolean) ? a.join('') : ''))
  return {
    size,
    save,
    get live() { return now >= 0 },
    load(s: string[]) {
      ink = goes.map((p, v) => (s[v] === '*' ? new Uint8Array(p.length).fill(1) : Uint8Array.from(p, (_, i) => Number(s[v]?.[i] === '1'))))
      now = -1
      done = null
      size()
    },
    go(v: number): Promise<void> {
      now = v
      count = ink[v].reduce((a, b) => a + b, 0)
      btn.classList.add('is-live')
      paint()
      return new Promise((ok) => (done = () => (btn.classList.remove('is-live'), ok())))
    },
    stop() {
      now = -1
      done = null
      last = null
      btn.classList.remove('is-live')
      paint()
    },
    /** The sheet as it stands, for the board. */
    svg(s: string[]) {
      let d = ''
      goes.forEach((a, v) => a.forEach((p, i) => {
        const has = (j: number) => s[v] === '*' || s[v]?.[j] === '1'
        if (i && a[i - 1].s === p.s && has(i) && has(i - 1)) d += `M${a[i - 1].x.toFixed(1)} ${a[i - 1].y.toFixed(1)}L${p.x.toFixed(1)} ${p.y.toFixed(1)}`
      }))
      return `<svg viewBox="0 0 300 360" aria-hidden="true"><path d="${d}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/></svg>`
    },
    end() {
      cancelAnimationFrame(raf)
      clearTimeout(lift)
    },
  }
}
