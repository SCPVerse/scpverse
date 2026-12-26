// Internal mail: consequences of what the visitor did, cases handed out by a supervisor, and six that should not have arrived.
// It only reads notes and stores nothing. Every sender, room and request here is an SCPVerse creation.
// No memo asks the visitor for anything about themselves.
import { getMine, getNote } from '../store'

type T2 = { en: string; pt: string }
export interface Memo {
  id: string
  when: () => boolean
  from: T2
  subject: T2
  body: T2
  /** Where the button takes you, '#/scp/018'. */
  go?: string
  /** It was meant for somebody else, or for another day. */
  odd?: true
}

const raw = (k: string): unknown => getNote<unknown>(k, null)
const num = (k: string): number => {
  const v = raw(k)
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}
const map = (k: string) => getNote<Record<string, unknown>>(k, {})
const has = (k: string, id: string) => getNote<unknown[]>(k, []).includes(id)
const been = (path: string) => path in map('been')
const seen = (id: string) => id in getMine().seen || been(`/scp/${id}`)
/** How many SCP pages were opened: it spaces the cases out, so that they do not all come at once. */
const pages = () => Object.keys(map('been')).filter((p) => p.startsWith('/scp/')).length
const x = (en: string, pt: string): T2 => ({ en, pt })

const m = (id: string, when: () => boolean, from: T2, subject: T2, body: T2): Memo => ({ id, when, from, subject, body })
/** A case: it stays in the tray only while that page has not been opened. */
const job = (id: string, after: number, subject: T2, body: T2, from = x('Supervisor’s office', 'Supervisão')): Memo =>
  ({ id: `case-${id}`, when: () => pages() >= after && !seen(id), from, subject, body, go: `#/scp/${id}` })
const odd = (id: string, when: () => boolean, from: T2, subject: T2, body: T2): Memo => ({ id, when, from, subject, body, odd: true })

export const MEMOS: Memo[] = [
  // ---- what came of it
  m('printers', () => has('079.ends', 'yes'), x('Supplies', 'Almoxarifado'), x('Paper', 'Papel'), x(
    'After what happened with SCP-079, every printer in the Site printed the word “out” until the trays were empty. We collected eleven boxes. The blank side is still good, so please use it for drafts. If a page prints on its own again, do not answer it.',
    'Depois do que houve com o SCP-079, todas as impressoras do Sítio imprimiram a palavra “sair” até acabar o papel. Juntamos onze caixas. O verso ainda serve, então use para rascunho. Se uma folha sair sozinha de novo, não responda.')),
  m('friend', () => has('079.ends', 'walk'), x('Security', 'Segurança'), x('Intercom of SCP-682', 'Interfone do SCP-682'), x(
    'The intercom of SCP-682’s chamber now has a lid, and the lid has a padlock. We heard the recording of your visit twice. The second time we noticed the knocks, and there were three. SCP-079 still keeps a file about you among the ones it does not erase.',
    'O interfone da câmara do SCP-682 agora tem tampa, e a tampa tem cadeado. Ouvimos a gravação da sua visita duas vezes. Na segunda, reparamos nas batidas, e eram três. O SCP-079 ainda guarda um arquivo sobre você entre os que ele não apaga.')),
  m('forty-eight', () => map('500.signed').choice === 'left', x('The dispensary', 'Farmácia'), x('Forty-seven', 'Quarenta e sete'), x(
    'Tomorrow somebody from the audit is coming to look at the book of SCP-500. The book says 47 and so do I. If they ask you, the lamp in that room is weak and red is a difficult colour. This note does not need to be kept.',
    'Amanhã vem uma pessoa da auditoria olhar o livro do SCP-500. O livro diz 47, e eu também. Se perguntarem a você, a lâmpada daquela sala é fraca e vermelho é uma cor difícil. Este bilhete não precisa ser guardado.')),
  m('field', () => num('rec.scp-1296.best') > 0, x('The field, biology', 'Pasto, setor de biologia'), x('The llama', 'A lhama'), x(
    'Your order from SCP-1296 is with me and is eating well. I examined her. She is a llama. The driver said there would be more, and laughed. If the telephone rings and a man asks which kind you want, the correct answer is to hang up.',
    'A sua encomenda do SCP-1296 está comigo e come bem. Fiz o exame. É uma lhama. O motorista disse que vinham mais e deu risada. Se o telefone tocar e um homem perguntar qual você quer, a resposta certa é desligar.')),
  m('ceiling', () => num('rec.scp-018.best') >= 100, x('Maintenance', 'Manutenção'), x('Dents', 'Amassados'), x(
    'The shaft where you dropped the ball of SCP-018 has been measured. We will not fix the dents, because people have started to use them to tell the height. The floor is back in place. Next time, call us before you remove it. Creusa says hello.',
    'Medimos o poço onde você soltou a bola do SCP-018. Os amassados vão ficar, porque o pessoal começou a usar para marcar a altura. O chão já voltou para o lugar. Da próxima vez, avise a gente antes de tirar. A Creusa mandou um abraço.')),
  m('notebook', () => has('pv3008.ends', 'out'), x('Lost property', 'Achados e perdidos'), x('A notebook', 'Um caderno'), x(
    'The notebook you were carrying when you left SCP-3008 is with us. Its owner is still inside, so we cannot return it. We put it on a shelf by the window. The lamp above it stays on at night, as you asked.',
    'O caderno que estava com você na saída do SCP-3008 ficou aqui. A pessoa que escreveu nele continua lá dentro, então não temos a quem devolver. Pusemos numa prateleira perto da janela. A luz de cima fica acesa à noite, como você pediu.')),
  m('glass', () => has('pv1440.ends', 'win'), x('Inventory', 'Inventário'), x('One glass, pending', 'Um copo, pendente'), x(
    'Our records show that you obtained a glass from SCP-1440 and did not hand it in. We are not asking for it. We would prefer that it did not come into this building. Please tell nobody where it is, including us.',
    'Consta que você obteve um copo do SCP-1440 e não entregou. Não estamos pedindo o copo. Preferimos que ele não entre neste prédio. Não conte onde ele está, nem para nós.')),
  m('scissors', () => map('066.after').how === 'keep', x('The room of SCP-066', 'Sala do SCP-066'), x('The scissors', 'A tesoura'), x(
    'I wrote that the scissors were blunt, and they have sent a new pair. I put it in the drawer with the other one. At night SCP-066 has been playing something it learned from you. I leave the door open a little to hear it.',
    'Escrevi que a tesoura estava sem fio, e mandaram uma nova. Guardei na gaveta, junto com a outra. De noite o SCP-066 toca uma coisa que aprendeu com você. Eu deixo a porta encostada para ouvir.')),
  m('payroll', () => has('pv2952.ends', 'tape'), x('Payroll', 'Folha de pagamento'), x('Employee with no surname', 'Funcionário sem sobrenome'), x(
    'We received a form for a Grady, at the garage of SCP-2952, position “on duty”. The hours column says “all of them”. The length column says thirty thousand kilometres, which must be a typing mistake. We approved one bowl of water a day.',
    'Recebemos a ficha de um Grady, na garagem do SCP-2952, com o cargo “em serviço”. Na coluna de horas está escrito “todas”. Na de comprimento, trinta mil quilômetros, o que deve ser erro de digitação. Aprovamos uma tigela de água por dia.')),
  m('drawer', () => raw('1000.kept') === true, x('The last person at your table', 'Quem usava a sua mesa antes'), x('The drawer', 'A gaveta'), x(
    'I heard that the drawer in the cutting room of SCP-1000 has one more photograph in it. I started that pile. In my time we had to fake them so well that nobody would believe the real ones. If the drawer gets full, the one below it opens with a ruler.',
    'Soube que a gaveta da sala de montagem do SCP-1000 tem mais uma foto. Fui eu que comecei a pilha. No meu tempo, a montagem tinha que ficar tão boa que nem a foto verdadeira convencia mais. Se a gaveta encher, a de baixo abre com uma régua.')),
  m('medal', () => has('pv1983.ends', 'dark') || has('pv1983.ends', 'dark.whole'), x('Personnel', 'Setor de pessoal'), x('Medal, collection of', 'Retirada de medalha'), x(
    'You have a medal waiting at the counter for what you did in the house of SCP-1983. The form has to be signed by a relative, because this medal is not given to people who can sign. We are looking at the rule. Meanwhile it is in the drawer with the staples.',
    'Há uma medalha sua no balcão, pelo que você fez na casa do SCP-1983. O recibo precisa da assinatura de um parente, porque essa medalha não costuma ser dada a quem ainda assina. Estamos vendo o que diz a norma. Enquanto isso, ela está na gaveta dos grampos.')),
  m('wall', () => num('rec.scp-063.best') > 0, x('Maintenance', 'Manutenção'), x('Hole in the bathroom', 'Buraco no banheiro'), x(
    'The repair slip about the wall of SCP-063 says “cause: brushing”. We do plaster, and we do pipes. The doctor on the other side asked us not to close it yet, because the light is better now. We will be back on Friday with a curtain.',
    'O pedido de conserto da parede do SCP-063 diz “causa: escovação”. Nós fazemos gesso e fazemos encanamento. O doutor do outro lado pediu para não fechar já, porque a luz melhorou. Voltamos na sexta com uma cortina.')),
  m('chair', () => num('rec.scp-2950.best') > 0, x('Training', 'Treinamento'), x('Question from the last class', 'Pergunta da última turma'), x(
    'One of the new employees asked why SCP-2950 needs a presentation if it is a chair. I said that all our chairs have one. Now they want to know when the presentation of the chair in the canteen is. Could you do Thursday?',
    'Um dos funcionários novos perguntou por que o SCP-2950 precisa de apresentação, se é uma cadeira. Eu disse que todas as nossas cadeiras têm. Agora querem saber quando é a da cadeira do refeitório. Você pode na quinta?')),
  m('polite', () => raw('1171.kind') === 'human', x('The window of SCP-1171', 'Janela do SCP-1171'), x('Dear human', 'Prezado humano'), x(
    'Dear human. I hope that your skeleton is well and that it stays inside. I have told my neighbours that I know one of you, and they moved their chairs away. Please do not take offence at them. The weather on this side is green.',
    'Prezado humano. Espero que o seu esqueleto esteja bem e continue do lado de dentro. Contei aos vizinhos que conheço um de vocês, e eles afastaram as cadeiras. Não leve a mal. O tempo deste lado está verde.')),

  // ---- cases
  job('999', 0, x('Corridor', 'Corredor'), x(
    'Some people on this floor had a bad day, and the coffee did not help. SCP-999 has noticed and is pulling at the door. Go along with it and see who they are. Wear something that can be washed.',
    'Tem gente neste andar que teve um dia ruim, e o café não resolveu. O SCP-999 já percebeu e está puxando a porta. Vá com ele ver quem é. Use uma roupa que possa lavar.')),
  job('914', 2, x('A key to turn', 'Uma chave para girar'), x(
    'The laboratory of SCP-914 has a shelf of ordinary things waiting to go through the machine. You choose the thing and you choose the setting. Write down what comes out, including when it is a disappointment.',
    'O laboratório do SCP-914 tem uma prateleira de coisas comuns esperando para passar pela máquina. Você escolhe a coisa e escolhe o ajuste. Anote o que sair, mesmo quando for uma decepção.')),
  job('529', 3, x('Cat in corridor four', 'Gata no corredor quatro'), x(
    'SCP-529 has been asking for attention since eight. There is a lunch box with cheese on the shelf. If she falls asleep on you, you are excused from the rest of the day.',
    'A SCP-529 está pedindo carinho desde as oito. Tem uma marmita com queijo ali perto. Se ela dormir encostada em você, o resto do seu dia está abonado.')),
  job('294', 4, x('Break room, second floor', 'Copa do segundo andar'), x(
    'The keyboard of SCP-294 has to be tested after the last cleaning. Ask for a coffee. After that, ask for something that is not a drink and see what comes in the cup. The guard on duty knows what must not be drunk.',
    'O teclado do SCP-294 precisa de teste depois da última limpeza. Peça um café. Depois peça uma coisa que não seja de beber e veja o que vem no copo. Quem está de guarda sabe o que não pode ser bebido.')),
  job('2950', 5, x('Class of seven', 'Turma de sete'), x(
    'Seven new employees are waiting in the room of SCP-2950 and the usual instructor is off sick. The text is one sentence long. Say it as many times as they need.',
    'Tem sete funcionários novos esperando na sala do SCP-2950, e quem dá essa aula está de atestado. O texto é uma frase só. Repita quantas vezes precisar.'), x('Training', 'Treinamento')),
  job('105', 7, x('A favour for Iris', 'Um pedido da Iris'), x(
    'SCP-105 is called Iris and prefers that you use the name. She needs some photographs of the room next door, because she can only reach what is in the picture. The camera is on the table. Give the photos to her in person.',
    'A SCP-105 se chama Iris e prefere que você use o nome. Ela precisa de umas fotos da sala ao lado, porque só alcança o que aparece na foto. A câmera está em cima da mesa. Entregue as fotos na mão dela.')),
  job('1370', 9, x('Conquest of the day', 'A conquista do dia'), x(
    'SCP-1370 has announced that it will take over the Site today. It says so most days. It needs a rival, and the clock on the wall is free. Lock the case when you finish.',
    'O SCP-1370 avisou que vai dominar o Sítio hoje. Ele avisa quase todo dia. Precisa de adversário, e o relógio da parede está disponível. Tranque a vitrine quando terminar.')),
  job('085', 12, x('Red pencil', 'Lápis vermelho'), x(
    'The sheet of Cassy, of SCP-085, is almost blank. Ruth will lend you the red pencil. You do not need to know how to draw. She can sit on a crooked chair too.',
    'A Cassy, do SCP-085, está com a folha quase em branco. A Ruth empresta o lápis vermelho. Não precisa saber desenhar. Uma cadeira torta continua servindo para ela sentar.')),
  job('049', 15, x('Dinner, one place free', 'Jantar, sobrou um lugar'), x(
    'Dr. Hamm cannot have dinner with SCP-049 this week and asked for somebody to go instead. Bring a question. Answer his with care, because he writes things down. There is a button on the table, and there are guards behind the door.',
    'O Dr. Hamm não vai poder jantar com o SCP-049 esta semana e pediu que outra pessoa fosse. Leve uma pergunta. Responda às dele com cuidado, porque ele anota. Tem um botão na mesa e guardas atrás da porta.')),
  job('3008', 20, x('Lamp for the archive', 'Luminária para o arquivo'), x(
    'The archive needs a lamp, and the store of SCP-3008 is the closest one. Look at the clock on the wall when you go in. The staff are polite until ten at night. If you find a town made of shelves, knock.',
    'O arquivo precisa de uma luminária, e a loja do SCP-3008 é a mais perto. Olhe o relógio quando entrar. Os funcionários são educados até as dez da noite. Se achar uma vila feita de estantes, bata antes de entrar.'), x('The archive', 'Arquivo')),

  // ---- should not have arrived
  odd('next-week', () => pages() >= 4, x('Night team, corridor six', 'Plantão, corredor seis'), x('Thursday of next week', 'Quinta-feira da semana que vem'), x(
    'Thank you for what you did on Thursday of next week. The corridor is clean now, and the door closes properly. We should have told you to bring a second flashlight, so we are telling you.',
    'Obrigado pelo que você fez na quinta-feira da semana que vem. O corredor já está limpo, e a porta voltou a fechar. Faltou avisar que era bom levar outra lanterna, então fica o aviso.')),
  odd('own-hand', () => num('shift.nights') > 0, x('You', 'Você'), x('Reminder', 'Lembrete'), x(
    'This reminder was scheduled from your desk last Tuesday at 3:12. It says: look at the number on the door before you go in. According to the front desk, last Tuesday at 3:12 your room was locked from the outside.',
    'Este lembrete foi agendado na sua mesa, na terça passada, às 3h12. Ele diz: olhe o número da porta antes de entrar. Segundo a portaria, na terça passada, às 3h12, a sua sala estava trancada por fora.')),
  odd('warranty', () => seen('426'), x('Household appliances, customer service', 'Eletrodomésticos, atendimento'), x('Dear toaster', 'Prezada torradeira'), x(
    'Dear toaster. Your two-year warranty has ended. We are glad to know that you still toast on both sides. In case of smoke, unplug yourself and wait for a technician.',
    'Prezada torradeira. A sua garantia de dois anos terminou. Ficamos contentes em saber que você ainda doura dos dois lados. Em caso de fumaça, retire-se da tomada e aguarde a assistência técnica.')),
  odd('other-side', () => typeof raw('1437.last') === 'string' && raw('1437.last') !== 'none', x('Receiving, the other Site', 'Recebimento, o outro Sítio'), x('Please aim to the left', 'Mirem mais para a esquerda'), x(
    'To whoever works at the top of the hole of SCP-1437. Down here it is also called SCP-1437, and it is also a hole. What you throw lands on the table where we have lunch. Could you aim a little to the left? Your left.',
    'Para quem trabalha na beira do SCP-1437. Aqui ele também se chama SCP-1437 e também é um buraco. O que vocês jogam cai na mesa em que a gente almoça. Dá para mirar um pouco mais para a esquerda? A esquerda de vocês.')),
  odd('auto-reply', () => pages() >= 10, x('Automatic reply', 'Resposta automática'), x('Out of the office', 'Fora do escritório'), x(
    'I am out of the office until 31 February and will not be reading messages. For urgent matters, speak to the person who sits next to me. That desk is also empty, but it answers.',
    'Estou fora do escritório até 31 de fevereiro e não vou ler mensagens. Se for urgente, fale com a mesa ao lado da minha. Ela também está vazia, mas atende.')),
  odd('room-nine', () => pages() >= 7, x('Room 9', 'Sala 9'), x('For Dr. Amaral only', 'Só para a Dra. Amaral'), x(
    'Dr. Amaral, it worked. We put the clock back at noon and it did not complain. Your sandwich is in the fridge with a label on it. Please do not mention the label to the person who is reading this.',
    'Dra. Amaral, deu certo. Pusemos o relógio de volta ao meio-dia e ele não reclamou. O seu sanduíche está na geladeira, com etiqueta. Por favor, não comente a etiqueta com quem estiver lendo isto.')),
]
