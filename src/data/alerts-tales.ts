// P14. Four small stories told across alerts, over several visits. All of it is SCPVerse fiction: no file says any of this.
// Each chapter comes by one of the six kinds of alert and carries a real file along (`bridge` leads to it).
// `c` is what the visitor chose in each chapter so far (-1: nothing was asked, or nobody answered).
import { x, type Kind, type TaleId, type Text } from './alerts'
import { TEAM, type Order } from './alerts-field'

export interface Chapter {
  kind: Kind
  lines: Text[]
  /** the sentence that hands over to the file of the day */
  bridge: Text
  /** fax: who signs it, and how many days from now it is dated */
  from?: Text
  day?: number
  ask?: Text
  you?: [Text, Text]
  back?: [Text, Text]
  order?: Order
  /** cam: what else is in the picture */
  guest?: 'cat' | 'lamp'
  /** call: who is speaking on the line */
  label?: Text
  who?: 'c' | 'd' | 'e' | 'f'
}
type Page = (c: number[]) => Chapter
const pick = (n: number | undefined, a: Text, b: Text) => (n === 1 ? b : a)

const moreira: Page[] = [
  () => ({
    kind: 'call', who: 'c', label: x('Agent Moreira, first day', 'Agente Moreira, primeiro dia'),
    lines: [x('Hello? This is agent Moreira. It is my first day outside and they gave me this number in case I had a question.', 'Alô? Aqui é a agente Moreira. É o meu primeiro dia na rua e me deram este número para o caso de eu ter uma dúvida.'), x('I have a question.', 'Eu tenho uma dúvida.')],
    bridge: x('What I have in front of me is this.', 'O que eu tenho na minha frente é isto.'),
    ask: x('Do I go back to the car or stay five more minutes?', 'Volto para o carro ou fico mais cinco minutos?'),
    you: [x('Stay five more minutes.', 'Fique mais cinco minutos.'), x('Go back to the car.', 'Volte para o carro.')],
    back: [x('Five minutes. I am timing it.', 'Cinco minutos. Estou marcando no relógio.'), x('Thank you. I was hoping somebody would say that.', 'Obrigada. Eu estava torcendo para alguém dizer isso.')],
  }),
  (c) => ({
    kind: 'fax', from: x('Agent Moreira', 'Agente Moreira'),
    lines: [
      pick(c[0], x('I stayed the five minutes. In the fourth one, the neighbour turned on the light and offered me coffee. I accepted.', 'Fiquei os cinco minutos. No quarto, a vizinha acendeu a luz e me ofereceu café. Aceitei.'), x('I went back to the car. The car was facing the other way. I walked home.', 'Voltei para o carro. O carro estava virado para o outro lado. Vim a pé.')),
      x('My first report, attached. The supervisor says there are too many adjectives.', 'Segue o meu primeiro relatório. A supervisão disse que tem adjetivo demais.'),
      x('Does whoever answers in that room have a name?', 'Quem atende nessa sala tem nome?'),
    ],
    bridge: x('Report no. 1 is about', 'O relatório nº 1 é sobre'),
  }),
  (c) => ({
    kind: 'team', lines: [], bridge: x('The job that day was', 'O trabalho do dia era'),
    order: { team: 'e6', alone: 2,
      say: pick(c[0], x('We are one person short. Moreira, the one who stays, has put her hand up. Do we take her?', 'Falta uma pessoa na equipe. A Moreira, a que fica, levantou a mão. A gente leva?'), x('We are one person short. Moreira, the one with the car, has put her hand up. Do we take her?', 'Falta uma pessoa na equipe. A Moreira, a do carro, levantou a mão. A gente leva?')),
      opts: [
        { do: x('Take Moreira', 'Levem a Moreira'), res: x('She went in the back of the van, taking notes. The others have already asked her to slow down.', 'Foi no banco de trás da van, anotando tudo. O pessoal já pediu para ela ir mais devagar.'), tone: 'in' },
        { do: x('Today she rests', 'Hoje ela descansa'), res: x('She stayed. She watched the van leave from the window, and went back to her desk to read old files.', 'Ela ficou. Olhou a van sair pela janela e voltou para a mesa, para ler ficha antiga.'), tone: 'log' },
        { do: x('Ask her', 'Perguntem para ela'), res: x('Nobody had asked her anything until today. She thought about it for a minute and got into the van.', 'Até hoje ninguém tinha perguntado nada para ela. Pensou um minuto e entrou na van.'), tone: 'in' },
      ] },
  }),
  (c) => ({
    kind: 'call', who: 'c', label: x('Agent Moreira', 'Agente Moreira'),
    lines: [
      c[2] === 1 ? x('It is Moreira. I spent the afternoon with the old files and found one that nobody had closed.', 'É a Moreira. Passei a tarde com as fichas antigas e achei uma que ninguém tinha fechado.') : x('It is Moreira. We are back, all five of us. There were four of us going in, but they said that is normal.', 'É a Moreira. Voltamos, nós cinco. Fomos em quatro, mas me disseram que isso é normal.'),
      x('I do not whisper any more. I have noticed that they hear you anyway.', 'Eu não falo mais baixinho. Reparei que eles escutam do mesmo jeito.'),
    ],
    bridge: x('I need to write down one last thing.', 'Preciso anotar uma última coisa.'),
    ask: x('In the report, whose idea was it? Mine or yours?', 'No relatório, a ideia foi minha ou sua?'),
    you: [x('Yours.', 'Sua.'), x('Put my name on it.', 'Ponha o meu nome.')],
    back: [x('I am going to frame this page.', 'Vou emoldurar esta folha.'), x('I will put “the control room”. It is the only name I have for you.', 'Vou pôr “a sala de operações”. É o único nome que eu tenho para você.')],
  }),
  (c) => ({
    kind: 'fax', from: x('Moreira, field training', 'Moreira, treinamento de campo'),
    lines: [
      x('From Monday on I am the one who answers the phone for the new people.', 'A partir de segunda, quem atende o telefone dos novatos sou eu.'),
      x('There is one starting now. He asked what to do and I told him what you told me on my first day:', 'Tem um começando agora. Ele perguntou o que fazer, e eu disse o que você me disse no primeiro dia:'),
      pick(c[0], x('“Stay five more minutes.”', '“Fique mais cinco minutos.”'), x('“Go back to the car.”', '“Volte para o carro.”')),
      pick(c[3], x('The framed page is on my wall. Thank you for picking up.', 'A folha emoldurada está na minha parede. Obrigada por atender.'), x('The control room is thanked on page one. Thank you for picking up.', 'A sala de operações está nos agradecimentos, na página um. Obrigada por atender.')),
    ],
    bridge: x('His first case is', 'O primeiro caso dele é'),
  }),
  // after the end: she is the one waiting by the phone now
  (c) => ({
    kind: 'call', who: 'c', label: x('Moreira, field training', 'Moreira, treinamento de campo'),
    lines: [
      x('It is Moreira. I have been on the phone for a week, and nobody told me how quiet it gets between one call and the next.', 'É a Moreira. Faz uma semana que eu atendo o telefone, e ninguém me avisou do silêncio entre uma ligação e outra.'),
      pick(c[0], x('The new one stayed his five minutes. A neighbour gave him coffee. I looked up the street, and nobody lives there.', 'O novato ficou os cinco minutos. Uma vizinha deu café para ele. Fui olhar o endereço, e naquela rua não mora ninguém.'), x('The new one went back to the car, and the car was facing the other way. I told him to walk home. It worked for me.', 'O novato voltou para o carro, e o carro estava virado para o outro lado. Falei para ele vir a pé. Comigo deu certo.')),
    ],
    bridge: x('This is what he had in front of him.', 'Era isto que ele tinha na frente.'),
    ask: x('When it was me calling, were you ever afraid for me?', 'Quando era eu que ligava, você ficava com medo por mim?'),
    you: [x('Every time.', 'Toda vez.'), x('You always called back.', 'Você sempre ligava de novo.')],
    back: [x('I thought so. Tonight it was my turn. I think that is the job.', 'Eu imaginava. Hoje foi a minha vez. Acho que o trabalho é esse.'), x('Then he will too. I am leaving the lamp on.', 'Então ele também vai ligar. Vou deixar o abajur aceso.')],
  }),
]

const tomorrow: Page[] = [
  () => ({
    kind: 'fax', from: x('Operations room. This one', 'Sala de operações. Esta aqui'), day: 1,
    lines: [x('If you are reading this, the machine still works.', 'Se você está lendo isto, a máquina ainda funciona.'), x('Do not move the chair. Signed: you.', 'Não tire a cadeira do lugar. Assinado: você.')],
    bridge: x('File on the desk at that hour:', 'Ficha em cima da mesa nessa hora:'),
    ask: x('There is room to answer on the back.', 'Dá para responder no verso.'),
    you: [x('Who are you?', 'Quem é você?'), x('The chair stays where it is.', 'A cadeira fica onde está.')],
    back: [x('The paper went in and the machine took a while to swallow it.', 'O papel entrou, e a máquina demorou para engolir.'), x('The paper went in at once. The machine seems pleased.', 'O papel entrou na hora. A máquina parece satisfeita.')],
  }),
  () => ({
    kind: 'silence',
    lines: [x('It is ringing. A phone rings here too, in this room.', 'Está chamando. Aqui nesta sala também tem um telefone tocando.'), x('“Operations room, good evening.” It is your line.', '“Sala de operações, boa noite.” É a sua linha.'), x('“You again? The fax has not come yet. Wait your turn.”', '“Você de novo? O fax ainda não chegou. Espere a sua vez.”')],
    bridge: x('Before hanging up, the voice read out the file on the desk.', 'Antes de desligar, a voz leu a ficha que estava na mesa.'),
  }),
  (c) => ({
    kind: 'fax', from: x('Operations room. This one', 'Sala de operações. Esta aqui'), day: 2,
    lines: [
      pick(c[0], x('You asked who I am. I asked the same thing yesterday, and the answer I got was this page.', 'Você perguntou quem eu sou. Eu perguntei a mesma coisa ontem, e a resposta que chegou foi esta folha.'), x('Thank you for leaving the chair alone. It matters on Thursday.', 'Obrigado por não mexer na cadeira. Ela faz diferença na quinta.')),
      x('We are short of one word. Somebody will ask you for it on the phone.', 'Está faltando uma palavra. Alguém vai pedir por telefone.'),
    ],
    bridge: x('File on the desk at that hour:', 'Ficha em cima da mesa nessa hora:'),
  }),
  () => ({
    kind: 'call', who: 'd', label: x('Extension 01, this room', 'Ramal 01, esta sala'),
    lines: [x('Do not be alarmed by the voice. It gets like this after a few shifts.', 'Não estranhe a voz. Ela fica assim depois de uns turnos.'), x('In a while a fax goes out from here, and it needs a word from you. The first one that comes to mind.', 'Daqui a pouco sai um fax daqui, e ele precisa de uma palavra sua. A primeira que vier à cabeça.')],
    bridge: x('While you think, this is what is on the desk.', 'Enquanto você pensa, é isto que está na mesa.'),
    ask: x('What is the word?', 'Qual é a palavra?'),
    you: [x('Coffee.', 'Café.'), x('Rain.', 'Chuva.')],
    back: [x('Coffee. That is what I said too.', 'Café. Foi o que eu disse também.'), x('Rain. That is what I said too.', 'Chuva. Foi o que eu disse também.')],
  }),
  (c) => ({
    kind: 'fax', from: x('You', 'Você'), day: 0,
    lines: [pick(c[3], x('COFFEE.', 'CAFÉ.'), x('RAIN.', 'CHUVA.')), x('That is it, the count is right. This page is dated today and it is the last one.', 'Pronto, a conta fechou. Esta folha tem a data de hoje e é a última.'), x('Now you can move the chair.', 'Agora pode mexer na cadeira.')],
    bridge: x('File on your desk right now:', 'Ficha em cima da sua mesa agora:'),
  }),
]

const light: Page[] = [
  () => ({
    kind: 'fax', from: x('Map room', 'Cartografia'),
    lines: [x('We counted the globe twice. There are 39 facilities and 40 lights.', 'Contamos o globo duas vezes. São 39 instalações e 40 luzes.'), x('The extra one is small and bluish. It does not appear in any drawer. Did somebody up there turn it on?', 'A que sobra é pequena, meio azulada. Não está em gaveta nenhuma. Alguém aí em cima acendeu?')],
    bridge: x('The night it showed up, the open file was', 'Na noite em que ela apareceu, a ficha aberta era'),
    ask: x('They want an answer on the same page.', 'Eles querem a resposta na mesma folha.'),
    you: [x('Leave it on.', 'Deixem acesa.'), x('Turn it off.', 'Apaguem.')],
    back: [x('Left on. It blinked once, as if it had heard.', 'Ficou acesa. Piscou uma vez, como se tivesse ouvido.'), x('We turned it off. It came back on, two degrees further east.', 'Apagamos. Acendeu de novo, dois graus mais para o leste.')],
  }),
  () => ({
    kind: 'cam', guest: 'lamp',
    lines: [x('The nearest camera shows a lamp post in the middle of nothing. There is no road there.', 'A câmera mais próxima mostra um poste no meio do nada. Ali não tem estrada.')],
    bridge: x('The same camera was used for', 'A mesma câmera foi usada para'),
  }),
  (c) => ({
    kind: 'team', lines: [], bridge: x('On the way back they passed by', 'Na volta, eles passaram por'),
    order: { team: 'e6', alone: 2,
      say: pick(c[0], x('We are under the extra light. It leans over when you talk to it. What do we do?', 'Estamos embaixo da luz que sobra. Ela se inclina quando a gente fala. O que a gente faz?'), x('We are under the light you wanted off. It is not angry. What do we do?', 'Estamos embaixo da luz que você mandou apagar. Ela não ficou brava. O que a gente faz?')),
      opts: [
        { do: x('Give it a name: Firefly', 'Deem um nome: Vaga-lume'), res: x('We said the name and it lit up the whole field. Firefly it is.', 'Dissemos o nome e ela iluminou o campo inteiro. Ficou Vaga-lume.'), tone: 'star' },
        { do: x('Put it in a box', 'Ponham numa caixa'), res: x('It went in without a fuss. The box now glows, and it is following us.', 'Entrou sem reclamar. Agora a caixa brilha, e vem atrás da gente.'), tone: 'star' },
        { do: x('Sit beside it for a while', 'Sentem ao lado um pouco'), res: x('We stayed until four. Nobody said much. It dimmed so we could sleep.', 'Ficamos até as quatro. Ninguém falou muito. Ela baixou para a gente dormir.'), tone: 'star' },
      ] },
  }),
  (c) => ({
    kind: 'silence',
    lines: [x('Nothing. The generator is out.', 'Nada. O gerador caiu.'), x('There is a light in the yard. It is not one of theirs.', 'Tem uma luz no pátio. Não é de lá.'), c[2] === 0 ? x('Firefly went in through the machine-room window.', 'O Vaga-lume entrou pela janela da casa de máquinas.') : x('The light went in through the machine-room window.', 'A luz entrou pela janela da casa de máquinas.')],
    bridge: x('With the power back, the first file on their screen was', 'Quando a energia voltou, a primeira ficha na tela deles era'),
  }),
  (c) => ({
    kind: 'call', who: 'e', label: x('Map room', 'Cartografia'),
    lines: [c[2] === 0 ? x('Firefly has stopped walking. It chose a place and it stays there now.', 'O Vaga-lume parou de andar. Escolheu um lugar e agora fica ali.') : x('The extra light has stopped walking. It chose a place and it stays there now.', 'A luz que sobrava parou de andar. Escolheu um lugar e agora fica ali.'), x('I am holding the pen over the map. I need to know what to write.', 'Estou com a caneta em cima do mapa. Preciso saber o que escrever.')],
    bridge: x('The nearest file to it is this one.', 'A ficha mais próxima da luz é esta.'),
    ask: x('Do I put it down as a facility or as a visitor?', 'Registro como instalação ou como visita?'),
    you: [x('As a facility.', 'Como instalação.'), x('As a visitor.', 'Como visita.')],
    back: [x('Forty facilities, then. I will send it a chair and a phone.', 'Quarenta instalações, então. Vou mandar uma cadeira e um telefone.'), x('A visitor. I will leave the door open.', 'Visita, então. Vou deixar a porta aberta.')],
  }),
]

const cat: Page[] = [
  () => ({ kind: 'cam', guest: 'cat', lines: [x('A cat has just walked across the picture. It is not on any list.', 'Um gato acabou de atravessar a imagem. Ele não está em lista nenhuma.')], bridge: x('The camera belongs to', 'A câmera é de') }),
  () => ({
    kind: 'fax', from: x('Records, complaints desk', 'Arquivo, setor de reclamações'),
    lines: [x('SITE-184, 3:10: cat in the shipyard. It ate the captain’s sandwich.', 'SITE-184, 3h10: gato no estaleiro. Comeu o sanduíche do capitão.'), x('SITE-84, 3:12: same cat, in the middle of the desert. Dry paws.', 'SITE-84, 3h12: mesmo gato, no meio do deserto. Patas secas.'), x('SITE-43, 3:15: a kilometre underground. It got out of the lift, alone.', 'SITE-43, 3h15: um quilômetro embaixo da terra. Saiu do elevador, sozinho.')],
    bridge: x('In every photo it is sitting on the same file:', 'Em todas as fotos ele está sentado na mesma ficha:'),
  }),
  () => ({
    kind: 'team', lines: [], bridge: x('It was asleep on top of', 'Ele estava dormindo em cima de'),
    order: { team: 'p1', alone: 2, say: x('We have found the cat. It is in the canteen, on top of the only microwave. Eleven of us. What do we do?', 'Achamos o gato. Está no refeitório, em cima do único micro-ondas. Somos onze. O que a gente faz?'),
      opts: [
        { do: x('Give it something to eat', 'Deem comida para ele'), res: x('It ate the tuna of eleven people and slept on the sergeant’s helmet.', 'Comeu o atum de onze pessoas e dormiu no capacete do sargento.'), tone: 'in' },
        { do: x('Give it a badge', 'Façam um crachá para ele'), res: x('It has a badge now. Level 5. The machine printed that by itself.', 'Agora ele tem crachá. Nível 5. A máquina imprimiu isso sozinha.'), tone: 'in' },
        { do: x('Pretend you saw nothing', 'Finjam que não viram'), res: x('Eleven people looked at the ceiling for a quarter of an hour. The cat looked too.', 'Onze pessoas olharam para o teto por quinze minutos. O gato olhou também.'), tone: 'log' },
      ] },
  }),
  (c) => ({
    kind: 'call', who: 'f', label: x('Night guard', 'Guarda da noite'),
    lines: [x('It is only to let you know that the cat went out of here a minute ago. All the doors were locked.', 'É só para avisar que o gato saiu daqui faz um minuto. As portas estavam todas trancadas.'), c[2] === 0 ? x('It took the bowl with it. I think it is moving house.', 'Levou a tigela junto. Acho que é mudança.') : c[2] === 1 ? x('It showed the badge at the gate. I let it through, what could I do?', 'Mostrou o crachá na portaria. Eu deixei passar, o que eu ia fazer?') : x('I pretended I saw nothing, as ordered.', 'Fingi que não vi, como mandaram.')],
    bridge: x('It left me this file, a bit chewed.', 'Deixou esta ficha comigo, meio mordida.'),
    ask: x('Is there anything warm up there, where it can sleep?', 'Tem alguma coisa quente aí em cima, para ele dormir?'),
    you: [x('The machines are warm.', 'As máquinas são quentes.'), x('It is already here.', 'Ele já está aqui.')],
    back: [x('Then you have a cat. Good luck.', 'Então você tem um gato. Boa sorte.'), x('Of course it is. Good night to you both.', 'Claro que está. Boa noite para vocês dois.')],
  }),
  // after the end: the cat already sleeps in this room (the monitor shows it from chapter four on)
  (c) => ({
    kind: 'fax', from: x('Records, complaints desk', 'Arquivo, setor de reclamações'),
    lines: [
      x('Since the cat moved in with you, we have not had a single complaint. We checked twice.', 'Desde que o gato foi morar com você, não chegou nenhuma reclamação. Conferimos duas vezes.'),
      x('SITE-184 would like to know if it is eating well. The captain sent a sandwich. It should be in your tray.', 'O SITE-184 quer saber se ele está comendo direito. O capitão mandou um sanduíche. Deve estar na sua bandeja.'),
      c[2] === 0 ? x('The canteen wants its bowl back. We told them to talk to the cat.', 'O refeitório quer a tigela de volta. Falamos para tratarem com o gato.') : c[2] === 1 ? x('Last night its badge opened a door that we do not have.', 'Ontem à noite, o crachá dele abriu uma porta que nós não temos.') : x('The eleven still say they never saw a cat. Their report arrived covered in fur.', 'Os onze continuam dizendo que nunca viram gato nenhum. O relatório deles chegou cheio de pelo.'),
    ],
    bridge: x('The last complaint was a paw print, on this file:', 'A última reclamação foi uma marca de pata, nesta ficha:'),
    ask: x('To close the case we need one more line. Who looks after the cat?', 'Para encerrar o caso, falta uma linha. Quem cuida do gato?'),
    you: [x('I do.', 'Eu.'), x('Nobody. It comes and goes.', 'Ninguém. Ele vai e volta.')],
    back: [x('Written down. The cat signed below, with the whole paw.', 'Anotado. O gato assinou embaixo, com a pata inteira.'), x('We wrote “nobody”. The cat sat on the form until we crossed it out.', 'Escrevemos “ninguém”. O gato ficou sentado no formulário até a gente riscar.')],
  }),
]

export const TALE: Record<TaleId, { name: Text; pages: Page[] }> = {
  moreira: { name: x('Agent Moreira', 'Agente Moreira'), pages: moreira },
  tomorrow: { name: x('Tomorrow’s fax', 'O fax de amanhã'), pages: tomorrow },
  light: { name: x('The extra light', 'A luz que sobra'), pages: light },
  cat: { name: x('The cat', 'O gato'), pages: cat },
}
/** Where the extra light stands after each chapter. Our own pins. */
export const LIGHT_AT: [number, number][] = [[4.5, -31], [9, -18], [17, -4], [24, 8], [31, 18]]
/** Names of the teams used above, so nobody has to guess the id. */
export const teamOf = (o: Order) => TEAM[o.team]
