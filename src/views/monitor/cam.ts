// P13: the small pictures. What a stray camera sees, one drawing for each file that has a page here, in the grey-green of a
// cheap night camera; the fax prints the same drawings in black dots. All ours, made in code. The six cells of the camera
// wall lend theirs (views/cameras/feeds.ts). The face of SCP-096 is never drawn, and nothing here shows an injury.
import type { Feed } from '../cameras/feeds'

export const CW = 320
export const CH = 240
type G = CanvasRenderingContext2D
/** Draws one frame. `t`: seconds. */
export type Scene = (g: G, t: number, calm: boolean) => void

const ink = (v: number, a = 1) => `rgb(${v * 0.86} ${v} ${v * 0.9} / ${a})`
const box = (g: G, x: number, y: number, w: number, h: number, v: number, a = 1) => { g.fillStyle = ink(v, a); g.fillRect(x, y, w, h) }
const poly = (g: G, v: number, p: number[], a = 1) => { g.fillStyle = ink(v, a); g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill() }
const oval = (g: G, x: number, y: number, rx: number, ry: number, v: number, a = 1, rot = 0) => { g.fillStyle = ink(v, a); g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, 7); g.fill() }
const line = (g: G, v: number, w: number, p: number[], a = 1) => { g.strokeStyle = ink(v, a); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke() }
const path = (g: G, v: number, d: string, a = 1) => { g.fillStyle = ink(v, a); g.fill(new Path2D(d)) }
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x) }
/** A bare room seen from the corner of the ceiling. */
const room = (g: G, wall = 116, floor = 82) => {
  box(g, 0, 0, CW, CH, wall * 0.5)
  poly(g, wall * 0.7, [0, 0, 70, 34, 70, 148, 0, 240])
  poly(g, wall * 0.8, [320, 0, 250, 34, 250, 148, 320, 240])
  box(g, 70, 34, 180, 114, wall)
  poly(g, floor, [0, 240, 70, 148, 250, 148, 320, 240])
}
const lamp = (g: G, x: number, w: number, a = 0.13) => poly(g, 235, [x - 16, 0, x + 16, 0, x + w, 240, x - w, 240], a)
const bed = (g: G, x: number, y: number) => {
  oval(g, x + 66, y + 44, 84, 9, 20, 0.5)
  box(g, x - 6, y - 26, 7, 66, 150)
  box(g, x + 132, y - 8, 7, 48, 150)
  box(g, x, y, 134, 20, 204)
  box(g, x, y + 18, 134, 7, 110)
  oval(g, x + 22, y - 3, 19, 9, 228)
}
/** Somebody standing: feet at y, h tall. */
const man = (g: G, x: number, y: number, h: number, v: number, lean = 0) => {
  oval(g, x, y, h * 0.2, h * 0.035, 14, 0.5)
  poly(g, v, [x - h * 0.1, y, x - h * 0.02, y, x, y - h * 0.44, x + h * 0.02, y, x + h * 0.1, y, x + h * 0.12 + lean, y - h * 0.52, x - h * 0.12 + lean, y - h * 0.52])
  poly(g, v, [x - h * 0.11 + lean, y - h * 0.44, x + h * 0.11 + lean, y - h * 0.44, x + h * 0.15 + lean, y - h * 0.8, x - h * 0.15 + lean, y - h * 0.8])
  oval(g, x + lean, y - h * 0.9, h * 0.075, h * 0.095, v)
}

const S: Record<string, Scene> = {
  '055': (g, t) => {
    room(g)
    lamp(g, 160, 80)
    box(g, 128, 142, 64, 46, 150)
    box(g, 122, 136, 76, 9, 190)
    // whatever stands there leaves only a smear
    for (let i = 0; i < 9; i++) oval(g, 160 + Math.sin(t * 0.9 + i * 2.1) * 14, 108 + Math.cos(t * 0.7 + i * 1.3) * 12, 22 + rnd(i) * 16, 9 + rnd(i + 9) * 16, 90 + rnd(i + 3) * 130, 0.2)
    box(g, 116, 84, 90, 16, 128, 0.45)
  },
  '426': (g, t) => {
    room(g, 128)
    box(g, 60, 158, 200, 12, 176)
    box(g, 74, 170, 10, 70, 110)
    box(g, 236, 170, 10, 70, 110)
    const up = t % 7 < 3 ? 0 : 20
    box(g, 132, 88 + 22 - up, 24, 40, 214)
    box(g, 164, 88 + 24 - up, 24, 40, 200)
    path(g, 226, 'M112 158V122q0-14 16-14h64q16 0 16 14v36z')
    path(g, 168, 'M192 108h0q16 0 16 14v36h-14V122q0-10-2-14z')
    box(g, 210, 124 + up * 0.6, 12, 6, 90)
    oval(g, 126, 146, 4, 4, 70)
  },
  '096': (g, t, calm) => {
    // no camera may see inside the cube: this is what the pressure floor feels, one pair of feet by the east wall
    box(g, 0, 0, 320, 240, 26)
    const at = calm ? 4.5 : 4.5 + Math.sin(t * 0.35) * 3.6
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 9; x++) {
        const near = x === 7 ? Math.max(0, 1 - Math.abs(y - at) / 1.3) : 0
        box(g, 72 + x * 20, 34 + y * 20, 17, 17, 46 + near * 190)
      }
    box(g, 66, 28, 188, 3, 120)
    box(g, 66, 213, 188, 3, 120)
    box(g, 66, 28, 3, 188, 120)
    box(g, 251, 28, 3, 188, 170)
  },
  '079': (g, t) => {
    room(g, 88, 60)
    box(g, 50, 172, 220, 14, 130)
    oval(g, 160, 176, 100, 6, 20, 0.4)
    path(g, 188, 'M92 172v-20h136v20z')
    path(g, 206, 'M106 150V72q0-8 8-8h92q8 0 8 8v78z')
    path(g, 150, 'M206 64q8 0 8 8v78h-10V72q0-8-6-8z')
    box(g, 116, 76, 78, 58, 16)
    const lit = 0.75 + Math.sin(t * 3) * 0.12
    // the big X it puts on the screen when it does not want to talk
    line(g, 236, 9, [138, 88, 172, 122], lit)
    line(g, 236, 9, [172, 88, 138, 122], lit)
    for (let i = 0; i < 9; i++) box(g, 102 + i * 13, 158, 10, 4, 96)
    line(g, 60, 3, [228, 166, 262, 168, 268, 200])
    box(g, 262, 200, 12, 8, 60)
  },
  '2521': (g, t, calm) => {
    room(g, 92, 60)
    lamp(g, 116, 60, 0.18)
    box(g, 92, 142, 48, 6, 180)
    line(g, 160, 5, [96, 148, 92, 190])
    line(g, 160, 5, [136, 148, 140, 190])
    box(g, 132, 96, 6, 50, 170)
    for (let i = 0; i < 4; i++) poly(g, 220, [88 + i * 17, 200 + (i % 2) * 9, 104 + i * 17, 198 + (i % 2) * 9, 108 + i * 17, 208 + (i % 2) * 9, 91 + i * 17, 211 + (i % 2) * 9])
    // something tall in the corner that the light does not reach
    const r = calm ? 0 : Math.sin(t * 0.5) * 4
    path(g, 26, 'M232 34q14-14 26 0l10 60 12 110h-66l10-110z')
    for (const y of [92, 118, 146]) line(g, 26, 5, [238, y, 204 + r, y + 24, 186 + r, y + 12, 178 + r, y + 20])
  },
  '294': (g, t) => {
    room(g, 124)
    path(g, 200, 'M100 190V44q0-6 6-6h108q6 0 6 6v146z')
    path(g, 150, 'M206 38h8q6 0 6 6v146h-14z')
    box(g, 112, 50, 84, 22, 50)
    for (let i = 0; i < 24; i++) box(g, 114 + (i % 8) * 10.4, 80 + Math.floor(i / 8) * 9, 8, 6.4, i === Math.floor(t * 2) % 24 ? 250 : 96)
    box(g, 120, 114, 68, 62, 34)
    const f = Math.min(1, (t % 9) / 5)
    if (f < 1) box(g, 152, 120, 4, 42, 180)
    path(g, 236, 'M140 146h28l-4 28h-20z')
    oval(g, 154, 148, 12, 2.6, 60)
    for (let i = 0; i < 3; i++) line(g, 230, 2, [148 + i * 6, 140, 146 + i * 6 + Math.sin(t * 2 + i) * 3, 130, 149 + i * 6, 120], 0.35 * f)
    oval(g, 160, 194, 80, 8, 20, 0.35)
  },
  '1171': (g, t) => {
    box(g, 0, 0, CW, CH, 60)
    box(g, 44, 18, 232, 186, 150)
    box(g, 54, 28, 212, 166, 206)
    // the writing comes by itself: nobody is ever seen on the other side
    const all: number[][] = [[72, 66, 78, 52, 84, 80, 92, 54, 98, 78], [106, 76, 112, 56, 120, 76, 109, 69, 117, 69], [128, 56, 128, 78, 142, 56, 142, 78], [152, 78, 152, 56, 166, 60, 152, 67, 168, 78], [178, 62, 186, 54, 190, 66, 180, 80, 194, 76], [74, 108, 82, 124, 92, 100, 98, 124, 108, 102], [118, 106, 118, 126, 132, 126, 132, 104], [144, 126, 150, 104, 158, 126], [168, 104, 184, 104, 176, 104, 176, 126], [90, 148, 210, 144]]
    let left = (t % 14) * 14
    for (const p of all) {
      const n = Math.min(p.length / 2, Math.floor(left / 3) + 1)
      if (left <= 0) break
      line(g, 70, 5, p.slice(0, n * 2))
      if (n * 2 === p.length) line(g, 70, 2, [p[p.length - 2], p[p.length - 1], p[p.length - 2], p[p.length - 1] + 12 + rnd(p[0]) * 14], 0.5)
      left -= p.length * 1.6
    }
    box(g, 156, 18, 8, 186, 150)
    box(g, 34, 204, 252, 12, 176)
  },
  '3008': (g, t, calm) => {
    box(g, 0, 0, CW, CH, 26)
    poly(g, 58, [0, 240, 120, 106, 200, 106, 320, 240])
    for (let i = 4; i >= 0; i--) {
      const s = 1 - i * 0.18
      for (const d of [-1, 1]) {
        const x = 160 + d * (34 + s * 92)
        const h = 40 + s * 110
        const y = 106 + s * 84
        poly(g, 60 + s * 90, [x - d * 26 * s, y - h, x + d * 34 * s, y - h, x + d * 34 * s, y, x - d * 26 * s, y])
        for (let k = 1; k < 4; k++) box(g, Math.min(x - d * 26 * s, x + d * 34 * s), y - (h * k) / 4, 60 * s, 3, 24)
      }
    }
    const w = calm ? 0.55 : (t * 0.09) % 1
    const x = 70 + w * 180
    path(g, 12, `M${x - 14} 206l5-74-9-6-3 44-7-1 4-60 14-8h20l14 8 4 60-7 1-3-44-9 6 5 74h-9l-4-60-4 60z`)
    oval(g, x, 86, 9, 12, 200)
    box(g, x - 7, 106, 14, 26, 150)
  },
  '2317': (g, t) => {
    box(g, 0, 0, CW, 132, 118)
    box(g, 0, 128, CW, 112, 66)
    oval(g, 60, 42, 60, 9, 150, 0.6)
    oval(g, 246, 62, 74, 8, 146, 0.5)
    for (let i = 0; i < 70; i++) { const x = rnd(i) * 320; const y = 134 + rnd(i + 80) * 104; line(g, 104, 1.6, [x, y, x + Math.sin(t + i) * 3, y - 7 - (y - 130) * 0.1]) }
    poly(g, 20, [134, 198, 194, 198, 250, 212, 178, 212], 0.5)
    box(g, 126, 82, 70, 118, 178)
    box(g, 133, 90, 56, 110, 38)
    box(g, 137, 94, 48, 104, 134)
    box(g, 144, 102, 34, 36, 112)
    box(g, 144, 148, 34, 40, 112)
    oval(g, 178, 146, 3.4, 3.4, 226)
    box(g, 137, 194, 48, 4, 250, 0.5 + Math.sin(t * 1.1) * 0.3)
  },
  '049': (g, t, calm) => {
    room(g, 108, 76)
    lamp(g, 160, 86)
    box(g, 214, 150, 60, 6, 170)
    box(g, 220, 156, 5, 40, 110)
    box(g, 264, 156, 5, 40, 110)
    path(g, 60, 'M228 150v-13h26v13zM236 137q0-8 5-8t5 8')
    const k = calm ? 0 : Math.sin(t * 0.8) * 3
    oval(g, 148, 208, 46, 8, 12, 0.6)
    path(g, 24, `M112 208q6-70 ${20 + k * 0.4}-104 4-14 18-14t20 14q14 34 18 104z`)
    path(g, 44, 'M150 92q12 4 16 16 12 34 16 100h-12q-4-70-20-116z')
    // an arm held out, the glove open
    line(g, 24, 13, [168, 116, 190, 130 + k, 206, 122 + k * 1.6])
    for (let i = 0; i < 4; i++) line(g, 24, 3, [206, 122 + k * 1.6, 216, 113 + k * 1.6 + i * 5])
    oval(g, 150, 80, 13, 15, 30)
    path(g, 212, 'M142 74q8-8 18-2l28 20q-22 2-34 0-14-4-12-18z')
    oval(g, 156, 79, 4, 4, 10)
    path(g, 18, 'M124 66h54l-2 5h-50zM136 66q0-24 15-24t15 24z')
  },
  '682': (g, t, calm) => {
    room(g, 96, 58)
    const y = 104 + (calm ? 0 : Math.sin(t * 0.6) * 5)
    path(g, 40, 'M62 214V54h196v160z')
    box(g, 68, y, 184, 104, 122)
    for (let i = 0; i < 12; i++) oval(g, 78 + rnd(i) * 164, 204 - ((t * (12 + rnd(i) * 20) + rnd(i + 5) * 100) % 96), 2 + rnd(i + 2) * 3, 2 + rnd(i + 2) * 3, 178, 0.6)
    // most of it is under the surface; the head and one claw are not
    path(g, 28, `M96 ${y + 82}q14-54 60-58 36-2 62 26l22 40z`)
    path(g, 22, `M122 ${y + 34}q-4-52 30-66l52-4q18 6 22 16l-42 12 38 6-6 12-46 4q-14 10-10 26z`)
    for (let i = 0; i < 6; i++) poly(g, 226, [176 + i * 8, y - 18 + i * 0.6, 180 + i * 8, y - 10 + i * 0.6, 184 + i * 8, y - 18 + i * 0.6])
    oval(g, 164, y - 24, 3.4, 2.6, 250)
    line(g, 22, 9, [214, y + 40, 238, y + 4, 254, 62])
    for (let i = 0; i < 3; i++) line(g, 214, 3, [252 + i * 3, 62, 256 + i * 6, 74])
    line(g, 210, 4, [62, 54, 258, 54])
    line(g, 170, 3, [62, 54, 62, 214, 258, 214, 258, 54])
  },
  '106': (g, t, calm) => {
    box(g, 0, 0, CW, CH, 150)
    for (let i = 1; i < 6; i++) box(g, i * 56 - 6, 0, 2, 200, 126)
    box(g, 0, 198, CW, 42, 78)
    const k = calm ? 0.8 : 0.55 + 0.45 * Math.min(1, (t % 16) / 9)
    for (let i = 0; i < 26; i++) oval(g, 160 + (rnd(i) - 0.5) * 120 * k, 122 + (rnd(i + 40) - 0.5) * 170 * k, 16 + rnd(i + 7) * 24, 14 + rnd(i + 11) * 26, 40 + rnd(i) * 40, 0.42)
    for (let i = 0; i < 7; i++) box(g, 108 + i * 17, 150, 3, 30 + rnd(i) * 60 * k, 44, 0.7)
    // an old man, half out of the wall
    path(g, 16, 'M136 204q-4-60 6-92 6-14 18-14t20 14q10 34 4 92z', k)
    oval(g, 161, 84, 12, 16, 20, k)
    line(g, 16, 9, [140, 122, 118, 142, 112, 170], k)
    line(g, 16, 9, [180, 122, 204, 138, 214, 164], k)
    oval(g, 156, 82, 1.8, 1.8, 220, k)
    oval(g, 166, 82, 1.8, 1.8, 220, k)
  },
  '3001': (g, t, calm) => {
    box(g, 0, 0, CW, CH, 6)
    for (let i = 0; i < 5; i++) oval(g, 160, 120, 160 - i * 26, 100 - i * 18, 20 + i * 3, 0.22)
    const a = calm ? 0.4 : t * 0.16
    g.save()
    g.translate(160 + Math.sin(a) * 26, 104 + Math.cos(a * 1.3) * 14)
    g.rotate(a)
    // a man with nothing round him, very small
    oval(g, 0, -15, 4.4, 5, 190)
    line(g, 176, 7, [0, -8, 0, 5])
    line(g, 176, 3.4, [0, -6, -13, -12])
    line(g, 176, 3.4, [0, -6, 13, 0])
    line(g, 176, 4, [0, 5, -7, 18])
    line(g, 176, 4, [0, 5, 9, 16])
    g.restore()
    oval(g, 206, 186, 2.6, 2.6, 255, Math.sin(t * 2) > 0 ? 1 : 0.3)
    box(g, 196, 190, 24, 13, 88)
  },
  '330': (g, t) => {
    room(g, 128)
    poly(g, 166, [30, 164, 290, 164, 320, 196, 0, 196])
    box(g, 0, 196, CW, 12, 108)
    for (let i = 0; i < 16; i++) { const x = 110 + rnd(i) * 74; const y = 128 - Math.sin(((x - 104) / 86) * Math.PI) * (6 + rnd(i + 5) * 18); oval(g, x, y, 8, 5.6, 110 + rnd(i + 2) * 140, 1, i); line(g, 200, 2, [x - 11, y, x - 7, y]) }
    path(g, 224, 'M96 126h104q-4 44-34 48h-36q-30-4-34-48z')
    path(g, 178, 'M170 126h30q-4 44-34 48h-8q14-14 12-48z')
    poly(g, 240, [212, 146, 262, 142, 268, 174, 216, 178])
    line(g, 60, 2.4, [222, 153, 254, 150])
    line(g, 60, 2.4, [223, 161, 248, 159])
    line(g, 60, 3, [232, 170, 232 + 8 * Math.min(1, (t % 6) / 2), 169.4])
  },
  '2295': (g, t, calm) => {
    room(g, 112, 78)
    bed(g, 96, 150)
    path(g, 150, 'M130 150q40-22 92 0z')
    const k = calm ? 0 : Math.sin(t * 2.6) * 9
    // a small bear on the blanket, sewing
    oval(g, 178, 126, 17, 18, 206)
    oval(g, 178, 101, 14, 12, 214)
    oval(g, 167, 91, 5.6, 5.6, 196)
    oval(g, 189, 91, 5.6, 5.6, 196)
    oval(g, 178, 105, 5.4, 4, 240)
    oval(g, 173, 98, 1.8, 1.8, 20)
    oval(g, 183, 98, 1.8, 1.8, 20)
    poly(g, 90, [170, 118, 180, 116, 182, 126, 172, 128])
    line(g, 60, 1.4, [168, 116, 184, 130], 0.8)
    line(g, 206, 8, [190, 120, 202, 116 - k])
    line(g, 252, 1.8, [202, 116 - k, 214, 110 - k])
    line(g, 252, 1, [214, 110 - k, 196, 142, 188, 148], 0.8)
    line(g, 206, 9, [168, 138, 158, 147])
  },
  '1762': (g, t, calm) => {
    room(g, 118)
    path(g, 170, 'M122 194v-34h76v34z')
    poly(g, 206, [122, 160, 132, 138, 208, 138, 198, 160])
    poly(g, 30, [130, 158, 137, 143, 200, 143, 193, 158])
    for (let i = 0; i < 6; i++) { const a = (t * 0.3 + i / 6) % 1; oval(g, 166 + Math.sin(i * 2 + t) * 12 * a, 146 - a * 84, 8 + a * 20, 6 + a * 12, 226, 0.3 * (1 - a)) }
    for (let i = 0; i < 5; i++) {
      const a = (calm ? 0 : t * (0.5 + i * 0.07)) + i * 1.3
      const f = calm ? 0.6 : Math.abs(Math.sin(t * 5 + i))
      g.save()
      g.translate(160 + Math.cos(a) * (50 + i * 12), 74 + Math.sin(a * 1.4) * 32)
      g.scale(Math.sin(a) > 0 ? -1 : 1, 1)
      poly(g, 246, [-14, 0, 6, -3, 18, -8, 8, 4])
      poly(g, 208, [-4, -1, 5, -2, -6, -8 - f * 14])
      poly(g, 178, [-2, 0, 6, 0, 3, 4 + f * 9])
      poly(g, 226, [-14, 0, -26, -5, -23, 3])
      g.restore()
    }
  },
  '662': (g, t) => {
    room(g, 122)
    poly(g, 178, [40, 172, 150, 172, 162, 196, 28, 196])
    box(g, 28, 196, 134, 9, 108)
    path(g, 232, 'M78 174q0-26 14-28 14 2 14 28zM74 174h36v5H74z')
    box(g, 89, 126, 6, 21, 80)
    // he is there, and then he is not, and nobody saw him walk in
    if (t % 9 > 3.4) {
      man(g, 214, 212, 142, 28)
      poly(g, 236, [206, 104, 222, 104, 214, 130])
      oval(g, 214, 84, 9.6, 12, 206)
      line(g, 28, 9, [198, 108, 182, 132, 196, 138])
      box(g, 168, 126, 36, 4, 244)
      path(g, 236, 'M176 126v-10h16v10z')
    }
  },
  '2006': (g, t, calm) => {
    box(g, 0, 0, CW, CH, 34)
    box(g, 0, 0, 104, 156, 62)
    for (let i = 0; i < 6; i++) box(g, 14 + (i % 2) * 42, 18 + Math.floor(i / 2) * 42, 22, 26, i === 3 ? 226 : 40)
    box(g, 0, 156, CW, 84, 78)
    lamp(g, 226, 70, 0.17)
    const up = calm ? 1 : Math.min(1, Math.max(0, Math.sin(t * 0.9) * 1.6))
    const y = 230 - up * 60
    path(g, 22, `M168 ${y + 40}q-6-64 26-78h52q32 14 26 78z`)
    oval(g, 220, y - 50, 24, 24, 26)
    oval(g, 220, y - 43, 15, 14, 150)
    oval(g, 214, y - 50, 2.4, 2.4, 10)
    oval(g, 226, y - 50, 2.4, 2.4, 10)
    line(g, 10, 3, [212, y - 37, 220, y - 33, 228, y - 37])
    // the zip gives him away
    line(g, 190, 2, [220, y - 24, 220, y + 34], 0.7)
    line(g, 22, 20, [178, y - 16, 156, y - 40, 160, y - 72 * up])
    line(g, 22, 20, [262, y - 16, 284, y - 40, 280, y - 72 * up])
    for (let i = 0; i < 9; i++) oval(g, 156 + i * 16, 206 - (i % 3) * 7, 20, 20, 52 + (i % 2) * 12)
    box(g, 0, 214, CW, 26, 58)
  },
  '5031': (g, t, calm) => {
    room(g, 112, 80)
    box(g, 158, 126, 76, 70, 190)
    box(g, 158, 120, 76, 8, 226)
    box(g, 168, 144, 56, 40, 66)
    const j = calm ? 0 : Math.max(0, Math.sin(t * 7)) * (t % 5 < 1.6 ? 4 : 1)
    path(g, 58, 'M176 120V98h42v22z')
    line(g, 58, 4, [218, 104, 242, 102])
    box(g, 173, 93 - j, 48, 5, 92)
    oval(g, 197, 91 - j, 4, 3, 130)
    for (let i = 0; i < 4; i++) { const a = (t * 0.35 + i / 4) % 1; oval(g, 196 + Math.sin(t + i * 2) * 10, 88 - a * 58, 7 + a * 14, 6 + a * 9, 226, 0.3 * (1 - a)) }
    // a table for two, and one of the chairs is pulled out
    box(g, 56, 164, 74, 6, 176)
    box(g, 90, 170, 6, 34, 110)
    oval(g, 76, 162, 13, 3.4, 240)
    oval(g, 110, 162, 13, 3.4, 240)
    box(g, 34, 172, 22, 5, 140)
    line(g, 140, 4, [36, 176, 34, 208])
    line(g, 140, 4, [54, 176, 56, 208])
    line(g, 140, 4, [36, 172, 32, 140])
  },
  '939': (g, t, calm) => {
    box(g, 0, 0, CW, CH, 10)
    for (let i = 0; i < 6; i++) { const s = 1 - i * 0.155; const w = 160 * s; const h = 120 * s; box(g, 160 - w, 112 - h, w * 2, h * 2, 70 - i * 11) ; box(g, 160 - w + 6 * s, 112 - h + 6 * s, w * 2 - 12 * s, h * 2 - 12 * s, 54 - i * 9) }
    oval(g, 160, 52, 10, 3, 230, 0.8)
    const k = calm ? 0 : Math.sin(t * 0.9) * 8
    // low, on four legs, no eyes at all
    path(g, 118, 'M116 166q6-32 48-34 40 0 48 32l-4 42h-9l-4-26-54 0-6 26h-9z')
    path(g, 96, 'M200 142q12 8 12 22l-4 42h-9l-3-44z')
    line(g, 118, 9, [122, 164, 112, 186, 120, 206])
    path(g, 134, `M${130 + k} 134q-34-8-44 12-6 14 6 20l40 2q14-18-2-34z`)
    for (let i = 0; i < 6; i++) poly(g, 236, [90 + k + i * 6, 158, 93 + k + i * 6, 166, 96 + k + i * 6, 158])
    for (let i = 0; i < 6; i++) poly(g, 70, [136 + i * 13, 134 - Math.sin(i * 0.6) * 5, 142 + i * 13, 122 - Math.sin(i * 0.6) * 5, 148 + i * 13, 134 - Math.sin(i * 0.6) * 5])
  },
  '1437': (g, t) => {
    box(g, 0, 0, CW, 118, 104)
    box(g, 0, 112, CW, 128, 78)
    for (let i = 0; i < 5; i++) line(g, 150, 3, [26 + i * 67, 142, 26 + i * 67, 112])
    line(g, 150, 2, [0, 120, 320, 120])
    oval(g, 160, 186, 70, 20, 118)
    oval(g, 160, 188, 60, 16, 6)
    for (let i = 0; i < 5; i++) {
      const a = (t * 0.2 + i / 5) % 1
      const y = 186 - Math.sin(Math.min(1, a * 1.15) * Math.PI * 0.62) * 150
      g.save()
      g.translate(124 + i * 18 + Math.sin(a * 5 + i) * 10, y)
      g.rotate(a * 5 + i)
      if (i % 3 === 0) { box(g, -10, -13, 20, 26, 210); box(g, -5, -16, 10, 6, 90); line(g, 90, 1.6, [-6, -4, 6, -4]); line(g, 90, 1.6, [-6, 2, 4, 2]) }
      else if (i % 3 === 1) { oval(g, 0, 0, 9, 9, 232); oval(g, 0, 0, 4, 4, 100) }
      else { box(g, -12, -3, 24, 7, 236); box(g, 6, -6, 6, 13, 160) }
      g.restore()
    }
  },
  '4999': (g, t) => {
    room(g, 88, 62)
    lamp(g, 126, 60, 0.17)
    bed(g, 58, 150)
    path(g, 168, 'M92 150q36-20 98 0z')
    oval(g, 82, 141, 9, 9, 214)
    // the visitor, sitting, holding a hand
    box(g, 212, 160, 38, 6, 130)
    line(g, 130, 4, [246, 164, 248, 204])
    line(g, 130, 4, [216, 164, 214, 204])
    path(g, 24, 'M214 164q-4-44 14-52 20 2 20 52z')
    line(g, 24, 12, [218, 166, 200, 170, 200, 206])
    line(g, 24, 8, [222, 126, 200, 142, 180, 148])
    oval(g, 226, 100 + Math.sin(t * 0.7), 9.4, 12, 190)
    path(g, 18, 'M212 94h28v4h-28zM217 94q1-13 9-13t10 13z')
    line(g, 220, 1.6, [30, 80, 38, 80, 42, 68, 48, 92, 52, 80, 62, 80], 0.8)
  },
  '990': (g, t, calm) => {
    box(g, 0, 0, CW, CH, 178)
    for (let i = 0; i < 7; i++) oval(g, 40 + i * 44, 210 + Math.sin(i + t * 0.4) * 8, 70, 34, 206, 0.5)
    const f = calm ? 0 : Math.sin(t * 0.6) * 5
    // a tidy man, the only thing in focus
    man(g, 160, 212 + f, 158, 40)
    poly(g, 236, [150, 90 + f, 170, 90 + f, 160, 122 + f])
    poly(g, 60, [157, 92 + f, 163, 92 + f, 165, 116 + f, 160, 122 + f, 155, 116 + f])
    oval(g, 160, 70 + f, 11, 14, 222)
    path(g, 40, `M149 ${66 + f}q0-14 12-13 11 1 10 12-8-6-22 1z`)
    for (let i = 0; i < 4; i++) box(g, 0, 40 + i * 52 + ((t * 10) % 52), CW, 8, 196, 0.2)
  },
  '1230': (g, t) => {
    room(g, 104, 74)
    lamp(g, 214, 64, 0.2)
    // asleep in the armchair, the book open on the chest
    path(g, 96, 'M92 204V120q0-16 18-16h84q18 0 18 16v84z')
    path(g, 128, 'M80 204v-54q0-9 12-9t12 9v26h96v-26q0-9 12-9t12 9v54z')
    path(g, 40, 'M116 178q0-46 34-48 36 2 36 48z')
    oval(g, 142, 116, 14, 15, 214, 1, -0.3)
    line(g, 40, 14, [130, 178, 124, 206])
    line(g, 40, 14, [172, 178, 178, 206])
    const b = Math.sin(t * 1.2) * 1.6
    poly(g, 186, [128, 158 + b, 152, 146 + b, 176, 158 + b, 174, 168 + b, 152, 157 + b, 130, 168 + b])
    line(g, 90, 2, [152, 146 + b, 152, 157 + b])
    for (let i = 0; i < 3; i++) { const a = (t * 0.18 + i / 3) % 1; path(g, 236, `M${160 + a * 40} ${100 - a * 64}l14-3-4 10 13-3`, 0); line(g, 236, 2.4, [158 + a * 40, 98 - a * 62, 168 + a * 40, 98 - a * 62, 158 + a * 40, 108 - a * 62, 168 + a * 40, 108 - a * 62], 0.7 * (1 - a)) }
  },
  '5000': (g, t) => {
    room(g, 110, 78)
    lamp(g, 160, 92, 0.18)
    oval(g, 160, 214, 58, 9, 14, 0.5)
    path(g, 170, 'M136 212l4-66h16l3 66zM164 212l3-66h16l4 66z')
    path(g, 206, 'M124 150l6-66q30-12 62 0l6 66-20 6h-34z')
    path(g, 146, 'M176 80q8 1 16 4l6 66-18 5z')
    line(g, 190, 17, [124, 96, 110, 126, 112, 158])
    line(g, 160, 17, [198, 96, 212, 126, 210, 158])
    path(g, 214, 'M140 78q-4-38 21-38t21 38q-20 10-42 0z')
    path(g, 26, 'M145 58q16-7 32 0l-2 11q-14 4-28 0z')
    box(g, 148, 104, 26, 18, 40)
    for (let i = 0; i < 3; i++) box(g, 151, 108 + i * 4.6, 6 + ((Math.floor(t * 2) + i * 5) % 14), 2, 240)
  },
  '093': (g, t) => {
    room(g, 100, 70)
    path(g, 176, 'M124 200V56q0-26 38-26t38 26v144z')
    path(g, 28, 'M132 194V58q0-20 30-20t30 20v136z')
    // the wrong room on the other side: a horizon, and wind
    poly(g, 96, [132, 138, 192, 128, 192, 194, 132, 194])
    for (let i = 0; i < 7; i++) line(g, 150, 1.4, [134 + ((t * 26 + i * 23) % 50), 146 + i * 6, 142 + ((t * 26 + i * 23) % 50), 145 + i * 6], 0.8)
    man(g, 78, 214, 136, 38)
    line(g, 38, 11, [90, 114, 118, 118, 134, 120])
    line(g, 100, 9, [134, 120, 158, 116])
    oval(g, 162, 114, 7, 7, 224)
    oval(g, 162, 114, 3, 3, 120)
  },
  '3000': (g, t, calm) => {
    box(g, 0, 0, CW, CH, 8)
    for (let i = 0; i < 7; i++) box(g, 0, i * 34, CW, 36, 40 - i * 5)
    poly(g, 190, [140, 0, 168, 0, 262, 240, 60, 240], 0.16)
    // it goes by, and it goes on going by
    const k = calm ? 0 : t * 14
    g.save()
    g.translate(0, Math.sin(t * 0.3) * 5)
    path(g, 58, 'M-10 144q90-40 170-10t170-14v76q-90 40-170 12t-170 14z')
    for (let i = -1; i < 18; i++) { const x = i * 22 - (k % 22); line(g, 82, 3, [x, 146 - Math.sin((x + 10) / 54) * 12, x + 9, 170, x, 206 - Math.sin((x + 10) / 54) * 12], 0.6) }
    path(g, 40, 'M-10 144q90-40 170-10t170-14l-3-14q-90 26-168 12T-10 130z')
    g.restore()
    g.save()
    g.translate(118 + Math.sin(t * 0.5) * 9, 76)
    g.rotate(0.5)
    line(g, 206, 7, [-14, 0, 8, 0])
    oval(g, 13, 0, 5, 5, 220)
    line(g, 150, 3, [-14, 0, -30, -4 + Math.sin(t * 4) * 4])
    poly(g, 240, [18, -2, 74, -20, 74, 26], 0.22)
    g.restore()
  },
}
const cloth: Scene = (g, t, calm) => {
  room(g)
  lamp(g, 160, 84)
  box(g, 122, 168, 76, 34, 140)
  oval(g, 160, 204, 74, 9, 14, 0.4)
  const k = calm ? 0 : Math.sin(t * 1.1) * 2.4
  path(g, 214, `M108 176q14-20 18-60 6-${36 + k} 34-${38 + k} 30 2 36 40 4 40 18 58-8 8-16 0-8 9-17 0-9 8-18 0-9 9-18 0-9 8-18 0-9 8-19 0z`)
  path(g, 172, 'M184 96q12 14 14 38 4 28 16 42-8 8-16 0-8 9-17 0 10-40 3-80z')
  line(g, 176, 3, [142, 112, 136, 164])
}
const post: Scene = (g, t) => {
  box(g, 0, 0, CW, CH, 14)
  box(g, 0, 168, CW, 72, 34)
  for (let i = 0; i < 40; i++) oval(g, rnd(i) * 320, rnd(i + 60) * 150, 0.9, 0.9, 200, 0.5)
  const b = 0.8 + Math.sin(t * 1.6) * 0.2
  poly(g, 236, [150, 62, 178, 62, 250, 212, 84, 212], 0.2 * b)
  oval(g, 166, 212, 84, 12, 210, 0.26 * b)
  line(g, 128, 5, [120, 208, 120, 66, 128, 54, 158, 54])
  oval(g, 166, 60, 13, 7, 255, b)
  oval(g, 166, 60, 34, 24, 240, 0.2 * b)
}
/** The cat of one of our stories, walking along the bottom of whatever is on. */
export function catWalks(g: G, x: number, y: number, t: number, still: boolean): void {
  const s = still ? 0 : Math.sin(t * 7)
  g.save()
  g.translate(x, y)
  path(g, 8, 'M-30-26q22-10 48-2l12-14 2 8 8 0 3-8 4 14q0 12-14 13l-6 13h-54q-8-8-3-24z')
  for (const [i, dx] of [-26, -16, 12, 22].entries()) line(g, 8, 5, [dx, -6, dx + (i % 2 ? s : -s) * 6, 12])
  line(g, 8, 5, [-28, -20, -42, -34, -38, -50 + s * 3])
  oval(g, 40, -31, 1.7, 1.7, 240)
  g.restore()
}

const WALL = ['173', '895', '4666', '914', '999', '087']
export const hasScene = (id: string) => id in S || WALL.includes(id)
/** The drawing for a file; a covered thing for the ones we never drew. */
export async function sceneOf(id: string, guest?: 'cat' | 'lamp'): Promise<Scene> {
  if (guest === 'lamp') return post
  let base: Scene = S[id] ?? cloth
  if (WALL.includes(id)) {
    const feed: Feed | undefined = (await import('../cameras/feeds')).makeFeeds().find((f) => f.id === id)
    let last = 0
    if (feed) base = (g, t, calm) => {
      feed.draw({ g, w: CW, h: CH, t, dt: Math.min(0.1, Math.max(0, t - last)), watched: true, calm })
      last = t
    }
  }
  if (guest !== 'cat') return base
  return (g, t, calm) => {
    base(g, t, calm)
    catWalks(g, calm ? 150 : ((t * 46) % 460) - 60, 214, t, calm)
  }
}

/** One frame in black dots on paper, as a fax prints it. */
export function dither(scene: Scene, w: number, h: number): HTMLCanvasElement {
  const a = document.createElement('canvas')
  a.width = CW
  a.height = CH
  scene(a.getContext('2d')!, 4.2, true)
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d', { willReadFrequently: true })!
  g.drawImage(a, 0, 0, w, h)
  const im = g.getImageData(0, 0, w, h)
  const v = new Float32Array(w * h)
  // stretched and steepened first: a fax has no greys, and a room full of them comes out as sand
  const all = Array.from(v, (_, i) => im.data[i * 4 + 1]).sort((a, b) => a - b)
  const lo = all[Math.floor(all.length * 0.04)]
  const hi = Math.max(lo + 30, all[Math.floor(all.length * 0.97)])
  for (let i = 0; i < v.length; i++) {
    const u = Math.min(1, Math.max(0, (im.data[i * 4 + 1] - lo) / (hi - lo)))
    v[i] = 255 * Math.min(1, 0.08 + 1.05 * u ** 0.8)
  }
  // outlines in ink, or a pale thing on a pale wall would not be there at all
  const at = (x: number, y: number) => im.data[(Math.min(h - 1, y) * w + Math.min(w - 1, x)) * 4 + 1]
  for (let y = 0; y < h; y++)
    for (let i = 0; i < w; i++) {
      const e = Math.abs(at(i, y) - at(i + 1, y)) + Math.abs(at(i, y) - at(i, y + 1))
      if (e > 14) v[y * w + i] -= Math.min(260, e * 7)
    }
  for (let y = 0; y < h; y++)
    for (let i = 0; i < w; i++) {
      const p = y * w + i
      const on = v[p] < 128
      const e = v[p] - (on ? 0 : 255)
      if (i + 1 < w) v[p + 1] += (e * 7) / 16
      if (y + 1 < h) {
        if (i) v[p + w - 1] += (e * 3) / 16
        v[p + w] += (e * 5) / 16
        if (i + 1 < w) v[p + w + 1] += e / 16
      }
      im.data[p * 4] = 34
      im.data[p * 4 + 1] = 30
      im.data[p * 4 + 2] = 44
      im.data[p * 4 + 3] = on ? 235 : 0
    }
  g.putImageData(im, 0, 0)
  return c
}
