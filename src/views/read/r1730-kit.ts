// What the story is made of: every line is threaded on one orange string that runs down the page. The recordings speak in tags;
// between two tags the log says, in its own dry way, what the camera saw. Both languages draw the same tree.
import type { Lang } from '../../i18n'
import { esc, type Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Bit = (L: Lang) => string
/** A name with a number never breaks in two. */
export const html = (k: Text, L: Lang): string => esc(k[L]).replace(/(?:Site|Sítio|Apollo|[DYZ])-\d+/g, '<span class="m-nb">$&</span>')
/** Same name in both languages. */
export const nm = (n: string): Text => ({ en: n, 'pt-BR': n })

/** A scene opens: a knot in the string. */
export const scene = (t: Text): Bit => (L) => `<h3 class="m-h">${html(t, L)}</h3>`
/** The log, or whoever tells. */
export const log = (...t: Text[]): Bit => (L) => t.map((k) => `<p class="m-log">${html(k, L)}</p>`).join('')
/** Somebody speaks: a tag. */
export const say = (who: Text, ...t: Text[]): Bit => (L) => `<div class="m-say"><b>${html(who, L)}</b>${t.map((k) => `<p>${html(k, L)}</p>`).join('')}</div>`
/** One line alone, with room around it. */
export const alone = (t: Text): Bit => (L) => `<p class="m-alone">${html(t, L)}</p>`
/** Words cut in card, as they were on the walls. */
export const wall = (t: Text, note?: Text, cls = ''): Bit => (L) => `<div class="m-wall ${cls}"><p class="m-cut">${html(t, L)}</p>${note ? `<p class="m-note">${html(note, L)}</p>` : ''}</div>`
/** A box of the page, with other lines or a drawing in it. */
export const box = (cls: string, ...b: (Bit | string)[]): Bit => (L) => `<div class="${cls}">${b.map((k) => (typeof k === 'string' ? k : k(L))).join('')}</div>`
export const line = (cls: string, t: Text): Bit => (L) => `<p class="${cls}">${html(t, L)}</p>`
/** A picture of the model, painted when its part opens. */
export const pic = (eye: string, alt: Text): Bit => (L) => `<canvas data-eye="${eye}" role="img" aria-label="${html(alt, L)}"></canvas>`
export const write = (b: Bit[], L: Lang): string => b.map((k) => k(L)).join('\n')
