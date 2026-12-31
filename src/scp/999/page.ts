// SCP-999 (S10): a soft body that follows you around the whole page, wraps itself round the
// buttons, and warms the colours up. The rest stop between two scary files.
// After a little play it notices somebody sad down the corridor and pulls you along (walk.ts).
// From 8 to 9 in the evening, by the visitor's clock, it is asleep in its pen, as the article says.
// ?hour=20 previews that hour.
import './style.css'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop as around, type Layer } from '../../audio/samples'
import { sounds } from '../../audio/page-sounds'
import { setHere, stuck } from '../../ui/here'
import { cushion, penBack, person, pill, type Person } from './art'
import { crew, startWalk, walkMarkup } from './walk'

const T = {
  en: {
    lead: 'It weighs 54 kilos, smells of whatever you love most, and has just seen you.',
    candy: 'Give it candy', tickle: 'Tickle it', cola: 'Give it a cola', bad: 'I had a bad day',
    start: ['It is coming to say hello.'],
    pet: ['It gurgles, very high.', 'It coos, like a happy pigeon.', 'It would like you never to stop.'],
    smell: ['To you it smells of chocolate. To the next person it will be something else.', 'To you it smells of clean laundry. To the next person it will be something else.', 'To you it smells of bacon. To the next person it will be something else.', 'To you it smells of roses. To the next person it will be something else.', 'To you it smells of modelling clay. To the next person it will be something else.'],
    touch: ['You touch it, and already feel a little lighter.', 'The longer you stay, the better it feels.', 'You let go. The good feeling did not.'],
    candyS: ['It closes over the sweet, the way an amoeba would. You can see it melting inside.', 'Chocolate buttons and sugar wafers: its two favourites.', 'It is looking for more in your pockets.'],
    tickleS: ['It has you from the neck down. You started this.', 'It tickles back. Harder than you do.'],
    stop: 'Stop! Stop!', stopNo: 'Just a little more.', stopS: 'It stopped. It is waiting for you to ask again.',
    colaS: 'The file says never to do this. It will bounce off the walls for half an hour.',
    colaE: 'It feels sick. It will not eat or move for the rest of the day.',
    sickNo: 'It does not want sweets. It is serious.', sickPlay: 'Not today. It does not want to move.', sickPet: 'It groans, low. It likes your hand there.', sickBad: 'Even sick, it stretched one end of itself as far as your hand.',
    stay: 'Stay with it until tomorrow', next: 'The next day it is fine again. You got a warning, in writing.',
    badS: 'It understands what people say to it. It came at once.',
    call: 'It wants to show you something', notice: 'It went still. There is somebody down the corridor, and they do not look well.', noticeN: 'At night it should be in its pen, but the guard is looking the other way: there is somebody sad down the corridor.', notice2: 'It pulls you by the sleeve again.',
    leadBed: 'It weighs 54 kilos, smells of whatever you love most, and is asleep.',
    sleep: 'From 8 to 9 in the evening it sleeps in its pen. You can stay and watch.', wait: 'Not now: from 8 to 9 in the evening it sleeps. The rest can wait.', up: 'It is nine o’clock. It woke up and saw you.', toBed: 'It is eight o’clock. It went to its pen to sleep.',
    smile: ['It smiled without waking up.', 'It snuggled into the cushion.', 'It is dreaming of something sweet.'],
    sayL: 'What SCP-999 is doing',
  },
  'pt-BR': {
    lead: 'Pesa 54 quilos, tem o cheiro do que você mais gosta e acabou de ver você.',
    candy: 'Dar um doce', tickle: 'Fazer cócegas', cola: 'Dar refrigerante', bad: 'Tive um dia ruim',
    start: ['Está vindo dizer oi.'],
    pet: ['Ele gorgoleja, bem agudo.', 'Ele arrulha, como um pombo contente.', 'Por ele, você não parava nunca.'],
    smell: ['Para você, ele cheira a chocolate. Para outra pessoa, vai ser outra coisa.', 'Para você, ele cheira a roupa limpa. Para outra pessoa, vai ser outra coisa.', 'Para você, ele cheira a bacon. Para outra pessoa, vai ser outra coisa.', 'Para você, ele cheira a rosas. Para outra pessoa, vai ser outra coisa.', 'Para você, ele cheira a massinha de modelar. Para outra pessoa, vai ser outra coisa.'],
    touch: ['Você encosta nele e já fica um pouco mais leve.', 'Quanto mais tempo você fica, melhor fica.', 'Você soltou. A alegria continua.'],
    candyS: ['Ele se fecha em volta do doce, como uma ameba. Dá para ver derretendo lá dentro.', 'Confeito de chocolate e pastilha de açúcar: os dois preferidos.', 'Está procurando mais nos seus bolsos.'],
    tickleS: ['Ele pegou você do pescoço para baixo. Foi você que começou.', 'Ele faz cócegas de volta. Melhor do que você.'],
    stop: 'Chega! Chega!', stopNo: 'Só mais um pouquinho.', stopS: 'Ele parou. Está esperando você pedir de novo.',
    colaS: 'A ficha diz para nunca fazer isso. Vai ser meia hora quicando nas paredes.',
    colaE: 'Ficou enjoado. Não vai comer nem se mexer pelo resto do dia.',
    sickNo: 'Ele não quer doce. É grave.', sickPlay: 'Hoje não. Ele não quer se mexer.', sickPet: 'Ele geme baixinho. Gostou da sua mão ali.', sickBad: 'Mesmo enjoado, ele esticou uma ponta até a sua mão.',
    stay: 'Ficar com ele até amanhã', next: 'No dia seguinte ele já está bem. Você levou uma bronca, por escrito.',
    badS: 'Ele entende o que a gente diz. Veio na hora.',
    call: 'Ele quer que você veja uma coisa', notice: 'Ele parou. Tem alguém no corredor, e não parece bem.', noticeN: 'À noite ele devia estar no cercado, mas a guarda olhou para o outro lado: tem alguém triste no corredor.', notice2: 'Ele puxou você pela manga de novo.',
    leadBed: 'Pesa 54 quilos, tem o cheiro do que você mais gosta e está dormindo.',
    sleep: 'Das 20h às 21h ele dorme no cercado. Você pode ficar olhando.', wait: 'Agora não: das 20h às 21h ele dorme. O resto espera.', up: 'Deu nove horas. Ele acordou e viu você.', toBed: 'Deu oito horas. Ele foi para o cercado dormir.',
    smile: ['Ele sorriu sem acordar.', 'Ele se ajeitou na almofada.', 'Está sonhando com alguma coisa doce.'],
    sayL: 'O que o SCP-999 está fazendo',
  },
}

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
const HERE = [
  x('Touch it, tickle it, give it sweets. When it pulls you, go along: somebody down the corridor is sad.', 'Passe a mão nele, faça cócegas, dê doces. Quando ele puxar você, vá junto: tem alguém triste no corredor.'),
  x('In the corridor, look and read how each person is, and choose what SCP-999 does. If it was not that, they say a little more.', 'No corredor, veja e leia como cada pessoa está, e escolha o que o SCP-999 faz. Se não era aquilo, ela conta mais um pouco.'),
  x('To move along the corridor, drag SCP-999, use the left and right arrows, or press “Go with it”.', 'Para andar no corredor, arraste o SCP-999, use as setas esquerda e direita ou aperte “Ir com ele”.'),
  x('There is no clock and no way to lose.', 'Não há relógio nem como perder.'),
  x('From 8 to 9 in the evening it sleeps, and nothing wakes it.', 'Das 20h às 21h ele dorme, e nada o acorda.'),
]
const HOUR = new URLSearchParams(location.search).get('hour')
/** Eight to nine in the evening: in its pen, asleep. */
const hourNow = () => (HOUR ? Number(HOUR) : new Date().getHours())
const bedtime = () => hourNow() === 20

const N = 48
const giggle = (k = 1) => {
  for (let i = 0; i < 4; i++) note({ f: (520 + Math.random() * 260) * k, to: (820 + Math.random() * 420) * k, dur: 0.09, vol: 0.05, at: i * 0.085, attack: 0.015 })
}
const blub = () => {
  note({ f: 190, to: 430, dur: 0.16, vol: 0.09, attack: 0.02 })
  hush({ f: 700, to: 300, type: 'lowpass', dur: 0.12, vol: 0.05 })
}

function mount(ctx: PageCtx) {
  const { root, main, L } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const cv = document.createElement('canvas')
  cv.className = 'j-cv'
  cv.setAttribute('aria-hidden', 'true')
  root.prepend(cv)
  const g = cv.getContext('2d')!
  let W = 0
  let H = 0
  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1)
    W = innerWidth
    H = innerHeight
    cv.width = W * d
    cv.height = H * d
    g.setTransform(d, 0, 0, d, 0, 0)
  }
  size()

  let joy = getNote('999.joy', 0.1)
  const setJoy = (v: number) => {
    joy = Math.max(0, Math.min(1, v))
    root.style.setProperty('--joy', joy.toFixed(3))
  }
  setJoy(joy)
  // Recorded sounds, all soft. It has no voice: it does not speak.
  const heard = sounds()
  const { play } = heard
  /** Crickets outside, while it sleeps. */
  let night: Layer | null = null
  const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]
  let sayLock = 0
  const say = (x: string, hold = 2500) => {
    $('.j-say').textContent = x
    sayLock = performance.now() + hold
  }

  type Mode = 'follow' | 'sleep' | 'cola' | 'sick' | 'hug' | 'tickle'
  let bed = bedtime()
  let mode: Mode = bed ? 'sleep' : 'follow'
  let smileEnd = 0
  // the call: who it has seen, since when, and how far the corridor has come into view
  let folk: Person[] | null = null
  let callAt = 0
  let doorK = 0
  let plays = 0
  let idle = 0
  let modeEnd = 0
  const R = () => Math.max(46, Math.min(94, W * 0.066)) * (1 + eaten * 0.02)
  let eaten = 0
  const c = { x: W * 0.72, y: H * 0.62, vx: 0, vy: 0 }
  const aim = { x: W * 0.72, y: H * 0.62, at: 0 }
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2
    return { x: c.x + Math.cos(a) * 60, y: c.y + Math.sin(a) * 60, vx: 0, vy: 0 }
  })
  let wrap: HTMLElement | null = null
  /** Where it rests when nobody plays: the floor, or on a phone the gap above the buttons. */
  const floor = () => (W < 700 ? Math.min(H, $('.j-say').getBoundingClientRect().top - 20) - R() * 0.8 : H - R() * (mode === 'sleep' ? 1.05 : mode === 'sick' ? 0.56 : 0.78 - restK * 0.22))
  /** The phrase and the buttons are written over it, so where they are is not floor: on their side it stays on top of
   *  them. With a pointer, once the room is scrolled away it follows the pointer and nothing else. */
  const sill = (x: number) => {
    if (W >= 700 && scrollY > H * 0.4) return Infinity
    const right = Math.max(...[...main.querySelectorAll('.j-b')].map((b) => b.getBoundingClientRect().right))
    return x - R() * 1.4 < right ? $('.j-say').getBoundingClientRect().top - R() : Infinity
  }
  /** Where the corridor opens, at the edge of the room: on the floor, or on a phone above the words. */
  const door = () => {
    const y = W < 700 ? $('.j-say').getBoundingClientRect().top - 12 : H - 36
    const h = W < 700 ? Math.max(104, Math.min(170, y - $('.j-lead').getBoundingClientRect().bottom - 14)) : Math.min(300, H * 0.36)
    return { x: W, y, h, w: h * 0.62 }
  }
  const calling = () => !!folk && mode === 'follow' && scrollY < H * 0.4
  /** The middle of its bed: never cut by the edge of the screen. */
  const bedX = () => Math.min(W * 0.74, W - R() * 2.5)
  /** Its two favourites: chocolate buttons in a sugar shell, and flat pastel sugar wafers. */
  type Sweet = { x: number; y: number; vy: number; c: string; flat: boolean; got: boolean }
  let candies: Sweet[] = []
  /** Swallowed whole, and seen melting through it. dx, dy in radiuses. */
  let inside: { dx: number; dy: number; c: string; flat: boolean; t: number }[] = []
  const COL = ['#e23d5b', '#2f8fd8', '#2ea36a', '#8a4fd0', '#e6b400']
  const WAFER = ['#f6c3cf', '#cfe6bd', '#fbe6a6', '#d8c6ea', '#8d5b3a']
  const sweet = (i: number, px: number, py: number): Sweet => ({ x: px, y: py, vy: 2, c: (i % 2 ? WAFER : COL)[i % 5], flat: i % 2 === 1, got: false })
  const drawSweet = (px: number, py: number, c: string, flat: boolean, z = 1) => {
    g.fillStyle = c
    g.beginPath()
    if (flat) g.ellipse(px, py, 12 * z, 11 * z, 0, 0, 7)
    else g.ellipse(px, py, 9 * z, 7 * z, 0, 0, 7)
    g.fill()
    if (flat) {
      g.strokeStyle = 'rgb(90 40 10 / 0.22)'
      g.lineWidth = 1.5 * z
      g.beginPath()
      g.ellipse(px, py, 8.5 * z, 7.6 * z, 0, 0, 7)
      g.stroke()
      return
    }
    g.fillStyle = 'rgb(255 255 255 / 0.7)'
    g.beginPath()
    g.ellipse(px - 3 * z, py - 3 * z, 2.6 * z, 1.6 * z, -0.5, 0, 7)
    g.fill()
  }
  /** Left alone it spreads into the dome the file describes, twice as wide as it is tall. */
  let restK = 0
  let petDist = 0
  let blink = 0
  let nextBlink = 2000

  const setWrap = (el: HTMLElement | null) => {
    if (wrap === el) return
    wrap?.classList.remove('is-in')
    wrap = el
    if (el) {
      el.classList.add('is-in')
      blub()
    }
  }

  /** Where point i wants to be: on a wobbling drop, on the outline of a button, or round the whole screen. */
  const target = (i: number, now: number): [number, number] => {
    const a = (i / N) * Math.PI * 2
    if (mode === 'hug') {
      const k = Math.min(1, (now - (modeEnd - 5200)) / 1100)
      const rx = W * 0.5 * 1.32
      const ry = H * 0.5 * 1.32
      return [W / 2 + Math.cos(a) * rx * k, H / 2 + Math.sin(a) * ry * k]
    }
    if (wrap) {
      const r = wrap.getBoundingClientRect()
      const p = 9 + Math.sin(now / 300 + i) * 1.8
      const hw = r.width / 2 + p
      const hh = r.height / 2 + p
      // a stadium outline, walked by angle
      const co = Math.cos(a)
      const si = Math.sin(a)
      const n = 5
      const k = Math.pow(Math.pow(Math.abs(co) , n) + Math.pow(Math.abs(si), n), -1 / n)
      // its head pops out above the label
      // on a phone the sentence is right above the buttons: the head stays low
      const head = Math.max(0, 1 - Math.abs(co * k * hw) / 38) * (si < 0 ? (W < 700 ? 6 : 30) : 0)
      return [r.left + r.width / 2 + co * k * hw, r.top + r.height / 2 + si * k * hh - head]
    }
    const rr = R()
    const sp = Math.min(0.5, Math.hypot(c.vx, c.vy) * 0.016)
    const dir = Math.atan2(c.vy, c.vx)
    const st = 1 + sp * Math.cos(2 * (a - dir))
    const lazy = mode === 'sleep' || mode === 'sick' ? 1 : restK
    const wob = 1 + 0.035 * Math.sin(a * 3 + now / 380) + 0.025 * Math.sin(a * 2 - now / 520) + (mode === 'tickle' ? 0.09 * Math.sin(a * 6 + now / 45) : 0)
    const flat = Math.sin(a) > 0 ? 0.72 - lazy * 0.2 : 0.96 - lazy * 0.3
    return [c.x + Math.cos(a) * rr * st * wob * (1.1 + lazy * 0.22), c.y + Math.sin(a) * rr * st * wob * flat]
  }

  const outline = () => {
    g.beginPath()
    for (let i = 0; i < N; i++) {
      const p = pts[i]
      const q = pts[(i + 1) % N]
      const mx = (p.x + q.x) / 2
      const my = (p.y + q.y) / 2
      if (i === 0) {
        const z = pts[N - 1]
        g.moveTo((z.x + p.x) / 2, (z.y + p.y) / 2)
      }
      g.quadraticCurveTo(p.x, p.y, mx, my)
    }
    g.closePath()
  }

  const step = (now: number) => {
    if (modeEnd && now > modeEnd) {
      if (mode === 'cola') {
        sicken()
      } else {
        mode = 'follow'
        modeEnd = 0
      }
    }
    if (mode === 'cola') {
      c.x += c.vx
      c.y += c.vy
      const r = R()
      if (c.x < r || c.x > W - r) {
        c.vx *= -1
        c.x = Math.max(r, Math.min(W - r, c.x))
        note({ f: 300, to: 900, dur: 0.12, vol: 0.06 })
      }
      if (c.y < r || c.y > H - r) {
        c.vy *= -1
        c.y = Math.max(r, Math.min(H - r, c.y))
        note({ f: 260, to: 760, dur: 0.12, vol: 0.06 })
      }
    } else {
      let tx = aim.x
      let ty = aim.y
      let rest = 0
      const food = candies.find((x) => !x.got && x.vy === 0) ?? candies.find((x) => !x.got)
      if (mode === 'sleep' || mode === 'sick') {
        tx = bedX()
        ty = floor()
      } else if (food) {
        tx = food.x
        ty = food.y
      } else if (wrap) {
        const r = wrap.getBoundingClientRect()
        tx = r.left + r.width / 2
        ty = r.top + r.height / 2
      } else if (calling()) {
        // beside the corridor: a hop, a tug towards it, a hop
        const d = door()
        const u = Math.sin(now / 290)
        tx = d.x - d.w - R() * 1.15 + Math.max(0, -u) * R() * 0.55
        ty = d.y - R() * 0.72 - Math.max(0, u) * R() * 0.8
      } else if (now - aim.at > 7000) {
        // left alone, it settles as a dome on the floor
        tx = W * 0.74
        ty = floor()
        rest = 1
      } else {
        // it stops beside the pointer, so it never hides what you are reading
        const d = Math.hypot(tx - c.x, ty - c.y) || 1
        const stop = R() * 1.25
        tx = d > stop ? tx - ((tx - c.x) / d) * stop : c.x
        ty = d > stop ? ty - ((ty - c.y) / d) * stop : c.y
      }
      // wrapped round a button it is meant to be there; asleep it is in its pen
      if (!wrap && mode !== 'sleep') ty = Math.min(ty, sill(Math.min(tx, c.x)))
      restK += (rest - restK) * (rest ? 0.03 : 0.14)
      c.vx = (c.vx + (tx - c.x) * 0.012) * 0.86
      c.vy = (c.vy + (ty - c.y) * 0.012) * 0.86
      c.x += c.vx
      c.y += c.vy
    }
    const k = mode === 'hug' ? 0.05 : wrap ? 0.16 : 0.13
    for (let i = 0; i < N; i++) {
      const p = pts[i]
      const [tx, ty] = target(i, now)
      const a = pts[(i + N - 1) % N]
      const b = pts[(i + 1) % N]
      p.vx = (p.vx + (tx - p.x) * k + ((a.x + b.x) / 2 - p.x) * 0.08) * 0.78
      p.vy = (p.vy + (ty - p.y) * k + ((a.y + b.y) / 2 - p.y) * 0.08) * 0.78
      p.x += p.vx
      p.y += p.vy
    }
    // sweets stop above the words: behind a button nobody sees one, nor what melts it
    const shelf = candies.length ? Math.min(H - 16, $('.j-say').getBoundingClientRect().top - 20) : 0
    for (const x of candies) {
      if (x.vy) {
        x.y += x.vy
        x.vy += 0.5
        if (x.y > shelf) {
          x.y = shelf
          x.vy = 0
        }
      }
      if (!x.got && mode !== 'sick' && Math.hypot(x.x - c.x, x.y - c.y) < R() * 0.95) {
        x.got = true
        eaten = Math.min(12, eaten + 1)
        inside.push({ dx: (x.x - c.x) / R() * 0.6, dy: (x.y - c.y) / R() * 0.4, c: x.c, flat: x.flat, t: 0 })
        setJoy(joy + 0.05)
        blub()
      }
    }
    candies = candies.filter((x) => !x.got)
    for (const x of inside) x.t += 1 / 330
    inside = inside.filter((x) => x.t < 1)
    doorK += ((folk ? 1 : 0) - doorK) * 0.05
    if (now > nextBlink) {
      blink = now + 130
      nextBlink = now + 1800 + Math.random() * 3200
    }
  }

  /** The end of the corridor, with somebody in it. */
  const drawDoor = (now: number) => {
    const d = door()
    const who = (folk ?? seen)[0]
    if (!who) return
    const z = d.h / 250
    g.save()
    g.globalAlpha = Math.min(1, doorK * 1.2)
    g.translate(d.x - d.w * doorK, d.y - d.h - (W < 700 ? 0 : Math.min(scrollY, H)))
    g.scale(z, z)
    const w = d.w / z
    g.fillStyle = '#fff7e8'
    pill(g, -9, -9, w + 60, 259, 14)
    g.beginPath()
    g.roundRect(0, 0, w + 40, 250, 8)
    g.clip()
    g.fillStyle = '#9fb4bd'
    g.fillRect(0, 0, w + 40, 250)
    g.fillStyle = '#b9cad1'
    g.beginPath()
    g.moveTo(0, 0), g.lineTo(34, 40), g.lineTo(34, 186), g.lineTo(0, 250)
    g.fill()
    g.fillStyle = '#7c9099'
    g.beginPath()
    g.moveTo(0, 250), g.lineTo(34, 186), g.lineTo(w + 40, 186), g.lineTo(w + 40, 250)
    g.fill()
    g.fillStyle = '#fffdf4'
    pill(g, 58, 26, 54, 7, 3)
    g.save()
    g.translate(w * 0.62, 214)
    g.scale(0.78, 0.78)
    g.translate(0, -344)
    person(g, who, 0, 0, ctx.reduced ? 0 : now, true)
    g.restore()
    g.restore()
  }
  const draw = (now: number) => {
    g.clearRect(0, 0, W, H)
    if (doorK > 0.01) drawDoor(now)
    if (mode === 'sleep') {
      const z = R() / 62
      g.save()
      g.translate(bedX(), floor() + R() * 0.52)
      g.scale(z, z)
      penBack(g, 0, 0, 128)
      cushion(g, 0, 10, 92)
      g.restore()
    }
    for (const x of candies) drawSweet(x.x, x.y, x.c, x.flat)
    const r = R()
    const sick = mode === 'sick'
    const hug = mode === 'hug'
    g.save()
    outline()
    const gr = g.createRadialGradient(c.x - r * 0.3, c.y - r * 0.5, r * 0.1, c.x, c.y, hug ? W * 0.8 : wrap ? Math.max(r, wrap.offsetWidth * 0.7) : r * 1.35)
    const al = hug ? 0.5 : 0.86
    gr.addColorStop(0, sick ? `rgb(228 214 120 / ${al})` : `rgb(255 190 84 / ${al})`)
    gr.addColorStop(0.62, sick ? `rgb(204 170 66 / ${al})` : `rgb(255 148 32 / ${al})`)
    gr.addColorStop(1, sick ? `rgb(166 132 40 / ${al})` : `rgb(232 98 8 / ${al})`)
    g.fillStyle = gr
    g.fill()
    g.strokeStyle = 'rgb(255 232 190 / 0.85)'
    g.lineWidth = 2
    g.stroke()
    g.clip()
    // bubbles inside
    for (let i = 0; i < 9; i++) {
      const t = (now / 5200 + i * 0.137) % 1
      const a = i * 2.4
      const rr = hug ? W * 0.4 : r
      g.fillStyle = `rgb(255 236 200 / ${0.4 * Math.sin(t * Math.PI)})`
      g.beginPath()
      g.arc(c.x + Math.cos(a) * rr * 0.62 + Math.sin(now / 900 + i) * 3, c.y + rr * (0.6 - t * 1.25), 2 + (i % 4) * 1.6, 0, 7)
      g.fill()
    }
    if (!hug && !wrap)
      for (const x of inside) {
        g.globalAlpha = 0.75 * (1 - x.t)
        drawSweet(c.x + x.dx * r * (1 - x.t * 0.5), c.y + (x.dy + 0.22) * r, x.c, x.flat, 1 - x.t * 0.6)
        g.globalAlpha = 1
      }
    g.restore()
    if (hug) return
    // face: beside the label when it is wrapped round a button
    const br = wrap?.getBoundingClientRect()
    const fx = br ? br.left + br.width / 2 : c.x
    const fy = br ? br.top - (W < 700 ? 6 : 14) : c.y - r * 0.24
    const f = br ? 0.42 : 1
    const e = r * 0.26 * f
    // calling, it looks down the corridor, then at you, then down the corridor
    const to = calling() && !wrap ? (Math.sin(now / 900) > -0.35 ? W + 200 : aim.x) : aim.x
    const lx = Math.max(-1, Math.min(1, (to - fx) / 200)) * r * (calling() ? 0.12 : 0.06)
    const ly = Math.max(-1, Math.min(1, (aim.y - fy) / 200)) * r * 0.05
    const grin = performance.now() < smileEnd
    const shut = now < blink || mode === 'sleep' || mode === 'tickle'
    g.fillStyle = '#3a1a08'
    g.strokeStyle = '#3a1a08'
    g.lineWidth = Math.max(2, r * 0.045 * f)
    g.lineCap = 'round'
    for (const d of [-1, 1]) {
      g.beginPath()
      if (shut) {
        g.arc(fx + d * e + lx, fy + ly, r * 0.08 * f, mode === 'sleep' ? 0 : Math.PI, mode === 'sleep' ? Math.PI : 0)
        g.stroke()
      } else {
        g.ellipse(fx + d * e + lx, fy + ly, r * 0.066 * f, r * 0.1 * f, 0, 0, 7)
        g.fill()
        g.fillStyle = '#fff3dc'
        g.beginPath()
        g.arc(fx + d * e + lx - r * 0.02 * f, fy + ly - r * 0.035 * f, r * 0.024 * f, 0, 7)
        g.fill()
        g.fillStyle = '#3a1a08'
      }
    }
    g.beginPath()
    const my = fy + r * 0.13 * f + ly
    if (sick) {
      g.moveTo(fx - r * 0.12, my + r * 0.08)
      g.quadraticCurveTo(fx - r * 0.04, my, fx, my + r * 0.08)
      g.quadraticCurveTo(fx + r * 0.06, my + r * 0.14, fx + r * 0.12, my + r * 0.06)
    } else g.arc(fx + lx, my - r * 0.02 * f, r * (0.1 + joy * 0.07 + (grin ? 0.07 : 0)) * f, 0.25, Math.PI - 0.25)
    g.stroke()
    if (mode === 'sleep') {
      g.font = `600 ${r * 0.34}px Fredoka`
      for (let i = 0; i < 3; i++) {
        const t = (now / 3400 + i / 3) % 1
        g.globalAlpha = Math.sin(t * Math.PI)
        g.fillText('z', c.x + r * 0.8 + t * 26, c.y - r * 0.6 - t * 70)
      }
      g.globalAlpha = 1
    }
  }

  /** Away on a walk: this body rests until it is back. */
  let away = false
  let raf = 0
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    if (away) return
    step(now)
    draw(now)
    reading()
  }
  /** Calm: it sits still, and is drawn again only when something happens. */
  const settle = () => {
    const d = door()
    const near = calling()
    doorK = folk ? 1 : 0
    c.x = near ? d.x - d.w - R() * 1.2 : bedX()
    c.y = near ? d.y - R() * 0.72 : floor()
    for (let i = 0; i < N; i++) {
      const [x, y] = target(i, 0)
      Object.assign(pts[i], { x, y, vx: 0, vy: 0 })
    }
    draw(1e6)
  }
  if (ctx.reduced) settle()
  else raf = requestAnimationFrame(loop)

  /** The last people it saw, so that the corridor can close after them. */
  let seen: Person[] = []
  const called = (on: boolean) => {
    if (folk) seen = folk
    folk = on ? crew() : null
    callAt = performance.now()
    plays = idle = 0
    root.classList.toggle('is-call', on)
    $('.j-call').hidden = !on
    if (on) {
      setWrap(null)
      say(hourNow() >= 21 || hourNow() < 6 ? s.noticeN : s.notice, 9000)
      ;[330, 330, 440].forEach((f, i) => note({ f, to: f * 1.4, dur: 0.12, vol: 0.05, at: i * 0.2, attack: 0.02 }))
    }
    if (ctx.reduced) settle()
  }
  const setBed = (on: boolean) => {
    bed = on
    mode = on ? 'sleep' : 'follow'
    modeEnd = 0
    root.classList.toggle('is-bed', on)
    if (on) night ??= around('noite', 0.05)
    else {
      night?.stop(3)
      night = null
    }
    $('.j-lead').textContent = on ? s.leadBed : s.lead
    if (on) setWrap(null)
    if (on && folk) called(false)
    if (ctx.reduced) settle()
  }
  const button = (a: string) => $<HTMLButtonElement>(`.j-b[data-a="${a}"]`)
  /** After the cola: it stays where it is and eats nothing, until somebody keeps it company into the next day. */
  const sicken = () => {
    mode = 'sick'
    modeEnd = 0
    say(s.colaE, 6000)
    button('cola').textContent = s.stay
    note({ f: 210, to: 130, type: 'triangle', dur: 0.9, vol: 0.07, attack: 0.1 })
    if (ctx.reduced) settle()
  }
  const tomorrow = () => {
    if (root.classList.contains('is-bed')) return
    root.classList.add('is-bed')
    if (button('cola').contains(document.activeElement)) button('candy').focus({ preventScroll: true })
    const n = around('noite', 0.05)
    ctx.onEnd(() => n.stop())
    ctx.later(ctx.reduced ? 900 : 2800, () => {
      n.stop(1.5)
      root.classList.remove('is-bed')
      // nobody gets to do it twice
      button('cola').hidden = true
      mode = 'follow'
      $('.j-call').hidden = !folk
      plays = idle = 0 // the next morning is read before anybody else turns up
      say(s.next, 6000)
      giggle()
      if (ctx.reduced) settle()
    })
  }
  // ---- tickling goes on until you ask it to stop, and it does not always stop at once
  let laugh = 0
  let begged = false
  const untickle = () => {
    clearInterval(laugh)
    button('tickle').textContent = s.tickle
    if (mode === 'tickle') mode = 'follow'
    if (ctx.reduced) settle()
  }
  const tickled = () => {
    mode = 'tickle'
    modeEnd = 0
    begged = false
    button('tickle').textContent = s.stop
    let n = 0
    laugh = window.setInterval(() => {
      if (away || ++n > 18) return untickle()
      setJoy(joy + 0.01)
      giggle(1 + (n % 3) * 0.12)
    }, 800)
  }
  // ---- what touching it does: at once, more the longer it lasts, and for a while after
  const hand = { x: -999, y: -999, on: false }
  let contact = 0
  const told = new Set<number>()
  const tellTouch = (i: number) => {
    if (told.has(i) || performance.now() < sayLock) return
    told.add(i)
    say(s.touch[i], 3600)
  }
  const feel = window.setInterval(() => {
    if (away || document.hidden || mode === 'sleep' || mode === 'cola' || mode === 'hug') return
    if (hand.on && Math.hypot(hand.x - c.x, hand.y - c.y) < R() * 1.15) {
      contact += 0.4
      setJoy(joy + 0.008)
      tellTouch(contact < 4.5 ? 0 : 1)
    } else if (contact) {
      if (contact > 4.5 && told.has(1)) tellTouch(2)
      if (told.has(2) || contact < 4.5) contact = 0
    }
  }, 400)
  const lift = (e: PointerEvent) => void (e.pointerType !== 'mouse' && (hand.on = false))
  /** To each person it smells of one thing, and to that person it always does. */
  let mine = getNote<number>('999.smell', -1)
  if (mine < 0) setNote('999.smell', (mine = Math.floor(Math.random() * s.smell.length)))
  /** A very gentle touch: it smiles, and goes on sleeping. */
  const stroke = () => {
    if (performance.now() < smileEnd) return
    smileEnd = performance.now() + 2600
    say(pick(s.smile))
    note({ f: 262, to: 330, type: 'triangle', dur: 0.7, vol: 0.035, attack: 0.2 })
    play('tecido', { vol: 0.09, rate: 0.8 })
    if (ctx.reduced) {
      settle()
      ctx.later(2700, () => mode === 'sleep' && settle())
    }
  }
  const clock = window.setInterval(() => {
    if (away || document.hidden) return
    if (bedtime() !== bed && (mode === 'follow' || mode === 'sleep')) {
      setBed(!bed)
      say(bed ? s.toBed : s.up)
      return
    }
    // a little play, or a while together, and it notices somebody
    if (!folk && !bed && mode === 'follow' && !candies.length && scrollY < H * 0.4) {
      idle++
      if (plays >= 4 || idle >= 25) called(true)
    }
  }, 1000)
  const go = () => {
    if (!folk || away || $('.j-call').hidden) return
    if (mode === 'tickle') untickle()
    const crowd = folk
    away = true
    mode = 'follow'
    modeEnd = 0
    setWrap(null)
    root.classList.add('is-walk')
    const before = joy
    const end = startWalk(ctx, $('.w'), crowd, (k) => setJoy(Math.max(before * (1 - k), k)), (woken) => {
      stop()
      root.classList.remove('is-walk')
      scrollTo(0, 0)
      called(false)
      if (bedtime()) setBed(true), say(s.toBed)
      else {
        if (woken && !ctx.reduced) for (let i = 0; i < 3; i++) candies.push(sweet(i, W * (0.35 + i * 0.15), -20 - i * 50))
        say(pick(woken ? s.candyS : s.pet))
      }
      $('.j-b').focus({ preventScroll: true })
      setWrap(null)
    })
    const stop = () => {
      end()
      away = false
    }
    ctx.onEnd(() => away && stop())
  }
  $('.j-call').addEventListener('click', go)
  const nudge = stuck(() => say(s.notice2, 5000), { after: 20, times: 2, when: () => !!folk && !away })
  let last = { x: 0, y: 0 }
  const move = (e: PointerEvent) => {
    if (away) return
    aim.x = e.clientX
    aim.y = e.clientY
    aim.at = performance.now()
    if (e.pointerType === 'mouse' || e.type === 'pointerdown') hand.on = true
    hand.x = e.clientX
    hand.y = e.clientY
    const over = Math.hypot(e.clientX - c.x, e.clientY - c.y) < R() * 1.5
    if (over) {
      petDist += Math.hypot(e.clientX - last.x, e.clientY - last.y)
      if (mode === 'sleep') {
        if (petDist > 60) (petDist = 0), stroke()
      } else if (petDist > 420) {
        petDist = 0
        plays++
        setJoy(joy + 0.045)
        giggle()
        if (performance.now() > sayLock) say(mode === 'sick' ? s.sickPet : Math.random() < 0.5 ? pick(s.pet) : s.smell[mine])
      }
    }
    last = { x: e.clientX, y: e.clientY }
    if (e.pointerType === 'mouse' && mode === 'follow') setWrap((e.target as HTMLElement).closest?.<HTMLElement>('.j-b') ?? null)
  }
  const focus = (e: FocusEvent) => {
    if (mode === 'follow') setWrap((e.target as HTMLElement).closest?.<HTMLElement>('.j-b') ?? null)
  }
  const down = (e: PointerEvent) => {
    if (away) return
    move(e)
    if (Math.hypot(e.clientX - c.x, e.clientY - c.y) < R()) {
      if (mode === 'sleep') return stroke()
      if (calling() && performance.now() - callAt > 900 && !(e.target as HTMLElement).closest?.('button, a')) return go()
      plays++
      giggle()
      setJoy(joy + 0.03)
      pts.forEach((p) => {
        const d = Math.hypot(p.x - e.clientX, p.y - e.clientY) || 1
        p.vx += ((p.x - e.clientX) / d) * 14
        p.vy += ((p.y - e.clientY) / d) * 14
      })
    }
  }
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.j-b')
    if (!b) return
    const a = b.dataset.a
    const now = performance.now()
    if (mode === 'sleep') return say(s.wait, 4000)
    if (mode === 'sick') return a === 'cola' ? tomorrow() : say(a === 'candy' ? s.sickNo : a === 'tickle' ? s.sickPlay : s.sickBad, 4000)
    if (mode === 'cola') return
    if (mode === 'tickle') {
      if (a === 'tickle' && !begged && Math.random() < 0.5) return (begged = true), say(s.stopNo)
      untickle()
      if (a === 'tickle') return say(s.stopS, 4000)
    }
    if (a !== 'cola') plays += 2
    if (a === 'candy') {
      setWrap(null)
      play('papel', { vol: 0.14, rate: 1.15 })
      if (ctx.reduced) {
        setJoy(joy + 0.1)
        inside = [0, 1, 2].map((i) => ({ dx: (i - 1) * 0.5, dy: 0.1, c: (i === 1 ? WAFER : COL)[i], flat: i === 1, t: 0.15 }))
        settle()
      } else for (let i = 0; i < 6; i++) candies.push(sweet(i, W * (0.2 + Math.random() * 0.6), -20 - i * 40))
      say(pick(s.candyS))
    } else if (a === 'tickle') {
      tickled()
      if (ctx.reduced) settle()
      setJoy(joy + 0.06)
      giggle()
      say(pick(s.tickleS))
    } else if (a === 'cola') {
      setWrap(null)
      // the corridor waits: it is about to be too sick to take anybody there
      $('.j-call').hidden = true
      say(s.colaS, 5000)
      play('despeja', { vol: 0.12, rate: 1.1 })
      if (ctx.reduced) {
        ctx.later(1800, sicken)
        return
      }
      mode = 'cola'
      modeEnd = now + 6500
      c.vx = 17
      c.vy = -14
      hush({ f: 5000, type: 'highpass', dur: 0.7, vol: 0.09 })
    } else if (a === 'bad') {
      setWrap(null)
      say(s.badS, 6000)
      setJoy(1)
      play('tecido', { vol: 0.12, rate: 0.72 })
      ;[261.63, 329.63, 392, 523.25].forEach((f, i) => note({ f, type: 'triangle', dur: 2.6, vol: 0.05, at: i * 0.16, attack: 0.4 }))
      if (ctx.reduced) return
      mode = 'hug'
      modeEnd = now + 5200
    }
  })
  /** On a phone there is no pointer to follow down the file: it stays in its room rather than cross the letters. */
  // only once there is no room left for it above the words: until then it goes up with them
  // with a pointer it comes down the file with it, and fades when the pointer rests: it is never left lying on the letters
  const reading = () => cv.classList.toggle('is-read', W < 700 ? scrollY > H * 0.15 && $('.j-say').getBoundingClientRect().top < 56 + R() * 2
    : scrollY > H * 0.25 && (ctx.reduced || performance.now() - aim.at > 1500))
  addEventListener('scroll', reading, { passive: true })
  reading()
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', down, { passive: true })
  addEventListener('resize', size)
  addEventListener('pointerup', lift, { passive: true })
  addEventListener('pointercancel', lift, { passive: true })
  main.addEventListener('focusin', focus)
  main.addEventListener('focusout', () => setWrap(null))
  if (bed) setBed(true)
  say(bed ? s.sleep : s.start[0], 1500)
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    removeEventListener('scroll', reading)
    clearInterval(clock)
    clearInterval(feel)
    clearInterval(laugh)
    removeEventListener('pointerup', lift)
    removeEventListener('pointercancel', lift)
    nudge.stop()
    heard.stop()
    night?.stop()
    removeEventListener('pointermove', move)
    removeEventListener('pointerdown', down)
    removeEventListener('resize', size)
    // it calms down between visits, but remembers you a little
    setNote('999.joy', Math.max(0.1, joy * 0.5))
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '999',
    body: (L) => {
      const s = T[L]
      return `${walkMarkup(L)}<section class="j-hero" aria-labelledby="j-h">
        <div><h1 id="j-h">SCP-999</h1><p class="j-lead">${s.lead}</p></div>
        <div><p class="j-say" role="status" aria-label="${s.sayL}"></p>
        <button type="button" class="j-call" hidden>${s.call}</button>
        <div class="j-row">${(['candy', 'tickle', 'cola', 'bad'] as const).map((k) => `<button type="button" class="j-b" data-a="${k}">${s[k]}</button>`).join('')}</div></div>
      </section>`
    },
    mount,
    scene: (c, out) => {
      // a slow music-box tune in C, with long gaps
      const tune = [523.25, 659.25, 783.99, 659.25, 880, 783.99, 587.33, 698.46, 659.25, 523.25]
      let i = 0
      const t = window.setInterval(() => {
        if (i % 14 < 10) {
          const o = c.createOscillator()
          const g = c.createGain()
          o.type = 'sine'
          o.frequency.value = tune[i % 14]
          g.gain.setValueAtTime(0.0001, c.currentTime)
          g.gain.exponentialRampToValueAtTime(0.03, c.currentTime + 0.01)
          g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.6)
          o.connect(g).connect(out)
          o.start()
          o.stop(c.currentTime + 1.7)
        }
        i++
      }, 640)
      return { nodes: [], end: () => clearInterval(t) }
    },
    file: {
      about: [
        { en: 'A see-through orange slime that weighs about 54 kg and is as thick as peanut butter. At rest it is a dome 2 metres wide and 1 metre tall. It behaves like a very happy dog.', 'pt-BR': 'Uma gosma laranja translúcida, de uns 54 kg, grossa como pasta de amendoim. Em repouso vira uma cúpula de 2 metros de largura por 1 de altura. Age como um cachorro muito feliz.' },
        { en: 'Touching it brings a mild joy at once. It grows the longer you stay, and lasts long after. It smells different to each person. Its favourite game is tickling, and it looks first for whoever is sad or hurt.', 'pt-BR': 'Tocar nele dá uma alegria leve na hora. Ela cresce com o tempo e dura bem depois. Cada pessoa sente um cheiro diferente. A brincadeira preferida é fazer cócegas, e ele procura primeiro quem está triste ou machucado.' },
        { en: 'It eats only sweets and refuses meat. If it hurts somebody by accident, it backs away and shrinks into a trembling mound. It once jumped in front of a bullet to protect someone. It even made SCP-682 laugh itself to sleep, and still wants to play with it again.', 'pt-BR': 'Só come doces e recusa carne. Se machuca alguém sem querer, recua e vira um montinho trêmulo. Uma vez pulou na frente de uma bala para proteger alguém. Fez até o SCP-682 rir até dormir, e ainda quer brincar com ele de novo.' },
      ],
      contain: [
        { en: 'It walks around the building as it likes. It stays in its pen from 8 to 9 in the evening to sleep, at night, and in emergencies.', 'pt-BR': 'Anda pelo prédio como quiser. Fica no cercado das 20h às 21h para dormir, à noite e em emergências.' },
        { en: 'Staff on a break may visit. When it is bored, somebody has to play with it. No drinks with caffeine.', 'pt-BR': 'Quem está de folga pode visitar. Se ele ficar entediado, alguém precisa brincar com ele. Nada de bebida com cafeína.' },
      ],
    },
    ours: { en: 'The drawing, its sounds, the people in the corridor and what they leave by the pen are SCPVerse creations.', 'pt-BR': 'O desenho, os sons dele, as pessoas do corredor e o que elas deixam no cercado são criação do SCPVerse.' },
  })
}
