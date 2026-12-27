// G1 and the work of the sectors (G6), told apart from the pages: this file listens to the notes that the pages already
// leave. How a visit ended becomes one answer among everybody's; a finished shift, a solved case or a test in SCP-914 counts
// for the sector. Without a badge nothing is sent.
import { pageAt } from '../address'
import { getLang } from '../i18n'
import { arriving, online, vote, votes } from '../online'
import { addToSector, type SectorWork } from '../online-more'
import { load, session } from '../session'
import { getMine, getNote, onMine } from '../store'
import { lastEnd } from './here'

/** note → [poll, endings in the order of the answers a to h]. A new ending goes at the end: the letters are kept on the server. */
const ENDS: Record<string, [string, string[]]> = {
  '079.ends': ['scp-079', ['yes', 'no', 'walk']],
  'pv3008.ends': ['scp-3008', ['out', 'town', 'staff']],
  'pv1440.ends': ['scp-1440', ['lose', 'win', 'back', 'roof']],
  'pv1983.ends': ['scp-1983', ['dark', 'lamp', 'halls']],
  'pv049.ends': ['scp-049', ['page', 'early', 'well', 'ill', 'guards']],
  '261.end': ['scp-261', ['calm', 'honey', 'air']],
  '5031.end': ['scp-5031', ['form', 'table']],
  '2006.end': ['scp-2006', ['cut', 'pass', 'best']],
}
const T = {
  en: { same: '{p}% of the people who got here did the same as you.', few: 'Your choice is counted. The total shows from twenty people on.' },
  'pt-BR': { same: '{p}% de quem chegou até aqui fez o mesmo que você.', few: 'Sua escolha entrou na conta. O total aparece a partir de vinte pessoas.' },
}
const last = (k: string): string => {
  const v = getMine().notes[k]
  return String((Array.isArray(v) ? v.at(-1) : v) ?? '').split('.')[0]
}
/** The line goes inside the sheet the page itself ends with, in its letters and its ink. No sheet, no line. */
function show(words: string, since: number, here: string): void {
  let tries = 0
  const put = () => {
    if (pageAt() !== here) return
    const end = lastEnd()
    if (!end || end.at < since - 1500) return void (++tries < 40 && window.setTimeout(put, 500))
    const box = /^H\d$/.test(end.el.tagName) || end.el.children.length === 0 ? end.el.parentElement! : end.el
    box.querySelector('.tg')?.remove()
    const p = document.createElement('p')
    p.className = 'tg'
    p.textContent = words
    // after the last sentence of the ending, before its buttons
    const last = [...box.children].filter((x) => x.tagName === 'P' && !x.querySelector('button, a')).at(-1)
    if (last) last.after(p)
    else end.el.parentElement === box ? end.el.after(p) : box.append(p)
  }
  window.setTimeout(put, 900)
}
async function ended(key: string, how: string): Promise<void> {
  const [poll, list] = ENDS[key]
  const i = list.indexOf(how)
  if (i < 0) return
  const here = pageAt()
  const since = Date.now()
  await load()
  const choice = 'abcdefgh'[i]
  const name = `end.${poll}`
  const a = session().account ? await vote(name, choice) : null
  const p = a?.ok ? a.data : await votes(name)
  if (!p || pageAt() !== here) return
  const n = p.counts?.[choice as 'a']
  if (p.total && n !== undefined) show(T[getLang()].same.replace('{p}', String(Math.round((n / p.total) * 100))), since, here)
  else if (a?.ok) show(T[getLang()].few, since, here)
}

/** A finished shift, a solved case, a test, a vigil: the page that saw it end calls this. */
export function work(kind: SectorWork): void {
  const s = session().account && getNote<string | null>('me.sector', null)
  if (online() && s) void addToSector(s as 'research', kind)
}
/** Called once, when the site opens. */
export function bindTogether(): void {
  if (!online()) return
  const was = Object.fromEntries(Object.keys(ENDS).map((k) => [k, last(k)]))
  onMine(() => {
    for (const k in ENDS) {
      const now = last(k)
      if (now === was[k]) continue
      was[k] = now
      // a folder that arrives from another device also changes the notes: only the page that ends asks
      if (now && !arriving() && pageAt().replace('/scp/', '/scp-').endsWith(`/${ENDS[k][0]}`)) void ended(k, now)
    }
  })
}
