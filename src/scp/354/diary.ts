// The diary of the Alpha mission, on one long folded paper gone damp and red at a corner. A biologist writes it, and he is not the
// head of the area. The file says the mission has not happened: that is the stamp at the end, and it must not be told before.
// "Crossed" is his word, and the diary never explains it. Neither do we. The last line stops where his stops.
import type { Lang } from '../../i18n'
import { esc, type Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const by = x('Diary of the Alpha mission, by a biologist', 'Diário da missão Alpha, de um biólogo')
const DAYS: { d: Text; t: Text; c?: string }[] = [
  { d: x('Day 2', 'Dia 2'), t: x('We are crossing the pool in a submarine with a drill on the front, because the bottom is so dense. There are eight of us: Marty, the pilot; agents Swanson, Turquoise and 86; the geologist, Jay Macarthur; two prisoners, Chris Simmons and Leroy Tucker; and me.', 'Estamos atravessando a poça num submarino com uma broca na frente, porque o fundo é muito denso. Somos oito: Marty, o piloto; os agentes Swanson, Turquoise e 86; o geólogo, Jay Macarthur; dois presos, Chris Simmons e Leroy Tucker; e eu.') },
  { d: x('Day 3', 'Dia 3'), t: x('Gravity has turned around. Now we are going up.', 'A gravidade virou. Agora estamos subindo.') },
  { d: x('Day 6', 'Dia 6'), t: x('We are out, on the other side. The air is good. The sun is huge and red: it is another star, not ours. The pool is much bigger on this side, and here it has an edge.', 'Saímos do outro lado. O ar é bom. O sol é enorme e vermelho: é outra estrela, e não a nossa. Deste lado a poça é bem maior, e aqui ela tem margem.') },
  { d: x('Day 10', 'Dia 10'), t: x('No wind, and total silence. There is a moss that grows in the dark. A huge roar woke us all, as if it came from a few metres away. It is flat all around, and there was nothing there.', 'Nenhum vento, silêncio total. Há um musgo que cresce no escuro. Um rugido enorme acordou todo mundo, como se viesse de poucos metros. Em volta é tudo plano, e não havia nada.') },
  { d: x('Day 14', 'Dia 14'), t: x('We lost Swanson, and nobody knows when. This place is so quiet that none of us feels like talking. We called out to him, but nobody wanted to split up and search. The roar came back, just the same, and we can’t agree on where it came from.', 'Perdemos Swanson, e ninguém sabe quando. Este lugar é tão quieto que ninguém se sente à vontade para falar. Chamamos por ele, mas ninguém quis se separar para procurar. O rugido voltou, igual, e não concordamos de que lado veio.') },
  { d: x('Day 25', 'Dia 25'), t: x('A wall of rusty iron, with no end to the left or to the right. Somebody built this.', 'Um muro de ferro enferrujado, sem fim para a esquerda nem para a direita. Alguém construiu isto.') },
  { d: x('Day 26', 'Dia 26'), t: x('Leroy cut through eight layers of the wall. On the other side the grass is black, and at last there is wind.', 'Leroy cortou oito camadas do muro. Do outro lado a grama é preta, e enfim há vento.') },
  { d: x('No date', 'Sem data'), c: 'is-wet', t: x('… coming here was a mistake. We have to go back.', '… foi um erro vir. Temos que voltar.') },
  { d: x('Day 40', 'Dia 40'), t: x('Macarthur had lost a lot of blood. By morning he had “crossed”, and we had to kill him. 86 thinks something at home might have saved him. He would have slowed us down.', 'Macarthur tinha perdido muito sangue. De manhã ele já tinha “atravessado”, e tivemos que matá-lo. O 86 acha que em casa talvez o salvassem. Ele ia atrasar a volta.') },
  { d: x('Day 48', 'Dia 48'), t: x('We reached the submarine with only an hour or two to spare. They asked about Swanson, Turquoise, Macarthur and 86, as if a few dead were our biggest problem. We are on our way down. I just hope they don’t', 'Chegamos ao submarino em cima da hora. Perguntaram de Swanson, Turquoise, Macarthur e do 86, como se alguns mortos fossem o nosso maior problema. Já estamos descendo. Só espero que eles não') },
]
const stamp = [
  x('Found in the Foundation’s files. This mission has not been suggested or approved yet.', 'Achado nos arquivos da Fundação. Esta missão ainda não foi sugerida nem aprovada.'),
  x('There is no record of any of these people. Nobody knows where this diary came from.', 'Não há registro de nenhuma destas pessoas. Ninguém sabe de onde veio este diário.'),
]
export const diary = (L: Lang) => `<section class="r-diary"><i class="r-tie" data-tie></i><div class="r-fold"><h2>${esc(by[L])}</h2>${DAYS.map((q) => `<div class="r-day ${q.c ?? ''}"><b>${esc(q.d[L])}</b><p>${esc(q.t[L])}</p></div>`).join('')}<div class="r-stamp">${stamp.map((q) => `<p>${esc(q[L])}</p>`).join('')}</div></div></section>`
