// The parts of My folder that tell a story: the dossier (I1), the pieces (I5), the mail (I7) and the case of the sector (G6).
// They work with no account. Every text is a SCPVerse creation and says only what the notes of this browser know.
import type { Lang } from '../../i18n'
import { esc } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { session } from '../../session'
import { arrived, sectorNow } from '../../data/person'
import { ADVICE, EMPTY, FACTS, type Fact } from '../../data/dossier'
import { MEMOS, type Memo } from '../../data/memos'
import { earned } from '../../data/pieces-now'
import { caseOf, SECTORS } from '../../data/sector-cases'
import { SECTOR_INK } from '../../ui/card'
import { sectors, type Sectors } from '../../online-more'
import { online } from '../../online'
import { LINES, UI, WHO } from '../rooms/calls-lines'

const T = {
  en: {
    dos: 'Personnel file', visitor: 'day visitor', who: 'this person', came: 'Arrived on {d}.', rec: 'Recommendation:', by: 'Signed by {b}.', boss: 'the supervisor on duty', more: 'Turn the page', made: 'Written by SCPVerse from what this folder knows. The supervisor does not exist.',
    pcs: 'Pinned to your folder', mail: 'Internal mail', from: 'From', about: 'About', file: 'File it', go: 'Go and see', none: 'The tray is empty. The mail comes round again later today.',
    cas: 'The case your sector is on', prog: 'Everybody in the sector moves this case along by solving cases, doing night shifts, testing things in SCP-914 and watching SCP-173.', next: 'The next page has not arrived yet.', tot: '{n} contributions this month', off: 'The next pages arrive when the site is connected.', shut: 'Case closed for this month.',
  },
  'pt-BR': {
    dos: 'Dossiê de pessoal', visitor: 'visita do dia', who: 'a pessoa', came: 'Chegou em {d}.', rec: 'Recomendação:', by: 'Assinado por {b}.', boss: 'quem supervisiona o plantão', more: 'Virar a página', made: 'Escrito pelo SCPVerse a partir do que esta pasta sabe. A supervisão não existe.',
    pcs: 'Preso à sua pasta', mail: 'Correspondência interna', from: 'De', about: 'Assunto', file: 'Arquivar', go: 'Ir ver', none: 'A bandeja está vazia. O malote passa de novo mais tarde.',
    cas: 'O caso do seu setor', prog: 'Todo mundo do setor faz este caso andar: resolvendo casos, fazendo plantão, testando coisas no SCP-914 e vigiando o SCP-173.', next: 'A próxima folha ainda não chegou.', tot: '{n} contribuições neste mês', off: 'As próximas folhas chegam quando o site estiver conectado.', shut: 'Caso encerrado neste mês.',
  },
}
const key = (L: Lang) => (L === 'en' ? 'en' : 'pt')
const ok = (f: { when: () => boolean }) => { try { return f.when() } catch { return false } }

/** I1: five facts on the first page, the rest behind it. It grows by itself. */
export function dossier(L: Lang): string {
  const t = T[L]
  const k = key(L)
  const n = session().account?.codename ?? null
  const say = (f: Fact) => esc(f.say(n ?? t.who)[k])
  // one SCP, one line: two visits may have ended in two ways, and the file keeps the first that is true
  const facts = FACTS.filter(ok).filter((x, i, all) => !/^\d/.test(x.id) || all.findIndex((y) => y.id.split('-')[0] === x.id.split('-')[0]) === i)
  const at = arrived()
  const day = at ? t.came.replace('{d}', new Date(at).toLocaleDateString(L, { day: 'numeric', month: 'long' })) : ''
  const advice = ADVICE.find(ok)
  const s = sectorNow()
  const p = (f: Fact) => `<p>${say(f)}</p>`
  const page = Math.floor(Date.now() / 86_400_000) % EMPTY.length
  return `<section class="ds" style="--s:${SECTOR_INK[s ?? 'none'][0]}"><h2>${t.dos}: ${esc(n ?? t.visitor)}</h2>
    ${day ? `<p>${day}</p>` : ''}${facts.length ? facts.slice(0, 5).map(p).join('') : `<p>${EMPTY[page][k]}</p>`}
    ${facts.length > 5 ? `<details><summary>${t.more}</summary>${facts.slice(5).map(p).join('')}</details>` : ''}
    ${advice ? `<p class="ds-r"><b>${t.rec}</b> ${say(advice)}</p>` : ''}<p class="ds-b">${t.by.replace('{b}', s ? SECTORS[s].boss[k] : t.boss)}</p><p class="ds-m">${t.made}</p></section>`
}

/** I5: only what is already theirs. Nothing says how many there are. */
export function pieces(L: Lang): string {
  const k = key(L)
  const got = earned()
  return got.length ? `<section class="pcs"><h2>${T[L].pcs}</h2><ul>${got.map((p) => `<li><svg viewBox="0 0 120 120" aria-hidden="true">${p.art()}</svg><b>${esc(p.name[k])}</b><span>${esc(p.why[k])}</span></li>`).join('')}</ul></section>` : ''
}

const REST = 3 * 3_600_000
const read = () => getNote<string[]>('memo.read', [])
/** One memo at a time: the one on the tray stays there until it is filed, even if a better one turns up. */
export function memoNow(): Memo | null {
  const done = read()
  const held = getNote<string | null>('memo.now', null)
  const keep = MEMOS.find((m) => m.id === held && !done.includes(m.id))
  if (keep) return keep
  if (Date.now() - getNote('memo.at', 0) < REST) return null
  const left = MEMOS.filter((m) => !done.includes(m.id) && ok(m))
  // what should not have arrived comes after two that should
  const next = (done.length % 3 === 2 && left.find((m) => m.odd)) || left.find((m) => !m.odd) || left[0]
  if (next) setNote('memo.now', next.id)
  return next ?? null
}
export function fileMemo(): void {
  const m = memoNow()
  if (!m) return
  setNote('memo.read', [...read(), m.id])
  setNote('memo.now', null)
  setNote('memo.at', Date.now())
}
export function mail(L: Lang): string {
  const t = T[L]
  const m = memoNow()
  const calls = callsLeft(L)
  if (calls) return `<section class="ml"><h2>${t.mail}</h2>${calls}${m ? memo(m, L) : ''}</section>`
  if (!m) return read().length ? `<section class="ml is-none"><h2>${t.mail}</h2><p role="status">${t.none}</p></section>` : ''
  return `<section class="ml${m.odd ? ' is-odd' : ''}"><h2>${t.mail}</h2>${memo(m, L)}</section>`
}
function memo(m: Memo, L: Lang): string {
  const t = T[L]
  const k = key(L)
  return `<article><dl><div><dt>${t.from}</dt><dd>${esc(m.from[k])}</dd></div><div><dt>${t.about}</dt><dd>${esc(m.subject[k])}</dd></div></dl><p>${esc(m.body[k])}</p>
    <p class="fi-go">${m.go ? `<a class="b" href="${m.go}">${t.go}</a>` : ''}<button type="button" class="b${m.go ? ' is-l' : ''}" data-file-memo>${t.file}</button></p></article>`
}
/** The calls of the intercom that were left for later (src/views/rooms/calls.ts). */
export const callsKept = (): string[] => getNote<string[]>('rooms.later', []).filter((k) => LINES[`${k}.ring`])
export const fileCall = (k: string): void => setNote('rooms.later', getNote<string[]>('rooms.later', []).filter((o) => o !== k))
function callsLeft(L: Lang): string {
  const t = T[L]
  return callsKept().map((k) => {
    const [who, en, pt] = LINES[`${k}.ring`]
    return `<article><dl><div><dt>${t.from}</dt><dd>${esc(WHO[who][L])}</dd></div><div><dt>${t.about}</dt><dd>${UI[L].ic}</dd></div></dl><p>${esc(L === 'en' ? en : pt)}</p>
    <p class="fi-go"><a class="b" href="/rooms?call=${k}">${UI[L].answer}</a><button type="button" class="b is-l" data-file-call="${k}">${t.file}</button></p></article>`
  }).join('')
}

let known: Sectors | null = null
let askedAt = 0
/** G6: the story of the month opens with everybody's work. The page never shows the number of the next page. */
export function sectorCase(L: Lang): string {
  const s = sectorNow()
  if (!s) return ''
  const t = T[L]
  const k = key(L)
  const month = known?.month ?? new Date(Date.now() - 3 * 3_600_000).toISOString().slice(0, 7)
  const c = caseOf(s, month)
  const total = known?.totals[s] ?? 0
  const open = c.steps.filter((x) => total >= x.at)
  const all = open.length === c.steps.length
  return `<section class="cs" id="sector-case" style="--s:${SECTOR_INK[s][0]};--on:${SECTOR_INK[s][1]}"><p class="cs-s">${SECTORS[s].name[k]}</p><h2>${esc(c.title[k])}</h2><p>${esc(c.open[k])}</p>
    ${open.map((x) => `<p>${esc(x.text[k])}</p>`).join('')}${all ? `<p>${esc(c.end[k])}</p><p class="cs-n">${t.shut}</p>` : `<p class="cs-n">${online() ? t.next : t.off} ${t.prog}</p>`}${total ? `<p class="cs-n">${t.tot.replace('{n}', total.toLocaleString(L))}</p>` : ''}</section>`
}
export async function askSectors(redraw: () => void): Promise<void> {
  if (!online() || !sectorNow() || Date.now() - askedAt < 60_000) return
  askedAt = Date.now()
  const r = await sectors()
  if (r) {
    known = r
    redraw()
  }
}
