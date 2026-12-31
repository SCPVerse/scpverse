// The three doors, chosen by what one wants to feel. The page of one minute ends with them (src/views/first/index.ts), and
// they stand again at the top of the files (src/views/files/index.ts), for whoever comes back and still does not know where to start.
import type { Lang } from '../i18n'
import { tr as x } from './room'
import type { Text } from './scp-page'

export interface Door { id: string; sign: Text; go: Text; c: string; art: string }
export const DOORS: Door[] = [
  { id: 'laugh', sign: x('To laugh', 'Para rir'), go: x('I want to laugh', 'Quero rir'), c: '#f0b53a', art: '<path d="M-34-2q34 44 68 0z"/><circle cx="-22" cy="-24" r="7"/><circle cx="22" cy="-24" r="7"/>' },
  { id: 'classics', sign: x('To be scared', 'Para se assustar'), go: x('I want to be scared', 'Quero me assustar'), c: '#b3311d', art: '<path d="M-42 0q42-38 84 0-42 38-84 0z" fill="#fff3da"/><circle r="14"/>' },
  { id: 'cry', sign: x('To cry a little', 'Para chorar'), go: x('I want to cry a little', 'Quero chorar um pouco'), c: '#2f7285', art: '<path d="M0-40q28 36 28 54a28 28 0 0 1-56 0q0-18 28-54z" fill="#fff3da"/>' },
]
const word = (tx: number, y: number, s: string) => `<text x="${tx}" y="${y}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="21" fill="#24140f">${s}</text>`
/** The leaf of a door, 160 by 332: its colour, its drawing and the sign with its name. */
export const leaf = (d: Door, L: Lang) => `<g class="fd-leaf"><path d="M0 0h160v332H0z" fill="${d.c}"/><path d="M0 0h160v7H0zM0 0h7v332H0z" fill="#fff" opacity=".22"/><path d="M148 0h12v332h-12z" opacity=".2"/><path d="M20 24h114v150H20zM20 294h114v22H20z" opacity=".13"/><path d="M20 170h114v4H20zM130 24h4v150h-4zM20 312h114v4H20z" fill="#fff" opacity=".3"/><g transform="translate(77 100)" fill="#17110d">${d.art}</g><path d="M133 176h16v40h-16z" fill="#a87716"/><circle cx="141" cy="192" r="8.500" fill="#f3cf6a"/><circle cx="139" cy="189" r="3" fill="#fff6d8"/><path d="M12 220h118v68H12z" opacity=".25"/><path d="M10 214h120v68H10z" fill="#fff3da"/><path d="M10 278h120v4H10z" fill="#d9c49a"/><circle cx="18" cy="222" r="2.200" fill="#a08a62"/><circle cx="122" cy="222" r="2.200" fill="#a08a62"/>${d.sign[L].split(' ').reduce<string[]>((l, w) => (l.length && (l[l.length - 1] + w).length < 9 ? [...l.slice(0, -1), `${l[l.length - 1]} ${w}`] : [...l, w]), []).slice(0, 2).map((w, j, l) => word(70, (l.length > 1 ? 241 : 255) + j * 28, w)).join('')}</g>`
