// Things to put on a shelf: one small object per SCP, given for how a visit there ended. Drawn here, SCPVerse creations.
// They open nothing. Most read notes that only grow; 096, 500 and 066 follow the last visit to the page.
// No ids inside the drawings: the same object may be on the page more than once. Each one has a dark outline inside a
// cream one, so that it can stand on the cream paper and on the dark wall alike.
import { getNote } from '../store'

type T2 = { en: string; pt: string }
export interface Piece {
  /** 'scp-018': one per SCP. */
  id: string
  when: () => boolean
  name: T2
  /** What the visitor did, in one sentence. */
  why: T2
  /** Inner SVG for viewBox 0 0 120 120. */
  art: () => string
}

const raw = (k: string): unknown => getNote<unknown>(k, null)
const num = (k: string): number => {
  const v = raw(k)
  return typeof v === 'number' && Number.isFinite(v) ? v : 0
}
const rec = (id: string, what = 'best') => num(`rec.scp-${id}.${what}`)
const list = (k: string) => getNote<unknown[]>(k, [])
const map = (k: string) => getNote<Record<string, unknown>>(k, {})
const has = (k: string, ...ids: string[]) => ids.some((id) => list(k).includes(id))
const x = (en: string, pt: string): T2 => ({ en, pt })

const K = '#1a1714', W = '#fff8e8'
/** Circles and ellipses as paths, so that every outline is made the same way. */
const o = (cx: number, cy: number, r: number, ry = r) => `M${cx - r} ${cy}a${r} ${ry} 0 1 0 ${2 * r} 0a${r} ${ry} 0 1 0 ${-2 * r} 0z`
const p = (d: string, f: string, e = '') => `<path d="${d}" fill="${f}" ${e}/>`
const l = (d: string, s: string, w: number, e = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`
type Part = [d: string, fill: string]
/** The object: every part gets the cream halo first, then its colour and the dark outline. Wires are thick lines. */
const obj = (parts: Part[], wires: [d: string, colour: string, w: number][] = []) =>
  parts.map(([d]) => p(d, W, `stroke="${W}" stroke-width="11" stroke-linejoin="round"`)).join('') +
  wires.map(([d, , w]) => l(d, W, w + 9)).join('') +
  wires.map(([d, c, w]) => l(d, K, w + 4) + l(d, c, w)).join('') +
  parts.map(([d, f]) => p(d, f, `stroke="${K}" stroke-width="4" stroke-linejoin="round"`)).join('')
const g = (t: string, s: string) => `<g transform="${t}">${s}</g>`

export const PIECES: Piece[] = [
  {
    id: 'scp-018', when: () => rec('018') >= 100,
    name: x('Ball in a clamp', 'Bola na garra'),
    why: x('You took the floor away after the ball of SCP-018 had reached 100 km/h.', 'Você tirou o chão depois que a bola do SCP-018 chegou aos 100 km/h.'),
    art: () => obj([['M18 96H102V110H18Z', '#2a43a0'], ['M14 40H34V96H14Z', '#8fd3d4'], ['M86 40H106V96H86Z', '#8fd3d4'], [o(60, 62, 29), '#e2382a']]) +
      p('M34 48h7v28h-7zM79 48h7v28h-7z', '#ffd766') + l('M44 50q5-9 14-11', '#ffb3a4', 6) + l('M20 50h8M20 62h8M20 74h8M92 50h8M92 62h8M92 74h8', '#1a2a6c', 3.5),
  },
  {
    id: 'scp-1499', when: () => num('1499.n') > 0,
    name: x('Mask, returned', 'Máscara devolvida'),
    why: x('You put the gas mask of SCP-1499 back in its box.', 'Você devolveu a máscara de gás do SCP-1499 à caixa.'),
    art: () => obj([['M60 12Q98 12 98 52Q98 78 82 92H38Q22 78 22 52Q22 12 60 12Z', '#3f5a39'], ['M42 78H78L74 110H46Z', '#23262a'], [o(42, 50, 15), '#f4f1cf'], [o(78, 50, 15), '#f4f1cf']]) +
      l('M34 47q3-7 9-7M70 47q3-7 9-7', '#fff', 4) + l('M52 90h16M52 99h16', '#f4f1cf', 3.5) + l('M60 18v14', '#1d241b', 4),
  },
  {
    id: 'scp-3008', when: () => has('pv3008.ends', 'out'),
    name: x('Table lamp', 'Luminária de mesa'),
    why: x('You walked out of the main door of the SCP-3008 store at 22:00.', 'Você saiu pela porta principal da loja do SCP-3008 às 22h.'),
    art: () => obj([['M36 98H84V110H36Z', '#c4401b'], ['M55 58H65V98H55Z', '#e8cdb6'], ['M40 14H80L100 60H20Z', '#ffd98a']]) +
      l('M50 20L40 54', '#fff6d6', 6) + l('M76 62v12', K, 3) + p(o(76, 78, 4), '#c4401b', `stroke="${K}" stroke-width="2.5"`),
  },
  {
    id: 'scp-173', when: () => rec('173') >= 60,
    name: x('Mop and bucket', 'Balde e esfregão'),
    why: x('You kept looking at SCP-173 for a whole minute while the floor was cleaned.', 'Você ficou de olho no SCP-173 por um minuto inteiro enquanto limpavam o chão.'),
    art: () => obj([['M24 58H88L80 110H32Z', '#8b8780'], ['M20 48H92V62H20Z', '#b9b5ab']], [['M96 10L66 58', '#ec8a72', 6]]) +
      p('M36 48Q44 34 62 38Q78 36 80 48Z', '#e6f0dc', `stroke="${K}" stroke-width="4" stroke-linejoin="round"`) + l('M48 47l3-6M60 47v-6M70 47l-2-6', K, 2.5) + p('M42 74q14 8 28 0l-2 12q-12 6-24 0z', '#b3261e'),
  },
  {
    id: 'scp-087', when: () => raw('087.foam') === true,
    name: x('Quiet door', 'Porta quieta'),
    why: x('You lined the door of SCP-087 with foam, and the knocking could no longer be heard.', 'Você forrou a porta do SCP-087 com espuma, e não se ouviram mais as batidas.'),
    art: () => obj([['M22 10H98V110H22Z', '#1b201d'], ['M30 18H90V110H30Z', '#e8ead9']]) +
      [0, 1, 2, 3].map((r) => [0, 1, 2].map((q) => { const a = 34 + q * 16, b = 23 + r * 16; return p(`M${a} ${b}h14v14h-14z`, '#7c2d12') + p(`M${a} ${b}l7 7 7-7z`, '#d98a4a') + p(`M${a} ${b + 14}l7-7 7 7z`, '#4d1a09') }).join('')).join('') +
      p(o(80, 95, 5), '#ffd27a', `stroke="${K}" stroke-width="3"`),
  },
  {
    id: 'scp-079', when: () => has('079.ends', 'walk'),
    name: x('Three words, on foot', 'Três palavras a pé'),
    why: x('You carried the message of SCP-079 to SCP-682 in person.', 'Você levou pessoalmente o recado do SCP-079 até o SCP-682.'),
    art: () => obj([['M10 82H110L104 106H16Z', '#c9b48c'], ['M20 14H100V82H20Z', '#6f3b22']]) +
      p('M30 24H90V70H30Z', '#0d0e0e') + p('M38 34h44v6h-44zM38 46h30v6h-30zM38 58h38v6h-38z', '#ffc48a') + l('M22 92h70M20 99h74', '#2b2018', 4, 'stroke-dasharray="1 8"') + p(o(94, 76, 2.5), '#ffc48a'),
  },
  {
    id: 'scp-096', when: () => list('096.seen').includes('her') || raw('096.seen') === 'her',
    name: x('The bag', 'O saco'),
    why: x('You found out who had seen the face of SCP-096, and the bag went on in time.', 'Você descobriu quem tinha visto o rosto do SCP-096, e o saco chegou a tempo.'),
    art: () => obj([['M20 110Q18 82 40 72H80Q102 82 100 110Z', '#fbf8ef'], ['M34 24Q34 10 60 10Q86 10 86 24L92 74Q60 86 28 74Z', '#55503f']]) +
      l('M31 66Q60 78 89 66', '#ffd691', 5) + l('M44 20q-3 20-5 34M62 18v18M76 22q2 12 3 22', '#2e2a1f', 3.5) + l('M40 86q6 8 4 22M80 86q-6 8-4 22', '#b9ae97', 3.5),
  },
  {
    id: 'scp-049', when: () => has('pv049.ends', 'page'),
    name: x('Page from the notebook', 'Página do caderno'),
    why: x('SCP-049 tore a page out of his notebook and gave it to you.', 'O SCP-049 arrancou uma página do caderno e deu para você.'),
    art: () => obj([['M20 14L28 20 35 12 43 20 51 12 59 20 67 12 75 20 83 12 90 18V110H20Z', '#fbf0d2']]) +
      p('M34 38a7 7 0 1 1 0 .1zM54 32h4v14h-4zM34 60l8-8 8 8zM60 52h16v4h-16zM60 60h10v4h-10z', '#1d2f63') + l('M70 33l9 11M79 33l-9 11', '#1d2f63', 4) +
      l('M40 102Q62 90 92 62', '#4f6b3c', 4.5) + [[92, 62], [86, 69], [80, 64], [79, 76], [72, 71], [70, 83], [63, 78]].map(([a, b]) => p(o(a, b, 5.5), '#7a5bb0', `stroke="${K}" stroke-width="2"`)).join(''),
  },
  {
    id: 'scp-500', when: () => map('500.signed').choice === 'left',
    name: x('Number forty-eight', 'O número 48'),
    why: x('You signed for 47 pills of SCP-500 and left all 48 in the jar.', 'Você assinou por 47 comprimidos do SCP-500 e deixou os 48 no pote.'),
    art: () => obj([['M24 38H80V104Q80 110 74 110H30Q24 110 24 104Z', '#f3f8f8'], ['M18 16H86V38H18Z', '#0a527f'], [o(98, 100, 11, 9), '#d5281f']]) +
      p('M30 66H74V104H30Z', '#d5281f') + [[38, 74], [52, 72], [66, 75], [44, 86], [59, 86], [37, 97], [51, 98], [66, 97]].map(([a, b]) => p(o(a, b, 7, 5.5), '#f0584a', 'stroke="#8f1710" stroke-width="2"')).join('') + l('M28 22v10M40 22v10M52 22v10M64 22v10M76 22v10', '#8fc3dc', 3.5) + p('M34 46h36v12h-36z', '#1c5f8c'),
  },
  {
    id: 'scp-330', when: () => rec('330') === 1,
    name: x('Two sweets', 'Dois doces'),
    why: x('You took two sweets from SCP-330 and stopped there.', 'Você pegou dois doces do SCP-330 e parou.'),
    art: () => ([['rotate(-22 46 42)', 46, 42, '#ff9fbd', '#c2386a'], ['rotate(18 74 82)', 74, 82, '#7fd0b4', '#0b5a4c']] as [string, number, number, string, string][]).map(([t, a, b, c, d]) =>
      g(t, obj([[`M${a - 20} ${b}L${a - 40} ${b - 15}V${b + 15}Z`, c], [`M${a + 20} ${b}L${a + 40} ${b - 15}V${b + 15}Z`, c], [o(a, b, 23, 18), c]]) + l(`M${a - 9} ${b - 14}q8 14 0 28M${a + 6} ${b - 15}q8 15 0 30`, d, 5) + l(`M${a - 32} ${b - 4}v8M${a + 32} ${b - 4}v8`, d, 3))).join(''),
  },
  {
    id: 'scp-2295', when: () => rec('2295') > 0,
    name: x('Patchwork bear', 'Urso de retalhos'),
    why: x('You spent the night in the ward while SCP-2295 sewed.', 'Você passou a noite na enfermaria enquanto o SCP-2295 costurava.'),
    art: () => obj([[o(28, 34, 16), '#8d3a55'], [o(92, 34, 16), '#2a5a7a'], [o(60, 66, 42, 40), '#d9a066']]) +
      p('M60 27Q100 26 101 64H60Z', '#ffb5a6') + p('M20 72Q24 100 50 105V72Z', '#ffe08a') + l('M60 28V64H100M20 72H50V104', '#2a2350', 3, 'stroke-dasharray="5 6"') +
      p(o(44, 58, 5), '#2a2350') + l('M71 53l10 10M81 53l-10 10', '#2a2350', 4.5) + p(o(62, 79, 15, 12), '#fff6e6') + p('M54 73h16l-8 8z', '#2a2350') + l('M62 81v5', '#2a2350', 3),
  },
  {
    id: 'scp-1762', when: () => rec('1762') >= 3,
    name: x('Paper dragon', 'Dragão de papel'),
    why: x('You read the messages that the dragons of SCP-1762 brought.', 'Você leu os recados que os dragões do SCP-1762 trouxeram.'),
    art: () => obj([['M50 62L10 34 32 8 78 40Z', '#e2503f'], ['M8 104L30 70 62 60 80 72 58 92 34 88Z', '#c22a1c'], ['M58 66L72 34 88 40 84 72Z', '#e2503f'], ['M70 36L64 14 80 24 92 12 94 28 112 42 88 48Z', '#c22a1c']], [['M44 90L40 106M62 88L70 104', '#9c1c12', 5]]) +
      p('M50 62L10 34 46 40Z', '#9c1c12') + l('M50 62L32 8M50 62L10 34M58 66L84 72M70 36L94 28M30 70L58 92', '#fbe6c8', 2.5) + p(o(88, 32, 3), K) + p('M99 48Q102 60 95 68Q90 84 103 88Q117 84 113 67Q109 72 108 64Q107 54 99 48Z', '#ffc94d', `stroke="${K}" stroke-width="3.5" stroke-linejoin="round"`),
  },
  {
    id: 'scp-5031', when: () => rec('5031', 'table') > 0,
    name: x('The salt', 'O sal'),
    why: x('You took a chair in and had dinner with SCP-5031 at seven.', 'Você entrou com uma cadeira e jantou com o SCP-5031 às sete.'),
    art: () => obj([['M38 42H82L92 104Q92 110 86 110H34Q28 110 28 104Z', '#dff0f4'], ['M38 42Q38 14 60 14Q82 14 82 42Z', '#5f7a86']]) +
      p('M36 72Q60 64 85 72L89 102Q89 106 85 106H35Q31 106 31 102Z', '#fffaf0') + p(o(50, 28, 3.2) + o(60, 24, 3.2) + o(70, 28, 3.2) + o(60, 34, 3.2), K) + l('M40 52L34 92', '#fff', 5) + p('M52 78h16v5h-11v4h11v14h-16v-5h11v-4h-11z', '#d5422f'),
  },
  {
    id: 'scp-2006', when: () => rec('2006', 'scares') > 0,
    name: x('Tape of a very bad film', 'Fita de um filme bem ruim'),
    why: x('You passed the acting course for SCP-2006.', 'Você passou no curso de atuação do SCP-2006.'),
    art: () => obj([['M6 26H114V98H6Z', '#2b1a12']]) + p('M28 34H92V72H28Z', '#ffd21f') + p('M34 40h40v5h-40zM34 49h28v5h-28zM34 58h34v5h-34z', '#a31d14') + p('M80 42l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z', '#24508a') +
      [18, 102].map((c) => p(`M${c - 7} 38h14v30h-14z`, '#fff8e8') + p(`M${c - 7} 38h14v${c < 60 ? 22 : 10}h-14z`, '#6b4a34')).join('') + p('M14 80h92v12h-92z', '#4a3021') + l('M24 86h20M76 86h20', '#d3a56c', 4),
  },
  {
    id: 'scp-2950', when: () => rec('2950') > 0,
    name: x('A chair', 'Uma cadeira'),
    why: x('You told a whole class that SCP-2950 is just a chair.', 'Você disse a uma turma inteira que o SCP-2950 é só uma cadeira.'),
    art: () => obj([['M30 10H44V110H30Z', '#c0af86'], ['M30 14H78V48H30Z', '#d8c89d'], ['M76 66H90V110H76Z', '#c0af86'], ['M24 60H96V74H24Z', '#0b5a40']]) + l('M54 20v22M66 20v22', '#8b7a50', 4) + l('M46 92h28', K, 5),
  },
  {
    id: 'scp-1370', when: () => rec('1370', 'name') > 0,
    name: x('Tiny conqueror', 'Pequeno conquistador'),
    why: x('You found SCP-1370 something to defeat, and it earned a title.', 'Você arranjou um adversário para o SCP-1370, e ele ganhou um título.'),
    art: () => obj([['M44 92H58V110H40ZM62 92H76L80 110H62Z', '#5b6b62'], ['M22 30H98V94H22Z', '#f7dc7c']], [['M22 62L10 48 14 30', '#5b6b62', 4], ['M98 62L110 48 106 30', '#5b6b62', 4]]) +
      p('M32 58a28 24 0 0 1 56 0z', '#fffdf4', `stroke="${K}" stroke-width="3"`) + l('M40 52l3 3M60 38v5M80 52l-3 3', K, 3) + l('M60 57L74 43', '#c0392b', 4) + p(o(42, 72, 5) + o(78, 72, 5), K) + l('M48 80q12 9 24 0', K, 4) + p('M40 30L36 12 50 22 60 8 70 22 84 12 80 30Z', '#ffb9a6', `stroke="${K}" stroke-width="4" stroke-linejoin="round"`),
  },
  {
    id: 'scp-085', when: () => rec('085', 'door') > 0,
    name: x('Red pencil', 'Lápis vermelho'),
    why: x('You drew a door for Cassy, of SCP-085, and she used it.', 'Você desenhou uma porta para a Cassy, do SCP-085, e ela usou.'),
    art: () => obj([['M12 22H72V110H12Z', '#fffefb']]) + l('M26 98V46Q26 36 42 35Q57 35 58 46L59 98', '#d23a26', 5) + l('M22 99h42', '#d23a26', 5) + p(o(51, 70, 3.5), '#d23a26') +
      g('rotate(38 84 56)', obj([['M75 14H93V84L84 104 75 84Z', '#d23a26']]) + p('M75 84h18l-9 20z', '#f2cf9c') + p('M81 97h6l-3 7z', '#d23a26') + p('M77 16h14v8h-14z', '#c3cd62') + l('M84 28v52', '#8f1f12', 3)),
  },
  {
    id: 'scp-529', when: () => rec('529') > 0,
    name: x('Half a cat, asleep', 'Meia gata, dormindo'),
    why: x('Josie, who is SCP-529, fell asleep beside you.', 'A Josie, que é a SCP-529, dormiu ao seu lado.'),
    art: () => obj([['M44 46Q56 34 84 36H98V104H34Z', '#92949a'], [o(98, 70, 9, 34), '#16130f'], ['M16 50L20 24 38 38Q46 36 54 38L70 24 74 50Q78 86 45 88Q12 86 16 50Z', '#92949a']]) +
      p('M22 42l1-10 9 7zM68 42l-1-10-9 7z', '#d99a92') + l('M28 62q5 6 11 0M51 62q5 6 11 0', K, 4) + p('M40 69h10l-5 5z', '#c26f66') + l('M45 75v3M45 40v9M37 42l1 7M53 42l-1 7M80 42v16M91 42v16', '#3a3b42', 4) + l('M10 66l12 2M10 76l12-2M80 66l-12 2M80 76l-12-2', '#fff3d6', 2.5) + p(o(44, 100, 12, 6), '#fff3d6', `stroke="${K}" stroke-width="3"`),
  },
  {
    id: 'scp-504', when: () => rec('504', 'kmh') > 0 || rec('504', 'laugh') > 0,
    name: x('Tomato in flight', 'Tomate em voo'),
    why: x('You told a joke near SCP-504, and the tomato had an opinion.', 'Você contou uma piada perto do SCP-504, e o tomate deu a opinião dele.'),
    art: () => obj([], [['M8 44h22M6 62h18M10 80h22', '#ffd15c', 5]]) + obj([[o(72, 66, 36, 34), '#c23620']]) + p('M72 38L58 26 66 24 66 12 76 14 78 24 92 24 82 34 92 44 76 38 64 46Z', '#23602e', `stroke="${K}" stroke-width="3.5" stroke-linejoin="round"`) +
      l('M56 60l12 5M94 60l-12 5', K, 4.5) + p(o(64, 70, 3.8) + o(86, 70, 3.8), K) + l('M64 86q11-8 22 0', K, 4.5) + l('M46 56q4-9 9-12', '#f08a70', 5),
  },
  {
    id: 'scp-1342', when: () => rec('1342') > 0,
    name: x('Golden record', 'Disco dourado'),
    why: x('You played SCP-1342 by hand and put it back in its drawer.', 'Você tocou o SCP-1342 com a mão e guardou de volta na gaveta.'),
    art: () => obj([[o(60, 60, 48), '#e2b551']]) + [40, 33, 26].map((r) => l(o(60, 60, r), '#a98a45', 3)).join('') + l('M31 31a41 41 0 0 1 24-12M89 89a41 41 0 0 1-24 12', '#fff3c4', 5) + p(o(60, 60, 19), '#12304a') + p(o(60, 60, 4.5), W) + l('M48 52l5 3M72 52l-5 3M60 44v5M49 70l5-4M71 70l-5-4', '#e2b551', 2.5),
  },
  {
    id: 'scp-1313', when: () => rec('1313', 'bears') > 0,
    name: x('The answer, in chalk', 'A resposta, em giz'),
    why: x('You solved SCP-1313 to the last line, and the answer was a bear.', 'Você resolveu o SCP-1313 até a última linha, e a resposta era uma ursa.'),
    art: () => obj([['M10 20H110V100H10Z', '#6b4226']]) + p('M19 29H101V91H19Z', '#1b332b') + l('M28 48l14 20M42 48l-14 20M50 54h12M50 62h12', '#eaf1e6', 5) + p(o(83, 68, 11, 9) + o(70, 54, 4.5, 6) + o(79, 46, 4.5, 6) + o(89, 46, 4.5, 6) + o(97, 54, 4.5, 6), '#e3b483') + p('M26 84h22v5h-22z', '#eaf1e6'),
  },
  {
    id: 'scp-1296', when: () => rec('1296') > 0,
    name: x('One llama', 'Uma lhama'),
    why: x('You ordered a llama from SCP-1296 and signed for her.', 'Você pediu uma lhama ao SCP-1296 e assinou o recebimento.'),
    art: () => obj([['M34 84H46V110H34ZM78 84H90V110H78Z', '#e6c9a4'], ['M24 58Q24 52 32 52H92Q102 54 100 68Q98 92 86 92H36Q24 92 24 76Z', '#fbf1e0'], ['M24 74V30Q22 22 26 10L33 20H40L46 10L48 26Q50 40 44 44V60Z', '#fbf1e0']]) +
      p('M52 50H84V80Q68 88 52 80Z', '#2f7a4c', `stroke="${K}" stroke-width="3.5" stroke-linejoin="round"`) + l('M56 58h24M56 74h24', '#f7e78c', 4) + l('M56 66l4-4 4 4 4-4 4 4 4-4 4 4', '#f3829a', 3) + p(o(30, 29, 2.8) + o(41, 29, 2.8), K) + p(o(36, 38, 7, 5), '#e6c9a4') + l('M33 39q3 2 6 0', K, 2.5) + p('M22 50h26v6h-26z', '#e0402f'),
  },
  {
    id: 'scp-1440', when: () => has('pv1440.ends', 'back'),
    name: x('The deck of cards', 'O baralho'),
    why: x('You gave the old man of SCP-1440 his cards back.', 'Você devolveu o baralho ao velho do SCP-1440.'),
    art: () => g('rotate(-20 60 100)', obj([['M34 22H78V92H34Z', '#33172b']]) + l('M42 32l28 50M70 32l-28 50', '#ffc65c', 3)) + g('rotate(-2 60 100)', obj([['M38 20H82V92H38Z', '#33172b']]) + l('M46 30l28 52M74 30l-28 52', '#ffc65c', 3)) +
      g('rotate(16 60 100)', obj([['M42 22H88V96H42Z', '#fffdf7']]) + p('M54 38H78Q78 58 68 62V72H76V78H56V72H64V62Q54 58 54 38Z', '#e0a32c', `stroke="${K}" stroke-width="3" stroke-linejoin="round"`) + p('M58 43h16v5h-16z', '#a3271c') + p('M47 28h5v7h-5zM78 83h5v7h-5z', '#a3271c')),
  },
  {
    id: 'scp-1193', when: () => list('pv1193.ends').some((e) => String(e).startsWith('quiet')),
    name: x('Yellow telephone', 'Telefone amarelo'),
    why: x('You talked about cake on the telephone of SCP-1193 and did not ask about the cast.', 'Você falou de bolo no telefone do SCP-1193 e não perguntou do gesso.'),
    art: () => obj([['M34 48H86L104 96Q106 108 96 108H24Q14 108 16 96Z', '#f2b526'], ['M10 44Q8 18 60 18Q112 18 110 44Q110 52 100 52H88Q82 52 82 40H38Q38 52 32 52H20Q10 52 10 44Z', '#ffd05c']]) +
      p(o(60, 78, 20), '#fff3da', `stroke="${K}" stroke-width="4"`) + Array.from({ length: 8 }, (_, i) => p(o(60 + 13 * Math.cos(i * 0.72 - 2.6), 78 + 13 * Math.sin(i * 0.72 - 2.6), 2.8), '#2a2438')).join('') + p(o(60, 78, 5), '#c4401b') + l('M24 32q14-8 36-8', '#fff6e2', 4),
  },
  {
    id: 'scp-2952', when: () => has('pv2952.ends', 'tape', 'step'),
    name: x('Corgi on duty', 'Corgi em serviço'),
    why: x('You settled the matter of Grady, the dog of SCP-2952, without hurting him.', 'Você resolveu o caso do Grady, o cachorro do SCP-2952, sem machucar o bicho.'),
    art: () => obj([['M24 60L14 12 46 34Q60 30 74 34L106 12 96 60Q98 92 60 96Q22 92 24 60Z', '#e08a3c'], ['M10 92H110V108H10Z', '#ffd84a']]) +
      p('M27 38l-5-15 14 10zM93 38l5-15-14 10z', '#f7c9b0') + p('M60 32Q70 52 76 62Q80 90 60 91Q40 90 44 62Q50 52 60 32Z', '#fffaf0') + p(o(43, 56, 5) + o(77, 56, 5), K) + p('M51 66h18l-9 9z', K) + l('M60 75v3M51 80q9 5 18 0', K, 3.5) + p('M18 94h12l-8 12h-12zM44 94h12l-8 12h-12zM70 94h12l-8 12h-12zM96 94h12l-8 12h-12z', '#2a2342'),
  },
  {
    id: 'scp-701', when: () => has('pv701.ends', 'ink'),
    name: x('Curtain, down', 'Pano fechado'),
    why: x('You stopped SCP-701 before the last act and gave Zulmira her line back.', 'Você parou o SCP-701 antes do último ato e devolveu a fala à Zulmira.'),
    art: () => obj([['M12 26H108V98H12Z', '#8f1a22'], ['M6 10H114V30H6Z', '#c9a23c'], ['M6 98H114V110H6Z', '#5a3a1c']]) +
      l('M24 34V96M36 34V96M48 34V96M72 34V96M84 34V96M96 34V96', '#5c0c14', 4) + l('M60 32V98', K, 4) + p('M12 30H108Q104 46 92 46T76 38Q72 48 60 48T44 38Q40 46 28 46T12 30Z', '#b8303a', `stroke="${K}" stroke-width="3" stroke-linejoin="round"`) + p('M42 90h36q0-16-18-16t-18 16z', '#1f5a41', `stroke="${K}" stroke-width="3.5" stroke-linejoin="round"`),
  },
  {
    id: 'scp-1983', when: () => has('pv1983.ends', 'dark', 'dark.whole'),
    name: x('Flashlight, off', 'Lanterna apagada'),
    why: x('You put out every light in the house of SCP-1983, and yours was the last.', 'Você apagou todas as luzes da casa do SCP-1983, e a sua foi a última.'),
    art: () => g('rotate(-35 60 60)', obj([['M4 46H72V74H4Z', '#a5351f'], ['M72 46L92 32H100V88H92L72 74Z', '#1b2c4e'], [o(102, 60, 7, 28), '#3a4a66']]) + l('M14 46v28M24 46v28M34 46v28', '#6b1c0e', 4) + p('M48 54h16v12h-16z', '#f5e3a6', `stroke="${K}" stroke-width="3"`) + l('M10 51h56', '#d9705a', 3) + l('M100 44q-4 14 0 26', '#8fa0bd', 3)),
  },
  {
    id: 'scp-066', when: () => map('066.after').how === 'keep',
    name: x('Ball of yarn, uncut', 'Novelo inteiro'),
    why: x('You put the scissors meant for SCP-066 in the drawer.', 'Você guardou na gaveta a tesoura que era para o SCP-066.'),
    art: () => obj([[o(56, 56, 42), '#6a3d90']], [['M88 84Q104 96 92 106T62 108', '#d79e2b', 5]]) +
      l('M20 40Q50 10 86 30', '#8c2f45', 7) + l('M16 54Q52 22 94 44', '#c8562c', 7) + l('M17 68Q54 36 97 58', '#d79e2b', 7) + l('M24 80Q58 52 95 70', '#5c8f3c', 7) + l('M36 91Q62 68 87 82', '#1f8f8c', 7) + l('M34 22Q14 54 40 92M52 17Q34 56 60 96', '#3f70bd', 6) + p(o(74, 50, 9), '#fffaf0', `stroke="${K}" stroke-width="3.5"`) + p(o(76, 51, 4), K),
  },
  {
    id: 'scp-063', when: () => rec('063') > 0,
    name: x('Toothbrush', 'Escova de dentes'),
    why: x('You brushed a hole through a wall with SCP-063.', 'Você abriu um buraco na parede escovando com o SCP-063.'),
    art: () => obj([['M12 12H108V108H12Z', '#7da394']]) + p('M12 36h96v4h-96zM12 72h96v4h-96zM36 12h4v96h-4zM80 12h4v96h-4z', '#5c8375') + p('M58 26Q88 22 92 50T74 86Q44 92 34 68T58 26Z', '#ffdf8f', `stroke="${K}" stroke-width="4"`) +
      g('rotate(42 60 60)', obj([['M4 54H112Q118 60 112 66H4Q-2 60 4 54Z', '#1f3f77'], ['M80 38H108V54H80Z', '#fbf4d8']]) + l('M87 41v11M94 41v11M101 41v11', '#d9cc9c', 3) + l('M12 60h40', '#8fb0e6', 3)),
  },
  {
    id: 'scp-871', when: () => rec('871') > 0,
    name: x('Last slice', 'Última fatia'),
    why: x('You finished a whole cake of SCP-871 before the next one came.', 'Você acabou com um bolo inteiro do SCP-871 antes de aparecer o próximo.'),
    art: () => obj([['M50 86H70L78 110H42Z', '#f2aebb'], ['M10 76H110V88H10Z', '#fff1dc'], ['M26 76V42L94 34V76Z', '#8d5a3c'], ['M22 44Q24 30 40 30L94 20Q98 20 98 36L98 46Q90 56 84 46T68 48T52 50T36 52T22 44Z', '#f2aebb']]) +
      l('M28 63L92 58', '#fff1dc', 5) + p(o(74, 17, 9), '#c9192f', `stroke="${K}" stroke-width="3.5"`) + l('M76 9q3-5 9-5', '#3e6b35', 3.5) + p(o(18, 72, 2.5) + o(103, 71, 2.5), '#8d5a3c'),
  },
]
