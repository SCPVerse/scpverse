// SCP-3008, rebuilt: where the things with a name are, on each of the three days.
import { P, type RGB } from './pv3008-kit'
import type { Dept, Plan } from './pv3008-shop'

const Q = Math.PI / 2
type Add = Plan['add']
/** Your room closes the end of the first aisle: from the bed you see all of it. */
export const ROOM = { x: 0, z: -58, bed: { x: -1.9, z: -62.1 }, in: { x: 0.3, z: -60.6 } }
export const MARKS: [number, number][] = [[-1.36, -58], [0, -58], [1.36, -58]]
export const TOWN = { x: -70, z: -56, wall: -60, bed: { x: -65, z: -47.4 } }
export const MARKS2: [number, number][] = [[-60.75, -52.28], [-60.75, -49.72]]
export const PILE = { x: -56, z: -118 }
export const DOOR = { x: 9, z: -112 }
export const PHONES: [number, number, number][] = [[-26.2, -64, -Q], [-29.8, -84, Q], [-26.2, -104, -Q]]

const room: Add = [
  ...[0, 1, 2, 3, 4].flatMap((i): Add => [['divisa', -3, -58.5 - i, Q, P.sage], ['divisa', 3, -58.5 - i, Q, P.sage]]),
  ...[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x): Add[0] => ['divisa', x, -63.45, 0, P.sage]),
  ['divisa', -2.55, -58, 0, P.cream], ['divisa', 2.55, -58, 0, P.cream],
  ['cama', ROOM.bed.x, ROOM.bed.z, 0, P.plum], ['criado', -0.75, -63.1, 0], ['luminaria', 2.6, -62.9, 0], ['tapete', 0.5, -60.7, 0, P.coral],
]
const roomClear = { x0: -3.7, x1: 3.7, z0: -65.4, z1: -57.4 }
const roomBoard = { id: '~vaga', x: 0, y: 2.98, z: -57.95, ry: 0, w: 1.7 }
const alarm: [number, number, number, number, number] = [-0.75, 0.66, -62.98, 0, 0.42]

export function first(door: boolean): Plan {
  const depts: Record<string, Dept | null> = { '0,-1': 'luminarias', '-1,-1': 'salas', '0,-2': 'estoque', '-1,-2': 'estantes', '-1,-3': null, '0,-3': 'cozinhas', '-1,-4': 'estoque', '0,-4': 'estoque', '-1,0': 'quartos', '0,0': 'roupeiros', '-1,-5': 'quartos', '0,-5': 'salas', '0,-6': 'estoque', '-1,-6': 'estoque' }
  const add: Add = [...room,
    ['criado', 2.15, -5, -Q],
    ['telefone', 2.35, -42.6, -Q],
    // the restaurant: a counter to the walkway and tables behind it
    ['comida', -2.75, -35, Q], ['comida', -2.75, -31.7, Q],
    ...[-32, -35.5, -38.5].flatMap((z): Add => [-6, -9.6].flatMap((x): Add => [['mesa', x, z, 0], ['cadeira', x - 0.4, z - 0.75, 0, P.persimmon], ['cadeira', x + 0.4, z + 0.75, Math.PI, P.persimmon], ['pendente', x, z, 0, P.persimmon]])),
    // somebody had begun to bring things
    ['estante', -1.7, -50.6, Q], ['sofa', 1.45, -51, -Q, P.teal], ['estante2', 1.72, -47.6, -Q], ['roupeiro', -1.62, -46.8, Q, P.cream], ['comoda', 2.65, -59.7, -Q, P.mustard], ['poltrona', 2.2, -61.5, -Q, P.coral], ['estante', -2.7, -60.2, Q],
  ]
  if (door) add.push(['portal', 0, 6.6, Math.PI], ['folha', -0.9, 6.52, 0], ['folha', 0.9, 6.52, 0])
  else for (const x of [-1.9, -0.63, 0.63, 1.9]) add.push([x > 0 && x < 1 ? 'estante2' : 'estante', x, 6.3, Math.PI])
  for (const x of [-2.6, 2.6]) add.push(['divisa', x, 6.6, 0, P.cream])
  return { seed: 11, dept: depts, clear: [{ x0: -3.2, x1: 3.2, z0: 4.4, z1: 9 }, roomClear, { x0: 1.9, x1: 2.9, z0: -6, z1: -4 }, { x0: 2, x1: 3.2, z0: -43.4, z1: -41.8 }], add, boards: [roomBoard, { id: '!comida', x: -2.1, y: 3.1, z: -33.4, ry: Q, w: 4.4 }, ...(door ? [{ id: '!entrada', x: 0, y: 3.18, z: 6.3, ry: Math.PI, w: 2.6 }] : [])], clocks: [alarm] }
}

const K = [-4, -3, -2, -1, 0, 1, 2, 3, 4]
/** Sections of the town's east wall that can give way: north, gate, south. */
export const WEAK: { id: string; z: number; c: RGB }[] = [{ id: 'n', z: -61, c: P.teal }, { id: 'gate', z: -56, c: P.plum }, { id: 's', z: -51, c: P.sage }]
const TINT = [P.teal, P.mustard, P.plum, P.sage, P.rose, P.persimmon, P.cream]
const town: Add = [
  ...K.filter((k) => ![-2, 0, 2].includes(k)).map((k): Add[0] => [k % 2 ? 'muro2' : 'muro', TOWN.wall, -56 + k * 2.5, Q, TINT[(k + 4) % 7]]),
  ...[0, 1, 2, 3, 4, 5, 6, 7].flatMap((i): Add => [[i % 2 ? 'muro' : 'muro2', -61.3 - i * 2.5, -67.3, 0, TINT[i % 7]], [i % 3 ? 'muro2' : 'muro', -61.3 - i * 2.5, -44.7, 0, TINT[(i + 3) % 7]]]),
  ...K.map((k): Add[0] => ['muro2', -80.3, -56 + k * 2.5, Q, TINT[(k + 6) % 7]]),
  ['barraca', -75.5, -63.8, 0, P.coral], ['barraca', -71.4, -64.2, 0, P.teal], ['barraca', -77.6, -58, Q, P.mustard], ['barraca', -76.5, -48.2, Math.PI, P.plum], ['barraca', -72.4, -47.6, Math.PI, P.sage],
  ['mesa', -70.8, -56, 0], ['mesa', -69.2, -56, 0], ['tapete', -70, -56, 0, P.persimmon],
  ['cadeira', -70.9, -56.8, 0, P.coral], ['cadeira', -69.2, -56.8, 0, P.teal], ['cadeira', -70.4, -55.2, Math.PI, P.mustard], ['cadeira', -68.9, -55.2, Math.PI, P.sage],
  ['prato', -70.9, -56.1, 0, undefined, 0.77], ['prato', -69.2, -56.2, 0, undefined, 0.77], ['prato', -70.3, -55.8, 0, undefined, 0.77], ['prato', -68.8, -55.8, 0, undefined, 0.77],
  ['cama', TOWN.bed.x, TOWN.bed.z, Math.PI, P.rose], ['roupeiro', -65.6, -62.6, 0, P.cream], ['estante', -67.1, -62.7, 0], ['comoda', -64, -62.6, 0, P.teal], ['planta', -62, -65.4, 0], ['caixas', -78.9, -53.4, 0], ['planta', -78.7, -65, 0], ['luminaria', -67, -46.2, 0],
]
const townClear = { x0: -81, x1: -58.6, z0: -68, z1: -44 }
const townBoard = { id: '!trocas', x: -61.6, y: 4.75, z: -56, ry: Q, w: 6.4 }

/** Day two: down the side aisle to Exchange, or after the telephones. */
export const second = (seed: number): Plan => ({
  seed, dept: { '-1,-5': 'estantes', '-1,-4': 'estoque', '-2,-5': 'salas', '-2,-4': 'plantas', '-3,-5': 'estoque', '-3,-4': 'mesas', '-4,-5': 'quartos', '-4,-4': 'luminarias', '-3,-6': 'estoque', '-2,-6': 'estantes', '-2,-7': 'estoque', '-3,-7': 'estantes', '-2,-8': 'roupeiros', '-3,-8': 'estoque' },
  clear: [roomClear, townClear, { x0: -31, x1: -30, z0: -62.4, z1: -57.6 }, ...PHONES.map(([x, z]) => ({ x0: x - 0.6, x1: x + 0.6, z0: z - 1, z1: z + 1 }))],
  add: [...room, ...town, ...PHONES.map(([x, z, r]): Add[0] => ['telefone', x, z, r]), ...[-58.8, -59.8, -60.8].map((z): Add[0] => ['divisa', -30.4, z, Q, P.cream]), ['longe', 118, -56, -Q]],
  boards: [roomBoard, townBoard, { id: '~giz', x: -30.25, y: 1.85, z: -59.8, ry: Q, w: 2.7 }], clocks: [alarm, [-60.6, 2.86, -58.5, -Q, 1]],
})

const heap: Add = Array.from({ length: 230 }, (_, i): Add[0] => {
  const a = i * 2.399
  const r = Math.sqrt(i / 230) * 4.6
  return ['dobrado', PILE.x + Math.cos(a) * r * 1.15, PILE.z - 3 + Math.sin(a) * r * 0.8, a * 3, undefined, Math.max(0, 2.5 * (1 - r / 4.7)) + ((i * 7) % 5) * 0.05]
})
/** Day three: up to the pile, and at the far end of that aisle the white door. */
export const third = (door: boolean): Plan => ({
  seed: 37, heaps: [{ x0: PILE.x - 4.6, x1: PILE.x + 4.6, z0: PILE.z - 6.2, z1: PILE.z + 0.1 }], dept: { '-5,-6': 'estoque', '-4,-6': 'estoque', '-5,-7': 'estantes', '-4,-7': 'estoque', '-5,-8': 'estoque', '-4,-8': 'estoque', '-5,-9': 'estoque', '-4,-9': 'estoque', '-3,-8': 'estantes', '-3,-9': 'estoque', '-2,-8': 'estoque', '-2,-9': 'roupeiros', '-1,-8': null, '0,-8': null, '-1,-9': null, '0,-9': null, '-1,-7': 'estoque', '0,-7': 'estoque', '-1,-10': 'estoque', '0,-10': 'estoque' },
  clear: [townClear, { x0: -62, x1: -50, z0: -126, z1: -113.4 }, { x0: -12, x1: 13, z0: -125, z1: -99 }],
  add: [...town, ...heap, ['carrinho', -52.8, -115, 0.4],
    ...[-40, -31, -22.4, -15].map((x, i): Add[0] => ['carrinho', x, -112 + (i % 2 ? 1 : -1) * 0.95, Q]),
    ...[-122, -119.4, -116.8, -114.2, -109.8, -107.2, -104.6, -102].flatMap((z): Add => [['caixa', -3, z, Q]]),
    ...(door ? [['portal', DOOR.x, DOOR.z, -Q] as Add[0]] : [0, 1, 2, 3].map((i): Add[0] => ['estante', DOOR.x - 0.4, DOOR.z - 1.9 + i * 1.26, -Q])),
    ...Array.from({ length: 24 }, (_, i) => -124 + i).filter((z) => Math.abs(z - DOOR.z) > 2.4).map((z): Add[0] => ['divisa', DOOR.x, z + 0.02, Q, P.cream]),
    ...[-109, -115].map((z): Add[0] => ['planta', DOOR.x - 1, z, 0]),
  ],
  boards: [townBoard, { id: '!retirada', x: PILE.x, y: 4.7, z: -114.6, ry: 0, w: 5 }, { id: '!caixas', x: -5, y: 4.6, z: -112, ry: -Q, w: 5 }, ...(door ? [{ id: '!saida', x: DOOR.x - 0.3, y: 3.75, z: DOOR.z, ry: -Q, w: 3.4 }] : [])], clocks: [[-60.6, 2.86, -58.5, -Q, 1]],
})
/** Bulbs somebody hung over the town, from pole to pole. */
export const BULBS: [number, number, number][] = [[-61, -66, -79, -58], [-61, -58, -79, -64], [-61, -54, -79, -48], [-61, -46, -79, -54]].flatMap(([ax, az, bx, bz]) => Array.from({ length: 11 }, (_, i): [number, number, number] => {
  const k = i / 10
  return [ax + (bx - ax) * k, 3.5 - Math.sin(k * Math.PI) * 0.7, az + (bz - az) * k]
}))
