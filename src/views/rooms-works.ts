// B3: the site is still being built, so the Site has a crane. It stands on the lift tower; touching it says what changed lately.
import { getLang, type Lang } from '../i18n'
import { beta, WORKS } from '../data/beta'
import { C, man, P, R, S, T as word } from './site-art'
import type { Plan } from './rooms-plan'

const T = {
  en: { sign: 'WORKS', open: 'Building works: see what changed lately', h: 'The works at the Site', p: 'SCPVerse is still being built. These are the last things that changed.', close: 'Close', tell: 'Report a problem' },
  'pt-BR': { sign: 'EM OBRAS', open: 'Obras: ver o que mudou nos últimos dias', h: 'As obras do Sítio', p: 'O SCPVerse ainda está em construção. Estas são as últimas coisas que mudaram.', close: 'Fechar', tell: 'Avisar de um problema' },
}
const Y = '#f2b92f'
const mast = (x: number, top: number, foot: number) => {
  let s = ''
  for (let y = top; y < foot; y += 18) s += `M${x} ${y}L${x + 18} ${Math.min(foot, y + 18)}M${x + 18} ${y}L${x} ${Math.min(foot, y + 18)}`
  return S(s, Y, 2.4) + S(`M${x} ${top}V${foot}M${x + 18} ${top}V${foot}`, Y, 4.4)
}
const jib = (a: number, b: number, y: number) => {
  let s = `M${a} ${y}`
  for (let x = a, i = 0; x < b; x += 13, i++) s += `L${Math.min(b, x + 13)} ${i % 2 ? y : y - 12}`
  return S(s, Y, 2.4) + S(`M${a} ${y}H${b}M${a + 13} ${y - 12}H${b - 6}`, Y, 4)
}
const cone = (x: number, y: number) => P(`M${x} ${y}h14M${x + 2} ${y}l4-15h2l4 15z`, '#e0702c', '#e0702c', 2) + S(`M${x + 4} ${y - 7}h6`, '#fdf6e4', 2.4)
/** 200 by 260. The roof of the tower is the bottom line from 100 on; the load hangs over the hills. */
const crane = (L: Lang) => `<svg viewBox="0 0 200 260" aria-hidden="true">
  ${S('M170 20L30 48M170 20L196 48', '#d9a63c', 2)}${mast(161, 34, 260)}${jib(4, 198, 58)}${P('M161 34L170 14L179 34z', Y)}${C(170, 14, 4.5, '#ff4a33', 'class="wks-l"')}${R(180, 60, 18, 22, '#6d6258', 2)}${R(134, 64, 28, 25, '#33416b', 3)}${R(138, 68, 18, 12, '#ffe9a8', 1)}
  <g transform="translate(26 0)"><g class="wks-h">${S('M52 58V112', '#6d6258', 2)}${S('M12 128L52 111L92 128', '#6d6258', 2)}${R(0, 127, 104, 40, '#1d1a16', 2)}${R(4, 131, 96, 32, Y, 1)}${word(52, 153, T[L].sign, L === 'en' ? 21 : 17, '#1d1a16')}</g></g>
  ${man(124, 260, { h: 62, coat: '#e0702c', hat: 'hard', s: 2, a: 118, ac: 'wks-a', hold: S('M-9 33H9', '#8a5a2c', 3) + R(-13, 28, 8, 10, '#5b6468', 1) })}${cone(140, 260)}</svg>`
/** On a phone there is only the width of the tower: 48 by 170. */
const small = `<svg viewBox="0 0 48 170" aria-hidden="true">${mast(27, 24, 170)}${jib(-30, 47, 40)}${P('M27 24L36 8L45 24z', Y)}${C(36, 8, 4, '#ff4a33', 'class="wks-l"')}<g class="wks-h" style="transform-origin:11px 40px">${S('M11 40V66', '#d9cdb4', 2)}${R(1, 66, 20, 16, '#a9713c')}${S('M3 68L19 80M19 68L3 80', '#7a4e26', 2)}</g>${man(14, 170, { h: 56, coat: '#e0702c', hat: 'hard', s: 2, a: 118, ac: 'wks-a', hold: S('M-9 33H9', '#8a5a2c', 3) + R(-13, 28, 8, 10, '#5b6468', 1) })}</svg>`

export function worksAt(p: Plan, L: Lang): string {
  if (!beta) return ''
  const wide = p.kind === 'wide'
  const [x, w, h] = wide ? [p.shaft.x + p.shaft.w - 184, 200, 260] : [0, 48, 170]
  return `<button type="button" class="wks" style="--x:${x};--y:${p.ground - (wide ? 162 : 106) - h};--w:${w};--h:${h}" aria-label="${T[L].open}">${wide ? crane(L) : small}</button>`
}
export function openWorks(from: HTMLElement): void {
  const L = getLang()
  const t = T[L]
  const box = document.createElement('dialog')
  box.className = 'bt-d wks-d'
  box.setAttribute('aria-labelledby', 'wks-h')
  const days = [...new Set(WORKS.map((w) => w.day))]
  box.innerHTML = `<i class="bt-r" aria-hidden="true"></i><form method="dialog"><h2 id="wks-h" tabindex="-1">${t.h}</h2><p>${t.p}</p>
    ${days.map((d) => `<h3>${new Date(`${d}T12:00:00`).toLocaleDateString(L, { day: 'numeric', month: 'long' })}</h3><ul>${WORKS.filter((w) => w.day === d).map((w) => `<li>${w[L]}</li>`).join('')}</ul>`).join('')}
    <div class="bt-a"><button class="bt-b">${t.close}</button><a class="bt-b is-l" href="#/contact">${t.tell}</a></div></form><i class="bt-r" aria-hidden="true"></i>`
  document.body.append(box)
  box.addEventListener('close', () => { box.remove(); if (from.isConnected) from.focus({ preventScroll: true }) })
  box.addEventListener('click', (e) => { if (e.target === box || (e.target as HTMLElement).closest('a')) box.close() })
  box.showModal()
  box.querySelector<HTMLElement>('h2')!.focus()
}
