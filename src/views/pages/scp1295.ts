// SCP-1295: one shift at Meg's, from nine to six, behind the counter. The visitor pours the coffee and hears the table.
// Three times something silly keeps one of the four outside, and the room around them changes: nobody says which of them
// does what, or what they are. The remedy is to count the table and clear the way. Nothing is lost and nothing explained.
import './scp1295.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere } from '../../ui/here'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { car, COINS, crate, DOOR, dome, DRIVER, LADY, mug, MUG, MUGX, OUTSIDE, pot, radio, ROOM, SEAT, SIT, slice, SPOUT, STAND, toaster, warmer } from './scp1295-art'
import { COIN, NAME, SAY, SEE, T, type Man } from './scp1295-lines'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const MEN: Man[] = ['w', 'f', 'p', 'd']
const LINE = 0.82
/** The shift so far, so that a change of language finds the same hour. */
interface Keep { act: number; full: Record<Man, number>; served: Man[]; spilt: number; pies: number; slow: boolean; again: boolean; music: boolean; coin: Man | '' }
const start = (): Keep => ({ act: 0, full: { w: 0, f: 0, p: 0, d: 0 }, served: [], spilt: 0, pies: 0, slow: false, again: getNote('1295.days', 0) > 0, music: true, coin: '' })
const q = new URLSearchParams(location.search)
const clockNow = () => {
  const d = new Date()
  return q.get('hour') ? { h: Number(q.get('hour')) % 24, m: 0 } : { h: d.getHours(), m: d.getMinutes() }
}

function mount(ctx: PageCtx, K: Keep) {
  const { main, L, reduced, later } = ctx
  const $ = <E extends Element = HTMLElement>(s: string) => main.querySelector<E>(s)!
  const stage = $('.dn')
  const svg = $<SVGSVGElement>('.dn-svg')
  const sayEl = $('.dn-say')
  const earEl = $('.dn-ear')
  const seeEl = $('.dn-see')
  const on = (c: string, v = true) => stage.classList.toggle(c, v)
  let ended = false
  let pace = 1
  const zero = reduced ? 0 : 1
  const wait = (ms: number) => new Promise<void>((r) => later(ms * pace, r))
  const stuckFor = Number(q.get('stuck')) || 0

  // ------------------------------------------------ where everything goes on this screen
  let S = 1
  let W = 1
  let H = 1
  const row = { x: 0, y: 0, k: 1 }
  const kit = { k: 1, base: 0, edge: 0, front: 0 }
  const home = { x: 0, y: 0 }
  const place = (sel: string, a: number, b: number, k: number) => $<SVGGElement>(sel).setAttribute('transform', `translate(${a.toFixed(1)} ${b.toFixed(1)}) scale(${k.toFixed(3)})`)
  const size = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    if (!W || !H) return
    const wide = W / H > 1.2
    const low = H < 560
    const top = low ? 154 : wide ? 176 : 190
    const foot = low ? 64 : wide ? 88 : 96
    const need = wide ? 509 : 698
    S = Math.min(W / (wide ? 1560 : 850), (H - top - foot) / need)
    const spare = Math.max(0, H - top - foot - need * S) / S
    const cx = W / S / 2
    row.k = wide ? 1.25 : 1
    const kb = wide ? 1.12 : 1.08 + Math.min(0.3, (spare / 304) * 0.35)
    const more = wide ? 0 : (kb - 1.08) * 304
    const head = top / S + (spare - more) * (wide ? 0.62 : 0.4)
    row.x = cx - 413 * row.k
    row.y = head - 206 * row.k
    kit.edge = row.y + 442 * row.k + (wide ? 118 : 304 * kb + 14)
    kit.front = kit.edge + (wide ? 96 : 120)
    kit.base = kit.edge + (wide ? 74 : 92)
    kit.k = wide ? 1.05 : 1.12
    svg.setAttribute('viewBox', `0 0 ${(W / S).toFixed(1)} ${(H / S).toFixed(1)}`)
    place('.r-room', row.x, row.y, row.k)
    place('.r-a', cx - (wide ? 640 : 212), kit.edge, kb)
    place('.r-b', cx + (wide ? 640 : 214), kit.edge, kb)
    const at = wide ? [-312, -106, 98, 330] : [-300, -106, 66, 286]
    place('.i-dome', cx + at[0], kit.base, kit.k)
    place('.i-toast', cx + at[1], kit.base, kit.k)
    place('.i-radio', cx + at[2], kit.base, kit.k * 0.92)
    place('.i-warm', cx + at[3], kit.base, kit.k)
    home.x = cx + at[3]
    home.y = kit.base - 10
    $('.dn-top').setAttribute('transform', `translate(0 ${kit.edge.toFixed(1)})`)
    $('.c-top').setAttribute('height', String(kit.front - kit.edge + 1))
    $('.c-front').setAttribute('transform', `translate(0 ${(kit.front - kit.edge).toFixed(1)})`)
    stage.style.setProperty('--panel', `${Math.max(0, H - kit.front * S - 24 * S).toFixed(0)}px`)
    stage.style.setProperty('--desk', `${(kit.front * S + 24 * S).toFixed(0)}px`)
    stage.style.setProperty('--tbl', `${((row.x + 184 * row.k) * S).toFixed(0)}px`)
    stage.classList.toggle('is-tall', !wide)
    stage.classList.toggle('is-low', low)
    const w = W / H < 1 ? 830 : Math.max(1240, (1000 * W) / H)
    const h = (w * H) / W
    $('.ot').setAttribute('viewBox', `${800 - w / 2} ${W / H < 1 ? 224 - h * 0.25 : (1000 - h) / 2 - 20} ${w} ${h}`)
    if (!held) (pt.x = home.x), (pt.y = home.y)
    pour()
    balloon()
    lean()
  }
  /** From the wall's own measures to the drawing's. */
  const u = (a: number, b: number) => ({ x: row.x + a * row.k, y: row.y + b * row.k })
  /** From the window to the drawing's. */
  const here = (e: PointerEvent) => {
    const r = stage.getBoundingClientRect()
    return { x: (e.clientX - r.left) / S, y: (e.clientY - r.top) / S }
  }

  // ------------------------------------------------ the four of them
  const body = {} as Record<Man, { el: SVGGElement; x: number; y: number; at: 'seat' | 'walk' | 'out' | 'gone' }>
  for (const m of MEN) body[m] = { el: $<SVGGElement>(`.m-${m}`).parentElement as unknown as SVGGElement, x: SEAT[m], y: SIT, at: 'seat' }
  const stand = (m: Man) => body[m].el.setAttribute('transform', `translate(${body[m].x.toFixed(1)} ${body[m].y.toFixed(1)})`)
  const inner = (m: Man) => body[m].el.firstElementChild as SVGGElement
  const seated = (m: Man, v: boolean) => {
    for (const s of ['h', 'ul', 'pk']) main.querySelector(`.${s}-${m}, .${s}[data-poke="${m}"]`)?.classList.toggle('is-off', !v)
    inner(m).classList.toggle('is-up', !v)
  }
  const to = (m: Man, v: { x?: number; y?: number }, d: number, ease = 'none') =>
    new Promise<void>((r) => {
      if (reduced) return Object.assign(body[m], v), stand(m), r()
      gsap.to(body[m], { ...v, duration: d * pace, ease, onUpdate: () => (stand(m), talking === m && balloon()), onComplete: r })
    })
  const walk = async (m: Man, a: number) => {
    const b = body[m]
    inner(m).classList.add('is-walk')
    inner(m).classList.toggle('is-left', a < b.x)
    const d = Math.abs(a - b.x) / 235
    if (!reduced) for (let t = 0.2; t < d; t += 0.42) sfx('passo-madeira', { vol: 0.16, at: t * pace, pan: -0.2 })
    await to(m, { x: a }, d)
    inner(m).classList.remove('is-walk')
  }
  const face = (who: Man | 'door' | null) => {
    for (const m of MEN) {
      const t = who === 'door' ? -1 : who && who !== m ? Math.sign(body[who].x - body[m].x) : 0
      inner(m).style.setProperty('--tn', String(t))
    }
  }
  const door = (open: boolean) => {
    if (stage.classList.contains('is-open') === open) return
    on('is-open', open)
    if (open) sfx('sino-mao', { vol: 0.22, pan: -0.6 }), cap(x('the bell over the door', 'o sininho da porta'), -0.6)
    else sfx('porta-madeira', { vol: 0.22, pan: -0.6 })
  }
  const leave = async (m: Man, spot: number, last = true) => {
    const b = body[m]
    seated(m, false)
    b.at = 'walk'
    $('.walk').append(b.el)
    sfx('cadeira', { vol: 0.35, pan: (SEAT[m] - 500) / 900 })
    await to(m, { y: STAND }, 0.5, 'power2.out')
    const far = walk(m, DOOR)
    if (!reduced) await wait(Math.max(0, (Math.abs(b.x - DOOR) / 235 - 0.55) * 1000))
    door(true)
    await far
    b.at = 'out'
    $('.porch').append(b.el)
    await walk(m, spot)
    if (last) door(false), await wait(420 * zero)
  }
  const come = async (m: Man, last = true) => {
    const b = body[m]
    knock(m, false)
    door(true)
    await wait(380 * zero)
    await walk(m, DOOR)
    b.at = 'walk'
    b.el.style.display = ''
    $('.walk').append(b.el)
    const far = walk(m, SEAT[m])
    if (last) void wait(700 * zero).then(() => door(false))
    await far
    await to(m, { y: SIT }, 0.45, 'power2.in')
    $('.men').append(b.el)
    b.at = 'seat'
    seated(m, true)
    inner(m).style.setProperty('--tn', '0')
    sfx('cadeira', { vol: 0.25, pan: (SEAT[m] - 500) / 900 })
  }
  const knock = (m: Man, v: boolean) => inner(m).classList.toggle('is-knock', v)
  const tap = window.setInterval(() => {
    if (document.hidden || !main.querySelector('.is-knock')) return
    ;[0, 0.32].forEach((at) => sfx('batida-porta', { vol: 0.14, at, pan: -0.6 }))
    cap(x('a polite knock on the glass', 'uma batida educada no vidro'), -0.6)
  }, 6500)

  // ------------------------------------------------ words
  let talking: Man | null = null
  let skip: (() => void) | null = null
  let quiet = () => {}
  const balloon = () => {
    if (!talking || !W) return
    const b = body[talking]
    const tops = { w: 418, f: 420, p: 402, d: 434 }
    const p = u(b.x, b.y - tops[talking])
    const w = sayEl.offsetWidth
    const px = p.x * S
    const left = Math.max(12, Math.min(W - w - 12, px - w / 2))
    // it stays above every head it would cover, and its tail comes down to the one who speaks
    const over = MEN.filter((m) => body[m].at === 'seat').map((m) => u(body[m].x, body[m].y - tops[m])).filter((q) => q.x * S > left - 34 && q.x * S < left + w + 34)
    const y = Math.min(p.y, ...over.map((q) => q.y)) * S - 10
    sayEl.style.transform = `translate(${left.toFixed(0)}px, ${y.toFixed(0)}px) translateY(-100%)`
    sayEl.style.setProperty('--tl', `${(p.y * S - 10 - y + 18).toFixed(0)}px`)
    sayEl.style.setProperty('--tx', `${Math.max(22, Math.min(w - 22, px - left)).toFixed(0)}px`)
  }
  /** One of the four speaks. The table waits until it has been heard, or read, or somebody presses to go on. */
  const say = async (key: string) => {
    if (ended) return
    const [who, t] = SAY[key]
    const m = who as Man
    talking = m
    sayEl.innerHTML = `<b class="sr-only">${NAME[m]}: </b><span>${esc(t[L])}</span>`
    // as wide as its longest line
    sayEl.style.width = ''
    sayEl.style.width = `${Math.ceil(sayEl.querySelector('span')!.getBoundingClientRect().width) + 42}px`
    sayEl.classList.add('is-on')
    face(m)
    const els = [inner(m), $(`.h-${m}`)]
    els.forEach((e) => e.classList.add('is-talk'))
    balloon()
    const go = new Promise<void>((r) => (skip = r))
    const v = await voice(`1295.${key}`, { pan: (body[m].x - 500) / 800, through: body[m].at === 'out' ? 'far' : 'dry' })
    quiet = () => v.stop()
    await Promise.race([go, v.on ? v.done.then(() => wait(260)) : wait(1000 + t[L].length * 54)])
    v.stop()
    skip = null
    els.forEach((e) => e.classList.remove('is-talk'))
    sayEl.classList.remove('is-on')
    talking = null
    face(null)
    await wait(200)
  }
  /** The chief, in the ear: only the visitor hears it, so nobody at the table looks up. */
  let earOff = 0
  const ear = (key: string, keep = false) => {
    if (ended) return
    const t = SAY[key][1][L]
    earEl.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true"><path d="M9 21c-5-4-6-16 5-17 9 0 10 9 5 13-3 2-2 7-7 7-2 0-3-1-3-3M11 12c0-5 7-5 7 0 0 3-3 3-4 5" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></svg><span><b class="sr-only">${T.ear[L]}: </b>${esc(t)}</span>`
    earEl.classList.add('is-on')
    hush({ f: 2300, q: 2, dur: 0.07, vol: 0.05 })
    if (!talking) void voice(`1295.${key}`, { through: 'radio', vol: 0.8 })
    clearTimeout(earOff)
    if (!keep) earOff = later(2600 + t.length * 75, hushEar)
  }
  const hushEar = () => (clearTimeout(earOff), earEl.classList.remove('is-on'))
  const see = (key: string) => (seeEl.textContent = SEE[key][L])

  // ------------------------------------------------ the hour, the light, the road, the rain
  const time = { t: 8 * 60 + 58 }
  const hands = () => {
    $('.ck-h').setAttribute('transform', `rotate(${(time.t / 720) * 360})`)
    $('.ck-m').setAttribute('transform', `rotate(${(time.t % 60) * 6})`)
    on('is-noon', time.t > 11.5 * 60 && time.t < 16.6 * 60)
    on('is-eve', time.t >= 16.6 * 60)
  }
  const clock = (h: number, m: number, d = 1.6) => {
    gsap.killTweensOf(time)
    if (reduced || !d) return (time.t = h * 60 + m), hands()
    gsap.to(time, { t: h * 60 + m, duration: d * pace, ease: 'power1.inOut', onUpdate: hands })
  }
  const flow = { v: 1, side: 0 }
  const cars = ['#c2382a', '#e6e0cc', '#2f6063', '#d79a50', '#4a5d7a', '#7c4a7d'].map((c, i) => {
    const el = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    el.innerHTML = car(c, i % 2 === 0)
    $('.cars').append(el)
    return { el, comes: i % 2 === 0, u: 0.1 + (i >> 1) * 0.36 + (i % 2) * 0.18 }
  })
  const drive = (dt: number) => {
    for (const c of cars) {
      c.u += dt * 0.13 * flow.v * (c.comes ? 1 : -1)
      if (c.u > 1.1) c.u = 0.02
      if (c.u < 0.02) c.u = 1.1
      const k = c.u ** 2.3
      const s = k * 1.5 + 0.03
      const y = 54 + 286 * k
      const px = 517 + (c.comes ? -1 : 1) * (6 + 326 * k) * (0.48 + 0.3 * flow.side)
      c.el.setAttribute('transform', `translate(${px.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(3)})`)
    }
    // the nearest on top
    if (flow.v) [...cars].sort((a, b) => a.u - b.u).forEach((c, i) => $('.cars').children[i] !== c.el && $('.cars').insertBefore(c.el, $('.cars').children[i]))
  }
  const halt = (v: boolean) => {
    on('is-halt', v)
    gsap.to(flow, { v: v ? 0 : 1, side: v ? 1 : 0, duration: v ? 2.4 * zero : 1.6 * zero, onUpdate: () => reduced && drive(0) })
    if (v) cap(x('brakes on the wet road, one car after another', 'freios na pista molhada, um carro atrás do outro')), [0, 0.5, 1.2].forEach((at) => hush({ f: 1900, to: 700, q: 2, dur: 0.6, vol: 0.03, at, attack: 0.1 }))
  }
  const rain = loop('chuva', K.act >= 8 ? 0.04 : 0.24)
  const place0 = loop('loja', 0.05)
  ctx.onEnd(() => (rain.stop(), place0.stop()))

  /** What happens around the table while somebody is missing from it. */
  let fxNow = 0
  const fx = (n: 0 | 1 | 2 | 3 | 14) => {
    if (fxNow === n) return
    fxNow = n
    stage.dataset.fx = String(n)
    see(`fx${n}`)
    if (n === 3) hush({ f: 900, to: 1500, q: 1, dur: 0.7, vol: 0.05, attack: 0.3 }), cap(x('the sneezing stops', 'os espirros param'), -0.5)
    if (n === 2) [0, 0.3, 0.6, 0.9].forEach((at) => hush({ f: 5200, q: 2, dur: 0.06, vol: 0.06, at, pan: -0.5 })), cap(x('a salt shaker, for a long time', 'um saleiro, por muito tempo'), -0.5)
    if (n === 1) sfx('torradeira', { vol: 0.3 }), cap(x('the toaster, and nobody gets up', 'a torradeira, e ninguém se levanta'))
    if (n === 14) cap(x('slow breathing', 'uma respiração devagar'))
  }
  let sneezing = 0
  const sneeze = (vol = 1) => {
    if (fxNow) return
    clearTimeout(sneezing)
    on('is-sneeze', false)
    void stage.offsetWidth
    on('is-sneeze')
    hush({ f: 700, to: 1700, q: 0.8, dur: 0.5, vol: 0.05 * vol, attack: 0.4, pan: -0.6 })
    hush({ f: 2600, to: 700, q: 0.7, dur: 0.28, vol: 0.2 * vol, at: 0.62, pan: -0.6 })
    cap(x('the driver at the counter sneezes', 'o motorista do balcão espirra'), -0.6)
    sneezing = later(1500, () => on('is-sneeze', false))
  }
  let nextSneeze = 9

  // the radio on the counter: an old waltz with a steel string, very low
  let beat = 0
  const TUNE = [0, 0, 392, 440, 494, 0, 587, 0, 494, 440, 0, 0, 330, 0, 392, 440, 0, 392, 330, 0, 294, 0, 0, 0]
  const BASS = [98, 98, 131, 98, 147, 147, 98, 98]
  const radioOn = window.setInterval(() => {
    if (document.hidden || !K.music || K.act < 1 || K.act > 8 || ended) return
    const f = TUNE[beat % TUNE.length]
    if (f) note({ f, type: 'triangle', dur: 0.8, vol: 0.011, pan: 0.2, attack: 0.02 }), note({ f: f * 2.003, dur: 0.5, vol: 0.003, pan: 0.2 })
    if (beat % 3 === 0) note({ f: BASS[(beat / 3) % 8] * 2, type: 'triangle', dur: 0.4, vol: 0.012, pan: 0.2 })
    else note({ f: [247, 294][beat % 2], type: 'triangle', dur: 0.12, vol: 0.005, pan: 0.2 })
    beat++
  }, 340)

  // ------------------------------------------------ the pot
  const pt = { x: 0, y: 0, r: 0, ox: 0, oy: 0 }
  let held: { id: number; dx: number; dy: number } | null = null
  /** Pouring by holding the cup itself, or by one press (`auto`: it stops at the line). */
  let by: { m: Man; auto: boolean; since: number } | null = null
  let into: Man | null = null
  const need = new Set<Man>()
  const over = new Set<Man>()
  const potEl = $<SVGGElement>('.i-pot')
  const stream = $<SVGPathElement>('.stream')
  const level = (m: Man) => {
    const c = $<SVGGElement>(`[data-cup="${m}"] .mg-c`)
    c.setAttribute('transform', `scale(1 ${Math.max(0.001, Math.min(1.02, K.full[m])).toFixed(3)})`)
    const g = $(`[data-cup="${m}"]`)
    g.classList.toggle('is-hot', K.full[m] > 0.3)
    if (into === m) $('.lo-m .mg-c').setAttribute('transform', `scale(1 ${Math.max(0.001, Math.min(1.02, K.full[m])).toFixed(3)})`)
  }
  const PIVOT = { x: 0, y: -70 }
  const spout = (x0: number, y0: number, r: number) => {
    const a = (r * Math.PI) / 180
    const dx = SPOUT.x - PIVOT.x
    const dy = SPOUT.y - PIVOT.y
    return { x: x0 + kit.k * (PIVOT.x + dx * Math.cos(a) - dy * Math.sin(a)), y: y0 + kit.k * (PIVOT.y + dx * Math.sin(a) + dy * Math.cos(a)) }
  }
  const TILT = -42
  const lip = (m: Man) => u(MUGX[m] + 4, MUG.y - MUG.h - 12)
  const pour = () => {
    potEl.setAttribute('transform', `translate(${(pt.x + pt.ox).toFixed(1)} ${(pt.y + pt.oy).toFixed(1)}) scale(${kit.k}) rotate(${pt.r.toFixed(1)} ${PIVOT.x} ${PIVOT.y})`)
  }
  let sound = () => {}
  let flowing = false
  const run = (m: Man | null) => {
    if (flowing === !!m) return
    flowing = !!m
    stream.style.display = m ? '' : 'none'
    sound()
    sound = m ? sfx('despeja', { vol: 0.4, pan: (MUGX[m] - 500) / 900 }) : () => {}
    if (m) hush({ f: 900, to: 1500, q: 1.6, dur: 0.5, vol: 0.05 })
  }
  const potStep = (dt: number) => {
    let goal: Man | null = null
    if (by) goal = by.m
    else if (held) {
      const s = spout(pt.x, pt.y, 0)
      for (const m of need) {
        const l = lip(m)
        if (Math.abs(s.x - l.x) < 62 * row.k && s.y > l.y - 190 * row.k && s.y < l.y + 70 * row.k && !(over.has(m) && K.full[m] >= 1)) goal = m
      }
    }
    if (goal !== into) {
      if (into && !goal) done(into)
      into = goal
      on('is-pour', !!goal)
      if (goal) (level(goal), hushEar())
    }
    const l = goal && lip(goal)
    if (by && l) {
      // the pot comes by itself
      const s = spout(0, 0, TILT)
      const k = 1 - Math.exp(-dt * (reduced ? 60 : 9))
      pt.x += (l.x - s.x - pt.x) * k
      pt.y += (l.y - s.y - pt.y) * k
    }
    const near = !!l && (!by || Math.hypot(spout(pt.x, pt.y, TILT).x - l.x, spout(pt.x, pt.y, TILT).y - l.y) < 26)
    pt.r += ((near ? TILT : 0) - pt.r) * (1 - Math.exp(-dt * 13))
    // held over a cup, the spout finds the middle of it
    const s = spout(pt.x, pt.y, pt.r)
    const gx = l && held ? l.x - s.x : 0
    const gy = l && held ? Math.min(0, l.y - s.y) : 0
    const k = 1 - Math.exp(-dt * 12)
    pt.ox += (gx - pt.ox) * k
    pt.oy += (gy - pt.oy) * k
    pour()
    const ready = goal && near && pt.r < TILT * 0.72
    run(ready ? goal : null)
    if (ready && goal && l) {
      K.full[goal] += dt / 2.2
      const a = spout(pt.x + pt.ox, pt.y + pt.oy, pt.r)
      const top = u(0, MUG.y - 6 - 46 * Math.min(1, K.full[goal])).y
      stream.setAttribute('d', `M${a.x.toFixed(1)} ${a.y.toFixed(1)}Q${(l.x - 1).toFixed(1)} ${(a.y + 6).toFixed(1)} ${l.x.toFixed(1)} ${top.toFixed(1)}`)
      stream.setAttribute('stroke-width', String(6 * row.k))
      level(goal)
      if (by?.auto && K.full[goal] >= LINE) letGo()
      else if (K.full[goal] >= 1 && !over.has(goal)) {
        over.add(goal)
        K.spilt++
        K.full[goal] = 1
        $(`[data-cup="${goal}"]`).classList.add('is-spilt')
        $('.lo-m').classList.add('is-spilt')
        sfx('goteira', { vol: 0.3 })
        letGo()
      }
    }
  }
  const letGo = () => {
    held = null
    by = null
    potEl.classList.remove('is-held')
    gsap.to(pt, { x: home.x, y: home.y, duration: 0.55 * zero, ease: 'power2.inOut', delay: 0.12 * zero, onUpdate: () => reduced && pour(), overwrite: true })
  }
  const done = (m: Man) => {
    if (K.full[m] < 0.55) return void later(300, () => need.has(m) && !into && ear('ear.low'))
    need.delete(m)
    cupState(m)
    sfx('copo', { vol: 0.3, pan: (MUGX[m] - 500) / 900 })
    letGo()
    poured?.(m)
  }
  let poured: ((m: Man) => void) | null = null
  const cupState = (m: Man) => {
    const g = $<SVGGElement>(`[data-cup="${m}"]`)
    const n = need.has(m)
    g.classList.toggle('is-want', n)
    act(g, n, (n ? T.cup : T.cupOk)[L].replace('{n}', NAME[m]))
  }
  /** Makes a piece of the drawing something to press, or takes that away. */
  const act = (g: Element, v: boolean, label = '') => {
    if (v) {
      g.setAttribute('role', 'button')
      g.setAttribute('tabindex', '0')
      g.setAttribute('aria-label', label)
    } else {
      if (g === document.activeElement) stage.focus({ preventScroll: true })
      g.removeAttribute('tabindex')
      g.removeAttribute('role')
    }
  }
  let keys = false
  /** Somebody on the keyboard is taken to what can be done now. */
  const lead = (g: Element | null) => keys && g && (g as SVGElement).focus({ preventScroll: true })

  // ------------------------------------------------ things that stand in the way
  let solve: (() => void) | null = null
  const latch = { y: 0 }
  const latchPut = () => $('.lt').setAttribute('transform', `rotate(${(-62 * latch.y).toFixed(1)} 172 324)`)
  const unlatch = () => {
    if (!stage.classList.contains('is-latched')) return
    on('is-latched', false)
    act($('.k-latch'), false)
    sfx('trinco', { vol: 0.5, pan: -0.5 })
    gsap.to(latch, { y: 1, duration: 0.18 * zero, onUpdate: latchPut, onComplete: latchPut })
    solve?.()
  }
  const crates: { el: SVGGElement; x: number; y: number }[] = []
  const cratePut = (c: (typeof crates)[0]) => c.el.setAttribute('transform', `translate(${c.x.toFixed(1)} ${c.y.toFixed(1)}) scale(${row.k})`)
  const putCrates = async () => {
    door(true)
    sfx('passo-madeira', { vol: 0.3, pan: -0.6 })
    for (const i of [0, 1]) {
      const h = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      h.innerHTML = crate(i)
      const el = h.firstElementChild as SVGGElement
      const p = u(DOOR + 2, 556 - i * 76)
      const c = { el, x: p.x, y: p.y }
      crates.push(c)
      $('.pile').append(el)
      cratePut(c)
      act(el, i === 1, T.crate[L])
      if (!reduced) gsap.from(c, { x: p.x - 150 * row.k, duration: 0.5, delay: i * 0.25, ease: 'power2.out', onUpdate: () => cratePut(c), onStart: () => void (el.style.opacity = '1') }), gsap.from(el, { opacity: 0, duration: 0.2, delay: i * 0.25 })
      ;[2100, 2650, 1900].forEach((f, j) => note({ f, dur: 0.14, vol: 0.012, at: i * 0.3 + j * 0.05, pan: -0.5 }))
    }
    cap(x('bottles rattling in crates', 'garrafas batendo nas caixas'), -0.6)
    await wait(1100 * zero)
    door(false)
  }
  const lift = (c: (typeof crates)[0]) => {
    crates.splice(crates.indexOf(c), 1)
    act(c.el, false)
    $('.top').append(c.el)
    c.el.style.pointerEvents = 'none'
    ;[2100, 2650, 1900, 2300].forEach((f, j) => note({ f, dur: 0.14, vol: 0.014, at: 0.25 + j * 0.05, pan: -0.3 }))
    sfx('impacto', { vol: 0.12, at: 0.3 })
    if (reduced) c.el.remove()
    else gsap.to(c, { y: H / S + 200, duration: 0.6, ease: 'power2.in', onUpdate: () => cratePut(c), onComplete: () => c.el.remove() })
    const next = crates[crates.length - 1]
    if (next) act(next.el, true, T.crate[L]), lead(next.el)
    else solve?.()
  }
  const awn = { v: 0, turn: 0 }
  const awnPut = () => {
    $('.aw').setAttribute('transform', `translate(0 ${(112 * (1 - (0.1 + 0.9 * awn.v))).toFixed(1)}) scale(1 ${(0.1 + 0.9 * awn.v).toFixed(3)})`)
    $('.cr').setAttribute('transform', `rotate(${awn.turn.toFixed(1)})`)
  }
  let creak = 0
  const wind = (deg: number) => {
    if (!awn.v || !stage.classList.contains('is-down')) return
    awn.turn += deg
    awn.v = Math.max(0, awn.v - Math.abs(deg) / 900)
    awnPut()
    creak += Math.abs(deg)
    if (creak > 95) (creak = 0), hush({ f: 1300, to: 900, q: 6, dur: 0.06, vol: 0.09, pan: -0.5 }), note({ f: 190, to: 150, dur: 0.08, vol: 0.03, pan: -0.5 })
    if (awn.v <= 0.02) {
      awn.v = 0
      awnPut()
      on('is-down', false)
      act($('.k-crank'), false)
      cranking = null
      solve?.()
    }
  }
  let cranking: { id: number; a: number | null; still: number } | null = null

  /** Waits for the way to be cleared, while the ear says a little more each time. */
  const until = (hints: [number, () => void][]) =>
    new Promise<number>((r) => {
      const t0 = performance.now()
      let open = true
      solve = () => ((open = false), (solve = null), r((performance.now() - t0) / 1000))
      for (const [s, f] of hints) later((stuckFor ? Math.min(s, stuckFor * (hints.findIndex((h) => h[1] === f) + 1)) : s) * 1000 * pace, () => open && !ended && f())
    })

  // ------------------------------------------------ the pie
  let pieFor: ((m: Man) => void) | null = null
  let cut: { id: number; x: number; y: number; moved: number } | null = null
  const cutEl = $<SVGGElement>('.cut')
  const cutPut = (a: { x: number; y: number }) => cutEl.setAttribute('transform', `translate(${a.x.toFixed(1)} ${(a.y + 14).toFixed(1)}) scale(${kit.k})`)
  const serve = (m: Man) => {
    const f = pieFor
    if (!f) return
    const from = cut ? { x: cut.x, y: cut.y } : { x: home.x - 660, y: kit.base - 40 }
    cut = null
    const goal = u({ w: 284, f: 424, p: 566, d: 706 }[m], 408)
    cutEl.style.display = ''
    const end = () => ((cutEl.style.display = 'none'), sfx('copo', { vol: 0.35 }), f(m))
    pieFor = null
    act($('.i-dome'), false)
    if (reduced) return end()
    gsap.to(from, { x: goal.x, y: goal.y, duration: 0.5, ease: 'power2.inOut', onUpdate: () => cutPut(from), onComplete: end })
  }

  // ------------------------------------------------ the shift
  const cups = async (list: Man[]) => {
    list.forEach((m) => (need.add(m), over.delete(m), $(`[data-cup="${m}"]`).classList.remove('is-spilt')))
    $('.lo-m').classList.remove('is-spilt')
    MEN.forEach(cupState)
    act(potEl, true, T.pot[L])
    lead($(`[data-cup="${list[0]}"]`))
    while (need.size && !ended) {
      const m = await new Promise<Man>((r) => (poured = r))
      poured = null
      const rest = [...need]
      need.clear()
      MEN.forEach(cupState)
      on('is-busy')
      await wait(420)
      if (over.has(m) && K.act === 2) await say(`spill.${m}`)
      if (K.act === 2) {
        K.served.push(m)
        if (m === 'p') sneeze(), await wait(1500)
        await say(`cup.${m}1`)
        await say(`cup.${m}2`)
      }
      on('is-busy', false)
      if (K.act === 2) clock(9, 10 + K.served.length * 14, 1)
      rest.forEach((r) => need.add(r))
      MEN.forEach(cupState)
      if (rest.length) lead($(`[data-cup="${rest[0]}"]`))
    }
    act(potEl, false)
  }
  const pieAct = async () => {
    await say('pie.ask')
    ear('ear.pie')
    for (;;) {
      act($('.i-dome'), true, T.pie[L])
      on('is-pie')
      lead($('.i-dome'))
      const m = await new Promise<Man>((r) => (pieFor = r))
      on('is-pie', false)
      hushEar()
      if (ended) return
      if (m === 'w') break
      if (m === 'f') {
        K.pies = 1
        await say('pie.f1')
        await say('pie.f2')
      } else await say(`pie.${m}`)
    }
    stage.dataset.pie = 'full'
    await wait(500)
    await say('pie.w1')
    await say('pie.w2')
    await say('pie.w3')
  }
  const patAct = async () => {
    clock(10, 48, 1.4)
    stage.dataset.pie = 'half'
    await say('pat.1')
    const out = leave('p', 92)
    await wait(1300 * zero)
    await say('pat.2')
    await out
    latch.y = 0
    on('is-latched')
    latchPut()
    sfx('trinco', { vol: 0.35, pan: -0.5 })
    cap(x('a latch falls', 'um trinco cai'), -0.5)
    see('out3')
    act($('.k-latch'), true, T.latch[L])
    const solved = until([
      [3.4, () => (ear('pat.c1'), lead($('.k-latch')))],
      [13, () => ear('pat.c2')],
      [23, () => (ear('pat.c3', true), on('is-hint'))],
    ])
    await Promise.race([solved, wait(900)])
    if (stage.classList.contains('is-latched')) sneeze(0.4), later(420, () => (on('is-sneeze', false), stage.classList.contains('is-latched') && fx(3)))
    later(2600, () => body.p.at === 'out' && knock('p', true))
    await solved
    on('is-hint', false)
    hushEar()
    await wait(300)
    await come('p')
    fx(0)
    await say('pat.3')
    sneeze()
    await wait(1300)
    await say('pat.4')
    ear('pat.c4')
    await wait(3200)
  }
  const fredAct = async () => {
    clock(12, 5, 1.4)
    await say('fred.1')
    await say('fred.2')
    const out = leave('f', 92)
    await wait(700 * zero)
    await say('fred.3')
    await out
    await putCrates()
    see('out2')
    await say('fred.4')
    await say('fred.5')
    // more than two hours go by, and the coffee with them
    clock(14, 50, 3)
    for (const m of MEN) {
      const v = { f: K.full[m] }
      gsap.to(v, { f: m === 'd' ? 0.04 : 0.42, duration: 3 * zero, onUpdate: () => ((K.full[m] = v.f), level(m)), onComplete: () => ((K.full[m] = v.f), level(m)) })
    }
    const solved = until([
      [5.4, () => (ear('fred.c1'), lead(crates[crates.length - 1]?.el ?? null))],
      [15, () => ear('fred.c2')],
      [25, () => (ear('fred.c3', true), on('is-hint'))],
    ])
    await Promise.race([solved, wait(3000)])
    if (crates.length) fx(2)
    later(1500, () => body.f.at === 'out' && knock('f', true))
    const s = await solved
    K.slow = s > 24
    on('is-hint', false)
    hushEar()
    await wait(420)
    await come('f')
    fx(0)
    await say('fred.6')
    await say('fred.7')
    await say('fred.8')
    await say('fred.9')
  }
  const moreAct = async () => {
    K.full.d = 0.04
    level('d')
    await say('more.ask')
    ear('ear.more')
    await cups(['d'])
    clock(15, 40, 1.4)
    hushEar()
    for (let i = 1; i <= 5; i++) await say(`more.${i}`)
  }
  const bothAct = async () => {
    await say('both.1')
    await say('both.2')
    await say('both.3')
    const a = leave('w', 60, false)
    await wait(1500 * zero)
    await Promise.all([a, leave('d', 118)])
    on('is-greedy')
    await wait(600)
    // the canvas has been filling with rain since the morning
    on('is-down')
    sfx('tecido', { vol: 0.6, pan: -0.5 })
    hush({ f: 500, to: 160, q: 0.7, dur: 0.6, vol: 0.2, pan: -0.5 })
    cap(x('wet canvas comes down', 'uma lona molhada desaba'), -0.5)
    if (reduced) awn.v = 1
    else gsap.to(awn, { v: 1, duration: 0.7, ease: 'bounce.out', onUpdate: awnPut })
    awnPut()
    see('out1')
    act($('.k-crank'), true, T.crank[L])
    clock(16, 5, 2)
    let seen4 = false
    const solved = until([
      [2.6, () => fx(1)],
      [5.6, () => (ear('both.c1'), lead($('.k-crank')))],
      [14, () => (clock(16, 32, 2), halt(true), (seen4 = true), see('fx4'))],
      [16.5, () => ear('both.c2')],
      [23, () => fx(14)],
      [26, () => (ear('both.c3', true), on('is-hint'))],
    ])
    await solved
    on('is-hint', false)
    hushEar()
    on('is-greedy', false)
    await wait(300)
    await come('w', false)
    const d = come('d')
    await say('both.4')
    await d
    fx(0)
    if (seen4) halt(false)
    await say('both.5')
    await say('both.6')
    if (seen4) ear('both.c4'), await wait(3600)
  }
  const eveAct = async () => {
    clock(17, 45, 2.4)
    stage.dataset.pie = 'none'
    on('is-dry')
    rain.set(0.04, 5)
    for (const m of MEN) {
      const v = { f: K.full[m] }
      gsap.to(v, { f: 0.06, duration: 2.4 * zero, onUpdate: () => ((K.full[m] = v.f), level(m)), onComplete: () => ((K.full[m] = v.f), level(m)) })
    }
    await wait(1500)
    for (let i = 1; i <= 5; i++) await say(`eve.${i}`)
    clock(18, 0, 1)
    const all: Promise<void>[] = []
    for (const m of MEN) {
      $(`.cn-${m}`).classList.add('is-on')
      sfx('moeda', { vol: 0.4, pan: (SEAT[m] - 500) / 900 })
      if (m === 'd') await say('eve.6')
      all.push(leave(m, -70, m === 'd').then(() => void ((body[m].at = 'gone'), (body[m].el.style.display = 'none'))))
      await wait(1000 * zero)
    }
    await Promise.all(all)
    see('gone')
    await wait(900)
    // it may be the wind
    if (!reduced || K.act) for (let i = 0; i < 26; i++) {
      const at = i * 0.17 + (i % 3) * 0.045
      const v = Math.min(1, i / 6) * Math.max(0, 1 - i / 27)
      hush({ f: 420 - (i % 3) * 60, to: 190, q: 2.4, dur: 0.07, vol: 0.1 * v, at, pan: -0.7 + i * 0.05 })
      note({ f: 128 - (i % 3) * 12, to: 70, dur: 0.07, vol: 0.035 * v, at, pan: -0.7 + i * 0.05 })
    }
    cap(x('hooves on the road, far away, or water in the gutter', 'cascos na estrada, bem longe, ou água na calha'), -0.4)
    await wait(3600)
    ear('eve.c')
    await wait(5200)
  }
  /** On a tall screen the check covers the table, so the room moves up until the coins show above it. */
  const lean = () => {
    const end = $('.dn-end')
    const up = K.act === 9 && !end.hidden && stage.classList.contains('is-tall') ? u(0, 446).y * S - (H - end.offsetHeight - 12) : 0
    svg.style.translate = up > 0 ? `0 ${-Math.min(up, u(0, 372).y * S - 64).toFixed(0)}px` : ''
  }
  const finish = (now = false) => {
    K.act = 9
    on('is-over')
    MEN.forEach((m) => {
      body[m].at = 'gone'
      body[m].el.style.display = 'none'
      seated(m, false)
      const c = $(`.cn-${m}`)
      c.classList.add('is-on')
      act(c, true, T.coin[L].replace('{n}', NAME[m]))
    })
    if (!now) {
      const n = getNote('1295.days', 0) + 1
      setNote('1295.days', n)
      record('scp-1295', n)
    }
    const items = [T.four[L], (K.pies ? T.two : T.one)[L], T.looked[L], ...(K.spilt ? [T.spilt[L].replace('{n}', String(K.spilt))] : [])]
    const end = $('.dn-end')
    end.innerHTML = `<h2>${T.check[L]}</h2><ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul><p class="dn-q">${esc((K.slow ? T.slow : T.quick)[L])}</p><div class="dn-coin" role="status"></div><button type="button" class="dn-re">${T.again[L]}</button>`
    end.hidden = false
    coin(K.coin)
    lean()
    if (!now) focusEnd(end.querySelector('h2')!)
  }
  const coin = (m: Man | '') => {
    K.coin = m
    MEN.forEach((n) => $(`.cn-${n}`).classList.toggle('is-up', n === m))
    $('.dn-coin').innerHTML = m ? `<svg viewBox="-64 -64 128 128" aria-hidden="true">${COINS[m]}</svg><p>${esc(COIN[m][L])}</p>` : `<p>${esc(T.take[L])}</p>`
    if (!m) return
    lean()
    sfx('moeda', { vol: 0.4 })
    note({ f: { w: 1480, f: 1180, p: 990, d: 2380 }[m], dur: 1.1, vol: 0.02 })
    if (!reduced) gsap.from('.dn-coin svg', { rotateY: 180, scale: 0.5, duration: 0.6, ease: 'power2.out' })
  }

  /** Puts everything as it is when act n begins: after a change of language, or when starting again. */
  const settle = (n: number) => {
    gsap.killTweensOf([time, flow, awn, latch, pt])
    stage.dataset.fx = '0'
    fxNow = 0
    ;['is-latched', 'is-down', 'is-greedy', 'is-hint', 'is-open', 'is-over', 'is-pie', 'is-busy', 'is-halt', 'is-pour'].forEach((c) => on(c, false))
    on('is-dry', n >= 8)
    stage.dataset.pie = n < 4 || n > 7 ? 'none' : n < 5 ? 'full' : 'half'
    $('.dn-end').hidden = true
    crates.splice(0).forEach((c) => c.el.remove())
    awn.v = awn.turn = 0
    latch.y = 1
    flow.v = 1
    flow.side = 0
    latchPut()
    awnPut()
    need.clear()
    over.clear()
    clock([8, 9, 9, 10, 10, 12, 14, 15, 17, 18][n], [58, 0, 6, 10, 40, 0, 55, 45, 30, 0][n], 0)
    for (const m of MEN) {
      const b = body[m]
      const sit = n > 1 && n < 9
      b.at = sit ? 'seat' : 'out'
      b.x = sit ? SEAT[m] : -70
      b.y = sit ? SIT : STAND
      b.el.style.display = n === 9 ? 'none' : ''
      $(sit ? '.men' : '.porch').append(b.el)
      seated(m, sit)
      knock(m, false)
      inner(m).classList.remove('is-walk')
      stand(m)
      $(`.cn-${m}`).classList.remove('is-on', 'is-up')
      act($(`.cn-${m}`), false)
      $(`[data-cup="${m}"]`).classList.remove('is-spilt')
      if (n < 2) K.full[m] = 0
      level(m)
      cupState(m)
    }
    for (const s of ['.k-latch', '.k-crank', '.i-dome', '.i-pot']) act($(s), false)
    $('.lo-m').classList.remove('is-spilt')
    size()
  }
  const arrive = async () => {
    door(true)
    await wait(500 * zero)
    const all: Promise<void>[] = []
    for (const m of ['d', 'p', 'f', 'w'] as Man[]) {
      all.push(come(m, m === 'w'))
      await wait(950 * zero)
    }
    await say('in.1')
    await Promise.all(all)
    await say(K.again ? 'in.again' : 'in.2')
  }
  const shift = async () => {
    const list: Record<number, () => Promise<void>> = {
      1: arrive,
      2: async () => {
        ear('ear.pot', true)
        await cups(MEN.filter((m) => !K.served.includes(m)))
        hushEar()
      },
      3: pieAct, 4: patAct, 5: fredAct, 6: moreAct, 7: bothAct, 8: eveAct,
    }
    while (K.act < 9 && !ended) {
      await list[K.act]()
      if (ended) return
      K.act++
      await wait(700)
    }
    if (!ended) finish()
  }
  const begin = () => {
    on('is-in')
    act($('.i-radio'), true, T.radio[L])
    $('.i-radio').setAttribute('aria-pressed', String(K.music))
    for (const m of MEN) act($(`[data-poke="${m}"]`), true, NAME[m])
    settle(K.act)
    if (K.act === 9) finish(true)
    else void shift()
  }

  // ------------------------------------------------ hands
  const free = () => !talking && !stage.classList.contains('is-busy')
  const poke = async (m: Man) => {
    if (!free() || body[m].at !== 'seat' || into || held || K.act < 2 || K.act > 7) return
    on('is-busy')
    await say(`poke.${m}`)
    on('is-busy', false)
  }
  stage.addEventListener('pointerdown', (e) => {
    keys = false
    const t = e.target as Element
    if (e.button || !stage.classList.contains('is-in')) return
    const p = here(e)
    const grab = () => ((mine = true), stage.setPointerCapture(e.pointerId), e.preventDefault())
    const c = t.closest<SVGGElement>('[data-cup]')
    if (t.closest('.i-pot')) {
      gsap.killTweensOf(pt)
      by = null
      held = { id: e.pointerId, dx: pt.x - p.x, dy: pt.y - p.y }
      potEl.classList.add('is-held')
      return grab()
    }
    if (c && need.has(c.dataset.cup as Man) && !by) return hold(c.dataset.cup as Man), grab()
    if (t.closest('.i-dome') && pieFor) {
      cut = { id: e.pointerId, x: p.x, y: p.y, moved: 0 }
      cutEl.style.display = ''
      cutPut(cut)
      sfx('copo', { vol: 0.2 })
      return grab()
    }
    if (t.closest('.k-latch') && stage.classList.contains('is-latched')) return (pull = { id: e.pointerId, y: p.y }), grab()
    if (t.closest('.k-crank') && stage.classList.contains('is-down')) return (cranking = { id: e.pointerId, a: null, still: 0 }), grab()
    const k = t.closest<SVGGElement>('.cx')
    if (k && crates.length && crates[crates.length - 1].el === k) {
      const b = crates[crates.length - 1]
      $('.top').append(b.el)
      drag = { id: e.pointerId, c: b, dx: b.x - p.x, dy: b.y - p.y, x: b.x, y: b.y }
      return grab()
    }
  })
  /** From the moment something is picked up until the finger leaves, even if the thing is already done with. */
  let mine = false
  let pull: { id: number; y: number } | null = null
  let drag: { id: number; c: (typeof crates)[0]; dx: number; dy: number; x: number; y: number } | null = null
  const hold = (m: Man) => {
    gsap.killTweensOf(pt)
    by = { m, auto: false, since: performance.now() }
  }
  const release = () => {
    if (!by || by.auto) return
    if (performance.now() - by.since < 320) by.auto = true
    else {
      const m = by.m
      by = null
      if (K.full[m] < 0.55) letGo()
    }
  }
  stage.addEventListener('pointermove', (e) => {
    const p = here(e)
    if (held?.id === e.pointerId) (pt.x = p.x + held.dx), (pt.y = p.y + held.dy)
    if (cut?.id === e.pointerId) {
      cut.moved += Math.hypot(p.x - cut.x, p.y - cut.y)
      Object.assign(cut, p)
      cutPut(p)
    }
    if (pull?.id === e.pointerId) {
      latch.y = Math.max(0, Math.min(1, (pull.y - p.y) / 60))
      latchPut()
      if (latch.y >= 1) (pull = null), unlatch()
    }
    if (drag?.id === e.pointerId) (drag.c.x = p.x + drag.dx), (drag.c.y = p.y + drag.dy), cratePut(drag.c)
    if (cranking?.id === e.pointerId) {
      const c = u(203, 214)
      if (Math.hypot(p.x - c.x, p.y - c.y) < 12) return
      const a = (Math.atan2(p.y - c.y, p.x - c.x) * 180) / Math.PI
      if (cranking.a !== null) {
        const d = ((a - cranking.a + 540) % 360) - 180
        if (Math.abs(d) > 0.4) cranking.still = 0
        wind(d)
      }
      if (cranking) cranking.a = a
    }
  })
  const up = (e: PointerEvent) => {
    mine = false
    if (held?.id === e.pointerId) {
      const m = into
      held = null
      potEl.classList.remove('is-held')
      if (m) (into = null), on('is-pour', false), run(null), done(m)
      letGo()
    }
    if (cut?.id === e.pointerId) {
      const c = cut
      const a = (c.x - row.x) / row.k
      const b = (c.y - row.y) / row.k
      if (c.moved < 14) serve('w')
      else if (b > 170 && b < 470 && a > 200 && a < 820) serve([...MEN].sort((i, j) => Math.abs(SEAT[i] - a) - Math.abs(SEAT[j] - a))[0])
      else (cut = null), (cutEl.style.display = 'none')
    }
    if (pull?.id === e.pointerId) (pull = null), unlatch()
    if (drag?.id === e.pointerId) {
      const d = drag
      drag = null
      const far = Math.hypot(d.c.x - d.x, d.c.y - d.y)
      if (far < 10 || far > 90 * row.k) lift(d.c)
      else gsap.to(d.c, { x: d.x, y: d.y, duration: 0.3 * zero, onUpdate: () => cratePut(d.c), onComplete: () => (cratePut(d.c), $('.pile').append(d.c.el)) })
    }
    if (cranking?.id === e.pointerId) cranking = null
    release()
  }
  stage.addEventListener('pointerup', up)
  stage.addEventListener('pointercancel', up)
  // browsers ignore touch-action inside an SVG: with something in the hand, the page stays where it is
  stage.addEventListener('touchmove', (e) => mine && e.cancelable && e.preventDefault(), { passive: false })
  stage.addEventListener('contextmenu', (e) => (e.target as Element).closest('.dn-svg') && e.preventDefault())
  stage.addEventListener('click', (e) => {
    const t = e.target as Element
    if (t.closest('.dn-go')) return void open()
    if (t.closest('.dn-re')) return void again()
    const c = t.closest<SVGGElement>('[data-coin]')
    if (c && K.act === 9) return coin(c.dataset.coin as Man)
    if (skip) return skip()
    if (t.closest('.i-radio')) return tune()
    const m = t.closest<SVGGElement>('[data-poke]')
    if (m) return void poke(m.dataset.poke as Man)
  })
  const tune = () => {
    K.music = !K.music
    on('is-mute', !K.music)
    $('.i-radio').setAttribute('aria-pressed', String(K.music))
    sfx('botao', { vol: 0.4 })
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return void (e.key === 'Tab' && (keys = true))
    const t = e.target as Element
    if (e.type === 'keyup') return release(), void (turning = false)
    if (t.closest('button, a, input, select') || !stage.contains(t)) return
    keys = true
    e.preventDefault()
    if (e.repeat) return
    const c = t.closest<SVGGElement>('[data-cup]')
    if (c && need.has(c.dataset.cup as Man)) return by ? undefined : hold(c.dataset.cup as Man)
    if (t.closest('.k-latch')) return unlatch()
    if (t.closest('.k-crank')) return void (turning = true)
    if (t.closest('.cx') && crates.length) return lift(crates[crates.length - 1])
    const coinEl = t.closest<SVGGElement>('[data-coin]')
    if (coinEl) return coin(coinEl.dataset.coin as Man)
    if (skip) return skip()
    if (t.closest('.i-dome') && pieFor) return serve('w')
    if (t.closest('.i-pot') && need.size) return lead($(`[data-cup="${[...need][0]}"]`)) as void
    if (t.closest('.i-radio')) return tune()
    const m = t.closest<SVGGElement>('[data-poke]')
    if (m) void poke(m.dataset.poke as Man)
  }
  let turning = false
  addEventListener('keydown', onKey)
  addEventListener('keyup', onKey)

  const open = async () => {
    const b = $<HTMLButtonElement>('.dn-go')
    b.disabled = true
    keys = keys || document.activeElement === b
    on('is-lit')
    sfx('trinco', { vol: 0.4 })
    note({ f: 120, dur: 1.6, vol: 0.03, type: 'sawtooth', attack: 0.05 })
    await wait(reduced ? 200 : 2100)
    sfx('porta-madeira', { vol: 0.3 })
    K.act = 1
    begin()
    stage.focus({ preventScroll: true })
  }
  const again = () => {
    Object.assign(K, start(), { act: 1, music: K.music })
    hushEar()
    rain.set(0.24, 2)
    on('is-dry', false)
    settle(1)
    stage.focus({ preventScroll: true })
    void shift()
  }

  // ------------------------------------------------ time
  let raf = 0
  let last = 0
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!stage.classList.contains('is-in')) return
    if (!reduced) drive(dt)
    potStep(dt)
    if (turning) wind(dt * 260)
    if (cranking) {
      cranking.still += dt
      if (cranking.still > 0.28) wind(dt * 230)
    }
    if (K.act > 1 && K.act < 8 && !fxNow && !talking && (nextSneeze -= dt) < 0) (nextSneeze = 11 + Math.random() * 8), sneeze(0.6)
  }
  const ro = new ResizeObserver(() => {
    size()
    // crates stand where the door is on this screen
    crates.forEach((c, i) => drag?.c !== c && (Object.assign(c, u(DOOR + 2, 556 - (crates.length > 1 || i ? i : 0) * 76)), cratePut(c)))
  })
  hands()
  latch.y = 1
  latchPut()
  awnPut()
  drive(0)
  size()
  ro.observe(stage)
  on('is-mute', !K.music)
  if (K.act) on('is-lit'), begin()
  raf = requestAnimationFrame((t) => ((last = t), tick(t)))
  if (import.meta.env.DEV) (window as unknown as { __1295: unknown }).__1295 = { K, pace: (n: number) => (pace = n), skip: () => skip?.(), need, jump: (n: number) => { K.act = n }, try: (k: string) => void say(k), ear }
  ctx.onEnd(() => {
    ended = true
    skip = solve = poured = pieFor = null
    quiet()
    sound()
    cancelAnimationFrame(raf)
    clearInterval(tap)
    clearInterval(radioOn)
    ro.disconnect()
    removeEventListener('keydown', onKey)
    removeEventListener('keyup', onKey)
    gsap.killTweensOf([time, flow, awn, latch, pt, ...MEN.map((m) => body[m]), ...crates])
  })
}

export const view = () => {
  setHere(
    x('Work a shift at a roadside diner. Pour the coffee, listen to the four men at table four, and keep anything from getting in their way.', 'Trabalhe um turno numa lanchonete de estrada. Sirva o café, escute os quatro senhores da mesa quatro e não deixe nada atrapalhar.'),
    x('To pour, drag the pot over a cup and take it away at the red line. You can also hold the cup itself, or press it once.', 'Para servir, arraste o bule até a xícara e tire na linha vermelha. Também dá para segurar a própria xícara, ou apertar uma vez.'),
    x('When the diner starts to look odd, count how many are at the table. On the keyboard, Tab goes from one thing to the next, and Space holds and presses.', 'Quando a lanchonete ficar esquisita, conte quantos estão na mesa. No teclado, Tab passa de uma coisa para outra, e Espaço segura e aperta.'),
    x('Press anywhere to go on to the next line of the conversation. There is no way to lose.', 'Aperte em qualquer lugar para passar à próxima fala. Não há como perder.'),
  )
  const K = start()
  return scpPage({
    id: '1295',
    body: (L) => {
      const { h, m } = clockNow()
      const open = h >= 9 && h < 18
      const hour = L === 'en' ? `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'a.m.' : 'p.m.'}` : `${h}h${m ? String(m).padStart(2, '0') : ''}`
      return `<section class="dn" tabindex="-1" aria-label="${T.region[L]}" data-fx="0" data-pie="none">
        <svg class="dn-svg" role="group" aria-label="${T.region[L]}"><g class="r-room">${ROOM}</g><g class="pile"></g><g class="r-a">${DRIVER}</g><g class="r-b">${LADY}</g>
          <g class="dn-top"><rect class="c-top" x="-200" y="0" width="4000" height="120" fill="#f7ecd4"/><path d="M-200 3H3800" stroke="#fff" stroke-width="6"/><path d="M-200 9H3800" stroke="#d9c79c" stroke-width="4"/><g class="c-front"><rect x="-200" y="0" width="4000" height="2000" fill="#7d1c17"/><rect x="-200" y="0" width="4000" height="22" fill="#c9d3d6"/><path d="M-200 5H3800" stroke="#fff" stroke-width="4"/><path d="M-200 11H3800M-200 17H3800" stroke="#8d9a9e" stroke-width="2.500"/></g></g>
          <g class="i-toast">${toaster}</g><g class="i-radio">${radio}</g><g class="i-dome">${dome}</g><g class="i-warm">${warmer}</g><g class="top"></g>
          <path class="stream" fill="none" stroke="#4f2412" stroke-linecap="round" style="display:none"/><g class="i-pot">${pot}<rect class="hit" x="-66" y="-130" width="170" height="146"/></g><g class="cut" style="display:none">${slice()}</g></svg>
        <p class="dn-say" role="status"></p><p class="dn-ear" role="status"></p><p class="dn-see sr-only" role="status"></p>
        <svg class="dn-lo" viewBox="-46 -92 92 104" aria-hidden="true"><g class="lo-m">${mug()}</g></svg>
        <div class="dn-end" hidden></div>
        <div class="dn-out">${OUTSIDE.replaceAll('class="ot-t"', 'class="ot-t is-o"')}<div class="dn-lead"><h1><span class="sr-only">${T.h1[L]}</span><span aria-hidden="true">SCP-1295</span></h1><p>${T.lead[L]}</p><p class="dn-hour">${esc((open ? T.now : h < 9 ? T.early : T.late)[L].replace('{h}', hour).replace('..', '.').replace(/^São (?=[01]h)/, 'É '))}</p><button type="button" class="dn-go">${(open ? T.go : T.last)[L]}</button></div></div>
      </section>`
    },
    mount: (ctx) => mount(ctx, K),
    file: {
      about: [
        x('Four elderly men who spend the day in the same diner, above a highway, from nine in the morning until six in the evening. They have known each other for a long time: on the one recording there is, they talk about sixty years.', 'Quatro senhores de idade que passam o dia na mesma lanchonete, em cima de uma rodovia, das 9h às 18h. Eles se conhecem há muito tempo: na única gravação que existe, falam em sessenta anos.'),
        x('If one of them is kept out, or taken away against his will, the people around him change, each in their own way. Near the first they go limp and stop looking after themselves. Near the second they can no longer tell what is food. Near the third the body loses every microbe it carries, and digestion suffers. Near the fourth they are so careful that they will not do anything at all.', 'Se um deles é impedido de entrar, ou levado contra a vontade, quem está em volta muda, e cada um muda de um jeito. Perto do primeiro, as pessoas amolecem e param de se cuidar. Perto do segundo, não sabem mais o que é comida. Perto do terceiro, o corpo perde todos os micróbios que tem, e a digestão sofre. Perto do quarto, tomam tanto cuidado que não fazem mais nada.'),
        x('One begins at once, one within minutes, one in half an hour and one after more than two hours. The area grows with every hour. Whoever is caught by the first and the fourth together falls into a coma.', 'Um começa na hora, outro em minutos, outro em meia hora e outro depois de mais de duas horas. A área cresce a cada hora. Quem fica entre o primeiro e o quarto ao mesmo tempo entra em coma.'),
      ],
      contain: [
        x('Leave them alone. The Foundation set up an outpost around the diner: staff, customers and local police are agents, and they keep other people from bothering the four. The routine is never to be interrupted.', 'Deixar os quatro em paz. A Fundação montou um posto em volta da lanchonete: funcionários, clientes e policiais são agentes, e afastam quem possa incomodar. A rotina nunca pode ser interrompida.'),
        x('They must not find out that they are contained. Outside the diner, nobody has ever managed to follow them.', 'Eles não podem descobrir que estão contidos. Fora da lanchonete, ninguém nunca conseguiu segui-los.'),
      ],
    },
    ours: x('SCPVerse made up almost everything they say here, their faces, the latch, the crates, the awning, the two at the counter, the voice in your ear, the coins and the sound on the road. A day that goes by in minutes, and people getting better as soon as the four sit down again, are ours too.', 'É criação do SCPVerse quase tudo o que eles dizem aqui, a cara deles, o trinco, as caixas, o toldo, os dois do balcão, a voz no seu ouvido, as moedas e o som na estrada. O dia que passa em minutos, e as pessoas melhorarem assim que os quatro se sentam, também é ideia nossa.'),
  })
}
