// Shared controls: language switch and sound toggle, plus the console top bar.
import { pageAt } from '../address'
import { getLang, onLang, setLang, t, type Lang } from '../i18n'
import { logoSvg } from './insignia'
import { getLevel, isMuted, isStarted, onMuteChange, playUi, setLevel, setMuted, startAudio, type Group } from '../audio/sound'
import { icons } from './icons'
import { isCalm, onCalm, setCalm } from './calm'
import { lightPick, onLight, setLight, type Pick } from './light'
import { beta } from '../data/beta'
import { codenameHere } from '../session'
import { captionsOn, setCaptions } from './captions'
import { finder, menu } from './menu'

export function langSwitch(): string {
  return `<div class="lang" role="group" data-i18n-aria="common.language">
    <button type="button" class="lang-b" data-lang="en" lang="en">EN</button>
    <button type="button" class="lang-b" data-lang="pt-BR" lang="pt-BR">PT</button>
  </div>`
}

export function soundToggle(): string {
  return `<button type="button" class="sound-b vol-b" aria-pressed="false"></button>`
}
/** P9: how loud each kind of sound is. */
export const volumes = () => {
  const w = getLang() === 'en' ? ['Voices', 'Effects', 'Places and music'] : ['Vozes', 'Efeitos', 'Lugares e música']
  return `<div class="mn-v">${(['voice', 'fx', 'amb'] as Group[]).map((g, i) => `<label>${w[i]}<input type="range" min="0" max="1" step="0.05" value="${getLevel(g)}" data-vol="${g}"></label>`).join('')}</div>`
}
export const radioToggle = () => `<button type="button" class="sound-b radio-b" aria-pressed="false"></button>`
/** U17: words for the sounds that matter. */
export const ccToggle = () => `<button type="button" class="sound-b cc-b" aria-pressed="false"></button>`
/** What every page carries at the top right: sound, and the menu with the rest. */
export const controls = () => `${soundToggle()}${menu()}`

/** Item 9: calm mode switch. */
export function calmToggle(): string {
  return `<button type="button" class="sound-b calm-b" aria-pressed="false"></button>`
}

/** L1: the light of the site. In the bar one button goes round the three; in the panel the three are in sight. */
const LIGHTS: [Pick, keyof typeof icons][] = [['light', 'sun'], ['dark', 'moon'], ['auto', 'auto']]
export const lightButton = () => `<button type="button" class="sound-b light-b"></button>`
export const lightChoice = () => `<div class="mn-l" role="group" data-i18n-aria="common.light">${LIGHTS.map(([k, i]) => `<button type="button" class="light-o" data-light="${k}">${icons[i]}<span data-i18n="common.light_${k}"></span></button>`).join('')}</div>`

const utcNow = () => new Date().toISOString().slice(11, 19)

export type Here = 'monitor' | 'files' | 'rooms' | 'mtf' | 'factions' | 'mine' | 'none'
/** M5: the places are always in sight, by name. On a phone they sit at the bottom, under the thumb. */
const TABS: [string, string, keyof typeof icons, Here[]][] = [['globe', '/', 'globe', ['monitor']], ['files', '/files', 'file', ['files']], ['rooms', '/rooms', 'site', ['rooms']], ['teams', '/mtf', 'shield', ['mtf', 'factions']], ['folder', '/mine', 'folder', ['mine']]]
/** M26: these rooms are about the wiki, so they say it: here the story pauses. */
const LIBRARY = ['timeline', 'years', 'archive', 'credits']
export function topbar(active: Here): string {
  // a room that is not a tab may still live under one
  if (active === 'none') active = (['mtf', 'factions'] as Here[]).find((h) => pageAt().startsWith(`/${h}`)) ?? 'none'
  const on = (id: Here) => (active === id ? 'aria-current="page"' : '')
  // C1: whoever has a badge sees the name on it, on every page
  const name = codenameHere()
  const a = (id: Here) => (id === 'mine' && name ? `<a class="top-link top-badge" href="/mine" ${on(id)} title="${name}">${icons.badge}<span class="sr-only" data-i18n="nav.mine"></span><span>${name}</span></a>` : `<a class="top-link" href="/${id === 'monitor' ? '' : id}" ${on(id)} data-i18n="nav.${id}"></a>`)
  return `<header class="topbar">
    <a class="skip" href="#main" data-i18n="common.skip"></a>
    <a class="brand" href="/" ${on('monitor')}>
      <span class="brand-mark" aria-hidden="true">${logoSvg()}</span><span data-i18n="common.brand"></span>
    </a>${beta ? '<button type="button" class="beta-b" data-beta data-i18n="common.beta"></button>' : ''}
    <span class="top-clock"><span class="clock">${utcNow()}</span> <span data-i18n="monitor.utc"></span></span>
    <nav class="top-nav" data-i18n-aria="common.brand">${(['monitor', 'files', 'rooms', 'mtf', 'factions', 'mine'] as Here[]).map(a).join('')}</nav>
    <div class="top-ctl">${finder()}<span class="top-wide">${radioToggle()}${calmToggle()}${lightButton()}</span>${soundToggle()}<span class="top-wide">${langSwitch()}</span>${menu()}</div>
  </header><nav class="tabs" data-i18n-aria="common.brand">${TABS.map(([k, h, i, w]) => `<a href="${h}" ${w.includes(active) ? 'aria-current="page"' : ''}>${k === 'folder' && name ? `${icons.badge}<span class="sr-only" data-i18n="nav.folder"></span><span>${name}</span>` : `${icons[i]}<span data-i18n="nav.${k}"></span>`}</a>`).join('')}</nav>${LIBRARY.includes(pageAt().split('/')[1]) ? '<p class="lib"><a href="/rooms" data-i18n="nav.library"></a> <span data-i18n="nav.libraryP"></span></p>' : ''}`
}

/** The rooms about the site itself. The same list closes every plain page and the settings panel (menu.ts), which is on every page. */
const PLACES = [['rooms', 'map'], ['archive'], ['coverage'], ['credits', '', 'common.credits'], ['support'], ['contact'], ['notice'], ['privacy'], ['terms']]
export const places = () => PLACES.map(([to, word, whole]) => `<a href="/${to}" data-i18n="${whole ?? `nav.${word || to}`}"></a>`).join('')

/** The quiet end of every plain page: what used to sit in the bar. */
export const foot = () => `<footer class="ft"><nav aria-label="SCPVerse">${places()}</nav><p data-i18n="common.fanNote"></p></footer>`

/** Wire every language switch and sound toggle inside root. Returns an unbinder. */
export function bindTopbar(root: HTMLElement): () => void {
  const syncLang = () => {
    root.querySelectorAll<HTMLButtonElement>('.lang-b').forEach((b) => {
      const on = b.dataset.lang === getLang()
      b.setAttribute('aria-pressed', String(on))
      b.classList.toggle('is-on', on)
    })
  }
  const syncCalm = () => {
    root.querySelectorAll<HTMLButtonElement>('.calm-b').forEach((b) => {
      const on = isCalm()
      b.innerHTML = `${icons.calm}<span class="sound-l">${t().common.calm}</span>`
      b.setAttribute('aria-pressed', String(on))
      b.title = t().common.calmHint
      b.setAttribute('aria-label', t().common.calm)
      b.classList.toggle('is-on', on)
    })
  }
  const syncSound = () => {
    root.querySelectorAll<HTMLButtonElement>('.vol-b').forEach((b) => {
      const on = isStarted() && !isMuted()
      b.innerHTML = `${on ? icons.soundOn : icons.soundOff}<span class="sound-l">${on ? t().common.soundOn : t().common.soundOff}</span>`
      b.setAttribute('aria-pressed', String(on))
      b.setAttribute('aria-label', t().common.soundLabel)
      b.classList.toggle('is-on', on)
    })
  }
  // S36: the receiver itself lives outside the pages, so it survives a change of page
  const syncRadio = () => {
    root.querySelectorAll<HTMLButtonElement>('.radio-b').forEach((b) => {
      const on = !!document.querySelector('.rd')
      b.innerHTML = `${icons.radio}<span class="sound-l">${t().common.radio}</span>`
      b.setAttribute('aria-pressed', String(on))
      b.setAttribute('aria-label', t().common.radio)
      b.title = t().common.radioHint
      b.classList.toggle('is-on', on)
    })
  }
  const syncCc = () => {
    root.querySelectorAll<HTMLButtonElement>('.cc-b').forEach((b) => {
      const on = captionsOn()
      const w = getLang() === 'en' ? ['Sound captions', 'Writes on screen the sounds that tell you something'] : ['Legendas de som', 'Escreve na tela os sons que avisam alguma coisa']
      b.innerHTML = `${icons.cc}<span class="sound-l">${w[0]}</span>`
      b.setAttribute('aria-pressed', String(on))
      b.title = w[1]
      b.classList.toggle('is-on', on)
    })
  }
  const syncLight = () => {
    root.querySelectorAll<HTMLButtonElement>('.light-b').forEach((b) => {
      const c = t().common
      const p = lightPick()
      b.innerHTML = `${icons[LIGHTS.find(([k]) => k === p)![1]]}<span class="sound-l">${c[`light_${p}`]}</span>`
      b.title = `${c.light}: ${c[`light_${p}`]}`
      b.setAttribute('aria-label', b.title)
    })
    root.querySelectorAll<HTMLButtonElement>('.light-o').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.dataset.light === lightPick()))
      b.classList.toggle('is-on', b.dataset.light === lightPick())
    })
  }
  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    if (b.matches('.lang-b')) {
      setLang(b.dataset.lang as Lang)
      if (!b.offsetParent) root.querySelector<HTMLElement>('.lang-b:not(.is-on)')?.focus({ preventScroll: true })
      playUi('toggle')
    } else if (b.matches('.calm-b')) {
      setCalm(!isCalm())
      playUi('toggle')
    } else if (b.matches('.light-b')) {
      setLight(LIGHTS[(LIGHTS.findIndex(([k]) => k === lightPick()) + 1) % 3][0])
      playUi('toggle')
    } else if (b.matches('.light-o')) {
      setLight(b.dataset.light as Pick)
      playUi('toggle')
    } else if (b.matches('.radio-b')) {
      void import('./radio').then((m) => m.toggleRadio())
    } else if (b.matches('.cc-b')) {
      setCaptions(!captionsOn())
      playUi('toggle')
      syncCc()
    } else if (b.matches('.vol-b')) {
      if (!isStarted()) startAudio(true)
      else setMuted(!isMuted())
      playUi('toggle')
      syncSound()
    }
  }
  const onVol = (e: Event) => {
    const r = (e.target as HTMLElement).closest<HTMLInputElement>('[data-vol]')
    if (!r) return
    setLevel(r.dataset.vol as Group, Number(r.value))
    if (e.type === 'change' && r.dataset.vol === 'fx') playUi('press')
  }
  root.addEventListener('click', onClick)
  root.addEventListener('input', onVol)
  root.addEventListener('change', onVol)
  window.addEventListener('scpverse:radio', syncRadio)
  // C1: the name arrives after the page is drawn, or changes, or goes away
  const syncBadge = () => {
    const name = codenameHere()
    const top = root.querySelector<HTMLElement>('.top-nav a[href="/mine"]')
    const tab = root.querySelector<HTMLElement>('.tabs a[href="/mine"]')
    const words = t().nav
    if (top) {
      top.classList.toggle('top-badge', !!name)
      if (name) {
        top.removeAttribute('data-i18n')
        top.title = name
        top.innerHTML = `${icons.badge}<span class="sr-only" data-i18n="nav.mine">${words.mine}</span><span>${name}</span>`
      } else {
        top.dataset.i18n = 'nav.mine'
        top.removeAttribute('title')
        top.textContent = words.mine
      }
    }
    if (tab) tab.innerHTML = name ? `${icons.badge}<span class="sr-only" data-i18n="nav.folder">${words.folder}</span><span>${name}</span>` : `${icons.folder}<span data-i18n="nav.folder">${words.folder}</span>`
  }
  window.addEventListener('scpverse:badge', syncBadge)
  const all = () => {
    syncRadio()
    syncLang()
    syncSound()
    syncCalm()
    syncCc()
    syncLight()
  }
  all()
  window.addEventListener('scpverse:menu', all)
  const offLang = onLang(all)
  const offCalm = onCalm(syncCalm)
  const offLight = onLight(syncLight)
  const offMute = onMuteChange(syncSound)
  // The UTC clock ticks on every route that shows the top bar.
  const clock = window.setInterval(() => {
    root.querySelectorAll(".topbar .clock").forEach((el) => (el.textContent = utcNow()))
  }, 1000)
  return () => {
    clearInterval(clock)
    root.removeEventListener('click', onClick)
    root.removeEventListener('input', onVol)
    root.removeEventListener('change', onVol)
    offLang()
    offMute()
    offCalm()
    offLight()
    window.removeEventListener('scpverse:radio', syncRadio)
    window.removeEventListener('scpverse:badge', syncBadge)
    window.removeEventListener('scpverse:menu', all)
  }
}
