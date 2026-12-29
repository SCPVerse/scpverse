// SCP-6000 to read: the forest turns into a library around the words, and one of the trees tells it. At the top the text squeezes between
// crooked trunks and has a ragged edge; as the trunks become posts it comes straight, and every piece of story ends up standing on a shelf.
// What happened far away arrives in writing, on the leaves of the tree. The words are in r6000-text.ts, with the number of every fact.
// Kept for the end: the grey book, Tilda inside, what the Library does with stories. The class stays after the end: it gives the way away.
import './r6000.css'
import type { Lang } from '../../i18n'
import { readPage } from '../../ui/read-page'
import { esc, type Text } from '../../ui/scp-page'
import { art, tear } from './r6000-art'
import { FIRST, NOTE, OPEN, STORY, WHO, type Line, type Piece } from './r6000-text'
import { grow } from './r6000-wood'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
// the build reads `name` as plain text in the field itself, so the heading has its own copy
const TITLE = x('The Serpent, the Moose, and the Wanderer’s Library', 'A Serpente, a Moose e a Biblioteca do Viajante')

function line(t: Line, L: Lang): string {
  if (Array.isArray(t)) {
    const [who, ...said] = t
    return said.map((q, i) => `<p class="g-d is-${who}">${i ? '' : `<b>${esc(WHO[who][L])}:</b> `}${esc(q[L])}</p>`).join('')
  }
  return 'v' in t ? `<p class="g-v">${esc(t.v[L])}</p>` : `<p>${esc(t[L])}</p>`
}
/** The veins of the leaf of the radio: rivers, and the spot. */
const MAP = `<svg class="g-map" viewBox="0 0 640 150" aria-hidden="true" focusable="false"><g fill="none" stroke="#5c7a45" stroke-width="3" stroke-linecap="round"><path stroke-width="6" d="M12 92C110 60 190 112 300 80S500 58 628 84"/><path d="M96 74C110 40 150 30 168 10M196 92C220 122 216 134 236 146M300 80C318 48 366 42 380 12M410 72C440 100 436 122 470 142M500 70C520 44 560 40 574 16M140 82C120 112 96 118 88 142M340 76C352 104 340 122 356 144"/></g><circle cx="410" cy="72" r="19" fill="none" stroke="#a3321f" stroke-width="4"/><circle cx="410" cy="72" r="6" fill="#a3321f"/></svg>`

function piece(q: Piece, L: Lang, i: number, u: number, rows: number): string {
  if (q.k === 'row') return `<div class="g-row" data-board="${rows ? 'named' : 'blank'}" aria-hidden="true"></div>`
  const said = q.t.map((t) => line(t, L)).join('')
  if (q.k === 'sky') return `<section class="g-sky">${said}</section>`
  if (q.k === 'leaf') return `<section class="g-got" data-board="text"><div class="g-say g-top"><i class="g-cut is-l"></i><i class="g-cut is-r"></i><p>${esc(q.top[L])}</p></div><div class="g-leaf${i % 2 ? ' is-odd' : ''}${q.t.some(Array.isArray) ? ' is-talk' : ''}" style="--u:${u.toFixed(2)}"><i aria-hidden="true"></i>${said}${q.map ? MAP : ''}</div></section>`
  const pic = q.art ? art(q.art, L) : '', words = `<div class="g-say${q.big ? ' is-big' : ''}"><i class="g-cut is-l"></i><i class="g-cut is-r"></i>${said}</div>`
  return `<section class="g-part" data-board="text">${q.after ? words + pic : pic + words}</section>`
}

export const view = () => readPage({
  id: '6000',
  name: x('The Serpent, the Moose, and the Wanderer’s Library', 'A Serpente, a Moose e a Biblioteca do Viajante'),
  hook: x('A tear in the air of the Amazon leads to a library, and everything around it is turning into one. A tree tells the story.', 'Um rasgo no ar da Amazônia dá numa biblioteca, e tudo em volta está virando uma. Quem conta é uma árvore.'),
  author: 'ROUNDERHOUSE',
  acs: {
    contain: 'apollyon', origin: 'ours',
    why: {
      disrupt: x('It began in one stretch of the Amazon, already covers more than half of the Earth and does not stop.', 'Começou num trecho da Amazônia, já cobre mais da metade da Terra e não para.'),
      risk: x('Plants, animals and ground become part of the Library. Whoever tries to stop it is attacked.', 'Plantas, bichos e chão viram parte da Biblioteca. Quem tenta impedir é atacado.'),
    },
  },
  ours: x('The tree that speaks, what it feels, what arrives written on its leaves and the grey book coming out of it are SCPVerse creations. The talks and the letter are in the original, longer.', 'A árvore que fala, o que ela sente, o que chega escrito nas folhas e o livro cinza sair dela são criação do SCPVerse. As conversas e a carta estão no original, mais compridas.'),
  left: [
    x('Harsher scenes: twelve dead people in robes around the circle, the librarians’ attack in full and armed men after the girl.', 'Cenas mais duras: doze pessoas de túnica mortas em volta do círculo, o ataque dos bibliotecários inteiro e homens armados atrás da menina.'),
    x('The votes of the council, name by name, and the list of what was tried.', 'As votações do conselho, voto por voto, e a lista do que foi tentado.'),
    x('Posts and newspaper covers from when the world found out, and the closing of the Amazon basin.', 'Mensagens e capas de jornal de quando o mundo descobriu, e o isolamento da bacia do Amazonas.'),
  ],
  kin: [
    { id: '4001', name: x('Alexandria Eternal', 'Alexandria Eterna'), why: x('Another library with no end, where the life of every person is being written.', 'Outra biblioteca sem fim, em que a vida de cada pessoa vai sendo escrita.') },
    { id: '5000', name: x('Why?', 'Por Quê?'), why: x('Another end of the world that only reached us as a record.', 'Outro fim do mundo que só chegou até nós como registro.') },
    { id: '140', name: x('An Incomplete Chronicle', 'Um Registro Incompleto'), why: x('A book that keeps growing, and changes the world as it does.', 'Um livro que não para de crescer e muda o mundo com isso.') },
  ],
  next: { id: '2602', name: x('Exbibliothetic', 'Ex-biblioteca'), why: x('I became a library. That one used to be one.', 'Eu virei biblioteca. Aquela já foi uma.') },
  body: (L, p) => {
    let rows = 0
    const n = STORY.length
    return `<div class="g-wild">${tear()}<svg class="g-wood" aria-hidden="true" focusable="false"></svg><div class="g-fall" aria-hidden="true">${'<i></i>'.repeat(6)}</div>
      <div class="g-col">
        <header class="g-part g-head" data-board="text"><p class="g-no">SCP-6000</p><h1>${esc(TITLE[L])}</h1><div class="g-say"><i class="g-cut is-l"></i><i class="g-cut is-r"></i><p class="g-open">${esc(OPEN[L])}</p><p>${esc(FIRST[L])}</p></div></header>
        ${STORY.map((q, i) => piece(q, L, i, Math.min(1, (i / n) * 1.45), q.k === 'row' ? rows++ : 0)).join('')}
        <div class="g-row is-hole" data-board="hole" aria-hidden="true"></div>
        <footer class="g-end">
          <div class="g-box g-note" data-board="text">${NOTE.map((t) => `<p>${esc(t[L])}</p>`).join('')}</div>
          <div class="g-box" data-board="text">${p.bar}</div>
          <div class="g-box" data-board="text">${p.left}</div>
          <div class="g-box g-cred" data-board="text"><p>${p.credit}</p><p>${p.ours}</p><p class="g-li">${p.source}${p.licence}</p></div>
          <div class="g-box g-next" data-board="text">${p.next}</div>
        </footer>
      </div></div>`
  },
  mount(ctx) {
    const story = ctx.root.querySelector<HTMLElement>('.g-wild')!, svg = story.querySelector<SVGSVGElement>('.g-wood')!
    // what matters is the height the drawing was made for: a line may still move after it, when letters arrive or the edge settles
    let left = 0
    const off = () => svg.getAttribute('width') !== String(story.clientWidth) || svg.getAttribute('height') !== String(story.offsetHeight)
    const draw = () => {
      left = 6
      do grow(story, svg)
      while (off() && --left)
    }
    draw()
    const seen = new ResizeObserver(() => off() && draw())
    seen.observe(story)
    let on = true
    void document.fonts.ready.then(() => on && draw())
    ctx.onEnd(() => {
      on = false
      seen.disconnect()
    })
  },
})
