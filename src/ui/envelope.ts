// R22: "What happened here". At the foot of a file that is hard to follow, a closed envelope with the ending in plain words:
// first what the file says, then how readers understand it. It opens only when somebody asks. The words are in
// src/data/endings.ts and nothing here touches the page it sits in.
import { routeAt } from '../address'
import { sfx } from '../audio/samples'
import { toRead } from '../data/reads'
import { getLang } from '../i18n'
import { reducedMotion } from './calm'
import { icons } from './icons'
import { tr as x } from './room'

const T = {
  h: x('What happened here', 'O que aconteceu aqui'),
  warn: x('It gives the ending away.', 'Conta o final.'),
  open: x('Open the envelope', 'Abrir o envelope'), shut: x('Put it back in the envelope', 'Guardar no envelope'),
  file: x('What is in the file', 'O que está na ficha'),
  readers: x('What readers understand', 'O que os leitores entendem'),
  care: x('From here on it is interpretation. The file confirms none of it.', 'Daqui para a frente é interpretação. A ficha não confirma nada disto.'),
  see: x('Go and look for yourself', 'Vá conferir'),
  talk: x('Read the readers’ discussion', 'Ler a discussão dos leitores (em inglês)'), tab: x(' (opens in a new tab)', ' (abre em outra aba)'),
}
/** Only inside the game, or on a page to read. The cover that opens a game (src/ui/front.ts) is never the place for an ending. */
const here = (): string | undefined => {
  const [, kind, id] = /^\/(play|scp)\/(\d+)$/.exec(routeAt()) ?? []
  return id && (kind === 'play' || toRead(id)) ? id : undefined
}
/** A number never breaks in two at the end of a line. */
const whole = (s: string) => s.replace(/SCP-\d+/g, '<span class="evl-nb">$&</span>')
let turn = 0
/** The number whose envelope is open: a change of language draws the page again and must not close it. */
let opened = ''
/** Called when a page has been drawn. Calling it twice leaves one envelope. */
export async function placeEnvelope(): Promise<void> {
  const mine = ++turn
  document.querySelector('.evl')?.remove()
  const id = here()
  if (opened !== id) opened = ''
  if (!id) return
  const { ENDINGS } = await import('../data/endings')
  const e = Object.hasOwn(ENDINGS, id) ? ENDINGS[id] : null
  if (!e || mine !== turn) return
  await import('./envelope.css')
  const main = document.querySelector<HTMLElement>('#app main')
  if (!main || mine !== turn || here() !== id) return
  const L = getLang()
  const licence = '<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer license">CC BY-SA 3.0</a>'
  const el = document.createElement('section')
  el.className = 'evl'
  el.setAttribute('aria-labelledby', 'evl-h')
  el.innerHTML = `<div class="evl-in">
    <h2 id="evl-h"><button type="button" class="evl-b" aria-expanded="false" aria-controls="evl-p">
      <span class="evl-back" aria-hidden="true"></span><span class="evl-peek" aria-hidden="true"><i></i><i></i></span>
      <span class="evl-front"><span class="evl-n">SCP-${id}</span><span class="evl-t">${T.h[L]}</span><span class="evl-w">${T.warn[L]}</span><span class="evl-go"></span></span>
      <span class="evl-flap" aria-hidden="true"></span><span class="evl-tie" aria-hidden="true"><svg viewBox="0 0 60 110"><path class="evl-str" d="M30 24C6 40 52 62 30 84S4 66 30 24" pathLength="100"/><circle cx="30" cy="22" r="12"/><circle cx="30" cy="22" r="3"/><circle cx="30" cy="84" r="12"/><circle cx="30" cy="84" r="3"/></svg></span>
    </button></h2>
    <div class="evl-p" id="evl-p" hidden>
      <article class="evl-s evl-f"><h3 tabindex="-1">${T.file[L]}</h3>${e.file.map((p) => `<p>${whole(p[L])}</p>`).join('')}</article>
      <article class="evl-s evl-r"><h3>${T.readers[L]}</h3><p class="evl-c">${T.care[L]}</p>${e.readers.map((p) => `<p>${whole(p[L])}</p>`).join('')}</article>
      <div class="evl-e"><p class="evl-k"><b>${T.see[L]}</b>${e.see.map((s) => `<a href="/scp/${s.id}">SCP-${s.id}<span>${s.why[L]}</span></a>`).join('')}</p>
        <p><a class="evl-l" href="${e.talk}" target="_blank" rel="noopener noreferrer">${T.talk[L]}<span class="sr-only">${T.tab[L]}</span>${icons.external}</a></p>
        <p class="evl-by">${whole(e.by[L]).replace('{l}', licence)}</p></div>
    </div></div>`
  const b = el.querySelector<HTMLButtonElement>('.evl-b')!
  const p = el.querySelector<HTMLElement>('.evl-p')!
  const set = (on: boolean) => {
    opened = on ? id : ''
    el.classList.toggle('is-open', on)
    b.setAttribute('aria-expanded', String(on))
    p.hidden = !on
    el.querySelector('.evl-go')!.textContent = (on ? T.shut : T.open)[L]
  }
  set(opened === id)
  b.addEventListener('click', () => {
    const on = p.hidden
    const calm = reducedMotion()
    if (!calm) el.classList.add('is-live')
    set(on)
    sfx(on ? 'papel-grande' : 'papel')
    if (!on || calm) return
    // the flap goes up, and then each sheet comes out of the mouth of the envelope
    p.querySelectorAll<HTMLElement>('.evl-s, .evl-e').forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateY(-70px) scale(0.96)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 520 + i * 150, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' }))
  })
  const at = main.querySelector<HTMLElement>('.trn, .slp, .sp-next, .next-open')
  if (at) at.before(el)
  else main.append(el)
}
