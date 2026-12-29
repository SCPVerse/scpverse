// SCP-882 to read: Richard Wright, the survivor of the file, gives away his metal, one thing at a time, on the boards of his own house. Each thing is
// drawn in the line of text; once given, the drawing goes and a pale mark stays on the wood. The scratches between the lines are the
// noise: they go after each gift and come back sooner. Nothing sounds, shakes or turns, because the machine makes no sound at all.
// Kept for the end: that he runs, and that the machine ended up in the sea. So the bar comes at the foot.
// The last night is told in three sentences and stops where he runs (the owner, 29/12/2026). Cut whole, with no hint left behind: who threw
// themselves in, and what happened to Richard after the interview. What Pat preached is one line in `left`.
// The numbers in // are the facts of folhas/882.md. [k] is drawn, [-k] is the mark, [!k] is given while it is read.
import './r882.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { heap, heaps, thing, type Thing } from './r882-metal'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** n: how much noise is between the lines, 0 to 4. k: 'big' opens a stretch, 'gift' is a thing going. */
interface Line { n: number; k?: 'big' | 'gift' | 'end'; t: Text }
const p = (n: number, t: Text, k?: Line['k']): Line => ({ n, t, k })

/** step: how big the heap is while this is told. holes: the nails of the house are gone. */
const HOUSE: { step: number; holes?: true; l: Line[] }[] = [
  { step: 3, l: [
    p(4, x('It has started again, and I have no spoon left [-spoon] to give.', 'Começou de novo, e já não tenho colher [-spoon] para dar.'), 'big'),
    p(3, x('My name is Richard Wright, but everyone calls me Rich. I live in a small town by the sea, far from everything.', 'Meu nome é Richard Wright, mas todo mundo me chama de Rich. Moro numa cidadezinha à beira do mar, longe de tudo.')), // 29 47
    p(3, x('With the last one, the noise stopped until dinner time. It comes from the machine, a heap in no order at all of gears, cables, pulleys, screws and belts, in the old storeroom by the dock. Any metal that touches it sticks, and in a few days is part of it.', 'Com a última, o barulho parou até a hora do jantar. Ele vem da máquina, um monte sem ordem nenhuma de engrenagens, cabos, polias, parafusos e correias, no depósito velho do cais. Todo metal que encosta nela gruda e, em poucos dias, vira parte dela.')), // 8 12
    p(3, x('Whoever stays near it for long hears grinding and clicking, louder and louder, and only metal quiets it. My neighbour got back from a trip today. He cupped a hand to his ear and swears the machine makes no sound whatsoever.', 'Quem fica muito tempo perto ouve ranger e estalar, cada vez mais alto, e só metal faz baixar. Meu vizinho voltou hoje de viagem. Pôs a mão em concha no ouvido e jura que a máquina não faz som nenhum.')), // 11 16 17
  ] },
  { step: 1, l: [
    p(0, x('It was Allen who found it.', 'Foi Allen quem achou.'), 'big'),
    p(0, x('His boat hit the machine and was wrecked. It was all rust, and we took it for a piece of a plane or of a cargo ship. Allen wanted to sell it for scrap and make good money.', 'O barco dele bateu na máquina e se estragou. Ela era só ferrugem, e a gente achou que fosse um pedaço de avião ou de cargueiro. Allen queria vender como sucata e ganhar um bom dinheiro.')), // 30 31
    p(0, x('The next day it shook off the rust like a dog with fleas. It began to spin, slowly, then fast. Jimmy went up close to see what was driving it, slipped, got hurt and left. They never found where the power comes from.', 'No dia seguinte ela sacudiu a ferrugem como cachorro com pulga. Começou a girar, devagar, depois rápido. Jimmy chegou perto para ver o que a movia, escorregou, se machucou e foi embora. Nunca acharam de onde vem a força.')), // 10 32 33
    p(0, x('Allen was not himself. He kept asking each of us if we were hearing anything.', 'Allen andava estranho. Perguntava a cada um de nós se a gente estava ouvindo alguma coisa.')), // 34
  ] },
  { step: 2, l: [
    p(0, x('Mrs. Parker thought part of it was gold and jammed a pipe in [!pipe] to pry it loose.', 'A senhora Parker achou que uma parte era ouro e enfiou um cano [!pipe] para arrancar.'), 'gift'), // 35
    p(0, x('The pipe stuck fast, swung round with the gear and hit Mrs. Parker. Later I saw it again: it had become a huge screw shaft, as if it had always been there.', 'O cano ficou preso, girou junto com a engrenagem e bateu na senhora Parker. Depois eu o vi de novo: tinha virado um eixo de rosca enorme, como se sempre tivesse estado ali.')), // 35 42
    p(0, x('Wood, cloth and our own hands do not stick to it. Only metal does.', 'Madeira, pano e a mão da gente não grudam nela. Só metal.')), // 13
    p(0, x('After that hardly anyone went there. It was so quiet that we forgot about it for a while. But Allen, who kept it in the storeroom, was looking worse and worse. He couldn’t sleep. He said he could hear it grinding.', 'Depois disso quase não ia gente lá. Ela era tão quieta que a gente a esqueceu por um tempo. Só que Allen, que a guardava no depósito, foi ficando mal. Não dormia. Dizia que ouvia a máquina ranger.')), // 36 37
    p(1, x('Pat, the town’s priest, used to go and talk to him, and told him to get rid of it. One of the two was gone for some days, I no longer know which. Then all at once they turned up together, happy, saying they had understood what it wanted.', 'Pat, o padre da cidade, ia conversar com ele e mandava se livrar daquilo. Um dos dois sumiu por uns dias, já não sei qual. De repente apareceram juntos, felizes, dizendo que tinham entendido o que ela queria.')), // 38 39 41
    p(1, x('By then I too could hear a grinding, very faint, coming from the storeroom.', 'Nessa época eu também já ouvia, bem baixinho, um ranger que vinha do depósito.')), // 40
  ] },
  { step: 2, l: [
    p(2, x('It wanted metal.', 'Ela queria metal.'), 'big'),
    p(2, x('Allen and Pat told us all to bring some. They said the noise got louder when we turned our backs and softer with each delivery. More and more people listened to them.', 'Allen e Pat mandavam todo mundo levar. Diziam que o barulho subia quando a gente virava as costas e baixava a cada entrega. Cada vez mais gente escutava os dois.')), // 43
    p(3, x('I looked around my kitchen. The spoons [spoon], the kettle [kettle], the frying pan [pan], the scissors [scissors]. In the door, the key [key]. Up at the school, the bell [bell].', 'Olhei a minha cozinha. As colheres [spoon], a chaleira [kettle], a frigideira [pan], a tesoura [scissors]. Na porta, a chave [key]. Lá na escola, o sino [bell].')),
  ] },
  { step: 3, l: [
    p(0, x('I took one spoon [!spoon]. I slept the whole night.', 'Levei uma colher [!spoon]. Dormi a noite inteira.'), 'gift'), // 17
    p(0, x('Yes, I gave it metal too. I am ashamed of it, and angry when they ask me. I just wanted to sleep! What is wrong with that?', 'Sim, eu também dei metal. Tenho vergonha, e tenho raiva quando me perguntam. Eu só queria dormir! Que mal há nisso?')), // 45
    p(2, x('We lived far from everything and did not have much else. It became a habit: a few trips to the storeroom, throwing in whatever metal turned up. There were always people there, just watching.', 'A gente vivia longe de tudo e não tinha muito mais. Virou costume: umas viagens ao depósito, jogando o metal que aparecesse. Sempre havia gente lá, só olhando.')), // 47
  ] },
  { step: 4, l: [
    p(0, x('I gave the kettle [!kettle]. It bought me an afternoon.', 'Dei a chaleira [!kettle]. Comprou uma tarde.'), 'gift'),
    p(1, x('The machine grew until it tore through the storeroom roof.', 'A máquina cresceu até rasgar o teto do depósito.')), // 48
    p(3, x('I used to say, “the machine wants more”. Now I say, “not much to go”.', 'Antes eu dizia: “a máquina quer mais”. Agora eu digo: “falta pouco”.')),
  ] },
  { step: 5, l: [
    p(0, x('The frying pan [!pan] and the scissors [!scissors] went together. Two hours.', 'A frigideira [!pan] e a tesoura [!scissors] foram juntas. Duas horas.'), 'gift'),
    p(3, x('You can hear it all over town now, day and night. It clanks, it grinds, it screams, and there is no sleeping.', 'Já se ouve na cidade toda, dia e noite. Estala, range, grita, e não se dorme mais.')), // 44
  ] },
  { step: 6, l: [
    p(0, x('The school gave its bell [!bell]. One hour.', 'A escola deu o sino [!bell]. Uma hora.'), 'gift'),
    p(4, x('The houses are giving their nails. I pulled out mine and carried them there in a wooden bucket.', 'As casas estão dando os pregos. Arranquei os da minha e levei num balde de madeira.')),
  ] },
  { step: 7, holes: true, l: [
    p(0, x('The nails [!nail] bought the walk home.', 'Os pregos [!nail] compraram a volta para casa.'), 'gift'),
    p(4, x('In some two weeks we gave it everything. There is hardly any metal left anywhere, and Pat says it isn’t enough. He says it needs something that means more.', 'Em umas duas semanas a gente deu tudo. Quase não há mais metal em lugar nenhum, e Pat diz que não basta. Diz que ela precisa de uma coisa que signifique mais.')), // 46 49 52
    p(4, x('One night the storeroom was full, and I went in. I found my spoon among the gears, already turning into one. The noise had not gone down at all, and I understood that it never would.', 'Uma noite o depósito estava cheio, e eu entrei. Achei a minha colher no meio das engrenagens, já virando uma delas. O barulho não tinha baixado nada, e eu entendi que não ia baixar nunca.')), // 50
    p(4, x('When the metal ran out, Father Pat began taking it from people’s teeth. Then he pointed at Allen, who had a metal joint in his hip. Everyone grabbed him, and I ran.', 'Quando o metal acabou, o padre Pat passou a tirar o dos dentes das pessoas. Depois apontou para Allen, que tinha uma peça de metal no quadril. Todo mundo o agarrou, e eu corri.')), // 51 53 54 55
    p(0, x('I didn’t lock the door of my house. The key went on Tuesday [-key].', 'Não tranquei a porta de casa. A chave foi na terça [-key].'), 'end'),
  ] },
]
const SEA: Text[] = [
  x('Years later, the machine was found under the sea, on the north-east coast of Banks Island, in the far north of Canada. For a mile around there was no metal of any kind, not even in the soil, and it lay exactly in the middle. Close by there was a small town, abandoned for several years. Richard Wright, a survivor from there, told Dr. Gears, of the SCP Foundation, what had happened.', 'Anos depois, a máquina foi achada debaixo da água do mar, na costa nordeste da ilha Banks, no extremo norte do Canadá. Em uma milha em volta não havia metal nenhum, nem na terra, e ela estava bem no centro. Perto dali havia uma cidadezinha, abandonada havia vários anos. Richard Wright, um sobrevivente de lá, contou ao Dr. Gears, da Fundação SCP, o que aconteceu.'), // 20 21 22 23
  x('Out of the water the rust fell off, the pieces moved again and there were several accidents. Dr. Gears had SCP-2519 played without stopping, and the machine moved less. Only then could it be cut down and put away. It took up some 87 cubic metres. Today it takes up about 12.', 'Fora da água a ferrugem caiu, as peças voltaram a se mexer e houve vários acidentes. O Dr. Gears mandou tocar o SCP-2519 sem parar, e a máquina se mexeu menos. Só então deu para cortá-la e guardá-la. Ela ocupava uns 87 metros cúbicos. Hoje ocupa uns 12.'), // 9 24 25 26
  x('Now it hangs from a cotton line, never a metal one, changed every day, inside a liquid that is at least 40% seawater. It rusts fast in the sea and, covered in rust, keeps still. Every day they look for rust coming loose. If any part shows clean, it goes into pure seawater, taken straight from the ocean.', 'Agora ela fica pendurada por uma corda de algodão, nunca de metal, trocada todo dia, dentro de um líquido com pelo menos 40% de água do mar. No mar ela enferruja depressa e, coberta de ferrugem, não se mexe. Todo dia procuram ferrugem se soltando. Se uma parte aparece limpa, ela vai para água só de mar, tirada direto do oceano.'), // 1 2 3 10
  x('No metal goes into the room, and whoever touches it wears thick cotton gloves. It is made of iron, tin, gold and metals that have yet to be identified.', 'Nenhum metal entra na sala, e quem encosta nela usa luva grossa de algodão. Ela é feita de ferro, estanho, ouro e metais que ainda não foram identificados.'), // 4 15
  x('It makes no sound at all, however much it moves. Even so, being near it for a long time is dangerous. Whoever works there and hears something reports it at once, is examined and may be moved to another post.', 'Ela não faz som nenhum, por mais que se mexa. Mesmo assim, ficar perto dela por muito tempo é perigoso. Quem trabalha ali e ouve alguma coisa avisa na hora, passa por exame e pode trocar de posto.'), // 6 7 11 18 19
]

export const view = () => readPage({
  id: '882',
  name: x('A Machine', 'A Máquina'),
  hook: x('A man gives the metal of his house to a machine, one thing at a time, so that he can sleep. The machine keeps all of it, and grows.', 'Um morador dá o metal da casa a uma máquina, uma coisa por vez, para conseguir dormir. A máquina fica com tudo e cresce.'),
  author: 'Dr Gears',
  acs: {
    contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('It is kept in one room, but the land for a mile around where it lay had no metal at all.', 'Fica presa numa sala, mas a terra em volta de onde ela estava, por uma milha, não tinha metal nenhum.'),
      risk: x('After a long time near it, a person hears grinding that does not exist, and feels the need to give it metal. It has also caused accidents.', 'Depois de muito tempo perto, a pessoa ouve um ranger que não existe e sente que precisa dar metal a ela. A máquina também já causou acidentes.'),
    },
  },
  ours: x('The neighbour, the things Richard and the town give, their order, the time each one buys and the spoon he finds again are SCPVerse creations. In the original, Richard Wright tells the story to Dr. Gears in an interview. The metal he gave so that he could sleep, what the town gave and the last night come from there.', 'O vizinho, as coisas que Richard e a cidade dão, a ordem delas, o tempo que cada uma compra e a colher que ele acha de novo são criação do SCPVerse. No original, Richard Wright conta a história ao Dr. Gears, numa entrevista. O metal que ele deu para dormir, o que a cidade deu e a última noite vêm de lá.'),
  left: [
    x('What Allen and Father Pat preached: that God had made the machine, and that the noise was his voice.', 'O que Allen e o padre Pat pregavam: que Deus tinha feito a máquina, e que o barulho era a voz dele.'),
    x('The rule that keeps the machine away from SCP-271, with no reason given.', 'A regra que mantém a máquina longe do SCP-271, sem dizer o motivo.'),
    x('How a piece of it is cut off: hours of intense heat, because it is tougher than the titanium used in aircraft.', 'Como se corta um pedaço dela: horas de calor intenso, porque ela resiste mais que o titânio dos aviões.'),
    x('What is done with metal that has touched it: it is melted down and kept in seawater, somewhere else.', 'O que se faz com o metal que encostou nela: é derretido e guardado em água do mar, em outro lugar.'),
  ],
  kin: [
    { id: '217', name: x('The Clockwork Virus', 'O Vírus Mecânico'), why: x('A disease that swaps flesh for clockwork. Whoever may have it is kept away from this machine.', 'Uma doença que troca carne por peças de relógio. Quem pode ter pegado não chega perto desta máquina.') },
    { id: '2519', name: x('Cry Me a River', 'Me Chore um Rio'), why: x('With it on a loop, the machine moved less.', 'Com ele tocando sem parar, a máquina se mexeu menos.') },
  ],
  next: { id: '914', name: x('The Clockworks', 'A Máquina de Engrenagens'), why: x('This one gives back something of what you put in.', 'Esta devolve alguma coisa do que você põe nela.') },
  body: (L, r) => {
    const t = (k: Text) => esc(k[L])
    const line = (k: Text) => t(k).replace(/(\S+) \[([-!]?)(\w+)\]([.,]?)/g, (_, word, how, k, end) => `<span class="m-hold">${word}${thing(k as Thing, how === '-' ? 'off' : how === '!' ? 'give' : 'on')}${end}</span>`)
    return `${heaps()}<div class="m-house">
      <div class="m-corner" aria-hidden="true">${[1, 2, 3, 4, 5, 6, 7].map((s) => heap(s)).join('')}</div>
      ${HOUSE.map((h, i) => `<section class="m-s${h.holes ? ' is-holes' : ''}" data-step="${h.step}"><i class="m-rail" aria-hidden="true"></i>${i ? '' : `<h1>${t(x('A Machine', 'A Máquina'))} <span>SCP-882</span></h1>`}${h.l.map((q) => `<p class="n-${q.n}${q.k ? ` is-${q.k}` : ''}">${line(q.t)}</p>`).join('')}${heap(h.step, `is-in s-${h.step}`)}</section>`).join('')}
    </div>
    <footer class="m-sea"><div class="m-tank" aria-hidden="true"><i></i><i></i><i></i>${heap(7, 'is-rust')}</div>
      <div class="m-deep">${SEA.map((q) => `<p>${t(q)}</p>`).join('')}</div>
      <div class="m-bar">${r.bar}</div>${r.left}<div class="m-cr"><p>${r.credit}</p><p>${r.ours}</p><p class="m-li">${r.source}${r.licence}</p></div>${r.next}</footer>`
  },
  mount({ root, reduced, onEnd }) {
    const corner = root.querySelector<HTMLElement>('.m-corner')!, all = [...root.querySelectorAll<HTMLElement>('.m-s')], gifts = [...root.querySelectorAll<SVGElement>('.m-thing.is-give')]
    // on a still page every gift is already a mark on the wood; here it is still there, until its line has been read
    if (!reduced) gifts.forEach((g) => g.classList.add('is-there'))
    const see = () => {
      const mid = innerHeight * .55
      const now = all.filter((s) => s.getBoundingClientRect().top < mid).at(-1) ?? all[0]
      corner.dataset.now = now.dataset.step
      for (const g of gifts) if (g.getBoundingClientRect().top < innerHeight * .42) g.classList.remove('is-there')
    }
    see()
    addEventListener('scroll', see, { passive: true })
    addEventListener('resize', see)
    onEnd(() => { removeEventListener('scroll', see); removeEventListener('resize', see) })
  },
})
