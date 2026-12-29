// P10. Where every room of the Site is. Two hand-made plans: "wide" (1440 units across) and "tall" for phones
// (390 units). A room is found by its key: the number of an SCP, or the address of a page ("" → "monitor").
import { rooms, slug, type Floor, type Room } from '../data/rooms'
import type { Shape } from './site-art'

export const keyOf = (href: string) => slug(href).replace(/^scp-/, '')
export const isScp = (k: string) => /^\d+$/.test(k)
export interface Slot { x: number; y: number; w: number; h: number }
export interface Hall extends Slot { floor: Floor }
export interface Plan { kind: 'wide' | 'tall'; W: number; H: number; ground: number; slots: Record<string, Slot>; halls: Hall[]; shaft: { x: number; w: number }; lib: Slot; deep: number }
export const FLOOR_ORDER: Floor[] = ['ops', 'files', 'teams', 'near', 'far', 'keter']

export const SHAPE: Record<string, Shape> = { monitor: 'dome', owners: 'vault', '1230': 'vault', '2317': 'vault', '990': 'vault', '049': 'vault', '999': 'round', '330': 'round', '3001': 'cave', '3000': 'tank', tapes: 'round', years: 'roof' }

const wide = (): Plan => {
  const s: Record<string, Slot> = {}
  const put = (t: string) => t.trim().split('\n').forEach((l) => { const [k, x, y, w, h] = l.trim().split(/\s+/); s[k] = { x: +x, y: +y, w: +w, h: +h } })
  put(`
    monitor 184 30 300 350
    dispatch 496 58 236 155
    cameras 744 58 176 155
    shift 932 58 186 155
    cleaning 496 225 132 155
    daily 640 225 124 155
    bench 776 225 164 155
    taste 952 225 166 155
    years 1180 72 222 112
    archive 1180 196 222 118
    timeline 1180 326 222 126
    files 184 564 400 330
    tapes 596 564 400 196
    trails 596 772 190 122
    second 798 772 198 122
    board 1008 564 210 196
    create 1230 564 186 150
    compare 1008 772 252 122
    mtf 184 1008 322 200
    factions 518 1008 354 200
    seized 884 1008 204 200
    owners 1100 1008 174 200
    site-43 1286 936 130 494
    914 184 1322 380 330
    294 576 1322 214 160
    999 802 1322 256 160
    079 1070 1322 204 160
    426 576 1494 150 158
    1171 738 1494 196 158
    662 946 1494 200 158
    1762 1158 1494 258 158
    330 184 1664 170 150
    2295 366 1664 222 150
    1230 600 1664 218 150
    1437 1216 1664 200 340
    173 184 1928 336 170
    096 532 1928 176 170
    049 720 1928 232 170
    895 964 1928 240 170
    3008 184 2110 420 170
    3001 616 2110 174 170
    093 802 2110 186 170
    5000 1000 2110 204 170
    087 1216 2016 200 1164
    3000 184 2394 220 548
    682 416 2394 420 200
    106 848 2394 172 200
    2317 1032 2394 172 200
    939 416 2606 222 160
    055 650 2606 152 160
    5031 814 2606 200 160
    2521 1026 2606 178 160
    2006 416 2778 206 164
    990 634 2778 190 164
    4999 836 2778 188 164
    4666 1036 2778 168 164`)
  return {
    kind: 'wide', W: 1440, H: 3180, ground: 452, slots: s, shaft: { x: 96, w: 70 }, lib: { x: 1168, y: 60, w: 246, h: 392 }, deep: 2954,
    halls: [{ floor: 'ops', x: 184, y: 392, w: 934, h: 60 }, { floor: 'files', x: 184, y: 492, w: 946, h: 60 }, { floor: 'teams', x: 184, y: 936, w: 1090, h: 60 }, { floor: 'near', x: 184, y: 1250, w: 1090, h: 60 }, { floor: 'far', x: 184, y: 1856, w: 1020, h: 60 }, { floor: 'keter', x: 184, y: 2322, w: 1020, h: 60 }],
  }
}

/** A row: its height, then rooms side by side. [key, share] gives a bigger share; an inner list of keys is a stack. */
type Col = string | [string, number] | { stack: string[]; share?: number }
const TALL: Record<Floor, [number, ...Col[]][]> = {
  library: [],
  ops: [[156, ['dispatch', 1.15], 'cameras'], [150, 'shift', 'cleaning'], [146, 'daily', 'bench'], [150, 'taste']],
  files: [[214, 'files'], [176, 'tapes'], [160, 'board', 'create'], [146, 'trails', 'second'], [146, 'compare']],
  teams: [[170, 'mtf'], [186, 'factions'], [306, { stack: ['seized', 'owners'], share: 1.35 }, 'site-43']],
  near: [[236, '914'], [164, ['294', 1.1], '999'], [152, '079', '426'], [152, '1171', '662'], [156, '2295', ['1762', 1.1]], [318, { stack: ['330', '1230'] }, '1437']],
  far: [[176, '173'], [164, '096', ['049', 1.2]], [168, '3008'], [156, '895', '3001'], [156, '093', '5000'], [330, '087']],
  keter: [[190, '682'], [330, { stack: ['106', '2317'] }, '3000'], [156, '939', '055'], [156, '5031', '2521'], [156, '2006', '990'], [160, '4999', '4666']],
}
const tall = (): Plan => {
  const X = 54
  const W = 330
  const gap = 8
  const s: Record<string, Slot> = { monitor: { x: X, y: 24, w: 208, h: 292 }, years: { x: 272, y: 48, w: 110, h: 104 }, archive: { x: 272, y: 158, w: 110, h: 104 }, timeline: { x: 272, y: 268, w: 110, h: 104 } }
  const halls: Hall[] = []
  let y = 324
  let ground = 0
  for (const floor of FLOOR_ORDER) {
    halls.push({ floor, x: X, y, w: floor === 'ops' ? 208 : W, h: 48 })
    y += 48 + gap
    if (floor === 'ops') { ground = y - gap; y += 18 }
    for (const [h0, ...cols] of TALL[floor]) {
      const h = h0 + 10
      const share = (c: Col) => (typeof c === 'string' ? 1 : Array.isArray(c) ? c[1] : c.share ?? 1)
      const sum = cols.reduce((a, c) => a + share(c), 0)
      let x = X
      for (const c of cols) {
        const w = ((W - gap * (cols.length - 1)) * share(c)) / sum
        const ks = typeof c === 'string' ? [c] : Array.isArray(c) ? [c[0]] : c.stack
        const kh = (h - gap * (ks.length - 1)) / ks.length
        ks.forEach((k, i) => (s[k] = { x: Math.round(x), y: Math.round(y + i * (kh + gap)), w: Math.round(w), h: Math.round(kh) }))
        x += w + gap
      }
      y += h + gap
    }
    y += 26
  }
  return { kind: 'tall', W: 390, H: y + 90, ground, slots: s, halls, shaft: { x: 6, w: 40 }, lib: { x: 268, y: 42, w: 118, h: 332 }, deep: y - 10 }
}

export interface Placed { room: Room | null; key: string; slot: Slot; floor: Floor }
/** The plan with today's rooms in it. A place whose page does not exist yet comes back with room: null; a room
 *  nobody has placed yet gets a door at the end of its own floor, so nothing in the registry is ever unreachable. */
export function plan(kind: 'wide' | 'tall'): Plan & { list: Placed[] } {
  const p = kind === 'wide' ? wide() : tall()
  const have = new Map(rooms.map((r) => [keyOf(r.href), r]))
  const list: Placed[] = rooms.filter((r) => p.slots[keyOf(r.href)]).map((r) => ({ room: r, key: keyOf(r.href), slot: p.slots[keyOf(r.href)], floor: r.floor }))
  for (const [key, slot] of Object.entries(p.slots)) if (!have.has(key)) list.push({ room: null, key, slot, floor: floorAt(p, slot.y) })
  // the building grows by itself: rooms without a place get new rows at the end of their own floor, and everything
  // below moves down. What crosses the new rows (the stairwell of 087, the hole of 1437) gets deeper.
  const per = kind === 'wide' ? 4 : 2
  const x0 = kind === 'wide' ? 184 : 54
  const full = kind === 'wide' ? 1020 : 330
  const w = (full - 12 * (per - 1)) / per
  const extra = rooms.filter((r) => !p.slots[keyOf(r.href)])
  const at = new Map(p.halls.map((h) => [h.floor, h]))
  for (const floor of [...FLOOR_ORDER].reverse()) {
    const mine = extra.filter((r) => (at.has(r.floor) ? r.floor : 'keter') === floor)
    if (!mine.length) continue
    const next = at.get(FLOOR_ORDER[FLOOR_ORDER.indexOf(floor) + 1])
    const tops = list.filter((l) => l.floor === floor && l.slot.x < x0 + full - 40 && (!next || l.slot.y + l.slot.h <= next.y)).map((l) => l.slot.y + l.slot.h)
    const y = Math.max(at.get(floor)!.y + 60, ...tops) + 12
    const up = Math.ceil(mine.length / per) * 172
    const moved = new Set<Slot>([...p.halls, ...Object.values(p.slots), ...list.map((l) => l.slot)])
    for (const o of moved) if (o.y >= y - 6) o.y += up
      else if (o.y + o.h > y) o.h += up
    p.deep += up
    p.H += up
    mine.forEach((room, i) => {
      const row = Math.floor(i / per)
      // a last row with fewer doors gets wider ones
      const n = Math.min(per, mine.length - row * per)
      const wide = n < per ? Math.min(504, (full - 12 * (n - 1)) / n) : w
      list.push({ room, key: keyOf(room.href), floor, slot: { x: x0 + (i % per) * (wide + 12), y: y + row * 172, w: wide, h: 160 } })
    })
  }
  return { ...p, list }
}
const floorAt = (p: Plan, y: number): Floor => [...p.halls].reverse().find((h) => h.y <= y)?.floor ?? 'ops'
