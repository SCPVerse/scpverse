// SCP-738: every word said, written or signed at the desk. A contract is built from pieces: whatever is still loose can be
// argued over, and what was left loose is delivered loosely.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Loose = 'a' | 'b'
export type Word = Loose | 'who' | 'own' | 'shall' | 'price'
/** One way of closing a loose word. `say`: what the visitor asks for. `put`: what the quill writes. `then`: what arrives. */
export interface Way { say: Text; put: Text; then: Text }
export interface Wish {
  offer: Text
  name: Text
  /** The price it starts from, 0 to 2. */
  tier: number
  a: { loose: Text; then: Text; ways: [Way, Way] }
  b: { loose: Text; then: Text; ways: [Way, Way] }
}
/** In both pairs of ways the first asks for precision and the second asks for more. */
export const WISH: [Wish, Wish, Wish] = [
  {
    offer: x('One more hour. Every day, and only yours.', 'Uma hora a mais. Todo dia, e só sua.'),
    name: x('One extra hour a day', 'Uma hora a mais por dia'),
    tier: 1,
    a: {
      loose: x('one extra hour', 'uma hora a mais'),
      then: x('The extra hour came in crumbs: a minute here, a minute there, 60 in all.', 'A hora a mais veio em migalhas: um minuto aqui, outro ali, 60 ao todo.'),
      ways: [
        { say: x('Sixty minutes in a row', 'Sessenta minutos seguidos'), put: x('one extra hour, of sixty minutes in a row,', 'uma hora a mais, de sessenta minutos seguidos,'), then: x('The extra hour came whole, 60 minutes in a row.', 'A hora a mais veio inteira, 60 minutos seguidos.') },
        { say: x('One that lasts as long as I like', 'Uma que dure o quanto eu quiser'), put: x('one extra hour, as long as the undersigned likes,', 'uma hora a mais, do tamanho que quem assina quiser,'), then: x('The first extra hour is still running, because when it ends has yet to be decided.', 'A primeira hora a mais ainda não acabou, porque falta decidir quando ela acaba.') },
      ],
    },
    b: {
      loose: x('every day', 'por dia'),
      then: x('It starts at 3 in the morning, which is also part of the day.', 'Ela começa às 3 da manhã, que também faz parte do dia.'),
      ways: [
        { say: x('Right after lunch', 'Logo depois do almoço'), put: x('every day, right after lunch', 'por dia, logo depois do almoço'), then: x('It starts right after lunch, when everybody is sleepy.', 'Ela começa logo depois do almoço, bem na hora do sono.') },
        { say: x('And two on Sundays', 'E duas aos domingos'), put: x('every day, and two on Sundays', 'por dia, e duas aos domingos'), then: x('It starts at 3 in the morning. On Sundays it does so twice.', 'Ela começa às 3 da manhã. Aos domingos, começa duas vezes.') },
      ],
    },
  },
  {
    offer: x('The right answer, in time. How often has yours come in the lift, on the way down?', 'A resposta certa, a tempo. Quantas vezes a sua só veio no elevador, já na descida?'),
    name: x('The right answer, in time', 'A resposta certa, a tempo'),
    tier: 1,
    a: {
      loose: x('the right answer', 'a resposta certa'),
      then: x('The first answer came on a card: “Half a dozen, peeled”. It is right. The question has not turned up yet.', 'A primeira resposta veio num cartão: “Meia dúzia, sem casca”. Está certa. A pergunta ainda não apareceu.'),
      ways: [
        { say: x('Right for what I was asked', 'Certa para o que me perguntarem'), put: x('the right answer to the question asked,', 'a resposta certa para a pergunta feita,'), then: x('The first answer came on a card: “Thursday, after 3”. That was what had been asked.', 'A primeira resposta veio num cartão: “Quinta, depois das 3”. Era isso que tinham perguntado.') },
        { say: x('One nobody can argue with', 'Uma que ninguém consiga rebater'), put: x('an answer nobody can argue with,', 'uma resposta que ninguém consiga rebater,'), then: x('The first answer came on a card: “Because I say so”. Nobody argued.', 'A primeira resposta veio num cartão: “Porque sim”. Ninguém rebateu.') },
      ],
    },
    b: {
      loose: x('in time', 'a tempo'),
      then: x('It came in the lift, on the way down. The contract did not say in time for what.', 'Veio no elevador, já na descida. O contrato não dizia a tempo de quê.'),
      ways: [
        { say: x('While the other person is still there', 'Com a outra pessoa ainda ali'), put: x('while the other person is still in the room', 'com a outra pessoa ainda na sala'), then: x('It came with the other person still in the room, waiting for the card to be read.', 'Veio com a outra pessoa ainda na sala, esperando a leitura do cartão.') },
        { say: x('Before they even ask', 'Antes mesmo de perguntarem'), put: x('before the question is even asked', 'antes mesmo da pergunta'), then: x('It came before the question, and the whole afternoon went by waiting for somebody to ask.', 'Veio antes da pergunta, e a tarde inteira passou à espera de quem perguntasse.') },
      ],
    },
  },
  {
    offer: x('Or a hot sandwich. Plenty of people start small.', 'Ou um sanduíche quente. Muita gente começa pequeno.'),
    name: x('A hot sandwich', 'Um sanduíche quente'),
    tier: 0,
    a: {
      loose: x('a sandwich', 'um sanduíche'),
      then: x('Two slices of bread arrived, with silver cutlery and grape juice. The contract did not mention a filling.', 'Vieram 2 fatias de pão, com talheres de prata e suco de uva. O contrato não falava em recheio.'),
      ways: [
        { say: x('Cheese, filled to the edges', 'De queijo, recheado até a borda'), put: x('a cheese sandwich, filled to the edges,', 'um sanduíche de queijo, recheado até a borda,'), then: x('It is cheese, filled to the edges, and came with silver cutlery and grape juice.', 'O sanduíche é de queijo, recheado até a borda, e veio com talheres de prata e suco de uva.') },
        { say: x('One that never runs out', 'Um que não acabe'), put: x('a sandwich that never runs out,', 'um sanduíche que não acaba,'), then: x('It came with silver cutlery and grape juice. After every bite the sandwich is whole again.', 'Veio com talheres de prata e suco de uva. A cada mordida o sanduíche volta a ficar inteiro.') },
      ],
    },
    b: {
      loose: x('served hot', 'servido quente'),
      then: x('It is still too hot to hold. The contract does not say when it cools.', 'Ainda está quente demais para segurar. O contrato não diz quando esfria.'),
      ways: [
        { say: x('Hot, and cool enough to bite', 'Quente, no ponto de morder'), put: x('served hot, and cool enough to bite', 'servido quente, no ponto de morder'), then: x('It was just right to bite.', 'Estava no ponto de morder.') },
        { say: x('Hot for ever', 'Quente para sempre'), put: x('served hot, for ever', 'servido quente, para sempre'), then: x('It will be just as hot tomorrow, and next year.', 'Vai estar quente assim amanhã, e no ano que vem.') },
      ],
    },
  },
]

export type Fee = 'dots' | 'stops' | 'purple' | 'figures' | 'last' | 'half'
/** What each one is called in the contract, what the voice says of it, and what the report says was handed over. */
export const FEE: Record<Fee, { put: Text; say: Text; gone: Text }> = {
  dots: { put: x('the dots on the i’s', 'os pingos dos is'), say: x('The dots on your i’s. It is very little, until you miss them.', 'Os pingos dos seus is. É bem pouco, até fazerem falta.'), gone: x('the dots on the i’s', 'os pingos dos is') },
  stops: { put: x('every full stop', 'todos os pontos finais'), say: x('Your full stops. Every sentence of yours will be left waiting.', 'Os seus pontos finais. Toda frase sua vai ficar esperando.'), gone: x('every full stop', 'todos os pontos finais') },
  purple: { put: x('the colour purple', 'a cor roxa'), say: x('Purple. You will remember that this velvet had a colour.', 'O roxo. Você vai lembrar que este veludo tinha uma cor.'), gone: x('the colour purple', 'a cor roxa') },
  figures: { put: x('all figures, from 0 to 9', 'todos os algarismos, de 0 a 9'), say: x('Your figures. You will know it was a lot, and never how much.', 'Os algarismos. Você vai saber que foi muito, e nunca quanto.'), gone: x('all figures, from 0 to 9', 'todos os algarismos, de 0 a 9') },
  last: { put: x('the last word of every sentence', 'a última palavra de cada frase'), say: x('The last word. I will be the one who has it.', 'A última palavra. Quem fica com ela sou eu.'), gone: x('the last word of every sentence', 'a última palavra de cada frase') },
  half: { put: x('the lower half of every letter', 'a metade de baixo das letras'), say: x('The lower half of your letters. You can still read. It takes some effort.', 'A metade de baixo das suas letras. Ainda dá para ler. Com esforço.'), gone: x('the lower half of every letter', 'a metade de baixo das letras') },
}
/** Each row is one weight of wanting: whatever stands in the same row is worth the same. */
export const TIER: [Fee[], Fee[]][] = [[['dots'], ['stops']], [['purple'], ['figures']], [['last'], ['half']], [['last', 'dots'], ['half', 'stops']]]

export const CLAUSE = {
  who: x('the other party', 'a outra parte'),
  whoSet: x('the other party, who prefers not to say,', 'a outra parte, que prefere não dizer quem é,'),
  own: x('own use', 'uso próprio'),
  shall: x('shall', 'deverá'),
  and: x(' and ', ' e '),
}
/** {word} is a loose one. */
export const ASKED = x('Between the undersigned and {who}: the undersigned {shall} receive {a} {b}, for their {own} only.', 'Entre quem assina e {who}: quem assina {shall} receber {a} {b}, só para {own}.')
export const OWED = x('In return, the undersigned hands over {price}.', 'Em troca, quem assina entrega {price}.')

/** “Shall”, and everywhere it leads. It took a lawyer forty-one hours. */
export const SHALL: { page: number; hours: number; text: Text; next: Text }[] = [
  { page: 11, hours: 2, text: x('“Shall” means that it will happen, {n} it does not.', '“Deverá” quer dizer que vai acontecer, {n} se não acontecer.'), next: x('unless', 'salvo') },
  { page: 96, hours: 7, text: x('“Unless” allows for exceptions. Only {n} ones are allowed.', '“Salvo” abre exceções. Só valem as {n}.'), next: x('reasonable', 'razoáveis') },
  { page: 214, hours: 14, text: x('“Reasonable” is whatever a person sitting in this chair {n} accept.', '“Razoável” é tudo o que uma pessoa sentada nesta cadeira {n}.'), next: x('would', 'aceitaria') },
  { page: 433, hours: 24, text: x('“Would” is the same as does, for anybody who {n}.', '“Aceitaria” é o mesmo que aceita, para quem {n}.'), next: x('could', 'poderia') },
  { page: 688, hours: 33, text: x('“Could” holds for as long as the person {n}.', '“Poderia” vale enquanto a pessoa {n}.'), next: x('must', 'precisar') },
  { page: 904, hours: 41, text: x('“Must”: see “{n}”.', '“Precisar”: ver “{n}”.'), next: x('shall', 'deverá') },
]

export const SAY = {
  sat: x('There. You are sitting. Now, what is it that you want?', 'Pronto, você se sentou. Agora, o que é que você quer?'),
  asked: x('So that is it. I stop offering, then, and we talk about the price.', 'Então é isso. Eu paro de oferecer, e a gente fala do preço.'),
  exact1: x('Exact. That costs nothing but paper.', 'Exato. Isso só custa papel.'),
  exact2: x('You read before you sign. Another page, then.', 'Você lê antes de assinar. Mais uma página, então.'),
  more: x('More than you had asked for. The price goes up with it.', 'É mais do que você tinha pedido. O preço sobe junto.'),
  moreTop: x('More than you had asked for. You are already paying the most I charge.', 'É mais do que você tinha pedido. Você já está pagando o máximo que eu cobro.'),
  swap: x('Another one, then. It is worth exactly the same.', 'Outro, então. Vale exatamente o mesmo.'),
  stay: x('You turned down two prices and did not get up. So you want it more than you told me.', 'Você recusou dois preços e não se levantou. Então quer mais do que me disse.'),
  who: x('I never talk about myself. We were talking about you.', 'Eu nunca falo de mim. A gente estava falando de você.'),
  own: x('For somebody else, no. Whoever wants it sits here.', 'Para outra pessoa, não. Quem quer se senta aqui.'),
  less: x('Wait. If you want it less, it costs less. Will that do?', 'Espere. Se você quer menos, custa menos. Assim serve?'),
  least: x('For less than that, you do not really want it. And I only sell to people who do.', 'Por menos que isso, você nem quer tanto. E eu só vendo para quem quer.'),
  near: x('Good. Where were we?', 'Que bom. Onde a gente estava?'),
  pen: x('Any mark will do. I will know it is you.', 'Qualquer risco serve. Eu vou saber que é você.'),
  signed: x('Signed. You get what is written, and not one word more.', 'Assinado. Você recebe o que está escrito, e nenhuma palavra a mais.'),
  left: x('I will leave it open at this page. The chair is yours.', 'Vou deixar aberto nesta página. A cadeira é sua.'),
  leftSoon: x('As you like. The chair is yours.', 'Como quiser. A cadeira é sua.'),
  s1: x('“Shall”. Ah. You are one of those.', '“Deverá”. Ah. Você é dessas pessoas.'),
  s2: x('By all means. I have the whole night, and the next one.', 'Com todo o prazer. Eu tenho a noite toda, e a próxima.'),
  s3: x('It has been a long time since I had this much work.', 'Fazia tempo que eu não tinha tanto trabalho.'),
  s4: x('There was a lawyer in that chair once. He asked good questions too.', 'Um advogado já se sentou nessa cadeira. Também perguntava bem.'),
  s5: x('Forty-one hours, he lasted, until he passed out. I still think of him.', 'Ele ficou quarenta e uma horas, até desmaiar. Ainda penso nele.'),
  s6: x('And here we are at “shall” again. Shall I go on?', 'E voltamos ao “deverá”. Quer que eu continue?'),
  again: x('With pleasure. From the top.', 'Com prazer. Do começo.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY

/** The guard, behind the glass. */
export const GUARD = {
  start: x('Observation here. You can get up whenever you like, at any page.', 'Observação aqui. Você pode se levantar quando quiser, em qualquer página.'),
  pull: x('Whatever you pull towards you counts as asked for.', 'O que você puxar para perto conta como pedido.'),
  words: x('The underlined words are still open. Touch one before you sign.', 'As palavras sublinhadas ainda estão abertas. Toque em uma antes de assinar.'),
  price: x('You can argue about the price too. Moving your chair back works, once.', 'O preço também se discute. Afastar a cadeira funciona, uma vez.'),
  day: x('Observation here. That is a whole day in that chair. We are changing shifts.', 'Observação aqui. Já é um dia inteiro nessa cadeira. Vamos trocar o turno.'),
  end: x('Forty-one hours. Please, get up from there.', 'Quarenta e uma horas. Por favor, levante daí.'),
} satisfies Record<string, Text>
export type GuardId = keyof typeof GUARD

export type Face = 'suit' | 'prof' | 'rabbit' | 'lady'
export const FACES: Face[] = ['suit', 'prof', 'rabbit', 'lady']
export const SAW: Record<Face, Text> = {
  suit: x('a man in a red and gold suit', 'um homem de terno vermelho e dourado'),
  prof: x('a law professor with round glasses', 'um professor de direito de óculos redondos'),
  rabbit: x('a large pink rabbit', 'um coelho grande e cor-de-rosa'),
  lady: x('a charming woman in a green dress', 'uma mulher encantadora de vestido verde'),
}

export const T = {
  h: x('The Devil’s Deal', 'O Trato do Diabo'),
  sit: x('Sit down', 'Sentar'),
  chair: x('The straight chair, in front of the desk', 'A cadeira reta, diante da mesa'),
  pull: x('Pull towards you what you want.', 'Puxe para perto o que você quer.'),
  sign: x('Sign', 'Assinar'),
  up: x('Get up', 'Levantar'),
  back: x('Move the chair back', 'Afastar a cadeira'),
  near: x('Pull the chair in again', 'Puxar a cadeira de volta'),
  leave: x('Get up and go', 'Levantar e ir embora'),
  keep: x('Leave it as it is', 'Deixar como está'),
  notyet: x('Not yet', 'Ainda não'),
  cross: x('Sign with an X', 'Assinar com um X'),
  here: x('Draw a mark on the line. Leave your name out of it.', 'Faça um risco na linha. Seu nome não precisa.'),
  page: x('page {n}', 'página {n}'),
  request: x('Back to the request', 'Voltar ao pedido'),
  qWho: x('And who are you?', 'E quem é você?'),
  qOwn: x('It is for a friend', 'É para um amigo'),
  qShall: x('What does “{w}” mean?', 'O que quer dizer “{w}”?'),
  qPrice: x('Not that. Name another price', 'Isso não. Diga outro preço'),
  open: x('still open', 'ainda aberta'),
  sheet: x('The contract', 'O contrato'),
  clock: x('Clock', 'Relógio'),
  envelope: x('Open the red envelope', 'Abrir o envelope vermelho'),
  note: x('Your chair is where you left it.', 'Sua cadeira continua no mesmo lugar.'),
  guard: x('Observation room', 'Sala de observação'),
}

export const REPORT = {
  head: x('SCP-738, observation room', 'SCP-738, sala de observação'),
  time: x('Time in the chair: {t}. The contract reached page {p}.', 'Tempo na cadeira: {t}. O contrato chegou à página {p}.'),
  none: x('Time in the chair: {t}. No contract was drawn up.', 'Tempo na cadeira: {t}. Nenhum contrato foi escrito.'),
  saw: x('The person describes {f} on the throne. The camera shows an empty throne, and the voice on the recording is a different one.', 'A pessoa descreve {f} no trono. Na câmera, o trono está vazio, e a voz da gravação é outra.'),
  snake: x('When asked who it was, it looked like a large snake for a moment.', 'Quando perguntaram quem era, pareceu uma cobra grande por um instante.'),
  paid: x('Handed over: {f}. This report came out of the typewriter like this.', 'Foi entregue em troca: {f}. Este relatório saiu assim da máquina.'),
  left: x('The person got up without signing. The papers went back into the drawers by themselves, and nothing is missing.', 'A pessoa se levantou sem assinar. Os papéis voltaram sozinhos para as gavetas, e não falta nada.'),
  shall: x('The definition of “shall” ended in “shall”.', 'A definição de “deverá” terminou em “deverá”.'),
  env: x('There was a red envelope on the chair. It smells of sulphur.', 'Havia um envelope vermelho na cadeira. Tem cheiro de enxofre.'),
}

export const HERE: [Text, Text, Text] = [
  x('You sit down, ask for something and argue over the contract, word by word. You can sign it or get up.', 'Você se senta, pede uma coisa e discute o contrato, palavra por palavra. Pode assinar ou se levantar.'),
  x('Touch an underlined word to argue about it. Asking for precision costs pages. Asking for more raises the price.', 'Toque numa palavra sublinhada para discutir. Pedir precisão custa páginas. Pedir mais aumenta o preço.'),
  x('With the keyboard: Tab goes from word to word, Enter chooses, Esc leaves a word as it is.', 'No teclado: Tab passa de palavra em palavra, Enter escolhe, Esc deixa a palavra como está.'),
]
export const ABOUT: Text[] = [
  x('A desk, a straight chair and a throne on an office base, in mahogany, brass and royal purple velvet. When somebody sits in the straight chair, the throne moves, papers and a quill come out of the drawers, and a voice begins to make offers.', 'Uma mesa, uma cadeira reta e um trono de escritório, em mogno, latão e veludo roxo. Quando alguém se senta na cadeira reta, o trono se mexe, papéis e uma pena saem das gavetas, e uma voz começa a fazer ofertas.'),
  x('Once the person asks for something, the voice stops tempting and names a price. The price can be exchanged for another of equal value. It is meant to hurt as much as the thing is wanted. The deal then delivers exactly what was written.', 'Quando a pessoa pede alguma coisa, a voz para de tentar e diz o preço. Ele pode ser trocado por outro de igual valor, e é feito para doer tanto quanto a pessoa quer aquilo. O trato então cumpre exatamente o que foi escrito.'),
  x('Each person describes somebody different on the throne. A Foundation lawyer negotiated for about 41 hours, until he passed out from exhaustion. The draft ran past 900 pages, and they were arguing over the word “shall”. He came away with an invitation to return.', 'Cada pessoa descreve alguém diferente no trono. Um advogado da Fundação negociou por cerca de 41 horas, até desmaiar de cansaço. O rascunho passava de 900 páginas, e os dois discutiam a palavra “shall” (deverá). Saiu de lá com um convite para voltar.'),
]
export const CONTAIN: Text[] = [
  x('Each of the three pieces is kept in its own sealed room, under guard and on camera. Machines bring them together for a test and take them apart afterwards.', 'Cada uma das três peças fica na própria sala lacrada, com guarda e câmera. Máquinas juntam as três para um teste e separam depois.'),
  x('By the rules, only selected prisoners go in, for supervised tests, and one engineer when the machines break. After the voice began to make offers to the researchers running them, a member of the O5 Council recommended an end to all testing.', 'Pelas regras, só entram prisioneiros escolhidos, para testes acompanhados, e um engenheiro quando as máquinas quebram. Depois que a voz passou a fazer ofertas aos próprios pesquisadores, um membro do Conselho O5 recomendou encerrar todos os testes.'),
]
export const OURS = x('An SCPVerse creation: the three wishes, these prices, the wording of the contract, the woman’s green dress, the professor’s glasses and the guard behind the glass. The furniture, the equal prices, the literal deals, the lawyer’s 41 hours, the snake and the red envelope are in the file.', 'Criação do SCPVerse: os três pedidos, estes preços, o texto do contrato, o vestido verde da mulher, os óculos do professor e a guarda atrás do vidro. Os móveis, os preços de igual valor, os tratos ao pé da letra, as 41 horas do advogado, a cobra e o envelope vermelho estão na ficha.')
export const WARN = x('The original has deaths, cruelty to prisoners and insults about disability.', 'O original tem mortes, crueldade com prisioneiros e ofensas sobre deficiência.')
