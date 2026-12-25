// SCP-1983: the rooms. A farmhouse sewn together from an apartment, a shopping mall and a school closet. Each one says
// where its lights are, what each light holds up, and how it is drawn (once in the light, once in the dark).
import { CEIL, Pen, rnd, type Pose, type Wall } from './pv1983-paint'
import type { UiKey } from './pv1983-words'

export type RoomId = 'out' | 'door' | 'hall' | 'mall' | 'closet' | 'nest' | 'round' | 'last'
export type LightKind = 'day' | 'ceiling' | 'floor' | 'window' | 'bulb' | 'candle' | 'shade' | 'bike' | 'buried' | 'sign' | 'desk' | 'string' | 'put'
export interface LightDef { id: string; kind: LightKind; x: number; y: number; r: number; on?: boolean; ui?: UiKey; /** Where the hand goes, and where the feet stand. */ ctl?: [number, number]; stand?: number; hue?: string }
export interface GateDef { kind: Wall; x0: number; x1: number; src: string }
export interface FolkDef { src: string; x: number; dir: number; h: number; pose: Pose; kind: number; squeak?: boolean; name?: 'braga' | 'denise' }
export interface RoomDef { w: number; lights: LightDef[]; gates: GateDef[]; folk: FolkDef[]; things: { x: number; a: number; b: number }[]; notes: { k: string; x: number; y: number }[]; exit?: number; art(p: Pen, w: number): void }

const X = (n: number, f: (i: number) => void) => { for (let i = 0; i < n; i++) f(i) }
/** What is around the room: the house cut open. */
function shell(p: Pen, w: number, floor: string) {
  p.flat(-2600, -2200, w + 5200, 3600, '#4a3240')
  X(26, (i) => p.box(-1300 + i * 190, CEIL - 210, 26, 176, '#8a5f4a', 1.5))
  X(9, (k) => X(30, (i) => p.flat(-2300 + i * 230 + (k % 2) * 110, CEIL - 330 - k * 100, 190, 7, '#5d4150')))
  p.box(-1500, CEIL - 240, w + 3000, 30, '#a87350'); p.box(-1500, CEIL - 34, w + 3000, 34, '#a87350')
  X(14, (k) => X(26, (i) => { const r = rnd(k * 31 + i); if (r > 0.45) p.oval(-1500 + i * 190 + r * 120, 150 + k * 84, 22 + r * 26, 10 + r * 8, '#5d4150', 1) }))
  p.box(-40, 0, w + 80, 96, floor); p.box(-40, 96, w + 80, 26, '#a87350')
}
function ends(p: Pen, w: number) { p.box(-40, CEIL - 34, 40, 34 - CEIL, '#d9a06a'); p.box(w, CEIL - 34, 40, 34 - CEIL, '#d9a06a') }
function planks(p: Pen, w: number, a: string) { X(4, (k) => p.flat(0, 22 + k * 24, w, 2.5, a)); X(Math.ceil(w / 150), (i) => X(4, (k) => p.flat(i * 150 + (k % 2) * 70, k * 24, 2.5, 24, a))) }
function doorway(p: Pen, x: number, leaf: string, o: { num?: string; w?: number } = {}) {
  const w = o.w ?? 150
  p.box(x - w / 2 - 16, -424, w + 32, 424, '#f6e3bd'); p.box(x - w / 2, -406, w, 406, leaf, 3)
  p.box(x - w / 2 + 18, -386, w - 36, 150, leaf); p.box(x - w / 2 + 18, -208, w - 36, 186, leaf)
  p.oval(x + w / 2 - 20, -192, 8, 8, '#f2c14a')
  if (o.num) { p.g.fillStyle = p.dark ? '#cfe4ff' : '#fff3dc'; p.g.font = '800 34px Archivo, sans-serif'; p.g.textAlign = 'center'; p.g.fillText(o.num, x, -300) }
}
function lampShade(p: Pen, x: number, top: number, y: number) { p.line([x, top, x, y - 34], '#5a3a34', 5); p.poly([x - 62, y, x + 62, y, x + 26, y - 42, x - 26, y - 42], '#c4473a', 2.5) }
function cordOf(p: Pen, x: number, y0: number, y1: number) { p.line([x, y0, x, y1], '#5a3a34', 3.5); p.oval(x, y1 + 9, 9, 12, '#fff3dc', 2.5) }
function mint(p: Pen, a: number, b: number) {
  p.box(a, CEIL, b - a, -CEIL, '#9ad8bd', 0)
  X(Math.floor((b - a) / 74), (i) => X(6, (k) => { const x = a + 40 + i * 74, y = CEIL + 44 + k * 78 + (i % 2) * 38; if (y < -150) { p.flat(x - 2, y - 14, 4, 28, '#6fbd9c'); p.flat(x - 14, y - 2, 28, 4, '#6fbd9c') } }))
  p.box(a, -128, b - a, 128, '#f2e6c8'); p.box(a, -138, b - a, 14, '#d98f4a'); p.box(a, -20, b - a, 20, '#d98f4a')
}

const front: RoomDef = {
  w: 1050, exit: 900, gates: [], folk: [], notes: [],
  lights: [{ id: 'day', kind: 'day', x: 250, y: -200, r: 430, on: true }],
  things: [{ x: 985, a: 640, b: 1010 }],
  art(p, w) {
    shell(p, w, '#b9703c'); planks(p, w, '#8f5228')
    p.box(0, CEIL, w, -CEIL, '#f0c866', 0); X(24, (i) => p.flat(12 + i * 44, CEIL, 16, 470, '#e5b548'))
    p.box(0, -130, w, 130, '#a85f3a'); X(11, (i) => p.box(14 + i * 96, -112, 70, 88, '#bd7248', 1.5)); p.box(0, -142, w, 14, '#8a4a2c')
    // the way in: a frame with nothing drawn behind it, because what is behind it moves
    p.box(144, -446, 212, 446, '#fff0cf', 3)
    // a mantelpiece, a clock with no hands, three nails where three pictures were
    p.box(500, -188, 210, 188, '#c9a183'); p.box(486, -206, 238, 22, '#fff0cf'); p.poly([530, 0, 530, -118, 556, -146, 654, -146, 680, -118, 680, 0], '#4a3240')
    p.oval(604, -270, 38, 38, '#fff0cf'); p.oval(604, -270, 28, 28, '#f6d9a8', 1.5)
    X(3, (i) => { p.box(420 + i * 130 + (i ? 60 : 0), -486 + (i % 2) * 18, 84, 104, '#f8dc92', 1.5) })
    doorway(p, 900, '#4f9a94')
    ends(p, w)
  },
}
const hall: RoomDef = {
  w: 1760, exit: 1650, folk: [], things: [],
  lights: [
    { id: 'l1', kind: 'ceiling', x: 575, y: -470, r: 430, on: true, ui: 'cord', ctl: [470, -330], stand: 436 },
    { id: 'l2', kind: 'floor', x: 1190, y: -300, r: 330, on: true, ui: 'plug', ctl: [958, -52], stand: 930 },
  ],
  gates: [{ kind: 'chair', x0: 665, x1: 880, src: 'l1' }, { kind: 'rack', x0: 1010, x1: 1140, src: 'l2' }, { kind: 'stand', x0: 1400, x1: 1530, src: 'me' }],
  notes: [{ k: 'hall1', x: 770, y: -260 }, { k: 'hall2', x: 916, y: -200 }, { k: 'hall3', x: 1330, y: -300 }],
  art(p, w) {
    shell(p, w, '#e8d3a0'); X(24, (i) => X(4, (k) => (i + k) % 2 && p.flat(i * 74, k * 24, 74, 24, '#c96a4e')))
    mint(p, 0, w)
    doorway(p, 190, '#c4473a', { num: '3A' })
    // letter boxes, a carpet, an umbrella nobody came back for
    X(6, (i) => p.box(318 + (i % 3) * 40, -300 + Math.floor(i / 3) * 52, 36, 46, '#d9b45a', 1.5))
    lampShade(p, 575, CEIL, -470); p.line([575, -500, 470, -500], '#5a3a34', 4); cordOf(p, 470, -500, -342)
    // the plug, and the cord that goes to a lamp on the other side
    p.box(932, -80, 52, 50, '#fff3dc'); p.line([958, -48, 976, -14, 1020, -26, 1080, -12, 1140, -24, 1190, -10], '#5a3a34', 5); p.box(946, -66, 24, 24, '#5a3a34')
    p.line([1190, -4, 1190, -280], '#5a3a34', 9); p.oval(1190, -6, 44, 9, '#5a3a34'); p.poly([1124, -272, 1256, -272, 1226, -370, 1154, -370], '#f2a33a', 2.5)
    // a stand with somebody else’s coats
    p.line([1352, 0, 1352, -404], '#7a4a34', 11); p.poly([1312, 0, 1352, -40, 1392, 0], '#7a4a34'); p.line([1310, -388, 1352, -350, 1394, -388], '#7a4a34', 8)
    p.path('M1322 -382 Q1296 -300 1304 -196 L1350 -190 L1350 -360 Z', '#3f78a8'); p.path('M1384 -382 Q1412 -330 1398 -236 L1358 -230 L1356 -360 Z', '#8a5a9a')
    doorway(p, 1650, '#c4473a', { num: '3B' })
    ends(p, w)
  },
}
const WIN = ['#38b6b0', '#f2719a', '#f7c23c', '#8f7ae0', '#6cc46a']
const mallAt = (i: number) => 400 + i * 370
const mall: RoomDef = {
  w: 2300, exit: 2180,
  lights: WIN.map((hue, i) => ({ id: `v${i + 1}`, kind: 'window' as const, x: mallAt(i), y: -330, r: 158, on: true, ui: 'win' as const, hue, ctl: [mallAt(i) - 185, -190] as [number, number], stand: mallAt(i) - 185 })),
  gates: [{ kind: 'grille', x0: 1950, x1: 2030, src: 'v5' }],
  folk: [
    { src: 'v1', x: mallAt(0) + 10, dir: 1, h: 262, pose: 'stand', kind: 2 }, { src: 'v2', x: mallAt(1) - 12, dir: -1, h: 250, pose: 'pull', kind: 1 },
    { src: 'v3', x: mallAt(2) + 14, dir: -1, h: 256, pose: 'nod', kind: 3, squeak: true }, { src: 'v4', x: mallAt(3), dir: 1, h: 270, pose: 'pull', kind: 0 }, { src: 'v5', x: mallAt(4) - 10, dir: -1, h: 246, pose: 'stand', kind: 1 },
  ],
  things: [{ x: 1900, a: 860, b: 2080 }],
  notes: [{ k: 'mall1', x: 585, y: -520 }, { k: 'mall2', x: 955, y: -520 }, { k: 'mall3', x: 1695, y: -520 }],
  art(p, w) {
    shell(p, w, '#efe4d2'); X(80, (i) => p.oval(rnd(i) * w, 12 + rnd(i + 90) * 74, 9 + rnd(i + 7) * 12, 4, ['#f2719a', '#38b6b0', '#d9b45a'][i % 3], 0))
    p.box(0, CEIL, w, -CEIL, '#f7cfc6', 0); X(Math.ceil(w / 80), (i) => p.flat(i * 80, CEIL, 3, -CEIL, '#eab3aa')); X(8, (k) => p.flat(0, CEIL + k * 80, w, 3, '#eab3aa'))
    p.box(0, -470, w, 26, '#38b6b0'); p.box(0, -444, w, 12, '#f7c23c'); p.box(0, -34, w, 34, '#c96a4e')
    WIN.forEach((c, i) => {
      const x = mallAt(i)
      p.box(x - 146, -426, 292, 392, '#fff6e6', 3); p.box(x - 132, -412, 264, 350, c, 2.5); p.box(x - 132, -78, 264, 18, '#fff6e6', 2)
      // price cards and an empty stand: whoever looks, sees there is nobody on it
      p.oval(x, -80, 52, 9, '#fff6e6'); p.box(x - 116, -112, 44, 28, '#fff6e6', 1.5); p.box(x + 74, -106, 36, 22, '#fff6e6', 1.5)
      p.box(x - 100, -466, 200, 34, '#fff6e6', 2)
      p.g.fillStyle = p.dark ? '#cfe4ff' : '#5a3246'; p.g.font = '800 25px Archivo, sans-serif'; p.g.textAlign = 'center'; p.g.fillText(['LUSO', 'BELLA', 'PÉ & CIA', 'NOVA', 'ÓTICA'][i], x, -440)
      const s = -185; p.box(x + s - 17, -222, 34, 58, '#fff6e6', 2.5); p.box(x + s - 7, -206, 14, 26, '#c4473a', 2)
    })
    // a bench and a plant
    p.box(912, -58, 86, 12, '#a85f3a'); p.box(920, -46, 10, 46, '#5a3246'); p.box(980, -46, 10, 46, '#5a3246')
    p.poly([60, 0, 140, 0, 150, -70, 50, -70], '#c96a4e'); X(7, (i) => p.poly([100, -66, 100 + Math.sin(i * 0.5 - 1.5) * 90, -110 - Math.cos(i * 0.5 - 1.5) * 90, 100 + Math.sin(i * 0.5 - 1.4) * 44, -90 - Math.cos(i * 0.5 - 1.4) * 60], '#4f9a5a', 1.5))
    doorway(p, 2180, '#4f9a94')
    ends(p, w)
  },
}
const closet: RoomDef = {
  w: 760, exit: 660, gates: [], folk: [], notes: [], things: [],
  lights: [{ id: 'b1', kind: 'bulb', x: 380, y: -430, r: 400, on: true, ui: 'bulb', ctl: [300, -330], stand: 285 }],
  art(p, w) {
    shell(p, w, '#c98a4a'); planks(p, w, '#a56a30')
    p.box(0, CEIL, w, -CEIL, '#e8a53c', 0); X(12, (i) => X(9, (k) => p.box(i * 66, CEIL + k * 66, 62, 62, (i + k) % 3 ? '#f0b850' : '#dd9430', 1)))
    // the door of slats, on the other side of which something may stand
    p.box(60, -440, 190, 440, '#3f7f94', 3); p.box(78, -420, 154, 420, '#2f6478', 2)
    // a shelf, coats, the hook
    p.box(400, -452, 330, 20, '#8a5a34'); X(4, (i) => p.box(424 + i * 70, -452 - 40 - (i % 2) * 22, 56, 40 + (i % 2) * 22, ['#c4473a', '#4f9a94', '#fff3dc', '#5a78b8'][i], 1.5))
    p.line([410, -416, 725, -416], '#5a3a34', 7)
    ;[['#3f78a8', 452], ['#8a5a9a', 520], ['#4f9a5a', 716]].forEach(([c, x], i) => p.path(`M${+x - 14} -410 Q${+x - 52} -380 ${+x - 46} ${-150 - i * 26} L${+x + 44} ${-146 - i * 20} Q${+x + 50} -380 ${+x + 14} -410 Z`, c as string, 2.5))
    p.box(588, -408, 140, 408, '#4f9a94', 3); X(5, (i) => p.box(612, -376 + i * 16, 92, 6, '#37766f', 1)); p.oval(608, -196, 7, 7, '#f2c14a')
    p.line([380, CEIL, 380, -458], '#5a3a34', 4); p.box(370, -462, 20, 20, '#5a3a34'); p.line([380, -470, 300, -470], '#5a3a34', 3); cordOf(p, 300, -470, -342)
    // where he sat: a blanket and an apple core
    p.path('M300 0 Q330 -34 400 -26 Q470 -34 500 0 Z', '#c4473a')
    ends(p, w)
  },
}
const NLIGHT: LightDef[] = [
  { id: 'n1', kind: 'candle', x: 380, y: -196, r: 150, on: true, ui: 'candle', ctl: [380, -196], stand: 318 },
  { id: 'n2', kind: 'shade', x: 660, y: -190, r: 170, on: true, ui: 'shade', ctl: [660, -190], stand: 596, hue: '#f2719a' },
  { id: 'n3', kind: 'bike', x: 930, y: -120, r: 170, on: true, ui: 'bike', ctl: [930, -120], stand: 862 },
  { id: 'n4', kind: 'buried', x: 1190, y: -90, r: 110, on: true, ui: 'hum', ctl: [1190, -90], stand: 1130 },
  { id: 'n5', kind: 'sign', x: 1490, y: -400, r: 190, on: true, ui: 'sign', ctl: [1490, -400], stand: 1460, hue: '#38b6b0' },
  { id: 'n6', kind: 'desk', x: 1780, y: -230, r: 170, on: true, ui: 'desk', ctl: [1780, -230], stand: 1716 },
  { id: 'n7', kind: 'string', x: 2070, y: -380, r: 180, on: true, ui: 'string', ctl: [2070, -360], stand: 2040, hue: '#f7c23c' },
]
function nestArt(p: Pen, w: number) {
  shell(p, w, '#8a5668'); planks(p, w, '#6d3f52')
  // pieces of every place, sewn side by side
  p.box(0, CEIL, 470, -CEIL, '#f0c866', 0); X(11, (i) => p.flat(12 + i * 44, CEIL, 16, -CEIL, '#e5b548'))
  mint(p, 470, 830)
  p.box(830, CEIL, 480, -CEIL, '#f7cfc6', 0); X(7, (i) => p.flat(830 + i * 80, CEIL, 3, -CEIL, '#eab3aa')); X(8, (k) => p.flat(830, CEIL + k * 80, 480, 3, '#eab3aa'))
  X(8, (i) => X(10, (k) => p.box(1310 + i * 62, CEIL + k * 60, 58, 56, (i + k) % 3 ? '#f0b850' : '#dd9430', 1)))
  mint(p, 1806, w)
  ;[470, 830, 1310, 1806].forEach((x) => { p.line([x, CEIL, x, 0], '#5a3246', 5); X(11, (k) => p.line([x - 15, CEIL + 30 + k * 54, x + 15, CEIL + 44 + k * 54], '#5a3246', 4)) })
  doorway(p, 110, '#c4473a')
  // what the lights stand on
  p.box(344, -150, 72, 12, '#a85f3a'); p.line([356, -138, 348, 0], '#a85f3a', 8); p.line([404, -138, 412, 0], '#a85f3a', 8); p.box(369, -178, 22, 28, '#fff3dc')
  p.box(612, -112, 96, 112, '#8a5a34'); p.box(624, -98, 72, 40, '#a87350'); p.path('M644 -112 Q640 -140 656 -152 L664 -152 Q680 -140 676 -112 Z', '#4f9a94')
  // the heap in the middle: chairs, boxes, lamps that no longer work, all of it covered with a sheet
  p.path('M960 0 Q980 -88 1050 -96 Q1080 -170 1150 -150 Q1210 -206 1270 -150 Q1340 -150 1356 -84 Q1412 -60 1424 0 Z', '#7a5a86', 3); p.path('M1010 0 Q1040 -60 1090 -56 Q1130 -110 1190 -60 Q1260 -110 1300 -44 Q1350 -40 1370 0 Z', '#94709e', 2)
  p.box(1062, -190, 16, 96, '#a87350'); p.poly([1040, -186, 1102, -196, 1092, -238, 1056, -232], '#c98a6a'); p.box(1280, -176, 74, 56, '#c98a4a'); p.line([1330, -120, 1384, -190], '#5a3246', 8)
  p.oval(890, -46, 44, 46, '#8a5668', 6); p.oval(890, -46, 34, 36, '#b07a8a', 2); p.line([890, -46, 930, -108], '#c4473a', 9)
  p.line([1490, CEIL, 1490, -448], '#5a3a34', 5); p.box(1402, -448, 176, 96, '#4a3240', 3)
  p.box(1712, -120, 150, 14, '#a85f3a'); p.line([1726, -106, 1726, 0], '#a85f3a', 9); p.line([1848, -106, 1848, 0], '#a85f3a', 9); p.line([1822, -122, 1838, -196, 1792, -250], '#5a3246', 7)
  p.line([1950, -470, 1990, -400, 2070, -376, 2150, -400, 2190, -470], '#5a3a34', 4)
  ends(p, w)
}
const NFOLK: FolkDef[] = [
  { src: 'n1', x: 470, dir: -1, h: 256, pose: 'pull', kind: 2 }, { src: 'n2', x: 750, dir: -1, h: 246, pose: 'pull', kind: 1 }, { src: 'n3', x: 832, dir: -1, h: 262, pose: 'pull', kind: 0 },
  { src: 'n4', x: 1262, dir: -1, h: 236, pose: 'stand', kind: 3 }, { src: 'n5', x: 1580, dir: -1, h: 266, pose: 'pull', kind: 2 }, { src: 'n6', x: 1650, dir: -1, h: 250, pose: 'pull', kind: 1 }, { src: 'n7', x: 1980, dir: -1, h: 258, pose: 'pull', kind: 0 },
  { src: 'me', x: 1040, dir: 1, h: 256, pose: 'sit', kind: 0, name: 'braga' }, { src: 'me', x: 1140, dir: -1, h: 246, pose: 'nod', kind: 3, name: 'denise', squeak: true },
]
const nest: RoomDef = { w: 2280, lights: NLIGHT, gates: [{ kind: 'black', x0: 1330, x1: 1390, src: 'n3' }], folk: NFOLK, things: [{ x: 1300, a: 780, b: 1600 }, { x: 1900, a: 1500, b: 2160 }], notes: [{ k: 'nest0', x: 235, y: -300 }], art: nestArt }
const last: RoomDef = { ...nest, gates: [], things: [{ x: 640, a: 600, b: 700 }, { x: 1500, a: 1480, b: 1560 }, { x: 1720, a: 1700, b: 1800 }], lights: NLIGHT.map((l) => ({ ...l, on: false })), folk: NFOLK.filter((f) => f.name) }
/** The corridors, for whoever turned back: they bring a light, you put it out. */
const round: RoomDef = {
  w: 1300, exit: 1180, gates: [], folk: [], notes: [{ k: 'hall1', x: 640, y: -300 }],
  lights: [{ id: 'r1', kind: 'put', x: 400, y: -190, r: 180, on: true, ui: 'put', ctl: [400, -190], stand: 340 }, { id: 'r2', kind: 'put', x: 860, y: -190, r: 180, on: false, ui: 'put', ctl: [860, -190], stand: 800 }],
  things: [{ x: 1000, a: 1000, b: 1240 }],
  art(p, w) {
    shell(p, w, '#e8d3a0'); X(18, (i) => X(4, (k) => (i + k) % 2 && p.flat(i * 74, k * 24, 74, 24, '#c96a4e')))
    mint(p, 0, 620)
    p.box(620, CEIL, w - 620, -CEIL, '#f7cfc6', 0); X(9, (i) => p.flat(620 + i * 80, CEIL, 3, -CEIL, '#eab3aa')); X(8, (k) => p.flat(620, CEIL + k * 80, w - 620, 3, '#eab3aa')); p.box(620, -34, w - 620, 34, '#c96a4e')
    p.line([620, CEIL, 620, 0], '#5a3246', 5); X(11, (k) => p.line([605, CEIL + 30 + k * 54, 635, CEIL + 44 + k * 54], '#5a3246', 4))
    doorway(p, 130, '#c4473a', { num: '3A' })
    ;[400, 860].forEach((x) => { p.box(x - 40, -112, 80, 12, '#a85f3a'); p.line([x - 28, -100, x - 34, 0], '#a85f3a', 8); p.line([x + 28, -100, x + 34, 0], '#a85f3a', 8) })
    doorway(p, 1180, '#4a3240')
    ends(p, w)
  },
}
/** The farmhouse from outside, at noon, with the door open on nothing. */
const out: RoomDef = {
  w: 1500, lights: [], gates: [], folk: [], things: [], notes: [],
  art(p, w) {
    p.flat(-2600, -2400, w + 5200, 2400, '#8fd3ea'); p.flat(-2600, -330, w + 5200, 400, '#f5e3a6')
    p.path('M-2600 -210 Q-1400 -330 -400 -220 T1500 -250 T4100 -200 L4100 40 L-2600 40 Z', '#d9b65a'); p.path('M-2600 -90 Q-900 -170 500 -100 T4100 -110 L4100 40 L-2600 40 Z', '#c79a3e')
    p.flat(-2600, 0, w + 5200, 1600, '#b9803a'); X(70, (i) => p.poly([rnd(i) * 3600 - 1100, 60 + rnd(i + 5) * 500, rnd(i) * 3600 - 1094, 24 + rnd(i + 5) * 500, rnd(i) * 3600 - 1086, 60 + rnd(i + 5) * 500], '#8f5f28', 0))
    p.box(250, -520, 1000, 500, '#f3ead8', 3); X(11, (i) => p.flat(250, -480 + i * 44, 1000, 3, '#d3c4ad')); p.poly([180, -510, 1320, -510, 1180, -760, 320, -760], '#a5452f', 3); X(5, (i) => p.flat(230 + i * 26, -552 - i * 44, 1040 - i * 52, 4, '#8a3623'))
    p.box(1010, -850, 74, 150, '#c96a4e')
    ;[340, 1010].forEach((x) => { p.box(x, -400, 160, 190, '#fff6e6', 3); p.box(x + 14, -386, 62, 74, '#4a6d8a'); p.box(x + 84, -386, 62, 74, '#4a6d8a'); p.box(x + 14, -300, 62, 74, '#4a6d8a'); p.box(x + 84, -300, 62, 74, '#4a6d8a') })
    p.box(560, -26, 380, 26, '#a5815a', 3); p.box(520, -8, 460, 30, '#c29a6c', 3); p.box(640, -436, 220, 412, '#fff6e6', 3); p.box(664, -412, 172, 388, '#150d22', 3)
    p.box(560, -470, 14, 446, '#fff6e6'); p.box(926, -470, 14, 446, '#fff6e6'); p.poly([530, -470, 970, -470, 930, -520, 570, -520], '#a5452f', 3)
    // the plant that is not a plant, behind
    p.box(1968, -392, 34, 150, '#c9c2b4', 0); p.box(2012, -356, 24, 116, '#b5ac9c', 0); p.box(1944, -290, 128, 62, '#ddd5c5', 0)
  },
}
export const ROOMS: Record<RoomId, RoomDef> = { out, door: front, hall, mall, closet, nest, round, last }
