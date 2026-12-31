// A call to the visitor: the camera.
import { gsap } from 'gsap'
import { x } from '../../data/alerts'
import { hush, tick, note } from '../../audio/sound'
import { sfx, hasSfx } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { CW, CH, sceneOf } from './cam'
import { animate, desk, L, type Running, type Sig, T } from './kind-desk'

// ================================================================== 3. the camera
export function cam(s: Sig): Running {
  const d = desk(s)
  const page = s.tale?.page
  s.host.innerHTML = `<div class="cam"><div class="cam-s"><canvas width="${CW}" height="${CH}" role="img"></canvas><p class="cam-o" aria-hidden="true"><span></span><span class="cam-tm"></span></p></div><div class="cam-c"></div></div>`
  const $ = (c: string) => s.host.querySelector<HTMLElement>(c)!
  const cv = $('canvas') as HTMLCanvasElement
  const g = cv.getContext('2d')!
  const box = $('.cam')
  d.set($('.cam-o span'), T.cam)
  s.log(T.camLog)
  s.say(T.camLog)
  const pic = document.createElement('canvas')
  pic.width = CW
  pic.height = CH
  const pg = pic.getContext('2d')!
  const grain = document.createElement('canvas')
  grain.width = grain.height = 160
  const gg = grain.getContext('2d')!
  const im = gg.createImageData(160, 160)
  for (let i = 0; i < im.data.length; i += 4) {
    const v = Math.random() * 235
    im.data[i] = v * 0.86
    im.data[i + 1] = v
    im.data[i + 2] = v * 0.9
    im.data[i + 3] = 255
  }
  gg.putImageData(im, 0, 0)

  const goal = 22 + Math.random() * 56
  let v = goal > 50 ? 4 : 96
  let held = 0
  let locked = 0
  let last = 0
  let roll = 0
  const id = (d.el('label', 'cam-l', T.tune) as HTMLLabelElement)
  const dial = document.createElement('input')
  Object.assign(dial, { type: 'range', min: '0', max: '100', step: '1', value: String(v), className: 'cam-dial', id: 'cam-dial' })
  id.htmlFor = 'cam-dial'
  const off = d.btn('sig-by', T.camOff, () => (s.log(T.camLost), s.leave(true)))
  $('.cam-c').append(id, dial, off)
  let touched = false
  dial.addEventListener('input', () => {
    v = Number(dial.value)
    dial.style.setProperty('--v', String(v))
    touched = true
    hush({ f: 900 + Math.abs(v - goal) * 40, q: 3, dur: 0.05, vol: 0.02 })
  })
  dial.style.setProperty('--v', String(v))
  s.later(70_000, () => !touched && !locked && (s.log(T.camLost), s.leave(false)))

  let scene: Awaited<ReturnType<typeof sceneOf>> | null = null
  void sceneOf(s.scp.id, page?.guest).then((f) => (scene = f))
  cv.setAttribute('aria-label', T.cam[L()])
  const clear = () => (locked ? 1 : Math.max(0, 1 - Math.abs(v - goal) / 34))
  animate(d, (t) => {
    const dt = Math.min(0.1, t - last)
    last = t
    const k = clear()
    if (scene) {
      pg.save()
      scene(pg, t, s.reduced)
      pg.restore()
    }
    const far = v - goal
    roll = locked || k > 0.9 ? roll * 0.8 : (roll + far * dt * 9 + CH * 40) % CH
    if (locked && t - locked < 0.05) roll = 0
    g.fillStyle = '#0c100d'
    g.fillRect(0, 0, CW, CH)
    g.globalAlpha = 0.25 + k * 0.75
    if (s.reduced) {
      g.filter = k < 1 ? `blur(${((1 - k) * 9).toFixed(1)}px)` : 'none'
      g.drawImage(pic, 0, 0)
      g.filter = 'none'
    } else {
      // rows slide sideways the further the dial is from the right place
      const tear = locked ? Math.max(0, 1 - (t - locked) / 0.7) * 26 : (1 - k) * 74
      for (let y = 0; y < CH; y += 6) {
        const n = Math.sin(y * 0.13 + t * 5) * Math.sin(y * 0.031 - t * 2.3)
        const sy = (y + roll + CH) % CH
        g.drawImage(pic, 0, sy, CW, Math.min(6, CH - sy), n * tear, y, CW, 6)
      }
    }
    g.globalAlpha = (1 - k) * 0.7 + 0.05
    const ox = s.reduced ? 0 : Math.floor(t * 12) * 37
    for (let y = -(ox % 160); y < CH; y += 160) for (let i = -((ox * 3) % 160); i < CW; i += 160) g.drawImage(grain, i, y)
    g.globalAlpha = 1
    if (!s.reduced) {
      g.fillStyle = 'rgb(210 240 218 / 0.05)'
      g.fillRect(0, (t * 46) % (CH + 40) - 40, CW, 40)
    }
    g.fillStyle = 'rgb(0 0 0 / 0.22)'
    for (let y = 0; y < CH; y += 3) g.fillRect(0, y, CW, 1)
    const now = new Date()
    $('.cam-tm').textContent = [now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()].map((n) => String(n).padStart(2, '0')).join(':')
    box.style.setProperty('--k', k.toFixed(2))
    if (locked) return
    held = k > 0.88 ? held + dt : 0
    if (held > 0.7) (locked = t, hold())
  }, s.reduced)
  function hold() {
    box.classList.add('is-held')
    tick(0.5)
    sfx('monitor')
    if (!hasSfx('monitor')) (note({ f: 180, to: 90, dur: 0.2, vol: 0.05 }), hush({ f: 2400, to: 600, dur: 0.25, vol: 0.03 }))
    s.reveal()
    const had = document.activeElement === dial
    const c = $('.cam-c')
    c.replaceChildren()
    if (page) {
      const p = d.el('p', 'cam-p', page.lines[0])
      c.append(p)
      s.say(page.lines[0])
      if (s.tale!.id === 'cat') cap(x('Paws on concrete', 'Patas no concreto'))
    }
    const m = d.match(page?.bridge ?? T.found, { hook: true })
    const row = d.acts(T.camOff)
    c.append(m, row)
    s.say({ en: `${T.found.en} SCP-${s.scp.id}. ${s.scp.hook.en}`, 'pt-BR': `${T.found['pt-BR']} SCP-${s.scp.id}. ${s.scp.hook['pt-BR']}` })
    if (!s.reduced) gsap.fromTo(c.children, { opacity: 0, x: -12 }, { opacity: 1, x: 0, duration: 0.45, stagger: 0.12, ease: 'expo.out' })
    if (had) d.focus(row.querySelector('button'))
  }
  return d.running()
}
