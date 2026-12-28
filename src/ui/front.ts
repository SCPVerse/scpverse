// The page that opens an SCP with a game: what it is, a picture of the place, the button that goes in, and the file in short.
// The game itself has the address /play/NNN (src/address.ts) and is not touched: this page only borrows its colours, its
// letters and its file, so it looks like the front of that game and of no other.
//   src/views/front/fNNN.ts   what is written here, the layout, and the page's own dressing (fNNN.css)
//   public/capa/NNN.webp      the picture, taken from the game by tools/check/capa.cjs (NNN-en.webp when it has words in it)
import { labelOf } from '../data/label'
import { rooms } from '../data/rooms'
import { scpById } from '../data/scps'
import { TAPES } from '../data/tapes'
import { setScene } from '../audio/sound'
import { applyI18n, getLang, onLang, type Lang } from '../i18n'
import type { View } from '../router'
import { getMine, getNote, markSeen, toggleFav } from '../store'
import { bindAcs } from './acs-bar'
import { reducedMotion } from './calm'
import { lineOf, listed } from './care-ask'
import { backTo } from './history'
import { icons } from './icons'
import { esc, favButton, fileMarkup, homeLink, nextMarkup, typeNext, type FileDef, type GameView, type PageDef, type Text } from './scp-page'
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
}
const S = {
  back: { en: 'Back to the monitor', 'pt-BR': 'Voltar ao monitor' }, again: { en: 'Go back in', 'pt-BR': 'Voltar ao jogo' }, tape: { en: 'Watch the tape', 'pt-BR': 'Ver a fita' },
  has: { en: 'Content: {x}.', 'pt-BR': 'Aviso: {x}.' }, pic: { en: 'Picture of the game', 'pt-BR': 'Imagem do jogo' },
}

export function frontView(id: string, game: GameView, f: Partial<Front>): View {
  const s = scpById(id)
  const own = game.def ?? f.def, def = own && { ...own, file: f.file ?? own.file, ours: f.ours ?? own.ours }
  const door = rooms.find((r) => r.href === `/scp/${id}`)
  const root = document.createElement('div')
  root.className = `${f.root ?? game.el.className} sfr fr-${id} is-${f.lay ?? 'side'}`
  let ends: (() => void)[] = []
  let offLang = () => {}
  const first = (t: string) => t.split(/(?<=[.!?”"])\s+/).slice(0, 2).join(' ')
  const build = () => {
    const L: Lang = getLang()
    const prev = backTo(`/scp/${id}`)
    const line = lineOf(id), act = f.act ?? door?.act
    const been = !!getNote<Record<string, number>>('been', {})[`/play/${id}`]
    root.innerHTML = `
      <a class="skip" href="#main" data-i18n="common.skip"></a>
      <header class="sp-top">
        <div class="sp-l"><a class="sp-back" href="${prev?.href ?? '/'}">${icons.back}<span>${prev?.label ?? S.back[L]}</span></a>${prev ? homeLink() : ''}</div>
        <div class="sp-ctl">${favButton(id)}${controls()}</div>
      </header>
      <main id="main" tabindex="-1">
        <section class="fr-h" aria-labelledby="fr-h">
          <a class="fr-pic" href="/play/${id}" tabindex="-1" aria-hidden="true"><img src="${import.meta.env.BASE_URL}capa/${id}${f.words && L === 'en' ? '-en' : ''}.webp" alt="" width="1280" height="800" decoding="async"${f.at ? ` style="object-position:${f.at}"` : ''}></a>
          <div class="fr-t">
            <h1 id="fr-h"><small>${labelOf(id, L)}</small> ${esc(s.name[L])}</h1>
            <p class="fr-w">${esc(f.what ? f.what[L] : first(def?.file.about[0]?.[L] || s.hook[L]))}</p>
            <p class="fr-a"><a class="fr-go" href="/play/${id}">${icons.play}<span>${been ? S.again[L] : esc(act?.[L] ?? '')}</span></a>${TAPES.includes(id) ? `<a class="fr-tp" href="/tape/${id}">${CASSETTE}<span>${S.tape[L]}</span></a>` : ''}</p>
            ${line.length ? `<p class="fr-l">${S.has[L].replace('{x}', listed(line, L))}</p>` : ''}
          </div>
        </section>
        ${def ? fileMarkup(def, L) : ''}
        <section class="sp-next">${nextMarkup(id)}</section>
      </main>`
    applyI18n(root)
    ends.push(bindTopbar(root), bindAcs(root), typeNext(root.querySelector<HTMLElement>('.sp-next')!, reducedMotion()))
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
    if (el.closest('.skip')) {
      e.preventDefault()
      root.querySelector<HTMLElement>('#main')?.focus()
    }
  }
  return {
    el: root,
    title: () => def?.title ?? `SCP-${id} · ${s.name[getLang()]} · SCPVerse`,
    mount() {
      root.addEventListener('click', onClick)
      build()
      setScene(null)
      // the game counts its own visits: here only the first one is written down
      if (!getMine().seen[id]) markSeen(id)
      offLang = onLang(() => {
        keepLine(root, () => { stop(); build() })
        root.querySelector<HTMLElement>(`.lang-b[data-lang="${getLang()}"]`)?.focus({ preventScroll: true })
      })
    },
    unmount() {
      offLang()
      stop()
      root.removeEventListener('click', onClick)
    },
  }
}
const CASSETTE = `<svg viewBox="0 0 34 22" width="34" height="22" aria-hidden="true" focusable="false"><path d="M2 1h30v20H2z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 14h16l3 7H6z" fill="currentColor"/><circle cx="11" cy="8.5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="23" cy="8.5" r="2.6" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>`
