// The frame every bespoke SCP page shares: top bar, the page's own experience, a short file,
// credit and the next file (S6). Look, motion and sound belong to each page (src/scp/NNN).
import { pageAt, playing } from '../address'
import { labelOf } from '../data/label'
import { cassetteFor } from '../views/tapes/cassette'
import { getLang, onLang, applyI18n, type Lang } from '../i18n'
import type { View } from '../router'
import { acsBar, bindAcs } from './acs-bar'
import { acsOpen } from './acs-of'
import { bindTopbar, controls, keepLine } from './topbar'
import { backTo } from './history'
import { icons } from './icons'
import { holdSpot, lineBack, spotAt } from './line-back'
import { reducedMotion } from './calm'
import { whenEntered } from './gate'
import { setPageScene, setScene, telexTick, type SceneBuilder } from '../audio/sound'
import { authorIn, className, scpById, scps, wikiUrl, type Scp } from '../data/scps'
import { TAPES } from '../data/tapes'
import { getNote, isFav, markSeen, tab, toggleFav } from '../store'
import { hasAccount, secondEcho } from '../data/second'

export type Text = Record<Lang, string>
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

export interface PageCtx {
  root: HTMLElement
  main: HTMLElement
  L: Lang
  reduced: boolean
  /** Runs on leaving the page or switching language. */
  onEnd(fn: () => void): void
  /** A timeout that dies with the page. */
  later(ms: number, fn: () => void): number
  /** Resolves once the visitor passed the entry screen (sound is allowed after it). */
  entered: Promise<void>
}

export interface PageDef {
  id: string
  /** The experience, as HTML. Must hold the page's h1. */
  body(L: Lang): string
  mount(ctx: PageCtx): void
  /** Short file, in our own words from the full article. */
  file: { contain: Text[]; about: Text[] }
  /** What on this page SCPVerse made up, said in one line. */
  ours: Text
  /** Shown beside the link to the original, when it needs a warning. */
  warn?: Text
  scene?: SceneBuilder
  /** Skip the shared footer (SCP-2521 has no words). */
  bare?: boolean
  /** Tab title, when it is not “SCP-n”. */
  title?: string
  /** A rebuilt page on trial at /prova/NNN: its root is .pv-NNN, so the page in use keeps its own styles. */
  trial?: boolean
}

const S = {
  back: { en: 'Back to the monitor', 'pt-BR': 'Voltar ao monitor' },
  home: { en: 'Go to the monitor', 'pt-BR': 'Ir para o monitor' },
  file: { en: 'The file, in short', 'pt-BR': 'A ficha, em resumo' }, from: { en: 'Where this comes from', 'pt-BR': 'De onde isto vem' },
  cls: { en: 'Class', 'pt-BR': 'Classe' },
  contain: { en: 'How it is contained', 'pt-BR': 'Como é contido' },
  about: { en: 'What it is', 'pt-BR': 'O que é' },
  credit: { en: 'Based on “SCP-{id}” by {author}, from the SCP Wiki, under CC BY-SA 3.0. This page is under the same licence.', 'pt-BR': 'Baseado em “SCP-{id}”, de {author}, da SCP Wiki, sob CC BY-SA 3.0. Esta página usa a mesma licença.' },
  tape: { en: 'Watch the recovered tape', 'pt-BR': 'Ver a fita recuperada' },
  support: { en: 'Support SCPVerse', 'pt-BR': 'Apoiar o SCPVerse' },
  tale: { en: 'Read the long story this file is part of', 'pt-BR': 'Ler a história longa de que esta ficha faz parte' },
  original: { en: 'Read the original article', 'pt-BR': 'Ler o artigo original' },
  inEnglish: { en: '', 'pt-BR': ' (em inglês)' },
  newTab: { en: ' (opens in a new tab)', 'pt-BR': ' (abre em outra aba)' },
  next: { en: 'Next file', 'pt-BR': 'Próxima ficha' },
  byLink: { en: 'Linked to this one', 'pt-BR': 'Ligado a este' },
  byTaste: { en: 'Picked for your taste', 'pt-BR': 'Pelo seu gosto' },
  noTaste: { en: 'Seven quick choices and this line starts guessing what you like.', 'pt-BR': 'Sete escolhas rápidas e esta linha passa a acertar o seu gosto.' },
  takeTest: { en: 'Go to the interview room', 'pt-BR': 'Ir à sala de entrevista' },
  second: { en: 'There is a second account of this. Not all of it matches.', 'pt-BR': 'Existe um segundo relato sobre isto. Nem tudo bate.' },
  open: { en: 'Open file', 'pt-BR': 'Abrir ficha' },
  fav: { en: 'Keep in my folder', 'pt-BR': 'Guardar na minha pasta' },
  faved: { en: 'In my folder', 'pt-BR': 'Na minha pasta' },
} satisfies Record<string, Text>

/** P2: wherever "back" leads, the way to the monitor is always beside it. */
export const homeLink = (cls = 'sp-back') => `<a class="${cls} is-home" href="/" title="${S.home[getLang()]}">${icons.globe}<span>Monitor</span></a>`
export const newTab = () => `<span class="sr-only">${S.newTab[getLang()]}</span>`
const star = `<svg class="icon" viewBox="0 0 20 20" width="20" height="20" stroke="currentColor" stroke-width="1.5" stroke-linejoin="miter" aria-hidden="true" focusable="false"><path d="M5 3h10v14l-5-4-5 4z"/></svg>`

/** Files with a page that this visitor can open, best first for them. */
export function tastePick(notId: string, notLink?: string): Scp | null {
  const order = getNote<string[]>('taste.order', [])
  return order.map((id) => scps.find((s) => s.id === id)).find((s) => s?.route && s.id !== notId && s.id !== notLink) ?? null
}

/** S6: the next file types itself. One comes from the link between the two, one from the taste test. */
export function nextMarkup(id: string): string {
  const L = getLang()
  const echo = secondEcho(id)
  const me = scpById(id)
  const link = me.link && scpById(me.link.id)
  const pick = tastePick(id, link?.id)
  const card = (s: Scp, label: string, why: string) => `<a class="nf-card" href="${s.route}">
      <span class="nf-l">${label}</span>
      <span class="nf-id" data-type>${labelOf(s.id, L)}</span>
      <span class="nf-h" data-type>${esc(s.hook[L])}</span>
      <span class="nf-w">${esc(why)}</span>
      <span class="nf-go">${S.open[L]}${icons.arrow}</span></a>`
  return `<h2>${S.next[L]}</h2><div class="nf">
    ${link?.route ? card(link, S.byLink[L], me.link!.why[L]) : ''}
    ${pick ? card(pick, S.byTaste[L], pick.name[L]) : `<div class="nf-card nf-none"><span class="nf-l">${S.byTaste[L]}</span><span class="nf-h">${S.noTaste[L]}</span><a class="nf-go" href="/taste">${S.takeTest[L]}${icons.arrow}</a></div>`}
  </div>${hasAccount(id) ? `${echo ? `<p class="nf-echo">${esc(echo[L])}</p>` : ''}<a class="nf-2nd" href="/second/${id}">${S.second[L]}</a>` : ''}`
}

/** Type the cards out the first time they come into view. */
export function typeNext(host: HTMLElement, reduced: boolean): () => void {
  if (reduced) return () => {}
  const timers: number[] = []
  const els = [...host.querySelectorAll<HTMLElement>('[data-type]')]
  const texts = els.map((e) => e.textContent ?? '')
  els.forEach((e, i) => {
    e.innerHTML = `<span aria-hidden="true"></span><span class="sr-only">${esc(texts[i])}</span>`
    e.style.minHeight = '1em'
  })
  const io = new IntersectionObserver(
    (en) => {
      if (!en.some((x) => x.isIntersecting)) return
      io.disconnect()
      let at = 250
      els.forEach((e, i) => {
        const out = e.firstElementChild as HTMLElement
        for (let c = 1; c <= texts[i].length; c++) {
          at += 22
          timers.push(window.setTimeout(() => {
            out.textContent = texts[i].slice(0, c)
            if (c % 2) telexTick()
          }, at))
        }
        at += 160
      })
    },
    { threshold: 0.35 },
  )
  io.observe(host)
  return () => {
    io.disconnect()
    timers.forEach(clearTimeout)
  }
}

export function favButton(id: string): string {
  const L = getLang()
  const on = isFav(id)
  return `<button type="button" class="sound-b fav-b${on ? ' is-on' : ''}" data-fav="${id}" aria-pressed="${on}" aria-label="${S.fav[L]}">${star}<span class="sound-l">${on ? S.faved[L] : S.fav[L]}</span></button>`
}

/** Pages walked in first person: the window is the game's, and they keep no place in it. */
const FIRST_PERSON = ['087', '093', '105', '1499', '3008']

/** What the file block needs to know. */
export type FileDef = Pick<PageDef, 'id' | 'file' | 'ours' | 'warn' | 'title'>
/** The file in short, with its credit: under the game, and at the page that opens it. */
/** `short`: under a page that has already told the story, only the class, the credit and the links. */
export function fileMarkup(def: FileDef, L: Lang, short = false): string {
  const s = scpById(def.id)
  const list = (a: Text[]) => a.map((p) => `<p>${esc(p[L])}</p>`).join('')
  const cls = acsOpen(s.id)
  const licence = `<a class="spf-cc" href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer license">CC BY-SA 3.0${newTab()}</a>`
  const credit = S.credit[L].replace('CC BY-SA 3.0', licence).replace('{id}', s.id).replace('{author}', () => esc(authorIn(s.author, L)))
  return `<section class="sp-file${short ? ' is-short' : ''}" aria-labelledby="spf-${s.id}">
          <header><h2 id="spf-${s.id}">${S[short ? 'from' : 'file'][L]}</h2><p class="spf-c">SCP-${s.id}${cls ? '' : ` · ${S.cls[L]} ${className(s)}`}</p>${cls ? acsBar(cls, L) : ''}</header>
          ${short ? '' : `<div class="spf-b"><div><h3>${S.about[L]}</h3>${list(def.file.about)}</div><div><h3>${S.contain[L]}</h3>${list(def.file.contain)}</div></div>`}
          <footer><p>${credit}</p><p>${esc(def.ours[L])}</p>${def.warn ? `<p class="spf-w">${esc(def.warn[L])}</p>` : ''}
            ${TAPES.includes(s.id) && !short ? `<a class="spf-a" href="/tape/${s.id}">${S.tape[L]}${icons.arrow}</a>` : ''}
            ${s.id === '055' || s.id === '2256' ? `<a class="spf-a" href="/tale/antimemetics">${S.tale[L]}${icons.arrow}</a>` : ''}
            <a class="spf-a" href="${wikiUrl(s)}" target="_blank" rel="noopener noreferrer">${S.original[L]}${S.inEnglish[L]}${newTab()}${icons.external}</a>
            <a class="spf-a" href="/support">${S.support[L]}</a></footer>
        </section>`
}

/** A page with a game keeps its file in sight, for the page that opens it (front.ts). */
export type GameView = View & { def?: PageDef }

export function scpPage(def: PageDef): GameView {
  const s = scpById(def.id)
  const root = document.createElement('div')
  root.className = def.trial ? `sp pv pv-${def.id}` : `sp sp-${def.id}`
  let ends: (() => void)[] = []
  let offLang = () => {}
  let alive = true
  // The browser's Back, or a reload, comes back to what was being read under the game; a link still opens at the top.
  const back = lineBack(root, def.id, () => ({ spot: spotAt(root) }))
  let unhold = () => {}

  const stop = () => {
    ends.forEach((fn) => fn())
    ends = []
  }
  const build = () => {
    const L = getLang()
    // out of the game is the page that opens it
    const prev = playing() ? { href: `/scp/${def.id}`, label: `SCP-${def.id}` } : backTo(def.trial && pageAt().includes('/prova/') ? `/prova/${def.id}` : `/scp/${def.id}`)
    root.innerHTML = `
      <a class="skip" href="#main" data-i18n="common.skip"></a>
      <header class="sp-top">
        <div class="sp-l"><a class="sp-back" href="${prev?.href ?? '/'}">${icons.back}<span>${prev?.label ?? S.back[L]}</span></a>${prev && !playing() ? homeLink() : ''}${cassetteFor(s.id)}</div>
        <div class="sp-ctl">${favButton(s.id)}${controls()}</div>
      </header>
      <main id="main" tabindex="-1">
        ${def.body(L)}
        ${
          def.bare
            ? ''
            : `${fileMarkup(def, L)}
        <section class="sp-next">${nextMarkup(s.id)}</section>`
        }
      </main>`
    applyI18n(root)
    const offTop = bindTopbar(root)
    const main = root.querySelector('main') as HTMLElement
    const timers: number[] = []
    ends.push(offTop, () => timers.forEach(clearTimeout))
    const nx = root.querySelector<HTMLElement>('.sp-next')
    if (nx) ends.push(typeNext(nx, reducedMotion()))
    ends.push(bindAcs(root))
    def.mount({
      root,
      main,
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
    def,
    el: root,
    title: () => (def.title ?? `SCP-${s.id} · ${s.name[getLang()]} · SCPVerse`),
    mount() {
      root.addEventListener('click', onClick)
      build()
      markSeen(s.id)
      if (!FIRST_PERSON.includes(def.id)) {
        // a height that somebody else asked for, ?fim=1 and the calm switch come first
        if (back.was && !back.rewritten() && !tab.get('scpverse.y') && !(['348', '2295'].includes(def.id) && new URLSearchParams(location.search).has('fim'))) unhold = holdSpot(root, back.was.spot, back.start)
        else back.start()
      }
      offLang = onLang(() => {
        keepLine(root, () => {
          stop()
          build()
        })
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
      unhold()
      back.stop()
      offLang()
      stop()
      root.removeEventListener('click', onClick)
    },
  }
}
