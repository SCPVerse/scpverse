// SCP-038: every word of the page, in both languages. Dr. Klein is in the file, forbidding things one memo at a time;
// here the doctor also has a loudspeaker, a drawer and opinions about the piano.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const WHO = x('Dr. Klein, over the speaker', 'Dr. Klein, no alto-falante')
export const SAY = {
  start: x('Good morning. That trolley belongs in the corridor. Don’t let anything on it touch the trunk.', 'Bom dia. Esse carrinho era para estar no corredor. Não deixe nada daí encostar no tronco.'),
  back: x('You again. The memo is up, and it has your name all over it.', 'Você de novo. O aviso está pronto, e foi escrito pensando em você.'),
  choc: x('That chocolate came out of the vending machine. I am writing a memo.', 'Esse chocolate saiu da máquina do corredor. Vou escrever um aviso.'),
  key: x('That key is mine. It opens my drawer, and now there are two of it.', 'Essa chave é minha. Abre a minha gaveta, e agora são duas.'),
  drawer: x('Copies of SCP-500. They cure three times in ten, and a little less every day. There were six. If the keeper of the jar asks, there still are.', 'Cópias do SCP-500. Curam três vezes em dez, e cada dia um pouco menos. Eram seis. Se a guardiã do pote perguntar, continuam sendo seis.'),
  daisy: x('Now tell me which one is real. Pull the light timer: in two weeks one of them will answer you.', 'Agora me diga qual é a de verdade. Puxe o temporizador das luzes: em duas semanas uma delas responde.'),
  days: x('Fourteen days. The copy went first, and it smells of cider. Animals and people go the same way.', 'Catorze dias. A cópia foi primeiro, e está cheirando a cidra. Com bicho e com gente acontece igual.'),
  piano: x('That is the piano from the break room. No. Let go of the hoist.', 'Esse é o piano da sala de descanso. Não. Largue essa corrente.'),
  cut: x('Ninety kilos and nine hundred grams. The tree always stops there. Look at the cut end: it is bark.', 'Noventa quilos e novecentos gramas. A árvore sempre para aí. Olhe a ponta cortada: é casca.'),
  both: x('Low notes on one side, high notes on the other. The middle of the piano never comes.', 'De um lado os graves, do outro os agudos. O meio do piano não vem nunca.'),
  mister: x('The mister on the ceiling has broken. When you are done with the piano, water the tree by hand. And keep the gloves on.', 'O aspersor do teto quebrou. Quando cansar do piano, regue a árvore à mão. E fique de luva.'),
  glove: x('You touched the trunk while you were watering. Look what is growing.', 'Você encostou no tronco enquanto regava. Olhe o que está nascendo.'),
  held: x('Just the glove. Good. The tree copies whatever touches it, and what touched it was rubber. With bare hands, there would be two of you for a couple of weeks.', 'Só a luva. Ótimo. A árvore copia o que encosta nela, e quem encostou foi a borracha. Sem luva, eu teria dois de você por umas duas semanas.'),
  early: x('That was your hand. Lucky for both of us it had a glove on.', 'Isso foi a sua mão. Sorte nossa que estava de luva.'),
  // for whoever is stuck
  'h-touch': x('Oh, go on. Hold something against the bark. Everybody does it in their first week.', 'Está bem, vá. Encoste alguma coisa na casca. Todo mundo faz isso na primeira semana.'),
  'h-pick': x('It is ripe. You can pick it.', 'Já está madura. Pode colher.'),
  'h-lock': x('Try the copy in my drawer. You were going to anyway.', 'Teste a cópia na minha gaveta. Você ia fazer isso mesmo.'),
  'h-days': x('The timer is on the trolley. Pull it to the right.', 'O temporizador fica no carrinho. Puxe para a direita.'),
  'h-piano': x('The side that touches is the side that grows. I should not be telling you this.', 'O lado que encosta é o lado que nasce. Eu nem devia contar isso.'),
  'h-spray': x('The sprayer is there, on the left. Leaves first, then the soil on both sides.', 'O borrifador está aí, à esquerda. Primeiro as folhas, depois a terra dos dois lados.'),
  'h-water': x('There is still a dry patch. It is the dull green one.', 'Ainda tem um pedaço seco. É o verde mais apagado.'),
  'h-hand': x('Go on, take it. It is only rubber.', 'Pode pegar. É só borracha.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY

export type Banned = 'choc' | 'key' | 'daisy' | 'piano' | 'glove'
/** What the memo forbids: only what this visitor has copied. */
export const BAN: Record<Banned, Text> = {
  choc: x('chocolate from the machine', 'chocolate da máquina'),
  key: x('keys, above all mine', 'chaves, ainda mais a minha'),
  daisy: x('flowers, which go off', 'flores, que passam do ponto'),
  piano: x('the piano, whole or in part', 'o piano, inteiro ou em parte'),
  glove: x('gloves with somebody inside', 'luvas com gente dentro'),
}

export const T = {
  h: x('The Everything Tree', 'A Árvore de Tudo'),
  stage: x('A pink room under growing lights, with one big tree. Among the apples hang a toaster, a chair, a watermelon, a record and a bottle. A trolley stands in front of it.', 'Uma sala rosada de luz de cultivo, com uma árvore grande. Entre as maçãs estão pendurados uma torradeira, uma cadeira, uma melancia, um disco e uma garrafa. Na frente há um carrinho.'),
  thing: {
    choc: x('Hold the chocolate against the trunk', 'Encostar o chocolate no tronco'),
    key: x('Hold the key against the trunk', 'Encostar a chave no tronco'),
    daisy: x('Hold the daisy against the trunk', 'Encostar a margarida no tronco'),
  },
  copy: {
    choc: x('Copied chocolate: hold it against the trunk', 'Chocolate copiado: encostar no tronco'),
    key: x('Copied key: try it in the drawer', 'Chave copiada: testar na gaveta'),
    daisy: x('Copied daisy: hold it against the trunk', 'Margarida copiada: encostar no tronco'),
  },
  pick: {
    choc: x('Pick the chocolate', 'Colher o chocolate'),
    key: x('Pick the key', 'Colher a chave'),
    daisy: x('Pick the daisy', 'Colher a margarida'),
    glove: x('Take the glove by the hand', 'Dar a mão para a luva'),
  },
  trunk: x('Touch the trunk with your glove', 'Encostar a luva no tronco'),
  timer: x('Light timer, in days', 'Temporizador das luzes, em dias'),
  day: x('day {n}', 'dia {n}'),
  piano: x('Swing the piano against the trunk, one end and then the other', 'Encostar o piano no tronco, primeiro um lado e depois o outro'),
  playLow: x('Play the copy: low notes. The arrows run along the keys.', 'Tocar a cópia: notas graves. As setas correm pelas teclas.'),
  playHigh: x('Play the copy: high notes. The arrows run along the keys.', 'Tocar a cópia: notas agudas. As setas correm pelas teclas.'),
  spray: x('Sprayer. Drag it over the leaves and the soil, or use the arrows. Enter waters the next dry patch.', 'Borrifador. Arraste sobre as folhas e a terra, ou use as setas. Enter rega o próximo pedaço seco.'),
  memo: x('Memo: SCP-038', 'Aviso: SCP-038'),
  ban: x('From today, nobody copies:', 'A partir de hoje, ninguém copia:'),
  sign: x('Dr. Klein', 'Dr. Klein'),
  again: x('Touch the bark again', 'Encostar na casca outra vez'),
  // for ears that cannot see it
  grew: {
    choc: x('A bud opened where the chocolate touched, and a bar of chocolate is hanging from it.', 'Abriu um broto onde o chocolate encostou, e nele está pendurada uma barra de chocolate.'),
    key: x('A key has grown where the key touched, tag and all.', 'Nasceu uma chave onde a chave encostou, com etiqueta e tudo.'),
    daisy: x('A daisy has grown, already in its pot.', 'Nasceu uma margarida, já no vaso.'),
    glove: x('A yellow glove has grown out of the trunk, fingers down.', 'Nasceu uma luva amarela no tronco, com os dedos para baixo.'),
  },
  open: x('The drawer opens. Inside there is a small tube with five red pills.', 'A gaveta abre. Dentro há um tubinho com cinco comprimidos vermelhos.'),
  grewLow: x('The low end of a piano has grown on the right side of the trunk. It stops short, in a jagged edge of bark.', 'Nasceu a ponta grave de um piano no lado direito do tronco. Ela para no meio, numa borda irregular de casca.'),
  grewHigh: x('The high end of a piano has grown on the left side of the trunk, cut off in bark.', 'Nasceu a ponta aguda de um piano no lado esquerdo do tronco, cortada em casca.'),
  wet: x('That patch is wet and shining.', 'Esse pedaço está molhado e brilhando.'),
  capGrow: x('Wood creaking, something swelling', 'Madeira rangendo, alguma coisa inchando'),
  capStop: x('A dry crack, and the growing stops', 'Um estalo seco, e para de crescer'),
} satisfies Record<string, unknown>

export const HERE: Text[] = [
  x('Hold things against the trunk and see what the tree gives back.', 'Encoste coisas no tronco e veja o que a árvore devolve.'),
  x('Drag a thing to the bark, or just touch it. When the fruit is ripe, touch it to pick it.', 'Arraste uma coisa até a casca, ou só toque nela. Quando o fruto amadurecer, toque para colher.'),
  x('With the keyboard, Tab goes from one thing to the next and Enter uses it. The arrows move the timer, the piano keys and the sprayer.', 'No teclado, Tab passa de uma coisa para outra e Enter usa. As setas movem o temporizador, as teclas do piano e o borrifador.'),
]
export const ABOUT: Text[] = [
  x('It was found on an abandoned farm in the state of New York and passed for an apple tree, until people noticed what else was hanging from it. Anything that touches the bark starts to grow again on it almost at once, and is ready in minutes.', 'Foi achada numa fazenda abandonada no estado de Nova York e passava por macieira, até notarem o que mais estava pendurado nela. O que encosta na casca começa a nascer de novo quase na hora e fica pronto em minutos.'),
  x('Each copy stops at 90.9 kg. A steel ingot of twice that weight came out incomplete, with an end that looked like bark. A copy of SCP-173 got as far as the head, an arm and part of the chest.', 'Cada cópia para em 90,9 kg. Um lingote de aço com o dobro do peso nasceu incompleto, com a ponta parecida com casca. Uma cópia do SCP-173 chegou até a cabeça, um braço e parte do peito.'),
  x('Copied animals and people age fast and live about two weeks. Copies of SCP-500 cure 30% of the time, and less as they get older.', 'Bichos e pessoas copiados envelhecem depressa e vivem cerca de duas semanas. As cópias do SCP-500 curam em 30% das vezes, e menos conforme envelhecem.'),
]
export const CONTAIN: Text[] = [
  x('It is watered twice a day by a mister on the ceiling, under lights run by a computer. If the mister breaks, somebody waters it by hand until it is mended.', 'É regada duas vezes por dia por um aspersor no teto, sob luzes controladas por computador. Se o aspersor quebra, alguém rega à mão até o conserto.'),
  x('Whoever waters it or mends anything near it wears a hazmat suit, so as not to be copied by accident. Dr. Klein has asked staff to stop copying snacks, keys, films and beer.', 'Quem rega ou conserta algo por perto usa traje de proteção, para não ser copiado sem querer. Dr. Klein pediu à equipe que parasse de copiar lanches, chaves, filmes e cerveja.'),
]
export const OURS = x('The trolley, the daisy, the piano, the drawer, Dr. Klein’s voice and the glove that grows are SCPVerse creations. The file says that copied animals and people age fast; that a flower does too is our reading. Minutes of growing became seconds here.', 'O carrinho, a margarida, o piano, a gaveta, a voz de Dr. Klein e a luva que nasce são criação do SCPVerse. A ficha diz que bichos e pessoas copiados envelhecem depressa; que uma flor também envelheça é leitura nossa. Aqui, os minutos de crescimento viraram segundos.')
