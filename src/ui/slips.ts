// G4: slips of paper left in the rooms. Nobody writes to anybody: the phrases are SCPVerse's, and a slip is only its number.
import { pageAt } from '../address'
import { getLang } from '../i18n'
import { SLIPS, slipsFor } from '../data/slips'
import { HUSH } from '../data/heavy'
import { inside, rooms } from '../data/rooms'
import { online } from '../online'
import { leaveSlip, slips } from '../online-more'

const T = {
  en: { h: 'Left on the wall here', none: 'Nobody has left a note here yet.', add: 'Leave a note', pick: 'Which one do you leave?', p: 'The next people to come through see it. Nobody will know it was you.', close: 'Close', many: 'That is enough notes for today.', bad: 'The tape did not hold. Try again in a while.', ours: 'The phrases are by SCPVerse.' },
  'pt-BR': { h: 'Deixado na parede', none: 'Ninguém deixou bilhete aqui ainda.', add: 'Deixar um bilhete', pick: 'Qual deles você deixa?', p: 'Quem passar por aqui depois vai ver. Ninguém vai saber que foi você.', close: 'Fechar', many: 'Por hoje já deu de bilhetes.', bad: 'A fita não colou. Tente daqui a pouco.', ours: 'As frases são do SCPVerse.' },
}
// Pages that stay as they are: SCP-2521 takes whatever is written near it, nobody remembers SCP-055, and the others end alone.
const NOT = new Set(['scp-2521', 'scp-055', 'scp-173', 'scp-426', 'scp-2317', 'scp-3001', 'scp-4666'])
/** The rooms with a wall. A game, a form or a legal text has none. */
const WALLS = new Set(['archive', 'bench', 'board', 'cameras', 'compare', 'dispatch', 'files', 'shift', 'tapes'])
const known = new Set([...rooms, ...inside].filter((r) => r.href.startsWith('/scp/') || WALLS.has(r.href.slice(1))).map((r) => r.href.replace(/^\//, '').replace(/^scp\//, 'scp-').replace(/\//g, '-')))
const slugNow = (): string | null => {
  const s = pageAt().replace(/^\//, '').replace(/^scp\//, 'scp-').replace(/\//g, '-')
  return s && known.has(s) && !NOT.has(s) && !HUSH.has(s.slice(4)) ? s : null
}
const paper = (id: number, L: 'en' | 'pt-BR', i: number) => {
  const p = SLIPS.find((x) => x.id === id)
  return p ? `<li style="--r:${[-2.2, 1.4, -0.8][i % 3]}deg;--c:${['#fff3a8', '#fdf6e4', '#cfe3ea'][(id + i) % 3]}">${p[L === 'en' ? 'en' : 'pt']}</li>` : ''
}
let turn = 0
/** Called when a page has been drawn. */
export async function placeSlips(): Promise<void> {
  const mine = ++turn
  if (!online()) return
  const room = slugNow()
  if (!room) return
  const got = await slips(room)
  if (!got || mine !== turn || slugNow() !== room) return
  const at = document.querySelector<HTMLElement>('#app .sp-next') ?? document.querySelector<HTMLElement>('#app .ft')
  if (!at || document.querySelector('.slp')) return
  const el = document.createElement('section')
  el.className = 'slp'
  const draw = (list: number[]) => {
    const L = getLang()
    const t = T[L]
    el.innerHTML = `<h2>${t.h}</h2>${list.length ? `<ul>${list.map((id, i) => paper(id, L, i)).join('')}</ul>` : `<p>${t.none}</p>`}<button type="button">${t.add}</button>`
    el.querySelector('button')!.addEventListener('click', (e) => choose(room, e.currentTarget as HTMLElement, draw))
  }
  draw(got)
  at.before(el)
}
function choose(room: string, from: HTMLElement, draw: (l: number[]) => void): void {
  const L = getLang()
  const t = T[L]
  const box = document.createElement('dialog')
  box.className = 'bt-d slp-d'
  box.setAttribute('aria-labelledby', 'slp-h')
  box.innerHTML = `<form method="dialog"><h2 id="slp-h" tabindex="-1">${t.pick}</h2><p>${t.p}</p><ul>${slipsFor(room).map((s) => `<li><button type="button" data-slip="${s.id}">${s[L === 'en' ? 'en' : 'pt']}</button></li>`).join('')}</ul><p class="slp-s" role="status"></p><p>${t.ours}</p><div class="bt-a"><button class="bt-b is-l">${t.close}</button></div></form>`
  document.body.append(box)
  box.addEventListener('close', () => { box.remove(); (from.isConnected ? from : document.querySelector<HTMLElement>('.slp button'))?.focus({ preventScroll: true }) })
  box.addEventListener('click', async (e) => {
    if (e.target === box) return box.close()
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-slip]')
    if (!b || b.disabled) return
    const all = [...box.querySelectorAll<HTMLButtonElement>('[data-slip]')]
    all.forEach((x) => (x.disabled = true))
    const r = await leaveSlip(room, Number(b.dataset.slip))
    if (r.ok) {
      draw(r.data.slips)
      return box.close()
    }
    box.querySelector('.slp-s')!.textContent = r.error === 'too_many' ? t.many : t.bad
    if (r.error !== 'too_many') all.forEach((x) => (x.disabled = false))
  })
  box.showModal()
  box.querySelector<HTMLElement>('h2')!.focus()
}
