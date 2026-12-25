// S33: real things happening on the SCP Wiki, shown on the globe with a "from the wiki" stamp.
// Checked by hand on 2026-12-24: the wiki's front page, Site News of December 2026
// (scp-wiki.wikidot.com/news), each page below and the list of Series X. They age: check again and
// change CHECKED when updating. Due first: w2 (28 December), w5 (31 December), w4 and w7 (any day).
// Map positions are ours; none of these things has a place on Earth.
import type { Scp } from './scps'

export const CHECKED = '2026-12-24'
const W = 'https://scp-wiki.wikidot.com/'
export interface Sighting extends Scp { news: { title: { en: string; 'pt-BR': string }; kind: { en: string; 'pt-BR': string } } }
const s = (id: string, route: string, loc: [number, number], author: string, te: string, tp: string, ke: string, kp: string, he: string, hp: string): Sighting => ({
  id, route: route.startsWith('#') ? route : W + route, loc, author, cls: 'safe', site: null, name: { en: te, 'pt-BR': tp }, hook: { en: he, 'pt-BR': hp },
  place: { en: 'Seen on the SCP Wiki. Our pin, not a real place.', 'pt-BR': 'Visto na SCP Wiki. O ponto no mapa é nosso.' },
  signal: { en: `FROM THE WIKI: ${te}`, 'pt-BR': `DA WIKI: ${tp}` }, news: { title: { en: te, 'pt-BR': tp }, kind: { en: ke, 'pt-BR': kp } },
})
export const sightings: Sighting[] = [
  s('w1', '#/file/9482', [39.7, -86.1], 'Dr Gears', 'SCP-9482', 'SCP-9482', 'New file, 18 December', 'Ficha nova, 18 de dezembro', 'Dr Gears, who wrote SCP-106 and SCP-914, has a new file out. It is called Potato God.', 'Dr Gears, que escreveu o SCP-106 e o SCP-914, publicou uma ficha nova. O nome é Potato God.'),
  s('w2', 'art-exchange-2026-hub', [64.1, -21.9], '', 'Art Exchange 2026', 'Art Exchange 2026', 'Event, until 28 December', 'Evento, até 28 de dezembro', 'The wiki’s artists make each other presents. On the 28th, everyone finds out who theirs came from.', 'Os artistas da wiki fazem presentes uns para os outros. No dia 28, cada um descobre de quem veio o seu.'),
  s('w3', 'look-before-you', [-33.4, -70.6], 'TouchOfMidas', 'Look Before You', 'Look Before You', 'Contest winner', 'Vencedor de concurso', 'A short comic by TouchOfMidas won this year’s Creepypasta Con.', 'Um quadrinho curto de TouchOfMidas venceu o Creepypasta Con deste ano.'),
  s('w4', '#/file/9874', [52.2, 21.0], 'Juneybugey1', 'SCP-9874', 'SCP-9874', 'On the wiki’s front page', 'Na capa da wiki', 'A tape player that only knows one song, backwards. Whoever works with it ends up hating it. By Juneybugey1.', 'Um toca-fitas que só sabe uma música, de trás para a frente. Quem trabalha com ele acaba com ódio. De Juneybugey1.'),
  s('w5', 'scp-anthology-2026', [-43.5, 172.6], '', 'SCP Anthology 2026', 'SCP Anthology 2026', 'Open until 31 December', 'Aberta até 31 de dezembro', 'A collection of horror stories, each one about a different holiday. New ones can still arrive until the 31st.', 'Uma coletânea de histórias de terror, cada uma sobre um feriado diferente. Ainda podem chegar novas até o dia 31.'),
  s('w6', 'scp-9999', [35.6, 139.6], '', 'SCP-9999', 'SCP-9999', 'Reserved number', 'Número reservado', 'There was a vote, and the last number of the series is being kept. Nobody can use it until the contest team lets it go.', 'Houve uma votação, e o último número da série está guardado. Ninguém pode usar até a equipe de concursos liberar.'),
  s('w7', 'scp-series-10', [-15.7, -47.8], '', 'Series X', 'Série X', 'Open for writing', 'Aberta para quem escreve', 'On 24 December, fewer than forty numbers from 9000 to 9999 still had no story.', 'Em 24 de dezembro, menos de quarenta números entre 9000 e 9999 ainda estavam sem história.'),
]
