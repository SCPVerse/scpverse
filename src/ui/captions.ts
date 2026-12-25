// U17: a line on screen for each sound that carries information ("stone dragging, to the left").
// Pages call cap() next to the sound; nothing shows unless the visitor turned captions on.
import { getLang } from '../i18n'
import { getNote, setNote } from '../store'

export const captionsOn = () => getNote('cc', false)
let el: HTMLElement | null = null
let timer = 0
export function setCaptions(on: boolean): void {
  setNote('cc', on)
  if (!on) el?.remove(), (el = null)
}
const SIDE = { en: ['to the left', 'to the right'], 'pt-BR': ['à esquerda', 'à direita'] }
/** pan: -1 left … 1 right; leave it out when the side says nothing. */
export function cap(text: { en: string; 'pt-BR': string }, pan = 0): void {
  if (!captionsOn()) return
  if (!el) {
    el = document.createElement('p')
    el.className = 'cap'
    el.setAttribute('role', 'status')
    document.body.append(el)
  }
  const L = getLang()
  el.textContent = `[${text[L]}${Math.abs(pan) > 0.15 ? `, ${SIDE[L][pan < 0 ? 0 : 1]}` : ''}]`
  el.classList.add('is-on')
  clearTimeout(timer)
  timer = window.setTimeout(() => el?.classList.remove('is-on'), 2600)
}
