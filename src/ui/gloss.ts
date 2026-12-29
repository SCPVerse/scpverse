// U19: the words a newcomer does not know, explained where they stand. The first time each one
// shows up in a page's running text it becomes a button with one sentence behind it (src/data/words.ts).
import { getLang, type Lang } from '../i18n'
import { WORDS } from '../data/words'

const all = WORDS.flatMap((w) => w.words)
const list = (L: Lang) => all.flatMap((w): [RegExp, string][] => (w.re ? [[w.re[L], w.is[L]]] : []))
const G: Record<Lang, [RegExp, string][]> = { en: list('en'), 'pt-BR': list('pt-BR') }
const WHERE = '.sp-file, .fi-t, .mtf, .fac, .cmp, .trl, [data-gloss]'
const SKIP = '.acx, a, button, h1, h2, h3, h4, select, label, svg, dialog, .topbar, .sp-next, [contenteditable]'
let pop: HTMLElement | null = null
let from: HTMLElement | null = null

function sweep(): void {
  const L = getLang()
  document.querySelectorAll<HTMLElement>(WHERE).forEach((box) => {
    if (box.dataset.gl === L && box.querySelector('.gl')) return
    const left = new Set(G[L].filter(([, d]) => !box.querySelector(`.gl[data-d="${CSS.escape(d)}"]`)))
    const w = document.createTreeWalker(box, NodeFilter.SHOW_TEXT, (n) => (n.parentElement?.closest(SKIP) || n.parentElement?.classList.contains('gl') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT))
    const nodes: Text[] = []
    while (w.nextNode()) nodes.push(w.currentNode as Text)
    for (let n of nodes) {
      for (const g of [...left]) {
        const m = g[0].exec(n.data)
        if (!m) continue
        left.delete(g)
        const hit = n.splitText(m.index)
        const rest = hit.splitText(m[0].length)
        const b = document.createElement('button')
        b.type = 'button'
        b.className = 'gl'
        b.dataset.d = g[1]
        b.setAttribute('aria-expanded', 'false')
        hit.replaceWith(b)
        b.append(hit)
        n = rest
      }
    }
    box.dataset.gl = L
  })
}
const shut = () => {
  pop?.remove()
  pop = null
  from?.setAttribute('aria-expanded', 'false')
  from = null
}
export function bindGloss(): void {
  let t = 0
  new MutationObserver(() => {
    clearTimeout(t)
    t = window.setTimeout(sweep, 450)
  }).observe(document.getElementById('app')!, { childList: true, subtree: true })
  document.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.gl')
    const same = b === from
    shut()
    if (!b || same) return
    from = b
    b.setAttribute('aria-expanded', 'true')
    pop = document.createElement('p')
    pop.className = 'gl-p'
    pop.setAttribute('role', 'status')
    pop.textContent = b.dataset.d!
    document.body.append(pop)
    const r = b.getBoundingClientRect()
    const w = pop.offsetWidth
    pop.style.left = `${Math.max(12, Math.min(innerWidth - w - 12, r.left))}px`
    const below = r.bottom + 8 + pop.offsetHeight < innerHeight
    pop.style.top = `${below ? r.bottom + 8 : r.top - pop.offsetHeight - 8}px`
  })
  document.addEventListener('keydown', (e) => e.key === 'Escape' && shut())
  window.addEventListener('scroll', shut, { passive: true })
  window.addEventListener('scpverse:go', shut)
}
