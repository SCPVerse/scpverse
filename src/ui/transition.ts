// The blink: eyelids close over the screen, the route changes, eyelids open.
import { goPage } from '../address'
import { reducedMotion } from './calm'
import { gsap } from 'gsap'
import { blinkSound } from '../audio/sound'

let lids: HTMLElement | null = null

function ensure(): HTMLElement {
  if (lids) return lids
  lids = document.createElement('div')
  lids.className = 'lids'
  lids.setAttribute('aria-hidden', 'true')
  lids.innerHTML = '<i class="lid lid-t"></i><i class="lid lid-b"></i>'
  document.body.append(lids)
  // GSAP owns the lid transforms; CSS leaves them unset so yPercent starts clean.
  const [top, bottom] = lids.querySelectorAll('.lid')
  gsap.set(top, { yPercent: -100, y: 0 })
  gsap.set(bottom, { yPercent: 100, y: 0 })
  return lids
}

export function blinkTo(hash: string): void {
  const reduced = reducedMotion()
  if (reduced) {
    goPage(hash)
    return
  }
  const el = ensure()
  const [top, bottom] = el.querySelectorAll('.lid')
  el.classList.add('is-on')
  blinkSound()
  gsap
    .timeline()
    .fromTo(top, { yPercent: -100 }, { yPercent: 0, duration: 0.32, ease: 'power3.in' }, 0)
    .fromTo(bottom, { yPercent: 100 }, { yPercent: 0, duration: 0.32, ease: 'power3.in' }, 0)
    .add(() => {
      goPage(hash)
    })
    .to(top, { yPercent: -100, duration: 1.1, ease: 'expo.out' }, '+=0.45')
    .to(bottom, { yPercent: 100, duration: 1.1, ease: 'expo.out' }, '<')
    .add(() => el.classList.remove('is-on'))
}
