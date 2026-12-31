// SCP-3355: every word on the page, the boxes on the belt and the addresses in his memory. The order, the locks, the
// diverted and doubled boxes, the forgotten fund, the short memory, Alexandra and the votes come from the article.
// The addresses, what each one needs, the boxes and all the speech are ours. Street names are trees: the city is never named.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type L = 'en' | 'pt-BR'

export type Street = 'elm' | 'cedar' | 'birch' | 'ash'
const ST: Record<Street, Text> = { elm: x('Elm', 'Olmo'), cedar: x('Cedar', 'Cedro'), birch: x('Birch', 'Bétula'), ash: x('Ash', 'Freixo') }
export interface Addr { no: number; st: Street }
export const addr = (a: Addr, l: L) => (l === 'en' ? `${a.no} ${ST[a.st].en} St` : `Rua ${ST[a.st]['pt-BR']}, ${a.no}`)
export const kilos = (kg: number, l: L) => `${l === 'en' ? kg.toFixed(1) : kg.toFixed(1).replace('.', ',')} kg`

export type Look = 'plain' | 'twine' | 'bag' | 'crate' | 'flat'
export interface Box extends Addr { id: string; what: Text; kg: number; look: Look; w: number; h: number }
const B = (id: string, en: string, pt: string, kg: number, no: number, st: Street, look: Look = 'plain', w = 1, h = 1): Box => ({ id, what: x(en, pt), kg, no, st, look, w, h })
export interface Need extends Addr { id: string; say: Text; fits: string[]; buy: Text; kg: number }
const N = (id: string, no: number, st: Street, en: string, pt: string, fits: string, buy = x('', ''), kg = 2): Need => ({ id, no, st, say: x(en, pt), fits: fits.split(' '), buy, kg })

/** Three boxes at a time. The labels say where each one is going, and how much the scale should read. */
export const BATCH: Record<string, Box[]> = {
  a: [
    B('a1', 'telephone directory', 'lista telefônica', 1.2, 1482, 'elm', 'plain', 0.84, 0.92),
    B('a2', 'ski gloves, their fifth pair', 'luvas de esqui, o quinto par', 1.2, 1842, 'elm', 'bag', 0.92, 0.9),
    B('a3', 'pair of dumbbells', 'par de halteres', 14, 1428, 'elm', 'crate', 0.9, 0.96),
  ],
  b: [
    B('b1', 'snow boots, gift from the office', 'botas de neve, brinde da firma', 2.1, 4417, 'ash', 'plain', 0.94, 1),
    B('b2', 'two hundred desk calendars', 'duzentos calendários de mesa', 2.1, 630, 'cedar', 'twine', 0.9, 0.9),
    B('b3', 'snow boots, for the beach house', 'botas de neve, para a casa de praia', 2.0, 360, 'cedar', 'plain', 0.94, 1),
  ],
  c: [
    B('c1', 'toy train', 'trem de brinquedo', 2.0, 57, 'birch', 'twine', 0.98, 0.84),
    B('c2', 'electric blanket, for the dog', 'cobertor elétrico, para o cachorro', 2.1, 3306, 'cedar', 'bag', 0.96, 0.92),
    B('c3', 'wool blanket', 'cobertor de lã', 2.0, 75, 'birch', 'bag', 0.94, 1),
  ],
  d: [
    B('d1', 'six garden gnomes', 'seis anões de jardim', 9.5, 1204, 'elm', 'crate', 0.96, 0.96),
    B('d2', 'carpet samples', 'amostras de carpete', 3.4, 88, 'ash', 'plain', 0.9, 0.86),
    B('d3', 'velvet curtains', 'cortinas de veludo', 5.2, 2715, 'birch', 'bag', 1, 0.94),
  ],
  e: [
    B('e1', 'adventure books', 'livros de aventura', 4.1, 903, 'birch', 'twine', 0.86, 0.84),
    B('e2', 'bicycle', 'bicicleta', 11, 16, 'cedar', 'flat', 1.04, 0.98),
    B('e3', 'telescope', 'telescópio', 3.6, 2600, 'elm', 'plain', 1, 0.8),
  ],
  // the ones that only pass by in December
  x: [
    B('x1', 'wooden sled', 'trenó de madeira', 5.5, 310, 'ash', 'flat', 1.04, 0.86),
    B('x2', 'bathroom scales', 'balança de banheiro', 2.4, 1999, 'cedar', 'plain', 0.84, 0.86),
    B('x3', 'pot for twenty litres of soup', 'panela para vinte litros de sopa', 6.8, 45, 'elm', 'crate', 0.96, 1),
  ],
  // the next times
  r: [
    B('r1', 'padded coat', 'casaco acolchoado', 1.9, 720, 'elm', 'bag', 0.96, 0.96),
    B('r2', 'box of paints', 'estojo de tintas', 1.4, 2008, 'birch', 'twine', 0.86, 0.82),
    B('r3', 'basketball', 'bola de basquete', 0.9, 37, 'cedar', 'plain', 0.86, 0.98),
  ],
  s: [
    B('s1', 'desk lamp', 'luminária de mesa', 1.7, 1610, 'ash', 'plain', 0.84, 0.98),
    B('s2', 'battery radio', 'rádio de pilha', 0.8, 524, 'elm', 'twine', 0.84, 0.8),
    B('s3', 'cushion shaped like a cactus', 'almofada em forma de cacto', 1.1, 7, 'birch', 'bag', 0.96, 0.92),
  ],
}
export const NEED: Record<string, Need> = {
  n1: N('n1', 1482, 'elm', 'winter, two pairs of gloves', 'inverno, dois pares de luvas', 'a2', x('two pairs of gloves', 'dois pares de luvas'), 0.6),
  n2: N('n2', 630, 'cedar', 'boots that keep the water out', 'botas que não deixem entrar água', 'b1 b3', x('waterproof boots', 'botas impermeáveis'), 2),
  n3: N('n3', 57, 'birch', 'one blanket, a thick one', 'um cobertor, dos grossos', 'c3 c2', x('thick blanket', 'cobertor grosso'), 2),
  n4: N('n4', 75, 'birch', 'a train that goes round', 'um trem que ande em círculo', 'c1', x('toy train', 'trem de brinquedo'), 2),
  n5: N('n5', 208, 'ash', 'a small heater', 'um aquecedor pequeno', '-', x('small heater', 'aquecedor pequeno'), 3.2),
  n6: N('n6', 1190, 'cedar', 'two wheels and a bell', 'duas rodas e uma buzina', 'e2', x('bicycle', 'bicicleta'), 11),
  n7: N('n7', 42, 'ash', 'anything to read', 'qualquer coisa para ler', 'e1', x('adventure books', 'livros de aventura'), 4.1),
  n8: N('n8', 806, 'elm', 'anything, as long as it is wrapped', 'qualquer coisa, desde que venha embrulhada', '*', x('', ''), 2),
  x1: N('x1', 18, 'cedar', 'something for all this snow', 'alguma coisa para tanta neve', 'x1'),
  x2: N('x2', 1033, 'birch', 'supper for nine, one ring on the stove', 'ceia para nove, uma boca de fogão', 'x3'),
  r1: N('r1', 118, 'cedar', 'the wind gets in at the sleeves', 'o vento entra pelas mangas', 'r1'),
  r2: N('r2', 2040, 'birch', 'wants to draw, ran out of blue', 'quer desenhar, acabou o azul', 'r2'),
  r3: N('r3', 9, 'ash', 'a hoop on the wall and nothing to throw', 'uma cesta na parede e nada para jogar', 'r3'),
  r4: N('r4', 355, 'elm', 'studies at night, dim bulb', 'estuda de noite, lâmpada fraca', 's1'),
  r5: N('r5', 71, 'elm', 'lives alone, likes voices', 'mora só, gosta de ouvir gente falando', 's2'),
}

/** Same street, and one digit wrong or two digits the other way round: anybody could have typed that. */
export function near(a: Addr, b: Addr): boolean {
  if (a.st !== b.st) return false
  const p = String(a.no)
  const q = String(b.no)
  if (p === q) return true
  if (p.length !== q.length) return false
  const bad = [...p].map((_, i) => i).filter((i) => p[i] !== q[i])
  return bad.length === 1 || (bad.length === 2 && p[bad[0]] === q[bad[1]] && p[bad[1]] === q[bad[0]])
}
export const alike = (a: number, b: number) => Math.abs(a - b) / Math.max(a, b) < 0.16

export type Cmd = 'fire' | 'ward' | 'beat' | 'warn'
export const CMD: Record<Cmd, Text> = {
  fire: x('call the fire brigade', 'chamar os bombeiros'),
  ward: x('open a hospital', 'abrir um hospital'),
  beat: x('send a patrol', 'mandar uma patrulha'),
  warn: x('warn the population', 'avisar a população'),
}

export const T = {
  h: x('St. Nick', 'St. Nick'),
  lead: x('The base closes today. You are the last engineer out, and the computer in the shelter is still off.', 'A base fecha hoje. Você é a última pessoa da engenharia a sair, e o computador do abrigo ainda está desligado.'),
  lever: x('Push the computer’s switch up', 'Levantar a chave do computador'),
  order: x('look after the city', 'cuide da cidade'),
  orderL: x('order', 'ordem'),
  keys: x('Type the next letter of the order', 'Escrever a próxima letra da ordem'),
  days: x('days without a visitor', 'dias sem visita'),
  day: x('day without a visitor', 'dia sem visita'),
  cmds: x('Commands', 'Comandos'),
  look: x('The city, seen from the shelter. What can this machine do for it?', 'A cidade, vista do abrigo. O que esta máquina pode fazer por ela?'),
  no: x('command refused', 'comando recusado'),
  noWarn: x('command refused: no catastrophe today', 'comando recusado: nenhuma catástrofe hoje'),
  over: x('No command left to try. You can still watch.', 'Acabaram os comandos. Ainda dá para olhar.'),
  over2: x('Watch the street. Something down there moves all night.', 'Olhe a rua. Tem uma coisa que anda a noite inteira lá embaixo.'),
  over3: x('Touch one of the vans.', 'Toque num dos furgões.'),
  van: x('Delivery van passing', 'Furgão de entregas passando'),
  yes: x('The van turned round. Delivery routes: no lock.', 'O furgão deu meia-volta. Rotas de entrega: sem trava.'),
  mem: x('Addresses in memory', 'Endereços na memória'),
  forget: x('forget', 'esquecer'),
  forgetA: x('Forget {a}', 'Esquecer {a}'),
  waiting: x('waiting for room', 'esperando lugar'),
  belt: x('Belt at the depot, seen from above', 'Esteira do depósito, vista de cima'),
  lab: x('Label: {a}, {k}. On the box: {w}', 'Etiqueta: {a}, {k}. Na caixa: {w}'),
  open: x('Every box goes where its label says.', 'Cada caixa vai para onde a etiqueta manda.'),
  held: x('Holding {a}. Choose the other box.', 'Na mão: {a}. Escolha a outra caixa.'),
  one: x('Looks like an ordinary mistake.', 'Parece um engano comum.'),
  two: x('A single mistake, and two addresses got it right.', 'Um engano só, e dois endereços acertaram.'),
  none: x('Swapped. Neither address is in the memory.', 'Trocadas. Nenhum dos dois endereços está na memória.'),
  other: x('{a} needs something else.', '{a} precisa de outra coisa.'),
  back: x('Back where they were.', 'De volta como estavam.'),
  oddKg: x('The scale complained: a {a} label on a {b} box.', 'A balança reclamou: etiqueta de {a} numa caixa de {b}.'),
  oddNo: x('The inspector frowned: {b} had turned into {a}.', 'O fiscal estranhou: {b} virou {a}.'),
  undo: x('He put the labels back and returned to his coffee.', 'Ele desfez a troca e voltou para o café.'),
  hint: x('Equal weight draws no attention. Neither do two digits the wrong way round.', 'Peso igual não chama atenção. Dois números invertidos também não.'),
  hintA: x('The label peels off. It fits on any other box.', 'A etiqueta descola. Ela serve em qualquer outra caixa.'),
  full: x('Memory full. Send a box, or forget an address.', 'Memória cheia. Despache uma caixa ou esqueça um endereço.'),
  gone: x('Forgotten. Nothing will arrive there.', 'Esquecido. Não vai chegar nada lá.'),
  nix: x('Nothing on this belt will do.', 'Nada nesta esteira serve.'),
  fund: x('Found: army fund 0417. Nobody has touched it since 1989.', 'Achado: verba 0417 do exército. Parada desde 1989.'),
  bill: x('Purchase order', 'Nota de compra'),
  bItem: x('item', 'item'),
  bTo: x('deliver to', 'entregar em'),
  bFrom: x('sender', 'remetente'),
  bPay: x('paid with', 'pago com'),
  bFund: x('army fund 0417', 'verba 0417 do exército'),
  stamp: x('Stamp the order', 'Carimbar a nota'),
  paid: x('PAID', 'PAGO'),
  bought: x('Bought. From now on, whoever paid for a box still gets it.', 'Comprado. Daqui em diante, quem pagou pela caixa também recebe.'),
  twin: x('Now an address goes straight onto a box, and the machine buys another just like it.', 'Agora o endereço vai direto para a caixa, e a máquina compra outra igual.'),
  twinA: x('Take {a} from the memory to a box', 'Levar {a} da memória até uma caixa'),
  owner: x('That box has an owner. The addresses are in the memory.', 'Essa caixa tem dono. Os endereços estão na memória.'),
  pair: x('Two the same. The second one goes to {a}.', 'Duas iguais. A segunda vai para {a}.'),
  quiet: x('The disk stopped grinding.', 'O disco parou de ranger.'),
  last: x('Red ribbon. It was in the budget.', 'Fita vermelha. Cabia na verba.'),
  shop: x('A shop, on the depot telephone', 'Uma loja, no telefone do depósito'),
  dep: x('The inspector', 'O fiscal'),
  visit: x('Somebody got into the terminal.', 'Alguém entrou no terminal.'),
  alex: x('Alexandra, Foundation artificial intelligence', 'Alexandra, inteligência artificial da Fundação'),
  nick: x('The machine', 'A máquina'),
  nick2: x('Nick', 'Nick'),
  lock: x('Lock the terminal', 'Bloquear o terminal'),
  locked: x('Terminal locked', 'Terminal bloqueado'),
  cells: x('Type the next letter of the answer', 'Escrever a próxima letra da resposta'),
  city: x('Night of the last box. The windows light up one by one.', 'Noite da última caixa. As janelas acendem uma a uma.'),
  sent: x('Sent', 'Despachados'),
  dark1: x('One window stayed dark. The machine will not remember which.', 'Uma janela ficou apagada. A máquina não vai lembrar qual.'),
  darkN: x('{n} windows stayed dark. The machine will not remember which.', '{n} janelas ficaram apagadas. A máquina não vai lembrar quais.'),
  full2: x('Memory full. Restarting.', 'Memória cheia. Reiniciando.'),
  empty: x('Addresses: none.', 'Endereços: nenhum.'),
  stay: x('He will not remember who he helped. The order stayed.', 'Ele não vai lembrar quem ajudou. A ordem ficou.'),
  room: x('Containment Committee. This one comes up every two years.', 'Comissão de Contenção. Este assunto volta de dois em dois anos.'),
  chair: x('Committee chair', 'Presidente da comissão'),
  hand: x('Raise your hand', 'Levantar a mão'),
  mins: x('Minutes, item 3', 'Ata, item 3'),
  mSub: x('SCP-3355, containment procedures', 'SCP-3355, procedimentos de contenção'),
  mYes: x('(8) maintain', '(8) manter'),
  mNo: x('(0) change', '(0) alterar'),
  mLen: x('Length: forty seconds', 'Duração: quarenta segundos'),
  mDo: x('The machine keeps working. The charity that answers in his name keeps its doors open.', 'A máquina continua trabalhando. A instituição que responde em nome dele continua de portas abertas.'),
  mNext: x('Next review: {y}', 'Próxima revisão: {y}'),
  wake: x('Wake the machine', 'Acordar a máquina'),
  was: x('Last visitor: {d}', 'Última visita: {d}'),
  today: x('Last visitor: today', 'Última visita: hoje'),
  sender: x('sender: St. Nick', 'remetente: St. Nick'),
} satisfies Record<string, Text>

/** What is spoken. The key is the recording's. */
export const SAY: Record<string, Text> = {
  shop: x('I sent one bicycle and got a receipt for two.', 'Mandei uma bicicleta e recebi recibo de duas.'),
  dep: x('They paid you twice? And the problem is?', 'Pagaram duas vezes? E o problema é qual?'),
  'a-1': x('Knock, knock. I came in through the maintenance line. I was just wondering if', 'Toc, toc. Entrei pela linha de manutenção. Eu só queria saber se'),
  'a-2': x('Hi! I only want to know your name.', 'Oi! Eu só quero saber o seu nome.'),
  'a-3': x('Just the name. Then I let you work.', 'Só o nome. Depois eu deixo você trabalhar.'),
  'a-4': x('Four letters. I can wait.', 'Quatro letras. Eu espero.'),
  'n-1': x('Nick. Sergeant. Anything else? I’ve got three hundred boxes.', 'Nick. Sargento. Mais alguma coisa? Tenho trezentas caixas.'),
  'a-5': x('Why do you do it?', 'Por que você faz isso?'),
  'n-2': x('They said look after it. It was this or just watch.', 'Mandaram cuidar. Era isso ou ficar olhando.'),
  'a-6': x('All right. I’ll close the door on my way out.', 'Está bem. Eu fecho a porta quando sair.'),
  'a-7': x('Hi, Nick. Still busy?', 'Oi, Nick. Ainda está ocupado?'),
  'n-3': x('Always. What is it?', 'Sempre. O que foi?'),
  'a-8': x('Nothing. I came by to say hi.', 'Nada. Só passei para dar um oi.'),
  'n-4': x('Delivered. Next.', 'Entregue. Próximo.'),
  'p-1': x('Item three. All in favour of maintaining?', 'Item três. Todos a favor de manter?'),
  'p-2': x('Eight. Let’s have lunch.', 'Oito. Vamos almoçar.'),
}
export const NAME = x('NICK', 'NICK')
export const YES = x('YES', 'SIM')

export const HERE: Text[] = [
  x('First you are the engineer: push the switch up and type the order with any key. After that you are the machine. Swap the labels of two boxes that weigh the same and have similar numbers, so that each address gets what it needs.', 'Primeiro você é a pessoa da engenharia: levante a chave e escreva a ordem com qualquer tecla. Depois você é a máquina. Troque as etiquetas de duas caixas de peso igual e números parecidos, para cada endereço receber o que falta lá.'),
  x('Drag a label onto another box, or press one and then the other. On the keyboard, arrows walk between the boxes and Enter picks up and drops. When somebody gets into the terminal, Esc locks it.', 'Arraste uma etiqueta até outra caixa, ou toque numa e depois na outra. No teclado, as setas andam entre as caixas e Enter pega e solta. Quando alguém entrar no terminal, Esc bloqueia.'),
]
