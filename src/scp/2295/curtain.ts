// SCP-2295: the curtain with the moon, and the bed.
import { type G2, type Pt, rng, sheet } from './cloth'

// ------------------------------------------------------------------ the curtain
export function curtain(w: number, h: number, moon: Pt[][], day: boolean): HTMLCanvasElement {
  const deep = day ? '92 24 62' : '14 16 62'
  const [c, g] = sheet(w, h)
  const r = rng(3)
  g.fillStyle = day ? '#c9707a' : '#5c6ca6'
  g.fillRect(0, 0, w, h)
  // folds
  for (let x = 0; x < w; x += 2) {
    const q = Math.sin(x * 0.021 + Math.sin(x * 0.004) * 3) * 0.6 + Math.sin(x * 0.052 + 1.4) * 0.28 + Math.sin(x * 0.009) * 0.4
    g.fillStyle = q > 0 ? `rgb(${day ? '255 214 170' : '196 212 255'} / ${(q * (day ? 0.2 : 0.13)).toFixed(3)})` : `rgb(${deep} / ${(-q * 0.26).toFixed(3)})`
    g.fillRect(x, 0, 2, h)
  }
  // the threads themselves
  const [t, k] = sheet(120, 120)
  for (let i = 0; i < 120; i += 2) {
    k.fillStyle = `rgb(255 255 255 / ${0.03 + r() * 0.06})`
    k.fillRect(0, i, 120, 1)
    k.fillStyle = `rgb(12 14 50 / ${0.05 + r() * 0.09})`
    k.fillRect(i, 0, 1, 120)
  }
  for (let i = 0; i < 70; i++) {
    k.fillStyle = `rgb(255 255 255 / ${r() * 0.12})`
    if (r() > 0.5) k.fillRect(r() * 120, r() * 120, 6 + r() * 16, 1)
    else k.fillRect(r() * 120, r() * 120, 1, 6 + r() * 16)
  }
  g.fillStyle = g.createPattern(t, 'repeat')!
  g.fillRect(0, 0, w, h)
  // moonlight through a window with four panes
  g.save()
  g.globalCompositeOperation = 'soft-light'
  g.filter = `blur(${Math.max(3, w * 0.004)}px)`
  for (const q of moon) {
    g.fillStyle = day ? 'rgb(255 236 170 / 1)' : 'rgb(226 238 255 / 0.95)'
    g.beginPath()
    q.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)))
    g.fill()
  }
  g.restore()
  const d = g.createLinearGradient(0, 0, 0, h)
  d.addColorStop(0, `rgb(${deep} / ${day ? 0.34 : 0.42})`)
  d.addColorStop(0.4, `rgb(${deep} / 0.1)`)
  d.addColorStop(1, `rgb(${deep} / ${day ? 0.12 : 0.5})`)
  g.fillStyle = d
  g.fillRect(0, 0, w, h)
  return c
}
/** The bed: a cotton blanket with a waffle weave, and your scarf lying on it. */
export function bed(g: G2, w: number, h: number, y: number) {
  const top = (x: number) => y + Math.sin(x * 0.006 + 1) * 7 + Math.sin(x * 0.017) * 3
  const p = new Path2D()
  p.moveTo(0, h)
  p.lineTo(0, top(0))
  for (let x = 0; x <= w + 20; x += 20) p.lineTo(x, top(x))
  p.lineTo(w, h)
  p.closePath()
  g.save()
  g.shadowColor = 'rgb(10 10 46 / 0.7)'
  g.shadowBlur = 30
  g.shadowOffsetY = -8
  g.fillStyle = '#b9bfe0'
  g.fill(p)
  g.restore()
  g.save()
  g.clip(p)
  const [t, k] = sheet(16, 16)
  k.fillStyle = 'rgb(255 255 255 / 0.32)'
  k.fillRect(0, 0, 16, 3)
  k.fillRect(0, 0, 3, 16)
  k.fillStyle = 'rgb(40 44 110 / 0.26)'
  k.fillRect(4, 4, 11, 4)
  k.fillRect(4, 4, 4, 11)
  g.fillStyle = g.createPattern(t, 'repeat')!
  g.fillRect(0, y - 20, w, h)
  const f = g.createLinearGradient(0, y - 10, 0, h)
  f.addColorStop(0, 'rgb(255 255 255 / 0.36)')
  f.addColorStop(0.25, 'rgb(255 255 255 / 0)')
  f.addColorStop(1, 'rgb(22 24 82 / 0.66)')
  g.fillStyle = f
  g.fillRect(0, y - 20, w, h)
  g.restore()
}
