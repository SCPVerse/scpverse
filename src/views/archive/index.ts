// I7: the Insignia Archive. Every piece of SCP Wiki art the site carries, in drawers by group,
// with a filter and the credit on hover (always shown on touch). Built from src/data/insignias.ts.
import './archive.css'
import { onLang, t, applyI18n, getLang, fill } from '../../i18n'
import { topbar, bindTopbar } from '../../ui/topbar'
import { setScene, playUi } from '../../audio/sound'
import { icons } from '../../ui/icons'
import { reducedMotion, onCalm } from '../../ui/calm'
import { GROUPS, galleryUrl, insignias, type InsGroup } from '../../data/insignias'
import type { View } from '../../router'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

export function archiveView(): View {
  const root = document.createElement('div')
  root.className = 'arq-page'
  let filter: InsGroup | 'all' = 'all'
  let io: IntersectionObserver | null = null

  const render = () => {
    const a = t().archive
    const g = t().credits.groups
    const still = reducedMotion()
    const chip = (key: InsGroup | 'all', label: string) =>
      `<button type="button" class="arq-chip" data-f="${key}" aria-pressed="${filter === key}">${label}</button>`
    const drawer = (grp: InsGroup) => {
      const items = insignias.filter((i) => i.group === grp)
      return `<section class="drawer" data-group="${grp}" aria-labelledby="dr-${grp}" ${filter !== 'all' && filter !== grp ? 'hidden' : ''}>
        <h2 class="drawer-tab" id="dr-${grp}"><span>${g[grp]}</span><span class="drawer-n">${String(items.length).padStart(2, '0')}</span></h2>
        <ul class="drawer-grid">
          ${items
            .map(
              (i, k) => `<li class="card" style="--i:${k}">
                <figure>
                  <div class="card-img${i.group.startsWith('acs') ? ' is-acs' : ''}"><img ${i.animated ? `data-anim="${i.id}" ` : ''}src="${galleryUrl(i, still)}" alt="${esc(i.name)}" loading="lazy" decoding="async" width="160" height="160" /></div>
                  <figcaption>
                    <b class="card-n">${esc(i.name)}</b>
                    <span class="card-cred">
                      <span>${a.by} ${esc(i.author)} · ${i.licence}</span>
                      ${i.derivedFrom ? `<small>${fill(a.derived, { file: esc(i.derivedFrom.file), author: esc(i.derivedFrom.author) })}</small>` : ''}
                      <a href="${i.page}" target="_blank" rel="noopener noreferrer">${a.openPage}<span class="sr-only">${t().common.newTab}</span>${icons.external}</a>
                    </span>
                  </figcaption>
                </figure>
              </li>`,
            )
            .join('')}
        </ul>
      </section>`
    }
    root.innerHTML = `
      ${topbar('none')}
      <main id="main" tabindex="-1" class="arq">
        <header class="arq-h">
          <h1>${a.heading}</h1>
          <p class="arq-intro">${a.intro}</p>
          <p class="arq-count">${fill(a.count, { n: insignias.length })}</p>
        </header>
        <div class="arq-filter" role="group" aria-label="${a.filter}">
          ${chip('all', a.all)}${GROUPS.map((k) => chip(k, g[k])).join('')}
        </div>
        ${GROUPS.map(drawer).join('')}
        <footer class="arq-f">
          <p>${a.note}</p>
          <p>${a.ptLogo}</p>
          <p><a href="/credits">${a.credits}</a></p>
        </footer>
      </main>`
    applyI18n(root)
    // drawers slide their cards out as they come into view
    io?.disconnect()
    const drawers = [...root.querySelectorAll<HTMLElement>('.drawer')]
    if (reducedMotion()) drawers.forEach((d) => d.classList.add('is-in'))
    else {
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (!e.isIntersecting) return
            e.target.classList.add('is-in')
            io?.unobserve(e.target)
          }),
        { threshold: 0.08 },
      )
      drawers.forEach((d) => io!.observe(d))
    }
  }

  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('.arq-chip')
    if (!b) return
    filter = b.dataset.f as InsGroup | 'all'
    playUi('click')
    root.querySelectorAll<HTMLButtonElement>('.arq-chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)))
    root.querySelectorAll<HTMLElement>('.drawer').forEach((d) => {
      const show = filter === 'all' || d.dataset.group === filter
      d.hidden = !show
      if (show) d.classList.add('is-in')
    })
  }

  let offLang = () => {}
  let offTop = () => {}
  let offCalm = () => {}
  // calm mode swaps animated pieces for their still copy, without redrawing the page
  const syncStill = () => {
    const still = reducedMotion()
    root.querySelectorAll<HTMLImageElement>('img[data-anim]').forEach((img) => {
      const i = insignias.find((x) => x.id === img.dataset.anim)
      if (i) img.src = galleryUrl(i, still)
    })
    if (still) root.querySelectorAll('.drawer').forEach((d) => d.classList.add('is-in'))
  }
  return {
    el: root,
    title: () => t().meta.titleArchive,
    mount() {
      render()
      offTop = bindTopbar(root)
      root.addEventListener('click', onClick)
      offLang = onLang(() => {
        offTop()
        render()
        offTop = bindTopbar(root)
        root.querySelector<HTMLElement>(`.lang-b[data-lang="${getLang()}"]`)?.focus()
      })
      offCalm = onCalm(syncStill)
      setScene('credits')
    },
    unmount() {
      io?.disconnect()
      root.removeEventListener('click', onClick)
      offLang()
      offTop()
      offCalm()
    },
  }
}
