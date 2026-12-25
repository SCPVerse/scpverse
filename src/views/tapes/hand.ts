// A tape in the hand: a real little box with a spine and a face. It leaves the shelf standing, exactly where it stood,
// and turns to lie flat as it gets closer to the machine. The point that was grabbed never leaves the finger.
import { ease, mix } from './kit'

export interface Pose {
  /** centre, in pixels of the window */
  x: number
  y: number
  /** 0 standing on the shelf, 1 lying in the machine */
  k: number
  /** 1, or a little less as the machine swallows it */
  s: number
}
export interface Held {
  id: string
  pose: Pose
  place(): void
  /** From the centre to a point of the spine, `a` along it and `b` across it, as the tape is turned now. */
  offset(a: number, b: number): [number, number]
  drop(): void
}
const RAD = Math.PI / 180

/** `long` and `thick` are the spine as it stands on the shelf; `slot` is how wide the tape is once in the machine. */
export function hold(root: HTMLElement, id: string, spine: string, face: string, long: number, thick: number, slot: number, look: string, lh: string): Held {
  const deep = long / 1.62
  const el = document.createElement('div')
  el.className = `vt ${look}`
  el.setAttribute('aria-hidden', 'true')
  el.style.cssText = `--sw:${thick}px;--rh:${long}px;--lh:${lh}`
  el.innerHTML = `<div class="vt-b"><div class="vt-s" style="width:${thick}px;height:${long}px;margin:${-long / 2}px 0 0 ${-thick / 2}px;transform:translateZ(${deep / 2}px) rotateZ(-90deg)">${spine}</div><div class="vt-f" style="width:${long}px;height:${deep}px;margin:${-deep / 2}px 0 0 ${-long / 2}px;transform:rotateX(90deg) translateZ(${thick / 2}px)">${face}</div></div>`
  root.append(el)
  const box = el.firstElementChild as HTMLElement
  const pose: Pose = { x: 0, y: 0, k: 0, s: 1 }
  const now = () => {
    const e = ease(pose.k)
    return { z: 90 * (1 - e), x: -90 * e, s: mix(1, slot / long, e) * pose.s }
  }
  return {
    id,
    pose,
    place() {
      const q = now()
      const d = (deep / 2) * Math.cos(q.x * RAD) - (thick / 2) * Math.sin(q.x * RAD)
      el.style.transform = `translate(${pose.x}px, ${pose.y}px)`
      box.style.transform = `scale(${q.s}) translateZ(${-d}px) rotateZ(${q.z}deg) rotateX(${q.x}deg)`
    },
    offset(a, b) {
      const q = now()
      const A = a * q.s
      // the spine is the near side of the box: as the box turns, it swings to the bottom edge
      const B = (b * Math.cos(q.x * RAD) - (deep / 2) * Math.sin(q.x * RAD)) * q.s
      return [A * Math.cos(q.z * RAD) - B * Math.sin(q.z * RAD), A * Math.sin(q.z * RAD) + B * Math.cos(q.z * RAD)]
    },
    drop: () => el.remove(),
  }
}
