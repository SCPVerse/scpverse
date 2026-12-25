// A11: what happened around the wiki, for the long timeline. Extends data/years.ts; every line was read at its link (2026-12-24).
import type { Text } from '../ui/scp-page'
import { YEARS } from './years'

export type Kind = 'con' | 'play' | 'pt' | 'wiki'
export interface Fact { k: Kind; /** month 1–12 and day, when the source gives them */ m?: number; d?: number; t: Text; src: string }
const W = 'https://scp-wiki.wikidot.com/'
const CON = `${W}contest-archive`
const P = 'https://en.wikipedia.org/wiki/'
const SCP = `${P}SCP_Foundation`
const PT = 'https://scp-pt-br.wikidot.com/sobre-a-fundacao-lusofona'
const PC = 'https://scp-pt-br.wikidot.com/arquivo-de-concursos-lusofonos'
const f = (k: Kind, m: number, d: number, en: string, pt: string, src: string): Fact => ({ k, m: m || undefined, d: d || undefined, t: { en, 'pt-BR': pt }, src })
/** A line that already lives in years.ts. */
const old = (k: Kind, y: number, i: number, m = 0, d = 0): Fact => ({ k, m: m || undefined, d: d || undefined, ...YEARS[y][i] })

export const FACTS: Record<number, Fact[]> = {
  2007: [f('wiki', 6, 22, 'Someone posts SCP-173 on 4chan, without a name. It is one file, with no Foundation around it yet.', 'Alguém publica o SCP-173 no 4chan, sem assinar. É uma ficha só, ainda sem Fundação em volta.', `${P}SCP-173`)],
  2008: [
    f('wiki', 1, 19, 'The first SCP wiki opens on a site called EditThis.', 'A primeira wiki SCP abre num site chamado EditThis.', `${W}history-of-the-universe-part-one`),
    old('wiki', 2008, 0, 7),
    f('wiki', 10, 0, 'The three-arrow logo arrives, drawn by far2.', 'Chega o logo das três setas, desenhado por far2.', `${W}history-of-the-universe-part-one`),
  ],
  2009: [
    f('con', 8, 0, 'The oldest contest in the archive celebrates Dr Gears’s birthday. “Opportunity Knocks” wins.', 'O concurso mais antigo do arquivo comemora o aniversário de Dr Gears. Ganha “Opportunity Knocks”.', CON),
    old('wiki', 2009, 0, 9, 6),
  ],
  2010: [f('con', 1, 27, 'The Great Short Story Contest opens, for tales only.', 'Começa o Great Short Story Contest, um concurso só de contos.', `${W}history-of-the-universe-part-three`)],
  2011: [old('con', 2011, 0)],
  2012: [
    old('play', 2012, 0, 4, 15),
    f('play', 0, 0, 'The staircase of SCP-087 becomes a game.', 'A escada do SCP-087 vira jogo.', SCP),
    f('con', 10, 21, 'Halloween contest, won by Dr Gears.', 'Concurso de Halloween, vencido por Dr Gears.', CON),
  ],
  2013: [f('con', 10, 28, 'HammerMaiden wins the SCP-2000 contest. The theme was science fiction.', 'HammerMaiden vence o concurso do SCP-2000. O tema era ficção científica.', CON), old('wiki', 2013, 0)],
  2014: [
    f('con', 0, 0, 'Groups of interest compete against each other, and the Serpent’s Hand wins.', 'Os grupos de interesse competem entre si, e a Mão da Serpente vence.', CON),
    old('con', 2014, 0, 10, 29),
    f('play', 10, 0, 'The Foundation goes on stage in Dublin, in the play Welcome to the Ethics Committee.', 'A Fundação sobe ao palco em Dublin, na peça Welcome to the Ethics Committee.', SCP),
  ],
  2015: [
    f('pt', 0, 0, 'Lucas667 founds today’s Portuguese-language branch. NaxinD later starts its series of original files.', 'Lucas667 funda o ramo lusófono atual. Depois, NaxinD começa a série de fichas originais.', PT),
    f('con', 7, 4, 'A contest for short works gives us SCP-2521, by LurkD, told in drawings.', 'Um concurso de obras curtas nos dá o SCP-2521, de LurkD, contado em desenhos.', CON),
    old('wiki', 2015, 0),
  ],
  2016: [
    f('pt', 0, 0, 'The first Portuguese wiki, started by Shayat, stops early in the year with more than 150 translations.', 'A primeira wiki em português, criada por Shayat, para no começo do ano com mais de 150 traduções.', PT),
    f('con', 9, 11, 'SCP-2439, the file scratched into a wall, comes out of the D-Class contest.', 'O SCP-2439, a ficha riscada na parede, sai do concurso da Classe-D.', CON),
  ],
  2017: [
    old('con', 2017, 0),
    f('con', 7, 18, 'The wiki turns ten and holds its first art contest.', 'A wiki faz dez anos e tem o primeiro concurso de arte.', CON),
    f('play', 0, 0, 'Confinement, an animated series, begins. It runs until 2019.', 'Começa a série animada Confinement, que vai até 2019.', SCP),
    old('play', 2017, 1, 12, 29),
  ],
  2018: [
    f('play', 4, 0, 'Lobotomy Corporation, a game about running a place much like the Foundation, comes out.', 'Sai Lobotomy Corporation, jogo sobre cuidar de um lugar bem parecido com a Fundação.', SCP),
    old('con', 2018, 0),
    f('pt', 7, 15, 'First contest of the Portuguese branch, about folklore. SCP-011-PT, Victoria stella, wins.', 'Primeiro concurso do ramo lusófono, sobre folclore. Vence o SCP-011-PT, Victoria stella.', PC),
    f('play', 9, 0, 'SCP-105, Iris, gets a light novel in Japan.', 'A SCP-105, Iris, ganha uma light novel no Japão.', SCP),
  ],
  2019: [
    f('con', 2, 15, 'Cliché-Con asks for worn-out ideas done well. SCP-4205 wins.', 'A Cliché-Con pede ideias batidas, mas bem feitas. Vence o SCP-4205.', CON),
    f('play', 0, 0, 'Find Us Alive, a podcast about a site cut off from the world, begins.', 'Começa o podcast Find Us Alive, sobre um Sítio isolado do mundo.', SCP),
    old('play', 2019, 0, 8),
    old('wiki', 2019, 1),
  ],
  2020: [
    old('con', 2020, 0),
    f('pt', 0, 0, 'The Portuguese branch runs a history contest. SCP-092-PT, about the Lead Masks case, wins.', 'O ramo lusófono faz um concurso histórico. Vence o SCP-092-PT, As Máscaras de Chumbo.', PC),
    old('play', 2020, 2),
    old('wiki', 2020, 1),
  ],
  2021: [
    old('con', 2021, 0),
    f('con', 6, 11, 'MEMECON is all jokes. SCP-6599 wins.', 'A MEMECON é só de piadas. Vence o SCP-6599.', CON),
    f('play', 8, 0, 'SCP-5000 becomes a graphic novel.', 'O SCP-5000 vira história em quadrinhos.', SCP),
  ],
  2022: [
    f('con', 0, 0, 'HarryBlank wins SCP-7000. The theme was luck.', 'HarryBlank vence o SCP-7000. O tema era sorte.', CON),
    old('wiki', 2022, 0),
    f('play', 0, 0, 'Two games in one year: SCP: 5K and SCP: Secret Files.', 'Dois jogos no mesmo ano: SCP: 5K e SCP: Secret Files.', SCP),
    f('pt', 0, 0, 'Amlaid, by Dr Vivaldi, becomes SCP-100-PT. The theme was cosmic horror.', 'Amlaid, de Dr Vivaldi, vira o SCP-100-PT. O tema era horror cósmico.', PC),
    old('wiki', 2022, 1, 10),
  ],
  2023: [
    old('con', 2023, 0),
    f('pt', 6, 23, 'The Portuguese branch turns eight with a task force contest. Xenofauna wins.', 'O ramo lusófono faz oito anos com um concurso de forças-tarefa. Vence Xenofauna.', PC),
    f('play', 10, 0, 'Lethal Company, a game partly inspired by the wiki, comes out.', 'Sai Lethal Company, jogo que tem a wiki entre as inspirações.', SCP),
  ],
  2024: [
    old('con', 2024, 0),
    f('pt', 3, 2, 'City contest in Portuguese. SCP-140-PT, by JazonRM, wins.', 'Concurso Urbano, em português. Vence o SCP-140-PT, Intromissão Estrangeira, de JazonRM.', PC),
    f('play', 0, 0, 'The game Go Home Annie comes out.', 'Sai o jogo Go Home Annie.', SCP),
    old('play', 2024, 1),
  ],
  2025: [
    f('play', 1, 0, 'The first chapter of the game SCP: Fragmented Minds comes out.', 'Sai o primeiro capítulo do jogo SCP: Fragmented Minds.', SCP),
    f('pt', 7, 1, 'A contest about the Portuguese branch itself. SCP-144-PT, by 22o9L, wins.', 'Um concurso sobre o próprio ramo lusófono. Vence o SCP-144-PT, Jogo de Potes, de 22o9L.', PC),
    old('con', 2025, 0),
    old('play', 2025, 1, 11),
  ],
  2026: [
    old('play', 2026, 0, 2),
    f('play', 2, 20, 'Containment Breach reaches Steam, in an edition made by the community.', 'Containment Breach chega ao Steam, numa edição feita pela comunidade.', `${P}SCP_%E2%80%93_Containment_Breach`),
    f('wiki', 0, 0, 'qntm’s novel is nominated for the Arthur C. Clarke Award.', 'O romance de qntm é indicado ao prêmio Arthur C. Clarke.', `${P}There_Is_No_Antimemetics_Division`),
    f('pt', 0, 0, 'Enemy contest in Portuguese. Um Debate Comedido, by 22o9L, wins.', 'Concurso Inimigo, em português. Vence Um Debate Comedido, de 22o9L.', PC),
  ],
  2027: [
    old('play', 2026, 1),
    f('pt', 0, 0, 'The Portuguese branch has announced two contests: one about animals and one for Halloween and the Day of the Dead.', 'O ramo lusófono anunciou dois concursos: um sobre animais e outro para o Halloween e o Dia dos Finados.', PC),
  ],
}
/** In order of date inside each year; a line without a month keeps its place after the one before it. */
for (const y in FACTS) {
  let last = 0
  const at = new Map(FACTS[y].map((x) => [x, (last = x.m ? x.m * 100 + (x.d ?? 0) : last)]))
  FACTS[y].sort((a, b) => at.get(a)! - at.get(b)!)
}
export const SPAN = Object.keys(FACTS).map(Number)
