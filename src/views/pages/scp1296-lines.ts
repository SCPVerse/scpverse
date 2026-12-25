// SCP-1296: every word on the page. The two tests of the file that are not for laughing are left out of it.
import type { Text } from '../../ui/scp-page'
import type { Price, Word } from './scp1296-herd'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** On the leaflet, how the salesman repeats it, and what is written by hand on the delivery slip. */
export const WORD: Record<Word, { ad: Text; say: Text; note: Text }> = {
  three: { ad: x('THREE', 'TRÊS'), say: x('Three.', 'Três.'), note: x('Three. Count them.', 'São três. Pode contar.') },
  big: { ad: x('BIG', 'GRANDE'), say: x('Big.', 'Grande.'), note: x('Too tall for the rack. She walked behind the car.', 'Não coube no bagageiro. Veio a pé, atrás do carro.') },
  small: { ad: x('SMALL', 'PEQUENA'), say: x('Small.', 'Pequena.'), note: x('She came in the glove box.', 'Veio no porta-luvas.') },
  blue: { ad: x('BLUE', 'AZUL'), say: x('Blue.', 'Azul.'), note: x('Wet paint.', 'Tinta fresca.') },
  robot: { ad: x('ROBOT', 'ROBÔ'), say: x('Robot.', 'Robô.'), note: x('She eats grass too. We do not know why.', 'Também come capim. Não sabemos por quê.') },
  alpaca: { ad: x('ALPACA', 'ALPACA'), say: x('An alpaca.', 'Uma alpaca.'), note: x('Do not pull the label.', 'Não puxe a etiqueta.') },
  invisible: { ad: x('INVISIBLE', 'INVISÍVEL'), say: x('Invisible.', 'Invisível.'), note: x('She is at the end of the rope.', 'Está na ponta da corda.') },
  fast: { ad: x('FAST', 'RÁPIDA'), say: x('Fast.', 'Rápida.'), note: x('She was here a moment ago.', 'Estava aqui agora mesmo.') },
  used: { ad: x('USED', 'USADA'), say: x('Used.', 'Usada.'), note: x('Only one owner, a retired lady.', 'Única dona, uma senhora aposentada.') },
  lawyer: { ad: x('A LAWYER', 'ADVOGADA'), say: x('A lawyer.', 'Advogada.'), note: x('She charges by the hour.', 'Cobra por hora.') },
  elegant: { ad: x('ELEGANT', 'ELEGANTE'), say: x('Elegant.', 'Elegante.'), note: x('The tie is included.', 'A gravata vai junto.') },
  grumpy: { ad: x('IN A BAD MOOD', 'DE MAU HUMOR'), say: x('In a bad mood.', 'De mau humor.'), note: x('Do not stand in front of her.', 'Não fique na frente dela.') },
}
export const PLAIN = { say: x('One llama. Nothing special.', 'Uma lhama. Comum.'), note: x('A llama.', 'Uma lhama.') }
export const ONE = x('One llama.', 'Uma lhama.')
/** The same figure in both languages. `n` is what the slip shows. */
export const PRICE: Record<Price, { n: Text; say: Text }> = {
  '4500': { n: x('45.00', '45,00'), say: x('Forty-five.', 'Quarenta e cinco.') },
  '3300': { n: x('33.00', '33,00'), say: x('Thirty-three.', 'Trinta e três.') },
  '1700': { n: x('17.00', '17,00'), say: x('Seventeen.', 'Dezessete.') },
  '1140': { n: x('11.40', '11,40'), say: x('Eleven forty.', 'Onze e quarenta.') },
  '90': { n: x('0.90', '0,90'), say: x('Ninety cents.', 'Noventa centavos.') },
  '20802': { n: x('208.02', '208,02'), say: x('Two hundred and eight, and two cents.', 'Duzentos e oito, e dois centavos.') },
  '356190': { n: x('3,561.90', '3.561,90'), say: x('Three thousand, five hundred and sixty-one, ninety.', 'Três mil, quinhentos e sessenta e um e noventa.') },
  '1200': { n: x('12.00', '12,00'), say: x('Twelve.', 'Doze.') },
}
/** The salesman, on the telephone. */
export const MAN = {
  hello: x('Dial-a-Llama. Do you want a llama?', 'Disque-Lhama. Quer uma lhama?'),
  sure: x('You want a llama. Yes, or yes?', 'Você quer uma lhama. Sim ou sim?'),
  bye: x('Then what are you calling for?', 'Então ligou para quê?'),
  which: x('Which kind?', 'Qual?'),
  firm: x('We sell llamas. Was that all?', 'A gente vende lhama. Era isso?'),
  two: x('Two questions. Do you want one, and which kind. Neither of them was yours.', 'São duas perguntas: se quer e qual. Nenhuma das duas é sua.'),
  full: x('Three words. That is what fits on the slip.', 'Três palavras. É o que cabe no papel.'),
  go: x('Go wherever you like. The car will find you.', 'Pode ir aonde quiser. O carro acha.'),
  out: x('It has already left.', 'Já saiu.'),
} satisfies Record<string, Text>
export type ManKey = keyof typeof MAN
/** The driver: one person, with another face every time. */
export const DRIVER = [
  x('Llama for you. Sign here. The rest are other deliveries.', 'Lhama para você. Assina aqui. As outras são de outras entregas.'),
  x('They told me you had moved. Sign here.', 'Me avisaram que você tinha saído de lá. Assina aqui.'),
  x('I deliver on Everest, I can deliver here. Sign.', 'Eu entrego no Everest, entrego aqui também. Assina.'),
  x('No, I cannot swap her for that one. Sign here.', 'Não, não dá para trocar por aquela. Assina aqui.'),
]
export const FAKE = x('Alpaca, as ordered. Don’t pull the label.', 'Alpaca, conforme o pedido. Não puxa a etiqueta.')
export const TIGHT = x('Tight spot. I have parked in worse. Sign here.', 'Lugar apertado. Já parei em pior. Assina aqui.')
export const VET = [
  x('They are llamas. I ran the tests. They are just llamas. Please stop ordering.', 'São lhamas. Fiz o exame. São só lhamas. Parem de pedir.'),
  x('Another one. It is a llama. I am going to need more field.', 'Mais uma. É lhama. Vou precisar de mais pasto.'),
]
export const T = {
  region: x('The parking lot booth', 'A guarita do estacionamento'),
  salesman: x('Salesman', 'Atendente'), driver: x('Driver', 'Motorista'), vet: x('Biologist', 'Biólogo'),
  head: x('LLAMA?', 'LHAMA?'),
  sub: x('WE DELIVER. ANYWHERE.', 'ENTREGAMOS. EM QUALQUER LUGAR.'),
  foot: x('It was on every windscreen in the lot this morning.', 'Hoje cedo tinha um em cada carro do estacionamento.'),
  tear: x('Tear off a strip and call', 'Arrancar uma tira e ligar'),
  dial: x('DIAL', 'DISQUE'), strip: x('L-L-A-M-A', 'L-H-A-M-A'),
  yes: x('Yes, I do', 'Quero'), no: x('No', 'Não'), firm: x('Where do they come from?', 'De onde elas vêm?'),
  done: x('That is all', 'É só isso'),
  add: x('Say into the telephone: ', 'Dizer no telefone: '), takeBack: x('Take back: ', 'Tirar: '),
  into: x('Speak here', 'Fale aqui'),
  plan: x('IF THERE IS A FIRE', 'EM CASO DE INCÊNDIO'), you: x('you are here', 'você está aqui'),
  roof: x('Roof', 'Laje'), base: x('Archive, level −3', 'Arquivo, subsolo 3'), closet: x('Broom closet', 'Armário de vassouras'), booth: x('Booth', 'Guarita'), exit: x('Way out', 'Saída'), walk: x('Take a walk around the rest of the Site', 'Dar uma volta pelo resto do Sítio'),
  goTo: x('Go to: ', 'Ir para: '), stay: x('Wait here, in the booth', 'Esperar aqui, na guarita'), leave: x('Leave the Site. The car finds you on another page', 'Sair do Sítio. O carro acha você em outra página'),
  later: x('{t} later', '{t} depois'),
  open: x('Open the door', 'Abrir a porta'),
  slip: x('DELIVERY', 'ENTREGA'), total: x('Total', 'Total'), signHere: x('sign here', 'assine aqui'), signNow: x('Sign the slip', 'Assinar o canhoto'), given: x('DELIVERED', 'ENTREGUE'),
  field: x('Take her to the field', 'Levar para o pasto'), fields: x('Take them to the field', 'Levar para o pasto'), chase: x('Look for her in the field', 'Procurar no pasto'),
  see: x('See the field', 'Ver o pasto'), again: x('Tear off another strip', 'Arrancar outra tira'),
  narrow: x('Door: 80 cm', 'Porta: 80 cm'),
  brand: x('DIAL-A-LLAMA', 'DISQUE-LHAMA'),
  herdOf: x('The field behind the parking lot, with the llamas you ordered', 'O pasto atrás do estacionamento, com as lhamas que você pediu'),
} satisfies Record<string, Text>
/** How long it took, on the clock of the Site: from the tests in the file. */
export const TOOK = [x('Three minutes', 'Três minutos'), x('Seventeen minutes', 'Dezessete minutos'), x('One hour and thirteen minutes', 'Uma hora e treze minutos'), x('One hour and forty-three minutes', 'Uma hora e quarenta e três minutos')]
/** What is told to somebody who does not see the picture. */
export const TELL = {
  car: x('A blue car with llamas at the windows and on the roof has stopped in front of you.', 'Um carro azul, com lhamas nas janelas e no teto, parou na sua frente.'),
  shut: x('A horn, right behind the closet door.', 'Uma buzina, logo atrás da porta do armário.'),
  spit: x('She spits. The one beside her deserved it.', 'Ela cospe. A do lado mereceu.'),
  oldest: x('A horn, far away. The oldest one lifts her head first.', 'Uma buzina, longe. A mais antiga levanta a cabeça primeiro.'),
}
export const CAP = {
  horn: x('car horn', 'buzina'), engine: x('an old engine', 'um motor velho'), hum: x('llamas humming behind him', 'lhamas resmungando atrás dele'), click: x('he hung up', 'ele desligou'), breath: x('a deep breath', 'uma respirada funda'), spit: x('spit', 'cuspe'), far: x('car horn, far away', 'buzina, longe'),
}
export const HERE = [
  x('Tear off a strip, order a llama by telephone with the words of the leaflet, then try to be somewhere else when it arrives.', 'Arranque uma tira, encomende uma lhama por telefone com as palavras do folheto e tente estar em outro lugar quando ela chegar.'),
  x('Drag up to three words to the telephone, or press them. With the keyboard: Tab and Enter say a word, Backspace takes the last one back, and Enter signs the slip.', 'Arraste até três palavras para o telefone, ou encoste nelas. No teclado: Tab e Enter dizem uma palavra, Backspace retira a última, e Enter assina o canhoto.'),
  x('If you leave this page with an order on the way, the car finds you on another one, after three minutes or more. In calm mode, or with the alerts turned off, it waits for you here.', 'Se você sair desta página com um pedido a caminho, o carro acha você em outra, depois de três minutos ou mais. No modo calmo, ou com os alertas desligados, ele espera aqui.'),
]
export const FILE = {
  about: [
    x('A telephone service that delivers llamas, and the car it delivers them in: an old Russian sedan with bars on the roof, no rear seats, and the name of another maker on it. The company’s contact and slogans are painted on its sides.', 'Um serviço de telefone que entrega lhamas, e o carro da entrega: um sedã russo antigo, com bagageiro no teto, sem banco de trás e com o nome de outro fabricante. O contato e os slogans da empresa estão pintados nas laterais.'),
    x('The car turns up within two hours, wherever the customer is by then, even if they moved after calling. No limit to its reach was found. It only needs room to appear. The driver is one person whose looks vary, and there are always two to eight llamas more than were ordered.', 'O carro aparece em até duas horas, onde o cliente estiver, mesmo que tenha saído do lugar depois de ligar. Não acharam limite de distância. Só precisa de espaço para aparecer. O motorista é um só, com aparência que muda, e sempre vêm de duas a oito lhamas além das pedidas.'),
    x('Prices follow no pattern: three llamas cost 33 dollars, and one ordinary llama cost 45. A robot llama was ordered, and one came that behaves like any other. An alpaca was ordered, and a llama in disguise came. The salesman takes two questions, whether you want a llama and which kind, and hangs up on the rest.', 'O preço não segue padrão: três lhamas custaram 33 dólares, e uma comum custou 45. Pediram uma lhama robô, e veio uma que age como qualquer outra. Pediram uma alpaca, e veio uma lhama disfarçada. O atendente aceita duas perguntas, se você quer uma lhama e de que tipo, e desliga na cara de quem insiste em outras.'),
  ],
  contain: [
    x('The contact details are kept in a secure archive, and orders are placed only as planned tests, in a remote area. Whoever comes across the service outside the Foundation is looked into, one case at a time.', 'O contato fica num arquivo seguro, e só se faz pedido como teste planejado, numa área afastada. Quem topa com o serviço fora da Fundação é investigado, caso a caso.'),
    x('The car cannot be followed. Trackers stop working as soon as it is out of sight. The llamas from the tests are ordinary animals: they are studied, and the Foundation does not keep them.', 'Não dá para seguir o carro. Os rastreadores param assim que ele some de vista. As lhamas dos testes são animais comuns: são estudadas, e a Fundação não fica com elas.'),
  ],
}
export const OURS = x('The leaflet and its words, the strips, the clothes, the faces of the driver, the blue of the car, the booth, the field and its biologist are SCPVerse creations. So are most of the prices. In the file, the disguise of the alpaca was not knitted.', 'O folheto e as palavras dele, as tiras, as roupas, as caras do motorista, o azul do carro, a guarita, o pasto e o biólogo são criação do SCPVerse. A maior parte dos preços também. Na ficha, o disfarce da alpaca não era de tricô.')
