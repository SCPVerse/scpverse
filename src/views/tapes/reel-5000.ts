// The tape of SCP-5000: the armour nobody notices, the diary in its memory, and one man too many at a campfire.
// The places and the man are the page's own prints.
import { hush, note } from '../../audio/sound'
import { manArt, placeArt, print } from '../pages/scp5000-art'
import { TAPES, type Scene } from '../pages/scp5000-tapes'
import { ease, fill, glow, mix, oval, poly, rgb, rnd, span, TX, type Reel, type Shot } from './kit'

/** A drawing of a page, kept as a picture the size it needs. It starts loading at once, because the shelf draws only one frame. */
export const pic = (svg: () => string, w: number, h: number, k = 1.6) => {
  const im = new Image(w * k, h * k)
  // read as the page reads it, then written out as strict XML, which a picture needs
  const t = document.createElement('template')
  t.innerHTML = svg()
  const e = t.content.firstElementChild!
  e.setAttribute('width', `${w * k}`)
  e.setAttribute('height', `${h * k}`)
  im.src = `data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(e))}`
  let cv: HTMLCanvasElement | undefined
  return (g: CanvasRenderingContext2D, x: number, y: number, dw: number, dh = (dw * h) / w) => {
    if (!cv) {
      if (!im.complete || !im.naturalWidth) return
      cv = document.createElement('canvas')
      cv.width = Math.round(w * k)
      cv.height = Math.round(h * k)
      cv.getContext('2d')!.drawImage(im, 0, 0, cv.width, cv.height)
    }
    g.drawImage(cv, x, y, dw, dh)
  }
}

const place = Object.fromEntries((['fire', 'road', 'hole'] as Scene[]).map((s) => [s, pic(() => placeArt(s), 800, 450, 1.7)])) as Record<Scene, ReturnType<typeof pic>>
const sitting = pic(() => manArt(TAPES[4]), 260, 356, 2)
const standing = pic(() => manArt({ ...TAPES[4], scene: 'road', ash: 0 }), 260, 356, 2)
const last = pic(() => manArt(TAPES[6]), 260, 356, 2)
const prints = TAPES.map((t) => pic(() => print(t), 800, 450, 1))
/** The fire of the others, 1.6 times the print. A phone sees x 120 to 840, so the two soldiers and the man's place stay inside. */
const X = -370
const fire = (s: Shot, back = false) => {
  const { g, w, h } = s
  g.save()
  if (back) {
    g.translate(w, 0)
    g.scale(-1, 1)
  }
  place.fire(g, X, 0, 1280, h)
  // the print ends before the picture does: its edge goes on, mirrored
  g.translate(2 * (X + 1280), 0)
  g.scale(-1, 1)
  place.fire(g, X, 0, 1280, h)
  g.restore()
  const x = back ? w - (X + 832) : X + 832
  const f = s.calm ? 0.5 : 0.5 + Math.sin(s.t * 5.1) * 0.12 + Math.sin(s.t * 8.7) * 0.07
  glow(g, x, h * 0.76, 420, [240, 130, 50], 0.3 * (0.6 + f * 0.6))
}
const ash = (s: Shot, a: number) => {
  for (let i = 0; i < 60; i++) {
    const y = ((rnd(i) + (s.calm ? 0 : s.t * (0.02 + rnd(i + 5) * 0.03))) % 1) * s.h
    oval(s.g, `rgb(216 211 204 / ${a * (0.4 + rnd(i + 8) * 0.6)})`, rnd(i + 70) * s.w + (s.calm ? 0 : Math.sin(s.t * 0.6 + i) * 9), y, 1.6 + rnd(i + 3) * 2)
  }
}
/** Somebody else at the fire: cap, coat, a cup. They look at the flames and nowhere else. */
const soldier = (g: CanvasRenderingContext2D, x: number, y: number, k: number, coat: string, skin: string, flip = 1) => {
  g.save()
  g.translate(x, y)
  g.scale(k * flip, k)
  poly(g, '#1c232b', [-20, 116, -4, 116, -5, 206, -24, 206, 5, 116, 21, 116, 25, 206, 6, 206])
  g.fillStyle = coat
  g.beginPath()
  g.moveTo(-32, 126)
  g.quadraticCurveTo(-36, 6, 0, 2)
  g.quadraticCurveTo(36, 6, 32, 126)
  g.fill()
  oval(g, skin, 4, -22, 19)
  g.fillStyle = '#20303a'
  g.beginPath()
  g.arc(4, -26, 21, Math.PI, 0)
  g.fill()
  poly(g, coat, [14, 30, 52, 46, 48, 62, 12, 56])
  poly(g, '#e9e4d6', [48, 34, 63, 34, 61, 52, 50, 52])
  g.restore()
}
const SPOT: [number, number] = [0.74, 0.5]

export const reel5000: Reel = {
  id: '5000',
  cls: 'Safe',
  route: '#/scp/5000',
  ink: '#b4522b',
  say: [
    [TX('Count the people at this fire.', 'Conte as pessoas nesta fogueira.'), TX('The soldiers would say two.', 'Os soldados diriam duas.')],
    [TX('This armour keeps people from noticing whoever wears it.', 'Esta armadura faz ninguém reparar em quem a veste.'), TX('It turned up broken, with a dead man inside.', 'Ela apareceu quebrada, com um homem morto dentro.')],
    [TX('In its memory there is a war against everybody.', 'Na memória dela há uma guerra contra todo mundo.'), TX('The Foundation started it, and never said why.', 'Quem começou foi a Fundação. Nunca disse por quê.')],
    [TX('He carried a briefcase across half the world, and nobody noticed him.', 'Ele andou meio mundo com uma maleta, e ninguém reparou nele.'), TX('The man in the suit works here. He is alive.', 'O homem da armadura trabalha aqui. Está vivo.')],
  ],
  ask: TX('Find the one nobody is looking at', 'Ache quem ninguém está vendo'),
  way: 'find',
  spot: SPOT,
  draw(s) {
    const { g, w, h, b, k, t } = s
    if (b === 0) {
      fire(s)
      g.save()
      g.globalAlpha = span(k, 0.52, 0.92) * 0.96
      sitting(g, 50, 144, 416)
      g.restore()
      return ash(s, 0.5)
    }
    if (b === 2) {
      fill(s, '#ccd2ca')
      const n = Math.min(5.999, k * 6)
      const at = Math.floor(n) + ease((n % 1 - 0.62) / 0.38)
      const W = 860
      const H = (W * 9) / 16
      for (let i = Math.max(0, Math.floor(at) - 1); i <= Math.min(6, Math.ceil(at) + 1); i++) {
        const x = w / 2 - W / 2 + (i - at) * (W + 34)
        g.save()
        g.beginPath()
        g.rect(x, 96, W, H)
        g.clip()
        prints[i](g, x, 96, W, H)
        g.restore()
      }
      // the rail they lie on, as on the page
      g.fillStyle = '#1c2529'
      for (let x = -((at * 894) % 40) - 40; x < w; x += 40) g.fillRect(x, 616, 24, 10)
      return
    }
    if (b === 3) {
      const near = span(k, 0.42, 0.56)
      if (near < 1) {
        const go = k / 0.56
        place.road(g, mix(-60, -240, go), 0, 1280, h)
        const y = s.calm ? 0 : Math.abs(Math.sin(t * 4.4)) * -9
        standing(g, mix(40, 350, go), 190 + y, 360)
        ash(s, 0.25)
      }
      if (near) {
        g.save()
        g.globalAlpha = near
        const z = mix(1, 1.12, span(k, 0.5, 1))
        g.translate(w * 0.6, h * 0.6)
        g.scale(z, z)
        g.translate(-w * 0.6, -h * 0.6)
        place.hole(g, -250, 0, 1280, h)
        last(g, 60, 150, 390)
        g.restore()
        // the room goes dark round the hole, and the one light left on his chest
        const d = span(k, 0.62, 0.95)
        g.fillStyle = `rgb(8 5 9 / ${0.86 * d})`
        g.fillRect(0, 0, w, h)
        glow(g, 245, 372, mix(40, 120, d), [240, 110, 40], 0.5 * d)
        const eye = span(k, 0.76, 1)
        g.strokeStyle = `rgb(232 215 196 / ${0.75 * eye})`
        g.lineWidth = 5
        g.beginPath()
        g.ellipse(690, 640, 290, 72, 0, 0, 7)
        g.stroke()
        glow(g, 690, 640, 260, [232, 215, 196], 0.24 * eye)
      }
      return
    }
    // yours: one man too many
    fire(s, true)
    soldier(g, w * 0.4, h * 0.42, 1.25, '#66553f', '#9a6a4b')
    soldier(g, w * 0.55, h * 0.44, 1.18, '#4b5d6b', '#d0a07c', -1)
    soldier(g, w * 0.93, h * 0.46, 1.3, '#5c7a58', '#6d4836', -1)
    g.save()
    const here = Math.max(0, 1 - Math.hypot((s.hx - SPOT[0]) * 1.33, s.hy - SPOT[1]) / 0.3)
    g.globalAlpha = Math.min(1, 0.07 + here * 0.1 + ease(s.p) * 0.9)
    standing(g, w * SPOT[0] - 131, h * SPOT[1] - 168, 256)
    g.restore()
    glow(g, w * SPOT[0], h * SPOT[1] + 10, 46, [226, 82, 29], 0.16 + s.p * 0.2)
    ash(s, 0.5)
    glow(g, s.hx * w, s.hy * h, 170, [255, 236, 200], 0.16)
    if (s.p > 0.7) {
      g.strokeStyle = rgb([242, 179, 90], 1, 0.9 * span(s.p, 0.7, 0.85))
      g.lineWidth = 4
      g.beginPath()
      g.arc(w * SPOT[0], h * SPOT[1] - 124, 64, 0, 7)
      g.stroke()
    }
  },
  hit: (b) => {
    if (b === 0 || b === 4) for (let i = 0; i < 9; i++) hush({ f: 1500 + rnd(i) * 2200, q: 2.4, dur: 0.04, vol: 0.06, at: 0.2 + i * 0.27 + rnd(i + 3) * 0.2 })
    if (b === 2) for (let i = 0; i < 6; i++) hush({ f: 900, to: 420, q: 1.2, dur: 0.16, vol: 0.07, at: 1 + i * 1.5 })
    if (b === 3) note({ f: 49, to: 41, dur: 5, vol: 0.1, attack: 2.4, at: 4 })
  },
  work: (p) => note({ f: 150 + p * 90, dur: 0.12, vol: 0.02 }),
}
