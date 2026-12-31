// Item 23: while you read the file, the statue turns up in another corner of the page.
// It only ever moves while its corner is out of view, so you never see it move.
// a: the figure, small, at the edge of a section · b: only its shadow on the edge · c: off
import { variant } from '../../variants'
import { silhouetteSvg } from './statue'

const STALK = variant('stalk', ['a', 'b', 'c'] as const, 'a')

export function mountStalker(root: HTMLElement): () => void {
  if (STALK === 'c') return () => {}
  const sections = [...root.querySelectorAll<HTMLElement>('main > section:not(.cell)')]
  if (!sections.length) return () => {}
  // two corners per section, alternating sides, near the bottom edge
  const slots: HTMLElement[] = []
  sections.forEach((sec, i) => {
    sec.classList.add('has-stalk')
    for (const side of i % 2 ? ['r', 'l'] : ['l', 'r']) {
      const slot = document.createElement('div')
      slot.className = `stalk-slot stalk-${side}`
      slot.setAttribute('aria-hidden', 'true')
      sec.append(slot)
      slots.push(slot)
    }
  })
  const fig = document.createElement('div')
  fig.className = `stalker stalker-${STALK}`
  fig.innerHTML = silhouetteSvg()
  let at = -1
  let lastY = scrollY
  let dir = 1
  const visible = new Set<HTMLElement>()

  const place = (i: number) => {
    at = i
    slots[i].append(fig)
    // a slightly different stance each time
    fig.style.setProperty('--tilt', `${(Math.random() * 6 - 3).toFixed(1)}deg`)
    fig.style.setProperty('--k', (0.85 + Math.random() * 0.3).toFixed(2))
  }
  const relocate = () => {
    // the next corner out of sight, in the direction you are scrolling, two or more corners away
    const order = dir > 0 ? slots.map((_, i) => i).filter((i) => i > at + 1) : slots.map((_, i) => i).filter((i) => i < at - 1).reverse()
    const next = order.find((i) => !visible.has(slots[i]))
    if (next !== undefined) place(next)
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement
        const was = visible.has(el)
        if (e.isIntersecting) visible.add(el)
        else visible.delete(el)
        // its corner was seen and just left the screen: now it is free to move
        if (was && !e.isIntersecting && slots.indexOf(el) === at) relocate()
      }
    },
    { rootMargin: '80px 0px' },
  )
  slots.forEach((s) => io.observe(s))
  const onScroll = () => {
    dir = scrollY >= lastY ? 1 : -1
    lastY = scrollY
  }
  addEventListener('scroll', onScroll, { passive: true })
  // starts in the first corner below the cell, out of sight at load
  place(1)
  return () => {
    io.disconnect()
    removeEventListener('scroll', onScroll)
    fig.remove()
    slots.forEach((s) => s.remove())
  }
}
