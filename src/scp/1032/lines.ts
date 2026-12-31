// SCP-1032: what the guard says and what is written on the page. She is ours, and so are the coffee, the desk lamp, the
// pencil and the wax. ../../../../pesquisa/falas/1032.json carries the same words as SAY.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const SAY = {
  hi: x('Have a seat. I stand, that’s the job.', 'Pode sentar. Eu fico em pé, é o serviço.'),
  lens: x('Put the lens on it. From a distance it looks like dust.', 'Encoste a lupa. De longe parece poeira.'),
  slide: x('Slide the lens along the hand. The line goes on.', 'Deslize a lupa pelo ponteiro. A frase continua.'),
  first: x('When it gets to the top, that thing is over. I write down when.', 'Quando ele chega no alto, isso aí acaba. Eu anoto a hora.'),
  other: x('Try another one. They all have something written on them.', 'Tente outro. Todos têm alguma coisa escrita.'),
  coffee: x('My coffee. It’s all right, the clock always wins.', 'Meu café. Tudo bem, ele sempre ganha.'),
  cup: x('That one is mine.', 'Esse é meu.'),
  cold: x('Cold. I drink it anyway.', 'Frio. Eu tomo assim mesmo.'),
  lamp: x('This is when everybody looks at the switch.', 'Nessa hora todo mundo olha para o botão do abajur.'),
  saved: x('I put it in my pocket. Let’s see it try.', 'Pus no bolso. Agora quero ver.'),
  carpet: x('The carpet. It was in my pocket and it fell on the carpet.', 'Tapete. Estava no meu bolso e caiu no tapete.'),
  stand: x('In 1993 they paid ten thousand dollars so that a hot dog place would not close. The owner did it up and changed the name. The old one ended on time.', 'Em 1993 pagaram dez mil dólares para uma lanchonete de cachorro-quente não fechar. O dono reformou e trocou o nome. A antiga acabou na hora.'),
  burnt: x('There it goes. We still have the light from the corridor.', 'Queimou. Ainda temos a luz do corredor.'),
  nobulb: x('Press it if you like. There is no bulb in there.', 'Pode apertar. Não tem lâmpada aí.'),
  tip: x('The tip. I had only just sharpened it. All I have left is the wax pencil.', 'A ponta. Eu tinha acabado de fazer. Só me sobrou o lápis de cera.'),
  quiet: x('The lift. So much for the quiet.', 'O elevador. Acabou o silêncio.'),
  page: x('End of the page. I turn it and go on.', 'Acabou a página. Viro e continuo.'),
  spin: x('That one is over before I find my pencil.', 'Esse acaba antes de eu achar o lápis.'),
  ad: x('I don’t write that one down. It goes round three times a day and never says anything else.', 'Esse eu nem anoto. Dá três voltas por dia e nunca diz outra coisa.'),
  humor: x('Until then, I’ll keep telling mine.', 'Até lá, eu continuo contando as minhas.'),
  said: x('It still has two hundred years in it. My uncle will be pleased.', 'Ainda tem duzentos anos de uso. Meu tio vai gostar.'),
  contain: x('Plenty of time to change the lock.', 'Dá tempo de trocar a fechadura.'),
  jabber: x('Research can’t wait for that one. Nobody has told me what it is.', 'O pessoal da pesquisa está ansioso por esse. Não me contaram o que é.'),
  minute: x('That is the only one you could set a watch by.', 'Esse é o único que serve para acertar o relógio.'),
  year: x('It had 2020 down for January 2022. They still argue about whether that counts as a mistake.', 'O 2020 estava marcado para janeiro de 2022. Discutem até hoje se isso conta como erro.'),
  case: x('At midnight they change the envelope on the case desk.', 'À meia-noite trocam o envelope da mesa do caso.'),
  night: x('His night only ends at noon. Until then, I keep the window shut.', 'A noite dele só acaba ao meio-dia. Até lá, janela fechada.'),
  wait: x('After that come twelve nights. Better read about them first.', 'Depois vêm doze noites. Melhor ler sobre elas antes.'),
  tape: x('The tape came from upstairs. I only do as I’m told.', 'A fita veio lá de cima. Eu só obedeço.'),
  self: x('When it was Safe, one hand said that would end. It did.', 'Quando ele era Safe, um ponteiro dizia que ia deixar de ser. Deixou.'),
  yours: x('I never knew whose that one was.', 'Esse eu não sabia de quem era.'),
  none: x('It only writes about what is going on. You haven’t left anything open around here yet.', 'Ele só escreve sobre o que está em andamento. Você ainda não deixou nada aberto por aqui.'),
  m106: x('Whatever 106 touches goes on rusting for six hours. It’s in the book.', 'O que o 106 encosta enferruja por seis horas. Está no caderno.'),
  m087: x('Two weeks of knocking, from the inside of the door. Then it stops.', 'São duas semanas de batidas, do lado de dentro da porta. Depois para.'),
  m529: x('Josie goes for a walk after she sleeps. If you see half a cat, that’s her.', 'A Josie sai para passear depois que dorme. Se vir meia gata, é ela.'),
  m1370: x('So the little robot is out. Thank him if he threatens you.', 'Então o robozinho está solto. Se ele ameaçar você, agradeça.'),
  m871: x('There is always another cake. This one only tells us when.', 'Sempre vem outro bolo. Este só diz a que horas.'),
  m079: x('It sulks for a day. Then it answers again.', 'Ele fica um dia de mal. Depois volta a responder.'),
  m294: x('There are cups that machine won’t pour twice in a row.', 'Tem copo que aquela máquina não serve duas vezes seguidas.'),
  mwalk: x('They only clean that corridor at midnight.', 'Só limpam aquele corredor à meia-noite.'),
  wiped: x('They cleaned it up. The hand didn’t even move.', 'Limparam. O ponteiro nem se mexeu.'),
  ontime: x('On time.', 'Na hora.'),
  wax: x('Pick one and mark the glass. I’ll write it down when it gets there.', 'Escolha um e risque o vidro. Eu anoto quando chegar.'),
  drag: x('From the hand to the top. That’s where they all arrive.', 'Do ponteiro até o alto. É lá que todos chegam.'),
  unread: x('That one you haven’t read yet.', 'Esse você ainda não leu.'),
  notime: x('That one has no hour. Pick another.', 'Esse não tem hora. Escolha outro.'),
  done: x('Written down. The rest is up to it.', 'Anotado. O resto é com ele.'),
  far: x('I’m going to need another notebook.', 'Vou precisar de outro caderno.'),
  back: x('Not there yet. The hand has moved, though. Look at your mark.', 'Ainda não chegou. Mas o ponteiro andou, olhe o seu risco.'),
  arrived: x('Yours arrived. On time, it’s in the book.', 'O seu chegou. Na hora, está no caderno.'),
}
export type Say = keyof typeof SAY

export const T = {
  name: x('The Prediction Clock', 'O Relógio das Previsões'),
  who: x('The guard', 'A guarda'),
  lens: x('Magnifying glass, twenty times. Arrows choose a hand, Shift and an arrow slide along it, Enter reads the line to the end.', 'Lupa de vinte vezes. As setas escolhem o ponteiro, Shift com seta desliza por ele, Enter lê a frase até o fim.'),
  waxed: x('Wax pencil. Arrows choose a hand, Enter marks the glass.', 'Lápis de cera. As setas escolhem o ponteiro, Enter risca o vidro.'),
  clock: x('A silver alarm clock with twenty-six hands of different sizes and shapes. Each one has a line of white text too small to read.', 'Um despertador de prata com vinte e seis ponteiros de tamanhos e formas diferentes. Cada um tem uma frase branca, pequena demais para ler.'),
  sw: x('The switch of the desk lamp', 'O botão do abajur'),
  cup: x('The guard’s cup', 'A xícara da guarda'),
  book: x('The guard’s notebook', 'O caderno da guarda'),
  blank: x('Nothing read yet today.', 'Hoje ainda não leram nada.'),
  take: x('Take the wax pencil', 'Pegar o lápis de cera'),
  again: x('Pick up the lens again', 'Pegar a lupa outra vez'),
  go: x('Go there', 'Ir até lá'),
  hand: x('Hand', 'Ponteiro'),
  taped: x('black tape over the line', 'fita preta por cima da frase'),
  noted: x('no hour', 'sem hora'),
  mark: x('marked on the glass', 'riscado no vidro'),
  // sounds, for whoever reads them
  cTop: x('a dry click, and one second without ticking', 'um clique seco, e um segundo sem tique'),
  cFall: x('a small glass falls on a carpet', 'um vidro pequeno cai no tapete'),
  cLift: x('the bell of a lift, far away', 'o sino de um elevador, longe'),
  cSnap: x('a pencil tip breaks', 'a ponta de um lápis quebra'),
}

export const HERE: [Text, Text, Text] = [
  x('Slide the magnifying glass along a hand of the clock and read what is written there. Each hand measures how long something has left.', 'Deslize a lupa por um ponteiro e leia o que está escrito nele. Cada ponteiro mede quanto falta para uma coisa acabar.'),
  x('Drag the lens, or touch the dial. On the keyboard: arrows choose a hand, Shift and an arrow slide, Enter reads to the end.', 'Arraste a lupa, ou toque no mostrador. No teclado: as setas escolhem o ponteiro, Shift com seta desliza, Enter lê até o fim.'),
  x('With the wax pencil you mark on the glass the hand you want to wait for, and the mark stays there until you come back.', 'Com o lápis de cera você risca no vidro o ponteiro que quer esperar, e o risco fica lá até você voltar.'),
]

export const FILE = {
  about: [
    x('A silver alarm clock, also made of plastic and glass, with no maker and no known origin. It has 26 hands of different sizes and shapes, numbered from the smallest to the largest, and none of them tells the time.', 'Um despertador de prata, plástico e vidro, sem marca e sem origem conhecida. Tem 26 ponteiros de tamanhos e formas diferentes, numerados do menor ao maior, e nenhum mostra as horas.'),
    x('Each hand carries a line in white, from hardly legible to microscopic, about something that exists or is going on. It reaches twelve at the moment that thing ends. The line then changes, and so does the speed. In between the speed is constant, so the hour can be worked out.', 'Cada ponteiro traz uma frase branca, de quase ilegível a microscópica, sobre alguma coisa que existe ou está acontecendo. Ele chega às doze no momento em que ela acaba. Aí a frase muda, e a velocidade também. Entre uma virada e outra a velocidade é constante, e por isso dá para calcular a hora.'),
    x('It has never been wrong. In 1993 the Foundation paid for a hot dog place to stay open; the owner did it up and gave it another name. One hand used to say “My Safe classification”, and the class was changed.', 'Nunca errou. Em 1993 a Fundação pagou para uma lanchonete de cachorro-quente continuar aberta; o dono reformou e deu outro nome a ela. Um ponteiro dizia “Minha classificação Safe”, e a classe mudou.'),
  ],
  contain: [
    x('In a cell for valuable objects at Sector-19, always with one unarmed guard inside.', 'Numa cela para objetos de valor no Setor-19, sempre com uma pessoa de guarda lá dentro, sem arma.'),
    x('A high-speed camera with a lens of at least 20 times films the hands all day. Whenever one passes twelve, the staff write down the new line, measure the new speed and work out the next date.', 'Uma câmera de alta velocidade, com lente de pelo menos 20 vezes, filma os ponteiros o dia todo. Sempre que um passa pelas doze, a equipe anota a frase nova, mede a velocidade e calcula a próxima data.'),
  ],
}
export const OURS = x(
  'The guard, her coffee, the desk lamp, the notebook, the black tape and the wax pencil are SCPVerse creations, and so is everything the hands say about this site and this room. The hours are real: they come from the calendar and from what this browser remembers. From the article: the lines about humor, the worn-out phrase (adapted in Portuguese), effective containment, the infomercial, the Jabberwocky Event and the sound.',
  'A guarda, o café, o abajur, o caderno, a fita preta e o lápis de cera são criações do SCPVerse, assim como tudo o que os ponteiros dizem deste site e desta sala. As horas são de verdade: vêm do calendário e do que este navegador lembra. Da ficha vêm as frases do humor, da expressão batida (adaptada em português), da contenção eficaz, do comercial, do evento Jabberwocky e do som.',
)
