// The three doors, chosen by what one wants to feel. The page of one minute ends with them (src/views/minute.ts), and
// they stand again at the top of the files (src/views/files.ts), for whoever comes back and still does not know where to start.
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
export const leaf = (d: Door, L: Lang) => `<g class="fd-leaf"><path d="M0 0h160v332H0z" fill="${d.c}"/><path d="M126 0h34v332h-34z" fill="#0002"/><g transform="translate(76 106)" fill="#17110d">${d.art}</g><circle cx="140" cy="182" r="8" fill="#fff3da"/><path d="M10 214h120v66H10z" fill="#fff3da"/>${d.sign[L].split(' ').reduce<string[]>((l, w) => (l.length && (l[l.length - 1] + w).length < 9 ? [...l.slice(0, -1), `${l[l.length - 1]} ${w}`] : [...l, w]), []).slice(0, 2).map((w, j, l) => word(70, (l.length > 1 ? 241 : 255) + j * 28, w)).join('')}</g>`
