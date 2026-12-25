// Rounds 9 and 10: the SCP Wiki art in the interface (see src/data/insignias.ts for credits).
// I2: the Foundation logo draws itself in the boot · I3: logo in the header and the tab icon,
// pulsing when an alert lands · I4: the class seal on the alert card.
import { gsap } from 'gsap'
import { svgOf } from '../data/insignias'
import { reducedMotion } from './calm'
import { variant } from '../variants'
import { stampSound } from '../audio/sound'

/** I2: a draws the outline then lights · b flickers on like a tube · c no logo in the boot. */
export const LOGO = variant('logo', ['a', 'b', 'c'] as const, 'a')
/** I4: a slams in like a rubber stamp · b flickers on · c no seal. */
export const SEAL = variant('seal', ['a', 'b', 'c'] as const, 'a')

export const logoSvg = () => svgOf('scp-logo')

// ------------------------------------------------------------------ tab icon (I3)
const AMBER = '#ffb547'
const RED = '#ff4a33'
const faviconFor = (color: string) =>
  'data:image/svg+xml,' + encodeURIComponent(logoSvg().replace('class="ins ins-logo"', `fill="${color}"`).replace(/ aria-hidden="true" focusable="false"/, ''))

export function setFavicon(alert: boolean) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  if (!link) {
    link = document.createElement('link')
    link.rel = 'icon'
    document.head.append(link)
  }
  link.type = 'image/svg+xml'
  link.href = faviconFor(alert ? RED : AMBER)
}

/** I3: the header logo pulses once (and the tab icon turns red) when an alert lands. */
export function alertBrand(on: boolean) {
  setFavicon(on)
  document.querySelectorAll<HTMLElement>('.brand-mark').forEach((m) => {
    m.classList.toggle('is-alert', on)
    if (!on || reducedMotion()) return
    m.classList.remove('is-pulse')
    void m.offsetWidth
    m.classList.add('is-pulse')
  })
}

// ------------------------------------------------------------------ boot logo (I2)
/** Draws the logo inside `host` and resolves when it is lit. */
export function drawLogo(host: HTMLElement): gsap.core.Timeline {
  host.innerHTML = logoSvg()
  const paths = [...host.querySelectorAll<SVGPathElement>('path')]
  const tl = gsap.timeline()
  if (LOGO === 'b') {
    gsap.set(host, { opacity: 0 })
    tl.to(host, { opacity: 1, duration: 0.9, ease: 'steps(6)' })
      .to(host, { opacity: 0.35, duration: 0.06 })
      .to(host, { opacity: 1, duration: 0.06 })
      .add(() => host.classList.add('is-lit'))
    return tl
  }
  paths.forEach((p) => {
    const len = p.getTotalLength()
    gsap.set(p, { strokeDasharray: len, strokeDashoffset: len, fillOpacity: 0 })
  })
  host.classList.add('is-drawing')
  tl.to(paths, { strokeDashoffset: 0, duration: 1.15, ease: 'power2.inOut', stagger: 0.28 })
    .to(paths, { fillOpacity: 1, duration: 0.35, ease: 'power1.out' }, '-=0.15')
    .add(() => host.classList.add('is-lit'), '<')
  return tl
}

// ------------------------------------------------------------------ seals (I4, I5)
export const sealSvg = (id: string) => svgOf(id)

/** Slam a seal in. `glitch` adds the Keter tear. Returns when it has landed. */
export function stampIn(seal: HTMLElement, opts: { glitch?: boolean; shake?: HTMLElement; sound?: boolean } = {}) {
  seal.classList.add('is-in')
  if (reducedMotion() || SEAL === 'c') return
  const tl = gsap.timeline()
  if (SEAL === 'b') {
    tl.fromTo(seal, { opacity: 0 }, { opacity: 1, duration: 0.5, ease: 'steps(5)' })
  } else {
    tl.fromTo(seal, { opacity: 0, scale: 2.3, rotate: -22 }, { opacity: 1, scale: 1, rotate: -8, duration: 0.2, ease: 'power4.in' })
      .add(() => {
        if (opts.sound !== false) stampSound()
        if (opts.shake) gsap.fromTo(opts.shake, { x: 0 }, { x: 2.5, duration: 0.045, yoyo: true, repeat: 3, ease: 'none', clearProps: 'x' })
      })
  }
  if (opts.glitch) {
    // Keter: the seal tears sideways for half a second, then settles.
    const tear = gsap.timeline()
    for (let i = 0; i < 7; i++) {
      const a = Math.round(Math.random() * 70)
      const b = Math.min(100, a + 8 + Math.round(Math.random() * 22))
      tear.set(seal, { clipPath: `polygon(0 0,100% 0,100% ${a}%,0 ${a}%,0 ${b}%,100% ${b}%,100% 100%,0 100%)`, x: (Math.random() - 0.5) * 10, filter: 'drop-shadow(3px 0 0 rgb(255 74 51 / 0.85)) drop-shadow(-3px 0 0 rgb(90 220 255 / 0.55))' })
      tear.to({}, { duration: 0.06 })
    }
    tear.set(seal, { clearProps: 'clipPath,x,filter' })
    tl.add(tear)
  }
}
