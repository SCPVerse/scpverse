// SCP-106 (A8): the page is a painted wall and it rots where you touch it. Letters fall off it, a man
// comes out of the stain once the rust has spread, and under the paint there are corridors (below.ts). Whoever comes back from there
// was let go: the wall says so, in his rust.
import './style.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere } from '../../ui/here'
import { hush, note } from '../../audio/sound'
import { loop, sfx } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { at, CELL, makeWall, newField, stamp, step, type Field } from './wall'
import type { Below, How } from './below'
import { signs } from './end'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  en: {
    h: ['The', 'Old Man'], lead: 'He walks through any wall, and whatever he touches rusts. On this page, the one doing the touching is you.', clean: 'Clean the wall', down: 'Go under the page', down2: 'Go down again',
    st: ['This was painted today. The stain is back.', 'The paint is coming loose.', 'There is somebody in the rust.', 'It is open. Press the black part and you fall through.'], cleaned: 'Clean. The shape is still there.', back: 'You are back. The wall is standing.',
    end: { out: ['He let you go', 'You followed the clean doors, and he was holding the last one open. The file says he has let people go before. It was so he could hunt them again.'], kept: ['He is done with you, for now', 'He kept you down there and then he opened his hand. Nobody can tell you how long it was. Whatever he touched will go on rusting for about six hours.'] },
  },
  'pt-BR': {
    h: ['O', 'Velho'], lead: 'Ele atravessa qualquer parede, e o que ele toca enferruja. Nesta página, quem encosta nas coisas é você.', clean: 'Limpar a parede', down: 'Descer para baixo da página', down2: 'Descer de novo',
    st: ['Esta parede foi pintada hoje. A mancha já voltou.', 'A tinta está soltando.', 'Tem alguém na ferrugem.', 'Abriu. Aperte na parte preta e você cai.'], cleaned: 'Limpa. A forma continua lá.', back: 'Você voltou. A parede está de pé.',
    end: { out: ['Ele deixou você sair', 'Você seguiu as portas limpas, e ele estava segurando a última aberta. A ficha diz que ele já soltou outras pessoas. Era para poder caçar de novo.'], kept: ['Por enquanto, ele terminou com você', 'Ele ficou com você lá embaixo e depois abriu a mão. Ninguém sabe dizer quanto tempo foi. Tudo o que ele tocou vai continuar enferrujando por umas seis horas.'] },
  },
}
const HERE = [
  x('Touch the wall and it rusts. When it opens, or with the button, you fall under the page.', 'Encoste na parede e ela enferruja. Quando ela abrir, ou pelo botão, você cai para baixo da página.'),
  x('Down there every corridor has three doors. He has already been through the rusty ones: the door with the fewest holes is the way on.', 'Lá embaixo, todo corredor tem três portas. Ele já passou pelas enferrujadas: a que tem menos furos é o caminho.'),
  x('A wrong door brings you back to the same corridor, and he is nearer. So does standing still, except in calm mode.', 'A porta errada devolve você ao mesmo corredor, e ele chega mais perto. Ficar parado também, menos no modo calmo.'),
  x('Sudden light sends him into the wall. It does not hurt him: he comes out somewhere else. Two bulbs hang from the ceiling, and each one works once.', 'Luz repentina faz ele entrar na parede. Não machuca: ele sai por outro lugar. Há duas lâmpadas no teto, e cada uma acende uma vez.'),
  x('Your radio still works down there, badly. While somebody is talking, he does not come any closer.', 'O seu rádio ainda funciona lá embaixo, mal. Enquanto alguém fala, ele não chega mais perto.'),
  x('Click a door or its button. On the keyboard: 1, 2 and 3 for the doors, L for a bulb, Esc to come back to the page.', 'Clique na porta ou no botão dela. No teclado: 1, 2 e 3 para as portas, L para uma lâmpada, Esc para voltar à página.'),
]
/** How much of him shows in the stain before anybody touches the wall, and what cleaning never takes away. */
const SEEN = 0.1
const STAYS = 0.52
/** What survives a change of language. */
interface Keep {
  field: Field | null
  below: Below | null
  fallen: Set<number>
  /** He has been seen in the rust: from then on the shape stays. */
  seen: boolean
  end: 'out' | 'kept' | null
}

function mount(ctx: PageCtx, keep: Keep) {
  const { root, main, L, reduced } = ctx
  // before anything else looks for the words of the page: the warnings under the game do not rust
  signs(ctx)
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const hero = $('.oh')
  const say = (t: string) => ($('.oh-s').textContent = t)

  // every word of the page can rust, sink and come back
  const cut = (el: Element) => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
    const nodes: globalThis.Text[] = []
    while (w.nextNode()) nodes.push(w.currentNode as globalThis.Text)
    for (const n of nodes) {
      const f = document.createDocumentFragment()
      for (const part of n.data.split(/(\s+)/)) {
        if (!part.trim()) f.append(part)
        else {
          const b = document.createElement('span')
          b.className = 'w'
          b.textContent = part
          f.append(b)
        }
      }
      n.replaceWith(f)
    }
  }
  // a hand dragged sideways paints; it must not turn into the browser's "back"
  document.documentElement.classList.add('oh-on')
  main.querySelectorAll('.oh-p, .sp-file h2, .sp-file h3, .sp-file .spf-b p').forEach(cut)

  const cv = document.createElement('canvas')
  cv.className = 'oh-cv'
  cv.setAttribute('aria-hidden', 'true')
  root.prepend(cv)
  // flat colours first: the wall takes their place when the graphics card is ready
  let up = false
  cv.hidden = true
  root.classList.add('is-flat')
  const wall = makeWall(cv, () => { up = dirty = true })

  // rust for the letters: the same three browns, in a small tile
  const tile = document.createElement('canvas')
  tile.width = tile.height = 180
  const tc = tile.getContext('2d')!
  tc.fillStyle = '#8a4c1f'
  tc.fillRect(0, 0, 180, 180)
  for (let i = 0; i < 900; i++) {
    const q = 1 - i / 900
    tc.fillStyle = ['rgb(58 27 13 / 0.34)', 'rgb(186 116 52 / 0.3)', 'rgb(112 56 22 / 0.4)', 'rgb(30 16 9 / 0.3)'][i % 4]
    const [a, b] = [Math.random() * 180, Math.random() * 180]
    for (const ox of [0, -180]) for (const oy of [0, -180]) tc.beginPath(), tc.ellipse(a + ox, b + oy, 1 + q * 13 * Math.random(), 1 + q * 20 * Math.random(), 0, 0, 7), tc.fill()
  }
  root.style.setProperty('--rust', `url(${tile.toDataURL()})`)

  type Bit = { el: HTMLElement; x: number; y: number; hw: number; hh: number; st: number; back: number }
  const letters: Bit[] = [...main.querySelectorAll<HTMLElement>('.oh-l b')].map((el) => ({ el, x: 0, y: 0, hw: 0, hh: 0, st: 0, back: 0 }))
  const words: Bit[] = [...main.querySelectorAll<HTMLElement>('.w')].map((el) => ({ el, x: 0, y: 0, hw: 0, hh: 0, st: 0, back: 0 }))
  const plates: Bit[] = [...main.querySelectorAll<HTMLElement>('.oh-r button')].map((el) => ({ el, x: 0, y: 0, hw: 0, hh: 0, st: 0, back: 0 }))
  let floor = 0
  let dado = 0
  let man: [number, number, number, number] = [0, 0, 1, 1]
  let text: [number, number, number, number] = [0, 0, 0, 0]
  let rise = SEEN
  let hole: [number, number, number] = [0, 0, 0]
  let dirty = true
  let live = false
  let stage = -1
  let cover = 0
  /** The stain that was already there. */
  let base: number | null = null
  let seenAt = 0
  let over: (() => void) | null = null
  const f = () => keep.field!

  const measure = () => {
    const W = root.clientWidth
    const H = root.offsetHeight
    if (!keep.field || keep.field.w !== Math.ceil(W / CELL) + 1 || keep.field.h !== Math.ceil(H / CELL) + 1) {
      const first = !keep.field
      keep.field = newField(W, H, keep.field ?? undefined)
      if (first) seed(W)
    }
    const y0 = scrollY
    const put = (b: Bit, box: Element) => {
      const r = box.getBoundingClientRect()
      b.x = r.left + r.width / 2
      b.y = r.top + y0 + r.height / 2
      b.hw = r.width / 2
      b.hh = r.height / 2
    }
    letters.forEach((b) => put(b, b.el.parentElement!))
    words.forEach((b) => !b.st && put(b, b.el))
    plates.forEach((b) => put(b, b.el.parentElement!))
    const lead = $(keep.end ? '.oh-e' : '.oh-p').getBoundingClientRect()
    text = [lead.left, lead.top + y0, lead.right, lead.bottom + y0]
    const r = hero.getBoundingClientRect()
    floor = r.bottom + y0
    dado = floor - r.height * (W < 760 ? 0.24 : 0.3)
    const mh = W < 760 ? Math.min(r.height * 0.5, 440) : Math.min(r.height * 0.86, 860)
    const cx = W < 760 ? W * 0.68 : W * 0.755
    man = [cx - mh * 0.275, floor - 26 - mh, mh * 0.55, mh]
    wall?.size(W, H)
    dirty = true
  }
  /** The day before you: he has been leaning on this wall for a while. */
  const seed = (W: number) => {
    const r = hero.getBoundingClientRect()
    const b = r.bottom + scrollY
    const small = W < 760
    const cx = small ? W * 0.68 : W * 0.755
    const h = small ? Math.min(r.height * 0.5, 440) : Math.min(r.height * 0.86, 860)
    for (const [dx, dy, R, p] of [[0.02, 0.03, 0.2, 0.9], [-0.1, 0.06, 0.16, 0.7], [0.17, 0.3, 0.12, 0.6], [0.02, 0.5, 0.2, 0.55], [-0.02, 0.72, 0.17, 0.6], [0.06, 0.93, 0.13, 0.5]]) stamp(f(), cx + dx * h, b - 26 - dy * h, R * h, p)
    for (let i = 0; i < 34; i++) step(f(), 1e9)
  }

  // ------------------------------------------------ touching
  let px = -1
  let py = -1
  let here = false
  let still = 0
  let lastHiss = 0
  const touch = (cx: number, cy: number, held: boolean) => {
    if (over) return
    const X = cx
    const Y = cy + scrollY
    const d = px < 0 ? 0 : Math.hypot(X - px, Y - py)
    const n = Math.min(24, Math.max(1, Math.floor(d / 16)))
    // a page-long jump is a scroll, not a hand
    if (d < 700) for (let i = 1; i <= n; i++) stamp(f(), px < 0 ? X : px + ((X - px) * i) / n, py < 0 ? Y : py + ((Y - py) * i) / n, held ? 50 : 42, reduced ? 0.5 : held ? 0.3 : 0.17, reduced ? 0.55 : 0.22)
    px = X
    py = Y
    still = 0
    live = true
    dirty = true
    const now = performance.now()
    if (now - lastHiss > 260 && d > 6) {
      lastHiss = now
      hush({ f: 1500 + Math.random() * 1300, to: 500, q: 1.6, dur: 0.34, vol: 0.05, attack: 0.04, pan: (cx / innerWidth) * 1.6 - 0.8 })
    }
  }
  const mv = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    here = true
    touch(e.clientX, e.clientY, e.buttons > 0)
  }
  const tm = (e: TouchEvent) => {
    const t = e.touches[0]
    if (!t) return
    if (e.type === 'touchstart') px = py = -1
    here = true
    touch(t.clientX, t.clientY, true)
  }
  const off = () => {
    here = false
    px = py = -1
  }
  root.addEventListener('pointermove', mv, { passive: true })
  root.addEventListener('pointerleave', off)
  root.addEventListener('touchstart', tm, { passive: true })
  root.addEventListener('touchmove', tm, { passive: true })
  root.addEventListener('touchend', off)
  // a keyboard leaves marks as well
  const fo = (e: FocusEvent) => {
    const t = e.target as HTMLElement
    if (over || !t.matches(':focus-visible') || !main.contains(t) || t === main) return
    const r = t.getBoundingClientRect()
    stamp(f(), r.left + 10, r.bottom + scrollY, 44, 0.8)
    live = dirty = true
  }
  root.addEventListener('focusin', fo)

  // ------------------------------------------------ what gives way
  let drops = 0
  const fall = (b: Bit, i: number) => {
    b.st = 2
    keep.fallen.add(i)
    const h = b.el.offsetHeight
    const y = floor - 30 - b.y - h * 0.3
    const r = (i % 2 ? 1 : -1) * (68 + ((i * 37) % 34))
    const dx = ((i * 53) % 60) - 30
    b.el.classList.add('is-r', 'is-down')
    const dur = Math.sqrt(Math.max(60, y) / 1500)
    gsap.timeline().to(b.el, { rotate: (i % 2 ? 1 : -1) * 9, duration: 0.7, ease: 'power1.in' }).to(b.el, { y, x: dx * 0.7, rotate: r * 0.8, duration: dur, ease: 'power2.in' }).to(b.el, { y: y - 16, x: dx * 0.9, rotate: r, duration: 0.13, ease: 'power2.out' }).to(b.el, { y, x: dx, duration: 0.13, ease: 'power2.in' })
    const t = 0.7 + dur
    sfx('metal', { vol: 0.22, rate: 0.7 + ((i * 17) % 30) / 100, at: t, pan: (b.x / innerWidth) * 1.4 - 0.7 })
    if (!drops++) cap(x('a letter hits the floor', 'uma letra bate no chão'))
  }
  const sinkWord = (b: Bit) => {
    b.st = 2
    b.el.classList.add('is-r', 'is-sunk')
    b.back = performance.now() + 2300
  }
  /** A cloth is going over the wall: nothing new gives way until it is done. */
  let wiping = false
  const check = (now: number) => {
    if (wiping) return
    let sum = 0
    let deep = 0
    const F = f()
    const rows = Math.min(F.h, Math.floor(floor / CELL))
    for (let k = 0; k < rows * F.w; k++) {
      sum += Math.min(1, F.v[k])
      if (F.v[k] > 0.98) deep++
    }
    cover = sum / (rows * F.w)
    letters.forEach((b, i) => {
      const v = Math.max(at(F, b.x, b.y), at(F, b.x, b.y - b.hh * 0.4), at(F, b.x, b.y + b.hh * 0.4))
      if (!b.st && v > 0.42) (b.st = 1), b.el.classList.add('is-r')
      // with an ending on the wall the letters hold: they would land on the buttons
      if (b.st === 1 && v > 0.9 && !reduced && !keep.end) fall(b, i)
    })
    for (const b of words) {
      const v = Math.max(at(F, b.x, b.y), at(F, b.x - b.hw * 0.7, b.y), at(F, b.x + b.hw * 0.7, b.y))
      const inFile = b.y > floor
      const seen = b.y > scrollY - 200 && b.y < scrollY + innerHeight + 200
      if (b.st === 2 && now > b.back) {
        b.st = 1
        b.el.classList.remove('is-sunk')
        b.back = now + 2600
      }
      if (b.st < 2) {
        b.el.classList.toggle('is-r', v > 0.3 && !inFile)
        b.el.classList.toggle('is-o', v > 0.3 && inFile)
        if (seen && !reduced && v > (inFile ? 0.62 : 0.86) && now > b.back) sinkWord(b)
        else if (v < 0.2) b.st = 0
      }
    }
    for (const b of plates) {
      const v = Math.max(at(F, b.x - b.hw * 0.8, b.y), at(F, b.x, b.y), at(F, b.x + b.hw * 0.8, b.y))
      const on = v > 0.55 && !keep.end
      if (on !== !!b.st) {
        b.st = on ? 1 : 0
        b.el.classList.toggle('is-r', on)
        if (on) sfx('corrente', { vol: 0.12, rate: 1.2 })
      }
    }
    base ??= cover
    const want = Math.min(1, Math.max(keep.seen ? STAYS : SEEN, stage > 1 ? 0.85 : 0, SEEN + Math.max(0, cover - base) * 7))
    if (Math.abs(want - rise) > 0.004) {
      rise += (want - rise) * (reduced ? 1 : 0.1)
      dirty = true
      live = true
    }
    // first he comes out of the rust; only after a good look at him does the wall open
    let st = deep > 60 ? 3 : cover > 0.16 ? 2 : cover > 0.075 ? 1 : 0
    if (st > 2 && (stage < 2 || now - seenAt < 2800)) st = 2
    if (st > stage) {
      stage = st
      if (st > 1) keep.seen = true
      if (st === 2) seenAt = now
      // with an ending on the wall, the wall has already said it
      if (!keep.end) say(s.st[st])
    }
  }

  // ------------------------------------------------ cleaning
  const clean = (quiet = false) => {
    const F = f()
    letters.forEach((b) => {
      if (!b.st) return
      b.st = 0
      b.el.classList.remove('is-down')
      gsap.killTweensOf(b.el)
      gsap.to(b.el, { x: 0, y: 0, rotate: 0, duration: reduced ? 0 : 0.9, ease: 'power3.inOut', onComplete: () => b.el.classList.remove('is-r') })
    })
    keep.fallen.clear()
    words.forEach((b) => ((b.st = 0), (b.back = 0), b.el.classList.remove('is-r', 'is-o', 'is-sunk')))
    F.wet.fill(0)
    const o = { y: quiet || reduced ? 0 : F.h }
    const wipe = () => {
      for (let y = Math.max(0, Math.floor(o.y)); y < F.h; y++) F.v.fill(0, y * F.w, (y + 1) * F.w)
      dirty = true
    }
    wiping = true
    // the hand that pressed the button is still on the wall: it starts again only when it moves
    here = false
    gsap.to(o, { y: 0, duration: quiet || reduced ? 0 : 0.9, ease: 'power2.in', onUpdate: wipe, onComplete: () => {
      F.wet.fill(0)
      wipe()
      wiping = false
    } })
    if (!quiet) for (let i = 0; i < 3; i++) sfx('vassoura', { vol: 0.2, at: i * 0.27 })
    stage = 0
    say(quiet ? s.back : s.cleaned)
  }
  $('.oh-c').addEventListener('click', () => {
    clean()
    if (!keep.end) return
    keep.end = null
    ending()
  })

  // ------------------------------------------------ let go
  /** What happened down there, on a plate of the same paint. Cleaning the wall takes it away. */
  const ending = () => {
    const e = $('.oh-e')
    const how = keep.end
    e.hidden = !how
    if (how) {
      // whatever had already fallen goes back up, still rusty
      letters.forEach((b) => {
        if (b.st !== 2) return
        b.st = 1
        b.el.classList.remove('is-down')
        gsap.killTweensOf(b.el)
        gsap.set(b.el, { x: 0, y: 0, rotate: 0 })
      })
      keep.fallen.clear()
    }
    $('.oh-p').hidden = !!how
    $('.oh-d').textContent = how ? s.down2 : s.down
    e.classList.toggle('is-kept', how === 'kept')
    e.innerHTML = how ? `<h2>${esc(s.end[how][0])}</h2><p>${esc(s.end[how][1])}</p>` : ''
    measure()
  }
  /** The place in the wall where they came out, and what his hand did on the way. */
  const stain = (how: 'out' | 'kept') => {
    keep.seen = true
    const [mx, my, mw, mh] = man
    for (const [a, b, R, p] of [[0.5, 0.12, 0.2, 1], [0.5, 0.4, 0.24, 1.1], [0.5, 0.7, 0.22, 1.1], [0.5, 0.95, 0.2, 1]]) stamp(f(), mx + a * mw, my + b * mh, R * mh, p)
    if (how === 'kept') letters.forEach((b) => stamp(f(), b.x, b.y, Math.max(50, b.hh), 1.1))
    if (reduced) for (let i = 0; i < 24; i++) step(f(), 1e9)
    live = dirty = true
  }

  // ------------------------------------------------ falling
  const duct = loop('ventilacao', 0.06, { rate: 0.7 })
  ctx.onEnd(() => duct.stop())
  const down = async (X: number, Y: number, now = false) => {
    if (over) return
    let shut = () => {}
    over = () => shut()
    const saved = keep.below
    const mod = import('./below')
    note({ f: 70, to: 30, dur: 2.2, vol: 0.16, type: 'triangle', attack: 0.2 })
    hush({ f: 420, to: 70, q: 0.9, dur: 1.5, vol: 0.2, attack: 0.25 })
    duct.set(0, 1.5)
    if (!reduced && !now) {
      const o = { r: 6 }
      gsap.to('.oh-x > *', { y: innerHeight * 0.9, rotate: (i) => (i % 2 ? 12 : -9), opacity: 0, duration: 1.2, stagger: 0.07, ease: 'power2.in' })
      gsap.to(o, { r: Math.hypot(innerWidth, innerHeight) * 1.45, duration: 1.5, ease: 'power3.in', onUpdate: () => ((hole = [X, Y, o.r]), (dirty = true)) })
      await new Promise((r) => ctx.later(1500, () => r(0)))
    }
    const { openBelow, fresh } = await mod
    if (!root.isConnected) return
    scrollTo(0, 0)
    document.documentElement.classList.add('oh-under')
    root.classList.add('is-under')
    keep.below = saved ?? fresh()
    const rest = [...main.children].filter((c) => !c.classList.contains('ob')) as HTMLElement[]
    rest.forEach((e) => (e.inert = true))
    const mend = () => {
      hole = [0, 0, 0]
      gsap.killTweensOf('.oh-x > *')
      gsap.set('.oh-x > *', { clearProps: 'all' })
      dirty = true
    }
    shut = openBelow(ctx, main, keep.below, { done: (how: How) => {
      keep.below = null
      over = null
      duct.set(0.06, 2)
      rest.forEach((e) => (e.inert = false))
      document.documentElement.classList.remove('oh-under')
      root.classList.remove('is-under')
      mend()
      if (how === 'left') {
        say(s.back)
        return $<HTMLButtonElement>('.oh-d').focus({ preventScroll: true })
      }
      // let go, the wall is whole again except where they came through it; kept, nothing was put back
      if (how === 'out') clean(true)
      say('')
      keep.end = how
      ending()
      ctx.later(120, () => stain(how))
      focusEnd($('.oh-e'))
    } })
  }
  $('.oh-d').addEventListener('click', (e) => {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect()
    void down(r.left + r.width / 2, r.bottom + scrollY + 40)
  })
  hero.addEventListener('click', (e) => {
    if ((e.target as HTMLElement).closest('button, a')) return
    const Y = e.clientY + scrollY
    // what looks black under a finger is black
    const v = Math.max(...[[0, 0], [-14, 0], [14, 0], [0, -14], [0, 14]].map(([a, b]) => at(f(), e.clientX + a, Y + b)))
    if (stage >= 3 && v > 0.58) void down(e.clientX, Y)
  })

  // ------------------------------------------------ running
  let raf = 0
  let acc = 0
  let last = performance.now()
  let slow = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.15, (now - last) / 1000)
    last = now
    if (root.classList.contains('is-under') || document.hidden) return
    acc += dt
    slow += dt
    while (acc > 0.05) {
      acc -= 0.05
      if (over) continue
      if (reduced) {
        if (live) dirty = true
        live = false
        f().wet.fill(0)
        continue
      }
      // a hand resting on the paint keeps eating it
      if (here && px >= 0 && (still += 0.05) < 7) {
        stamp(f(), px, py, 40, 0.07)
        live = true
      }
      if (live) {
        live = step(f(), floor + 8)
        dirty = true
      }
    }
    if (slow > 0.12) {
      slow = 0
      check(now)
    }
    if (wall && up && (dirty || Math.abs(Math.max(0, scrollY - 180) - Number(cv.dataset.top ?? 0)) > 80)) {
      wall.draw({ field: f(), dado, floor, man, rise, hole, text })
      dirty = false
      if (cv.hidden) { cv.hidden = false; root.classList.remove('is-flat') }
    }
  }
  const ro = new ResizeObserver(measure)
  ro.observe(root)
  void document.fonts.ready.then(measure)
  if (keep.end) ending()
  else measure()
  // letters that had already fallen stay on the floor when the language changes
  if (keep.fallen.size) letters.forEach((b, i) => keep.fallen.has(i) && !reduced && fall(b, i))
  raf = requestAnimationFrame(frame)
  if (keep.below) void down(0, 0, true)
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    const b = keep.below
    over?.()
    keep.below = b
    root.removeEventListener('pointermove', mv)
    root.removeEventListener('pointerleave', off)
    root.removeEventListener('touchstart', tm)
    root.removeEventListener('touchmove', tm)
    root.removeEventListener('touchend', off)
    root.removeEventListener('focusin', fo)
    document.documentElement.classList.remove('oh-under', 'oh-on')
    root.classList.remove('is-under', 'is-flat')
    gsap.killTweensOf(letters.map((l) => l.el))
    gsap.killTweensOf('.oh-x > *')
    wall?.end()
  })
}

export const view = () => {
  setHere(...HERE)
  const keep: Keep = { field: null, below: null, fallen: new Set(), seen: false, end: null }
  return scpPage({
    id: '106',
    body: (L) => {
      const s = T[L]
      const line = (t: string) => `<span class="oh-n">${[...t].map((c) => (c === ' ' ? '<i> </i>' : `<span class="oh-l" data-c="${c}"><b>${c}</b></span>`)).join('')}</span>`
      return `<section class="oh" aria-labelledby="oh-h"><div class="oh-x">
          <h1 id="oh-h"><span class="sr-only">SCP-106. ${s.h.join(' ')}</span><span class="oh-t is-${L}" aria-hidden="true"><small>SCP-106</small>${line(s.h[0])}${line(s.h[1])}</span></h1>
          <p class="oh-p">${esc(s.lead)}</p><section class="oh-e" hidden></section>
          <div class="oh-r"><span><button type="button" class="oh-d">${s.down}</button></span><span><button type="button" class="oh-c">${s.clean}</button></span></div>
          <p class="oh-s" role="status"></p></div></section>`
    },
    mount: (ctx) => mount(ctx, keep),
    scene: (c, out) => {
      // an old building at night: a transformer far off, paint ticking. The duct is a recording, in mount()
      const nodes: AudioScheduledSourceNode[] = []
      for (const [f, v, d] of [[49, 0.05, 0], [73.6, 0.022, 7], [98.3, 0.01, -5]]) {
        const o = c.createOscillator()
        const g = c.createGain()
        o.type = 'triangle'
        o.frequency.value = f
        o.detune.value = d
        g.gain.value = v
        o.connect(g).connect(out)
        o.start()
        nodes.push(o)
      }
      const t = window.setInterval(() => {
        const p = Math.random() * 1.6 - 0.8
        if (Math.random() < 0.5) note({ f: 1500 + Math.random() * 900, to: 700, dur: 0.05, vol: 0.014, type: 'square', pan: p })
        else note({ f: 128, to: 121, dur: 2.8, vol: 0.018, type: 'triangle', attack: 0.9, pan: p })
      }, 5200)
      return { nodes, end: () => clearInterval(t) }
    },
    file: {
      about: [
        x('He looks like a very old man who has been dead for some time. He is not fast. He climbs walls and hangs from ceilings without effort, and he can go up to three months without moving. That is also a way of hunting.', 'Parece um homem muito velho, morto há algum tempo. Não é rápido. Sobe em paredes, fica pendurado no teto sem esforço e pode passar até três meses sem se mexer. Isso também é um jeito de caçar.'),
        x('A few seconds after he touches something solid, it rusts, rots and cracks, and a black slime is left behind. The damage goes on for six hours and then burns out.', 'Segundos depois do toque dele, qualquer coisa sólida enferruja, apodrece e racha, e sobra uma gosma preta. O estrago continua por seis horas e então se apaga.'),
        x('He goes into a wall and comes out of the ceiling. In between there is a place of halls and rooms where he seems to decide time, space and what people see. He takes people there and plays with them. Radios and recorders still work inside, badly. A few people have been let go, only to be hunted again.', 'Ele entra por uma parede e sai pelo teto. No meio existe um lugar de corredores e salas, onde ele parece mandar no tempo, no espaço e no que as pessoas enxergam. Ele leva gente para lá e brinca com ela. Rádio e gravador ainda funcionam lá dentro, mal. Algumas pessoas foram soltas, só para serem caçadas de novo.'),
      ],
      contain: [
        x('A sealed box of lead-lined steel inside forty more layers, each at least 36 cm from the next, held in the air by magnets.', 'Uma caixa selada de aço forrado de chumbo, dentro de mais quarenta camadas, com pelo menos 36 cm entre elas, suspensa no ar por ímãs.'),
        x('Around it, sixteen round cells full of liquids and crooked surfaces, which confuse him, and lights that come on all at once, which he avoids.', 'Em volta, dezesseis celas redondas cheias de líquidos e superfícies tortas, que o confundem, e luzes que acendem de uma vez, que ele evita.'),
        x('Everyone stays at least 60 metres away. Any rust found within 200 metres has to be reported. When he goes quiet, it is taken as bait.', 'Todos ficam a pelo menos 60 metros. Qualquer ferrugem num raio de 200 metros precisa ser relatada. Quando ele fica quieto, isso é tratado como isca.'),
        x('Whoever he takes is counted as missing or dead, and nobody is sent after them. These are the third set of rules: the first two were dropped because he kept getting out.', 'Quem ele leva é dado como desaparecido ou morto, e ninguém vai buscar. Estas já são as terceiras regras: as duas primeiras foram abandonadas porque ele continuava saindo.'),
      ],
    },
    ours: x('The wall, the letters that fall, the three doors, the bulbs, what the radio says and the ten kinds of corridor are SCPVerse creations, and so is the figure, drawn in code. In the file, sudden light drives him into that place; nobody says what it does inside. Below the wall, the rust you leave burns out in seconds, not hours.', 'A parede, as letras que caem, as três portas, as lâmpadas, o que o rádio diz e os dez tipos de corredor são criação do SCPVerse, e a figura também, desenhada em código. Na ficha, a luz repentina faz ele fugir para esse lugar; ninguém diz o que ela faz lá dentro. Embaixo da parede, a ferrugem que você deixa se apaga em segundos, não em horas.'),
    warn: x('The original describes torture, including of young people. This page leaves that out.', 'O original descreve tortura, inclusive de gente jovem. Esta página deixa isso de fora.'),
  })
}
