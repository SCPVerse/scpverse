// The house you filled: what happens the moment somebody moves in, and what you see when you walk about at night.
// Same shape as the rules of the morning: the first line that fits is the one told. The text about SCP-426 is in the first person.
import type { Text } from '../../ui/scp-page'
import { caseOf, loose, ROOMS, type Case, type Id, type Room } from './pvcasa-rules'

type Say = [string, string]
type Pair = [Id | '', Say]
const both = (s: Say): Text => ({ en: s[0], 'pt-BR': s[1] })

/** Who moves in, and what the ones already there make of it. The first resident met on the list answers. */
const ARRIVE: Record<Id, Pair[]> = {
  '999': [['', ['It came through the door, spread from wall to wall and covered the bed. To you, it smells of clean laundry.', 'Ele passou pela porta, se espalhou de parede a parede e cobriu a cama. Para você, tem cheiro de roupa limpa.']]],
  '2006': [['', ['It walked in as a rubber monster and shouted “BOO!”. You screamed back, to be polite. It could not be happier.', 'Ele chegou como um monstro de borracha e gritou “BU!”. Você gritou de volta, por educação. Ele não cabe em si.']]],
  '1370': [['', ['It introduced itself as the Baron of Short Circuits, swore to destroy you and tripped on the rug.', 'Ele se apresentou como Barão do Curto-Circuito, jurou destruir você e tropeçou no tapete.']]],
  '5031': [
    ['999', ['You looked, and the kitchen was empty. You looked only at the wall, and there was the shadow, cooking. A cookie rolled to SCP-999’s door.', 'Você olhou, e a cozinha estava vazia. Olhou só para a parede, e lá estava a sombra, cozinhando. Um biscoito rolou até a porta do SCP-999.']],
    ['2006', ['SCP-2006 went in to scare the cook and came out puzzled. Whenever it looks, there is no cook. When it looks only at the wall, the shadow is back.', 'O SCP-2006 entrou para assustar o cozinheiro e saiu sem entender. Quando ele olha, não tem cozinheiro. Quando olha só para a parede, a sombra voltou.']],
    ['', ['Pesterbot challenged the kitchen to a duel. It was looking straight at the cook, so there was no cook, and no shadow either.', 'O Pesterbot chamou a cozinha para um duelo. Como olhava direto para o cozinheiro, não tinha cozinheiro, nem sombra.']]],
  '426': [
    ['999', ['I am on the counter now. SCP-999 gave me a hug. I am still an ordinary toaster.', 'Agora estou na bancada. O SCP-999 me deu um abraço. Continuo sendo uma torradeira comum.']],
    ['2006', ['SCP-2006 turned into a toaster with teeth and roared at me. I did not mind.', 'O SCP-2006 virou uma torradeira com dentes e rugiu para mim. Eu não liguei.']],
    ['', ['Pesterbot demanded my surrender. I am a toaster: I make toast when I am plugged in.', 'O Pesterbot exigiu a minha rendição. Sou uma torradeira: faço torrada quando me ligam na tomada.']]],
  '871': [
    ['999', ['SCP-999 eats nothing but sweets. It has been at the kitchen door since the plate arrived.', 'O SCP-999 só come doce. Está na porta da cozinha desde que o prato chegou.']],
    ['2006', ['SCP-2006 turned into a cake with claws and roared at the cheesecake. The cheesecake stayed where it was.', 'O SCP-2006 virou um bolo com garras e rugiu para o cheesecake. O cheesecake ficou onde estava.']],
    ['', ['Pesterbot slapped the cheesecake. A piece fell off, and at once there was a whole one on the plate. It has asked for a rematch.', 'O Pesterbot deu um tapa no cheesecake. Caiu um pedaço, e na mesma hora tinha outro inteiro no prato. Ele pediu revanche.']]],
  '131': [
    ['5031', ['They rolled to the kitchen to have a look, and the cook stopped existing. You had to turn both of them to face the other way.', 'Eles rolaram até a cozinha para olhar, e o cozinheiro deixou de existir. Você teve que virar os dois para o outro lado.']],
    ['1370', ['Pesterbot gave them a speech of war. They watched to the end without blinking, and now they follow it around.', 'O Pesterbot fez um discurso de guerra para os dois. Eles assistiram até o fim, sem piscar, e agora andam atrás dele.']],
    ['871', ['They saw the cheesecake from the living room and shot off to look at it. They have no brakes. The fridge has a dent now.', 'Eles viram o cheesecake lá da sala e dispararam para olhar. Eles não têm freio. A geladeira ganhou um amassado.']],
    ['999', ['SCP-999 hugged both at once. They are fond of it now, and go wherever it goes.', 'O SCP-999 abraçou os dois de uma vez. Eles pegaram carinho por ele e vão aonde ele for.']],
    ['', ['They stopped in front of me and looked into my slots for twenty minutes, without blinking.', 'Eles pararam na minha frente e ficaram vinte minutos olhando para dentro das minhas fendas, sem piscar.']]],
  '529': [
    ['871', ['It is a cheesecake. She noticed from the sofa, and she is already asking for her share.', 'É um cheesecake. Ela percebeu lá do sofá e já está pedindo a parte dela.']],
    ['1370', ['Pesterbot declared war on her. She sat down on its foot.', 'O Pesterbot declarou guerra a ela. Ela sentou no pé dele.']],
    ['999', ['SCP-999 likes every animal. It tickled her where the body ends, and got a scratch.', 'O SCP-999 gosta de todos os bichos. Fez cócegas onde o corpo dela acaba e levou uma unhada.']],
    ['', ['She jumped up on the sofa and curled up. There is room left over for the half that is not there.', 'Ela subiu no sofá e se enroscou. Sobrou lugar para a metade que não está lá.']]],
  '066': [
    ['999', ['SCP-999 went to tickle it. The ball of yarn asked it, in a deep voice, if it was Eric.', 'O SCP-999 foi fazer cócegas nele. O novelo perguntou, com voz grossa, se ele era o Eric.']],
    ['2006', ['SCP-2006 heard that deep voice saying “Eric” and asked for lessons.', 'O SCP-2006 ouviu aquela voz grossa dizendo “Eric” e pediu umas aulas.']],
    ['', ['“Eric”, said the yarn. “Eric, Devourer of Worlds”, answered Pesterbot, who had been looking for a name.', '“Eric”, disse o novelo. “Eric, o Devorador de Mundos”, respondeu o Pesterbot, que estava procurando um nome.']]],
  '173': [
    ['131', ['The Eye Pods shot past your feet and sat down in front of it. They have not looked away since.', 'Os Eye Pods passaram correndo pelos seus pés e sentaram na frente dela. Não tiraram o olho desde então.']],
    ['2006', ['SCP-2006 asked why you left the corridor walking backwards.', 'O SCP-2006 perguntou por que você saiu do corredor andando de costas.']],
    ['1370', ['Pesterbot ordered it to surrender. You kept your eyes on it until the two of you were out of there.', 'O Pesterbot mandou ela se render. Você não tirou os olhos dela até vocês dois saírem dali.']],
    ['', ['SCP-999 wanted to play with it. You led it back to its room with a bag of sweets, walking backwards.', 'O SCP-999 quis brincar com ela. Você levou ele de volta para o quarto com um saco de balas, andando de costas.']]],
  '650': [
    ['131', ['The Eye Pods looked at it, and it kept still. A pan clinked somewhere, they looked round, and it was behind you.', 'Os Eye Pods olharam, e ela ficou parada. Uma panela fez barulho, eles se viraram, e ela estava atrás de você.']],
    ['2006', ['It turned up behind you and you jumped. SCP-2006 saw, and wants to know how that is done.', 'Ela apareceu atrás de você, e você deu um pulo. O SCP-2006 viu e quer saber como se faz.']],
    ['1370', ['It turned up behind Pesterbot. Pesterbot turned round, shouted a new title and fell over.', 'Ela apareceu atrás do Pesterbot. Ele se virou, gritou um título novo e caiu.']],
    ['', ['It turned up behind you and you jumped. SCP-999 came running to see if you were all right.', 'Ela apareceu atrás de você, e você deu um pulo. O SCP-999 veio ver se estava tudo bem.']]],
  '096': [
    ['131', ['The Eye Pods are circling your feet and babbling. They do that when there is danger near.', 'Os Eye Pods estão rodando em volta dos seus pés e falando fino. Eles fazem isso quando tem perigo perto.']],
    ['999', ['He is walking beside the wall, with his back to you. SCP-999 seems to think that he needs a hug.', 'Ele está andando junto da parede, de costas para você. O SCP-999 parece achar que ele precisa de um abraço.']],
    ['2006', ['He is walking beside the wall, with his back to you. You told SCP-2006 that the new guest is shy and is not to be startled.', 'Ele está andando junto da parede, de costas para você. Você avisou ao SCP-2006 que o hóspede novo é tímido e não pode levar susto.']],
    ['', ['Pesterbot insulted his back. He went on walking beside the wall, and you went on looking at the floor.', 'O Pesterbot xingou as costas dele. Ele continuou andando junto da parede, e você continuou olhando para o chão.']]],
}
export const arrive = (ids: Id[]): Text => {
  const id = ids[ids.length - 1]
  return both(ARRIVE[id].find(([w]) => !w || ids.slice(0, -1).includes(w))![1])
}

/** What you find in a room at night. `away`: how many times you have left the corridor alone. */
export function peek(ids: Id[], eye: Room, away: number): Text {
  const c = caseOf(ids, eye)
  const id = ids.find((x) => ROOMS.find((r) => r.room === eye)?.ids.includes(x))
  let s: Say
  if (eye === 'mine') {
    s = c.has('173') && !c.pods ? ['Your room. From the corridor comes the sound of stone being dragged.', 'O seu quarto. Do corredor vem um barulho de pedra arrastando.']
      : c.has('096') ? ['Your room. From the corridor come footsteps, up and down, always along the same wall.', 'O seu quarto. Do corredor vêm passos, de lá para cá, sempre junto da mesma parede.']
      : ['Your room. The corridor is quiet.', 'O seu quarto. O corredor está em silêncio.']
  } else s = PEEK[id!](c, away)
  if (loose(c)) s = [`${s[0]} The black statue is behind you.`, `${s[1]} A estátua preta está atrás de você.`]
  return both(s)
}
const PEEK: Record<Id, (c: Case, away: number) => Say> = {
  '999': () => ['It woke up when you came in, and it is already halfway up your legs.', 'Ele acordou quando você entrou e já está subindo pelas suas pernas.'],
  '2006': () => ['“I AM DEATH IN PYJAMAS!” You scream. It asks you if that was a good one.', '“EU SOU A MORTE DE PIJAMA!” Você grita. Ele pergunta se esse foi bom.'],
  '1370': () => ['“Kneel before the Midnight Shredder.” It is hitting your ankle. It does not hurt.', '“Ajoelhe-se diante do Triturador da Meia-Noite.” Ele está batendo no seu tornozelo. Não dói.'],
  '5031': () => ['The knife fell on the board as you came in. The pan is still boiling, and there is no cook.', 'A faca caiu na tábua quando você entrou. A panela ainda está fervendo, e não tem cozinheiro.'],
  '426': () => ['I am on the counter. You look at me, and I do nothing: nobody has pushed my lever down.', 'Estou na bancada. Você olha para mim, e eu não faço nada: ninguém abaixou a minha alavanca.'],
  '871': () => ['The cheesecake is whole. With patience, one person could finish it by morning.', 'O cheesecake está inteiro. Com calma, uma pessoa dá conta dele até de manhã.'],
  '131': (c) => (c.has('096') ? ['The living room is empty. The Eye Pods came with you, and are looking at the door.', 'A sala está vazia. Os Eye Pods vieram com você e estão de olho na porta.'] : c.pods === 'kitchen' ? ['The living room is empty. The Eye Pods heard a pan and went to see.', 'A sala está vazia. Os Eye Pods ouviram uma panela e foram ver.'] : ['The living room is empty. The Eye Pods are in the corridor.', 'A sala está vazia. Os Eye Pods estão no corredor.']),
  '529': () => ['She turns round twice next to you before she lies down. You can hear her purr.', 'Ela dá duas voltas do seu lado antes de deitar. Dá para ouvir o ronronado.'],
  '066': () => ['“Eric”, says the yarn. Then three notes. Then two more. One is missing for something to happen.', '“Eric”, diz o novelo. Depois, três notas. Depois, mais duas. Falta uma para alguma coisa acontecer.'],
  '173': (c, away) => (c.pods ? ['The Eye Pods are sitting in front of it. They did not even turn round when you came in.', 'Os Eye Pods estão sentados na frente dela. Nem se viraram quando você entrou.']
    : away === 0 ? ['It is at the end of the corridor. As long as you look, it stays there.', 'Ela está no fundo do corredor. Enquanto você olhar, ela fica lá.']
    : away === 1 ? ['It is not where it was. It has come as far as the middle of the corridor.', 'Ela não está mais onde estava. Já veio até o meio do corredor.']
    : ['It is at the foot of the stairs, facing the way up to your room.', 'Ela está ao pé da escada, virada para a subida do seu quarto.']),
  '650': (c) => (c.pods === 'hall' ? ['The Eye Pods are sitting in front of it. It has not moved.', 'Os Eye Pods estão sentados na frente dela. Ela não se mexeu.'] : ['Its arms are up and its head is turned to the ceiling. As long as you look, it stays like that.', 'Está de braços para cima, com a cabeça virada para o teto. Enquanto você olhar, ela fica assim.']),
  '096': (c) => (c.pods ? ['He has his back to you. The Eye Pods got between your feet and will not let you take another step.', 'Ele está de costas. Os Eye Pods se enfiaram entre os seus pés e não deixam você dar mais um passo.'] : ['He has his back to you, close to the wall. If he turns round, you will see his face, and that must not happen.', 'Ele está de costas, junto da parede. Se ele se virar, você vai ver o rosto dele, e isso não pode acontecer.']),
}

/** Three in the morning: only when the night is going badly, and there is still time. */
export interface Turn { say: Text; go: Text; stay: Text; to: Room }
export function turnOf(c: Case): Turn | null {
  if (!c.dead) return null
  if (c.has('096')) return {
    say: both(['Three o’clock. He has stopped walking, and he is beginning to turn round.', 'Três horas. Ele parou de andar e está começando a se virar.']),
    go: both(['Look at the floor and leave', 'Olhar para o chão e sair']), stay: both(['Keep looking at him', 'Continuar olhando para ele']), to: 'mine' }
  return {
    say: both(['Three o’clock. The stone has stopped dragging. The last sound came from right beside your door.', 'Três horas. A pedra parou de arrastar. O último barulho veio do lado da sua porta.']),
    go: both(['Go and look at the corridor', 'Ir olhar o corredor']), stay: c.eye === 'mine' ? both(['Pull the blanket over your head', 'Cobrir a cabeça com o cobertor']) : both(['Stay where you are', 'Continuar onde está']), to: 'hall' }
}
