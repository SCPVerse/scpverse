// SCP-330: what is in the bowl, and the few things the page says.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import type { Look } from './scp330-art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export interface Kind { look: Look; name: Text; smell: Text; taste: Text; late?: boolean }
const of = (en: string, pt: string) => ({ name: x(en, pt), smell: x(`This one smells of ${en}.`, `Este cheira a ${pt}.`) })
const k = (a: string, b: string, gem: string, stuff: Look['stuff'], shape: Look['shape']): Look => ({ a, b, gem, stuff, shape })
export const KINDS: Kind[] = [
  { look: k('#ff6a13', '#ffe0b8', '#ff7d12', 'stripe', 0), ...of('tangerine', 'tangerina'), taste: x('Tangerine. The kind you peel with your thumbs, sitting on a wall in the sun.', 'Tangerina. Daquelas que a gente descasca com o dedão, num muro, no sol.') },
  { look: k('#ff5c8f', '#ffffff', '#e0245e', 'clear', 0), ...of('raspberry', 'framboesa'), taste: x('Raspberry. It stains your tongue, and you go and look in a spoon to check.', 'Framboesa. Mancha a língua, e você confere na colher.') },
  { look: k('#0fb79a', '#0b7f74', '#37d9b4', 'foil', 1), ...of('mint', 'hortelã'), taste: x('Mint. Somebody opened a window in this room.', 'Hortelã. Parece que abriram uma janela nesta sala.') },
  { look: k('#8a4c2c', '#f1d9b6', '#a05a30', 'check', 2), ...of('milky coffee', 'café com leite'), taste: x('Milky coffee. Somebody else’s kitchen, very early.', 'Café com leite. A cozinha de outra pessoa, bem cedo.') },
  { look: k('#ffd21a', '#ffffff', '#ffd400', 'dots', 0), ...of('lemon', 'limão'), taste: x('Lemon. One of your eyes closes by itself.', 'Limão. Um dos olhos fecha sozinho.') },
  { look: k('#8a55e0', '#4c2a99', '#9b6bf0', 'foil', 0), ...of('violets', 'violeta'), taste: x('Violets. The bottom of an old aunt’s handbag, and you mean it as praise.', 'Violeta. Fundo de bolsa de tia antiga, e isso é um elogio.') },
  { look: k('#f7f7f2', '#ff86ab', '#fff1ec', 'stripe', 1), ...of('coconut', 'coco'), taste: x('Coconut. One bite, and it is a birthday from a long time ago.', 'Coco. Uma mordida e é um aniversário de muito tempo atrás.') },
  { look: k('#c96a2a', '#ffffff', '#7a2415', 'clear', 1), ...of('cola', 'refrigerante de cola'), taste: x('Cola. It fizzes, though there is nothing in it to fizz.', 'Cola. Faz bolha, e não tem nada ali para borbulhar.') },
  { look: k('#74c81f', '#e9ffc4', '#8fdc2f', 'dots', 2), ...of('green apple', 'maçã verde'), taste: x('Green apple. It picks a fight first and makes up after.', 'Maçã verde. Primeiro briga com você, depois faz as pazes.') },
  { look: k('#1b8ff2', '#0a4fb5', '#38b0ff', 'foil', 2), ...of('something blue', 'alguma coisa azul'), taste: x('Blue. Nobody knows which fruit that is. It is the best one.', 'Azul. Ninguém sabe que fruta é essa. É o melhor de todos.') },
  { look: k('#d61f2c', '#ffd9d0', '#e6331f', 'stripe', 0), ...of('cinnamon', 'canela'), taste: x('Cinnamon. You feel it down to your elbows.', 'Canela. Você sente até no cotovelo.') },
  { look: k('#ffc75a', '#ffffff', '#f0a012', 'clear', 2), ...of('honey', 'mel'), taste: x('Honey. It is in no hurry, and now neither are you.', 'Mel. Ele não tem pressa, e agora você também não.') },
  // these come up only after somebody already has two
  { late: true, look: k('#ffb3dc', '#a8f5d0', '#ffd6f2', 'holo', 0), name: x('the one that changes colour', 'o que muda de cor'), smell: x('This one was not here a minute ago.', 'Este não estava aqui um minuto atrás.'), taste: x('', '') },
  { late: true, look: k('#2b2a96', '#ffffff', '#6b63ff', 'night', 0), name: x('the one with a sky in it', 'o que tem um céu dentro'), smell: x('There is a whole night sky in this one. It is turning.', 'Tem um céu inteiro dentro deste. E ele gira.'), taste: x('', '') },
  { late: true, look: k('#c21f5b', '#ff9d3c', '#ffd27a', 'ember', 0), name: x('the warm one', 'o que está quente'), smell: x('This one is warm. It smells of the house where you grew up.', 'Este está quentinho. Cheira à casa em que você cresceu.'), taste: x('', '') },
  { late: true, look: k('#f2bd3a', '#fff3c4', '#ffe08a', 'foil', 1), name: x('the gold one', 'o dourado'), smell: x('There is only one gold one. It is right on top.', 'Só tem um dourado. Está bem em cima.'), taste: x('', '') },
  { late: true, look: k('#ffffff', '#ffffff', '#dff4ff', 'clear', 0), name: x('the clear one', 'o transparente'), smell: x('This one smells of a thing you forgot. You almost have it.', 'Este cheira a uma coisa que você esqueceu. Está quase lembrando.'), taste: x('', '') },
]

export const T = {
  en: {
    title: 'Take Only Two', note: ['take no more', 'than two,', 'please!!'], noteL: 'A handwritten note is taped to the bowl: take no more than two, please!!', thanks: 'thank you', card: ['back', 'tomorrow'], at: 'at',
    start: 'Dr. Kondraki’s office, late. Whoever walks past puts a hand in the bowl.',
    hint: ['Take one. They all did.', 'The ends of the wrapper want to be pulled.', 'It is out of its wrapper. Go on.', 'There is a place for your wrappers beside theirs.'],
    got: ['It is twisted tight at both ends.', 'That is two.'], open: 'It comes open with a small sigh.',
    both: 'Two wrappers. Everybody else left theirs in a row by the bowl.', one: 'The other one goes beside it.',
    end: 'You took two. So did everyone else at this table.', endB: 'The bowl starts counting again at {t}, tomorrow.', still: 'The bowl is still full.',
    cut: ['The third one.', 'Your hand stayed with it. No blade, no mark.', 'It is always both hands. The other one was in your coat pocket.'],
    fake: ['The third one. Nothing happens.', 'Forty-five seconds later it itches and burns, in a hand you do not have.', 'You take the new hand off, and it stops.'],
    itch: 'It itches, in the place where the hand was.', push: 'A sleeve can push. It cannot pick up.', help: 'Somebody unwraps yours for you. Those two you were allowed.',
    back: 'It has been a day. The bowl counts from zero. You came back with a hand that was made for you.', back3: 'It has been a day. The hand fits again, and nothing itches.', back2: 'It has been a day. The bowl counts from zero.', tape: 'The tape holds. The note has never come off.',
    again: 'Wind the desk clock on one day', take: 'Take a sweet from the bowl', takeH: 'Left and right arrows choose.', unwrap: 'Unwrap', eat: 'Eat', lay: 'Put the wrapper beside the others', none: 'Push the sweets with your sleeve',
    until: 'Until {t}, tomorrow.',
  },
  'pt-BR': {
    title: 'Pegue só Dois', note: ['não pegue mais', 'de dois,', 'por favor!!'], noteL: 'Um bilhete escrito à mão, colado na tigela: não pegue mais de dois, por favor!!', thanks: 'obrigado', card: ['volta', 'amanhã'], at: 'às',
    start: 'Sala do Dr. Kondraki, fim de expediente. Quem passa enfia a mão na tigela.',
    hint: ['Pegue um. Todo mundo pegou.', 'As pontas do papel pedem um puxão.', 'Já saiu do papel. Pode comer.', 'Tem um lugar para os seus papéis ao lado dos deles.'],
    got: ['Está bem torcido nas duas pontas.', 'Com esse, são dois.'], open: 'O papel abre com um suspiro.',
    both: 'Dois papéis. Os outros deixaram os deles em fila, ao lado da tigela.', one: 'O outro vai do lado.',
    end: 'Você pegou dois. Como todo mundo desta mesa.', endB: 'A tigela volta a contar do zero amanhã, às {t}.', still: 'A tigela continua cheia.',
    cut: ['O terceiro.', 'A sua mão ficou com ele. Sem lâmina e sem marca.', 'São sempre as duas mãos. A outra estava no bolso do jaleco.'],
    fake: ['O terceiro. Não acontece nada.', 'Quarenta e cinco segundos depois coça e queima, numa mão que você não tem.', 'Você tira a mão nova, e passa.'],
    itch: 'Coça, no lugar em que a mão estava.', push: 'Manga empurra. Manga não pega.', help: 'Alguém abre os seus para você. Esses dois podia.',
    back: 'Passou um dia. A tigela conta do zero. Você voltou com uma mão feita sob medida.', back3: 'Passou um dia. A mão encaixa de novo, e nada coça.', back2: 'Passou um dia. A tigela conta do zero.', tape: 'A fita segura. O bilhete nunca saiu dali.',
    again: 'Adiantar um dia no relógio da mesa', take: 'Pegar um doce da tigela', takeH: 'As setas para os lados escolhem.', unwrap: 'Abrir', eat: 'Comer', lay: 'Pôr o papel ao lado dos outros', none: 'Empurrar os doces com a manga',
    until: 'Até amanhã, às {t}.',
  },
} satisfies Record<Lang, unknown>
