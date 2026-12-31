// SCP-3309: everything written on the page. The three files are ours, and so are the people who wrote them. Every way of
// saying the first half of a sentence goes with every way of saying the second half: change one, read all four.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type FileId = 'chair' | 'lamp' | 'post'
/** The file's own words first, then two other ways of saying the same. */
export type Part = [Text, Text, Text]
export interface Lost {
  id: FileId
  /** Six parts, two to a sentence. */
  parts: [Part, Part, Part, Part, Part, Part]
  by: Text
  yes: Text
  /** What Iolanda says over the card, in the end. */
  end: Text
  photo: Text
}

export const LOST: Lost[] = [
  {
    id: 'chair',
    parts: [
      [x('Object is a wooden seating unit', 'O objeto é um assento de madeira'), x('It’s a kitchen chair', 'É uma cadeira de cozinha'), x('It’s an old straw-bottomed chair', 'É uma cadeira de palha bem velha')],
      [x('exhibiting residual heat.', 'que apresenta calor residual.'), x('and it is always warm.', 'e está sempre morna.'), x('and it never quite goes cold.', 'e nunca chega a esfriar.')],
      [x('Data suggest recent occupancy', 'Os dados sugerem ocupação recente'), x('Somebody has just got up from it,', 'Alguém acabou de levantar dela,'), x('It’s the warmth of a person,', 'É calor de gente,')],
      [x('by an unidentified subject.', 'por indivíduo não identificado.'), x('and the room was empty.', 'e a sala estava vazia.'), x('and nobody saw who it was.', 'e não deu para ver quem era.')],
      [x('Sealed in a titanium chamber', 'Foi lacrado em câmara de titânio'), x('They shut it behind three doors', 'Trancaram atrás de três portas'), x('They built a whole vault for it', 'Fizeram um cofre inteiro para ela')],
      [x('given risk of global collapse.', 'ante risco de colapso mundial.'), x('because it scared them.', 'porque ela assustou todo mundo.'), x('and it only warmed your back.', 'e ela só esquentava as costas.')],
    ],
    by: x('Marli, night shift', 'Marli, do plantão da noite'),
    yes: x('You may. I was scared and half asleep when I wrote it. Be kind to the chair.', 'Pode. Escrevi com medo e com sono. Trate bem a cadeira.'),
    end: x('The chair was gone this morning. Put your hand on the card.', 'A cadeira sumiu de manhã. Passe a mão no cartão.'),
    photo: x('Photo of a kitchen chair', 'Foto de uma cadeira de cozinha'),
  },
  {
    id: 'lamp',
    parts: [
      [x('An outdoor lighting fixture', 'Trata-se de luminária externa'), x('It’s a porch light', 'É a luz de uma varanda'), x('It’s the lamp by a front gate', 'É a lâmpada de um portão')],
      [x('with autonomous activation.', 'com acionamento autônomo.'), x('that comes on by itself.', 'que acende sozinha.'), x('that needs nobody at the switch.', 'e não precisa de interruptor.')],
      [x('Onset precedes by ten minutes', 'O evento antecede em dez minutos'), x('It lights up a few minutes early,', 'Ela acende uns minutos antes,'), x('There’s time to put the kettle on,', 'Dá tempo de pôr água no fogo,')],
      [x('the arrival of a resident.', 'a chegada de um morador.'), x('when someone is coming home.', 'quando alguém vem para casa.'), x('and then you hear the key.', 'e logo se ouve a chave.')],
      [x('Demolition of the property', 'Recomenda-se demolir o imóvel'), x('They wanted the house torn down', 'Queriam derrubar a casa'), x('They sent the whole street away', 'Mandaram a rua inteira embora')],
      [x('and the continent is advised.', 'e evacuar o continente.'), x('over one light bulb.', 'por causa de uma lâmpada.'), x('and the light stayed on, waiting.', 'e a luz ficou acesa, esperando.')],
    ],
    by: x('Osmar, on patrol', 'Osmar, da ronda'),
    yes: x('Go ahead. I saw it once, from the car, and could never explain it.', 'Pode. Eu vi uma vez só, do carro, e nunca soube explicar.'),
    end: x('The lamp was gone this morning. Your card stayed lit.', 'A lâmpada sumiu de manhã. O seu cartão ficou aceso.'),
    photo: x('Photo of a lamp over a door', 'Foto de uma lâmpada em cima de uma porta'),
  },
  {
    id: 'post',
    parts: [
      [x('Domestic postal receptacle', 'Receptáculo postal doméstico'), x('It’s a blue letter box', 'É uma caixa de correio azul'), x('It’s a letter box on a dirt road', 'É uma caixa de correio de sítio')],
      [x('holding unattributed mail.', 'com correspondência sem origem.'), x('that fills up with no postman.', 'que enche sem carteiro.'), x('and the letters have no stamp.', 'e as cartas vêm sem selo.')],
      [x('Contents match messages', 'O conteúdo equivale a mensagens'), x('They are what someone meant to say', 'É o que alguém quis contar'), x('They are letters someone imagined', 'São cartas que alguém imaginou')],
      [x('conceived but not executed.', 'concebidas e não executadas.'), x('and never wrote down.', 'e não chegou a escrever.'), x('and left for another day.', 'e deixou para outro dia.')],
      [x('Bury under 12 m of concrete', 'Soterrar sob 12 m de concreto'), x('They poured concrete over it', 'Jogaram concreto em cima'), x('They dug a deep well for it', 'Cavaram um poço só para ela')],
      [x('as a threat to all mankind.', 'por ameaçar toda a humanidade.'), x('before opening one letter.', 'antes de abrir uma carta.'), x('and there was one for them too.', 'e tinha uma carta para eles também.')],
    ],
    by: x('Lina, internal mail', 'Lina, do correio interno'),
    yes: x('Please do. I always felt I had left something out.', 'Claro. Sempre achei que eu tinha deixado alguma coisa de fora.'),
    end: x('The letter box was gone this morning. This came for you.', 'A caixa sumiu de manhã. Isto aqui veio para você.'),
    photo: x('Photo of a letter box on a post', 'Foto de uma caixa de correio num poste'),
  },
]

export const SAY = {
  open: x('This one got a note. By tomorrow the file is blank.', 'Esta ganhou um bilhete. Amanhã a ficha está em branco.'),
  ask: x('The note wants an answer. Ask first, it’s only polite.', 'O bilhete espera resposta. Peça licença, é o certo.'),
  yes: x('There, they said yes. Bring a line down to the card.', 'Pronto, deram licença. Traga uma frase para o cartão.'),
  copy: x('A copy goes when the file goes. Turn the words till they’re yours.', 'Cópia some junto com a ficha. Gire as palavras até ficarem suas.'),
  held: x('That one will stay. Bring the next.', 'Essa fica. Traga a próxima.'),
  scared: x('Whoever wrote that was frightened. Fear uses long words.', 'Quem escreveu isso estava com medo. O medo escreve comprido.'),
  own: x('There’s a line left. Say what the file never said, or just put it away.', 'Sobrou uma linha. Conte o que a ficha não contou, ou só guarde.'),
  hole: x('That part was still in their words, and it went. Turn it, or leave the gap.', 'Esse pedaço ainda estava igual à ficha, e foi junto. Gire, ou deixe o vão.'),
  gap: x('The gap stays too. Somebody will ask what was there.', 'O vão também fica. Um dia vão perguntar o que tinha ali.'),
  echo: x('The words you took from the file went with it. Yours are here.', 'As palavras que eram da ficha foram com ela. As suas estão aqui.'),
  back: x('The sheet is gone. Your card is where you left it.', 'A folha sumiu. O seu cartão está onde você deixou.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY

export const T = {
  name: x('Where we go when we fade', 'Para onde vamos quando sumimos'),
  who: x('Iolanda, at the archive', 'Iolanda, do arquivo'),
  reg: x('Object record no.', 'Registro de objeto nº'),
  by: x('Written by', 'Escrito por'),
  note: x('Would you like to tell this one again? It belongs to somebody. Ask on the line below.', 'Quer contar esta ficha de novo? Ela é de alguém. Peça licença na linha de baixo.'),
  may: x('May I tell it my way?', 'Posso contar do meu jeito?'),
  card: x('In other words', 'Com outras palavras'),
  lay: x('Bring a line here', 'Traga uma frase para cá'),
  bring: x('Bring to the card: {t}', 'Trazer para o cartão: {t}'),
  turn: x('{t} Press to say it another way.', '{t} Aperte para dizer de outro jeito.'),
  same: x('Same words as the file, fading.', 'Igual à ficha, sumindo.'),
  gone: x('A gap where the file’s words were. Press to say it your way.', 'Um vão onde estavam as palavras da ficha. Aperte para dizer do seu jeito.'),
  own: x('What the file left out', 'O que a ficha não contou'),
  keep: x('Put the card away', 'Guardar o cartão'),
  first: x('First told by {n}.', 'Quem contou primeiro: {n}.'),
  next: x('Take another sheet', 'Pegar outra folha'),
  blank: x('A blank sheet', 'Uma folha em branco'),
  fade: x('[ink fading off paper]', '[tinta sumindo do papel]'),
  foryou: x('For you', 'Para você'),
  open: x('Open the letter', 'Abrir a carta'),
  letter: x('I kept meaning to say it. Thank you for telling it.', 'Vivia deixando para depois. Obrigada por ter contado.'),
} satisfies Record<string, Text>

export const HERE: Text[] = [
  x('Tell a fading file in other words, so that something of it stays.', 'Conte com outras palavras uma ficha que está sumindo, para sobrar alguma coisa dela.'),
  x('Drag a line to the card, or tap it. Tap a line on the card, or slide it up or down, to say it another way. On a keyboard: Tab, Enter and the up and down arrows.', 'Arraste uma frase até o cartão, ou toque nela. No cartão, toque no trecho, ou deslize para cima ou para baixo, para dizer de outro jeito. No teclado: Tab, Enter e as setas para cima e para baixo.'),
]
export const ABOUT: Text[] = [
  x('Anomalies in the Foundation’s catalogue disappear for good, whatever they are: things, creatures, places, ideas. A day or a day and a half before, a polite note nobody signed turns up at the end of the file.', 'Anomalias do catálogo da Fundação somem de vez, sejam elas coisas, criaturas, lugares ou ideias. Um dia ou um dia e meio antes, aparece no fim da ficha um bilhete educado, sem assinatura.'),
  x('Then the file goes blank in every archive, backups included. About forty go each month. The likeliest ones have cells far too strong for what is inside, enormous threats only half explained, or careless writing.', 'Depois a ficha some de todos os arquivos, com as cópias de segurança. São umas quarenta por mês. As mais atingidas têm celas fortes demais para o que guardam, ameaças enormes explicadas pela metade ou um texto descuidado.'),
  x('The Foundation learned to spoil files on purpose to be rid of what it feared. Then one of the researchers went missing from every record. One colleague still remembered him.', 'A Fundação aprendeu a estragar fichas de propósito para se livrar do que temia. Depois, um dos pesquisadores sumiu de todos os registros. Um colega ainda se lembrava dele.'),
]
export const CONTAIN: Text[] = [
  x('Every affected file is told again in other words, and that version is kept in the archive.', 'Cada ficha atingida é contada de novo, com outras palavras, e essa versão fica guardada no arquivo.'),
  x('The staff who looked after the anomaly have the memory of it removed and move to other work.', 'A equipe que cuidava da anomalia tem essa lembrança apagada e vai para outro trabalho.'),
]
export const OURS: Text = x(
  'An SCPVerse creation: Iolanda, the card, the answer on the note, and the chair, the lamp and the letter box with the people who wrote about them. We made these three up: no real file or author is shown here. What stays in the card at the end is ours too.',
  'Criação do SCPVerse: a Iolanda, o cartão, a resposta no bilhete, e a cadeira, a lâmpada e a caixa de correio, com as pessoas que escreveram sobre elas. Inventamos as três: nenhuma ficha ou autor real aparece aqui. O que fica no cartão no fim também é nosso.',
)
