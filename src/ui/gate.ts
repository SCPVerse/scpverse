// Entry screen: the first user gesture, and the sound choice.
import '../styles/gate.css'
import { goPage, pageAt } from '../address'
import { reducedMotion } from './calm'
import { logoSvg } from './insignia'
import { gsap } from 'gsap'
import { applyI18n, getLang, onLang, t } from '../i18n'
import { getMine, getNote, setNote } from '../store'
import { isStarted, playUi, startAudio } from '../audio/sound'
import { bindTopbar, calmToggle, langSwitch } from './topbar'
import { icons } from './icons'
import { beta as BETA } from '../data/beta'
import { rating } from './rating'
import { BOOT, runBoot } from './boot'
import { gateBar, gateEye, gateMan, gateMark, liveGate } from './place-gate'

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

/** On a page to read the invite takes a place in the row of the bar: it goes and comes back with the bar and never lies on
 *  the text (bar-follow.css). The page may not be there yet, or be written again (language, content notice), so the place
 *  is looked after while the invite lives. Anywhere else it stays on the body. Gives back the way to send it off. */
export function seat(tag: HTMLElement): () => void {
  const row = () => document.querySelector('#app > [class*=" rd-"] > .sp-top > .sp-ctl')
  const sit = () => {
    const to = row()
    if (to && tag.parentElement !== to) to.prepend(tag)
    else if (!to && tag.parentElement !== document.body) document.body.append(tag)
  }
  // in the row, a press is not a press on the page: the bar stays where it is
  tag.addEventListener('click', (e) => { if (row()) e.stopPropagation() })
  const watch = new MutationObserver(sit)
  watch.observe(document.body, { childList: true, subtree: true })
  sit()
  return () => {
    watch.disconnect()
    tag.remove()
  }
}

/** U4: someone who came straight to a page sees that page, with an offer of sound. */
function offerSound(): void {
  const el = document.createElement('div')
  el.className = 'gate-offer'
  const L = getLang()
  el.innerHTML = `<button type="button">${icons.soundOn}<span>${L === 'en' ? 'Turn sound on' : 'Ligar o som'}</span></button><button type="button" aria-label="${L === 'en' ? 'Close' : 'Fechar'}">${icons.close}</button>`
  const [on, no] = el.querySelectorAll('button')
  const leave = seat(el)
  on.addEventListener('click', () => {
    startAudio(true)
    leave()
  })
  no.addEventListener('click', leave)
  window.setTimeout(leave, 14_000)
}

/** P4: a page of an SCP is the first thing this person sees of the site. SCP-2521 and SCP-055 are left alone. */
const newHere = () => /^\/(scp|file)\//.test(pageAt()) && !/\/(2521|055)$/.test(pageAt()) && !getNote('first.step', 0) && !getNote('trail.hi', 0) && !Object.keys(getNote<Record<string, number>>('been', {})).length && Object.keys(getMine().seen).length < 2

/** The gatehouse at the end of the road, with the intern on duty. The colours are in gate.css: dusk, or night with the light off. */
export const gateArt = `<svg class="gate-art" viewBox="0 0 1440 900" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><path class="g-m1" d="M0 610 150 500l110 70 190-170 170 150 150-110 190 150 180-190 210 170 90-60 240 150v330H0z"/>${gateEye}<path class="g-m2" d="M0 700 210 600l180 80 260-130 230 120 220-90 340 130 260-90v290H0z"/><path class="g-gr" d="M-900 742h3200v1400H-900z"/><path class="g-rd" d="M600 1700Q640 1060 760 900q70-90 210-158h92q-30 70-20 158 30 400 170 800z"/>
  <path d="M880 470h430v274H880z" fill="#fff3da"/><path d="M1236 470h74v274h-74z" fill="#e2c9a0"/><path d="M846 472 886 404h420l38 68z" fill="#1f4f60"/><path d="M1300 404h6l38 68h-44z" fill="#173b48"/><path d="M930 520h208v136H930z" fill="#24333c"/><path class="g-li" d="M930 520h208v136H930z" fill="#ffd27a"/>
  <clipPath id="gt-w"><path d="M930 500h208v156H930z"/></clipPath><g clip-path="url(#gt-w)">${gateMan}</g><path d="M916 652h236v18H916z" fill="#8f1f10"/><path d="M1176 540h84v204h-84z" fill="#24140f"/><path d="M1260 540l40 16v204l-40-16z" fill="#8f1f10"/><circle cx="1270" cy="652" r="5" fill="#ffd27a"/>
  <path d="M724 742V640h18v102z" fill="#24333c"/>${gateBar}${gateMark}<g data-g="sign"><path class="g-sg" d="M932 420h326v36H932z" fill="#fff3da"/><text x="1095" y="446" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="25" fill="#24140f" data-i18n="gate.sign"></text></g></svg>`

/** C7: the second day. The gatehouse is shown once more, and he knows who it is. */
const BACK = {
  en: { h: 'You came back.', p: 'Not everybody does. I kept your place.', none: 'Not everybody does. The globe is still up there.', stop: 'Go on to SCP-{n}', up: 'Go up to the globe', stamp: 'Present' },
  'pt-BR': { h: 'Você voltou.', p: 'Nem todo mundo volta. Guardei o seu lugar.', none: 'Nem todo mundo volta. O globo continua lá em cima.', stop: 'Continuar no SCP-{n}', up: 'Subir para o globo', stamp: 'Presente' },
}

/** R24: "I know the Foundation" may have been years ago. He asks once, and nobody has to answer. */
const YEAR = {
  en: { h: 'Welcome back, then.', p: 'What year did you stop following? I keep a list of what came in since.', l: 'I stopped in', go: 'See what changed', no: 'I never stopped' },
  'pt-BR': { h: 'Então você já é de casa.', p: 'Em que ano você parou de acompanhar? Eu guardo a lista do que chegou depois.', l: 'Parei em', go: 'Ver o que mudou', no: 'Nunca parei' },
}
const yearAsk = () => {
  const y = YEAR[getLang()], at = getNote('years.at', 2014), now = 2026
  return `<label class="gate-yl"><span>${y.l}</span><select>${Array.from({ length: now - 2008 }, (_, i) => now - 1 - i).map((n) => `<option${n === at ? ' selected' : ''}>${n}</option>`).join('')}</select></label><button type="button" class="gate-day" data-year>${y.go}</button><button type="button" class="gate-know" data-never>${y.no}</button>`
}

export function showGate(skip: boolean, show = false): void {
  const saved = getNote<'sound' | 'quiet' | null>('gate', null)
  const deep = pageAt() !== '/'
  const today = new Date().toDateString()
  const last = getNote('gate.day', '')
  const seen = getMine().seen
  const back = !skip && !deep && !show && !!saved && !!last && last !== today && !getNote('gate.back', 0) && Object.keys(seen).length > 0
  if (!skip && !deep) setNote('gate.day', today)
  if (back) setNote('gate.back', 1)
  /** Where they stopped on the trail they chose. */
  const stop = back ? getNote<{ stops?: string[] }>('trail.now', {}).stops?.find((id) => !seen[id]) : undefined
  if (skip || ((saved || deep) && !show && !back)) {
    resolveEntered()
    if (skip) return
    if (!saved && newHere()) void import('./hello').then((m) => m.sayHi(offerSound), () => {})
    else if (saved === 'sound') soundOnFirstTouch()
    // the pages to start with have no sound of their own to offer
    else if (!saved && !/^\/(first|foundation|known|words)$/.test(pageAt())) offerSound()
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
    ${gateArt}
    <div class="gate-top"><p class="gate-brand">${logoSvg()}<span data-i18n="common.brand"></span></p>${langSwitch()}${calmToggle()}</div>
    <div class="gate-inner">
      <h1 id="gate-title" class="gate-word" data-i18n="gate.title"></h1>
      <p class="gate-lead" data-i18n="gate.lead"></p>
      <div class="gate-actions">
        <button type="button" class="gate-day"><span data-i18n="gate.day"></span></button>
        ${back ? '<button type="button" class="gate-look"><span></span></button>' : '<button type="button" class="gate-meet"><span data-i18n="gate.meet"></span></button><button type="button" class="gate-look"><span data-i18n="gate.look"></span></button>'}
      </div>
      <div class="gate-more">${back ? '' : '<button type="button" class="gate-know"><span data-i18n="gate.know"></span></button>'}<button type="button" class="gate-snd" aria-pressed="true"></button></div>
    </div>
    <div class="gate-foot"><span class="gate-age"></span><p><b data-i18n="gate.fiction"></b> <span data-i18n="gate.horror"></span> <a href="/notice" data-i18n="gate.notice"></a> · <a href="/privacy" data-i18n="nav.privacy"></a> · <a href="/terms" data-i18n="nav.terms"></a><br /><span data-i18n="common.fanNote"></span>${BETA ? ' <span data-i18n="gate.beta"></span>' : ''}</p></div>
  `
  document.body.append(el)
  const outlet = document.getElementById('app')!
  outlet.inert = true

  // on a phone only the gatehouse fits
  const small = matchMedia('(max-width: 720px)')
  const crop = () => {
    const a = el.querySelector('.gate-art')!
    a.setAttribute('viewBox', small.matches ? '836 392 500 372' : '0 0 1440 900')
    a.setAttribute('preserveAspectRatio', small.matches ? 'xMidYMax meet' : 'xMaxYMax slice')
  }
  crop()
  small.addEventListener('change', crop)
  let sound = saved !== 'quiet' || show
  let asking = false
  const refresh = () => {
    applyI18n(el)
    if (asking) {
      el.querySelector('.gate-word')!.textContent = YEAR[getLang()].h
      el.querySelector('.gate-lead')!.textContent = YEAR[getLang()].p
      el.querySelector('.gate-actions')!.innerHTML = yearAsk()
    }
    if (back) {
      const b = BACK[getLang()]
      const put = (q: string, s: string) => (el.querySelector(q)!.textContent = s)
      put('.gate-word', b.h)
      put('.gate-lead', stop ? b.p : b.none)
      put('.gate-day span', stop ? b.stop.replace('{n}', stop) : b.up)
      put('.gate-look span', b.up)
      ;(el.querySelector('.gate-look') as HTMLElement).hidden = !stop
    }
    el.querySelector('.gate-age')!.innerHTML = rating()
    const b = el.querySelector('.gate-snd')!
    b.setAttribute('aria-pressed', String(sound))
    b.innerHTML = `${sound ? icons.soundOn : icons.soundOff}<span>${t().gate[sound ? 'soundOn' : 'soundOff']}</span>`
  }
  refresh()
  const live = liveGate(el, reduced)
  const offLang = onLang(refresh)
  const offTop = bindTopbar(el)

  if (!reduced) gsap.fromTo(el.querySelectorAll('.gate-word, .gate-lead, .gate-actions, .gate-more'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity' })
  ;(el.querySelector('.gate-day') as HTMLElement).focus({ preventScroll: true })
  el.querySelector('.gate-snd')!.addEventListener('click', () => {
    sound = !sound
    refresh()
    startAudio(sound)
    if (sound) live.hear()
  })
  void import('../views/minute').catch(() => {})

  // the notices open in silence
  el.querySelectorAll('.gate-foot a').forEach((a) => a.addEventListener('click', () => enter(false)))
  /** `day`: through the gatehouse and straight to a page, with no machine to start up. */
  const enter = (withSound: boolean, day = false, to = '/first') => {
    startAudio(withSound)
    setNote('gate', withSound ? 'sound' : 'quiet')
    playUi('open')
    offLang()
    offTop()
    outlet.inert = false
    const done = () => {
      live.stop()
      el.remove()
      document.body.classList.remove('gate-open')
    }
    small.removeEventListener('change', crop)
    if (day) {
      el.querySelectorAll('button').forEach((b) => (b.disabled = true))
      live.hear()
      const page = new Promise<void>((ok) => {
        window.addEventListener('scpverse:page', () => ok(), { once: true })
        window.setTimeout(ok, 4000)
        if (pageAt() === to) ok()
        else goPage(to)
      })
      void Promise.all([page, live.leave(back ? BACK[getLang()].stamp : undefined)]).then(() => {
        document.getElementById('main')?.focus({ preventScroll: true })
        if (reduced) done()
        else gsap.to(el, { opacity: 0, duration: 0.5, ease: 'power2.out', onComplete: done })
      })
      return resolveEntered()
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
  el.querySelector('.gate-day')!.addEventListener('click', () => {
    if (!back) return enter(sound, true)
    if (!stop) return enter(sound)
    enter(sound, true, `/scp/${stop}`)
  })
  // the first of them all, and the easiest to understand: it opens at its cover
  el.querySelector('.gate-meet')?.addEventListener('click', () => enter(sound, true, '/scp/173'))
  el.querySelector('.gate-look')!.addEventListener('click', () => enter(sound))
  el.querySelector('.gate-know')?.addEventListener('click', () => {
    asking = true
    refresh()
    el.classList.add('is-asking')
    el.querySelector<HTMLElement>('select')!.focus({ preventScroll: true })
  })
  el.querySelector('.gate-actions')!.addEventListener('change', (e) => setNote('years.at', Number((e.target as HTMLSelectElement).value)))
  el.querySelector('.gate-actions')!.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (b?.dataset.never !== undefined) return enter(sound)
    if (b?.dataset.year === undefined) return
    setNote('years.at', Number(el.querySelector('select')!.value))
    setNote('years.go', 1)
    goPage('/years')
    enter(sound)
  })
}
