// S1: what each camera shows. One entry per SCP; a new page plugs in by adding one here.
// Everything is drawn in code, in the grey-green of a cheap night camera.
import type { Text } from '../../ui/scp-page'
import { yuleNight } from '../../data/yule'
import { BODY, HEAD } from '../../scp/173/statue'

export interface FeedCtx {
  g: CanvasRenderingContext2D
  w: number
  h: number
  /** seconds since the wall opened */
  t: number
  dt: number
  /** this is the camera on the big screen, and the visitor is on this tab */
  watched: boolean
  calm: boolean
  /** The shift (J13): the cell keeps still by its own rules, shows its furniture, and only `mod` differs. */
  quiet?: boolean
  mod?: Mod | null
  /** More than one thing out of place at once (the night of the camera wall). */
  also?: Mod[]
}
/** What can change in a cell. The first three belong to each drawing; the wall does the others. */
export type Kind = 'gone' | 'extra' | 'moved' | 'light' | 'loop' | 'clock'
/** lvl: 0 plain to see, 1 needs a look, 2 needs a good memory. */
export interface Mod { kind: Kind; lvl: 0 | 1 | 2 }
type Three = [Text, Text, Text]
export interface Feed {
  id: string
  place: Text
  act: Text
  /** What the operator reads under the picture. Called every second. */
  say(): Text
  draw(c: FeedCtx): void
  press(): void
  /** 0..1 how broken the picture is */
  noise?(): number
  /** The shift: what each change was, in words. */
  mods: { gone: Three; extra: Three; moved: Three }
}
const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const has = (c: FeedCtx, kind: Kind, lvl: number) => (c.mod?.kind === kind && c.mod.lvl === lvl) || !!c.also?.some((m) => m.kind === kind && m.lvl === lvl)

export const ink = (v: number, a = 1) => `rgb(${v * 0.86} ${v} ${v * 0.9} / ${a})`
export const rnd = (i: number) => {
  const x = Math.sin(i * 91.7 + 47.3) * 43758.5453
  return x - Math.floor(x)
}
const wipe = ({ g, w, h }: FeedCtx, v: number) => {
  g.fillStyle = ink(v)
  g.fillRect(0, 0, w, h)
}
/** A bare room in one-point perspective. */
export const cellRoom = ({ g, w, h }: FeedCtx, wall: number, floor: number) => {
  const x0 = w * 0.24
  const x1 = w * 0.76
  const y0 = h * 0.16
  const y1 = h * 0.62
  const poly = (v: number, p: number[]) => {
    g.fillStyle = ink(v)
    g.beginPath()
    for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1])
    g.fill()
  }
  poly(wall * 0.55, [0, 0, w, 0, x1, y0, x0, y0])
  poly(wall * 0.72, [0, 0, x0, y0, x0, y1, 0, h])
  poly(wall * 0.8, [w, 0, x1, y0, x1, y1, w, h])
  poly(wall, [x0, y0, x1, y0, x1, y1, x0, y1])
  poly(floor, [0, h, x0, y1, x1, y1, w, h])
}

let body: Path2D | undefined
let head: Path2D | undefined
/** The same figure as on the SCP-173 page. [x, foot, size] in parts of the picture. */
export function drawStatue({ g, w, h }: FeedCtx, [x, y, s]: number[]) {
  body ??= new Path2D(BODY)
  head ??= new Path2D(HEAD)
  const u = h * s
  g.save()
  g.translate(w * x, h * y)
  g.fillStyle = ink(30, 0.6)
  g.beginPath()
  g.ellipse(0, 0, u * 0.3, u * 0.05, 0, 0, 7)
  g.fill()
  // the same figure as the SCP-173 page
  const k = (u * 1.12) / 680
  g.scale(k, k)
  g.fillStyle = ink(150)
  g.fill(body)
  g.fillStyle = ink(172)
  g.fill(head)
  g.fillStyle = ink(96, 0.55)
  g.fillRect(20, -470, 84, 470)
  g.fillStyle = ink(26)
  for (const e of [-26, 28]) {
    g.beginPath()
    g.ellipse(e, -600, 13, 17, 0, 0, 7)
    g.fill()
  }
  g.fillStyle = ink(60)
  g.fillRect(-22, -556, 46, 14)
  g.restore()
}

const statue = (): Feed => {
  let step = 0
  let away = 0
  let moved = 0
  /** Furniture of the shift: a bucket and a vent. */
  const bucket = ({ g, w, h }: FeedCtx, bx: number, by: number) => {
    g.fillStyle = ink(30, 0.5)
    g.beginPath()
    g.ellipse(w * bx, h * by, h * 0.08, h * 0.02, 0, 0, 7)
    g.fill()
    g.fillStyle = ink(196)
    g.beginPath()
    g.moveTo(w * bx - h * 0.065, h * (by - 0.13))
    g.lineTo(w * bx + h * 0.065, h * (by - 0.13))
    g.lineTo(w * bx + h * 0.048, h * by)
    g.lineTo(w * bx - h * 0.048, h * by)
    g.fill()
    g.fillStyle = ink(66)
    g.beginPath()
    g.ellipse(w * bx, h * (by - 0.13), h * 0.065, h * 0.016, 0, 0, 7)
    g.fill()
  }
  const vent = ({ g, w, h }: FeedCtx, vx: number) => {
    g.fillStyle = ink(44)
    g.fillRect(w * vx, h * 0.2, h * 0.17, h * 0.1)
    g.fillStyle = ink(140)
    for (let i = 0; i < 3; i++) g.fillRect(w * vx + h * 0.012, h * (0.217 + i * 0.028), h * 0.146, h * 0.01)
  }
  const spot = [[0.5, 0.64, 0.3], [0.42, 0.7, 0.4], [0.6, 0.78, 0.54], [0.48, 0.92, 0.8], [0.52, 1.16, 1.25]]
  return {
    id: '173',
    mods: {
      gone: [tr('the statue was gone', 'a estátua sumiu'), tr('the bucket was gone', 'o balde sumiu'), tr('the vent was gone from the back wall', 'a grade da parede do fundo sumiu')],
      extra: [tr('there was a second statue', 'havia uma segunda estátua'), tr('there was a second bucket', 'havia um segundo balde'), tr('there was a second vent in the back wall', 'havia uma segunda grade na parede do fundo')],
      moved: [tr('the statue was much closer', 'a estátua estava bem mais perto'), tr('the statue had crossed to the right', 'a estátua tinha ido para a direita'), tr('the bucket was closer to the statue', 'o balde estava mais perto da estátua')],
    },
    place: { en: 'Site-19, cell', 'pt-BR': 'Site-19, cela' },
    act: { en: 'Blink', 'pt-BR': 'Piscar' },
    say: () =>
      step === 4
        ? { en: 'It is at the lens. Nobody is in the cell to push it back.', 'pt-BR': 'Está encostado na lente. Não há ninguém na cela para afastá-lo.' }
        : moved
          ? { en: 'It is not where you left it. It only moves on the camera you are not watching.', 'pt-BR': 'Não está onde você deixou. Ele só se move na câmera que você não está olhando.' }
          : { en: 'It stands still while you watch. Try another camera and come back.', 'pt-BR': 'Fica parado enquanto você olha. Vá para outra câmera e volte.' },
    press: () => {
      step = step === 4 ? 0 : step + 1
      moved++
    },
    draw(c) {
      const { g, w, h } = c
      if (c.quiet) step = has(c, 'moved', 0) ? 3 : has(c, 'moved', 1) ? 2 : 1
      else if (c.watched) away = 0
      else if ((away += c.dt) > 7) {
        away = 0
        step = (step + 1) % 5
        moved++
      }
      cellRoom(c, 120, 84)
      if (c.quiet) {
        if (!has(c, 'gone', 2)) vent(c, 0.56)
        if (has(c, 'extra', 2)) vent(c, 0.32)
      }
      g.fillStyle = ink(58, 0.6)
      g.beginPath()
      g.ellipse(w * 0.55, h * 0.78, w * 0.2, h * 0.05, 0.1, 0, 7)
      g.fill()
      if (c.quiet) {
        if (!has(c, 'gone', 1)) bucket(c, has(c, 'moved', 2) ? 0.61 : 0.75, 0.82)
        if (has(c, 'extra', 1)) bucket(c, 0.24, 0.8)
        if (has(c, 'extra', 0)) drawStatue(c, [0.62, 0.68, 0.36])
        if (has(c, 'gone', 0)) return
      }
      drawStatue(c, spot[step])
    },
  }
}

const coffin = (): Feed => {
  let rot = 0
  let open = 0
  /** A floor lamp, for the shift. */
  const lamp = ({ g, w, h }: FeedCtx, lx: number) => {
    const gl = g.createRadialGradient(w * lx, h * 0.42, 0, w * lx, h * 0.42, h * 0.2)
    gl.addColorStop(0, ink(255, 0.42))
    gl.addColorStop(1, ink(255, 0))
    g.fillStyle = gl
    g.fillRect(w * lx - h * 0.2, h * 0.22, h * 0.4, h * 0.4)
    g.fillStyle = ink(34)
    g.fillRect(w * lx - h * 0.008, h * 0.42, h * 0.016, h * 0.29)
    g.fillRect(w * lx - h * 0.05, h * 0.7, h * 0.1, h * 0.016)
    g.fillStyle = ink(238)
    g.beginPath()
    g.moveTo(w * lx - h * 0.035, h * 0.36)
    g.lineTo(w * lx + h * 0.035, h * 0.36)
    g.lineTo(w * lx + h * 0.06, h * 0.44)
    g.lineTo(w * lx - h * 0.06, h * 0.44)
    g.fill()
  }
  return {
    id: '895',
    mods: {
      gone: [tr('the coffin was gone', 'o caixão sumiu'), tr('the lamp on the right was gone', 'a luminária da direita sumiu'), tr('the cross was gone from the lid', 'a cruz da tampa sumiu')],
      extra: [tr('a second coffin was standing against the wall', 'havia um segundo caixão em pé na parede'), tr('there was a third lamp', 'havia uma terceira luminária'), tr('there were fingers at the rim of the coffin', 'havia dedos na borda do caixão')],
      moved: [tr('the lid had been lifted', 'a tampa estava levantada'), tr('the lamp on the left was beside the other one', 'a luminária da esquerda estava ao lado da outra'), tr('the coffin was further to the left', 'o caixão estava mais para a esquerda')],
    },
    place: { en: 'Cell 100 m down', 'pt-BR': 'Cela a 100 m de profundidade' },
    act: { en: 'Restart the feed', 'pt-BR': 'Reiniciar o sinal' },
    say: () =>
      rot > 0.75
        ? { en: 'The guard at the door says the lid is shut. Look away from this one.', 'pt-BR': 'O guarda na porta diz que a tampa está fechada. Pare de olhar esta.' }
        : rot > 0.35
          ? { en: 'The longer you watch, the less of this is true.', 'pt-BR': 'Quanto mais você olha, menos disto é verdade.' }
          : { en: 'A closed oak coffin. For now, the picture agrees.', 'pt-BR': 'Um caixão de carvalho, fechado. Por enquanto, a imagem concorda.' },
    press: () => (rot = 0),
    noise: () => rot,
    draw(c) {
      const { g, w, h, t } = c
      rot = c.quiet ? 0 : Math.max(0, Math.min(1, rot + (c.watched ? c.dt / 22 : -c.dt / 6)))
      if (c.quiet) open = has(c, 'moved', 0) ? 0.9 : 0
      else open += ((rot > 0.4 ? rot : 0) - open) * 0.03
      const b = rot * rot
      cellRoom(c, 96 - b * 40, 60 - b * 26)
      // what only the camera sees: the walls run dark
      for (let i = 0; i < 22 * b; i++) {
        const x = w * (0.24 + rnd(i) * 0.52)
        const l = h * 0.42 * Math.min(1, (t * 0.05 + rnd(i + 40)) % 1.4)
        g.fillStyle = ink(16, 0.75)
        g.fillRect(x, h * 0.16, 1.5 + rnd(i + 9) * 4, l)
      }
      if (c.quiet) {
        if (has(c, 'extra', 0)) {
          g.fillStyle = ink(40)
          g.fillRect(w * 0.43, h * 0.2, w * 0.13, h * 0.42)
          g.fillStyle = ink(74)
          g.beginPath()
          for (const [px, py] of [[0.455, 0.22], [0.535, 0.22], [0.552, 0.32], [0.525, 0.61], [0.465, 0.61], [0.438, 0.32]]) g.lineTo(w * px, h * py)
          g.fill()
        }
        lamp(c, has(c, 'moved', 1) ? 0.68 : 0.27)
        if (!has(c, 'gone', 1)) lamp(c, 0.77)
        if (has(c, 'extra', 1)) lamp(c, 0.4)
        if (has(c, 'gone', 0)) return
      }
      const cx = w * (has(c, 'moved', 2) ? 0.43 : 0.5)
      const cy = h * 0.72
      const L = w * 0.21
      const box = (dy: number, v: number) => {
        g.fillStyle = ink(v)
        g.beginPath()
        g.moveTo(cx - L, cy + dy)
        g.lineTo(cx - L * 0.55, cy - h * 0.09 + dy)
        g.lineTo(cx + L * 0.8, cy - h * 0.09 + dy)
        g.lineTo(cx + L, cy - h * 0.03 + dy)
        g.lineTo(cx + L * 0.8, cy + h * 0.06 + dy)
        g.lineTo(cx - L * 0.6, cy + h * 0.06 + dy)
        g.closePath()
        g.fill()
      }
      box(h * 0.09, 44)
      box(h * 0.05, 58)
      box(0, 18)
      if (open > 0.05 && !c.quiet) {
        // it is empty. The camera insists on a hand at the rim.
        g.fillStyle = ink(150, open)
        for (let i = 0; i < 4; i++) {
          g.beginPath()
          g.ellipse(cx + L * (0.2 + i * 0.07), cy - h * 0.005 + (1 - open) * 16 + Math.sin(t + i) * 1.5, 3.4, h * 0.034 * open, 0.1, 0, 7)
          g.fill()
        }
      }
      box(-h * 0.02 - open * h * 0.13, 104)
      if (has(c, 'extra', 2)) {
        g.fillStyle = ink(214)
        for (let i = 0; i < 4; i++) {
          g.beginPath()
          g.ellipse(cx + L * (0.1 + i * 0.1), cy + h * 0.034, L * 0.034, h * 0.032, 0.1, 0, 7)
          g.fill()
        }
      }
      if (has(c, 'gone', 2)) return
      g.strokeStyle = ink(c.quiet ? 34 : 70)
      g.lineWidth = c.quiet ? Math.max(2, h * 0.014) : 2
      g.beginPath()
      const ly = cy - h * 0.045 - open * h * 0.13
      g.moveTo(cx - L * 0.4, ly)
      g.lineTo(cx + L * 0.6, ly)
      g.moveTo(cx - L * 0.12, ly - h * 0.035)
      g.lineTo(cx - L * 0.12, ly + h * 0.04)
      g.stroke()
    },
  }
}

export const drawMan = ({ g, w, h }: FeedCtx, mx: number, foot: number, m: number) => {
  g.fillStyle = ink(12, 0.94)
  g.beginPath()
  g.ellipse(w * mx, h * foot - m * 0.94, m * 0.045, m * 0.065, 0, 0, 7)
  g.fill()
  g.beginPath()
  for (const [px, py] of [[-0.09, 0.84], [0.09, 0.84], [0.1, 0.42], [0.07, 0.42], [0.06, 0], [0.02, 0], [0, 0.4], [-0.03, 0], [-0.07, 0], [-0.07, 0.42], [-0.1, 0.42]]) g.lineTo(w * mx + m * px, h * foot - m * py)
  g.fill()
}

const yule = (): Feed => {
  let sweep = -1
  let x = 0.7
  const on = yuleNight()
  /** The shift's farm: a snowman and a sledge, whatever the night. */
  const snowman = ({ g, w, h }: FeedCtx, sx: number) => {
    for (const [dy, r, v] of [[0, 0.1, 232], [-0.13, 0.07, 240], [-0.225, 0.048, 246]]) {
      g.fillStyle = ink(v)
      g.beginPath()
      g.arc(w * sx, h * (0.72 + dy), h * r, 0, 7)
      g.fill()
      g.strokeStyle = ink(90, 0.7)
      g.lineWidth = 1
      g.stroke()
    }
    g.fillStyle = ink(18)
    g.fillRect(w * sx - h * 0.045, h * 0.45, h * 0.09, h * 0.012)
    g.fillRect(w * sx - h * 0.028, h * 0.395, h * 0.056, h * 0.06)
    for (const e of [-0.018, 0.018]) g.fillRect(w * sx + h * e - 1, h * 0.485, 2.5, 2.5)
    g.fillRect(w * sx - 1, h * 0.57, 2.5, 2.5)
    g.fillRect(w * sx - 1, h * 0.61, 2.5, 2.5)
  }
  const sledge = ({ g, w, h }: FeedCtx, sx: number) => {
    g.strokeStyle = ink(24)
    g.lineWidth = Math.max(2, h * 0.014)
    g.beginPath()
    g.moveTo(w * sx - h * 0.13, h * 0.85)
    g.lineTo(w * sx + h * 0.1, h * 0.85)
    g.quadraticCurveTo(w * sx + h * 0.15, h * 0.85, w * sx + h * 0.14, h * 0.8)
    g.moveTo(w * sx - h * 0.08, h * 0.85)
    g.lineTo(w * sx - h * 0.08, h * 0.8)
    g.moveTo(w * sx + h * 0.05, h * 0.85)
    g.lineTo(w * sx + h * 0.05, h * 0.8)
    g.stroke()
    g.fillStyle = ink(58)
    g.fillRect(w * sx - h * 0.13, h * 0.775, h * 0.24, h * 0.028)
  }
  return {
    id: '4666',
    mods: {
      gone: [tr('the snowman was gone', 'o boneco de neve sumiu'), tr('the sledge was gone', 'o trenó sumiu'), tr('a stretch of the fence was gone', 'um pedaço da cerca sumiu')],
      extra: [tr('a very tall man was standing by the fence', 'havia um homem muito alto junto à cerca'), tr('there was a second snowman', 'havia um segundo boneco de neve'), tr('there were footprints in the snow', 'havia pegadas na neve')],
      moved: [tr('the snowman was on the other side', 'o boneco de neve estava do outro lado'), tr('the sledge was on the other side', 'o trenó estava do outro lado'), tr('the snowman was closer to the middle', 'o boneco de neve estava mais perto do meio')],
    },
    place: { en: 'Farm north of 40° N', 'pt-BR': 'Fazenda ao norte de 40° N' },
    act: { en: 'Sweep the light', 'pt-BR': 'Varrer com o holofote' },
    say: () =>
      on
        ? { en: `Night ${on} of 12. He is not in the footprints’ direction any more.`, 'pt-BR': `Noite ${on} de 12. Ele já não está na direção das pegadas.` }
        : { en: 'Snow and a fence. This camera only matters on twelve nights of the year.', 'pt-BR': 'Neve e uma cerca. Esta câmera só importa em doze noites do ano.' },
    press: () => (sweep = 0),
    draw(c) {
      const { g, w, h, t } = c
      wipe(c, 40)
      g.fillStyle = ink(118)
      g.fillRect(0, h * 0.5, w, h * 0.5)
      g.fillStyle = ink(20)
      for (let i = 0; i < 44; i++) {
        const tx = (i / 44) * w
        const th = h * (0.1 + rnd(i) * 0.14)
        g.beginPath()
        g.moveTo(tx - th * 0.2, h * 0.505)
        g.lineTo(tx, h * 0.5 - th)
        g.lineTo(tx + th * 0.2, h * 0.505)
        g.fill()
      }
      g.strokeStyle = ink(60)
      g.lineWidth = 2
      g.beginPath()
      const gap = has(c, 'gone', 2)
      for (let i = 0; i < 20; i++) {
        if (gap && i > 10 && i < 15) continue
        g.moveTo((i / 19) * w, h * 0.6)
        g.lineTo((i / 19) * w, h * 0.52)
      }
      g.moveTo(0, h * 0.55)
      if (gap) {
        g.lineTo((10 / 19) * w, h * 0.545)
        g.moveTo((15 / 19) * w, h * 0.543)
      }
      g.lineTo(w, h * 0.54)
      g.stroke()
      if (c.quiet) {
        if (has(c, 'extra', 2)) {
          g.fillStyle = ink(62)
          for (let i = 0; i < 9; i++) {
            const k = i / 9
            g.beginPath()
            g.ellipse(w * (0.44 + k * 0.14) + (i % 2 ? 1 : -1) * h * (0.012 + k * 0.016), h * (0.62 + k * 0.3), h * (0.007 + k * 0.011), h * (0.011 + k * 0.018), 0.2, 0, 7)
            g.fill()
          }
        }
        if (has(c, 'extra', 0)) drawMan(c, 0.52, 0.64, h * 0.42)
        if (!has(c, 'gone', 0)) snowman(c, has(c, 'moved', 0) ? 0.78 : has(c, 'moved', 2) ? 0.35 : 0.26)
        if (has(c, 'extra', 1)) snowman(c, 0.6)
        if (!has(c, 'gone', 1)) sledge(c, has(c, 'moved', 1) ? 0.3 : 0.72)
      }
      if (sweep >= 0) sweep = sweep > 1.3 ? -1 : sweep + c.dt * 0.4
      if (on && !c.quiet) {
        const near = Math.abs(sweep - x) < 0.14 && sweep >= 0
        if (near) x = rnd(Math.floor(t)) * 0.7 + 0.15
        g.fillStyle = ink(12, 0.9)
        const m = h * (0.2 + on * 0.02)
        g.beginPath()
        g.ellipse(w * x, h * 0.62 - m * 0.94, m * 0.045, m * 0.065, 0, 0, 7)
        g.fill()
        g.beginPath()
        g.moveTo(w * x - m * 0.09, h * 0.62 - m * 0.84)
        g.lineTo(w * x + m * 0.09, h * 0.62 - m * 0.84)
        g.lineTo(w * x + m * 0.07, h * 0.62)
        g.lineTo(w * x + m * 0.02, h * 0.62)
        g.lineTo(w * x, h * 0.62 - m * 0.4)
        g.lineTo(w * x - m * 0.03, h * 0.62)
        g.lineTo(w * x - m * 0.08, h * 0.62)
        g.fill()
      }
      if (sweep >= 0) {
        const s = g.createRadialGradient(w * sweep, h * 0.62, 0, w * sweep, h * 0.62, w * 0.2)
        s.addColorStop(0, ink(255, 0.6))
        s.addColorStop(1, ink(255, 0))
        g.fillStyle = s
        g.fillRect(0, 0, w, h)
      }
      g.fillStyle = ink(230, 0.8)
      for (let i = 0; i < 70; i++) {
        const y = (rnd(i) + (c.calm ? 0 : t * (0.05 + rnd(i + 7) * 0.08))) % 1
        g.fillRect(((rnd(i + 30) + (c.calm ? 0 : Math.sin(t * 0.4 + i) * 0.01)) % 1) * w, y * h, 1.6, 1.6)
      }
    },
  }
}

const clock914 = (): Feed => {
  let spin = 0
  let on = 0
  const crate = ({ g, w, h }: FeedCtx, bx: number) => {
    const s = h * 0.15
    g.fillStyle = ink(166)
    g.fillRect(w * bx, h * 0.76, s, s)
    g.strokeStyle = ink(70)
    g.lineWidth = Math.max(1.5, h * 0.01)
    g.strokeRect(w * bx, h * 0.76, s, s)
    g.beginPath()
    g.moveTo(w * bx, h * 0.76)
    g.lineTo(w * bx + s, h * 0.76 + s)
    g.stroke()
  }
  return {
    id: '914',
    mods: {
      gone: [tr('the largest gear was gone', 'a engrenagem maior sumiu'), tr('the crate was gone', 'o caixote sumiu'), tr('the smallest gear at the bottom was gone', 'a engrenagem pequena de baixo sumiu')],
      extra: [tr('somebody was inside the booth on the left', 'havia alguém dentro da cabine da esquerda'), tr('there was a second crate', 'havia um segundo caixote'), tr('there was one gear too many', 'havia uma engrenagem a mais')],
      moved: [tr('the booth on the right had been dragged inwards', 'a cabine da direita tinha sido arrastada para dentro'), tr('the crate was on the other side', 'o caixote estava do outro lado'), tr('the gear at the top had come down', 'a engrenagem de cima tinha descido')],
    },
    place: { en: 'Machine room', 'pt-BR': 'Sala da máquina' },
    act: { en: 'Turn the key', 'pt-BR': 'Girar a chave' },
    say: () => (on > 0 ? { en: 'Refining. Nobody put anything in.', 'pt-BR': 'Refinando. Ninguém pôs nada na entrada.' } : { en: 'Stopped, both booths empty. It waits for someone to turn the key.', 'pt-BR': 'Parada, com as duas cabines vazias. Espera alguém girar a chave.' }),
    press: () => (on = 6),
    draw(c) {
      const { g, w, h } = c
      on = Math.max(0, on - c.dt)
      // on the shift the gears turn with the clock of the feed, so a feed that repeats shows in them too
      if (c.quiet) spin = c.calm ? 0 : c.t * 0.35
      else if (!c.calm) spin += c.dt * (on > 0 ? 1.8 : 0)
      cellRoom(c, 92, 70)
      const gear = (x: number, y: number, r: number, n: number, d: number, v: number) => {
        g.save()
        g.translate(w * x, h * y)
        g.rotate(spin * d)
        g.fillStyle = ink(v)
        g.beginPath()
        for (let i = 0; i < n * 2; i++) {
          const a = (i / (n * 2)) * Math.PI * 2
          const k = (i % 2 ? r : r * 0.84) * h
          g.lineTo(Math.cos(a - 0.05) * k, Math.sin(a - 0.05) * k)
          g.lineTo(Math.cos(a + 0.12) * k, Math.sin(a + 0.12) * k)
        }
        g.fill()
        g.fillStyle = ink(v * 0.45)
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2
          g.beginPath()
          g.arc(Math.cos(a) * r * h * 0.5, Math.sin(a) * r * h * 0.5, r * h * 0.15, 0, 7)
          g.fill()
        }
        g.restore()
      }
      g.fillStyle = ink(48)
      g.fillRect(w * 0.3, h * 0.24, w * 0.4, h * 0.5)
      if (!has(c, 'gone', 0)) gear(0.42, 0.42, 0.15, 14, 1, 150)
      gear(0.565, 0.5, 0.11, 10, -1.4, 120)
      if (!has(c, 'gone', 2)) gear(0.49, 0.64, 0.08, 8, 1.9, 170)
      gear(has(c, 'moved', 2) ? 0.645 : 0.62, has(c, 'moved', 2) ? 0.645 : 0.34, 0.07, 8, 2.1, 140)
      if (has(c, 'extra', 2)) gear(0.35, 0.655, 0.065, 8, -2, 150)
      if (c.quiet) {
        if (!has(c, 'gone', 1)) crate(c, has(c, 'moved', 1) ? 0.62 : 0.33)
        if (has(c, 'extra', 1)) crate(c, 0.52)
      }
      for (const x of [0.14, has(c, 'moved', 0) ? 0.6 : 0.74]) {
        g.fillStyle = ink(74)
        g.fillRect(w * x, h * 0.38, w * 0.12, h * 0.42)
        g.fillStyle = ink(on > 0 ? 150 : 18)
        g.fillRect(w * (x + 0.02), h * 0.44, w * 0.08, h * 0.32)
        if (x < 0.2 && has(c, 'extra', 0)) {
          g.fillStyle = ink(150)
          g.beginPath()
          g.arc(w * 0.2, h * 0.53, h * 0.035, 0, 7)
          g.fill()
          g.beginPath()
          g.moveTo(w * 0.2 - h * 0.05, h * 0.76)
          g.quadraticCurveTo(w * 0.2 - h * 0.06, h * 0.575, w * 0.2, h * 0.575)
          g.quadraticCurveTo(w * 0.2 + h * 0.06, h * 0.575, w * 0.2 + h * 0.05, h * 0.76)
          g.fill()
        }
      }
    },
  }
}

export const drawBall = ({ g, w, h }: FeedCtx, bx: number, by = 0.86) => {
  g.fillStyle = ink(238)
  g.beginPath()
  g.arc(w * bx, h * by, h * 0.062, 0, 7)
  g.fill()
  g.strokeStyle = ink(60)
  g.lineWidth = Math.max(1.5, h * 0.012)
  g.beginPath()
  g.arc(w * bx - h * 0.05, h * by, h * 0.05, -0.8, 0.8)
  g.stroke()
}
export function drawBlob({ g }: FeedCtx, x: number, y: number, r: number, T: number, wave = 0) {
  g.fillStyle = ink(206)
  g.beginPath()
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2
    const b = 1 + Math.sin(a * 3 + T * 2) * 0.05 + (wave > 0 ? Math.sin(a * 5 + T * 9) * 0.06 : 0)
    const flat = Math.sin(a) > 0 ? 0.62 : 0.95
    g.lineTo(x + Math.cos(a) * r * 1.15 * b, y + Math.sin(a) * r * b * flat)
  }
  g.fill()
  g.fillStyle = ink(48)
  for (const e of [-0.26, 0.26]) {
    g.beginPath()
    g.ellipse(x + r * e, y - r * 0.38, r * 0.07, r * (Math.sin(T * 1.3) > 0.97 ? 0.01 : 0.11), 0, 0, 7)
    g.fill()
  }
  g.strokeStyle = ink(48)
  g.lineWidth = Math.max(1.5, r * 0.035)
  g.beginPath()
  g.arc(x, y - r * 0.2, r * 0.2, 0.35, Math.PI - 0.35)
  g.stroke()
}

const slime = (): Feed => {
  let near = 0
  let wave = 0
  return {
    id: '999',
    mods: {
      gone: [tr('SCP-999 was gone', 'o SCP-999 sumiu'), tr('the ball was gone', 'a bola sumiu'), tr('the top block was gone from the pile', 'o bloco de cima da pilha sumiu')],
      extra: [tr('there was a second, smaller SCP-999', 'havia um segundo SCP-999, menor'), tr('there was a second ball', 'havia uma segunda bola'), tr('the pile had one block more', 'a pilha tinha um bloco a mais')],
      moved: [tr('SCP-999 was on the other side of the pile', 'o SCP-999 estava do outro lado da pilha'), tr('the pile was against the other wall', 'a pilha estava na outra parede'), tr('the ball had rolled to the middle', 'a bola tinha rolado para o meio')],
    },
    place: { en: 'Open pen', 'pt-BR': 'Cercado aberto' },
    act: { en: 'Wave at it', 'pt-BR': 'Acenar' },
    say: () => (near > 0.6 ? { en: 'It has noticed you. It is trying to hug the camera.', 'pt-BR': 'Percebeu você. Está tentando abraçar a câmera.' } : { en: 'It is stacking toys. The toys keep falling.', 'pt-BR': 'Está empilhando brinquedos. Os brinquedos caem sempre.' }),
    press: () => (wave = 1.6),
    draw(c) {
      const { g, w, h, t } = c
      near = c.quiet ? 0 : near + ((c.watched ? 1 : 0) - near) * c.dt * 0.35
      wave = Math.max(0, wave - c.dt)
      cellRoom(c, 150, 112)
      const T = c.calm ? 0 : t
      const r = h * (0.13 + near * 0.21)
      const x = w * ((has(c, 'moved', 0) ? 0.24 : 0.62) - near * 0.12 + Math.sin(T * 0.7) * (c.quiet ? 0.012 : 0.03))
      const y = h * (0.7 + near * 0.12)
      const [bs, bx, by] = c.quiet ? [0.085, has(c, 'moved', 1) ? 0.8 : 0.36, 0.66] : [0.055, 0.33, 0.6]
      const blocks = has(c, 'gone', 2) ? 2 : has(c, 'extra', 2) ? 4 : 3
      for (let i = 0; i < blocks; i++) {
        g.fillStyle = ink(c.quiet ? [48, 216, 66, 216][i] : 70 + i * 40)
        g.fillRect(w * bx, h * (by - i * bs), h * bs, h * bs * 0.91)
      }
      if (c.quiet) {
        if (!has(c, 'gone', 1)) drawBall(c, has(c, 'moved', 2) ? 0.5 : 0.3)
        if (has(c, 'extra', 1)) drawBall(c, 0.8, 0.8)
        if (has(c, 'extra', 0)) drawBlob(c, w * 0.8, y + r * 0.2, r * 0.6, T)
        if (has(c, 'gone', 0)) return
      }
      drawBlob(c, x, y, r, T, wave)
    },
  }
}

const stairs = (): Feed => {
  let depth = 0
  let lamp = 1
  const bulb = ({ g, w, h, t, calm }: FeedCtx, bx: number, by: number) => {
    const gl = g.createRadialGradient(w * bx, h * by, 0, w * bx, h * by, h * 0.24)
    gl.addColorStop(0, ink(255, 0.5 + (calm ? 0 : Math.sin(t * 1.7) * 0.05)))
    gl.addColorStop(1, ink(255, 0))
    g.fillStyle = gl
    g.fillRect(w * bx - h * 0.24, h * by - h * 0.24, h * 0.48, h * 0.48)
    g.fillStyle = ink(246)
    g.beginPath()
    g.arc(w * bx, h * by, h * 0.032, 0, 7)
    g.fill()
  }
  const rail = ({ g, w, h }: FeedCtx, dir: number) => {
    g.strokeStyle = ink(150)
    g.lineWidth = Math.max(2, h * 0.018)
    g.beginPath()
    g.moveTo(w * (0.5 + dir * 0.13), h * 0.4)
    g.lineTo(w * (0.5 + dir * 0.4), h * 0.62)
    for (const k of [0.1, 0.45, 0.85]) {
      g.moveTo(w * (0.5 + dir * (0.13 + 0.27 * k)), h * (0.4 + 0.22 * k))
      g.lineTo(w * (0.5 + dir * (0.13 + 0.27 * k)), h * (0.5 + 0.36 * k))
    }
    g.stroke()
  }
  const shoe = ({ g, w, h }: FeedCtx) => {
    g.fillStyle = ink(236)
    g.beginPath()
    g.ellipse(w * 0.42, h * 0.8, h * 0.055, h * 0.022, 0, 0, 7)
    g.fill()
    g.fillRect(w * 0.42 - h * 0.055, h * 0.755, h * 0.045, h * 0.045)
  }
  return {
    id: '087',
    mods: {
      gone: [tr('the lamp was gone', 'a lâmpada sumiu'), tr('the handrail was gone', 'o corrimão sumiu'), tr('one step was missing', 'faltava um degrau')],
      extra: [tr('a face was at the bottom of the flight', 'havia um rosto no fim do lance'), tr('there was a second lamp', 'havia uma segunda lâmpada'), tr('there was a small shoe on a step', 'havia um sapatinho num degrau')],
      moved: [tr('the lamp was on the other side', 'a lâmpada estava do outro lado'), tr('the handrail was on the other side', 'o corrimão estava do outro lado'), tr('the lamp was hanging lower', 'a lâmpada estava mais baixa')],
    },
    place: { en: 'Behind the locked door', 'pt-BR': 'Atrás da porta trancada' },
    act: { en: 'Lower the camera', 'pt-BR': 'Descer a câmera' },
    say: () => ({
      en: `Flight ${Math.floor(depth) + 1}. The crying sounds as far away as before.`,
      'pt-BR': `Lance ${Math.floor(depth) + 1}. O choro parece tão longe quanto antes.`,
    }),
    press: () => (lamp = 0),
    draw(c) {
      const { g, w, h } = c
      if (lamp < 1) {
        const k = lamp
        lamp = Math.min(1, lamp + c.dt * 0.7)
        depth += lamp - k
      }
      wipe(c, 6)
      const f = depth % 1
      const flip = Math.floor(depth) % 2 ? -1 : 1
      if (c.quiet && has(c, 'extra', 0)) {
        g.fillStyle = ink(150)
        g.beginPath()
        g.ellipse(w * 0.5, h * 0.33, h * 0.075, h * 0.1, 0, 0, 7)
        g.fill()
        g.fillStyle = ink(6)
        for (const e of [-0.028, 0.028]) {
          g.beginPath()
          g.ellipse(w * 0.5 + h * e, h * 0.315, h * 0.014, h * 0.019, 0, 0, 7)
          g.fill()
        }
      }
      for (let i = 9; i >= 0; i--) {
        const k = (i + 1 - f * 1) / 10
        if (k <= 0) continue
        const s = Math.pow(1 - k, 1.6)
        const v = (c.quiet ? 190 : 120) * Math.max(0, s - 0.08)
        if (i === 4 && has(c, 'gone', 2)) continue
        const y = h * (0.42 + s * 0.6)
        const half = w * (0.1 + s * 0.42)
        const cx = w * (0.5 + flip * k * 0.05)
        g.fillStyle = ink(v)
        g.fillRect(cx - half, y, half * 2, h * 0.05 * (0.4 + s))
        g.fillStyle = ink(v * 0.45)
        g.fillRect(cx - half, y + h * 0.05 * (0.4 + s), half * 2, h * 0.08 * (0.3 + s))
      }
      if (c.quiet) {
        if (!has(c, 'gone', 1)) rail(c, has(c, 'moved', 1) ? -1 : 1)
        if (!has(c, 'gone', 0)) bulb(c, has(c, 'moved', 0) ? 0.74 : 0.27, has(c, 'moved', 2) ? 0.4 : 0.24)
        if (has(c, 'extra', 1)) bulb(c, 0.66, 0.2)
        if (has(c, 'extra', 2)) shoe(c)
      }
    },
  }
}

export const makeFeeds = (): Feed[] => [statue(), coffin(), yule(), clock914(), slime(), stairs()]
