// I6: choosing a sector. It changes the colour of the badge, who writes the dossier and which cases arrive.
import type { Lang } from '../../i18n'

import { SECTORS } from '../../data/sector-cases'
import { likely, SECTOR_IDS, sectorNow } from '../../data/person'
import { SECTOR_INK, type SectorId } from '../../ui/card'
import { setSector } from '../../online-more'
import { session, put } from '../../session'
import { setNote } from '../../store'

const T = {
  en: { pick: 'Choose a sector', change: 'Change sector', p: 'It changes the colour of the badge, who writes your dossier and which cases reach you. You can change it whenever you like.', seems: 'Going by what you have been doing, it looks like {s}.', out: 'Belong to no sector', to: 'See the case of the month' },
  'pt-BR': { pick: 'Escolher um setor', change: 'Trocar de setor', p: 'Muda a cor do crachá, quem escreve o seu dossiê e que casos chegam até você. Dá para trocar quando quiser.', seems: 'Pelo que você anda fazendo, parece {s}.', out: 'Ficar sem setor', to: 'Ver o caso do mês' },
}
export function sectorChooser(L: Lang, open: boolean): string {
  const t = T[L]
  const k = L === 'en' ? 'en' : 'pt'
  const now = sectorNow()
  const like = now ? null : likely()
  return `<details class="sc"${open ? ' open' : ''}><summary>${now ? t.change : t.pick}</summary><p>${t.p}${like ? ` ${t.seems.replace('{s}', SECTORS[like].name[k])}` : ''}</p>
    <div class="sc-l" role="group" aria-label="${t.pick}">${SECTOR_IDS.map((s) => `<button type="button" data-sector="${s}" aria-pressed="${s === now}" style="--s:${SECTOR_INK[s][0]};--on:${SECTOR_INK[s][1]}"><b>${SECTORS[s].name[k]}</b><span>${SECTORS[s].line[k]}</span></button>`).join('')}</div>${now ? `<button type="button" class="b is-l" data-sector="">${t.out}</button>` : ''}</details>${now ? `<p class="sc-m"><a href="#sector" data-go-sector>${t.to}</a></p>` : ''}`
}
export function bindSector(el: HTMLElement, draw: () => void): void {
  el.addEventListener('click', (e) => {
    const to = (e.target as HTMLElement).closest('[data-go-sector]')
    if (to) {
      e.preventDefault()
      document.getElementById('sector-case')?.scrollIntoView({ behavior: document.documentElement.classList.contains('calm') ? 'auto' : 'smooth' })
      return
    }
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-sector]')
    if (!b) return
    e.stopPropagation()
    const s = (b.dataset.sector || null) as SectorId | null
    setNote('me.sector', s)
    draw()
    el.querySelector<HTMLElement>(s ? `[data-sector="${s}"]` : '.sc summary')?.focus({ preventScroll: true })
    window.dispatchEvent(new Event('scpverse:sector'))
    if (session().account) void setSector(s).then((r) => r.ok && put({ sector: r.data.sector }))
  })
}
