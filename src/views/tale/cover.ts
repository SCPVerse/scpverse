// /tale/antimemetics: the cover of "There Is No Antimemetics Division", by qntm. The shelf (shelf.ts) is a picture, and a second way
// in for a mouse; the list under it is the way for everybody. The titles come with no summary, only what is hard to read in each one.
import './tale-cover.css'
import { HOME, minsOf, NOTE, PARTS, SERIES, STOPS, stopOf, wikiOf, type Place, type Stop } from '../../data/tale-antimemetics'
import { getMine, getNote, setNote, tab } from '../../store'
import type { View } from '../../router'
import { icons } from '../../ui/icons'
import { setHere } from '../../ui/here'
import { put, room, tr as x } from '../../ui/room'
import { esc, newTab } from '../../ui/scp-page'
import { shelf } from './shelf'
import { GO } from './index'

const T = {
  lead: x('Sixteen stories by qntm about a team at work on things that nobody can remember. They are here whole, in English, as they are on the SCP Wiki. Three files go with them.', 'Dezesseis contos de qntm sobre uma equipe que cuida de coisas de que ninguém consegue se lembrar. Estão aqui inteiros, em inglês, como na SCP Wiki. Três fichas vão junto.'),
  pt: x('', 'A wiki brasileira traduziu os cinco primeiros: {a}.'),
  start: x('Start with part 1, the file of SCP-055', 'Começar pela parte 1, a ficha do SCP-055'), first: x('Go to the first story', 'Ir para o primeiro conto'),
  go: x('Continue from here: part {n}, {t}', 'Continuar daqui: parte {n}, {t}'), again: x('Read again from part 1', 'Ler de novo, da parte 1'),
  order: x('Read them in order. SCP-3125 is part 8, near the middle, and the stories after it take for granted that you have read it. Out of order, they give surprises away.', 'Leia na ordem. A SCP-3125 é a parte 8, perto do meio, e os contos depois dela contam com isso. Fora da ordem, eles entregam surpresas.'),
  shelf: x('Nobody wrote on the folders. Each one gets its name when you open that part.', 'Ninguém escreveu nas pastas. Cada uma ganha o nome quando você abre aquela parte.'),
  list: x('The nineteen parts', 'As dezenove partes'),
  mins: x('{m} min', '{m} min'), file: x('A file, on its own page', 'Uma ficha, na página dela'), has: x('Content: {x}.', 'Conteúdo: {x}.'),
  here: x('You stopped here', 'Você parou aqui'), done: x('Read', 'Lido'), open: x('Opened', 'Aberto'),
  forget: x('Forget where I stopped', 'Esquecer onde parei'), forgot: x('Forgotten. The folders are blank again.', 'Esquecido. As pastas estão em branco de novo.'),
  kept: x('What you opened and where you stopped is kept in this browser only.', 'O que você abriu e onde parou fica só neste navegador.'),
  credit: x('The stories are by qntm, and so are SCP-2256 and SCP-3125. SCP-055 is by qntm and CptBellman. All of it comes from the {w}, under {l}. The text is untouched; only the look is ours. The order is the one of {h}.', 'Os contos são de qntm, assim como a SCP-2256 e a SCP-3125. A SCP-055 é de qntm e CptBellman. Tudo vem da {w}, sob {l}. O texto está intocado; só a aparência é nossa. A ordem é a da {h}.'),
  hub: x('the page of the series on the wiki', 'página da série na wiki'),
  help: x('Pick a part from the list and read. The order goes from top to bottom.', 'Escolha uma parte na lista e leia. A ordem vai de cima para baixo.'),
}
/** What had its colour the last time the shelf was drawn, in this visit. */
let known: string[] | null = null
const out = (href: string, t: string, rel = '') => `<a href="${href}" target="_blank" rel="noopener noreferrer${rel}">${t}${newTab()}</a>`

export function taleCover(): View {
  setHere(T.help)
  return room('tac', x(SERIES, SERIES), (main, L, end) => {
    const draw = (said = '') => {
      const p = getNote<Place>(NOTE, {}), seen = getMine().seen
      const opened = (s: Stop) => (s.file ? !!seen[s.id] : !!p.open?.includes(s.id))
      // the part where the reader stopped; when it was read to the end, the next one that was not opened yet as a file
      const last = p.last ? stopOf(p.last) : undefined
      let now = last
      if (now && p.done?.includes(now.id)) now = STOPS[now.n]
      while (now?.file && seen[now.id]) now = STOPS[now.n]
      const began = !!p.last, over = began && !now
      const next = now ?? STOPS[0]
      const main1 = !began || over ? `<a class="tac-go" href="${STOPS[0].href}">${over ? T.again[L] : T.start[L]}${icons.arrow}</a>` : `<a class="tac-go" href="${next.href}"${next === last ? ' data-line' : ''}><span>${put(T.go[L], { n: next.n, t: '' }).replace(/, $/, ',')} <b${next.file ? '' : ' lang="en"'}>${esc(next.title)}</b></span>${icons.arrow}</a>`
      let i = 0
      const line = (s: Stop) => {
        const mark = !s.file && s === last && !p.done?.includes(s.id) ? T.here[L] : p.done?.includes(s.id) ? T.done[L] : opened(s) ? T.open[L] : ''
        return `<li><a href="${s.href}"${s === last && !s.file ? ' data-line' : ''}${s === next && began ? ' class="is-now"' : ''}><i>${s.n}</i><span class="tac-t"><b${s.file ? '' : ' lang="en"'}>${esc(s.title)}</b>${mark ? `<em>${mark}</em>` : ''}</span><span class="tac-w">${s.file ? T.file[L] : `${put(T.mins[L], { m: minsOf(s) })}. ${put(T.has[L], { x: s.has[L] })}`}</span></a></li>`
      }
      main.innerHTML = `<section class="tac-top"><div class="tac-h"><h1 lang="en">${SERIES}</h1><p class="tac-le">${T.lead[L]}</p>${L === 'pt-BR' ? `<p>${put(T.pt[L], { a: out('https://scp-pt-br.wikidot.com/antimemetics-division-hub', 'Não há uma Divisão Antimemética') })}</p>` : ''}
          <p class="tac-a">${main1}${began ? `<button type="button" class="tac-no">${T.forget[L]}</button>` : `<a class="tac-no" href="${STOPS[1].href}">${T.first[L]}</a>`}</p><p class="tac-say" role="status">${said}</p></div>
          <div class="tac-s">${shelf(STOPS.map((s) => ({ stop: s, open: opened(s), now: s === next, dye: !!known && !s.file && opened(s) && !known.includes(s.id) })))}</div></section>
        <section class="tac-l1"><div><h2>${T.list[L]}</h2><p class="tac-or">${T.order[L]}</p>
          ${PARTS.map((k) => { const l = STOPS.slice(i, (i += k.k)); return `<h3${k.name.en === k.name['pt-BR'] ? ' lang="en"' : ''}>${k.name[L]}</h3><ol start="${l[0].n}">${l.map(line).join('')}</ol>` }).join('')}
          <footer><p>${T.shelf[L]} ${T.kept[L]}</p><p>${T.credit[L].replace('{w}', () => out('https://scp-wiki.wikidot.com/', 'SCP Wiki')).replace('{l}', () => out('https://creativecommons.org/licenses/by-sa/3.0/', 'CC BY-SA 3.0', ' license')).replace('{h}', () => out(wikiOf('antimemetics-division-hub'), T.hub[L]))}</p></footer></div></section>`
      known = p.open ?? []
      main.querySelector('button.tac-no')?.addEventListener('click', () => {
        setNote(NOTE, {})
        draw(T.forgot[L])
        main.querySelector<HTMLElement>('.tac-go')?.focus({ preventScroll: true })
      })
    }
    // "continue" goes to the line; a title picked from the list opens at the top, unless it is the one left halfway
    const go = (e: Event) => { const a = (e.target as Element).closest?.('a[data-line]'); if (a) tab.set(GO, a.getAttribute('href')!.slice(HOME.length + 1)) }
    main.addEventListener('click', go, true)
    end(() => main.removeEventListener('click', go, true))
    draw()
  })
}
