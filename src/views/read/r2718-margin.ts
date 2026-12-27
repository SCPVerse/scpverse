// The margin of SCP-2718: seven places and six numbers. The empty place is the file's. A number is always on its way to that
// place, and leaves its own empty; how they move depends on what the reader has reached in the text (data-m of the section):
//   one      a number at a time          shuffle  all of them at once, again and again
//   slow     one, at half the speed      order    by luck the list falls into order, and there it stops
import type { PageCtx } from '../../ui/scp-page'

const START = [2715, 2716, 2717, 0, 2719, 2720, 2721]
const LOOSE = [2716, 2721, 2715, 2719, 0, 2717, 2720]
const at = (row: number, x = '0px') => `translate(${x}, ${row * 100}%)`

/** Drawn already in a full, valid arrangement: without a script, or in calm mode, nothing is missing. */
export const margin = (calm: boolean) => `<div class="n-col" aria-hidden="true">${(calm ? LOOSE : START).map((n, i) => (n ? `<b data-n="${n}" style="transform:${at(i)}"><span>${n}</span></b>` : `<i data-n="0" style="transform:${at(i)}"></i>`)).join('')}</div>`

export function run({ root, onEnd }: PageCtx): void {
  const col = root.querySelector<HTMLElement>('.n-col')!
  const el = new Map([...col.children].map((e) => [Number((e as HTMLElement).dataset.n), e as HTMLElement]))
  let list = [...START]
  let mode = 'one'
  let timer = 0
  let seen = true
  const live = new Set<Animation>()
  const go = (n: number, from: number, to: number, ms: number, wait = 0) => {
    const e = el.get(n)!
    e.style.transform = at(to)
    // a number steps out to the free side, goes along it and steps back in; the empty place slides past it
    // (a narrow margin has no free side: there it goes out, as the file itself does during a swap, and lights up where it lands)
    const lane = n ? 'var(--lane)' : '0px'
    const a = e.animate(
      innerWidth <= 1000 ? [{ transform: at(from), opacity: 1 }, { transform: at(from), color: 'var(--cream)', opacity: 1, offset: 0.3 }, { transform: at(from), color: 'var(--cream)', opacity: 0, offset: 0.48 }, { transform: at(to), color: 'var(--cream)', opacity: 0, offset: 0.52 }, { transform: at(to), color: 'var(--cream)', opacity: 1, offset: 0.7 }, { transform: at(to), opacity: 1 }]
      : [{ transform: at(from) }, { transform: at(from, lane), color: 'var(--cream)', offset: 0.24 }, { transform: at(to, lane), color: 'var(--cream)', offset: 0.76 }, { transform: at(to) }],
      { duration: ms, delay: wait, easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'backwards' },
    )
    e.style.zIndex = n ? '2' : '0'
    live.add(a)
    a.onfinish = () => { live.delete(a); e.style.zIndex = '' }
  }
  const all = (next: number[], ms: number) => {
    let k = 0
    next.forEach((n, i) => { const was = list.indexOf(n); if (was !== i) go(n, was, i, ms, k++ * 240) })
    list = next
    return ms + k * 240
  }
  const step = () => {
    let rest = 500
    if (seen && !document.hidden) {
      if (mode === 'order') {
        if (list.some((n, i) => n !== START[i])) rest = all([...START], 3000)
      } else if (mode === 'shuffle') {
        const next = [...list]
        for (let i = next.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [next[i], next[j]] = [next[j], next[i]] }
        rest = all(next, 3000) + 1100
      } else {
        const gap = list.indexOf(0)
        // never the one that has just moved in, and never so near that the change goes unnoticed
        const far = list.map((_, i) => i).filter((i) => Math.abs(i - gap) > 1)
        const i = far[Math.floor(Math.random() * far.length)]
        const next = [...list]
        ;[next[gap], next[i]] = [next[i], 0]
        rest = all(next, mode === 'slow' ? 5200 : 2600) + (mode === 'slow' ? 1400 : 700)
      }
    }
    timer = window.setTimeout(step, rest)
  }
  const turn = (to: string) => {
    if (to === mode) return
    mode = to
    root.dataset.now = to
    // a long wait would leave the change behind the reader: end the swap that is under way, then begin the new manner
    live.forEach((a) => a.updatePlaybackRate(2))
    clearTimeout(timer)
    timer = window.setTimeout(step, live.size ? 2800 : 300)
  }
  timer = window.setTimeout(step, 1600)
  root.dataset.now = mode
  const text = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) turn((e.target as HTMLElement).dataset.m!) }), { rootMargin: '-55% 0px -44% 0px' })
  root.querySelectorAll('[data-m]').forEach((s) => text.observe(s))
  const view = new IntersectionObserver((es) => { seen = es[0].isIntersecting })
  view.observe(col)
  onEnd(() => { clearTimeout(timer); text.disconnect(); view.disconnect(); live.forEach((a) => a.cancel()) })
}
