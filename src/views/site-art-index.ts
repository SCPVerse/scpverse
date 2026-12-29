// P10, and ready for P11. Every room of the Site as one description that any view can draw: rooms.ts places them in
// the cutaway; a corridor can put the same drawing behind a door's window, with the room's own colours on the door.
//   const r = siteRooms().find((r) => r.key === '173')
// A new room needs no line here: see site-art-more.ts.
//   r.svg(120, 120, 'pt-BR')  → the room at that size;  r.wall, r.accent → its colours;  r.floor, r.w, r.h → its place
import type { Lang } from '../i18n'
import { rooms, type Floor, type Room } from '../data/rooms'
import { box, C, dk, man, P, R, S, T, type Draw, type Shape } from './site-art'
import { OPS } from './site-art-ops'
import { NEAR } from './site-art-near'
import { DEEP } from './site-art-deep'
import { OWN } from './site-art-more'
import { isScp, keyOf, plan, SHAPE } from './rooms-plan'

/** wall, accent */
const INK: Record<string, [string, string]> = {
  monitor: ['#2a2019', '#ffb547'], cleaning: ['#e9d9b8', '#c2412d'], dispatch: ['#6d7a3c', '#e23f2a'], cameras: ['#17212a', '#93b0a4'], shift: ['#2b3a63', '#ffcf5a'], daily: ['#1c5a53', '#e8c17e'], bench: ['#c9d4cf', '#c2603a'], taste: ['#a64b58', '#ffcf5a'],
  files: ['#d99a34', '#6b3d1c'], tapes: ['#5a2338', '#c2412d'], board: ['#7a4a2c', '#d32a1e'], trails: ['#3b6e6a', '#ffcf5a'], second: ['#7d8f9c', '#e0702c'], compare: ['#e3c9a0', '#1f6d68'], create: ['#7a5a9a', '#ffcf5a'], night: ['#2c6a94', '#ffb547'], depot: ['#2a6a55', '#c2412d'], 'tale-bees': ['#d8a63a', '#1d1512'],
  mtf: ['#7f8d5c', '#23301f'], factions: ['#e9d6b4', '#c4141f'], seized: ['#c4b494', '#c2281a'], owners: ['#1f2a3a', '#c2281a'], 'site-43': ['#5b4038', '#e0a13a'], timeline: ['#f0d3a2', '#a83a26'], years: ['#8fb3a4', '#a83a26'], archive: ['#7d3f4c', '#e0a13a'],
  '914': ['#1f5148', '#c8743c'], '294': ['#1f8080', '#b3242f'], '999': ['#f6d3a8', '#f58a1f'], '079': ['#8a5130', '#d3c29c'], '426': ['#e8b7a0', '#aeb9bf'], '1171': ['#5f7fa3', '#cfe6ea'], '330': ['#efe2ef', '#d4627a'], '662': ['#2f5a48', '#dfe6ea'], '1762': ['#4d7fa0', '#c08a52'], '2295': ['#a9cfc0', '#c9905a'], '1230': ['#3a4f7a', '#6fb56a'], '1437': ['#c7b299', '#e0a13a'],
  '173': ['#9b9484', '#e0702c'], '096': ['#48525c', '#a9b6bf'], '049': ['#5c4a3a', '#e9e0cc'], '895': ['#5a5f73', '#c2281a'], '3008': ['#eef1ea', '#1f4f9a'], '3001': ['#2b1218', '#ff5a44'], '093': ['#7a8a5a', '#c2281a'], '5000': ['#39465a', '#a9b5c6'], '087': ['#b7c2b0', '#7f8c7e'],
  '682': ['#a5402f', '#b9cc2c'], '106': ['#6f7a78', '#5a2f18'], '2317': ['#c9bfa9', '#8a5430'], '055': ['#b9bdb6', '#8a8e87'], '939': ['#4a1a1e', '#ff6a5a'], '5031': ['#6a7fa0', '#ffcf5a'], '2521': ['#e6e0d0', '#101016'], '2006': ['#4f3f7a', '#ff9a3c'], '990': ['#26305a', '#8f9ad0'], '3000': ['#176270', '#4a8f76'], '4999': ['#5f7488', '#ffcf7a'], '4666': ['#7a4632', '#c2412d'],
}
/** A place that has no drawing of its own yet: a guard beside a shut door. */
const plain = (n: string): Draw => (w, h) => box(w, h, '#7d8a90', '#454f55', { dado: '#6d7a80' }) + R(w * 0.32, 18, w * 0.36, h - 32, '#4a555b') + R(w * 0.35, 23, w * 0.3, h - 37, '#a5b1b5') + T(w * 0.5, h * 0.42, n, Math.min(22, w * 0.11), '#2a3338') + C(w * 0.61, h * 0.6, 3, '#ffcf5a') + man(w * 0.84, h - 9, { f: -1, coat: '#2a3a4a', hat: 'cap', s: 0 })
/** The page is still being built: boards, tape, a bucket. */
export const works: Draw = (w, h) => box(w, h, '#6b625a', '#3d3732', { dado: '#5f564f' }) + R(w * 0.3, 18, w * 0.4, h - 32, '#3d3732') + R(w * 0.33, 23, w * 0.34, h - 37, '#8f857a') + P(`M${w * 0.22} ${h * 0.36}L${w * 0.78} ${h * 0.52}l-2 12L${w * 0.22 - 2} ${h * 0.36 + 12}zM${w * 0.78} ${h * 0.32}L${w * 0.22} ${h * 0.58}l2 12L${w * 0.78 + 2} ${h * 0.32 + 12}z`, '#c09158') + S(`M12 ${h * 0.74}H${w - 12}`, '#ffcf5a', 7) + S(`M14 ${h * 0.74}H${w - 14}`, dk('#1d1512', 0), 7, 'stroke-dasharray="1 17"') + R(w * 0.12, h - 22, 15, 13, '#5a8fa8', 1)

export const drawOf = (key: string): Draw => OPS[key] ?? NEAR[key] ?? DEEP[key] ?? OWN[key]?.draw ?? plain(key)
export const shapeOf = (key: string): Shape => SHAPE[key] ?? OWN[key]?.shape ?? 'box'
export interface SiteRoom { key: string; href: string; room: Room; floor: Floor; kind: 'room' | 'scp' | 'library'; x: number; y: number; w: number; h: number; shape: Shape; wall: string; accent: string; draw: Draw; svg(w: number, h: number, L: Lang): string }
/** All the rooms with a page, floor by floor, from left to right as they are in the building. */
export function siteRooms(): SiteRoom[] {
  const at = new Map(plan('wide').list.map((p) => [p.key, p.slot]))
  return rooms.map((room) => {
    const key = keyOf(room.href)
    const s = at.get(key)!
    const draw = drawOf(key)
    const [wall, accent] = INK[key] ?? OWN[key]?.ink ?? ['#7d8a90', '#ffcf5a']
    return { key, href: room.href, room, floor: room.floor, kind: room.floor === 'library' ? 'library' as const : isScp(key) ? 'scp' as const : 'room' as const, ...s, shape: shapeOf(key), wall, accent, draw, svg: (w: number, h: number, L: Lang) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${draw(w, h, L)}</svg>` }
  }).sort((a, b) => a.y - b.y || a.x - b.x)
}
