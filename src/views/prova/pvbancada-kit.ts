// What the page hands to each trial, and the exam that comes before it: turn the object, bring the loupe to the three
// numbered stickers.
import * as THREE from 'three'
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { hush, note } from '../../audio/sound'
import type { BenchObject } from '../bench/objects'
import type { Act, Hand, Stage } from './pvbancada-stage'
import { clamp, dull, mesh, surface, V } from './pvbancada-mat'

export interface Ctx {
  L: Lang
  st: Stage
  calm: boolean
  model(): THREE.Group
  /** What to do now, at the top of the table. */
  say(t: Text, keys?: Text): void
  /** A line on the sheet. The same `id` rewrites its line. */
  write(html: string, id?: string): void
  live(t: string): void
  /** Buttons or a field on the sheet, in the place where the next line will go. */
  ask(html: string, on?: (el: HTMLElement) => void): void
  /** Something worked, so nobody is stuck. */
  ok(): void
  end(data: unknown): void
}
export interface Trial {
  id: string
  /** Three parts of the bench's model worth the loupe, with what is worth knowing before the trial. */
  spots: [number, Text, Text][]
  go: Text
  start(c: Ctx): Act
  /** What stays at the back of the table (about one unit wide, standing on y = 0) and on the linoleum. */
  remain(data: never, L: Lang): { o: THREE.Object3D; mark?: THREE.Object3D }
  /** The bottom of the sheet: how this one ends. */
  close(data: never, L: Lang): string
}

const sticker = (n: number) => {
  const g = new THREE.Group()
  const face = surface(128, 128, (c) => {
    c.fillStyle = '#fffdf4'
    c.fillRect(0, 0, 128, 128)
    c.strokeStyle = '#b3261a'
    c.lineWidth = 13
    c.beginPath()
    c.arc(64, 64, 55, 0, 7)
    c.stroke()
    c.fillStyle = '#b3261a'
    c.font = '800 76px Archivo, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(String(n), 63, 70)
  })
  const m = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), new THREE.MeshStandardMaterial({ map: face, roughness: 0.7, side: THREE.DoubleSide }))
  g.add(m)
  return g
}

export function exam(c: Ctx, o: BenchObject, t: Trial, found: number[], got: (k: number) => void): Act {
  const { st } = c
  const group = new THREE.Group()
  const hold = new THREE.Group()
  hold.position.set(0, 2.05, 0.5)
  const model = c.model()
  hold.add(model)
  // as large as it can be and still turn without leaving the table
  const size = new THREE.Box3().setFromObject(model).getSize(V())
  group.add(hold)
  hold.position.y = Math.max(1.45, Math.hypot(size.y, size.z) / 2 + 0.2)
  const furry = o.id === '1048'
  const tags = t.spots.map(([i], k) => {
    const sp = o.spots[i]
    const s = sticker(k + 1)
    const n = V(...sp.n).normalize()
    s.position.set(...sp.at).addScaledVector(n, furry ? 0.15 : 0.035)
    s.quaternion.setFromUnitVectors(V(0, 0, 1), n)
    s.visible = !found.includes(k)
    hold.add(s)
    return s
  })
  const rot = { x: 0.3, y: -0.45, tx: 0.3, ty: -0.45 }
  let over = -1
  let since = 0
  let drag: { x: number; y: number } | null = null
  let grab: { x: number; y: number } | null = null
  let placed = false
  /** Where a sticker is on the screen, and whether it is turned this way. */
  const see = (k: number) => {
    hold.updateMatrixWorld()
    const sp = o.spots[t.spots[k][0]]
    const p = tags[k].getWorldPosition(V())
    const n = V(...sp.n).transformDirection(hold.matrixWorld)
    return { ...st.px(p), facing: n.dot(st.cam.position.clone().sub(p).normalize()) }
  }
  let read = false, finger = false
  /** The glass itself or its handle, wide enough for a thumb. */
  const onLoupe = (h: Hand) => {
    const x = h.x - st.lens.x, y = h.y - st.lens.y, r = st.lens.r
    const k = clamp((x + y) / 2, 0, r * 0.71 + 60)
    return Math.hypot(x, y) < r || Math.hypot(x - k, y - k) < 26
  }
  const under = () => {
    for (let k = 0; k < tags.length; k++) {
      if (found.includes(k)) continue
      const q = see(k)
      if (q.facing > 0.2 && Math.hypot(q.x - st.lens.x, q.y - st.lens.y) < st.lens.r * 0.62) return k
    }
    return -1
  }
  const take = (k: number) => {
    if (found.includes(k)) return
    tags[k].visible = false
    note({ f: 880, dur: 0.12, vol: 0.05 })
    note({ f: 1318, dur: 0.3, vol: 0.04, at: 0.09 })
    got(k)
  }
  const corner = () => ({ x: st.W - st.lens.r - 46, y: st.H - st.lens.r - (st.W > 700 ? 110 : 50) })
  let back = false
  return {
    group,
    frame: { at: [0, hold.position.y, 0.5], w: Math.hypot(size.x, size.z) + 0.5, h: Math.hypot(size.y, size.z) + 0.35, pitch: 0.2 },
    tick(dt) {
      if (!placed) { placed = true; Object.assign(st.lens, corner(), { on: true }) }
      // read by finger, the loupe goes back to its corner and leaves the object free to turn
      if (back) {
        const q = corner(), f = c.calm ? 1 : Math.min(1, dt * 9)
        st.lens.x += (q.x - st.lens.x) * f
        st.lens.y += (q.y - st.lens.y) * f
        if (Math.hypot(q.x - st.lens.x, q.y - st.lens.y) < 1) back = false
      }
      const dx = rot.tx - rot.x, dy = rot.ty - rot.y
      const k = c.calm ? 1 : Math.min(1, dt * 11)
      rot.x += dx * k
      rot.y += dy * k
      hold.rotation.set(rot.x, rot.y, 0)
      const u = st.lens.on ? under() : -1
      if (u !== over) { over = u; since = 0 }
      else if (u >= 0 && (since += dt) > 0.4) { take(u); over = -1; if (grab) read = true; else if (finger) back = true }
      return back || Math.abs(dx) + Math.abs(dy) > 0.001 || over >= 0
    },
    hover(h) {
      if (h) Object.assign(st.lens, { on: true, x: h.x, y: h.y })
      return 'none'
    },
    down(h: Hand) {
      back = read = false
      finger = h.touch
      if (h.touch && onLoupe(h)) grab = { x: st.lens.x - h.x, y: st.lens.y - h.y }
      else drag = { x: h.x, y: h.y }
      return true
    },
    move(h) {
      if (grab) {
        st.lens.x = clamp(h.x + grab.x, 0, st.W)
        st.lens.y = clamp(h.y + grab.y, 0, st.H)
      } else if (drag) {
        rot.ty += (h.x - drag.x) * 0.0095
        rot.tx = clamp(rot.tx + (h.y - drag.y) * 0.0095, -0.95, 0.95)
        drag = { x: h.x, y: h.y }
        if (!h.touch) Object.assign(st.lens, { x: h.x, y: h.y })
      }
    },
    up() {
      back = read
      drag = grab = null
    },
    key(k) {
      const d = { ArrowLeft: [0, -0.3], ArrowRight: [0, 0.3], ArrowUp: [-0.3, 0], ArrowDown: [0.3, 0] }[k]
      if (d) {
        rot.tx = clamp(rot.tx + d[0], -0.95, 0.95)
        rot.ty += d[1]
        return true
      }
      if (k !== 'Enter' && k !== ' ') return false
      // Enter turns the next sticker to the light and reads it
      const n = tags.findIndex((_, i) => !found.includes(i))
      if (n < 0) return false
      const [x, y, z] = o.spots[t.spots[n][0]].n
      rot.tx = clamp(Math.atan2(y, Math.hypot(x, z)) * 0.8 + 0.1, -1.35, 1.35)
      rot.ty = -Math.atan2(x, z)
      hush({ f: 900, dur: 0.12, vol: 0.05 })
      take(n)
      return true
    },
  }
}

/** The six places at the back of the table, left to right, in the order of the visit. */
export const SLOTS = [-2.95, -1.75, -0.62, 0.62, 1.75, 2.95]
/** A strip of paper tape with a word, on the table in front of what stayed. */
export function tape(word: string, w = 0.9): THREE.Mesh {
  const px = 256
  const m = mesh(new THREE.PlaneGeometry(w, w * 0.28).rotateX(-Math.PI / 2), dull('#ffffff'))
  m.material = new THREE.MeshStandardMaterial({
    roughness: 0.9,
    map: surface(px * 2, 144, (c) => {
      c.fillStyle = '#f2e6b8'
      c.fillRect(0, 0, 512, 144)
      c.fillStyle = '#1c2733'
      c.font = '700 84px "Segoe Print", "Patrick Hand", "Bradley Hand", Fredoka, cursive'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(word, 256, 78, 480)
    }),
  })
  m.castShadow = false
  m.position.y = 0.012
  return m
}
