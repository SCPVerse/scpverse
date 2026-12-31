// What is said and written on the walk with Mr. Lost. The spoken lines are also in pesquisa/falas/920.json, as 920.<key>,
// after the ones he says at an address that leads nowhere (src/views/lost/920-lines.ts).
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const SAY = {
  hall: x('Hi. Are you going to Hall 4 too?', 'Oi. Você também vai para a Ala 4?'),
  known: x('I know you! It was near a door.', 'Eu conheço você! Foi perto de uma porta.'),
  straight: x('Straight on to the end. Straight on I can do.', 'Reto até o fim. Reto eu sei.'),
  breeze: x('Huh. Hall 4 has a breeze.', 'Ué. A Ala 4 tem vento.'),
  bakery: x('We’ve arrived? It looks like a bakery.', 'Chegamos? Parece uma padaria.'),
  prints: x('Look, two people have been through here. They must know the way.', 'Olha, duas pessoas já passaram por aqui. Devem saber o caminho.'),
  desert: x('I crossed a desert once. I think it was this one.', 'Eu já atravessei um deserto. Acho que foi este.'),
  after: x('Hall 4! It says so. After you.', 'Ala 4! Está escrito. Você primeiro.'),
  tide: x('Low tide. Lucky us.', 'Maré baixa. Que sorte a nossa.'),
  mine: x('I know this Site! They built it around me, so I wouldn’t get lost.', 'Este Sítio eu conheço! Fizeram em volta de mim, para eu não me perder.'),
  turn: x('Going back works too. I go back a lot.', 'Voltar também serve. Eu volto muito.'),
  rest: x('Rest if you like. I don’t get tired, but I can wait.', 'Pode descansar. Eu não me canso, mas espero.'),
  lovely: x('Hall 4 must be lovely. Everybody wants to take me there.', 'A Ala 4 deve ser linda. Todo mundo quer me levar.'),
  ahead: x('You stay and rest. I’ll go ahead and come back to tell you.', 'Fica aí, descansa. Eu vou na frente e volto para contar.'),
  gps: x('You have arrived at your destination.', 'Você chegou ao seu destino.'),
  radar: x('Escort, on the radar you two are inside Hall 4. Good work.', 'Escolta, no radar vocês dois já entraram na Ala 4. Bom trabalho.'),
  sat: x('Escort, the radar was wrong. By satellite I can see you both. I can fetch whoever stops walking.', 'Escolta, o radar errou. Pelo satélite eu vejo vocês dois. Quem parar de andar eu consigo buscar.'),
  found: x('Got you. Stay on the bench. Him, I can only follow from up here.', 'Achei você. Não saia do banco. Ele eu só consigo acompanhar daqui de cima.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY
export const WHO: Partial<Record<SayId, 'gps' | 'radio'>> = { gps: 'gps', radar: 'radio', sat: 'radio', found: 'radio' }
export const FROM = { gps: x('The GPS', 'O GPS'), radio: x('Satellite watch, by radio', 'Posto do satélite, pelo rádio') }

/** Painted on things in the picture. */
export const SIGN = {
  ward: x('HALL', 'ALA'),
  exit: x('EXIT', 'SAÍDA'),
  bakery: x('BAKERY', 'PADARIA'),
  please: x('If you find\nthis Site, tell us\nwhere it is.', 'Se você achou\neste Sítio, avise\nonde ele fica.'),
}
export const T = {
  name: x('Mr. Lost', 'Sr. Perdido'),
  order: x('Take Mr. Lost to Hall 4. It is straight ahead, at the end of the corridor.', 'Leve o Sr. Perdido até a Ala 4. É reto, no fim do corredor.'),
  stage: x('You and Mr. Lost, side by side. Right and left arrow keys walk.', 'Você e o Sr. Perdido, lado a lado. As setas para a direita e para a esquerda andam.'),
  hint: x('Drag to walk', 'Arraste para andar'),
  sit: x('Sit on the bench', 'Sentar no banco'),
  end: x('Escort of Mr. Lost', 'Escolta do Sr. Perdido'),
  rows: [
    [x('Going to', 'Destino'), x('Hall 4, straight ahead', 'Ala 4, reto')],
    [x('Escort', 'Escolta'), x('found by satellite, on a bench', 'achada por satélite, num banco')],
    [x('Mr. Lost', 'Sr. Perdido'), x('on his way', 'a caminho')],
  ],
  photo: x('Satellite photo. Two tracks wander together, side by side, to a bench on a sandbar. From there only the green one goes on, crosses its own path and leaves the picture.', 'Foto do satélite. Dois rastros passeiam juntos, lado a lado, até um banco numa barra de areia. Dali só o verde continua, cruza o próprio caminho e sai da foto.'),
  truth: x('Whoever goes along with him gets lost too. The satellite only watches, and it still knows where he is.', 'Quem vai junto se perde também. O satélite só olha, e ainda sabe onde ele está.'),
  again: x('Walk with him again', 'Andar com ele de novo'),
}
/** For whoever cannot see the picture. */
export const PLACE = {
  hall: x('A corridor. The doors say Hall 1, Hall 2 and Hall 3. At the end a sign says Hall 4. Beside it a ladder, and an exit sign on the floor, waiting to be hung.', 'Um corredor. As portas dizem Ala 1, Ala 2 e Ala 3. No fim, uma placa diz Ala 4. Do lado, uma escada, e uma placa de saída no chão, esperando ser pendurada.'),
  town: x('Behind the door there is a small town in the late afternoon. A sign says Hall 4, 300 metres.', 'Atrás da porta há uma cidade pequena, no fim da tarde. Uma placa diz Ala 4, 300 metros.'),
  snow: x('A cloud came down, and now there is snow as far as you can see. The sign for Hall 4 is turning on its post.', 'Uma nuvem desceu, e agora há neve até onde a vista alcança. A placa da Ala 4 gira no poste.'),
  sand: x('The snow ended in a desert. The sign for Hall 4 leans in the wind and points into the sand.', 'A neve acabou num deserto. A placa da Ala 4 entortou com o vento e aponta para dentro da areia.'),
  sea: x('A sandbar in the middle of the sea. On it stands Site-207, empty, with a bench outside. A sign reads: if you find this Site, tell us where it is.', 'Uma barra de areia no meio do mar. Nela está o Site-207, vazio, com um banco do lado de fora. Uma placa diz: se você achou este Sítio, avise onde ele fica.'),
}
export const HERE = [
  x('You are walking Mr. Lost to Hall 4. Drag the ground to walk, either way, at your own pace.', 'Você está levando o Sr. Perdido até a Ala 4. Arraste o chão para andar, para qualquer lado, no seu ritmo.'),
  x('You can also press and hold the side you want to go, or use the left and right arrow keys. When you want to stop, there is a bench by the sea.', 'Também dá para segurar o dedo no lado para onde quer ir, ou usar as setas do teclado. Quando quiser parar, há um banco perto do mar.'),
]
export const ABOUT = [
  x('A friendly man of no clear age who cannot get anywhere on purpose. Give him directions and he gets lost. Try to take him somewhere, or just follow him, and you get lost as well.', 'Um homem simpático, de idade difícil de dizer, que não consegue chegar a lugar nenhum de propósito. Se você ensina o caminho, ele se perde. Se tenta levá-lo, ou só vai atrás dele, você se perde também.'),
  x('There is no telling when it starts. A GPS fails, a cloud comes down, the ground shakes, a colleague makes a mistake. It always looks like bad luck.', 'Não dá para dizer quando começa. O GPS falha, uma nuvem desce, a terra treme, um colega se engana. Sempre parece azar.'),
  x('People who meet him feel like walking and talking with him. He crosses deserts, ice and oceans without needing anything.', 'Quem o encontra sente vontade de andar e conversar com ele. Ele atravessa deserto, gelo e mar sem precisar de nada.'),
  x('A tattoo on his left calf says he is Mr. Lost, one of the Little Misters by Dr. Wondertainment. He was found in a green hoodie, a white T-shirt and jeans.', 'Uma tatuagem na panturrilha esquerda diz que ele é o Sr. Perdido, um dos Pequenos Senhores do Dr. Wondertainment. Foi achado de moletom verde, camiseta branca e jeans.'),
]
export const CONTAIN = [
  x('He is not held anywhere. Task force Iota-1 follows him by satellite, and trackers no longer go after him by land or air.', 'Ele não fica preso em lugar nenhum. A força-tarefa Iota-1 o acompanha por satélite, e as equipes não vão mais atrás dele por terra nem pelo ar.'),
  x('Once they held him still and built Site-207 around him. Hours later the staff could no longer find Site-207. It was abandoned when supplies stopped reaching it.', 'Uma vez o seguraram parado e construíram o Site-207 em volta dele. Horas depois a equipe não achava mais o Site-207, que foi abandonado quando os mantimentos deixaram de chegar.'),
]
export const OURS = x('Hall 4 as the destination, the places on the way, what everybody says, and the bench and sign at Site-207 are an SCPVerse creation.', 'A Ala 4 como destino, os lugares do caminho, as falas, o banco e a placa do Site-207 são criação do SCPVerse.')
