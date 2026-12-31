// The page that opens an SCP with a game: what it is, a picture of the place, the game and the tape as two things to pick up
// (play-things.ts), and then the page made for that SCP (`page`) with both again at the end. Without `page`, the file in short.
// The game itself has the address /play/NNN (src/address.ts) and is not touched: this page only borrows its colours, its
// letters and its file, so it looks like the front of that game and of no other.
//   src/scp/NNN/front.ts   what is written here, the layout, and the page's own dressing (front.css beside it)
//   public/capa/NNN.webp      the picture, taken from the game by tools/check/capa.cjs (NNN-en.webp when it has words in it)
import './front-more.css'
import { tapeArt } from '../views/tapes/cassette'
import { AFTER } from '../data/after'
import { tellEnd } from '../data/happened-ids'
import { labelOf } from '../data/label'
import { rooms } from '../data/rooms'
import { authorIn, hrefOf, scpById } from '../data/scps'
import { TAPES } from '../data/tapes'
import { setScene } from '../audio/sound'
import { applyI18n, getLang, onLang, type Lang } from '../i18n'
import type { View } from '../router'
import { getMine, getNote, markSeen, setNote, tab, toggleFav } from '../store'
import { bindAcs } from './acs-bar'
import { reducedMotion } from './calm'
import { crossed, crossedBox } from './crossed'
import { lineOf, listed } from './care-ask'
import { backTo, cameFrom } from './history'
import { icons } from './icons'
import { finder } from './menu'
import { padArt } from './play-things'
import { esc, favButton, fileMarkup, homeLink, nextMarkup, typeNext, type FileDef, type GameView, type PageCtx, type PageDef, type Text } from './scp-page'
import { whenEntered } from './gate'
import { lineBack } from './line-back'
import { bindTopbar, controls, keepLine } from './topbar'

/** side: the picture on the right, to the edge · left · wide: across the top · full: behind the words · card: framed, as an object */
export type Lay = 'side' | 'left' | 'wide' | 'full' | 'card'
export interface Front {
  /** What it is, in one or two plain sentences, for whoever has never heard of it. */
  what: Text
  /** On the button. Without it, the words on its door (src/data/rooms.ts). */
  act?: Text
  lay?: Lay
  /** Which part of the picture stays when it is cut: object-position. */
  at?: string
  /** The picture has words of the page in it, so there is one for each language. */
  words?: true
  /** The file in short, when the game keeps its own somewhere else and leaves this one empty. */
  file?: PageDef['file']
  /** What is ours, when what the game says about itself is not true of its cover. */
  ours?: Text
  /** Only for a page that is not an scpPage (SCP-173). */
  def?: FileDef
  /** Its root class, when it has one of its own. */
  root?: string
  /** The page made for this SCP, right under the cover. With it, the file in short leaves only the class, the credit and the links. */
  page?: OwnPage
}
export interface OwnPage {
  /** Under the two things, on the cover: that there is a page below, in the words of the place ("Scroll down to see the cell"). */
  down: Text
  /** The whole page as HTML, in the material of this SCP. It has no h1: the cover has it. Its style goes in fNNN.css. */
  body?(L: Lang): string
  /** Only for the eleven written under their game before 29/12/2026: it takes the file on the cover and puts itself there, with the
      class bar, the credit and the links in its own places. A new page uses `body`, where all of that comes by itself. */
  wear?(ctx: PageCtx): void
  /** For a drawing or a light gesture. What it gives back runs when the page is written again or left. */
  mount?(root: HTMLElement, reduced: boolean): (() => void) | void
  /** The invitation, once the visitor knows the story: a title, and one line under each thing. .fr-end is what they rest on: dress it. */
  end: { h: Text; p?: Text; play: Text; tape?: Text }
}
const S = {
  back: { en: 'Back to the monitor', 'pt-BR': 'Voltar ao monitor' }, again: { en: 'Go back in', 'pt-BR': 'Voltar ao jogo' }, tape: { en: 'Watch the tape', 'pt-BR': 'Ver a fita' },
  who: { en: 'From the article by {a}.', 'pt-BR': 'Do artigo de {a}.' }, mine: { en: 'What is ours', 'pt-BR': 'O que é nosso' }, after: { en: 'Better after {x}: {w}.', 'pt-BR': 'Fica melhor depois do {x}: {w}.' }, and: { en: ' and ', 'pt-BR': ' e do ' },
  has: { en: 'Content: {x}.', 'pt-BR': 'Aviso: {x}.' }, pic: { en: 'Picture of the game', 'pt-BR': 'Imagem do jogo' },
}

/** The cover says "Go back in" only to who went in: a press on something of the game writes `played.NNN`. Arriving at
 *  /play/NNN and leaving is not going in (the note `been` counts that, so it does not serve here). */
export function inGame(id: string, game: View): View {
  const press = (e: Event) => {
    const el = e.target as Element
    // the bar is outside <main>; the links, the file and the next page are not the game
    if (!el.closest('main') || el.closest('a, summary, .sp-file, .sp-next') || getNote(`played.${id}`, 0)) return
    if (el.closest('button, canvas, input, select, textarea, label, [role="button"], [role="slider"], [tabindex]:not([tabindex="-1"])') || /pointer|grab|crosshair/.test(getComputedStyle(el).cursor)) setNote(`played.${id}`, 1)
  }
  game.el.addEventListener('click', press, true)
  game.el.addEventListener('pointerup', press, true)
  return game
}

export function frontView(id: string, game: GameView, f: Partial<Front>): View {
  const s = scpById(id)
  const own = game.def ?? f.def, def = own && { ...own, file: f.file ?? own.file, ours: f.ours ?? own.ours }
  const door = rooms.find((r) => r.href === `/scp/${id}`)
  const root = document.createElement('div')
  root.className = `${f.root ?? game.el.className} sfr fr-${id} is-${f.lay ?? 'side'}`
  const KEEP = `scpverse.at.${id}`
  let ends: (() => void)[] = []
  let offLang = () => {}
  // a reload, or the browser's Back, comes back to where the reader was, as in a page to read
  const back = lineBack(root, id, () => ({ y: Math.round(scrollY) }))
  const first = (t: string) => t.split(/(?<=[.!?”"])\s+/).slice(0, 2).join(' ')
  const build = () => {
    const L: Lang = getLang()
    const prev = backTo(`/scp/${id}`)
    const line = lineOf(id), act = f.act ?? door?.act
    const been = !!getNote(`played.${id}`, 0)
    const thing = (cls: string, href: string, art: string, words: string, more?: Text) => `<a class="${cls}" href="${href}">${art}<span>${esc(words)}</span>${more ? `<small>${esc(more[L])}</small>` : ''}</a>`
    const things = (end?: OwnPage['end']) => `<div class="fr-a">${thing('fr-go', `/play/${id}`, padArt(id), been ? S.again[L] : act?.[L] ?? '', end?.play)}${TAPES.includes(id) ? thing('fr-tp', `/tape/${id}`, tapeArt(id), S.tape[L], end?.tape) : ''}</div>`
    root.innerHTML = `
      <a class="skip" href="#main" data-i18n="common.skip"></a>
      <header class="sp-top">
        <div class="sp-l"><a class="sp-back" href="${prev?.href ?? '/'}">${icons.back}<span>${prev?.label ?? S.back[L]}</span></a>${prev ? homeLink() : ''}</div>
        <div class="sp-ctl">${favButton(id)}${finder()}${controls()}</div>
      </header>
      <main id="main" tabindex="-1">
        <section class="fr-h" aria-labelledby="fr-h">
          <a class="fr-pic" href="/play/${id}" tabindex="-1" aria-hidden="true"><img src="${import.meta.env.BASE_URL}capa/${id}${f.words && L === 'en' ? '-en' : ''}.webp" alt="" width="1280" height="800" decoding="async"${f.at ? ` style="object-position:${f.at}"` : ''}></a>
          <div class="fr-t">
            <h1 id="fr-h"><small>${labelOf(id, L)}</small> ${esc(s.name[L])}</h1>
            <p class="fr-w">${esc(f.what ? f.what[L] : first(def?.file.about[0]?.[L] || s.hook[L]))}</p>
            ${things()}
            ${f.page ? `<button type="button" class="fr-down">${DOWN}<span>${esc(f.page.down[L])}</span></button>` : ''}
            ${line.length ? `<p class="fr-l">${S.has[L].replace('{x}', listed(line, L))}</p>` : ''}
            ${AFTER[id] ? `<p class="fr-af">${S.after[L].replace('{x}', AFTER[id].ids.map((n) => `<a href="${hrefOf(n)}">SCP-${n}</a>`).join(S.and[L])).replace('{w}', AFTER[id].why[L])}</p>` : ''}
            ${def ? `<details class="fr-who"><summary><span>${S.who[L].replace('{a}', () => esc(L === 'en' ? s.author.replace(/^Unknown author/, 'an unknown author') : authorIn(s.author, L)))}</span> <u>${S.mine[L]}</u></summary><p>${esc(def.ours[L])}</p></details>` : ''}
          </div>
        </section>
        ${f.page ? `<div class="fr-page" tabindex="-1">${f.page.body?.(L) ?? (def ? fileMarkup(def, L) : '')}</div>
        <section class="fr-end" aria-labelledby="fr-eh"><h2 id="fr-eh">${esc(f.page.end.h[L])}</h2>${f.page.end.p ? `<p class="fr-ep">${esc(f.page.end.p[L])}</p>` : ''}${things(f.page.end)}</section>` : ''}
        ${def && !f.page?.wear ? fileMarkup(def, L, !!f.page) : ''}
        <section class="sp-next">${crossedBox()}${nextMarkup(id)}</section>
      </main>`
    applyI18n(root)
    ends.push(bindTopbar(root), bindAcs(root), typeNext(root.querySelector<HTMLElement>('.sp-next')!, reducedMotion()))
    void crossed(root.querySelector<HTMLElement>('[data-cx]'), id, L, [s.link?.id])
    if (f.page?.wear) {
      const timers: number[] = []
      ends.push(() => timers.forEach(clearTimeout))
      f.page.wear({ root, main: root.querySelector('main')!, L, reduced: reducedMotion(), onEnd: (fn) => ends.push(fn), later: (ms, fn) => { const n = window.setTimeout(fn, ms); timers.push(n); return n }, entered: whenEntered() })
    }
    tellEnd(root.querySelector('main'), id, L)
    if (import.meta.env.DEV) check(id, root)
    const own = f.page?.mount?.(root.querySelector<HTMLElement>('.fr-page')!, reducedMotion())
    if (own) ends.push(own)
  }
  const stop = () => {
    ends.forEach((fn) => fn())
    ends = []
  }
  const onClick = (e: Event) => {
    const el = e.target as HTMLElement
    const b = el.closest<HTMLElement>('[data-fav]')
    if (b) {
      toggleFav(id)
      b.outerHTML = favButton(id)
      root.querySelector<HTMLElement>('[data-fav]')?.focus()
    }
    // back from the game or the tape, the visitor is where they left the page
    if (f.page && el.closest('.fr-go, .fr-tp')) tab.set(KEEP, String(Math.round(scrollY)))
    if (el.closest('.fr-down')) {
      const page = root.querySelector<HTMLElement>('.fr-page')
      page?.scrollIntoView({ behavior: reducedMotion() ? 'instant' : 'smooth' })
      page?.focus({ preventScroll: true })
    }
    if (el.closest('.skip')) {
      e.preventDefault()
      root.querySelector<HTMLElement>('#main')?.focus()
    }
  }
  return {
    el: root,
    line: () => (f.what ? f.what[getLang()] : s.hook[getLang()]),
    title: () => def?.title ?? `SCP-${id} · ${s.name[getLang()]} · SCPVerse`,
    mount() {
      root.addEventListener('click', onClick)
      build()
      setScene(null)
      const y = Number(tab.get(KEEP) ?? 0)
      tab.del(KEEP)
      if (y && [`/play/${id}`, `/tape/${id}`].includes(cameFrom())) [0, 120, 400].forEach((ms) => window.setTimeout(() => root.isConnected && scrollTo({ top: y, behavior: 'instant' }), ms))
      else if (f.page && back.was?.y && !tab.get('scpverse.y')) {
        scrollTo({ top: back.was.y, behavior: 'instant' })
        tab.set('scpverse.y', String(back.was.y)) // the router asks once more, when the page has its full height
      }
      if (f.page) back.start()
      // the game counts its own visits: here only the first one is written down
      if (!getMine().seen[id]) markSeen(id)
      offLang = onLang(() => {
        keepLine(root, () => { stop(); build() })
        root.querySelector<HTMLElement>(`.lang-b[data-lang="${getLang()}"]`)?.focus({ preventScroll: true })
      })
    },
    unmount() {
      back.stop()
      offLang()
      stop()
      root.removeEventListener('click', onClick)
    },
  }
}
/** While developing: the credit that every page owes. A console warning is an error in the photo test, so the page is not saved. */
function check(id: string, root: HTMLElement): void {
  const owed = { class: '.acx, .spf-c', licence: 'a[href*="creativecommons.org"]', original: 'a[href*="scp-wiki.wikidot.com"]', support: 'main a[href="/support"]', ours: '.fr-who' }
  const lost = Object.entries(owed).filter(([, q]) => ![...root.querySelectorAll(q)].some((e) => e.checkVisibility({ visibilityProperty: true }))).map(([k]) => k)
  if (lost.length) console.warn(`SCP-${id}, cover: missing or hidden: ${lost.join(', ')}`)
}
const DOWN = `<svg viewBox="0 0 16 22" width="16" height="22" aria-hidden="true" focusable="false"><path d="M8 2v17M2 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>`
