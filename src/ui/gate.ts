// Entry screen: the first user gesture, and the sound choice.
import { pageAt } from '../address'
import { reducedMotion } from './calm'
import { logoSvg } from './insignia'
import { gsap } from 'gsap'
import { applyI18n, getLang, onLang, t } from '../i18n'
import { getNote, setNote } from '../store'
import { isStarted, playUi, startAudio } from '../audio/sound'
import { bindTopbar, calmToggle, langSwitch } from './topbar'
import { icons } from './icons'
import { beta as BETA } from '../data/beta'
import { rating } from './rating'
import { BOOT, runBoot } from './boot'

let resolveEntered: () => void = () => {}
const entered = new Promise<void>((r) => (resolveEntered = r))

export function whenEntered(): Promise<void> {
  return entered
}

/** Sound may only start after a gesture, so a remembered "with sound" waits for the first one. */
function soundOnFirstTouch(): void {
  const go = (e: Event) => {
    // the sound button answers for itself: turning it on here would make its own click turn it off
    if ((e.target as Element | null)?.closest?.('.vol-b')) return
    off()
    if (!isStarted()) startAudio(true)
  }
  const off = () => ['pointerup', 'keydown'].forEach((n) => window.removeEventListener(n, go, true))
  ;['pointerup', 'keydown'].forEach((n) => window.addEventListener(n, go, true))
}

/** U4: someone who came straight to a page sees that page, with an offer of sound. */
function offerSound(): void {
  const el = document.createElement('div')
  el.className = 'gate-offer'
  const L = getLang()
  el.innerHTML = `<button type="button">${icons.soundOn}<span>${L === 'en' ? 'Turn sound on' : 'Ligar o som'}</span></button><button type="button" aria-label="${L === 'en' ? 'Close' : 'Fechar'}">${icons.close}</button>`
  const [on, no] = el.querySelectorAll('button')
  on.addEventListener('click', () => {
    startAudio(true)
    el.remove()
  })
  no.addEventListener('click', () => el.remove())
  document.body.append(el)
  window.setTimeout(() => el.remove(), 14_000)
}

export function showGate(skip: boolean): void {
  const saved = getNote<'sound' | 'quiet' | null>('gate', null)
  const deep = pageAt() !== '/'
  if (skip || saved || deep) {
    resolveEntered()
    if (skip) return
    if (saved === 'sound') soundOnFirstTouch()
    else if (!saved) offerSound()
    return
  }
  const reduced = reducedMotion()
  document.body.classList.add('gate-open')
  const el = document.createElement('div')
  el.className = 'gate'
  el.setAttribute('role', 'dialog')
  el.setAttribute('aria-modal', 'true')
  el.setAttribute('aria-labelledby', 'gate-title')
  el.innerHTML = `
    <div class="gate-top">${langSwitch()}${calmToggle()}</div>
    <div class="gate-inner">
      <div class="gate-logo" aria-hidden="true">${logoSvg()}<img class="logo-pt" src="${import.meta.env.BASE_URL}arquivo/scp-logo-pt.svg" alt="" width="72" height="72" /></div>
      <h1 id="gate-title" class="gate-word" data-i18n="common.brand"></h1>
      <ol class="gate-lines" aria-hidden="true"></ol>
      <p class="gate-lead" data-i18n="gate.lead"></p>
      <div class="gate-actions">
        <button type="button" class="btn btn-primary gate-sound">${icons.soundOn}<span data-i18n="gate.enterSound"></span></button>
        <button type="button" class="btn btn-quiet gate-silent">${icons.soundOff}<span data-i18n="gate.enterSilent"></span></button>
      </div>
      <p class="gate-hint" data-i18n="gate.soundHint"></p>
      ${BETA ? '<p class="gate-hint" data-i18n="gate.beta"></p>' : ''}
      <p class="gate-first"><a href="/first" data-i18n="gate.first"></a></p>
    </div>
    <div class="gate-foot"><span class="gate-age"></span><p><span data-i18n="gate.horror"></span> <a href="/notice" data-i18n="gate.notice"></a> · <a href="/privacy" data-i18n="nav.privacy"></a> · <a href="/terms" data-i18n="nav.terms"></a><br /><span data-i18n="common.fanNote"></span></p></div>
  `
  document.body.append(el)
  const outlet = document.getElementById('app')!
  outlet.inert = true

  const lines = el.querySelector('.gate-lines') as HTMLElement
  const typeLines = () => {
    lines.innerHTML = t()
      .gate.lines.map((l, i) => `<li style="--d:${i}"><span class="gl-t">${l}</span><span class="gl-ok">${i === 2 ? 'OK' : '··'}</span></li>`)
      .join('')
  }
  const refresh = () => {
    applyI18n(el)
    el.querySelector('.gate-age')!.innerHTML = rating()
    typeLines()
  }
  refresh()
  const offLang = onLang(refresh)
  const offTop = bindTopbar(el)

  if (!reduced) {
    gsap.fromTo(el.querySelector('.gate-word'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'expo.out', delay: 0.15 })
    gsap.fromTo(el.querySelectorAll('.gate-lines li'), { opacity: 0 }, { opacity: 1, duration: 0.01, stagger: 0.45, delay: 0.6 })
    gsap.fromTo(el.querySelectorAll('.gate-lead, .gate-actions, .gate-hint'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, delay: 1.7, ease: 'expo.out' })
  }
  ;(el.querySelector('.gate-sound') as HTMLElement).focus({ preventScroll: true })

  // a newcomer goes in through the first shift, in silence unless they choose otherwise
  el.querySelectorAll('.gate-first a, .gate-foot a').forEach((a) => a.addEventListener('click', () => enter(false)))
  const enter = (withSound: boolean) => {
    startAudio(withSound)
    setNote('gate', withSound ? 'sound' : 'quiet')
    playUi('open')
    offLang()
    offTop()
    outlet.inert = false
    const done = () => {
      el.remove()
      document.body.classList.remove('gate-open')
    }
    ;(document.getElementById('main') as HTMLElement | null)?.focus({ preventScroll: true })
    if (reduced || BOOT === 'c') {
      resolveEntered()
      if (reduced) done()
      else gsap.to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut', onComplete: done })
      return
    }
    // The gate goes dark, the terminal boots behind it, then the picture powers on.
    gsap.to(el, { opacity: 0, duration: 0.22, ease: 'power2.in', onComplete: done })
    void runBoot().then(resolveEntered)
  }
  el.querySelector('.gate-sound')!.addEventListener('click', () => enter(true))
  el.querySelector('.gate-silent')!.addEventListener('click', () => enter(false))
}
