// SCP-3812 to read: who is higher on the page has the say. B types the story, in small letters, and Sam answers from below. In 1999
// they change places, and from then on the drawing under Sam is the way Sam says it is, whatever B typed under that. Each stretch is
// a floor: sky, ground, and what is written under the ground. Nothing on the page says so.
// Not before their place: that the world ends and is given back, and that he is quiet now.
import './r3812.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import * as scenes from './r3812-scenes'
import { AFTER, BEFORE, DEAD, FOOT, LINE, OVER, ROOM, STAR, TALK, TOP, TURN, UP, WHO, type Said } from './r3812-text'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const view = () => readPage({
  id: '3812',
  name: x('A Voice Behind Me', 'Uma Voz Atrás de Mim'),
  hook: x('A man taken for dead who climbed out of his own story, and keeps climbing. The one who wrote him tells it, and he answers.', 'Um homem dado por morto que saiu da própria história e continua subindo. Quem o escreveu conta o que houve, e ele responde.'),
  author: 'djkaktus',
  acs: { clear: 5, contain: 'keter', disrupt: 'ekhi', risk: 'danger', origin: 'file' },
  ours: x('The talk between B and Sam is ours, up to the star. In the file, B sends a single message and says only that everything was tried: the cell, the hole, the rods and the point have no owner there. The words of the last talk are ours too, and follow the one in the file. The drawings are SCPVerse creations.', 'A conversa entre B e Sam, até a estrela, é invenção nossa. Na ficha, B manda uma única mensagem e só diz que tentou de tudo: a cela, o buraco, as barras e o ponto não têm dono ali. As palavras da conversa final também são nossas, e seguem a da ficha. Os desenhos são criação do SCPVerse.'),
  left: [
    x('The long report by Dr. Yamamara, with three possible reasons why no instrument picks him up.', 'O relatório comprido de Yamamara, com três razões possíveis para nenhum aparelho o detectar.'),
    x('More dates in the list of changes, among them a test and an attempt to hold him, both ending in explosions.', 'Mais datas na lista de mudanças, entre elas um teste e uma tentativa de prendê-lo, que terminaram em explosão.'),
    x('56 staff files, broken. Nobody knows whether they belonged to anyone who had worked there.', '56 arquivos de funcionários, quebrados. Nem se sabe se eram de gente que trabalhou lá.'),
    x('Photographs, and an essay by Dr. Scranton on whether gods could exist.', 'Fotografias, e um ensaio do Dr. Scranton sobre a possibilidade de existirem deuses.'),
  ],
  kin: [
    { id: '2000', name: x('Deus Ex Machina', 'Deus Ex Machina'), why: x('The machine that remakes humanity. It was switched on after he erased those governments, and he damaged it.', 'A máquina que refaz a humanidade. Foi ligada depois que ele apagou aqueles governos, e ele a danificou.') },
    { id: '3309', name: x('Where We Go When We Fade, Fade Away', 'Para Onde Vamos Quando Sumimos'), why: x('Another place where being written badly can make you disappear.', 'Outro lugar em que ser mal escrito pode fazer você sumir.') },
  ],
  next: { id: '2719', name: x('Inside', 'Dentro'), why: x('Something hard to name. It was lying in a crater he left behind.', 'Uma coisa difícil de nomear. Estava numa cratera que ele deixou.') },
  body: (L, p) => {
    const line = ([f, k]: Said, cls: string, who = '') => `<p class="${cls}" data-f="${f}">${who && `<b>${who}</b> `}${esc(k[L])}</p>`
    const typed = (b: readonly Said[], who = '') => b.map((s, i) => line(s, 'k-b', i ? '' : who)).join('')
    /** The one above, the ground, the one below. */
    const floor = (id: string, over: string, scene: string, under: string) => `<section class="k-floor is-${id}"><div class="k-over">${over}</div>${scene}${under && `<div class="k-under">${under}</div>`}</section>`
    const draw = (n?: string) => n && n !== 'erased' ? (scenes as unknown as Record<string, () => string>)[n]() : ''
    const talk = (list: typeof TALK | typeof TOP, cls: string) => list.map(([v, f, k]) => `<p class="k-sam ${cls}" data-v="${v}" data-f="${f}">${esc(k[L])}</p>`).join('')
    return `<div class="k-all">
      <section class="k-floor is-open"><div class="k-over"><h1>${esc(x('A Voice Behind Me', 'Uma Voz Atrás de Mim')[L])} <span>SCP-3812</span></h1></div>${scenes.grave()}
        <div class="k-under">${line(DEAD[0], 'k-b is-first')}${line(DEAD[1], 'k-b is-first')}${typed(WHO)}<p class="k-b is-sign">B</p></div>
        <div class="k-low">${line(UP, 'k-sam', 'Sam:')}</div></section>
      ${BEFORE.map((f) => floor(f.id, typed(f.b), draw(f.scene), line(f.sam!, 'k-sam'))).join('')}
      ${ROOM.map((r, i) => floor(`room is-r${i}`, line(r.b!, 'k-b'), '', line(r.sam!, 'k-sam'))).join('')}
      ${TURN.map((r, i) => floor(`turn is-t${i}`, line(r.sam, 'k-sam', i ? '' : 'Sam:'), '', r.b ? line(r.b, 'k-b', i ? '' : 'B:') : '')).join('')}
      ${OVER.map((f) => floor(f.id, line(f.sam!, 'k-sam'), f.id === 'tower' ? scenes.tower() : f.id === 'sorry' ? scenes.pacific() : draw(f.scene), (f.id === 'erased' ? `${typed(f.b.slice(0, 1))}${line(f.b[1], 'k-b')}${scenes.erased()}<p class="k-b is-line">${esc(LINE[L])}</p>` : typed(f.b)))).join('')}
      <section class="k-floor is-star">${scenes.star()}<div class="k-under">${typed(STAR)}</div></section>
      <section class="k-inside"><div class="k-lead"></div>${talk(TALK, '')}<div class="k-pause"></div>${talk(TOP, 'is-high')}<div class="k-lead"></div>${line(FOOT, 'k-b is-foot')}</section>
      <section class="k-floor is-after"><div class="k-over"></div>${scenes.calm()}<div class="k-under">${typed(AFTER.slice(0, 2))}<div class="k-empty"></div>${typed(AFTER.slice(2))}</div></section>
      <footer class="k-end"><div class="k-bar">${p.bar}</div>${p.left}<div class="k-cred"><p>${p.credit}</p><p>${p.ours}</p><p class="k-li">${p.source}${p.licence}</p></div>${p.next}</footer>
    </div>`
  },
  mount: ({ root, onEnd, later }) => {
    // the bar at the top takes the light of the floor being read
    const lit = () => {
      const at = [...root.querySelectorAll<HTMLElement>('.k-floor, .k-inside, .k-end')].find((e) => e.getBoundingClientRect().bottom > 60)
      root.classList.toggle('is-night', !!at && !/is-(open|desert)|k-inside/.test(at.className))
    }
    later(60, lit)
    addEventListener('scroll', lit, { passive: true })
    onEnd(() => removeEventListener('scroll', lit))
  },
  scene: () => {
    const sea = loop('mar', 0.09)
    return { nodes: [], end: () => sea.stop(1.2) }
  },
})
