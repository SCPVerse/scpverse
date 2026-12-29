// R4: the file somebody left open is still lying there: a folder with its number, on the wall of the roof by the globe and at
// the top of the files. One touch goes back to the very line. SCP-055 leaves nothing behind, here as everywhere else.
import './left-open.css'
import { goPage } from '../address'
import { getLang } from '../i18n'
import { scps } from '../data/scps'
import { getNote } from '../store'
import { tr as x } from './room'
import { esc } from './scp-page'

const T = { h: x('You left this open', 'Você deixou aberta'), go: x('Go on with SCP-{n}', 'Continuar no SCP-{n}') }
interface Last { p: string; y: number }
export function lastOpen(): (Last & { id: string }) | null {
  const l = getNote<Last | null>('last', null)
  const id = typeof l?.p === 'string' ? /^\/(?:scp|play|file)\/(\d+)$/.exec(l.p)?.[1] : undefined
  return id && id !== '055' ? { ...l!, id } : null
}
/** The folder, or nothing for somebody who has not opened any file. `name` when the caller knows it better than scps.ts. */
export function openFolder(name?: string): string {
  const l = lastOpen()
  if (!l) return ''
  const L = getLang()
  const t = name ?? scps.find((s) => s.id === l.id)?.name[L]
  return `<a class="lo" href="${l.p}" data-left><span class="lo-t">SCP-${l.id}</span><span class="lo-p"><i aria-hidden="true"></i><span>${T.h[L]}</span><b>${t && l.id !== '2521' ? esc(t) : T.go[L].replace('{n}', l.id)}</b></span></a>`
}
/** Back to the line where they were, not to the top. */
export function resume(): void {
  const l = lastOpen()
  if (!l) return
  try { sessionStorage.setItem('scpverse.y', String(l.y)) } catch { /* storage blocked: it opens at the top */ }
  goPage(l.p)
}
document.addEventListener('click', (e) => {
  if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !(e.target as Element).closest?.('[data-left]')) return
  e.preventDefault()
  resume()
}, true)
