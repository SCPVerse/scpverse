// Item 7: a cursor of its own on each page, mouse only.
// a: drawn cursors (CSS, no lag) · b: a, plus a soft ring that trails the reticle on the monitor · c: the system cursor
import { reducedMotion } from './calm'
import { variant } from '../variants'

export const CURSOR = variant('cursor', ['a', 'b', 'c'] as const, 'a')

let ring: HTMLElement | null = null

export function bindCursor(): void {
  if (CURSOR === 'c' || !matchMedia('(pointer: fine)').matches) return
  document.documentElement.classList.add('cur-on')
  if (CURSOR !== 'b' || reducedMotion()) return
  ring = document.createElement('div')
  ring.className = 'cur-ring'
  ring.setAttribute('aria-hidden', 'true')
  document.body.append(ring)
  let x = 0
  let y = 0
  let rx = 0
  let ry = 0
  let on = false
  document.addEventListener('pointermove', (e) => {
    x = e.clientX
    y = e.clientY
    const over = !!(e.target as HTMLElement).closest('.globe-canvas')
    if (over !== on) {
      on = over
      ring!.classList.toggle('is-on', on)
      if (on) {
        rx = x
        ry = y
      }
    }
  })
  const loop = () => {
    rx += (x - rx) * 0.18
    ry += (y - ry) * 0.18
    if (on) ring!.style.transform = `translate(${rx.toFixed(1)}px, ${ry.toFixed(1)}px)`
    requestAnimationFrame(loop)
  }
  requestAnimationFrame(loop)
}
