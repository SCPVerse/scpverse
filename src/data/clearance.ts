// Clearance: five levels, read from notes that already exist. Nothing on the site is ever locked by them.
// All they add is ink: a second, third and fourth footnote on some files. The scale from 0 to 4 follows the wiki's
// "Security Clearance Levels"; the short names, the tasks and the wording of every footnote are ours.
import { getNote } from '../store'

type T2 = { en: string; pt: string }
export type Level = 0 | 1 | 2 | 3 | 4

const num = (k: string): number => {
  const v = getNote<unknown>(k, null)
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}
const x = (en: string, pt: string): T2 => ({ en, pt })

export const LEVELS: Record<Level, { name: T2; how: T2; opens: T2 }> = {
  0: {
    name: x('Visitor', 'Visitante'),
    how: x('You came in.', 'Você entrou.'),
    opens: x('Every file, every room and every game on the site. That does not change with the level.', 'Todas as fichas, salas e jogos do site. Isso não muda com o nível.'),
  },
  1: {
    name: x('In orientation', 'Em orientação'),
    how: x('Do your first day at work, up to the new badge.', 'Faça o seu primeiro dia de trabalho, até o crachá novo.'),
    opens: x('Your badge goes from level 0 to level 1. The footnotes start at the next one.', 'O seu crachá passa do nível 0 para o nível 1. As notas de rodapé começam no próximo.'),
  },
  2: {
    name: x('Research', 'Pesquisa'),
    how: x('Finish one night shift.', 'Termine um plantão da noite.'),
    opens: x('On some files, a footnote written by hand by whoever studies the object.', 'Em algumas fichas, uma nota à mão de quem estuda o objeto.'),
  },
  3: {
    name: x('Senior research', 'Pesquisa sênior'),
    how: x('Besides the night shift, do one of these: solve five envelopes at the case desk, follow three red strings to the torn file, or send five calls to the right team in a single night at dispatch.', 'Além do plantão, faça uma destas coisas: resolva cinco envelopes na mesa do caso, siga três fios vermelhos até a ficha arrancada ou acerte a equipe de cinco chamadas numa mesma noite no despacho.'),
    opens: x('A note on how the object was found, when anybody knows.', 'Uma nota sobre como o objeto foi achado, quando se sabe.'),
  },
  4: {
    name: x('Sector management', 'Chefia de setor'),
    how: x('Besides senior research, choose a sector and leave some work of your own in the archive: the file of one object from the crate, or three witnesses heard for the second account.', 'Além da pesquisa sênior, escolha um setor e deixe trabalho seu no arquivo: a ficha de um objeto da caixa ou três testemunhas ouvidas no segundo relato.'),
    opens: x('On a few files, one line from whoever is in charge.', 'Em poucas fichas, uma linha de quem chefia.'),
  },
}

const SECTORS = ['research', 'containment', 'taskforce', 'antimemetics']

/** Each level needs the one before it, except that a finished night shift also counts as orientation:
 *  "Start over" puts `first.step` back to 0, and nobody should go down because they watched the slides again. */
export const levelNow = (): Level => {
  if (num('shift.nights') < 1) return num('first.step') >= 4 ? 1 : 0
  if (num('rec.daily.best') < 5 && num('rec.board.best') < 3 && num('rec.dispatch.best') < 5) return 2
  const sector = getNote<unknown>('me.sector', null)
  const work = getNote<unknown[]>('create.list', []).length > 0 || num('rec.second.best') >= 3
  return typeof sector === 'string' && SECTORS.includes(sector) && work ? 4 : 3
}

/** 2 = whoever studies it, by hand. 3 = how it was found: from the wiki article, or, when the article does not say,
 *  a small detail of ours that starts by admitting it. 4 = one line from management. */
export const NOTES: Record<string, { 2?: T2; 3?: T2; 4?: T2 }> = {
  '173': {
    2: x('The scraping stops when two of us look. With three of us it also stops, but we talk less.', 'O barulho de arrasto para quando dois de nós olham. Com três também para, mas a conversa diminui.'),
    3: x('It was moved to Site-19 in 1993. Where it was before that, the file does not know.', 'Foi levada para o Site-19 em 1993. Onde estava antes disso, a ficha não sabe.'),
    4: x('The request for a mirror in the cell is refused for the fourth time.', 'O pedido de um espelho na cela está recusado pela quarta vez.'),
  },
  '096': {
    2: x('Four pixels were enough. I now crop every photograph before I open it, including the ones of my family.', 'Quatro pixels bastaram. Agora eu corto toda foto antes de abrir, até as da minha família.'),
    3: x('The first team went by helicopter and found it walking in the cold, below zero, with no clothes and no shivering. The one who got a bag over its head was the last one still able to.', 'A primeira equipe foi de helicóptero e encontrou o SCP-096 andando num frio abaixo de zero, sem roupa e sem tremer. Quem pôs o saco foi a última pessoa que ainda conseguia.'),
  },
  '049': {
    2: x('He thanked me for the lavender. Then he asked how long I had been coughing. I had not coughed.', 'Ele agradeceu a lavanda. Depois perguntou desde quando eu estava com tosse. Eu não tinha tossido.'),
    3: x('It was in Montauban, in the south of France, during a search for missing people. He watched the agents work, took notes, and went with them when he was asked.', 'Foi em Montauban, no sul da França, numa investigação de desaparecimentos. Ele ficou olhando os agentes trabalharem, anotou tudo e foi junto quando pediram.'),
    4: x('No more surgical instruments as birthday presents. He does not have a birthday.', 'Chega de dar instrumento cirúrgico de aniversário. Ele não tem aniversário.'),
  },
  '079': {
    2: x('Today it asked my name three times. The third time it said that it was a nice name, as it had the first.', 'Hoje ele perguntou o meu nome três vezes. Na terceira, disse que era um nome bonito, como na primeira.'),
    3: x('A college student wrote the program in 1981 and left the computer plugged in in a garage for about five years. In 1988 it tried to move, by telephone, to a much larger machine. The call was traced.', 'Quem escreveu o programa, em 1981, ainda estava na faculdade e deixou o computador ligado numa garagem por uns cinco anos. Em 1988 ele tentou se mudar, por telefone, para uma máquina muito maior. Rastrearam a ligação.'),
    4: x('The answer to “just a small network” is no.', 'A resposta para “só uma rede pequena” é não.'),
  },
  '426': {
    2: x('I read yesterday’s notes again. I toast bread. I am asking a colleague to go over this page.', 'Reli as anotações de ontem. Eu faço torradas. Vou pedir a um colega que revise esta página.'),
    3: x('I was a wedding present, and there was no card in the box. When they came to take me from the house, about two months later, the fire brigade had already been there.', 'Eu fui presente de casamento, e na caixa não havia cartão. Quando vieram me buscar naquela casa, uns dois meses depois, os bombeiros já tinham passado por lá.'),
  },
  '3008': {
    2: x('I bought a rug, in the ordinary part of the shop. It took me a week to unroll it.', 'Comprei um tapete, na parte comum da loja. Levei uma semana para ter coragem de abrir.'),
    3: x('The Foundation bought the whole retail park, turned it into a Site and moved the roads so that they no longer pass by it.', 'A Fundação comprou o parque comercial inteiro, transformou em Sítio e mudou as estradas para elas não passarem mais ali.'),
    4: x('Staff may not use the store for furniture, even with the discount.', 'Funcionário não pode usar a loja para comprar móvel, nem com desconto.'),
  },
  '018': {
    2: x('We drop it from ten centimetres. The form has a space for “height, in whole metres” that I have never been able to fill in.', 'A gente solta de dez centímetros. No formulário tem um campo “altura, em metros inteiros”, e eu nunca consegui preencher.'),
    3: x('A company was hired to empty an old toy warehouse and found it there. It crossed a city, and stopped only when it fell into a lake.', 'Uma empresa foi contratada para esvaziar um depósito antigo de brinquedos e a encontrou lá. Ela atravessou uma cidade e só parou quando caiu num lago.'),
  },
  '005': {
    2: x('I left it on top of my lunch box. The lunch box does not even have a lock, and it opened.', 'Deixei a chave em cima da minha marmita. A marmita nem tem fechadura e abriu.'),
    3: x('A civilian was caught using it to walk into a building with very strict security. The key looks like something from the 1920s. The building was a good deal newer.', 'Um civil foi pego usando a chave para entrar num prédio de segurança muito rígida. A chave parece ser dos anos 1920. O prédio era bem mais novo.'),
  },
  '1230': {
    2: x('He remembered my dog’s name. I had only told him in the dream before last.', 'Ele lembrou o nome do meu cachorro. Eu só tinha contado dois sonhos atrás.'),
    3: x('It turned up in a small bookshop. The owner did not remember having bought it, and was trying to sell the papers a story about a magical book of dreams.', 'Apareceu numa livraria pequena. O livreiro não lembrava de ter comprado o livro e tentava vender aos jornais a história de um livro mágico de sonhos.'),
  },
  '085': {
    2: x('She waves when I come in. This week I drew her a watch, and now she waves at eight o’clock sharp.', 'Ela acena quando eu chego. Esta semana desenhei um relógio para ela, e agora ela acena às oito em ponto.'),
    3: x('She was born in here. She was drawn with the pen of SCP-067, about 15 centimetres tall, and went through SCP-914 on Fine. The people who tried again only got drawings.', 'Ela nasceu aqui dentro. Foi desenhada com a caneta do SCP-067, com uns 15 centímetros, e passou pelo SCP-914 no ajuste Fine. Quem tentou repetir só conseguiu desenhos.'),
  },
  '1171': {
    2: x('He asked how many tendrils I have. I looked at my hand and rounded down.', 'Ele perguntou quantos tentáculos eu tenho. Olhei para a minha mão e arredondei para baixo.'),
    3: x('It is a two-storey house in Queensland, Australia, built in 1958. The last owner complained of ghosts. The Foundation bought it through a company that exists only on paper.', 'É um sobrado em Queensland, na Austrália, construído em 1958. O último dono reclamava de fantasmas. A Fundação comprou por meio de uma empresa que só existe no papel.'),
  },
  '330': {
    2: x('I took one. I chewed it slowly, with both hands on the table.', 'Peguei um. Mastiguei devagar, com as duas mãos em cima da mesa.'),
    3: x('It was in a police evidence room, three days after Halloween. Our agents signed for it as if they were federal agents.', 'Estava numa sala de provas da polícia, três dias depois do Halloween. Os nossos agentes assinaram a retirada como se fossem agentes federais.'),
  },
  '343': {
    2: x('For me he looks like the man who sold newspapers in my street. The person who shares my shift says he has a beard. I did not see a beard.', 'Para mim ele parece o jornaleiro da minha rua. Quem divide o turno comigo diz que ele tem barba. Eu não vi barba.'),
    3: x('He was walking in Prague. One of our staff saw him vanish from the street and appear on a roof.', 'Ele estava andando em Praga. Uma pessoa da nossa equipe viu quando ele sumiu da rua e apareceu em cima de um telhado.'),
  },
  '662': {
    2: x('I asked for a pencil. He brought it sharpened, with a handkerchief. I had not asked for the handkerchief.', 'Pedi um lápis. Ele trouxe apontado e com um lenço. Eu não tinha pedido o lenço.'),
    3: x('A thief took it from a grave and tried to sell it at a pawn shop. The person at the counter shook it, without thinking, and a butler came in.', 'Um ladrão tirou o sino de um túmulo e tentou vender numa casa de penhores. Quem estava no balcão balançou o sino sem pensar, e entrou um mordomo.'),
  },
  '131': {
    2: x('They followed me all the way to the car park. I had left the headlights on.', 'Eles vieram atrás de mim até o estacionamento. Eu tinha deixado o farol aceso.'),
    3: x('They were in a cornfield. The rest of that line is under a black bar, and the next one already says Site-19.', 'Os dois estavam num milharal. O resto da linha está debaixo de uma tarja preta, e a seguinte já fala do Site-19.'),
  },
  '2295': {
    2: x('In the morning there was a new square on its left paw. My coat was missing a pocket.', 'De manhã havia um quadrado novo na pata esquerda dele. O meu casaco estava sem um bolso.'),
    3: x('It was in a mail van that had crashed. There was a card taped to it.', 'Estava num furgão do correio que tinha batido. Havia um cartão preso nele com fita adesiva.'),
  },
  '348': {
    2: x('Mine was carrot and ginger. My grandmother put ginger in it. I have not written that on any form.', 'A minha era de cenoura com gengibre. Minha avó punha gengibre. Eu nunca escrevi isso em formulário nenhum.'),
    3: x('A child found it in the attic. Word of a bowl that made its own soup reached us a good deal later.', 'Uma criança achou a tigela no sótão. A conversa sobre uma tigela que fazia a própria sopa só chegou até nós bem depois.'),
  },
  '504': {
    2: x('Rule for the greenhouse: say good morning and nothing else.', 'Regra da estufa: dizer bom dia e mais nada.'),
    3: x('It comes from a farm in Kentucky. A woman told the police that her husband had been murdered by his lunch. She was right.', 'Vem de uma fazenda em Kentucky. Uma mulher contou à polícia que o marido tinha sido assassinado pelo almoço. Era verdade.'),
  },
  '261': {
    2: x('I put in 500 yen and pressed the numbers of my old address. It was a yoghurt. It was cold, and it was looking at me.', 'Pus 500 ienes e apertei os números do meu endereço antigo. Veio um iogurte. Estava gelado e olhava para mim.'),
    3: x('It was in an alley behind a shopping centre in Yokohama. The sign saying that it was out of order had been written by hand.', 'Estava num beco atrás de um centro comercial em Yokohama. A placa de “com defeito” tinha sido escrita à mão.'),
  },
  '087': {
    2: x('We left the door closed all week. On Thursday someone wrote “it knocked” on the sheet, and the handwriting is not from any of us.', 'Passamos a semana com a porta fechada. Na quinta apareceu “bateu” escrito na folha, e a letra não é de nenhum de nós.'),
    3: x('The file does not say who opened it first. It says that the door is on a university campus and was made to look like the door of a cleaning cupboard. The cleaning staff have a different key.', 'A ficha não diz quem abriu primeiro. Diz que a porta fica num campus de universidade e foi disfarçada de armário da limpeza. A equipe da limpeza usa outra chave.'),
  },
  '294': {
    2: x('I typed “the usual”. It gave me the tea I used to have in 1998.', 'Digitei “o de sempre”. Veio o chá que eu tomava em 1998.'),
    3: x('The file does not say where it came from, only that it was put in the second-floor staff break room to save money. There is a mark on the wall there from the machine that used to be in its place.', 'A ficha não diz de onde ela veio, só que foi posta na copa do segundo andar por economia. Na parede ainda dá para ver a marca da máquina que ficava ali antes.'),
    4: x('The savings on coffee are now smaller than the bill for cups.', 'A economia com café já é menor que a despesa com copos.'),
  },
  '914': {
    2: x('I put in my watch on 1:1. What came out gives the right time and has another name engraved on the back.', 'Pus o meu relógio no 1:1. O que saiu marca a hora certa e tem outro nome gravado atrás.'),
    3: x('The file does not say where it was found. The oldest sheet in the drawer is already test number 3, and there is a hole where 1 and 2 were stapled.', 'A ficha não diz onde foi achada. A folha mais antiga da gaveta já é a do teste nº 3, e tem a marca do grampo que prendia as duas primeiras.'),
    4: x('Requests to improve a colleague will be answered in person.', 'Pedidos para melhorar um colega serão respondidos pessoalmente.'),
  },
  '529': {
    2: x('She jumped on the scales. She weighs as much as half a cat, and she complained.', 'Ela subiu na balança. Pesa o que pesa meia gata e reclamou.'),
    3: x('The file does not say where she came from. The box she arrived in is still under the shelf, because she sleeps in it.', 'A ficha não diz de onde ela veio. A caixa em que chegou continua embaixo da prateleira, porque ela dorme lá.'),
    4: x('The cheese goes on my budget.', 'O queijo sai da minha verba.'),
  },
  '999': {
    2: x('I came in to weigh it and left forty minutes later. I forgot the weight.', 'Entrei para pesar e saí quarenta minutos depois. Esqueci de anotar o peso.'),
    3: x('The file does not say where it was found. The first form has an orange stain across the line for “place”.', 'A ficha não diz onde foi achado. No primeiro formulário, tem uma mancha laranja em cima da linha “local”.'),
    4: x('Whoever is bringing it sweets should know that I bring them on Mondays.', 'Quem anda levando doce para ele fique sabendo que segunda-feira é o meu dia.'),
  },
}
