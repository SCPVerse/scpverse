// SCP-015: every word on the page, in both languages. Nair holds the rope and speaks by radio.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Put your bare hand on a pipe and keep it there. Your eyes shut and you feel what runs inside. Follow the three knocks to where they come from.', 'Encoste a mão num cano e deixe ela ali. Seus olhos fecham e você sente o que corre por dentro. Siga as três batidas até o lugar de onde elas vêm.'),
  x('Press and hold on a pipe, and slide along it. On a keyboard, the arrows choose a pipe, Enter puts your hand on it, the arrows slide it and Enter takes it off.', 'Aperte e segure em cima de um cano, e deslize por ele. No teclado, as setas escolhem o cano, Enter encosta a mão, as setas deslizam e Enter tira a mão.'),
  x('The pipes seem to grow while nobody is looking. They burst over anyone who carries a tool, hits them or tries to repair them.', 'Os canos parecem crescer enquanto ninguém olha. Eles estouram em cima de quem leva ferramenta, bate neles ou tenta consertar.'),
]
export const WHO = x('Nair, on the rope', 'Nair, na corda')
export const SAY = {
  tool: x('You brought a wrench in, and the pipes next to you are already swelling. Put it in the box. And that drip, let it drip.', 'Você entrou com uma chave, e os canos do seu lado já estão inchando. Põe na caixa. E aquele pingo, deixa pingar.'),
  burst: x('Step back. The pipes only stop when the person backs away or dies.', 'Se afasta. Os canos só param quando a pessoa recua ou morre.'),
  box: x('Just your hand now. Did you hear that? Three knocks, in one of the pipes. Rest your hand on one and keep it there.', 'Agora só a mão. Ouviu? Três batidas, em algum cano. Encosta a mão num deles e segura.'),
  tap: x('Easy. Rest your hand on it and leave it there.', 'Com calma. Encosta a mão e deixa ela aí.'),
  grew: x('That red tape was on the tip this morning. It grew while your eyes were shut.', 'Hoje cedo, essa fita vermelha estava na ponta. O cano cresceu enquanto você estava de olho fechado.'),
  side: x('The knock runs along the pipe. Slide your hand towards the side it comes from.', 'A batida corre pelo cano. Leva a mão para o lado de onde ela vem.'),
  bone: x('Try the bone one. It sounds empty.', 'Tenta o de osso. Pelo som, está vazio.'),
  wood: x('Try the wooden one, the thick one. It sounds empty.', 'Tenta o de madeira, o mais grosso. Pelo som, está vazio.'),
  deep: x('Davi is just ahead of you and I have the rope. Find the knocking again.', 'O Davi está logo à sua frente e eu seguro a corda. Procura a batida outra vez.'),
  glass: x('That one is glass. You can keep your eyes open here.', 'Esse é de vidro. Aqui dá para ficar de olho aberto.'),
  stop: x('Stop hitting. The pipes next to you are swelling.', 'Para de bater. Os canos do seu lado estão inchando.'),
  out: x('That’s enough. I’m pulling you out.', 'Chega. Estou puxando você.'),
  time: x('All three of us are on the rope. Twenty people are still missing. We are not allowed to break that pipe: the others would burst. Come back slowly.', 'Nós três estamos na corda. Vinte pessoas continuam desaparecidas. É proibido quebrar esse cano: os outros estouram. Volta devagar.'),
  elbow: x('That pipe wasn’t there when you went in. It has grown over the rope. Don’t force it.', 'Esse cano não estava aí na ida. Passou por cima da corda. Não força.'),
  look: x('Watch the arcs round the dark gap. One pipe goes in there. That one is knocking.', 'Olha os arcos em volta do vão escuro. Um cano entra ali. É ele que bate.'),
  follow: x('That’s the one. Follow it with your hand until it goes into the dark, by the arcs, and wait there.', 'É esse cano. Segue com a mão até ele sumir no escuro, onde estão os arcos, e espera ali.'),
  tug: x('Feel that tug? I am pulling the rope. Take hold of it and come with me.', 'Sentiu o puxão? Sou eu puxando a corda. Pega nela e vem comigo.'),
  pull: x('Stay as you are. I’ll bring you out by the rope.', 'Pode ficar assim. Eu trago você pela corda.'),
  off: x('Get the wrench off that pipe. Look at it swell. Put it in the box.', 'Tira a chave desse cano. Olha como ele incha. Põe na caixa.'),
  again: x('Empty hands, every time. Look how much of this wall is new.', 'De mão vazia, sempre. Olha quanto cano novo nessa parede.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY

export const FEEL = {
  sea: x('Sea water. It goes out, then comes back.', 'Água do mar. Vai e depois volta.'),
  rats: x('Rats. A lot of them, in a hurry.', 'Ratos. Muitos, com pressa.'),
  dust: x('Ground glass, sliding by.', 'Vidro moído, escorrendo.'),
  iron: x('Molten iron. Too hot to stay.', 'Ferro derretido. Não dá para deixar a mão.'),
  mercury: x('Mercury. The whole pipe sags with it.', 'Mercúrio. O cano inteiro cede com o peso.'),
  insects: x('Insects. You don’t know this kind.', 'Insetos. Desse tipo você não conhece.'),
  oil: x('Oil, thick and cold.', 'Óleo, grosso e frio.'),
  here: x('Here. The knocking comes from in here.', 'É aqui. As batidas saem daqui.'),
  hand: x('Somebody inside puts a hand against yours.', 'Alguém do lado de dentro encosta a mão na sua.'),
  stays: x('You take your hand away. The other one stays.', 'Você tira a mão. A outra fica.'),
  scream: x('A scream, far off, inside the pipes.', 'Um grito, longe, por dentro dos canos.'),
  answer: x('Whoever is inside knocks back.', 'Quem está lá dentro responde.'),
} satisfies Record<string, Text>
export const COMES: Record<'l' | 'r' | 'u' | 'd', Text> = {
  l: x('Almost empty. The knocks come from the left.', 'Quase vazio. As batidas vêm da esquerda.'),
  r: x('Almost empty. The knocks come from the right.', 'Quase vazio. As batidas vêm da direita.'),
  u: x('Almost empty. The knocks come from above.', 'Quase vazio. As batidas vêm de cima.'),
  d: x('Almost empty. The knocks come from below.', 'Quase vazio. As batidas vêm de baixo.'),
}
export const MADE = {
  steel: x('steel', 'aço'), wood: x('wood', 'madeira'), bone: x('bone', 'osso'), granite: x('granite', 'granito'), ash: x('pressed ash', 'cinza prensada'), glass: x('glass', 'vidro'),
}
export const T = {
  h: x('Pipe Nightmare', 'Pesadelo de Canos'),
  stage: x('A warehouse packed with pipes of steel, wood, bone, granite and pressed ash. Your hand is in front of them.', 'Um galpão entupido de canos de aço, madeira, osso, granito e cinza prensada. A sua mão está na frente deles.'),
  box: x('Leave the wrench in the box', 'Deixar a chave na caixa'),
  fix: x('Tighten the joint that drips', 'Apertar a junta que pinga'),
  hand: x('Your hand, in front of a pipe of {m}. Enter puts it there and takes it away. The arrows move it.', 'Sua mão, na frente de um cano de {m}. Enter encosta e tira. As setas movem.'),
  rope: x('Go back along the rope', 'Voltar pela corda'),
  cap: x('Put your hand on the cap', 'Encostar a mão na tampa'),
  capKnock: x('Three knocks', 'Três batidas'),
  capGrow: x('The pipe stretches', 'O cano estica'),
  capSwell: x('The pipes creak and swell', 'Os canos rangem e incham'),
  capJet: x('Something bursts under pressure, then stops dead', 'Alguma coisa estoura com pressão e para de repente'),
  tagH: x('SCP-015, new tip', 'SCP-015, ponta nova'),
  tag: x('Came through the wall while you were listening. It went past the yellow line, towards the building next door. Capped and sealed.', 'Atravessou a parede enquanto você escutava. Passou da faixa amarela, na direção do prédio vizinho. Tampada e lacrada.'),
  tagOil: x('Three pipes burst oil over the team, and the team pulled back. This came through the wall on the way out. Capped and sealed.', 'Três canos jogaram óleo na equipe, que recuou. Na saída, esta ponta atravessou a parede. Tampada e lacrada.'),
  tagFelt: x('Something knocks on the cap from inside.', 'Batem na tampa, por dentro.'),
  again: x('Go back in, hands empty', 'Entrar de novo, de mão vazia'),
}
export const ABOUT: Text[] = [
  x('A warehouse filled from floor to ceiling with pipes, vents and boilers: more than 190 km of pipe, from 2.5 cm to over a metre across. Some of it looks brand new and some is rusty and leaking.', 'Um galpão cheio, do chão ao teto, de canos, dutos e caldeiras: são mais de 190 km de cano, com diâmetros de 2,5 cm a mais de um metro. Uns parecem novos, outros estão enferrujados e vazando.'),
  x('It seems to grow when it is not being watched, and it tries to join nearby buildings through the sewers. It had attached itself to eleven of them before it was cut back.', 'Parece crescer quando não está sendo vigiado e tenta se ligar aos prédios por perto pelo esgoto. Já tinha se ligado a onze quando cortaram o excesso.'),
  x('None of it is made of what pipes are usually made of. There is bone, wood, steel, pressed ash, glass and granite, and some sections are human flesh.', 'Nada ali é feito de material comum de encanamento. Há osso, madeira, aço, cinza prensada, vidro e granito, e alguns trechos são de carne humana.'),
  x('If someone acts violently, carries tools or tries to repair it, pipes nearby burst over that person for a few seconds and stop dead. It goes on until the person dies or backs away. Out of them have come oil, mercury, rats, unknown insects, ground glass, sea water and molten iron.', 'Se a pessoa age com violência, leva ferramentas ou tenta consertar alguma coisa, os canos por perto estouram em cima dela por alguns segundos e param de repente. Isso se repete até ela morrer ou recuar. De dentro já saiu óleo, mercúrio, rato, inseto desconhecido, vidro moído, água do mar e ferro derretido.'),
  x('There are reports of banging and screams coming from inside. SCP-015 has killed eleven members of staff, and twenty more are still missing.', 'Há relatos de batidas e gritos vindos lá de dentro. O SCP-015 já matou onze funcionários, e outros vinte continuam desaparecidos.'),
]
export const CONTAIN: Text[] = [
  x('It cannot be moved, so it is held where it stands. Nothing else may touch the building, and a clear strip of at least two metres is kept all round it.', 'Não dá para tirar do lugar, então fica contido onde está. Nenhuma outra construção pode encostar no prédio, e há uma faixa livre de pelo menos dois metros em volta.'),
  x('Anyone going in goes in a team of three, with safety lines and a GPS tracker.', 'Só se entra em equipe de três, com corda de segurança e rastreador GPS.'),
  x('Any tip that comes out is capped, sealed and logged at once. Inside, tools, repairs and aggression are forbidden.', 'Qualquer ponta que saia é tampada, lacrada e anotada na hora. Lá dentro são proibidos ferramentas, consertos e agressão.'),
]
export const OURS = x('Nair, Davi, the wrench, the red tape, listening with your eyes shut, the glass pipe with the hand, the pipe over the rope, the swelling that comes before the burst and the tag are SCPVerse creations. So are the number of knocks, three, and the moment of the scream. The file asks for safety lines; Nair pulling the rope and telling you which pipe knocks is our creation. Here only your eyes count as watching: the other two on the rope are looking the other way. Here, just holding the wrench makes the pipes swell; in the file, carrying a tool is enough to make them burst. The file never says who is knocking.', 'A Nair, o Davi, a chave, a fita vermelha, escutar de olho fechado, o cano de vidro com a mão, o cano por cima da corda, o inchaço que vem antes do jato e a etiqueta são criações do SCPVerse. As batidas serem três e a hora do grito também são. A ficha manda entrar com corda de segurança; a Nair puxar a corda e dizer qual cano bate é criação nossa. Aqui só o seu olhar conta como vigia: os outros dois da corda estão virados para outro lado. Aqui, só segurar a chave faz os canos incharem; na ficha, levar ferramenta já basta para eles estourarem. A ficha não diz quem bate.')
