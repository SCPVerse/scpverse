// Shared controls: language switch and sound toggle, plus the console top bar.
import { pageAt } from '../address'
import { getLang, onLang, setLang, t, type Lang } from '../i18n'
import { logoSvg } from './insignia'
import { getLevel, isMuted, isStarted, onMuteChange, playUi, setLevel, setMuted, startAudio, type Group } from '../audio/sound'
import { icons } from './icons'
import { isCalm, onCalm, reducedMotion, setCalm } from './calm'
import { lightPick, onLight, setLight, type Pick } from './light'
import { beta } from '../data/beta'
import { codenameHere } from '../session'
import { captionsOn, setCaptions } from './captions'
import { finder, menu } from './menu'
import './bar-follow.css'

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

export type Here = 'monitor' | 'start' | 'files' | 'rooms' | 'mtf' | 'mine' | 'none'
/** An item of the bar may stand for a few pages: the first is where it goes. */
const UNDER: Partial<Record<Here, string[]>> = { start: ['foundation', 'words', 'known', 'first'], mtf: ['mtf', 'factions'] }
/** M5: the places are always in sight, by name. On a phone they sit at the bottom, under the thumb. */
const TABS: [string, string, keyof typeof icons, Here][] = [['globe', '/', 'globe', 'monitor'], ['startT', '/foundation', 'start', 'start'], ['files', '/files', 'file', 'files'], ['rooms', '/rooms', 'site', 'rooms'], ['teams', '/mtf', 'shield', 'mtf'], ['folder', '/mine', 'folder', 'mine']]
/** M26: these rooms are about the wiki, so they say it: here the story pauses. */
const LIBRARY = ['timeline', 'years', 'archive', 'credits']
export function topbar(active: Here): string {
  // a room that is not a tab may still live under one
  if (active === 'none') active = (Object.keys(UNDER) as Here[]).find((h) => UNDER[h]!.includes(pageAt().split('/')[1])) ?? 'none'
  const on = (id: Here) => (active === id ? 'aria-current="page"' : '')
  // C1: whoever has a badge sees the name on it, on every page
  const name = codenameHere()
  const a = (id: Here) => (id === 'mine' && name ? `<a class="top-link top-badge" href="/mine" ${on(id)} title="${name}">${icons.badge}<span class="sr-only" data-i18n="nav.mine"></span><span>${name}</span></a>` : `<a class="top-link" href="/${id === 'monitor' ? '' : UNDER[id]?.[0] ?? id}" ${on(id)} data-i18n="nav.${id}"></a>`)
  return `<header class="topbar">
    <a class="skip" href="#main" data-i18n="common.skip"></a>
    <a class="brand" href="/" ${on('monitor')}>
      <span class="brand-mark" aria-hidden="true">${logoSvg()}</span><span data-i18n="common.brand"></span>
    </a>${beta ? '<button type="button" class="beta-b" data-beta data-i18n="common.beta"></button>' : ''}
    <span class="top-clock"><span class="clock">${utcNow()}</span> <span data-i18n="monitor.utc"></span></span>
    <nav class="top-nav" data-i18n-aria="common.brand">${(['monitor', 'start', 'files', 'rooms', 'mtf', 'mine'] as Here[]).map(a).join('')}</nav>
    <div class="top-ctl">${finder()}<span class="top-wide">${radioToggle()}${calmToggle()}${lightButton()}</span>${soundToggle()}<span class="top-wide">${langSwitch()}</span>${menu()}</div>
  </header><nav class="tabs" data-i18n-aria="common.brand">${TABS.map(([k, h, i, w]) => `<a href="${h}" ${w === active ? 'aria-current="page"' : ''}>${k === 'folder' && name ? `${icons.badge}<span class="sr-only" data-i18n="nav.folder"></span><span>${name}</span>` : `${icons[i]}<span data-i18n="nav.${k}"></span>`}</a>`).join('')}</nav>${LIBRARY.includes(pageAt().split('/')[1]) ? '<p class="lib"><a href="/rooms" data-i18n="nav.library"></a> <span data-i18n="nav.libraryP"></span></p>' : ''}`
}

/** The rooms about the site itself. The same list closes every plain page and the settings panel (menu.ts), which is on every page. */
const PLACES = [['foundation'], ['words'], ['known'], ['rooms', 'map'], ['archive'], ['coverage'], ['credits', '', 'common.credits'], ['support'], ['contact'], ['notice'], ['privacy'], ['terms']]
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
  const offFollow = followBar(root)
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
    offFollow()
    window.removeEventListener('scpverse:radio', syncRadio)
    window.removeEventListener('scpverse:badge', syncBadge)
    window.removeEventListener('scpverse:menu', all)
  }
}

/** How far down the bar of the page itself is surely out of sight. */
const TALL = 80
const HANDS = 'a[href], button, input, select, textarea, summary, label, [role="button"], [role="slider"], [tabindex]:not([tabindex="-1"]), h1, h2, h3'
const SCENES = 'canvas, video, svg, [role="application"], [role="img"]'
/** The most a hand rolls up before the bar comes over whatever is there, unless a game has the window. */
const FAR = 250
/** Games named here: an svg alone may be only a drawing. The table of SCP-049 until the visit is over, the statue of
 *  SCP-173 until the shift ends, every sign of SCP-2521. */
const PLAYED = '.v[data-phase]:not([data-phase="over"]), .cell:not(.is-out, .is-ended) > .cell-scene, .sp-2521 :is(.w-s, .w-d)'

/** On an SCP page the bar goes away with the reading and comes back, small, when the hand scrolls up a little or Tab
 *  reaches it. It waits for a place with nothing to press, no title, scene or piece the page itself keeps still, but
 *  only for FAR pixels: after that only a game keeps it away.
 *  The state lives on the root (data-bar, see bar-follow.css), so a page written again in the other language keeps it. */
function followBar(root: HTMLElement): () => void {
  const bar = root.matches('.sp, .p173') && root.querySelector<HTMLElement>(':scope > .sp-top, :scope > .p173-top')
  if (!bar) return () => {}
  const main = root.querySelector('main') ?? root
  const deep = () => document.documentElement.scrollHeight - innerHeight
  const at = () => Math.max(0, Math.min(scrollY, deep()))
  let last = at()
  let up = 0
  let down = 0
  let hand = 0
  let wheeled = false // that hand was not on the keyboard
  let rest = 0
  // a page written again scrolls by itself for a moment
  const quiet = performance.now() + (root.dataset.bar ? 500 : 0)

  const set = (to: 'off' | 'hid' | 'on', slide = true) => {
    const was = root.dataset.bar ?? 'off'
    if (was === to) return
    if (to === 'off') delete root.dataset.bar
    else root.dataset.bar = to
    down = 0
    if (to === 'off') up = 0 // otherwise it goes on counting: a bar that settle() sent away is still being asked for
    bar.getAnimations().forEach((a) => a.id === 'bar' && a.cancel())
    if (!slide || was === 'off' || to === 'off' || reducedMotion()) return
    const steps = [{ translate: '0 -110%' }, { translate: '0 0' }]
    bar.animate(to === 'on' ? steps : steps.reverse(), { id: 'bar', duration: 180, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' })
  }
  /** A page that pins its own bar (inside a scene) keeps it. */
  const pinned = () => {
    const was = root.dataset.bar
    delete root.dataset.bar
    const own = getComputedStyle(bar)
    const yes = own.position !== 'absolute' || Number(own.opacity) < 0.5
    if (was) root.dataset.bar = was
    return yes
  }
  const open = () => !!bar.querySelector('.mn-p:not([hidden])')
  const held = () => open() || !!bar.querySelector(':focus-visible')
  const seen = (e: Element) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
  const clear = () => {
    const h = bar.offsetHeight
    for (const x of [0.03, 0.12, 0.25, 0.38, 0.5, 0.62, 0.75, 0.88, 0.97]) for (const y of [6, h / 2, h - 6]) {
      const e = document.elementsFromPoint(innerWidth * x, y).find((k) => !bar.contains(k))
      for (let k = e; k && k !== root && k !== document.body; k = k.parentElement ?? undefined) {
        const s = getComputedStyle(k)
        if (s.position === 'fixed' || s.position === 'sticky' || s.touchAction === 'none') return false
      }
    }
    const under = (e: Element, from: number) => [...e.getClientRects()].some((r) => r.width > 1 && r.height > 1 && r.top < h && r.bottom > from && r.right > 0 && r.left < innerWidth)
    // what the edge of the window already cut in half is not in use
    if ([...main.querySelectorAll(HANDS)].some((e) => under(e, 16) && seen(e))) return false
    // on a page to read, a drawing goes along with the text; one that stays still was already seen above
    if (/\brd-/.test(root.className)) return true
    // taller than the window: the paper of the page, not a scene
    const scene = (e: Element) => {
      const r = e.getBoundingClientRect()
      return r.height > innerHeight * 0.4 && r.height < innerHeight * 1.4 && (r.width > innerWidth * 0.5 || e.matches('canvas, video')) && seen(e)
    }
    const drawn = [...main.querySelectorAll(SCENES)].filter(scene)
    // the empty wall around a drawing that fills the window belongs to the scene too
    const walls = [...main.children].filter((e) => !e.matches('.sp-file, .sp-next') && scene(e) && drawn.some((d) => e.contains(d)))
    return ![...drawn, ...walls].some((e) => under(e, 4))
  }
  /** A game has half of the window or more. */
  const game = () => {
    const rects = (of: string) => [...main.querySelectorAll(of)].filter(seen).map((e) => [e, e.getBoundingClientRect()] as const).filter(([, r]) => r.width >= innerWidth * 0.5)
    const half = (at: DOMRect[]) => [0.05, 0.15, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 0.95].filter((f) => at.some((r) => r.top <= innerHeight * f && r.bottom > innerHeight * f)).length >= 5
    if (half(rects(PLAYED).map(([, r]) => r))) return true
    // on the other pages: the canvas a page opens with, by itself. A drawing further down is not a game, nor is anything
    // on a page to read, and one taller than the window is paper
    return !/\brd-/.test(root.className) && rects('canvas, video, [role="application"]').some(([e, r]) => !e.closest('.v[data-phase]') && r.top + scrollY < innerHeight * 0.6 && r.height < innerHeight * 1.4 && half([r]))
  }
  const may = () => !document.pointerLockElement && !document.querySelector('dialog[open]') && (clear() || (up >= FAR && !game()))
  const settle = () => {
    if (!root.dataset.bar) return
    if (pinned()) set('off')
    else if (root.dataset.bar === 'on' && !held() && !may()) set('hid')
  }
  const later = (ms: number) => {
    clearTimeout(rest)
    rest = window.setTimeout(() => {
      settle()
      // once more for what fades in when it comes into view
      rest = window.setTimeout(settle, 700)
    }, ms)
  }
  const onScroll = () => {
    const y = at()
    const d = y - last
    const now = performance.now()
    last = y
    if (now < quiet) return
    if (now - hand < 250) hand = now // a throw goes on after the finger left
    const state = root.dataset.bar ?? 'off'
    if (y <= 1 || (state === 'hid' && y < TALL)) return set('off')
    if (state === 'off') {
      if (y >= TALL && !pinned()) set('hid')
      return
    }
    if (d > 0) {
      up = 0
      down += d
      // the wheel or the finger takes it away even with the focus still in it, which stays where it is
      if (state === 'on' && down > 6 && (!held() || (wheeled && hand === now && !open()))) set('hid')
    } else if (d < 0) {
      down = 0
      if (hand === now) up -= d
      if (state === 'hid' && up >= 24 && !pinned() && may()) set('on')
    }
    later(160)
  }
  const onHand = (e: Event) => {
    if (e.type === 'pointerdown' && e.target !== document.documentElement) return // only the scroll bar
    if (e.type === 'keydown' && !/^(Arrow(Up|Down)|Page(Up|Down)|Home|End| )$/.test((e as KeyboardEvent).key)) return
    hand = performance.now()
    wheeled = e.type !== 'keydown'
  }
  const onFocus = (e: FocusEvent) => {
    const el = e.target as HTMLElement
    if (!root.dataset.bar) return
    if (bar.contains(el)) {
      if (el.matches(':focus-visible')) set('on', false)
    } else {
      // what the focus reached under the bar is not to be covered (a game gives the focus by itself, far from here)
      const r = el.getBoundingClientRect()
      if (r.top < bar.offsetHeight && r.bottom > 0) up = 0
      later(0)
    }
  }
  // what a press opens may land under the bar, or be a scene that pins it
  const onPress = (e: Event) => {
    if (!bar.contains(e.target as Node)) up = 0
    // Enter on a button of a bar that had left: what it opens has to be in sight
    else if (root.dataset.bar === 'hid' && bar.querySelector(':focus-visible')) set('on', false)
    later(300)
  }
  const onResize = () => later(300)
  // a scene that opens by itself (SCP-087, SCP-106) pins the bar with a class on the root: the way out has to show
  const turn = new MutationObserver(() => { if (root.dataset.bar && pinned()) set('off') })
  turn.observe(root, { attributeFilter: ['class'] })
  const HAND = ['wheel', 'touchmove', 'keydown', 'pointerdown']
  HAND.forEach((k) => addEventListener(k, onHand, { passive: true, capture: true }))
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onResize)
  root.addEventListener('focusin', onFocus)
  root.addEventListener('click', onPress)
  return () => {
    clearTimeout(rest)
    turn.disconnect()
    HAND.forEach((k) => removeEventListener(k, onHand, { capture: true }))
    removeEventListener('scroll', onScroll)
    removeEventListener('resize', onResize)
    root.removeEventListener('focusin', onFocus)
    root.removeEventListener('click', onPress)
  }
}

/** Writes the page again in the other language and puts the line being read back where it was: the two texts have
 *  different lengths, so the same scroll position would show another paragraph. */
export function keepLine(root: HTMLElement, redraw: () => void): void {
  const y = scrollY
  const go = (to: number) => scrollTo({ top: to, behavior: 'instant' })
  if (y < 4) {
    redraw()
    go(y)
    return
  }
  const line = (root.dataset.bar === 'on' ? 60 : 0) + 24
  const main = () => root.querySelector('main')!
  // the block of text at that line, or the first one after it; a piece the page keeps still says nothing about the place
  let el: Element | null = null
  let best = Infinity
  for (const e of main().querySelectorAll('h1, h2, h3, p, li, dt, dd, blockquote, td')) {
    const r = e.getBoundingClientRect()
    const far = r.top > line ? r.top - line : 0
    if (r.bottom <= line || r.height < 8 || r.width < 8 || far >= best || far > innerHeight) continue
    let still = !e.checkVisibility({ visibilityProperty: true, opacityProperty: true })
    for (let k: Element | null = e; k && k !== root && !still; k = k.parentElement) still = ['fixed', 'sticky'].includes(getComputedStyle(k).position)
    if (still) continue
    el = e
    best = far
  }
  // its place in the tree, as numbers among sisters: both languages draw the same tree
  const way: number[] = []
  for (let k = el; k && k !== main(); k = k.parentElement) way.unshift([...k.parentElement!.children].indexOf(k))
  const was = el?.getBoundingClientRect()
  const part = was ? Math.max(0, (line - was.top) / was.height) : 0
  const place = () => {
    let e: Element | undefined = main()
    for (const i of way) e = e?.children[i]
    const r = e?.getBoundingClientRect()
    if (!was || !r || !r.height) return y
    return Math.max(0, scrollY + r.top - (part ? line - part * r.height : was.top))
  }
  redraw()
  go(y)
  go(place())
  // pieces that the page draws right after come in one frame later
  const now = scrollY
  requestAnimationFrame(() => requestAnimationFrame(() => { if (root.isConnected && Math.abs(scrollY - now) < 2) go(place()) }))
}
