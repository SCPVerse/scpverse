// SCP-048 to read: the plate of the number, front and back, and nobody presents it. In any other file the plate says which thing it
// is; here the number is the thing, so the back keeps the ends its owners came to, each one crossed out. The three signed addenda of
// the file hang there by magnets: Dr. Cortez on the index card of 048, across its lines; O5-11 typed on a carbon slip, then on a full
// sheet. The first two are read in one screen: the joke is in the change of hand. The boat has no line across it: it never existed.
import './style.css'
import { sfx } from '../../audio/samples'
import { reducedMotion } from '../../ui/calm'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { enamel, scratch, tally, tools, type Hand } from './plate'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('Plate 048, front and back', 'Placa 048, frente e verso'),
  what: x('Do not give the number 048 to anything else. The staff have long called it the cursed number: a thing that gets it tends to be destroyed, decommissioned, stolen, or lost some other way.', 'Não dê o número 048 a mais nada. Faz tempo que os funcionários o chamam de número amaldiçoado: a coisa que o recebe costuma ser destruída, desativada, roubada ou perdida de outro jeito.'),
  back: x('The back of the plate', 'O verso da placa'),
  end: x('How it ended', 'Como terminou'),
  endP: x('Usually no single person is to blame. Each time the number went to something else, a line went across the ending before it. The file does not name them.', 'Em geral, a culpa não é de uma pessoa em particular. Quando o número ia para outra coisa, o fim anterior levava um traço por cima. A ficha não diz quais eram.'),
  who: x('Who worked with it', 'Quem trabalhou com ele'),
  whoP: x('Turnover among the people assigned to 048 is 50% higher. They leave by death, by dismemberment or by punishment.', 'A troca de gente na equipe do 048 é 50% maior. As pessoas saem por morte, por mutilação ou por punição.'),
  ten: x('For every ten changes of staff', 'Para cada dez trocas de pessoal'),
  fif: x('with 048 there are fifteen', 'com o 048 são quinze'),
  why: x('Why it was retired', 'Por que aposentaram'),
  whyP: x('It is not known whether there is anything supernatural about the number. It came out of the catalogue because of the superstition, to keep the staff in good spirits.', 'Não se sabe se o número tem algo de sobrenatural. Ele saiu do catálogo por causa da superstição, para manter o ânimo dos funcionários.'),
  c: x('Nonsense. You lot are superstitious cowards, every one of you, and I am going to prove it. The ban is lifted. From now on, 048 belongs to', 'Isto é ridículo. Vocês são um bando de supersticiosos medrosos, todos vocês, e eu vou provar. A proibição caiu. O 048 agora é de'),
  ink: x('[a name covered in ink]', '[um nome coberto de tinta]'),
  cBy: x('Dr. Cortez', 'Dr. Cortez'),
  o2: [
    x('This morning 048 was thrown in the bin by mistake, and it is lost.', 'O 048 foi jogado no lixo por engano esta manhã e se perdeu.'),
    x('In a case with no connection, Dr. Cortez lost his arms in a horrible accident with the lunchroom blender.', 'Num caso sem relação, o Dr. Cortez perdeu os braços num acidente horrível com o liquidificador do refeitório.'),
    x('048 is now closed.', '048 encerrado.'),
  ],
  again: x('Then another hand cut a new name into the plate.', 'Depois, outra mão gravou um nome novo na placa.'),
  five: x('O5-11 is one of the heads of the Foundation.', 'O5-11 é da chefia da Fundação.'),
  o3: [
    x('We have taken 048 out of the archive once more. It is now very clear that there never was a Vampyre Boat, let alone one held by the Foundation.', 'Tiramos o 048 do arquivo mais uma vez. Ficou bem claro que nunca existiu barco vampiro nenhum, e muito menos nas mãos da Fundação.'),
    x('What we believe: a junior researcher went to save his “amazing idea for a story” on his own computer and wrote over the empty slot kept for 048.', 'O que se acredita: um pesquisador de cargo baixo foi salvar no computador dele a sua “ideia incrível de história” e gravou por cima da vaga vazia guardada para o 048.'),
    x('For now, he is kept away from any work in the archive.', 'Por enquanto, ele está fora de qualquer tarefa de arquivo.'),
  ],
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
    why: {
      disrupt: x('If the number does anything at all, it stops at the thing that was given it and at whoever was put in charge of that thing.', 'Se o número faz alguma coisa, ela fica no item que o recebeu e em quem foi posto para cuidar dele.'),
      risk: x('Turnover on the 048 team is 50% higher: death, dismemberment or punishment.', 'A troca de gente na equipe do 048 é 50% maior: morte, mutilação ou punição.'),
    },
  },
  ours: x('The plate, the workshop, the lines across the endings, the paper of the notes and the boat’s label on the ledge are SCPVerse creations: the file has no plates. The notes are in the file, and here they are shorter and in our words. The tally only draws the 50%.', 'A placa, a oficina, os traços por cima dos fins, o papel dos bilhetes e a etiqueta do barco na prateleira são criação do SCPVerse: na ficha não há placas. Os bilhetes estão na ficha, e aqui aparecem mais curtos e com as nossas palavras. Os tracinhos só desenham os 50%.'),
  left: [x('Dr. Cortez’s note is far ruder in the original.', 'O bilhete do Dr. Cortez é bem mais grosso no original.')],
  kin: [
    { id: '4205', name: x('In the Eyes of the Beholder', 'Nos olhos de quem vê'), why: x('Among its cases there is a 048 that was lost too.', 'Entre os casos dela há um 048 que também se perdeu.') },
  ],
  next: { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('Another file that is hard to fill in: nobody can remember what is in it.', 'Outra ficha difícil de preencher: ninguém consegue lembrar o que há nela.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    return `
    <div class="v-sun" aria-hidden="true"><i></i><i></i></div>
    <header class="v-top"><div class="v-hang${reducedMotion() ? '' : ' is-loose'}" aria-hidden="true">${enamel('048')}</div>
      <div class="v-in0"><h1>${t(T.h)}</h1><p class="v-lead" data-f="2 3 4 5">${t(T.what)}</p></div></header>
    <article class="v-back"><div class="v-steel">
      <p class="v-side">${t(T.back)}</p>
      <section class="v-end"><div class="v-words">${ENDS.map((e) => `<span class="sr-only">${t(e.t)}</span>${scratch(e.t[L], e.hand, true)}`).join('')}</div><div class="v-p"><h2>${t(T.end)}</h2><p data-f="6">${t(T.endP)}</p></div></section>
      <section class="v-who"><h2>${t(T.who)}</h2><p data-f="7">${t(T.whoP)}</p><div class="v-tal"><p>${t(T.ten)}</p>${tally(10, 10)}<p>${t(T.fif)}</p>${tally(15, 10)}</div></section>
      <section class="v-why"><h2>${t(T.why)}</h2><p data-f="8 9">${t(T.whyP)}</p></section>
      <section class="v-two">
        <div class="v-note is-card"><i class="v-mag" aria-hidden="true"></i><b class="v-tab" aria-hidden="true">048</b><p data-f="10 11 12">${t(T.c)} <span class="v-ink"><span class="sr-only">${t(T.ink)}</span></span> <span class="v-sig">${t(T.cBy)}</span></p></div>
        <div class="v-note is-slip"><i class="v-mag" aria-hidden="true"></i>${T.o2.map((q, i) => `<p data-f="${['13', '14 15', '16'][i]}">${t(q)}</p>`).join('')}<p class="v-sig">O5-11</p></div>
        <p class="v-five">${t(T.five)}</p>
      </section>
      <section class="v-boat"><p class="v-again" data-f="20">${t(T.again)}</p><h2><span class="sr-only">${t(BOAT)}</span>${scratch(BOAT[L], 'new', false)}</h2>
        <div class="v-note is-sheet"><i class="v-mag" aria-hidden="true"></i><i class="v-mag" aria-hidden="true"></i>${T.o3.map((q, i) => `<p data-f="${['17 18', '19 20', '21'][i]}">${t(q)}</p>`).join('')}<p class="v-sig">O5-11</p></div></section>
      <section class="v-last"><h2><span class="sr-only">${t(FREE)}</span>${scratch(FREE[L], 'quick', false)}</h2></section>
    </div></article>
    <div class="v-ledge"><div class="v-wait">${enamel('048', false)}<p>${t(T.tag)}</p></div>${tools()}</div>
    <section class="v-cls" data-f="1"><h2>${t(T.cls)}</h2>${p.bar}</section>
    <footer class="v-foot"><div class="v-blue"><p>${p.credit}</p><p>${p.ours}</p>${p.left}<p>${p.source}${p.licence}</p></div><div class="v-nx">${p.next}</div></footer>`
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
    // the slip of O5-11 lands on the card of Dr. Cortez as soon as the card has been reached
    const slip = root.querySelector<HTMLElement>('.is-slip')!
    const land = new IntersectionObserver((l) => {
      if (!l.some((q) => q.isIntersecting)) return
      land.disconnect()
      slip.animate([{ translate: '34px -26px', rotate: '4deg' }, { translate: '0 0', rotate: '1.2deg' }], { duration: 420, easing: 'cubic-bezier(.3,.7,.3,1)' })
    }, { threshold: 0.7 })
    land.observe(slip)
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
      land.disconnect()
      removeEventListener('scroll', roll)
      swing?.cancel()
    })
  },
})
