// SCP-1893 to read: the page is one sheet of brown card, cut by whoever files the copies of the safe. Inside the windows is the
// report, typed; around them is the tale that came in its place. The same REPORT list serves the three copies: that is the point.
// The three are in the order in which the man gets nearer: the corner of the house (B), the corridor (D), the door (E). That order
// is ours. The other two (A, C) get one line each, with no scene: they hold a beating, shots and a suicide.
// Kept for the end: the window about the man is empty in the second copy, as in the file, and every version stops at the same
// word. Neither the hook, the h1 nor the reasons of the class may say it. Never write that it killed anybody.
// Whoever tells the first and third tales has no gender, and nobody says that the man is the thing itself.
import './r1893.css'
import { loop, sfx } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { bedroom, corridor, horns, kitchen, man, school, ward } from './r1893-art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('The Minotaur’s Tale', 'O Conto do Minotauro'),
  sent: x('what I sent by computer', 'o que mandei pelo computador'),
  line: x('SCP-1893, class Euclid.', 'SCP-1893, classe Euclid.'),
  came: x('A story arrived.', 'Chegou um conto.'),
  what: x('Something lives in the computers, and it turns every message about itself into a story. The same huge man is in all of them, with bull’s horns tattooed near his face. The angrier the thing is, the more he takes over the story.', 'Uma coisa vive nos computadores e transforma em conto toda mensagem sobre ela. Em todos aparece o mesmo homem enorme, com chifres de touro tatuados perto do rosto. Quanto mais brava está a coisa, mais o homem toma conta da história.'),
  me: x('I file the copies on paper, where it can still be mentioned. I cut windows in this card to tell the two texts apart:', 'Arquivo as cópias em papel, onde ainda dá para falar dela. Cortei janelas nesta cartolina para separar os dois textos:'),
  rep: x('inside, the report somebody sent', 'dentro, o relatório que mandaram'),
  tale: x('around, the story that arrived', 'em volta, o conto que chegou'),
  order: x('Here are three copies. In each one, the man is nearer.', 'Aqui estão três cópias. Em cada uma, o homem está mais perto.'),
  one: x('First copy', 'Primeira cópia'),
  two: x('Second copy', 'Segunda cópia'),
  three: x('Third copy', 'Terceira cópia'),
  less: x('The report repeats itself. From here on I cut fewer windows.', 'O relatório se repete. Daqui em diante, abri menos janelas.'),
  up: x('Lift the card', 'Erguer a cartolina'),
  down: x('Put the card back', 'Pousar a cartolina'),
  gap: x('They say the report comes through whole. In this copy, this part is missing.', 'Dizem que o relatório chega inteiro. Nesta cópia, falta este trecho.'),
  him: x('Through the empty window: a very tall man standing in the corridor, with horns tattooed beside his face.', 'Pela janela vazia: um homem muito alto, parado no corredor, com chifres tatuados perto do rosto.'),
  safe: x('Two more copies stay in the safe. In one, the man is questioning a chained agent, who used to think of him as the Minotaur and now calls him Master. In the other, he comes running down the corridor of a Site where almost nobody is left.', 'Outras duas cópias ficam no cofre. Numa, o homem interroga um agente acorrentado, que antes pensava nele como o Minotauro e agora o chama de Mestre. Na outra, ele vem correndo pelo corredor de um Sítio onde quase não sobrou gente.'),
  think: x('In all five, right after the line that says nobody knows whether it thinks, something goes wrong: a quarrel, a cough, a knock at the door.', 'Nas cinco, logo depois da frase que diz que não se sabe se ela pensa, alguma coisa dá errado: uma briga, uma tosse, uma batida na porta.'),
  stop: x('And in all five, the plan to put an end to it stops at this word:', 'E nas cinco o plano para acabar com ela para nesta palavra:'),
  first: x('first', 'primeiro'),
  again: x('The original file does this too. Open it now, and again in a minute: the story may be another one.', 'A ficha original também faz isso. Abra agora, e de novo daqui a um minuto: a história pode ser outra.'),
}
type Win = 'num' | 'keep' | 'what' | 'does' | 'who' | 'man' | 'plan'
/** The report, once, for every copy: the pencil word on the card and the typed words in the window. */
const REPORT: Record<Win, [Text, Text]> = {
  num: [x('number', 'número'), x('“Number?” “SCP-1893.” “Class?” “Euclid.”', '“Número?” “SCP-1893.” “Classe?” “Euclid.”')],
  keep: [x('where it is kept', 'onde fica'), x('“The stories stay on a single computer, always with spare ones. If the phenomenon turns aggressive, the team puts in new stories, written in its own style. The paper copies go into a safe with three locks. On any other computer, its number is forbidden.”', '“As histórias ficam num só computador, sempre com algumas de reserva. Se o fenômeno fica agressivo, a equipe põe ali contos novos, escritos no estilo dele. As cópias em papel vão para um cofre de três trancas. Em qualquer outro computador, o número dele é proibido.”')],
  what: [x('what it is', 'o que é'), x('“A phenomenon that seems digital. It adapts, leaves places that are bad for it and finds ways to communicate. It is not known whether it thinks.”', '“Um fenômeno que parece digital. Ele se adapta, sai de lugares ruins e dá um jeito de se comunicar. Não se sabe se pensa.”')],
  does: [x('what it does', 'o que faz'), x('“It can only be discussed through fiction. What was written stays, in the mouths of the characters. The place and the tone change, and seem to show its mood.”', '“Só se consegue falar dele por meio de ficção. O que foi escrito fica, na boca dos personagens. O lugar e o clima mudam, e parecem mostrar o humor dele.”')],
  who: [x('who is reading', 'quem lê'), x('“The plot may also change if the phenomenon finds out who is reading. The researchers found no pattern.”', '“O enredo também pode mudar se o fenômeno descobre quem está lendo. Os pesquisadores não acharam um padrão.”')],
  man: [x('the man', 'o homem'), x('“Every story has a very tall, strong man, often with bull’s horns tattooed near his face. With the phenomenon calm, the man hardly appears. With the phenomenon threatened, he takes over the story.”', '“Todo conto tem um homem muito alto e forte, em geral com chifres de touro tatuados perto do rosto. Com o fenômeno calmo, o homem mal aparece. Com o fenômeno ameaçado, o homem domina a história.”')],
  plan: [x('the plan', 'o plano'), x('“No attempt has managed to contain it completely. It seems to use its number as a name. If it has to be ended, the team should first…”', '“Nenhuma tentativa conseguiu conter o fenômeno por completo. Ele parece usar o número como nome. Se for preciso acabar com ele, a equipe deve primeiro…”')],
}
/** One copy, from top to bottom: the tale, the windows, and the drawing beside so many rows of them. */
type Row = { t: Text } | { w: Win[] } | { art: string; rows: number } | { gap: true }
const ONE: Row[] = [
  { art: bedroom(), rows: 4 },
  { t: x('We are in bed, in the dark, and it is raining. Tomorrow Sophie, our dog, goes to the vet. We are scared. We talk about something else.', 'Estamos na cama, no escuro. Chove. Amanhã Sophie, nossa cachorra, vai ao veterinário. Temos medo. Falamos de outra coisa.') },
  { w: ['num'] },
  { t: x('I do not know how to answer. I change the subject.', 'Não sei responder. Mudo de assunto.') },
  { w: ['keep', 'what'] },
  { art: kitchen(), rows: 5 },
  { t: x('You get angry when I say that. I go for some water. The light of the fridge shows our home. On the way back, I walk past the man in the corner.', 'Você se zanga quando digo isso. Vou beber água. A luz da geladeira mostra nossa casa. Na volta, passo pelo homem no canto.') },
  { w: ['does', 'who', 'man'] },
  { t: x('We are nearly asleep.', 'Estamos quase dormindo.') },
  { w: ['plan'] },
  { t: x('You drift off. So do I.', 'Você adormece. Eu também.') },
]
const TWO: Row[] = [
  { art: ward(), rows: 4 },
  { t: x('Eleanor is very ill, in hospital. Katherine, her wife, strokes her hair.', 'Eleanor está muito doente, no hospital. Katherine, a esposa, passa a mão no cabelo dela.') },
  { w: ['num'] },
  { t: x('Katherine recites the rules of the safe, and Eleanor laughs. It always works on her.', 'Katherine recita as regras do cofre, e Eleanor ri. Com ela sempre funciona.') },
  { w: ['what'] },
  { art: corridor(), rows: 4 },
  { t: x('Eleanor coughs hard. Katherine runs out to the corridor. The large man who was waiting there is gone.', 'Eleanor tosse forte. Katherine corre ao corredor. O homem grande que esperava ali sumiu.') },
  { w: ['does'] },
  { t: x('Katherine goes out to fetch water.', 'Katherine sai para buscar água.') },
  { gap: true },
  { art: ward(true), rows: 3 },
  { t: x('Alone, Eleanor thinks she hears footsteps. Then a sound like a baseball bat rolling along the corridor. It must be a machine. The room grows darker.', 'Sozinha, Eleanor acha que ouve passos. Depois, um som como o de um taco de beisebol rolando pelo corredor. Deve ser uma máquina. O quarto escurece.') },
  { w: ['plan'] },
  { t: x('Eleanor falls asleep and does not wake up.', 'Eleanor dorme e não acorda mais.') },
]
const THREE: Row[] = [
  { art: school(), rows: 6 },
  { t: x('A private lesson. The student and I are both bored. I ask, and she answers from her notes.', 'Aula particular. A aluna e eu estamos com tédio. Eu pergunto, ela procura a resposta nas anotações.') },
  { w: ['num', 'what'] },
  { t: x('She trips over the last word. There is a knock: it is her baseball coach, calling her out to the corridor. He is huge and tattooed, and they call him Old Bull. I hear him shout. I hear the bat hitting the wall, as it does whenever he is angry.', 'Ela tropeça na última palavra. Batem na porta: é o treinador de beisebol, que a chama no corredor. Ele é enorme e tatuado, e o apelido dele é Touro Velho. Ouço os gritos dele. Ouço o taco batendo na parede, como sempre que ele fica bravo.') },
  { t: x('She comes back and sits down, upset. I wait. Then we go on.', 'Ela volta e se senta, chateada. Eu espero. Depois continuamos.') },
  { w: ['man'] },
  { t: x('One part left, and we can both go. The blows start again, metal on concrete. They are coming down the corridor. I finish the report for her.', 'Falta uma parte, e podemos ir embora. As batidas recomeçam, metal contra concreto. Vêm vindo pelo corredor. Termino o relatório por ela.') },
  { art: school(true), rows: 2 },
  { w: ['plan'] },
  { t: x('The blows reach the door. The light goes out. We both scream.', 'As batidas chegam à porta. A luz apaga. Ela grita, e eu também.') },
]

export const view = () => readPage({
  id: '1893',
  name: x('The Minotaur’s Tale', 'O Conto do Minotauro'),
  hook: x('Something in the computers turns every message about it into a story, and the same man is in all of them. Read three copies through a card with windows.', 'Uma coisa nos computadores transforma em conto toda mensagem sobre ela, e o mesmo homem está em todos. Leia três cópias por uma cartolina com janelas.'),
  author: 'Eskobar',
  acs: {
    contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('It reaches any electronic message that mentions it. Nothing tried so far has contained it completely, so its number may be typed on one Foundation computer only.', 'Alcança qualquer mensagem eletrônica que fale dele. Nada do que se tentou conseguiu conter o fenômeno por completo, e o número só pode ser digitado num único computador da Fundação.'),
      risk: x('Whoever writes about it sees the text become a story. The file does not say whether anybody was ever hurt outside the stories.', 'Quem escreve sobre ele vê o texto virar conto. A ficha não diz se alguém já se feriu fora das histórias.'),
    },
  },
  ours: x('Whoever files the copies, the card, the pencil notes, the order of the three copies and the drawings, with the man in the empty window, are SCPVerse creations. The three stories are in the file, and here they are shorter and in our words. The part about the man really is missing from the second. The remark about what goes wrong in all five is our reading.', 'Quem arquiva, a cartolina, as notas a lápis, a ordem das três cópias e os desenhos, com o homem na janela vazia, são criação do SCPVerse. Os três contos são da ficha, e aqui estão mais curtos e com as nossas palavras. O trecho sobre o homem falta mesmo no segundo. A observação sobre o que dá errado nas cinco é leitura nossa.'),
  left: [
    x('The other two stories in full, the chained agent and the empty Site. They are the most violent of the five.', 'Os outros dois contos por inteiro, o do agente acorrentado e o do Sítio vazio. São os mais violentos dos cinco.'),
    x('The three stories told here, longer, with nearly all of the report in what the characters say.', 'Os três contos daqui, mais compridos, com quase todo o relatório na fala dos personagens.'),
    x('The address: the computer is at Site-38, and the safe is in the director’s office.', 'O endereço: o computador fica no Site-38, e o cofre, na sala da direção.'),
    x('The file does not stay the same: from time to time it changes to another of the five versions.', 'A ficha não fica igual: de tempos em tempos, ela troca para outra das cinco versões.'),
  ],
  kin: [
    { id: '423', name: x('Self-Inserting Character', 'O Personagem que se Insere'), why: x('Fred also turns up in every story he is given, usually in a small part.', 'Fred também aparece em toda história que recebe, quase sempre num papel pequeno.') },
    { id: '426', name: x('I am a Toaster', 'Eu Sou uma Torradeira'), why: x('It too changes what people write about it: only the first person comes out.', 'Também muda o que se escreve sobre ela: só sai em primeira pessoa.') },
  ],
  next: { id: '701', name: x('The Hanged King’s Tragedy', 'A Tragédia do Rei Enforcado'), why: x('Another story that changes: a play in which the actors leave the script without noticing.', 'Outra história que muda: uma peça em que os atores saem do texto sem perceber.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]).replace(/SCP-1893/g, '<span class="m-nb">SCP-1893</span>')
    const win = (k: Win) => `<div class="m-one"><b class="m-tag">${t(REPORT[k][0])}</b><p class="m-win">${t(REPORT[k][1])}</p></div>`
    const row = (r: Row, at: number) => 'art' in r ? `<div class="m-art" style="--r:${at};--s:${r.rows}">${r.art}</div>`
      : 't' in r ? `<p class="m-tale" style="--r:${at}">${t(r.t)}</p>`
      : 'w' in r ? `<div class="m-card" style="--r:${at}">${r.w.map(win).join('')}</div>`
      : `<div class="m-card is-gap" style="--r:${at}"><div class="m-one"><b class="m-tag">${t(REPORT.man[0])}</b><div class="m-hole" role="img" aria-label="${t(T.him)}">${man()}</div><p class="m-pen">${t(T.gap)}</p></div></div>`
    const copy = (k: string, h: Text, rows: Row[], more = '') => {
      let at = 1
      return `<section class="m-copy is-${k}"><header><h2>${t(h)}</h2>${more}</header><div class="m-sheet">${rows.map((r) => row(r, 'art' in r ? at : at++)).join('')}</div></section>`
    }
    return `
    <header class="m-top">${horns()}<div class="m-brow"><b class="m-tag">${t(T.sent)}</b><p class="m-win">${t(T.line)}</p><p class="m-came">${t(T.came)}</p></div>
      <h1>${t(T.h)}</h1><p class="m-what">${t(T.what)}</p></header>
    <section class="m-key"><p>${t(T.me)}</p><div class="m-both"><p class="m-win">${t(T.rep)}</p><p class="m-tale">${t(T.tale)}</p></div><p>${t(T.order)}</p></section>
    ${copy('one', T.one, ONE, `<button type="button" class="m-lift" aria-pressed="false">${t(T.up)}</button>`)}
    ${copy('two', T.two, TWO, `<p class="m-less">${t(T.less)}</p>`)}
    ${copy('three', T.three, THREE)}
    <section class="m-end"><p>${t(T.safe)}</p><p>${t(T.think)}</p><p>${t(T.stop)}</p><p class="m-win m-word">${t(T.first)}</p><p>${t(T.again)}</p></section>
    <section class="m-back"><div class="m-cls">${p.bar}</div><div class="m-next">${p.next}</div>${p.left}
      <footer class="m-small"><p>${p.credit}</p><p>${p.ours}</p><p class="m-li">${p.source}${p.licence}</p></footer></section>`
  },
  mount: ({ root, L, reduced, onEnd }) => {
    const lift = root.querySelector<HTMLButtonElement>('.m-lift')!
    lift.addEventListener('click', () => {
      const up = root.querySelector('.is-one')!.classList.toggle('is-up')
      lift.setAttribute('aria-pressed', String(up))
      lift.textContent = (up ? T.down : T.up)[L]
      sfx('papel-grande', { vol: 0.3 })
    })
    if (reduced) return
    // he comes out of the dark slowly, once, when the whole window is in sight
    const hole = root.querySelector<HTMLElement>('.m-hole')!
    hole.classList.add('is-dark')
    const eye = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return
      eye.disconnect()
      hole.classList.add('is-seen')
    }, { threshold: 0.8 })
    eye.observe(hole)
    onEnd(() => eye.disconnect())
  },
  scene: () => {
    const rain = loop('chuva', 0.14)
    return { nodes: [], end: () => rain.stop(1) }
  },
})
