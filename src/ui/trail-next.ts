// P5: whoever chose a door on the first day is on a reading trail. At the foot of each of its pages, the next stop.
import { goPage, pageAt } from '../address'
import { getLang } from '../i18n'
import { getNote, setNote } from '../store'
import { tr as x } from './room'

const T = {
  h: x('Your trail', 'A sua trilha'), next: x('Next stop', 'Próxima parada'), go: x('Go to {n}', 'Ir para {n}'), map: x('See the trail', 'Ver a trilha'), end: x('Choose another trail', 'Escolher outra trilha'), out: x('End the day', 'Encerrar o expediente'), off: x('Leave the trail', 'Sair da trilha'),
}
const here = () => /^\/scp\/(\d+)$/.exec(pageAt())?.[1]
let turn = 0
/** Called when a page has been drawn. */
export async function placeTrail(): Promise<void> {
  const mine = ++turn
  document.querySelector('.trn')?.remove()
  const now = getNote<{ id?: string; wait?: number; stops?: string[] }>('trail.now', {})
  const id = here()
  if (!now.id || !id) return
  const [{ TRAILS }, { scps }, { blaze }] = await Promise.all([import('../data/trails'), import('../data/scps'), import('../views/trails'), import('./trail-next.css')])
  const t = TRAILS.find((k) => k.id === now.id)
  const i = t?.steps.findIndex((s) => s.id === id) ?? -1
  const at = document.querySelector<HTMLElement>('#app .sp-next, #app .next-open')
  if (!t || i < 0 || !at || mine !== turn) return
  const L = getLang()
  const next = t.steps[i + 1]
  const own = next && scps.find((s) => s.id === next.id)
  const el = document.createElement('section')
  el.className = 'trn'
  el.innerHTML = `<div style="--c:${t.color}">${blaze(t, 'trn-b')}<div><h2>${T.h[L]}: ${t.name[L]}</h2>${next ? `<p class="trn-n">${T.next[L]}: <span class="trn-nb">SCP-${next.id}</span>${own ? `, ${own.name[L]}` : ''}</p><p>${next.why[L]}</p>` : `<p class="trn-n">${t.end.h[L]}</p><p>${t.end.p[L]}</p>`}
    <p class="trn-a">${next ? `<a href="/scp/${next.id}">${T.go[L].replace('{n}', `SCP-${next.id}`)}</a><a class="is-l" href="/trails/${t.id}">${T.map[L]}</a>` : `${now.stops ? `<a href="/clock-out">${T.out[L]}</a>` : ''}<a${now.stops ? ' class="is-l"' : ''} href="/trails">${T.end[L]}</a>`}<button type="button" class="is-l">${T.off[L]}</button></p></div></div>`
  el.querySelector('button')!.addEventListener('click', () => {
    setNote('trail.now', {})
    el.remove()
    document.getElementById('main')?.focus({ preventScroll: true })
  })
  if (!next) el.querySelector('a[href="/trails"]')!.addEventListener('click', (e) => { e.preventDefault(); setNote('trail.now', {}); goPage('/trails') })
  at.before(el)
}
