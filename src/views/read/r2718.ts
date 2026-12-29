// SCP-2718 to read: the program that hides the file, with the story in its comments, left by Andrews for whoever is drawn next.
// The line numbers in the margin are the list itself: they change places, and the empty place is the file's (r2718-margin.ts).
// That Andrews read it is kept for the last third: nothing before it, and nothing outside it, may give it away. The P.S. is
// set inside that empty place, opened to the full width of the page, so no number ever passes over it. From there on Andrews is
// silent and the file itself speaks: Miriam dictates to a machine that takes nothing back, so a broken sentence stays broken.
// Roger is four sentences and never a scene; the guards have no voice. The file proves nothing, so it is always "he says".
// Neither language may say whether Andrews, or O5-2, is a man or a woman.
import './r2718.css'
import { loop } from '../../audio/samples'
import { reducedMotion } from '../../ui/calm'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { margin, run } from './r2718-margin'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('To whoever is drawn next', 'Para a próxima pessoa sorteada'),
  open: [x('if anyone opens SCP-2718:', 'se alguém abrir o SCP-2718:'), x('close the screen', 'feche a tela')],
  what: x('This file holds what a man said he felt after he died. Nobody can delete it, and whoever reads it may be overcome by dread.', 'Esta ficha guarda o que um homem disse ter sentido depois de morrer. Ninguém consegue apagá-la, e quem lê pode ser tomado pelo pavor.'),
  me: [
    x('Hi. I am Andrews, I write code, and this time the draw landed on me. If you are reading this, it has landed on you.', 'Oi. Meu nome é Andrews, eu programo, e desta vez o sorteio caiu em mim. Se você está lendo isto, caiu em você.'),
    x('This page is the program that hides the file. The pale lines are orders for the computer. It skips the ones that start with two slashes, so that is where I talk to you.', 'Esta página é o programa que esconde a ficha. As linhas claras são ordens para o computador. As que começam com duas barras ele pula, e é nelas que eu falo com você.'),
  ],
  now: x('Close it now and nothing happens to you.', 'Feche agora e nada acontece com você.'),
  late: x('Eighteen seconds have gone by. It is too late to close it. Report that your computer is contaminated, turn off the screen and go and take the drug to forget.', 'Passaram dezoito segundos. Agora é tarde para fechar. Avise que o seu computador está contaminado, desligue a tela e vá tomar o remédio para esquecer.'),
  go: x('Skip to the end of the page', 'Ir para o fim da página'),
  warn: x('The next part is about the fear of dying. If you are grieving, it may be better to stop here.', 'O próximo trecho fala do medo de morrer. Se você está de luto, pode ser melhor parar aqui.'),
  read: x('I read it.', 'Eu li.'),
  ps: [
    x('My head was going to be wiped either way. I do not know why I went on. I could not help it.', 'A minha cabeça ia ser apagada de qualquer jeito. Não sei por que fui adiante. Não deu para segurar.'),
    x('Do not do the same. Resist.', 'Não faça igual. Resista.'),
    x('It is already sinking in. This drug had better be quick.', 'O medo já está entrando. Tomara que o remédio seja rápido.'),
    x('Andrews', 'Andrews'),
  ],
  last: x('start again', 'comece outra vez'),
  end: x('The program is still running', 'O programa continua rodando'),
  skipped: x('In the part you skipped, Andrews owns up to having read the file. In it Miriam, a member of the council, dictates what Roger said about death. The council panicked and chose to forget. Miriam was left outside, and asked that nobody erase the text.', 'Na parte que você pulou, Andrews confessa que leu a ficha. Nela, Miriam, que era do conselho, dita o que Roger disse sobre a morte. O conselho entrou em pânico e resolveu esquecer. Miriam ficou de fora e pediu que ninguém apagasse o texto.'),
  endP: x('The hiding place holds until the next leak. Then another person who can code is drawn.', 'O esconderijo dura até o próximo vazamento. Aí sorteiam outra pessoa que saiba programar.'),
  proof: x('Nothing in the file proves that Roger is telling the truth.', 'Nada na ficha prova que Roger diz a verdade.'),
  no: x('error: this text is permanent', 'erro: este texto é permanente'),
}
/** Inside the empty place, after Andrews: the recording that is the file. Every group of lines is one breath; the pauses are empty space. */
const REC = {
  h: x('Inside the file there is a recording', 'Dentro da ficha há uma gravação'),
  who: [x('Technician', 'Técnico'), x('Miriam', 'Miriam')],
  // 0 the technician, 1 Miriam
  talk: [
    [0, x('This machine is new, Ma’am. You talk and it writes. We fix the mistakes afterwards.', 'Esta máquina é nova, senhora. É só falar, e ela escreve. Depois a gente corrige os erros.')],
    [1, x('There won’t be time. I want nobody to be able to touch this text, ever. If a single file is left one day, let it be this one.', 'Não vai dar tempo. Quero que ninguém possa mexer neste texto, nunca. Se um dia sobrar uma ficha só, que seja esta.')],
    [0, x('I can tie the text to the system itself. But then not even you can correct it. If you slip, you explain and carry on.', 'Posso prender o texto ao próprio sistema. Mas aí nem a senhora corrige. Se errar, explique e siga em frente.')],
    [1, x('Do it. And keep my credential. I won’t need it any more, and it may help you save yourself before they cancel it. Then take the drug and forget this whole morning. They will question you in a day or two.', 'Faça isso. E fique com a minha credencial. Não vou mais precisar dela, e ela pode ajudar você a se salvar antes que a cancelem. Depois tome o remédio e esqueça a manhã inteira. Em um ou dois dias, vão interrogar você.')],
  ] as [0 | 1, Text][],
  name: x('My name is Miriam Prayther.', 'Meu nome é Miriam Prayther.'),
  seven: x('I have been on the council for seventy-seven years. I may have seven minutes left.', 'Estou no conselho há setenta e sete anos. Talvez me restem sete minutos.'),
  first: [
    x('I have seen nineteen ways to bring somebody back. All of them make a copy of the person, or undo what happened to them. That is why nobody has ever remembered dying.', 'Já vi dezenove jeitos de trazer alguém de volta. Todos fazem uma cópia da pessoa ou desfazem o que aconteceu com ela. Por isso, ninguém nunca se lembrou de ter morrido.'),
    x('With Roger Sheldon it was different.', 'Com Roger Sheldon foi diferente.'),
    x('He was on the council too. He was seventy-three, he refused the treatments that give us long lives, and he travelled alone without telling anyone. Eighteen years ago a stroke killed him on an island in the Galápagos, where he was watching the marine iguanas.', 'Ele também era do conselho. Tinha setenta e três anos, recusava os tratamentos que nos dão vida longa e viajava sozinho, sem avisar. Dezoito anos atrás, um derrame o matou numa ilha das Galápagos, onde ele olhava as iguanas do mar.'),
    x('We searched for fourteen years. He had a certain key on him, and a secret word that only he knew.', 'Procuramos por catorze anos. Com ele estava uma certa chave, e só ele sabia uma palavra secreta.'),
    x('There were only remains. The team gathered them with brooms and bags. We put Roger himself back together, so that he could say the word and fade out again.', 'Só havia restos. A equipe juntou tudo com vassouras e sacos. Remontamos o próprio Roger, para ele dizer a palavra e se apagar de novo.'),
    x('It worked too well. Six months ago he came back whole, and even a little younger.', 'Deu certo demais. Há seis meses ele voltou inteiro, e até mais novo.'),
  ],
  signs: [
    x('He woke up crying and could not stop.', 'Acordou chorando sem parar.'),
    x('Half an hour later he was serene, and said two joyful words that nobody understood.', 'Meia hora depois, ficou sereno e disse duas palavras alegres que ninguém entendeu.'),
    x('We asked whether he remembered anything from after he died. He said no, and fooled the lie detector.', 'Perguntamos se ele lembrava de alguma coisa depois da morte. Disse que não, e enganou o detector de mentiras.'),
    x('He spent thirty days in isolation without a complaint. We all voted for him to come back to the council.', 'Passou trinta dias isolado, sem reclamar. Votamos todos pela volta dele ao conselho.'),
    x('He came back a different man. He took the treatments. He went about with doctors and guards. He felt sorry for others.', 'Voltou outro. Aceitou os tratamentos. Andava com médicos e guardas. Tinha pena dos outros.'),
    x('We liked the change. It should have frightened us.', 'Nós gostamos da mudança. Devia ter nos assustado.'),
  ],
  out: [
    x('Two months ago, Roger asked me whether we had anything yet that would make a person live for ever.', 'Dois meses atrás, Roger me perguntou se já tínhamos alguma coisa que fizesse viver para sempre.'),
    x('There is no such thing, and theory says there never will be. Nobody can be brought back more than once or twice. You will die one day, and so will your children, and their grandchildren.', 'Não existe, e a teoria diz que nunca vai existir. Ninguém volta mais de uma ou duas vezes. Um dia você vai morrer, e os seus filhos, e os netos deles.'),
    x('Less than a week later he went in secret to talk to one of the most powerful creatures we hold. We found out because one of its guards failed a memory test.', 'Menos de uma semana depois, ele foi escondido falar com uma das criaturas mais poderosas que guardamos. Descobrimos porque um guarda não passou num teste de memória.'),
    x('Today I went to confront Roger, with O5-2, who is also on the council. He confessed everything and begged for help. I recorded it without telling him. I will play it now.', 'Hoje fui confrontar Roger, com O5-2, que também é do conselho. Ele confessou tudo e pediu ajuda. Gravei sem ele saber. Vou tocar agora.'),
  ],
  roger: [
    x('He says he was gone for a day at most. Then he became conscious again, held inside his own body, and felt everything.', 'Ele diz que apagou por um dia, no máximo. Depois voltou a ter consciência, preso ao próprio corpo, e sentiu tudo.'),
    x('Eighteen years, completely alone, each one worse than the last. He soon forgot his own life.', 'Dezoito anos, totalmente sozinho, cada um pior que o outro. Logo esqueceu a própria vida.'),
    x('He does not think it is a punishment.', 'Não acha que seja castigo.'),
    x('He thinks it is like that for everyone who dies.', 'Acha que é assim com todo mundo que morre.'),
  ],
  deal: x('He offered that powerful creature, Ahriman, even its freedom in exchange for never dying. It laughed and refused. Roger says there are others willing to make a smaller deal, though the price may be almost as high. To him anything is better, so long as it is for ever.', 'Àquela criatura poderosa, Ahriman, ele ofereceu até a liberdade em troca de não morrer. Ela riu e recusou. Roger diz que há outros dispostos a um acordo menor, mas o preço pode ser quase tão alto. Para ele, qualquer coisa é melhor, desde que seja para sempre.'),
  fear: [
    x('We were left without a word. Then we felt sorry for him. And then, afraid.', 'Ficamos sem fala. Depois veio a pena. Logo em seguida, o medo.'),
    x('On the way to the meeting I caught myself thinking of', 'A caminho da reunião, eu me peguei pensando em'),
  ],
  panic: [
    x('It was an emergency meeting, by video. Roger told it all again. At first almost everyone doubted him, calmly.', 'Foi uma reunião de emergência, por vídeo. Roger contou tudo de novo. No começo, quase todos duvidaram, com calma.'),
    x('One councillor, very pale, wanted to declare death a Keter SCP and contain it at any cost.', 'Uma conselheira, muito pálida, quis declarar a morte um SCP Keter e contê-la a qualquer custo.'),
    x('I feel dizzy.', 'Estou tonta.'),
    x('Somebody proposed destroying every dangerous SCP at once. Somebody else agreed.', 'Alguém propôs destruir já todos os SCPs perigosos. Outra pessoa apoiou.'),
    x('Another clutched his chest in panic, and his picture vanished from the call.', 'Outro levou a mão ao peito, em pânico, e a imagem dele sumiu da chamada.'),
  ],
  broke: x('Is it believing that', 'Será que é acreditar que'),
  never: x('It doesn’t matter.', 'Não importa.'),
  shoe: x('Another one was banging a shoe on the table, shouting that the water of a certain spring must be carried to the Mediterranean, to make all of humanity stronger.', 'Mais alguém batia com o sapato na mesa e gritava que era preciso levar a água de uma fonte até o Mediterrâneo, para fortalecer a humanidade inteira.'),
  door: [
    x('The head of the council silenced everybody. True or not, she said, we had lost our reason, and there was only one explanation. She did not say which. We would all forget, there and then, except Roger. He would be locked up again.', 'A chefe do conselho calou todos. Disse que, fosse verdade ou não, tínhamos perdido a razão, e que só havia uma explicação. Não disse qual. Todos iam esquecer, ali mesmo, menos Roger. Ele voltaria a ficar preso.'),
    x('Roger ran. I went after him, and the steel door nearly crushed me. I was left outside, away from the gas that would have made me forget. They did not know that I wanted to go back in.', 'Roger fugiu. Corri atrás dele, e a porta de aço quase me esmagou. Fiquei do lado de fora, longe do gás que me faria esquecer. Eles não sabiam que eu queria voltar.'),
    x('I ran to the help desk, and that is where I am speaking from.', 'Corri para o balcão de atendimento, e é daqui que eu falo.'),
  ],
  plea: [
    x('I beg you, do not erase this. Forgetting does not contain anything.', 'Eu peço que não apaguem isto. Esquecer não contém nada.'),
    x('Bring the dead back. Get us out of there.', 'Tragam os mortos de volta. Tirem a gente de lá.'),
    x('I am so frightened. What is wrong with me?', 'Estou com muito medo. O que há comigo?'),
  ],
  i: x('I', 'Eu'),
  cut: [
    x('The guards came in shooting. Miriam died there.', 'Os guardas entraram atirando. Miriam morreu ali.'),
    x('At that same moment the alarm went off for SCP-106, the Old Man. He had not escaped. Roger had gone into his cell, because he wanted to. They gave him up for dead.', 'Na mesma hora tocou o alarme do SCP-106, o Velho. Ele não tinha fugido. Roger tinha entrado na cela dele, porque quis. Foi dado como morto.'),
    x('The machine was still recording. Somebody shouted for it to be shut down.', 'A máquina ainda gravava. Gritaram para desligar.'),
    x('One line in Greek is left at the end, unsigned and untranslated. As far as we can read it, it tells Roger that a price has been paid and that he is being taken to paradise.', 'No fim sobra uma linha em grego, sem assinatura nem tradução. Até onde dá para ler, ela diz a Roger que um preço foi pago e que ele é levado ao paraíso.'),
  ],
}
/** One stretch of the program: the orders (level of indent, words, '-' struck out, '!' an error) and the comments under them. */
type Line = [0 | 1, Text, ('-' | '!')?]
const RUN: { m: string; code: Line[]; say: Text[]; soda?: true; notice?: true }[] = [
  { m: 'one', code: [[0, x('list = every file we have', 'lista = todas as fichas')]], say: [
    x('The list puts the files in order by number. On ours the number is blank, and where the class should be there is a system error. The empty place in the margin belongs to it.', 'A lista põe as fichas em ordem de número. Na nossa, o número está em branco, e no lugar da classe há um erro de sistema. O lugar vazio na margem é o dela.'),
  ] },
  { m: 'one', code: [[0, x('repeat forever:', 'repita para sempre:')], [1, x('draw another file', 'sorteie outra ficha')], [1, x('swap the two numbers', 'troque o número das duas')]], say: [
    x('Nobody can stop this program. It draws another file and swaps its number with ours. During a swap both of them drop off the list. Ours shows up for an instant, and then the next swap begins.', 'Ninguém consegue parar este programa. Ele sorteia outra ficha e troca o número dela pelo da nossa. Durante a troca, as duas somem da lista. A nossa aparece por um instante, e logo começa a troca seguinte.'),
  ] },
  { m: 'one', code: [[0, x('delete the file', 'apague a ficha')], [0, T.no, '!']], say: [
    x('The system refuses. The file opens with a warning, and that is the only part anybody can change. The rest cannot be deleted or blacked out. All that is left is to hide it.', 'O sistema recusa. A ficha abre com um aviso, e ele é a única parte que dá para mudar. O resto não se apaga nem se censura. Só resta esconder.'),
    x('Asking the bosses about it is forbidden. No other living person knows that the file and this program exist.', 'É proibido perguntar à chefia. Nenhuma outra pessoa viva sabe que a ficha e este programa existem.'),
  ] },
  { m: 'shuffle', code: [[0, x('slow method, the first', 'primeiro método lento'), '-'], [0, x('slow method, the second', 'segundo método lento'), '-'], [0, x('shuffle the whole list', 'embaralhe a lista toda')], [0, x('not in order? shuffle again', 'não ficou em ordem? embaralhe de novo')]], say: [
    x('The file stays hidden for as long as a swap lasts, so this program uses the worst method there is, on purpose. Two are already crossed out. The third throws everything in the air and checks whether, by luck, it came down in order.', 'A ficha fica escondida enquanto dura a troca, então este programa usa de propósito o pior método que existe. Dois já estão riscados. O terceiro joga tudo para o alto e olha se, por sorte, caiu em ordem.'),
  ] },
  { m: 'slow', soda: true, code: [[0, x('wait twice as long', 'espere o dobro do tempo')]], say: [
    x('This line is mine. In almost two hours, all I managed was to make everything twice as slow. Make it slower than I did, if you can.', 'Esta linha é minha. Em quase duas horas, só consegui deixar tudo duas vezes mais lento. Se der, deixe mais lento do que eu deixei.'),
    x('Every time the file leaks, they draw somebody who can code and give them two hours and a drug that wipes out years of memory. If I run over, or come back knowing what year it is, the order is to kill me.', 'Toda vez que a ficha vaza, sorteiam uma pessoa que saiba programar e dão a ela duas horas e um remédio que apaga anos de memória. Se eu passar do prazo, ou voltar sabendo em que ano estamos, a ordem é me matar.'),
    x('Going by the old comments, you are probably the fourth person to do this, or the fifth. They thought there would be five or ten years between one leak and the next. Then they bought faster computers.', 'Pelos comentários antigos, você deve ser a quarta pessoa a passar por isto, ou a quinta. Acharam que levaria cinco, dez anos entre um vazamento e outro. Aí compraram computadores mais rápidos.'),
  ] },
  { m: 'slow', notice: true, code: [[0, x('if the file is on your screen:', 'se a ficha aparecer na sua tela:')], [1, x('close it', 'feche')], [1, x('ask for the drug', 'peça o remédio')]], say: [
    x('Seeing any part of the text already counts as a leak. The file’s warning talks to you, and halfway through it changes its tone:', 'Ver qualquer pedaço do texto já conta como vazamento. O aviso da ficha fala com você, e no meio muda de tom:'),
  ] },
]
/** The bottle by the keyboard: what is left in it is the time that is left. */
const bottle = (full: number) => {
  const y = 330 - 214 * full
  const body = 'M58 14h34v40c0 26 34 34 34 82v176q0 18-18 18H42q-18 0-18-18V136c0-48 34-56 34-82z'
  const id = `n-b${Math.round(full * 100)}`
  return `<svg class="n-bot" viewBox="0 0 150 350" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>
    <path d="${body}" fill="#0d2a31"/><g clip-path="url(#${id})"><path d="M0 ${y}H150V350H0z" fill="#d3e04a"/><path d="M0 ${y}H150v7H0z" fill="#f0f7a0"/><path d="M98 ${y}H150V350H98z" fill="#a9b830"/><path d="M24 176H126V236H24z" fill="#f4ead2"/><path d="M98 176H126V236H98z" fill="#cfc4a8"/><path d="M36 212l20-22 14 14 18-20 24 28z" fill="#1d5560"/></g>
    <path d="M40 150v14M40 250v52" stroke="#fbffd8" stroke-width="7" stroke-linecap="round" opacity="0.7"/><path d="${body}" fill="none" stroke="#7fa6a6" stroke-width="5"/><path d="M52 22h46" stroke="#7fa6a6" stroke-width="7" stroke-linecap="round"/></svg>`
}

/** Miriam's recording. What she leaves unfinished ends in the machine's own mark, which waits for the rest. */
const rec = (t: (k: Text) => string) => {
  const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
  const mark = '<i class="n-mark" aria-hidden="true"></i>'
  return `<div class="n-rec">
    <h2 class="n-tape">${t(REC.h)}</h2>
    <div class="n-talk">${REC.talk.map(([w, q]) => `<p class="${w ? 'is-m' : 'is-t'}"><b>${t(REC.who[w])}</b>${t(q)}</p>`).join('')}</div>
    <div class="n-m is-name"><p>${t(REC.name)}</p><p>${t(REC.seven)}</p></div>
    <div class="n-m">${ps(REC.first)}</div>
    <div class="n-m is-signs">${ps(REC.signs)}</div>
    <div class="n-m">${ps(REC.out)}</div>
    <div class="n-roger">${ps(REC.roger)}</div>
    <div class="n-m"><p>${t(REC.deal)}</p></div>
    <div class="n-m"><p>${t(REC.fear[0])}</p><p>${t(REC.fear[1])}${mark}</p></div>
    <div class="n-m is-panic">${ps(REC.panic)}</div>
    <div class="n-broke"><p>${t(REC.broke)}${mark}</p><p>${t(REC.never)}</p></div>
    <div class="n-m is-panic is-top"><p>${t(REC.shoe)}</p></div>
    <div class="n-m">${ps(REC.door)}</div>
    <div class="n-m is-plea">${ps(REC.plea)}<p>${t(REC.i)}${mark}</p></div>
    <div class="n-cut">${ps(REC.cut)}</div>
  </div>`
}

export const view = () => readPage({
  id: '2718',
  name: x('What Happens After', 'O Que Vem Depois'),
  hook: x('A text that nobody can delete, about what a man says he felt after he died. Read the notes that Andrews left in the program that hides it.', 'Um texto que ninguém consegue apagar, sobre o que um homem diz ter sentido depois de morrer. Leia os recados que Andrews deixou no programa que o esconde.'),
  author: 'Michael Atreus',
  acs: {
    contain: { name: x('system error', 'erro de sistema'), none: true, say: x('Where the class should be, the file shows an error. The place for the number is blank too.', 'No lugar da classe, a ficha mostra um erro. O lugar do número também está em branco.') },
    origin: 'ours',
    why: {
      disrupt: x('It reaches whoever opens the file and goes past the warning, on any computer that can open the list.', 'Alcança quem abrir a ficha e passar do aviso, em qualquer computador com acesso à lista.'),
      risk: x('Being near it does nothing. Whoever reads it may be overcome by the fear of dying, and has to forget what they read.', 'Estar perto não faz nada. Quem lê pode ser tomado pelo medo de morrer e tem de esquecer o que leu.'),
    },
  },
  ours: x('The orders to the computer, the numbers in the margin and the drawings of the bottle and the pill are SCPVerse creations. In the file, Andrews leaves a note; here it became comments in the program. The recording is the one in the file, shortened and told in our words. We cut down what Roger says he felt on purpose.', 'As ordens para o computador, os números da margem e os desenhos da garrafa e do comprimido são criação do SCPVerse. Na ficha, Andrews deixa uma nota; aqui ela virou comentários no programa. A gravação é a da ficha, encurtada e contada com as nossas palavras. O que Roger diz ter sentido foi encurtado de propósito.'),
  left: [
    x('What Roger says he felt, in detail. It is the heaviest part of the file.', 'O que Roger diz ter sentido, em detalhe. É a parte mais pesada da ficha.'),
    x('A picture made to kill anybody who reads on without permission. Andrews remade it in a hurry, and apologises in case it does not work.', 'Uma imagem feita para matar quem segue lendo sem permissão. Andrews a refez às pressas e pede desculpa se ela não funcionar.'),
    x('The theory of why nobody can live for ever.', 'A teoria de por que ninguém pode viver para sempre.'),
    x('What the guards say to each other at the end.', 'O que os guardas dizem uns aos outros no fim.'),
  ],
  kin: [
    { id: '106', name: x('The Old Man', 'O Velho'), why: x('Roger goes into his cell at the end.', 'É na cela dele que Roger entra no fim.') },
    { id: '2439', name: x('[SLOT UNALLOCATED]', '[VAGA NÃO ALOCADA]'), why: x('Another text that harms whoever reads it.', 'Outro texto que faz mal a quem lê.') },
    { id: '7179', name: x('E is for Eternity', 'E é de Eternidade'), why: x('Another answer to the same question: there, the dead wake up on an island where the sun never sets.', 'Outra resposta para a mesma pergunta: lá, quem morre acorda numa ilha onde o sol não se põe.') },
  ],
  next: { id: '048', name: x('The Cursed SCP Number', 'O Número SCP Amaldiçoado'), why: x('Another number that gave trouble. The Foundation took 048 off the list.', 'Outro número que deu trabalho. A Fundação tirou o 048 da lista.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const say = (a: Text[]) => a.map((q) => `<p class="n-c">${t(q)}</p>`).join('')
    const code = (a: Line[]) => `<div class="n-code">${a.map(([lv, w, k]) => { const g = k === '-' ? 's' : k === '!' ? 'strong' : 'span'; return `<p${lv ? ' class="is-in"' : ''}><${g}>${t(w)}</${g}></p>` }).join('')}</div>`
    return `
    <div class="n-run">
      <div class="n-side">${margin(reducedMotion())}</div>
      <div class="n-text">
        <header data-m="one"><h1>${t(T.h)}</h1>${code([[0, T.open[0]], [1, T.open[1]]])}<p class="n-what">${t(T.what)}</p>${say(T.me)}</header>
        ${RUN.map((s) => `<section data-m="${s.m}"${s.soda ? ' class="has-soda"' : ''}>${code(s.code)}<div class="n-say">${say(s.say)}${s.notice ? `<blockquote class="n-late"><p>${t(T.now)}</p><p>${t(T.late)}</p></blockquote>` : ''}</div>${s.soda ? bottle(0.3) : ''}</section>`).join('')}
        <section class="n-warn" data-m="order"><p>${t(T.warn)}</p><button type="button" class="n-go">${t(T.go)}</button></section>
      </div>
    </div>
    <section class="n-gap">
      <div class="n-big" aria-hidden="true">2717</div>
      <div class="n-in"><h2><small>P.S.</small> ${t(T.read)}</h2>${T.ps.map((q) => `<p>${t(q)}</p>`).join('')}<div class="n-desk">${bottle(0.04)}<svg class="n-pill" viewBox="0 0 120 60" aria-hidden="true"><ellipse cx="60" cy="49" rx="54" ry="8" fill="#020c10"/><g transform="rotate(-14 60 30)"><rect x="14" y="13" width="92" height="34" rx="17" fill="#f4ead2"/><path d="M60 13h29a17 17 0 0 1 0 34H60z" fill="#c9bd9e"/><path d="M30 21h52" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/></g></svg></div></div>
      ${rec(t)}
      <div class="n-big is-low" aria-hidden="true">2719</div>
    </section>
    <section class="n-end"><div class="n-code"><p><span>${t(T.last)}</span></p></div><h2 class="n-stop" tabindex="-1">${t(T.end)}</h2><p class="n-skip" hidden>${t(T.skipped)}</p><p>${t(T.endP)}</p><p class="n-proof">${t(T.proof)}</p>
      <div class="n-cls">${p.bar}</div>
      ${p.left}
      <div class="n-foot"><div class="n-nx">${p.next}</div><div class="n-small"><p>${p.credit}</p><p>${p.ours}</p><p class="n-li">${p.source}${p.licence}</p></div></div></section>`
  },
  mount: (ctx) => {
    const { root, reduced } = ctx
    root.querySelector('.n-go')!.addEventListener('click', () => {
      const stop = root.querySelector<HTMLElement>('.n-stop')!
      root.querySelector<HTMLElement>('.n-skip')!.hidden = false
      // always at once: a smooth ride would show everything the reader has just asked not to see
      stop.scrollIntoView({ block: 'start', behavior: 'instant' })
      stop.focus({ preventScroll: true })
    })
    if (!reduced) run(ctx)
  },
  scene: () => {
    const air = loop('ventilacao', 0.1)
    return { nodes: [], end: () => air.stop(1) }
  },
})
