// Item 2: changing page is changing channel on the console's monitor.
// a: the picture collapses to a line and a dot, then the new channel opens (CRT)
// b: a burst of static covers the cut
// c: the eyelid blink (the first slice's transition)
import { goPage, routeAt } from '../address'
import { reducedMotion } from './calm'
import { gsap } from 'gsap'
import { crtOff, staticBurst } from '../audio/sound'
import { variant } from '../variants'
import { blinkTo } from './transition'

export const CHANNEL = variant('channel', ['a', 'b', 'c'] as const, 'a')

/** Where the cut will go. Set while the picture is closing; asking again only changes it. */
let want: string | null = null
let run: gsap.core.Animation | null = null
let layer: HTMLElement | null = null

function ensureLayer(): HTMLElement {
  if (layer) return layer
  layer = document.createElement('div')
  layer.className = 'chan'
  layer.setAttribute('aria-hidden', 'true')
  // it is only a picture: whoever clicks through it is asking for something
  layer.style.pointerEvents = 'none'
  layer.innerHTML = '<i class="chan-bar chan-t"></i><i class="chan-bar chan-b"></i><canvas class="chan-noise" width="160" height="90"></canvas><i class="chan-line"></i>'
  document.body.append(layer)
  // GSAP owns the bar transforms (CSS sets none), parked off screen.
  const [t, b] = layer.querySelectorAll(".chan-bar")
  gsap.set(t, { yPercent: -100, y: 0 })
  gsap.set(b, { yPercent: 100, y: 0 })
  return layer
}

function noise(canvas: HTMLCanvasElement, ms: number): Promise<void> {
  const c = canvas.getContext('2d')!
  const img = c.createImageData(canvas.width, canvas.height)
  const end = performance.now() + ms
  return new Promise((resolve) => {
    const frame = () => {
      for (let i = 0; i < img.data.length; i += 4) {
        const v = (Math.random() * 200) | 0
        img.data[i] = v
        img.data[i + 1] = v * 0.92
        img.data[i + 2] = v * 0.8
        img.data[i + 3] = 255
      }
      c.putImageData(img, 0, 0)
      if (performance.now() < end) requestAnimationFrame(frame)
      else resolve()
    }
    frame()
  })
}

const reduced = () => reducedMotion()

/** Goes to a page with the channel-change transition. */
export function channelTo(hash: string, style: 'a' | 'b' | 'c' = CHANNEL): void {
  if (want !== null) {
    want = hash
    return
  }
  if (routeAt() === hash) return
  if (reduced()) {
    goPage(hash)
    return
  }
  if (style === 'c') return blinkTo(hash)
  want = hash
  const cut = () => {
    const to = want!
    want = null
    goPage(to)
  }
  // still opening from the last change: that opening gives way to this one
  run?.kill()
  const el = ensureLayer()
  const canvas = el.querySelector('canvas') as HTMLCanvasElement
  const line = el.querySelector('.chan-line') as HTMLElement
  el.classList.add('is-on')

  if (style === 'b') {
    staticBurst(0.28)
    gsap.set(canvas, { opacity: 0 })
    const mine = (run = gsap.to(canvas, { opacity: 1, duration: 0.06 }))
    void noise(canvas, 300).then(() => {
      if (run === mine) run = gsap.to(canvas, { opacity: 0, duration: 0.18, onComplete: () => el.classList.remove('is-on') })
    })
    window.setTimeout(cut, 120)
    return
  }

  // a: CRT power-off (the picture squeezes into a bright line, then a dot), then power-on.
  // Two black bars close over the page, so a long page never shows squashed.
  const [top, bottom] = el.querySelectorAll<HTMLElement>('.chan-bar')
  crtOff()
  run = gsap
    .timeline({ onComplete: () => el.classList.remove('is-on') })
    .set(line, { opacity: 0, scaleX: 1 })
    // from wherever they are: parked off screen, or half open
    .to(top, { yPercent: 0, duration: 0.18, ease: 'power3.in' }, 0)
    .to(bottom, { yPercent: 0, duration: 0.18, ease: 'power3.in' }, 0)
    .set(line, { opacity: 1 }, 0.15)
    .to(line, { scaleX: 0.004, duration: 0.14, ease: 'power2.in' })
    .add(() => {
      cut()
      staticBurst(0.12)
    })
    .to(line, { opacity: 0, duration: 0.1 })
    .set(line, { scaleX: 0.02 }, '+=0.12')
    .set(line, { opacity: 1 })
    .to(line, { scaleX: 1, duration: 0.14, ease: 'power2.out' })
    .to(top, { yPercent: -100, duration: 0.42, ease: 'expo.out' })
    .to(bottom, { yPercent: 100, duration: 0.42, ease: 'expo.out' }, '<')
    .to(line, { opacity: 0, duration: 0.2 }, '<')
}

/** Every link to a page of the site changes channel; modified clicks keep the browser's behaviour. */
export function interceptLinks(): void {
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href^="/"]')
    if (!a || a.target || a.hasAttribute('download') || /^\/(\/|api\/)/.test(a.getAttribute('href')!)) return
    e.preventDefault()
    channelTo(a.getAttribute('href')!)
  })
}
