// Every word of SCP-2800, in both languages, and the hand it signs with. Rute, the notices and the requests are ours.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const T = {
  name: x('Cactusman', 'Homem-Cacto'),
  cord: x('Turn on the sun', 'Acender o sol'),
  yes: x('I have. The break room is out of pins.', 'Tenho. As tachinhas da copa acabaram.'),
  more: x('Put up another board', 'Montar outro mural'),
  hand: x('Daniel’s hand. Arrows move it. Hold Space to bristle and let go to drop the spines. Enter: he pins one by himself.', 'A mão do Daniel. As setas movem. Segure Espaço para ouriçar e solte para largar os espinhos. Enter: ele prende um sozinho.'),
  free: x('Press and let go: Daniel drops every spine', 'Aperte e solte: o Daniel larga todos os espinhos'),
  pot0: x('Ask what Cactilad is saying', 'Perguntar o que o Cactilad está dizendo'),
  pot1: x('Ask what Spikigirl is saying', 'Perguntar o que a Spikigirl está dizendo'),
  got: x('He has: {t}', 'Ele pegou: {t}'),
  pinned: x('On the board: {t}', 'No mural: {t}'),
  fell: x('The spines dropped and the paper is in the air again.', 'Os espinhos caíram e o papel voltou a voar.'),
  toc: x('TOCK!', 'TOC!'),
  who: x('Who put up this board?', 'Quem montou este mural?'),
}

export type Who = 'd' | 'r'
export const SAY = {
  sun: ['d', x('Ahh. Morning! That’s breakfast sorted.', 'Ahh. Bom dia! Pronto, já tomei café.')],
  name: ['d', x('Cactusman, the Spiked Menace! Or Daniel, if you like.', 'Homem-Cacto, a Ameaça Espinhosa! Ou Daniel, se preferir.')],
  ask: ['d', x('Have you got a job for me? A small one will do.', 'Tem algum serviço para mim? Pode ser pequeno.')],
  yes: ['d', x('Pins? I grow pins!', 'Tachinha? Eu dou tachinha!')],
  start: ['r', x('We’re out of pins, and the fan keeps taking the notices.', 'Acabaram as tachinhas, e o ventilador está levando os recados.')],
  start2: ['r', x('New notices, still no pins. It’s you again, Daniel.', 'Recados novos, tachinha nenhuma. É com você de novo, Daniel.')],
  how: ['d', x('Press on a notice and hold. I’ll spike it.', 'Aperte em cima de um recado e segure. Eu espeto.')],
  held: ['d', x('Got it! Take my hand to the board and let go.', 'Peguei! Leve a minha mão até o mural e solte.')],
  drop: ['d', x('Too soon! When I let go, they all fall.', 'Foi cedo! Quando eu largo, caem todos.')],
  n0: ['r', x('That one is why anybody comes in here.', 'É por causa desse que o pessoal vem aqui.')],
  n1: ['r', x('It has been lost longer than I’ve worked here.', 'Está perdido desde antes de eu trabalhar aqui.')],
  n2: ['r', x('Igor bakes it himself. Be kind about it.', 'O próprio Igor é quem faz. Elogie.')],
  n3: ['r', x('Two pupils so far. Both are me.', 'Já tem dois alunos. Os dois sou eu.')],
  n4: ['r', x('Last week the goalkeeper was a chair.', 'Na semana passada o goleiro foi uma cadeira.')],
  n5: ['r', x('It was my spoon. I wrote that one.', 'A colher é minha. Esse fui eu que escrevi.')],
  n6: ['r', x('Neusa leaves on time. Be there at five to.', 'A Neusa sai no horário. Chegue cinco minutos antes.')],
  n7: ['r', x('It is always the same film. We like it.', 'É sempre o mesmo filme. A gente gosta.')],
  miss: ['r', x('There were five. We’re one short.', 'Eram cinco recados. Falta um.')],
  back: ['r', x('Daniel, it’s on your back.', 'Daniel, está nas suas costas.')],
  free: ['d', x('They don’t go back in. Press, let go, and I’ll drop every one.', 'Eles não voltam para dentro. Aperte, solte, e eu largo todos.')],
  near: ['r', x('Now I can get near you. Thank you, Daniel.', 'Agora dá para chegar perto. Obrigada, Daniel.')],
  shake: ['d', x('Oh. You’re welcome! Really, any time.', 'Puxa. De nada! É só chamar, qualquer hora.')],
  slip: ['r', x('This one is still blank. It’s for you to sign.', 'Este ainda está em branco. É para você assinar.')],
  sign: ['d', x('With the hero name?', 'Com o nome de herói?')],
  pick: ['r', x('With whichever one is yours.', 'Com o nome que for seu.')],
  fly: ['d', x('Hey, come back! I want that one up there.', 'Ei, volte aqui! Esse eu quero no mural.')],
  morn: ['r', x('People saw the board. They left you these last night.', 'O pessoal viu o mural. Ontem à noite deixaram estes para você.')],
  all: ['d', x('All of these are for me?', 'Isso tudo é para mim?')],
  team: ['d', x('Cactilad, Spikigirl, we’ve got work!', 'Cactilad, Spikigirl, temos serviço!')],
  c00: ['d', x('Cactilad wants to know who left the fridge open.', 'O Cactilad quer saber quem deixou a geladeira aberta.')],
  c01: ['d', x('He says he’s a cactus. He likes to mention it.', 'Ele disse que é um cacto. Ele gosta de avisar.')],
  c10: ['d', x('They drink more while I talk to them. See the saucer?', 'Eles bebem mais quando eu converso. Viu o pratinho?')],
  c11: ['d', x('Spikigirl says hi. That’s a long chat, for her.', 'A Spikigirl mandou oi. Para ela, foi uma conversa longa.')],
} satisfies Record<string, [Who, Text]>
export type Say = keyof typeof SAY

/** Two weeks of notices, four in each. */
export const NOTES: Text[][] = [
  [x('Coffee at\u00a010. Bring a mug.', 'Café às\u00a010. Traga caneca.'), x('Lost: black umbrella', 'Perdido: guarda-chuva preto'), x('Igor’s cake is on Thursday', 'Bolo do Igor na quinta'), x('Guitar lessons, room\u00a04', 'Aula de violão, sala\u00a04')],
  [x('Football on Saturday. No goalie.', 'Futebol no sábado. Falta goleiro.'), x('Return the blue spoon', 'Devolvam a colher azul'), x('Lift into town at\u00a06', 'Carona para a cidade às\u00a018h'), x('Film night on Friday', 'Filme na sexta à noite')],
]
/** What the night leaves on the board. The first line is who it is for. */
export const ASKS: Text[] = [
  x('our cactus won’t grow. Talk to it? Room\u00a04', 'nosso cacto não cresce. Conversa com ele? Sala\u00a04'),
  x('Teresa’s wool is in a knot. Archive', 'a lã da Teresa embolou. Arquivo'),
  x('we need somebody tall. Storeroom', 'precisamos de alguém alto. Almoxarifado'),
  x('there’s cake left. Come. Igor', 'sobrou bolo. Venha. Igor'),
]

export const HERE: Text[] = [
  x('You give Daniel a small job: putting up the notice board of the break room with his own spines.', 'Você dá um serviço pequeno ao Daniel: montar o mural da copa com os espinhos dele.'),
  x('Press on a flying notice and hold. Take it to the board and let go. The spines stay in the cork and hold the paper.', 'Aperte em cima de um recado voando e segure. Leve até o mural e solte. Os espinhos ficam na cortiça e seguram o papel.'),
  x('On the keyboard: arrows, and Space to hold and let go. Enter does one by itself. The two cacti also answer.', 'No teclado: setas, e Espaço para segurar e soltar. Enter faz um sozinho. Os dois cactos também respondem.'),
]
export const ABOUT: Text[] = [
  x('Daniel MacIntyre is a tall, thin man of Scottish descent, with saguaro DNA mixed into his own. He can cover himself in spines two or three centimetres long in an instant, and the spines fall by themselves or when he lets go.', 'Daniel MacIntyre é um homem alto e magro, de família escocesa, com DNA de saguaro misturado ao dele. Ele se cobre na hora de espinhos de dois a três centímetros, que caem sozinhos ou quando ele solta.'),
  x('He also feeds on light, needs a third of the water another man would, copes well with heat, and has quiet conversations with cacti. Two potted ones are his sidekicks: Cactilad and Spikigirl.', 'Ele também se alimenta de luz, precisa de um terço da água de outro homem, aguenta bem o calor e conversa baixinho com cactos. Dois deles, em vasos, são os parceiros dele: Cactilad e Spikigirl.'),
  x('He took a hero’s name because he wanted to stand up for other people. He says it hardly ever worked. A station camera recorded one night when it did.', 'Adotou um nome de herói porque queria defender os outros. Conta que quase nunca deu certo. A câmera de uma estação gravou uma noite em que deu.'),
]
export const CONTAIN: Text[] = [
  x('He lives in an ordinary room fitted with a big sun lamp, and agreed to stay there. The potted cacti were his request.', 'Mora em um quarto comum com uma grande lâmpada de sol, e aceitou ficar. Os cactos em vaso foram um pedido dele.'),
  x('Psychologists look after him. They noticed that he is much better when he gets small jobs that help somebody, so the staff find him some.', 'Psicólogos cuidam dele. Eles perceberam que Daniel fica bem melhor com pequenas tarefas que ajudam alguém, então a equipe arruma algumas.'),
]
export const OURS = x('Rute, the break room, the fan, the notices and requests, the felt mask, the shirt, the saucers, the handshake and what he signs are an SCPVerse creation. So is the rule that the spines never go back in: the file only says that they fall, or that he lets go of them. The sun lamp, the small jobs, the two cacti and their thirst come from it.', 'A Rute, a copa, o ventilador, os recados e pedidos, a máscara de feltro, a camiseta, os pratinhos, o aperto de mão e o que ele assina são criação do SCPVerse. A regra de que os espinhos nunca voltam para dentro também: a ficha diz só que eles caem ou que ele os solta. A lâmpada de sol, as pequenas tarefas, os dois cactos e a sede deles vêm da ficha.')
export const WARN = x('The original article talks about depression and self-harm, and describes a robbery.', 'O artigo original fala de depressão e automutilação, e descreve um assalto.')

// ------------------------------------------------------------------ his handwriting: [path, how far to the next letter]
const INKED: Record<string, [string, number]> = {
  H: ['M3 -31Q2 -14 0 0M20 -32Q18 -15 17 1M1 -14Q10 -18 19 -16', 25],
  o: ['M9 -18C-1 -20 -3 1 7 0C17 -1 18 -18 8 -18', 20],
  m: ['M1 -17L2 0M2 -9Q7 -21 11 -14L11 0M11 -9Q17 -21 20 -13L22 0', 28],
  e: ['M1 -9Q14 -8 14 -13C13 -20 1 -19 1 -8C1 2 11 1 15 -4', 19],
  '-': ['M1 -10L12 -12', 17],
  C: ['M20 -27C10 -37 -2 -24 0 -11C2 4 15 3 21 -6', 25],
  a: ['M14 -16C4 -21 -3 -2 4 0C11 1 14 -8 14 -17Q13 -4 17 0', 21],
  c: ['M13 -15C4 -22 -3 -4 4 -1C8 1 12 -2 14 -5', 18],
  t: ['M6 -27L5 -4Q6 1 12 -2M-1 -18L13 -20', 15],
  u: ['M1 -18L1 -6Q3 2 9 -1Q13 -4 13 -18Q12 -4 16 0', 20],
  s: ['M12 -16C5 -21 0 -14 5 -10C12 -6 12 1 1 -1', 16],
  n: ['M1 -17L2 0M2 -9Q7 -20 12 -14L13 0', 18],
}
export function signature(L: Lang): { d: string; x: number }[] {
  let at = 0
  const out = [...T.name[L]].map((c) => { const [d, w] = INKED[c]; const q = { d, x: at }; at += w; return q })
  // and a cactus under it, as on the shirt
  return [...out, { d: `M4 9Q${at * 0.5} 4 ${at - 2} 8`, x: 0 }, { d: 'M8 0V-31M8 -10H0V-19M8 -14H16V-24', x: at + 8 }]
}
export const signWide = (L: Lang) => signature(L).at(-1)!.x + 20
