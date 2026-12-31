// SCP-507: everything that is said. Ours, in our own words; the facts behind it come from the article and Document 507-3B.
// Each line has the key of its recording (../pesquisa/falas/507.json is written from ALL, so screen and voice never part).
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Who = 'him' | 'pa'
export interface Line { k: string; t: Text; who: Who; how: string }
export const ALL: Line[] = []
const l = (k: string, en: string, pt: string, how = 'relaxed, chatting over lunch', who: Who = 'him'): Line => {
  const o = { k, t: x(en, pt), who, how }
  ALL.push(o)
  return o
}

export type Item = 'torch' | 'watch' | 'blanket' | 'lunch' | 'glass' | 'plugs'
export const ITEMS: Item[] = ['torch', 'watch', 'lunch', 'blanket', 'glass', 'plugs']
/** What is on the table the first time. The rest has to be asked for. */
export const FIRST: Item[] = ['torch', 'watch', 'lunch', 'blanket']
export const NAME: Record<Item, Text> = {
  torch: x('Flashlight', 'Lanterna'), watch: x('Wristwatch', 'Relógio de pulso'), lunch: x('Wrapped sandwich', 'Sanduíche embrulhado'),
  blanket: x('Blanket', 'Manta'), glass: x('Binoculars', 'Binóculo'), plugs: x('Earplugs', 'Tampões de ouvido'),
}
/** As he fastens it, or lets you do it. */
export const ON: Record<Item, Line> = {
  torch: l('on-torch', 'On the strap. Somewhere I can find it in the dark.', 'Na alça. Onde eu ache no escuro.'),
  watch: l('on-watch', 'This one ticks out loud. I asked for that.', 'Esse faz tique bem alto. Fui eu que pedi.'),
  lunch: l('on-lunch', 'In the pocket. If I eat it before I go, tell me off.', 'No bolso. Se eu comer antes de ir, pode brigar comigo.'),
  blanket: l('on-blanket', 'I know it is warm in here. In here.', 'Eu sei que aqui faz calor. Aqui.', 'dry, a little ironic'),
  glass: l('on-glass', 'Round my neck. I like to see things before they see me.', 'No pescoço. Gosto de ver as coisas antes que elas me vejam.'),
  plugs: l('on-plugs', 'What? …Kidding. I can hear you.', 'Hã? …Brincadeira. Estou ouvindo.', 'pretending to be deaf, then smiling'),
}

export const HELLO = l('hello', 'Have a seat. I do not tell people my name. Make one up and write it on the label.', 'Senta aí. Meu nome eu não conto. Inventa um e escreve na etiqueta.', 'friendly, tired, amused')
export const NAMED = l('named', 'That will do. I have been called worse.', 'Serve. Já me chamaram de coisa pior.', 'amused')
export const KNOWN = l('known', 'I already have that one. Go ahead, it is hardly worn.', 'Esse eu já tenho. Pode usar, está quase novo.', 'amused')
export const NUMBER = l('number', 'That is what the forms call me. Fine, today you are a form.', 'Assim quem me chama é o formulário. Tudo bem, hoje você é o formulário.', 'amused')
/** The nicknames the article says he answers to. */
export const HAS = ['tommy', 'steve', 'bruto', 'guy', 'houdini', 'grabnok', 'grabnok the destroyer', 'grabnok, o destruidor', 'grabnok o destruidor']
export const HOW = l('how', 'When I vanish, only what is fastened to me comes along. Take something from the table and fasten it.', 'Quando eu sumo, só vai comigo o que está preso em mim. Pega uma coisa da mesa e prende.')
export const ONE = l('one', 'That is enough for today. One thing per lunch, or I start to look like a Christmas tree.', 'Por hoje chega. Uma coisa por almoço, senão eu viro árvore de Natal.', 'amused')
export const BACK = [
  l('back-0', 'Look who is back. That is usually your line.', 'Olha quem voltou. Normalmente essa fala é sua.', 'pleased to see somebody'),
  l('back-1', 'I kept your seat. Mine I can never promise.', 'Guardei o seu lugar. O meu eu nunca garanto.', 'pleased to see somebody'),
  l('back-2', 'Thirteen days here. My time off is nearly over.', 'Treze dias aqui. A minha folga está acabando.', 'pleased to see somebody'),
]
/** Between two lunches, while touching him is still safe. */
export const CHAT = [
  l('chat-0', 'People ask if I choose where I go. If I did, I would have a tan.', 'Sempre perguntam se eu escolho aonde vou. Se eu escolhesse, estava bronzeado.', 'dry'),
  l('chat-1', 'I once went to visit 082. That was my holiday. I came back whole, thanks for asking.', 'Uma vez fui visitar o 082. Foram as minhas férias. Voltei inteiro, obrigado por perguntar.', 'dry'),
  l('chat-2', 'I have internet in my room. I can read everything and answer almost nobody.', 'Tenho internet no quarto. Posso ler tudo e responder a quase ninguém.', 'resigned'),
  l('chat-3', 'Before this place, nobody believed me. Here they even have a form for it.', 'Antes daqui ninguém acreditava em mim. Aqui tem até formulário.', 'lightly, but he means it'),
]
export const LIMIT = l('limit', 'Fifteen days. Now I can vanish, and whoever is touching me comes too. An agent did. I came back without him.', 'Quinze dias. Agora eu posso sumir, e quem estiver encostado vai junto. Um agente já foi. Eu voltei sem ele.', 'serious for the first time, quiet')
export const TAPE = l('tape', 'So your hands stay on that side of the tape. Slide things over, and I will fasten them.', 'Então a sua mão fica desse lado da fita. Desliza as coisas, que eu prendo.', 'gentle, practical')
export const TAPE2 = l('tape-2', 'Past fourteen. Tape on the table, hands on your side.', 'Passou de catorze. Fita na mesa, mãos do seu lado.', 'practical')
export const GOT = [
  l('got-0', 'Got it. Thanks for not reaching out.', 'Peguei. Obrigado por não esticar o braço.', 'grateful, a bit nervous'),
  l('got-1', 'Good throw. This one goes here.', 'Boa mira. Este vai aqui.', 'practical, a bit nervous'),
]
/** Past the two weeks. He talks more when he is nervous. */
export const NERVES = [
  l('nerves-0', 'I sleep with my shoes on. You never know.', 'Eu durmo de sapato. Nunca se sabe.', 'a bit nervous'),
  l('nerves-1', 'If I go, you can have my pudding. I would rather you did not.', 'Se eu for, pode ficar com o meu pudim. Eu preferia que não.', 'a bit nervous, joking'),
]
export const POKE = l('poke', 'Hey. Today you can. Another day, ask first.', 'Ei. Hoje pode. Outro dia, pergunta antes.', 'ticklish, amused')
export const WARN = l('warn', 'Do not touch me! …Sorry. It is for your sake. Slide it.', 'Não encosta! …Desculpa. É por você. Desliza pela mesa.', 'a fright, then sorry about it')
export const BOTH = [
  l('both-0', 'Did you see that? You nearly stayed there!', 'Você viu aquilo? Você quase ficou lá!', 'angry because he was frightened'),
  l('both-1', 'One second. I have had shorter ones, in the middle of a blink. Lucky us: the count is back to zero.', 'Foi um segundo. Já tive mais curtas, no meio de uma piscada. Que sorte: a conta voltou para zero.', 'calming down'),
  l('both-2', 'I do not need to tell you about this one. That is new.', 'Essa eu não preciso contar. Isso é novidade.', 'surprised, moved'),
]

/** The sentence he is in the middle of. It breaks in the middle of a word, and he finishes it wherever he comes back. */
export const CUTS: [Line, Line][] = ([
  ['The trick is to never start a sentence you cannot fin', 'ish.', 'O truque é nunca começar uma frase que você não possa termi', 'nar.'],
  ['After two weeks I do not even open the pudding, because that is when I van', 'ish.', 'Depois de duas semanas eu nem abro o pudim, porque é aí que eu su', 'mo.'],
  ['The cook says the soup is vege', 'table. I have my doubts.', 'O cozinheiro jura que a sopa é de legu', 'mes. Eu tenho as minhas dúvidas.'],
  ['This chair is mine. Nobody else wants it, because it is always em', 'pty.', 'Esta cadeira é minha. Ninguém mais quer, porque ela vive va', 'zia.'],
  ['I asked to play tic-tac-toe with 076. Fifty rounds. They told me no w', 'ay.', 'Pedi para jogar jogo da velha com o 076. Cinquenta partidas. Disseram que nem pen', 'sar.'],
  ['Want to bet that today I get as far as des', 'sert?', 'Quer apostar que hoje eu chego na sobreme', 'sa?'],
] as const).map(([a, b, c, d], i) => [l(`cut-${i}-a`, a, c, 'chatting, and the voice stops dead in the middle of the last word'), l(`cut-${i}-b`, b, d, 'finishing the word as if nothing had happened, a little out of breath')])
export const PA = l('pa', 'Attention. 507 is no longer in the cafeteria. If you find him, let the front desk know.', 'Atenção. O 507 não está mais no refeitório. Quem encontrar, avise a portaria.', 'bored, she says this every month', 'pa')
export const KNOCK = l('knock', 'It is me. Can you open?', 'Sou eu. Abre aqui?', 'through a door')
export const COLD = l('cold', 'Anybody there? I am with the frozen peas.', 'Tem alguém aí? Estou com as ervilhas congeladas.', 'through a thick door, shivering')
export const FAR = l('far', 'Hello. It is me. I am at a pay phone by the road. Could somebody fetch me?', 'Oi. Sou eu. Estou num orelhão na beira da estrada. Alguém me busca?', 'on the phone, tired, wind around him')
export const RIDE = l('ride', 'The driver did not ask a thing. I like that driver.', 'O motorista não perguntou nada. Gosto desse motorista.', 'sitting down, relieved')
export const PUD = l('pud', 'And you ate my pudding.', 'E você comeu o meu pudim.', 'hurt, joking')

// ------------------------------------------------------------------ the places
export type World = 'dark' | 'snow' | 'plain' | 'lunch' | 'void' | 'clap' | 'job'
export type From = 'chair' | 'door' | 'freezer' | 'phone'
export interface Trip { need?: Item; days: number; where: Line; yes: [Line, Line]; no: [Line, Line]; /** Where he is found, with the thing and without it. */ from: [From, From] }
export const TRIPS: Record<World, Trip> = {
  dark: {
    need: 'torch', days: 2, from: ['chair', 'freezer'],
    where: l('dark', 'It was completely dark. And somebody was breathing next to me.', 'Estava tudo escuro. E tinha alguém respirando do meu lado.', 'telling it, low'),
    yes: [l('dark-y0', 'I turned on the flashlight. It was a waiting room. Two hundred people, all looking at me.', 'Acendi a lanterna. Era uma sala de espera. Duzentas pessoas, todas olhando para mim.', 'telling it'), l('dark-y1', 'They asked me to turn it off and take a number. So I sat down and waited.', 'Pediram para eu apagar e pegar uma senha. Eu sentei e esperei.', 'telling it, dry')],
    no: [l('dark-n0', 'With no light, I felt my way to a corner, curled up and waited. That is my plan for nearly everything.', 'Sem luz, fui tateando até um canto, me encolhi e esperei. É o meu plano para quase tudo.', 'telling it, honest'), l('dark-n1', 'All night long a voice called out numbers. I will never know if one was mine.', 'Uma voz chamou números a noite inteira. Nunca vou saber se algum era o meu.', 'telling it, thoughtful')],
  },
  snow: {
    need: 'blanket', days: 3, from: ['chair', 'door'],
    where: l('snow', 'The snow goes up there. It leaves the ground, very slowly, and joins the sky.', 'Lá a neve sobe. Sai do chão, bem devagar, e vai para o céu.', 'telling it, still amazed'),
    yes: [l('snow-y0', 'I wrapped myself in the blanket and sat on one corner, so it would not go up too.', 'Me enrolei na manta e sentei em cima de uma ponta, para ela não subir também.', 'telling it, proud'), l('snow-y1', 'It was beautiful. Do not tell anyone I said so.', 'Foi bonito. Não conta para ninguém que eu disse isso.', 'quiet')],
    no: [l('snow-n0', 'I walked until I found a warm lamp post and hugged it for three hours.', 'Andei até achar um poste quentinho e fiquei três horas abraçado nele.', 'telling it, embarrassed'), l('snow-n1', 'Then it sighed. I think it was somebody very tall.', 'Aí ele suspirou. Acho que era alguém muito alto.', 'telling it, dry')],
  },
  plain: {
    need: 'glass', days: 1, from: ['chair', 'phone'],
    where: l('plain', 'Flat ground, all the way round. Nothing on it but a sign, very far away.', 'Chão liso para todo lado. Nada em cima, só uma placa, muito longe.', 'telling it'),
    yes: [l('plain-y0', 'I read it through the binoculars. It said: DO NOT WALK OVER HERE.', 'Li a placa pelo binóculo. Dizia: NÃO VENHA ATÉ AQUI.', 'telling it'), l('plain-y1', 'So I sat down. Best afternoon of the year.', 'Então eu sentei. Foi a melhor tarde do ano.', 'content')],
    no: [l('plain-n0', 'I walked all day to read it. It said: DO NOT WALK OVER HERE.', 'Andei o dia inteiro para ler. Dizia: NÃO VENHA ATÉ AQUI.', 'tired, dry'), l('plain-n1', 'And I come back wherever I am standing. That is why the pay phone.', 'E eu volto onde eu estiver. Por isso o orelhão.', 'explaining, tired')],
  },
  lunch: {
    need: 'lunch', days: 2, from: ['chair', 'freezer'],
    where: l('lunch', 'A huge cafeteria, everybody with a napkin round the neck. Lunch would be out in ten minutes.', 'Um refeitório enorme, todo mundo de guardanapo no pescoço. O almoço saía em dez minutos.', 'telling it'),
    yes: [l('lunch-y0', 'It had been ten minutes for forty years. I unwrapped my sandwich, and a thousand heads turned.', 'Fazia quarenta anos que faltavam dez minutos. Abri o meu sanduíche, e mil cabeças viraram.', 'telling it'), l('lunch-y1', 'I shared it. One crumb each. An old man cried.', 'Dividi. Deu uma migalha para cada um. Um senhor chorou.', 'quiet, touched')],
    no: [l('lunch-n0', 'I waited two days, then went to look for the kitchen. There was no kitchen.', 'Esperei dois dias e fui procurar a cozinha. Não tinha cozinha.', 'hungry'), l('lunch-n1', 'I did not have the heart to tell them.', 'Não tive coragem de contar para eles.', 'quiet')],
  },
  void: {
    need: 'watch', days: 5, from: ['chair', 'chair'],
    where: l('void', 'I went nowhere. I mean it. There was no floor. It was not even dark.', 'Não fui a lugar nenhum. É sério. Não tinha chão. Nem escuro tinha.', 'low, not joking'),
    yes: [l('void-y0', 'There was only the tick of the watch.', 'Só tinha o tique do relógio.', 'low'), l('void-y1', 'I counted eleven thousand and stopped being afraid.', 'Contei onze mil e parei de ter medo.', 'low, calm')],
    no: [l('void-n0', 'I do not know if it was a minute or a year. What day is it?', 'Não sei se foi um minuto ou um ano. Que dia é hoje?', 'low, a little lost'), l('void-n1', 'No. Do not tell me yet.', 'Não. Não me conta ainda.', 'low')],
  },
  clap: {
    need: 'plugs', days: 4, from: ['chair', 'door'],
    where: l('clap', 'A town where they clap for everything. I sneezed, and the whole street stood up.', 'Uma cidade onde batem palmas para tudo. Espirrei, e a rua inteira ficou de pé.', 'telling it, amused'),
    yes: [l('clap-y0', 'With the plugs in, I slept on a bench. They tell me I slept very well.', 'Com os tampões, dormi num banco. Dizem que eu dormi muito bem.', 'amused'), l('clap-y1', 'I got flowers.', 'Ganhei flores.', 'proud')],
    no: [l('clap-n0', 'SPEAK UP. I WALKED FOR FOUR DAYS AND THEY CLAPPED AT EVERY STEP.', 'FALA MAIS ALTO. ANDEI QUATRO DIAS E ELES APLAUDIRAM CADA PASSO.', 'half deaf, talking far too loud'), l('clap-n1', 'I ASKED FOR SILENCE. THEY LOVED IT.', 'EU PEDI SILÊNCIO. ELES ADORARAM.', 'half deaf, talking far too loud')],
  },
  job: {
    days: 9, from: ['door', 'door'],
    where: l('job', 'An office. They read the label on my chest and told me I was late.', 'Um escritório. Leram a etiqueta no meu peito e disseram que eu estava atrasado.', 'telling it, amused'),
    yes: [l('job-y0', 'I worked there nine days. Nobody knew what we did. I was promoted twice.', 'Trabalhei lá nove dias. Ninguém sabia o que a gente fazia. Fui promovido duas vezes.', 'telling it, dry'), l('job-y1', 'On the last day there was a goodbye cake. I had not told anyone I was leaving.', 'No último dia teve bolo de despedida. Eu não tinha contado a ninguém que ia embora.', 'telling it, puzzled')],
    no: [l('job-y0', '', ''), l('job-y1', '', '')],
  },
}
TRIPS.job.no = TRIPS.job.yes
ALL.splice(ALL.findIndex((o) => !o.t.en), 2)

// ------------------------------------------------------------------ the request
export type Want = { kind: 'item' | 'always'; item: Item } | { kind: 'hug' | 'sign' }
export const SIGN_HERE = l('sign', 'I need your signature. A stamp will do.', 'Preciso de uma assinatura sua. Carimbo serve.', 'sliding a form across, hopeful')
export const YES = l('yes', 'Approved. You have no idea how rare that is.', 'Aprovado. Você não faz ideia de como isso é raro.', 'really pleased')
export const NO = l('no', 'Denied. That is all right. They said no to the diving lessons too.', 'Negado. Tudo bem. Também negaram as aulas de mergulho.', 'resigned, used to it')
export const FIVE = l('five', 'Zero days. Today you can touch me. High five?', 'Zero dias. Hoje pode encostar em mim. Toca aqui?', 'warm, holding up a hand')
export const HUG = l('hug', 'Approved? …Then come here. Zero days. Today it is safe.', 'Aprovado? …Então vem cá. Zero dias. Hoje pode.', 'moved, quiet')
export const DONE = l('done', 'I miss that in the other two weeks. See you at lunch.', 'Nas outras semanas isso faz falta. A gente se vê no almoço.', 'warm')
export const HINT = {
  hand: l('hint-hand', 'Bring it over to me. I hold still, look.', 'Traz até mim. Eu fico parado, olha.', 'patient'),
  slide: l('hint-slide', 'Give it a push, as far as the tape.', 'Dá um empurrãozinho, até a fita.', 'patient'),
}

// ------------------------------------------------------------------ what is only written
export const UI = {
  name: x('Reluctant Dimension Hopper', 'Saltador de Dimensões Relutante'),
  label: x('MY NAME IS', 'MEU NOME É'), field: x('A nickname for him', 'Um apelido para ele'), stick: x('Stick it on his chest', 'Colar no peito dele'),
  board: x('DAYS WITHOUT VANISHING', 'DIAS SEM SUMIR'), away: x('DAYS AWAY', 'DIAS FORA'), may: x('up to 14, you may touch', 'até 14, pode encostar'), mayNot: x('DO NOT TOUCH', 'NÃO ENCOSTAR'),
  him: x('Touch his shoulder', 'Encostar no ombro dele'), table: x('What is on the table', 'O que está na mesa'), fasten: x('fasten to him', 'prender nele'), slide: x('slide across the table', 'deslizar pela mesa'),
  pudding: x('Eat his pudding', 'Comer o pudim dele'), door: x('Open the corridor door', 'Abrir a porta do corredor'), freezer: x('Open the freezer', 'Abrir o freezer'), phone: x('Pick up the phone', 'Atender o telefone'),
  five: x('Give him a high five', 'Bater na mão dele'), hug: x('Hug him', 'Dar um abraço nele'),
  formH: x('Request from resident 507', 'Pedido do residente 507'), what: x('What', 'O quê'), why: x('Why', 'Motivo'), yes: x('APPROVED', 'APROVADO'), no: x('DENIED', 'NEGADO'), stampY: x('Stamp “approved”', 'Carimbar “aprovado”'), stampN: x('Stamp “denied”', 'Carimbar “negado”'),
  again: x('Have lunch with {n} again', 'Almoçar de novo com {n}'), other: x('Give him another nickname', 'Dar outro apelido a ele'), napkin: x('Drawn by him on a napkin', 'Desenhado por ele num guardanapo'),
  signP: x('DO NOT TOUCH', 'NÃO ENCOSTE'), plate: x('DO NOT WALK OVER HERE', 'NÃO VENHA ATÉ AQUI'), employee: x('employee of the month', 'funcionário do mês'), ten: x('10 min', '10 min'), clap: x('CLAP', 'CLAP'),
}
export const ASK: Record<Item, [Text, Text]> = {
  torch: [x('A new flashlight', 'Uma lanterna nova'), x('It is dark in most places.', 'Quase todo lugar é escuro.')],
  watch: [x('A watch that ticks', 'Um relógio que faça tique'), x('Company.', 'Companhia.')],
  lunch: [x('A sandwich', 'Um sanduíche'), x('Nobody else feeds me out there.', 'Lá fora ninguém me dá comida.')],
  blanket: [x('A blanket', 'Uma manta'), x('It snows. Upwards, but it snows.', 'Neva. Para cima, mas neva.')],
  glass: [x('Binoculars', 'Um binóculo'), x('I want to see things before they see me.', 'Quero ver as coisas antes que elas me vejam.')],
  plugs: [x('Earplugs', 'Tampões de ouvido'), x('Some places are very pleased to see me.', 'Tem lugar que fica feliz demais em me ver.')],
}
/** When it was on the table and stayed there. */
export const ALWAYS: Record<Item, Text> = {
  torch: x('To keep the flashlight on me, always', 'Andar sempre com a lanterna'), watch: x('To keep the watch on me, always', 'Andar sempre com o relógio'), lunch: x('To keep a sandwich on me, always', 'Andar sempre com um sanduíche'),
  blanket: x('To keep the blanket on me, always', 'Andar sempre com a manta'), glass: x('To keep the binoculars on me, always', 'Andar sempre com o binóculo'), plugs: x('To keep the earplugs on me, always', 'Andar sempre com os tampões'),
}
export const STAYED = x('It stayed on the table. I did not.', 'Ficou na mesa. Eu não.')
export const WANT_HUG: [Text, Text] = [x('A hug', 'Um abraço'), x('No reason.', 'Nenhum.')]
export const WANT_SIGN: [Text, Text] = [x('A sign for the table: DO NOT TOUCH', 'Uma placa para a mesa: NÃO ENCOSTE'), x('You know why.', 'Você sabe.')]
export const HEARD = {
  gone: x('air closing over an empty place, very quiet', 'o ar se fechando num lugar vazio, bem baixo'), drop: x('something falls on the table', 'alguma coisa cai na mesa'), knock: x('knocking on the corridor door', 'batidas na porta do corredor'), cold: x('knocking from inside the freezer', 'batidas de dentro do freezer'), ring: x('the wall phone rings', 'o telefone da parede toca'), clap: x('one clap', 'uma palma'), other: x('wind, somewhere else', 'vento, em outro lugar'),
}
