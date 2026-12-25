// Rooms that live in a file of their own, src/views/pages/scp<n>-room.ts. A file that exists is already in the building,
// in the corridor and in any other view that asks site-art-index.ts: there is nothing to register. What it may export:
//   export const room348: Draw = (w, h, L) => …        the drawing (needed); import only from '../site-art'
//   export const ink348 = ['#c98a6b', '#4a83bb']       wall and accent; left out, the wall is read from the drawing
//   export const shape348: Shape = 'round'             the outline of the room; left out, a box
//   export const note348: Text = { en, 'pt-BR' }       the handwritten note taped beside the door, in the corridor
//   export const hear348 = 'copo'                      a name of samples-list.ts, heard when somebody comes near
// Ids inside the SVG (clipPath, gradient) are shared by the whole page: put the number in them. Classes that move
// (a-bob, a-sway, a-rise, hv, ht, sn…) are listed in rooms.css.
import type { Text } from '../ui/scp-page'
import type { Draw, Shape } from './site-art'

export interface OwnRoom { draw: Draw; ink: [string, string]; shape?: Shape; note?: Text; hear?: string }

// the three left out hold the furniture of a page and no drawing for the building
const files = import.meta.glob<Record<string, unknown>>(['./pages/scp*-room.ts', '!./pages/scp662-room.ts', '!./pages/scp682-room.ts', '!./pages/scp4999-room.ts'], { eager: true })
export const OWN: Record<string, OwnRoom> = {}
for (const [path, m] of Object.entries(files)) {
  const n = path.match(/scp(\d+)-room/)![1]
  const draw = m[`room${n}`] as Draw | undefined
  if (typeof draw !== 'function') continue
  let ink = m[`ink${n}`] as [string, string] | undefined
  if (!ink) {
    let wall = '#7d8a90'
    try { wall = draw(300, 206, 'en').match(/fill="(#[0-9a-f]{6})"/i)?.[1] ?? wall } catch { /* it will show when drawn */ }
    ink = [wall, '#ffcf5a']
  }
  OWN[n] = { draw, ink, shape: m[`shape${n}`] as Shape | undefined, note: m[`note${n}`] as Text | undefined, hear: m[`hear${n}`] as string | undefined }
}
