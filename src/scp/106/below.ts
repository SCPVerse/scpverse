// SCP-106: his place, under the page. Corridors that fold back on themselves: three doors in each, and he
// has already been through the rusty ones, so the least eaten door is the way on. A wrong door, or standing
// still, and he is nearer. Sudden light (two bulbs on the ceiling) sends him into the wall, and he comes out
// somewhere else. A radio still works, badly, and the time it tells is never the same. Nobody escapes: he lets go.
import * as THREE from 'three'
import type { PageCtx } from '../../ui/scp-page'
import { record } from '../../ui/game'
import { stuck } from '../../ui/here'
import { rust } from '../../data/traces'
import { bed, hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer, type Line } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { ease, flatDoor, H, HALL, holes, MOST, PAGE, world } from './below-room'

export type How = 'left' | 'out' | 'kept'
export interface Below {
  i: number
  near: number
  /** The bulbs that still work. */
  lamps: number[]
  secs: number
  seed: number
  right: number
  /** How many holes the rust has eaten in each door. This is the whole riddle. */
  eaten: number[]
  /** Somebody's writing on the wall has been noticed. */
  read: boolean
  /** What the radio has already said. */
  aired: Call[]
  /** Which kind of room this is, and the kinds still to come. A wrong door never changes it. */
  kind: number
  bag: number[]
}
export const fresh = (): Below => ({ i: 0, near: 0, lamps: [0, 1], secs: 0, seed: 1 + Math.floor(Math.random() * 90), right: 0, eaten: [], read: false, aired: [], kind: HALL, bag: [1, 2, 3, 4, 6, 7, 8, 9].map((k) => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map((k) => k[1]) })
interface Kind { /** The place, all the time. */ air: [string, number, number]; /** Now and then, far off. */ far?: [string, number, number, number?]; step: [string, number]; door: string; says: [string, string]; hear: [string, string] }
const KINDS: Kind[] = [
  { air: ['ventilacao', 0.12, 0.6], step: ['passo-concreto', 0.26], door: 'porta-metal', says: ['', ''], hear: ['air in an old duct', 'ar num duto velho'] },
  { air: ['maquina', 0.08, 0.5], far: ['vapor', 0.07, 0.7], step: ['passo-concreto', 0.26], door: 'porta-metal', says: ['Another corridor. Something is moving along inside the pipes.', 'Outro corredor. Alguma coisa anda por dentro dos canos.'], hear: ['steam and old pipes', 'vapor e canos velhos'] },
  { air: ['goteira', 0.2, 0.8], step: ['agua', 0.16], door: 'porta-metal', says: ['This one is flooded up to your ankles.', 'Este aqui está alagado até o tornozelo.'], hear: ['water dripping into water', 'água pingando na água'] },
  { air: ['vento', 0.08, 0.5], far: ['passo-madeira', 0.12, 0.7, 3], step: ['passo-madeira', 0.22], door: 'porta-metal', says: ['The corridor is upside down. The footsteps come from above.', 'O corredor está de cabeça para baixo. Os passos vêm de cima.'], hear: ['footsteps on the ceiling', 'passos no teto'] },
  { air: ['lampada', 0.12, 0.65], step: ['passo-concreto', 0.26], door: 'porta-metal', says: ['There is hardly any light in here. Something hums.', 'Quase não há luz aqui. Alguma coisa zune.'], hear: ['a dying lamp', 'uma lâmpada no fim'] },
  { air: ['chuva', 0.06, 0.6], far: ['papel-grande', 0.14, 0.6], step: ['papel', 0.2], door: 'porta-metal', says: ['These are the letters of the page, the wrong way round.', 'São as letras da página, vistas do avesso.'], hear: ['a very large sheet of paper', 'uma folha de papel enorme'] },
  { air: ['ventilacao', 0.14, 0.35], far: ['corrente', 0.09, 0.6], step: ['passo-metal', 0.2], door: 'porta-pesada', says: ['Lead-lined steel, one wall inside another. This is his cell, the way he remembers it.', 'Aço forrado de chumbo, uma parede dentro da outra. É a cela dele, do jeito que ele lembra.'], hear: ['chains, and steel settling', 'correntes, e aço estalando'] },
  { air: ['relogio', 0.2, 0.62], step: ['passo-madeira', 0.22], door: 'porta-madeira', says: ['The clocks in here run backwards.', 'Aqui os relógios andam para trás.'], hear: ['clocks, too slow', 'relógios, devagar demais'] },
  { air: ['escritorio', 0.12, 0.55], far: ['telefone', 0.035, 0.6], step: ['passo-concreto', 0.26], door: 'porta-metal', says: ['It looks like a corridor on the Site. It smells of rust.', 'Parece um corredor do Sítio. Cheira a ferrugem.'], hear: ['an office, slowed down', 'um escritório, em câmera lenta'] },
  { air: ['vento', 0.07, 0.8], far: ['porta-madeira', 0.1, 0.42], step: ['passo-madeira', 0.22], door: 'porta-madeira', says: ['Crooked floors and beams that hold nothing up. That is how they tried to confuse him.', 'Chão torto e vigas que não seguram nada. Foi assim que tentaram confundir ele.'], hear: ['timber creaking', 'madeira rangendo'] },
]
/** The radio. Nobody may be sent in after whoever he takes, time belongs to him in here, and he is never calm:
 *  three things from the file, told by somebody on duty. Same words in pesquisa/falas/106.json. */
export type Call = 'here' | 'nine' | 'tuesday' | 'beside' | 'bait'
export const CALLS: Record<Call, [string, string]> = {
  here: ['This is the Site. We can hear you. Nobody is allowed to go in and get you.', 'Aqui é o Sítio. Dá para ouvir você. Ninguém pode ir aí te buscar.'],
  nine: ['You have been gone for nine minutes.', 'Faz nove minutos que você sumiu.'],
  tuesday: ['You have been gone since Tuesday. Is that still you?', 'Você sumiu na terça-feira. Ainda é você?'],
  beside: ['You are standing right here, next to me. You have not gone down yet.', 'Você está aqui, do meu lado. Você ainda nem desceu.'],
  bait: ['He went quiet? Then it is bait. He is never calm.', 'Ele ficou quieto? Então é isca. Ele nunca está calmo.'],
}
/** Which corridor each one arrives in. The one about bait comes after the first bulb. */
const AT: (Call | undefined)[] = [undefined, 'here', 'nine', 'tuesday', 'beside']
/** Holes in the cleanest door, the next one and the worst: plain at first, then closer together. */
const ROOMS = [[0, 6, 10], [1, 6, 9], [1, 5, 9], [2, 6, 8], [3, 6, 8], [3, 5, 7]]
const T = {
  en: {
    label: 'The place under the page', radio: 'Radio', hiss: 'the radio crackles', doors: ['Left', 'Ahead', 'Right'], leave: 'Back to the page', lamp: 'Switch this bulb on', dead: 'Burnt-out bulb', start: 'Three doors. Somebody has already been through some of them.',
    at: ['You are alone in here. For now.', 'There is somebody behind the door {s}.', 'He is coming out of the wall.', 'He is in here with you.', 'He is within reach of you.'],
    side: ['on the left', 'ahead', 'on the right'], hint: 'He avoids sudden light.', wrong: 'The same corridor, with more rust.', right: 'Another corridor.', gone: 'He went into the wall.', back: 'He went into the wall and is already coming out again.', none: 'Both bulbs are burnt out.', idle: 'You stood still too long.',
    wall: ['HE USES THE ROTTEN ONES', 'TAKE THE CLEANEST DOOR'], found: 'Somebody scratched the wall before you: “He uses the rotten ones. Take the cleanest door.”',
    out: ['The last door has no rust at all.', 'He was holding it open for you.'], kept: ['He has you.', 'There is no telling for how long.', 'Then he opens his hand.'],
    aria: 'A decaying corridor that ends in three doors, some more eaten by rust than others',
  },
  'pt-BR': {
    label: 'O lugar embaixo da página', radio: 'Rádio', hiss: 'o rádio chia', doors: ['Esquerda', 'Em frente', 'Direita'], leave: 'Voltar à página', lamp: 'Acender esta lâmpada', dead: 'Lâmpada queimada', start: 'Três portas. Alguém já passou por algumas delas.',
    at: ['Você está só aqui. Por enquanto.', 'Tem alguém atrás da porta {s}.', 'Ele está saindo da parede.', 'Ele está aqui dentro com você.', 'Ele está ao alcance de você.'],
    side: ['da esquerda', 'da frente', 'da direita'], hint: 'Ele evita luz repentina.', wrong: 'O mesmo corredor, com mais ferrugem.', right: 'Outro corredor.', gone: 'Ele entrou na parede.', back: 'Ele entrou na parede e já está saindo de novo.', none: 'As duas lâmpadas queimaram.', idle: 'Você ficou tempo demais no mesmo lugar.',
    wall: ['ELE USA AS PODRES', 'VÁ PELA MAIS LIMPA'], found: 'Alguém riscou a parede antes de você: “Ele usa as podres. Vá pela mais limpa.”',
    out: ['A última porta não tem ferrugem nenhuma.', 'Ele estava segurando ela aberta para você.'], kept: ['Ele pegou você.', 'Não dá para saber por quanto tempo.', 'Depois ele abre a mão.'],
    aria: 'Um corredor apodrecido que termina em três portas, umas mais comidas pela ferrugem que as outras',
  },
}
/** The door in words, for whoever does not see it. The count makes two doors never sound the same. */
const doorWords = (n: number, L: 'en' | 'pt-BR') => {
  const k = n < 1 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 8 ? 3 : 4
  const w = L === 'en' ? ['almost clean door', 'door with a little rust', 'rusty door', 'very rusty door', 'door eaten away by rust'][k] : ['porta quase limpa', 'porta com pouca ferrugem', 'porta enferrujada', 'porta muito enferrujada', 'porta comida pela ferrugem'][k]
  return n ? `${w}, ${n} ${L === 'en' ? (n > 1 ? 'holes' : 'hole') : n > 1 ? 'furos' : 'furo'}` : w
}
/** The visitor's radio, small, beside what it says. */
const SET = '<svg class="ob-set" viewBox="0 0 26 40" aria-hidden="true"><path d="M20 13V1" stroke="#e8a75c" stroke-width="3" stroke-linecap="round"/><rect x="2" y="11" width="22" height="28" rx="4" fill="#e8a75c"/><path d="M7 18h12M7 22h12M7 26h12" stroke="#17251d" stroke-width="2.200" stroke-linecap="round"/><circle cx="9" cy="33" r="2.600" fill="#17251d"/><circle class="ob-led" cx="18" cy="33" r="2.200" fill="#c5301f"/></svg>'
const bulb = '<svg viewBox="0 0 60 190" aria-hidden="true"><path d="M30 0v112" stroke="#0c100d" stroke-width="4"/><path d="M21 108h18v20H21z" fill="#26241d"/><path class="ob-gs" d="M22 127h16c1 10 17 15 17 33a25 25 0 0 1-50 0c0-18 16-23 17-33z"/><path class="ob-fi" d="M26 129l-5 28 5-7 4 8 4-8 5 7-5-28"/><path class="ob-sh" d="M13 164q-1-11 8-18"/></svg>'
/** Opens the place over the page. `done` says how they came back: by the button, let go, or kept a while. */
export function openBelow(ctx: PageCtx, host: HTMLElement, st: Below, on: { done: (how: How) => void }): () => void {
  const { L, reduced } = ctx
  const s = T[L]
  const el = document.createElement('div')
  el.className = 'ob'
  el.setAttribute('role', 'dialog')
  el.setAttribute('aria-modal', 'true')
  el.setAttribute('aria-label', s.label)
  el.innerHTML = `<canvas role="img" aria-label="${s.aria}"></canvas>
    <div class="ob-b">${[0, 1].map((i) => `<button type="button" data-l="${i}">${bulb}</button>`).join('')}</div>
    <div class="ob-hud"><p class="ob-l" role="status"></p>
      <div class="ob-d">${s.doors.map((d, i) => `<button type="button" data-d="${i}"><b aria-hidden="true"></b><span>${d}</span></button>`).join('')}</div>
      <button type="button" class="ob-x">${s.leave}</button></div><div class="ob-k" role="status"></div>`
  host.append(el)
  const $ = <E extends HTMLElement>(q: string) => el.querySelector<E>(q)!
  const hud = $('.ob-hud')
  const cv = $<HTMLCanvasElement>('canvas')
  const bulbs = [...el.querySelectorAll<HTMLButtonElement>('.ob-b button')]
  const black = $('.ob-k')
  let w: ReturnType<typeof world> | null = null
  try {
    w = world(cv, s.wall)
  } catch {
    el.classList.add('is-flat')
  }
  let busy = false
  let over = false
  let leaving: How = 'left'
  let cutIn = 1
  let idle = 0
  let side = 1
  let behind = 0
  let out = 0
  /** The light is on him: he is going into the wall. */
  let sink = 0
  let raf = 0
  let last = performance.now()
  let walk: { t: number; dur: number; from: THREE.Vector3; to: THREE.Vector3; fade: [number, number]; door?: number; end: () => void } | null = null
  const aim = { x: 0, y: 1.6, tx: 0, ty: 1.6, own: 0 }
  const timers: number[] = []
  const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
  const words = (i: number) => `${s.doors[i]}: ${doorWords(st.eaten[i], L)}`
  /** `doors` also reads the three doors out loud, for whoever cannot see them. */
  const say = (a: string, doors = false, alone = false) => {
    const where = alone ? '' : st.near || !a ? s.at[Math.min(4, st.near)].replace('{s}', s.side[behind]) : ''
    const hint = st.near === 2 && st.lamps.length ? s.hint : ''
    const l = $('.ob-l')
    l.textContent = [a, where, hint].filter(Boolean).join(' ')
    if (doors) {
      const more = document.createElement('span')
      more.className = 'sr-only'
      more.textContent = ` ${[0, 1, 2].map(words).join('. ')}.`
      l.append(more)
    }
  }
  // ---- what this room sounds like
  let air: Layer | null = null
  let heard = -1
  let farT = 0
  const tune = () => {
    if (heard === st.kind) return
    heard = st.kind
    air?.stop(1.6)
    const [name, vol, rate] = KINDS[st.kind].air
    air = loop(name, vol, { rate })
    farT = 3 + Math.random() * 3
  }
  /** Something of this room, a long way off. */
  const farOff = () => {
    farT = 7 + Math.random() * 6
    const f = KINDS[st.kind].far
    if (!f) return
    const pan = Math.random() * 1.6 - 0.8
    for (let i = 0; i < (f[3] ?? 1); i++) sfx(f[0], { vol: f[1], rate: f[2], at: i * 0.62, pan: pan * (1 - i * 0.3) })
  }
  // ---- the radio: it takes the line on the screen, and nothing moves while it talks
  let onAir: Line | null = null
  let airing = false
  let airT = 0
  const hangUp = () => {
    clearTimeout(airT)
    onAir?.stop()
    onAir = null
    airing = false
    el.classList.remove('is-radio')
  }
  const call = (c: Call | undefined, wait: number) => {
    if (!c || st.aired.includes(c)) return
    clearTimeout(airT)
    airT = window.setTimeout(async () => {
      if (busy || over || menuOpen()) return
      st.aired.push(c)
      airing = true
      const words = CALLS[c][L === 'en' ? 0 : 1]
      const l = $('.ob-l')
      l.innerHTML = `${SET}<span class="sr-only">${s.radio}: </span><span></span>`
      l.lastElementChild!.textContent = `“${words}”`
      el.classList.add('is-radio')
      for (const at of [0, 0.16, 0.42]) hush({ f: 2700, to: 1500, q: 0.7, dur: 0.22, vol: 0.09, at })
      cap({ en: T.en.hiss, 'pt-BR': T['pt-BR'].hiss })
      const id = airT
      const v = await voice(`106.${c}`, { through: 'radio', vol: 0.9 })
      if (airT !== id || !airing) return v.stop()
      onAir = v
      airT = window.setTimeout(() => {
        hangUp()
        hush({ f: 1900, to: 900, q: 0.8, dur: 0.16, vol: 0.07 })
        if (!busy && !over) say('', true)
      }, v.on ? v.seconds * 1000 + 900 : 2600 + words.length * 65)
    }, wait)
  }
  const lamps = () => {
    bulbs.forEach((b, i) => {
      const dead = !st.lamps.includes(i)
      b.classList.toggle('is-out', dead)
      b.toggleAttribute('aria-disabled', dead)
      b.setAttribute('aria-label', dead ? s.dead : s.lamp)
    })
    el.classList.toggle('is-near', st.near >= 2)
  }
  const place = () => {
    el.classList.toggle('is-near', st.near >= 2)
    // behind a door he has used: never the clean one
    if (behind === st.right) behind = [0, 1, 2].filter((i) => i !== st.right)[st.seed % 2]
    if (!w) return
    const h = w.him
    h.visible = st.near > 0
    const half = w.u.uW.value
    const t = w.tall
    const spot = ([[0, 0], [((behind - 1) * w.sp * 7.6) / 7, -0.6], [side * (t ? half - 0.28 : w.sp + 1.25), 0.04], [side * (half - (t ? 0.3 : 0.55)), t ? 1.1 : 1.7], [side * (t ? 1.06 : 2.05), t ? 3.6 : 4.1]] as const)[Math.min(4, st.near)]
    // whole, and never half outside the picture
    const x = st.near > 1 ? Math.sign(spot[0]) * Math.min(Math.abs(spot[0]), w.span(spot[1]) - 0.54) : spot[0]
    // where the corridor is upside down, he walks on what is the floor for him
    const over = st.kind === 3 && st.near > 1
    h.position.set(x, over ? H - 1 : 1, spot[1])
    h.scale.set(side, over ? -1 : 1, 1)
    h.rotation.y = st.near > 2 ? -side * 0.3 : 0
    w.mu.uWall.value = st.near === 2 ? 1 : 0
    w.prints(st.near, side, behind)
    // Nothing jumps: he is always there already, or arriving out of the wall over three seconds.
    out = reduced ? 1 : 0
  }
  const nearer = (why: string, doors = false) => {
    st.near++
    idle = 0
    if (st.near >= 5) return finish('kept')
    // he never stands in front of the clean door
    side = st.right === 0 ? 1 : st.right === 2 ? -1 : Math.random() < 0.5 ? -1 : 1
    place()
    say(why, doors)
    hush({ f: 180, to: 90, q: 3, dur: 1.7, vol: 0.12 + st.near * 0.05, attack: 0.5, pan: side * 0.6 })
    note({ f: 55, to: 41, dur: 2.4, vol: 0.05 + st.near * 0.02, type: 'triangle', attack: 0.7 })
    cap({ en: 'something wet moves over the wall', 'pt-BR': 'algo molhado se arrasta pela parede' }, side * 0.7)
  }
  /** Draws the corridor they are standing in. */
  const show = () => {
    const worse = Math.max(0, st.eaten.reduce((a, b) => a + b, 0) - ROOMS[st.i].reduce((a, b) => a + b, 0))
    tune()
    w?.set(st.kind, st.seed, Math.min(0.2, worse * 0.03))
    w?.rust(st.seed, st.eaten)
    if (w) w.cut.material.uniforms.uOn.value = st.read ? 1 : 0
    if (w) w.u.uClock.value = st.read ? 0 : 1
    el.querySelectorAll<HTMLElement>('[data-d]').forEach((e, i) => {
      e.setAttribute('aria-label', words(i))
      if (!w) e.querySelector('b')!.innerHTML = flatDoor(holes(st.seed, i, st.eaten[i]))
    })
    idle = 0
    lamps()
    place()
  }
  const next = () => {
    st.seed++
    st.kind = st.i ? (st.i === ROOMS.length - 1 ? PAGE : (st.bag.pop() ?? HALL)) : HALL
    const was = st.right
    // the way on is not in the same place three times running
    st.right = Math.floor(Math.random() * 3)
    if (st.right === was && st.i) st.right = (was + 1 + Math.floor(Math.random() * 2)) % 3
    const [good, mid, bad] = ROOMS[st.i]
    const flip = Math.random() < 0.5
    st.eaten = [0, 1, 2].map((i) => (i === st.right ? good : ((i - st.right + 3) % 3 === 1) === flip ? mid : bad))
  }
  /** The same corridor again: everything has had longer to rust, and the door they used most of all. */
  const again = (d: number) => {
    st.eaten = st.eaten.map((n, i) => (i === st.right ? n : Math.min(MOST, n + (i === d ? 2 : 1))))
  }
  const help = stuck(() => {
    if (st.read) return
    st.read = true
    cutIn = reduced ? 1 : 0
    if (w) w.cut.material.uniforms.uOn.value = cutIn
    // the writing needs the wall: the clock over the doors is not there any more
    if (w) w.u.uClock.value = 1 - cutIn
    for (let i = 0; i < 4; i++) hush({ f: 3400, to: 2100, q: 5, dur: 0.16, vol: 0.08, at: i * 0.24 })
    cap({ en: 'something scratches the plaster', 'pt-BR': 'algo arranha o reboco' })
    $('.ob-l').textContent = s.found
  }, { after: 12, when: () => !busy && !over && !airing && !st.read && !menuOpen() })
  const go = (d: number) => {
    if (busy || over) return
    hangUp()
    busy = true
    const ok = d === st.right
    const k = KINDS[st.kind]
    for (let i = 0; i < 4; i++) sfx(k.step[0], { vol: k.step[1] * (1 - i * 0.14), at: i * 0.36, pan: (d - 1) * 0.12 * i })
    // the more it is eaten, the lower it groans
    sfx(k.door, { vol: 0.3, rate: 1 - st.eaten[d] * 0.035, at: 0.62, pan: (d - 1) * 0.5 })
    const arrive = () => {
      if (ok) st.i++
      if (st.i >= ROOMS.length) return finish('out')
      note({ f: ok ? 196 : 73, to: ok ? 196 : 58, dur: 1.4, vol: ok ? 0.05 : 0.09, type: 'triangle', attack: 0.05 })
      if (w) w.cam.position.set(0, 1.62, 8.1)
      if (ok) {
        next()
        show()
        const k = KINDS[st.kind]
        say(k.says[L === 'en' ? 0 : 1] || s.right, true)
        cap({ en: k.hear[0], 'pt-BR': k.hear[1] })
        help.ok()
      } else {
        again(d)
        behind = d
        show()
        nearer(s.wrong, true)
      }
      if (over) return
      const free = () => {
        busy = false
        if (!ok) help.miss()
        else call(AT[st.i], 3600)
      }
      if (reduced || !w) return free()
      walk = { t: 0, dur: 0.9, from: w.cam.position.clone(), to: new THREE.Vector3(0, 1.62, 7), fade: [0, 1], end: free }
    }
    if (reduced || !w) return arrive()
    if (d === behind) w.open()
    aim.own = 0
    aim.tx = (d - 1) * w.sp
    walk = { t: 0, dur: 1.6, from: w.cam.position.clone(), to: new THREE.Vector3((d - 1) * w.sp, 1.62, 0.5), fade: [1, 0], door: d, end: arrive }
  }
  const light = (i = st.lamps[0]) => {
    if (busy || over) return
    if (!st.lamps.length) return say(s.none)
    if (!st.lamps.includes(i)) return
    const b = bulbs[i]
    st.lamps = st.lamps.filter((l) => l !== i)
    const had = st.near
    hangUp()
    sink = had && !reduced ? 1 : 0
    st.near = Math.max(0, st.near - 2)
    idle = 0
    b.classList.add('is-lit')
    sfx('botao', { vol: 0.3 })
    note({ f: 120, dur: 1.6, vol: 0.04, type: 'sawtooth' })
    cap({ en: 'a bulb buzzes and burns out', 'pt-BR': 'uma lâmpada zune e queima' })
    // calm mode: the same light, without the burst
    if (w) w.u.uFlash.value = reduced ? 0.35 : 1.1
    if (had) hush({ f: 260, to: 90, q: 3, dur: 0.9, vol: 0.16, attack: 0.05, pan: side * 0.6 })
    later(700, () => {
      b.classList.remove('is-lit')
      lamps()
      // into one wall, out of another
      sink = 0
      if (st.right === 1) side = -side
      if (st.near === 1) behind = [0, 1, 2].filter((i) => i !== st.right && i !== behind)[0]
      place()
      if (busy || over) return
      say(had ? (st.near === 2 ? s.back : s.gone) : '', false, st.near === 2)
      if (had) call('bait', 3200)
    })
  }
  /** Nobody finds the way out of here. Either way it is his hand that opens. */
  const finish = (how: 'out' | 'kept') => {
    if (over) return
    hangUp()
    over = busy = true
    leaving = how
    help.stop()
    hud.inert = $('.ob-b').inert = true
    rust()
    if (how === 'out') record('scp-106', Math.max(1, Math.round(st.secs)), 'best', 'low')
    note(how === 'out' ? { f: 98, to: 92, dur: 4, vol: 0.07, type: 'triangle', attack: 1 } : { f: 48, to: 36, dur: 4, vol: 0.12, type: 'triangle', attack: 0.8 })
    const tell = () => {
      el.classList.add('is-dark')
      const lines = s[how]
      lines.forEach((t, i) => later(300 + i * 2300, () => {
        const p = document.createElement('p')
        p.textContent = t
        black.append(p)
        if (how === 'kept' || i) hush({ f: 140, to: 70, q: 2, dur: 1.4, vol: 0.12, attack: 0.4 })
      }))
      later(300 + lines.length * 2300 + 500, () => close(how))
    }
    if (w && !reduced && how === 'kept') walk = { t: 0, dur: 1.8, from: w.cam.position.clone(), to: w.cam.position.clone(), fade: [1, 0], end: tell }
    else tell()
  }

  const menuOpen = () => !!document.querySelector('.mn-b[aria-expanded="true"]')
  const fit = () => {
    w?.size(innerWidth > 900 ? hud.offsetHeight * 0.7 : hud.offsetHeight)
    if (w) place()
  }
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.1, (now - last) / 1000)
    last = now
    if (!over && !document.hidden && !menuOpen()) {
      st.secs += dt
      if (!busy && !airing) idle += dt
      if ((farT -= dt) < 0) farOff()
      if (w && !reduced) w.u.uT.value += dt
      // in calm mode nothing hurries you: he moves only when you do
      if (idle > 22 && !reduced && !busy) nearer(s.idle)
    }
    if (!w || (document.hidden && !walk) || el.classList.contains('is-dark')) return
    if (walk) {
      const k = walk
      k.t = Math.min(1, k.t + dt / k.dur)
      w.cam.position.lerpVectors(k.from, k.to, ease(k.t))
      w.cam.position.y = 1.62 + Math.abs(Math.sin(k.t * k.dur * 8.5)) * 0.035
      if (k.door !== undefined) w.doors[k.door].hinge.rotation.y = ease(Math.max(0, Math.min(1, (k.t - 0.3) / 0.6))) * 1.5
      w.u.uFade.value = k.fade[0] > k.fade[1] ? 1 - Math.max(0, (k.t - 0.6) / 0.4) : k.t
      if (k.t >= 1) {
        walk = null
        k.end()
      }
    }
    if (st.read && cutIn < 1) {
      cutIn = Math.min(1, cutIn + dt / 1.6)
      w.cut.material.uniforms.uOn.value = cutIn
      w.u.uClock.value = 1 - cutIn
    }
    w.u.uFlash.value *= Math.pow(0.12, dt)
    if (w.u.uFlash.value < 0.01) w.u.uFlash.value = 0
    out = sink ? Math.max(0, out - dt / 0.55) : Math.min(1, out + dt / 3)
    w.mu.uOut.value = st.near === 2 ? out * 0.86 : out
    // left alone, the lamp looks from door to door by itself
    if (!aim.own && !walk && !reduced) aim.tx = Math.sin(now / 1500) * w.sp * 1.1
    aim.own = Math.max(0, aim.own - dt)
    aim.x += (aim.tx - aim.x) * Math.min(1, dt * 6)
    aim.y += ((aim.own ? aim.ty : 1.5) - aim.y) * Math.min(1, dt * 6)
    w.u.uCone.value = reduced ? 0.55 : 0.88
    w.render(aim)
  }
  const spot = (e: { clientX: number; clientY: number }) => {
    const v = new THREE.Vector3((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2, 0.5).unproject(w!.cam).sub(w!.cam.position)
    const k = -w!.cam.position.z / v.z
    return { x: w!.cam.position.x + v.x * k, y: w!.cam.position.y + v.y * k }
  }
  const hit = (e: MouseEvent) => {
    if (!w || busy) return -1
    const p = spot(e)
    const d = Math.round(p.x / w.sp) + 1
    return d >= 0 && d < 3 && Math.abs(p.x - (d - 1) * w.sp) < 0.62 && p.y > -0.2 && p.y < 2.35 ? d : -1
  }
  const move = (e: PointerEvent) => {
    if (!w) return
    const p = spot(e)
    aim.tx = Math.max(-5, Math.min(5, p.x))
    aim.ty = Math.max(0, Math.min(3.4, p.y))
    aim.own = e.pointerType === 'mouse' ? 4 : 2
    cv.style.cursor = hit(e) >= 0 ? 'pointer' : ''
  }
  const close = (how: How) => {
    end()
    on.done(how)
  }
  const key = (e: KeyboardEvent) => {
    // the menu above is still in reach: its keys are its own
    if (e.defaultPrevented || menuOpen() || document.querySelector('dialog[open]') || (e.target as HTMLElement | null)?.closest?.('input, textarea, select')) return
    if (e.key === 'Escape') return close(leaving)
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if ('123'.includes(e.key)) go(Number(e.key) - 1)
    if (e.key.toLowerCase() === 'l') light()
  }
  el.addEventListener('pointermove', move)
  cv.addEventListener('click', (e) => {
    const d = hit(e)
    if (d >= 0) go(d)
  })
  el.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (t?.dataset.d) go(Number(t.dataset.d))
    if (t?.dataset.l) light(Number(t.dataset.l))
    if (t?.classList.contains('ob-x')) close('left')
  })
  window.addEventListener('keydown', key)
  window.addEventListener('resize', fit)
  const quiet = bed((c, o) => {
    // under every room, the same low chord, slightly out. What each room adds is in KINDS
    const nodes: AudioScheduledSourceNode[] = []
    for (const [f, v] of [[41.2, 0.06], [61.9, 0.024], [87.6, 0.01]]) {
      const a = c.createOscillator()
      const g = c.createGain()
      a.type = 'triangle'
      a.frequency.value = f
      g.gain.value = v
      a.connect(g).connect(o)
      a.start()
      nodes.push(a)
    }
    return { nodes }
  })
  let ended = false
  const end = () => {
    if (ended) return
    ended = true
    hangUp()
    cancelAnimationFrame(raf)
    timers.forEach(clearTimeout)
    help.stop()
    window.removeEventListener('keydown', key)
    window.removeEventListener('resize', fit)
    quiet()
    air?.stop(0.8)
    w?.end()
    el.remove()
  }
  const first = !st.eaten.length
  if (first) next()
  fit()
  if (w) w.cam.position.set(0, 1.62, 7)
  show()
  say(first ? s.start : '', true)
  raf = requestAnimationFrame(frame)
  $('[data-d="1"]').focus({ preventScroll: true })
  if (import.meta.env.DEV) (window as unknown as { __106: unknown }).__106 = { st, near: (n: number) => ((st.near = n), place(), say('')), idle: () => (idle = 99), call: (c: Call) => call(c, 0), kind: (k: number) => ((st.kind = k), show(), say(KINDS[k].says[L === 'en' ? 0 : 1] || s.right)) }
  return end
}
