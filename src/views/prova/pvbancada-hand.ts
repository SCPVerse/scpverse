// The visitor's own left hand, laid on the table palm up, in a rubber glove. The glove was never alive; the hand is.
// Glove and skin are the same shapes, one a hair wider than the other; the bristles pierce the glove from above.
import * as THREE from 'three'
import { canvas, clamp, dice, mesh, surface, V } from './pvbancada-mat'

/** Where the knuckle is, where it points, how long, how thick, how much it curls up. */
interface Digit { x: number; z: number; to: [number, number]; long: number; r: number; curl: number }
const DIGITS: Digit[] = [
  { x: -0.55, z: 0.95, to: [-0.17, -1], long: 1.62, r: 0.92, curl: 0.2 },
  { x: -0.17, z: 0.9, to: [-0.03, -1], long: 1.8, r: 0.96, curl: 0.3 },
  { x: 0.21, z: 0.94, to: [0.09, -1], long: 1.66, r: 0.9, curl: 0.36 },
  { x: 0.56, z: 1.08, to: [0.24, -1], long: 1.34, r: 0.78, curl: 0.34 },
  { x: -0.62, z: 1.98, to: [-0.72, -0.78], long: 1.42, r: 1.08, curl: 0.16 },
]
const BASE = 0.21
const PALM = { x: 0, z: 2.05, w: 0.87, d: 1.42, h: 0.2 }
const radius = (t: number) => {
  const g = (c: number, w: number, h: number) => h * Math.exp(-(((t - c) / w) ** 2))
  const r = 0.198 - t * 0.024 + g(0.45, 0.08, 0.012) + g(0.87, 0.08, 0.014) - g(0.45, 0.016, 0.008) - g(0.71, 0.016, 0.008) - g(0.58, 0.07, 0.008)
  return t > 0.89 ? r * Math.sqrt(Math.max(0, 1 - ((t - 0.89) / 0.11) ** 2)) : r
}
const spine = (d: Digit, t: number, out = V()) => {
  const n = Math.hypot(...d.to)
  return out.set(d.x + (d.to[0] / n) * d.long * t, BASE + d.curl * t * t - 0.1 * clamp(1 - t / 0.24) ** 2, d.z + (d.to[1] / n) * d.long * t)
}

function digit(d: Digit, out: number, wrinkle: number, seed: number): THREE.BufferGeometry {
  const A = 44, B = 90
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  const a = V(), b = V(), ahead = V(), side = V(), up = V()
  for (let i = 0; i <= B; i++) {
    const t = 1 - (1 - i / B) ** 1.3
    spine(d, t, a)
    spine(d, Math.min(1, t + 0.01), b)
    if (t < 0.985) ahead.subVectors(b, a).normalize()
    side.crossVectors(ahead, V(0, 1, 0)).normalize()
    up.crossVectors(side, ahead)
    for (let j = 0; j <= A; j++) {
      const f = (j / A) * Math.PI * 2 // 0 is underneath, half a turn is the pad
      const top = -Math.cos(f)
      let R = radius(t) * d.r + (t < 0.98 ? out : out * 0.7)
      if (wrinkle) {
        const near = Math.exp(-(((t - 0.45) / 0.07) ** 2)) + Math.exp(-(((t - 0.71) / 0.05) ** 2)) + 0.2
        R += wrinkle * near * (Math.sin(t * 120 + Math.sin(f * 2 + seed) * 2.2) * 0.6 + Math.sin(t * 54 + f * 3 + seed) * 0.5)
      }
      const s = Math.sin(f) * R, h = top * R * (top > 0 ? 0.92 : 0.86)
      pos.push(a.x + side.x * s + up.x * h, a.y + side.y * s + up.y * h, a.z + side.z * s + up.z * h)
      uv.push(j / A, t)
      if (i < B && j < A) {
        const q = i * (A + 1) + j
        idx.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2)
      }
    }
  }
  return build(pos, uv, idx)
}
const build = (pos: number[], uv: number[], idx: number[]) => {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
/** The palm and the wrist: a cushion with a hollow and the two pads at the heel of the hand. */
function palm(out: number, wrinkle: number): THREE.BufferGeometry {
  const A = 72, B = 40
  const pos: number[] = [], uv: number[] = [], idx: number[] = []
  const pow = (x: number, n: number) => Math.sign(x) * Math.abs(x) ** n
  for (let i = 0; i <= B; i++) for (let j = 0; j <= A; j++) {
    const v = (i / B - 0.5) * Math.PI, f = (j / A) * Math.PI * 2
    const c = pow(Math.cos(v), 0.62)
    const x = (PALM.w + out) * c * pow(Math.cos(f), 0.6), z = (PALM.d + out) * c * pow(Math.sin(f), 0.6)
    const waist = 0.96 - 0.24 * clamp((z + 0.1) / 1.2) ** 1.4 - 0.05 * clamp((-z - 0.7) / 0.7)
    let y = (PALM.h + out) * pow(Math.sin(v), 0.8)
    if (y > 0) {
      const bump = (cx: number, cz: number, w: number, h: number) => h * Math.exp(-((x - cx) ** 2 + (z - cz) ** 2) / w)
      y += clamp(c * 0 + Math.sin(v)) * (bump(-0.5, 0.15, 0.17, 0.24) + bump(0.5, 0.3, 0.2, 0.15) + bump(-0.44, -1, 0.05, 0.06) + bump(-0.14, -1.05, 0.05, 0.07) + bump(0.18, -1.02, 0.05, 0.07) + bump(0.5, -0.9, 0.06, 0.06) - bump(0.02, -0.28, 0.14, 0.13))
      if (wrinkle) y += wrinkle * Math.sin(x * 9 + z * 17) * Math.sin(z * 23 - x * 6)
    }
    pos.push(PALM.x + x * waist, BASE + y, PALM.z + z)
    uv.push(x / 2 + 0.5, 0.5 - z / 3.2)
    if (i < B && j < A) {
      const q = i * (A + 1) + j
      idx.push(q, q + A + 1, q + 1, q + 1, q + A + 1, q + A + 2)
    }
  }
  return build(pos, uv, idx)
}

const TONE = '#b57a57'
const mottle = (c: CanvasRenderingContext2D, w: number, h: number) => {
  const r = dice(33)
  c.fillStyle = TONE
  c.fillRect(0, 0, w, h)
  for (let i = 0; i < 900; i++) {
    c.fillStyle = ['rgb(214 130 100 / .05)', 'rgb(120 62 38 / .04)', 'rgb(240 190 150 / .05)'][i % 3]
    c.beginPath()
    c.arc(r() * w, r() * h, 6 + r() * 34, 0, 7)
    c.fill()
  }
}
const paintDigit = (bump: boolean) => surface(512, 1024, (c) => {
  const y = (t: number) => (1 - t) * 1024
  if (bump) { c.fillStyle = '#808080'; c.fillRect(0, 0, 512, 1024) } else {
    mottle(c, 512, 1024)
    for (const [t, h, a] of [[0.86, 150, 0.5], [0.45, 60, 0.22], [0.71, 50, 0.24]]) {
      const g = c.createRadialGradient(256, y(t), 5, 256, y(t), h)
      g.addColorStop(0, `rgb(222 128 106 / ${a})`)
      g.addColorStop(1, 'rgb(222 128 106 / 0)')
      c.fillStyle = g
      c.fillRect(0, y(t) - 200, 512, 400)
    }
  }
  for (const t of [0.44, 0.458, 0.704, 0.718]) {
    c.strokeStyle = bump ? 'rgb(0 0 0 / .85)' : 'rgb(98 48 30 / .5)'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(120, y(t) + 8)
    c.bezierCurveTo(200, y(t) - 4, 312, y(t) - 4, 392, y(t) + 8)
    c.stroke()
  }
  c.save()
  c.beginPath()
  c.ellipse(256, y(0.86), 104, 112, 0, 0, 7)
  c.clip()
  c.strokeStyle = bump ? 'rgb(0 0 0 / .55)' : 'rgb(120 58 38 / .32)'
  c.lineWidth = 2.4
  for (let i = 1; i < 24; i++) {
    c.beginPath()
    c.ellipse(256 + i * 0.8, y(0.855) + i * 2, i * 5.4, i * 6.4, 0.16, 0, 7)
    c.stroke()
  }
  c.restore()
}, !bump)
const paintPalm = () => surface(768, 1024, (c) => {
  mottle(c, 768, 1024)
  c.strokeStyle = 'rgb(98 48 30 / .5)'
  c.lineCap = 'round'
  for (const [w, ...p] of [[6, 640, 330, 520, 300, 330, 260, 280, 190], [6, 130, 360, 330, 340, 480, 420, 600, 520], [7, 140, 350, 330, 380, 380, 560, 340, 760]]) {
    c.lineWidth = w
    c.beginPath()
    c.moveTo(p[0], p[1])
    c.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7])
    c.stroke()
  }
})

/** The part of the table the glove's mask covers. */
const AREA = { x: -1.9, z: -1.1, s: 3.8, px: 220 }
export interface Palm { o: THREE.Group; rub(x: number, z: number, stamp: (c: CanvasRenderingContext2D, x: number, y: number, px: number) => void): boolean; bare(): number; top(x: number, z: number): number }
export function hand(): Palm {
  const o = new THREE.Group()
  const look = { roughness: 0.55, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#e08a6a') }
  const skin = new THREE.MeshPhysicalMaterial({ map: paintDigit(false), bumpMap: paintDigit(true), bumpScale: 0.9, ...look })
  const flat = new THREE.MeshPhysicalMaterial({ map: paintPalm(), ...look })
  const mask = canvas(AREA.s * AREA.px, AREA.s * AREA.px, false)
  mask.c.fillStyle = '#fff'
  mask.c.fillRect(0, 0, 9999, 9999)
  const rubber = new THREE.MeshPhysicalMaterial({ color: '#2f9c7c', roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.45, side: THREE.DoubleSide })
  rubber.onBeforeCompile = (s) => {
    s.uniforms.uGone = { value: mask.t }
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPl;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvPl = vec2( ( position.x - ${AREA.x.toFixed(2)} ) / ${AREA.s.toFixed(2)}, 1.0 - ( position.z - ${AREA.z.toFixed(2)} ) / ${AREA.s.toFixed(2)} );`)
    // the torn edge of the rubber looks a little darker
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGone; varying vec2 vPl;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat keep = texture2D( uGone, vPl ).g; if ( keep < 0.5 && vPl.y > 0.0 ) discard; diffuseColor.rgb *= mix( 0.55, 1.0, smoothstep( 0.5, 0.98, keep ) );')
  }
  DIGITS.forEach((d, i) => {
    o.add(mesh(digit(d, 0, 0, 0), skin), mesh(digit(d, 0.016, 0.0055, i * 1.7), rubber))
  })
  o.add(mesh(palm(0, 0), flat), mesh(palm(0.018, 0.006), rubber))
  // points along the four fingers: when enough of them are bare, the glove has given its answer
  const spots: { x: number; z: number; y: number }[] = []
  for (const d of DIGITS) for (let t = 0.3; t < 0.98; t += 0.045) {
    const p = spine(d, t)
    spots.push({ x: p.x, z: p.z, y: p.y + radius(t) * d.r * 0.92 })
  }
  const topAt = (x: number, z: number) => {
    let y = 0
    for (const s of spots) if (Math.hypot(s.x - x, s.z - z) < 0.2) y = Math.max(y, s.y)
    const px = (x - PALM.x) / PALM.w, pz = (z - PALM.z) / PALM.d
    if (px ** 4 + pz ** 4 < 1) y = Math.max(y, BASE + PALM.h + 0.04)
    return y
  }
  return {
    o,
    top: topAt,
    rub(x, z, stamp) {
      if (![-0.2, 0, 0.2].some((d) => topAt(x + d, z) > 0)) return false
      mask.c.filter = 'blur(1.5px)'
      stamp(mask.c, (x - AREA.x) * AREA.px, (z - AREA.z) * AREA.px, AREA.px)
      mask.c.filter = 'none'
      mask.t.needsUpdate = true
      return true
    },
    bare() {
      let n = 0
      for (const s of spots) if (mask.c.getImageData((s.x - AREA.x) * AREA.px, (s.z - AREA.z) * AREA.px, 1, 1).data[0] < 128) n++
      return n
    },
  }
}
