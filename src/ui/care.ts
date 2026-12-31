// The question before a page with a heavy theme: what it has, and whether to go on. No picture, no sound, nothing moving.
// It stands at the address itself (/scp/002, its game /play/002 and its tape /tape/002), so a link, a reload and the browser's
// Back all meet it. A yes is kept for that SCP (care-ask.ts).
import './care.css'
import { CARES, MEANS, THEME, type Theme } from '../data/care'
import { scps } from '../data/scps'
import type { View } from '../router'
import { getMine } from '../store'
import { askChoice, onAsk, WHEN, yes } from './care-ask'
import { setLess } from './care-less'
import { icons } from './icons'
import { logoSvg } from './insignia'
import { room, tr as x } from './room'

const T = {
  title: x('Before you go in', 'Antes de entrar'), org: x('SCP Foundation', 'Fundação SCP'), sub: x('Content notice', 'Aviso de conteúdo'),
  has: x('This page has:', 'Esta página tem:'), hush: x('This page has a heavy theme. Saying which one would give the story away.', 'Esta página tem um tema pesado. Dizer qual estragaria a história.'),
  fic: x('It is all fiction. You can leave at any moment.', 'Tudo é ficção. Você pode sair a qualquer momento.'),
  help: x('If you need company today, findahelpline.com lists free lines in your country.', 'Se hoje é você quem precisa de companhia, o CVV atende de graça, a qualquer hora, no 188.'),
  go: x('Go in', 'Entrar'), light: x('See a lighter one', 'Ver um mais leve')
}
/** Themes that may touch somebody who is not well today. */
const HARD: Theme[] = ['suicide', 'selfharm', 'dying']
/** A page with nothing to warn about, one they have not opened if there is any. */
const lighter = (): string => {
  const calm = scps.filter((s) => s.route && CARES[s.id] && !CARES[s.id].stop && !CARES[s.id].line && !CARES[s.id].hush && !['2521', '055', '2006'].includes(s.id)).map((s) => s.id)
  const fresh = calm.filter((i) => !getMine().seen[i]), from = fresh.length ? fresh : calm
  return from.length ? `/scp/${from[Math.floor(Math.random() * from.length)]}` : '/scp/999'
}
/** `then` draws the page that was asked for. */
export function careView(id: string, then: () => void): View {
  const c = CARES[id]
  const v = room('cnt', x(`SCP-${id}`, `SCP-${id}`), (main, L, end) => {
    const list = [...(c.stop ?? []), ...(c.line ?? [])]
    main.innerHTML = `<section class="cw-s" aria-labelledby="cw-h">
      <header class="cw-t">${logoSvg()}<p><b>${T.org[L]}</b><span>${T.sub[L]}</span></p></header>
      <h1 id="cw-h">SCP-${id}</h1>
      ${c.hush ? `<p class="cw-p">${T.hush[L]}</p>` : `<p class="cw-p">${T.has[L]}</p><ul class="cw-l">${list.map((t) => `<li${c.stop?.includes(t) ? '' : ' class="is-s"'}>${THEME[t][L]}</li>`).join('')}${list.map((t) => MEANS[t] ? `<li class="cw-x">${MEANS[t][L]}</li>` : '').join('')}</ul>`}
      <p class="cw-f">${T.fic[L]}</p>${HARD.some((t) => list.includes(t)) ? `<p class="cw-f">${T.help[L]}</p>` : ''}
      <div class="cw-a"><button type="button" class="cw-go">${T.go[L]}${icons.arrow}</button>${c.less ? `<button type="button" class="cw-less">${c.less[L]}</button>` : ''}<a href="${lighter()}">${T.light[L]}</a></div>
      <details class="cw-w"><summary>${WHEN[L]}</summary>${askChoice(L)}</details>
    </section>`
    const click = (e: Event) => {
      const go = (e.target as Element).closest('.cw-go, .cw-less')
      if (!go) return onAsk(e)
      if (c.less) setLess(id, go.matches('.cw-less'))
      yes(id)
      then()
    }
    main.addEventListener('click', click)
    end(() => main.removeEventListener('click', click))
  })
  return v
}
