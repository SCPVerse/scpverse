// M5: two small panels every page shares. The lens finds a file; the sliders hold the settings and
// answer "what do I do here?". In sight is only what somebody changes in the middle of a page; the volumes, the content notice
// and the rooms about the site itself wait in three rows (an SCP page has no other way to those rooms).
import { goPage, pageAt } from '../address'
import { applyI18n, getLang, onLang, type Lang } from '../i18n'
import { calmToggle, ccToggle, langSwitch, lightChoice, places, radioToggle, volumes } from './topbar'
import { setNote } from '../store'
import { icons } from './icons'
import { canInstall, install, shareUrl } from './app'
import { getHere } from './here'
import { askChoice, onAsk, WHEN } from './care-ask'
import './find-now.css'

const T = {
  en: { copy: 'Copy the link to this page', copied: 'Link copied', install: 'Install as an app', find: 'Find anything here', ph: 'Number, name or theme', go: 'Search', set: 'Settings', here: 'What do I do here?', vol: 'Volumes and radio', care: 'Content notice', more: 'More about the site' },
  'pt-BR': { copy: 'Copiar o link desta página', copied: 'Link copiado', install: 'Instalar como aplicativo', find: 'Procurar no site', ph: 'Número, nome ou tema', go: 'Buscar', set: 'Ajustes', here: 'O que eu faço aqui?', vol: 'Volumes e rádio', care: 'Aviso de conteúdo', more: 'Mais do site' },
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')

// A page rebuilds itself when the language changes; the open panel stays open through that.
let open: '' | 'find' | 'set' = ''
/** The row of the settings that is open, kept through the same. */
let row = ''
const fold = (k: 'vol' | 'care' | 'more', inside: string) => `<details class="mn-d" name="mn-d" data-row="${k}"${row === k ? ' open' : ''}><summary>${T[getLang()][k]}${icons.arrow}</summary>${inside}</details>`

const about = (L: Lang) => {
  const [first, ...rest] = getHere().map((t) => esc(t[L]))
  return first ? `<h2>${T[L].here}</h2><p>${first}</p>${rest.length ? `<ul>${rest.map((r) => `<li>${r}</li>`).join('')}</ul>` : ''}` : ''
}
const shell = (id: 'find' | 'set', icon: string, inside: string) => `<div class="mn" data-mn="${id}"><button type="button" class="mn-b" aria-expanded="${open === id}" aria-label="${id === 'find' ? T[getLang()].find : T[getLang()].set}" title="${id === 'find' ? T[getLang()].find : T[getLang()].set}">${icon}</button>
    <div class="mn-p"${open === id ? '' : ' hidden'}>${inside}</div></div>`

export function finder(): string {
  const t = T[getLang()]
  return shell('find', icons.find, `<form class="mn-f" role="search"><label for="mn-q">${t.find}</label><div><input id="mn-q" type="search" autocomplete="off" placeholder="${t.ph}" /><button type="submit" aria-label="${t.go}">${icons.arrow}</button></div><div class="mn-r"></div></form>`)
}
export function menu(): string {
  const L = getLang()
  const t = T[L]
  return shell('set', icons.gear, `<div class="mn-h">${about(L)}</div>
      ${lightChoice()}<div class="mn-s" role="group" aria-label="${t.set}">${calmToggle()}${ccToggle()}${langSwitch()}</div>
      ${fold('vol', `${volumes()}<div class="mn-s">${radioToggle()}</div>`)}
      ${fold('care', `<div class="mn-w"><p>${WHEN[L]}</p>${askChoice(L)}</div>`)}
      ${fold('more', `<nav class="mn-n" aria-label="${t.more}"><div>${places()}</div></nav>
      <div class="mn-x"><button type="button" class="mn-c" data-copy>${t.copy}</button>${canInstall() ? `<button type="button" class="mn-c" data-install>${t.install}</button>` : ''}</div>`)}`)
}

const close = (focus = false) => {
  open = ''
  document.querySelectorAll<HTMLElement>('.mn').forEach((m) => {
    const b = m.querySelector<HTMLElement>('.mn-b')!
    if (focus && b.getAttribute('aria-expanded') === 'true') b.focus({ preventScroll: true })
    m.querySelector<HTMLElement>('.mn-p')!.hidden = true
    b.setAttribute('aria-expanded', 'false')
  })
}

export function bindMenu(): void {
  document.addEventListener('click', (e) => {
    const el = e.target as HTMLElement
    const b = el.closest<HTMLElement>('.mn-b')
    if (b) {
      const on = b.getAttribute('aria-expanded') !== 'true'
      const m = b.closest<HTMLElement>('.mn')!
      close()
      if (!on) return
      open = m.dataset.mn as 'find' | 'set'
      b.setAttribute('aria-expanded', 'true')
      // the page may have changed what there is to do since the bar was drawn
      const h = m.querySelector('.mn-h')
      if (h) h.innerHTML = about(getLang())
      m.querySelector<HTMLElement>('.mn-p')!.hidden = false
      m.querySelector<HTMLInputElement>('.mn-f input')?.focus()
      return
    }
    if (el.closest('.mn-w')) return onAsk(e)
    const c = el.closest<HTMLElement>('.mn-c')
    if (c) {
      if (c.matches('[data-install]')) void install()
      else void navigator.clipboard?.writeText(shareUrl()).then(() => (c.textContent = T[getLang()].copied), () => {})
      return
    }
    if (open && el.isConnected && !el.closest('.mn-p')) close()
  })
  // a row that opened below the edge of a small panel comes into it
  document.addEventListener('toggle', (e) => {
    const d = e.target as HTMLDetailsElement
    if (!d.matches?.('.mn-d') || !d.isConnected) return
    if (d.open) row = d.dataset.row!
    else if (row === d.dataset.row) row = ''
    if (d.open) d.scrollIntoView({ block: 'nearest' })
  }, true)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && open) close(true)
  })
  // what was found so far, under the field; the last letter typed wins
  let turn = 0
  document.addEventListener('input', (e) => {
    const inp = e.target as HTMLInputElement
    const out = inp.closest?.('.mn-f')?.querySelector<HTMLElement>('.mn-r')
    if (!out) return
    const now = ++turn
    window.setTimeout(() => {
      if (now !== turn) return
      if (!inp.value.trim()) return void (out.innerHTML = '')
      void import('./find-now').then((m) => m.findNow(inp.value)).then((h) => { if (now === turn) out.innerHTML = h }, () => {})
    }, 140)
  })
  document.addEventListener('submit', (e) => {
    const f = (e.target as HTMLElement).closest('.mn-f')
    if (!f) return
    e.preventDefault()
    const q = f.querySelector('input')!.value.trim()
    close()
    setNote('files.q', q)
    if (pageAt() === '/files') window.dispatchEvent(new Event('scpverse:find'))
    else goPage('/files')
  })
  window.addEventListener('scpverse:go', () => close())
  // pages that only swap their strings keep the old panels, so they are drawn again here
  onLang(() => window.setTimeout(() => {
    document.querySelectorAll<HTMLElement>('.mn').forEach((m) => {
      const find = m.dataset.mn === 'find'
      if (m.querySelector('.mn-b')?.getAttribute('aria-label') === T[getLang()][find ? 'find' : 'set']) return
      m.outerHTML = find ? finder() : menu()
    })
    document.querySelectorAll<HTMLElement>('.mn').forEach(applyI18n)
    window.dispatchEvent(new Event('scpverse:menu'))
    // the panel was rebuilt under the hand that switched the language
    if (open && document.activeElement === document.body) document.querySelector<HTMLElement>(`.mn[data-mn="${open}"] .lang-b[data-lang="${getLang()}"]`)?.focus({ preventScroll: true })
  }))
}
