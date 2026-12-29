// C5 (29/12/2026): the stamp on a cover whose file was already opened. It is a small ink drawing of something the visitor saw on that
// page (src/data/stamps.ts), or the word when the file has no drawing yet. It never says how many there are, nor how many are missing.
// The drawings only travel when there is something opened to stamp. Until they arrive the corner is empty, and nothing moves when they do.
import './stamp.css'
import type { Lang } from '../i18n'
import type { Frame, Stamp } from '../data/stamps'

const WORD: Record<Lang, string> = { en: 'Opened', 'pt-BR': 'Aberta' }
const SEAL = Array.from({ length: 16 }, (_, i) => {
  const at = (k: number, r: number) => `${Math.round(75 + r * Math.sin((k * Math.PI) / 16))} ${Math.round(75 - r * Math.cos((k * Math.PI) / 16))}`
  return `${i ? '' : `M${at(0, 64)}`}Q${at(i * 2 + 1, 76)} ${at(i * 2 + 2, 64)}`
}).join('')
/** The edge of each frame, a little out of true, like cut rubber. */
const EDGE: Record<Frame, string> = {
  c: 'M75 7a68 68 0 0 1 1 136A68 68 0 0 1 75 7z',
  o: 'M75 13c38 0 69 27 69 62s-31 62-69 62S6 110 6 75s31-62 69-62z',
  s: 'M8 9l134-2 1 135-134 1z',
  r: 'M28 9l95-1q19 1 19 20l1 94q-1 20-20 20l-96 1q-19-1-19-20V29q1-19 20-20z',
  t: 'M24 9h102q1 15 16 16v100q-15 1-16 16H24q-1-15-16-16V25q15-1 16-16z',
  a: 'M12 142V70Q13 9 75 8q62 1 63 62v72z',
  h: 'M48 8h54l40 40v54l-40 40H48L8 102V48z',
  p: 'M10 10h130v130H10z',
  w: SEAL + 'z',
}
let all: Record<string, Stamp> | null = null
let asked = false

/** A small turn of its own, always the same for the same number. */
const turn = (id: string) => ((parseInt(id, 10) * 7) % 19) - 9
const said = (s: string) => `<span class="sr-only">, ${s}</span>`
const wordOf = (L: Lang) => `<i class="cv-o">${WORD[L]}</i>`
function drawn(id: string, L: Lang): string {
  const s = all?.[id]
  if (!s) return wordOf(L)
  const edge = EDGE[s[0]]
  return `<i class="inkst" style="--t:${turn(id)}deg"><svg viewBox="0 0 150 150" aria-hidden="true" focusable="false"><path class="inkst-r" d="${edge}"/><path d="${edge}"${s[0] === 'p' ? ' stroke-width="8" stroke-dasharray="0 13"' : ''}/>${s[2]}</svg>${said(`${WORD[L].toLowerCase()}: ${s[1][L === 'en' ? 0 : 1]}`)}</i>`
}

function swap() {
  for (const el of document.querySelectorAll<HTMLElement>('[data-inkst]')) el.outerHTML = drawn(el.dataset.inkst!, el.dataset.l as Lang)
}
function bring() {
  asked = true
  import('../data/stamps').then((m) => m.STAMPS, () => ({})).then((s) => {
    all = s
    swap()
    // a page may still be about to hang what it wrote a moment ago
    for (const ms of [60, 400, 1500]) setTimeout(swap, ms)
  })
}

/** The stamp of a file that was opened, to hang inside its cover (which has to be position: relative). */
export function stampHtml(id: string, L: Lang): string {
  if (id === '055') return '' // nobody remembers having opened it
  if (all) return drawn(id, L)
  if (!asked) bring()
  return `<i data-inkst="${id}" data-l="${L}">${said(WORD[L].toLowerCase())}</i>`
}
