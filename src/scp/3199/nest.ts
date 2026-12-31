// The eggs of SCP-3199. A page of text always has white left over: the short end of a paragraph, the space between two of them, the
// margin. This finds each one, after the letters have loaded, and puts in it an egg of exactly that size.
//   data-n on a block of text:  end = the rest of its last line   all = the rest of every line   one = the same as end, never more than one egg
//                               few = one egg and no more: they are only beginning    more = each line has less white than the one before
//                               shards, ash, hollow = what the press left, in place of the egg
//   data-few on a line = with few eggs, this one still has its egg. There, only the first egg, these and what the press left are drawn
//   .k-row = an empty band between two pieces    data-side on a part = its margins ("right" or "both")
// The eggs live in a layer of their own (.k-eggs): the text is never moved by them, and they never touch a line of it.
import type { PageCtx } from '../../ui/scp-page'
import { lessOf, setLess } from '../../ui/care-less'
import { BEAST, left, shards } from './art'
import { SWITCH } from './text'

interface Egg { el: HTMLElement; y: number }
/** Air between the egg and the letters, in pixels. */
const AIR = 9

/** What is drawn in both ways of seeing the page. */
const BOTH = ['lead', 'shards', 'ash', 'hollow']

/** The lines of a block, as they broke on this screen. */
export function linesOf(el: Element): { l: number; r: number; t: number; b: number }[] {
  const g = document.createRange(), out: { l: number; r: number; t: number; b: number }[] = [], walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    g.selectNodeContents(n)
    for (const c of g.getClientRects()) {
      if (c.width < 1) continue
      const at = out.find((o) => Math.min(o.b, c.bottom) - Math.max(o.t, c.top) > Math.min(c.height, o.b - o.t) * 0.5)
      if (at) { at.l = Math.min(at.l, c.left); at.r = Math.max(at.r, c.right); at.t = Math.min(at.t, c.top); at.b = Math.max(at.b, c.bottom) }
      else out.push({ l: c.left, r: c.right, t: c.top, b: c.bottom })
    }
  }
  return out.sort((a, b) => a.t - b.t)
}

/** The paragraph with no white in it: the letter size that lets the last line end at the edge, and leaves the words closest together. */
function fit(p: HTMLElement): void {
  const box = p.parentElement!, W = p.clientWidth, H = Math.max(560, innerHeight), n = p.textContent!.length
  const s0 = Math.min(124, Math.max(25, Math.sqrt((W * H * 0.97) / (n * (W > 700 ? 0.33 : 0.4)))))
  let best = { s: s0, bad: 1e9 }
  p.classList.add('is-loose')
  for (let s = s0 * 0.8; s <= s0 * 1.14; s += s0 / 220) {
    p.style.fontSize = `${s}px`
    const ls = linesOf(p), slack = ls.map((l) => (W - (l.r - l.l)) / W)
    const bad = Math.max(0, slack.at(-1)! - 0.02) * 5 + Math.max(...slack.slice(0, -1)) + (s < s0 ? (s0 - s) / s0 / (W > 700 ? 2 : 8) : 0)
    if (bad < best.bad) best = { s, bad }
  }
  p.style.fontSize = `${best.s}px`
  p.classList.remove('is-loose')
  box.dataset.size = best.s.toFixed(1)
}

export function nest(ctx: PageCtx): void {
  const { main, reduced } = ctx
  const parts = [...main.querySelectorAll<HTMLElement>('.k-part')], beast = main.querySelector<SVGElement>('.k-beast')!, tank = main.querySelector<HTMLElement>('.is-tank')!
  const water = tank.querySelector<HTMLElement>('.k-water')!, block = main.querySelector<HTMLElement>('.k-block')!
  const every = main.querySelector<HTMLElement>('.k-all')!
  let eggs: Egg[] = [], wide = 0, seen = 0, gone = false, asked = 0, few = lessOf('3199')

  const measure = () => {
    if (gone) return
    wide = main.clientWidth
    main.querySelectorAll('.k-egg').forEach((e) => e.remove())
    eggs = []
    fit(block)
    let n = 9
    const rnd = () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646
    const all: { part: HTMLElement; html: DocumentFragment }[] = []
    for (const part of parts) {
      const at = part.getBoundingClientRect(), html = document.createDocumentFragment()
      const put = (x: number, y: number, w: number, h: number, cls = '', inner = '') => {
        const el = document.createElement('i')
        el.className = `k-egg ${cls || (h > w * 1.12 ? 'is-tall' : w > h * 1.12 ? 'is-long' : 'is-round')}`
        el.style.cssText = `left:${(x - at.left).toFixed(1)}px;top:${(y - at.top).toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;--turn:${((rnd() - 0.5) * 5).toFixed(1)}deg;--wait:${(rnd() * 0.7).toFixed(2)}s`
        el.innerHTML = inner
        html.append(el)
        eggs.push({ el, y: y + scrollY })
      }
      /** A band of white, filled from side to side: one egg if it is short, a clutch of them if it is long. */
      const fill = (x: number, y: number, w: number, h: number, most = 99) => {
        if (w < Math.max(24, h * 0.62) || h < 14) return
        const k = Math.min(most, Math.max(1, Math.round(w / (h * (2.3 + rnd() * 1.6))))), size = Array.from({ length: k }, () => 0.5 + rnd() * 1.2), sum = size.reduce((a, b) => a + b, 0), air = 5
        let from = x
        for (const s of size) {
          const one = ((w - air * (k - 1)) * s) / sum
          put(from, y, one, h)
          from += one + air
        }
      }
      const grow = [...part.querySelectorAll<HTMLElement>('[data-n=more]')]
      for (const el of part.querySelectorAll<HTMLElement>('[data-n]')) {
        const how = few && el.hasAttribute('data-few') ? 'one' : el.dataset.n!
        if (few && how !== 'one' && !BOTH.includes(how)) continue
        const lines = linesOf(el), edge = (el.closest('.k-col') ?? el).getBoundingClientRect().right
        lines.forEach((l, i) => {
          if (how !== 'all' && i < lines.length - 1) return
          const lh = parseFloat(getComputedStyle(el).lineHeight), mid = (l.t + l.b) / 2, h = lh * 0.84, x = l.r + AIR + 4, w = edge - x, y = mid - h / 2
          if (w < 24) return
          if (how === 'lead') {
            // the first egg, still in the mouth: what is left of the line is shared by the egg and the head
            const scr = document.documentElement.clientWidth, egg = Math.min(h * 2.5, (scr - x) * 0.56), k = h / BEAST.egg
            put(x, y, egg, h, 'is-long is-first')
            beast.style.cssText = `width:${BEAST.w * k}px;left:${x + egg - BEAST.x * k - at.left}px;top:${mid - BEAST.y * k - at.top}px`
          } else if (few && (how === 'shards' || how === 'ash')) put(x, y, Math.min(w, h * 5), h, `is-${how}`, left(Math.min(w, h * 5), h, how === 'ash'))
          else if (how === 'shards' || how === 'ash') put(x, y, Math.min(w, h * 9), h, `is-${how}`, shards(Math.min(w, h * 9), h, how === 'ash'))
          else if (how === 'hollow') put(x, y, Math.min(w, h * 2.2), h, 'is-hollow')
          else if (how === 'few' || how === 'one') fill(x, y, Math.min(w, h * (2 + rnd() * 1.1)), h, 1)
          else if (how === 'more') {
            const share = Math.min(1, 0.22 + (grow.indexOf(el) / 22) ** 1.4)
            fill(x, y, Math.max(Math.min(w, h * 1.7), w * share), h)
          } else fill(x, y, w, h)
        })
      }
      if (!few) for (const el of part.querySelectorAll<HTMLElement>('.k-row')) {
        const r = el.getBoundingClientRect()
        fill(r.left, r.top, r.width, r.height)
      }
      const side = few ? '' : part.dataset.side
      if (side) {
        const col = part.querySelector('.k-col')!.getBoundingClientRect(), cs = getComputedStyle(part), top = at.top + parseFloat(cs.paddingTop), end = at.bottom - parseFloat(cs.paddingBottom)
        const pile = (x: number, w: number) => {
          if (w < 60) return
          if (w > 330) { pile(x, w * 0.56); pile(x + w * 0.56 + 8, w * 0.44 - 8); return }
          let y = top
          while (end - y > 50) {
            let h = w * (1.15 + rnd() * 0.9)
            if (end - y - h < w * 0.8) h = end - y
            put(x, y, w, Math.min(h, w * 2.6))
            y += h + 8
          }
        }
        pile(col.right + 20, at.right - col.right - 34)
        if (side === 'both') pile(at.left + 14, col.left - at.left - 34)
      }
      all.push({ part, html })
    }
    // what the reader has already passed is there at once; only the new ones grow
    for (const e of eggs) if (reduced || e.y < seen) e.el.classList.add('is-in', 'is-old')
    all.forEach(({ part, html }) => part.querySelector('.k-eggs')?.append(html))
    look()
  }

  const nine = [...main.querySelectorAll<HTMLElement>('.k-nine')]
  const look = () => {
    asked = 0
    const line = scrollY + innerHeight * 0.92
    if (line > seen) seen = line
    for (const e of eggs) if (e.y < seen && !e.el.classList.contains('is-in')) e.el.classList.add('is-in')
    for (const e of nine) if (reduced || e.getBoundingClientRect().top < innerHeight * 0.75) e.classList.add('is-in')
    // the water climbs the screen while the reader goes down it, until it has every gap of this part
    const r = tank.getBoundingClientRect(), go = reduced ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.45 - r.top) / (innerHeight * 0.62)))
    const top = go >= 1 ? 0 : Math.max(0, innerHeight * (1 - go) * 1.02 - r.top * (1 - go) - r.top * go)
    water.style.setProperty('--top', `${Math.min(top, r.height).toFixed(0)}px`)
    for (const e of eggs) if (tank.contains(e.el)) e.el.classList.toggle('is-wet', e.el.offsetTop > top - 8)
  }
  // the button stays under the finger while the page around it changes height
  const change = (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('.k-switch')
    if (!b) return
    const at = b.getBoundingClientRect().top
    few = !few
    setLess('3199', few)
    every.classList.toggle('is-few', few)
    main.querySelectorAll('.k-switch').forEach((o) => { o.textContent = SWITCH[few ? 1 : 0][ctx.L] })
    scrollBy({ top: b.getBoundingClientRect().top - at, behavior: 'instant' })
    measure()
  }
  main.addEventListener('click', change)
  const ask = () => { asked ||= requestAnimationFrame(look) }
  measure()
  void document.fonts.ready.then(measure)
  // letters that arrive late, or a window that changes width, move the ends of the lines
  const eye = new ResizeObserver(() => { if (main.clientWidth !== wide) measure() })
  eye.observe(main)
  document.fonts.addEventListener('loadingdone', measure)
  addEventListener('scroll', ask, { passive: true })
  ctx.onEnd(() => {
    gone = true
    eye.disconnect()
    cancelAnimationFrame(asked)
    document.fonts.removeEventListener('loadingdone', measure)
    removeEventListener('scroll', ask)
    main.removeEventListener('click', change)
  })
}
