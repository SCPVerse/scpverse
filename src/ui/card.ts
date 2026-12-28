// The badge, drawn. One picture for My folder (C4), for what the anomalies leave on it (I2), for what SCP-914 makes of it (I3),
// for the colour of the sector (I6) and for the image shown to friends (I8). A SCPVerse creation; the emblem is the wiki's.
import type { Lang } from '../i18n'
import { logoSvg } from './insignia'
import { foundingMedal } from '../data/founding'

export type SectorId = 'research' | 'containment' | 'taskforce' | 'antimemetics'
export interface Card {
  /** null = a paper pass: whoever has no account yet. */
  name: string | null
  /** What somebody without an account asked to be called. It is written on the paper pass. */
  call?: string
  since: string | null
  level: number
  rank: string
  sector: SectorId | null
  sectorName: string | null
  /** What SCP-914 did to it: 0 Rough … 4 Very Fine. */
  finish?: number | null
  rust?: boolean
  goo?: boolean
  /** A field that nobody remembers filling in. */
  blank?: boolean
  founder?: boolean
}
/** Band, dark ink of the band, wall behind it. */
export const SECTOR_INK: Record<SectorId | 'none', [string, string, string]> = {
  none: ['#e9b13c', '#1d1a16', '#1f4f63'], research: ['#2f8f83', '#07211d', '#17433f'], containment: ['#d9632b', '#2a0f04', '#4a2415'], taskforce: ['#7c8f3a', '#171c06', '#2f3a20'], antimemetics: ['#8b6fc4', '#180c33', '#33284f'],
}
const T = {
  en: { org: 'SCP FOUNDATION', pass: 'Day pass', visitor: 'Visitor', since: 'Since {d}', level: 'Level', none: 'No sector yet', until: 'Valid until 31 February', half: '4½', blank: 'In case of', knows: 'You are holding it upside down', other: 'Same weight, somebody else’s' },
  'pt-BR': { org: 'FUNDAÇÃO SCP', pass: 'Passe do dia', visitor: 'Visitante', since: 'Desde {d}', level: 'Nível', none: 'Ainda sem setor', until: 'Válido até 31 de fevereiro', half: '4½', blank: 'Em caso de', knows: 'Você está segurando de cabeça para baixo', other: 'Mesmo peso, outra pessoa' },
}
const esc = (s: string) => s.replace(/[&<>"']/g, (k) => `&#${k.charCodeAt(0)};`)
const F = "font-family=\"Archivo, sans-serif\""
const txt = (x: number, y: number, s: string, size: number, fill: string, w = 700, a = 'middle', more = '') => `<text x="${x}" y="${y}" ${F} font-size="${size}" font-weight="${w}" fill="${fill}" text-anchor="${a}" ${more}>${s}</text>`
const logo = (x: number, y: number, s: number, fill: string, o = 1) => logoSvg().replace('<svg ', `<svg x="${x}" y="${y}" width="${s}" height="${s}" style="color:${fill};fill:${fill}" fill="${fill}" opacity="${o}" `)
let nth = 0

/** The face of the card, 300 by 440. */
function face(c: Card, L: Lang): string {
  const t = T[L]
  const [band, onBand] = SECTOR_INK[c.sector ?? 'none']
  const f = c.finish ?? null
  const paper = c.name ? (f === 4 ? '#e9f1f4' : f === 3 ? '#fffdf6' : f === 2 ? '#dfe9e4' : '#fdf6e4') : '#efe2c2'
  const ink = '#1d1a16'
  const name = f === 2 && c.name ? c.name.split('-').reverse().join('-') : (c.name ?? (c.call ? esc(c.call) : t.visitor))
  const id = `cd${++nth}`
  const size = Math.min(37, 330 / Math.max(6, (c.name ?? c.call ?? name).length * 0.62))
  const metal = f === 4 ? `<defs><linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe6e8"/><stop offset=".3" stop-color="#f3d9ee"/><stop offset=".55" stop-color="#fdf3cf"/><stop offset=".8" stop-color="#c9d8f5"/><stop offset="1" stop-color="#d7f0d6"/></linearGradient></defs>` : ''
  return `${metal}<rect width="300" height="440" rx="${c.name ? 16 : 4}" fill="${f === 4 ? `url(#${id}m)` : paper}"/>
    ${f === 3 ? '<path d="M0 16A16 16 0 0 1 16 0H44L0 44zM300 16A16 16 0 0 0 284 0H256L300 44zM0 424A16 16 0 0 0 16 440H44L0 396zM300 424A16 16 0 0 1 284 440H256L300 396z" fill="#c9a04a"/>' : ''}
    <rect x="112" y="16" width="76" height="15" rx="7.5" fill="${ink}" opacity=".85"/>
    ${txt(150, 58, t.org, 15, ink, 800, 'middle', 'letter-spacing="1.2"')}
    ${f === 4 ? `<g class="cd-eye"><path d="M62 146Q150 62 238 146Q150 230 62 146z" fill="#fff" stroke="${ink}" stroke-width="7" stroke-linejoin="round"/><g class="cd-pupil">${logo(105, 101, 90, ink)}</g></g>` : `<g ${f === 2 ? 'transform="matrix(-1 0 0 1 300 0)"' : ''}>${logo(82, 74, 136, ink, c.name ? 1 : 0.42)}</g>`}
    ${txt(150, 252, name, size, ink, 800, 'middle', 'font-stretch="84%"')}
    ${txt(150, 278, f === 4 ? t.until : f === 2 ? t.other : c.since ? t.since.replace('{d}', c.since) : t.pass, 15.5, ink, 600)}
    ${c.blank ? `<path d="M30 296H270V322H30z" fill="none" stroke="${ink}" stroke-width="1.6" stroke-dasharray="4 4"/>${txt(40, 315, `${t.blank}`, 15, ink, 600, 'start')}<path d="M126 316H260" stroke="${ink}" stroke-width="1.4"/>` : ''}
    <path d="${c.name ? 'M0 334H300V424A16 16 0 0 1 284 440H16A16 16 0 0 1 0 424z' : 'M0 334H300V436A4 4 0 0 1 296 440H4A4 4 0 0 1 0 436z'}" fill="${band}"/>
    <rect x="20" y="350" width="74" height="74" fill="${onBand}"/>${txt(57, 403, f === 4 ? t.half : String(f === 3 ? Math.min(5, c.level + 1) : c.level), f === 4 ? 38 : 52, band, 850)}
    ${txt(108, 368, t.level, 15, onBand, 700, 'start')}${txt(108, 391, c.rank, Math.min(21, 330 / Math.max(12, c.rank.length)), onBand, 800, 'start')}${txt(108, 415, c.sectorName ?? t.none, 15, onBand, 600, 'start')}`
}
const RUST = '<g opacity=".93"><path d="M0 0H300V20Q276 40 262 22 246 62 226 26 208 44 192 18 158 34 140 14 98 30 82 12 60 48 42 24 24 70 0 84z" fill="#4a2416"/><path d="M0 0H300V9Q262 26 240 9 200 26 168 7 120 20 88 6 48 28 30 14 16 40 0 52z" fill="#24120c"/><path d="M300 210Q272 232 286 262 262 292 288 318 268 352 300 372z" fill="#4a2416"/><path d="M300 228Q286 250 293 276 282 300 300 330z" fill="#24120c"/><g fill="#6b3a22"><circle cx="248" cy="52" r="5"/><circle cx="30" cy="106" r="7"/><circle cx="18" cy="128" r="4"/><circle cx="262" cy="236" r="6"/></g></g>'
const GOO = '<g transform="translate(300 0) scale(-1 1)"><path d="M0 440V330Q10 306 24 330 30 372 40 346 52 318 66 350 70 412 82 392 92 366 104 398 110 440 110 440z" fill="#f58a1f"/><path d="M8 344q7-16 13 0v20q-6 8-13 0zM48 350q6-10 11 0v14q-5 7-11 0z" fill="#ffc37a"/><circle cx="132" cy="430" r="9" fill="#f58a1f"/><circle cx="129" cy="427" r="3" fill="#ffc37a"/></g>'

/** The whole picture: clip, card, medal, and the marks on top. `still` leaves out what only moves on the page. */
export function cardSvg(c: Card, L: Lang, more = ''): string {
  const id = `cx${++nth}`
  const f = c.finish ?? null
  const body = face(c, L)
  const marks = `${c.rust ? RUST : ''}${c.goo ? GOO : ''}`
  // Rough: five strips that no longer fit; Coarse: taken apart with care, each part in its place on the tray
  const cuts = f === 0
    ? [['M-10 -10H112L88 60 120 118 70 190-10 176z', -9, -6, -4], ['M112-10H310V96L214 138 120 118 88 60z', 11, -9, 5], ['M-10 176L70 190 120 118 214 138 186 226 206 300 96 318-10 290z', -4, 5, -2], ['M310 96V330L206 300 186 226 214 138z', 13, 6, 7], ['M-10 290L96 318 206 300 310 330V450H-10z', 1, 17, 2]]
    : f === 1 ? [['M-10 -10H310V66H-10z', 0, -12, 0], ['M-10 66H310V222H-10z', 0, -2, 0], ['M-10 222H310V328H-10z', 0, 8, 0], ['M-10 328H310V450H-10z', 0, 20, 0]] : null
  const inner = cuts ? cuts.map(([d, x, y, r], i) => `<clipPath id="${id}${i}"><path d="${d}"/></clipPath><g transform="translate(${x} ${y}) rotate(${r} 150 220)"><g clip-path="url(#${id}${i})"><g>${body}${marks}</g></g></g>`).join('') : `<clipPath id="${id}c"><rect width="300" height="440" rx="${c.name ? 16 : 4}"/></clipPath>${body}<g clip-path="url(#${id}c)">${marks}</g>`
  const medal = c.founder ? foundingMedal().replace('<svg ', '<svg x="214" y="24" width="78" height="86" ') : ''
  return `<svg class="cd" viewBox="-16 -44 332 ${f === 0 || f === 1 ? 516 : 500}" ${more}><path d="M132 -44H168V8H132z" fill="${SECTOR_INK[c.sector ?? 'none'][0]}"/><path d="M128 2H172V22H128z" fill="#8d979c"/><path d="M128 2H172V9H128z" fill="#c8d0d3"/>${inner}${medal}</svg>`
}

/** I8: the picture for friends. Made on this device; the code of the badge is not in the data that gets here. */
export async function cardImage(c: Card, L: Lang, lines: string[]): Promise<Blob | null> {
  const [band, , wall] = SECTOR_INK[c.sector ?? 'none']
  const big = lines[0] ?? ''
  const words = big.split(' ')
  const rows: string[] = ['']
  for (const w of words) (rows[rows.length - 1] + w).length > 11 && rows[rows.length - 1] ? rows.push(w) : (rows[rows.length - 1] += `${rows[rows.length - 1] ? ' ' : ''}${w}`)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1200" height="1200" viewBox="0 0 1200 1200"><!--font--><rect width="1200" height="1200" fill="${wall}"/><path d="M0 1010H1200V1200H0z" fill="${band}"/>
    <g transform="translate(600 90) rotate(3 280 420) scale(1.66)">${cardSvg(c, L, 'x="0" y="0" width="332" height="500"')}</g>
    ${rows.slice(0, 6).map((r, i) => txt(70, 250 + i * 78, r, 70, '#fff8ea', 850, 'start', 'font-stretch="78%"')).join('')}
    ${lines.slice(1, 4).map((r, i) => txt(70, 250 + Math.min(6, rows.length) * 78 + 20 + i * 46, r, 31, '#fff8ea', 600, 'start')).join('')}
    ${txt(70, 1128, 'scpverse.com', 62, SECTOR_INK[c.sector ?? 'none'][1], 850, 'start')}</svg>`
  return toPng(svg)
}

/** Any drawing of ours as a picture, with our own type inside it. The place of the type is marked in the drawing. */
export async function toPng(drawing: string): Promise<Blob | null> {
  const font = await fetch(`${import.meta.env.BASE_URL}fonts/archivo-latin.woff2`).then((r) => r.blob()).then((b) => new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsDataURL(b) })).catch(() => '')
  const svg = drawing.replace('<!--font-->', `<style>@font-face{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url(${font})}</style>`)
  const img = new Image()
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    img.src = url
    await img.decode()
    const cv = document.createElement('canvas')
    cv.width = img.naturalWidth
    cv.height = img.naturalHeight
    cv.getContext('2d')!.drawImage(img, 0, 0)
    return await new Promise((ok) => cv.toBlob(ok, 'image/png'))
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}
