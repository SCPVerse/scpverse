// SCP-018: everything that is said or written on its page, in both languages.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const WHO = { doc: x('The doctor', 'O doutor'), creusa: x('Creusa, containment', 'Creusa, da contenção') }
type Who = keyof typeof WHO
export const SAY = {
  start: ['doc', x('Drop the ball from one metre. Just the one.', 'Solta a bola de um metro. Só um metro.')],
  up: ['doc', x('Every bounce, twice the height. For free!', 'Cada quique, o dobro da altura. De graça!')],
  floor: ['creusa', x('That’s high enough. Opening the floor.', 'Já subiu demais. Abrindo o chão.')],
  ask: ['creusa', x('Again. This time, catch the ball on its way back.', 'De novo. Desta vez, pega a bola na volta.')],
  hit: ['creusa', x('A still hand is one more floor. Go down along with it.', 'Mão parada é mais um chão. Desce junto com ela.')],
  hit2: ['creusa', x('Meet it at the top, where it almost stops. Then go down at its speed.', 'Encontra ela lá em cima, onde quase para. Aí desce na velocidade dela.')],
  miss: ['creusa', x('It got past you. The floor will swallow it, try again.', 'Passou por você. O chão engole, tenta outra vez.')],
  got: ['creusa', x('You felt that? No hit, so it had nothing to give back.', 'Sentiu? Não teve batida, então ela não tinha o que devolver.')],
  boot: ['doc', x('Lovely. Now the same thing, in the sole of a boot.', 'Ótimo. Agora a mesma coisa, na sola de uma bota.')],
  who: ['creusa', x('Is there a foot in that boot, doctor?', 'Tem um pé dentro dessa bota, doutor?')],
  none: ['doc', x('Not this time. Let it go.', 'Desta vez, não. Pode soltar.')],
  back: ['doc', x('The boot is back. The ball isn’t in it.', 'A bota voltou. A bola não está nela.')],
  loose: ['creusa', x('Leave the ball. Get out of there and pull the door down.', 'Larga a bola. Sai daí e baixa a porta.')],
  glove: ['creusa', x('It took your glove. Don’t give it anything else to hit!', 'Levou a sua luva. Não dá mais nada para ela bater!')],
  shut: ['creusa', x('Good. Now the lever. Take the floor away from the ball.', 'Boa. Agora a alavanca. Tira o chão da bola.')],
  goo: ['creusa', x('The goo has the ball. I’m lowering you in with the clamp.', 'A gosma pegou a bola. Vou descer você com a garra.')],
  slow: ['creusa', x('Slowly. Put the clamp around it and sink at its pace.', 'Devagar. Põe a garra em volta e afunda no passo dela.')],
  kick: ['creusa', x('Too quick. Wait until it settles.', 'Foi rápido demais. Espera ela sossegar.')],
  slip: ['creusa', x('It’s still sinking. Go with it.', 'Ela continua afundando. Vai junto.')],
  held: ['creusa', x('Got it. Box shut. You can breathe out.', 'Peguei. Caixa fechada. Pode soltar o ar.')],
  end: ['doc', x('I’ve fixed the boot. One more metre?', 'Já consertei a bota. Só mais um metro?')],
  again: ['creusa', x('It’s where you left it. The doctor has been asking.', 'Está onde você deixou. O doutor anda perguntando.')],
  'h-drop': ['creusa', x('Just open your hand.', 'É só abrir a mão.')],
  'h-door': ['creusa', x('The door. Grab the handle and pull it down.', 'A porta. Pega no puxador e puxa para baixo.')],
  'h-lever': ['creusa', x('The lever beside you opens the floor.', 'A alavanca do seu lado abre o chão.')],
  'h-goo': ['creusa', x('Bring the clamp close, no hurry. Then follow it down.', 'Chega a garra perto, sem pressa. Depois acompanha.')],
} satisfies Record<string, [Who, Text]>
export type Say = keyof typeof SAY

export const T = {
  h: x('Super Ball. Drop it from one metre.', 'Super-Bola. Solte de um metro.'),
  drop: x('Let go', 'Solte'),
  dropBoot: x('Drop the boot', 'Solte a bota'),
  zDrop: x('The ball is in your glove, one metre up. Press to let go. Arrow keys move the glove.', 'A bola está na sua luva, a um metro do chão. Aperte para soltar. As setas mexem a luva.'),
  zCatch: x('Your glove. Up and down arrows move it. Go up to meet the ball, then down with it.', 'Sua luva. As setas para cima e para baixo mexem nela. Suba até a bola e desça junto.'),
  zBoot: x('The boot is in your glove. Press to drop it.', 'A bota está na sua luva. Aperte para soltar.'),
  zGoo: x('The clamp. Arrow keys move it. Come close to the ball slowly and go down with it.', 'A garra. As setas mexem nela. Chegue perto da bola devagar e desça junto.'),
  door: x('Pull the door down', 'Baixe a porta'),
  lever: x('Open the floor', 'Abra o chão'),
  tagH: x('SCP-018. Do not drop.', 'SCP-018. Não deixar cair.'),
  tag: x('Clamp shut, padded box shut, in the middle of a ten-metre tank of goo.', 'Garra fechada, caixa acolchoada fechada, no meio de um tanque de dez metros de gosma.'),
  tagV: x('It got to {n} km/h before you took the floor away.', 'Chegou a {n} km/h antes de você tirar o chão.'),
  more: x('Just one more metre', 'Só mais um metro'),
  rose: x('It bounced to {n} metres.', 'Ela quicou até {n} metros.'),
  sBack: x('Your still hand sent it back faster.', 'Sua mão parada devolveu a bola mais rápida.'),
  sGone: x('The ball is loose in the shaft and speeding up with every hit.', 'A bola está solta no poço e acelera a cada batida.'),
  sSink: x('The ball is sinking slowly in the goo, just below the clamp.', 'A bola afunda devagar na gosma, logo abaixo da garra.'),
  sHold: x('The clamp is closing around it.', 'A garra está fechando em volta dela.'),
}
export const CAPS = {
  floor: x('metal floor sliding open', 'chão de metal se abrindo'),
  hits: x('thuds, closer and closer together', 'batidas, cada vez mais juntas'),
  crash: x('something breaks far above', 'alguma coisa quebra lá em cima'),
  goo: x('a thick gulp, then quiet', 'um gole grosso, depois silêncio'),
}
export const HERE = [
  x('Drop a ball that comes back twice as high, then find out how to stop it.', 'Solte uma bola que volta no dobro da altura e descubra como se para uma coisa dessas.'),
  x('Move the glove with the mouse, a finger or the arrow keys. Letting go drops the ball; the space bar does too. A still hand sends it back harder. To catch it, move with it.', 'Mexa a luva com o mouse, o dedo ou as setas. Soltar o dedo solta a bola; a barra de espaço também. Mão parada devolve mais forte. Para pegar, vá junto com ela.'),
  x('In the goo it is the same, only slow: put the clamp around the ball and sink with it.', 'Na gosma é igual, só que devagar: ponha a garra em volta da bola e afunde com ela.'),
]
export const ABOUT = [
  x('A red rubber ball, six centimetres across, that looks like a toy from 1969. It turned up when a company was hired to empty an old toy warehouse.', 'Uma bola vermelha de borracha, com seis centímetros, que parece um brinquedo de 1969. Apareceu quando uma empresa foi contratada para esvaziar um depósito antigo de brinquedos.'),
  x('Each bounce gives back at least twice what went in. Dropped from one metre it reaches two, then four, eight, sixteen. Loose in a city it passed 100 km/h, broke a good many things and injured five people. After several days it came to rest in a lake.', 'Cada quique devolve pelo menos o dobro do que recebeu. Solta de um metro, chega a dois, depois quatro, oito, dezesseis. Solta numa cidade, passou de 100 km/h, quebrou muita coisa e feriu cinco pessoas. Dias depois, parou num lago.'),
  x('One of the doctors had it built into the boot of a suit of armour. On its first outing the boot threw the agent almost a mile up. The doctor later wrote that the fault was fixed and asked for permission to go further.', 'Um dos doutores mandou montar a bola na bota de uma armadura. Na primeira saída, a bota jogou o agente a mais de um quilômetro de altura. Depois o doutor escreveu que o defeito estava resolvido e pediu licença para ir além.'),
]
export const CONTAIN = [
  x('A metal restraint holds it inside a sealed, padded box, one metre on each side. The box hangs in the middle of a ten-metre tank of plastic goo, which slows the ball down if it gets out.', 'Uma trava de metal a prende dentro de uma caixa fechada e acolchoada, com um metro de lado. A caixa fica no meio de um tanque de dez metros cheio de gosma plástica, que freia a bola se ela sair.'),
  x('Whoever goes in wears plating and a breathing apparatus and is lowered into the tank. If the ball is loose outside it, go to another room, close every door and hatch and wait for the containment team.', 'Quem entra usa placas de proteção e aparelho de respiração e é descido no tanque. Se a bola estiver solta fora dele, vá para outra sala, feche portas e escotilhas e espere a equipe de contenção.'),
]
export const OURS = x('The test shaft, the floor that opens, Creusa, the empty boot and catching the ball by moving with it are SCPVerse’s. The doubling, the padded box, the goo, the closed door and the doctor’s boot come from the file.', 'O poço de testes, o chão que abre, a Creusa, a bota vazia e pegar a bola indo junto com ela são do SCPVerse. O dobro da altura, a caixa acolchoada, a gosma, a porta fechada e a bota do doutor vêm da ficha.')
