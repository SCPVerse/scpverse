// P16: every file gets its own cover. The files people love have a drawing made for them (data/emblems.ts, loaded
// apart); the others get an object picked from the words of the title and the subjects, in one of many compositions.
import type { FileRow } from '../data/files'
import { generic } from './cover-pick'
import { PAL, type Emblems } from './cover-ink'

/** wall, ink, accent for each class. */
export const INKS: [string, string, string][] = [
  ['#1d7a55', '#f6e9cb', '#f3b53f'], ['#eba823', '#1d1a16', '#cf3d24'], ['#c22f1d', '#f6e9cb', '#1d1a16'], ['#28407f', '#f6e9cb', '#ff8f5a'], ['#1b181a', '#e4402a', '#f6e9cb'],
  ['#5d4a8a', '#f6e9cb', '#f3b53f'], ['#87938c', '#1d1a16', '#f6e9cb'], ['#d9cdb0', '#1d1a16', '#1d7a55'], ['#5b5550', '#d9cdb0', '#c22f1d'], ['#a5b6c4', '#1d1a16', '#c22f1d'], ['#2f5560', '#f6e9cb', '#ff8f5a'],
]
export const inksOf = (cls: number) => INKS[cls < 0 ? 10 : cls]

/** A file from the list brings its title. An anomaly invented by the visitor does not, so it never wears a real file's drawing. */
type Row = Pick<FileRow, 'id' | 'cls' | 'tags'> & Partial<Pick<FileRow, 'title'>>

// worn ink: small gaps in the print, the same plate turned four ways
const WORN = (() => {
  let s = 7
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  let d = ''
  for (let i = 0; i < 96; i++) {
    // a crumb with four uneven sides, turned any way
    const k = 0.7 + r() * r() * 2.6
    const t = r() * 1.6
    const at = (q: number, z: number) => `${(Math.cos(t + q) * k * z).toFixed(1)} ${(Math.sin(t + q) * k * z).toFixed(1)}`
    d += `M${Math.round(r() * 400)} ${Math.round(r() * 600)}l${at(0, 1.5)}l${at(1.2, 0.9)}l${at(2.9, 1.3)}z`
  }
  return d
})()
const TURN = ['', 'translate(400 0) scale(-1 1)', 'translate(0 600) scale(1 -1)', 'translate(400 600) scale(-1 -1)']

const digits = (id: string, ink: string) =>
  `<text x="24" y="566" fill="${ink}" font-family="Archivo,sans-serif" font-weight="800" font-size="${id.length > 3 ? 146 : 184}" textLength="352" lengthAdjust="spacingAndGlyphs">${id}</text>`

function inside(f: Row, num: boolean): string {
  const c = PAL[f.cls < 0 ? 10 : f.cls]
  const own = f.title === undefined ? undefined : table?.[f.id]
  const [ground, ink, draw, band] = own ?? generic(f, c)
  return `<path d="M0 0h400v600H0z" fill="${c[ground]}"/>${draw(c)}${num ? (band?.(c) ?? digits(f.id, c[ink])) : ''}<path d="${WORN}" fill="${c[ground]}" transform="${TURN[Number(f.id) % 4] ?? ''}"/>`
}

let table: Emblems | null = null
/** Covers drawn before the drawings arrived. */
const early: [Row, boolean][] = []
void import('../data/emblems')
  .then((m) => {
    table = m.EMBLEMS
    const swap = () =>
      document.querySelectorAll<SVGElement>('svg.cov[data-e]').forEach((e) => {
        const [f, num] = early[Number(e.dataset.e)]
        e.removeAttribute('data-e')
        if (table![f.id]) e.innerHTML = inside(f, num)
      })
    swap()
    // a room may still be about to hang what it drew a moment ago
    for (const ms of [120, 900]) setTimeout(swap, ms)
  })
  .catch(() => {
    // no drawings today: the picked objects stay
    table ??= {}
  })

/** The cover as SVG. `num` puts the number on it. */
export function cover(f: Row, num = true): string {
  const wait = !table && f.title !== undefined ? ` data-e="${early.push([f, num]) - 1}"` : ''
  return `<svg class="cov" viewBox="0 0 400 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"${wait}>${inside(f, num)}</svg>`
}
