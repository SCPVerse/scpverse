// The page somebody was probably after, from an address that leads nowhere: /daly, /scp/173a, /173, /mesa-do-caso.
// Only one, and only when it is close: a wrong guess is worse than none.
import type { Lang } from '../i18n'
import { hrefOf, loadFiles, nameOf } from './files'
import { placeName, rooms } from './rooms'
import { plain, search } from './search'

export interface Near { href: string; name: string }
/** Letters to change, add, drop or swap to go from one word to the other. */
export function steps(a: string, b: string): number {
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) m[0][j] = j
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + Number(a[i - 1] !== b[j - 1]))
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) m[i][j] = Math.min(m[i][j], m[i - 2][j - 2] + 1)
    }
  return m[a.length][b.length]
}
const flat = (s: string) => plain(s).replace(/[^a-z0-9]+/g, ' ').trim()
/** Doors that are not rooms, and words people use for some that are. */
const ALSO: [string, string[]][] = [
  ['/', ['monitor', 'home', 'inicio', 'globo', 'globe', 'index', 'index html']], ['/rooms', ['rooms', 'salas', 'sitio', 'o sitio', 'site', 'jogos', 'games', 'game', 'jogo']], ['/mine', ['mine', 'pasta', 'minha pasta', 'folder', 'my folder', 'conta', 'account', 'login']],
  ['/foundation', ['foundation', 'fundacao', 'o que e', 'sobre', 'about']], ['/credits', ['credits', 'creditos']], ['/support', ['support', 'apoio', 'apoiar', 'doacao', 'donate', 'contas']], ['/contact', ['contact', 'contato', 'portaria']], ['/coverage', ['coverage']], ['/notice', ['notice', 'aviso']],
  ['/known', ['known', 'de onde', 'de onde voce conhece', 'video', 'filme', 'movie', 'film']], ['/words', ['words', 'word', 'palavras', 'palavra', 'glossario', 'glossary', 'dicionario']],
  ['/privacy', ['privacy', 'privacidade']], ['/terms', ['terms', 'termos']], ['/files', ['files', 'fichas', 'fichario', 'arquivo', 'scps', 'scp', 'file', 'search', 'busca']], ['/daily', ['case', 'caso', 'mesa']], ['/tapes', ['fitas', 'fita', 'tape']], ['/cameras', ['camera', 'cams']], ['/mtf', ['equipes', 'forcas tarefa', 'forca tarefa']], ['/factions', ['faccoes', 'faccao', 'faction']],
]
export async function nearest(hash: string, L: Lang): Promise<Near | null> {
  let raw = hash
  try { raw = decodeURIComponent(hash) } catch { /* a loose %: as it came */ }
  raw = raw.replace(/^\/*/, '').replace(/[?&].*$/, '')
  const s = flat(raw)
  if (!s || s.length > 60) return null
  // a number, alone or after "scp" or "file"
  const about = /^(?:scps?|files?|fichas?)(?=[\s\d]|$)\s*/.exec(s)
  const rest = about ? s.slice(about[0].length) : s
  const n = /^0*(\d{1,4})(?!\d)/.exec(rest)?.[1]
  if (n !== undefined || (about && rest)) {
    const d = await loadFiles().catch(() => null)
    if (!d) return null
    const f = n !== undefined ? d.byId.get(n.padStart(3, '0')) : (() => { const r = search(d.rows, rest).rows; return r.length && r.length < 6 ? r[0] : undefined })()
    return f ? { href: hrefOf(f.id), name: nameOf(f, L) } : null
  }
  const doors: [string, string[]][] = [...rooms.filter((r) => !r.href.startsWith('/scp/')).map((r): [string, string[]] => [r.href, [flat(r.href.slice(1)), flat(r.name.en), flat(r.name['pt-BR'])]]), ...ALSO]
  let best = { href: '', far: 99 }
  for (const [href, names] of doors)
    for (const w of names) {
      const far = steps(s, w)
      const near = far <= Math.max(1, Math.floor(Math.min(s.length, w.length) / 4)) && Math.min(s.length, w.length) > 2 ? far : s.length > 3 && w.startsWith(s) ? 1.5 : 99
      if (near < best.far) best = { href, far: near }
    }
  if (!best.href) return null
  const name = best.href === '/' ? (L === 'en' ? 'Monitor' : 'Monitor') : best.href === '/files' ? (L === 'en' ? 'Files' : 'Fichas') : (rooms.find((r) => r.href === best.href)?.name[L] ?? placeName(best.href, L) ?? best.href)
  return { href: best.href, name: name[0].toUpperCase() + name.slice(1) }
}
