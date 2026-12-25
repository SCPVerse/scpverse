// SCP-529: Josie. One gesture: you stroke a cat, from the head to where she ends, and past it, where there is no cat.
// She does what any cat does, with the half she has. The dark end answers a hand in its own way, and the cheese in
// your lunch is the one thing the file forbids. When she is asleep, the page is over.
// ?pace=5 makes her fall asleep sooner, ?like=1 or 0 decides what the dark end does (tests).
import './scp529.css'
import { scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop as around } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { best, record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { along, drawCat, drawShade, gait, headAt, LOAF, onDark, PER, SIT, skin, SLEEP, STAND, STRETCH, type Pose, type Pt, type Touch } from './scp529-cat'
import { corridor, drawHand, lunch, slice } from './scp529-things'
import { call, callLength, makePurr, type Call, type Purr } from './scp529-sound'

const Q = new URLSearchParams(location.search)
const PACE = Number(Q.get('pace')) || 1
const LIKE = Q.get('like')
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
const T = {
  en: {
    title: 'Josie the Half-Cat',
    start: 'Lower level, lunch break. Somebody is coming down the corridor.', back: 'She went round the corridor and came back.',
    here: 'This is Josie. She walks about down here and likes people. Go on, stroke her.', hint: 'Start with her head, and run your hand along her back.',
    purr: 'She has started to purr.', past: 'After the ribs there is no more cat, and your hand goes through empty air. She lifts herself to meet it, as any cat would.',
    against: 'Not against the fur.', fast: 'Slower. She likes it slow.',
    sit: 'She sat down. Behind, nothing touches the floor, and she does not seem to notice.',
    itch: 'Her ear itches. She tries to reach it with a back leg, and there is no back leg. You do it.', itchHint: 'The ear on the right.', itched: 'That was the spot.',
    loaf: 'She lay down with her paws tucked under her chest.', knead: 'She is kneading the floor. That is a good sign.',
    dark: 'Where she ends it is only black, and it gives a little under your finger.',
    warn: 'She has stopped purring, and her ears went down. Take your hand away.', spared: 'You took your hand away in time. It passed.',
    swat: 'She scratched you. It is an ordinary scratch: nobody who got one had anything strange happen.', away: 'She has turned her face away. Give her a moment.', like: 'This time she liked it. It is not always so.',
    one: 'She ate the slice and is already looking at the rest.', two: 'Two slices. She does not even look at your hand now, only at the lunch box.', none: 'The cheese is gone, and she wanted more.', want: 'She wanted more cheese. She does not understand why it stopped.',
    refuse: 'She moves her head away. She can only think about the cheese.', shut: 'Close the lunch box', calmer: 'With the cheese out of sight, she remembers you.',
    sleep: 'She is asleep.', end: 'Josie fell asleep. You cannot get up now.', up: 'Get up very slowly', rise: 'You got up. So did she.', left: 'She stretched and went for a walk. Another corridor will find her.', call: 'Call Josie',
    sheet: 'Where is Josie?', staff: ['in the laundry', 'on top of the printer', 'on my report, asleep'], rule: 'No cheese for her! She gets upset when it runs out.',
    mine: (t: string) => `${t}, here with me. Asleep.`, scratch: ' She scratched me.', cheese: ' I gave her cheese. It was not enough.',
    pet: 'Josie. Use the arrows to move your hand over her, or press Enter to stroke her from the head to the end', box: 'Give Josie a slice of cheese', kEar: 'Scratch her ear', kDark: 'Touch the dark place where she ends',
  },
  'pt-BR': {
    title: 'Josie, a Meia Gata',
    start: 'Andar de baixo, hora do lanche. Vem vindo alguém pelo corredor.', back: 'Ela deu a volta no corredor e voltou.',
    here: 'Esta é a Josie. Ela anda solta por aqui e gosta de gente. Pode fazer carinho.', hint: 'Comece pela cabeça e desça a mão pelas costas.',
    purr: 'Ela começou a ronronar.', past: 'Depois da costela não tem mais gata, e a sua mão passa no vazio. Ela se empina para encontrar a mão, como toda gata faz.',
    against: 'Contra o pelo, não.', fast: 'Mais devagar. Ela gosta de carinho lento.',
    sit: 'Ela sentou. Atrás, nada encosta no chão, e ela parece nem notar.',
    itch: 'Coceira na orelha. Ela tenta alcançar com a pata de trás, e não tem pata de trás. Coce você.', itchHint: 'A orelha da direita.', itched: 'Era bem aí.',
    loaf: 'Ela deitou, com as patas dobradas embaixo do peito.', knead: 'Está amassando o chão com as patas. É bom sinal.',
    dark: 'Onde ela acaba é tudo preto, e cede um pouco debaixo do dedo.',
    warn: 'Ela parou de ronronar e baixou as orelhas. Tire a mão.', spared: 'Você tirou a mão a tempo. Passou.',
    swat: 'Ela arranhou você. É um arranhão comum: quem já levou um não teve nada de estranho.', away: 'Ela virou a cara. Dê um tempo para ela.', like: 'Desta vez ela gostou. Nem sempre é assim.',
    one: 'Ela comeu a fatia e já está olhando para o resto.', two: 'Duas fatias. Ela nem olha mais para a sua mão, só para a marmita.', none: 'O queijo acabou, e ela queria mais.', want: 'Ela queria mais queijo. Não entende por que parou.',
    refuse: 'Ela tira a cabeça. Só consegue pensar no queijo.', shut: 'Fechar a marmita', calmer: 'Com o queijo fora de vista, ela se lembra de você.',
    sleep: 'Ela dormiu.', end: 'A Josie dormiu. Agora não dá para você levantar.', up: 'Levantar bem devagar', rise: 'Você levantou. Ela também.', left: 'Ela se espreguiçou e foi passear. Deve aparecer em outro corredor.', call: 'Chamar a Josie',
    sheet: 'Cadê a Josie?', staff: ['na lavanderia', 'em cima da impressora', 'no meu relatório, dormindo'], rule: 'Nada de queijo! Ela fica muito triste quando acaba.',
    mine: (t: string) => `${t}, aqui comigo. Dormiu.`, scratch: ' Me arranhou.', cheese: ' Dei queijo. Não foi o bastante.',
    pet: 'Josie. Use as setas para mover a mão sobre ela, ou aperte Enter para passar a mão da cabeça até o fim', box: 'Dar uma fatia de queijo à Josie', kEar: 'Coçar a orelha dela', kDark: 'Encostar no preto onde ela acaba',
  },
}
const HERE = [
  x('Stroke Josie, slowly, from the head to where she ends. After a while she falls asleep.', 'Faça carinho na Josie, devagar, da cabeça até onde ela acaba. Depois de um tempo ela dorme.'),
  x('With the mouse, just move the hand over her. On a phone, slide a finger. On the keyboard, the arrows move the hand and Enter gives one long stroke.', 'Com o mouse, é só passar a mão por cima dela. No celular, deslize o dedo. No teclado, as setas movem a mão e Enter faz um carinho comprido.'),
  x('Her ears tell you what she thinks. If they go down, take your hand away.', 'As orelhas contam o que ela está achando. Se baixarem, tire a mão.'),
  x('There is nothing to win here.', 'Aqui não há nada para vencer.'),
]
type Mode = 'gone' | 'in' | 'stand' | 'sit' | 'itch' | 'loaf' | 'sleep' | 'eat' | 'beg' | 'sad' | 'wake' | 'out'
interface Kept { mode: Mode; care: number; slices: number; shut: boolean; scratched: boolean; fed: number; said: string[]; line: string }
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const frac = (v: number) => v - Math.floor(v)
const lerp = (a: number, b: number, k: number) => a + (b - a) * k

function mount(ctx: PageCtx, keep: { v: Kept | null }) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.j-stage'), cv = $<HTMLCanvasElement>('.j-cv'), petEl = $('.j-pet'), boxEl = $<HTMLButtonElement>('.j-box')
  const sayEl = $('.j-say'), shutB = $<HTMLButtonElement>('.j-shut'), upB = $<HTMLButtonElement>('.j-up'), callB = $<HTMLButtonElement>('.j-call')
  const g = cv.getContext('2d')!

  // ------------------------------------------------------------- the place
  let W = 0, H = 0, phone = false, dpr = 1, u = 1, ground = 0, home = 0, floor = 0
  const lb = { x: 0, y: 0, k: 1, lid: 1 }
  const size = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    phone = W < 820
    dpr = Math.min(phone ? 2 : 1.75, devicePixelRatio || 1)
    cv.width = W * dpr
    cv.height = H * dpr
    u = phone ? clamp(Math.min(W / 392, (H * 0.8 - 318) / 318), 0.72, 1.5) : clamp(Math.min(H / 520, W / 830), 0.9, 2.1)
    ground = H * (phone ? 0.815 : 0.875)
    floor = ground - (phone ? 34 : 62)
    home = phone ? W * 0.425 : W * 0.56
    Object.assign(lb, phone ? { x: 78, y: H - 26, k: 0.68 } : { x: W * 0.28, y: Math.min(H - 26, ground + 44), k: clamp(u * 0.72, 0.8, 1.3) })
    corridor($<HTMLCanvasElement>('.j-wall'), W, H, floor, dpr)
    if (mode !== 'in' && mode !== 'out') at = home
    place()
  }
  const place = () => {
    const put = (e: HTMLElement, a: number, b: number, w: number, h: number) => Object.assign(e.style, { left: `${a}px`, top: `${b}px`, width: `${w}px`, height: `${h}px` })
    const top = mode === 'loaf' || mode === 'sleep' ? 178 : 312
    const l = Math.max(0, home - 142 * u)
    put(petEl, l, ground - top * u, Math.min(W, home + (phone ? 250 : 300) * u) - l, top * u + 12)
    put(boxEl, lb.x - 96 * lb.k, lb.y - 138 * lb.k, 192 * lb.k, 148 * lb.k)
    petEl.hidden = !here()
    boxEl.hidden = !canGive()
  }

  // ------------------------------------------------------------- how she is
  const k0 = keep.v
  const st: Kept = k0 ?? { mode: 'in', care: 0, slices: 3, shut: false, scratched: false, fed: 0, said: [], line: '' }
  let mode: Mode = st.mode
  let at = 0 // where her chest is, in pixels
  let since = 0 // seconds in this mode
  let joy = k0 ? 0.6 : 0
  let clock = 0
  let phase = 0
  let still = 0 // seconds with nobody touching her
  let itch = 0
  let rump = 0
  let away = 0
  let miss = 0 // against the fur, or too fast
  let bite = 1
  let food: { left: number; t: number } | null = null
  let cross: { t: number; like: boolean; hit: number; safe: number } | null = null
  let dwell = 0
  let came = false
  let had = false
  let blink = 2.4
  let twitch: [number, number] = [0, 0]
  let mouth: { t: number; d: number } | null = null
  let sadCalls = 0
  let ended = false
  const pose: Pose = { ...(mode === 'sleep' ? SLEEP : mode === 'loaf' ? LOAF : mode === 'sit' ? SIT : STAND) }
  const speed = Object.fromEntries(Object.keys(pose).map((k) => [k, 0])) as unknown as Pose
  const here = () => !['gone', 'in', 'out', 'wake'].includes(mode)
  const canGive = () => st.slices > 0 && !st.shut && !food && ['stand', 'sit', 'itch', 'loaf', 'beg', 'sad'].includes(mode)
  const go = (m: Mode) => { mode = m; since = 0; place(); shutB.hidden = !((m === 'beg' || m === 'sad') && !st.shut) }

  const say = (t: string) => { if (sayEl.textContent !== t) sayEl.textContent = t; st.line = t }
  const once = (k: string, t: string) => { if (st.said.includes(k)) return false; st.said.push(k); say(t); return true }
  const speak = (k: Call) => {
    call(k)
    if (k !== 'trill' && k !== 'no') mouth = { t: 0, d: callLength(k) }
    cap({ trill: x('a short chirp', 'um cumprimento curto, de boca fechada'), ask: x('a meow, asking', 'um miado, pedindo'), sad: x('a long sad meow', 'um miado comprido e triste'), no: x('a low growl', 'um resmungo baixo') }[k])
  }
  /** Two feet are heard, and then the time that the other two would take. */
  const step = (i: number) => {
    const pan = clamp((at / W) * 2 - 1, -1, 1) * 0.7
    note({ f: 118 - i * 12, to: 70, dur: 0.07, vol: 0.05, pan })
    hush({ f: 4200, q: 3, dur: 0.018, vol: 0.022, pan })
  }

  // ------------------------------------------------------------- the hand
  const hand = { x: 0, y: 0, on: false, vis: 0, touch: false, mark: 0, jerk: 0, cheese: false, px: 0, py: 0, vx: 0, vy: 0 }
  let auto: { p: (t: number) => Pt; d: number; t: number; then?: () => void } | null = null
  let grab: { x: number; y: number; moved: boolean } | null = null
  const local = (a: number, b: number): Pt => [(a - at) / u, (b - ground) / u]
  const screen = ([a, b]: Pt): Pt => [at + a * u, ground + b * u]
  const pos = (e: PointerEvent): Pt => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const near = (a: number, b: number) => { const [p, q] = local(a, b); return here() && p > -175 && p < pose.ex + 130 && q > pose.cy - 215 && q < 26 }
  const moveHand = (e: PointerEvent) => {
    const [a, b] = pos(e)
    hand.touch = e.pointerType !== 'mouse'
    if (!hand.on) (hand.px = a), (hand.py = b)
    hand.x = a
    hand.y = b
    hand.on = hand.cheese || (near(a, b) && (!hand.touch || e.buttons > 0))
  }
  stage.addEventListener('pointermove', (e) => {
    if ((e.target as HTMLElement).closest('.j-text button, .j-keys')) return void (hand.on = false)
    if (auto && e.pointerType === 'mouse' && Math.hypot(e.movementX, e.movementY) < 2) return
    auto = null
    if (grab && Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > 8) {
      grab.moved = true
      if (!hand.cheese && canGive()) (hand.cheese = true), hush({ f: 2600, dur: 0.07, vol: 0.05 })
    }
    moveHand(e)
  })
  petEl.addEventListener('pointerdown', (e) => {
    if (e.button) return
    auto = null
    try { stage.setPointerCapture(e.pointerId) } catch { /* gone */ }
    moveHand(e)
  })
  boxEl.addEventListener('pointerdown', (e) => {
    if (e.button || !canGive()) return
    grab = { x: e.clientX, y: e.clientY, moved: false }
    try { boxEl.setPointerCapture(e.pointerId) } catch { /* gone */ }
  })
  const release = (e: PointerEvent) => {
    if (hand.cheese) {
      const [hx, hy] = screen(headAt(pose))
      hand.cheese = false
      if (Math.hypot(hand.x - hx, hand.y - hy) < 165 * u || near(hand.x, hand.y)) give()
      else hush({ f: 700, type: 'lowpass', dur: 0.08, vol: 0.1 })
    }
    if (hand.touch || e.type === 'pointercancel') hand.on = false
    window.setTimeout(() => (grab = null))
  }
  stage.addEventListener('pointerup', release)
  stage.addEventListener('pointercancel', release)
  stage.addEventListener('pointerleave', () => { if (!hand.cheese) hand.on = false })
  /** A stroke that the page makes for whoever has no pointer. */
  const run = (p: (t: number) => Pt, d: number, then?: () => void) => {
    if (!here()) return
    auto = { p, d, t: 0, then }
    const [a, b] = screen(p(0))
    if (!hand.on) (hand.px = a), (hand.py = b)
  }
  const long = (t: number): Pt => {
    const [hx, hy] = headAt(pose)
    if (t < 0.22) return [lerp(hx - 26, hx + 24, t / 0.22), hy - 44 - Math.sin((t / 0.22) * 3.1) * 8]
    const k = (t - 0.22) / 0.78
    const p = skin(pose, Math.min(1, k * 1.25), -0.86)
    const e = skin(pose, 1, -0.86), f = skin(pose, 0.9, -0.86)
    const m = Math.max(0, k * 1.25 - 1) * 10
    return k < 0.1 ? [lerp(hx + 24, p[0], k * 10), lerp(hy - 44, p[1], k * 10)] : [p[0] + (e[0] - f[0]) * m, p[1] + (e[1] - f[1]) * m]
  }
  const earSpot = (): Pt => { const [hx, hy] = headAt(pose); const [c, q] = [Math.cos(pose.roll), Math.sin(pose.roll)]; return [hx + 40 * c + 50 * q, hy + 40 * q - 50 * c] }
  const scratch = (t: number): Pt => { const [a, b] = earSpot(); return [a + Math.sin(t * 40) * 8, b + Math.cos(t * 40) * 9] }
  const middle = (): Pt => [pose.ex, pose.ey]
  const keys = new Set<string>()
  petEl.addEventListener('keydown', (e) => {
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      if (!hand.on) { const [a, b] = headAt(pose); [hand.x, hand.y] = screen([a, b - 40]); hand.px = hand.x; hand.py = hand.y }
      hand.on = true
      hand.touch = false
      auto = null
      keys.add(e.key)
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      if (!auto) run(long, 2.1)
    }
  })
  const lift = (e: KeyboardEvent) => keys.delete(e.key)
  window.addEventListener('keyup', lift)
  ctx.onEnd(() => window.removeEventListener('keyup', lift))
  petEl.addEventListener('blur', () => { keys.clear(); hand.on = false })
  petEl.addEventListener('click', (e) => { if (!e.detail) run(long, 2.1) }) // a click with no pointer comes from a screen reader
  $('.j-kear').addEventListener('click', () => run(scratch, 2.6))
  $('.j-kdark').addEventListener('click', () => run(middle, 1.1))
  boxEl.addEventListener('click', () => { if (!grab?.moved) give() })

  // ------------------------------------------------------------- cheese
  function give() {
    if (!canGive()) return
    st.slices--
    st.fed++
    food = { left: 1, t: 0 }
    bite = 1
    hush({ f: 900, type: 'lowpass', dur: 0.09, vol: 0.12 })
    cross = null
    away = 0
    go('eat')
  }
  shutB.addEventListener('click', () => {
    if (st.shut) return
    st.shut = true
    note({ f: 520, to: 380, dur: 0.12, vol: 0.05, type: 'triangle' })
    hush({ f: 1500, dur: 0.08, vol: 0.12 })
    go('sit')
    joy = 0.15
    ctx.later(1500, () => here() && say(s.calmer))
    petEl.focus({ preventScroll: true })
    hand.on = false
  })

  // ------------------------------------------------------------- the end, and once more
  const sheet = $('.j-sheet ul')
  const mine = (t: string, cls: string) => { const li = document.createElement('li'); li.className = `is-mine ${cls}`; li.textContent = t; sheet.append(li) }
  const finish = (quiet = false) => {
    if (ended) return
    ended = true
    stage.classList.add('is-end')
    upB.hidden = false
    say(s.end)
    if (quiet) return
    const now = new Date()
    const line = s.mine(now.toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' })) + (st.scratched ? s.scratch : '') + (st.fed ? s.cheese : '')
    sheet.querySelectorAll('.is-new').forEach((e) => (e.className = 'is-mine is-old'))
    mine(line, 'is-new')
    for (let i = 0; i < 9; i++) hush({ f: 3300 + (i % 3) * 500, q: 3, dur: 0.05, vol: 0.02, at: 0.5 + i * 0.22 })
    setNote('529.folha', line)
    record('scp-529', (best('scp-529') ?? 0) + 1)
    setNote('trace.529', Date.now())
    focusEnd(sayEl)
  }
  upB.addEventListener('click', () => {
    if (mode !== 'sleep') return
    upB.hidden = true
    ended = false
    stage.classList.remove('is-end')
    hand.on = false
    speak('trill')
    say(s.rise)
    focusEnd(sayEl)
    go('wake')
  })
  callB.addEventListener('click', () => {
    callB.hidden = true
    Object.assign(st, { care: 0, slices: 3, shut: false, scratched: false, fed: 0, said: [] })
    joy = itch = sadCalls = 0
    hand.mark = 0
    say(s.back)
    enter()
    sayEl.tabIndex = -1
    sayEl.focus({ preventScroll: true })
  })
  const enter = () => {
    Object.assign(pose, reduced ? LOAF : STAND)
    if (reduced) { at = home; go('loaf'); arrive() } else { at = W + 150 * u; go('in') }
  }
  const arrive = () => { speak('trill'); joy = 0.12; ctx.later(st.said.includes('hi') ? 0 : 500, () => once('hi', s.here)) }

  // ------------------------------------------------------------- one moment of her life
  let purr: Purr | null = null
  ctx.onEnd(() => purr?.stop())
  let level = 0
  let zone = ''
  const tick = (dt: number) => {
    clock += dt
    since += dt
    // ---- where the hand is
    if (auto) {
      auto.t += dt / auto.d
      hand.on = true
      ;[hand.x, hand.y] = screen(auto.p(Math.min(1, auto.t)))
      if (auto.t >= 1) { const f = auto.then; auto = null; hand.on = false; f?.() }
    }
    if (keys.size) {
      const v = 230 * u * dt
      hand.x = clamp(hand.x + ((keys.has('ArrowRight') ? 1 : 0) - (keys.has('ArrowLeft') ? 1 : 0)) * v, at - 150 * u, at + (pose.ex + 120) * u)
      hand.y = clamp(hand.y + ((keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0)) * v, ground - 310 * u, ground)
    }
    hand.vis += ((hand.on ? 1 : 0) - hand.vis) * Math.min(1, dt * (hand.touch ? 22 : 11))
    hand.jerk = Math.max(0, hand.jerk - dt / 0.9)
    const f = Math.min(1, dt * 14)
    hand.vx += ((hand.x - hand.px) / u / dt - hand.vx) * f
    hand.vy += ((hand.y - hand.py) / u / dt - hand.vy) * f
    hand.px = hand.x
    hand.py = hand.y
    const [px, py] = local(hand.x, hand.y)
    const quick = Math.hypot(hand.vx, hand.vy)
    const [hx, hy] = headAt(pose)
    const reachable = hand.on && hand.vis > 0.4 && !hand.jerk && !hand.cheese && here()
    const dh = Math.hypot(px - hx, py - (hy - 6))
    const q = along(pose, px, py)
    const was = zone
    zone = ''
    if (reachable) {
      if (dh < 82) zone = 'head'
      else if (onDark(pose, px, py) && Math.abs(q.v) < 0.82) zone = 'dark'
      else if (q.s >= 1 && q.s < 1.8 && Math.abs(q.v) < 1.7) zone = 'past'
      else if (q.s < 1 && Math.abs(q.v) < 1.35) zone = 'back'
    }
    const touching = zone === 'head' || zone === 'back' || zone === 'dark'
    still = touching ? 0 : still + dt
    const [ea, eb] = earSpot()
    const onEar = zone === 'head' && Math.hypot(px - ea, py - eb) < 46
    // with the fur (towards where she ends), against it, or too fast
    const flow = hand.vx * (pose.ex - pose.cx) + hand.vy * (pose.ey - pose.cy) > 0
    const good = touching && zone !== 'dark' && quick > 14 && quick < 900 && (zone === 'head' || flow || quick > 330)
    miss = clamp(miss + (touching && (quick > 1050 || (zone === 'back' && !flow && quick > 40 && quick < 260)) ? dt : -dt * 0.4), 0, 2)
    if (miss > 1.1 && here() && mode !== 'sleep') { miss = 0; once(quick > 900 ? 'fast' : 'against', quick > 900 ? s.fast : s.against) }

    // ---- mood
    const glad = ['stand', 'sit', 'itch', 'loaf', 'sleep'].includes(mode) && !cross && away <= 0
    if (glad && good) {
      joy = Math.min(1, joy + dt * 0.3)
      if (mode !== 'itch') st.care += dt * PACE
      hint.ok()
      if (joy > 0.3) once('purr', s.purr)
    } else if (mode !== 'sleep') joy = Math.max(here() && glad ? 0.1 : 0, joy - dt * (glad ? 0.035 : 0.8))
    if (zone === 'past' && (was === 'back' || was === 'dark') && hand.vx > 20 && glad && mode !== 'sleep') { rump = 1; if (joy > 0.25) once('past', s.past) }
    rump = Math.max(0, rump - dt / 1.1)
    away = Math.max(0, away - dt)

    // ---- the dark end
    // when she sits or lies down her end can arrive under a resting hand: only a hand that
    // went there itself counts, or a finger that lands right on it
    const held = hand.on && hand.vis > 0.4
    if (zone !== 'dark') came = false
    else if ((held && !had) || (quick > 25 && since > 1.2)) came = true
    had = held
    const slow = zone === 'dark' && quick < 240 && came
    dwell = slow ? dwell + dt : Math.max(0, dwell - dt * 2)
    const edge = glad && zone === 'back' && q.s > 0.84 && quick < 170 && mode !== 'sleep'
    if (dwell > 0.45 && !cross && away <= 0 && !['eat', 'beg', 'sad', 'sleep'].includes(mode) && here()) {
      const like = LIKE ? LIKE === '1' : st.said.includes('dark') && Math.random() < 0.28
      cross = { t: 0, like, hit: 0, safe: 0 }
      if (like) say(s.like)
      else { say(st.said.includes('dark') ? s.warn : `${s.dark} ${s.warn}`); speak('no') }
      if (!st.said.includes('dark')) st.said.push('dark')
    }
    if (cross) {
      cross.t += dt
      if (cross.like) {
        joy = Math.min(1, joy + dt * 0.5)
        if (cross.t > 1.6 && zone !== 'dark') cross = null
      } else if (cross.hit) {
        if (cross.hit === 1 && cross.t > 0.16) {
          cross.hit = 2
          hand.jerk = 1
          hand.mark = 0.01
          st.scratched = true
          hush({ f: 2300, to: 1500, dur: 0.09, vol: 0.12 })
          cap(x('a quick scratch', 'uma unhada rápida'))
          say(s.swat)
        }
        if (cross.t > 0.75) { cross = null; away = 5; ctx.later(5200, () => away <= 0 && here() && !cross && st.line === s.swat && say(s.away)) }
      } else {
        cross.safe = touching ? 0 : cross.safe + dt
        if (cross.safe > 0.7) { cross = null; joy = 0.12; say(s.spared) }
        else if (cross.t > 2.6 && touching) { cross.t = 0; cross.hit = 1 }
      }
    }
    if (hand.mark) hand.mark = Math.min(1, hand.mark + dt * 5)

    // ---- what she does next
    const C = st.care
    if (mode === 'stand' && C > 5 && since > 2 && !cross && !rump) { go('sit'); say(s.sit) }
    else if (mode === 'sit' && !cross && away <= 0) {
      if (!st.said.includes('itch') && C > 9 && since > 3.4) { go('itch'); once('itch', s.itch); itch = 0 }
      else if (st.said.includes('itched') && C > 14.5 && since > 3) { go('loaf'); say(s.loaf) }
      else if (st.said.includes('itched') && joy > 0.8 && since > 2.4 && !reduced) once('knead', s.knead)
    } else if (mode === 'itch') {
      if (onEar && quick > 14) itch += dt
      else if (zone === 'head' && quick > 14) itch += dt * 0.4
      if (itch > 1.9 / Math.min(2, PACE)) { st.said.push('itched'); joy = 1; st.care = Math.max(st.care, 9.5); say(s.itched); speak('trill'); go(reduced ? 'loaf' : 'sit') }
    } else if (mode === 'loaf') {
      if (reduced && !st.said.includes('itch') && C > 5) { go('itch'); once('itch', s.itch); itch = 0 }
      else if (C > (reduced ? 11 : 20.5) && since > 3 && !cross && away <= 0 && (!reduced || st.said.includes('itched'))) { go('sleep'); say(s.sleep) }
    } else if (mode === 'sleep' && since > 3.2 && !ended) finish()
    else if (mode === 'eat' && food) {
      food.t += dt
      const n = Math.min(3, Math.floor((food.t - 0.75) / 0.72) + 1)
      if (food.t > 0.75 && 1 - n / 3 < food.left - 0.01) { food.left = 1 - n / 3; bite = 0; hush({ f: 1100, type: 'lowpass', dur: 0.09, vol: 0.14 }); note({ f: 210, to: 150, dur: 0.06, vol: 0.03 }) }
      if (food.t > 3.5) {
        food = null
        go(st.slices ? 'beg' : 'sad')
        say(st.slices === 2 ? s.one : st.slices === 1 ? s.two : s.none)
        sadCalls = 0
      }
    } else if (mode === 'beg') {
      if (since > 2.2 && sadCalls === 0) { sadCalls = 1; speak('ask') }
      if (since > 9) { sadCalls = 0; go('sad'); say(s.want) }
    } else if (mode === 'sad') {
      if (since > 1 + sadCalls * 5.5 && sadCalls < 4) { sadCalls++; speak('sad') }
      if (touching && good && since > 1.2) once('refuse', s.refuse)
    } else if (mode === 'in') {
      if (at <= home) { at = home; go('stand'); arrive() }
    } else if (mode === 'wake' && since > (reduced ? 0.8 : 3)) {
      if (reduced) { go('gone'); gone() } else go('out')
    } else if (mode === 'out' && at < -260 * u) { go('gone'); gone() }

    // ---- walking: two feet on the ground, and a back that sways for the other two
    const walking = mode === 'in' || mode === 'out'
    if (walking) {
      const v = 158 * clamp(since * 2, 0.3, 1) * (mode === 'in' ? clamp((at - home) / (60 * u), 0.34, 1) : 1)
      at -= v * u * dt
      const old = phase
      phase += v * PER * dt
      for (const i of [0, 1]) if (frac(phase + i / 2) < frac(old + i / 2)) step(i)
    }

    // ---- the pose she is going to
    const base = mode === 'sit' || mode === 'itch' || mode === 'beg' || mode === 'sad' ? (reduced && mode === 'itch' ? LOAF : SIT) : mode === 'loaf' ? LOAF : mode === 'sleep' ? SLEEP : mode === 'wake' ? (since < 0.7 ? { ...SLEEP, lid: 0.5, earL: 0.4, earR: 0.1 } : since < 2.2 ? STRETCH : STAND) : STAND
    const w: Pose = { ...base }
    const breath = mode === 'sleep' ? 0.24 : 0.36
    const inhale = frac(clock * breath) < 0.44
    w.air = inhale ? 1 : 0
    const look = (a: number, b: number, k = 1) => {
      const dx = a - hx, dy = b - hy
      w.yaw = lerp(base.yaw, clamp(dx / 210, -0.95, 0.95), k)
      w.pitch = lerp(base.pitch, clamp(dy / 230, -0.7, 0.8), k)
      w.gx = clamp(dx / 120, -1, 1)
      w.gy = clamp(dy / 120, -1, 1)
    }
    if (walking) {
      Object.assign(w, gait(w, phase))
      w.yaw = mode === 'in' ? lerp(-0.85, -0.15, clamp(1 - (at - home) / (240 * u))) : -0.95
      w.gx = mode === 'in' ? -0.3 : -0.8
      w.earL = w.earR = 0.7
      w.pupil = 0.4
    } else if (mode === 'eat') {
      const down = food && food.t > 0.35 && food.t < 3.1
      Object.assign(w, STAND, { air: w.air, pupil: 1, earL: 0.9, earR: 0.9, whisk: 0.8 })
      if (down) {
        bite = Math.min(1, bite + dt * 4)
        Object.assign(w, { cy: -112, hx: -70, hy: 52 + (1 - bite) * 7, pitch: 0.62, lid: 0.42, nx: 6, fx: 34, yaw: -0.3, mouth: 0.18 + 0.2 * Math.abs(Math.sin(clock * 9)), gy: 0.8 })
      } else look(-78, -6)
    } else if (mode === 'beg' || mode === 'sad') {
      const [bx, by] = local(lb.x, lb.y - 40 * lb.k)
      const sad = mode === 'sad'
      if (hand.cheese) look(px, py)
      else if (sad && Math.sin(clock * 0.9) > 0.35) look(hx - 20, hy - 40, 0.8)
      else look(bx, by)
      w.pupil = 0.95
      w.earL = sad ? -0.55 : 0.8
      w.earR = sad ? -0.6 : 0.8
      w.lid = sad ? 0.26 : 0.02
      w.whisk = sad ? -0.6 : 0.7
      if (sad) { w.hy += 14; w.cy += 5; if (touching) { w.hx += clamp(hx - px, -1, 1) * 24; w.yaw = px > hx ? -0.85 : 0.5 } }
    } else if (mode === 'sleep') {
      if (touching && zone === 'head') { w.roll += clamp((px - hx) / 300, -0.12, 0.12); w.earR = 0.3 }
    } else if (mode === 'wake') w.pupil = 0.5
    else if (cross && !cross.like) {
      look(px, py, 1)
      Object.assign(w, { earL: -0.95, earR: -0.95, pupil: 0.12, lid: 0.2, whisk: -1 })
      if (mode !== 'loaf') { w.hx += 34; w.hy += 2 }
      if (cross.hit) {
        const d = Math.hypot(px - pose.cx, py - pose.cy)
        const k = Math.min(1, 118 / d) * (cross.t < 0.22 ? 1 : cross.t < 0.5 ? 0.7 : 0)
        if (k) { w.nx = pose.cx + (px - pose.cx) * k; w.ny = pose.cy + (py - pose.cy) * k + 12; w.claw = 1; w.fold = 0 }
      } else if (cross.t > 1.2) { w.ny -= 20; w.claw = 0.5; w.fold = 0 }
    } else if (away > 0) {
      Object.assign(w, { yaw: -1.2, earL: -0.12, earR: -0.2, lid: 0.3, pupil: 0.25 })
      if (touching) w.roll = -0.1
    } else {
      // content, in some degree
      w.pupil = 0.4 + joy * 0.45
      w.earL = 0.2 + twitch[0]
      w.earR = 0.2 + twitch[1]
      w.lid = 0.1 + joy * 0.26
      if (hand.cheese) { look(px, py); Object.assign(w, { pupil: 1, earL: 1, earR: 1, whisk: 1, lid: 0 }) }
      else if (zone === 'head') {
        // she pushes back into the hand
        w.hx += clamp((px - hx) * 0.24, -17, 17)
        w.hy += clamp((py - hy) * 0.2, -12, 12)
        w.roll = clamp((px - hx) / 60, -1, 1) * (py > hy + 20 ? -0.2 : 0.24)
        w.pitch = py > hy + 26 ? -0.75 : 0.18
        w.yaw = clamp((px - hx) / 150, -0.4, 0.4)
        w.lid = 0.6 + joy * 0.55
        if (onEar) w.earR = -0.35 + Math.sin(clock * 21) * 0.12 * (reduced ? 0 : 1)
        else if (px < hx - 14 && py < hy - 26) w.earL = -0.3
        w.whisk = 0.5
      } else if (zone === 'back') {
        w.arch += 7 + 6 * Math.sin(clamp(q.s) * Math.PI)
        w.cy -= (1 - q.s) * 5
        w.ey -= q.s * 9
        w.lid = 0.36 + joy * 0.5
        w.hy -= 4
        w.yaw = -0.1
        w.pitch = -0.2
      } else if (hand.on && hand.vis > 0.3) look(px, py, 0.85)
      else if (still > 4 && Math.sin(clock * 0.31) > 0.5) { w.yaw = -0.8; w.gx = -0.6 }
      else { w.yaw = -0.08; w.gx = Math.sin(clock * 0.4) * 0.2; w.pitch = -0.08 }
      if (edge) { w.earR = -0.75; w.lid = 0.16 }
      if (rump > 0) { const k = Math.sin(Math.min(1, rump * 1.15) * Math.PI); w.ey -= 40 * k * (mode === 'loaf' ? 0.35 : 1); w.arch -= 7 * k; w.cy += 5 * k }
      if (mode === 'itch') {
        // a fine try: she leans into a leg that is not there
        const go = frac(since / 3.2) < 0.62 && zone !== 'head'
        if (go) {
          Object.assign(w, { roll: 0.5, lid: 0.72, whisk: -0.3, earR: -0.25, yaw: 0.25, pitch: 0.1 })
          w.hx += 20
          w.hy += 12
          if (!reduced) { const j = Math.sin(clock * 44); w.hx += j * 5; w.ex += Math.sin(clock * 44 + 1) * 7; w.ey += j * 5; w.roll += j * 0.05 }
        } else if (zone !== 'head') { w.yaw = 0.1; w.pupil = 0.8; w.roll = 0.16; w.earR = -0.2 }
        else { w.roll = 0.3; w.hx += 10 }
      }
      if (mode === 'sit' && st.said.includes('knead') && joy > 0.6 && !reduced) { const k = Math.sin(clock * 4.2); w.ny = -Math.max(0, k) * 13; w.fy = -3 - Math.max(0, -k) * 13; w.cx += k * 2 }
    }
    // blinking, and ears that hear things we do not
    blink -= dt
    if (blink < 0 && mode !== 'sleep') { w.lid = 1; if (blink < -0.13) blink = 2.5 + Math.random() * 4 }
    if (Math.random() < dt * 0.35) twitch = [Math.random() < 0.5 ? 0.7 : 0, Math.random() < 0.5 ? -0.5 : 0.5]
    else if (Math.random() < dt * 4) twitch = [0, 0]
    if (mouth) { mouth.t += dt / mouth.d; if (mouth.t >= 1) mouth = null; else { w.mouth = Math.sin(mouth.t * Math.PI) * 0.8; w.pitch -= 0.2 } }

    // ---- springs: heavy for the body, light for the ears and the lids
    for (const k of Object.keys(pose) as (keyof Pose)[]) {
      const [a, b] = walking && 'nxnyfxfy'.includes(k) ? [900, 60] : k === 'lid' ? [320, 34] : k === 'earL' || k === 'earR' ? [210, 19] : k === 'air' ? [7, 5] : 'nxnyfold'.includes(k) && cross?.hit ? [700, 44] : 'hxhyrollyawpitch'.includes(k) ? [mode === 'itch' ? 190 : 62, mode === 'itch' ? 20 : 12.5] : k === 'ex' || k === 'ey' ? [mode === 'itch' ? 160 : 44, 10] : k === 'gx' || k === 'gy' || k === 'pupil' ? [120, 20] : [40, 11]
      const damp = reduced ? 2 * Math.sqrt(a) : b
      speed[k] += ((w[k] - pose[k]) * a - speed[k] * damp) * dt
      pose[k] += speed[k] * dt
    }
    pose.lid = clamp(pose.lid)

    // ---- the purr follows all of it
    const want = glad && !edge ? (mode === 'sleep' ? 0.42 : joy < 0.25 ? 0 : joy * (touching ? 1 : 0.68)) : cross?.like ? 1 : 0
    level += (want - level) * Math.min(1, dt * (want < level ? 5 : 1.6))
    if (level > 0.02 && !purr) purr = makePurr()
    purr?.set(level < 0.02 ? 0 : level, inhale, mode === 'sleep' ? 1 : 0)
    if (level > 0.3 && since > 1) onceCap()
    lb.lid += ((st.shut ? 0 : 1) - lb.lid) * Math.min(1, dt * 9)
  }
  let capped = false
  const onceCap = () => { if (!capped) (capped = true), cap(x('purring', 'ronronado')) }
  const gone = () => { say(s.left); callB.hidden = false; callB.focus({ preventScroll: true }) }

  // ------------------------------------------------------------- the picture
  const paint = (dt: number) => {
    stage.classList.toggle('is-hand', hand.on && !hand.touch)
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, cv.width, cv.height)
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    if (mode !== 'gone') {
      const [px, py] = local(hand.x, hand.y)
      const touch: Touch | null = zone && zone !== 'past' ? { x: px, y: py, vx: hand.vx, vy: hand.vy, on: hand.vis } : null
      g.save()
      g.translate(at, ground)
      g.scale(u, u)
      drawShade(g, pose)
      if (food) slice(g, -80, -4, food.left, 0, 0.9)
      drawCat(g, pose, { touch, t: clock, purr: reduced ? 0 : level, calm: reduced, dt }, zone === 'dark' ? clamp(dwell * 3) : 0)
      g.restore()
    }
    lunch(g, lb.x, lb.y, lb.k, st.slices - (hand.cheese ? 1 : 0), lb.lid)
    if (hand.vis > 0.01) {
      const j = Math.sin(Math.min(1, hand.jerk * 1.25) * Math.PI * 0.5) * 95 * u
      const out = (1 - hand.vis) * H * 0.8
      const k = (phone ? 0.86 : 0.98) * clamp(u, 0.8, 1.7)
      drawHand(g, hand.x + j * 0.6 + out * 0.72, hand.y - j - out, k, { mark: hand.mark, t: clock, go: Math.hypot(hand.vx, hand.vy) / 200, cheese: hand.cheese, calm: reduced, from: phone ? 150 : 126 })
    }
  }

  // ------------------------------------------------------------- running
  const air = around('ventilacao', 0.1)
  ctx.onEnd(() => air.stop())
  const old = getNote<string>('529.folha', '')
  if (old) mine(old, k0?.mode === 'sleep' ? '' : 'is-old')
  size()
  const ro = new ResizeObserver(() => { if (stage.clientWidth !== W || stage.clientHeight !== H) size() })
  ro.observe(stage)
  ctx.onEnd(() => ro.disconnect())
  const hint = stuck((n) => say(n || mode !== 'itch' ? s.hint : s.itchHint), { after: 12, times: 3, when: () => here() && still > 6 && ['stand', 'sit', 'itch', 'loaf'].includes(mode) })
  ctx.onEnd(hint.stop)
  if (k0) {
    if (!here() || mode === 'eat') mode = 'stand'
    at = home
    go(mode)
    if (mode === 'sleep') finish(true)
    else say(s.here)
  } else {
    at = W + 150 * u
    say(s.start)
    mode = 'gone'
    place()
    void ctx.entered.then(() => ctx.later(500, enter))
  }
  let raf = 0
  let last = performance.now()
  let seen = true
  const io = new IntersectionObserver((e) => (seen = e[0].isIntersecting))
  io.observe(stage)
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    if (!seen || dt <= 0) return void purr?.set(0, true, 0)
    // small steps keep the springs steady when the machine is busy
    const n = Math.ceil(dt / 0.012)
    for (let i = 0; i < n; i++) tick(dt / n)
    paint(dt)
  }
  raf = requestAnimationFrame(frame)
  // with the tab hidden nothing moves, and she should not be heard either
  const unseen = () => document.hidden && purr?.set(0, true, 0)
  document.addEventListener('visibilitychange', unseen)
  ctx.onEnd(() => {
    document.removeEventListener('visibilitychange', unseen)
    cancelAnimationFrame(raf)
    io.disconnect()
    keep.v = { ...st, mode }
  })
  if (import.meta.env.DEV) {
    const spots = { head: () => { const [a, b] = headAt(pose); return screen([a, b - 40]) }, ear: () => screen(earSpot()), end: () => screen(middle()), back: (k: number) => screen(skin(pose, k, -0.8)), box: (): Pt => [lb.x, lb.y - 60 * lb.k] }
    ;(window as unknown as { __529: unknown }).__529 = { now: () => ({ mode, care: +st.care.toFixed(1), joy: +joy.toFixed(2), level: +level.toFixed(2), zone, cross: cross && { ...cross }, away: +away.toFixed(1), slices: st.slices, line: st.line, scratched: st.scratched }), at: (k: keyof typeof spots, n = 0) => spots[k](n) }
  }
}

export const view = () => {
  setHere(...HERE)
  const keep: { v: Kept | null } = { v: null }
  return scpPage({
    id: '529',
    body: (L) => {
      const s = T[L]
      return `<section class="j-stage" aria-label="${s.title}"><canvas class="j-wall" aria-hidden="true"></canvas>
        <aside class="j-sheet"><h2>${s.sheet}</h2><ul>${s.staff.map((t) => `<li class="is-staff">${t}</li>`).join('')}</ul><p>${s.rule}</p></aside><canvas class="j-cv" aria-hidden="true"></canvas>
        <div class="j-text"><h1>${s.title}</h1><p class="j-say" aria-live="polite"></p><div class="j-do"><button type="button" class="j-shut" hidden>${s.shut}</button><button type="button" class="j-up" hidden>${s.up}</button><button type="button" class="j-call" hidden>${s.call}</button></div></div>
        <div class="j-pet" role="button" tabindex="0" aria-label="${s.pet}" hidden></div>
        <button type="button" class="j-box" aria-label="${s.box}" hidden></button>
        <div class="j-keys"><button type="button" class="j-kear">${s.kEar}</button><button type="button" class="j-kdark">${s.kDark}</button></div></section>`
    },
    mount: (ctx) => mount(ctx, keep),
    file: {
      about: [
        x('A small grey tabby cat, female, known as Josie. Her body stops at the end of the ribs, in one clean line.', 'Uma gata pequena, cinza e tigrada, que chamam de Josie. O corpo dela para no fim das costelas, em linha reta.'),
        x('She is healthy and moves as if the other half were in its place. She walks as usual, and some time after a meal she makes the motions of a cat in a litter tray.', 'Ela tem saúde e se mexe como se a outra metade estivesse no lugar. Anda normalmente e, um tempo depois de comer, faz os movimentos de quem usa a caixa de areia.'),
        x('Where she ends you see only pure black, which also swallows the kinds of light we cannot see. It gives a little when touched. Stroked there, she sometimes purrs, but more often she turns with her claws out. The scratches are ordinary ones.', 'Onde ela acaba só se vê um preto puro, que engole também as luzes que a gente não enxerga. Ele cede um pouco ao toque. Com carinho ali, às vezes ela ronrona, mas o mais comum é se virar com as unhas de fora. Os arranhões são comuns.'),
        x('The missing half is not invisible. Anybody who looks can tell that it is not there.', 'A metade que falta não está invisível. Quem olha percebe que ela não existe.'),
      ],
      contain: [
        x('Nothing special has been needed so far. She is affectionate and walks freely about the lower levels.', 'Até agora não foi preciso nada de especial. Ela é carinhosa e anda solta pelos andares de baixo.'),
        x('Staff may not give her cheese: she becomes distressed when there is not enough of it.', 'A equipe não pode dar queijo a ela: se não for o bastante, ela fica aflita.'),
      ],
    },
    ours: x('The corridor, the lunch box, the sheet on the wall, the itchy ear and the nap are SCPVerse’s own. So are the ways she sits, stretches and lifts herself: the file only says that she moves as if she were whole.', 'O corredor, a marmita, a folha na parede, a coceira na orelha e o cochilo são criação do SCPVerse. O jeito de sentar, espreguiçar e se empinar também: a ficha só diz que ela se mexe como se estivesse inteira.'),
  })
}
