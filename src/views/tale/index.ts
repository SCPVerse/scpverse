// A story of "There Is No Antimemetics Division", in full and in English, one address for each: /tale/antimemetics/<slug>.
// The text is the file src/tales/antimemetics/<slug>.html, made from the page of the wiki by tools/build-tale.py and proved by
// tools/check/tale-text.cjs. It loads only here, when its part is opened. Nothing in this file changes a word of it: the page only
// adds what comes before (part, time, content) and after (the next part, the credit). Where the reader stopped is a note of this
// browser (NOTE), kept as a paragraph, so another letter size or another window still finds the line.
import './tale.css'
import { applyI18n, getLang, onLang, type Lang } from '../../i18n'
import { setScene } from '../../audio/sound'
import { HOME, minsOf, NOTE, SERIES, STOPS, stopOf, wikiOf, type Place, type Stop } from '../../data/tale-antimemetics'
import { hrefOf } from '../../data/reads'
import type { View } from '../../router'
import { getNote, setNote, tab } from '../../store'
import { setHere } from '../../ui/here'
import { icons } from '../../ui/icons'
import { lineBack } from '../../ui/line-back'
import { finder } from '../../ui/menu'
import { put, tr as x } from '../../ui/room'
import { esc, newTab } from '../../ui/scp-page'
import { bindTopbar, controls } from '../../ui/topbar'

const TEXTS = import.meta.glob<string>('../../tales/antimemetics/*.html', { query: '?raw', import: 'default' })
/** The cover says "go to the line" with this, in the tab: the address stays clean. */
export const GO = 'scpverse.tale.go'
const T = {
  back: x('All nineteen parts', 'As dezenove partes'),
  part: x('Part {n} of {k} of <a href="{h}">{s}</a>', 'Parte {n} de {k} de <a href="{h}">{s}</a>'),
  mins: x('About {m} minutes', 'Uns {m} minutos'),
  by: x('by qntm', 'de qntm'),
  has: x('Content: {x}.', 'Conteúdo: {x}.'),
  only: x('', 'O conto está em inglês, como foi escrito.'),
  pt: x('', 'Ler a tradução da wiki brasileira: {t}'),
  none: x('', 'A wiki brasileira ainda não tem tradução desta parte.'),
  line: x('Go to the line where you stopped', 'Ir para a linha onde você parou'),
  next: x('Next: part {n}', 'Próxima: parte {n}'), prev: x('Before: part {n}', 'Anterior: parte {n}'),
  file: x('A file, on its own page', 'Uma ficha, na página dela'),
  end: x('That was the last part.', 'Esta foi a última parte.'), all: x('Back to the shelf', 'Voltar à prateleira'),
  kept: x('Your place is kept in this browser only.', 'O lugar onde você parou fica só neste navegador.'),
  credit: x('“{t}” is by qntm, from the {w}, under {l}. The text is untouched; only the look is ours.', '“{t}” é de qntm, da {w}, sob {l}. O texto está intocado; só a aparência é nossa.'),
  orig: x('Read it on the SCP Wiki', 'Ler na SCP Wiki, em inglês'),
  here: x('Read one part of a long story. Next and before are at the end of the page.', 'Leia uma parte de uma história longa. A próxima e a anterior ficam no fim da página.'),
}
/** The line being read sits this far from the top: under the bar, when the bar is there. */
const TOP = 76
const place = (): Place => getNote<Place>(NOTE, {})

export async function taleView(slug: string): Promise<View> {
  const me = stopOf(slug), get = TEXTS[`../../tales/antimemetics/${slug}.html`]
  if (!me || me.file || !get) return import('../lost').then((m) => m.lostView())
  const text = await get()
  setHere(T.here)
  const root = document.createElement('div')
  root.className = 'sp tad'
  let ends: (() => void)[] = []
  let offLang = () => {}
  let rows: HTMLElement[] = []

  /** The paragraph at the top of the window, and how much of it has gone by. */
  const spot = (): [number, number] => {
    if (!rows.length || rows[0].getBoundingClientRect().top >= TOP) return [0, 0]
    let a = 0, b = rows.length - 1
    while (a < b) {
      const m = (a + b) >> 1
      if (rows[m].getBoundingClientRect().bottom > TOP) b = m
      else a = m + 1
    }
    const r = rows[a].getBoundingClientRect()
    return [a, Math.round(Math.max(0, Math.min(0.99, (TOP - r.top) / (r.height || 1))) * 100) / 100]
  }
  const to = ([i, f]: [number, number]) => {
    const e = rows[Math.min(i, rows.length - 1)]
    if (!e) return
    const r = e.getBoundingClientRect()
    window.scrollTo({ top: scrollY + r.top + r.height * f - TOP, behavior: 'instant' })
  }
  /** Again when the letters of the story arrive and change every height, unless the reader has already moved. */
  let hand = false
  const onHand = () => { hand = true }
  const HANDS = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
  const settle = (p: [number, number]) => {
    to(p)
    hand = false
    HANDS.forEach((k) => addEventListener(k, onHand, { passive: true, once: true }))
    const again = () => { if (root.isConnected && !hand) to(p) }
    void Promise.all(["400 20px 'EB Garamond'", "800 40px 'Sofia Sans'"].map((f) => document.fonts?.load(f))).then(() => document.fonts?.ready).then(() => { again(); requestAnimationFrame(again) }, () => {})
  }
  const back = lineBack(root, `tale-${slug}`, () => ({ spot: spot() }))

  // ---- where the reader stopped. A line further on than this one is not thrown away until the reader passes it.
  let far: [number, number] | null = null
  let moved = false
  let wait = 0
  const keep = () => {
    clearTimeout(wait)
    wait = 0
    if (!moved || !rows.length) return
    const at = spot(), p = place()
    if (far && at[0] < far[0]) return
    far = null
    root.querySelector('.tad-line')?.remove()
    const ended = rows.at(-1)!.getBoundingClientRect().bottom < innerHeight
    const done = new Set(p.done ?? [])
    if (ended) done.add(slug)
    setNote(NOTE, { ...p, last: slug, at: { ...p.at, [slug]: ended ? [0, 0] : at }, done: [...done] })
  }
  /** A link leaves at once: what the timer had not written yet is written first. */
  const onLeave = (e: Event) => { if (wait && (e.target as HTMLElement).closest('a[href]')) keep() }
  const onScroll = () => { moved = true; if (!wait) wait = window.setTimeout(keep, 900) }

  const way = (s: Stop | undefined, L: Lang, on: boolean) => s ? `<a class="tad-${on ? 'nx' : 'pv'}" href="${s.href}" rel="${on ? 'next' : 'prev'}"><small>${put(T[on ? 'next' : 'prev'][L], { n: s.n })}</small><b${s.file ? '' : ' lang="en"'}>${esc(s.title)}</b>${s.file ? `<span>${T.file[L]}</span>` : ''}</a>` : ''
  const out = (href: string, t: string, rel = '') => `<a href="${href}" target="_blank" rel="noopener noreferrer${rel}">${t}${newTab()}</a>`
  const build = () => {
    const L = getLang(), next = STOPS[me.n], prev = STOPS[me.n - 2]
    root.innerHTML = `
      <a class="skip" href="#main" data-i18n="common.skip"></a>
      <header class="sp-top"><div class="sp-l"><a class="sp-back" href="${HOME}">${icons.back}<span>${T.back[L]}</span></a></div><div class="sp-ctl">${finder()}${controls()}</div></header>
      <main id="main" tabindex="-1">
        <header class="tad-h"><div>
          <p class="tad-no">${put(T.part[L], { n: me.n, k: STOPS.length, h: HOME, s: SERIES })}</p>
          <h1 lang="en">${esc(me.title)}</h1>
          <p class="tad-by">${T.by[L]}. ${put(T.mins[L], { m: minsOf(me) })}.</p>
          <p class="tad-has">${T.has[L].replace('{x}', () => me.has[L])}</p>
          ${L === 'pt-BR' ? `<p class="tad-pt">${T.only[L]} ${me.pt ? out(`https://scp-pt-br.wikidot.com/${slug}`, put(T.pt[L], { t: esc(me.pt) })) : T.none[L]}</p>` : ''}
        </div></header>
        <div class="tad-p">
          <article class="tad-t" data-story lang="en" aria-label="${esc(me.title)}">${text}</article>
          <nav class="tad-way" aria-label="${SERIES}">${next ? way(next, L, true) : `<p class="tad-end">${T.end[L]} <a href="${HOME}">${T.all[L]}</a></p>`}${way(prev, L, false)}</nav>
          <footer class="tad-cr"><p>${T.credit[L].replace('{t}', () => esc(me.title)).replace('{w}', '<a href="https://scp-wiki.wikidot.com/" target="_blank" rel="noopener noreferrer">SCP Wiki</a>').replace('{l}', out('https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 3.0', ' license'))}</p>
            <p>${out(wikiOf(slug), `${T.orig[L]}${icons.external}`)}</p><p>${T.kept[L]}</p></footer>
        </div>
      </main>`
    applyI18n(root)
    const story = root.querySelector<HTMLElement>('[data-story]')!
    // a file of the wiki opens on our page, when we have one
    story.querySelectorAll<HTMLAnchorElement>('a[data-scp]').forEach((a) => {
      const own = hrefOf(a.dataset.scp!)
      if (!own.startsWith('/scp/')) return
      a.setAttribute('href', own)
      a.removeAttribute('target')
      a.removeAttribute('rel')
    })
    rows = [...story.children] as HTMLElement[]
    ends.push(bindTopbar(root))
    if (far) {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'tad-line'
      b.textContent = T.line[L]
      b.addEventListener('click', () => { const p = far!; far = null; b.remove(); settle(p); document.getElementById('main')?.focus({ preventScroll: true }) })
      root.querySelector('.tad-h > div')!.append(b)
    }
  }
  const stop = () => { ends.forEach((f) => f()); ends = [] }
  const onClick = (e: Event) => {
    if (!(e.target as HTMLElement).closest('.skip')) return
    e.preventDefault()
    root.querySelector<HTMLElement>('#main')?.focus()
  }
  // the original comes first for a search engine, also when the page was reached from inside the site
  const heads: Element[] = []
  const canon = (on: boolean) => {
    document.querySelectorAll<HTMLLinkElement>('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((l) => { if (on && !l.href.includes('wikidot')) heads.push(l); l.remove() })
    if (!on) return document.head.append(...heads.splice(0))
    const l = document.createElement('link')
    l.rel = 'canonical'
    l.href = wikiOf(slug)
    document.head.append(l)
  }
  return {
    el: root,
    title: () => `${me.title}, ${T.by[getLang()]} · SCPVerse`,
    line: () => (getLang() === 'en' ? `Part ${me.n} of ${STOPS.length} of “${SERIES}”, by qntm, in full` : `Parte ${me.n} de ${STOPS.length} de “${SERIES}”, de qntm, inteira, em inglês`) + '.',
    mount() {
      const p = place(), old = p.at?.[slug], again = back.rewritten()
      const want = back.was?.spot ?? (tab.get(GO) === slug ? old : undefined)
      tab.del(GO)
      if (!want && !again && old && old[0] > 2) far = old
      setNote(NOTE, { ...p, last: slug, open: [...new Set([...(p.open ?? []), slug])] })
      root.addEventListener('click', onClick)
      root.addEventListener('click', onLeave, true)
      canon(true)
      setScene(null)
      build()
      if (want && !again) settle(want)
      back.start()
      addEventListener('scroll', onScroll, { passive: true })
      addEventListener('pagehide', keep)
      offLang = onLang(() => {
        const at = spot()
        stop()
        build()
        if (scrollY > 40) to(at)
        root.querySelector<HTMLElement>(`.lang-b[data-lang="${getLang()}"]`)?.focus({ preventScroll: true })
      })
    },
    unmount() {
      removeEventListener('scroll', onScroll)
      removeEventListener('pagehide', keep)
      HANDS.forEach((k) => removeEventListener(k, onHand))
      clearTimeout(wait)
      back.stop()
      offLang()
      stop()
      canon(false)
      root.removeEventListener('click', onClick)
      root.removeEventListener('click', onLeave, true)
    },
  }
}
