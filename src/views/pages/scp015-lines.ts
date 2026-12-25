// SCP-015: every word on the page, in both languages. Nair holds the rope and speaks by radio.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Put your bare hand on a pipe and keep it there. Your eyes shut and you feel what runs inside. Follow the three knocks to where they come from.', 'Encoste a mão num cano e deixe ela ali. Seus olhos fecham e você sente o que corre por dentro. Siga as três batidas até o lugar de onde elas vêm.'),
  x('Press and hold on a pipe, and slide along it. On a keyboard, the arrows choose a pipe, Enter puts your hand on it, the arrows slide it and Enter takes it off.', 'Aperte e segure em cima de um cano, e deslize por ele. No teclado, as setas escolhem o cano, Enter encosta a mão, as setas deslizam e Enter tira a mão.'),
  x('The pipes only grow while you are not looking. Anyone who brings a tool, or hits them, gets sprayed.', 'Os canos só crescem enquanto você não olha. Quem usa ferramenta, ou bate neles, leva um jato.'),
]
export const WHO = x('Nair, on the rope', 'Nair, na corda')
export const SAY = {
  tool: x('I can see a wrench in your hand. Tools stay in the box. And that drip, let it drip.', 'Estou vendo uma chave na sua mão. Ferramenta fica na caixa. E aquele pingo, deixa pingar.'),
  burst: x('Try to fix it and it sprays you. Most people only try once.', 'Quem tenta consertar leva um jato. A maioria só tenta uma vez.'),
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
  time: x('We have to go. Take the rope and come back slowly.', 'Está na hora. Pega a corda e volta devagar.'),
  elbow: x('Mind your elbow. That pipe wasn’t there when you went in.', 'Cuidado com o cotovelo. Esse cano não estava aí na ida.'),
  again: x('Hands empty? Good. Look how much of this wall is new.', 'Mão vazia? Ótimo. Olha quanto cano novo nessa parede.'),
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
  x('If someone acts violently, carries tools or tries to repair it, pipes nearby burst over that person for a few seconds and stop dead. It goes on until the person dies or backs away. Out of them have come oil, mercury, rats, unknown insects, ground glass, sea water and molten iron, among other things.', 'Se a pessoa age com violência, leva ferramentas ou tenta consertar alguma coisa, os canos por perto estouram em cima dela por alguns segundos e param de repente. Isso se repete até ela morrer ou recuar. De dentro já saiu óleo, mercúrio, rato, inseto desconhecido, vidro moído, água do mar e ferro derretido, entre outras coisas.'),
  x('Staff have heard banging and screams from inside. Eleven people have died in there and twenty are still missing.', 'Funcionários já ouviram batidas e gritos vindos lá de dentro. Onze pessoas morreram e vinte continuam desaparecidas.'),
]
export const CONTAIN: Text[] = [
  x('It cannot be moved, so it is held where it stands. Nothing else may touch the building, and a clear strip of at least two metres is kept all round it.', 'Não dá para tirar do lugar, então fica contido onde está. Nenhuma outra construção pode encostar no prédio, e há uma faixa livre de pelo menos dois metros em volta.'),
  x('Anyone going in goes in a team of three, with safety lines and a GPS tracker.', 'Só se entra em equipe de três, com corda de segurança e rastreador GPS.'),
  x('Any tip that comes out is capped, sealed and logged at once. Inside, tools, repairs and aggression are forbidden.', 'Qualquer ponta que saia é tampada, lacrada e anotada na hora. Lá dentro são proibidos ferramentas, consertos e agressão.'),
]
export const OURS = x('Nair, Davi, the wrench, the red tape, listening with your eyes shut, the glass pipe with the hand and the tag are SCPVerse creations. Here only your eyes count as watching: the other two on the rope are looking the other way. The file never says who is knocking.', 'A Nair, o Davi, a chave, a fita vermelha, escutar de olho fechado, o cano de vidro com a mão e a etiqueta são criações do SCPVerse. Aqui só o seu olhar conta como vigia: os outros dois da corda estão virados para outro lado. A ficha não diz quem bate.')
