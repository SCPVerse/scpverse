// U19: the words a newcomer does not know, explained where they stand. The first time each one
// shows up in a page's running text it becomes a button with one sentence behind it.
import { getLang, type Lang } from '../i18n'

const G: Record<Lang, [RegExp, string][]> = {
  en: [
    [/\bSafe\b/, 'Class: we know how to keep it, every time. It says nothing about being harmless.'],
    [/\bEuclid\b/, 'Class: we do not fully understand it, so it can still surprise us.'],
    [/\bKeter\b/, 'Class: hard to keep. It gets out, or takes huge effort not to.'],
    [/\bThaumiel\b/, 'Class: an anomaly the Foundation uses to contain others.'],
    [/\bApollyon\b/, 'Class: cannot be contained, and will end badly.'],
    [/\bamnestics?\b/i, 'Drugs that erase chosen memories, so witnesses go home and forget.'],
    [/\bClass-D( personnel)?\b/i, 'People, usually prisoners, whom the Foundation uses in dangerous tests.'],
    [/\b(Mobile Task Force|MTF)s?\b/, 'A specialised team sent out when something has to be found or caught.'],
    [/\bGroups? of Interest\b/i, 'Any organisation outside the Foundation that deals in anomalies.'],
    [/\bO5\b/, 'The thirteen people who run the Foundation. Nobody knows their names.'],
    [/\bcognitohazard\w*/i, 'Something that harms you when you see it, hear it or understand it.'],
    [/\bmemetic\w*/i, 'An idea that spreads and changes whoever takes it in.'],
    [/\bcontainment breach(es)?\b/i, 'When an anomaly gets out of where it is kept.'],
  ],
  'pt-BR': [
    [/\bSafe\b/, 'Classe: sabemos guardar, sempre dá certo. Não quer dizer que seja inofensivo.'],
    [/\bEuclid\b/, 'Classe: não entendemos direito, então ainda pode nos surpreender.'],
    [/\bKeter\b/, 'Classe: difícil de guardar. Escapa, ou dá um trabalho enorme para não escapar.'],
    [/\bThaumiel\b/, 'Classe: uma anomalia que a Fundação usa para conter outras.'],
    [/\bApollyon\b/, 'Classe: não dá para conter, e vai acabar mal.'],
    [/\bamnésticos?\b/i, 'Remédios que apagam lembranças escolhidas. A testemunha volta para casa e esquece.'],
    [/\bClasse[- ]D\b/i, 'Pessoas, quase sempre presas, que a Fundação usa em testes perigosos.'],
    [/\b([Ff]orças?-tarefas?( m[óo]ve(l|is))?|FTM)\b/, 'Equipe especializada que sai quando é preciso achar ou capturar alguma coisa.'],
    [/\b[Gg]rupos? de interesse\b/, 'Qualquer organização de fora da Fundação que mexe com anomalias.'],
    [/\bO5\b/, 'As treze pessoas que mandam na Fundação. Ninguém sabe os nomes.'],
    [/\b(risco cognitivo|cognitoperigo\w*)/i, 'Algo que faz mal quando você vê, ouve ou entende.'],
    [/\bmemétic\w*/i, 'Uma ideia que se espalha e muda quem a recebe.'],
    [/\b(quebra|falha|violação) de contenção\b/i, 'Quando uma anomalia escapa de onde estava guardada.'],
  ],
}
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
