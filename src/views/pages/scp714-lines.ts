// SCP-714, every word of its page. The same texts are in pesquisa/falas/714.json.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const SAY = {
  in: x('That sign gives orders, and whoever reads it obeys. The curtain comes down by the cord with the red ball.', 'Aquela placa dá ordens, e quem lê obedece. A cortina desce pela corda da bola vermelha.'),
  ring: x('The ring is on your thumb, on a cord. I have the other end.', 'O anel está no seu polegar, num cordão. A outra ponta está comigo.'),
  wave: x('You waved because the sign told you to.', 'Você acenou porque a placa mandou.'),
  back: x('You read the sign and you came back. It works on anybody whose head is clear.', 'Você leu a placa e voltou. Funciona com qualquer pessoa de cabeça leve.'),
  on: x('Orders don’t get in with that ring on. Not much else does either.', 'Com o anel no dedo, ordem não entra. Quase nada entra.'),
  fear: x('Scared of the sign? The ring does that. Cover it up and it passes.', 'Deu medo da placa? É o anel que faz isso. Cobre que passa.'),
  chair: x('Not the armchair. Not yet.', 'A poltrona, não. Ainda não.'),
  gone: x('Ring off, and the sign can reach you again.', 'Tirou o anel, a placa alcança você de novo.'),
  slept: x('Four minutes. You only woke because I pulled the ring off. Rested, aren’t you?', 'Quatro minutos. Você só acordou porque eu puxei o anel. Descansou, não foi?'),
  late: x('You had it on for too long. Walk with a clear head as far as you can.', 'Você ficou tempo demais com ele. Vai de cabeça leve até onde der.'),
  bell: x('That one is the bell.', 'Essa é a da campainha.'),
  blind: x('That one is the window blind.', 'Essa é a da janela.'),
  ask: x('It’s covered. What colour is the ball you pulled?', 'Cobriu. De que cor é a bola que você puxou?'),
  slow: x('Is the word taking its time? Try without the ring.', 'A palavra está demorando? Tenta sem o anel.'),
  again: x('Have another look at the ball.', 'Olha para a bola mais uma vez.'),
  red: x('Red. It came straight away. Now go and sit down.', 'Vermelha. Veio na hora. Agora pode sentar.'),
  frog: x('There was a little jade frog on that table. It is gone, and only the two of us came in.', 'Tinha um sapinho de jade naquela mesa. Sumiu, e só a gente entrou aqui.'),
}
export type Say = keyof typeof SAY
export const T = {
  h: x('The Jaded Ring', 'O anel de jade'),
  neide: x('Neide, at the door', 'Neide, na porta'),
  walk: x('Hold to walk', 'Segure para andar'),
  walkA: x('Walk towards the sign. Hold it down.', 'Andar até a placa. Mantenha apertado.'),
  put: x('Put the ring on', 'Pôr o anel'),
  take: x('Take the ring off', 'Tirar o anel'),
  cord: x('Cord with a {c} ball', 'Corda da bola {c}'),
  sleep: x('Four minutes', 'Quatro minutos'),
  asleep: x('You sat down in the armchair and fell asleep.', 'Você sentou na poltrona e dormiu.'),
  isOn: x('The ring is on. Everything weighs more.', 'O anel está no dedo. Tudo pesa mais.'),
  isOff: x('The ring is off. Your head clears.', 'O anel saiu. A cabeça clareia.'),
  order: x('The sign says: {o}. You do it.', 'A placa diz: {o}. Você faz.'),
  blur: x('The letters on the sign slide down and pile up. You cannot read it.', 'As letras da placa escorregam e se amontoam. Não dá para ler.'),
  coming: x('The word has not come yet', 'A palavra ainda não veio'),
  endH: x('The armchair is yours', 'A poltrona é sua'),
  endA: x('The ring went back to its locker. The tiredness it leaves takes two or three hours to go.', 'O anel voltou para o armário. O cansaço que ele deixa leva duas ou três horas para passar.'),
  endB: x('The ring went back to its locker. You slept four minutes with it on, and it feels like a whole night.', 'O anel voltou para o armário. Você dormiu quatro minutos com ele, e parece que foi a noite inteira.'),
  up: x('Get up and go back to the door', 'Levantar e voltar para a porta'),
}
export const WAVE = x('WAVE', 'ACENE')
export const BACK = x('GO BACK', 'VOLTE')
export const COLOURS = { red: x('red', 'vermelha'), blue: x('blue', 'azul'), yellow: x('yellow', 'amarela') }
export type Colour = keyof typeof COLOURS

export const HERE = [
  x('Cross the room and bring the curtain down over the sign. The ring on your thumb can help, and it charges for it.', 'Atravesse a sala e desça a cortina na frente da placa. O anel no seu polegar ajuda, e cobra por isso.'),
  x('Hold the room to walk. Drag the ring to your finger and back, or tap it. With the keyboard, use the up arrow to walk and Tab to reach the ring and the cords.', 'Segure a sala para andar. Arraste o anel até o dedo e de volta, ou toque nele. No teclado, a seta para cima anda, e Tab chega ao anel e às cordas.'),
  x('If you fall asleep, Neide pulls the cord and you wake up.', 'Se você dormir, a Neide puxa o cordão e você acorda.'),
]
export const ABOUT = [
  x('A ring of green jade that changes size to fit whoever touches it. Within minutes the person wearing it is worn out and wants to sit on the nearest piece of furniture. In a few hours they are asleep, and nothing wakes them while the ring is on. Once it is off they can be woken, and they get up rested, even after a few minutes.', 'Um anel de jade verde que muda de tamanho para servir em quem encosta nele. Em minutos, quem está com ele fica exausto e quer sentar no móvel mais próximo. Em poucas horas dorme, e nada acorda essa pessoa enquanto o anel está no dedo. Tirado o anel, já dá para acordá-la, e ela levanta descansada, mesmo que tenham sido poucos minutos.'),
  x('The ring also slows the mind. People take a long time to say what colour a ball is, or to catch one thrown gently. That same slowness is a shield: orders that would act at once hardly ever get in, and the wearer is left with a strong fear of where they came from. It ends when the ring comes off. Against anything slow, the ring promises nothing.', 'O anel também deixa a cabeça lenta. A pessoa demora para dizer a cor de uma bola, ou para pegar uma jogada devagar. Essa lentidão serve de escudo: ordens que agiriam na hora quase nunca entram, e fica um medo forte de onde elas vieram. Acaba quando o anel sai. Contra o que age devagar, o anel não garante nada.'),
  x('Broken, it stops working, and its pieces run together like liquid until there is a ring again. Jade statuettes have gone missing near it more than once.', 'Quebrado, ele para de agir, e os pedaços correm um para o outro como líquido até formar o anel de novo. Mais de uma vez, estatuetas de jade sumiram perto dele.'),
]
export const CONTAIN = [
  x('In a strengthened locker with extra security, which only level 4 and above may open, because the ring has been misused. An agent was once found wearing it, half asleep, with no idea where it had come from.', 'Num armário reforçado, de alta segurança, que só o nível 4 para cima pode abrir, porque já foi mal usado. Um agente foi encontrado com ele no dedo, caindo de sono, sem saber de onde tinha vindo.'),
  x('Driving and running machines are forbidden with the ring on. It has to be taken off anybody who falls asleep, because they cannot wake up to eat or drink.', 'Com o anel no dedo é proibido dirigir e operar máquina. E é preciso tirá-lo de quem dormir, porque a pessoa não acorda para comer nem beber.'),
]
export const OURS = x('The sign and its orders, the curtain, the cords, Neide holding the cord and the little frog are SCPVerse creations. The minutes were made shorter, and whoever sleeps here wakes up.', 'A placa e as ordens dela, a cortina, as cordas, a Neide segurando o cordão e o sapinho são do SCPVerse. Os minutos foram encurtados, e quem dorme aqui acorda.')
