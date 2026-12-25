// SCP-348: everything that is said or written at this table. The messages are ours: the wiki's own are not copied.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Spot = 'head' | 'nose' | 'throat' | 'chest' | 'back' | 'hand' | 'knee'
export type Soup = 'noodle' | 'rice' | 'pumpkin' | 'star' | 'greens' | 'bean'
export type Dad = 'well' | 'argue' | 'far' | 'quiet' | 'better' | 'gone' | 'other' | 'none' | 'blank'
export type Age = 'young' | 'old' | 'blank'

/** Where it can hurt: a small ailment each, as the file asks, and the soup that comes for it. x and y on the drawing. */
export const SPOTS: { k: Spot; x: number; y: number; soup: Soup; part: Text; name: Text }[] = [
  { k: 'head', x: 122, y: 30, soup: 'greens', part: x('head', 'cabeça'), name: x('headache', 'dor de cabeça') },
  { k: 'nose', x: 100, y: 72, soup: 'noodle', part: x('nose', 'nariz'), name: x('blocked nose', 'nariz entupido') },
  { k: 'throat', x: 100, y: 114, soup: 'rice', part: x('throat', 'garganta'), name: x('sore throat', 'dor de garganta') },
  { k: 'chest', x: 112, y: 154, soup: 'pumpkin', part: x('chest', 'peito'), name: x('cough', 'tosse') },
  { k: 'back', x: 62, y: 142, soup: 'bean', part: x('back', 'costas'), name: x('sore back', 'dor nas costas') },
  { k: 'hand', x: 171, y: 186, soup: 'star', part: x('hand', 'mão'), name: x('a small cut', 'um corte pequeno') },
  { k: 'knee', x: 82, y: 236, soup: 'star', part: x('knee', 'joelho'), name: x('scraped knee', 'joelho ralado') },
]

/** What the woman with the clipboard says. Keys are the voice keys, after "348." */
export const SAY = {
  hello: x('It is a survey about school food. That is what the sheet says, anyway. Take the pencil and mark where it hurts today.', 'É uma pesquisa sobre merenda. Pelo menos é o que está escrito na folha. Pegue o lápis e marque onde está doendo hoje.'),
  small: x('Small things count. A blocked nose, a scraped knee.', 'Coisa pequena conta. Nariz entupido, joelho ralado.'),
  nothing: x('Then it stays empty. It only fills for somebody who is unwell. The day you catch a cold, come back.', 'Então ela fica vazia. Só enche para quem está com alguma coisa. No dia em que você pegar um resfriado, volte.'),
  head: x('A headache. Now look at the bowl.', 'Dor de cabeça. Agora olhe para a tigela.'),
  nose: x('A blocked nose. Now look at the bowl.', 'Nariz entupido. Agora olhe para a tigela.'),
  throat: x('A sore throat. Now look at the bowl.', 'Dor de garganta. Agora olhe para a tigela.'),
  chest: x('The chest. Is it a cough? I will write down cough.', 'No peito. É tosse? Vou anotar tosse.'),
  back: x('Your back. Now look at the bowl.', 'Nas costas. Agora olhe para a tigela.'),
  hand: x('A cut that size is enough. Look at the bowl.', 'Um corte desse tamanho já basta. Olhe para a tigela.'),
  knee: x('A scraped knee. Now look at the bowl.', 'Joelho ralado. Agora olhe para a tigela.'),
  noodle: x('Chicken and noodles. Nobody poured that.', 'Macarrão com frango. Ninguém despejou isso aí.'),
  rice: x('Chicken and rice. Nobody poured that.', 'Canja. Ninguém despejou isso aí.'),
  pumpkin: x('Pumpkin. Nobody poured that.', 'De abóbora. Ninguém despejou isso aí.'),
  star: x('Little pasta stars. Nobody poured that.', 'De estrelinha. Ninguém despejou isso aí.'),
  greens: x('Tofu and greens. Nobody poured that.', 'De verdura com tofu. Ninguém despejou isso aí.'),
  bean: x('Bean soup. Nobody poured that.', 'De feijão. Ninguém despejou isso aí.'),
  eat: x('Draw the spoon through the soup and bring it to you.', 'Passe a colher na sopa e traga até você.'),
  slow: x('Slowly. One girl took half an hour.', 'Devagar. Uma menina levou meia hora.'),
  age: x('How old are you?', 'Quantos anos você tem?'),
  'age-young': x('Then you will want all of it. At your age everybody does.', 'Então você vai querer tudo. Na sua idade é assim.'),
  'age-old': x('Grown-ups often leave some. You can stop whenever you like.', 'Adulto costuma deixar um pouco. Pode parar quando quiser.'),
  blank: x('Blank is fine.', 'Em branco também serve.'),
  taste: x('What does it taste like?', 'Tem gosto de quê?'),
  'home-young': x('I hear that a lot. They say it is like their parents’ cooking.', 'Escuto muito isso. Dizem que parece a comida dos pais.'),
  'home-old': x('I hardly ever hear that from a grown-up.', 'De adulto eu quase nunca escuto isso.'),
  'soup-young': x('One girl did not like it much either. She still wanted to finish.', 'Uma menina também não gostou muito. Mesmo assim quis ir até o fim.'),
  'soup-old': x('That is what most grown-ups write.', 'É o que a maioria dos adultos escreve.'),
  'miss-young': x('I usually hear that from grown-ups.', 'Isso eu costumo ouvir de adulto.'),
  'miss-old': x('Other people have said that. Nobody could tell me what.', 'Outras pessoas já disseram isso. Ninguém soube me dizer o quê.'),
  dad: x('The last line is not about the food. You can leave it blank.', 'A última linha não é sobre a comida. Pode deixar em branco.'),
  thanks: x('Thank you. There is one spoonful left.', 'Obrigada. Falta uma colherada.'),
  shown: x('Something came up. I am not going to read it. It is yours.', 'Apareceu alguma coisa. Eu não vou ler. É seu.'),
  yours: x('I am not going to read it. It is yours.', 'Eu não vou ler. É seu.'),
  worn: x('There is something there, very faint. Tilt it towards the window.', 'Tem alguma coisa aí, bem apagada. Incline para a luz da janela.'),
  five: x('With you that makes five grown-ups. Out of more than a hundred.', 'Com você são cinco adultos. Em mais de cem.'),
  'none-young': x('Nothing this time. It happens. The soup was the same.', 'Desta vez, nada. Acontece. A sopa foi a mesma.'),
  'none-old': x('Nothing. With grown-ups it is almost always like this. The soup was the same.', 'Nada. Com adulto quase sempre é assim. A sopa foi a mesma.'),
  clean: x('Clean. Nobody wrote to you, and nobody is waiting for an answer.', 'Limpa. Ninguém escreveu para você, e ninguém está esperando resposta.'),
  turn: x('Now turn it round. There is something on the outside.', 'Agora vire a tigela. Tem uma coisa do lado de fora.'),
  side: x('It says “thinking of you”. It was there before you sat down.', 'Está escrito “pensando em você”. Já estava aí antes de você se sentar.'),
  'side-own': x('The same words. They were there before you sat down. I think yours came from the bowl itself.', 'As mesmas palavras. Já estavam aí antes de você se sentar. Eu acho que o seu recado é dela mesma.'),
  stop: x('That is all right. Plenty of grown-ups stop there.', 'Tudo bem. Muito adulto para aí.'),
  again: x('The words go away when it fills again.', 'As palavras somem quando ela enche de novo.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

/** The bottom of the bowl. | breaks the line. No entry: the bottom stays white. */
const NOTE: Partial<Record<Dad, [young: Text, old: Text]>> = {
  well: [x('There is more,|if you want', 'Tem mais,|se quiser'), x('Let me know when|you get there', 'Avisa quando|chegar')],
  argue: [x('Take|your coat', 'Leva|o casaco'), x('Come on Sunday|anyway', 'Vem no domingo|assim mesmo')],
  far: [x('Your cup|is still here', 'Sua caneca|continua aqui'), x('Your key|still works', 'Sua chave|ainda serve')],
  quiet: [x('Did you eat|properly?', 'Comeu|direito?'), x('Did you eat|properly today?', 'Comeu direito|hoje?')],
  gone: [x('You can leave|the light on', 'Pode deixar|a luz acesa'), x('Leave the dishes,|go and rest', 'Deixa a louça,|vai descansar')],
  other: [x('I know how|you like it', 'Eu sei como|você gosta'), x('I know how|you like it', 'Eu sei como|você gosta')],
  // no father to write: the bowl says what it already had on its side
  none: [x('Thinking|of you', 'Pensando|em você'), x('Thinking|of you', 'Pensando|em você')],
}
export const noteOf = (d: Dad, a: Age): Text | null => NOTE[d]?.[a === 'young' ? 0 : 1] ?? null

export const AGES: [Age, Text][] = [['young', x('4 to 18', 'de 4 a 18')], ['old', x('over 18', 'mais de 18')]]
export const TASTES: ['home' | 'soup' | 'miss', Text][] = [['home', x('like home', 'de casa')], ['soup', x('just soup', 'de sopa, só')], ['miss', x('something is missing', 'falta alguma coisa')]]
export const DADS: [Dad, Text][] = [
  ['well', x('we get on', 'a gente se dá bem')], ['argue', x('we argue', 'a gente briga')],
  ['far', x('he lives somewhere else', 'mora em outro lugar')], ['quiet', x('we stopped talking', 'a gente parou de se falar')],
  ['gone', x('he died', 'ele morreu')], ['other', x('someone else raised me', 'quem me criou foi outra pessoa')],
  ['none', x('I never had one', 'não tive')], ['better', x('better far from him', 'melhor longe dele')],
]

export const T = {
  name: x('A Gift from Dad', 'Um Presente do Papai'),
  bowl: x('A white bowl with blue flowers', 'Uma tigela branca com flores azuis'),
  sheet: x('The survey sheet', 'A folha da pesquisa'),
  title: x('New lunch survey', 'Pesquisa da merenda nova'),
  note: x('One of the questions is about your father. Any of them can stay blank, and nothing you mark leaves this sheet.', 'Uma das perguntas é sobre o seu pai. Qualquer uma pode ficar em branco, e nada do que você marcar sai desta folha.'),
  hurts: x('Where does it hurt?', 'Onde dói?'),
  ageQ: x('Age', 'Idade'), tasteQ: x('Taste', 'Gosto'), dadQ: x('And your father?', 'E o seu pai?'),
  nothing: x('Nothing hurts', 'Não dói nada'), blank: x('Leave it blank', 'Deixar em branco'), empty: x('(blank)', '(em branco)'),
  sip: x('Take a spoonful', 'Tomar uma colherada'), stop: x('Leave the rest', 'Deixar o resto'), back: x('Pull the bowl back', 'Puxar a tigela de volta'),
  tilt: x('Tilt it to the light', 'Inclinar para a luz'), turn: x('Turn it round', 'Virar a tigela'), hold: x('Hold the bowl and move it.', 'Segure a tigela e mexa nela.'),
  says: x('At the bottom of the bowl: ', 'No fundo da tigela: '), white: x('The bottom of the bowl is white.', 'O fundo da tigela está branco.'),
  left: x('Soup in the bowl.', 'Sopa na tigela.'),
  log: x('Testing log', 'Registro de teste'),
  who: x('Subject', 'Pessoa'), young: x('young', 'jovem'), old: x('adult', 'adulta'), some: x('age not given', 'não disse a idade'),
  bg: x('Background', 'Histórico'), bgP: x('I did not write it down.', 'Não anotei.'),
  notes: x('Notes', 'Notas'),
  nMsg: x('Finished the soup. A message appeared. I did not copy it.', 'Tomou a sopa até o fim. Apareceu um recado. Não copiei.'),
  nNone: x('Finished the soup. No message.', 'Tomou a sopa até o fim. Nenhum recado.'),
  nStop: x('Left the rest. It only writes in an empty bowl, so there is nothing to read.', 'Deixou o resto. Ela só escreve depois que a sopa acaba, então não há o que ler.'),
  open: x('Nobody has found out if it is the fathers who write, or the bowl.', 'Ninguém descobriu se quem escreve são os pais ou a tigela.'),
  again: x('Fill it again', 'Encher de novo'),
}
export const HERE = [
  x('Mark on the sheet where it hurts, eat the soup a spoonful at a time and read the bottom of the bowl.', 'Marque na folha onde dói, tome a sopa uma colherada por vez e leia o fundo da tigela.'),
  x('Drag the spoon through the soup and towards you, or just tap the bowl. On the keyboard, use the button “Take a spoonful”.', 'Arraste a colher pela sopa e traga até você, ou só toque na tigela. No teclado, use o botão “Tomar uma colherada”.'),
  x('There is no clock. Every question can stay blank, and your answers are not kept anywhere.', 'Não há relógio. Toda pergunta pode ficar em branco, e as respostas não ficam guardadas em lugar nenhum.'),
]
