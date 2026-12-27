// The last gesture of SCP-028: his tank, small, on the other side of the glass. Put a finger on it and the colony comes down the
// tunnels to that very point, digging the last stretch. A real button lies over the glass; its place is read from the drawing.
import { hush, note } from '../../audio/sound'
import { mini, WAY } from './r028-dig'
import { frontIn, sideIn } from './r028-rats'

const LINE = 'stroke="#2c3334" stroke-width="4" stroke-linejoin="round"'
/** Where each one starts, how big, and where it settles round the finger. */
const FOLK: { at: [number, number]; to: [number, number, number]; s: number; hue: number; fat?: number }[] = [
  { at: [158, 78], to: [-42, 2, 12], s: 0.36, hue: 0, fat: 1.34 },
  { at: [72, 130], to: [42, 5, -12], s: 0.34, hue: 1 },
  { at: [66, 286], to: [-22, 44, 7], s: 0.32, hue: 2 },
  { at: [162, 320], to: [23, 45, -7], s: 0.32, hue: 0 },
  { at: [102, 378], to: [0, -43, 0], s: 0.29, hue: 2 },
]
const T = 't-in'
export const tank = () => `<g ${LINE}><path d="M0 0H232V418H0Z" fill="#fbe3c2"/><path d="M2 34H230V416H2Z" fill="#b84f3b" stroke="none"/><path d="M2 150C60 138 90 160 150 148C190 140 210 152 230 146V416H2Z" fill="#a24138" stroke="none"/><path d="M2 290C60 278 90 300 150 288C190 280 210 292 230 286V416H2Z" fill="#8a3638" stroke="none"/></g>
  <svg width="232" height="418"><g class="t-new" color="#f6c39c"></g></svg>${mini()}<svg width="232" height="418"><g class="t-new" color="#2b0d17"></g></svg>
  <g transform="translate(4 238) scale(.34)">${frontIn({ hue: 2 })}</g>
  <g class="t-print"></g>${FOLK.map((f) => `<g class="${T}" transform="translate(${f.at[0]} ${f.at[1]})"><g class="t-sd" transform="scale(${f.s}) translate(-100 -66)">${sideIn({ hue: f.hue, fat: f.fat })}</g><g class="t-fr" transform="scale(${(f.s * 1.08 * (f.fat ? 1.12 : 1)).toFixed(3)}) translate(-65 -84)">${frontIn({ hue: f.hue })}</g></g>`).join('')}
  <path class="t-pane" d="M0 0H232V418H0Z" fill="none" stroke="#2c3334" stroke-width="8" stroke-linejoin="round"/><path d="M-8-14H240V4H-8Z" fill="#5f8a80" ${LINE}/><path d="M196 24 150 120M214 40 186 98" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".55"/>`

type P = [number, number]
export function bindGlass(see: HTMLElement, reduced: boolean, came: string): () => void {
  const btn = see.querySelector('button')!
  const say = see.querySelector<HTMLElement>('[role=status]')!
  const pane = see.querySelector<SVGPathElement>('.t-pane')!
  const dug = [...see.querySelectorAll<SVGGElement>('.t-new')]
  const print = see.querySelector<SVGGElement>('.t-print')!
  const way = document.createElementNS('http://www.w3.org/2000/svg', 'path')
  way.setAttribute('d', WAY)
  const LEN = way.getTotalLength()
  const line: P[] = Array.from({ length: Math.floor(LEN / 5) + 1 }, (_, i) => { const q = way.getPointAtLength(i * 5); return [q.x, q.y] })
  const near = (p: P) => line.reduce((best, q, i) => (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(line[best][0] - p[0], line[best][1] - p[1]) ? i : best), 0)

  const rats = [...see.querySelectorAll<SVGGElement>(`.${T}`)].map((el, i) => ({ el, i, x: FOLK[i].at[0], y: FOLK[i].at[1], road: [] as P[], wait: 0, tilt: 0 }))
  let raf = 0
  let last = 0
  const put = (r: (typeof rats)[number], face: boolean, dx = 1, dy = 0) => {
    r.el.classList.toggle('is-here', face)
    r.el.classList.toggle('is-go', !face)
    const deg = face ? r.tilt : (Math.atan2(dy, Math.abs(dx)) * 180) / Math.PI * (dx < 0 ? -1 : 1)
    r.el.setAttribute('transform', `translate(${r.x.toFixed(1)} ${r.y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(${!face && dx < 0 ? -1 : 1} 1)`)
  }
  const step = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    let busy = false
    for (const r of rats) {
      if (!r.road.length) continue
      busy = true
      if ((r.wait -= dt) > 0) continue
      let go = (230 + r.i * 14) * dt
      let [dx, dy] = [1, 0]
      while (go > 0 && r.road.length) {
        const [x, y] = r.road[0]
        const d = Math.hypot(x - r.x, y - r.y)
        if (d > 0.01) [dx, dy] = [x - r.x, y - r.y]
        if (d <= go) { [r.x, r.y] = r.road.shift()!; go -= d } else { r.x += (dx / d) * go; r.y += (dy / d) * go; go = 0 }
      }
      put(r, !r.road.length, dx, dy)
      if (!r.road.length) note({ f: 1500 + r.i * 130, to: 2300, type: 'sine', dur: 0.06, vol: 0.035 })
    }
    raf = busy ? requestAnimationFrame(step) : 0
  }

  const call = (fx: number, fy: number) => {
    // the finger is where it is; the crowd keeps inside the glass
    const c: P = [Math.min(166, Math.max(66, fx)), Math.min(338, Math.max(108, fy))]
    const k = near(c)
    const from = line[k]
    dug.forEach((g, i) => {
      const grow = i ? 0 : 4
      const clod = i ? [[-74, -24, 3], [72, -34, 4], [78, 30, 3], [-68, 44, 4], [-34, -66, 3], [38, -64, 4]].filter(([x]) => c[0] + x > 10 && c[0] + x < 222).map(([x, y, r]) => `<circle cx="${c[0] + x}" cy="${c[1] + y}" r="${r}" fill="#f6c39c"/>`).join('') : ''
      g.innerHTML = `<g class="t-dug" style="transform-origin:${c[0]}px ${c[1]}px"><path d="M${from[0]} ${from[1]}L${c[0]} ${c[1]}" stroke="currentColor" stroke-width="${22 + grow * 2}" stroke-linecap="round"/><path transform="translate(${c[0]} ${c[1]}) scale(1.17) translate(${-c[0]} ${-c[1]})" d="M${c[0] - 54 - grow} ${c[1] + 4}q-2-34 28-40-2-${16 + grow} 26-${18 + grow} 28 2 27 17 30 6 ${28 + grow} 41 2 34-24 40-8 ${22 + grow}-32 ${20 + grow}-26 2-32-18-26-6-${27 + grow}-42z" fill="currentColor"/>${clod}</g>`
    })
    // the mark a finger leaves on glass
    print.innerHTML = `<g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)})" fill="none" stroke="#fff" stroke-linecap="round"><ellipse rx="9" ry="11" fill="#fff" fill-opacity=".3" stroke="none"/><path d="M-5 5C-7-8 7-8 5 5M-1.500 6C-3-3 3-3 1.500 6" stroke-width="1.600" opacity=".9"/></g>`
    rats.forEach((r, i) => {
      const [ox, oy, tilt] = FOLK[i].to
      const goal: P = [c[0] + ox, c[1] + oy]
      r.tilt = tilt
      if (reduced) { [r.x, r.y] = goal; r.road = []; put(r, true); return }
      const a = near([r.x, r.y])
      const walk = a < k ? line.slice(a, k + 1) : line.slice(k, a + 1).reverse()
      // whoever is already beside the finger does not go round by the tunnel
      r.road = Math.hypot(goal[0] - r.x, goal[1] - r.y) < 60 ? [goal] : [...walk, goal]
      r.wait = 0.12 + i * 0.05
    })
    say.textContent = ''
    requestAnimationFrame(() => { say.textContent = came })
    hush({ f: 500, to: 260, dur: 0.25, vol: 0.08 })
    if (!reduced && !raf) { last = performance.now(); raf = requestAnimationFrame(step) }
  }

  // with no finger, only a key: another place each time
  const KEYS: P[] = [[116, 224], [80, 130], [104, 340]]
  let n = 0
  const press = (e: MouseEvent) => {
    if (!e.detail) return call(...KEYS[n++ % KEYS.length])
    const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(pane.getScreenCTM()!.inverse())
    call(q.x, q.y)
  }
  const fit = () => {
    const o = see.getBoundingClientRect()
    const m = pane.getScreenCTM()
    if (!m) return
    btn.style.cssText = `left:${m.e - o.left}px;top:${m.f - o.top}px;width:${232 * m.a}px;height:${418 * m.d}px`
  }
  fit()
  const ro = new ResizeObserver(fit)
  ro.observe(see)
  btn.addEventListener('click', press)
  return () => { ro.disconnect(); cancelAnimationFrame(raf); btn.removeEventListener('click', press) }
}
