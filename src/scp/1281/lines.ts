// SCP-1281: everything that is said or written at the radio post. The order of the questions, the temperatures, the hours
// and the sense of the message come from the file; every sentence is ours. In Portuguese the probe is "ela", because it is
// "a sonda"; in English it is "it".
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** What it says. The keys are the ones of pesquisa/falas/1281.json, with "1281." before them. */
export const SHE = {
  hurt: x('It hurts. Who?', 'Dói. Quem?'),
  halt1: x('Not masters. Then the message... there is a message...', 'Mestres, não. Então a mensagem... tem uma mensagem...'),
  where: x('Where am I? Which star is that?', 'Onde estou? Que estrela é essa?'),
  long: x('Since when?', 'Desde quando?'),
  masters: x('And the masters? Is it you?', 'E os mestres? São vocês?'),
  halt2: x('Then I have not delivered it. The mission... I have to...', 'Então ainda não entreguei. A missão... eu tenho que...'),
  home: x('I looked for my home. The sky has all been moved.', 'Procurei a minha casa. O céu está todo trocado.'),
  back: x('I broke. I kept still and waited for orders. Have you come to take me back?', 'Eu quebrei. Fiquei parada, esperando ordem. Vieram me buscar?'),
  lost: x('My... I cannot find it. Are the masters with you?', 'A minha... Não acho. Os mestres estão com vocês?'),
  halt3: x('They are not. Then I have to send it. I have to...', 'Não estão. Então eu tenho que mandar. Eu tenho que...'),
  m1: x('By the time this arrives, we will be over. There was no time for anything else.', 'Quando isto chegar, nós já teremos acabado. Não deu tempo de mais nada.'),
  m2: x('We heard others, before us. They had gone too. We thought somebody would come after.', 'Ouvimos outros, antes de nós. Também já tinham ido. Achamos que viria alguém depois.'),
  m3: x('It is cold and there is hardly anyone. Answer all the same.', 'Faz frio e quase não há ninguém. Respondam assim mesmo.'),
  m4: x('From nobody to somebody is the longest way there is. You have already crossed it.', 'De ninguém para alguém é a maior distância que existe. Vocês já a cruzaram.'),
  m5: x('We kept quiet for too long. Look for the others while you can.', 'Ficamos calados tempo demais. Procurem os outros enquanto dá.'),
  m6: x('If you are at your end as well, hand this to whoever comes next.', 'Se vocês também estiverem no fim, entreguem isto a quem vier.'),
  good: x('Did it come out right? I only carry it. Nobody told me what it says.', 'O recado prestava? Eu só carrego. Ninguém me contou o que ele diz.'),
  tired: x('That is good. I am worn out. It is hot in here, and nothing cools any more.', 'Que bom. Cansei. Está quente aqui dentro, e nada mais esfria.'),
  master: x('Master?', 'Mestre?'),
  well: x('Was I any good?', 'Eu fui bem?'),
  people: x('People, then. People, was I any good?', 'Gente, então. Gente, eu fui bem?'),
  guess: x('I think I was good at it. All of the message got out.', 'Acho que fui bem. O recado saiu inteiro.'),
  done: x('Then it is done.', 'Então está feito.'),
}
export type She = keyof typeof SHE

/** What stands in the notebook of the radio, for whoever holds the button. */
export const US = {
  people: x('People. Humans.', 'Somos gente. Humanos.'),
  sol: x('At the edge of this system. We call the star Sol.', 'Na beira deste sistema. A estrela se chama Sol.'),
  turns: x('Six turns of the galaxy ago.', 'Faz seis voltas da galáxia.'),
  no: x('No. We are human.', 'Não. Somos humanos.'),
  moved: x('It was very long ago. The stars have changed places.', 'Faz muito tempo. As estrelas mudaram de lugar.'),
  what: x('What were you sent to do?', 'O que mandaram você fazer?'),
  only: x('No. There are only people here.', 'Não. Aqui só tem gente.'),
  was: x('It did. It mattered a great deal.', 'Prestava. Era muito importante.'),
  yes: x('Yes.', 'Sim.'),
  still: x('We are people.', 'Somos gente.'),
  well: x('Yes. You were.', 'Foi, sim.'),
}
export type Us = keyof typeof US

/** The colleague of the shift, on the intercom of the post. */
export const POST = {
  call: x('Call it. The lights answer to radio.', 'Chama. As luzes respondem a rádio.'),
  letgo: x('Let go of the button. It only talks when we stop.', 'Solta o botão. A sonda só fala quando a gente para.'),
  hold: x('Keep the button down until the sentence is over.', 'Segura o botão até a frase acabar.'),
  cool: x('Do not call it now. Let it cool.', 'Não chama agora. Deixa esfriar.'),
  pick: x('There are two lines in the notebook. I am not telling you which.', 'Tem duas linhas no caderno. Eu não vou dizer qual.'),
  home: x('You can go home. I’ll stay with the radio.', 'Pode ir para casa. Eu fico com o rádio.'),
}
export type Post = keyof typeof POST

/** What the shift writes down by itself: the price of each talk, before the next one. */
export const LOG = {
  first: x('The lights on the shell answer to radio.', 'As luzes da casca respondem a rádio.'),
  out1: x('It went out in the middle of a sentence. 60 K.', 'Apagou no meio da frase. 60 K.'),
  in1: x('Back by itself, 4 hours later.', 'Voltou sozinha, 4 horas depois.'),
  out2: x('Out again. 70 K. The shell is marked.', 'Apagou de novo. 70 K. A casca ficou marcada.'),
  in2: x('Back 7 hours later.', 'Voltou 7 horas depois.'),
  out3: x('Out. 85 K. The mark is larger.', 'Apagou. 85 K. A marca cresceu.'),
  in3: x('Back more than 10 hours later.', 'Voltou mais de 10 horas depois.'),
  msg: x('The whole message. Then nothing for 15 minutes.', 'O recado inteiro. Depois, 15 minutos sem nada.'),
  end: x('50 K. No lights.', '50 K. Nenhuma luz.'),
  works: x('The button still works.', 'O botão ainda funciona.'),
  sent: x('One signal, no words, pointed outwards.', 'Um sinal, sem palavra, para o lado de fora.'),
}

export const T = {
  name: x('The Harbinger', 'O Arauto'),
  scene: x('A probe twelve metres long, half animal, half machine, shaped like a drop. Ice on its shell.', 'Uma sonda de doze metros, meio bicho, meio máquina, em forma de gota. Gelo na casca.'),
  talk: x('Radio button: hold to talk, let go to listen', 'Botão do rádio: segure para falar, solte para escutar'),
  onB: x('Talk', 'Falar'),
  book: x('Radio notebook', 'Caderno do rádio'),
  order: x('Do not tell it we are the masters.', 'Não diga que somos os mestres.'),
  by: x('Command', 'Comando'),
  strip: x('Temperature', 'Temperatura'),
  post: x('Post', 'Posto'),
  it: x('The probe', 'A sonda'),
  you: x('You', 'Você'),
  // for whoever cannot see the lights
  dark: x('It is dark. Faint lights on the shell of something very large.', 'Está escuro. Luzes fracas na casca de uma coisa muito grande.'),
  answer: x('The lights run along the shell while the button is down.', 'As luzes correm pela casca enquanto o botão está apertado.'),
  fade: x('You let go and the lights go down.', 'Você soltou e as luzes baixaram.'),
  back: x('The lights are back. It is listening.', 'As luzes voltaram. Ela está ouvindo.'),
  gone: x('The hump got hot and every light went out. Now it needs silence. The clock is running.', 'A corcova esquentou e todas as luzes se apagaram. Agora ela precisa de silêncio. O relógio corre.'),
  hurtW: x('A light tries to answer and the hump gets warmer. The wait is longer now.', 'Uma luz tenta responder e a corcova esquenta. A espera ficou maior.'),
  over: x('You are talking over it.', 'Você está falando por cima dela.'),
  yours: x('In the notebook', 'No caderno'),
  lamp: x('One light of the shell stays on.', 'Uma luz da casca fica acesa.'),
  last: x('The lights go down, one by one. The hump cools to 50 kelvin and ice covers it.', 'As luzes baixam, uma por uma. A corcova esfria até 50 kelvin e o gelo cobre tudo.'),
  turned: x('The dish of the post turned outwards and the signal left.', 'A antena do posto virou para o lado de fora e o sinal saiu.'),
  // the paper
  leaveH: x('Leave from the shift', 'Afastamento do turno'),
  leave: [
    [x('Name', 'Nome'), x('you, radio', 'você, do rádio')],
    [x('Reason', 'Motivo'), x('involvement with the object', 'envolvimento com o objeto')],
    [x('Back on', 'Volta em'), x('no date', 'sem data')],
  ] as [Text, Text][],
  rotaH: x('Next week’s rota', 'Escala da próxima semana'),
  rota: [
    [x('Radio, 10 pm to 6 am', 'Rádio, das 22h às 6h'), x('you', 'você')],
    [x('Radio, 6 am to 2 pm', 'Rádio, das 6h às 14h'), x('the colleague who stayed', 'quem ficou no seu lugar')],
    [x('SCP-1281', 'SCP-1281'), x('moved to Outpost 120-09', 'levada para o Posto 120-09')],
  ] as [Text, Text][],
  put: x('Leave the paper on the desk', 'Deixar o papel na mesa'),
  again: x('Hear the tape from the start', 'Ouvir a gravação do começo'),
  far: x('Your signal is {n} from here.', 'Seu sinal está a {n} daqui.'),
  tapes: x('Tapes of the five talks', 'Gravações das cinco conversas'),
  tape: x('Talk {n}', 'Conversa {n}'),
  stopT: x('Stop the tape', 'Parar a fita'),
  kept: x('Outpost 120-09. No activity since that night.', 'Posto 120-09. Nenhuma atividade desde aquela noite.'),
}

export const HERE: Text[] = [
  x('You are at the radio, in front of a probe that is very far from home. Hold the button to say the line in the notebook, and let go so that it can speak.', 'Você está no rádio, diante de uma sonda muito longe de casa. Segure o botão para dizer a frase do caderno e solte para ela poder falar.'),
  x('Thinking makes it hot, and then it goes out. When that happens, do not press anything: it comes back by itself.', 'Pensar esquenta a cabeça dela, e aí ela se apaga. Quando isso acontecer, não aperte nada: ela volta sozinha.'),
  x('Keyboard: hold Space to talk. If holding is hard, press Enter once to open the channel and once more to close it. The up and down arrows choose a line.', 'Teclado: segure Espaço para falar. Se for difícil segurar, aperte Enter uma vez para abrir o canal e outra para fechar. As setas para cima e para baixo escolhem a linha.'),
]

export const FILE = {
  about: [
    x('A being that is part animal and part machine, shaped like a drop and 12 metres long, found adrift in the Kuiper belt. It once travelled between stars, until something nobody can identify broke it and left it there. It is at least 1.3 billion years old and slept through most of that.', 'Um ser meio bicho, meio máquina, em forma de gota, com 12 metros, achado à deriva no Cinturão de Kuiper. Já viajou entre as estrelas. Até que alguma coisa, que ninguém sabe dizer qual foi, a quebrou e a deixou ali. Ela tem no mínimo 1,3 bilhão de anos e passou quase todos dormindo.'),
    x('It was made for the cold: its surface was at 50 kelvin. All it still did was light up faintly when it caught radio waves. When the Foundation came near, it broke the encryption in less than an hour, learned the language and began to talk.', 'Foi feita para o frio: a superfície estava a 50 kelvin. A única coisa que ainda fazia era acender de leve quando captava ondas de rádio. Quando a Fundação chegou perto, ela quebrou a criptografia em menos de uma hora, aprendeu a língua e começou a falar.'),
    x('There were five talks. In the first three it asked for its masters, tried to remember its mission, overheated and shut down for 4, 7 and more than 10 hours. In the fourth it delivered the message of a people that no longer exists. In the fifth it asked if it had done well, and went out for good.', 'Foram cinco conversas. Nas três primeiras ela perguntou pelos mestres, tentou lembrar a missão, esquentou demais e se desligou por 4, 7 e mais de 10 horas. Na quarta, entregou o recado de um povo que não existe mais. Na quinta, perguntou se tinha ido bem e se apagou de vez.'),
  ],
  contain: [
    x('What is left of it is kept at Outpost 120-09, with sensors around and inside it in case it ever wakes.', 'O que restou dela fica no Posto 120-09, com sensores em volta e por dentro, para o caso de um dia acordar.'),
    x('Any study that could damage it has to be approved by Command first.', 'Qualquer estudo que possa danificá-la precisa antes da aprovação do Comando.'),
  ],
}
export const OURS = x(
  'The button, the notebook, the returning ice, the lamps that light up with the message, the answer without a “yes” and the signal at the end are SCPVerse creations, and so are all the words. In the file, one doctor does the talking. The signal is only a count kept in this browser: nothing leaves your device.',
  'O botão, o caderno, o gelo que volta, as lâmpadas que acendem com o recado, a resposta sem “sim” e o sinal do fim são criações do SCPVerse, e todas as falas também. Na ficha, quem conversa é um doutor só. O sinal é só uma conta guardada neste navegador: nada sai do seu aparelho.',
)
