// SCP-7999 to read: a wall painted by Carteckan, who tells it alone. Between one part and the next there is bare wall with two
// figures, and the bare wall shrinks: 655,000 km, 550,000... The page does not say what the number is until the hands touch. It
// looks like friendship, and it is danger too. Then the longest stretch of bare wall, and the last number.
// The numbers in data-f are the facts of folhas/7999.md: the photo test counts them.
// Not before the turn: that they are the last ones, what the number is, the goodbye. Left out: the line in which Carteckan asks to
// die there. The sound at the end is not explained, and Sias's age is not next to his grown daughter.
import './r7999.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { alone, apple, brush, church, crowd, eggs, eight, face, ground, him, hole, leaf, machine, mess, nest, oyster, portrait, sias, stars, steps, stripe, tools, trail } from './r7999-art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const COME = x('Come find us. We’ll be waiting.', 'Venham nos achar. Estaremos esperando.')
const T = {
  pull: x('I pulled Sias’s face with both hands, and it stretched.', 'Puxei o rosto de Sias com as duas mãos, e ele esticou.'),
  open: x('We were the ones who opened the hole in your sky. It joins the Earth to our planet. We had asked many worlds whether anybody there could think. Yours was the first to answer.', 'Fomos nós que abrimos o buraco no céu de vocês. Ele liga a Terra ao nosso planeta. Tínhamos perguntado a muitos mundos se alguém ali pensava. O de vocês foi o primeiro a responder.'),
  me: x('My name is Carteckan, and my people are the Keradids. To you we look like a praying mantis with a big head, a little over a metre tall: six limbs, three fingers on each hand, and the skeleton on the outside.', 'Eu me chamo Carteckan, e meu povo são os keradids. Para vocês, parecemos um louva-a-deus de cabeça grande, com pouco mais de um metro: seis membros, três dedos em cada mão e o esqueleto do lado de fora.'),
  // the message
  sky: x('It was 2027. The whole northern half of the Earth, and part of the south, looked up and saw it, about 405,000 km away. On the other side, 32 billion light years off, towards the Great Bear, is our home: Nest, nearly all water, the size of Mars.', 'Foi em 2027. Todo o hemisfério norte e parte do sul olharam para cima e viram o buraco, a uns 405 mil km. Do outro lado, a 32 bilhões de anos-luz, na direção da Ursa Maior, fica a nossa casa: Ninho, quase todo de água, do tamanho de Marte.'),
  glad: x('Back home, somebody shouted: so we were not alone!', 'Lá em casa, alguém gritou: então não estávamos sós!'),
  hide: x('This part I know from Sias. The Foundation tried to hide the hole. It spread a medicine for forgetting in the air, and looked for a way to make every eye stop seeing it.', 'Esta parte eu sei por Sias. A Fundação tentou esconder o buraco. Soltou no ar um remédio de esquecer e procurou um jeito de apagar aquilo da vista de todos.'),
  five: x('In the first twelve hours, five messages of ours had arrived by radio, all the same. A program called Rosetta took 22 days to understand them:', 'Nas primeiras doze horas, tinham chegado cinco mensagens nossas pelo rádio, todas iguais. Um programa, Rosetta, levou 22 dias para entender:'),
  ask: x('Hello? Can anyone hear us? Does this world think?', 'Olá? Alguém nos ouve? Este mundo pensa?'),
  sias: x('The chiefs nearly wiped the memory of the whole planet. An agent, Basil Sias, talked them out of it. He and Doctor Daniel Asheworth wrote back:', 'Os chefes quase apagaram a memória do planeta inteiro. Um agente, Basil Sias, os convenceu a conversar. Ele e o doutor Daniel Asheworth escreveram a resposta:'),
  talk: x('Hello. Let’s talk.', 'Olá. Vamos conversar.'),
  seven: x('hello hello hello hello hello hello hello', 'olá olá olá olá olá olá olá'),
  told: x('We were so happy that we answered seven times. The Foundation told the world. Its rule became to help our people live among you, and to write down who arrived and who left.', 'A alegria foi tanta que respondemos sete vezes. A Fundação contou ao mundo. A regra dela passou a ser ajudar os nossos a viver entre vocês, e anotar quem chegasse e quem partisse.'),
  // the visit
  went: x('None of you could get through the hole, so two of us went, in suits made for your air. Ketadanka, who had sent the message, was very formal. I ran to Sias. I pulled his face, his beard, his arms. So soft! And the bones are on the inside!', 'Nenhum de vocês conseguia atravessar, então fomos dois de nós, com roupas para aguentar o ar daí. Ketadanka, que tinha mandado a mensagem, foi formal. Eu corri até Sias. Puxei o rosto, a barba, os braços. É macio! E os ossos ficam do lado de dentro!'),
  hand: x('Sias held out a hand. I took it, got a fright and yanked him into the table. “This is a handshake,” he said, laughing. The second time, I squeezed as hard as he did.', 'Sias estendeu a mão. Eu peguei, levei um susto e puxei Sias contra a mesa. “Isto é um aperto de mão”, ele disse, rindo. Na segunda vez, apertei com a mesma força que ele.'),
  want: x('We wanted to learn and to show, while there was time.', 'Queríamos aprender e mostrar, enquanto havia tempo.'),
  // 550
  risk: x('Back home, somebody warned us that the hole was in a dangerous place. We chose to take the risk. We wanted to know that something would go on living after us.', 'Lá em casa, alguém avisou que o lugar do buraco era perigoso. Decidimos arriscar. Queríamos saber que alguma coisa continuaria viva depois de nós.'),
  oyster: x('“The world is our oyster,” Sias said. It is a saying of yours. It means there are good things within reach. So oyster means great opportunity! And this talk between two worlds is our oyster.', '“O mundo é a nossa ostra”, disse Sias. É um ditado em inglês. Quer dizer que há coisas boas ao nosso alcance. Então ostra é grande oportunidade! E esta conversa entre dois mundos é a nossa ostra.'),
  // 480
  apple: x('Sias let go of an apple, and it fell. If it floated, he said, the Foundation would hide it. I asked why. He wished he had an answer.', 'Sias soltou uma maçã, e ela caiu. Se flutuasse, disse ele, a Fundação a esconderia. Perguntei por quê. Ele queria ter uma resposta.'),
  fly: x('We went to Barcelona in an aeroplane. What an exceptional machine! The word would not translate, so I call it the flying machine. You have been flying for 120 years. That is no time at all! I am 1,743, and among us that is very young. Next to me, Sias is a baby.', 'Fomos a Barcelona de avião. Que máquina excepcional! A palavra não se traduziu, e eu chamo de máquina de voar. Vocês voam há 120 anos. Isso não é tempo nenhum! Eu tenho 1.743, e entre nós sou muito jovem. Perto de mim, Sias é um bebê.'),
  brief: x('Then he told me that you live for about 80 years. I waved every arm and leg I have. That is how my body says it cannot believe something, and Rosetta does not translate it.', 'Aí ele contou que vocês vivem uns 80 anos. Agitei todos os braços e pernas que tenho. É assim que o meu corpo diz que não acredita, e isso Rosetta não traduz.'),
  many: x('There are so many of you!', 'Vocês são tantos!'),
  more: x('I watched the city wake up, and asked Sias to show me more.', 'Fiquei olhando a cidade acordar, e pedi a Sias que me mostrasse mais.'),
  // 460
  mantis: x('In the park, a praying mantis climbed onto my hand. It was so like us, and so small. “Do you think, creature? Are you like us?” Nothing. How alone you must have been, on this planet, in your whole galaxy.', 'No parque, um louva-a-deus subiu na minha mão. Tão parecido conosco, e tão pequeno. “Você pensa, criatura? É como nós?” Nada. Como vocês devem ter ficado sozinhos, neste planeta, na galáxia inteira.'),
  leaf: x('Sias went quiet, picked a leaf from the tree and gave it to me.', 'Sias ficou calado, arrancou uma folha da árvore e me deu.'),
  // 450
  cruel: x('Back home, they were counting the time. It was less than we would like. “How cruel the universe is,” one of us said, “to give us this chance and take it away.”', 'Lá em casa, contavam o tempo. Era menos do que a gente queria. “Como o universo é cruel”, disse um de nós, “de dar esta chance e tomar de volta.”'),
  art: x('In front of a huge church, the Sagrada Família, Sias said a word that did not translate: art. We do not have it. He tried: it is making something beautiful for others to see, or something ugly. That church had come through war and disease. At those words my body went stiff. He saw it.', 'Diante de uma igreja enorme, a Sagrada Família, Sias disse uma palavra que não se traduziu: arte. Nós não temos. Ele tentou: é fazer uma coisa bonita para os outros verem, ou uma feia. Aquela igreja tinha passado por guerra e doença. Nessas palavras, meu corpo endureceu. Ele viu.'),
  differ: x('The greatest wonder of humanity, he said, is how different you all are.', 'A maior maravilha da humanidade, ele disse, é vocês serem tão diferentes uns dos outros.'),
  you: x('“I’ll paint you, and you paint me.” I dipped the brush in blue and ran it down his arm.', '“Eu pinto você, e você me pinta.” Molhei o pincel no azul e passei no braço dele.'),
  done: x('There. I have painted Sias.', 'Pronto. Pintei Sias.'),
  pics: x('That was not it. He painted me on a canvas, and it was me! My hearts beat with joy. I felt that I mattered. Then I painted him, a muddle of colours. “Is this art? Am I an artist?” “Of course you are.” We swapped pictures.', 'Não era isso. Ele me pintou numa tela, e era eu! Meus corações bateram de alegria. Eu me senti importante. Depois pintei Sias, uma confusão de cores. “Isto é arte? Eu sou artista?” “Claro que é.” Trocamos os quadros.'),
  dance: x('People were dancing tango in the square. Sias put my feet on top of his, to teach me, and round we went, clumsily. The whole crowd cheered.', 'Na praça dançavam tango. Sias pôs meus pés em cima dos dele, para me ensinar, e saímos rodando, desajeitados. A multidão inteira aplaudiu.'),
  girl: x('“You remind me of my daughter,” he said. She asked about everything, and he and his husband never had all the answers. I thought he sounded sad. He laughed: she has only grown up.', '“Você me lembra a minha filha”, ele disse. Ela perguntava de tudo, e ele e o marido nunca tinham todas as respostas. Achei a voz dele triste. Ele riu: ela só cresceu.'),
  // 410
  soon: x('Our machines drink the light of our star. They are ten thousand years ahead of yours, and still we said at home: these people will catch up with us in a moment. If only there were more time.', 'Nossas máquinas bebem a luz da nossa estrela, uns dez mil anos à frente das suas. Mesmo assim, dissemos lá em casa: eles nos alcançam num instante. Pena faltar tempo.'),
  rush: x('The next morning I went to fetch Sias, in a hurry, in our ship, the only one that can get through. I had asked the others to let him see our world before it was too late.', 'Na manhã seguinte fui buscar Sias, com pressa, na nossa nave, a única que atravessa. Eu tinha pedido aos outros que ele visse o nosso mundo antes que fosse tarde.'),
  // 380
  nest: x('White sand. Red and orange plants, black in the middle. A sun that is huge and pale, in a late afternoon sky. And up there, through the hole, a blue dot: his home.', 'Areia branca. Plantas vermelhas e laranja, pretas no meio. Um sol enorme e pálido, num céu de fim de tarde. E lá no alto, do outro lado do buraco, um ponto azul: a casa dele.'),
  odd: x('By our sums, nothing could live on the Earth. By his, nothing could live on Nest.', 'Pelas nossas contas, nada poderia viver na Terra. Pelas dele, nada poderia viver em Ninho.'),
  quiet: x('Our city has low houses, with no decoration, covered in plants. Everything was quiet. Sias remembered how I had stiffened by the church, and he understood: there was a war. He asked how many of us were left.', 'Nossa cidade tem casas baixas, sem enfeite, cobertas de plantas. Estava tudo quieto. Sias lembrou do meu corpo duro diante da igreja e entendeu: houve uma guerra. Perguntou quantos de nós restam.'),
  all: x('They are all here.', 'Estão todos aqui.'),
  eight: x('Ketadanka said that, and there were eight of us in the room. I am the youngest. When it happened, I had just hatched.', 'Foi o que Ketadanka disse, e éramos oito na sala. Quem nasceu por último fui eu. Quando aconteceu, eu tinha acabado de sair do ovo.'),
  eggs: x('I took him to the cave of the eggs. There are 345, green and blotched, and every one of them is good. An egg should hatch within two years. We have waited for more than a thousand. We tried everything. We accepted our end long ago.', 'Levei Sias à caverna dos ovos. São 345, verdes, manchados, e todos estão bons. Deviam chocar em até dois anos. Esperamos há mais de mil. Tentamos de tudo. Faz muito tempo que aceitamos o nosso fim.'),
  goal: x('We are not afraid. What we wanted was to meet somebody who could think. We searched star after star, and found only microbes. My people had existed for two million years when, at last, we found you.', 'Não temos medo. O que a gente queria era conhecer alguém que pensasse. Procuramos estrela por estrela e só achamos micróbios. Meu povo já tinha dois milhões de anos quando, enfim, achamos vocês.'),
  // 340
  num: x('Now I can say what the number on this wall is. It is the distance between your world and mine. With the hole open, the two planets drift towards each other. If it stays open, Nest may be torn apart, or worse, and you are in danger too.', 'Agora posso dizer o que é o número nesta parede. É a distância entre o seu mundo e o meu. Com o buraco aberto, os dois planetas vão se aproximando. Se ele não fechar, Ninho pode ser despedaçado, ou coisa pior, e vocês também correm perigo.'),
  fight: x('I argued against closing it. There was so much left to see, there and here! But we cannot open another. The last of us who knew how to set the course died years ago. I just was not ready to say goodbye.', 'Eu briguei para não fechar. Faltava tanta coisa para ver, aí e aqui! Só que abrir outro não dá. Quem sabia marcar o destino morreu há anos. Eu só não estava pronto para a despedida.'),
  knew: x('When I told Sias, he already knew. The Foundation had been measuring too. His chiefs wanted him to threaten us, and he would not.', 'Quando fui contar a Sias, ele já sabia. A Fundação também media. Os chefes queriam que ele nos ameaçasse, e ele não quis.'),
  small: x('We are so small, I said. Many of us died searching, and never knew that there was somebody. And now it is over so soon.', 'Somos tão pequenos, eu disse. Muitos dos nossos morreram procurando, sem saber que havia alguém. E agora já acabou.'),
  matter: x('“When we die,” Sias said, “what we are made of goes back to the universe. It becomes the next stars. We become part of it, don’t we?”', '“Quando a gente morre”, disse Sias, “aquilo de que somos feitos volta para o universo. Vira as próximas estrelas. A gente vira parte dele, não vira?”'),
  hold: x('He held out his hand, and I took it. “I won’t say goodbye,” he said.', 'Ele estendeu a mão, e eu peguei. “Não vou dizer adeus”, ele falou.'),
  see: x('I’ll see you in the stars.', 'Vejo você nas estrelas.'),
  gift: x('Ketadanka took him home, and I got there too late to see them leave. Sias had left me a present: brushes and paints.', 'Ketadanka o levou para casa, e eu cheguei tarde para ver a partida. Sias me deixou um presente: pincéis e tintas.'),
  paint: x('While the others closed the hole, I came down to the cave of the eggs and painted. A sky of stars, with a Keradid and a human looking at each other. Sias will never see it.', 'Enquanto os outros fechavam o buraco, desci à caverna dos ovos e pintei. Um céu de estrelas, com um keradid e um humano que se olham. Sias nunca vai ver.'),
  wall: x('There is still so much bare wall. I am already planning the next one.', 'Ainda sobra muita parede vazia. Já estou planejando a próxima.'),
  crack: x('Far off, I could almost swear I heard something crack.', 'Ao longe, eu quase juro que ouvi alguma coisa rachar.'),
  second: x('The file also has a second class, Integrated: here, the visitors come to live in our world.', 'A ficha traz ainda uma segunda classe, Integrated: aqui, os visitantes passam a viver no nosso mundo.'),
}
/** The bare wall: how far apart the two worlds are, in thousands of km. */
const GAPS = [655, 550, 480, 460, 450, 410, 380, 340]

export const view = () => readPage({
  id: '7999',
  name: x('Meet Me in the Stars', 'Me Encontre nas Estrelas'),
  hook: x('A hole opens in the sky, and on the other side there is a people who look like praying mantises and wanted company. One of them tells the story, painting it on a wall.', 'Um buraco se abre no céu, e do outro lado há um povo parecido com louva-a-deus que queria companhia. Um deles conta a história, pintando uma parede.'),
  author: 'OriTiefling',
  acs: { clear: 3, contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'file' },
  ours: x('In the file, Sias tells almost everything and Carteckan tells only the end. Here Carteckan tells it all, and speaks to the Earth. The wall where the two get closer and all the paintings are SCPVerse creations. In the file, Carteckan really does paint the two of them among the stars.', 'Na ficha, quem conta quase tudo é Sias, e Carteckan só conta o fim. Aqui Carteckan conta tudo, e fala com a Terra. A parede em que os dois vão chegando perto e todas as pinturas são criação do SCPVerse. Na ficha, Carteckan pinta mesmo os dois entre as estrelas.'),
  left: [
    x('Sias’s family: his father grew up in Barcelona, and his mother was from Guatemala.', 'A família de Sias: o pai cresceu em Barcelona, e a mãe era da Guatemala.'),
    x('The full talks among the Keradids, with no names, between one scene and the next.', 'As conversas inteiras dos keradids, sem nome, entre uma cena e outra.'),
    x('A visit to a classroom of young people with strange gifts, who will now be able to go outside.', 'Uma visita a uma sala de aula de jovens com dons estranhos, que agora vão poder sair.'),
    x('Two paintings made for the file: the portrait of Carteckan and the one of Sias.', 'Dois quadros feitos para a ficha: o retrato de Carteckan e o de Sias.'),
  ],
  kin: [
    { id: '1281', name: x('The Harbinger', 'O Arauto'), why: x('An old machine carries the message of a people that is gone.', 'Uma máquina velha traz o recado de um povo que já se foi.') },
    { id: '1342', name: x('To the Makers of Music', 'Aos que fazem música'), why: x('Another people who knew they were going to end, and wrote to us.', 'Outro povo que sabia que ia acabar, e escreveu para nós.') },
    { id: '6001', name: x('Avalon', 'Avalon'), why: x('Another meeting of two worlds, one of them gentler than the other.', 'Outro encontro entre dois mundos, um deles mais gentil.') },
  ],
  next: { id: '5031', name: x('Yet Another Murder Monster', 'Só Mais Um Monstro Assassino'), why: x('This one also learned something new from somebody patient.', 'Esse também aprendeu uma coisa nova com alguém paciente.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]), pt = L === 'pt-BR'
    const P = (f: string, k: Text, cls = '') => `<p${cls ? ` class="${cls}"` : ''} data-f="${f}">${t(k)}</p>`
    const gap = (km: number) => { const k = (km - 340) / 315; return `<div class="w-gap" style="--k:${k.toFixed(3)}">${him(k)}${sias(k)}${ground()}<p class="w-km" data-f="8">${pt ? `${km}.000` : `${km},000`} km</p></div>` }
    const G = GAPS.map(gap)
    const at = (cls: string, ...inner: string[]) => `<section class="w-part is-${cls}">${inner.join('')}</section>`
    const say = (...ps: string[]) => `<div class="w-say">${ps.join('')}</div>`
    return `<div class="w-wall">${brush()}
      <section class="w-first"><p class="w-come" data-f="73">${t(COME)}</p>${face()}<div class="w-lead"><p class="w-pull" data-f="19">${t(T.pull)}</p><div class="w-two">${P('1 13 20', T.open, 'w-what')}${P('5', T.me, 'w-me')}</div></div><h1>${pt ? 'Me Encontre nas Estrelas' : 'Meet Me in the Stars'} <span>SCP-7999</span></h1></section>
      ${G[0]}
      ${at('hole', hole(), say(P('1 2 4 10', T.sky), P('9', T.glad)))}
      ${at('hide', say(P('11', T.hide), P('12', T.five)), P('13', T.ask, 'w-big'), say(P('14 15', T.sias)), P('15', T.talk, 'w-big is-blue'), P('16', T.seven, 'w-seven'), say(P('16 17 7', T.told)))}
      ${at('visit', say(P('3 18 19', T.went), P('22', T.hand), P('21', T.want)))}
      ${G[1]}
      ${at('oyster', oyster(), say(P('23', T.risk), P('24', T.oyster)))}
      ${G[2]}
      ${at('apple', say(P('26', T.apple)), apple())}
      ${at('fly', machine(), say(P('28 29', T.fly), P('30 31', T.brief)))}
      ${at('many', crowd(), P('33', T.many, 'w-big'), say(P('33', T.more)))}
      ${G[3]}
      ${at('leaf', say(P('35 36', T.mantis), P('37', T.leaf)), leaf())}
      ${G[4]}
      ${at('church', church(), say(P('38', T.cruel), P('39 40', T.art), P('41', T.differ)))}
      ${at('blue', say(P('42', T.you)), `<div class="w-arm">${stripe()}${P('42', T.done, 'w-big')}</div>`, `<div class="w-pics">${portrait()}${mess()}</div>`, say(P('43 44 45', T.pics)))}
      ${at('dance', steps(), say(P('46', T.dance), P('47', T.girl)))}
      ${G[5]}
      ${at('rush', say(P('48 6', T.soon), P('49 50', T.rush)))}
      ${G[6]}
      ${at('nest', nest(), say(P('51', T.nest), P('52', T.odd)))}
      ${at('eight', say(P('53 54', T.quiet)), P('54', T.all, 'w-big'), eight(), say(P('54 55', T.eight)))}
      ${at('eggs', eggs(), say(P('56 57', T.eggs), P('58 59', T.goal)))}
      ${G[7]}
      ${at('num', say(P('50 60', T.num), P('61 62', T.fight), P('64', T.knew)), say(P('65', T.small), P('66', T.matter), P('67', T.hold)))}
      ${at('see', P('67', T.see, 'w-big is-blue'))}
      ${at('gift', tools(), say(P('68', T.gift), P('63 69', T.paint)))}
      ${at('stars', stars(), say(P('70', T.wall), P('71', T.crack)))}
      <div class="w-void">${trail()}${alone()}${sias(0.55)}<p class="w-km" data-f="72">${pt ? '32 bilhões de anos-luz' : '32 billion light years'}</p></div>
      <p class="w-big w-last" data-f="73">${t(COME)}</p>
      <footer class="w-foot">${p.bar}<p class="w-second">${t(T.second)}</p>${p.left}<div class="w-cred"><p>${p.credit}</p><p>${p.ours}</p><p class="w-li">${p.source}${p.licence}</p></div>${p.next}</footer>
    </div>`
  },
  mount: ({ root, reduced, onEnd }) => {
    if (reduced) return
    // the two walk a little closer as their stretch of wall comes up, once
    const eye = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.remove('is-far')
      eye.unobserve(e.target)
    }), { threshold: 0.35 })
    root.querySelectorAll('.w-gap').forEach((g) => { g.classList.add('is-far'); eye.observe(g) })
    onEnd(() => eye.disconnect())
  },
  scene: () => {
    const sea = loop('mar', 0.1)
    return { nodes: [], end: () => sea.stop(1.2) }
  },
})
