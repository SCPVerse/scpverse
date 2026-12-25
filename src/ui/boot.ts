// Item 1: the terminal boots after the entry choice, then the picture powers on.
// a: boot lines, then CRT power-on · b: CRT power-on only · c: none (the gate just lifts)
// Any key or click skips to the end. Reduced motion skips it entirely.
import { reducedMotion } from './calm'
import { gsap } from 'gsap'
import { crtOff, staticBurst, tick } from '../audio/sound'
import { relays, sites } from '../data/sites'
import { fill, t } from '../i18n'
import { variant } from '../variants'
import { LOGO, drawLogo } from './insignia'

export const BOOT = variant('boot', ['a', 'b', 'c'] as const, 'a')

const pad = (n: number) => String(n).padStart(2, '0')

export function runBoot(): Promise<void> {
  if (BOOT === 'c' || reducedMotion()) return Promise.resolve()
  const el = document.createElement('div')
  el.className = 'boot'
  el.setAttribute('aria-hidden', 'true')
  el.innerHTML = '<div class="boot-logo"></div><ol class="boot-lines"></ol><i class="boot-bar boot-t"></i><i class="boot-bar boot-b"></i><i class="boot-line"></i>'
  document.body.append(el)
  const list = el.querySelector('.boot-lines') as HTMLElement
  const [top, bottom] = el.querySelectorAll<HTMLElement>('.boot-bar')
  const line = el.querySelector('.boot-line') as HTMLElement
  const logo = el.querySelector('.boot-logo') as HTMLElement
  gsap.set(top, { yPercent: 0 })
  gsap.set(bottom, { yPercent: 0 })

  const now = new Date()
  const b = t().boot
  const rows: [string, string][] = [
    [b.node, ''],
    [b.memory, 'OK'],
    [b.grid, fill(b.relays, { n: String(relays.length) })],
    [b.uplinks, `${sites.length} / ${sites.length}`],
    [b.sun, `${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())} UTC`],
    [b.feed, b.ready],
  ]

  return new Promise((resolve) => {
    const timers: number[] = []
    let finished = false
    const tl = gsap.timeline({ paused: true })
    const finish = () => {
      if (finished) return
      finished = true
      timers.forEach(clearTimeout)
      window.removeEventListener('keydown', skip, true)
      window.removeEventListener('pointerdown', skip, true)
      tl.kill()
      // power on: a bright line opens into the picture. The page starts its own entrance now,
      // behind the bars, so nothing shows and then hides again.
      list.remove()
      logo.remove()
      resolve()
      crtOff()
      gsap
        .timeline({
          onComplete: () => el.remove(),
        })
        .set(line, { opacity: 1, scaleX: 0.01 })
        .to(line, { scaleX: 1, duration: 0.16, ease: 'power2.out' })
        .add(() => staticBurst(0.1))
        .to(top, { yPercent: -100, duration: 0.55, ease: 'expo.out' })
        .to(bottom, { yPercent: 100, duration: 0.55, ease: 'expo.out' }, '<')
        .to(line, { opacity: 0, duration: 0.25 }, '<')
    }
    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return
      finish()
    }
    window.addEventListener('keydown', skip, true)
    window.addEventListener('pointerdown', skip, true)

    if (BOOT === 'b') {
      timers.push(window.setTimeout(finish, 250))
      return
    }
    // I2: the Foundation logo draws itself beside the rows and lights with the last one.
    if (LOGO !== 'c') drawLogo(logo).eventCallback('onComplete', () => tick(0.55))
    else logo.remove()
    // a: each row types in, then its status lands with a tick.
    let at = 150
    rows.forEach(([label, status], i) => {
      timers.push(
        window.setTimeout(() => {
          const li = document.createElement('li')
          li.innerHTML = `<span class="bl-t"></span><span class="bl-s"></span>`
          list.append(li)
          const tEl = li.querySelector('.bl-t') as HTMLElement
          const sEl = li.querySelector('.bl-s') as HTMLElement
          let c = 0
          const type = () => {
            c = Math.min(label.length, c + 3)
            tEl.textContent = label.slice(0, c)
            if (c < label.length) timers.push(window.setTimeout(type, 12))
            else if (status)
              timers.push(
                window.setTimeout(() => {
                  sEl.textContent = status
                  tick(i === rows.length - 1 ? 0.7 : 1.15)
                }, 90),
              )
          }
          type()
        }, at),
      )
      at += 260
    })
    timers.push(window.setTimeout(finish, at + 380))
  })
}
