// SCP-527: every word on the page, in both languages. He says little, and none of it is a riddle.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Lower his newspaper and ask about whatever still has a “?” tag. Then it is his turn to ask.', 'Baixe o jornal dele e pergunte sobre tudo o que ainda tem uma etiqueta com “?”. Depois é a vez de ele perguntar.'),
  x('Answer him with your head: drag sideways for no, up and down for yes. On a keyboard, the side arrows say no and the up and down arrows say yes.', 'Responda com a cabeça: arraste para os lados para dizer não e para cima e para baixo para dizer sim. No teclado, as setas dos lados dizem não, e as de cima e de baixo dizem sim.'),
]

const l = { // key: [text]
  hello: x('Hi. Yes, it’s the head. Go ahead and ask.', 'Oi. É, é a cabeça. Pode perguntar.'),
  again: x('Hi again. They put new tags on everything. It’s still just the head.', 'Oi de novo. Trocaram as etiquetas todas. Continua sendo só a cabeça.'),
  gills: x('Hi. Still breathing underwater, are you?', 'Oi. Ainda respira debaixo d’água?'),
  hear: x('You can lower the newspaper. I hear you fine, but I can’t see through it.', 'Pode baixar o jornal. Eu ouço bem, só não enxergo através dele.'),
  tags: x('Whatever has a question mark on it, they want to know. Pick one.', 'Tudo que tem interrogação, eles querem saber. Escolhe uma.'),
  fish1: x('No.', 'Não.'),
  fish2: x('He came with the bowl. We don’t talk.', 'Ele veio com o aquário. A gente não conversa.'),
  dip1: x('…No.', '…Não.'),
  dip2: x('I hold my breath and then I run out of it. You try.', 'Eu prendo o ar e uma hora ele acaba. Tenta você.'),
  sole1: x('That one I do have. It came written.', 'Isso aí eu tenho. Já veio escrito.'),
  tickle: x('Hey! Ticklish. That’s normal too.', 'Ei! Faz cócega. Isso também é normal.'),
  tired: x('My leg’s getting tired.', 'A perna cansou.'),
  leaf1: x('Number twelve. My brothers and sisters all came with a trick.', 'Número doze. Meus irmãos vieram todos com um truque.'),
  leaf2: x('Lie, Stripes, Hot, Sweetie. I came with the head.', 'Mentira, Listras, Quente, Docinho. Eu vim com a cabeça.'),
  turn: x('That’s all of it. Give me the clipboard. My turn.', 'Acabou. Me dá a prancheta. Agora sou eu.'),
  q0: x('Can you breathe underwater?', 'Você respira debaixo d’água?'),
  q1: x('Do you talk to fish?', 'Conversa com peixe?'),
  q2: x('Ever been bitten by a fish you didn’t know?', 'Já foi mordido por um peixe que não conhecia?'),
  q3: x('Were you born like that?', 'Nasceu assim?'),
  q4: x('Do you do anything else? Anything at all?', 'Faz mais alguma coisa? Qualquer coisa?'),
  n0: x('Me neither. You’d be surprised who asks.', 'Nem eu. Você não imagina quem pergunta.'),
  y0: x('Then this room should be yours.', 'Então este quarto devia ser seu.'),
  n1: x('I’ll put “no”. The fish will be sorry.', 'Vou pôr “não”. O peixe vai ficar chateado.'),
  y1: x('And do they answer?', 'E eles respondem?'),
  n2: x('They asked me that one. With a straight face.', 'Essa eles me perguntaram. Sério.'),
  y2: x('And nothing happened to your head. Lucky.', 'E não aconteceu nada com a sua cabeça. Que sorte.'),
  n3: x('No? You’ll have to tell me that story.', 'Não? Essa história você vai ter que me contar.'),
  y3: x('Me too.', 'Eu também.'),
  n4: x('Then you’re as ordinary as I am. Here, look.', 'Então você é tão comum quanto eu. Olha aqui.'),
  n5: x('Nothing else, then. Here, look.', 'Então é só isso. Olha aqui.'),
  y4: x('Keep it to yourself. They write everything down here. Look.', 'Não conta para eles. Aqui anotam tudo. Olha.'),
  look: x('Shake your head for no, nod for yes. I can see you.', 'Balança a cabeça para não, acena para sim. Eu estou vendo.'),
} satisfies Record<string, Text>
export const SAY = l
export type SayId = keyof typeof l
export const HOW: Partial<Record<SayId, string>> = {
  hello: 'flat and friendly, he has done this many times', dip1: 'out of breath, water on his face', tickle: 'a short laugh he did not plan', tired: 'plain', y1: 'really curious', y3: 'warm, brief', turn: 'pleased, for the first time', n4: 'content',
}

/** What the sheet says, his answers and the visitor’s side by side. */
export const ROW: Text[] = [
  x('Breathes underwater', 'Respira debaixo d’água'), x('Talks to fish', 'Conversa com peixe'), x('Bitten by a strange fish', 'Mordido por peixe estranho'), x('Born this way', 'Nasceu assim'), x('Does anything else', 'Faz mais alguma coisa'),
]
/** true: yes. The file has him saying no to all but one. */
export const HIS = [false, false, false, true, false]

export const T = {
  h: x('Mr. Fish', 'Sr. Peixe'),
  stage: x('A plain living room. A man in an armchair, reading a newspaper.', 'Uma sala comum. Um homem numa poltrona, lendo o jornal.'),
  shown: x('The man has the head of a gold barb, a small fish. The rest of him is a man in a cardigan.', 'O homem tem cabeça de barbo dourado, um peixe pequeno. O resto é um homem de casaco de lã.'),
  paper: x('Lower the newspaper', 'Baixar o jornal'),
  bowl: x('Does Mr. Fish talk to the one in the bowl?', 'O Sr. Peixe conversa com o do aquário?'),
  basin: x('Does Mr. Fish breathe underwater?', 'O Sr. Peixe respira debaixo d’água?'),
  foot: x('What is under Mr. Fish’s left slipper?', 'O que tem debaixo do chinelo esquerdo do Sr. Peixe?'),
  leaf: x('What is that paper on the wall?', 'Que papel é aquele na parede?'),
  sole: x('Tickle the sole', 'Fazer cócega na sola'),
  tattoo: x('On the sole: Mr. Fish, from Little Misters ® by Dr. Wondertainment.', 'Na sola: Sr. Peixe, dos Pequenos Senhores ®, do Dr. Wondertainment.'),
  close: x('Pin it back on the wall', 'Prender de volta na parede'),
  no: x('No', 'Não'), yes: x('Yes', 'Sim'),
  ask: x('Answer him with your head', 'Responda com a cabeça'),
  sheet: x('Interview', 'Entrevista'),
  him: x('Him', 'Ele'), you: x('You', 'Você'),
  head: x('Head', 'Cabeça'), fishHead: x('fish', 'de peixe'), yourHead: x('yours', 'a sua'),
  needs: x('Needs to live', 'Precisa para viver'), room: x('an ordinary room', 'um quarto comum'),
  again: x('Lower the paper again', 'Baixar o jornal outra vez'),
  leafH: x('Little Misters', 'Pequenos Senhores'),
  leafP: x('The whole collection, by Dr. Wondertainment', 'A coleção completa, do Dr. Wondertainment'),
  gasp: x('Mr. Fish comes up for air', 'o Sr. Peixe levanta para respirar'),
  bubbles: x('bubbles', 'bolhas'),
  tense: x('a low note, rising', 'uma nota grave, subindo'),
  headline: [x('NOTHING', 'NADA A'), x('TO REPORT', 'RELATAR')],
  gazette: x('THE DAILY SITE', 'DIÁRIO DO SÍTIO'),
}
export const NAMES: Text[] = [
  x('Mr. Chameleon', 'Sr. Camaleão'), x('Mr. Headless', 'Sr. Sem Cabeça'), x('Mr. Laugh', 'Sr. Risada'), x('Mr. Forgetful', 'Sr. Esquecido'), x('Mr. Shapey', 'Sr. Shapey'),
  x('Mr. Soap', 'Sr. Sabão'), x('Mr. Hungry', 'Sr. Faminto'), x('Mr. Brass', 'Sr. Latão'), x('Mr. Hot', 'Sr. Quente'), x('Ms. Sweetie', 'Sra. Docinho'),
  x('Mr. Life and Mr. Death', 'Sr. Vida e Sr. Morte'), x('Mr. Fish', 'Sr. Peixe'), x('Mr. Moon', 'Sr. Lua'), x('Mr. Redd', 'Sr. Redd'), x('Mr. Money', 'Sr. Dinheiro'),
  x('Mr. Lost', 'Sr. Perdido'), x('Mr. Lie', 'Sr. Mentira'), x('Mr. Mad', 'Sr. Zangado'), x('Mr. Scary', 'Sr. Assustador'), x('Mr. Stripes', 'Sr. Listras'),
]
