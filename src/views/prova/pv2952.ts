// SCP-2952: the chapter "Here, boy", on trial at #/prova/2952. Three days in a garage in Portland with the front end of a
// corgi of thirty thousand kilometres, and one gesture: pull towards you. It asks him to come, then to stay calm, then to
// come when he may. This file is the order of the story and the hand (pesquisa/capitulos/2952.md). He is painted in
// pv2952-dog.ts, the garage in pv2952-room.ts, his side from close by in pv2952-fur.ts; the words are in pv2952-words.ts.
import './pv2952.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { voice, hush as quiet, type Line } from '../../audio/samples'
import { scpById, scps } from '../../data/scps'
import * as A from './pv2952-sound'
import { body, clamp, dog, flank, front, headAt, mix, ss, X, Y, Zof, type Dog, type Pt } from './pv2952-dog'
import * as R from './pv2952-room'
import { Fur, type Kind } from './pv2952-fur'
import { mole, pie } from './pv2952-mole'
import { CAP, END, NAME, SAY, SHEET, SIGN, UI, type SayKey, type SignKey, type Text } from './pv2952-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
// Until the coordinator writes 2952 into src/data/scps.ts, the page brings its own line. It goes away by itself then.
if (!scpById('2952')) scps.push({ id: '2952', cls: 'safe', author: 'AbsentmindedNihilist', route: null, site: null, name: x('Conveyance Of Regional Gwerin Internationally', 'Transporte Internacional de Gwerin Regionais'), hook: x('A corgi more than 30,000 km long. He will not leave his spot, and there is a timetable.', 'Um corgi com mais de 30 mil quilômetros. Ele não sai do lugar, e existe uma tabela de horários.') })

const SAVE = 'pv2952.save', ENDS = 'pv2952.ends'
type At = 'd1' | 'plate' | 'sleep' | 'd2' | 'toys' | 'form' | 'night' | 'd3' | 'door' | 'stone' | 'last' | 'done'
type EndKey = 'step' | 'tape' | 'mole'
const ORDER: At[] = ['d1', 'plate', 'sleep', 'd2', 'toys', 'form', 'night', 'd3', 'door', 'stone', 'last', 'done']
interface Save { at: At; end?: EndKey }
const STOP = R.LINE + 0.07

export const view = () => {
  setHere(
    x('Grady is a corgi who comes out of a wall. Call him: put your finger on the floor in front of him and pull it towards you. A quick hand cheers him up, a slow one calms him down.', 'Grady é um corgi que sai de uma parede. Para chamar, ponha o dedo no chão na frente dele e puxe para você. Mão rápida anima, mão devagar acalma.'),
    x('What is on the floor can be dragged. The television shows what Nando writes, as often as you like. On a keyboard: Tab goes from thing to thing, the down arrow calls and strokes, Enter uses.', 'O que está no chão dá para arrastar. A televisão mostra de novo o que o Nando escreveu. No teclado: Tab passa de uma coisa a outra, a seta para baixo chama e faz carinho, Enter usa.'),
  )
  return scpPage({
    id: '2952', trial: true, title: 'SCP-2952 · SCPVerse',
    body: (L) => `<section class="gd" aria-labelledby="gd-h"><h1 id="gd-h" class="sr-only">SCP-2952: ${esc(UI.title[L])}</h1><canvas class="gd-cv" role="img" aria-label="${esc(UI.pic[L])}"></canvas>
      <div class="gd-hand" tabindex="0" role="button" aria-label="${esc(UI.call[L])}"></div><div class="gd-hots"></div>
      <div class="gd-say" hidden><b></b><p></p></div><p class="sr-only gd-sr" role="status"></p><div class="gd-over" hidden></div></section>`,
    mount: play,
    file: {
      about: [
        x('A male Pembroke Welsh Corgi more than 30,000 kilometres long. The head and front legs are in Portland, Oregon; the hindquarters are in rural Japan. What is done at one end is felt at the other at once.', 'Um corgi galês de Pembroke, macho, com mais de 30 mil quilômetros. A cabeça e as patas da frente ficam em Portland, no Oregon; o traseiro, numa área rural do Japão. O que se faz numa ponta, a outra sente na mesma hora.'),
        x('At set times, small openings appear along his sides at 324 known places. People about three centimetres tall get off and others get on. At first they showed only on film, in shadows and in footprints.', 'Em horários certos, pequenas aberturas surgem nas laterais dele, em 324 lugares conhecidos. Gente de uns três centímetros desce e outra embarca. No começo, só apareciam em filme, em sombras e em pegadas.'),
        x('When the Foundation buried the openings, the project director was replaced by a mole. He came back two weeks after the openings were cleared.', 'Quando a Fundação enterrou as aberturas, o diretor do projeto foi trocado por uma toupeira. Voltou duas semanas depois de liberarem as aberturas.'),
      ],
      contain: [
        x('He is disguised along the way: inside walls, under fields, as an internet cable at sea. The openings stay clear and are watched from afar.', 'Ele é disfarçado pelo caminho: dentro de paredes, debaixo de campos, como cabo de internet no mar. As aberturas ficam livres e vigiadas de longe.'),
        x('While an opening is being cleared, a small meal is left there at sunrise and sunset, with an apology in Welsh and the date it reopens. Playing with the head end is recommended.', 'Enquanto uma abertura está sendo liberada, deixa-se ali uma pequena refeição ao nascer e ao pôr do sol, com um pedido de desculpas em galês e a data de reabertura. Brincar com a cabeça é recomendado.'),
      ],
    },
    ours: x('SCPVerse creations: Nando and his signs, the garage, the tape, the pie, and the reason he stays put, which the file never gives. In the file the kidney stones appear in January 2017 and only one stop closes. The step past five metres is ours, and so is you becoming a mole for a day: in the file, that happened to the director. The travellers’ lines are shown translated; the file says they speak only Welsh.', 'Criação do SCPVerse: Nando e os cartazes, a garagem, a faixa, a torta e o motivo de ele não sair do lugar, que a ficha nunca dá. Na ficha, as pedras no rim aparecem em janeiro de 2017 e só uma parada fecha. O passo além dos cinco metros é nosso. Você virar toupeira por um dia também: na ficha, isso foi com o diretor. As falas dos passageiros aparecem traduzidas; a ficha diz que eles só falam galês.'),
  })
}

/** Changing the language or the calm mode builds the page again: a visit in January goes on being one. */
let january = false

function play(ctx: PageCtx): void {
  const { main, L, onEnd } = ctx, calm = ctx.reduced, root = ctx.root
  const q = new URLSearchParams(location.search), fast = Math.max(1, Number(q.get('fast')) || 1), stuckAt = Number(q.get('stuck')) || 0
  const $ = <E extends HTMLElement>(s: string) => main.querySelector<E>(s)!
  const stage = $('.gd'), cv = $('.gd-cv') as unknown as HTMLCanvasElement, c = cv.getContext('2d')!, handEl = $('.gd-hand'), hots = $('.gd-hots'), sayEl = $('.gd-say'), sr = $('.gd-sr'), over = $('.gd-over')
  let gone = false
  onEnd(() => { gone = true; quiet() })
  const save: Save = { at: 'd1', ...getNote<Partial<Save>>(SAVE, {}) }
  if (!ORDER.includes(save.at)) save.at = 'd1'
  const keep = (at: At, end = save.end) => { save.at = at; save.end = end; setNote(SAVE, { at, end }); root.dataset.at = at }
  const closed = (e: EndKey) => { const a = getNote<string[]>(ENDS, []); setNote(ENDS, [...(Array.isArray(a) ? a.filter((v) => v !== e) : []), e]) }
  const air = A.air(); onEnd(() => air.stop())

  // ------------------------------------------------ the picture
  let l = R.lay(900, 700), back = document.createElement('canvas'), dpr = 1
  const w = R.world(), fur = new Fur()
  let d: Dog = dog(...l.home)
  let mode: 'room' | 'fur' = 'room', veil = 0
  const size = () => {
    const W = stage.clientWidth, H = stage.clientHeight
    if (!W || !H) return
    const was = l
    dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr)
    l = R.lay(W, H); back = R.still(l, dpr); fur.size(W, H)
    if (Math.hypot(d.x - was.home[0], d.z - was.home[1]) < 0.4 || !d.z) { d.x = l.home[0]; d.z = l.home[1] }
  }
  size()
  const ro = new ResizeObserver(size); ro.observe(stage); onEnd(() => ro.disconnect())
  void Promise.all(['800 20px Archivo', '700 20px Archivo'].map((f) => document.fonts.load(f))).then(() => gone || size(), () => {})

  // ------------------------------------------------ time
  let anims: { t: number; d: number; f: (k: number) => void; ok: () => void }[] = []
  const anim = (secs: number, f: (k: number) => void) => new Promise<void>((ok) => anims.push({ t: 0, d: secs / fast, f, ok }))
  const wait = (ms: number) => new Promise<void>((ok) => void ctx.later(ms / fast, () => gone || ok()))
  const until = (f: () => boolean) => new Promise<void>((ok) => { const go = () => { if (gone) return; if (f()) ok(); else ctx.later(60, go) }; go() })
  const ease = (k: number) => k * k * (3 - 2 * k)

  // ------------------------------------------------ what is said
  let skip: (() => void) | null = null, line: Line | null = null, talking = 0
  const reading = (t: string) => (1100 + t.length * 52) * (calm ? 1.25 : 1)
  const pause = (ms: number) => new Promise<void>((ok) => { const t = ctx.later(ms / fast, () => fin()), fin = () => { clearTimeout(t); skip = null; if (!gone) ok() }; skip = fin })
  async function say(k: SayKey, o: { hold?: boolean } = {}): Promise<void> {
    const s = SAY[k], t = s.t[L], n = ++talking
    sayEl.hidden = false; sayEl.dataset.who = s.w; sayEl.querySelector('b')!.textContent = NAME[s.w][L]; sayEl.querySelector('p')!.textContent = t
    sr.textContent = `${NAME[s.w][L]}: ${t}`; root.dataset.line = k
    line = s.w === 'F' ? null : await Promise.race([voice(`2952.${k}`, { through: s.w === 'N' ? 'dry' : 'far' }), new Promise<null>((ok) => ctx.later(700, () => ok(null)))])
    if (gone) return
    if (line?.on) await Promise.race([line.done.then(() => pause(350)), pause(line.seconds * 1000 * fast + 9000)])
    else await pause(reading(t))
    line?.stop()
    if (n === talking && !o.hold) { sayEl.hidden = true; delete root.dataset.line }
    if (!o.hold) await wait(280)
  }
  const mute = () => { talking++; sayEl.hidden = true; delete root.dataset.line }
  /** A sign: he holds it up, the television comes closer, and goes back to its corner with the sign still up. */
  const signs: SignKey[] = []
  async function sign(k: SignKey, o: { ms?: number } = {}): Promise<void> {
    if (w.lean > 0.01) await until(() => w.lean < 0.02)
    signs.push(k); w.what = 'tv'; w.sign = SIGN[k][L]; w.signUp = 0; root.dataset.sign = k; sr.textContent = `Nando: ${SIGN[k][L].replace(/ \/ /g, ' ')}`
    const near = anim(calm ? 0.01 : 0.6, (p) => (w.lean = ease(p)))
    A.paper(); await anim(calm ? 0.01 : 0.45, (p) => (w.signUp = p)); await near
    await pause(o.ms ?? reading(w.sign) + 300)
    await anim(calm ? 0.01 : 0.45, (p) => (w.lean = 1 - ease(p)))
    delete root.dataset.sign
  }

  // ------------------------------------------------ things that can be touched
  interface Hot { el: HTMLButtonElement; box: () => R.Box; rm(): void }
  const live = new Set<Hot>()
  function hot(id: string, label: Text, box: () => R.Box, o: { tap?: () => void; drag?: { on?(px: number, py: number): void; to(px: number, py: number, dx: number, dy: number): void; off(key: boolean): void } }): Hot {
    const el = document.createElement('button')
    el.type = 'button'; el.className = 'gd-b'; el.dataset.a = id; el.setAttribute('aria-label', label[L]); hots.append(el)
    let lx = 0, ly = 0, held = false, moved = 0
    const at = (e: PointerEvent) => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
    el.addEventListener('pointerdown', (e) => { if (!o.drag || e.button) return; el.setPointerCapture(e.pointerId); held = true; moved = 0; [lx, ly] = at(e); o.drag.on?.(lx, ly); el.classList.add('is-held') })
    el.addEventListener('pointermove', (e) => { if (!held) return; const [px, py] = at(e); moved += Math.hypot(px - lx, py - ly); o.drag!.to(px, py, px - lx, py - ly); lx = px; ly = py })
    const off = () => { if (!held) return; held = false; el.classList.remove('is-held'); o.drag!.off(false) }
    el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off)
    el.addEventListener('click', (e) => { if (o.tap) o.tap(); else if (o.drag && (e.detail === 0 || moved < 5)) o.drag.off(true) })
    const h: Hot = { el, box, rm() { live.delete(h); const f = document.activeElement === el; el.remove(); if (f) handEl.focus({ preventScroll: true }) } }
    live.add(h); place(h)
    return h
  }
  const place = (h: Hot) => { const b = h.box(), W = Math.max(48, b.w), H = Math.max(48, b.h); h.el.style.transform = `translate(${(b.x + b.w / 2 - W / 2).toFixed(1)}px, ${(b.y + b.h / 2 - H / 2).toFixed(1)}px)`; h.el.style.width = `${W.toFixed(1)}px`; h.el.style.height = `${H.toFixed(1)}px` }
  const near3 = (px: number, z: number, up: number, r: number): R.Box => { const s = l.e.f / z, a = X(l.e, px, z), b = Y(l.e, up, z); return { x: a - r * s, y: b - r * s, w: r * 2 * s, h: r * 2 * s } }

  // ------------------------------------------------ the dog: what he wants, and the hand
  /** free: he comes when called. pet: he lies there to be stroked. off: he is busy. past: he may cross. */
  let will: 'free' | 'pet' | 'off' | 'past' = 'off'
  const goal = { x: d.x, z: d.z, v: 1 }
  let mood: Partial<Dog> = {}
  let gaze: (() => Pt) | null = null, joy = 0, soothe = 0, homeIn = 0, lastTouch = performance.now(), stroke = 0
  const hand = { on: false, key: false, x: 0, y: 0, ox: 0, oy: 0, t: 0, v: 0, down: 0 }
  const call = { reach: 0, at: 0, tries: 0, came: false }
  const go = (px: number, z: number, v = 1) => { goal.x = px; goal.z = z; goal.v = v }
  const bed = () => go(l.home[0], l.home[1])
  const paws = (): [number, number] => [X(l.e, d.x, d.z), Y(l.e, 0, d.z)]
  const local = (e: PointerEvent): [number, number] => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const touched = () => (lastTouch = performance.now())
  handEl.addEventListener('pointerdown', (e) => {
    if (e.button) return
    touched(); if (will === 'off' || w.lean > 0.5) skip?.()
    const [px, py] = local(e)
    handEl.setPointerCapture(e.pointerId)
    Object.assign(hand, { on: true, key: false, x: px, y: py, t: performance.now(), v: 0, down: performance.now() })
    // the paws keep the distance the finger had to them; from the bare floor, he comes up to the finger first
    const [ax, ay] = paws(), [, hy, u] = headAt(l.e, d), onHim = py > hy - 190 * u && py < ay + 26 && Math.abs(px - ax) < 150 * u
    hand.ox = ax - px; hand.oy = ay - py; hand.t = onHim ? Infinity : performance.now()
  })
  handEl.addEventListener('pointermove', (e) => {
    if (!hand.on) return
    const [px, py] = local(e), dx = px - hand.x, dy = py - hand.y
    if (mode === 'fur') { fur.comb(px, py, dx, dy); if (Math.hypot(dx, dy) > 3 && Math.random() < 0.3) A.hair(clamp(Math.hypot(dx, dy) / 40), px / l.e.w - 0.5) }
    hand.v += Math.hypot(dx, dy); hand.x = px; hand.y = py
  })
  const letGo = () => { hand.on = false; hand.key = false; if (will === 'free') homeIn = d.z < STOP + 0.35 ? 1.5 : 2.4 }
  handEl.addEventListener('pointerup', letGo); handEl.addEventListener('pointercancel', letGo)
  handEl.addEventListener('keydown', (e) => {
    if (!['ArrowDown', ' ', 'Enter'].includes(e.key)) return
    e.preventDefault(); touched()
    if (e.repeat) return
    if (will === 'off' || w.lean > 0.5 || (e.key === 'Enter' && !sayEl.hidden)) skip?.()
    if (e.key === 'Enter') return
    const [ax, ay] = paws(); Object.assign(hand, { on: true, key: true, x: ax, y: ay, ox: 0, oy: 0, t: Infinity, down: performance.now() })
  })
  handEl.addEventListener('keyup', (e) => { if (hand.key && ['ArrowDown', ' '].includes(e.key)) letGo() })
  handEl.addEventListener('blur', () => hand.key && letGo())
  sayEl.addEventListener('click', () => skip?.())
  // a finger that pulls down must not pull the page
  const hold = (e: TouchEvent) => { if (e.cancelable) e.preventDefault() }
  handEl.addEventListener('touchmove', hold, { passive: false }); hots.addEventListener('touchmove', hold, { passive: false })

  let clock = 0, stepWas = 0, whineIn = 0, railIn = 0, pantN = 0, blink = 2, wagSound = 0, furSway = 0
  function live_(dt: number): void {
    const now = performance.now(), e = l.e
    // how fast the hand is, in stage heights a second
    if (hand.on && hand.key) { const v = mode === 'fur' || will === 'pet' ? 0.17 : 0.34; hand.y += v * e.h * dt; hand.v += v * e.h * dt; if (mode === 'fur') { fur.comb(fur.dx + Math.sin(clock * 3) * 14, hand.y, 0, v * e.h * dt); if (hand.y > fur.floor) hand.y = fur.floor - fur.dh * 1.1 } else if (will === 'pet') hand.y = Math.min(hand.y, e.h) }
    const speed = dt > 0 ? hand.v / e.h / dt : 0; hand.v = 0
    stroke += (speed - stroke) * Math.min(1, dt * 7)
    const slow = hand.on && stroke > 0.02 && stroke < 0.62, quick = hand.on && stroke >= 0.62

    let tx = goal.x, tz = goal.z, reach = 0
    if (hand.on && (will === 'free' || will === 'past') && mode === 'room') {
      const k = hand.t === Infinity ? 0 : clamp((now - hand.t) / 700)
      const wantX = hand.x + hand.ox * (1 - k), wantY = hand.y + mix(hand.oy, -4, k * (hand.oy < 0 ? 1 : 0)), lineY = Y(e, 0, STOP), z = Zof(e, Math.max(e.hor + 8, wantY))
      const min = will === 'past' ? 1.86 : STOP
      tz = clamp(z, min, l.home[1] + 0.4); tx = clamp(((wantX - e.cx) * tz) / e.f, -0.75, l.tall ? 0.42 : 0.7)
      tx = mix(l.home[0], tx, ss(l.home[1], l.home[1] - 2.4, tz))
      if (will === 'free') reach = clamp((wantY - lineY) / (e.h * 0.13))
      joy = Math.min(1, joy + dt * (0.35 + stroke * 1.4)); goal.x = tx; goal.z = tz; goal.v = 3.2
    } else if (will === 'free' && homeIn > 0) { homeIn -= dt; if (homeIn <= 0) { bed(); goal.v = 0.7; if (call.at) { A.whine(0.25) } } }
    // a short quick pull is a call too: he gets to the tape after the hand has gone, and strains there all the same
    if (will !== 'free') call.came = false; else if (hand.on) call.came = reach > 0.08; else if (homeIn <= 0) call.came = false
    const strains = !hand.on && call.came && d.z < STOP + 0.06
    if (strains) reach = 0.8
    if (reach > call.reach) call.reach = strains ? Math.min(reach, call.reach + dt * 4) : reach; else call.reach = Math.max(reach, call.reach - dt * 1.7)
    if (reach > 0.55) { call.at += dt } else if (!hand.on && !call.came) call.at = Math.max(0, call.at - dt * 0.4)

    // he walks: faster when he is wanted
    const dz = tz - d.z, dx = tx - d.x, far = Math.hypot(dx, dz), top = (hand.on ? 9 : 2.1 * goal.v), mv = Math.min(far, Math.max(0, far * (hand.on ? 13 : 3.4)) * dt, top * dt)
    if (far > 0.004) { d.x += (dx / far) * mv; d.z += (dz / far) * mv }
    const pace = clamp((mv / Math.max(dt, 0.001)) / 1.5)
    d.pace += (pace - d.pace) * Math.min(1, dt * 10); d.step += (mv / 0.34) + (d.pace > 0.05 ? dt * 0.8 * d.pace : 0)
    if (Math.floor(d.step * 2) !== stepWas) { stepWas = Math.floor(d.step * 2); if (d.pace > 0.15) { A.claws(0.4 + d.pace * 0.6, clamp((X(e, d.x, d.z) / e.w - 0.5) * 1.4, -1, 1)); if (Math.random() < 0.1) cap(CAP.nails) } }

    // stroking: slow soothes, quick wakes
    if (will === 'pet') {
      const [hx, hy, u] = headAt(e, d), over_ = hand.key || Math.hypot(hand.x - hx, (hand.y - hy) * 0.8) < 260 * u + 40 || mode === 'fur'
      if (slow && over_) { soothe = Math.min(1, soothe + dt * 0.3 * Math.sqrt(fast)); if (Math.random() < dt * 5) A.hair(0.4) } else if (quick && over_) { soothe = Math.max(0, soothe - dt * 0.9); joy = Math.min(1, joy + dt * 2) } else soothe = Math.max(0, soothe - dt * 0.012)
    }
    joy = Math.max(0, joy - dt * (hand.on ? 0.08 : 0.32))

    // the face
    const r = Math.max(call.reach, mood.reach ?? 0), lie = will === 'pet' ? 1 : (mood.lie ?? 0), [hx, hy, u] = headAt(e, d)
    let look: Pt = hand.on && mode === 'room' ? [hand.x, hand.y] : gaze ? gaze() : [e.cx, e.h * 0.86]
    if (will === 'pet' && hand.on) look = [mix(hx, hand.x, 0.5), hy + 40]
    const yaw = clamp((look[0] - hx) / (330 * u + 160), -1, 1), pit = clamp((look[1] - hy) / (420 * u + 160), -0.8, 1)
    const W: Partial<Dog> = {
      lie, reach: r, yaw: yaw * 0.85, pitch: pit * 0.7, gx: yaw, gy: pit * 0.7, tilt: Math.sin(clock * 0.7) * 0.03 + (joy > 0.5 ? Math.sin(clock * 7) * 0.05 : 0),
      earL: r > 0.5 ? -0.55 : 0.55 + joy * 0.45, earR: r > 0.5 ? -0.55 : 0.5 + joy * 0.5, brow: r > 0.3 ? -1 : joy * 0.6, lid: 0.06, mouth: r > 0.35 ? 0.16 + 0.1 * Math.max(0, Math.sin(clock * 3)) : joy > 0.25 ? 0.35 + joy * 0.5 : 0, tongue: joy > 0.4 && r < 0.35 ? 1 : 0,
      hx: 0, hy: 0, shake: r > 0.75 ? 0.5 : 0, breath: Math.sin(clock * (joy > 0.4 ? 9 : 2)) , hop: joy > 0.55 && d.pace < 0.2 && r < 0.2 && lie < 0.5 ? Math.abs(Math.sin(clock * 8)) * 0.05 : 0,
    }
    if (will === 'pet') { const lean = hand.on ? clamp((hand.x - hx) / (300 * u), -1, 1) : 0; Object.assign(W, { lid: ss(0.12, 0.85, soothe), earL: mix(0.7, 0.05, soothe), earR: mix(0.7, 0.05, soothe), brow: 0.2, tilt: lean * 0.1 * (0.4 + soothe), hx: lean * 0.03, hy: -0.04 * soothe, mouth: 0, tongue: 0, yaw: yaw * 0.4 }) }
    if (mood) for (const [k, v] of Object.entries(mood)) if (k !== 'reach' && k !== 'lie') (W as Record<string, number>)[k] = v as number
    if (hand.on && will === 'free') { W.lid = 0.06; W.earL = r > 0.5 ? -0.55 : 1; W.earR = r > 0.5 ? -0.55 : 1 }
    blink -= dt; if (blink < 0) { if (blink < -0.13) blink = 2.4 + Math.random() * 3; else W.lid = 1 }
    if (calm) { W.shake = 0; W.hop = 0; W.tilt = (W.tilt ?? 0) * 0.3 }
    for (const [k, v] of Object.entries(W)) { const key = k as keyof Dog; d[key] += ((v as number) - d[key]) * Math.min(1, dt * (key === 'lid' ? 16 : key === 'hop' ? 24 : key === 'lie' ? 4 : key === 'breath' ? 20 : key === 'shake' ? 6 : 8.5)) }

    // what is heard of him
    whineIn -= dt; if (r > 0.6 && whineIn < 0) { whineIn = 1.3 + Math.random() * 0.8; A.whine(r); cap(CAP.whine) }
    if (d.tongue > 0.5) { const n = Math.floor(clock * 5); if (n !== pantN) { pantN = n; A.pant(n) } }
    w.wag = Math.max(0, Math.min(1, joy * 1.3 + (r > 0.4 ? 0.7 : 0))) * (calm ? 0.3 : 1)
    wagSound -= dt; if (w.wag > 0.5 && wagSound < 0) { wagSound = 0.74; A.thump(w.wag * 0.5); if (Math.random() < 0.2) cap(CAP.thump, 0.6) }
    if (fur.lights > 0.2 && fur.train !== 0) { railIn -= dt; if (railIn < 0) { railIn = 0.55; A.rail(fur.lights) } }
  }

  // ------------------------------------------------ the frame
  let last = performance.now(), raf = 0
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const real = Math.min(0.05, (now - last) / 1000); last = now
    if (document.hidden || stage.getBoundingClientRect().bottom < 0) return
    clock += real
    anims = anims.filter((a) => { a.t += real; const k = a.d <= 0 ? 1 : Math.min(1, a.t / a.d); a.f(k); if (k >= 1) a.ok(); return k < 1 })
    live_(real)
    c.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (mode === 'fur') {
      furSway += real; fur.breath = 0.2; fur.tick(real * Math.sqrt(fast)); fur.draw(c)
    } else {
      const e = l.e
      c.drawImage(back, 0, 0, e.w, e.h)
      R.chart(c, l.map, w, clock)
      if (w.lean < 0.02) R.television(c, l.tv, w, clock)
      R.bed(c, l); R.director(c, l, w, clock)
      if (w.prints > 0) R.prints(c, e, [l.home[0] + 0.62, 6.5], [l.home[0] - 0.24, 7.1], w.prints)
      R.tape(c, e, w, UI.five[L])
      if (w.slipper) R.thing(c, e, { id: 'slipper', x: l.home[0] + 0.42, z: 7.1, lift: 0, spin: 0, on: true })
      const items = [...w.things].sort((a, b) => b.z - a.z)
      items.filter((t) => t.z >= d.z).forEach((t) => R.thing(c, e, t)); if (w.plate.z >= d.z) R.dish(c, e, w)
      body(c, e, d, l.hole, clock, w.night); front(c, e, d, clock)
      items.filter((t) => t.z < d.z).forEach((t) => R.thing(c, e, t)); if (w.plate.z < d.z) R.dish(c, e, w)
      if (w.paper) R.folded(c, e, w.paper, clock)
      R.bird(c, e, w.bird, clock)
      R.sun(c, e, w.sun, w.nando.in, w.night)
      R.nando(c, l, w, clock)
      if (w.lean >= 0.02) { const m = nearBox(), b = l.tv, k = w.lean; R.television(c, { x: mix(b.x, m.x, k), y: mix(b.y, m.y, k), w: mix(b.w, m.w, k), h: mix(b.h, m.h, k) }, w, clock) }
    }
    if (veil > 0) { c.fillStyle = `rgb(35 27 58 / ${veil})`; c.fillRect(0, 0, l.e.w, l.e.h) }
    live.forEach(place)
  }
  const nearBox = (): R.Box => { const e = l.e, W = Math.min(e.w - 24, (e.h - 92) * 0.86 * 1.3, 580); return { w: W, h: W * 0.746, x: l.tall ? (e.w - W) / 2 : e.w - W - 26, y: l.tall && (save.at === 'sleep' || save.at === 'night') ? e.h - W * 0.746 - 10 : 74 } } // at bedtime, on a phone, it stays off the ear it talks about
  raf = requestAnimationFrame(frame); onEnd(() => cancelAnimationFrame(raf))
  if (import.meta.env.DEV) (window as unknown as { __pv2952: unknown }).__pv2952 = { w, fur, hand, call, get d() { return d }, get l() { return l }, get will() { return will }, get soothe() { return soothe }, get mode() { return mode }, flank: () => flank(l.e, d, l.hole) } // tools/check/jobs/r31-2952*.cjs

  const hands = (m: typeof will, label: Text = m === 'pet' ? UI.pet : UI.call) => { will = m; soothe = 0; call.reach = 0; call.at = 0; homeIn = 0; handEl.setAttribute('aria-label', label[L]); root.dataset.will = m; handEl.classList.toggle('is-off', m === 'off') }
  const dim = (to: number, secs = 0.7) => { const a = veil; return anim(calm ? secs * 0.6 : secs, (k) => (veil = mix(a, to, k))) }
  /** Somebody who has not found the gesture gets another look at a sign. */
  const nudge = (k: SignKey, secs: number, still: () => boolean) => { touched(); let said = 0; const id = window.setInterval(() => { if (gone || !still()) return void clearInterval(id); if (document.hidden || hand.on || w.lean > 0 || !sayEl.hidden) return; if (performance.now() - lastTouch > (stuckAt || secs) * 1000 / fast && said < 3) { said++; touched(); void sign(k) } }, 400); onEnd(() => clearInterval(id)) }
  /** Until he has been at the line and could not. */
  async function toTheLine(): Promise<void> { call.tries++; call.at = 0; await until(() => call.at > 0.75); await until(() => !hand.on || call.at > 2.6) }

  // the television and the box of earth can always be looked at
  hot('tv', UI.tv, () => (w.lean > 0.02 ? { x: -99, y: -99, w: 1, h: 1 } : l.tv), { tap: () => { if (mode === 'room' && w.sign && w.lean < 0.02 && over.hidden && sayEl.hidden && signs.length) void sign(signs[signs.length - 1]) } })
  let bossed = 0
  hot('boss', UI.boss, () => near3(l.boss[0], l.boss[1], 0.14, 0.24), { tap: () => { if (mode !== 'room' || w.suit || w.boss > 0) return; void (async () => { A.dig(); await anim(0.5, (k) => (w.boss = k)); if (!bossed++ && w.seat === 'him' && w.lean < 0.02 && sayEl.hidden) await sign('boss'); else await wait(1400); await anim(0.6, (k) => (w.boss = 1 - k)) })() } })

  // ------------------------------------------------ papers
  function sheet(html: string, cls = ''): Promise<string> {
    hots.inert = true; handEl.inert = true
    over.hidden = false; over.innerHTML = `<div class="gd-sheet ${cls}" role="dialog" aria-modal="true">${html}</div>`
    A.paper(); focusEnd(over.firstElementChild as HTMLElement); root.dataset.sheet = cls || 'paper'
    return new Promise((ok) => { over.onclick = (e) => { const b = (e.target as Element).closest<HTMLElement>('[data-go]'); if (!b) return; over.hidden = true; over.innerHTML = ''; hots.inert = false; handEl.inert = false; delete root.dataset.sheet; A.paper(); handEl.focus({ preventScroll: true }); ok(b.dataset.go!) } })
  }

  // ------------------------------------------------ the days
  const DAY = { d1: x('DEC 19 09:52', '19 DEZ 09:52'), d1n: x('DEC 19 17:40', '19 DEZ 17:40'), d2: x('DEC 20 10:20', '20 DEZ 10:20'), d2p: x('DEC 20 10:41', '20 DEZ 10:41'), d2n: x('DEC 20 17:35', '20 DEZ 17:35'), d3: x('DEC 21 10:31', '21 DEZ 10:31'), d3b: x('DEC 21 10:35', '21 DEZ 10:35'), jan: x('JAN 12 10:34', '12 JAN 10:34') }
  const time = (k: keyof typeof DAY) => (w.clock = DAY[k][L])
  const plateAt = (): Pt => [l.home[0] + 0.66, 6.4]
  const setPlate = (food: number) => { const [a, b] = plateAt(); Object.assign(w.plate, { x: a, z: b, food, on: true, lift: 0 }) }

  async function day1(): Promise<void> {
    time('d1'); mood = { lie: 1, lid: 0.55, earL: 0.1, earR: 0.1, pitch: 0.5 }; hands('off')
    await wait(900); mood = { lie: 1, earL: 1, earR: 0.1, lid: 0.2 }; await wait(700); mood = { earR: 1, tilt: 0.16 }
    hands('free'); nudge('how', 9, () => call.tries < 2 && call.at < 0.7)
    void say('f1')
    await toTheLine(); mute()
    await wait(700); mood = {}
    await sign('hi'); await sign('name')
    let again = true; nudge('how', 9, () => again && call.at < 0.7)
    await toTheLine(); again = false
    await wait(500)
    // what is done at one end
    await sign('look', { ms: 1300 })
    hands('off'); go(0, STOP + 0.5); joy = 0
    void anim(0.5, (k) => (w.rub = k)); await wait(500)
    mood = { lid: 1, earL: -0.1, earR: -0.1, tilt: 0.2, mouth: 0.4, tongue: 0.6, yaw: 0, shake: 0.12 }; A.sigh(); cap(CAP.sigh)
    await wait(2600); void anim(0.5, (k) => (w.rub = 1 - k)); mood = { tilt: -0.12 }; await sign('both'); mood = {}
    keep('plate')
  }
  async function platter(): Promise<void> {
    time('d1n'); void anim(1.6, (k) => (w.night = Math.max(w.night, 0.35 * k))); hands('off'); bed()
    Object.assign(w.plate, { x: l.tall ? 0.06 : 0.75, z: 2.5, food: 1, on: true, lift: 0 })
    A.crumb(); await sign('plate')
    let ok = () => {}
    const done = new Promise<void>((r) => (ok = r)), [gx, gz] = plateAt()
    gaze = () => [X(l.e, w.plate.x, w.plate.z), Y(l.e, 0, w.plate.z)]
    const h = hot('plate', UI.plate, () => near3(w.plate.x, w.plate.z, 0.04 + w.plate.lift, 0.18), { drag: {
      to(_px, _py, dx, dy) { const s = l.e.f / w.plate.z, sy = Y(l.e, 0, w.plate.z) + dy; w.plate.z = clamp(Zof(l.e, sy), 2.2, 8.2); w.plate.x = clamp(w.plate.x + dx / s, -2.4, 2.4); w.plate.lift = 0.03 },
      off(key) { w.plate.lift = 0; if (key) { const [a, b] = [w.plate.x, w.plate.z]; void anim(0.9, (k) => { w.plate.x = mix(a, gx, ease(k)); w.plate.z = mix(b, gz, ease(k)) }).then(ok); return } A.crumb(); if (w.plate.z > 5.2 && Math.abs(w.plate.x - l.home[0]) < 1.5) { const [a, b] = [w.plate.x, w.plate.z]; void anim(0.25, (k) => { w.plate.x = mix(a, gx, k); w.plate.z = mix(b, gz, k) }).then(ok) } },
    } })
    nudge('plate', 12, () => h.el.isConnected)
    await done; h.rm()
    mood = { pitch: 1, tilt: 0.1 }; await wait(900); mood = {}; gaze = null
    keep('sleep')
  }
  /** Lying in the middle of the floor, until the slow hand has put him to sleep. */
  async function bedtime(k: SignKey, need = 1): Promise<void> {
    hands('off'); go(l.tall ? 0 : -0.1, 4); void anim(1.5, (q) => (w.night = mix(w.night, 0.8, q))); if (!w.plate.on) setPlate(1)
    await until(() => Math.abs(d.z - 4) < 0.1)
    mood = { lie: 1 }; await sign(k)
    hands('pet'); nudge('sleep', 11, () => will === 'pet')
    await until(() => soothe >= need)
    hands('off'); mood = { lie: 1, lid: 1, earL: 0, earR: 0, pitch: 0.7, hy: -0.07, yaw: 0, tilt: 0.05 }
    for (let i = 0; i < 2; i++) { A.snore(); cap(CAP.snore); await wait(1700) }
    await dim(1, 0.9)
  }
  async function day2(): Promise<void> {
    time('d2'); w.night = 0; setPlate(0); w.prints = 1; Object.assign(d, { x: l.home[0], z: l.home[1], lie: 0 }); bed(); signs.length = 0; w.sign = ''; w.signUp = 0
    hands('off'); mood = { pitch: 0.9, yaw: 0.5, earL: 1, earR: 1 }; gaze = () => [X(l.e, w.plate.x, w.plate.z), Y(l.e, 0, w.plate.z)]
    await dim(0)
    const h = await new Promise<Hot>((ok) => { const b = hot('sheet', UI.sheet, () => near3(w.plate.x + 0.06, w.plate.z, 0.05, 0.24), { tap: () => ok(b) }); b.el.classList.add('is-calling') })
    h.rm()
    await sheet(`<div class="gd-w"><p class="is-old" lang="cy">${SHEET.front.map(esc).join('<br>')}</p><p class="is-tiny" lang="cy">${SHEET.back.map(esc).join('<br>')}</p></div><button type="button" class="gd-go" data-go="x">${esc(UI.leave[L])}</button>`, 'is-welsh')
    await sign('welsh'); gaze = null; mood = {}
    keep('toys')
  }
  async function toys(): Promise<void> {
    time('d2'); w.night = 0; setPlate(0); w.prints = 1; bed()
    const spots: [string, number, number][] = l.tall ? [['bacon', -0.24, 2.46], ['ball', 0.0, 2.5], ['slipper', 0.21, 2.46]] : [['bacon', -0.75, 2.5], ['ball', 0.35, 2.42], ['slipper', 0.95, 2.6]]
    w.things = spots.map(([id, px, z]) => ({ id, x: px, z, lift: 0, spin: 0, on: true, k: l.tall ? 0.66 : 1 }))
    for (const t of w.things) { t.lift = 0.5; void anim(0.45, (k) => (t.lift = 0.5 * (1 - k * k))) } A.crumb()
    hands('free'); await wait(500); await sign('box')
    let used = 0, busy = false, next = () => {}
    const seen = new Set<string>(), hs: Hot[] = []
    const act = async (t: R.Thing) => {
      busy = true; hands('off'); gaze = () => [X(l.e, t.x, t.z), Y(l.e, 0.05, t.z)]
      const inside = t.z > STOP + 0.12, name = t.id as 'ball' | 'bacon' | 'slipper'
      joy = 1
      if (!inside) {
        // on our side: he gets as far as he always does
        go(clamp(t.x, -0.5, 0.5), STOP, 2.6); await until(() => d.z < STOP + 0.05)
        mood = { reach: 1 }; await wait(2300); mood = { reach: 0, brow: -1, yaw: -0.7, gx: -1 }; gaze = () => { const [a, b] = flank(l.e, d, l.hole); return [a, b] }
        await wait(1100); gaze = null; mood = {}; joy = 0; bed(); goal.v = 0.6; A.whine(0.2)
        if (!seen.has(name)) await sign(seen.size ? (name === 'slipper' ? 'slipper' : 'sing') : 'same')
      } else {
        go(t.x, Math.max(STOP, t.z + 0.12), 2.4); await until(() => Math.hypot(d.x - goal.x, d.z - goal.z) < 0.09); mood = { pitch: 1, hy: -0.2, lie: 0.3 }; gaze = null
        if (name === 'ball') { await wait(500); mood = {}; const [a, b, s] = [t.x, t.z, t.spin], to = spots[1][1]; A.claws(1); await anim(1.1, (k) => { const q = 1 - (1 - k) * (1 - k); t.x = mix(a, to, q); t.z = mix(b, 2.42, q); t.spin = s - q * 11 }); joy = 1; await wait(700); bed(); if (!seen.has(name)) await sign('ball') }
        else if (name === 'bacon') { A.crumb(); await wait(900); t.on = false; mood = { mouth: 0.5, tongue: 1, pitch: 0.4 }; await wait(1300); mood = {}; joy = 0.6; bed(); if (!seen.has(name)) await sign('bacon'); const p = spots[0]; void anim(0.5, (k) => { t.x = mix(t.x, p[1], k); t.z = mix(t.z, p[2], k) }) }
        else { mood = { lie: 1, pitch: 0.8, hy: -0.1, lid: 0.5, brow: -0.4 }; await wait(1500); A.sigh(); cap(CAP.sigh); await wait(900); await sign('slipper'); mood = {}; bed() }
      }
      if (!seen.has(name)) { seen.add(name); used++ }
      gaze = null; busy = false; hands('free'); if (used >= 3) next()
    }
    for (const t of w.things) {
      hs.push(hot(t.id, x(UI.offer.en.replace('{x}', UI[t.id as 'ball'].en), UI.offer['pt-BR'].replace('{x}', UI[t.id as 'ball']['pt-BR'])), () => near3(t.x, t.z, 0.05 + t.lift, l.tall ? 0.085 : 0.12), { drag: {
        on() { if (!busy) { gaze = () => [X(l.e, t.x, t.z), Y(l.e, 0.05, t.z)]; joy = 0.8 } },
        to(_x, _y, dx, dy) { if (busy) return; const s = l.e.f / t.z, sy = Y(l.e, 0, t.z) + dy; t.z = clamp(Zof(l.e, sy), l.tall ? 2.3 : 2.1, 7.6); const side = (l.e.w * 0.46) / (l.e.f / t.z); t.x = clamp(t.x + dx / s, -side - (l.tall ? 0.02 : 0), side); if (t.id === 'ball') t.spin += dx / s / 0.078; t.lift = 0.02 },
        off(key) { if (busy) return; t.lift = 0; if (key) { const a = t.z, b = t.x, to = seen.has(t.id) ? 4.6 : 2.72, c = t.id === 'ball' ? 0.05 : (t.id === 'bacon' ? (l.tall ? -0.24 : -0.5) : l.tall ? 0.21 : 0.42); void anim(0.5, (k) => { t.z = mix(a, to, k); t.x = mix(b, c, k); t.lift = Math.sin(k * Math.PI) * 0.25 }).then(() => act(t)) } else void act(t) },
      } }))
    }
    nudge('box', 13, () => used < 3 && !busy)
    await new Promise<void>((ok) => (next = ok))
    hs.forEach((h) => h.rm()); hands('off'); await until(() => Math.abs(d.z - l.home[1]) < 0.2 || goal.z < 6)
    // ten forty-one
    time('d2p'); A.jolt(); cap(CAP.jolt, -0.4); mood = { earL: 1, earR: 1, yaw: -0.8, gx: -1, brow: 0.6 }; void anim(1, (k) => (d.shake = Math.sin(k * 3.14) * (calm ? 0 : 0.7)))
    await wait(1900)
    A.wings(); cap(CAP.wings, 0.6); let let_ = false
    gaze = () => [mix(l.e.w * 1.06, l.e.w * -0.06, w.bird), l.e.h * 0.4]; mood = { earL: 1, earR: 1 }
    await anim(calm ? 3.4 : 2.5, (k) => { w.bird = k; if (k > 0.5 && !let_) { let_ = true; w.paper = [0.02, 2.75]; A.paper() } }); w.bird = 0
    gaze = () => [X(l.e, 0, 2.75), Y(l.e, 0, 2.75)]
    const h = await new Promise<Hot>((ok) => { const b = hot('paper', UI.paper, () => near3(0.02, 2.75, 0.03, 0.12), { tap: () => ok(b) }); b.el.classList.add('is-calling') })
    h.rm(); w.paper = null
    await sheet(`<div class="gd-pie">${pie()}<p class="sr-only">${esc(L === 'en' ? 'A drawing: a clock at 10:41, a long dog running, a pie, the pie upside down on the floor, a very angry face.' : 'Um desenho: um relógio marcando 10h41, um cachorro comprido correndo, uma torta, a torta virada no chão, uma cara muito brava.')}</p></div><button type="button" class="gd-go" data-go="x">${esc(UI.leave[L])}</button>`, 'is-draw')
    gaze = null; mood = {}; await sign('draw')
    w.things = []; keep('form')
  }
  /** The afternoon, on the clock of the television: it comes closer, Nando puts his sign down, and the garage gets darker. */
  async function afternoon(): Promise<void> {
    const pad = (n: number) => String(n).padStart(2, '0'), a = 10 * 60 + 41, b = 17 * 60 + 35, day = DAY.d2p[L].slice(0, -5)
    sr.textContent = UI.later[L]; root.dataset.later = '1'
    time('d2p'); void anim(0.5, (k) => (w.signUp = Math.min(w.signUp, 1 - k)))
    await anim(calm ? 0.01 : 0.6, (k) => (w.lean = ease(k)))
    await anim(3.2, (k) => { const q = calm ? Math.round(k * 4) / 4 : ease(k), m = Math.round(mix(a, b, q)); w.clock = `${day}${pad(Math.floor(m / 60))}:${pad(m % 60)}`; w.night = Math.max(w.night, 0.4 * q) })
    await wait(500); await anim(calm ? 0.01 : 0.45, (k) => (w.lean = 1 - ease(k)))
    delete root.dataset.later
  }
  async function form(): Promise<void> {
    w.prints = 1; setPlate(0); hands('off'); bed(); mood = { lie: 1, brow: -0.2, tilt: 0.1 }
    // back from being a mole, it is evening already
    if (w.clock !== DAY.d2n[L]) await afternoon()
    time('d2n'); w.night = Math.max(w.night, 0.4)
    await wait(500)
    const r = await sheet(`<header>${esc(END.head[L])}</header><p>${esc(UI.day2[L])}</p><button type="button" class="gd-box" data-go="stub"><i></i><span>${esc(UI.stub[L])}<small>${esc(UI.stubSub[L])}</small></span></button><button type="button" class="gd-box" data-go="again"><i></i><span>${esc(UI.again[L])}<small>${esc(UI.againSub[L])}</small></span></button>`, 'is-form')
    if (r === 'stub') { mood = { lie: 1, brow: -1, earL: -0.3, earR: -0.3 }; await wait(1500); await dim(1); closed('mole'); root.dataset.end = 'mole'; hots.inert = true; handEl.inert = true; await mole(stage, L, calm, onEnd); hots.inert = false; handEl.inert = false; delete root.dataset.end; await dim(0); return form() }
    keep('night')
  }
  async function day3(): Promise<void> {
    time('d3'); w.night = 0; w.seat = 'empty'; w.sign = ''; w.signUp = 0; signs.length = 0; w.prints = 0; w.plate.on = false; Object.assign(d, { x: l.home[0], z: l.home[1], lie: 0 }); bed(); hands('off'); joy = 0
    mood = { earL: 1, earR: 1, tilt: 0.14 }; gaze = () => [l.tv.x + l.tv.w / 2, l.tv.y + l.tv.h / 2]
    await dim(0); await wait(2600); gaze = null; mood = { earL: 1, earR: 1, brow: 1 }
    A.gate(); cap(CAP.gate); air.day(true); await anim(2.4, (k) => (w.sun = ease(k)))
    joy = 1; await anim(1.6, (k) => { w.nando.in = k; joy = 1 })
    w.nando.reach = 0.5; mood = {}
    hands('free'); const run = () => { go(l.tall ? -0.1 : 0.12, STOP, 3); joy = 1 }
    run(); void say('n1'); await until(() => d.z < STOP + 0.05); homeIn = 0
    mood = { reach: 1 }; await anim(0.5, (k) => (w.nando.reach = mix(0.5, 0.8, k))); await wait(1200)
    await say('n2')
    // the hand may try too; it ends in the same place
    for (let i = 0; i < 2; i++) { homeIn = 0; go(l.tall ? -0.1 : 0.12, STOP, 3); mood = { reach: 0.4 + i * 0.6, shake: i ? 0.8 : 0.3 }; await wait(1200) }
    await say('n3'); homeIn = 0; go(l.tall ? -0.1 : 0.12, STOP, 2); mood = { reach: 1, shake: 0.9 }; await wait(1900)
    hands('off'); void anim(1.2, (k) => { w.nando.reach = 0.8 * (1 - k); w.nando.low = k }); await say('n4')
    mood = { lie: 1, reach: 0.4, brow: -1, earL: -0.5, earR: -0.5, pitch: 0.4, gx: 0.6 }; A.whine(0.2); await wait(2200)
    keep('door')
  }
  /** The state of the third morning, for whoever comes back in the middle of it. */
  const third = (low = 1) => { w.night = 0; w.sun = 1; w.seat = 'empty'; w.plate.on = false; w.nando.in = 1; w.nando.low = low; w.nando.reach = 0; time('d3b'); air.day(true); d.x = l.tall ? -0.1 : 0.12; d.z = STOP; go(d.x, STOP); mood = { lie: 1, brow: -0.6, earL: -0.3, earR: -0.3 } }
  const into = async () => { await dim(1, 0.45); mode = 'fur'; root.dataset.mode = 'fur'; handEl.setAttribute('aria-label', UI.comb[L]); void dim(0, 0.6) }
  const out = async () => { await dim(1, 0.45); mode = 'room'; delete root.dataset.mode; void dim(0, 0.6) }
  const ring = async () => { A.bell(); cap(CAP.bell, -0.3); await anim(0.5, (k) => (d.glow = Math.max(d.glow, k))) }
  /** Out of the door they come, and the feet are heard. */
  const send = (list: Kind[], gap = 1.15, dir?: 1 | -1) => list.forEach((k, i) => fur.send(k, i * gap, dir ?? (i % 2 ? -1 : 1)))
  const emptied = () => until(() => { if (fur.riders.some((r) => r.wait <= 0 && !r.stop) && Math.random() < 0.4) A.feet(1); return fur.busy === 0 })
  const door = async (open: boolean) => { A.doors(open); const a = fur.open; await anim(0.8, (k) => (fur.open = mix(a, open ? 1 : 0, ease(k)))) }

  async function doorway(): Promise<void> {
    third(); hands('off'); w.nando.turn = 0
    await wait(1200); time('d3b'); await ring(); await wait(700); void anim(0.5, (k) => (w.nando.turn = k))
    gaze = () => { const [a, b] = flank(l.e, d, l.hole); return [a, b] }; mood = { lie: 1, brow: -0.2, earL: 0.9, earR: 0.4 }
    await say('n5')
    const beat = window.setInterval(() => { if (!gone && w.lean < 0.1) void ring() }, 3400 / Math.sqrt(fast)); onEnd(() => clearInterval(beat))
    const h = await new Promise<Hot>((ok) => { const b = hot('glow', UI.glow, () => { const [a, y, r] = flank(l.e, d, l.hole); return { x: a - r * 0.8, y: y - r * 0.8, w: r * 1.6, h: r * 1.6 } }, { tap: () => ok(b) }); b.el.classList.add('is-calling') })
    clearInterval(beat); h.rm()
    Object.assign(fur, { sun: 1, night: 0, lamp: 1, open: 0, lights: 0, quake: 0, gran: 0, seen: false, riders: [] }); fur.shut()
    await into(); hands('pet', UI.comb)
    let hint = 0; const soft = window.setInterval(() => { if (!hand.on && fur.part < 0.8) { A.bell(0.04); if (++hint > 1) fur.comb(fur.dx, fur.floor - fur.dh * 0.8, 0, 9) } }, 3600 / Math.sqrt(fast)); onEnd(() => clearInterval(soft))
    // once the handles can be seen, a touch on the door is enough
    let knock = false
    const tap = (e: MouseEvent) => { const r = stage.getBoundingClientRect(); if (fur.part > 0.35 && Math.abs(e.clientX - r.left - fur.dx) < fur.dw * 0.6 && Math.abs(e.clientY - r.top - fur.floor + fur.dh / 2) < fur.dh * 0.6 && performance.now() - hand.down < 350) knock = true }
    handEl.addEventListener('click', tap)
    await until(() => fur.part > 0.8 || knock); clearInterval(soft); handEl.removeEventListener('click', tap)
    if (knock) await anim(0.35, (k) => fur.bare(k)); fur.bare()
    await wait(500); A.bell(0.08); await door(true); hands('off')
    void say('v1'); await wait(1300); send(['hat', 'pair']); await wait(2600)
    await until(() => sayEl.hidden); void say('v2'); send(['trunk', 'tall', 'mouse'], 1.3); await wait(4200)
    await until(() => sayEl.hidden); const p = fur.send('pie', 0, 1); await wait(1700); p.stop = 9; await say('p1'); p.stop = 0
    send(['flute', 'hat'], 1.2); await emptied()
    await say('v3', { hold: true }); await door(false); mute()
    await anim(1.2, (k) => (fur.lamp = 1 - k)); d.glow = 0; fur.shut(); await wait(500)
    await out()
    // he looks at him, and at his own side, and at him
    const him: () => Pt = () => [l.e.w * 0.8, l.e.h * 0.6], side: () => Pt = () => { const [a, b] = flank(l.e, d, l.hole); return [a, b] }
    mood = { lie: 1, brow: 0.5 }; A.sigh(); cap(CAP.sigh)
    for (const g of [him, side, him]) { gaze = g; await wait(1000) }
    await say('n6'); gaze = side; await say('n7'); gaze = null
    keep('stone')
  }

  async function stone(): Promise<void> {
    third(); hands('off'); w.nando.turn = 1; w.nando.low = 0.6
    await wait(700); A.groan(); cap(CAP.groan); mood = { lie: 1, brow: -1, lid: 0.5, earL: -0.8, earR: -0.8, shake: 0.5, pitch: 0.5 }; void anim(1, (k) => (w.stone = k))
    await say('v4'); await say('n8')
    Object.assign(fur, { sun: 1, night: 0, lamp: 0.25, open: 0, lights: 1, train: -1.4, quake: 0.2, gran: 1, seen: false, riders: [] }); fur.bare()
    await into(); cap(CAP.train)
    await anim(2.6, (k) => (fur.train = -1.4 * (1 - k) * (1 - k))); fur.train = 0; A.doors(true)
    void anim(0.8, (k) => (fur.quake = Math.max(fur.quake, k))); A.groan(); await say('n9')
    const waves: { k: Kind[]; say?: SayKey }[] = [{ k: ['hat', 'tall'], say: 'g1' }, { k: ['trunk', 'mouse', 'pair'], say: 'g2' }, { k: [], say: 'g3' }]
    let pain = 1
    let easeIt = true
    const id = window.setInterval(() => { if (!easeIt) return; const v = calm ? 0.35 : 1; fur.quake += (pain * v - fur.quake) * 0.2; if (pain > 0.5 && Math.random() < 0.02 * Math.sqrt(fast)) A.groan() }, 50); onEnd(() => clearInterval(id))
    hands('pet', UI.pet); touched()
    let told = 0
    for (const [i, v] of waves.entries()) {
      soothe = 0; pain = 1; touched()
      if (i) { A.groan(); cap(CAP.groan) }
      root.dataset.wave = String(i)
      await until(() => { pain = 1 - soothe; if (!hand.on && performance.now() - lastTouch > (stuckAt || 9) * 1000 / fast && told < 2 && sayEl.hidden) { told++; touched(); void say('n9') } return soothe > 0.9 })
      pain = 0
      if (v.k.length) { await door(true); A.bell(0.05); send(v.k, 1.1) }
      if (v.say) await say(v.say)
      if (v.k.length) { await until(() => fur.riders.every((r) => Math.abs(r.x) > fur.dw)); await door(false) }
    }
    delete root.dataset.wave; hands('off')
    await say('v5'); await door(true); A.bell(0.06)
    send(['pair', 'hat', 'tall', 'trunk', 'pie', 'flute', 'mouse', 'hat'], 0.85)
    await wait(5200); void anim(1.6, (k) => (fur.lights = 1 - 0.7 * k)); fur.gran = 0; const g = fur.send('gran', 0, 1); await wait(1500); g.stop = 9; await say('g4'); g.stop = 0
    await emptied()
    // the very last one
    const a = fur.send('last', 0, -1); await until(() => a.x < -fur.dw * 1.5); a.stop = 99; void say('v6'); await wait(1500)
    a.back = true; a.dir = 1; a.stop = 0; a.v *= 1.7; await until(() => !!a.gone); await wait(900); fur.send('brolly', 0, -1); await emptied()
    await anim(1.4, (k) => (fur.lights = 0.3 * (1 - k))); await wait(300)
    void say('v7'); await wait(1400); await door(false); await anim(1.2, (k) => (fur.lamp = 0.25 * (1 - k))); await until(() => sayEl.hidden)
    easeIt = false; clearInterval(id); fur.quake = 0; fur.shut(); await wait(700)
    await out(); keep('last')
  }

  async function lastOne(): Promise<void> {
    third(0.6); w.stone = 0; w.nando.turn = 0.8; mood = { lie: 1, lid: 0.35, earL: 0.1, earR: 0.1 }
    hands('pet'); soothe = 0.35
    // from Japan to here, as long as the hand is quiet
    await until(() => { const v = (hand.on && stroke < 0.62 ? 0.024 : 0.008) * Math.sqrt(fast); w.dark = Math.min(1, w.dark + v); if (Math.random() < 0.1) A.bell(0.012); return w.dark >= 1 })
    hands('off'); mood = { lie: 1, earL: 1, earR: 1, brow: 0.6 }; A.sigh(); cap(CAP.sigh); await wait(900)
    await say('n10'); gaze = () => [l.e.w * 0.8, l.e.h * 0.6]; mood = { earL: 1, earR: 1, brow: 0.4 }; await say('n11'); gaze = null; mood = {}
    // the same line, the same hand
    hands('past'); homeIn = 0; go(d.x, STOP)
    let end = '' as EndKey | ''
    const from = w.tape
    void anim(1.4, (k) => (w.tapeUp = Math.max(w.tapeUp, k)))
    // it comes up at the right-hand end, and it can be taken by either
    const ends = [0, 1].map((right) => hot('tape', UI.tape, () => { const y = Y(l.e, 0, w.tape), wd = l.e.w * (l.tall ? 0.3 : 0.26), gap = l.tall ? 0 : l.e.w * 0.02; return { x: right ? l.e.w - wd - gap : gap, y: y - 26 - right * w.tapeUp * 16, w: wd, h: 52 } }, { drag: {
      on() { gaze = () => [l.e.w * (right ? 0.8 : 0.2), Y(l.e, 0, w.tape)] },
      to(_x, _y, _dx, dy) { if (!end) w.tape = clamp(Zof(l.e, Y(l.e, 0, w.tape) + dy), LINE_MIN, 8) },
      off(key) { gaze = null; if (end) return; if (key || w.tape > 3.7) end = 'tape'; else { const a = w.tape; void anim(0.3, (k) => (w.tape = mix(a, from, k))) } },
    } }))
    ends[0].el.tabIndex = -1
    const said = window.setTimeout(() => { if (gone || end) return; ends[l.tall ? 0 : 1].el.classList.add('is-calling'); if (sayEl.hidden) void say('n12') }, 7000 / fast); onEnd(() => clearTimeout(said))
    await until(() => { if (!end && d.z < 2.62) end = 'step'; return !!end })
    const how = end as EndKey
    clearTimeout(said); mute(); ends.forEach((h) => h.rm()); hand.on = false; hands('off')
    if (how === 'step') {
      go(l.tall ? -0.06 : 0.13, 2.36, 1.6); gaze = () => [l.e.w * 0.85, l.e.h * 0.5]; joy = 1
      void anim(1.2, (k) => { w.nando.low = mix(0.6, 0.15, k); w.nando.near = k * (l.tall ? 0.62 : 0.26); w.nando.turn = 1 }); await wait(1300); A.claws(1); await say('n13')
      joy = 0.3; mood = { lie: 1, lid: 1, earL: -0.2, earR: -0.2, tilt: 0.26, mouth: 0.25, hx: 0.05 }; A.home(); A.sigh(); await wait(5200)
    } else {
      const a = w.tape; A.cloth(); await anim(1.1, (k) => { w.tape = mix(a, 8.7, ease(k)); w.tapeUp = 1 - k })
      gaze = () => [l.e.w * 0.8, l.e.h * 0.7]; void anim(1.6, (k) => { w.nando.near = k * 0.7; w.nando.low = mix(0.6, 0.75, k); w.nando.turn = 1; w.nando.reach = k * 0.6 }); await wait(1500); await say('n14')
      mood = { lie: 1, lid: 1, earL: 0, earR: 0, tilt: 0.16, pitch: 0.7, hy: -0.06 }; A.home(); A.snore(); await wait(5200)
    }
    closed(how); keep('done', how); root.dataset.end = how
    await paper()
  }

  async function paper(): Promise<void> {
    const e = save.end === 'tape' ? 'tape' : 'step'
    const r = await sheet(`<header>${esc(END.head[L])}</header><p class="gd-q">${esc(END.ask[L])}: <b>${esc(END[e].a[L])}</b></p><p>${esc(END[e].p[L])}</p><p>${esc(END.sheet[L])}</p><p>${esc(END.boss[L])}</p>
      <div class="gd-ticket"><svg viewBox="0 0 60 44" width="60" height="44" aria-hidden="true"><path d="M8 20L10 4l12 9h16L50 4l2 16c0 14-9 21-22 21S8 34 8 20z" fill="#e88d3a"/><path d="M30 14c6 6 14 8 14 15s-7 11-14 11-14-4-14-11 8-9 14-15z" fill="#fff3df"/><circle cx="21" cy="21" r="2.400"/><circle cx="39" cy="21" r="2.400"/><path d="M26 27h8l-4 5z"/></svg><p><b>C.O.R.G.I.</b>${esc(END.ticket[L])}</p></div>
      <div class="gd-acts"><button type="button" class="gd-go" data-go="jan">${esc(END.jan[L])}</button><button type="button" class="gd-go is-2" data-go="other">${esc(END.other[L])}</button><button type="button" class="gd-go is-2" data-go="first">${esc(END.first[L])}</button></div>`, 'is-form is-last')
    delete root.dataset.end
    if (r === 'first') return restart('d1')
    if (r === 'other') return restart('last')
    await dim(1); return jan()
  }
  const restart = async (at: At) => { january = false; await dim(1, 0.5); const f = R.world(); Object.assign(w, f); d = dog(...l.home); mood = {}; gaze = null; call.tries = 0; joy = 0; signs.length = 0; air.day(false); keep(at); if (at === 'last') w.dark = 0.6; void dim(0); return run() }

  /** Three weeks later. Since the fifth, those who work here can see the travellers. */
  async function jan(): Promise<void> {
    january = true; Object.assign(w, R.world(), { seat: 'card', sign: SIGN.front[L], suit: true, slipper: true, sun: 0.55 }); time('jan'); air.day(true); signs.push('front')
    d = dog(...l.home); bed(); mood = {}; gaze = null; hands('free'); root.dataset.jan = '1'
    await dim(0); sr.textContent = `Nando: ${SIGN.front[L]}`
    const bar = document.createElement('div'); bar.className = 'gd-bar'; bar.innerHTML = `<button type="button" class="gd-go is-2" data-first>${esc(END.first[L])}</button>`; stage.append(bar); onEnd(() => bar.remove())
    let leave = false; bar.querySelector('button')!.addEventListener('click', () => { leave = true })
    let first = true
    const left = until(() => leave)
    for (;;) {
      await Promise.race([wait(first ? 2600 : 9000), left]); if (leave) break
      // the bell goes, and he goes back to his place by himself
      await ring(); hand.on = false; hands('off'); if (d.z < l.home[1] - 0.4) { joy = 0; bed(); goal.v = 1.6; await until(() => Math.abs(d.z - l.home[1]) < 0.1) }
      mood = { yaw: -0.5, brow: 0.5, earL: 1 }
      let on = false
      const h = hot('glow', UI.glow, () => { const [a, y, r] = flank(l.e, d, l.hole); return { x: a - r, y: y - r, w: r * 2, h: r * 2 } }, { tap: () => (on = true) }); h.el.classList.add('is-calling')
      const beat = window.setInterval(() => !gone && void ring(), 3000); onEnd(() => clearInterval(beat))
      let over_ = false; void wait(16000).then(() => (over_ = true)); await until(() => on || leave || over_); clearInterval(beat); h.rm()
      if (leave) break
      if (on) {
        Object.assign(fur, { sun: 0.7, lamp: 0.6, open: 0, lights: 1, train: -1.3, quake: 0, gran: 0, seen: true, riders: [] }); fur.bare(); bar.hidden = true
        await into(); hands('pet', UI.comb); await anim(2.2, (k) => (fur.train = -1.3 * (1 - k) * (1 - k))); fur.train = 0
        A.bell(0.08); await door(true); void say('v1'); send(['hat', 'pair', 'mouse', 'trunk'], 1.2); await wait(3400)
        const g = fur.send('gran', 0, 1); await wait(1500); g.stop = 99; await until(() => sayEl.hidden); await say('g5'); g.stop = 0
        send(['pie', 'flute', 'tall', 'brolly'], 1.1); await emptied(); await door(false)
        await anim(1.8, (k) => (fur.train = 1.4 * k * k)); hands('off'); await out(); bar.hidden = false
      }
      d.glow = 0; mood = {}; joy = 0.6; hands('free'); first = false
    }
    delete root.dataset.jan; bar.remove(); return restart('d1')
  }

  // ------------------------------------------------ from where it was left
  async function run(): Promise<void> {
    for (;;) {
      root.dataset.at = save.at
      if (save.at === 'd1') await day1()
      else if (save.at === 'plate') await platter()
      else if (save.at === 'sleep') { time('d1n'); await bedtime('sleep'); keep('d2') }
      else if (save.at === 'd2') await day2()
      else if (save.at === 'toys') await toys()
      else if (save.at === 'form') await form()
      else if (save.at === 'night') { time('d2n'); w.seat = 'bag'; setPlate(1); await bedtime('early', 0.8); keep('d3') }
      else if (save.at === 'd3') await day3()
      else if (save.at === 'door') await doorway()
      else if (save.at === 'stone') await stone()
      else if (save.at === 'last') await lastOne()
      else return january || !root.dataset.end ? jan() : paper()
      if (gone || (save.at as At) === 'done') return
    }
  }
  void ctx.entered.then(() => { if (!gone) void run() })
}
const LINE_MIN = R.LINE
