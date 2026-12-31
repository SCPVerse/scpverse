// SCP-860: everything that is said or written. Control is the only voice; whoever walks answers with a button or with
// their feet. The distances, the shut door, the mist, what the radio misses and the seven months are in the file.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const SAY = {
  key: x('The numbers are for this address. That is why it fits here.', 'Os números são deste endereço. Por isso ela serve aí.'),
  desk: x('The key was on my desk this morning. Its box is still locked.', 'A chave amanheceu na minha mesa. A caixa dela continua trancada.'),
  box: x('Not there. It only fits doors.', 'Aí não. Ela só serve em porta.'),
  open: x('That should have been the hall of the house. In you go.', 'Era para ser o saguão da casa. Pode entrar.'),
  open2: x('That should have been an empty room. In you go.', 'Era para ser uma sala vazia. Pode entrar.'),
  walk: x('Point the torch at the trail, just ahead of you, and hold. You’ll walk.', 'Aponte a lanterna para a trilha, logo à frente, e segure. Você anda.'),
  shut: x('The door shut behind you? It always does. The way out is at the other end of the trail.', 'A porta fechou atrás de você? Sempre fecha. A saída fica na outra ponta da trilha.'),
  wide: x('The trail is eighty centimetres across. Anything wider is something else.', 'A trilha tem oitenta centímetros de largura. Se for mais larga, é outra coisa.'),
  no1: x('Nothing came through here. Keep walking.', 'Aqui não chegou nada. Continue andando.'),
  cam: x('That camera belongs to the last person who went in. They left the trail right there.', 'Essa câmera é da última pessoa que entrou. Ela saiu da trilha bem aí.'),
  fog: x('My picture is turning blue. Keep the light on the ground.', 'A minha imagem está ficando azul. Mantenha a luz no chão.'),
  no2: x('Nothing again. Are you sure?', 'De novo, nada. Tem certeza?'),
  roar: x('I heard that one. Walk.', 'Esse eu ouvi. Ande.'),
  steps: x('I can hear footsteps. Yours, and one more.', 'Estou ouvindo passos. Os seus e mais um.'),
  off: x('Are those leaves? Get back on the trail.', 'Isso é folha? Volte para a trilha.'),
  k1: x('It’s locked. From that side it always is.', 'Está trancada. Por esse lado, sempre está.'),
  k2: x('Leave the door alone. Take the trail.', 'Deixe a porta. Vá pela trilha.'),
  k3: x('Stop that. Something is answering you.', 'Pare com isso. Tem alguma coisa respondendo.'),
  hall: x('You’re out. That is the hall of the house, at last.', 'Você saiu. Agora sim, é o saguão da casa.'),
  room: x('You’re out. And I was the one who told you to take the stones.', 'Você saiu. E fui eu que mandei você ir pelas pedras.'),
  tape: x('I turned the recording up. Before the roar there is something else, very low.', 'Aumentei o som da gravação. Antes do rugido tem outra coisa, bem baixa.'),
  weeks: x('You may still hear it for a few weeks, when you’re alone. It wears off.', 'Talvez você ainda ouça isso por umas semanas, quando estiver só. Depois passa.'),
  gone: x('Are you there? All the camera shows is trees.', 'Você está aí? A câmera só mostra árvore.'),
  months: x('Seven months. The door opened by itself and you came out with white hair.', 'Sete meses. A porta abriu sozinha e você saiu de cabelo branco.'),
  what: x('What was in there?', 'O que tinha lá dentro?'),
  water: x('You asked for a glass of water and said thank you.', 'Você pediu um copo d’água e agradeceu.'),
  hours: x('The sound went on for hours. I switched it off.', 'O som continuou por horas. Fui eu que desliguei.'),
  who: x('Who is that talking next to you?', 'Quem está falando aí do seu lado?'),
  who2: x('There are a lot of them. I can’t make out a word.', 'São muitos. Não entendo uma palavra.'),
  fork: x('That’s new. It never split before. Try the stones.', 'Isso é novo. Ela nunca se dividiu. Vá pelas pedras.'),
  quiet: x('They all stopped talking.', 'Eles pararam de falar, todos.'),
  ground: x('Can you hear me? The camera is on the ground.', 'Está me ouvindo? A câmera está no chão.'),
  hint: x('Take the key to the lock in the door.', 'Leve a chave até a fechadura da porta.'),
  stones: x('Nobody has come back from the stones.', 'Das pedras não voltou ninguém.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

export const T = {
  name: x('Blue Key', 'Chave Azul'),
  h: x('It opens any door here, but not onto the right room.', 'Ela abre qualquer porta daqui, só que não dá na sala certa.'),
  control: x('Control', 'Controle'),
  key: x('The blue key. Take it to the lock', 'A chave azul. Leve até a fechadura'),
  turn: x('Turn the key', 'Virar a chave'),
  in: x('Go through the door', 'Passar pela porta'),
  out: x('Open the door', 'Abrir a porta'),
  heard: x('Did you hear that?', 'Você ouviu isso?'),
  nobody: x('I only hear you', 'Só ouço você'),
  listen: x('Listen to it', 'Ouvir a gravação'),
  silent: x('Don’t answer', 'Não responder'),
  wall: x('Concrete again, and a door that isn’t locked.', 'Concreto de novo, e uma porta destrancada.'),
  again: x('Turn the key again', 'Virar a chave outra vez'),
  wood: x('The wood, seen from above. Hold the arrow keys to walk; up follows the trail.', 'A floresta vista de cima. Segure as setas para andar; para cima, você segue a trilha.'),
  low: x('A growl, so low that the floor of the hall feels it first.', 'Um rosnado tão baixo que o chão do saguão sente antes.'),
} satisfies Record<string, Text>

/** Captions and what a screen reader hears. */
export const CAP = {
  bang: x('a door shuts', 'uma porta fecha'),
  howl: x('something like a howl, far off', 'uma espécie de uivo, longe'),
  howl2: x('the same howl, closer', 'o mesmo uivo, mais perto'),
  roar: x('a long roar in the trees', 'um rugido comprido no meio das árvores'),
  steps: x('footsteps behind you', 'passos atrás de você'),
  stop: x('the footsteps stop, one pace behind you', 'os passos param, um passo atrás de você'),
  leaves: x('leaves under your feet', 'folhas debaixo dos pés'),
  knock: x('wood that does not give', 'madeira que não cede'),
  call: x('something calls, softly, from the clearing', 'alguma coisa chama, baixinho, da clareira'),
  low: x('a very low growl', 'um rosnado muito baixo'),
  end: x('a concrete wall, and a door in it', 'uma parede de concreto, com uma porta'),
}

export const HERE = [
  x('Turn the key and follow the trail to the other door.', 'Vire a chave e siga a trilha até a outra porta.'),
  x('Hold a finger or the mouse button ahead of you to walk. On a keyboard, hold the arrow keys.', 'Segure o dedo ou o botão do mouse à sua frente para andar. No teclado, segure as setas.'),
  x('The trail is 80 centimetres wide. You can stop as long as you like.', 'A trilha tem 80 centímetros de largura. Você pode parar o tempo que quiser.'),
]
export const ABOUT = [
  x('A dark blue key with nothing special about its shape. Now and then a row of numbers shows up on the blade: map coordinates. It has pointed to a place in Germany, one in England, and a Site of the Foundation.', 'Uma chave azul-escura, de formato comum. De vez em quando aparece uma fileira de números na lâmina: são coordenadas de mapa. Ela já apontou para um lugar na Alemanha, outro na Inglaterra e um Sítio da Fundação.'),
  x('In that place it works on the lock of any door, and only on doors. The door then opens onto a wood with blue mist and a trail 80 centimetres wide. It shuts behind whoever goes in, set in a concrete wall with no end.', 'Naquele lugar ela serve na fechadura de qualquer porta, e só de porta. A porta então dá numa floresta com névoa azul e uma trilha de 80 centímetros. Depois que alguém entra ela se fecha, presa numa parede de concreto que não acaba.'),
  x('At the far end of the trail there is usually another door, and behind it the room the first one should have shown. Of the four people sent in, one came out that way. One left the trail and came out seven months later, very old and very calm.', 'Na outra ponta da trilha costuma haver outra porta, e atrás dela a sala que a primeira devia ter mostrado. Das quatro pessoas enviadas, uma saiu por ali. Outra deixou a trilha e saiu sete meses depois, muito velha e muito calma.'),
]
export const CONTAIN = [
  x('It stays in a small wooden box inside a vault. Without a door, the key does nothing.', 'Fica numa caixinha de madeira, dentro de um cofre. Sem uma porta, a chave não faz nada.'),
  x('After the fourth walk only level 4 staff may test it. One morning it turned up on a researcher’s desk, and the locker had not been opened.', 'Depois da quarta caminhada, só o pessoal de nível 4 pode testá-la. Um dia ela apareceu na mesa de uma pessoa da pesquisa, e o armário não tinha sido aberto.'),
]
export const OURS = x('An SCPVerse creation: Control’s words, the wood seen from above, the marks on the ground, the camera as a warning, the letterbox and the numbers on the key. The file doesn’t say what the earth trail did after it split; that it still leads out is our guess.', 'Criação do SCPVerse: as falas do Controle, a floresta vista de cima, as marcas no chão, a câmera como aviso, a caixa de correio e os números da chave. A ficha não conta aonde ia a terra depois que a trilha se dividiu; que ela ainda leva à saída é palpite nosso.')
