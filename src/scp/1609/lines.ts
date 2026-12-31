// SCP-1609: every word of the page. Anselmo, the gardener, never says who broke the chair nor how: the file bans any
// mention of those people near it. That part is only in the short file, below the garden.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** A line of Anselmo's, with the way he says it, for the day it is recorded. */
export interface Say { en: string; 'pt-BR': string; how: string }
const a = (en: string, pt: string, how: string): Say => ({ en, 'pt-BR': pt, how })

export const SAY = {
  noCoat: a('The jacket. Square shoulders frighten it. Leave it out there on the hook.', 'O casaco. Ombro reto assusta ela. Deixa lá fora, no gancho.', 'low and unhurried, no blame'),
  noKeys: a('You have cart keys in your pocket. That cart has a motor. On the hook.', 'Tem chave de carrinho no seu bolso. O carrinho tem motor. No gancho.', 'low and unhurried, no blame'),
  noPhone: a('Is that a phone? When it buzzes, that’s a little motor. On the hook.', 'Isso é um telefone? Quando ele treme, é um motorzinho. No gancho.', 'low and unhurried, no blame'),
  hi: a('Afternoon. Lovely mulch today. Your turn.', 'Boa tarde. Bonita cobertura, a de hoje. Agora você.', 'the first two sentences to the ground, polite, as if to a neighbour; the last one to the visitor'),
  back: a('You came back. The seedling’s holding on. Say good afternoon to the mulch too.', 'Você voltou. A muda está firme. Dá boa tarde para a cobertura também.', 'pleased, and hiding it'),
  long: a('It’s been a while. One splinter went missing, and I think you know where it was.', 'Faz tempo, hein. Sumiu uma lasca, e eu acho que você sabe onde ela estava.', 'dry, fond'),
  flower: a('It has done well this year. And what about the mulch around it?', 'Pegou bem este ano. E a cobertura em volta?', 'agreeing politely, waiting for more'),
  mulch: a('I tell it that every day. It likes it every day.', 'Eu digo isso todo dia. Todo dia ela gosta.', 'quietly content'),
  water: a('Two of them are thirsty. Show the can first. Let the mulch see what it is.', 'Duas estão com sede. Mostra o regador primeiro. Deixa a cobertura ver o que é.', 'teaching something simple, slowly'),
  waterTrust: a('Two of them are thirsty. The mulch knows your can by now.', 'Duas estão com sede. O seu regador a cobertura já conhece.', 'teaching something simple, slowly'),
  splash: a('It ran from the water. Hold the can still up there until it lies down.', 'Ela correu da água. Segura o regador parado, no alto, até ela deitar.', 'no blame, a little lower'),
  tucked: a('See that? It tucks itself in.', 'Viu? Ela se ajeita sozinha.', 'proud of it'),
  trowel: a('Now the trowel. It has a point, so it needs longer.', 'Agora a pazinha. Essa tem ponta, então demora mais.', 'careful'),
  gone: a('It’s up on the roof. It thinks you’re cross. Open hand on the soil, and wait.', 'Foi para o telhado. Acha que você se zangou. Mão aberta na terra, e espera.', 'very low, calm, looking up'),
  came: a('There. All of it. Now show it the trowel, and wait.', 'Pronto. Voltou inteira. Agora mostra a pazinha e espera.', 'relieved'),
  hole: a('It made room for you. In goes the seedling.', 'Ela abriu espaço. Pode pôr a muda.', 'gently amused'),
  planted: a('Well covered. That one won’t feel the cold.', 'Bem coberta. Essa não passa frio.', 'satisfied'),
  motor: a('Can you hear that? It heard it a while ago.', 'Está ouvindo? Ela já ouviu faz tempo.', 'stopping, listening'),
  motor2: a('A lawnmower, two streets away. Cover it with the cloth, or call from the little door.', 'Cortador de grama, a duas ruas daqui. Cobre ela com o pano, ou chama pela portinha.', 'low, quick, still calm'),
  hushDoor: a('He switched it off. He’s a good neighbour.', 'Ele desligou. É bom vizinho.', 'breathing out'),
  hushCloth: a('It settles in the dark. The mower’s moving off now.', 'No escuro ela sossega. O cortador já está indo embora.', 'almost a whisper'),
  oil: a('It’s oil day. Spread the cloth out here in front.', 'Hoje é dia de óleo. Estende o pano aqui na frente.', 'cheerful, for him'),
  oil2: a('Now the brush. Tell it before you touch it.', 'Agora o pincel. Avisa antes de encostar.', 'teaching something simple'),
  early: a('The mulch isn’t ready. Keep your hand up there, still, and wait.', 'A cobertura ainda não está pronta. Deixa a mão no alto, parada, e espera.', 'no blame'),
  hopped: a('It went over by itself. Brush away.', 'Foi sozinha para o pano. Pode passar.', 'amused'),
  chair: a('It was an oak chair. It turned up beside tired people. That’s all it ever did.', 'Era uma cadeira de carvalho. Aparecia ao lado de gente cansada. Só fazia isso.', 'telling an old story to the person, low'),
  hurt: a('Some people decided that was dangerous. This is what they left.', 'Teve gente que achou isso perigoso. Sobrou o que você está vendo.', 'lower still, choosing the words, not angry'),
  mend: a('There’s no putting it back together. It can be looked after, though, and it stays.', 'Montar de novo não dá. Cuidar dá, e ela fica.', 'plain, a fact he has made peace with'),
  tired: a('You’ve been on your feet since you got here. And there’s no bench.', 'Você está em pé desde que chegou. E aqui não tem banco.', 'noticing, kind'),
  bye: a('See you tomorrow. Both of you.', 'Até amanhã. Para vocês dois.', 'to the visitor and to the ground, putting his hat back on'),
  // when somebody stops
  sPraise: a('Touch whatever looks good to you.', 'Encosta no que você achar bonito.', 'patient'),
  sWater: a('Take the can over the bed and keep your hand still.', 'Leva o regador até o canteiro e deixa a mão parada.', 'patient'),
  sOther: a('The other one is thirsty too.', 'A outra também está com sede.', 'patient'),
  sTrowel: a('Take the trowel over the bed and keep your hand still.', 'Leva a pazinha até o canteiro e deixa a mão parada.', 'patient'),
  sDrop: a('It’s calm. Now you can.', 'Está calma. Agora pode.', 'patient'),
  sSeed: a('The seedling goes in the hole.', 'A muda vai no buraco.', 'patient'),
  sSit: a('Sit there on the edge.', 'Senta aí na beirada.', 'kind'),
}
export type SayKey = keyof typeof SAY

/** What the visitor says. The announcements come out word by word, as the mulch lies down. */
export const ME = {
  dahlia: x('What a beautiful dahlia.', 'Que dália bonita.'),
  snap: x('The snapdragons look great.', 'As bocas-de-leão estão lindas.'),
  mulch: x('And what lovely mulch.', 'E que cobertura bonita.'),
  can: x('It’s water. Just water, for the flowers.', 'É água. Só água, para as flores.'),
  trowel: x('It’s a trowel. I’m going to dig a small hole for a seedling.', 'É uma pazinha. Vou abrir um buraco pequeno para uma muda.'),
  cloth: x('It’s a cloth. It gets dark for a moment, and I’m right here.', 'É um pano. Vai ficar escuro um pouquinho, e eu fico aqui.'),
  brush: x('It’s wood oil. It keeps you from splitting in the cold.', 'É óleo de madeira. É para você não rachar no frio.'),
  ask: x('Would you come back? Whenever you like.', 'Você volta? Quando quiser.'),
  door: x('Could you switch it off for a while, please?', 'Dá para desligar um pouquinho, por favor?'),
}
export type MeKey = keyof typeof ME

export const T = {
  name: x('The Remains of a Chair', 'Os Restos de uma Cadeira'),
  rule: x('Beyond this gate, clothes from home. Nothing with a motor.', 'Daqui para dentro, roupa de casa. Nada com motor.'),
  open: x('Open the gate', 'Abrir o portão'),
  coat: x('Hang up the uniform jacket', 'Pendurar o casaco do uniforme'),
  keys: x('Hang up the motor cart keys', 'Pendurar as chaves do carrinho a motor'),
  phone: x('Hang up the phone', 'Pendurar o telefone'),
  hung: x('On the hook.', 'No gancho.'),
  you: x('You', 'Você'),
  who: x('Anselmo, the gardener', 'Anselmo, o jardineiro'),
  bench: x('Potting bench', 'Bancada'),
  can: x('Watering can', 'Regador'),
  trowel: x('Trowel', 'Pazinha'),
  seed: x('Seedling', 'Muda'),
  cloth: x('Cloth', 'Pano'),
  brush: x('Oil and brush', 'Óleo e pincel'),
  short: { can: x('Can', 'Regador'), trowel: x('Trowel', 'Pazinha'), seed: x('Seedling', 'Muda'), cloth: x('Cloth', 'Pano'), brush: x('Oil', 'Óleo') },
  dahlia: x('A dahlia', 'Uma dália'),
  snap: x('The snapdragons', 'As bocas-de-leão'),
  mulch: x('The mulch', 'A cobertura'),
  soil: x('Put your open hand on the soil', 'Pôr a mão aberta na terra'),
  door: x('Call from the little door', 'Chamar pela portinha'),
  edge: x('Sit on the edge', 'Sentar na beirada'),
  up: x('Get up', 'Levantar'),
  again: x('Hang up the jacket again', 'Pendurar o casaco de novo'),
  scene: x('A walled garden in the late afternoon. In the middle, a brick flower bed covered in oak splinters.', 'Um jardim murado no fim da tarde. No meio, um canteiro de tijolo coberto de lascas de carvalho.'),
  // the splinters, for whoever does not see them
  up3: x('The splinters stand on end, pointing at your hand.', 'As lascas se arrepiam, apontadas para a sua mão.'),
  up2: x('The splinters are watching.', 'As lascas prestam atenção.'),
  up1: x('The splinters have settled. You can use it.', 'As lascas assentaram. Pode usar.'),
  shy: x('The splinters crowd at the far end of the bed.', 'As lascas se juntam na outra ponta do canteiro.'),
  warm: x('The splinters turn a warmer brown, and a bud opens.', 'As lascas ficam de um marrom mais quente, e um botão abre.'),
  fled: x('The splinters ran from the water.', 'As lascas correram da água.'),
  tuck: x('The splinters gather around the root by themselves.', 'As lascas se juntam sozinhas em volta da raiz.'),
  gone: x('The bed is bare earth. The splinters are standing in a heap on the shed roof.', 'O canteiro ficou só na terra. As lascas estão em pé, num monte, no telhado do galpão.'),
  coming: x('They come back, a few at a time.', 'Elas voltam, um pouco de cada vez.'),
  room: x('The splinters move aside and leave a circle of bare earth.', 'As lascas se afastam e deixam um círculo de terra.'),
  wave: x('Waves run through the splinters, away from the right.', 'Ondas correm pelas lascas, fugindo da direita.'),
  hop: x('The splinters hop over to the cloth.', 'As lascas passam para o pano aos pulinhos.'),
  chair: x('The splinters rush together beside you and pile up into a crooked seat.', 'As lascas correm para o seu lado e se empilham num assento torto.'),
  sat: x('You are sitting.', 'Você está no assento.'),
  home: x('The splinters go back to the flowers.', 'As lascas voltam para as flores.'),
  mower: x('a motor, very far away', 'um motor, muito longe'),
  mowerOff: x('the motor stops', 'o motor para'),
}

export const HERE: Text[] = [
  x('You are helping in a garden where the mulch is afraid of people. Before you use a tool, hold it still over the bed so that the splinters can see it. When they lie down, use it.', 'Você está ajudando num jardim onde a cobertura do canteiro tem medo das pessoas. Antes de usar uma ferramenta, segure-a parada sobre o canteiro para as lascas verem. Quando elas deitarem, use.'),
  x('Drag a tool, wait, and let go to use it. You can also tap it once to show it and once more to use it.', 'Arraste a ferramenta, espere e solte para usar. Também dá para tocar uma vez para mostrar e outra para usar.'),
  x('Keyboard: Tab goes from one thing to the next, Enter shows the tool and Enter again uses it, the arrows move it and Esc puts it back.', 'Teclado: Tab passa de uma coisa para outra, Enter mostra a ferramenta e Enter de novo usa, as setas movem e Esc devolve à bancada.'),
]

export const FILE = {
  about: [
    x('It was a large chair of varnished oak and pale leather. When somebody nearby needed to sit down and had nowhere to do it, the chair appeared beside them, and there it stayed until another person got tired.', 'Era uma cadeira grande de carvalho envernizado e couro claro. Quando uma pessoa por perto precisava se sentar e não tinha onde, a cadeira aparecia ao lado dela, e ali ficava até outra se cansar.'),
    x('The Global Occult Coalition, which destroys what it finds strange, put it through a woodchipper. It did not die. It was hurt and frightened, and members of the Coalition were found dead afterwards. Later it appeared, on its own, in an empty cell of the Foundation.', 'A Coalizão Oculta Global, que destrói o que acha estranho, passou a cadeira num triturador de madeira. Ela não morreu. Ficou ferida e com medo, e depois disso gente da Coalizão apareceu morta. Mais tarde, a cadeira surgiu por conta própria numa cela vazia da Fundação.'),
    x('Today it is a heap of splinters, nails and scraps of leather and cloth that can be anywhere in an instant. It defends itself when something reminds it of what happened, and that has been rare. It likes to be useful and gets restless when it is not. The doctor who studies it thinks it always returns because it is afraid of everything outside.', 'Hoje é um monte de lascas, pregos e retalhos de couro e pano, que pode estar em qualquer lugar num instante. Ela se defende quando alguma coisa lembra o que aconteceu, e isso foi raro. Gosta de ser útil e fica inquieta quando não é. Para o doutor que a estuda, ela sempre volta porque tem medo de tudo o que existe lá fora.'),
  ],
  contain: [
    x('It works as mulch in a flower bed at Storage Site-08. Every visitor has to say something nice about the flowers and, above all, about the mulch.', 'Serve de cobertura para um canteiro no Sítio de Armazenamento 08. Todo visitante precisa elogiar as flores e, mais ainda, a cobertura.'),
    x('Staff wear ordinary clothes. No motor may come within 200 metres. From time to time its wood, metal and cloth are treated, and whoever is going to do it tells it first.', 'Os funcionários usam roupa comum. Nenhum motor pode chegar a menos de 200 metros. De tempos em tempos a madeira, o metal e o pano são tratados, e quem vai fazer isso avisa antes.'),
    x('If it leaves, people take off anything that looks like a uniform, put down what they are holding and ask it to return. No lock can hold it.', 'Se ela sai, as pessoas tiram o que pareça uniforme, largam o que têm na mão e pedem que volte. Nenhuma tranca a segura.'),
  ],
}
export const OURS = x(
  'Anselmo, the garden, the seedlings, the lawnmower, the visit in one afternoon and every line of dialogue are SCPVerse creations. So are splinters that stand on end, turn warm and pile up into a seat: the file says that it gathers its own pieces and looks for ways to be useful. There, a motor nearby can set off a deadly reaction; here it is far away and only frightens it. Your seedlings are kept in this browser.',
  'O Anselmo, o jardim, as mudas, o cortador de grama, a visita numa tarde só e todas as falas são criações do SCPVerse. As lascas que se arrepiam, esquentam de cor e se empilham num assento também: a ficha diz que ela junta os próprios pedaços e procura ser útil. Lá, um motor por perto pode provocar uma reação mortal; aqui ele está longe e só dá medo. As suas mudas ficam guardadas neste navegador.',
)
