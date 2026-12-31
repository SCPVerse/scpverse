// R18: five long stories of the SCP Wiki that are not files, for the hut at the foot of the reading trails (src/views/trails/index.ts).
// Authors come from the licence box of every page of each story. `words` was counted on 28/12/2026, all parts together, without
// that box (the antimemetics one again on 30/12/2026, by tools/build-tale.py); the minutes are words / 200, like the rest of the trails. A link to a translation is here only if the page opened.
import type { Text } from '../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export interface Tale {
  id: string
  title: string
  /** Title of the translation, only when there is one. */
  pt?: { title: string; url: string }
  author: string
  /** What it is for, on the spine. */
  mood: Text
  why: Text
  /** What to read before, with a page of ours. Without it: nothing. */
  before?: { id: string; why: Text }
  words: number
  parts: Text
  mind: Text
  url: string
  /** The page of ours that tells it, when there is one, and what its button says. */
  ours?: string
  go?: Text
  /** Cloth of the cover, and the ink on it. */
  cloth: [string, string]
}
const wiki = (s: string) => `https://scp-wiki.wikidot.com/${s}`
const wikiPt = (s: string) => `https://scp-pt-br.wikidot.com/${s}`

export const TALES: Tale[] = [
  {
    id: 'bees', title: 'Bees', author: 'Akumeoy', mood: x('To play with', 'Para mexer'), ours: '/tale/bees', go: x('Open the diary', 'Abrir o diário'),
    why: x('A diary covered in black ink. You read it here, through a hole in the shape of a bee, and the bee does not always go where you want.', 'Um diário coberto de tinta preta. Você lê aqui mesmo, por um furo em forma de abelha, e a abelha nem sempre vai para onde você quer.'),
    words: 1891, parts: x('One diary. Our page tells it shorter, and it remembers the leaf where you stopped.', 'Um diário. A nossa página conta mais curto e lembra em que folha você parou.'),
    mind: x('somebody losing touch with what is real', 'uma pessoa perdendo a noção do que é real'), url: wiki('bees'), cloth: ['#8a5a00', '#fff4cf'],
  },
  {
    id: 'antimemetics', title: 'There Is No Antimemetics Division', author: 'qntm', mood: x('To puzzle over', 'Para quebrar a cabeça'), ours: '/tale/antimemetics', go: x('Read it here, whole', 'Ler aqui, em inglês'),
    pt: { title: 'Não há uma Divisão Antimemética', url: wikiPt('antimemetics-division-hub') },
    why: x('A team fights things that make people forget they exist, and has to win without remembering that the fight is on.', 'Uma equipe enfrenta coisas que fazem as pessoas esquecerem que elas existem, e precisa vencer sem se lembrar de que está lutando.'),
    before: { id: '055', why: x('the file everything starts from', 'a ficha de onde tudo sai') },
    words: 54653, parts: x('Sixteen stories, read in order, with three files among them. The time is for the stories. Our page keeps the line where you stopped.', 'Dezesseis contos, na ordem, com três fichas no meio. O tempo é dos contos. A nossa página guarda a linha em que você parou. Em português, a wiki tem os cinco primeiros.'),
    mind: x('deaths, mutilated bodies, suicide, spiders and memory loss', 'mortes, corpos mutilados, suicídio, aranhas e perda de memória'), url: wiki('antimemetics-division-hub'), cloth: ['#23566b', '#fff3da'],
  },
  {
    id: 'image', title: 'In His Own Image', author: 'TroyL', mood: x('To cry', 'Para chorar'),
    why: x('Agent Lament goes to work for Dr. Gears, who never shows what he feels, and the reader finds out what he cannot say.', 'O agente Lament vai trabalhar com o Dr. Gears, que nunca mostra o que sente, e quem lê descobre o que ele não consegue dizer.'),
    words: 10543, parts: x('Seven parts, six very short scenes between them and an epilogue.', 'Sete partes, seis cenas bem curtas entre elas e um epílogo.'),
    mind: x('deaths, and the suicide of a colleague', 'mortes e o suicídio de um colega'), url: wiki('in-his-own-image'), cloth: ['#7d2f3b', '#ffeadb'],
  },
  {
    id: 'flytrap', title: 'The Flytrap', author: 'Sophia Light', mood: x('For adventure', 'Para se aventurar'),
    why: x('Somebody is running away from the Foundation with a briefcase, and each part tells a little more of how they got so high up in it.', 'Alguém foge da Fundação com uma maleta, e cada parte conta um pouco mais de como essa pessoa chegou tão alto lá dentro.'),
    words: 4477, parts: x('Thirteen short parts, all on one page.', 'Treze partes curtas, numa página só.'),
    mind: x('deaths and swearing', 'mortes e palavrões'), url: wiki('the-flytrap'), cloth: ['#4f6b2c', '#fbf6d8'],
  },
  {
    id: 'travel', title: 'The Only Way To Travel', author: 'Djoric', mood: x('To laugh', 'Para rir'),
    why: x('A very serious interview about how a technician ended up in command of the only combat zeppelin the Foundation has.', 'Um interrogatório muito sério sobre como um técnico foi parar no comando do único zepelim de combate da Fundação.'),
    words: 1404, parts: x('One page, almost all of it talk.', 'Uma página, quase toda de conversa.'),
    mind: x('deaths told in passing, and swearing', 'mortes contadas de passagem e palavrões'), url: wiki('the-only-way-to-travel'), cloth: ['#d59a2a', '#241a10'],
  },
  {
    id: 'revised', title: 'Revised Entry', author: 'FullHazard', mood: x('To be scared', 'Para sentir medo'),
    pt: { title: 'Entrada Revisada', url: wikiPt('revised-entry') },
    why: x('It opens with the file of SCP-173, and then the corrections begin, each one worse than the last.', 'Começa com a ficha do SCP-173, e aí vêm as correções, uma pior que a outra.'),
    before: { id: '173', why: x('to notice what changes', 'para perceber o que muda') },
    words: 998, parts: x('One page.', 'Uma página.'),
    mind: x('deaths on a large scale', 'mortes em grande escala'), url: wiki('revised-entry'), cloth: ['#33333d', '#f2efe6'],
  },
]
export const taleMins = (t: Tale): number => Math.round(t.words / 200)
