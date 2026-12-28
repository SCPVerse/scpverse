// SCP-5094 to read: the report card of a teacher, written by somebody who was in her class. Xenia Chau now studies Miss J.
// The file says that she is flat, like a cut-out, in a place that has depth: the page opens inside that room, on the pupil's side.
// Then the file in its own order: what she teaches, how she was found, the tests, and the interview, told across the glass of
// the monitor, her side on the left and Xenia's on the right.
// Kept for the end: the words said in a low voice, and that the copy in the interview was not Xenia's own.
// The file never says whether Xenia is a man or a woman, nor Amy, nor Devon: no word here does either.
import './r5094.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { alone, block, chain, clasp, cover, covered, ICON, room, sun } from './r5094-art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('The teacher’s report card', 'Boletim da professora'),
  who: x('This is Miss J, the teacher in a children’s CD-ROM game from 1999. She is as flat as a paper cutout, in a room that has depth.', 'Esta é a Miss J, a professora de um jogo infantil em CD-ROM, de 1999. Ela é plana como papel recortado, numa sala com profundidade.'),
  what: x('She is alive. She sees whoever sits down at the screen, chats, laughs, and teaches any subject. After two days with her, a child knew as much as a specialist.', 'Ela é viva. Vê quem senta na frente da tela, conversa, ri e ensina qualquer matéria. Com dois dias de aula, uma criança já sabia tanto quanto um especialista.'),
  me: x('I spent the afternoons of my childhood in her class. Now I am the one who studies the teacher.', 'Passei as tardes da infância na turma dela. Agora quem estuda a professora sou eu.'),
  by: x('Written by', 'Quem escreve'), xenia: x('Xenia Chau, junior research, SCP Foundation', 'Xenia Chau, pesquisa júnior, Fundação SCP'),
  num: x('Staff number', 'Matrícula'),

  day: x('Timetable', 'Horário'),
  day1: x('With a new pupil, she always starts from letters, colours and numbers. The Foundation has not found out how many subjects come after that. These are lessons she has given.', 'Com aluno novo, ela sempre começa por letras, cores e números. Quantas matérias vêm depois, a Fundação ainda não descobriu. Estas são aulas que ela já deu.'),
  day2: x('One lesson can go past thirty hours, and she remembers the breaks. She is always kind, and any chat with her ends up as a lesson.', 'Uma aula pode passar de trinta horas, e ela se lembra das pausas. É sempre gentil, e qualquer conversa com ela acaba em ensino.'),

  past: x('School record', 'Histórico'),
  keep: x('Where she is kept', 'Onde ela fica'),
  keeps: [
    x('There are 37 copies of the game at Site-15. When another turns up, the Foundation tries to buy it, pretending to be a collector. It wipes the program off the internet, and also any talk of what she does.', 'Há 37 cópias do jogo no Sítio-15. Quando aparece outra, a Fundação tenta comprar, fazendo de conta que é para coleção. Da internet, apaga o programa e também as conversas sobre o que ela faz.'),
    x('There is a request to let her train our own staff. In July 2022 it was still being considered.', 'Há um pedido para que ela treine a nossa própria equipe. Em julho de 2022, ainda estava em análise.'),
  ],

  marks: x('The tests', 'Os testes'),
  how: x('In June 2022 the Foundation went to a school in the same district as Site-15 and said it was academic research.', 'Em junho de 2022, a Fundação procurou uma escola da mesma região do Sítio-15 e disse que era pesquisa acadêmica.'),
  names: x('She answers to Miss J and to any woman’s name that starts with J. That is why the name changes below.', 'Ela atende por Miss J e por qualquer nome de mulher que comece com J. Por isso o nome muda aqui embaixo.'),
  proof: x('The notes on the tests also say that she teaches just as well when learning has always been hard for the pupil.', 'As anotações dos testes dizem ainda que ela ensina igualmente bem quem sempre teve dificuldade para aprender.'),

  here: x('My attendance', 'Minha frequência'),
  suns: x('Each sun is an afternoon with her.', 'Cada sol é uma tarde com ela.'),
  gap: x('I must have been twelve when I got a new computer. The game would not run on it. I thought I was too old for it by then, and I was very upset all the same.', 'Eu devia ter doze anos quando ganhei um computador novo. O jogo não rodava nele. Eu já me achava grande demais para aquilo, e fiquei muito triste do mesmo jeito.'),
  now: x('19 July 2022: present', '19 de julho de 2022: presente'),

  hers: x('Her side of the screen', 'O lado dela da tela'), mine: x('My side', 'O meu lado'),
  over: x('What I found out later', 'O que eu soube depois'),
  twist: x('The copy on that screen was not mine. It had been bought five days before.', 'A cópia naquela tela não era a minha. Tinha sido comprada cinco dias antes.'),
  one: x('She had never met me through that disc, and she knew me at once. So we suppose that all the copies are a single Miss J.', 'Por aquele disco ela nunca tinha me visto, e me reconheceu na hora. Por isso supomos que todas as cópias sejam uma Miss J só.'),
  touch: x('Say hello to one of them', 'Dê oi para uma delas'),
  reply: x('They all smiled at once.', 'Todas sorriram juntas.'),
}
/** The whole bar does not draw the two plain sentences by itself, so the card writes them under it. */
const PLAIN: [Text, Text][] = [
  [x('How far it reaches', 'Até onde chega'), x('She reaches whoever opens a copy of the game and talks to her. It sold less than the company expected.', 'Ela alcança quem abre uma cópia do jogo e conversa com ela. O jogo vendeu menos do que a empresa esperava.')],
  [x('For whoever is near', 'Para quem está perto'), x('You learn a great deal, very fast. In the file nobody is harmed, though it can hurt to be without Miss J.', 'A pessoa aprende muito e depressa. Na ficha, ninguém se machuca, mas a falta que a Miss J faz pode doer.')],
]
/** The four lessons and, between them, the three breaks. */
const DAY: [keyof typeof ICON, Text, boolean?][] = [
  ['abc', x('Letters, colours and numbers', 'Letras, cores e números')],
  ['door', x('Toilet', 'Banheiro'), true],
  ['atom', x('Particle physics', 'Física de partículas')],
  ['ship', x('Marine engineering', 'Engenharia naval')],
  ['food', x('Food', 'Comida'), true],
  ['map', x('Military history of Vietnam', 'História militar do Vietnã')],
  ['ball', x('Play', 'Recreio'), true],
  ['cube', x('Cubist sculpture', 'Escultura cubista')],
]
const PAST: [string, Text][] = [
  ['1999', x('The game comes out in June. The advertising is aimed at people who work or raise a child alone, and promises to keep the child busy. Perhaps that is why nobody noticed that the teacher was alive.', 'O jogo sai em junho. A propaganda mira quem trabalha ou cria filho por conta própria, e promete manter a criança ocupada. Talvez por isso ninguém notou que a professora era viva.')],
  ['2004', x('It sold little. The company goes bankrupt.', 'Vendeu pouco. A empresa vai à falência.')],
  ['2012', x('On a forum about abandoned programs, somebody talks of a living character. The Foundation confirms it but cannot find a single copy, and files the case as over.', 'Num fórum de programas abandonados, alguém fala de uma personagem viva. A Fundação confirma, mas não acha uma cópia sequer, e dá o caso por encerrado.')],
  ['2022', x('They tell me about the case at work. I go home and find my own copy.', 'No trabalho, me contam o caso. Vou para casa e acho a minha cópia.')],
]
type Row = { k: keyof typeof ICON; h: Text; who: Text; tag: Text; hours: string; say: Text[] }
const ROWS: Row[] = [
  { k: 'cat', h: x('Cats', 'Gatos'), who: x('Amy, 3rd grade', 'Amy, 3ª série'), tag: x('Miss Janie', 'Miss Janie'), hours: '15 h', say: [x('Shy in class, with good marks. Came out knowing how cats behave, what they eat and how their bodies work, like somebody who does that for a living. Was upset when the screen went off.', 'Fala pouco nas aulas e tira boas notas. Aprendeu como os gatos agem, o que comem e como o corpo deles funciona, no nível de quem vive disso. Quando a tela apagou, veio a tristeza.')] },
  { k: 'train', h: x('Trains', 'Trens'), who: x('Devon, 2nd grade', 'Devon, 2ª série'), tag: x('no name', 'sem nome'), hours: '15 h', say: [x('Followed it to the end without one complaint, and learned as much about railways as a graduate course teaches. Grew so sad when it was over that we had to take Devon out of the room.', 'Acompanhou até o fim sem uma reclamação, e aprendeu de ferrovia o que se vê numa pós-graduação. Na hora de parar, a tristeza foi tanta que tivemos de tirar Devon da sala.')] },
  { k: 'law', h: x('Law', 'Leis'), who: x('A man of 24', 'Um homem de 24 anos'), tag: x('Miss Joan', 'Miss Joan'), hours: '30 h', say: [
    x('He was Class-D, one of the prisoners the Foundation experiments on, and said he had always been a poor student. They also wanted to know whether the lesson had a hold on people. He said again and again that he was well and clear-headed, and he finished without distress.', 'Era Classe-D, um dos presos que servem de cobaia para a Fundação, e dizia que sempre foi mau aluno. Queriam saber também se a aula prendia a pessoa. Ele repetiu várias vezes que estava bem e de cabeça clara, e terminou sem se desesperar.'),
    x('He sat a mock exam for lawyers and passed, with 310 points. When asked, he said, a little sadly, that he had never had a better teacher.', 'Fez um exame simulado para advogados e passou, com 310 pontos. Quando perguntaram, disse, com certa tristeza, que nunca teve professora melhor.'),
    x('Before he was released, they wiped what she is from his memory and left him the lessons. Today he is studying criminal justice.', 'Antes de soltar o homem, apagaram da memória dele o que ela é e deixaram as aulas. Hoje ele faz faculdade de justiça criminal.')] },
]
/** The interview: what happens on her side of the glass, and on Xenia's. `first`: Xenia speaks before her. `art`: a drawing beside her words. */
const TALK: { her: Text; me: Text; first?: boolean; art?: 'wave' | 'clasp' | 'cover'; low?: boolean }[] = [
  { art: 'wave', her: x('The screen came on and she said good morning. Halfway through the sentence she stopped. Was that me? How I had grown! She could hardly wait for us to study together again.', 'A tela acendeu e ela deu bom dia. No meio da frase, parou. Era eu? Como eu tinha crescido! Ela mal podia esperar para a gente estudar junto de novo.'), me: x('I smiled from ear to ear and could not get a word out. I was there to ask questions, and to call her by a number.', 'Abri um sorriso enorme e não saiu nada. Eu estava ali para fazer perguntas, e para chamar a professora por um número.') },
  { her: x('She laughed and said she was not that interesting. She would rather hear about me, one of the best in her class.', 'Ela riu e disse que não era tão interessante assim. Preferia saber de mim, que fui das melhores pessoas da turma.'), me: x('I lost my place on the page. Then the people watching made me a sign: I could forget the script. I breathed out and called her Miss Joyce, as I used to.', 'Me perdi no papel. Aí a equipe que acompanhava fez um sinal: eu podia largar o roteiro. Respirei e chamei ela de Miss Joyce, como antes.') },
  { her: x('She switched to Swahili. Had I kept up with my lessons? She hoped her own was not rusty.', 'Ela passou para o suaíli. Eu continuava estudando? Esperava que o dela não estivesse enferrujado.'), me: x('I answered in Swahili that I remembered every word, and that she had been a wonderful teacher.', 'Respondi em suaíli que me lembrava de cada palavra, e que ela foi uma professora maravilhosa.') },
  { first: true, art: 'clasp', her: x('She clasped her hands. She was so proud! She always knew I would do something great. And how could she help me with my research today?', 'Ela juntou as mãos. Que orgulho! Sempre soube que eu faria uma coisa grande. E como podia ajudar na minha pesquisa hoje?'), me: x('I confessed that my job now was to study her.', 'Confessei que o meu trabalho, agora, era estudar ela.') },
  { first: true, her: x('Yes, she knows. She cannot say how she knows so many things: she has known them for as long as she can remember. She never got to talk to the people who made her. She likes to think she was born from a wish to help the world learn.', 'Sabe, sim. Só não sabe explicar como conhece tanta coisa: conhece desde que se lembra. Nunca pôde conversar com quem a criou. Gosta de pensar que nasceu da vontade de ajudar o mundo a aprender.'), me: x('I asked if she knew that she lives inside a program.', 'Perguntei se ela sabia que vive dentro de um programa.') },
  { first: true, art: 'cover', her: x('She sees her pupils’ faces, smiling, as clear as day. Over the years she also saw a great deal of the inside of the cloth people put over the monitor. I always needed reminding to turn the sound on, she said, and she loved to see me every afternoon.', 'Ela vê o rosto dos alunos, sorrindo, com toda a nitidez. Ao longo dos anos, também viu muito o avesso da capa que as pessoas põem no monitor. Disse que sempre precisava me lembrar de ligar o som, e que adorava me ver toda tarde.'), me: x('I asked what the world is like, seen from in there.', 'Perguntei como é o mundo, visto lá de dentro.') },
  { her: x('Did I remember a certain day in fourth grade? Then she was embarrassed and said sorry: she should not get personal.', 'Eu me lembrava de um certo dia, na quarta série? Depois ficou sem graça e pediu desculpa: não devia falar de coisa pessoal.'), me: x('I remembered. Dad got home on time that day, for once. He did not believe she was alive. Back then there was only her and me.', 'Eu me lembrava. Naquele dia, para variar, meu pai chegou na hora. Ele não acreditou que ela era viva. Naquele tempo, era só ela e eu.') },
  { low: true, her: x('She lowered her voice. I used to seem so lonely. She was sorry, and wished she had done more.', 'Ela baixou a voz. Eu parecia tão só. Ela sentia muito, e queria ter feito mais.'), me: x('I said she did her best, and that I will never be able to thank her enough.', 'Eu disse que ela fez o que pôde, e que nunca vou conseguir agradecer o bastante.') },
]
/** The register: afternoons with her, a long blank, and one more. */
const REG = Array.from({ length: 28 }, (_, i) => (i < 11 || i === 27 ? 1 : 0))
/** Every hand writes the teacher's name in its own way. */
const NAMES = ['Janie', 'Joan', 'Joyce', 'Julie', 'Jenny']

export const view = () => readPage({
  id: '5094',
  name: x('The Teacher Inside the Game', 'A Professora Dentro do Jogo'),
  hook: x('The teacher in a children’s computer game from 1999 is alive and can teach anything. This page is her report card, written by somebody who grew up in her class.', 'A professora de um jogo de computador infantil de 1999 é viva e ensina de tudo. Esta página é o boletim dela, escrito por alguém que cresceu na turma.'),
  author: 'etoisle',
  acs: { clear: 1, contain: 'safe', disrupt: 'vlam', risk: 'notice', origin: 'file' },
  ours: x('The report card, the timetable, the row of suns, the classroom, the clothes and colours of the doll, the dolls that smile together at the end and the title of this page are SCPVerse creations, and the two sentences under the classes are our summary. In the file she is already flat, in a place that has depth. The subjects, the hours, the names, the dates and everything said in the interview are in the file, which is written as a report: here Xenia tells it.', 'O boletim, o horário, a fila de sóis, a sala de aula, a roupa e as cores da boneca, as bonecas que sorriem juntas no fim e o título desta página são criação do SCPVerse, e as duas frases embaixo das classes são resumo nosso. Na ficha ela já é plana, num lugar com profundidade. As matérias, as horas, os nomes, as datas e tudo o que se diz na entrevista estão na ficha, que é escrita como relatório: aqui, quem conta é Xenia.'),
  left: [
    x('The game has a name: Miss J’s Whiz Kidz Schoolhouse, by a company called Shoot the Moons Software.', 'O jogo tem nome: Miss J’s Whiz Kidz Schoolhouse, de uma empresa chamada Shoot the Moons Software.'),
    x('Devon came to the test known for bad behaviour in class, and with several learning disabilities.', 'Devon chegou ao teste com fama de mau comportamento e com várias dificuldades de aprendizagem.'),
    x('The interview, line by line. In one of them, Miss J tells Xenia that it is never too late to learn something new.', 'A entrevista, fala por fala. Numa delas, Miss J diz a Xenia que nunca é tarde para aprender uma coisa nova.'),
    x('The program that combs the internet for the game has a name as well: Natalya.', 'O programa que vasculha a internet atrás do jogo também tem nome: Natalya.'),
  ],
  kin: [
    { id: '085', name: x('Hand-drawn “Cassy”', 'Cassy, Desenhada à Mão'), why: x('She is flat and alive too, on a sheet of paper, and knows what it is to feel lonely.', 'Também é plana e viva, numa folha de papel, e sabe o que é solidão.') },
    { id: '079', name: x('Old AI', 'A IA Velha'), why: x('It also thinks and talks inside an old computer, with no kindness at all.', 'Também pensa e conversa dentro de um computador velho. Gentileza é que falta.') },
  ],
  next: { id: '1281', name: x('The Harbinger', 'O Arauto'), why: x('She was also on her own for a long time, much further away, with something to say.', 'Outra que passou muito tempo longe de todos, com uma coisa para dizer.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const pen = (k: Text, cls = '') => `<p class="b-pen ${cls}">${t(k)}</p>`
    const art = { wave: () => alone(), clasp, cover }
    return `
    <div class="b-desk" aria-hidden="true"></div>
    <section class="b-open">${room()}
      <div class="b-board"><h1>${t(T.h)}</h1><p>${t(T.who)}</p><p>${t(T.what)}</p></div>
      <div class="b-stage" aria-hidden="true">${block('A', '#e5362b')}${alone()}${block('10', '#2559cf')}</div>
      <div class="b-slip"><dl><div class="is-n"><dt>${t(x('Teacher', 'Professora'))}</dt><dd>Miss J <span aria-hidden="true">${NAMES.map((n) => `<i>${n}</i>`).join('')}</span></dd></div><div><dt>${t(T.num)}</dt><dd>SCP-5094</dd></div><div><dt>${t(T.by)}</dt><dd>${t(T.xenia)}</dd></div></dl>${pen(T.me)}</div></section>
    <section class="b-day"><header><h2>${t(T.day)}</h2>${pen(T.day1)}${pen(T.day2)}</header>
      <ol>${DAY.map(([k, s, rest]) => `<li class="is-${k}${rest ? ' is-rest' : ''}">${ICON[k]()}<span>${t(s)}</span></li>`).join('')}</ol></section>
    <div class="b-two"><section class="b-card b-past"><h2>${t(T.past)}</h2><ol>${PAST.map(([y, s]) => `<li><b>${y}</b>${pen(s)}</li>`).join('')}</ol></section>
      <section class="b-card b-keep"><h2>${t(T.keep)}</h2>${T.keeps.map((q) => pen(q)).join('')}</section></div>
    <section class="b-card b-cls">${p.bar}<dl>${PLAIN.map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${t(v)}</dd></div>`).join('')}</dl></section>
    <section class="b-card b-marks"><header><h2>${t(T.marks)}</h2><div>${pen(T.how)}${pen(T.names)}</div></header>
      ${ROWS.map((r) => `<article class="b-row is-${r.k}"><div class="b-pic">${ICON[r.k]()}<b class="b-hours">${r.hours}</b></div><div class="b-sub"><h3>${t(r.h)}</h3><p>${t(r.who)}</p><p class="b-tag">${t(r.tag)}</p></div><div class="b-say">${r.say.map((q) => pen(q)).join('')}</div></article>`).join('')}
      ${pen(T.proof, 'b-proof')}</section>
    <section class="b-here"><h2>${t(T.here)}</h2><div class="b-reg" aria-hidden="true">${REG.map((v) => `<i>${v ? sun() : ''}</i>`).join('')}</div><div class="b-when"><p>${t(T.suns)}</p>${pen(T.gap)}<p class="b-now">${t(T.now)}</p></div></section>
    <section class="b-glass"><h2 class="is-hers">${t(T.hers)}</h2><h2 class="is-mine">${t(T.mine)}</h2>
      ${TALK.map((r) => {
        const hers = `<div class="b-hers">${r.art ? art[r.art]() : ''}<p>${t(r.her)}</p></div>`, mine = `<div class="b-mine">${pen(r.me)}${r.art === 'cover' ? covered() : ''}</div>`
        return `<div class="b-turn${r.first ? ' is-first' : ''}${r.low ? ' is-low' : ''}${r.art ? ` has-${r.art}` : ''}">${r.first ? mine + hers : hers + mine}</div>`
      }).join('')}</section>
    <section class="b-verso"><div class="b-card b-over"><h2>${t(T.over)}</h2>${pen(T.twist, 'b-twist')}${pen(T.one)}</div>
      <button type="button" class="b-all" data-b="all">${chain(7, 'is-wide')}${chain(3, 'is-slim')}<span class="b-hi">${t(T.touch)}</span></button><p class="b-said" role="status"></p></section>
    <footer class="b-env">${p.next}${p.left}<div class="b-small"><p>${p.credit}</p><p>${p.ours}</p><div class="b-li">${p.source}${p.licence}</div></div></footer>`
  },
  mount: ({ root, L, later }) => {
    const all = root.querySelector<HTMLElement>('[data-b="all"]')!, said = root.querySelector<HTMLElement>('.b-said')!
    let n = 0
    all.addEventListener('click', () => {
      const me = ++n
      all.classList.add('is-hi')
      said.textContent = T.reply[L]
      later(3200, () => { if (me === n) all.classList.remove('is-hi') })
    })
  },
})
