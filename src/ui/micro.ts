// Item 6: small interactions with sound, everywhere in the app.
// a: hover blip + press click + press motion · b: press only, no hover sounds · c: the first slice (hover on the monitor only)
import { playUi } from '../audio/sound'
import { variant } from '../variants'
import { touched } from './touch'

export const MICRO = variant('micro', ['a', 'b', 'c'] as const, 'a')

const TARGET = 'button, a[href], [role="button"]'

export function bindMicro(): void {
  if (MICRO === 'c') return
  document.documentElement.classList.add(`micro-${MICRO}`)
  let lastHover: Element | null = null
  let lastAt = 0
  if (MICRO === 'a') {
    document.addEventListener('pointerover', (e) => {
      if ((e as PointerEvent).pointerType !== 'mouse') return
      const el = (e.target as HTMLElement).closest(TARGET)
      if (!el || el === lastHover || el.contains(e.relatedTarget as Node)) return
      lastHover = el
      // no machine-gun blips when sweeping across a row of controls
      const now = performance.now()
      if (now - lastAt > 70) playUi('hover')
      lastAt = now
    })
    document.addEventListener('pointerout', (e) => {
      const el = (e.target as HTMLElement).closest(TARGET)
      if (el && !el.contains(e.relatedTarget as Node)) lastHover = null
    })
  }
  // press: a lower click on the way down; the action's own sound plays on release
  document.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    const el = (e.target as HTMLElement).closest(TARGET)
    if (el && !el.matches('.blink-b, .blink-b *') && !touched(el)) playUi('press')
  })
}

/** Segmented control: a thumb that slides to the pressed option. */
export function syncSeg(seg: HTMLElement): void {
  const on = seg.querySelector<HTMLElement>('.is-on')
  if (!on) return
  seg.style.setProperty('--x', `${on.offsetLeft}px`)
  seg.style.setProperty('--w', `${on.offsetWidth}px`)
}
