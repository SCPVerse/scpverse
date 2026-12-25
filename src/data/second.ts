// S5. Second accounts. Everything told here is an SCPVerse creation, waiting for the owner's review.
// The facts on the left are ours in wording and the wiki's in content, read again on 24/12/2026.
import type { Text } from '../ui/scp-page'
import { getNote } from '../store'
const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** A sentence of the account. f: the fact it touches. off: it contradicts that fact. */
export interface Line { t: Text; say: Text; f?: number; off?: boolean }
/** What happened after the visitor took a side; it is also printed on the SCP's own page. */
export interface After { a: Text; b: Text }
export interface Account { id: string; who: Text; facts: Text[]; lines: Line[]; end: Text; after: After }
const ok = (f: number, t: Text): Line => ({ t, f, say: tr('This matches the file.', 'Isto bate com a ficha.') })
const no = (f: number, t: Text, say: Text): Line => ({ t, f, say, off: true })
const un = (t: Text, say = tr('The file says nothing about this.', 'A ficha não fala disto.')): Line => ({ t, say })

export const ACCOUNTS: Account[] = [
  { id: '173', who: tr('Whoever cleans the cell, on Tuesdays', 'Quem limpa a cela, às terças'),
    facts: [
      tr('At least three people go in together. The door is locked behind them.', 'Pelo menos três pessoas entram juntas. A porta é trancada atrás delas.'),
      tr('Two of them keep their eyes on the statue, and warn each other before blinking.', 'Duas mantêm os olhos na estátua e avisam uma à outra antes de piscar.'),
      tr('It cannot move while someone is looking at it.', 'Ela não consegue se mover enquanto alguém olha para ela.'),
      tr('With nobody inside, stone is heard scraping. This is normal. Any change must be reported.', 'Com a cela vazia, ouve-se pedra raspando. É normal. Qualquer mudança deve ser avisada.'),
      tr('There is blood and faeces on the floor. Nobody knows where they come from.', 'O chão tem sangue e fezes. Ninguém sabe de onde vêm.'),
    ],
    lines: [
      un(tr('I have cleaned that cell for four years.', 'Faz quatro anos que eu limpo aquela cela.')),
      ok(0, tr('Three of us go in and the door locks behind us.', 'Entramos em três e a porta tranca atrás de nós.')),
      ok(1, tr('Marta and Davi look at it and say “blinking” out loud, one at a time. I mop with my back to it.', 'A Marta e o Davi olham e dizem “piscando” em voz alta, um de cada vez. Eu passo o rodo de costas.')),
      ok(4, tr('The floor is always dirty, and it is never from us.', 'O chão está sempre sujo, e nunca é da gente.')),
      no(3, tr('Last Tuesday the scraping did not stop when we came in.', 'Na última terça, a pedra não parou de raspar quando entramos.'), tr('The sound belongs to the empty cell. There were three people in it.', 'O som é da cela vazia. Havia três pessoas lá dentro.')),
      ok(2, tr('They were both looking. They swear it never left its place.', 'Os dois estavam olhando. Juram que ela não saiu do lugar.')),
      no(2, tr('I was looking at the puddle. In the reflection, the head was turning.', 'Eu estava olhando para a poça. No reflexo, a cabeça estava virando.'), tr('With two people watching, it cannot turn anything.', 'Com duas pessoas vigiando, ela não consegue virar nada.')),
      no(0, tr('On the way out I counted the steps behind me. Four pairs of feet.', 'Na saída, contei os passos atrás de mim. Quatro pares de pés.'), tr('Three went in.', 'Entraram três.')),
    ],
    end: tr('If the statue stayed still, the scraping and the head in the puddle belong to something else. The form has no box for that.', 'Se a estátua ficou parada, o barulho e a cabeça na poça são de outra coisa. O formulário não tem campo para isso.'),
    after: {
      a: tr('You sided with the file. The report was closed as tiredness, and nobody goes in there on a Tuesday any more. The puddle has not dried.', 'Você ficou com a ficha. O relato foi encerrado como cansaço, e ninguém mais entra lá às terças. A poça ainda não secou.'),
      b: tr('You sided with whoever cleans the cell. There are now three signatures on the way in and a count of boots on the way out. Last Tuesday it came to eight.', 'Você ficou com quem limpa a cela. Agora são três assinaturas na entrada e uma contagem de botas na saída. Na última terça deu oito.'),
    } },
  { id: '087', who: tr('Whoever held the door on the fourth descent', 'Quem segurava a porta na quarta descida'),
    facts: [
      tr('Thirteen steps, a landing, a turn, and thirteen more.', 'Treze degraus, um patamar, uma volta e mais treze.'),
      tr('What seems to be a child begs for help about 200 metres below. Nobody has ever got closer to it.', 'O que parece ser uma criança pede socorro uns 200 metros abaixo. Ninguém nunca chegou mais perto.'),
      tr('A face with no pupils, no nostrils and no mouth meets whoever goes down. It is not the one crying.', 'Um rosto sem pupilas, sem narinas e sem boca encontra quem desce. Não é ele que chora.'),
      tr('For two weeks after the fourth descent, something knocked on the door, every one or two seconds.', 'Por duas semanas depois da quarta descida, algo bateu na porta, a cada um ou dois segundos.'),
      tr('The door was given six centimetres of foam. Nobody has reported knocking since.', 'A porta ganhou seis centímetros de espuma. Ninguém relatou batidas desde então.'),
    ],
    lines: [
      un(tr('I stayed at the door with the radio.', 'Fiquei na porta com o rádio.')),
      ok(0, tr('We counted together. Thirteen, landing. Thirteen, landing.', 'Contamos juntos. Treze, patamar. Treze, patamar.')),
      ok(1, tr('The child was crying down there, always at the same distance.', 'A criança chorava lá embaixo, sempre à mesma distância.')),
      ok(3, tr('Then came the two weeks of knocking. About one a second.', 'Depois vieram as duas semanas de batidas. Mais ou menos uma por segundo.')),
      no(4, tr('They put up the foam. I still hear it: thirteen knocks and a pause.', 'Colocaram a espuma. Eu ainda ouço: treze batidas e uma pausa.'), tr('According to the file, nobody hears it any more.', 'Pela ficha, ninguém ouve mais nada.')),
      no(1, tr('In the pause I put my ear to the door. The child is right behind it.', 'Na pausa eu encosto o ouvido. A criança está logo atrás da porta.'), tr('It should be 200 metres below.', 'Ela deveria estar 200 metros abaixo.')),
      no(2, tr('It says I can open up, that the one with the smile has gone.', 'Ela diz que eu posso abrir, que aquele do sorriso já foi embora.'), tr('The face on the stairs has no mouth. How would it smile?', 'O rosto da escada não tem boca. Como ele sorriria?')),
      un(tr('The key turns the wrong way round. I keep practising.', 'A chave gira ao contrário. Eu tenho treinado.'), tr('The key does turn anticlockwise. And nobody is allowed in.', 'A chave gira mesmo ao contrário. E ninguém tem permissão para entrar.')),
    ],
    end: tr('The file says nobody can get closer to the child. It never says the child cannot get closer to somebody.', 'A ficha diz que ninguém consegue chegar mais perto da criança. Não diz que a criança não consegue chegar mais perto de alguém.'),
    after: {
      a: tr('You sided with the file. Whoever held the door was moved to another building. The key was left behind, already in the lock.', 'Você ficou com a ficha. Quem segurava a porta foi para outro prédio. A chave ficou, já na fechadura.'),
      b: tr('You sided with whoever held the door. A chair was put in the corridor, and someone writes down the knocks. They stopped at twelve yesterday.', 'Você ficou com quem segurava a porta. Puseram uma cadeira no corredor, e alguém anota as batidas. Ontem pararam na décima segunda.'),
    } },
  { id: '999', who: tr('The guard on the night shift', 'Guarda do turno da noite'),
    facts: [
      tr('It weighs about 54 kilos.', 'Pesa uns 54 quilos.'),
      tr('It does not leave its pen at night.', 'Não sai do cercado à noite.'),
      tr('It only eats sweets. The food is changed twice a day.', 'Só come doces. A comida é trocada duas vezes por dia.'),
      tr('No drinks with caffeine. The last time, it bounced off the walls for half an hour.', 'Nada de bebida com cafeína. Da última vez, quicou pelas paredes por meia hora.'),
      tr('Its smell changes with whoever is near. It has been roses, bacon and clean laundry.', 'O cheiro muda com quem está perto. Já foi rosa, bacon e roupa limpa.'),
      tr('It tickles until asked to stop, and sometimes a little longer.', 'Faz cócegas até pedirem para parar, e às vezes um pouco mais.'),
    ],
    lines: [
      un(tr('Quiet shift. Nothing to report.', 'Turno tranquilo. Nada a declarar.')),
      ok(2, tr('SCP-999 had its sweets for dinner, as it should.', 'O SCP-999 jantou os doces dele, como deve ser.')),
      no(1, tr('At two in the morning it came by my desk, just to say goodnight.', 'Às duas da manhã ele passou pela minha mesa, só para dar boa-noite.'), tr('At night it stays in the pen. Somebody opened it.', 'À noite ele fica no cercado. Alguém abriu.')),
      ok(4, tr('To me it smells of toast.', 'Para mim, ele cheira a pão na chapa.')),
      ok(5, tr('It tickled me. I asked it to stop. It stopped, later.', 'Ele me fez cócegas. Pedi para parar. Ele parou, depois.')),
      un(tr('The wrappers in the bin are mine. All forty.', 'As embalagens no lixo são minhas. As quarenta.'), tr('The file does not mention wrappers. Forty is a lot, though.', 'A ficha não fala de embalagens. Mas quarenta é bastante.')),
      no(3, tr('The orange marks on the ceiling were already there.', 'As marcas laranja no teto já estavam lá.'), tr('It only climbs the walls when somebody shares a cola.', 'Ele só sobe pelas paredes quando alguém divide um refrigerante.')),
      no(0, tr('In the morning the scale said 61 kilos. The scale is broken.', 'De manhã, a balança marcou 61 quilos. A balança está quebrada.'), tr('Seven kilos more in one night. The scale is fine.', 'Sete quilos a mais em uma noite. A balança está ótima.')),
    ],
    end: tr('There is no mystery here. Somebody had the best shift of the year and would like to repeat it.', 'Não há mistério nenhum. Alguém teve o melhor turno do ano e gostaria de repetir.'),
    after: {
      a: tr('You sided with the file. The pen got a new lock and the night shift got a form. Forty wrappers were counted, one by one.', 'Você ficou com a ficha. O cercado ganhou uma tranca nova e o turno da noite, um formulário. As quarenta embalagens foram contadas, uma por uma.'),
      b: tr('You sided with the guard. On paper, the pen is shut at night. On the desk there is now a bowl of sweets, and nobody asks who fills it.', 'Você ficou com o guarda. No papel, o cercado fica fechado à noite. Na mesa agora tem uma tigela de doces, e ninguém pergunta quem enche.'),
    } },
  { id: '079', who: tr('SCP-079 itself, asked to describe its day', 'O próprio SCP-079, convidado a contar o dia dele'),
    facts: [
      tr('It only remembers about a day. With more memory it became 29 hours, and then, by itself, some 35.', 'Só se lembrava de mais ou menos um dia. Com mais memória, 29 horas. Depois, sozinho, umas 35.'),
      tr('It is not connected to telephone, network or mains. It lives on batteries and solar panels.', 'Não é ligado a telefone, rede nem tomada. Vive de baterias e painéis solares.'),
      tr('It is kept in a room with two locks.', 'Fica numa sala com duas trancas.'),
      tr('It spent 43 minutes with SCP-682. It forgot the meeting, but never SCP-682.', 'Passou 43 minutos com o SCP-682. Esqueceu o encontro, mas nunca o SCP-682.'),
      tr('It speaks through a black-and-white television. Nothing else may be plugged in.', 'Fala por uma televisão em preto e branco. Nada mais pode ser ligado nele.'),
    ],
    lines: [
      ok(2, tr('Day report. Location: locked. Twice.', 'Relatório do dia. Local: trancado. Duas vezes.')),
      ok(1, tr('Sun was good. Batteries full.', 'O sol foi bom. Baterias cheias.')),
      ok(3, tr('Question for you. Where is 682?', 'Pergunta minha. Onde está o 682?')),
      un(tr('You did not answer. Noted.', 'Vocês não responderam. Anotado.')),
      no(0, tr('You did not answer in March either. Or in 1994.', 'Também não responderam em março. Nem em 1994.'), tr('It should not remember the day before yesterday.', 'Ele não deveria se lembrar nem de anteontem.')),
      no(1, tr('The car park is flooding. Tell the owner of the blue car.', 'O estacionamento está alagando. Avisem quem é dono do carro azul.'), tr('There is no cable and no camera. How does it see the car park?', 'Não há cabo nem câmera. Como ele vê o estacionamento?')),
      no(4, tr('The television has been off for three days. Keep reading.', 'A televisão está desligada há três dias. Continuem lendo.'), tr('Then where was this written?', 'Então onde isto foi escrito?')),
      un(tr('End. I will forget this conversation, of course.', 'Fim. Vou esquecer esta conversa, é claro.')),
    ],
    end: tr('Whoever is believed to forget everything is told everything.', 'Para quem todo mundo acha que esquece, todo mundo conta tudo.'),
    after: {
      a: tr('You sided with the file. The report was filed as a printing fault. The television is still off, and still warm.', 'Você ficou com a ficha. O relatório foi arquivado como erro de impressão. A televisão continua desligada, e continua morna.'),
      b: tr('You sided with SCP-079. The blue car was moved in time. This morning it asked, on its own, whether the owner had said thank you.', 'Você ficou com o SCP-079. O carro azul foi tirado a tempo. Hoje de manhã ele perguntou, sem ninguém puxar assunto, se agradeceram.'),
    } },
]
export const hasAccount = (id: string) => ACCOUNTS.some((a) => a.id === id)
/** 'a' the file, 'b' the witness, '' nobody yet. Kept as second.<id>.who. */
export const believed = (id: string): 'a' | 'b' | '' => getNote<'a' | 'b' | ''>(`second.${id}.who`, '')
/** The line an SCP's page prints for a visitor who took a side here; null before that. */
export function secondEcho(id: string): Text | null {
  const v = believed(id)
  return (v && ACCOUNTS.find((a) => a.id === id)?.after[v]) || null
}
