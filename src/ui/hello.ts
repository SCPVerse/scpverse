// P4: somebody came straight to the page of an SCP, from a link, and has never been here. The page plays first: there is only a
// small button, in the place each page already keeps free for the offer of sound. Whoever presses it gets the note.
import './hello.css'
import { isStarted, playUi, startAudio } from '../audio/sound'
import { getLang, onLang } from '../i18n'
import { setNote } from '../store'
import { seat } from './gate'
import { icons } from './icons'
import { logoSvg } from './insignia'
import { tr as x } from './room'

const T = {
  h: x('First time here?', 'Primeira vez aqui?'),
  ask: x('What is this?', 'O que é isto?'), no: x('Close', 'Fechar'), sound: x('Turn sound on', 'Ligar o som'),
  more: [
    x('The Foundation keeps, in secret, things that should not exist. Each one has a number and a file.', 'A Fundação guarda, em segredo, coisas que não deveriam existir. Cada uma tem um número e uma ficha.'),
    x('This page is one of them. You can go in and see it up close, and its file is here too.', 'Esta página é uma delas. Dá para entrar e ver de perto, e a ficha dela também está aqui.'),
    x('It is all fiction, written by thousands of people on the SCP Wiki.', 'Tudo é ficção, escrita por milhares de pessoas na SCP Wiki.'),
  ],
  read: x('This page tells one of them. Just read it, from top to bottom.', 'Esta página conta uma delas. É só ler, de cima até o fim.'),
  day: x('Explain it in one minute', 'Entender em um minuto'), what: x('What the Foundation is', 'O que é a Fundação'), stay: x('I will stay here', 'Vou ficar por aqui'),
}
/** A page to read has nothing to go into, and he sits in the row of its bar (seat, in gate.ts). */
const reading = () => !!document.querySelector('#app > [class*=" rd-"]')
/** Where the letters are, line by line: the box of a title goes from side to side, its words do not. */
function lines(e: Element): DOMRect[] {
  const out: DOMRect[] = [], walk = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), range = document.createRange()
  while (walk.nextNode()) {
    range.selectNodeContents(walk.currentNode)
    out.push(...range.getClientRects())
  }
  return out
}
/** Is there something to press under it, or is it out of the screen? */
function inTheWay(tag: HTMLElement, words = false): boolean {
  const r = tag.getBoundingClientRect()
  if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) return true
  // titles often let the pointer through: they are found by where they are
  if (words && [...document.querySelectorAll('#app :is(h1, h2, h3, p, li, text)')].some((e) => !e.closest('.sr-only, [hidden]') && lines(e).some((o) => o.width > 0 && o.left < r.right && o.right > r.left && o.top < r.bottom && o.bottom > r.top))) return true
  tag.style.visibility = 'hidden'
  let hit = false
  for (let px = r.left + 2; px < r.right && !hit; px += 10) for (let py = r.top + 2; py < r.bottom && !hit; py += 10) hit = !!document.elementFromPoint(px, py)?.closest('button, a, input, select, summary, [role="button"], [role="slider"], [draggable="true"]')
  tag.style.visibility = ''
  return hit
}
/** The page's own place first; then only the emblem; then the first free place along the sides. */
function settle(tag: HTMLElement): void {
  if (reading() || !inTheWay(tag)) return
  tag.classList.add('is-face')
  if (!inTheWay(tag)) return
  const h = innerHeight
  // a place with nothing written is better than one with words
  for (const words of [true, false]) for (const top of [h - 62, 68, 124, 180, h * 0.4, h * 0.5, h * 0.6, h - 120, h - 180, h - 240]) for (const side of ['auto auto auto 10px', 'auto 10px auto auto']) {
    tag.style.inset = side
    tag.style.top = `${Math.round(top)}px`
    if (!inTheWay(tag, words)) return
  }
  tag.style.inset = ''
}
export function sayHi(sound: () => void): void {
  if (document.querySelector('.hello, .hello-b')) return
  const tag = document.createElement('div')
  tag.className = 'gate-offer hello-b'
  const el = document.createElement('aside')
  el.className = 'hello'
  let open = false
  const draw = () => {
    const L = getLang()
    tag.innerHTML = `<button type="button" data-go aria-label="${T.ask[L]}">${logoSvg()}<span>${T.ask[L]}</span></button><button type="button" data-no aria-label="${T.no[L]}">${icons.close}</button>`
    el.setAttribute('aria-label', T.h[L])
    el.innerHTML = `${logoSvg()}<div><b tabindex="-1">${T.h[L]}</b>${T.more.map((p, i) => `<p>${(i === 1 && reading() ? T.read : p)[L]}</p>`).join('')}
      <p class="hl-a"><a href="/first">${T.day[L]}</a><a class="is-l" href="/foundation">${T.what[L]}</a>${isStarted() ? '' : `<button type="button" class="is-l" data-sound>${icons.soundOn}${T.sound[L]}</button>`}<button type="button" class="is-l" data-no>${T.stay[L]}</button></p></div>
      <button type="button" class="hl-x" data-no aria-label="${T.no[L]}">${icons.close}</button>`
  }
  const offLang = onLang(draw)
  /** Asked or sent away, it does not come back. Left alone, it goes in a while and the offer of sound takes the place. */
  let wait = 0
  let leave = () => {}
  const bye = (e?: Event) => {
    if (open || !e) setNote('trail.hi', 1)
    window.clearTimeout(wait)
    offLang()
    window.removeEventListener('scpverse:page', bye)
    leave()
    el.remove()
  }
  const next = () => { if (!isStarted()) sound() }
  tag.addEventListener('click', (e) => {
    const t = e.target as Element
    if (t.closest('[data-no]')) return playUi('back'), bye(), next()
    if (!t.closest('[data-go]')) return
    window.clearTimeout(wait)
    open = true
    playUi('open')
    leave()
    document.body.append(el)
    el.querySelector('b')!.focus({ preventScroll: true })
  })
  el.addEventListener('click', (e) => {
    const t = e.target as Element
    if (t.closest('[data-no], a')) return playUi('back'), bye()
    if (!t.closest('[data-sound]')) return
    startAudio(true)
    draw()
    el.querySelector('b')!.focus({ preventScroll: true })
  })
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') bye() })
  // the page comes first: the note arrives when it has been seen
  window.setTimeout(() => {
    draw()
    leave = seat(tag)
    // after it has come in, and again: some pages bring their buttons in a little later
    ;[480, 1300, 2800].forEach((ms) => window.setTimeout(() => tag.isConnected && settle(tag), ms))
    const tired = () => {
      // not while somebody is on it with the keyboard
      if (tag.contains(document.activeElement)) return
      // gone with the bar of a page to read: what is out of sight has not been turned down
      if (reading() && tag.getBoundingClientRect().bottom <= 0) return void (wait = window.setTimeout(tired, 14_000))
      bye(new Event('late'))
      next()
    }
    wait = window.setTimeout(tired, 14_000)
    window.addEventListener('scpverse:page', bye)
  }, 2600)
}
