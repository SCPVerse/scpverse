// SCP-005: every word on the page, in both languages. The supervisor only speaks through the intercom, until she cannot.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Open five locked things with the key. It only turns for somebody who has understood what the lock is.', 'Abra cinco coisas trancadas com a chave. Ela só gira para quem entendeu qual é a fechadura.'),
  x('Pull what is shut and see what else moves. Then drag the key there. You can also tap the key and then tap the place.', 'Puxe o que está fechado e veja o que mexe junto. Depois arraste a chave até lá. Também dá para tocar na chave e depois no lugar.'),
  x('On a keyboard, Tab goes through the things, and Enter pulls them or takes the key to them.', 'No teclado, Tab passa pelas coisas, e Enter puxa ou leva a chave até elas.'),
]

export const SAY = {
  hello: x('Good evening. The key on the tray is on loan. Start with the padlock.', 'Boa noite. A chave da bandeja é emprestada. Comece pelo cadeado.'),
  pad: x('This one has no hole for a key. Try it anyway.', 'Essa não tem buraco para chave. Tente mesmo assim.'),
  clock: x('The little drawer is locked. The last volunteer swore there was no lock on it.', 'A gavetinha está trancada. O último voluntário jurou que ela não tinha fechadura.'),
  moon: x('Behind the picture there is a hole in the wall. That is all I may tell you.', 'Atrás do quadro há um vão na parede. É só o que eu posso contar.'),
  door: x('That was the last thing on my list. You can go, the door is right there.', 'Era a última coisa da minha lista. Pode sair, a porta está aí na frente.'),
  cold: x('Nothing. To the key, that is just furniture.', 'Nada. Para a chave, isso aí é só mobília.'),
  want: x('Did you feel that? It wants to turn, but you haven’t seen what that thing is holding.', 'Sentiu? Ela quer girar, mas você ainda não viu o que essa coisa segura.'),
  me: x('That is my intercom. I am trying to work here.', 'Isso é o meu interfone. Estou tentando trabalhar.'),
  pull: x('Leave the key for a moment. Pull on what is shut, and watch the things around it.', 'Largue a chave um pouco. Puxe o que está fechado e olhe em volta.'),
  point: x('Look at the key. It knows where to go now, because you do.', 'Olhe para a chave. Agora ela sabe aonde ir, porque você sabe.'),
  stuck: x('It won’t open? How odd. I am looking at it from here, and I see no lock at all.', 'Não abre? Que estranho. Estou vendo daqui, e não há fechadura nenhuma.'),
  talk: x('I can go on talking, if it helps. Keep an eye on the door.', 'Posso continuar falando, se ajudar. Fique de olho na porta.'),
  cut: x('Wait, that is only the interc...', 'Espere, isso aí é só o interf...'),
  free: x('Nobody told you it was a lock. That was the test. Now the key, please: it sleeps in here.', 'Ninguém contou que era uma fechadura. O teste era esse. Agora a chave, por favor: ela dorme aqui.'),
  turn: x('Funny. It usually points at the door.', 'Engraçado. Ela costuma apontar para a porta.'),
  again: x('You again. It was pointing at the door until you came in.', 'Você de novo. Ela estava apontando para a porta até você entrar.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

export const T = {
  h: x('Skeleton Key', 'Chave Mestra'),
  com: x('Intercom', 'Interfone'),
  boss: x('Supervisor, level 4', 'Supervisora, nível 4'),
  key: x('The key. Pick it up or put it down.', 'A chave. Pegar ou largar.'),
  take: x('Take the key to: ', 'Levar a chave até: '),
  next: x('Move along the wall', 'Seguir pela parede'),
  again: x('Take the key again', 'Pegar a chave de novo'),
  read: x('Read the test sheet', 'Ler a folha do teste'),
  sheet: x('Test sheet', 'Folha do teste'),
  you: x('Volunteer: you', 'Voluntário: você'),
  was: x('Before you, people said', 'Antes de você, disseram'),
  lock: x('a lock', 'uma fechadura'),
  points: x('The key gets up on the tray and points: ', 'A chave se levanta na bandeja e aponta: '),
  moved: x('It gives a little and stops. Something else moved: ', 'Cede um pouco e para. Outra coisa mexeu: '),
  opened: x('The key turned by itself. It is open.', 'A chave girou sozinha. Abriu.'),
} satisfies Record<string, Text>

/** The five things, what they were called before, and the card found inside each one. */
export const THINGS: { name: Text; was?: Text; card?: Text[] }[] = [
  { name: x('Padlock', 'Cadeado'), card: [x('First volunteer: “It’s a padlock.” The key turned by itself.', 'Primeiro voluntário: “É um cadeado.” A chave girou sozinha.')] },
  { name: x('Keypad', 'Teclado'), card: [x('Second volunteer: “It’s a lock, only with numbers.” The key pressed them itself.', 'Segunda voluntária: “É uma fechadura, só que de números.” A chave apertou todos sozinha.')] },
  { name: x('Clock', 'Relógio'), was: x('a clock', 'um relógio'), card: [x('Third volunteer: “It’s a clock.” The key stayed still.', 'Terceiro voluntário: “É um relógio.” A chave ficou parada.'), x('The fourth one pulled the drawer first, and it turned.', 'A quarta puxou a gaveta antes, e ela girou.')] },
  { name: x('Picture', 'Quadro'), was: x('a nice moon', 'uma lua bonita'), card: [x('Ten people held the key up to the picture. It opened for five.', 'Dez pessoas levaram a chave até o quadro. Abriu para cinco.'), x('The other five told us about the moon.', 'As outras cinco falaram da lua.')] },
  { name: x('Intercom', 'Interfone'), was: x('the supervisor', 'a supervisora') },
]

export const ABOUT: Text[] = [
  x('An ornate key of the kind factories turned out by the thousand in the 1920s. It opens nearly any lock, mechanical or digital, and the file does not know why.', 'Uma chave enfeitada, do tipo que as fábricas faziam aos milhares nos anos 1920. Abre quase qualquer fechadura, mecânica ou digital, e a ficha não sabe por quê.'),
  x('Hiding what the lock is can beat it. When volunteers did not recognise the lock, the key failed about half the time. For now, the file calls it sentient.', 'Esconder o que é a fechadura pode vencê-la. Quando os voluntários não reconheciam a fechadura, a chave falhava em cerca de metade das vezes. Por enquanto, a ficha a chama de senciente.'),
  x('It was discovered because a civilian used it to get into a high-security building.', 'Foi descoberta porque um civil a usou para entrar num prédio de alta segurança.'),
]
export const CONTAIN: Text[] = [
  x('It harms nobody, but it needs approval from someone of level 4 to leave its place.', 'Não faz mal a ninguém, mas só sai do lugar com aprovação de alguém do nível 4.'),
  x('It may stand in for a lost pass, under supervision. It may not open lockers, fix vending machines or serve as a spare house key, and it never leaves the compound.', 'Pode substituir um passe perdido, com supervisão. Não pode abrir armários, consertar máquinas de lanche nem servir de chave reserva de casa, e nunca sai do complexo.'),
]
export const OURS = x('The test room, the supervisor, the five locks, the cards and the key that points are an SCPVerse creation. In the file, a disguised lock beats the key about half the time; here it always waits for you to understand.', 'A sala de testes, a supervisora, as cinco fechaduras, os cartões e a chave que aponta são criação do SCPVerse. Na ficha, a fechadura disfarçada vence a chave em cerca de metade das vezes; aqui ela sempre espera você entender.')
