// SCP-8000 to read: the page runs down the body of the seal, who talks to Mr. Paul and to nobody else. Her head is in a stamp at
// the top, her neck comes out of the rim, and the body goes past every memory until it leaves by the side of the sky, still thick.
// Nobody sees the tail. Not before their place: the crater, the way back, the search in one universe, her name.
import './style.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { badge, burnt, chairs, cloth, cloud, crumpled, desk, disc, face, jones, pass, rip, sand } from './art'
import { swim } from './body'
import { BOOK, DARK, HEAD, LOOPS, NUMBERS, PAPER, SEEKER, type Line } from './text'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const view = () => readPage({
  id: '8000',
  name: x('The Seal of Approval', 'O Selo Focal de Aprovação'),
  hook: x('A flying seal, as long as a street, that talks and knows what comes next. It asks one man for a day of his time, and tells him what it saw in his life.', 'Uma foca voadora, comprida como uma rua, que fala e sabe o que vem depois. Ela pede um dia a um homem e conta o que viu na vida dele.'),
  author: 'PlaguePJP',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('It turns up where it likes, goes through walls and opens doors in the air. Nobody has locked it up.', 'Ela aparece onde quer, atravessa paredes e abre passagens no ar. Ninguém a prendeu.'),
      risk: x('It talks, shows people their own memories and puts them back in the same minute. In the file it harms no one.', 'Ela conversa, mostra lembranças e devolve a pessoa ao mesmo minuto. Na ficha, não feriu ninguém.'),
    },
  },
  ours: x('In the file, nobody tells the story: it comes in recordings and scenes. Here the seal tells it, in words that are ours, and its body is the way down the page. The seal reading the new book is ours too. The drawings are SCPVerse creations.', 'Na ficha, a história não tem quem a conte: vem em gravações e cenas. Aqui é a foca que conta, com palavras nossas, e o corpo dela é o caminho da página. Ela ler o livro novo e os desenhos também são invenção nossa.'),
  left: [
    x('The whole conversations, with many more jokes, and a colleague who is a gumball machine and works in accounts.', 'As conversas inteiras, com muito mais piadas, e uma colega que é máquina de chicletes e trabalha no financeiro.'),
    x('The meeting with the chiefs, one of whom is a photocopier that talks.', 'A reunião com os chefes, em que um deles é uma fotocopiadora que fala.'),
    x('Other things the machine found, some of them much nastier than a cowboy.', 'Outros achados da máquina, alguns bem mais desagradáveis que um caubói.'),
    x('More memories: a father who scouted football players, five changes of course at college, a dull day with a toaster.', 'Mais lembranças: um pai que procurava jogadores de futebol americano, cinco trocas de curso na faculdade, um dia chato com uma torradeira.'),
  ],
  kin: [
    { id: '4001', name: x('Alexandria Eternal', 'Alexandria Eterna'), why: x('Another library with everybody’s life in it, under the city the seal says it borrowed its own from.', 'Outra biblioteca com a vida de todos, sob a cidade de onde a foca diz ter pegado a dela.') },
    { id: '6000', name: x('The Serpent, the Moose, and the Wanderer’s Library', 'A Serpente, a Moose e a Biblioteca do Viajante'), why: x('The endless library that Paul had already visited. The seal says the idea was its own.', 'A biblioteca sem fim onde Paul já esteve. A foca diz que a ideia foi dela.') },
    // written here so that the string of the cork board, which says "the same doctor" without a name, is not added below
    { id: '2935', name: x('O, Death', 'O, Death'), why: x('Jeremiah Cimmerian, Paul’s friend from Ethics, is in that file too. In 2935, on another Earth, he is dead.', 'Jeremiah Cimmerian, o amigo de Paul na Ética, também está naquela ficha. Na 2935, em outra Terra, ele está morto.') },
  ],
  next: { id: '7999', name: x('Meet Me in the Stars', 'Me Encontre nas Estrelas'), why: x('Daniel Asheworth, one of the colleagues in that circle, helps to answer a message from very far away.', 'Daniel Asheworth, um dos colegas daquela roda, ajuda a responder um recado que vem de muito longe.') },
  body: (L, p) => {
    const say = ([f, k]: Line, cls = '') => `<p${cls && ` class="${cls}"`} data-f="${f}">${esc(k[L])}</p>`
    /** A stretch of her: which side she is on, how dark it is, how many lights hang there. */
    const by = (side: string, cls: string, dim: number, motes: number, ...inner: string[]) => `<section class="s-by is-${side} is-${cls}" data-side="${side}" data-dim="${dim}" data-motes="${motes}"><div class="s-col">${inner.join('')}</div></section>`
    const gap = (cls: string, h: number, inner = '') => `<div class="s-gap is-${cls}" style="--h:${h}" data-motes="${/dark|out|sky|day/.test(cls) ? 0 : 16}">${inner}</div>`
    const num = (i: number) => `<p class="s-num is-n${i}" data-f="${[58, 59, 68, 70][i]}">${Number(NUMBERS[i]).toLocaleString(L)}${i ? '' : ` <small>${L === 'en' ? 'universes' : 'universos'}</small>`}</p>`
    const name = x('The Seal of Approval', 'O Selo Focal de Aprovação')[L]
    return `<div class="s-sea"><div class="s-motes" aria-hidden="true"></div>
      <section class="s-first" data-dim="0" data-motes="10">${disc()}<h1 aria-label="${name}, SCP-8000">${face(name, 'SCP-8000')}</h1>${say(HEAD.slither, 's-slither')}${say(HEAD.what, 's-what')}</section>
      <svg class="s-body" aria-hidden="true" focusable="false" preserveAspectRatio="none"></svg>
      ${gap('wood', 1)}
      ${by('r', 'wood', 0, 12, say(HEAD.met), say(HEAD.report), say(HEAD.deal), say(HEAD.bite), rip())}
      ${gap('wood', 1.05)}
      ${by('l', 'wood', 0, 46, say(LOOPS.library), say(LOOPS.fail))}
      ${gap('wood', 0.9)}
      ${by('r', 'wood', 0, 20, say(LOOPS.bored), chairs(), say(LOOPS.circle))}
      ${gap('to-boy', 1.1)}
      ${by('l', 'boy', 0, 10, say(LOOPS.hero), crumpled())}
      ${gap('from-boy', 1)}
      ${by('r', 'wood', 0, 12, say(LOOPS.rule, 's-big'), say(LOOPS.no), '<p class="s-1520" data-f="45">1520</p>', say(LOOPS.score), say(LOOPS.mark))}
      ${gap('to-gym', 0.9)}
      ${by('l', 'gym', 0, 6, pass(), say(LOOPS.ball), say(LOOPS.name), say(LOOPS.wallace, 's-big'))}
      ${gap('from-gym', 1.2)}
      ${by('r', 'wood', 0.12, 9, say(LOOPS.post))}
      ${gap('to-iron', 0.95)}
      ${by('l', 'iron', 0.2, 4, say(SEEKER.built), num(0), say(SEEKER.one), num(1), say(SEEKER.raise), num(2), jones(), say(SEEKER.jones), num(3), say(SEEKER.table))}
      ${gap('to-dark', 1.25)}
      ${by('r', 'dark', 0.58, 0, say(DARK.notyet), say(DARK.button), say(DARK.book), burnt())}
      ${gap('dark', 1.07)}
      ${by('l', 'dark', 0.72, 0, say(DARK.two, 's-big'), say(DARK.crater), `<div class="s-finds">${cloth()}${say(DARK.cloth)}${desk()}${say(DARK.desk)}${badge()}${say(DARK.badge)}</div>`)}
      ${gap('dark', 1.05)}
      ${by('r', 'dark', 0.64, 0, say(DARK.stopped), say(DARK.alone), say(DARK.kid), sand(), say(DARK.sand))}
      ${gap('dark', 0.9)}
      ${by('l', 'dark', 0.6, 0, say(DARK.back), say(DARK.ask1, 's-big'), say(DARK.fall), say(DARK.ask2, 's-big'), say(DARK.enough), say(DARK.ask3, 's-big'), say(DARK.yes, 's-big is-yes'))}
      ${gap('to-day', 1.1)}
      ${by('r', 'day', 0, 40, say(DARK.blank, 's-mid'))}
      ${gap('day', 0.9)}
      ${by('l', 'sky', 0, 0, `<div class="s-leaf">${say(BOOK.open, 's-mid')}${say(BOOK.same)}${say(BOOK.seal)}${say(BOOK.peak)}${say(BOOK.live)}${say(BOOK.sorry)}<p class="s-uni" data-f="96"><b>1</b> ${esc(BOOK.one[1][L])}</p>${say(BOOK.sky)}${say(BOOK.that, 's-mid')}</div>`)}
      <div class="s-away" data-side="out" data-dim="0">${cloud('is-a')}${cloud('is-b')}${cloud('is-c')}</div></div>
      <footer class="s-foot"><div class="s-file"><p class="s-no">SCP-8000</p>${say(PAPER.level)}${say(PAPER.loose)}${say(PAPER.what)}${say(PAPER.gone)}</div>
        <div class="s-bar">${p.bar}</div>${p.left}<div class="s-cred"><p>${p.credit}</p><p>${p.ours}</p><p class="s-li">${p.source}${p.licence}</p></div>${p.next}</footer>`
  },
  mount: ({ root, reduced, onEnd, later }) => {
    onEnd(swim(root.querySelector<HTMLElement>('.s-sea')!, reduced))
    // the bar at the top takes the light of the place being read
    const lit = () => {
      const at = [...root.querySelectorAll<HTMLElement>('.s-first, .s-by, .s-away, .s-foot')].find((e) => e.getBoundingClientRect().bottom > 60)
      root.classList.toggle('is-lit', !!at && /is-(day|sky)|s-away|s-foot/.test(at.className))
    }
    later(60, lit)
    addEventListener('scroll', lit, { passive: true })
    onEnd(() => removeEventListener('scroll', lit))
  },
  scene: () => {
    const air = loop('vento', 0.07)
    return { nodes: [], end: () => air.stop(1.2) }
  },
})
