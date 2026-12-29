// R4: a file somebody stopped in the middle of is still lying there: a folder with its number, on the wall of the roof by the
// globe and at the top of the files. One touch goes back to the very line, and it can be put away. A file read to the end, or
// only looked at, leaves no folder (`half`, set in main.ts). SCP-055 leaves nothing behind, here as everywhere else.
import './left-open.css'
import { goPage } from '../address'
import { getLang } from '../i18n'
import { scps } from '../data/scps'
import { getNote, setNote } from '../store'
import { tr as x } from './room'
import { esc } from './scp-page'

const T = { h: x('Continue where you stopped', 'Continue de onde parou'), away: x('Put it away', 'Guardar'), awayL: x('Put SCP-{n} away', 'Guardar o SCP-{n}') }
interface Last { p: string; y: number; half?: boolean }
export function lastOpen(): (Last & { id: string }) | null {
  const l = getNote<Last | null>('last', null)
  const id = typeof l?.p === 'string' ? /^\/(?:scp|play|file)\/(\d+)$/.exec(l.p)?.[1] : undefined
  return id && id !== '055' && l!.half ? { ...l!, id } : null
}
/** The folder, or nothing for somebody who has not opened any file. `name` when the caller knows it better than scps.ts. */
export function openFolder(name?: string): string {
  const l = lastOpen()
  if (!l) return ''
  const L = getLang()
  const t = name ?? scps.find((s) => s.id === l.id)?.name[L]
  return `<div class="lo-w"><a class="lo" href="${l.p}" data-left><span class="lo-t">SCP-${l.id}</span><span class="lo-p"><i aria-hidden="true"></i>${t && l.id !== '2521' ? `<span>${T.h[L]}</span><b>${esc(t)}</b>` : `<b>${T.h[L]}</b>`}</span></a><button type="button" class="lo-x" data-away aria-label="${T.awayL[L].replace('{n}', l.id)}">${T.away[L]}</button></div>`
}
/** Back to the line where they were, not to the top. */
export function resume(): void {
  const l = lastOpen()
  if (!l) return
  try { sessionStorage.setItem('scpverse.y', String(l.y)) } catch { /* storage blocked: it opens at the top */ }
  goPage(l.p)
}
document.addEventListener('click', (e) => {
  const away = (e.target as Element).closest?.('[data-away]')
  if (away) {
    setNote('last', { ...getNote<Last | null>('last', null), half: false })
    away.closest('.lo-w')!.remove()
    return void document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true })
  }
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !(e.target as Element).closest?.('[data-left]')) return
  e.preventDefault()
  resume()
}, true)
