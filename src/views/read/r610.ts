// SCP-610 to read: the radio post outside the blue line, and what each camera sent from inside it. The file and its logs L1 to L5
// are told in their order. The thread of the page is in the logs, though the file never points at it: a picture lost in there
// comes back hours later by itself (Herbie 5 h, the drone 3 h, the people in the river 5 h). The page ends on the third.
// Limits: no body and no face is drawn. Left out, and said so in `left`: the wounds, that the sick one by the well was a child,
// the shots, the scythe. The log L6 is struck through in the file: nothing here says what is in it.
import './r610.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { defs, hand, lamp, map } from './r610-desk'
import { church, hole, over, ringed, street, table, tunnel } from './r610-flesh'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('The Flesh that Hates', 'A Carne que Odeia'),
  sub: x('In villages near Lake Baikal, in Siberia, a disease takes the skin, then the person, then the houses. Its number is SCP-610.', 'Em vilarejos perto do lago Baikal, na Sibéria, uma doença toma a pele, depois a pessoa, depois as casas. O número dela é SCP-610.'),
  who: x('Before us', 'Antes de nós'),
  me: x('I look after the radio desk at the post, at the edge of the fence. I gave a lamp to each one that was in there. It lights when a signal comes in.', 'Cuido da mesa de rádio do posto, na beira do cerco. Dei uma lâmpada a cada um que esteve lá dentro. Ela acende quando chega sinal.'),
  help: x('Whoever falls ill does what anybody would do: runs for help. The one who helps touches them, and falls ill too.', 'Quem adoece faz o que qualquer pessoa faria: corre para pedir ajuda. Quem ajuda encosta, e adoece também.'),
  line: x('The blue line', 'A linha azul'),
  lineP: [
    x('The area is too big to lock up, so it was surrounded. The Russian government agreed, and the excuse is a military operation.', 'A área é grande demais para trancar, então foi cercada. O governo russo concordou, e a desculpa é uma operação militar.'),
    x('The rule at the fence: whoever touches a sick person is killed and burned, even one of our own team. Whoever comes within three metres pulls back, stays alone and is examined from a distance.', 'A regra do cerco: quem encosta num doente é morto e queimado, mesmo que seja da nossa equipe. Quem chega a menos de três metros recua, fica sozinho e é examinado de longe.'),
    x('Those already taken over go after any healthy person they see. If they have lost their sight, thirty metres is far enough.', 'Os que já foram tomados vão atrás de qualquer pessoa saudável que enxergarem. Dos que perderam a visão, trinta metros bastam.'),
    x('While nothing goes in or out, the threat counts as neutralised. But the Foundation wanted to see inside, and from close by only cameras can look.', 'Enquanto nada entra nem sai, a ameaça conta como neutralizada. Mas a Fundação quis ver lá dentro, e de perto só câmera consegue olhar.'),
  ],
  note: x('MILITARY OPERATIONS AREA', 'ÁREA DE OPERAÇÃO MILITAR'),
}
const ROW: { tape: Text; t: Text }[] = [
  { tape: x('Farmers', 'Lavradores'), t: x('The first to disappear. At the start, the reports were put aside.', 'Os primeiros a sumir. No começo, os avisos foram deixados de lado.') },
  { tape: x('Local|police', 'Polícia|local'), t: x('Went to look, and stopped reporting in.', 'Foi ver, e parou de dar notícia.') },
  { tape: x('Regional|police', 'Polícia|regional'), t: x('Went after the local one. It went quiet as well.', 'Foi depois da local. Também se calou.') },
  { tape: x('Agent', 'Agente'), t: x('Sent by the government. In 72 hours, no word from the agent or from either police force.', 'Enviado pelo governo. Em 72 horas, nenhuma notícia dele nem das duas polícias.') },
  { tape: x('Soldiers', 'Soldados'), t: x('A small group. It went in and pulled out fast. Then the Foundation was called.', 'Um grupo pequeno. Entrou e recuou depressa. Aí chamaram a Fundação.') },
]
const HOURS: [Text, Text][] = [
  [x('0 h', '0 h'), x('It starts as an itch. It passes by touch.', 'Começa como uma coceira. Passa pelo toque.')],
  [x('3 h', '3 h'), x('Marks like thick scars take the chest and arms. An hour later, the legs and back.', 'Marcas grossas, como cicatrizes, tomam o peito e os braços. Uma hora depois, as pernas e as costas.')],
  [x('5 h', '5 h'), x('The whole body is covered. The person stops, as if dead, for three minutes.', 'O corpo inteiro está coberto. A pessoa para, como morta, por três minutos.')],
  [x('5 h 03', '5 h 03'), x('The body starts again, two or three times faster. The scars move on their own and grow. What looked human fades away.', 'O corpo volta, duas a três vezes mais acelerado. As cicatrizes se mexem sozinhas e crescem. O que parecia gente vai sumindo.')],
  [x('Later', 'Depois'), x('Some stop and take root. Their flesh spreads over the houses and eats them.', 'Alguns param e criam raiz. A carne deles se espalha pelas casas e as consome.')],
]
/** What one camera sent. `lost` is where the picture goes; `back` is the lamp that comes on by itself, with what it showed. */
interface Log { k: string; art: string; tape: Text; h: Text; p: Text[]; big?: Text; p2?: Text[]; back?: [Text, Text] }
const LOGS: Log[] = [
  { k: 'l1', art: table, tape: x('Herbie', 'Herbie'), h: x('Three plates', 'Três pratos'), p: [
    x('Herbie is a robot with a camera, driven from afar. It went to the first village to look for the missing. From the air there seemed to be 79 sick people there. The ones in the street took no notice of it.', 'O Herbie é um robô com câmera, guiado de longe. Foi ao primeiro vilarejo procurar quem sumiu. Do alto, pareciam ser 79 doentes. Os da rua não ligaram para ele.'),
    x('It followed one of them home. The sick one walked round the room, beat another that could not leave the bed, and sat down. Then it laid three plates on the table, as if for dinner, filled them with its own flesh and left. Six or seven neighbours came in, shared it all out and went away.', 'Ele seguiu um até em casa. O doente deu voltas pela sala, bateu em outro que não saía da cama e se sentou. Então arrumou três pratos na mesa, como para o jantar, encheu os três com a própria carne e foi embora. Seis ou sete vizinhos entraram, dividiram tudo e saíram.'),
    x('In a burnt shop, a person in Russian army uniform was halfway out of a trapdoor behind the counter. The body was still. The eyes kept moving, and often stopped on the camera.', 'Numa loja queimada, uma pessoa com farda do exército russo estava com meio corpo para fora de um alçapão, atrás do balcão. O corpo estava parado. Os olhos não paravam de se mexer, e muitas vezes se fixavam na câmera.'),
    x('Around the well stood a ring of sick people, still, facing it, arms stretched out so that each touched the next. Only one had its arms down. When Herbie passed, that one moved, picked the robot up and swallowed it. The picture went out. We forgot to switch off the line.', 'Em volta do poço havia uma roda de doentes parados, virados para ele, de braços esticados, cada um encostando no seguinte. Só um tinha os braços caídos. Quando o Herbie passou, esse se mexeu, pegou o robô e o engoliu. A imagem apagou. Esquecemos de desligar a linha.'),
  ], back: [x('Five hours later, Herbie’s lamp came on.', 'Cinco horas depois, a lâmpada do Herbie acendeu.'), x('The camera was somewhere high, looking down at the rim of the well through a film of slime. It obeyed nothing. It jumped from one target to another and zoomed in by itself. We cut the picture by hand, and the order came to erase every connection to the robot.', 'A câmera estava num lugar alto, virada para a borda do poço, atrás de uma película melada. Não obedecia a nada. Pulava de um alvo a outro e aproximava a imagem sozinha. Cortamos à mão, e veio a ordem de apagar todas as ligações com o robô.')] },
  { k: 'l2', art: ringed, tape: x('Class D', 'Classe D'), h: x('Thirty-two degrees', 'Trinta e dois graus'), p: [
    x('While the fence was being built, some Class D prisoners of ours fell ill. Most were burned. A few were kept in the cold, which slows the disease. Three of them went, with cameras, to another village, perhaps the start of it all.', 'Durante a montagem do cerco, presos nossos, da Classe D, adoeceram. Quase todos foram queimados. Alguns ficaram no frio, que atrasa a doença. Três deles foram, com câmeras, a outro vilarejo, talvez o começo de tudo.'),
    x('There was no animal on the way. Near the village the air grew hot and damp. All around it stood pillars that gave off heat. Each had once been two, three or four people.', 'No caminho não havia bicho nenhum. Perto do vilarejo, o ar ficou quente e úmido. Em volta de tudo havia pilares que soltavam calor. Cada um já tinha sido duas, três ou quatro pessoas.'),
    x('Heat speeds up the disease: five minutes have been enough. In there, one of the three was covered in 45 seconds. The ground, which was flesh too, opened under the body, pulled it in and closed. That took three seconds.', 'O calor apressa a doença: já bastaram cinco minutos. Lá, um dos três foi coberto em 45 segundos. O chão, que também era carne, se abriu embaixo do corpo, puxou e se fechou. Levou três segundos.'),
    x('Over the well, in the centre, hung a ball of flesh held up by props. Every five seconds it pulsed and let out a ring of dust. One of the two left poured petrol on it and set it alight.', 'No centro, em cima do poço, havia uma bola de carne presa por escoras. A cada cinco segundos ela pulsava e soltava um anel de pó. Um dos dois que restavam jogou gasolina nela e pôs fogo.'),
  ], big: x('The sound was like an explosion in the mountains and like a huge animal roaring. It was heard here at the post.', 'O som parecia uma explosão na montanha e também um bicho enorme rugindo. Foi ouvido aqui no posto.'), p2: [
    x('Seconds later there were explosions in the first village. Then the ball blew up. None of the three came back.', 'Segundos depois houve explosões no primeiro vilarejo. Então a bola estourou. Nenhum dos três voltou.'),
  ] },
  { k: 'l3', art: hole, tape: x('Teams', 'Equipes'), h: x('The hole', 'O buraco'), p: [
    x('With the ball burned, the flesh over the first village dried up and died. The sick who could still walk all went into one large house. It fell into the ground, as if something had pulled it from below.', 'Queimada a bola, a carne que cobria o primeiro vilarejo secou e morreu. Os doentes que ainda andavam entraram todos numa casa grande. Ela caiu para dentro da terra, como se alguma coisa a puxasse de baixo.'),
    x('What was left was a hole three people wide. Things dropped into it made no sound of landing.', 'Ficou um buraco da largura de três pessoas. O que jogaram lá dentro não fez barulho de queda.'),
    x('Three teams went in, in sealed suits. One left in time, with samples. In the second hour the ground shook, the hole threw dust fifty metres around, and flying things carried two people down into it.', 'Três equipes foram para lá, com roupa fechada. Uma saiu a tempo, com amostras. Na segunda hora o chão tremeu, o buraco soprou pó por cinquenta metros em volta, e coisas que voavam levaram duas pessoas lá para dentro.'),
    x('In the next tremor, a human head twenty times the normal size began to come out. The picture was lost. Later, from the air, there was no trace of the teams or of anything they had taken.', 'No tremor seguinte, uma cabeça de gente, vinte vezes maior que o normal, começou a sair dali. A imagem caiu. Depois, do alto, não se via sinal das equipes nem do que tinham levado.'),
  ] },
  { k: 'l4', art: tunnel, tape: x('Drone', 'Drone'), h: x('The deer', 'O cervo'), p: [
    x('A drone went down the hole. The bottom was at about 250 metres, and from it ran a tunnel lined all over with flesh.', 'Um drone desceu pelo buraco. O fundo ficava a uns 250 metros, e dali saía um túnel todo forrado de carne.'),
    x('There, a deer hung in the air, held by cords of flesh. It was alive and healthy. The drone went past, and nothing happened to the deer.', 'Ali, um cervo estava suspenso no ar por cordões de carne. Estava vivo e saudável. O drone passou, e nada aconteceu com o cervo.'),
    x('On the ground there were lumps, very like the sick people who had gone into the house. Then, in the dark, a river of clean water.', 'No chão havia montes muito parecidos com os doentes que tinham entrado na casa. Depois, no escuro, um rio de água limpa.'),
    x('One branch climbed three hundred metres and came out in the mountains, in a deserted village. The houses had been made out of the flesh itself, long dead.', 'Um desvio subia trezentos metros e saía na montanha, num vilarejo deserto. As casas tinham sido feitas da própria carne, já morta.'),
    x('On the way back down, a face rose from below and filled the whole shaft. There were hollows for the eyes, and no eyes. The drone fired. The holes closed up, and the face swallowed it.', 'Na volta para baixo, uma cara subiu do fundo e tomou o poço inteiro. Tinha o lugar dos olhos, sem olhos. O drone atirou. Os furos se fecharam, e a cara o engoliu.'),
  ], back: [x('Three hours later, the drone’s lamp came on.', 'Três horas depois, a lâmpada do drone acendeu.'), x('The picture showed buildings under the ground and a crowd staggering among them. The camera turned by itself. Then flesh slid over the lens.', 'A imagem mostrava construções embaixo da terra e uma multidão cambaleando entre elas. A câmera girava sozinha. Depois a carne passou por cima da lente.')] },
  { k: 'l5', art: church, tape: x('Descent', 'Descida'), h: x('The church', 'A igreja'), p: [
    x('Then people went down. Five teams, with fire to clear the way, set up a base beside the river. From there a tunnel ran on for more than forty kilometres. Halfway along, silent things came out of the flesh on the walls, as if it were making them right then. Part of the group fell into the river. Three people were left.', 'Aí desceu gente. Cinco equipes, com fogo para abrir caminho, montaram uma base ao lado do rio. Dali um túnel seguia por mais de quarenta quilômetros. No meio dele, coisas sem som saíram da carne das paredes, como se ela as fizesse na hora. Parte do grupo caiu no rio. Sobraram três pessoas.'),
    x('At the end there was an old village, tilted inside the earth. Around the houses, a pool of liquid flesh rippled without wind. There was a church, and its tower clock was working. Inside it there was no dust at all.', 'No fim havia um vilarejo antigo, torto, dentro da terra. Em volta das casas, uma poça de carne líquida ondulava sem vento. Havia uma igreja, e o relógio da torre funcionava. Lá dentro não tinha poeira nenhuma.'),
    x('The bell rang. Six wooden wheels came down from the ceiling. Strapped to each one was a living person, wrapped in flesh up to the neck, calling for help. The three hid by the pulpit and put out their lights.', 'O sino tocou. Do teto desceram seis rodas de madeira. Em cada uma havia uma pessoa viva, amarrada, coberta de carne até o pescoço, gritando por socorro. Os três se esconderam perto do púlpito e apagaram as luzes.'),
    x('A figure lit the candles at the door. A crowd of the sick came in and fed on the flesh that grew on those six people. Then the figure struck a gong. The crowd went to the benches, and the figure crumbled, like hollow clay.', 'Um vulto acendeu as velas da porta. Uma multidão de doentes entrou e se alimentou da carne que crescia naquelas seis pessoas. Então o vulto bateu um gongo. A multidão foi para os bancos, e o vulto desmoronou, como barro oco.'),
  ], big: x('A pillar of flesh rose through the hole behind the pulpit and leaned towards the crowd. For ten minutes there was no sound in the church.', 'Um pilar de carne subiu pelo buraco atrás do púlpito e se inclinou para a multidão. Por dez minutos, não houve som nenhum na igreja.'), p2: [
    x('When it all went away, the three came out. The cameras were lost one after another.', 'Quando tudo foi embora, os três saíram. As câmeras se perderam uma depois da outra.'),
  ] },
]
const END = {
  h: x('Five hours later', 'Cinco horas depois'),
  p: x('People here were already deciding how to put an end to all of it when this lamp came on.', 'Aqui já se decidia como acabar com tudo aquilo quando esta lâmpada acendeu.'),
  who: x('It belongs to those the river took.', 'É a de quem o rio levou.'),
  log: x('The picture came in late. What it shows is in the next log. In the file, that log is crossed out:', 'A imagem chegou atrasada. O que ela mostra está no registro seguinte. Na ficha, esse registro está riscado:'),
  tape: x('River', 'Rio'),
}

export const view = () => readPage({
  id: '610',
  name: x('The Flesh that Hates', 'A Carne que Odeia'),
  hook: x('A disease near Lake Baikal that starts as an itch and ends up covering the houses. Read what each camera sent before it was lost.', 'Uma doença perto do lago Baikal que começa como coceira e acaba cobrindo as casas. Leia o que cada câmera mandou antes de se perder.'),
  author: 'NekoChris',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('Some villages near Lake Baikal, and the caves under them. No other place has been found so far.', 'Alguns vilarejos perto do lago Baikal e as cavernas embaixo deles. Nenhum outro lugar foi achado até agora.'),
      risk: x('One touch is enough to fall ill, and within five hours the disease has taken over the whole body. The dust in the air can also pass it on, but far more slowly.', 'Basta um toque para adoecer, e em até cinco horas a doença já tomou o corpo inteiro. O pó no ar também pode passar a doença, bem mais devagar.'),
    },
  },
  ours: x('Whoever tells this, the desk, the lamps, the tapes and all the drawings are SCPVerse creations. The facts come from the file and from its logs L1 to L5, by the same author, in our words and shorter.', 'Quem conta, a mesa, as lâmpadas, as fitas e todos os desenhos são criação do SCPVerse. Os fatos vêm da ficha e dos registros L1 a L5, do mesmo autor, mais curtos e com as nossas palavras.'),
  left: [
    x('How the bodies change, in detail, and what was in the back room of the burnt shop.', 'Como os corpos mudam, em detalhe, e o que havia no quarto dos fundos da loja queimada.'),
    x('The sick one that picked Herbie up was a child.', 'O doente que pegou o Herbie era uma criança.'),
    x('Infected people seen near the fence are shot from afar and burned.', 'Os infectados que aparecem perto do cerco são parados a tiros, de longe, e queimados.'),
    x('Shots between colleagues, and what became of the three who came out of the church.', 'Tiros entre colegas, e o fim dos três que saíram da igreja.'),
    x('A possible origin: the disease may have to do with something that failed. What it was is blacked out.', 'Uma possível origem: a doença pode ter a ver com alguma coisa que falhou. O nome dela está apagado.'),
  ],
  kin: [
    { id: '939', name: x('With Many Voices', 'Com Muitas Vozes'), why: x('They also use a cry for help to get to people.', 'Também usam um pedido de socorro para chegar às pessoas.') },
    { id: '087', name: x('The Stairwell', 'A Escadaria'), why: x('One more descent filmed by cameras, with a face on the way.', 'Mais uma descida filmada por câmeras, com uma cara no caminho.') },
    { id: '354', name: x('The Red Pool', 'A Poça Vermelha'), why: x('That one could not be moved either, so they built a wall around it.', 'Essa também não dava para tirar dali, então ergueram um muro em volta.') },
  ],
  next: { id: '1730', name: x('What Happened to Site-13?', 'O que Aconteceu com o Sítio-13?'), why: x('A robot vanished there too, and a call for help kept playing on the radio.', 'Lá também sumiu um robô, e um pedido de socorro ficou tocando no rádio.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const tape = (k: Text, tag = 'span') => `<${tag} class="q-tape"><span class="q-vh">${t(k).replace('|', ' ')}</span>${hand(k[L])}</${tag}>`
    const ps = (l: Text[]) => l.map((q) => `<p>${t(q)}</p>`).join('')
    const log = (g: Log) => `<section class="q-log is-${g.k}"><div class="q-see">${g.art}</div>
      <div class="q-txt"><div class="q-id" aria-hidden="true">${lamp()}<span class="q-tape">${hand(g.tape[L])}</span></div><h2>${t(g.h)}</h2>${ps(g.p)}${g.big ? `<p class="q-big">${t(g.big)}</p>` : ''}${ps(g.p2 ?? [])}</div>
      ${g.back ? `<div class="q-back">${lamp()}<div><p class="q-big">${t(g.back[0])}</p><p>${t(g.back[1])}</p></div></div>` : ''}</section>`
    return `${defs}
    <section class="q-open">${street}
      <p class="q-sub">${t(T.sub).replace('SCP-610', '<span class="q-nb">SCP-610</span>')}</p>
      <ol class="q-hours">${HOURS.map(([n, q]) => `<li><b>${t(n)}</b><p>${t(q)}</p></li>`).join('')}</ol>
      <div class="q-name"><h1 class="is-${L}">${t(T.h)}</h1>${over}</div></section>
    <section class="q-plate q-who"><div class="q-lead"><h2>${t(T.who)}</h2><p>${t(T.me)}</p></div>
      <ol class="q-row">${ROW.map((r) => `<li>${lamp()}${tape(r.tape, 'h3')}<p>${t(r.t)}</p></li>`).join('')}</ol></section>
    <section class="q-table"><p class="q-help">${t(T.help)}</p><div class="q-sheet">${map(t(T.note), 'BAIKAL')}</div><div class="q-rule"><h2>${t(T.line)}</h2>${ps(T.lineP)}</div></section>
    ${LOGS.map(log).join('')}
    <section class="q-plate q-end"><div class="q-one" aria-hidden="true"><i class="q-glow"></i>${lamp()}<span class="q-tape">${hand(END.tape[L])}</span></div>
      <div class="q-say"><h2>${t(END.h)}</h2><p>${t(END.p)}</p><p class="q-big">${t(END.who)}</p><p>${t(END.log)}</p><p class="q-out"><s>SCP-610-L6</s></p></div></section>
    <footer class="q-plate q-foot"><div>${p.bar}</div><div class="q-nx">${lamp()}${p.next}</div>${p.left}<div class="q-small"><p>${p.credit}</p><p>${p.ours}</p><p class="q-li">${p.source}${p.licence}</p></div></footer>`
  },
  mount: ({ root, reduced, later, onEnd }) => {
    // three lamps come on by themselves, slowly, when they are in sight. In calm mode they are already lit.
    root.querySelectorAll<HTMLElement>('.q-back, .q-end').forEach((box) => {
      if (reduced) return box.classList.add('is-lit')
      const eye = new IntersectionObserver((q) => {
        if (!q.some((v) => v.isIntersecting)) return
        eye.disconnect()
        later(900, () => box.classList.add('is-lit'))
      }, { threshold: 0.6 })
      eye.observe(box.querySelector('.q-lamp')!)
      onEnd(() => eye.disconnect())
    })
  },
  // the desk itself: mains hum and a little air
  scene: (c, out, noise) => {
    const hum = c.createGain()
    hum.gain.value = 0.02
    hum.connect(out)
    const o = c.createOscillator()
    o.frequency.value = 100
    const air = noise()
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 900
    f.Q.value = 0.6
    const g = c.createGain()
    g.gain.value = 0.25
    o.connect(hum)
    air.start()
    air.connect(f).connect(g).connect(hum)
    o.start()
    return { nodes: [o, air] }
  },
})
