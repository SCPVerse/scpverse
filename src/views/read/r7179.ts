// SCP-7179 to read: the same beach at noon, lap after lap. Whoever goes down leaves by the sea at the foot of the screen and
// comes in by the sea at the top, on the same island, which is the rule of the place. Every lap is as tall as the others, whether
// two years went by or a trillion, and the sun stays at one spot of the screen from the first line to the last. Nothing moves and
// nothing sounds: the file says no wind and still water. Nobody tells this: a year in the sea and one or two sentences in the sand.
// Kept for the end: the one second. Never written: the two last numbers (our copy of the file lost their format; see note 2).
// Cut whole, and not to be softened back in: the harm to the people of the house and to himself. One sober line says he tried to die.
import './r7179.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { boats, isle, raft, type Lap } from './r7179-isle'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const NOON = x('Noon.', 'Meio-dia.')
interface Turn { k: Lap; y?: Text; t: Text[]; more?: string }
const LAPS: Turn[] = [
  { k: 'stand', t: [
    x('Noon. Paul has just died, and he is standing on the sand, cured.', 'Meio-dia. Paul acabou de morrer e está de pé na areia, curado.'),
    x('Everyone who dies wakes up on an island like this, one for each person. There is no known case of anyone who didn’t.', 'Todo mundo que morre acorda numa ilha dessas, uma para cada pessoa. Não se conhece um só caso de quem não tenha acordado.'),
  ] },
  { k: 'look', y: x('Before', 'Antes'), t: [
    x('Paul Hiddleston was 34 and had a brain cancer that could not be treated. In secret, the Foundation’s Department of Tactical Theology put Dante.isic in him: an experimental creation that joins with the consciousness and sends data back. He died soon after.', 'Paul Hiddleston tinha 34 anos e um câncer no cérebro que não dava para tratar. Às escondidas, a Teologia Tática, um setor da Fundação, pôs nele o Dante.isic: uma criação experimental que se junta à consciência e manda dados de volta. Ele morreu logo depois.'),
    x('That is how this is known. To Paul, nothing can be sent.', 'É assim que se sabe disto. Para Paul, nada pode ser mandado.'),
  ] },
  { k: 'look', y: x('Arrival', 'Chegada'), t: [
    x('His body is the same one he died in, but in perfect health.', 'O corpo é o mesmo com que ele morreu, só que com saúde perfeita.'),
    x('It is as warm as he likes it. There are no storms and, it seems, no wind, and the water does not move. There is fruit, and there are birds, butterflies and a few pigs.', 'Faz o calor que agrada a ele. Não há tempestade nem, ao que parece, vento, e a água não se mexe. Há frutas, pássaros, borboletas e alguns porcos.'),
  ] },
  { k: 'stand', y: x('The place', 'O lugar'), t: [
    x('Around the island there is only sea, all of it inside a cube about 10 km wide. It is not known how many cubes there are, and they are almost the same. By ordinary means they can be neither reached nor seen, so there is nothing to guard.', 'Em volta da ilha só há mar, tudo dentro de um cubo de uns 10 km de lado. Não se sabe quantos cubos existem, e eles são quase iguais. Por meios comuns não dá para chegar lá nem ver o lugar, então não há o que guardar.'),
    x('Time on the island does not keep step with ours.', 'O tempo da ilha não acompanha o nosso.'),
  ] },
  { k: 'eat', y: x('The first days', 'Os primeiros dias'), t: [
    x('The shock passes. The beach house has furniture and all he needs to live. Paul eats, drinks and rests. Any wound heals.', 'O susto passa. A casa de praia tem móveis e tudo de que ele precisa para viver. Paul come, bebe e descansa. Todo machucado sara.'),
    x('It does not get dark. The sun is always right above the island.', 'Não escurece. O sol fica sempre bem em cima da ilha.'),
  ] },
  { k: 'talk', y: x('Year 3', 'Ano 3'), t: [
    x('Some of the fruit makes you drunk, and since year 2 Paul has been drinking too much.', 'Algumas frutas embriagam, e desde o ano 2 Paul bebe demais.'),
    x('In the house there are people who agree with everything and want nothing. He tries to talk to them and gets frustrated: they have no will of their own.', 'Na casa há gente que concorda com tudo e não quer nada. Ele tenta conversar e se frustra: ali não há vontade própria.'),
  ] },
  { k: 'raft', y: x('Year 6', 'Ano 6'), more: raft, t: [
    x('In year 5 he dropped everything and only walked around the island. Now he panics, builds a raft and leaves.', 'No ano 5 ele largou tudo e só andava pela ilha. Agora entra em pânico, faz uma jangada e vai embora.'),
    x('He goes out through one edge and comes in through the opposite one. He tries several times. Then he lies on the sand for days.', 'Sai por uma borda e aparece na borda oposta. Tenta várias vezes. Depois passa dias caído na areia.'),
  ] },
  { k: 'cook', y: x('Year 7', 'Ano 7'), t: [x('Paul starts to cook. He plants, raises animals and gets better.', 'Paul começa a cozinhar. Planta, cria bichos e melhora.')] },
  { k: 'tired', y: x('Year 37', 'Ano 37'), t: [
    x('Since year 18 he has been a master. He has remade from memory the dishes he knew, invented others and begun trying to cross plants.', 'Desde o ano 18 ele é um mestre. Refez de memória os pratos que conhecia, inventou outros e começou a tentar cruzar plantas.'),
    x('He goes on, already tired and bored.', 'Continua, já cansado e entediado.'),
  ] },
  { k: 'house', y: x('Year 101', 'Ano 101'), t: [x('In year 81 the sadness came back, and to keep busy he set about learning to build. After many mistakes, he puts up his first house.', 'No ano 81 a tristeza voltou, e para se ocupar ele foi aprender a construir. Depois de muito erro, ergue a primeira casa.')] },
  { k: 'town', y: x('Year 287', 'Ano 287'), t: [x('The whole island is covered with buildings.', 'A ilha inteira está coberta de construções.')] },
  { k: 'boats', y: x('Year 850', 'Ano 850'), more: boats, t: [
    x('The houses have had more floors and decoration since year 416, and there are boats.', 'As casas têm andares e enfeites desde o ano 416, e há barcos.'),
    x('There is not enough wood to grow any further. He takes them down and builds them another way, for centuries.', 'Falta madeira para crescer mais. Ele desmonta e refaz de outro jeito, por séculos.'),
  ] },
  { k: 'think', y: x('Year 2,009', 'Ano 2.009'), t: [x('Paul starts to think seriously about what it is never to end.', 'Paul começa a pensar a sério no que é não acabar nunca.')] },
  { k: 'down', y: x('Year 5,478', 'Ano 5.478'), t: [x('He tears down the whole village for no reason, in a few months. And he starts again.', 'Ele derruba a vila inteira sem motivo, em alguns meses. E recomeça.')] },
  { k: 'dark', y: x('Year 11,902', 'Ano 11.902'), t: [
    x('Paul’s mind cannot bear it any more. He even tried to die. Nobody dies there.', 'A cabeça de Paul já não aguenta. Ele chegou a tentar morrer. Lá ninguém morre.'),
  ] },
  { k: 'search', y: x('Year 1.2 billion', 'Ano 1,2 bilhão'), t: [x('He looks for something new. He no longer thinks straight.', 'Procura alguma coisa nova. Já não raciocina direito.')] },
  { k: 'leave', y: x('Year 8.5 billion', 'Ano 8,5 bilhões'), more: raft, t: [x('He tries to leave. He can’t.', 'Tenta sair. Não consegue.')] },
  { k: 'stand', t: [NOON] },
  { k: 'sun', y: x('Year 30 billion', 'Ano 30 bilhões'), t: [x('He looks at the sun. It has not set.', 'Olha para o sol. O sol não se pôs.')] },
  { k: 'stand', t: [NOON] },
  { k: 'stand', y: x('Year 1 trillion', 'Ano 1 trilhão'), t: [x('Paul stops moving. Nothing is new any more.', 'Paul para de se mexer. Nada mais é novo.')] },
  { k: 'stand', t: [NOON] },
  { k: 'stand', y: x('A year too big to write down', 'Um ano grande demais para escrever'), t: [x('In theory, everything that could happen there has already happened.', 'Em teoria, tudo o que podia acontecer ali já aconteceu.')] },
  { k: 'stand', y: x('A year bigger still', 'Um ano maior ainda'), t: [x('One second of eternity has passed.', 'Passou um segundo da eternidade.')] },
]

export const view = () => readPage({
  id: '7179',
  name: x('E is for Eternity', 'E é de Eternidade'),
  hook: x('Everyone who dies wakes up on a tropical island where it is always noon, and there is no way out. Go down the page with Paul, year by year.', 'Todo mundo que morre acorda numa ilha tropical onde é sempre meio-dia, e de lá não se sai. Desça a página com Paul, ano por ano.'),
  author: 'Calibold',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('Everyone who dies, as far as is known.', 'Todas as pessoas que morrem, até onde se sabe.'),
      risk: x('The living cannot get there by ordinary means. Whoever arrives has perfect health and no way to leave.', 'Quem está vivo não chega lá por meios comuns. Quem chega tem saúde perfeita e não tem como sair.'),
    },
  },
  ours: x('The drawing of the island, the choice of years and the laps with no year are SCPVerse creations. The file follows only Paul: it does not say that everyone ends up like him.', 'O desenho da ilha, a escolha dos anos e as voltas sem ano são criação do SCPVerse. A ficha só acompanha Paul: ela não diz que todos acabam como ele.'),
  left: [
    x('Harsher passages, in which Paul hurts himself and hurts the people of the house. We left them out because they are too heavy.', 'Trechos mais duros, em que Paul fere a si mesmo e fere quem mora na casa. Deixamos de fora por serem pesados demais.'),
    x('The empty lines between one year and the next, more of them each time, until they fill the screen.', 'As linhas vazias entre um ano e outro, cada vez mais, até encher a tela.'),
    x('The two last years written as a formula.', 'Os dois últimos anos escritos em forma de conta.'),
  ],
  kin: [
    { id: '2718', name: x('What Happens After', 'O Que Vem Depois'), why: x('Somebody else tells what they felt after dying, and the answer is another one.', 'Outra pessoa conta o que sentiu depois de morrer, e a resposta é outra.') },
    { id: '5500', name: x('E is for the End', 'E é de Fim'), why: x('By Calibold with CRAt26, with a title that pairs with this one.', 'De Calibold com CRAt26, com um título que faz par com este.') },
  ],
  next: { id: '3001', name: x('Red Reality', 'Realidade Vermelha'), why: x('Another man alone, for a very long time, in a place with no way out.', 'Outro homem sozinho, por muito tempo, num lugar sem saída.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    return `<div class="i-sea"><i class="i-sun" aria-hidden="true"></i>
      ${LAPS.map((q, i) => `<section class="i-lap is-${q.k}${q.t[0] === NOON ? ' is-noon' : ''}"><div class="i-top">${i ? (q.y ? `<h2>${t(q.y)}</h2>` : '') : `<h1>${t(x('E is for Eternity', 'E é de Eternidade'))}</h1><p>SCP-7179</p>`}</div>${isle(q.k)}<div class="i-say">${q.t.map((s) => `<p>${t(s)}</p>`).join('')}</div>${q.more ?? ''}</section>`).join('')}
      <footer class="i-out"><div class="i-bar">${p.bar}</div>${p.next}<div class="i-left">${p.left}</div><div class="i-cred"><p>${p.credit}</p><p>${p.ours}</p><p class="i-li">${p.source}${p.licence}</p></div></footer>
    </div>`
  },
})
