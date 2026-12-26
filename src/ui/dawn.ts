// L5: somebody reading with the light off opens a page that is a bright place. The page is there at once and can be used;
// its light comes up slowly, so the eyes have time.
import { reducedMotion } from './calm'
import { lightNow } from './light'

/** How bright a page's ground is, 0 to 1; the first element that has a colour or a gradient answers. */
function ground(el: HTMLElement): number {
  const look: Element[] = [el, ...el.children].slice(0, 6)
  for (const e of look) {
    const s = getComputedStyle(e)
    const c = /rgba?\([^)]*\)/.exec(s.backgroundColor)?.[0]
    const g = /rgba?\([^)]*\)/.exec(s.backgroundImage)?.[0]
    for (const v of [c, g]) {
      const n = v?.match(/[\d.]+/g)?.map(Number)
      if (n && (n[3] ?? 1) > 0.5) return (n[0] * 0.299 + n[1] * 0.587 + n[2] * 0.114) / 255
    }
  }
  return 0
}
let was = 0
export function dawn(el: HTMLElement, first: boolean): void {
  const is = ground(el)
  const before = was
  was = is
  if (lightNow() !== 'dark' || reducedMotion() || is < 0.45 || (!first && before >= 0.45)) return
  const lid = document.createElement('div')
  lid.setAttribute('aria-hidden', 'true')
  lid.style.cssText = 'position:fixed;inset:0;z-index:60;pointer-events:none;background:#0b0a08'
  document.body.append(lid)
  lid.animate([{ opacity: 0.82 }, { opacity: 0.4, offset: 0.45 }, { opacity: 0 }], { duration: 1800, easing: 'ease-out', fill: 'forwards' }).finished.then(() => lid.remove(), () => lid.remove())
}
