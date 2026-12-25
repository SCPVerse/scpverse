// The words of SCP-650. Rui watches it on the night shift and talks through the radio on the desk.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const T = {
  name: x('Startling Statue', 'A estátua que dá susto'),
  who: x('Rui, on the radio', 'Rui, no rádio'),
  door: x('Rui, at the door', 'Rui, na porta'),
  away: x('Turn your back', 'Dar as costas'),
  look: x('Look behind you', 'Olhar para trás'),
  take: x('Take the doll', 'Levar o boneco'),
  put: x('Behind the statue', 'Atrás da estátua'),
  scene: x('The room of the statue', 'A sala da estátua'),
  held: x('The doll, in your hand. Drag it behind the statue, or press Enter', 'O boneco, na sua mão. Arraste até atrás da estátua, ou aperte Enter'),
  sheet: x('Tonight’s poses', 'As poses desta noite'),
  watch: x('Watching now: Lia, Rui and you.', 'De olho agora: Lia, Rui e você.'),
  again: x('Turn your back again', 'Dar as costas de novo'),
  rule: x('Always 3 people', 'Sempre 3 pessoas'),
}
export const GRIP: Record<string, Text> = {
  al: x('Left arm of the doll. The arrows move it', 'Braço esquerdo do boneco. As setas mexem'),
  ar: x('Right arm of the doll. The arrows move it', 'Braço direito do boneco. As setas mexem'),
  ll: x('Left leg of the doll. The arrows move it', 'Perna esquerda do boneco. As setas mexem'),
  lr: x('Right leg of the doll. The arrows move it', 'Perna direita do boneco. As setas mexem'),
  head: x('Head of the doll. The arrows move it', 'Cabeça do boneco. As setas mexem'),
}
export const SAY = {
  start: x('Watch the statue for me? Lia went for coffee, and I went for Lia. There’s work on the desk, behind you.', 'Fica de olho na estátua por mim? A Lia foi buscar café, e eu fui buscar a Lia. Tem serviço na mesa, atrás de você.'),
  doll: x('First we pose the doll like the statue. Pull it by the arms.', 'Primeiro a gente põe o boneco na pose da estátua. Puxe pelos braços.'),
  dark: x('Did it get darker? That’s the statue, right behind you. Turn round when you like. It has never hurt anyone.', 'Escureceu aí? É a estátua, bem atrás de você. Vire quando quiser. Ela nunca machucou ninguém.'),
  still: x('Still looking at the sky? Give it a moment. It likes to get this right.', 'Ainda olhando para o céu? Dê um tempinho. Ela gosta de caprichar.'),
  boo: x('Boo! That’s all it wants, to see you jump.', 'Buu! É só isso que ela quer, ver você pular.'),
  again: x('It’s back there already. You can tell by the wall.', 'Ela já está aí atrás. Dá para ver pela parede.'),
  peek: x('You didn’t jump? Then it will have to try something else.', 'Não pulou? Então ela vai ter que tentar outra coisa.'),
  nothing: x('No shadow on the wall? Then it’s further off, waiting to be found.', 'Nenhuma sombra na parede? Então ela foi para longe e quer que você procure.'),
  table: x('Ah, that one. We call it Sunday.', 'Ah, essa. A gente chama de domingo.'),
  chair: x('And that one is the visitor. All it needs is the coffee.', 'E essa é a visita. Só falta o café.'),
  toy: x('The statue has noticed your doll. Give the doll a new pose and look behind you.', 'A estátua reparou no seu boneco. Mude a pose dele e olhe para trás.'),
  copy1: x('Hang on. Isn’t that what your doll is doing?', 'Espera. Não é isso que o seu boneco está fazendo?'),
  copy2: x('Twelve years on this shift, and it never played with me.', 'Doze anos neste turno, e comigo ela nunca brincou.'),
  idea: x('It has turned up behind all of us. Who has ever turned up behind it? Take the doll.', 'Ela já apareceu atrás de todo mundo. E quem já apareceu atrás dela? Leve o boneco.'),
  put: x('Quietly. Leave the doll right behind it.', 'De mansinho. Deixe o boneco bem atrás dela.'),
  placed: x('Lovely. Now turn your back, or it won’t move.', 'Que beleza. Agora dê as costas, senão ela não se mexe.'),
  hush: x('Not a sound over there. Go on, look.', 'Nem um barulho aí. Vai, olhe.'),
  corner: x('Curled up in the corner! You made the statue jump. Or it’s a very good actor.', 'Encolhida no canto! Você deu um susto na estátua. Ou ela finge muito bem.'),
  two: x('Wait. How many shadows are there?', 'Espera. Quantas sombras tem aí?'),
  both: x('Here’s the coffee. And why is the doll on the statue’s head?', 'Chegou o café. E por que o boneco está na cabeça dela?'),
  back: x('You came back. It kept the pose you taught it.', 'Você voltou. Ela guardou a pose que você ensinou.'),
  turn: x('You can turn your back again. It’s waiting for that.', 'Pode dar as costas de novo. Ela está esperando por isso.'),
  look: x('Have a look behind you. No hurry.', 'Dê uma olhada para trás. Sem pressa.'),
  free: x('Go on, another one. I’m still in the lift.', 'Vai, mais uma. Eu ainda estou no elevador.'),
}
export type Say = keyof typeof SAY
/** What each pose is called on the sheet, and what a screen reader hears when the visitor turns round. */
export const POSE: Record<string, [Text, Text]> = {
  sky: [x('the usual', 'a de sempre'), x('The black statue stands in the middle of the room, arms up, head tilted to the sky.', 'A estátua preta está de pé no meio da sala, braços para cima, cabeça virada para o céu.')],
  boo: [x('boo', 'buu'), x('The statue is right behind you, arms raised, like somebody playing a ghost.', 'A estátua está bem atrás de você, de braços erguidos, como quem brinca de fantasma.')],
  peek: [x('round the side', 'de ladinho'), x('The statue leans in from the side, one arm up, as if to say hello.', 'A estátua aparece inclinada pelo lado, um braço no ar, como quem diz oi.')],
  table: [x('Sunday', 'domingo'), x('The statue lies on the table with its head on one arm.', 'A estátua está deitada na mesa, com a cabeça apoiada num braço.')],
  chair: [x('the visitor', 'a visita'), x('The statue sits in the armchair with its legs crossed.', 'A estátua está sentada na poltrona, de pernas cruzadas.')],
  copy: [x('yours', 'a sua'), x('The statue is in the middle of the room, in the very pose of your doll.', 'A estátua está no meio da sala, na mesma pose do seu boneco.')],
  corner: [x('the fright', 'o susto'), x('The statue is curled up in the corner. The doll stands where you left it.', 'A estátua está encolhida no canto. O boneco continua onde você deixou.')],
  both: [x('the pair', 'a dupla'), x('The statue raises its arms again, and the doll sits on its head doing the same.', 'A estátua ergue os braços de novo, e o boneco está sentado na cabeça dela fazendo igual.')],
}
export const SHADOW = x('A shadow with its arms up spreads over the wall in front of you.', 'Uma sombra de braços erguidos cobre a parede na sua frente.')
export const HERE = [
  x('Turn your back on the statue and look again. It only moves while you are not looking.', 'Dê as costas para a estátua e olhe de novo. Ela só se mexe quando você não vê.'),
  x('To turn, drag the room sideways, or use the button or the arrow keys. On the desk, pull the doll by the arms, legs and head.', 'Para virar, arraste a sala para o lado, use o botão ou as setas. Na mesa, puxe o boneco pelos braços, pernas e cabeça.'),
]
export const ABOUT = [
  x('A black statue of a person, about 1.67 m tall, with no face and no hands: the limbs end in rounded points. Nobody has worked out what it is made of. While it is being watched it stays still, with its arms in the air, as if it were watching the sky.', 'Uma estátua preta de uma pessoa, com cerca de 1,67 m, sem rosto e sem mãos: braços e pernas acabam em pontas arredondadas. Os testes não descobriram de que ela é feita. Enquanto é vigiada, fica parada, com os braços para cima e a cabeça virada para o céu.'),
  x('When it is out of sight, it moves without a sound to right behind someone in the room, in a menacing pose. It has never attacked. Tests on how long people look away suggest that it only wants to startle them.', 'Quando sai da vista, vai sem barulho para bem atrás de alguém da sala, numa pose ameaçadora. Ela nunca atacou. Os testes com o tempo que as pessoas passam sem olhar indicam que só quer dar um susto.'),
  x('People who are used to it have found it further away: stretched out on a table, seated in a chair and, one time, curled up in a corner like somebody badly frightened. It still made them uneasy.', 'Quem já se acostumou a encontrou mais longe: deitada numa mesa, sentada numa cadeira e, uma vez, encolhida num canto como se estivesse apavorada. Mesmo assim, ficou incomodado.'),
]
export const CONTAIN = [
  x('It stays in a locked room of at least 4 by 4 metres, with comfortable lighting. At least three people watch it at all times, each with the statue and another watcher in view.', 'Fica numa sala trancada de pelo menos 4 por 4 metros, com luz confortável. Pelo menos três pessoas a vigiam o tempo todo, cada uma com a estátua e outro vigia à vista.'),
  x('Cameras are only for emergencies. The rules got stricter after it crossed the Site and turned up behind a doctor, in his own office.', 'Câmera, só em emergência. As regras ficaram mais duras depois que ela atravessou o Sítio e apareceu atrás de um doutor, no escritório dele.'),
]
export const OURS = x('Rui, Lia, the pose sheet, the doll and the statue copying it are SCPVerse creations. The file supposes that it curled up in the corner only to unsettle whoever saw it.', 'O Rui, a Lia, a folha de poses, o boneco e a estátua imitando o boneco são criação do SCPVerse. A ficha supõe que ela se encolheu no canto só para mexer com quem visse.')
