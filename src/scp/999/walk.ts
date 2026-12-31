// SCP-999, J17: a walk down a corridor. It has seen somebody sad and pulls you along; you read how each person
// is, and choose what it does. Nothing is timed and nothing can be lost: a guess that does not fit gets a
// gentle answer and one more clue. At the end it goes back to its pen to sleep, and the people come by.
import type { PageCtx } from '../../ui/scp-page'
import { record } from '../../ui/game'
import { focusEnd, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop as around, voice, type Layer, type Line } from '../../audio/samples'
import { sounds } from '../../audio/page-sounds'
import type { Lang } from '../../i18n'
import { blob, cushion, FLOOR, GIFT, HURT, penBack, PEOPLE, person, pill, PROP, WAYS, zzz, type Person, type Way } from './art'

const T = {
  en: {
    cv: 'A corridor with SCP-999 in it. Drag it, or use the left and right arrow keys.', begin: 'It pulls you down the corridor. There is somebody up ahead.', on: 'It has already seen someone further on.', next: 'Go with it', what: 'What does SCP-999 do?', last: 'The corridor has another colour now. SCP-999 yawns.', home: 'Take it back to its pen', back: 'Leave it for later',
    help: 'It stretches down the corridor and looks back at you. It wants you to come.', try: 'SCP-999 looks at you and rehearses: “{w}”?',
    asleep: 'It curled up in its pen and fell asleep.', wake: 'Wake it with a sweet', pen: 'SCP-999 asleep on a cushion in its pen. The people it met come by, wave, and each leaves something on the floor.', woke: 'One eye opens. Then the smile.',
  },
  'pt-BR': {
    cv: 'Um corredor com o SCP-999. Arraste, ou use as setas esquerda e direita.', begin: 'Ele puxa você pelo corredor. Tem alguém mais à frente.', on: 'Ele já viu alguém mais adiante.', next: 'Ir com ele', what: 'O que o SCP-999 faz?', last: 'O corredor está com outra cor. O SCP-999 boceja.', home: 'Levar de volta ao cercado', back: 'Deixar para depois',
    help: 'Ele se estica pelo corredor e olha para trás, para você. Quer que você venha.', try: 'O SCP-999 olha para você e ensaia: “{w}”?',
    asleep: 'Ele se enrolou no cercado e dormiu.', wake: 'Acordar com um doce', pen: 'O SCP-999 dorme numa almofada, no cercado. As pessoas que ele encontrou passam, acenam, e cada uma deixa uma coisa no chão.', woke: 'Um olho abre. Depois vem o sorriso.',
  },
}
export const walkMarkup = (L: Lang) => {
  const s = T[L]
  return `<section class="w" aria-label="${s.cv.split('.')[0]}"><div class="w-in"><canvas class="w-cv" tabindex="0" role="img" aria-label="${s.cv}"></canvas>
    <div class="w-p"><div class="w-t" role="status"></div><div class="w-ways" role="group" aria-label="${s.what}" hidden>${(Object.keys(WAYS) as Way[]).map((w) => `<button type="button" data-w="${w}">${WAYS[w].label[L]}</button>`).join('')}</div>
    <p class="w-a"><button type="button" class="w-next">${s.next}</button><button type="button" class="w-back">${s.back}</button></p></div></div></section>`
}

const GAP = 560
const SAID = new Set(['clean.0', 'clean.1', 'guard.0', 'guard.1', 'dclass.0', 'dclass.1', 'chess.0', 'chess.1', 'stairs.see', 'stairs.0', 'trainee.1', 'cook.0', 'cook.1', 'archive.0', 'archive.1'])
/** Five people who need five different things; those you have not met come first. */
export function crew(): Person[] {
  const met = getNote<string[]>('999.cheered', [])
  const all = PEOPLE.map((p) => ({ p, k: (met.includes(p.id) ? 1 : 0) + Math.random() * 0.9 })).sort((a, b) => a.k - b.k)
  const out: Person[] = []
  for (const { p } of all) if (out.length < 5 && !out.some((q) => q.way === p.way)) out.push(p)
  return out.sort(() => Math.random() - 0.5)
}

/** folk[0] is the one it saw from the playroom. leave(true) when it was woken with a sweet at the end. */
export function startWalk(ctx: PageCtx, el: HTMLElement, folk: Person[], warm: (k: number) => void, leave: (woken: boolean) => void): () => void {
  const { L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => el.querySelector<E>(q)!
  const cv = $<HTMLCanvasElement>('.w-cv')
  const g = cv.getContext('2d')!
  const say = $('.w-t')
  const ways = $('.w-ways')
  const next = $<HTMLButtonElement>('.w-next')
  const back = $<HTMLButtonElement>('.w-back')
  const happy = folk.map(() => 0)
  const glow = folk.map(() => 0)
  const tries: Way[][] = folk.map(() => [])
  let at = -1
  let act: { way: Way; t: number; ok: boolean } | null = null
  /** Seconds left of being sorry: it bumped into somebody who was hurt. */
  let sorry = 0
  const me = { x: 60, v: 0, goal: null as number | null }
  /** Which way it is pulling: -1, 0 or 1. */
  let tug = 0
  /** Seconds since it went to sleep in its pen, once it has. */
  let pen: { t: number; came: number; woken: number } | null = null
  const heard = sounds()
  const { play } = heard
  /** Crickets at the window, once it is back in its pen. */
  let night: Layer | null = null
  let cam = 0
  let W = 0
  let H = 0
  let k = 1
  let hold: number | null = null
  let grab = 0
  let tap = { x: 0, at: 0 }
  const keys = new Set<string>()
  const spot = (i: number) => 420 + i * GAP
  const END = spot(4) + 240
  const count = () => happy.filter(Boolean).length
  const all = () => count() === folk.length

  /** What the people say aloud, in quotes on the screen: 999.<who>.<see, 0 or 1>, pesquisa/falas/999.json. The rest is told, not said. */
  let talk: Line | null = null
  let talks = 0
  const aloud = (key = '') => {
    const me = ++talks
    talk?.stop()
    talk = null
    if (key && SAID.has(key)) void voice(`999.${key}`, { vol: 0.9 }).then((v) => (me === talks ? (talk = v) : v.stop()))
  }
  const text = (h: string, ...p: string[]) => {
    say.innerHTML = `${h ? `<h2>${h}</h2>` : ''}${p.map((t) => `<p>${t}</p>`).join('')}`
  }
  const buttons = () => {
    const open = at >= 0 && !happy[at]
    ways.hidden = !open
    ways.querySelectorAll<HTMLButtonElement>('button').forEach((b) => (b.disabled = !!act || (open && tries[at].includes(b.dataset.w as Way))))
    next.hidden = open
    next.disabled = !!act
    next.textContent = all() ? s.home : s.next
  }
  const arrive = (i: number) => {
    if (i === at) return
    const from = at
    at = i
    aloud(i >= 0 && !happy[i] ? `${folk[i].id}.see` : '')
    if (i >= 0 && !happy[i]) {
      tug = 0
      text(folk[i].name[L], folk[i].see[L])
      note({ f: 392, dur: 0.3, vol: 0.05, type: 'triangle' })
    } else if (i < 0 && !(from >= 0 && happy[from])) text('', count() ? s.on : s.begin) // what a happy person said stays until the next one
    buttons()
  }
  const sad = () =>
    folk
      .map((_, i) => i)
      .filter((i) => !happy[i])
      // the nearest one who is still sad, ahead first
      .sort((a, b) => (spot(a) < me.x ? 1e4 : 0) + Math.abs(spot(a) - me.x) - ((spot(b) < me.x ? 1e4 : 0) + Math.abs(spot(b) - me.x)))[0]
  const doIt = (way: Way) => {
    if (at < 0 || happy[at] || act) return
    const i = at
    const p = folk[i]
    const ok = p.way === way
    act = { way, t: 0, ok }
    aloud()
    tries[i].push(way)
    if (way === 'tickle') for (let n = 0; n < 5; n++) note({ f: 560 + Math.random() * 260, to: 900 + Math.random() * 300, dur: 0.09, vol: 0.045, at: n * 0.1, attack: 0.015 })
    else if (way === 'sweet') {
      hush({ f: 3200, q: 2, dur: 0.12, vol: 0.06 })
      play('papel', { vol: 0.13, rate: 1.15 })
    } else note({ f: 200, to: 400, dur: 0.22, vol: 0.07, attack: 0.03 })
    if (way === 'hug' || way === 'quiet') play('tecido', { vol: 0.11, rate: 0.75, at: 0.25 })
    const after = () => {
      act = null
      if (!el.isConnected || !on) return
      if (ok) {
        help.ok()
        happy[i] = 1
        const met = getNote<string[]>('999.cheered', [])
        if (!met.includes(p.id)) setNote('999.cheered', [...met, p.id])
        record('scp-999', getNote<string[]>('999.cheered', []).length)
        warm(count() / 5)
        ;[392, 493.88, 587.33, 783.99].forEach((f, n) => note({ f, type: 'triangle', dur: 1.2, vol: 0.045, at: n * 0.12, attack: 0.06 }))
        text(p.name[L], p.yes[L], ...(all() ? [s.last] : []))
        if (!all())
          ctx.later(2600, () => {
            // off it goes, a few steps, and looks back
            if (!on || act || me.goal !== null || hold !== null || at !== i) return
            tug = Math.sign(spot(sad()) - me.x)
            if (!reduced) me.goal = me.x + tug * 120
            note({ f: 300, to: 520, dur: 0.16, vol: 0.05, attack: 0.03 })
          })
      } else {
        const n = tries[i].length
        const hurt = p.id === 'guard' && (way === 'hug' || way === 'tickle' || way === 'play')
        if (hurt) {
          // it never means to hurt anybody: it backs away and whimpers
          sorry = 2.6
          if (!reduced) me.goal = me.x - 46
          for (let n2 = 0; n2 < 3; n2++) note({ f: 520 - n2 * 50, to: 330 - n2 * 30, dur: 0.34, vol: 0.045, at: n2 * 0.4, attack: 0.05 })
        }
        text(p.name[L], (hurt ? HURT : WAYS[way].no)[L], p.more[Math.min(n - 1, 1)][L])
        aloud(`${p.id}.${Math.min(n - 1, 1)}`)
        help.miss()
      }
      buttons()
      if (ok) next.focus({ preventScroll: true })
      else ways.querySelector<HTMLElement>('button:not(:disabled)')?.focus({ preventScroll: true })
      if (reduced) frame(0)
    }
    buttons()
    if (reduced) after()
    else ctx.later(ok ? 1500 : 1000, after)
  }
  const go = () => {
    if (all()) return home()
    me.goal = spot(sad()) - 96
    if (reduced) {
      me.x = me.goal
      me.goal = null
      frame(0)
    }
    cv.scrollIntoView({ block: 'nearest' })
  }
  // M2: nobody has done anything for a while, or two guesses missed. The person or SCP-999 says it, not the page.
  const help = stuck(
    () => {
      if (at < 0 || happy[at]) return text('', s.help)
      const p = folk[at]
      const n = tries[at].length
      aloud(`${p.id}.${n > 1 ? 1 : 0}`)
      text(p.name[L], ...(n > 1 ? [p.more[1][L], s.try.replace('{w}', WAYS[p.way].label[L].toLowerCase())] : [p.see[L], p.more[0][L]]))
    },
    { after: 22, times: 5, when: () => !act && !pen && !all() },
  )

  // ------------------------------------------------------------- back in its pen
  const home = () => {
    help.stop()
    aloud()
    tug = 0
    el.classList.add('is-home')
    ctx.later(reduced ? 0 : 520, () => {
      if (!on) return
      pen = { t: reduced ? 99 : 0, came: 0, woken: 0 }
      at = -1
      el.classList.remove('is-home')
      el.classList.add('is-pen')
      warm(1)
      night = around('noite', 0.05)
      play('tecido', { vol: 0.1, rate: 0.75, at: 0.4 })
      cv.setAttribute('aria-label', s.pen)
      ways.hidden = back.hidden = true
      next.hidden = !reduced
      next.disabled = false
      next.textContent = s.wake
      say.innerHTML = `<h2>${s.asleep}</h2><ul>${folk.map((p) => `<li>${p.gift[L]}</li>`).join('')}</ul>`
      ;[523.25, 440, 392, 329.63].forEach((f, n) => note({ f, type: 'triangle', dur: 1.8, vol: 0.04, at: n * 0.34, attack: 0.1 }))
      size()
      scrollTo(0, 0)
      focusEnd(say)
    })
  }
  const FIRST = 1.4
  const EACH = 1.8
  const penStep = (dt: number) => {
    if (!pen) return
    pen.t += dt
    if (pen.woken) pen.woken += dt
    const n = Math.max(0, Math.min(folk.length, Math.floor((pen.t - FIRST - 1) / EACH) + 1))
    if (n > pen.came) {
      for (let i = pen.came; i < n; i++) {
        say.querySelectorAll('li')[i].classList.add('is-on')
        if (!reduced) {
          note({ f: [523.25, 587.33, 659.25, 783.99, 880][i], type: 'triangle', dur: 0.9, vol: 0.035, attack: 0.03 })
          // they come on tiptoe
          for (const at of [0, 0.4]) play('passo-concreto', { vol: 0.035, rate: 0.9, at, pan: [-0.6, 0.6, -0.3, 0.3, 0][i] })
        }
      }
      pen.came = n
    }
    if (n === folk.length && next.hidden && pen.t > FIRST + EACH * folk.length + 0.6) next.hidden = false
  }
  const penScene = (now: number) => {
    const p = pen!
    const n = reduced ? 0 : now
    const vw = W / k
    const cx = vw / 2
    const span = Math.min(vw * 0.98, 820)
    g.setTransform(k * dpr, 0, 0, k * dpr, 0, 0)
    g.fillStyle = '#f1d3a0'
    g.fillRect(0, 0, vw, 400)
    // evening, seen from inside: a window, and one lamp left on
    const wx = cx + Math.min(span * 0.3, 210)
    g.fillStyle = '#c79a63'
    pill(g, wx - 45, 16, 90, 78, 8)
    g.fillStyle = '#34406b'
    pill(g, wx - 38, 23, 76, 64, 4)
    g.fillStyle = '#fbe9b8'
    g.beginPath()
    g.arc(wx + 12, 46, 11, 0, 7)
    g.fill()
    const lamp = g.createRadialGradient(cx, 300, 20, cx, 300, 380)
    lamp.addColorStop(0, 'rgb(255 236 186 / 0.95)')
    lamp.addColorStop(1, 'rgb(255 236 186 / 0)')
    g.fillStyle = lamp
    g.fillRect(0, 0, vw, 400)
    g.fillStyle = '#cf9a60'
    g.fillRect(0, FLOOR, vw, 80)
    g.fillStyle = 'rgb(255 255 255 / 0.2)'
    g.fillRect(0, FLOOR, vw, 5)
    const place = (i: number) => cx + span * [-0.4, 0.4, -0.215, 0.215, 0][i]
    const since = (i: number) => p.t - FIRST - i * EACH
    // they stand behind the rail
    g.save()
    g.translate(0, -18)
    for (const i of [4, 2, 3, 0, 1]) {
      const u = Math.max(0, Math.min(1, since(i)))
      if (!u && since(i) <= 0) continue
      const side = place(i) < cx || i === 4 ? -1 : 1
      const e = 1 - Math.pow(1 - u, 2)
      const x = cx + side * (vw / 2 + 60) + (place(i) - cx - side * (vw / 2 + 60)) * e
      const w = Math.max(0, Math.min(1, since(i) - 0.8)) * (reduced ? 0.6 : Math.max(0.35, Math.min(1, 4 - since(i))))
      person(g, folk[i], x, 1, n, true, w)
    }
    g.restore()
    const half = Math.min(150, span * 0.3)
    penBack(g, cx, FLOOR + 10, half)
    cushion(g, cx, FLOOR + 24, half * 0.74)
    const b = p.woken ? Math.min(1, p.woken / 0.8) : 0
    const c0 = p.t < 1 && !reduced ? 1 - p.t : 0
    blob(g, cx, 1.1, n, b > 0.6 ? 'happy' : 'quiet', { sx: 1.12 - c0 * 0.1 - b * 0.1, sy: 0.62 + c0 * 0.35 + b * 0.36, dy: -10 - c0 * 26, a: 0.94 })
    if (!p.woken) zzz(g, cx + 56, 268, 24, n)
    folk.forEach((f, i) => {
      const a = Math.max(0, Math.min(1, (since(i) - 1) * 2))
      if (!a) return
      g.save()
      g.globalAlpha = a
      g.translate(cx + (place(i) - cx) * 0.9, 392 - (1 - a) * 14)
      g.scale(1.15, 1.15)
      GIFT[f.id](g)
      g.restore()
    })
    if (p.woken) {
      const u = Math.min(1, p.woken / 0.7)
      if (u < 1) {
        g.fillStyle = '#e23d5b'
        g.beginPath()
        g.arc(cx, 40 + u * u * 250, 9, 0, 7)
        g.fill()
      }
    }
  }
  /** Softly: a sweet comes down, one eye opens, and the playroom again. */
  const wake = () => {
    if (!pen || pen.woken) return
    pen.woken = 0.001
    next.disabled = true
    text('', s.woke)
    ctx.later(650, () => {
      note({ f: 190, to: 430, dur: 0.16, vol: 0.08, attack: 0.02 })
      ;[392, 523.25, 659.25].forEach((f, n) => note({ f, type: 'triangle', dur: 0.8, vol: 0.04, at: 0.1 + n * 0.12, attack: 0.04 }))
    })
    ctx.later(reduced ? 700 : 2000, () => on && leave(true))
  }

  // ------------------------------------------------------------- the corridor, in units of a 400-high wall
  const mix = (a: number[], b: number[], t: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ')})`
  const scene = (now: number) => {
    if (pen) return penScene(now)
    const done = count() / 5
    g.setTransform(k * dpr, 0, 0, k * dpr, 0, 0)
    g.fillStyle = mix([188, 205, 211], [255, 228, 178], done * 0.7)
    g.fillRect(0, 0, W / k, 400)
    g.translate(-cam, 0)
    const vw = W / k
    // warmth spreads from whoever is better
    folk.forEach((_, i) => {
      if (glow[i] < 0.02) return
      const c = g.createRadialGradient(spot(i), 210, 10, spot(i), 210, 330)
      c.addColorStop(0, `rgb(255 206 122 / ${0.95 * glow[i]})`)
      c.addColorStop(1, 'rgb(255 206 122 / 0)')
      g.fillStyle = c
      g.fillRect(spot(i) - 330, 0, 660, 400)
    })
    // rail, tiles, lamps
    g.fillStyle = 'rgb(70 60 60 / 0.1)'
    g.fillRect(cam, 214, vw, 7)
    g.fillStyle = 'rgb(255 255 255 / 0.22)'
    g.fillRect(cam, 221, vw, FLOOR - 221)
    g.fillStyle = mix([138, 156, 164], [222, 164, 104], done * 0.8)
    g.fillRect(cam, FLOOR, vw, 80)
    g.fillStyle = 'rgb(255 255 255 / 0.2)'
    g.fillRect(cam, FLOOR, vw, 5)
    g.strokeStyle = 'rgb(60 40 30 / 0.12)'
    g.lineWidth = 2
    for (let i = Math.floor(cam / 90); i * 90 < cam + vw + 90; i++) {
      g.beginPath()
      g.moveTo(i * 90, FLOOR + 5)
      g.lineTo(i * 90 - 34, 400)
      g.stroke()
    }
    for (let i = Math.floor(cam / 280); i * 280 < cam + vw; i++) {
      g.fillStyle = '#fffdf4'
      pill(g, i * 280 + 90, 0, 104, 13, 5)
    }
    folk.forEach((p, i) => {
      if (Math.abs(spot(i) - cam - vw / 2) > vw / 2 + 320) return
      g.save()
      g.translate(spot(i), FLOOR)
      PROP[p.id](g, glow[i])
      g.restore()
      person(g, p, spot(i), glow[i], reduced ? 0 : now)
    })
    // SCP-999, and what it is doing
    const t = act ? act.t : 0
    const bump = Math.sin(Math.min(1, t) * Math.PI)
    const o = { sx: 1 + Math.min(0.24, Math.abs(me.v) * 0.03), sy: 1 - Math.min(0.14, Math.abs(me.v) * 0.018), dy: 0, a: 0.9 }
    let bx = me.x
    // it has seen the next one: it stretches that way, lets go, stretches again
    if (tug && !act && Math.abs(me.v) < 0.4 && !reduced) {
      const u = Math.max(0, Math.sin(now / 330))
      bx += tug * u * 20
      o.sx += u * 0.2
      o.sy -= u * 0.1
      o.dy = -Math.max(0, Math.sin(now / 330 + Math.PI)) * 16
    }
    if (act) {
      if (act.way === 'hug') (bx += bump * (act.ok ? 92 : 22)), (o.sy += bump * (act.ok ? 0.75 : 0.2)), (o.a = 0.9 - bump * 0.28)
      if (act.way === 'tickle') (bx += bump * 34 + Math.sin(now / 28) * 3 * bump), (o.sx += Math.sin(now / 40) * 0.06 * bump)
      if (act.way === 'play') o.dy = -Math.abs(Math.sin(t * Math.PI * 2)) * 46
      if (act.way === 'quiet') (o.sx += bump * 0.16), (o.sy -= bump * 0.18)
      if (act.way === 'sweet') o.sy += bump * 0.3
    }
    if (sorry > 0) {
      const u = Math.min(1, sorry)
      o.sx *= 1 - 0.3 * u
      o.sy *= 1 - 0.34 * u
      if (!reduced) bx += Math.sin(now / 38) * 1.8 * u
    }
    const still = at >= 0 && happy[at] && !tug ? 'happy' : 'walk'
    blob(g, bx, 1, reduced ? 0 : now, act?.way === 'quiet' || sorry > 0 ? 'quiet' : act ? 'happy' : still, o, tug || Math.max(-1, Math.min(1, me.v / 4)))
    if (act?.way === 'hug' && act.ok) {
      // the hug from the file: two arms of slime round them, and a third one against the cheek
      const p = folk[at]
      const px = spot(at)
      const y = FLOOR + 14 + (p.sit ? -50 : -72)
      g.strokeStyle = 'rgb(255 158 44 / 0.92)'
      g.lineCap = 'round'
      g.lineWidth = 15
      for (const d of [0, 1]) {
        g.beginPath()
        g.moveTo(bx - 20, y + 14 + d * 20)
        g.quadraticCurveTo(px - 10, y - 34 + d * 26, bx - 20 + (px + 36 - bx + 20) * bump, y - 22 + d * 28)
        g.stroke()
      }
      g.lineWidth = 11
      g.beginPath()
      g.moveTo(bx - 34, y - 20)
      g.quadraticCurveTo(px - 74, y - 104, bx - 34 + (px - 26 - bx + 34) * bump, y - 86 + (1 - bump) * 50)
      g.stroke()
    }
    if (act?.way === 'sweet') {
      const cx = me.x + t * 80
      g.fillStyle = '#e23d5b'
      g.beginPath()
      g.arc(cx, 250 - bump * 70, 9, 0, 7)
      g.fill()
      g.beginPath()
      for (const d of [-1, 1]) g.moveTo(cx + d * 8, 250 - bump * 70), g.lineTo(cx + d * 19, 243 - bump * 70), g.lineTo(cx + d * 19, 257 - bump * 70)
      g.fill()
    }
    if (act?.way === 'smell')
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = `rgb(255 170 60 / ${0.8 * bump})`
        g.lineWidth = 5
        g.beginPath()
        for (let j = 0; j <= 16; j++) g.lineTo(me.x - 40 + i * 32 + Math.sin(j * 0.7 + i + now / 240) * 8, 250 - j * 7 * Math.min(1, t * 1.6))
        g.stroke()
      }
    // hearts would be too much: small warm dots
    folk.forEach((_, i) => {
      if (glow[i] < 0.1 || reduced) return
      for (let j = 0; j < 6; j++) {
        const u = (now / 3600 + j / 6) % 1
        g.fillStyle = `rgb(255 140 40 / ${0.6 * Math.sin(u * Math.PI) * glow[i]})`
        g.beginPath()
        g.arc(spot(i) + Math.sin(j * 2.1 + u * 3) * 54, 240 - u * 150, 3 + (j % 3), 0, 7)
        g.fill()
      }
    })
  }
  let dpr = 1
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1)
    W = cv.clientWidth
    H = cv.clientHeight
    k = H / 400
    cv.width = W * dpr
    cv.height = H * dpr
    frame(0)
  }
  const frame = (now: number, dt = 0) => {
    if (!W) return
    if (pen) {
      penStep(dt)
      return scene(now)
    }
    if (act) act.t += dt / (act.ok ? 1.5 : 1)
    sorry = Math.max(0, sorry - (reduced ? 9 : dt))
    const dir = (keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)
    if (dt && !act) {
      let want = 0
      if (dir) (want = dir * 5.4), (me.goal = null), (tug = 0)
      else if (hold !== null) {
        const d = hold / k + cam - grab - me.x
        want = Math.max(-7, Math.min(7, d * 0.12))
      } else if (me.goal !== null) {
        const d = me.goal - me.x
        want = Math.max(-6.4, Math.min(6.4, d * 0.09))
        if (Math.abs(d) < 2) me.goal = null
      }
      const f = dt * 60
      me.v += (want - me.v) * Math.min(1, 0.2 * f)
      me.x = Math.max(50, Math.min(END, me.x + me.v * f))
    } else me.v *= 0.8
    happy.forEach((h, i) => (glow[i] = reduced ? h : glow[i] + (h - glow[i]) * Math.min(1, dt * 1.6)))
    const vw = W / k
    const aim = Math.max(0, Math.min(END + 90 - vw, me.x + 70 - vw / 2))
    cam += (aim - cam) * (dt && !reduced ? Math.min(1, dt * 5) : 1)
    if (!act) {
      const i = folk.findIndex((_, n) => Math.abs(spot(n) - 96 - me.x) < 84)
      if (i !== at) arrive(i)
    }
    scene(now)
  }
  let raf = 0
  let last = performance.now()
  let on = true
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    if (!document.hidden) frame(now, Math.max(0, Math.min(0.05, (now - last) / 1000)))
    last = now
  }
  const px = (e: PointerEvent) => e.clientX - cv.getBoundingClientRect().left
  const down = (e: PointerEvent) => {
    hold = px(e)
    tap = { x: hold, at: performance.now() }
    const d = hold / k + cam - me.x
    grab = Math.abs(d) < 80 ? d : 0
    me.goal = null
    cv.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent) => {
    if (hold !== null) hold = px(e)
  }
  const up = (e?: Event) => {
    // a tap, while it is pulling: you go along
    if (hold !== null && e?.type === 'pointerup' && !pen && !act && (tug || all()) && Math.abs(hold - tap.x) < 10 && performance.now() - tap.at < 400) go()
    hold = null
  }
  const key = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    if (e.type === 'keydown') keys.add(e.key)
    else keys.delete(e.key)
    if (reduced && e.type === 'keydown' && !act) {
      me.x = Math.max(50, Math.min(END, me.x + (e.key === 'ArrowRight' ? 60 : -60)))
      frame(0)
    }
  }
  const blur = () => keys.clear()
  const click = (e: Event) => {
    const b = (e.target as HTMLElement).closest('button')
    if (b?.dataset.w) doIt(b.dataset.w as Way)
    else if (b === next) pen ? wake() : go()
    else if (b === back) leave(false)
  }
  const evs: [string, EventListener][] = [['pointerdown', down as EventListener], ['pointermove', move as EventListener], ['pointerup', up], ['pointercancel', up], ['keydown', key as EventListener], ['keyup', key as EventListener], ['blur', blur]]
  evs.forEach(([n, f]) => cv.addEventListener(n, f))
  el.addEventListener('click', click)
  const ro = new ResizeObserver(size)
  ro.observe(cv)
  scrollTo(0, 0)
  size()
  el.classList.remove('is-pen', 'is-home')
  back.hidden = false
  cv.setAttribute('aria-label', s.cv)
  warm(0)
  text('', s.begin)
  buttons()
  cv.focus({ preventScroll: true })
  // it does not wait: it pulls you to the first one
  if (reduced) go()
  else {
    tug = 1
    ctx.later(1300, () => on && at < 0 && me.goal === null && hold === null && me.x < 90 && go())
  }
  if (!reduced) raf = requestAnimationFrame(loop)
  return () => {
    on = false
    aloud()
    heard.stop()
    night?.stop()
    cancelAnimationFrame(raf)
    ro.disconnect()
    evs.forEach(([n, f]) => cv.removeEventListener(n, f))
    el.removeEventListener('click', click)
    help.stop()
    el.classList.remove('is-pen', 'is-home')
  }
}
