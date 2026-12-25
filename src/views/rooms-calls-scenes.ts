// What happens when somebody answers the intercom (rooms-calls.ts). One scene for each SCP; the gesture and the end come
// from its file, and the comment above each one says from which part.
import { note } from '../audio/sound'
import { sfx } from '../audio/samples'
import type { F, Person, Scene } from './rooms-calls'
import { C, E as Ov, P, R, S, T, walker, type Man } from './site-art'
import { beast } from './site-art-deep'
import { dragon } from './site-art-near'

export interface SceneDef { floor: F; run(s: Scene): Promise<void> }
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

const NEI: Man = { coat: '#33416b', hat: 'cap', s: 3 }
const TEO: Man = { coat: '#33549c', hat: 'cap', s: 1, a: 150, b: 8 }
const INES: Man = { coat: '#f3e6cb', open: '#c2412d', s: 4, hr: 1, hair: 'bun', a: 128, b: 12 }
const SUIT = (s: number, hr = 0): Man => ({ coat: '#e0702c', s, hr, hair: s === 1 ? 'bun' : 'short', legs: '#8a3a14' })
const ROSA: Man = { coat: '#33416b', hat: 'cap', s: 2, hr: 0, hair: 'curly' }
const CAIO: Man = { coat: '#6f9a6a', s: 0, hr: 1, hair: 'curly', a: 14, b: 10 }

/** The stain of 106 on a sheet of 60 by 46. */
const STAIN = P('M8 26q-7-12 6-15 3-11 17-8 12-5 18 6 12 5 5 17 2 13-13 12-8 8-17 1-15 2-16-13z', '#5a2f18') + P('M17 25q-4-8 5-9 3-7 11-4 9-1 10 8 6 5-1 11-3 8-11 4-13 3-14-10z', '#2b1409') + S('M18 34v9M28 36v8M40 33v11', '#4a2510', 3)
/** 106 himself: an old man who rots. 64 by 104, feet at 32,100. */
const OLD = `<g transform="translate(32 100)">${Ov(0, 0, 20, 4, '#0c0705', 'opacity=".5"')}${S('M-6 -34L-9 -3M6 -34L8 -3', '#17100c', 9)}${P('M-15 -30Q-20 -66 -6 -74H9Q20 -62 14 -30Q0 -24 -15 -30z', '#1d1410')}${S('M-11 -66Q-22 -46 -17 -24M12 -66Q24 -50 26 -30', '#17100c', 7)}${S('M-17 -24l-3 6M-17 -24l2 7M26 -30l5 5M26 -30l0 7', '#17100c', 2.4)}${C(4, -82, 11, '#241812')}${P('M-6 -80q3 12 12 12 8-2 8-9-10 6-20-3z', '#110b08')}${C(7, -85, 1.7, '#e9e0cc')}${C(1, -85, 1.7, '#e9e0cc')}${S('M-9 -52q8 5 18 1M-8 -44q8 4 17 0', '#2f211a', 2)}</g>`

export const SCENES: Record<string, SceneDef> = {
  // fewer than three do not go in; two keep eye contact until everybody is out; they say it before blinking
  '173': { floor: 'far', async run(s) {
    const r = s.mark('173', 'c-173')
    const y = s.foot()
    const h = s.hall
    const dx = s.wide ? s.door(500) : h.x + h.w * 0.1
    await s.look(h.y + h.h + 60)
    const a = s.person(dx - (s.wide ? 34 : 22), y, SUIT(0))
    const b = s.person(dx - (s.wide ? 4 : 0), y, SUIT(1, 2))
    const xs = s.wide ? [0.58, 0.7, 0.82] : [0.42, 0.65, 0.88]
    const [teo, ines, nei] = [TEO, INES, NEI].map((m, i) => s.person(h.x + h.w * xs[i], y, { ...m, label: s.ui.send[i], d: -1 }))
    teo.el.classList.add('is-yawn')
    ines.el.classList.add('is-sneeze')
    // what gives them away is in the body, again and again, and never at the same time
    let calling = true
    s.also((async () => { for (let i = 0; calling; i++) { const p = i % 2 ? ines : teo; if (!p.el.isConnected || p.x < h.x + h.w * 0.35) { await s.wait(300); continue } p.el.classList.add('is-now'); await s.talk(p.x, y - (s.wide ? 52 : 44), '', { text: i % 2 ? s.ui.sneeze : s.ui.yawn, cls: 'is-tiny', ms: 1500 }); p.el.classList.remove('is-now'); await s.wait(500) } })())
    s.also(s.say('173.pick'))
    let left = [teo, ines, nei]
    for (;;) {
      const el = await s.press(left.map((p) => p.el))
      const p = left.find((q) => q.el === el)!
      sfx('passo-concreto', { vol: 0.25 })
      if (p === nei) break
      const home = p.x
      left = left.filter((q) => q !== p)
      await p.walk(dx + (s.wide ? 40 : 30), 90)
      await s.say(p === teo ? '173.teo' : '173.ines')
      s.also(p.walk(home, 70).then(() => p.leave()))
    }
    calling = false
    for (const p of left.filter((q) => q !== nei)) { (p.el as HTMLButtonElement).disabled = true; s.also(p.walk(h.x + h.w - 8, 70).then(() => p.leave())) }
    await nei.walk(dx + (s.wide ? 28 : 24), 90)
    await s.say('173.nei')
    sfx('porta-pesada', { vol: 0.35 })
    r?.classList.add('is-in-cell')
    for (const p of [b, a, nei]) { s.also(p.walk(dx, 90)); await s.wait(s.calm ? 0 : 260); s.also(p.leave()) }
    await s.wait(400)
    await s.look(s.slot('173').y + 40)
    sfx('vassoura', { vol: 0.3 })
    const c = s.slot('173')
    const top = s.art('173') - 92
    await s.wait(1200)
    await s.talk(c.x + c.w * 0.86, top, '173.blink')
    await s.talk(c.x + c.w * 0.13, top, '173.hold')
    sfx('vassoura', { vol: 0.3 })
    await s.wait(1300)
    r?.classList.add('is-clean')
    r?.classList.remove('is-in-cell')
    sfx('porta-pesada', { vol: 0.4 })
    const out = [SUIT(0), SUIT(1, 2), NEI].map((m) => ({ p: s.person(dx, y, m), m }))
    for (const [i, o] of out.entries()) { o.p.el.classList.add('is-soft'); s.also(o.p.walk(dx + (i + 1) * (s.wide ? 34 : 27), 60)); await s.wait(s.calm ? 100 : 480) }
    await s.say('173.out', { hold: true })
    await s.wait(3400)
    // nobody is looking now, and the statue is not where it was
    sfx('metal', { vol: 0.12, rate: 0.5 })
    r?.style.setProperty('--mv', '-38px')
    await s.wait(1600)
    out.forEach((o, i) => s.also(o.p.walk(s.lift, 70 + i * 6).then(() => o.p.leave())))
    await s.wait(3600)
  } },

  // any corrosion within 200 m means it is near; it goes into a wall and comes out of another; when nobody is there, it goes
  '106': { floor: 'keter', async run(s) {
    const h = s.hall
    const y = s.foot()
    await s.look(h.y + h.h / 2)
    const crew: Man[] = [{ coat: '#2a3a4a', hat: 'cap', s: 1, a: 20 }, { coat: '#e0a13a', hat: 'hood', s: 0, a: 60 }, { coat: '#fdfbf2', open: '#5a8fa8', s: 3, hair: 'bun', a: 40 }, { coat: '#2a3a4a', hat: 'cap', s: 4, hr: 2 }]
    const xs = s.wide ? [0.2, 0.42, 0.62, 0.88] : [0.14, 0.5, 0.86]
    let here = xs.map((k, i) => s.person(h.x + h.w * k, y, { ...crew[i], label: `${s.ui.away}: ${s.ui.person} ${i + 1}`, d: i % 2 ? -1 : 1 }))
    const sw = s.wide ? 60 : 44
    const st = s.draw(STAIN, 0, 0, 60, 46, 'ic-stain')
    st.style.width = `calc(${sw} * var(--u))`
    st.style.height = `calc(${sw * 0.77} * var(--u))`
    let x = h.x + h.w * (s.wide ? 0.31 : 0.32)
    const place = () => { st.style.left = `calc(${(x - sw / 2).toFixed(1)} * var(--u))`; st.style.top = `calc(${h.y + 5} * var(--u))` }
    place()
    sfx('metal', { vol: 0.14, rate: 0.6 })
    s.also(s.say('106.clear'))
    let taught = false
    let grow = 0.55
    const go = (p: Person, fast: boolean) => {
      here = here.filter((q) => q !== p)
      p.el.classList.remove('is-near')
      ;(p.el as HTMLButtonElement).disabled = true
      // away from the stain, whichever way that is
      s.also(p.walk(p.x < x ? s.lift : h.x + h.w - 6, fast ? 150 : 105).then(() => p.leave()))
      sfx('passo-metal', { vol: 0.25 })
    }
    for (const p of here) p.el.addEventListener('click', (e) => { e.stopPropagation(); if (here.includes(p)) go(p, false) })
    const v = s.wide ? 17 : 9
    await s.frames((dt) => {
      if (!here.length) return true
      const t = here.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a))
      here.forEach((p) => p.el.classList.toggle('is-near', p === t))
      const d = t.x - x
      if (s.calm) { x = t.x - Math.sign(d || 1) * sw * 0.9; place(); return }
      x += Math.sign(d) * Math.min(Math.abs(d), v * dt)
      grow = Math.min(1.12, grow + dt * 0.02)
      st.style.scale = String(grow)
      place()
      if (Math.abs(d) < 3) {
        // too late for the shoe, in time for everybody else
        const shoe = s.draw(R(2, 5, 13, 5, '#3a1f12', 2) + R(2, 2, 6, 5, '#5a2f18', 1), t.x - 8, y - 11, 17, 11)
        shoe.classList.add('is-rusty')
        sfx('impacto', { vol: 0.2 })
        go(t, true)
        x += sw * 0.4 * (x < h.x + h.w / 2 ? 1 : -1)
        if (!taught) { taught = true; s.also(s.say('106.shoe')) }
      }
    })
    await s.wait(1300)
    await s.say('106.hush')
    // he comes to look
    const box = s.draw('', x - 26, h.y + 3, 52, h.h - 4, 'ic-him')
    box.innerHTML = `<svg viewBox="0 0 64 104" preserveAspectRatio="xMidYMax meet">${OLD}</svg>`
    sfx('metal', { vol: 0.2, rate: 0.45 })
    box.classList.add('is-up')
    await s.wait(1900)
    box.classList.add('is-left')
    await s.wait(1500)
    box.classList.remove('is-left')
    await s.wait(1300)
    s.also(s.say('106.none'))
    box.classList.remove('is-up')
    box.classList.add('is-down')
    await s.wait(3200)
    const c = s.slot('106')
    await s.look(c.y + c.h / 2)
    s.mark('106', 'c-106')
    sfx('trinco', { vol: 0.3 })
    await s.say('106.end')
  } },

  // two months beside it and a person believes they are a toaster; amnestics and a transfer; an unrelated name on the door
  '426': { floor: 'near', async run(s) {
    const h = s.hall
    const y = s.foot()
    const c = s.slot('426')
    const door = s.wide ? s.door(c.x + c.w / 2) : h.x + h.w * 0.86
    await s.look(h.y + h.h / 2 + 40)
    const ab = s.person(door - 16, y, { coat: '#c9d3da', s: 1, hr: 2, a: 92, b: 92, label: s.ui.walk, d: 1 })
    ab.el.classList.add('is-grab')
    const nilo = s.person(door + (s.wide ? 24 : 20), y, { coat: '#e0702c', s: 1, hr: 3, a: 20, d: -1 })
    s.also(s.say('426.drag'))
    // held by the arm he comes along; let go, he drifts back to the socket
    let hand: number | null = null
    let off = 0
    let want = ab.x
    let far = 0
    let talking = false
    const said: string[] = ['426.a', '426.b', '426.c', '426.d']
    const el = ab.el
    const at = (e: PointerEvent) => (e.clientX - s.host.bld.getBoundingClientRect().left) / s.u
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); hand = e.pointerId; off = ab.x - at(e); want = ab.x; el.classList.add('is-held') })
    el.addEventListener('pointermove', (e) => { if (hand === e.pointerId) want = at(e) + off })
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) el.addEventListener(n, () => { hand = null; el.classList.remove('is-held') })
    let key = 0
    el.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); key = 1.1; want = ab.x + d * 46 } })
    const lift = s.lift
    await s.frames((dt) => {
      key = Math.max(0, key - dt)
      const old = ab.x
      const held = hand !== null || key > 0
      const to = held ? clamp(want, lift, door + 30) : door - 16
      // his feet follow the hand, and he drags them a little
      const v = held ? 900 : s.calm ? 0 : 20
      ab.put(ab.x + Math.sign(to - ab.x) * Math.min(Math.abs(to - ab.x), v * dt))
      const m = Math.abs(ab.x - old) > 0.05
      el.classList.toggle('is-walk', m && !s.calm)
      if (m) ab.face(ab.x > old ? 1 : -1)
      const gone = 1 - (ab.x - lift) / (door - 16 - lift)
      if (gone > far + 0.21 && said.length && !talking) {
        far = gone
        talking = true
        s.also(s.talk(() => ab.x, y - (s.wide ? 54 : 46), said.shift()!, { through: 'dry' }).then(() => (talking = false)))
      }
      return ab.x < lift + (s.wide ? 34 : 26)
    })
    el.classList.remove('is-held', 'is-grab')
    ;(el as HTMLButtonElement).disabled = true
    s.host.car.busy = true
    s.carTo(h.y + h.h)
    sfx('elevador-porta', { vol: 0.3 })
    await ab.walk(lift, 60)
    await ab.leave()
    sfx('elevador-sino', { vol: 0.2 })
    s.also(s.say('426.bye'))
    await s.ride(h.y + h.h, s.hallOf('ops').y + s.hallOf('ops').h, s.wide ? 170 : 420)
    await s.wait(1600)
    s.host.car.busy = false
    // the plate of the room itself
    const r = s.mark('426', 'c-426')
    const b = r?.querySelector<HTMLElement>('.rm-n b')
    nilo.face(-1)
    await nilo.walk(door, 40)
    if (b && r) {
      const was = b.textContent
      const name = r.getAttribute('aria-label')
      await s.look(c.y + c.h / 2 - 40)
      r.setAttribute('aria-label', was ?? '')
      r.classList.add('is-turn')
      sfx('trinco', { vol: 0.35 })
      await s.wait(s.calm ? 0 : 260)
      b.textContent = s.ui.brooms
      r.classList.remove('is-turn')
      s.after(() => { b.textContent = was; if (name) r.setAttribute('aria-label', name); else r.removeAttribute('aria-label') })
    }
    await s.say('426.end')
    s.also(nilo.walk(lift, 50).then(() => nilo.leave()))
    await s.wait(1200)
  } },

  // they fly out together and play with whoever is there; when the box smokes again they go back and vanish past its rim
  '1762': { floor: 'near', async run(s) {
    const r = s.mark('1762', 'c-1762')
    const c = s.slot('1762')
    const bx = c.x + c.w * 0.4
    const by = s.art('1762') - 9 - 34
    const k = s.wide ? 1 : 0.62
    await s.look(c.y + c.h * 0.5 - 90 * k)
    const cols = ['#e2543f', '#ffcf5a', '#7fd6a8', '#fdf6e4', '#8f9ad0']
    let lx = bx - 250 * k
    let ly = by - 200 * (s.wide ? 1 : 0.8)
    const size = s.wide ? 46 : 34
    const fl = cols.map((col, i) => {
      const el = s.draw(`<g transform="translate(23 20)"><g class="ic-flap">${dragon(col)}</g></g>`, 0, 0, 46, 40, 'ic-dr')
      el.style.width = `calc(${size} * var(--u))`
      el.style.height = `calc(${size * 0.87} * var(--u))`
      el.style.setProperty('--l', `-${i * 0.17}s`)
      return { el, x: lx + [-150, 90, 200, -60, 320][i] * k, y: ly + [60, -40, 90, 130, 10][i] * k, vx: 0, vy: 0, a: i * 1.3, home: { x: lx + [-150, 90, 200, -60, 320][i] * k, y: ly + [60, -40, 90, 130, 10][i] * k }, in: 0 }
    })
    const sheet = s.spot(lx - 17, ly - 17, 34, 34, s.ui.sheet, 'ic-sheet is-grab')
    sheet.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${P('M5 9L33 4L36 32L8 36z', '#d4627a')}${P('M33 4L36 32L22 20z', '#b84a63')}${S('M5 9L22 20L8 36', '#b84a63', 1.5)}</svg>`
    const move = () => { sheet.style.left = `calc(${lx.toFixed(1)} * var(--u))`; sheet.style.top = `calc(${ly.toFixed(1)} * var(--u))` }
    let hand: number | null = null
    let ox = 0
    let oy = 0
    let used = false
    const at = (e: PointerEvent) => { const b = s.host.bld.getBoundingClientRect(); return [(e.clientX - b.left) / s.u, (e.clientY - b.top) / s.u] }
    const lim = () => { lx = clamp(lx, 20, s.plan.W - 20); ly = clamp(ly, c.y - 620, c.y + c.h + 60); move() }
    sheet.addEventListener('pointerdown', (e) => { e.preventDefault(); sheet.setPointerCapture(e.pointerId); hand = e.pointerId; const [x, y] = at(e); ox = lx - x; oy = ly - y; used = true; sheet.classList.add('is-held'); sfx('papel', { vol: 0.2 }) })
    sheet.addEventListener('pointermove', (e) => { if (hand !== e.pointerId) return; const [x, y] = at(e); lx = x + ox; ly = y + oy; lim() })
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) sheet.addEventListener(n, () => { hand = null; sheet.classList.remove('is-held') })
    sheet.addEventListener('keydown', (e) => { const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] } as Record<string, number[]>)[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); used = true; lx += d[0] * 26 * k; ly += d[1] * 26 * k; lim() })
    s.also(s.say('1762.lead'))
    const puff = s.inside('1762', (w, h) => [0, 1, 2, 3].map((i) => `<g transform="translate(${w * 0.4 - 12 + i * 8} ${h - 44})"><g class="a-puff" style="--l:-${i}s">${C(0, 0, 10, '#1a161f', 'opacity=".6"')}</g></g>`).join(''))
    let time = 0
    let n = 0
    let told = false
    const near = 78 * (s.wide ? 1 : 0.8)
    const top = s.wide ? 230 : 150
    await s.frames((dt) => {
      time += dt
      const open = Math.hypot(lx - bx, ly - by) < near
      for (const [i, d] of fl.entries()) {
        if (d.in === 2) continue
        const goal = d.in ? { x: bx, y: by } : used ? { x: lx + Math.cos(time * 2.1 + d.a * 2) * 40 * k, y: ly - 12 * k + Math.sin(time * 2.7 + d.a * 3) * 26 * k } : { x: d.home.x + Math.cos(time * 0.9 + d.a) * 60 * k, y: d.home.y + Math.sin(time * 1.4 + d.a * 2) * 26 * k }
        if (s.calm) { if (used && open) { d.in = 1 } d.x = goal.x; d.y = goal.y } else {
          // each one is a little late in its own way
          const lag = 3.4 - i * 0.35
          d.vx += ((goal.x - d.x) * lag - d.vx) * Math.min(1, dt * 5)
          d.vy += ((goal.y - d.y) * lag - d.vy) * Math.min(1, dt * 5)
          const v = Math.hypot(d.vx, d.vy)
          if (v > top) { d.vx *= top / v; d.vy *= top / v }
          d.x += d.vx * dt
          d.y += d.vy * dt
        }
        if (!d.in && used && open && Math.hypot(d.x - bx, d.y - by) < near) { d.in = 1; sfx('asas-papel', { vol: 0.25 }) }
        const left = Math.hypot(d.x - bx, d.y - by)
        if (d.in === 1 && left < (s.calm ? 1e9 : 9)) {
          d.in = 2
          d.el.classList.add('is-home')
          note({ f: 520 + n * 90, dur: 0.3, vol: 0.03 })
          if (++n === 2 && !told) { told = true; s.also(s.say('1762.some')) }
        }
        const z = d.in ? clamp(left / 60, 0.25, 1) : 1
        d.el.style.left = `calc(${(d.x - size / 2).toFixed(1)} * var(--u))`
        d.el.style.top = `calc(${(d.y - size * 0.43).toFixed(1)} * var(--u))`
        d.el.style.transform = `scale(${(d.vx > 4 ? -z : z).toFixed(2)}, ${z.toFixed(2)}) rotate(${clamp(d.vy * 0.07, -18, 18).toFixed(1)}deg)`
      }
      return n === 5
    })
    sheet.classList.add('is-home')
    sheet.disabled = true
    await s.wait(700)
    r?.classList.add('is-shut')
    puff?.classList.add('is-home')
    s.inside('1762', (w, h) => { const x = w * 0.4; const f = h - 9; return P(`M${x - 27} ${f - 32}h54l-6-8h-42z`, '#cdd5d9') + S(`M${x - 27} ${f - 32}h54`, '#838d94', 2) + `<g transform="translate(${x - 8} ${f - 47}) rotate(-6)">${R(0, 0, 19, 13, '#fdf6e4')}${S('M3 4h12M3 7.500h9', '#8a5a2b', 1.300)}</g>` })
    sfx('papel-grande', { vol: 0.35 })
    await s.say('1762.all')
    await s.talk(bx, by - 26, '1762.note', { through: 'dry', cls: 'is-note' })
  } },

  // people inside see an exit and then it is gone, because exits have no fixed place. Whoever leaves is debriefed and made to forget
  '3008': { floor: 'far', async run(s) {
    s.mark('3008', 'c-3008')
    const c = s.slot('3008')
    const fy = s.art('3008') - 7
    await s.look(c.y + c.h / 2)
    const w = c.w
    const size = s.wide ? 38 : 35
    const caio = s.person(c.x + w * 0.4, fy, { ...CAIO, size, d: -1 })
    const doorAt = (d: -1 | 1) => c.x + w * (d < 0 ? 0.075 : 0.925)
    const doorSvg = (d: -1 | 1) => s.inside('3008', (rw, rh) => { const x = rw * (d < 0 ? 0.075 : 0.925); const f = rh - 9; return `<g class="ic-exit">${P(`M${x - 16} ${f}L${x - 44} ${rh}h88L${x + 16} ${f}z`, '#fff6cf', '', 0, 'opacity=".7"')}${R(x - 21, f - 76, 42, 77, '#5f6a70')}${R(x - 17, f - 72, 34, 73, '#fffdf0')}${P(`M${x - 17} ${f - 26}q9-7 17-2t17-1V${f + 1}h-34z`, '#a9d3a0')}${C(x + 7, f - 56, 5, '#ffe27a')}</g>` })
    let dir: -1 | 1 = -1
    const sign = s.spot(c.x + w * 0.43 - 48, c.y + 4, 96, 38, s.ui.sign, 'ic-sign')
    const arrow = () => s.room('3008')?.classList.toggle('is-flip', dir > 0)
    arrow()
    const turn = () => { dir = dir < 0 ? 1 : -1; arrow(); sfx('metal', { vol: 0.12, rate: 1.7 }) }
    sign.addEventListener('click', (e) => { e.stopPropagation(); turn() })
    sign.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d && d !== dir) { e.preventDefault(); turn() } })
    s.after(() => s.room('3008')?.classList.remove('is-flip'))
    s.also(s.say('3008.sign'))
    let side: -1 | 1 = 1
    let ex = doorSvg(side)
    let born = 0
    let round = 0
    let gap = 0
    const life = 7
    const v = w * 0.21
    note({ f: 660, dur: 0.6, vol: 0.02 })
    await s.frames((dt) => {
      // he goes where the sign says and stops at the shelves
      const to = c.x + w * (dir < 0 ? 0.11 : 0.89)
      const left = Math.abs(to - caio.x)
      const m = left > 1
      if (m) { caio.put(caio.x + Math.sign(to - caio.x) * Math.min(left, (s.calm ? 1e4 : v) * dt)); caio.face(to > caio.x ? 1 : -1) }
      caio.el.classList.toggle('is-walk', m && !s.calm)
      if (gap > 0) {
        gap -= dt
        if (gap <= 0) {
          // always on the other side of the shop
          side = caio.x > c.x + w / 2 ? -1 : 1
          ex = doorSvg(side)
          born = 0
          note({ f: 660, dur: 0.6, vol: 0.02 })
        }
        return
      }
      born += dt
      const reach = Math.abs(caio.x - doorAt(side)) < w * 0.05
      // it wavers before it goes, so nobody is taken by surprise
      ex?.classList.toggle('is-weak', born > life - 2.4 && round > 0 && !s.calm)
      if (reach && round > 0) return true
      if ((round === 0 && Math.abs(caio.x - doorAt(side)) < w * 0.13) || (round > 0 && born > life && !s.calm)) {
        ex?.classList.add('is-home')
        sfx('metal', { vol: 0.15, rate: 0.8 })
        if (!round) s.also(s.say('3008.gone'))
        round++
        gap = 1.6
      }
    })
    sign.disabled = true
    sfx('porta-madeira', { vol: 0.35 })
    await caio.leave()
    ex?.classList.add('is-home')
    // out in the hall, and then up
    const h = s.hall
    const y = s.foot()
    await s.look(h.y + h.h / 2)
    const dx = s.wide ? s.door(c.x + w * 0.6) : h.x + h.w * 0.7
    const out = s.person(dx, y, { ...CAIO, d: -1 })
    out.el.classList.add('is-soft')
    await s.talk(dx, y - (s.wide ? 54 : 46), '3008.out')
    await s.say('3008.first')
    s.host.car.busy = true
    s.carTo(h.y + h.h)
    await out.walk(s.lift, 130)
    await out.leave()
    sfx('elevador-porta', { vol: 0.25 })
    const you = s.host.car.you.innerHTML
    s.host.car.you.innerHTML = walker(CAIO)
    s.after(() => (s.host.car.you.innerHTML = you))
    const ops = s.hallOf('ops')
    await s.ride(h.y + h.h, ops.y + ops.h, s.wide ? 330 : 560, { follow: true })
    s.host.car.you.innerHTML = you
    sfx('elevador-sino', { vol: 0.2 })
    const last = s.person(s.lift, s.foot('ops'), { ...CAIO, d: 1 })
    await s.look(s.plan.ground - 110)
    await last.walk(ops.x + ops.w * (s.wide ? 0.985 : 0.94), s.wide ? 230 : 90)
    await last.leave()
    const gx = s.wide ? 1148 : 288
    const sky = s.person(gx, s.plan.ground + 3, { ...CAIO, a: 146, b: 8, d: 1 })
    sky.el.classList.add('is-soft', 'is-sky')
    await s.wait(1500)
    await s.talk(gx, s.plan.ground - (s.wide ? 50 : 42), '3008.sky')
    await s.say('3008.end')
    s.host.car.busy = false
  } },

  // intense aversion to bright light: a hall lamp keeps them in the dark cell. They speak with the voices of those they took
  '939': { floor: 'keter', async run(s) {
    const h = s.hall
    const y = s.foot()
    await s.look(h.y + h.h / 2)
    // on the wide plan these are the lamps the hall already has; on a phone it only has two, so they are covered
    const N = s.wide ? Math.max(4, Math.round(h.w / 200)) : 4
    const x0 = h.x
    if (!s.wide) for (const k of [0.25, 0.75]) s.draw(R(0, 0, 40, 6, '#6f6470'), x0 + h.w * k - 20, h.y + 4, 40, 6)
    const sw = (h.x + h.w - x0) / N
    const door = x0 + (s.wide ? 34 : 16)
    const dw = s.wide ? 30 : 24
    const steel = s.draw(`<g>${R(0, 0, 30, 46, '#4f5a63', 2)}${R(3, 3, 24, 43, '#0a0506')}<g class="ic-leaf">${R(3, 3, 24, 43, '#8d99a3')}${R(3, 3, 5, 43, '#aebac3')}${T(16, 20, '939', 10, '#1d1512')}${C(22, 27, 1.8, '#c2281a')}</g></g>`, door - dw / 2, y - (s.wide ? 46 : 39), 30, 46, 'ic-steel')
    steel.style.width = `calc(${dw} * var(--u))`
    steel.style.height = `calc(${s.wide ? 46 : 39} * var(--u))`
    type Lamp = { b: HTMLButtonElement; dark: HTMLElement; st: 'on' | 'weak' | 'off'; t: number }
    const lamps: Lamp[] = Array.from({ length: N }, (_, i) => {
      const dark = s.draw(R(0, 0, Math.ceil(sw), h.h, '#07060c'), x0 + i * sw, h.y, Math.ceil(sw), h.h, 'ic-dark')
      const b = s.spot(x0 + (i + 0.5) * sw - 22, h.y, 44, 14, `${s.ui.lamp} ${i + 1}`, 'ic-lamp')
      b.innerHTML = '<i></i>'
      return { b, dark, st: 'on', t: 4 + i }
    })
    const set = (l: Lamp, st: Lamp['st'], t = 0) => { l.st = st; l.t = t; l.b.classList.toggle('is-weak', st === 'weak'); l.b.classList.toggle('is-off', st === 'off'); l.dark.classList.toggle('is-weak', st === 'weak'); l.dark.classList.toggle('is-off', st === 'off') }
    for (const l of lamps) l.b.addEventListener('click', (e) => { e.stopPropagation(); if (l.st === 'on') return; set(l, 'on', 5.5); note({ f: 118, dur: 0.5, vol: 0.05, type: 'sawtooth' }); sfx('botao', { vol: 0.3 }) })
    set(lamps[0], 'off', 99)
    set(lamps[1], 'off', 99)
    const bs = s.wide ? 1 : 0.8
    const be = s.draw(`<g transform="translate(48 46)">${beast(0.92)}</g>`, 0, 0, 104, 52, 'ic-beast')
    be.style.width = `calc(${74 * bs} * var(--u))`
    be.style.height = `calc(${37 * bs} * var(--u))`
    let bx = x0 + sw * 1.35
    const rosa = s.person(h.x + h.w - 14, y, { ...ROSA, a: 58, d: -1 })
    s.also((async () => { await s.say('939.lamps'); await s.talk(() => bx, y - 44, '939.call', { through: 'far' }); await s.say('939.years'); await s.wait(2600); await s.talk(() => bx, y - 44, '939.lost', { through: 'far' }) })())
    const seg = (x: number) => clamp(Math.floor((x - x0) / sw), 0, N - 1)
    let next = 4
    let turn = 0
    await s.frames((dt) => {
      // ---- the lamps
      for (const l of lamps) {
        l.t -= dt
        if (l.st === 'weak' && l.t < 0 && !s.calm) { set(l, 'off', 99); note({ f: 90, to: 50, dur: 0.25, vol: 0.05, type: 'sawtooth' }) }
      }
      next -= dt
      const bad = lamps.filter((l) => l.st !== 'on').length
      if (!s.calm && next < 0 && bad < 2) {
        const r = seg(rosa.x)
        // the ones between them fail first
        const order = [Math.max(0, r - 1), 0, r, 1, 2, 3].map((k) => Math.min(k, N - 1))
        const i = order.slice(turn++ % 3).find((k) => lamps[k].st === 'on' && lamps[k].t < 0)
        if (i !== undefined) set(lamps[i], 'weak', 1.9)
        next = 1.5
      }
      // ---- it goes as far as the dark goes
      const here = lamps[seg(bx)].st !== 'off'
      const ahead = lamps[Math.min(N - 1, seg(bx + 26 * bs))].st === 'off'
      const old = bx
      if (here) bx = Math.max(door, bx - (s.calm ? 900 : 120 * bs) * dt)
      else if (ahead && !s.calm && bx + 60 < rosa.x) bx += 16 * bs * dt
      const inside = bx <= door + 1
      be.style.left = `calc(${(bx - 37 * bs).toFixed(1)} * var(--u))`
      be.style.top = `calc(${(y - 36 * bs).toFixed(1)} * var(--u))`
      be.classList.toggle('is-in', inside)
      be.classList.toggle('is-back', bx < old - 0.01)
      // ---- Rosa walks only where there is light and never close to it
      const r0 = rosa.x
      const lit = (x: number) => lamps[seg(x)].st !== 'off'
      const v = (s.wide ? 46 : 21) * (s.calm ? 8 : 1)
      if (!lit(rosa.x) && rosa.x < h.x + h.w - 14) rosa.put(rosa.x + v * 0.8 * dt)
      else if (lit(rosa.x) && lit(rosa.x - 16) && (inside || rosa.x - bx > 110 * bs)) rosa.put(rosa.x - v * dt)
      const m = Math.abs(rosa.x - r0) > 0.01
      rosa.el.classList.toggle('is-walk', m && !s.calm)
      if (m) rosa.face(rosa.x > r0 ? 1 : -1)
      return inside && rosa.x < door + dw * 0.95
    })
    rosa.el.classList.remove('is-walk')
    rosa.face(-1)
    steel.classList.add('is-shut')
    be.remove()
    lamps.forEach((l) => { set(l, 'on', 99); l.b.disabled = true })
    sfx('porta-pesada', { vol: 0.55 })
    await s.wait(700)
    await s.say('939.end')
    lamps.forEach((l) => { l.b.remove(); l.dark.remove() })
    s.also(rosa.walk(h.x + h.w - 20, 60).then(() => rosa.leave()))
    await s.wait(1500)
  } },

  // acting course for all staff, it cannot tell a real scream from a bad one, and laughing at it is an offence
  '2006': { floor: 'keter', async run(s) {
    const r = s.mark('2006', 'c-2006')
    const c = s.slot('2006')
    await s.look(c.y + c.h / 2)
    const top = c.y + 34
    const cx = c.x + c.w * 0.44
    const btn = s.plate.btn
    await s.say('2006.how')
    s.plate.button(s.ui.hold)
    let down = 0
    const on = (e: Event) => { if (e instanceof KeyboardEvent && (e.repeat || (e.key !== ' ' && e.key !== 'Enter'))) return; if (e.type === 'pointerdown') btn.setPointerCapture((e as PointerEvent).pointerId); e.preventDefault(); if (!down) down = performance.now() }
    let held = 0
    const off = (e: Event) => { if (e instanceof KeyboardEvent && e.key !== ' ' && e.key !== 'Enter') return; if (down) held = performance.now() - down; down = 0 }
    const evs: [string, (e: Event) => void][] = [['pointerdown', on], ['keydown', on], ['pointerup', off], ['pointercancel', off], ['lostpointercapture', off], ['keyup', off], ['blur', off], ['contextmenu', (e) => e.preventDefault()]]
    evs.forEach(([n, f]) => btn.addEventListener(n, f))
    s.after(() => evs.forEach(([n, f]) => btn.removeEventListener(n, f)))
    let good = 0
    let tries = 0
    while (good < 2) {
      r?.classList.add('is-jump')
      sfx('impacto', { vol: 0.2 })
      s.also(s.talk(cx, top, '', { text: s.L === 'en' ? 'Tremble, human! I am the great Ro-Man!' : 'Trema, humano! Eu sou o grande Ro-Man!', voice: '2006.roman', through: 'far', ms: 2600 }))
      // the scream grows with the hand that holds it
      const a = document.createElement('b')
      a.className = 'ic-aah'
      a.setAttribute('aria-hidden', 'true')
      a.style.cssText = `left:calc(${c.x + c.w / 2} * var(--u));top:calc(${c.y + c.h * 0.42} * var(--u))`
      s.layer.append(a)
      held = 0
      let beat = 0
      let idle = 0
      await s.frames((dt) => {
        if (down) {
          idle = 0
          const t = (performance.now() - down) / 1000
          r?.classList.add('is-scream')
          a.textContent = `${'A'.repeat(2 + Math.floor(Math.min(4.4, t) * 3))}!`
          a.style.setProperty('--z', String(Math.min(1.6, 0.6 + t * 0.32)))
          if ((beat -= dt) < 0) { beat = 0.13; note({ f: 380 + Math.min(4, t) * 70 + Math.random() * 40, dur: 0.17, vol: 0.022, type: 'sawtooth' }) }
          if (t > 5) { held = 5000; down = 0; return true }
        } else if (!held) idle += dt
        return !!held || idle > 9
      })
      tries++
      a.classList.add('is-home')
      window.setTimeout(() => a.remove(), 400)
      const q = s.wide ? top : top + 4
      if (held > 1500 && held < 4600) {
        good++
        await s.talk(cx, q, '', { voice: '2006.good-0', through: 'far', text: s.L === 'en' ? 'Ha ha! It is only me, doc! I got you, right?' : 'Ha ha! Sou só eu, doc! Peguei você, hein?', ms: 2600 })
      } else if (held >= 4600) {
        good++
        await s.talk(cx, q, '', { voice: '2006.bad-long', through: 'far', text: s.L === 'en' ? 'Whoa, still going? That good? Which part was it? No, tell me, this is important.' : 'Opa, ainda? Foi tão bom assim? Que parte foi? Não, me conta, isso é importante.', ms: 4300 })
      } else if (held) {
        await s.talk(cx, q, '', { voice: '2006.bad-short', through: 'far', text: s.L === 'en' ? 'Ha! You lost your voice! It was so good that the scream got stuck!' : 'Ha! Perdeu a voz! Foi tão bom que o grito entalou!', ms: 2600 })
        if (tries < 3) await s.say('2006.short')
        else good++
      } else await s.talk(cx, q, '', { voice: '2006.bad-none', through: 'far', text: s.L === 'en' ? '…Doc? I jumped. You are supposed to do the thing.' : '…Doc? Eu pulei. Agora é a sua parte.', ms: 2600 })
      r?.classList.remove('is-jump', 'is-scream')
      if (good < 2 && held > 1500) await s.say('2006.again')
      else if (good < 2) await s.wait(500)
    }
    s.plate.button(null)
    // he thanks the audience and turns around
    r?.classList.add('is-bow')
    await s.wait(1700)
    r?.classList.remove('is-bow')
    r?.classList.add('is-away')
    await s.say('2006.end')
    r?.classList.add('is-laugh')
    await s.wait(2600)
  } },

  // only seen in dreams, only by staff; what he foretells happens; every word of his is reported
  '990': { floor: 'ops', async run(s) {
    const car = s.host.car
    const ops = s.hallOf('ops')
    const y0 = ops.y + ops.h
    const teams = s.hallOf('teams')
    const near = s.hallOf('near')
    const mid = (teams.y + teams.h + near.y + near.h) / 2
    const files = s.hallOf('files')
    await s.look(ops.y + ops.h / 2)
    const teo = s.person(ops.x + ops.w * (s.wide ? 0.4 : 0.8), s.foot(), { ...TEO, a: 40, d: -1 })
    car.busy = true
    s.carTo(y0)
    await s.say('990.dream')
    const two: Man[] = [{ coat: '#fdfbf2', open: '#c2603a', s: 0, hair: 'curly' }, { coat: '#1f6d68', s: 4, hr: 1, hair: 'bob' }]
    const ps = two.map((m, i) => s.person(ops.x + ops.w * (s.wide ? 0.2 + i * 0.045 : 0.3 + i * 0.16), s.foot(), { ...m, d: -1 }))
    await Promise.all(ps.map((p) => p.walk(s.lift, s.wide ? 80 : 60).then(() => p.leave())))
    const you = car.you.innerHTML
    car.you.classList.add('is-two')
    car.you.innerHTML = two.map((m) => walker(m)).join('')
    s.after(() => { car.you.innerHTML = you; car.you.classList.remove('is-two') })
    sfx('elevador-porta', { vol: 0.3 })
    s.also(s.say('990.now'))
    // the buttons of the lift are the ones on the wall of this page
    const btns = [...s.host.main.querySelectorAll<HTMLButtonElement>('.btns [data-go]')]
    let stop: { f: F; y: number } | null = null
    let yy = y0
    const press = (e: Event) => {
      const b = (e.target as Element).closest<HTMLElement>('[data-go]')
      if (!b) return
      e.stopPropagation()
      e.preventDefault()
      const f = b.dataset.go as F
      const h = f === 'files' ? files : f === 'teams' ? teams : null
      if (!h || h.y + h.h < yy - 6) { note({ f: 160, dur: 0.18, vol: 0.05, type: 'square' }); return }
      sfx('botao', { vol: 0.4 })
      btns.forEach((q) => q.classList.toggle('is-ring', q === b))
      stop = { f, y: h.y + h.h }
    }
    const box = s.host.main.querySelector('.btns')!
    box.addEventListener('click', press, true)
    btns.filter((b) => b.dataset.go === 'files' || b.dataset.go === 'teams').forEach((b) => b.classList.add('is-want'))
    s.after(() => { box.removeEventListener('click', press, true); btns.forEach((b) => b.classList.remove('is-ring', 'is-want')) })
    const speed = (teams.y + teams.h - y0) / 9.5
    let slow = 0
    if (s.calm) await s.frames((dt) => !!stop || (slow += dt) > 20)
    else yy = await s.ride(y0, mid, speed, { follow: true, each: (y) => { yy = y; return !!stop && y >= stop.y - 1 } })
    const jam = async (from: number) => {
      sfx('impacto', { vol: 0.35 })
      car.el.classList.add('is-out', 'is-jolt')
      await s.wait(500)
      car.el.classList.remove('is-jolt')
      return from
    }
    box.removeEventListener('click', press, true)
    btns.forEach((b) => b.classList.remove('is-want'))
    teo.remove()
    const hit = stop as { f: F; y: number } | null
    if (hit) {
      s.carTo(hit.y)
      sfx('elevador-sino', { vol: 0.25 })
      car.you.innerHTML = ''
      const out = two.map((m) => s.person(s.lift, s.foot(hit.f), { ...m, d: 1 }))
      const h = s.hallOf(hit.f)
      out.forEach((p, i) => s.also(p.walk(h.x + h.w * (s.wide ? 0.62 - i * 0.05 : 0.6 - i * 0.2), s.wide ? 190 : 80).then(() => p.face(-1))))
      await s.say('990.off')
      await s.ride(hit.y, mid, speed * 1.5, { follow: true })
      await jam(mid)
      await s.say('990.right')
      out.forEach((p) => s.also(p.leave()))
    } else {
      s.carTo(mid)
      await jam(mid)
      await s.say('990.late')
      car.el.classList.remove('is-out')
      for (let i = 1; i <= 5; i++) { sfx('corrente', { vol: 0.25 }); await s.ride(mid + ((near.y + near.h - mid) * (i - 1)) / 5, mid + ((near.y + near.h - mid) * i) / 5, 60) ; await s.wait(260) }
      sfx('elevador-sino', { vol: 0.25 })
      car.you.innerHTML = ''
      const out = two.map((m) => s.person(s.lift, s.foot('near'), { ...m, d: 1 }))
      out.forEach((p, i) => s.also(p.walk(near.x + near.w * (s.wide ? 0.3 - i * 0.05 : 0.6 - i * 0.2), 60).then(() => p.leave())))
    }
    await s.say('990.end')
  } },
}
