// Slips of paper that visitors may leave in a room. The phrases are SCPVerse's own.
// The server keeps only the id, so an id never changes its phrase: new ones go at the end (0 to 59).
export interface Slip {
  id: number
  en: string
  pt: string
  where?: 'any' | 'dark' | 'machine' | 'soft' | 'office'
}
type Where = NonNullable<Slip['where']>

export const SLIPS: Slip[] = [
  { id: 0, en: 'don’t look back', pt: 'não olhe para trás', where: 'any' },
  { id: 1, en: 'the right door creaks', pt: 'a porta certa range', where: 'any' },
  { id: 2, en: 'this is my second time here', pt: 'já é a segunda vez que passo aqui', where: 'any' },
  { id: 3, en: 'the third light isn’t one of ours', pt: 'a terceira lâmpada não é nossa', where: 'any' },
  { id: 4, en: 'say good night to the guard', pt: 'dê boa noite para o guarda', where: 'any' },
  { id: 5, en: 'it was smaller yesterday', pt: 'ontem era menor', where: 'any' },
  { id: 6, en: 'I kept the other half of this paper', pt: 'fiquei com a outra metade deste papel', where: 'any' },
  { id: 7, en: 'count the chairs before you leave', pt: 'conte as cadeiras antes de sair', where: 'any' },
  { id: 8, en: 'the clock in here is lying', pt: 'o relógio daqui mente', where: 'any' },
  { id: 9, en: 'I only came back to say thanks', pt: 'só voltei para agradecer', where: 'any' },
  { id: 10, en: 'I waited until six, then I went home', pt: 'esperei até as seis e fui para casa', where: 'any' },
  { id: 11, en: 'whoever wrote the other note is wrong', pt: 'quem escreveu o outro bilhete está errado', where: 'any' },
  { id: 12, en: 'if you hum, the crying stops', pt: 'cante baixinho que o choro para', where: 'dark' },
  { id: 13, en: 'I counted the steps twice, two different numbers', pt: 'contei os degraus duas vezes, deu diferente', where: 'dark' },
  { id: 14, en: 'the breathing is mine, sorry', pt: 'a respiração é minha, desculpe', where: 'dark' },
  { id: 15, en: 'there were four of us going in', pt: 'na entrada éramos quatro', where: 'dark' },
  { id: 16, en: 'next time I’m bringing two torches', pt: 'da próxima vez trago duas lanternas', where: 'dark' },
  { id: 17, en: 'it’s less dark if you talk', pt: 'conversando fica menos escuro', where: 'dark' },
  { id: 18, en: 'ask nicely, it helps', pt: 'peça com educação que ajuda', where: 'machine' },
  { id: 19, en: 'it remembers who kicked it', pt: 'aqui lembram quem deu o chute', where: 'machine' },
  { id: 20, en: 'I argued with it and lost', pt: 'discuti com a máquina e perdi', where: 'machine' },
  { id: 21, en: 'the hum changes at six', pt: 'às seis o zumbido muda', where: 'machine' },
  { id: 22, en: 'it sulks on Mondays', pt: 'segunda-feira acorda de mau humor', where: 'machine' },
  { id: 23, en: 'lost: one small screw, sentimental value', pt: 'perdi um parafusinho de valor sentimental', where: 'machine' },
  { id: 24, en: 'sing something and see who comes closer', pt: 'chega mais perto quando a gente canta', where: 'soft' },
  { id: 25, en: 'I said five minutes and stayed an hour', pt: 'falei cinco minutos e fiquei uma hora', where: 'soft' },
  { id: 26, en: 'I left less sad than I came', pt: 'saí menos triste do que entrei', where: 'soft' },
  { id: 27, en: 'I think you were expected', pt: 'acho que estava esperando você', where: 'soft' },
  { id: 28, en: 'the loud laugh was me', pt: 'quem riu alto fui eu', where: 'soft' },
  { id: 29, en: 'pass it on, I’ll be back on Thursday', pt: 'avise lá que eu volto na quinta', where: 'soft' },
  { id: 30, en: 'I know who took my pen', pt: 'eu sei quem pegou a minha caneta', where: 'office' },
  { id: 31, en: 'the coffee was better in the old building', pt: 'no prédio antigo o café era melhor', where: 'office' },
  { id: 32, en: 'form 12 is cancelled, use form 12', pt: 'formulário 12 cancelado, usar o formulário 12', where: 'office' },
  { id: 33, en: 'the 1987 meeting is still going on', pt: 'a reunião de 1987 ainda não acabou', where: 'office' },
  { id: 34, en: 'there is no fourth drawer, stop opening it', pt: 'não existe quarta gaveta, parem de abrir', where: 'office' },
  { id: 35, en: 'I read your file, nice photo', pt: 'li a sua ficha, bonita a foto', where: 'office' },
]

/** Rooms with a mood of their own. Any other room gets the phrases that fit anywhere. */
const ROOMS: Record<Exclude<Where, 'any'>, string[]> = {
  dark: ['scp-087', 'scp-093', 'scp-106', 'scp-860', 'scp-895', 'scp-939', 'scp-1983', 'scp-3000', 'scp-3001'],
  machine: ['scp-079', 'scp-168', 'scp-261', 'scp-294', 'scp-426', 'scp-914', 'scp-1370'],
  soft: ['scp-085', 'scp-131', 'scp-348', 'scp-529', 'scp-999', 'scp-1762', 'scp-2006', 'scp-2295', 'scp-5031'],
  office: ['scp-055', 'archive', 'bench', 'board', 'cameras', 'compare', 'depot', 'dispatch', 'files', 'night', 'shift', 'tapes'],
}

/** `n` phrases of one kind, starting at a place that depends on the room, always the same for that room. */
function some(where: Where, n: number, seed: number): Slip[] {
  const all = SLIPS.filter((s) => (s.where ?? 'any') === where)
  return Array.from({ length: Math.min(n, all.length) }, (_, i) => all[(seed + i) % all.length])
}

/** Eight phrases that suit a room, in the same order on every visit. Slugs as in the address: `scp-087`, `dispatch`. */
export function slipsFor(slug: string): Slip[] {
  let seed = 0
  for (const c of slug) seed = (seed * 31 + c.charCodeAt(0)) % 9973
  const mood = (Object.keys(ROOMS) as (keyof typeof ROOMS)[]).find((k) => ROOMS[k].includes(slug))
  return mood ? [...some(mood, 4, seed), ...some('any', 4, seed)] : some('any', 8, seed)
}
