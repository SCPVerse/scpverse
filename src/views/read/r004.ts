// SCP-004 to read: the paper that lined the iron box of the keys. Each of the twelve left its rust on it, and whoever keeps them
// writes around the marks, for the next keeper. The lines really go around the shape of each key. Only two marks have a number,
// because the file only says what the 7 and the 12 do. At the end, the box with its new lining and the keys back in it.
// Left out on purpose: the minors of 1949, the executions, what became of the bodies, the war with a date.
// Not to be said: a fate for any other key by number, that the presence in the dark was the green creature, who really keeps the keys.
import './r004.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { cut, iron, mark, rustDefs } from './r004-keys'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('Twelve keys,', 'Doze chaves,'), x('one door', 'uma porta')],
  what: x('SCP-004 is an old barn door and twelve rusty steel keys that all fit it. The key decides where the door leads. With ten of them, whoever went in never came back. So the keys are kept under guard, and very few people may use them.', 'O SCP-004 é uma porta velha de celeiro e doze chaves de aço enferrujado que servem nela. A chave decide aonde a porta dá. Com dez delas, quem entrou nunca voltou. Por isso as chaves ficam sob guarda, e pouca gente pode usá-las.'),
  me: [
    x('I am the one who keeps them. I work for the SCP Foundation, which looks after things nobody can explain and does not tell the public that they exist. The door is the way into an abandoned factory. I stay on this side of it and have never gone through.', 'Quem guarda sou eu. Trabalho para a Fundação SCP, que cuida de coisas sem explicação e não conta ao público que elas existem. A porta é a entrada de uma fábrica abandonada. Eu fico do lado de cá e nunca passei por ela.'),
    x('The keys were found in an iron box, and they lie in it still. Each one left its rust on this paper, which lined the bottom. Today I changed the lining. I am writing on the old one, around the marks, for whoever takes my place.', 'As chaves foram achadas numa caixa de ferro e continuam nela. Cada uma deixou a sua ferrugem neste papel, que forrava o fundo. Hoje troquei o forro. Escrevo no velho, em volta das marcas, para quem ficar no meu lugar.'),
  ],
  t49: x('July 1949', 'Julho de 1949'),
  t49P: [
    x('The Foundation had twelve people test the keys, one each. All the keys turned in the lock. Two people returned.', 'A Fundação pôs doze pessoas para testar as chaves, uma para cada. Todas as chaves giraram na fechadura. Voltaram duas pessoas.'),
    x('The other ten keys open the door onto places where nature follows other laws, and no body can stand it. In a hurry, one key looks like another. Learn the shapes before you put your hand in the box.', 'As outras dez chaves abrem a porta para lugares onde a natureza segue outras leis, e nenhum corpo aguenta. Na pressa, uma chave parece outra. Aprenda as formas antes de pôr a mão na caixa.'),
  ],
  k7: x('This is number 7', 'Esta é a de número 7'),
  k7P: [
    x('Number 1 is the door, and the keys run from 2 to 13. With it, a person walks in and walks out unharmed.', 'O número 1 é a porta, e as chaves vão de 2 a 13. Com esta, a pessoa entra e sai sem se machucar.'),
    x('The door then leads to a room larger than the factory itself, and it cannot be measured. A light in there shows only the door frame and the people. All the rest is black.', 'A porta passa a dar numa sala maior que a própria fábrica, impossível de medir. Lá dentro, a luz só mostra o batente da porta e as pessoas. Todo o resto é preto.'),
  ],
  k12: x('This is number 12', 'Esta é a de número 12'),
  k12P: [
    x('Whoever uses it does come back, but cannot speak. It was tried on sixteen people, and twelve of them died after they returned. Of the four who survived, one got their speech back, after long treatment.', 'Quem usa esta chave volta, mas não consegue falar. Foi testada com dezesseis pessoas, e doze morreram depois de voltar. Das quatro que sobreviveram, uma recuperou a fala, depois de um longo tratamento.'),
    x('That person told of seeing a green creature, too big to fit in view, being afraid of it, and feeling that they already knew it.', 'Essa pessoa contou que tinha visto uma criatura verde, grande demais para caber na vista. Teve medo dela e a sensação de que já a conhecia.'),
  ],
  s62: x('There are people living behind the door', 'Tem gente morando atrás da porta'),
  s62P: [
    x('The room of key 7 is safe, so the Foundation built a base there, Site-62. Since the year 2000 it has held laboratories, supplies for a disaster, a copy of our files and cells for the most dangerous things we have. It also has a bomb, in case it must be destroyed.', 'A sala da chave 7 é segura, então a Fundação construiu uma base nela, o Sítio-62. Desde o ano 2000 ele tem laboratórios, mantimentos para um desastre, uma cópia dos nossos arquivos e celas para o que temos de mais perigoso. Tem também uma bomba, para o caso de ser preciso destruí-lo.'),
    x('Time is different in there. Those who had spent weeks inside swore it had been a few days. The work they had done and the food they had eaten said the same.', 'O tempo lá é outro. Quem tinha passado semanas lá dentro jurava que haviam sido alguns dias. O trabalho feito e a comida gasta diziam o mesmo.'),
    x('Because of that, in January 2001 the order came: whoever works there lives there from now on. Their families were told that they had died in an accident at work. There were funerals, with cloned bodies.', 'Por causa disso, em janeiro de 2001 veio a ordem: quem trabalha lá passa a morar lá. Disseram às famílias que eles tinham morrido num acidente de trabalho. Houve velório, com corpos clonados.'),
  ],
  dark: x('14 August 2003', '14 de agosto de 2003'),
  darkP: x('The power failed, and Site-62 spent 53 minutes without any light. The people there felt that others were in the dark with them, of human size. They saw nothing and touched nothing.', 'Faltou energia, e o Sítio-62 passou 53 minutos sem luz nenhuma. As pessoas sentiram que havia mais alguém ali no escuro, do tamanho de gente. Não viram nada e não tocaram em nada.'),
  last: x('The order for the worst day', 'A ordem para o pior dia'),
  lastP: [
    x('It is forbidden to take the other keys through the door, or any other part of SCP-004. What would happen is not known, and finding out would cost too much.', 'É proibido levar as outras chaves pela porta, ou qualquer outra parte do SCP-004. Não se sabe o que aconteceria, e descobrir sairia caro demais.'),
    x('There is one exception. If something gets loose in there, or if the place is invaded, the twelve keys go inside, the door is closed, and only then is the bomb set off.', 'Há uma exceção. Se alguma coisa se soltar lá dentro, ou se o lugar for invadido, as doze chaves vão para o lado de dentro, a porta se fecha e só então a bomba é acionada.'),
    x('The one who carries the keys is me.', 'Quem leva as chaves sou eu.'),
  ],
  cls: x('How the file classes SCP-004', 'Como a ficha classifica o SCP-004'),
  acc: x('To come near the door you need clearance level 1. To use a key, level 4.', 'Para chegar perto da porta é preciso ter nível 1 de acesso. Para usar uma chave, nível 4.'),
  box: x('The new lining, with the twelve keys on it', 'O forro novo, com as doze chaves em cima'),
  room: x('Ink drawing: a black room where only a door frame and three people can be seen.', 'Desenho a tinta: uma sala preta onde só se veem o batente de uma porta e três pessoas.'),
  green: x('Green pencil strokes that run off the edge of the paper.', 'Riscos de lápis verde que saem pela borda do papel.'),
}
/** A mark the writing goes around. */
const around = (i: number, deg: number, side: 'left' | 'right', cls = '', extra = '') => {
  const c = cut(i, deg)
  return `<div class="k-key is-${side} ${cls}" style="--w:${(c.w / 100).toFixed(2)};aspect-ratio:${c.w.toFixed(0)}/${c.h.toFixed(0)};shape-outside:${c.edge(side, 26)}">${mark(i, deg)}${extra}</div>`
}
const person = (px: number, s: number) => `<g transform="translate(${px} 236) scale(${s})"><circle cy="-62" r="8"/><path d="M-10 -50Q0 -56 10 -50L12 -22H7L5 0H-5L-7 -22H-12Z"/></g>`
const room = (say: string) => `<svg class="k-room" viewBox="0 0 640 300" role="img" aria-label="${say}"><path class="k-ink" d="M6 14L210 5 430 12 634 6 630 150 636 292 400 296 190 289 8 295 12 160Z"/><g fill="none" stroke="#d9e8ee" stroke-width="7" stroke-linecap="round"><path d="M418 238L420 88 508 86 510 239"/></g><g fill="#d9e8ee">${person(190, 0.86)}${person(250, 1)}${person(352, 0.92)}</g></svg>`
/** Pencil strokes on an arc far larger than the page: only its near edge is on the paper. */
const green = (say: string) => {
  const s = Array.from({ length: 74 }, (_, i) => {
    const y = -20 + i * 9.4
    const near = 400 - Math.sqrt(Math.max(0, 620 ** 2 - (y - 330) ** 2)) + 300 + ((i * 37) % 23) - 11
    return `M${near.toFixed(0)} ${(y + ((i * 13) % 7)).toFixed(0)}L560 ${(y - 74 + ((i * 29) % 15)).toFixed(0)}`
  }).join('')
  return `<svg class="k-green" viewBox="0 0 480 660" preserveAspectRatio="xMinYMid slice" role="img" aria-label="${say}"><path d="${s}"/><path d="${s}" transform="translate(9 5) rotate(1.500)" opacity=".5"/></svg>`
}
/** The keys back in the box: number, turn, and where each one fell. */
const BACK: [number, number, string][] = [
  [0, 38, '--x:4;--y:6'], [1, -64, '--x:20;--y:4'], [2, 12, '--x:43;--y:3'], [3, 74, '--x:57;--y:6'], [4, -22, '--x:82;--y:3'], [5, 100, '--x:1;--y:47'],
  [6, -8, '--x:27;--y:40'], [7, 58, '--x:35;--y:44'], [8, -112, '--x:58;--y:50'], [9, 20, '--x:67;--y:36'], [10, 142, '--x:81;--y:52'], [11, -48, '--x:14;--y:58'],
]

export const view = () => readPage({
  id: '004',
  name: x('The 12 Rusty Keys and the Door', 'As 12 Chaves Enferrujadas e a Porta'),
  hook: x('An old door that leads to a different place with each of its twelve keys. Whoever keeps the keys explains what is known about them.', 'Uma porta velha que dá num lugar diferente com cada uma das suas doze chaves. Quem guarda as chaves explica o que se sabe delas.'),
  author: 'deusprogrammer',
  acs: {
    contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('The door stays where it is and does nothing without a key. It only reaches those who go through it.', 'A porta não sai do lugar e não faz nada sem uma chave. Só alcança quem passa por ela.'),
      risk: x('It depends on the key. A single one is known to be safe; most of the others kill at once.', 'Depende da chave. Só de uma se sabe que é segura; a maioria das outras mata na hora.'),
    },
  },
  ours: x('Whoever keeps the keys, the box still in use, the paper and its marks, the shapes of the keys and the idea that this person would carry them on the last day are SCPVerse creations. The file does not say who keeps them. It also tells how the door was found in 1949, with deaths that we left out.', 'Quem guarda as chaves, a caixa ainda em uso, o papel e as marcas, as formas das chaves e a ideia de que essa pessoa as levaria no último dia são criação do SCPVerse. A ficha não diz quem as guarda. Ela também conta como a porta foi achada em 1949, com mortes que deixamos de fora.'),
  next: { id: '005', name: x('Skeleton Key', 'Chave Mestra'), why: x('A single key, for nearly every lock.', 'Uma chave só, para quase toda fechadura.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    return `${rustDefs}
    <div class="k-paper">
      <header class="k-top"><div class="k-loose is-a">${mark(0, 63)}</div><div class="k-loose is-b">${mark(2, -28)}</div><h1>${T.h.map((w) => `<span>${t(w)}</span>`).join(' ')}</h1>
        <div class="k-flow">${around(7, 14, 'right')}<p class="k-lead">${t(T.what)}</p>${ps(T.me)}</div></header>
      <section class="k-flow is-49">${around(3, 118, 'left')}<h2>${t(T.t49)}</h2>${ps(T.t49P)}</section>
      <section class="k-flow is-7">${around(5, -34, 'right', 'is-num', '<b aria-hidden="true">7</b>')}<h2>${t(T.k7)}</h2>${ps(T.k7P)}${room(t(T.room))}</section>
      <section class="k-flow is-12">${around(8, -24, 'left', 'is-num', '<b aria-hidden="true">12</b>')}<h2>${t(T.k12)}</h2>${ps(T.k12P)}${green(t(T.green))}</section>
      <section class="k-flow is-62">${around(1, -146, 'right')}<h2>${t(T.s62)}</h2>${ps(T.s62P)}</section>
      <section class="k-dark"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true"><path class="k-ink" d="M4 14L240 5 520 12 790 4 996 12 991 190 997 390 730 396 480 389 210 397 6 391 10 200Z"/></svg><div><h2>${t(T.dark)}</h2><p>${t(T.darkP)}</p></div></section>
      <section class="k-flow is-last">${around(9, 32, 'left')}<h2>${t(T.last)}</h2>${ps(T.lastP)}</section>
      <footer class="k-foot"><div class="k-loose is-c">${mark(4, 96)}</div><div class="k-loose is-d">${mark(10, -12)}</div><div class="k-loose is-e">${mark(6, 47)}</div><div class="k-loose is-f">${mark(11, -72)}</div>
        <div><h2>${t(T.cls)}</h2>${p.bar}<p>${t(T.acc)}</p></div><div class="k-small"><p>${p.credit}</p><p>${p.ours}</p><p class="k-li">${p.source}${p.licence}</p></div></footer>
    </div>
    <section class="k-box"><h2 class="sr-only">${t(T.box)}</h2><div class="k-new"><div class="k-heap" aria-hidden="true">${BACK.map(([i, d, at]) => iron(i, d, `${at};--w:${(cut(i, d).w / 100).toFixed(2)}`)).join('')}</div>${p.next}</div></section>`
  },
  scene: () => {
    const hum = loop('vento', 0.12)
    return { nodes: [], end: () => hum.stop(1) }
  },
})
