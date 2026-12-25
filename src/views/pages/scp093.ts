// SCP-093 (P29): a disc that takes the colour of whoever holds it. Lay a hand on the mirror and you are standing in a
// field with no end, a rope at the belt and Control at the other end of it.
import './scp093.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { look, type Mark } from '../../ui/look'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cone, defs, disc, reel, SKY, table, thing } from './scp093-art'
import { FILE, FIND, HERE, HUE, SAY, T, x, type Find, type Hue, type SayKey } from './scp093-text'
import type { Place, Poi, World } from './scp093-world'

/** Where the hole is dug; the world file has the same number, and is only fetched when it is needed. */
const HOLE = -166

type Phase = 'table' | 'ask1' | 'ask2' | 'ready' | 'world' | 'back' | 'all'
interface Kept { seen: Hue[]; find: Find[]; rope: number }
interface Keep { phase: Phase; hue: Hue; restless: number; got: Find[]; rope: number; walked: number; pulled: boolean; place: Place; did: Set<string>; angle: number }
const ORDER: Hue[] = ['blue', 'green', 'yellow', 'red']
const kept = (): Kept => ({ seen: [], find: [], rope: 0, ...getNote<Partial<Kept>>('093.kept', {}) })
type PoiKey = keyof (typeof T)['en']['poi']
interface Stop extends Poi { id: PoiKey; /** How high the tag hangs from afar. */ up?: number; /** Never pointed at from the edge of the picture. */ quiet?: () => boolean; when?: () => boolean; go: () => void }

function mount(ctx: PageCtx, k: Keep) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.rs')
  const lab = $('.rs-lab')
  const out = $('.rs-out')
  let cv = $<HTMLCanvasElement>('canvas')
  const slip = $('.rs-slip')
  const tags = $('.rs-tags')
  const say = $('.rs-say')
  const paper = $('.rs-paper')
  const veil = $('.rs-veil')
  const rest = [...main.children].filter((e) => e !== stage) as HTMLElement[]
  const wind = loop('vento', 0)
  const hum = loop('ventilacao', 0.12)
  let w: World | null = null
  let turn = 0
  let stops: Stop[] = []
  let feed = false
  const wait = (ms: number, fn: () => void) => {
    const n = turn
    ctx.later(ms, () => n === turn && fn())
  }
  const lock = (on: boolean) => {
    document.documentElement.style.overflow = on ? 'hidden' : ''
    rest.forEach((e) => (e.inert = on))
    if (on) window.scrollTo(0, 0)
  }

  // ------------------------------------------------ Control, on the radio
  let after: (() => void) | null = null
  const radio = (key: SayKey, then?: () => void) => {
    // a passing remark never talks over a line that something is waiting on
    if (after && !then) return
    say.hidden = false
    say.innerHTML = `<b>${s.radio}</b><p>${esc(SAY[key][L])}</p>`
    if (!reduced) hush({ f: 2300, q: 2.4, dur: 0.09, vol: 0.09 }), hush({ f: 1700, q: 3, dur: 0.05, vol: 0.05, at: 0.12 })
    void voice(`093.${key}`, { through: 'radio' })
    after = then ?? null
    if (then) wait(1700 + SAY[key][L].length * 52, () => after === then && ((after = null), then()))
  }
  const tell = (t: string) => {
    say.hidden = false
    say.innerHTML = `<p class="is-eye">${esc(t)}</p>`
  }

  // ------------------------------------------------ the test room
  const dEl = $<SVGGElement>('.rs-disc')
  const mix = (h: Hue, p: number) => gsap.utils.interpolate(k.phase === 'ask2' ? '#4b8f9f' : HUE.red.ink, HUE[h].ink, Math.max(0, Math.min(1, p)))
  const paint = (c: string) => stage.style.setProperty('--d', c)
  /** Which way each side of the mirror leads. */
  const sides = (): [string, Hue, string, Hue] | null => (k.phase === 'ask1' ? [s.no, 'yellow', s.yes, 'blue'] : k.phase === 'ask2' ? [s.self, 'blue', s.other, 'green'] : null)
  const spin = (a: number) => {
    k.angle = a
    dEl.style.transform = `rotate(${a}deg)`
    dEl.querySelectorAll<SVGGElement>('.rs-r1,.rs-r2,.rs-r3').forEach((g, i) => (g.style.transform = `rotate(${a * [0, -0.7, 1.4][i]}deg)`))
    const q = sides()
    if (!q || kept().seen.length >= 3) return
    const p = Math.min(1, Math.abs(a) / 78)
    paint(mix(q[a < 0 ? 1 : 3], p * 0.85))
    main.querySelectorAll('.rs-side').forEach((e, i) => e.classList.toggle('is-near', (i ? a : -a) > 24))
  }
  const answer = (side: number) => {
    if (!sides()) return
    turn++
    hush({ f: 300, to: 900, q: 2, dur: 0.5, vol: 0.14, attack: 0.1 })
    ;[196, 294].forEach((f, i) => note({ f: f * (side ? 1.5 : 1), dur: 1.6, vol: 0.05, type: 'triangle', at: i * 0.1 }))
    const no = !side
    if (k.phase === 'ask1' && !no) {
      k.phase = 'ask2'
      return room()
    }
    k.hue = kept().seen.filter((h) => h !== 'red').length >= 3 ? 'red' : k.phase === 'ask1' ? 'yellow' : no ? 'blue' : 'green'
    k.phase = 'ready'
    room()
  }
  const room = () => {
    lab.hidden = false
    out.hidden = true
    paper.hidden = true
    lock(false)
    wind.set(0)
    hum.set(0.12)
    stage.dataset.phase = k.phase
    const old = kept()
    const last = old.seen.includes('red')
    const q = sides()
    const o = { a: k.angle }
    gsap.to(o, { a: 0, duration: reduced ? 0 : 0.7, ease: 'back.out(1.4)', onUpdate: () => (dEl.style.transform = `rotate(${o.a}deg)`) })
    k.angle = 0
    paint(k.phase === 'ready' ? HUE[k.hue].ink : k.phase === 'ask2' ? '#4b8f9f' : HUE.red.ink)
    stage.classList.toggle('is-held', ['ask1', 'ask2', 'ready'].includes(k.phase))
    $('.rs-sides').innerHTML = q ? `<button type="button" class="rs-side" data-side="0">${q[0]}</button><button type="button" class="rs-side" data-side="1">${q[2]}</button>` : ''
    const seen = old.seen.length ? `<p class="rs-seen"><span>${s.colours}:</span> ${ORDER.filter((h) => old.seen.includes(h)).map((h) => `<i style="--c:${HUE[h].ink}">${HUE[h].name[L]}</i>`).join(' ')}</p>` : ''
    const h1 = `<h1><small>SCP-093</small>${s.h}</h1>`
    const b = (id: string, t: string, quiet = false) => `<button type="button" data-do="${id}"${quiet ? ' class="is-q"' : ''}>${t}</button>`
    slip.innerHTML = q
      ? `<p class="rs-card" tabindex="-1">${k.phase === 'ask1' ? s.card1 : s.card2}</p>${k.phase === 'ask1' && !old.seen.length ? `<p class="rs-hint">${SAY.hold[L]}</p>` : ''}<p class="rs-lead" role="status">${s.turn}</p>`
      : k.phase === 'ready'
        ? `<p class="rs-card" tabindex="-1">${HUE[k.hue].name[L]}</p><p class="rs-lead" role="status">${SAY[k.hue][L]}</p><div class="rs-bs">${b('touch', s.touch)}${old.seen.length < 3 ? b('pick', s.back, true) : ''}</div>`
        : `${h1}<p class="rs-lead" role="status">${last ? s.last : s.lead}</p>${seen}<div class="rs-bs">${b('pick', old.seen.length ? s.again : s.pick)}${old.seen.length ? b('box', s.putAway, true) : ''}</div>`
    const [a, c, d] = SKY[k.hue]
    stage.style.setProperty('--sky1', a)
    stage.style.setProperty('--sky2', c)
    stage.style.setProperty('--sky3', d)
    if (k.phase === 'ready') void voice(`093.${k.hue}`, { through: 'radio' })
    if (stage.contains(document.activeElement) || k.phase !== 'table') slip.querySelector<HTMLElement>('.rs-card')?.focus({ preventScroll: true })
  }

  // ------------------------------------------------ through the mirror
  const fade = (fn: () => void) => {
    veil.classList.add('is-on')
    wait(reduced ? 0 : 520, () => {
      fn()
      wait(60, () => veil.classList.remove('is-on'))
    })
  }
  const through = async () => {
    turn++
    after = null
    k.got = []
    k.did = new Set()
    k.pulled = false
    k.rope = k.walked = 0
    k.phase = 'world'
    k.place = k.hue === 'yellow' ? 'office' : k.hue === 'red' ? 'red' : k.hue
    hush({ f: 200, to: 1600, q: 0.8, dur: 1.4, vol: 0.2, attack: 0.5 })
    note({ f: 98, to: 196, dur: 1.8, vol: 0.09, type: 'sine', attack: 0.4 })
    veil.classList.add('is-on')
    await world()
  }
  const world = async () => {
    const n = ++turn
    leaving = false
    lock(true)
    stage.dataset.phase = 'world'
    stage.dataset.hue = k.hue
    lab.hidden = true
    out.hidden = false
    try {
      const m = await import('./scp093-world')
      if (n !== turn) return
      // every trip has a canvas of its own: a used one keeps the last renderer's settings
      const next = cv.cloneNode() as HTMLCanvasElement
      cv.replaceWith(next)
      cv = next
      w = m.makeWorld(cv, k.hue, k.restless, reduced)
      w.hand(stride)
      w.tick((dt) => { last(dt); place() })
    } catch {
      w = null
      stage.classList.add('is-flat')
      if (!out.querySelector('.rs-flat')) out.insertAdjacentHTML('afterbegin', `<p class="rs-flat">${s.flat}</p>`)
    }
    if (n !== turn) return
    setFeed(false)
    const tied = k.hue === 'blue' || k.hue === 'green'
    w?.tie(tied)
    $('[data-do="pull"]').textContent = tied ? s.pull : s.turnBack
    // a change of language does not make anybody wait for it twice
    if (did('up')) k.did.add('passed'), w?.people(true)
    enter(k.place, !k.did.size)
    veil.classList.remove('is-on')
    stage.focus({ preventScroll: true })
  }
  const did = (id: string) => k.did.has(id)
  const once = (id: string, fn: () => void) => { if (!did(id)) k.did.add(id), fn() }
  const START: Record<Place, [[number, number, number], number]> = {
    blue: [[0, 0.03, 0], 0], green: [[0, 0.03, 0], -0.16], tunnel: [[0, 0, 0], 0], upstairs: [[26.9, 0, -93.7], 0], shelter: [[0, -0.08, 0.6], 0], office: [[-7.5, -0.1, -6.2], 0.14], lift: [[-0.72, -0.16, 0], -Math.PI / 2], deck: [[0.9, -0.1, 0.9], 0], desk54: [[0, 0, 3.4], 0], red: [[0, 0.1, 5.6], 0],
  }
  /** Goes to a place: what is there, what can be touched, what Control says. */
  let came = 0
  const enter = (p: Place, first = false, from?: [[number, number, number], number]) => {
    k.place = p
    came = performance.now()
    stage.dataset.place = p
    const [at, yaw] = from ?? START[p]
    w?.enter(p, at, yaw)
    setFeed(false)
    wind.set(p === 'blue' || p === 'green' ? 0.32 : p === 'upstairs' ? 0.16 : 0, 2)
    hum.set(p === 'office' || p === 'desk54' || p === 'lift' ? 0.22 : p === 'deck' || p === 'tunnel' || p === 'red' ? 0.14 : 0, 2)
    if (p === 'blue' && first) cap(x('wind over an open field', 'vento num campo aberto'))
    stops = PLACES[p]()
    marks()
    if (first) {
      radio(p === 'blue' ? 'b1' : p === 'green' ? 'g1' : p === 'office' ? 'y1' : 'r1')
      wait(9000, () => !did('walk') && !after && tell(hands.touch ? s.thumbs : s.keys))
    }
  }
  const go = (p: Place, from?: [[number, number, number], number], then?: () => void) => fade(() => (enter(p, false, from), then?.()))

  // ---- things found
  const find = (id: Find, then?: () => void) => {
    const f = FIND[id]
    sfx('papel-grande', { vol: 0.5 })
    paper.hidden = false
    paper.innerHTML = `<div class="rs-thing">${thing[id]}</div><div class="rs-typed"><h2 tabindex="-1">${f.t[L]}</h2><p>${f.d[L]}</p><small>${s.paper}</small><div class="rs-bs"><button type="button" data-take="${id}">${s.take}</button><button type="button" data-take="" class="is-q">${s.leave}</button></div></div>`
    tags.inert = true
    onPaper = then ?? null
    focusEnd(paper.querySelector('h2')!)
  }
  let onPaper: (() => void) | null = null
  const leavePaper = (id: string) => {
    if (id && !k.got.includes(id as Find)) k.got.push(id as Find), sfx('papel', { vol: 0.6 })
    paper.hidden = true
    tags.inert = false
    const f = onPaper
    onPaper = null
    stage.focus({ preventScroll: true })
    hands.resume()
    f?.()
    marks()
  }

  // ---- the large one
  let watch = 0
  const crossing = (then: () => void) => {
    if (!w) return radio(k.hue === 'green' ? 'gstill' : 'still', () => radio('still2', () => radio(k.hue === 'green' ? 'gpassed' : 'passed', then)))
    let bad = 0
    const two = k.hue === 'green'
    w.halt()
    w.giant(two ? 'two' : 'cross')
    stops = []
    marks()
    radio(two ? 'gstill' : 'still')
    cap(x('something very large dragging itself, far away', 'uma coisa muito grande se arrastando, longe'))
    w.moved()
    const n = turn
    let t = 0
    const thud = () => {
      if (n !== turn || !watch) return
      note({ f: 46, to: 34, dur: 1.5, vol: reduced ? 0.06 : 0.16, type: 'sine', attack: 0.25 })
      hush({ f: 130, to: 80, q: 0.7, dur: 1.7, vol: 0.13, attack: 0.5 })
      wait(3600, thud)
    }
    watch = window.setInterval(() => {
      if (n !== turn || document.hidden) return
      t++
      const m = w!.moved()
      // the first two seconds are for stopping
      if (t > 2) bad += m
      if (t === 11) radio('still2')
      if (bad > 2.2) {
        clearInterval(watch)
        watch = 0
        w!.giant('turn')
        w!.halt()
        radio('turned')
        k.pulled = true
        return wait(reduced ? 1500 : 5200, () => home())
      }
      if (t < 21) return
      clearInterval(watch)
      watch = 0
      k.did.add('passed')
      w!.giant('off')
      radio(two ? 'gpassed' : 'passed')
      then()
    }, 1000)
    thud()
  }
  let counted: (() => void) | null = null
  const back = (at: [number, number, number], stand: [number, number]): Stop => ({ id: 'mirror', at, stand, see: 400, go: () => home() })

  const PLACES: Record<Place, () => Stop[]> = {
    blue: () => {
      if (did('up')) return did('passed') ? [back([0, 1.3, 1.4], [0, 0.2])] : []
      return [{ id: 'hole', at: [0, 0.7, HOLE + 3.4], stand: [0, HOLE + 5.4], go: () => radio('bhole', () => {
        sfx('corrente', { vol: 0.3 })
        cap(x('a rope running over a reel', 'corda correndo num carretel'))
        for (let i = 0; i < 14; i++) hush({ f: 700 + (i % 3) * 160, q: 4, dur: 0.05, vol: 0.09, at: i * 0.16 })
        go('tunnel', undefined, () => radio('bdown'))
      }) }]
    },
    tunnel: () => [
      // somebody broke the key off in the lock; what is left of it still turns
      { id: 'bed', gaze: 1.1, at: [-1.5, 1.15, -9], stand: [-0.5, -8.9], when: () => !did('bed'), go: () => { k.did.add('bed'); sfx('metal', { vol: 0.35, rate: 1.3 }); w?.door(true); tell(s.see.key); marks() } },
      { id: 'board', gaze: 1.6, at: [-3.9, 1.7, -11.5], stand: [-3.9, -10.2], when: () => did('bed') && !did('board'), go: () => { k.did.add('board'); find('news', () => radio('bclose')) } },
      { id: 'end', gaze: 1.4, at: [0, 1.9, -24.8], stand: [0, -22.6], see: 10, when: () => !did('end') && (!did('shut') || did('face')), quiet: () => true, go: () => { k.did.add('end'); tell(s.see.end); marks() } },
      { id: 'up', at: [0.3, 1.5, 0.75], stand: [0.05, -0.2], when: () => did('bed'), go: () => {
        k.did.add('up')
        go('blue', [[0, 0, HOLE + 7.5], Math.PI], () => {
          w?.corner()
          w?.people(true)
          // the camera first, if you lift it; then what comes over the field
          let went = false
          const next = () => {
            if (went) return
            went = true
            counted = null
            crossing(() => { counted = () => {}; stops = [back([0, 1.3, 1.4], [0, 0.2])]; marks() })
          }
          counted = next
          radio('bup', () => { radio('bcam'); if (!w) return next(); wait(12000, () => !did('folk') && next()) })
        })
      } },
    ],
    green: () => did('shelter')
      ? [back([0, 1.4, 1.4], [0, 0.2])]
      : [
          { id: 'scare', gaze: 1.75, at: [-7, 2.7, -34], stand: [-5.5, -30.4], when: () => !did('scare'), go: () => { k.did.add('scare'); tell(s.see.scare); marks() } },
          { id: 'house', up: 10.6, gaze: 3.6, at: [27.2, 3.4, -87], stand: [29.4, -76.5], see: 200, when: () => !did('house'), go: () => { k.did.add('house'); sfx('porta-madeira', { vol: 0.5 }); tell(s.see.house); marks() } },
          { id: 'win', at: [26.9, 5.6, -88], stand: [27.6, -84.2], see: 14, when: () => did('house') && !did('win'), go: () => { k.did.add('win'); go('upstairs', undefined, () => radio('gwin')) } },
          { id: 'cellar', at: [19.2, 1.7, -92], stand: [17.2, -89.4], see: 32, when: () => did('house') && !did('cellar'), go: () => { k.did.add('cellar'); sfx('porta-madeira', { vol: 0.4 }); tell(s.see.cellar); wait(3600, () => go('shelter', undefined, () => radio('gcell'))) } },
        ],
    upstairs: () => [{ id: 'down', at: [28, 4.4, -91.2], go: () => go('green', [[27.6, 0, -84.2], 0.4]) }],
    shelter: () => [
      { id: 'desk', at: [1.05, 1.3, -4.2], stand: [1.1, -2.9], when: () => !did('desk'), go: () => { k.did.add('desk'); find('diary') } },
      { id: 'out', at: [-0.6, 1.7, 1.8], stand: [-0.6, 0.9], go: () => { k.did.add('shelter'); go('green', [[14.6, 0.02, -84], 0.25], () => crossing(() => { stops = PLACES.green(); marks() })) } },
    ],
    office: () => [
      { id: 'boss', gaze: 1.5, at: [-0.1, 2.2, -24], stand: [0.45, -22.7], when: () => !did('boss'), go: () => { k.did.add('boss'); marks() } },
      { id: 'folder', at: [-0.7, 1.2, -25.5], stand: [0, -24.4], see: 5, when: () => did('boss') && !did('folder'), go: () => { k.did.add('folder'); radio('ybos', () => find('folders')) } },
      { id: 'lift', gaze: 1.6, at: [7.5, 2.2, 18.8], stand: [7.5, 17.3], quiet: () => did('safe') || did('glass') || did('screen'), go: () => { sfx('elevador-porta', { vol: 0.5 }); go('lift', undefined, () => once('lift', () => radio('ylift'))) } },
      { id: 'cone', at: [-8.4, 1.05, -9.1], stand: [-7.5, -8.4], see: did('rode') ? 5.5 : 9, when: () => did('rode') || did('boss'), go: () => home() },
      { id: 'cone', at: [-10, 1.3, -9.4], stand: [-7.5, -9.2], cam: true, when: () => did('rode'), go: () => { setFeed(false); home() } },
    ],
    lift: () => {
      const ride = (p: Place, from?: [[number, number, number], number], then?: () => void) => {
        k.did.add('rode')
        sfx('botao', { vol: 0.5 })
        note({ f: 62, to: 58, dur: 2.2, vol: 0.09, type: 'triangle', attack: 0.4 })
        wait(reduced ? 200 : 1500, () => { sfx('elevador-sino', { vol: 0.4 }); go(p, from, then) })
      }
      return [
        { id: 'f54', at: [1.155, 2.03, 0.04], when: () => did('screen'), go: () => ride('desk54', undefined, () => radio('y54')) },
        { id: 'f34', at: [1.155, 1.87, -0.12], go: () => ride('office', [[7.5, 0, 17], 0], () => once('lost', () => { if (w) radio('ylost') })) },
        { id: 'f110', at: [1.155, 0.8, -0.04], when: () => !did('glass'), go: () => ride('deck', undefined, () => radio('ydeck')) },
      ]
    },
    deck: () => [
      { id: 'glass', at: [1.95, 1.15, -3.3], stand: [1.9, -2.45], when: () => !did('glass'), go: () => { k.did.add('glass'); tell(s.see.glass); marks() } },
      { id: 'screen', at: [0, 1.45, -2.4], stand: [0, -1.4], when: () => !did('screen'), go: () => { k.did.add('screen'); sfx('monitor', { vol: 0.3 }); tell(s.see.screen); marks() } },
      { id: 'lift', at: [0, 2, 3.2], stand: [0, 2], when: () => did('glass') || did('screen'), go: () => go('lift') },
    ],
    desk54: () => [
      { id: 'safe', at: [3.4, 0.75, -11], stand: [3.4, -11.9], when: () => !did('safe'), go: () => { k.did.add('safe'); sfx('metal', { vol: 0.4 }); find('book') } },
      { id: 'lift', at: [0, 1.9, 4.9], stand: [0, 3.4], go: () => go('lift') },
    ],
    red: () => [
      { id: 'pillar', at: [0, 1.9, 0.9], stand: [1.2, 3.2], when: () => !did('pillar'), go: () => { k.did.add('pillar'); tell(s.see.pillar); marks() } },
      { id: 'wall', at: [-8.2, 1.9, -1.4], stand: [-5, -0.9], when: () => !did('wall'), go: () => { k.did.add('wall'); radio('rwall', () => { find('count') }); marks() } },
      { id: 'niche', gaze: 1.6, at: [0, 2.5, 8.4], stand: [0, 6.6], when: () => did('wall'), go: () => radio('rgap', () => home()) },
    ],
  }

  // ---- what can be reached, one at a time: the thing in the crosshair
  const active = () => stops.filter((q) => (q.when?.() ?? true) && !(q.see && w!.near(q.at) > q.see) && !(q.cam && !feed))
  const reach = (q: Stop) => (q.stand ? Math.hypot(q.stand[0] - q.at[0], q.stand[1] - q.at[2]) : 3) + 1.3
  /** The nearest thing to a place in the picture, the middle if none is given. */
  const aimed = (max: number, x = 0, y = 0) => {
    let best: Stop | null = null
    let bs = max
    for (const q of active()) {
      const far = w!.near(q.at)
      const [a, b] = w!.off(q.up && far > 25 ? [q.at[0], q.up, q.at[2]] : q.at, x, y)
      const d = Math.hypot(a, b * (/^f\d/.test(q.id) ? 1 : 0.5)) - (q === pick ? 0.05 : 0)
      if (d < bs) (bs = d), (best = q)
    }
    return best
  }
  let pick: Stop | null = null
  let taut = false
  const marks = () => {
    // without a picture the things are a plain list
    tags.innerHTML = w ? '' : stops.map((q, i) => ((q.when?.() ?? true) && !q.cam ? `<button type="button" data-go="${i}">${s.poi[q.id]}</button>` : '')).join('')
  }
  /** Asked by the world at the start of every frame. */
  const stride = (dt: number): [number, number] => {
    const n = hands.step(dt)
    if (n.moving) k.did.add('walk')
    const v = k.place === 'blue' || k.place === 'green' ? 5 : 3
    return [n.x * v, n.y * v]
  }
  const place = () => {
    if (!w) return
    pick = paper.hidden && !leaving ? aimed(hands.touch ? 0.28 : hands.locked ? 0.2 : 0.42) : null
    const list: Mark[] = []
    const late = performance.now() - came > 6000
    if (!leaving) for (const q of active()) {
      const far = w.near(q.at)
      const p = w.spot(q.up && far > 25 ? [q.at[0], q.up, q.at[2]] : q.at)
      const text = s.poi[q.id]
      const id = String(stops.indexOf(q))
      if (p && p[1] > 0 && p[1] < cv.clientHeight) list.push({ id, text, x: p[0], y: p[1], on: q === pick, edge: 0, name: far > 14 || /^f\d/.test(q.id) })
      // what is out of the picture waits at the edge, once you have had time to look round by yourself
      else if (late && !q.quiet?.()) list.push({ id, text, x: 0, y: 0, on: false, edge: w.side(q.at) < 0 ? -1 : 1 })
    }
    hands.marks(list)
    hands.aim(pick ? s.poi[pick.id] : null, !!pick && w.near(pick.at) > reach(pick))
    hands.alt(feed ? s.camOff2 : s.cam2)
    if (w.taut() && !taut && !after) radio('taut'), sfx('corrente', { vol: 0.3 })
    taut = w.taut() || (taut && hands.moving)
    if (feed) {
      const h = $('.rs-home')
      const p = k.hue === 'yellow' && k.place === 'office' ? w.spot([-10, 1.2, -9.4]) : null
      h.hidden = !p
      if (p) h.style.transform = `translate(${p[0]}px, ${p[1]}px) scale(${Math.max(0.35, Math.min(3, 9 / p[2])).toFixed(2)})`
    }
  }
  /** The last door down there: open by a hand, on the picture and nowhere else, until it has been looked at. */
  let seen7 = 0
  const last = (dt: number) => {
    if (!w || k.place !== 'tunnel' || did('face')) return
    // only once you are back in the corridor: nobody gets shut in
    const out = w.near([-6, 0, -9]) > 4.95 && did('board') && paper.hidden
    if (out && !did('shut')) k.did.add('shut'), w.door(false), sfx('porta-madeira', { vol: 0.12 })
    if (!did('board') || !did('shut')) return
    w.seventh(feed)
    const [a, b] = w.off([0.4, 1.5, -26])
    if (!feed || Math.abs(a) > 0.3 || Math.abs(b) > 0.35) return
    seen7 += dt
    if (seen7 < 2.4) return
    k.did.add('face')
    w.seventh(false)
    marks()
    wait(1500, () => radio('bface'))
  }
  const visit = (i: number, eyes = false) => {
    const q = stops[i]
    if (!q) return
    k.did.add('walk')
    if (feed && !q.cam) setFeed(false)
    help.ok()
    if (!w) return q.go()
    if (q.id === 'glass') w.giant('deep')
    if (w.near(q.at) <= reach(q) && !eyes) return w.halt(), q.go()
    sfx(k.place === 'blue' || k.place === 'green' ? 'tecido' : 'passo-concreto', { vol: 0.3 })
    const m = turn
    w.walkTo(q, reduced, eyes, () => m === turn && q.go())
  }
  // the same hands as every page walked in first person
  const hands = look({
    stage, L, altKey: 'KeyC', run: () => (k.place === 'blue' || k.place === 'green' ? 1.8 : 1.4),
    live: () => k.phase === 'world' && !!w && paper.hidden && !leaving,
    turn: (a, b) => w?.look(a * (feed ? 0.76 : 1), b * (feed ? 0.76 : 1)),
    use: (keys) => {
      // a line that something waits for: the same button moves it on, and never starts it again
      if (after) return skip()
      if (pick) visit(stops.indexOf(pick), keys)
    },
    alt: () => act('cam'),
    go: (id, keys) => visit(+id, keys),
    tap: (px, py) => {
      const r = cv.getBoundingClientRect()
      const q = aimed(0.2, ((px - r.left) / r.width) * 2 - 1, 1 - ((py - r.top) / r.height) * 2)
      if (after) skip()
      else if (q) visit(stops.indexOf(q))
    },
    key: (c) => {
      if (c === 'KeyP') return act('pull'), true
    },
  })
  /** Nothing in the crosshair: the line that is being said may be cut short. */
  const skip = () => {
    const f = after
    after = null
    f?.()
  }

  // ---- the camera
  const camB = $<HTMLButtonElement>('[data-do="cam"]')
  const setFeed = (v: boolean) => {
    feed = v
    stage.classList.toggle('is-feed', v)
    camB.textContent = v ? s.camOff : s.cam
    camB.setAttribute('aria-pressed', String(v))
    $('.rs-home').hidden = true
    w?.feed(v)
    if (!v) return
    k.did.add('cam')
    sfx('monitor', { vol: 0.25 })
    hush({ f: 6200, q: 1.5, dur: 0.2, vol: 0.05 })
    // what only the picture shows, said once, when it is on the picture
    const at = k.place
    const line = at === 'blue' ? did('up') && 'bfolk' : at === 'upstairs' ? 'gfolk' : at === 'lift' && 'yfolk'
    if (line) wait(1600, () => feed && k.place === at && (at !== 'blue' || !!counted) && once('folk', () => radio(line, () => { const f = counted; counted = null; f?.() })))
  }

  // ------------------------------------------------ home again
  let leaving = false
  const home = () => {
    if (leaving) return
    leaving = true
    hands.step(0.001)
    turn++
    after = null
    if (watch) clearInterval(watch), (watch = 0)
    paper.hidden = true
    radio('home')
    sfx('corrente', { vol: 0.3 })
    for (let i = 0; i < 16; i++) hush({ f: 900 + (i % 3) * 200, q: 4, dur: 0.05, vol: 0.08, at: i * 0.18 })
    k.rope = k.hue === 'blue' || k.hue === 'green' ? Math.max(w?.rope() ?? (k.hue === 'blue' ? 194 : 96), did('bed') ? 294 : 0) : 0
    const done = () => {
      veil.classList.add('is-on')
      wait(reduced ? 0 : 520, () => {
        w?.end()
        w = null
        const o = kept()
        const n: Kept = { seen: [...new Set([...o.seen, k.hue])], find: [...new Set([...o.find, ...k.got])], rope: o.rope + k.rope }
        setNote('093.kept', n)
        record('scp-093', n.seen.length)
        k.phase = 'back'
        result()
        veil.classList.remove('is-on')
      })
    }
    stops = []
    marks()
    if (w && ['blue', 'green'].includes(k.place)) w.reel(reduced, done)
    else done()
  }
  const result = () => {
    stage.classList.remove('is-held')
    stage.dataset.phase = 'back'
    setFeedOff()
    lab.hidden = false
    out.hidden = true
    lock(true)
    paint(HUE.red.ink)
    const o = kept()
    const all = k.hue === 'red'
    const tied = k.hue === 'blue' || k.hue === 'green'
    // the rope is laid out on the floor and measured, a turn for every fifty metres
    const m = k.rope
    const loops = Math.max(1, Math.min(7, Math.round(m / 50)))
    const rope = tied ? `<svg class="rs-coil" viewBox="0 0 640 152" role="img" aria-label="${s.used.replace('{m}', String(m))}"><path pathLength="1" d="M10 128${Array.from({ length: loops }, (_, i) => { const a = 10 + (i * 560) / loops; const b = 560 / loops; return `C${a + b * 0.9} 128 ${a + b * 1.1} 22 ${a + b * 0.55} 22S${a + b * 0.1} 128 ${a + b} 128` }).join('')}H630" fill="none" stroke="#ff6a13" stroke-width="11" stroke-linecap="round"/><path d="M10 146H630" stroke="#1d2423" stroke-width="3" stroke-dasharray="2 ${(620 / Math.max(2, m / 10) - 2).toFixed(1)}"/></svg>` : `<div class="rs-conepic">${cone}</div>`
    paper.hidden = false
    const on = all ? o.find : k.got
    const what = `<ul class="rs-got">${on.map((f) => `<li>${thing[f]}<span>${FIND[f].t[L]}</span></li>`).join('')}</ul>`
    paper.innerHTML = `<div class="rs-laid${all ? ' is-all' : ''}">${on.length ? what : ''}${all ? '' : rope}</div><div class="rs-res"><p class="rs-card" tabindex="-1">${all ? s.last : tied ? s.used.replace('{m}', m.toLocaleString(L)) : s.none}</p>${k.pulled ? `<p>${s.pulled}</p>` : ''}
      ${all ? `<p class="rs-all">${s.all}</p><p>${s.total.replace('{m}', o.rope.toLocaleString(L)).replace('{n}', String(o.find.length))}</p>` : `<p>${k.got.length ? `${s.brought}: ${k.got.map((f) => FIND[f].t[L].replace(/^./, (c) => c.toLowerCase())).join(', ')}.` : s.nothing}</p><p>${s.where} ${o.seen.length >= 3 ? s.last : s.more}</p>`}
      <div class="rs-bs"><button type="button" data-do="pick">${s.again}</button><button type="button" data-do="rest" class="is-q">${s.stop}</button></div><small>${s.kept}</small></div>`
    focusEnd(paper.querySelector('.rs-card')!)
  }
  const setFeedOff = () => {
    feed = false
    stage.classList.remove('is-feed')
  }

  // ------------------------------------------------ hands
  const act = (id: string) => {
    if (id === 'pick') {
      sfx('metal', { vol: 0.2, rate: 1.4 })
      turn++
      k.phase = 'ask1'
      k.restless = 0
      const seen = kept().seen
      if (seen.filter((h) => h !== 'red').length >= 3) (k.hue = 'red'), (k.phase = 'ready')
      room()
      if (k.phase === 'ask1' && !seen.length) void voice('093.hold', { through: 'radio' })
    }
    if (id === 'touch') hands.lock(), void through()
    if (id === 'rest') (k.phase = 'table'), room()
    if (id === 'box') (setNote('093.kept', { seen: [], find: [], rope: 0 }), (k.phase = 'table'), room())
    if (id === 'cam') setFeed(!feed)
    if (id === 'pull') home()
  }
  const click = (e: Event) => {
    const t = e.target as Element
    const b = t.closest<HTMLElement>('[data-do],[data-side],[data-go],[data-take]')
    if (!b) return void (t.closest('.rs-say') && after && ((e = after as never), (after = null), (e as never as () => void)()))
    if (b.dataset.do) act(b.dataset.do)
    else if (b.dataset.side) {
      const n = +b.dataset.side
      gsap.to(k, { angle: n ? 82 : -82, duration: reduced ? 0 : 0.6, overwrite: true, onUpdate: () => spin(k.angle), onComplete: () => answer(n) })
    } else if (b.dataset.go) visit(+b.dataset.go)
    else if (b.dataset.take !== undefined) leavePaper(b.dataset.take)
  }
  // turning the disc
  let grab: { a: number; id: number } | null = null
  const at = (e: PointerEvent) => {
    const r = $('.rs-hold').getBoundingClientRect()
    return (Math.atan2(e.clientY - r.y - r.height / 2, e.clientX - r.x - r.width / 2) * 180) / Math.PI
  }
  const dDown = (e: PointerEvent) => {
    if (k.phase === 'table' || k.phase === 'back') return act('pick')
    if (!sides()) return void (k.phase === 'ready' && act('touch'))
    grab = { a: at(e), id: e.pointerId }
    $('.rs-hold').setPointerCapture(e.pointerId)
  }
  const dMove = (e: PointerEvent) => {
    if (!grab) return
    const a = at(e)
    let d = a - grab.a
    if (d > 180) d -= 360
    if (d < -180) d += 360
    grab.a = a
    // how you hold it counts too: a hand that hurries makes for a windier day
    k.restless = Math.min(1, k.restless + Math.max(0, Math.abs(d) - 3) * 0.012)
    spin(Math.max(-120, Math.min(120, k.angle + d)))
    if (Math.random() < 0.3) hush({ f: 1500, q: 5, dur: 0.03, vol: 0.03 })
    if (Math.abs(k.angle) > 88) { const n = k.angle > 0 ? 1 : 0; grab = null; answer(n) }
  }
  const dUp = () => {
    if (!grab) return
    grab = null
    if (Math.abs(k.angle) > 55) return answer(k.angle > 0 ? 1 : 0)
    help.miss()
    gsap.to(k, { angle: 0, duration: reduced ? 0 : 0.5, onUpdate: () => spin(k.angle) })
  }
  const holdEl = $('.rs-hold')
  holdEl.addEventListener('pointerdown', dDown as EventListener)
  holdEl.addEventListener('pointermove', dMove as EventListener)
  holdEl.addEventListener('pointerup', dUp)
  holdEl.addEventListener('pointercancel', dUp)
  const key = (e: KeyboardEvent) => {
    if ((e.target as Element).closest?.('input, dialog, .mn-p')) return
    if (sides() && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      e.preventDefault()
      spin(k.angle + (e.key === 'ArrowLeft' ? -16 : 16))
      hush({ f: 1500, q: 5, dur: 0.03, vol: 0.05 })
      if (Math.abs(k.angle) >= 80) answer(k.angle > 0 ? 1 : 0)
      return
    }
    if (k.phase === 'world' && e.key === 'Escape' && !paper.hidden && !document.querySelector('.mn-b[aria-expanded="true"], dialog[open]')) leavePaper('')
  }
  const size = () => w?.size()
  stage.addEventListener('click', click)
  window.addEventListener('keydown', key, true)
  window.addEventListener('resize', size)
  const help = stuck(() => {
    if (k.phase === 'table') return void (slip.querySelector('.rs-lead')!.textContent = s.idle)
    if (sides()) return void main.querySelectorAll('.rs-side').forEach((e) => e.classList.add('is-near'))
    if (k.phase !== 'world' || !w) return
    // turn towards whatever is still to be seen
    const q = stops.find((e) => (e.when?.() ?? true) && e.id !== 'cone' && !(e.see && w!.near(e.at) > e.see))
    if (k.place === 'office' && did('rode') && !feed) return radio('ylost')
    tell(did('walk') && q ? s.left2.replace('{x}', s.poi[q.id]) : hands.touch ? s.thumbs : s.keys)
  }, { after: 18, times: 8, when: () => (k.phase !== 'back' && k.phase !== 'ready' && scrollY < 200 && !watch && paper.hidden) as boolean })
  camB.textContent = s.cam

  if (k.phase === 'world') void world()
  else if (k.phase === 'back') result()
  else room()
  if (import.meta.env.DEV) (window as unknown as { __093: unknown }).__093 = { k, world: () => w, enter: (p: Place, f?: [[number, number, number], number]) => enter(p, false, f), crossing, visit, stops: () => stops }
  ctx.onEnd(() => {
    turn++
    if (watch) clearInterval(watch)
    hands.stop()
    help.stop()
    w?.end()
    w = null
    wind.stop()
    hum.stop()
    lock(false)
    window.removeEventListener('keydown', key, true)
    window.removeEventListener('resize', size)
  })
}

export const view = () => {
  setHere(...HERE)
  const k: Keep = { phase: 'table', hue: 'blue', restless: 0, got: [], rope: 0, walked: 0, pulled: false, place: 'blue', did: new Set(), angle: 0 }
  return scpPage({
    id: '093',
    body: (L) => {
      const s = T[L]
      return `<section class="rs" tabindex="-1" aria-label="${s.region}"><div class="rs-lab">${table}<div class="rs-reel" aria-hidden="true">${reel}</div>
          <div class="rs-hold"><svg viewBox="-150 -150 300 300" aria-hidden="true">${defs}${disc}</svg></div><div class="rs-sides"></div><div class="rs-slip"></div></div>
        <div class="rs-out" hidden><canvas aria-hidden="true"></canvas><i class="rs-scan" aria-hidden="true"></i><i class="rs-home" hidden aria-hidden="true"></i><div class="rs-tags"></div>
          <div class="rs-say" aria-live="polite" hidden></div><div class="rs-belt"><button type="button" data-do="cam" aria-pressed="false"></button><button type="button" data-do="pull" class="is-q">${s.pull}</button></div></div>
        <div class="rs-paper" hidden></div><i class="rs-veil" aria-hidden="true"></i></section>`
    },
    mount: (ctx) => mount(ctx, k),
    scene: (c, out, noise) => {
      const n = noise()
      const f = c.createBiquadFilter()
      const v = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 160
      v.gain.value = 0.045
      n.connect(f).connect(v).connect(out)
      n.start()
      return { nodes: [n] }
    },
    file: FILE as { about: Text[]; contain: Text[] },
    ours: x('Control’s lines, the two questions and the slips of paper were written by SCPVerse, and the tests are shorter here: a violet one, some harm done to people, and how the red one ended were left out. The light on top of the city, the rope tugged twice and the camera that finds the way back in the offices are ours. The colours, the camera that shows what the eye does not, the rope that comes back at a right angle, the farm, the offices, the notebook in the safe and the wall of discs come from the file and its test records, by NekoChris.', 'As falas do Controle, as duas perguntas e os papéis datilografados foram escritos pelo SCPVerse, e aqui os testes são mais curtos: ficaram de fora um violeta, maus-tratos a pessoas e o fim do vermelho. A luz no alto da cidade, os dois puxões na corda e a câmera que acha a volta no escritório são nossos. As cores, a câmera que mostra o que o olho não vê, a corda que volta em ângulo reto, a fazenda, os escritórios, o caderno do cofre e a parede de discos vêm da ficha e dos registros de teste, de NekoChris.'),
  })
}
