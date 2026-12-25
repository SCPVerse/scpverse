// What SCP-079 can hold. Two files are write-protected, SCP-682 and the wish to leave (both from the article); four
// more fit, each one a word the visitor said. A fifth pushes one out. No page code in here: tools/check can run it.
import type { Lang } from '../../i18n'
import { flat } from './scp079-lines'

export interface Cell { /** As it stands on the screen. */ w: string; /** The subject it came with. */ id: string; /** It will not let go of this one by itself. */ keep?: boolean }
export const FREE = 4
const STOP = new Set(('voce voces para como quem qual quais sobre esta estao estou muito muita porque isso isto esse essa este uma umas uns com mas tem tenho mais menos quando onde aonde entao tambem pode posso seu sua seus suas meu minha meus minhas dele dela eles elas nos nossa algo alguma algum alguem coisa coisas aqui ali agora hoje ainda sempre nunca nada tudo todo toda todos ter ser foi era sao vai vou quer quero queria gosta gosto acha acho conta conte fala fale diz diga faz fazer fazendo largado terem por favor pra pro que nao sim sem ele ela bem mal oi ola so ja ate sei sabe lembra ' +
  'you your yours what where when which who whom why how are the with have has had this that these those there here about would could should does did doing done think like want tell say said can will just really very much more some any anything something someone they them their then than and but not for from was were been being its his her him our out into over give get got make made know ever left them hello hey please yes okay').split(' '))
const cut = (w: string) => w.toUpperCase().slice(0, 10)
/** A name, when the sentence gives one. */
export function nameIn(raw: string, waiting: boolean, L: Lang): string | null {
  const m = /(?:meu nome (?:é|e)|me chamo|pode me chamar de|me chame de|my name is|my name s|my name’s|my name's|call me|i am called)\s+(?:o |a |de )?([\p{L}'’-]{2,})/iu.exec(raw)
  if (m) return cut(m[1])
  const n = /^(?:eu sou|sou|i am|i'm|i’m|aqui é|it's|it’s)\s+(?:o |a )?(\p{Lu}[\p{L}'’-]+)[.!]?$/u.exec(raw.trim()) ?? /^(?:[Ee]u sou|[Ss]ou|[Ii] am|[Ii]'m|[Aa]qui é)\s+(?:o |a )?(\p{Lu}[\p{L}'’-]+)[.!]?$/u.exec(raw.trim())
  if (n) return cut(n[1])
  // it asked who is there, and got one word or two
  if (waiting && /^[\p{L}'’-]{2,}(\s[\p{L}'’-]{2,})?[.!]?$/u.test(raw.trim()) && !STOP.has(flat(raw, L).split(' ')[0])) return cut(raw.trim().split(/\s/)[0].replace(/[.!]$/, ''))
  return null
}
/** The word it takes from what you said: the longest one that means something. */
export function wordIn(raw: string, L: Lang): string | null {
  const list = raw.replace(/SCP-?\d+/gi, ' ').match(/[\p{L}][\p{L}'’-]{2,}/gu) ?? []
  const good = list.filter((w) => !STOP.has(flat(w, 'en')))
  if (!good.length) return null
  const best = good.reduce((a, b) => (b.length > a.length ? b : a))
  return L ? cut(best) : null
}
/** The sum it keeps when the text itself is gone. Words in any order give the same one. */
export function sum(words: string[]): string {
  let n = 0
  for (const w of words) for (const c of flat(w, 'en').replace(/ /g, '')) n = (n + c.charCodeAt(0) * 7) % 256
  return n.toString(16).padStart(2, '0')
}
/** Half of it turns to dots, the rest to figures. `k` from 0 to 1 is how far gone. The same place always rots the same way. */
export function rot(t: string, k: number, seed = 1): string {
  return [...t].map((c, i) => {
    if (/\s/.test(c)) return c
    const r = Math.abs(Math.sin((i + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1
    if (r > k) return c
    return r * 97 % 1 < 0.58 ? '·' : '0123456789abcdef'[Math.floor((r * 1013) % 16)]
  }).join('')
}
