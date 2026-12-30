// The papers of SCP-6820, as they arrived. Everything is typed in one plain letter; whatever is in the other one (a serif, in red)
// was not written by the people who wrote the paper. A black bar is not censorship: it is the hole the machine left where a name was.
import type { Lang } from '../../i18n'
import { esc, type Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const same = (n: string): Text => ({ en: n, 'pt-BR': n })
export type Bit = (L: Lang) => string

const HOLE = x('[blacked out]', '[tapado]')
/** In the text: #name# is the name that is gone, ## a longer bar, *word* a word the thing has put there, ~words~ an idea of theirs that it
 *  liked and lit up, =word= struck out by whoever typed it. */
export const html = (k: Text, L: Lang): string => esc(k[L])
  .replace(/=(\S+)=/g, '<s>$1</s>')
  .replace(/#name#/g, `<span class="f-id"><span class="sr-only">${HOLE[L]}</span><i class="f-bar" style="--w:2.1"></i><i class="f-dash"></i><i class="f-bar" style="--w:2.1"></i></span>`)
  .replace(/##/g, `<span class="f-id"><span class="sr-only">${HOLE[L]}</span><i class="f-bar" style="--w:5"></i></span>`)
  .replace(/\*([^*]+)\*/g, '<em class="f-it">$1</em>')
  .replace(/~([^~]+)~/g, '<mark class="f-lit">$1</mark>')
  .replace(/(?:SCP-\d+(?:-A)?|\b6820-A|O5-\d+|Site-01|Sítio-01)/g, '<span class="f-nb">$&</span>')

type F = string
/** A paragraph. f: the facts of the sheet it tells. stray: the word that turns up after it. */
export const p = (f: F, t: Text, cls = '', stray?: Text): Bit => (L) => `<p class="${cls || 'f-p'}" data-f="${f}">${html(t, L)}${stray ? word(stray, L) : ''}</p>`
export const word = (t: Text, L: Lang) => ` <em class="f-stray" data-stray>${esc(t[L])}</em>`
/** A line that makes something happen in the hall while it is read. r6820.ts measures how far it has come. */
export const cue = (name: string, b: Bit): Bit => (L) => b(L).replace(/^\s*<(\w+)/, `<$1 data-cue="${name}"`)
export const h3 = (t: Text, cls = ''): Bit => (L) => `<h3 class="f-h ${cls}">${html(t, L)}</h3>`
export const box = (cls: string, ...b: (Bit | string)[]): Bit => (L) => `<div class="${cls}">${b.map((k) => (typeof k === 'string' ? k : k(L))).join('')}</div>`
export const write = (b: Bit[], L: Lang): string => b.map((k) => k(L)).join('\n')

/** Somebody speaks. seat: the place at the table, from 0. */
export const say = (f: F, who: Text, t: Text, seat = 0, how?: Text): Bit => (L) =>
  `<p class="f-say" data-f="${f}" style="--seat:${seat}"><b>${html(who, L)}${how ? ` <small>${esc(how[L])}</small>` : ''}</b> <span>${html(t, L)}</span></p>`
/** What the camera saw. left: how many are still there after it. */
export const sees = (f: F, t: Text, left?: string): Bit => (L) => `<p class="f-sees" data-f="${f}"${left ? ` data-left="${left}"` : ''}>${html(t, L)}</p>`

/** The head of a file: the same boxes in the three of them, so that the reader notices what has changed. */
export const head = (rows: [Text, Text, string?][]): Bit => (L) => `<dl class="f-head">${rows.map(([k, v, c]) => `<div class="${c ?? ''}"><dt>${html(k, L)}</dt><dd>${html(v, L)}</dd></div>`).join('')}</dl>`
