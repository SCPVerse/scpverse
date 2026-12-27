// A page to read: src/views/read/rNNN.ts exports view = () => readPage({ … }) and that is all it takes. The file name makes the
// route /scp/NNN, the links from the card index and the square in /coverage (src/data/reads.ts); if src/views/pages/scpNNN.ts
// exists, that one wins and this page is left alone.
//
// What comes from here: the bar at the top (back, monitor, keep, sound, settings with the languages), the page written again
// when the language changes, and the PIECES. What does not: layout, colour, type, a card, an ending. The page starts empty.
//   body(L, p)  gives back the whole page as HTML, with an h1, and places every piece of p in its own material:
//     p.bar      the classes, drawn in the page's own ink (currentColor)
//     p.credit   the full sentence: file, author, wiki, licence. Or write one of your own with p.author and p.licence in it
//     p.licence  link to the licence, and right after it the one to /support: a line of links, not a word inside a sentence
//     p.source   link to the original                p.ours   what SCPVerse made up, as def.ours says it
//     p.next     link to the next file: .rp-next, holding b (SCP-n), .rp-nn (name) and .rp-nw (why)
//   A piece left out, or hidden, is said in the console while developing (and the photo test counts that as an error).
//   mount(ctx)  only for a drawing or a light gesture; ctx is the one of scpPage. ctx.reduced: the whole page, standing still.
// The style is rNNN.css, tied to .rd-NNN by tools/scope.ts. The root is also .sp, so --pg --pi --pi2 --pa --pl --ph --pb
// (src/styles/page.css) colour the bar at the top: set them. Links to the pieces are 44 px tall and plain (read-page.css).
// On trial: src/views/prova/pvlerNAME.ts with trial: 'lerNAME' lives in .pv-lerNAME and opens at /prova/lerNAME.
import './read-page.css'
import { applyI18n, getLang, onLang, type Lang } from '../i18n'
import { setPageScene, setScene, type SceneBuilder } from '../audio/sound'
import { hrefOf } from '../data/reads'
import { authorIn } from '../data/scps'
import type { View } from '../router'
import { markSeen, tab, toggleFav } from '../store'
import { acsBar, bindAcs, type AcsEntry } from './acs-bar'
import { reducedMotion } from './calm'
import { whenEntered } from './gate'
import { setHere } from './here'
import { backTo } from './history'
import { icons } from './icons'
import { esc, favButton, homeLink, newTab, type PageCtx, type Text } from './scp-page'
import { bindTopbar, controls } from './topbar'

export interface Pieces { bar: string; credit: string; author: string; licence: string; source: string; ours: string; next: string }

export interface ReadDef {
  id: string
  name: Text
  /** What this SCP is, in one plain sentence. The settings panel says it under "What do I do here?". */
  hook: Text
  /** From the licence box of the article, never from memory. */
  author: string
  /** The classes, as in src/data/acs.ts, with the reason (why) for each one that is our reading. */
  acs: Omit<AcsEntry, 'id'>
  ours: Text
  /** The next file, and the reason in the voice of the page. It may be any number. */
  next: { id: string; name: Text; why: Text }
  body(L: Lang, p: Pieces): string
  mount?(ctx: PageCtx): void
  scene?: SceneBuilder
  /** Name of the root on trial: 'lerabc' is .pv-lerabc. */
  trial?: string
}

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const S = {
  back: x('Back to the monitor', 'Voltar ao monitor'),
  credit: x('Based on “SCP-{id}” by {author}, from the SCP Wiki, under {licence}. This page is under the same licence.', 'Baseado em “SCP-{id}”, de {author}, da SCP Wiki, sob {licence}. Esta página usa a mesma licença.'),
  why: x('The two sentences under the class are our summary of the file too.', 'As duas frases embaixo da classe também são nosso resumo da ficha.'),
  why1: x('The sentence under the class is our summary of the file too.', 'A frase embaixo da classe também é nosso resumo da ficha.'),
  support: x('Support SCPVerse', 'Apoiar o SCPVerse'),
  source: x('Read the original article', 'Ler o artigo original (em inglês)'),
}

function piecesOf(d: ReadDef, L: Lang): Pieces {
  const word = (k: string, t: string) => `<span data-rp="${k}">${esc(t)}</span>`
  const out = (k: string, href: string, t: string) => `<a class="rp-a" data-rp="${k}" href="${href}" target="_blank" rel="noopener noreferrer">${t}${newTab()}${icons.external}</a>`
  const author = word('author', authorIn(d.author, L)), w = d.acs.why
  return {
    bar: `<div data-rp="bar">${acsBar({ ...d.acs, id: d.id }, L)}</div>`,
    credit: S.credit[L].replace('{id}', d.id).replace('{author}', () => author).replace('{licence}', word('licence', 'CC BY-SA 3.0')),
    author,
    licence: out('licence', 'https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 3.0') + `<a class="rp-a" data-rp="support" href="/support">${S.support[L]}</a>`,
    source: out('source', `https://scp-wiki.wikidot.com/scp-${d.id}`, S.source[L]),
    // the two sentences under the class are ours on every page, so the page does not have to say it
    ours: word('ours', [d.ours[L], ...(w && Object.values(w).some(Boolean) ? [(w.disrupt && w.risk ? S.why : S.why1)[L]] : [])].join(' ')),
    next: `<a class="rp-next" data-rp="next" href="${hrefOf(d.next.id)}"><b>SCP-${d.next.id}</b> <span class="rp-nn">${esc(d.next.name[L])}</span> <span class="rp-nw">${esc(d.next.why[L])}</span></a>`,
  }
}

const NEEDED = ['bar', 'author', 'licence', 'source', 'support', 'ours', 'next']
/** While developing: which piece did the page forget, or hide? */
function check(d: ReadDef, root: HTMLElement): void {
  const lost = NEEDED.filter((k) => ![...root.querySelectorAll(`[data-rp="${k}"]`)].some((e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true })))
  if (root.querySelectorAll('h1').length !== 1) lost.push('one h1')
  if (lost.length) console.warn(`SCP-${d.id}, page to read: missing or hidden: ${lost.join(', ')}`)
}

export function readPage(def: ReadDef): View {
  setHere(def.hook)
  const root = document.createElement('div')
  root.className = def.trial ? `sp pv pv-${def.trial}` : `sp rd-${def.id}`
  let ends: (() => void)[] = []
  let offLang = () => {}
  let alive = true
  // The browser's Back, or a reload, comes back to the line where the reader was; a link still opens at the top.
  const was = (history.state as { read?: { id: string; y: number } } | null)?.read
  let wait = 0
  const keep = () => {
    clearTimeout(wait)
    wait = 0
    if (alive) history.replaceState({ ...history.state, read: { id: def.id, y: Math.round(scrollY) } }, '')
  }
  // a link takes a moment to leave, and writing in the history meanwhile would cancel it
  let quiet = 0
  const onScroll = () => { if (!wait && performance.now() > quiet) wait = window.setTimeout(keep, 300) }
  const onLeave = (e: Event) => {
    if (!(e.target as HTMLElement).closest('a[href]')) return
    keep()
    quiet = performance.now() + 2000
  }

  const stop = () => {
    ends.forEach((fn) => fn())
    ends = []
  }
  const build = () => {
    const L = getLang()
    const prev = backTo(def.trial ? `/prova/${def.trial}` : `/scp/${def.id}`)
    root.innerHTML = `
      <a class="skip" href="#main" data-i18n="common.skip"></a>
      <header class="sp-top">
        <div class="sp-l"><a class="sp-back" href="${prev?.href ?? '/'}">${icons.back}<span>${prev?.label ?? S.back[L]}</span></a>${prev ? homeLink() : ''}</div>
        <div class="sp-ctl">${favButton(def.id)}${controls()}</div>
      </header>
      <main id="main" tabindex="-1">${def.body(L, piecesOf(def, L))}</main>`
    applyI18n(root)
    const timers: number[] = []
    ends.push(bindTopbar(root), bindAcs(root), () => timers.forEach(clearTimeout))
    def.mount?.({
      root,
      main: root.querySelector('main')!,
      L,
      reduced: reducedMotion(),
      onEnd: (fn) => ends.push(fn),
      later: (ms, fn) => {
        const n = window.setTimeout(fn, ms)
        timers.push(n)
        return n
      },
      entered: whenEntered(),
    })
    // after the entrances have had their time
    if (import.meta.env.DEV) timers.push(window.setTimeout(() => check(def, root), 1200))
  }
  const onClick = (e: Event) => {
    const el = e.target as HTMLElement
    const f = el.closest<HTMLElement>('[data-fav]')
    if (f) {
      toggleFav(f.dataset.fav!)
      f.outerHTML = favButton(f.dataset.fav!)
      root.querySelector<HTMLElement>('[data-fav]')?.focus()
    }
    if (el.closest('.skip')) {
      e.preventDefault()
      root.querySelector<HTMLElement>('#main')?.focus()
    }
  }
  return {
    el: root,
    title: () => `SCP-${def.id} · ${def.name[getLang()]} · SCPVerse`,
    mount() {
      root.addEventListener('click', onClick)
      build()
      markSeen(def.id)
      if (was?.id === def.id && was.y > 0 && !tab.get('scpverse.y')) {
        window.scrollTo({ top: was.y, behavior: 'instant' })
        tab.set('scpverse.y', String(was.y)) // the router asks once more, when the page has its full height
      }
      addEventListener('scroll', onScroll, { passive: true })
      root.addEventListener('click', onLeave, true)
      offLang = onLang(() => {
        const y = window.scrollY
        stop()
        build()
        window.scrollTo(0, y)
        root.querySelector<HTMLElement>(`.lang-b[data-lang="${getLang()}"]`)?.focus({ preventScroll: true })
      })
      void whenEntered().then(() => {
        if (!alive) return
        if (def.scene) setPageScene(def.id, def.scene)
        else setScene(null)
      })
    },
    unmount() {
      alive = false
      clearTimeout(wait)
      removeEventListener('scroll', onScroll)
      offLang()
      stop()
      root.removeEventListener('click', onClick)
    },
  }
}
