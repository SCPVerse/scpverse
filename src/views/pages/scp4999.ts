// SCP-4999: a door with a note on it, and a room where somebody is spending her last night. The file says he only
// comes to those who are alone, so the visitor chooses without being told: sit down with her and he is not needed,
// or leave and he comes, near the end, and only the room's camera sees it. Going back in empties his chair. Either way she is not alone, nothing is won, and it ends at dawn.
import './scp4999.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { LOOPS } from '../../audio/samples-list'
import { HAND, OUTSIDE, ROOM, SIGNS, WIN } from './scp4999-room'
import { MEM, T } from './scp4999-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type Path = 'open' | 'stay' | 'he'
/** All that has happened, so that a change of language finds the room as it was. */
interface Keep { in: boolean; path: Path; from: number; at: number; wait: number; mem: number; curtain: boolean; dim: boolean; tag: boolean; over: boolean; told: string[]; /** How far he had got when the visitor came back in: not there, sitting, lighting, holding her hand. */ met: 0 | 1 | 2 | 3 }
const start = (): Keep => ({ in: false, path: 'open', from: 0, at: -1, wait: 0, mem: 0, curtain: false, dim: false, tag: false, over: false, told: [], met: 0 })
interface Step { d: number; run(now: boolean): void }

function mount(ctx: PageCtx, k: Keep) {
  const { main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.v')
  const pic = $('.v-pic')
  const line = $('.v-line')
  const acts = $('.v-do')
  const near = $('.v-near')
  const t = (a: Text) => a[L]
  const on = (c: string, v = true) => stage.classList.toggle(c, v)

  // ---- what part of the room this screen sees
  const vb = { cx: 0, cy: 0, w: 0, h: 0, z: k.path === 'stay' ? 1 : 0 }
  let box = [0, 0, 1, 1]
  let W = 1
  let H = 1
  const sheets = [...main.querySelectorAll<SVGSVGElement>('.v-pic > svg')]
  const glass = $<HTMLCanvasElement>('.v-rain')
  const air = $<HTMLCanvasElement>('.v-air')
  const put = (el: HTMLElement, a: number, b: number) => {
    el.style.left = `${((a - box[0]) / box[2]) * W}px`
    el.style.top = `${((b - box[1]) / box[3]) * H}px`
  }
  /** The two things that can be pressed stay where a finger finds them, whatever the screen cuts off. */
  const reach = () => {
    put($('.is-curt'), k.curtain ? 896 : 770, 60)
    put($('.is-lamp'), 1200, 268)
    $('.is-curt').style.top = `${Math.max(H * 0.16 + 70, parseFloat($('.is-curt').style.top))}px`
    $('.is-lamp').style.left = `${Math.min(W - 48, parseFloat($('.is-lamp').style.left))}px`
  }
  const frameUp = () => {
    // a narrow screen has just enough room for the two of them, so it hardly draws closer
    const f = 1 - vb.z * (vb.w > 1100 ? 0.17 : 0.05)
    const w = vb.w * f
    const h = vb.h * f
    // drawing closer means towards the hands
    const a = vb.cx - vb.w / 2 + (HAND.x + 60 - (vb.cx - vb.w / 2)) * (1 - f)
    const b = vb.cy + (HAND.y - 60 - vb.cy) * (1 - f)
    box = [a, b, w, h]
    sheets.forEach((s) => s.setAttribute('viewBox', box.map((n) => n.toFixed(1)).join(' ')))
    reach()
    put(near, HAND.x + 14, HAND.y + 10)
  }
  const size = () => {
    const r = pic.getBoundingClientRect()
    if (!r.width) return
    W = r.width
    H = r.height
    const a = W / H
    vb.h = Math.max(940, 690 / a)
    vb.w = vb.h * a
    vb.cx = vb.w > 1300 ? 830 : 932 - ((vb.w - 690) / 610) * 102
    vb.cy = (vb.w > 1100 ? 880 : 836) - vb.h
    for (const c of [glass, air]) {
      const q = Math.min(1.5, devicePixelRatio || 1)
      c.width = Math.round(W * q)
      c.height = Math.round(H * q)
    }
    $('.v-sign').setAttribute('transform', vb.w > 1100 ? 'translate(424 128) scale(1.08)' : 'translate(664 -142) scale(.94)')
    // on a narrow screen the bed post is out of sight, so the label hangs from the side of the bed
    const tag = $<SVGGElement>('.v-tag').style
    tag.setProperty('--tx', vb.w > 1100 ? '0px' : '400px')
    tag.setProperty('--ty', vb.w > 1100 ? '0px' : '74px')
    frameUp()
    wet = true
  }
  const closer = (v: number) => {
    if (reduced) return void ((vb.z = v), frameUp(), (wet = true))
    gsap.to(vb, { z: v, duration: 5, ease: 'sine.inOut', onUpdate: frameUp, overwrite: true })
  }

  // ---- the rain on the glass, and the smoke
  let wet = true
  let rain = k.over ? 0 : 1
  let rainTo = rain
  let still = false
  const beads = Array.from({ length: 210 }, () => ({ x: WIN.x + Math.random() * WIN.w, y: WIN.y + Math.random() * WIN.h, r: 1.2 + Math.random() ** 3 * 4.6 }))
  const runs = Array.from({ length: 20 }, () => ({ x: WIN.x + Math.random() * WIN.w, y: WIN.y + Math.random() * WIN.h, v: 60 + Math.random() * 190, l: 40 + Math.random() * 110, w: Math.random() * 9 }))
  const g = glass.getContext('2d')!
  const paint = (dt: number, now: number) => {
    const q = glass.width / box[2]
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, glass.width, glass.height)
    g.setTransform(q, 0, 0, q, -box[0] * q, -box[1] * q)
    g.beginPath()
    g.rect(WIN.x, WIN.y, WIN.w, WIN.h)
    g.save()
    g.clip()
    const pace = still ? 0.4 : 1
    // far rain, thin and slanted
    g.strokeStyle = `rgb(200 222 230 / ${0.13 * rain})`
    g.lineWidth = 1.3
    g.beginPath()
    for (let i = 0; i < 54; i++) {
      const y = WIN.y + ((((i * 137 + now * 0.62 * (reduced ? 0 : 1)) % (WIN.h + 90)) + WIN.h) % (WIN.h + 90)) - 60
      const a = WIN.x + ((i * 83) % (WIN.w + 40)) - (y - WIN.y) * 0.04
      g.moveTo(a, y)
      g.lineTo(a - 3, y + 44)
    }
    g.stroke()
    for (const b of beads) {
      g.fillStyle = 'rgb(214 232 236 / 0.2)'
      g.beginPath()
      g.arc(b.x, b.y, b.r, 0, 7)
      g.fill()
      g.fillStyle = 'rgb(255 250 236 / 0.42)'
      g.fillRect(b.x - b.r * 0.4, b.y + b.r * 0.2, b.r * 0.7, b.r * 0.4)
    }
    g.lineCap = 'round'
    for (const r of runs) {
      if (!reduced) {
        r.w -= dt * pace
        if (r.w < 0) r.y += r.v * dt * pace
        if (Math.random() < dt * 0.4) r.w = Math.random() * 1.4
        if (r.y - r.l > WIN.y + WIN.h && rain > 0.15) Object.assign(r, { x: WIN.x + Math.random() * WIN.w, y: WIN.y - 10, w: Math.random() * 5 })
      }
      const s = g.createLinearGradient(0, r.y - r.l, 0, r.y)
      s.addColorStop(0, 'rgb(214 232 236 / 0)')
      s.addColorStop(1, 'rgb(224 238 240 / 0.42)')
      g.strokeStyle = s
      g.lineWidth = 3
      g.beginPath()
      g.moveTo(r.x, r.y - r.l)
      g.lineTo(r.x + Math.sin(r.y / 40) * 2, r.y)
      g.stroke()
    }
    g.restore()
  }
  const puffs: { x: number; y: number; a: number; r: number; s: number }[] = []
  const s2 = air.getContext('2d')!
  let puffAt = 0
  const smoke = (dt: number) => {
    const from: [number, number][] = []
    if (stage.classList.contains('is-lit') && !stage.classList.contains('is-out')) from.push([826, 326], [1066, 484])
    if (stage.classList.contains('is-left')) from.push([982, 640])
    if (!from.length && !puffs.length) return
    puffAt -= dt
    if (from.length && puffAt < 0) {
      puffAt = 0.17
      from.forEach(([a, b]) => puffs.push({ x: a, y: b, a: 0, r: 4, s: Math.random() * 7 }))
    }
    const q = air.width / box[2]
    s2.setTransform(1, 0, 0, 1, 0, 0)
    s2.clearRect(0, 0, air.width, air.height)
    s2.setTransform(q, 0, 0, q, -box[0] * q, -box[1] * q)
    for (let i = puffs.length; i--; ) {
      const p = puffs[i]
      p.a += dt
      p.y -= dt * (still ? 24 : 34)
      p.x += Math.sin(p.a * 1.3 + p.s * 0.2) * dt * 9
      p.r += dt * 4.4
      if (p.a > 7) { puffs.splice(i, 1); continue }
      const o = 0.085 * Math.min(1, p.a * 1.6) * (1 - p.a / 7)
      const c = s2.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
      c.addColorStop(0, `rgb(226 232 232 / ${o})`)
      c.addColorStop(1, 'rgb(226 232 232 / 0)')
      s2.fillStyle = c
      s2.fillRect(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2)
    }
  }

  // ---- the sound of it: rain that hushes when somebody keeps still
  let rainy: Layer | null = null
  let level: GainNode | null = null
  let offBed = () => {}
  const wetness = () => rain * (still ? 0.4 : 1)
  const hear = () => {
    rainy?.set(0.34 * wetness(), 2)
    level?.gain.setTargetAtTime(wetness(), level.context.currentTime, 0.9)
  }
  const sound = () => {
    if (LOOPS.chuva) return void (rainy = loop('chuva', 0.34 * wetness()))
    offBed = bed((c, out, noise) => {
      const v = c.createGain()
      v.gain.value = wetness()
      v.connect(out)
      const nodes = ([[520, 0.05, 'lowpass'], [2600, 0.014, 'bandpass'], [6400, 0.006, 'highpass']] as [number, number, BiquadFilterType][]).map(([f, a, type]) => {
        const n = noise()
        const b = c.createBiquadFilter()
        const s = c.createGain()
        b.type = type
        b.frequency.value = f
        s.gain.value = a
        n.connect(b).connect(s).connect(v)
        n.start()
        return n
      })
      level = v
      return { nodes, end: () => (level = null) }
    })
  }
  ctx.onEnd(() => (offBed(), rainy?.stop()))
  /** A few low notes far apart. Each memory has its own. */
  const chord = (i: number) => {
    const base = [196, 174.6, 220, 246.9, 196, 164.8, 196][i % 7]
    ;[1, 1.5, 2.5].forEach((m, j) => note({ f: base * m, dur: 4.6, vol: 0.02 - j * 0.004, type: 'triangle', at: j * 0.42, attack: 0.16 }))
  }

  // ---- words at the foot of the bed
  let swap = 0
  const say = (a: string, quote = false, small = '') => {
    clearTimeout(swap)
    const go = () => {
      line.innerHTML = `<span>${esc(quote ? `“${a}”` : a)}${small ? `<small>${esc(small)}</small>` : ''}</span>`
      line.classList.toggle('is-q', quote)
      line.style.opacity = '1'
    }
    if (reduced || !line.textContent) return go()
    line.style.opacity = '0'
    swap = ctx.later(650, go)
  }
  const does = (list: [string, string][]) => {
    const had = acts.contains(document.activeElement) && (document.activeElement as HTMLElement).dataset.a
    acts.innerHTML = list.map(([id, a]) => `<button type="button" data-a="${id}"${id === 'still' ? ` aria-pressed="${still}"` : ''}>${esc(a)}</button>`).join('')
    if (had) (acts.querySelector<HTMLElement>(`[data-a="${had}"]`) ?? acts.querySelector('button') ?? stage).focus({ preventScroll: true })
  }
  const actions = () => {
    if (k.over) return does([...(k.tag ? [] : [['tag', t(T.tag)] as [string, string]]), ['again', t(T.again)], ['file', t(T.file)]])
    if (k.path === 'open') return does([['sit', t(T.sit)], ['out', t(T.out)]])
    const end = k.mem >= MEM.length
    if (k.path === 'he') return does(end ? [] : [['back', t(T.back)]])
    does([['still', t(still ? T.stillOn : T.still)], ...(!end && !k.met ? [['out', t(T.out)] as [string, string]] : [])])
  }
  const sign = (i: number) => {
    const s = $<SVGGElement>('.v-sign')
    s.classList.remove('is-on', 'is-off')
    if (i < 0) return void s.classList.add('is-off')
    s.innerHTML = `<path pathLength="1" d="${SIGNS[i]}"/>`
    void s.getBoundingClientRect()
    s.classList.add('is-on')
  }

  // ---- the night, one thing after another. A step can also be put in place at once (now), after a change of language
  const memory = (i: number): Step => ({
    d: k.path === 'stay' ? 8.5 : 8,
    run(now) {
      k.mem = i + 1
      if (k.path === 'stay') {
        say(t(MEM[i].say), true)
        if (!now) void voice(`4999.m${i + 1}`)
      } else {
        say(t(MEM[i].seen))
        sign(i)
      }
      if (!now) chord(i)
    },
  })
  const last = (): Step[] => [
    { d: 6, run(now) { k.mem = MEM.length; if (k.path === 'he') sign(-1); say(t(k.path === 'stay' ? T.tired : T.tiredHe), k.path === 'stay'); if (!now && k.path === 'stay') void voice('4999.tired'); actions(); if (!now && k.path === 'he') (stage as HTMLElement).focus({ preventScroll: true }) } },
    { d: 7, run() { on('is-asleep'); say(t(T.shut)); calmTo = 0.5 } },
    { d: 9, run(now) { say(t(T.rain)); rainTo = 0; on('is-dawn'); if (!now) cap(x('the rain fades away', 'a chuva vai sumindo')) } },
    { d: 8, run(now) { say(''); calmTo = 0; on('is-out'); if (k.path === 'he') { on('is-him', false); on('is-hold', false); on('is-lit', false); on('is-left') } if (!now) { ;[392, 523.3, 659.3].forEach((f, i) => note({ f, dur: 6, vol: 0.02, type: 'triangle', at: i * 0.7, attack: 0.3 })) } } },
    { d: 1e9, run: (now) => over(now) },
  ]
  const script = (): Step[] => {
    if (k.path === 'open') return []
    const mems = MEM.map((_, i) => i).slice(k.from).map(memory)
    if (k.path === 'stay') return [{ d: 7, run(now) { on('is-sat'); closer(1); if (k.met > 1) on('is-left'); say(t(k.met > 1 ? T.satSmoke : k.met ? T.satEmpty : T.satDown)); if (!now) { if (k.met) sfx('porta-madeira', { vol: 0.3 }); sfx('cadeira', { vol: 0.35 }) } } },
      ...(k.met === 3 ? [{ d: 7, run(now: boolean) { say(t(T.man), true); if (!now) void voice('4999.man') } }] : []), ...mems, ...last()]
    return [
      { d: 6, run(now) { on('is-sat', false); closer(0); draw(true); say(t(T.gone)); if (!now) { sfx('porta-madeira', { vol: 0.3 }); hush({ f: 300, to: 120, q: 0.8, dur: 0.3, vol: 0.12 }) } } },
      { d: 5, run(now) { say(t(T.car)); if (!now) car() } },
      { d: 7, run() { on('is-him'); say(t(T.comes)) } },
      { d: 5.5, run() { on('is-give'); say(t(T.offer)) } },
      { d: 5.5, run(now) { say(t(T.thanks)); if (!now) void voice('4999.thanks') } },
      { d: 6, run(now) { on('is-give', false); on('is-lit'); say(t(T.lit)); if (!now) [0, 1.5].forEach((at) => hush({ f: 2600, to: 900, q: 1, dur: 0.4, vol: 0.05, at })) } },
      { d: 7, run(now) { on('is-hold'); say(t(T.hold)); if (!now) closer(0.6); else (vb.z = 0.6), frameUp() } },
      ...mems, ...last(),
    ]
  }
  /** Headlights cross the ceiling. When they have passed, somebody is sitting there. */
  const car = () => {
    hush({ f: 240, to: 420, q: 0.5, dur: 3.6, vol: 0.09, attack: 1.4, pan: -0.4 })
    cap(x('a car passing in the rain', 'um carro passando na chuva'))
    if (!reduced) gsap.fromTo('.v-car', { attr: { x: 60 }, opacity: 1 }, { attr: { x: 1000 }, opacity: 1, duration: 4.6, ease: 'sine.inOut', onComplete: () => gsap.set('.v-car', { opacity: 0 }) })
  }
  let steps = script()
  /** Seventeen minutes on the room's camera, from the car going by to the last breath. */
  const clock = () => {
    const c = $('.v-cam')
    const last = steps.length - 2
    c.hidden = k.path !== 'he' || k.at < 1 || k.over
    const m = 31 + Math.round((Math.min(1, Math.max(0, k.at - 2) / (last - 2)) * 17) + (k.at > 1 ? 1 : 0))
    c.textContent = t(T.cam).replace('{h}', L === 'en' ? `5:${m}` : `5h${m}`)
  }
  const step = () => {
    const s = steps[++k.at]
    if (!s) return
    k.wait = s.d
    clock()
    s.run(false)
  }
  const take = (p: 'stay' | 'he') => {
    k.path = p
    k.from = k.mem
    k.at = -1
    steps = script()
    help.stop()
    pressed = false
    hold(false)
    on('is-cam', p === 'he')
    step()
    actions()
  }
  /** The door opens and he is gone at once, as with anybody who came in on him. */
  const back = () => {
    k.met = stage.classList.contains('is-hold') ? 3 : stage.classList.contains('is-lit') ? 2 : stage.classList.contains('is-him') ? 1 : 0
    for (const c of ['is-him', 'is-give', 'is-lit', 'is-hold']) on(c, false)
    sign(-1)
    take('stay')
  }

  // ---- keeping still
  let rest = 0
  let pressed = false
  const hold = (v: boolean) => {
    if (still === v) return
    still = v
    on('is-still', v)
    hear()
    actions()
    if (v) cap(x('the rain goes quiet', 'a chuva fica baixinha'))
  }
  const quietly = () => {
    clearTimeout(rest)
    if (pressed || k.path !== 'stay' || k.over) return
    hold(false)
    rest = ctx.later(1300, () => hold(true))
  }
  near.addEventListener('pointermove', quietly)
  near.addEventListener('pointerdown', quietly)
  near.addEventListener('contextmenu', (e) => e.preventDefault())
  const lift = () => {
    clearTimeout(rest)
    if (!pressed) hold(false)
  }
  near.addEventListener('pointerleave', lift)
  near.addEventListener('pointercancel', lift)

  // ---- the curtain and the lamp
  const names = () => {
    $('.is-curt').setAttribute('aria-label', t(k.curtain ? x('Close the curtain', 'Fechar a cortina') : x('Open the curtain', 'Abrir a cortina')))
    $('.is-lamp').setAttribute('aria-label', t(k.dim ? x('Turn the lamp up', 'Subir a luz') : x('Turn the lamp down', 'Baixar a luz')))
  }
  const draw = (v: boolean, by = false) => {
    k.curtain = v
    on('is-open', v)
    names()
    reach()
    if (!by) return
    sfx('tecido', { vol: 0.4 })
    hush({ f: 1500, to: 700, q: 0.7, dur: 0.9, vol: 0.07, attack: 0.2 })
    aside('curtain', T.curtSay, v)
  }
  const light = () => {
    k.dim = !k.dim
    on('is-dim', k.dim)
    names()
    sfx('trinco', { vol: 0.3 })
    hush({ f: 1900, q: 3, dur: 0.04, vol: 0.12 })
    aside('lamp', T.lampSay, k.dim)
  }
  /** She has something to say about each, once, if there is anybody to say it to. */
  const aside = (id: string, a: Text, v: boolean) => {
    if (!v || k.path !== 'stay' || k.told.includes(id) || k.mem < 1 || k.mem >= MEM.length) return
    k.told.push(id)
    k.wait = Math.max(k.wait, 5.5)
    say(t(a), true)
    void voice(`4999.${id}`)
  }
  const show = () => {
    on('is-show')
    ctx.later(6000, () => on('is-show', false))
  }

  // ---- morning
  const over = (now: boolean) => {
    k.over = true
    hold(false)
    on('is-over')
    closer(0.35)
    setNote('4999.night', k.path)
    say(t(k.path === 'stay' ? T.endStay : T.endHe), false, t(k.path === 'he' ? T.endHe2 : k.met ? T.endBack2 : T.endStay2))
    clock()
    actions()
    if (!now) focusEnd(line)
    if (!now) [0, 0.4, 2.2, 2.5, 5].forEach((at, i) => note({ f: 2300 + (i % 2) * 420, to: 2900 - (i % 2) * 300, dur: 0.14, vol: 0.012, at, pan: -0.5, attack: 0.02 }))
    cap(x('a bird, outside', 'um passarinho, lá fora'))
  }
  const tie = () => {
    k.tag = true
    on('is-tag')
    sfx('papel', { vol: 0.4 })
    hush({ f: 3000, to: 1800, q: 1, dur: 0.3, vol: 0.05 })
    say(t(T.tagged))
    actions()
    focusEnd(line)
  }

  // ---- hands
  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (!b || !stage.contains(b)) return
    if (b.classList.contains('v-enter')) return enter()
    if (b.classList.contains('is-curt')) return draw(!k.curtain, true)
    if (b.classList.contains('is-lamp')) return light()
    const a = b.dataset.a
    if (a === 'sit') take('stay')
    if (a === 'out') take('he')
    if (a === 'back') back()
    if (a === 'still') { pressed = !still; hold(pressed) }
    if (a === 'tag') tie()
    if (a === 'file') $('.sp-file').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' }), focusEnd($('.sp-file h2'))
    if (a === 'again') {
      Object.assign(k, start(), { in: true })
      names()
      stage.className = 'v is-in'
      $('.v-cam').hidden = true
      rain = rainTo = 1
      calmTo = 1
      steps = []
      sign(-1)
      closer(0)
      frameUp()
      hear()
      say(t(T.open))
      actions()
      acts.querySelector('button')!.focus({ preventScroll: true })
    }
  })
  const enter = () => {
    k.in = true
    on('is-in')
    sfx('porta-madeira', { vol: 0.35 })
    hush({ f: 260, to: 520, q: 0.7, dur: 0.9, vol: 0.09, attack: 0.3 })
    sound()
    say(t(T.open))
    actions()
    ctx.later(reduced ? 50 : 1900, () => (acts.querySelector('button')?.focus({ preventScroll: true }), show()))
  }
  // nobody has to decide quickly; after a while the things in the room say what they are
  const help = stuck(show, { after: 18, times: 2, when: () => k.in && k.path === 'open' })
  ctx.onEnd(help.stop)

  // ---- time
  let raf = 0
  let then = performance.now()
  let br = 0
  let deep = k.over ? 0 : 1
  let calmTo = deep
  let speed = 1
  let seen = true
  const io = new IntersectionObserver((e) => (seen = e[0].isIntersecting))
  io.observe(stage)
  const chest = $<SVGGElement>('.v-breath')
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick)
    const dt = Math.min(0.1, (now - then) / 1000)
    then = now
    if (!k.in || document.hidden || !seen) return
    if (rain !== rainTo) {
      rain += Math.sign(rainTo - rain) * Math.min(Math.abs(rainTo - rain), dt * 0.12 * speed)
      hear()
    }
    deep += (calmTo - deep) * Math.min(1, dt * 0.35 * speed)
    if (!reduced) {
      const was = Math.sin(br)
      br += (dt * Math.PI * 2) / (4.6 + (1 - deep) * 3)
      chest.style.transform = `scaleY(${1 + Math.sin(br) * 0.017 * deep})`
      if (was < 0 && Math.sin(br) >= 0 && deep > 0.12) hush({ f: 620, to: 420, q: 0.7, dur: 1.5, vol: 0.016 * deep, attack: 0.7, pan: 0.3 })
      paint(dt, now)
      smoke(dt)
    } else if (wet) {
      paint(0, 0)
      wet = false
    }
    if (k.over || k.path === 'open' || main.closest('.sp')?.querySelector('.mn-b[aria-expanded="true"]')) return
    // two hands that keep still make the night go by a little sooner
    k.wait -= dt * speed * (still ? 1.2 : 1)
    if (k.wait <= 0) step()
  }

  // ---- first time, or after a change of language
  const ro = new ResizeObserver(size)
  ro.observe(pic)
  size()
  names()
  if (k.in) {
    on('is-in')
    on('is-open', k.curtain)
    on('is-dim', k.dim)
    if (k.path === 'open') say(t(T.open))
    else {
      const upTo = k.at
      const w = k.wait
      steps.slice(0, upTo + 1).forEach((s) => s.run(true))
      k.at = upTo
      k.wait = w
      rain = rainTo
      deep = calmTo
      on('is-cam', k.path === 'he')
      clock()
    }
    if (k.tag) on('is-tag')
    actions()
    void ctx.entered.then(sound)
  }
  void ctx.entered.then(() => {
    then = performance.now()
    raf = requestAnimationFrame(tick)
  })
  if (import.meta.env.DEV) (window as unknown as { __4999: unknown }).__4999 = { k, speed: (n: number) => (speed = n) }
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    gsap.killTweensOf([vb, '.v-car'])
  })
}

export const view = () => {
  setHere(
    x('Spend the night in a hospital room with somebody who is dying. There is nothing to win, and nothing you can do wrong.', 'Passe a noite num quarto de hospital com alguém que está morrendo. Não há nada para vencer, nem jeito de errar.'),
    x('Sit down beside her, or leave and close the door. Each choice makes a different night, and you can go back into the room.', 'Sente ao lado dela, ou saia e encoste a porta. Cada escolha faz uma noite diferente, e dá para voltar ao quarto.'),
    x('Rest the pointer or a finger beside her hand and keep still. On the keyboard, press the line that says so. The curtain and the lamp move too.', 'Deixe o ponteiro ou o dedo junto da mão dela, sem mexer. No teclado, aperte a frase que diz isso. A cortina e a luz também mexem.'),
  )
  const k = start()
  return scpPage({
    id: '4999',
    body: (L) => `<section class="v" tabindex="-1" aria-label="${T.region[L]}"><div class="v-pic" aria-hidden="true"><svg preserveAspectRatio="none">${OUTSIDE}</svg><canvas class="v-rain"></canvas><svg preserveAspectRatio="none"><g class="v-sign is-off"></g></svg><svg preserveAspectRatio="none">${ROOM}</svg><canvas class="v-air"></canvas></div>
      <button type="button" class="v-o is-curt" aria-label="${T.curtainL[L]}"><span aria-hidden="true">${T.curtain[L]}</span></button><button type="button" class="v-o is-lamp" aria-label="${T.lampL[L]}"><span aria-hidden="true">${T.lamp[L]}</span></button><div class="v-near" aria-hidden="true"></div>
      <div class="v-say"><p class="v-cam" hidden></p><p class="v-line" role="status"></p><div class="v-do"></div></div>
      <div class="v-door"><div><span class="v-no" aria-hidden="true">9</span><i class="v-glass" aria-hidden="true"></i><div class="v-note"><h1><span class="sr-only">SCP-4999. </span>${T.noteT[L]}</h1><p>${T.note1[L]}</p><p>${T.note2[L]}</p><p>${T.note3[L]}</p><div><button type="button" class="v-enter">${T.enter[L]}</button><a href="#/scp/999">${T.other[L]}</a></div><p class="is-s">${T.help[L]}</p></div></div></div></section>`,
    mount: (ctx) => mount(ctx, k),
    file: {
      about: [
        x('A silent man in dark formal clothes. Everything else about how he looks changes. He appears beside people who are about to die, twenty minutes before at the most, and only when they are awake and completely alone.', 'Um homem calado, de roupa escura e formal. O resto da aparência muda. Ele surge ao lado de quem está para morrer, vinte minutos antes no máximo, e só se a pessoa estiver acordada e completamente sozinha.'),
        x('He sits down by the bed, offers a cigarette and lights it. If the answer is no, he smokes it himself. He takes the person’s hand, or rests his own on their shoulder, and stays until the end without a word.', 'Ele se senta perto da cama, oferece um cigarro e acende. Se a pessoa não quiser, ele mesmo fuma. Segura a mão dela, ou apoia a sua no ombro, e fica até o fim sem dizer nada.'),
        x('Most of them had no family left and lives nobody had written down. No one on record has ever drawn away from him. Some cried, some thanked him.', 'A maioria não tinha mais família, e levava uma vida que ninguém anotou. Não há registro de quem tenha se afastado dele. Alguns choraram, outros agradeceram.'),
      ],
      contain: [
        x('Nobody can. He comes to one person at a time, and only the cameras are left to tell. Recordings are collected and those who saw them are made to forget.', 'Ninguém consegue. Ele vem para uma pessoa por vez, e só as câmeras ficam para contar. As gravações são recolhidas, e quem assistiu é levado a esquecer.'),
        x('There were never any tests. If someone is watching, he does not come, and nobody wanted to leave a dying person alone to find out more.', 'Nunca fizeram testes. Se tem alguém olhando, ele não vem, e ninguém quis deixar uma pessoa morrer sozinha só para saber mais.'),
      ],
    },
    ours: x('Celeste, her work at the station, the drawings on the glass and that night are SCPVerse’s. In the file he never appears in front of somebody else: when you leave the room, the page shows what the camera recorded. What happens if somebody comes back in is our guess.', 'Celeste, o trabalho na estação, os desenhos no vidro e aquela noite são do SCPVerse. Na ficha ele nunca aparece na frente de outra pessoa: quando você sai do quarto, a página mostra o que a câmera gravou. O que acontece se alguém volta é um palpite nosso.'),
  })
}
