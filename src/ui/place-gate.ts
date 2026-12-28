// The gatehouse is a place (C3, C4, C5; the owner's yes on 27/12/2026). The intern, the barrier, the sign and the mountain
// answer to a touch. About twice a minute something in the view is wrong for a moment and nobody remarks on it. When the job
// is taken he stamps the paper, the barrier goes up and the picture goes in through the door.
// The sounds are recordings the site already had (LICENCAS.md): nothing here is a voice.
import { gsap } from 'gsap'
import { loop, sfx, type Layer } from '../audio/samples'
import { getLang } from '../i18n'
import { emblem } from './place-signs'
import { internHead, standing } from './intern'

/** The eye in the mountain, his shadow on the wall of the box, the intern and the barrier. */
export const gateEye = '<g class="g-eye" data-g="hill" transform="translate(804 522)"><path d="M-60-44h120v90H-60z" fill="none" pointer-events="all"/><g class="g-lid"><path d="M-34 0q34-32 68 0-34 32-68 0z" fill="#fff3da"/><circle class="g-pup" r="12" fill="#26150f"/></g></g>'
export const gateMan = `<g class="g-sh" fill="#c98f35"><ellipse cx="1062" cy="598" rx="66" ry="61"/><path d="M1016 640h96l20 80h-134z"/></g><g data-g="man">${standing(1030, 838, 300, {}, 'g-in')}</g>`
export const gateBar = '<g data-g="bar"><path d="M300 620h450v124H300z" fill="none" pointer-events="all"/><g class="g-bar"><path d="M728 650h-420v18h420z" fill="#fff3da"/><path d="M348 650h50l-14 18h-50zM448 650h50l-14 18h-50zM548 650h50l-14 18h-50zM648 650h50l-14 18h-50z" fill="#c22f1d"/></g></g>'
export const gateMark = emblem(1034, 707, 62, '#24333c')

/** One letter of the sign, for a moment. Both are real words. */
const WRONG = { en: 'GATEMOUSE', 'pt-BR': 'PONTARIA' }

export function liveGate(el: HTMLElement, calm: boolean) {
  const $ = <E extends Element = SVGElement>(q: string) => el.querySelector(q) as E
  const timers: number[] = []
  const later = (ms: number, fn: () => void) => void timers.push(window.setTimeout(fn, ms))
  const running: gsap.core.Animation[] = []
  const play = <A extends gsap.core.Animation>(a: A): A => (running.push(a), a)
  let night: Layer | null = null
  let gone = false
  const busy = new Set<string>()
  /** One thing at a time in each place. */
  const once = (k: string, ms: number, fn: () => void) => {
    if (busy.has(k) || gone) return
    busy.add(k)
    fn()
    later(ms, () => busy.delete(k))
  }

  const eye = () => once('hill', 4200, () => {
    const lid = $('.g-lid')
    gsap.set(lid, { scaleY: 0, transformOrigin: '0 0', opacity: 1 })
    if (calm) { gsap.set(lid, { scaleY: 1 }); return later(3000, () => gsap.set(lid, { opacity: 0 })) }
    play(gsap.timeline().to(lid, { scaleY: 1, duration: 0.7, ease: 'sine.inOut' }).to($('.g-pup'), { attr: { cx: 12 }, duration: 0.3 }, '+=0.5').to($('.g-pup'), { attr: { cx: 0 }, duration: 0.3 }, '+=0.7').to(lid, { scaleY: 0, duration: 0.5, ease: 'sine.in' }, '+=0.3').set(lid, { opacity: 0 }))
  })
  const sign = () => once('sign', 2600, () => {
    const s = $('.gate-art text')
    const was = s.textContent
    s.textContent = WRONG[getLang()]
    later(2200, () => { if (s.textContent === WRONG[getLang()]) s.textContent = was })
  })
  /** He leans over, and his shadow does it late. */
  const shadow = () => once('man', 3200, () => {
    if (calm) return
    play(gsap.timeline().to($('[data-g="man"]'), { x: 18, duration: 0.45, ease: 'sine.inOut' }).to($('[data-g="man"]'), { x: 0, duration: 0.45, ease: 'sine.inOut' }, '+=0.35').to($('.g-sh'), { x: 18, duration: 0.45, ease: 'sine.inOut' }, 1.25).to($('.g-sh'), { x: 0, duration: 0.45, ease: 'sine.inOut' }, 2.05))
  })
  const face = (f: 'oh' | 'glad' | 'calm') => { const h = $('.g-in > g > g:last-child'); if (h) h.innerHTML = internHead(f).replace(/^<g[^>]*>/, '').replace(/<\/g>$/, '') }
  const poke = () => once('man', 1500, () => {
    face('oh')
    later(1300, () => { if (!gone) face('calm') })
    if (!calm) play(gsap.fromTo($('[data-g="man"]'), { y: 0 }, { y: -7, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' }))
  })
  const bar = () => once('bar', 1300, () => {
    if (calm) return
    sfx('alavanca', { vol: 0.25 })
    play(gsap.timeline().to($('.g-bar'), { rotation: 9, svgOrigin: '732 659', duration: 0.26, ease: 'power2.out' }).to($('.g-bar'), { rotation: 0, svgOrigin: '732 659', duration: 0.6, ease: 'bounce.out' }))
  })
  const click = (e: Event) => {
    const k = (e.target as Element).closest<SVGElement>('[data-g]')?.dataset.g
    if (k === 'man') poke()
    else if (k === 'bar') bar()
    else if (k === 'sign') sign()
    else if (k === 'hill') eye()
  }
  const art = $('.gate-art')
  art.addEventListener('click', click)
  gsap.set($('.g-lid'), { opacity: 0 })
  let turn = 0
  const odd = () => {
    if (gone) return
    ;[sign, eye, shadow][turn++ % 3]()
    later(28_000, odd)
  }
  later(13_000, odd)

  return {
    /** The night outside, once sound has been allowed. */
    hear() { night ??= loop('noite', 0.12) },
    /** He takes them in. Resolves when the picture is the dark of the doorway. */
    async leave(word?: string): Promise<void> {
      gone = true
      sfx('carimbo', { vol: 0.5, at: 0.12 })
      const stamp = document.createElement('p')
      stamp.className = 'gate-stamp'
      stamp.setAttribute('aria-hidden', 'true')
      stamp.textContent = word ?? (getLang() === 'en' ? 'Position filled' : 'Vaga preenchida')
      el.querySelector('.gate-inner')!.append(stamp)
      face('glad')
      if (calm) return
      sfx('alavanca', { vol: 0.3, at: 0.55 })
      sfx('porta-metal', { vol: 0.22, at: 1.15 })
      const [x0, y0, w0, h0] = art.getAttribute('viewBox')!.split(' ').map(Number)
      // what is on the screen now, said as one picture that fills it: the change of frame cannot be seen
      const r = art.getBoundingClientRect()
      const cover = art.getAttribute('preserveAspectRatio')!.includes('slice')
      const s = Math[cover ? 'max' : 'min'](r.width / w0, r.height / h0)
      const v = { x: x0 - (r.left + (cover ? r.width - w0 * s : (r.width - w0 * s) / 2)) / s, y: y0 - (r.top + r.height - h0 * s) / s, w: innerWidth / s, h: innerHeight / s }
      const door = { x: 1196, y: 596, w: 44, h: 60 }
      await new Promise<void>((ok) => {
        const late = window.setTimeout(ok, 2600)
        play(gsap.timeline({ onComplete: () => { window.clearTimeout(late); ok() } })
          .fromTo(stamp, { scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.16, ease: 'power3.in' }, 0.06)
          .to($('.g-bar'), { rotation: 78, svgOrigin: '732 659', duration: 0.62, ease: 'power2.inOut' }, 0.5)
          .to(el.querySelectorAll('.gate-inner, .gate-top, .gate-foot'), { opacity: 0, duration: 0.35 }, 0.95)
          .to(v, { ...door, duration: 1.05, ease: 'power3.in', onStart: () => { el.classList.add('is-going'); art.setAttribute('preserveAspectRatio', 'xMidYMid slice'); art.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`) }, onUpdate: () => art.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`) }, 0.95))
      })
    },
    stop() {
      gone = true
      timers.forEach(clearTimeout)
      running.forEach((a) => a.kill())
      art.removeEventListener('click', click)
      night?.stop(0.8)
    },
  }
}
