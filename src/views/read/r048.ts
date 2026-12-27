// SCP-048 to read: the plate of the number, front and back, told by whoever engraves the number plates. In any other
// file the plate says which thing it is; here the number is the thing, so the back keeps what became of every owner, each end
// scratched out when the next one came. The boat is the only line with no scratch over it: it never existed, so it was never
// lost, and its copy is still waiting on the ledge. Facts from the article (three addenda); plates and workshop are ours.
import './r048.css'
import { sfx } from '../../audio/samples'
import { reducedMotion } from '../../ui/calm'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { enamel, scratch, tally, tools, type Hand } from './r048-plate'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('Plate 048, front and back', 'Placa 048, frente e verso'),
  what: x('SCP-048 is a number. The Foundation gives one to every unexplained thing it keeps, and this one is said to be unlucky. Things that were given 048 tended to get lost, and the people looking after them tended to come off badly. Today nothing else is given it.', 'O SCP-048 é um número. A Fundação dá um a cada coisa sem explicação que ela guarda, e este tem fama de azarado. As coisas que receberam o 048 costumavam se perder, e quem cuidava delas costumava se dar mal. Hoje ele não é dado a mais nada.'),
  me: x('I engrave the number plates. Each thing that was given 048 left here with a copy of this plate, and the copy went missing along with the thing. What remains is this one, the master. The front is enamel. On the back I engrave how each thing that got the number ended.', 'Eu gravo as placas de número. Cada coisa que recebia o 048 saía daqui com uma cópia desta placa, e a cópia sumia junto com a coisa. Sobrou esta, a matriz. Na frente é esmalte. No verso eu gravo o fim de cada coisa que recebeu o número.'),
  by: x('Whoever engraves the plates, in the workshop', 'Quem grava as placas, na oficina'),
  end: x('How it ended', 'Como terminou'),
  endP: x('Destroyed, decommissioned, stolen, or lost some other way. There is hardly ever anybody to blame. Whenever the number went to something else, I crossed out the ending before it. The file kept none of the names.', 'Destruído, desativado, roubado ou perdido de outro jeito. Quase nunca dá para culpar alguém. Quando o número ia para outra coisa, eu passava um traço por cima do fim anterior. A ficha não guardou o nome de nenhuma.'),
  who: x('Who worked with it', 'Quem trabalhou com ele'),
  whoP: x('Turnover among the people assigned to 048 is 50% higher. They leave by death, by dismemberment or by punishment.', 'A troca de gente na equipe do 048 é 50% maior. As pessoas saem por morte, por mutilação ou por punição.'),
  ten: x('For every ten changes of staff', 'Para cada dez trocas de pessoal'),
  fif: x('with 048 there are fifteen', 'com o 048 são quinze'),
  why: x('Why it was retired', 'Por que aposentaram'),
  whyP: x('Whether the bad luck is real, nobody can say. The number came out of the catalogue so that the staff could work in peace, and giving 048 to anything new was forbidden.', 'Se o azar existe, ninguém sabe dizer. O número saiu do catálogo para os funcionários trabalharem em paz, e ficou proibido dar o 048 a qualquer coisa nova.'),
  cor: x('Dr. Cortez did not believe in it', 'O Dr. Cortez não acreditava'),
  corP: [
    x('He called the staff superstitious, lifted the ban and gave the number to something. The name on the order came covered in black ink. The thing was thrown in the bin by mistake.', 'Ele chamou os funcionários de supersticiosos, derrubou a proibição e deu o número a uma coisa. No pedido, o nome dela veio coberto de tinta preta. A coisa foi jogada no lixo por engano.'),
    x('Dr. Cortez lost his arms in an accident with the blender in the lunchroom. According to the report, one case has nothing to do with the other. The number was closed again.', 'O Dr. Cortez perdeu os braços num acidente com o liquidificador do refeitório. Segundo o relatório, um caso não tem relação com o outro. O número foi fechado de novo.'),
  ],
  ink: x('a name covered in black paint', 'um nome coberto de tinta preta'),
  boatP: [
    x('This order turned up in the archive with 048 already filled in. I engraved it and left the copy on the ledge for whoever came to fetch it. It is still there.', 'Este pedido apareceu no arquivo com o 048 já preenchido. Gravei e deixei a cópia na prateleira para quem viesse buscar. Ela continua lá.'),
    x('There was no boat. The best guess is that a researcher was writing a story, saved the draft in the wrong place, and it landed in the empty file of 048. For now that researcher is kept away from the archives. The boat is the only one with no line across it: a thing that never existed cannot get lost.', 'Não havia barco. O mais provável é que um pesquisador, escrevendo uma história, tenha salvado o rascunho no lugar errado, bem na ficha vazia do 048. Por enquanto, quem fez isso está afastado do arquivo. O barco é o único sem traço por cima: o que nunca existiu não tem como se perder.'),
  ],
  lastP: x('The number was taken out again and belongs to nothing now. The plate has four holes and has never had a screw in it. I am not superstitious. I would just rather not.', 'O número foi retirado outra vez e hoje não é de coisa nenhuma. A placa tem quatro furos e nunca levou parafuso. Não sou supersticiosa. Só prefiro não pôr.'),
  tag: x('Vampyre Boat. To be collected.', 'Barco vampiro. Aguarda retirada.'),
  cls: x('The class of 048', 'A classe do 048'),
}
/** The four ends, each cut in another year, with another tool. The order is ours: the file gives none. */
const ENDS: { t: Text; hand: Hand }[] = [
  { t: x('DESTROYED', 'DESTRUÍDO'), hand: 'deep' }, { t: x('STOLEN', 'ROUBADO'), hand: 'thin' },
  { t: x('LOST', 'PERDIDO'), hand: 'hard' }, { t: x('DECOMMISSIONED', 'DESATIVADO'), hand: 'quick' },
]
const BOAT = x('VAMPYRE BOAT', 'BARCO VAMPIRO')
const FREE = x('NO OWNER', 'SEM DONO')

export const view = () => readPage({
  id: '048',
  name: x('The Cursed SCP Number', 'O Número SCP Amaldiçoado'),
  hook: x('A catalogue number said to be unlucky. This page tells what became of the things that were given it.', 'Um número de catálogo com fama de dar azar. Esta página conta o que aconteceu com as coisas que receberam ele.'),
  author: 'DrClef',
  acs: {
    contain: { name: x('None (see description)', 'Nenhuma (ver descrição)'), none: true, say: x('The file gives it no class and sends you to the description.', 'A ficha não dá classe a ele e manda ler a descrição.') },
    origin: 'ours',
    why: { disrupt: x('If the number does anything at all, it stops at the thing that was given it and at whoever was put in charge of that thing.', 'Se o número faz alguma coisa, ela fica no item que o recebeu e em quem foi posto para cuidar dele.') },
  },
  ours: x('Whoever engraves the plates, the workshop, the plate, its copies, the orders and the way it was engraved are SCPVerse creations: the file has no plates. The tally only draws the 50%, with no real count behind it.', 'Quem grava as placas, a oficina, a placa, as cópias, os pedidos e o jeito de gravar são criação do SCPVerse: na ficha não há placas. Os tracinhos só desenham os 50%, sem contagem de verdade por trás.'),
  next: { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('This one I engraved too. I cannot remember what for.', 'Esta também fui eu que gravei. Não lembro para quê.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    return `
    <div class="v-sun" aria-hidden="true"><i></i><i></i></div>
    <header class="v-top"><div class="v-hang${reducedMotion() ? '' : ' is-loose'}" aria-hidden="true">${enamel('048')}</div>
      <div class="v-in0"><h1>${t(T.h)}</h1><p class="v-lead">${t(T.what)}</p><p>${t(T.me)}</p><p class="v-by">${t(T.by)}</p></div></header>
    <article class="v-back"><div class="v-steel">
      <section class="v-end"><div class="v-words">${ENDS.map((e) => scratch(e.t[L], e.hand, true)).join('')}</div><div class="v-p"><h2>${t(T.end)}</h2><p>${t(T.endP)}</p></div></section>
      <section class="v-who"><h2>${t(T.who)}</h2><p>${t(T.whoP)}</p><div class="v-tal"><p>${t(T.ten)}</p>${tally(10, 10)}<p>${t(T.fif)}</p>${tally(15, 10)}</div></section>
      <section class="v-why"><h2>${t(T.why)}</h2><p>${t(T.whyP)}</p></section>
      <section class="v-cor"><div class="v-ink" role="img" aria-label="${t(T.ink)}"></div><div class="v-p"><h2>${t(T.cor)}</h2>${T.corP.map((q) => `<p>${t(q)}</p>`).join('')}</div></section>
      <section class="v-boat"><h2><span class="sr-only">${t(BOAT)}</span>${scratch(BOAT[L], 'new', false)}</h2><div>${T.boatP.map((q) => `<p>${t(q)}</p>`).join('')}</div></section>
      <section class="v-last"><p>${t(T.lastP)}</p><h2><span class="sr-only">${t(FREE)}</span>${scratch(FREE[L], 'quick', false)}</h2></section>
    </div></article>
    <div class="v-ledge"><div class="v-wait">${enamel('048', false)}<p>${t(T.tag)}</p></div>${tools()}</div>
    <section class="v-cls"><h2>${t(T.cls)}</h2>${p.bar}</section>
    <footer class="v-foot"><div class="v-blue"><p>${p.credit}</p><p>${p.ours}</p><p>${p.source}${p.licence}</p></div><div class="v-nx">${p.next}</div></footer>`
  },
  mount: ({ root, main, reduced, onEnd }) => {
    if (reduced) return
    // a scratched line is read by tilting the metal: here the shine goes along with the hand, or with the page
    const steel = root.querySelector<HTMLElement>('.v-steel')!
    let raf = 0
    const shine = (at: number) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => steel.style.setProperty('--lx', `${Math.round(at * 100)}%`))
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = steel.getBoundingClientRect()
      shine((e.clientX - r.left) / r.width)
    }
    const roll = () => {
      const r = steel.getBoundingClientRect()
      shine(1 - Math.min(1, Math.max(0, r.bottom / (r.height + innerHeight))))
    }
    main.addEventListener('pointermove', move)
    addEventListener('scroll', roll, { passive: true })
    // the front swings on its nail when it is pushed
    const hang = root.querySelector<HTMLElement>('.v-hang')!
    let swing: Animation | null = null
    hang.addEventListener('click', (e) => {
      const r = hang.getBoundingClientRect()
      const s = e.clientX < r.left + r.width / 2 ? 1 : -1
      swing?.cancel()
      swing = hang.firstElementChild!.animate([0, 7, -5, 3.4, -2, 1, 0].map((d) => ({ transform: `rotate(${d * s}deg)`, easing: 'ease-in-out' })), { duration: 2600 })
      sfx('metal', { vol: 0.35 })
    })
    onEnd(() => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', roll)
      swing?.cancel()
    })
  },
})
