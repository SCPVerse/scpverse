// What is on paper in the visit: the notebook he lets you read, the hand on which he counts, and what you
// carry out of the cell. In the article nobody has ever read his journal: these signs are ours. Three of them can be
// understood by comparing what he reads aloud with what is on the page, and one of them he never reads.
import type { Text } from '../../ui/scp-page'
import type { Key } from './pv049-lines'
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

const INK = '#2a1a20'
export type Sign = 'P' | 'C' | 'N' | 'W' | '3' | '5' | '8' | 'pork' | 'here' | 'cheese'
const dots = (n: number) => Array.from({ length: n }, (_, i) => `M${8 + (i % 4) * 8} ${n < 5 ? 20 : i < 4 ? 14 : 26}q1.6 -1.8 3 .2q-1 2 -3 -.2`).join('')
const D: Record<Sign, string> = {
  P: 'M20 5Q11 5 11 13Q11 21 20 21Q29 21 29 13Q29 5 20 5M20 12h.2M13 20Q12 28 7 35M20 21Q21 30 19 38M27 20Q29 28 34 34',
  C: 'M21 3Q19 16 20 29Q21 37 30 34M9 12Q20 9 32 12M12 19Q20 27 29 19',
  N: 'M21 20Q24 16 26 20Q27 27 19 28Q10 27 11 18Q13 7 24 8Q34 11 33 22Q32 31 24 36',
  W: 'M6 33Q11 22 14 9Q18 22 21 33M20 27Q25 18 28 6Q31 18 35 29',
  3: dots(3), 5: dots(5), 8: dots(8),
  pork: 'M9 24Q7 12 20 11Q33 12 31 23Q28 32 18 29Q12 30 7 36M7 36L4 33M7 36L6 39M16 18Q21 15 25 18',
  here: 'M5 20Q16 18 29 20M21 12Q25 17 30 20Q25 24 21 29M35 7Q34 20 35 33',
  cheese: 'M5 28Q18 16 34 11Q35 20 34 29Q20 27 5 28M17 25h.2M26 21h.2M27 26h.2',
}
/** For whoever cannot see the page: each sign as a shape. */
export const SHAPE: Record<Sign, Text> = {
  P: x('a circle with three tails', 'um círculo com três caudas'), C: x('a hook crossed twice', 'um gancho cortado por dois traços'), N: x('an open spiral', 'uma espiral aberta'), W: x('two peaks side by side', 'dois picos lado a lado'),
  3: x('three dots', 'três pontos'), 5: x('five dots', 'cinco pontos'), 8: x('eight dots', 'oito pontos'), pork: x('a round shape with a tail', 'uma forma redonda com um rabinho'), here: x('an arrow that meets a wall', 'uma seta que encosta num muro'), cheese: x('a wedge with holes', 'uma fatia com furos'),
}
const pen = (d: string, w = 2) => `<path d="${d}" stroke-width="${w}"/><path d="${d}" stroke-width="${(w * 0.6).toFixed(1)}" transform="translate(.9 -.7)"/>`
export const signSvg = (s: Sign, cls = '') => `<svg class="sg ${cls}" viewBox="0 0 40 41" fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${pen(D[s])}</svg>`

type Pic = 'goat' | 'ape' | 'ox' | 'shop' | 'you'
const PIC: Record<Pic, string> = {
  goat: 'M20 18Q28 14 36 18Q36 28 33 35Q28 42 23 35Q20 28 20 18M22 17Q17 4 7 11M34 17Q39 4 49 11M24 15Q20 1 12 5M32 15Q36 1 44 5M20 20Q13 20 9 25Q14 28 20 25M36 20Q43 20 47 25Q42 28 36 25M26 39Q27 44 28 47Q29 44 30 39M25 25h.2M31 25h.2M26 33L28 35L30 33M28 35V37M22 22L23 32M34 22L33 32',
  ape: 'M14 26Q12 8 28 8Q44 8 42 26Q42 42 28 43Q14 42 14 26M19 24Q20 16 28 20Q36 16 37 24Q37 30 34 32Q36 39 28 40Q20 39 22 32Q19 30 19 24M13 20Q7 20 8 26Q9 31 14 30M43 20Q49 20 48 26Q47 31 42 30M24 24h.2M32 24h.2M27 29L28 30L29 29M24 35Q28 37 32 35M18 13L20 17M24 10L25 15M32 10L31 15M38 13L36 17',
  ox: 'M18 16Q28 12 38 16Q38 26 36 33Q35 43 28 43Q21 43 20 33Q18 26 18 16M18 17Q6 18 5 5M38 17Q50 18 51 5M19 13Q10 13 9 5M37 13Q46 13 47 5M18 21Q11 20 8 25Q13 28 19 26M38 21Q45 20 48 25Q43 28 37 26M23 24h.2M33 24h.2M21 35Q28 31 35 35M25 38h.2M31 38h.2M26 16V22M30 16V22',
  shop: 'M10 22H46L42 42H14ZM16 22Q28 0 40 22M12 29H44M13 36H43M20 22L21 42M28 22V42M36 22L35 42',
  you: 'M28 6Q20 6 20 15Q21 24 28 25Q35 24 36 15Q36 6 28 6M10 46Q10 29 28 28Q46 29 46 46M25 14h.2M31 14h.2M26 20Q28 21 30 20M16 36L15 45M22 32L21 45M34 32L35 45M40 36L41 45',
}
export const picSvg = (p: Pic) => `<svg class="pc" viewBox="0 0 56 49" fill="none" stroke="${INK}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${pen(PIC[p], 1.7)}</svg>`

export interface Row { id: Key; pic: Pic; name: Text; signs: Sign[] }
export const ROWS: Row[] = [
  { id: 'read.goat', pic: 'goat', name: x('The line with a goat', 'A linha da cabra'), signs: ['P', '3', 'C', 'W', 'N'] },
  { id: 'read.ape', pic: 'ape', name: x('The line with an orangutan', 'A linha do orangotango'), signs: ['P', '5', 'C', 'N'] },
  { id: 'read.ox', pic: 'ox', name: x('The line with an ox', 'A linha do boi'), signs: ['P', '8', 'C', 'W', 'N'] },
  { id: 'read.shop', pic: 'shop', name: x('The line with a basket', 'A linha da cesta'), signs: ['pork', 'here', 'cheese', 'N'] },
]
/** What your own pencil asks, in order. */
export const ASK: { q: Text; slot: Text; is: Sign }[] = [
  { q: x('Which sign is “Pestilence”?', 'Qual sinal é “Pestilência”?'), slot: x('Pestilence', 'Pestilência'), is: 'P' },
  { q: x('And which one is “cure”?', 'E qual é “cura”?'), slot: x('cure', 'cura'), is: 'C' },
  { q: x('He always stops one sign too early. Which one does he skip?', 'Ele sempre para um sinal antes do fim. Qual ele pula?'), slot: x('the one he skips', 'o que ele pula'), is: 'N' },
]
export const MEAN = {
  q: x('He read that sign aloud only once. What does it mean?', 'Esse sinal ele leu em voz alta uma vez só. O que quer dizer?'),
  a: [
    { ok: false, t: x('“it died”', '“morreu”'), no: x('It is on the shopping list too. A cheese does not die.', 'Ele está na lista de compras também. Queijo não morre.') },
    { ok: true, t: x('“not yet”', '“ainda não”'), no: x('', '') },
    { ok: false, t: x('“the end”', '“fim”'), no: x('On the shopping list, what was the last thing he said?', 'Na lista de compras, qual foi a última coisa que ele disse?') },
  ],
}
export const PENCIL = {
  first: x('Touch each drawing to hear the line. Then touch a sign.', 'Toque em cada desenho para ouvir a linha. Depois, toque num sinal.'),
  dots: x('Those are the numbers: three, five, eight.', 'Esses são os números: três, cinco, oito.'),
  shop: x('That one is only in the shopping.', 'Esse só aparece nas compras.'),
  late: x('That one comes after the number. By then he was saying “cure”.', 'Esse vem depois do número. Ali ele já falava em “cura”.'),
  walk0: x('That one is not on the orangutan’s line, and there he said “Pestilence”.', 'Esse não está na linha do orangotango, e ali ele falou em “Pestilência”.'),
  end0: x('That one is on the shopping list too. A cheese does not catch the Pestilence.', 'Esse está na lista de compras também. Queijo não pega Pestilência.'),
  isP: x('That one is the Pestilence. It is already on my paper.', 'Esse é a Pestilência. Já está no meu papel.'),
  isC: x('That one is the cure. It is already on my paper.', 'Esse é a cura. Já está no meu papel.'),
  walk: x('That one is not on the orangutan’s line, and there he said “cure”.', 'Esse não está na linha do orangotango, e ali ele falou em “cura”.'),
  walk3: x('That one he read: “it walked”.', 'Esse ele leu: “ela andou”.'),
  last: x('He had already stopped talking when he got to that one.', 'Quando chegou nesse, ele já tinha parado de falar.'),
  help: [
    x('He names it first, before the number, on all three animals.', 'Ele fala dela primeiro, antes do número, nos três bichos.'),
    x('It comes right after the number, on all three animals.', 'Vem logo depois do número, nos três bichos.'),
    x('Look at the end of each line.', 'Olhe o fim de cada linha.'),
    x('Listen to the shopping again. The cheese...', 'Ouça as compras de novo. O queijo...'),
  ],
  done: x('“Not yet.” After every cure.', '“Ainda não.” Depois de cada cura.'),
}
/** Why a sign is not the answer, in terms of what he read aloud. */
export function wrong(step: number, s: Sign, row: Row): Text {
  if (s === '3' || s === '5' || s === '8') return PENCIL.dots
  if (row.pic === 'shop' && s !== 'N') return PENCIL.shop
  if (step === 0) return s === 'C' ? PENCIL.late : s === 'W' ? PENCIL.walk0 : PENCIL.end0
  if (s === 'P') return PENCIL.isP
  if (step === 1) return s === 'W' ? PENCIL.walk : PENCIL.last
  return s === 'C' ? PENCIL.isC : PENCIL.walk3
}

/** His left hand as you saw it, with n fingers open, the thumb first. The others are folded on the palm. */
export function handSvg(n: number): string {
  const open = ['M14 32Q6 30 2 35Q0 39 5 41L17 45Z', 'M15 43Q12 58 15 70Q18 76 21 70Q24 57 24 44Z', 'M24 45Q22 64 25 78Q28 84 31 78Q33 62 32 45Z', 'M32 45Q32 62 35 73Q38 79 41 73Q42 58 40 43Z', 'M40 42Q42 54 46 63Q50 67 51 61Q51 49 46 36Z']
  const shut = ['', 'M15 42Q13 50 17 52Q23 53 24 47V42Z', 'M24 43Q23 52 27 54Q32 54 32 48V43Z', 'M32 43Q32 52 36 53Q40 52 40 47V42Z', 'M40 41Q41 49 44 48Q48 46 47 38Z']
  const c = 'fill="#4a4358"'
  return `<svg class="gv" viewBox="0 0 54 84" stroke="#241729" stroke-width="2" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 2H40L44 24Q50 34 47 43Q32 50 15 45Q11 36 17 24Z" ${c}/>${open.map((d, i) => (i < n ? `<path d="${d}" ${c}/>` : shut[i] ? `<path d="${shut[i]}" ${c}/>` : `<path d="M17 28Q11 33 14 42Q18 46 22 42" ${c}/>`)).join('')}<path d="M22 12H38M21 18Q30 21 40 18M20 38L21 30M28 40V31M36 39L35 31" fill="none" stroke-width="1.2"/></svg>`
}
/** A sheet from the notebook with one line on it. The torn edge is on the left. */
export const strip = (pic: Pic, signs: (Sign | '')[], words: string[] = []) =>
  `<div class="st">${picSvg(pic)}${signs.map((s, i) => `<span class="st-s">${s ? signSvg(s) : '<i class="st-o"></i>'}${words[i] ? `<b>${words[i]}</b>` : ''}</span>`).join('')}</div>`
