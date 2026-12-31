// SCP-076 to read: the papers of the project that gave Able a job. The cut comes back thin, held by a ring, and stands beside them.
// Two doctors write here and must not be mixed up: Dr. P. G., who runs the project, and the other one, who signs with the same
// blacked-out name as the letter at the end of the page. The interview has a third doctor. The mission order, the note about Iris
// and the proposal are signed by nobody in the file, so nobody signs them here. The ring only opens at the alert.
import { esc, type Text } from '../../ui/scp-page'
import type { Lang } from '../../i18n'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const F = {
  h: x('What they wanted out of the file', 'O que queriam tirar da ficha'),
  intro: x('For a while the Foundation gave Able a job. Two doctors with blacked-out names write here: Dr. P. G., who runs the project, and another one, who comes to disagree with him.', 'Por um tempo, a Fundação deu serviço a Abel. Dois doutores de nome tapado escrevem aqui: o Dr. P. G., que chefia o projeto, e outro, que passa a discordar dele.'),
  prof: x('Profile of Able', 'Perfil de Abel'),
  profBy: x('Signed: Dr. P. G.', 'Assina: Dr. P. G.'),
  p: [
    x('Able speaks several languages, English among them, and prefers ancient Sumerian. He knows about war, about metals and, which nobody expected, about raising cattle.', 'Abel fala várias línguas, o inglês entre elas, e prefere o sumério antigo. Entende de guerra, de metais e, o que ninguém esperava, de cuidar de gado.'),
    x('He admits that he enjoys killing. Causing pain does not interest him. Love and equality are strange ideas to him.', 'Admite que gosta de matar. Causar dor não lhe interessa. Amor e igualdade são ideias estranhas para ele.'),
    x('He despises people, except the few he takes for his superiors. Those he respects, and is wary of.', 'Despreza as pessoas, menos as poucas que considera superiores. Essas ele respeita, com cautela.'),
    x('In one escape, the agent who had faced him many times did not show up. Able was upset and asked the staff where the man was hiding. The agent had been killed in an air strike meant for another SCP. When Able found out, he stopped the attack and let himself be taken away and locked up.', 'Numa fuga, não apareceu o agente que já o tinha enfrentado muitas vezes. Aflito, Abel perguntava aos funcionários onde o homem tinha se escondido. O agente tinha morrido num ataque aéreo que mirava outro SCP. Quando soube, Abel parou a matança e deixou que o levassem preso.'),
  ],
  talkTo: x('Interview. A doctor, whose name is blacked out too, asks why he cares about the agent, who had caught him several times.', 'Entrevista. Um doutor, também de nome tapado, pergunta por que ele se importa com o agente, que já o tinha prendido várias vezes.'),
  talk: [
    x('“He was a real enemy. A man like that should die fighting, and not because cowardly kings and princes gave an order from the safety of a palace.”', '“Ele era um inimigo de verdade. Um homem assim merece morrer lutando, e não porque reis e príncipes covardes deram uma ordem, a salvo nos palácios.”'),
    x('“The rest of you make me sick. I do not even feel like killing you.”', '“O resto de vocês me dá nojo. Nem vontade de matar eu tenho.”'),
  ],
  talkEnd: x('After that, Able would not say another word.', 'Depois disso, Abel não disse mais nada.'),
  idea: x('This may be a way to control him. The Bowe Commission wants to use SCPs as weapons. I recommend that we try it soon.', 'Talvez dê para controlá-lo por aí. A Comissão Bowe quer usar SCPs como arma. Recomendo tentar logo.'),
  ideaBy: x('Dr. P. G., at the foot of the profile', 'Dr. P. G., no pé do perfil'),
  yes: x('He said yes.', 'Ele disse sim.'),
  toPG: x('From the other doctor to Dr. P. G.', 'Do outro doutor para o Dr. P. G.'),
  o7: x('Omega-7, “Pandora’s Box”', 'Ômega-7, a “Caixa de Pandora”'),
  o7a: x('Ten to twenty agents in five teams, all picked by Able himself.', 'De dez a vinte agentes, em cinco equipes, todos escolhidos pelo próprio Abel.'),
  lead: x('Leader', 'Líder'),
  asset: x('Special resource of the team', 'Recurso especial da equipe'),
  able: x('Able', 'Abel'),
  o7b: x('He wears a device on his neck that blows up and kills him if someone sets it off or tampers with it. He also carries a tracker. He may only kill when ordered to.', 'Ele usa no pescoço um aparelho que explode e o mata, se alguém o acionar ou mexer nele. Leva também um rastreador. Só pode matar com ordem.'),
  bored: x('Find these people something to do! Able is bored. This is how he trains the team: they get real bullets, he gets a training weapon. He hurt a man with a toy sword. He will only stop when somebody gets killed.', 'Arrumem serviço para essa gente! Abel está entediado. Ele treina a equipe assim: eles com balas de verdade, ele com arma de treino. Machucou um homem com uma espada de brinquedo. Só vai parar quando alguém morrer.'),
  boredBy: x('The other doctor', 'O outro doutor'),
  s73: x('A researcher showed Able the symbol of SCP-073. He flew into a rage and killed several researchers before the device was set off. Never speak of SCP-073 to him. The two must never be in the same place.', 'Um pesquisador mostrou a Abel o símbolo do SCP-073. Ele teve um ataque de fúria e matou vários pesquisadores antes que acionassem o aparelho. Nunca falem do SCP-073 com ele. Os dois nunca podem ficar no mesmo lugar.'),
  s73by: x('Report by Dr. P. G.', 'Relatório do Dr. P. G.'),
  iris: x('Iris, SCP-105, beat Able in a contest to see who could switch on more devices, each more than a kilometre and a half from the next. She used her gift. He accepted defeat and let her join the group.', 'Iris, o SCP-105, venceu Abel numa prova: ver quem ligava mais aparelhos, cada um a mais de um quilômetro e meio do outro. Ela usou o dom que tem. Ele aceitou a derrota e deixou que ela entrasse no grupo.'),
  irisBy: x('Note, unsigned', 'Nota, sem assinatura'),
  order: x('At the request of the Bowe Commission, Omega-7 is going on a mission.', 'A pedido da Comissão Bowe, a Ômega-7 vai a uma missão.'),
  where: x('Place', 'Lugar'), whom: x('Targets', 'Alvos'),
  orderBy: x('Order, unsigned', 'Ordem, sem assinatura'),
  dont: x('Don’t do it. It is bad enough that they want to use Iris as a weapon too. Don’t let the military push us into their dirty work, against farmers in', 'Não faça isso. Já é ruim quererem usar a Iris como arma também. Não deixe os militares empurrarem para nós o serviço sujo deles, contra agricultores em'),
  bowe: x('Well done, doctor. The mission went just as we expected. When we need help, we will call you again.', 'Muito bem, doutor. A missão saiu como a gente esperava. Quando precisarmos, vamos chamar de novo.'),
  boweBy: x('From General Bowe to Dr. P. G.', 'Do general Bowe para o Dr. P. G.'),
  gap: x('The file does not say what happened out there. The other doctor sent Dr. P. G. an insult. Next, Dr. P. G. wrote to the team.', 'A ficha não diz o que aconteceu lá. O outro doutor mandou um xingamento ao Dr. P. G. Em seguida, o Dr. P. G. escreveu à equipe.'),
  moved: x('As of now, the doctor works with SCP-682, with level 1 access.', 'A partir de agora, o doutor trabalha com o SCP-682, com nível 1 de acesso.'),
  movedBy: x('From Dr. P. G. to the Omega-7 team', 'Do Dr. P. G. para a equipe Ômega-7'),
  off: x('He is a perfect killing machine, and we cannot turn him off. I am running out of missions, and he is starting to turn on the others in the team. I ask to end the project and put him out of action for a while.', 'Ele é uma máquina perfeita de matar, e não conseguimos desligá-lo. As missões estão acabando, e ele começa a se voltar contra os colegas. Peço para encerrar o projeto e deixar Abel fora de ação por um tempo.'),
  offBy: x('From Dr. P. G., who had the idea, to General Bowe', 'Do Dr. P. G., que teve a ideia, para o general Bowe'),
  no: x('Unacceptable. That would delay everything. In about two weeks there is another mission. Keep him amused until then. Send him on holiday.', 'Inaceitável. Isso atrasaria tudo. Em umas duas semanas tem outra missão. Distraia o homem até lá. Mande ele tirar férias.'),
  noBy: x('From General Bowe to Dr. P. G.', 'Do general Bowe para o Dr. P. G.'),
  alertBy: x('Automatic alert to all staff', 'Alerta automático a todos os funcionários'),
  alert: x('Able has disarmed the device on his neck. He is out of control.', 'Abel desarmou o aparelho do pescoço. Está fora de controle.'),
  tenBy: x('Automatic message from Area-25, where the cube was kept', 'Aviso automático da Área-25, onde ficava o cubo'),
  ten: x('The warhead goes off in ten minutes.', 'A ogiva explode em dez minutos.'),
  void: x('Area-25 was blown up with everyone inside. The cube was left whole.', 'A Área-25 foi explodida com todos dentro. O cubo ficou inteiro.'),
  cover: x('The top command promised all staff an official version, as soon as it was written.', 'O alto comando prometeu a todos os funcionários uma versão oficial, assim que estivesse escrita.'),
  newBy: x('Profile of Able, rewritten', 'Perfil de Abel, reescrito'),
  gone: [x('the few he respects', 'as poucas que ele respeita'), x('the story of the agent', 'a história do agente'), x('the interview', 'a entrevista')],
  goneBy: x('Taken out:', 'Saíram:'),
  now: x('He despises people and kills them on sight. Nobody is to try to talk to him.', 'Despreza as pessoas e mata assim que vê. Ninguém deve tentar falar com ele.'),
}
export const INK = '<i class="s-ink" aria-hidden="true"></i>'
const half = (d: string, c: string) => `<g class="${c}"><path d="${d}" fill="none" stroke="#14191b" stroke-width="24"/><path d="${d}" fill="none" stroke="#c9a640" stroke-width="16"/><path d="${d}" fill="none" stroke="#f0d98a" stroke-width="3" transform="translate(-3 -4)"/></g>`
/** The device: a collar round the cut, seen a little from above. Two halves, and a box where they lock. */
const RING = `<svg viewBox="0 0 140 90" aria-hidden="true">${half('M70 14C34 14 14 28 14 45S34 76 70 76', 's-r1')}${half('M70 14C106 14 126 28 126 45S106 76 70 76', 's-r2')}<g class="s-r2"><path d="M50 60H90V88H50Z" fill="#273034" stroke="#14191b" stroke-width="4"/><circle cx="70" cy="74" r="6" fill="#d9543a"/></g></svg>`

export function papers(L: Lang): string {
  const t = (k: Text) => esc(k[L]).replace(/Dr\. P\. G\./g, 'Dr.&nbsp;P.&nbsp;G.')
  const by = (k: Text) => `<p class="f-by">${t(k)}</p>`
  const sheet = (c: string, inner: string) => `<div class="f ${c}">${inner}</div>`
  const teams = `<div class="f-teams" aria-hidden="true">${[3, 5, 4, 3, 5].map((n) => `<span>${'<i></i>'.repeat(n)}</span>`).join('')}</div>`
  return `<section class="s-file">
      <div class="s-col" aria-hidden="true"><div class="s-ring">${RING}</div></div>
      <div class="f-open"><h2>${t(F.h)}</h2><p>${t(F.intro)}</p></div>
      ${sheet('f-type is-l f-prof', `<p class="f-hd">${t(F.prof)}</p>${F.p.map((q) => `<p>${t(q)}</p>`).join('')}${by(F.profBy)}`)}
      ${sheet('f-talk is-r', `${by(F.talkTo)}${F.talk.map((q) => `<p class="f-v">${t(q)}</p>`).join('')}${by(F.talkEnd)}`)}
      ${sheet('f-type is-l f-idea', `<p>${t(F.idea)}</p>${by(F.ideaBy)}`)}
      ${sheet('f-yes is-r', `${by(F.toPG)}<p>${t(F.yes)}</p>`)}
      ${sheet('f-form is-l', `<p class="f-hd">${t(F.o7)}</p><p>${t(F.o7a)}</p>${teams}<p class="f-row"><span>${t(F.lead)}</span>${INK}</p><p class="f-row"><span>${t(F.asset)}</span><b>${t(F.able)}</b></p><p>${t(F.o7b)}</p><div class="f-hand"><p>${t(F.bored)}</p><p class="f-by">${t(F.boredBy)}, Dr. ${INK} ${INK}</p></div>`)}
      <div class="f-two is-r">${sheet('f-type', `${by(F.s73by)}<p>${t(F.s73)}</p>`)}${sheet('f-slip', `${by(F.irisBy)}<p>${t(F.iris)}</p>`)}</div>
      ${sheet('f-form is-l f-order', `${by(F.orderBy)}<p>${t(F.order)}</p><p class="f-row"><span>${t(F.where)}</span>${INK}</p><p class="f-row"><span>${t(F.whom)}</span>${INK}</p>`)}
      ${sheet('f-msg is-r', `${by(F.toPG)}<p>${t(F.dont)} ${INK}.</p>`)}
      ${sheet('f-bowe is-l', `${by(F.boweBy)}<p>${t(F.bowe)}</p>`)}
      <div class="f-two is-r f-late"><p class="f-gap">${t(F.gap)}</p>${sheet('f-slip', `${by(F.movedBy)}<p>${t(F.moved)}</p>`)}</div>
      ${sheet('f-msg is-l f-off', `${by(F.offBy)}<p>${t(F.off)}</p>`)}
      ${sheet('f-bowe is-r', `${by(F.noBy)}<p>${t(F.no)}</p>`)}
      <div class="f-alert is-l" role="note">${by(F.alertBy)}<p>${t(F.alert)}</p></div>
    </section>
    <section class="s-ten"><i class="s-dash" aria-hidden="true"></i><div class="f-alert is-ten">${by(F.tenBy)}<p>${t(F.ten)}</p></div></section>
    <section class="s-void"><p>${t(F.void)}</p><p class="s-small">${t(F.cover)}</p></section>
    <section class="s-new"><div class="f f-type"><p class="f-hd">${t(F.newBy)}</p><p class="f-now">${t(F.now)}</p><p class="f-gone"><span>${t(F.goneBy)}</span>${F.gone.map((g) => `<s>${t(g)}</s>`).join('')}</p></div></section>`
}

/** The ring lets go when the alert has been on the screen for a moment, once, and the cut runs down from there. */
export function holdRing(root: HTMLElement, reduced: boolean): () => void {
  const alert = root.querySelector('.s-file .f-alert')!, all = root.querySelector<HTMLElement>('.s-slab')!
  let wait = 0
  const eye = new IntersectionObserver(([e]) => {
    if (!e.isIntersecting) return
    eye.disconnect()
    wait = window.setTimeout(() => all.classList.add('is-loose'), reduced ? 0 : 900)
  }, { rootMargin: '9999999px 0px -45% 0px' })
  eye.observe(alert)
  return () => { eye.disconnect(); clearTimeout(wait) }
}
