// The red string, the investigation: from the last pin to the ending of each file, and the papers with every record whole.
import { put } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { focusEnd } from '../../ui/here'
import { hrefOf } from '../../data/files'
import { sfx } from '../../audio/samples'
import { pin, T } from './pvfio-kit'
import { CARDS } from './pvfio-cards'
import { cassy } from './pvfio-end-085'
import { blank } from './pvfio-end-055'
import { screen } from './pvfio-end-079'
import { patch } from './pvfio-end-2295'
import { hole } from './pvfio-end-1437'
import type { Stage, Text } from './pvfio-types'

/** What the scene did, for whoever wants it in one breath. The last line belongs to the file. */
const RUN: Record<string, (g: Stage) => void> = { '085': cassy, '055': blank, '079': screen, '2295': patch, '1437': hole }
const LAST = { en: 'What the string was leading to', 'pt-BR': 'Aonde o fio levava' }

type Shell = Omit<Stage, 'say' | 'done' | 'box'> & { box: HTMLElement; say: (s: string) => void }
export function finale(b: Shell, other: () => void): void {
  const { L, c, d } = b
  const t = T[L]
  b.box.innerHTML = `<section class="pf-fin is-${c.id}" aria-label="SCP-${c.id}"><div class="pf-st"></div>
    <div class="pf-ft"><p class="pf-cap" tabindex="-1"></p><div class="pf-bs" hidden><a class="pf-b is-main" href="${hrefOf(c.id)}">${put(t.read, { id: c.id })}</a><button type="button" class="pf-b" data-road>${t.road}</button><button type="button" class="pf-b" data-other>${t.other}</button></div></div>
    <dialog class="pf-d" aria-label="${t.road}"></dialog></section>`
  const q = <E extends HTMLElement>(s: string) => b.box.querySelector<E>(s)!
  const cap = q('.pf-cap'), foot = q('.pf-bs'), dlg = q<HTMLDialogElement>('.pf-d')
  const say = (s: string) => { cap.textContent = s; b.say(s) }
  let over = false
  RUN[c.id]({
    ...b, box: q('.pf-st'), say,
    done: () => {
      if (over) return
      over = true
      foot.hidden = false
      focusEnd(cap)
    },
  })
  const by = () => {
    const who = new Map<string, string[]>()
    for (const id of [...new Set(c.steps.flatMap((s) => [s.from, s.to, ...Object.keys(s.no)]))].sort((x, y) => +x - +y)) {
      const a = (d.byId.get(id)?.authors ?? []).join(', ')
      const k = !a || /unknown/i.test(a) ? t.none : a
      who.set(k, [...(who.get(k) ?? []), id])
    }
    return [...who].map(([a, ids]) => `SCP-${ids.join(', ')}: ${esc(a)}`).join('. ')
  }
  const line = (x: Text) => esc(x[L])
  q('[data-road]').addEventListener('click', () => {
    dlg.innerHTML = `<div class="pf-dd"><h2 tabindex="-1">${t.road}</h2><p>${t.roadP}</p><ol>${c.steps.map((s) => `<li>${pin()}<p>${line(s.a)} ${line(s.b)}</p><p class="pf-src"><b>SCP-${s.from} · SCP-${s.to}</b> <a href="https://scp-wiki.wikidot.com/${s.src}" target="_blank" rel="noopener">${t.from}</a></p></li>`).join('')}</ol>
      <h3>${LAST[L]}</h3><p><b>SCP-${c.id}, ${esc(b.name(c.id))}.</b> ${esc(CARDS[c.id]?.[L] ?? '')}</p>
      <p class="pf-own">${t.ours} ${line(c.ours)}</p><p class="pf-own">${t.by} ${by()}. ${/914|682/.test(c.steps.map((s) => s.src).join()) ? t.log : ''}</p>
      <button type="button" class="pf-b is-main" data-shut>${t.close}</button></div>`
    dlg.showModal()
    dlg.scrollTop = 0
    sfx('papel', { vol: 0.5 })
    dlg.querySelector('h2')!.focus({ preventScroll: true })
  })
  dlg.addEventListener('click', (e) => { if (e.target === dlg || (e.target as HTMLElement).closest('[data-shut]')) dlg.close() })
  dlg.addEventListener('close', () => sfx('papel', { vol: 0.35 }))
  q('[data-other]').addEventListener('click', other)
}
