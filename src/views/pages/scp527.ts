// SCP-527, Mr. Fish. A man reading a newspaper, and nothing odd to see until somebody lowers it. The Site tied a “?” to
// everything he owns; each one builds up to a secret and comes to nothing. Then he takes the clipboard and asks the visitor the
// same questions, and they answer with the one part of the body in which the two of them differ: by shaking their head.
import './scp527.css'
import { gsap } from 'gsap'
import { scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { draw, puppet, REST, START, type Pose } from './scp527-art'
import { HERE, HIS, NAMES, ROW, SAY, T, x, type SayId } from './scp527-lines'

type St = 'paper' | 'room' | 'ask' | 'end'
const THINGS = ['bowl', 'basin', 'foot', 'leaf'] as const
type Thing = (typeof THINGS)[number]
/** Where each thing can be touched, in the units of the picture: x, y, w, h. */
const SPOT: Record<Thing | 'paper' | 'sole', [number, number, number, number]> = {
  paper: [-176, 188, 352, 268], bowl: [-304, 306, 124, 166], basin: [174, 392, 126, 148], foot: [8, 716, 172, 112], leaf: [182, 242, 116, 142], sole: [-46, 446, 240, 392],
}
const FOUND: Record<Thing, Text> = { bowl: T.no, basin: T.no, foot: x('Name', 'Nome'), leaf: x('No. 12', 'N.º 12') }
interface Kept { n: number; gills: boolean }

/** A change of language or of calm builds the page again: this is where the visitor was. */
let keep = { at: -1e9, st: 'paper' as St, done: [] as Thing[], ans: [] as boolean[] }

function mount(ctx: PageCtx) {
  const { root, main, L, reduced: calm, later } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.mf'), sayEl = $('.mf-say'), sr = $('.mf-sr'), askEl = $('.mf-ask'), sheet = $('.mf-sheet'), leaflet = $('.mf-leaf')
  const svg = $<SVGSVGElement>('.mf-svg')
  svg.innerHTML = draw(L)
  const doll = puppet(svg)
  const pose: Pose = { ...START }
  const btn = Object.fromEntries((Object.keys(SPOT) as (keyof typeof SPOT)[]).map((k) => [k, $<HTMLButtonElement>(`.mf-b-${k}`)])) as Record<keyof typeof SPOT, HTMLButtonElement>
  const kept = getNote<Kept>('527', { n: 0, gills: false })

  let st: St = 'paper'
  let busy = false
  let alive = true
  const done = new Set<Thing>()
  let ans: boolean[] = []
  let zoom = 1

  // ------------------------------------------------ the picture
  let u = 1, W = 0, H = 0, x0 = 0, y0 = 0
  const size = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    u = Math.min(H / 862, W / 620)
    const vh = H / u
    const more = Math.max(0, vh - 862)
    y0 = 868 + more * 0.3 - vh
    x0 = -W / u / 2
    view()
    for (const [k, [a, b, w, h]] of Object.entries(SPOT)) {
      const e = btn[k as Thing].style
      e.left = `${(a - x0) * u}px`
      e.top = `${(b - y0) * u}px`
      e.width = `${w * u}px`
      e.height = `${h * u}px`
    }
  }
  const view = () => {
    const [w, h] = [W / u / zoom, H / u / zoom]
    // closer means closer to his face
    const cy = 330
    // on a phone the clipboard takes the lower half, so the room goes up
    const top = st === 'end' && W <= 820 ? 176 - 72 / u : y0 + (cy - y0) * (1 - 1 / zoom)
    // at the end he moves over, and the clipboard has the other half
    const off = st === 'end' && W > 820 ? Math.min(245, W * 0.23) : 0
    stage.style.setProperty('--mx', `${-off}px`)
    svg.setAttribute('viewBox', `${(-w / 2 + off / u).toFixed(1)} ${top.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`)
    const headTop = (st === 'room' || st === 'ask' ? 166 : 186) - top
    stage.style.setProperty('--say', `${Math.max(104, headTop * u * zoom).toFixed(0)}px`)
  }
  const put = () => doll.set(pose)
  /** Goes there, or simply is there in calm mode. Once the page is left it never answers, so nothing goes on by itself. */
  const move = (to: Partial<Pose>, s: number, ease = 'power2.inOut') => {
    if (!alive) return new Promise<void>(() => {})
    if (calm) return Object.assign(pose, to), put(), Promise.resolve()
    return new Promise<void>((ok) => void gsap.to(pose, { ...to, duration: s, ease, onUpdate: put, onComplete: ok, onInterrupt: () => alive && ok(), overwrite: 'auto' }))
  }

  // ------------------------------------------------ time and words
  let hurryUp: (() => void) | null = null
  const wait = (ms: number) => new Promise<void>((ok) => later(ms, ok))
  /** A pause made for reading: a touch anywhere ends it. */
  const read = (ms: number) => new Promise<void>((ok) => {
    const end = () => { if (hurryUp === end) hurryUp = null; ok() }
    hurryUp = end
    later(ms, end)
  })
  const hurry = () => hurryUp?.()
  const tell = (t: Text) => (sr.textContent = t[L])
  let talk = 0
  const say = async (id: SayId, stay = false) => {
    if (!alive) return new Promise<void>(() => {})
    const me = ++talk
    const t = SAY[id][L]
    sayEl.textContent = t
    sayEl.hidden = false
    // the words come from where his head is, as far as the window allows
    const a = (pose.lean * Math.PI) / 180, room = Math.max(0, (W - sayEl.offsetWidth) / 2 - 14)
    sayEl.style.setProperty('--bx', `${Math.max(-room, Math.min(room, Math.sin(a) * 215 * u * zoom)).toFixed(0)}px`)
    sayEl.classList.remove('is-new')
    void sayEl.offsetWidth
    sayEl.classList.add('is-new')
    const lips = calm ? null : gsap.to(pose, { mouth: 0.75, duration: 0.11, repeat: Math.min(17, Math.ceil(t.length / 5) * 2 + 1), yoyo: true, ease: 'sine.inOut', onUpdate: put })
    const v = await voice(`527.${id}`)
    if (v.on) await Promise.race([v.done, new Promise<void>((ok) => (hurryUp = () => { v.stop(); ok() }))])
    else {
      if (!calm) for (let i = 0; i < Math.min(9, t.length / 5); i++) note({ f: 128 + ((i * 37 + t.length) % 5) * 9, to: 118, type: 'triangle', dur: 0.09, vol: 0.022, at: i * 0.15, attack: 0.02 })
      await read(900 + t.length * 55)
    }
    lips?.kill()
    pose.mouth = 0
    if (alive) put()
    if (me === talk && !stay) later(900, () => me === talk && (sayEl.hidden = true))
  }
  const shush = () => { talk++; sayEl.hidden = true }

  // ------------------------------------------------ what a secret sounds like, just before there is none
  const build = (s: number) => {
    cap(T.tense)
    note({ f: 55, to: 82, type: 'sine', dur: s, vol: 0.1, attack: s * 0.6 })
    note({ f: 82.5, to: 124, type: 'triangle', dur: s, vol: 0.03, attack: s * 0.8 })
    hush({ f: 200, to: 900, q: 1.2, dur: s, vol: 0.02, attack: s * 0.8 })
    stage.classList.add('is-tense')
    later(s * 1000, () => stage.classList.remove('is-tense'))
  }
  const turnTag = async (k: Thing) => {
    done.add(k)
    const g = svg.querySelector<SVGGElement>(`[data-tag="${k}"]`)!
    const face = () => {
      const t = g.querySelector('text')!
      t.textContent = FOUND[k][L]
      t.setAttribute('font-size', FOUND[k][L].length > 3 ? '32' : '28')
      g.classList.add('is-known')
      g.classList.toggle('is-long', FOUND[k][L].length > 3)
    }
    sfx('papel', { vol: 0.35 })
    if (calm) return face()
    await g.animate([{ scale: '1 1' }, { scale: '0.02 1' }], { duration: 160, easing: 'ease-in' }).finished
    face()
    await g.animate([{ scale: '0.02 1' }, { scale: '1.12 1', offset: 0.6 }, { scale: '1 1' }], { duration: 300, easing: 'ease-out' }).finished
  }

  // ------------------------------------------------ the state of things
  const set = (s: St) => {
    st = s
    root.dataset.st = s
    btn.paper.hidden = s !== 'paper'
    for (const k of THINGS) btn[k].hidden = s !== 'room' && s !== 'paper'
    btn.sole.hidden = true
    askEl.hidden = s !== 'ask'
    sheet.hidden = s !== 'end'
    view()
  }
  const focusIf = (e: HTMLElement) => {
    const a = document.activeElement
    if (!a || a === document.body || stage.contains(a)) e.focus({ preventScroll: true })
  }
  const nextThing = () => THINGS.find((k) => !done.has(k))
  let queue: Thing | null = null
  const settle = async () => {
    busy = false
    const q = queue
    queue = null
    if (st !== 'room' || !alive) return
    if (!nextThing()) return void turnOver()
    if (q) void look(q)
  }

  const lower = async () => {
    if (busy || st !== 'paper') return
    busy = true
    sfx('papel-grande', { vol: 0.6 })
    set('room')
    await move({ paper: 1, lx: -112, ly: 606, rx: 112, ry: 606 }, 0.8)
    tell(T.shown)
    await wait(calm ? 200 : 500)
    void move({ yaw: 0.05, tip: 0 }, 0.3)
    focusIf(btn[nextThing() ?? 'bowl'])
    await say(kept.gills ? 'gills' : kept.n ? 'again' : 'hello')
    await settle()
  }

  const bowl = async () => {
    void move({ ...REST, lx: -166, ly: 520 }, 0.7)
    await move({ yaw: -1 }, 0.35)
    build(3.6)
    void move({ cx: -208, cy: 366, cf: 1 }, 1.6)
    await move({ lean: -23, tip: -4, lx: -190, ly: 430 }, 1.5)
    // the two of them, mouth to mouth
    for (let i = 0; i < 3; i++) {
      await move({ mouth: 1 }, 0.26)
      note({ f: 520, to: 340, type: 'sine', dur: 0.07, vol: 0.03 })
      await move({ mouth: 0 }, 0.26)
      await move({ cx: -203 }, 0.17)
      await move({ cx: -208 }, 0.17)
      if (calm) await wait(260)
    }
    await wait(700)
    await move({ yaw: 0, tip: 0 }, 0.3)
    void turnTag('bowl')
    await say('fish1')
    void move({ cx: -250, cy: 374, cf: -1 }, 1.8)
    void move({ lean: 0, ...REST }, 1)
    await say('fish2')
  }
  const basin = async () => {
    void move({ ...REST }, 0.6)
    await move({ yaw: 1 }, 0.35)
    build(calm ? 1.6 : 4)
    await move({ lean: 28, rx: 186, ry: 462, tip: 0 }, 1)
    if (!calm) await move({ nod: -10 }, 0.5)
    sfx('agua', { vol: 0.4 })
    await move({ lean: 36, tip: 52, nod: 0 }, 0.6, 'power2.in')
    cap(T.bubbles)
    if (calm) await wait(1300)
    else {
      const bs = svg.querySelectorAll('.mf-b1')
      for (let k = 0; k < 3; k++) {
        bs.forEach((e, i) => e.animate([{ translate: '0 0', opacity: 0.95 }, { translate: '0 -26px', opacity: 0 }], { duration: 700, delay: i * 70, easing: 'ease-out' }))
        for (let i = 0; i < 5; i++) note({ f: 260 + i * 60 + k * 40, to: 520 + i * 70, type: 'sine', dur: 0.06, vol: 0.03, at: i * 0.09 })
        await wait(k === 1 ? 1100 : 760)
      }
    }
    sfx('despeja', { vol: 0.3 })
    cap(T.gasp)
    hush({ f: 1400, to: 500, q: 0.8, dur: 0.55, vol: 0.09, attack: 0.05 })
    if (!calm) svg.querySelectorAll('.mf-drop').forEach((e, i) => e.animate([{ translate: '0 -20px', opacity: 1 }, { translate: '0 44px', opacity: 0 }], { duration: 800, delay: i * 60, easing: 'ease-in' }))
    await move({ lean: 6, tip: -8, nod: 0, mouth: 1 }, 0.42, 'power3.out')
    if (!calm) for (let i = 0; i < 2; i++) await move({ mouth: 0.2, nod: 5 }, 0.3), await move({ mouth: 0.9, nod: 0 }, 0.3)
    await move({ yaw: 0, tip: 0, mouth: 0, lean: 0, ...REST }, 0.6)
    void turnTag('basin')
    await say('dip1')
    await say('dip2')
  }
  /** The sole stays up until it is touched, or until his leg has had enough. */
  let tickled: ((by: boolean) => void) | null = null
  const foot = async () => {
    void move({ ...REST, yaw: 0 }, 0.4)
    build(1.5)
    sfx('tecido', { vol: 0.4 })
    await move({ foot: 0.14 }, calm ? 0 : 0.9, 'power1.in')
    sfx('passo-madeira', { vol: 0.3 })
    await move({ foot: 1, lean: -5 }, 0.8, 'back.out(1.3)')
    tell(T.tattoo)
    btn.sole.hidden = false
    focusIf(btn.sole)
    const by = new Promise<boolean>((ok) => (tickled = ok))
    later(13000, () => tickled?.(false))
    void turnTag('foot')
    void say('sole1')
    const hand = await by
    tickled = null
    btn.sole.hidden = true
    if (hand) {
      for (let i = 0; i < 2; i++) await move({ curl: 1, mouth: 0.8 }, 0.13), await move({ curl: 0.2, mouth: 0.2 }, 0.13)
      note({ f: 210, to: 320, type: 'triangle', dur: 0.12, vol: 0.05 })
      note({ f: 230, to: 340, type: 'triangle', dur: 0.12, vol: 0.05, at: 0.17 })
    }
    void move({ foot: 0, curl: 0, lean: 0, mouth: 0 }, 0.55, 'power2.in').then(() => sfx('passo-madeira', { vol: 0.4 }))
    await say(hand ? 'tickle' : 'tired')
  }
  const leaf = async () => {
    void move({ ...REST }, 0.5)
    await move({ yaw: 1 }, 0.35)
    sfx('papel', { vol: 0.5 })
    leaflet.hidden = false
    const shut = $<HTMLButtonElement>('.mf-leaf button')
    focusIf(shut)
    await new Promise<void>((ok) => {
      const off = (e?: Event) => {
        if (e instanceof KeyboardEvent && e.key !== 'Escape') return
        removeEventListener('keydown', off)
        shut.onclick = null
        ok()
      }
      shut.onclick = () => off()
      leaflet.onclick = (e) => { if (e.target === leaflet) off() }
      addEventListener('keydown', off)
      ctx.onEnd(() => removeEventListener('keydown', off))
    })
    leaflet.hidden = true
    sfx('papel', { vol: 0.4 })
    void move({ yaw: 0 }, 0.35)
    void turnTag('leaf')
    await say('leaf1')
    await say('leaf2')
  }
  const DO: Record<Thing, () => Promise<void>> = { bowl, basin, foot, leaf }
  const look = async (k: Thing) => {
    if (st === 'paper') {
      // whoever goes for a tag first still meets him first
      queue = k
      return void lower()
    }
    if (st !== 'room') return
    if (busy) {
      // what was touched while he was still talking comes next
      queue = k
      return hurry()
    }
    busy = true
    help.ok()
    shush()
    await DO[k]()
    if (!alive) return
    done.add(k)
    focusIf(btn[nextThing() ?? k])
    await settle()
  }

  // ------------------------------------------------ his turn
  let q = -1
  let listening = false
  const turnOver = async () => {
    busy = true
    await wait(500)
    sfx('cadeira', { vol: 0.3 })
    void move({ yaw: 0.05, lean: 0 }, 0.4)
    await say('turn')
    if (!alive) return
    await toAsk()
  }
  const toAsk = async () => {
    shush()
    ans = ans.slice(0, 5)
    set('ask')
    for (const b of answerB) b.disabled = true
    svg.querySelector<SVGGElement>('.mf-pen')!.style.display = ''
    sfx('papel', { vol: 0.5 })
    const z = { v: zoom }
    const near = Math.min(1.32, W < 700 ? 1.26 : 1.32)
    if (calm) (zoom = near), view()
    else gsap.to(z, { v: near, duration: 1.1, ease: 'power2.inOut', onUpdate: () => ((zoom = z.v), view()) })
    await move({ board: 1, lx: -66, ly: 572, rx: 70, ry: 560, lean: 0, yaw: 0, foot: 0, paper: 1 }, 0.9)
    await question()
  }
  const question = async () => {
    q = ans.length
    if (q > 4) return finish()
    busy = false
    listening = true
    for (const b of answerB) b.disabled = false
    if (q === 0) focusIf(answerB[0])
    void say(`q${q}` as SayId, true)
  }
  /** `shown`: the visitor already moved the picture by hand. */
  const answer = async (yes: boolean, shown = false) => {
    if (!listening || st !== 'ask') return
    listening = false
    busy = true
    help.ok()
    for (const b of answerB) b.setAttribute('aria-disabled', 'true')
    hurry()
    tell(yes ? T.yes : T.no)
    if (!calm) {
      const k = yes ? 'vy' : 'vx'
      gsap.killTweensOf(pose, 'vx,vy')
      if (!shown) for (const v of [34, -34, 24]) await move({ [k]: v } as Partial<Pose>, 0.19, 'sine.inOut')
      await move({ vx: 0, vy: 0 }, 0.25, 'sine.out')
    }
    // he does it back, as people do, and writes it down
    void (async () => {
      if (calm) return
      for (const v of [1, -1, 0]) await move(yes ? { nod: v > 0 ? 16 : v * 4 } : { yaw: v * 0.4 }, 0.17, 'sine.inOut')
    })()
    sfx('caneta', { vol: 0.5 })
    if (!calm) for (let i = 0; i < 4; i++) await move({ rx: 62 + (i % 2) * 14, ry: 553 + i * 4 }, 0.11, 'none')
    void move({ rx: 70, ry: 560 }, 0.2)
    ans.push(yes)
    // only as ordinary as he is if nothing before said otherwise
    await say(q === 4 && !yes && ans.slice(0, 3).some(Boolean) ? 'n5' : (`${yes ? 'y' : 'n'}${q}` as SayId))
    if (!alive) return
    for (const b of answerB) b.removeAttribute('aria-disabled')
    await question()
  }
  const finish = async () => {
    listening = false
    shush()
    setNote('527', { n: kept.n + 1, gills: !!ans[0] })
    record('scp-527', kept.n + 1)
    await toEnd()
  }
  const toEnd = async () => {
    sheet.querySelectorAll('.mf-you').forEach((e, i) => { if (i < 5) e.textContent = (ans[i] ? T.yes : T.no)[L] })
    set('end')
    sfx('papel', { vol: 0.5 })
    svg.querySelector<SVGGElement>('.mf-pen')!.style.display = 'none'
    zoom = 1
    size()
    focusEnd($('.mf-sheet h2'))
    await move({ board: 0, vx: 0, vy: 0, nod: 0 }, 0.4)
    sfx('papel-grande', { vol: 0.5 })
    await move({ paper: 0, lx: START.lx, ly: START.ly, rx: START.rx, ry: START.ry, yaw: 0 }, 0.9)
    busy = false
  }
  const again = () => {
    if (busy) return
    kept.n++
    kept.gills = !!ans[0]
    ans = []
    done.clear()
    for (const k of THINGS) {
      const g = svg.querySelector(`[data-tag="${k}"]`)!
      g.classList.remove('is-known', 'is-long')
      const t = g.querySelector('text')!
      t.textContent = '?'
      t.setAttribute('font-size', '29')
    }
    set('paper')
    void lower()
  }

  // ------------------------------------------------ hands
  const answerB = [$<HTMLButtonElement>('.mf-no'), $<HTMLButtonElement>('.mf-yes')]
  btn.paper.onclick = () => void lower()
  for (const k of THINGS) btn[k].onclick = () => void look(k)
  btn.sole.onclick = () => tickled?.(true)
  // a finger rubbed over the sole tickles as well as a press does
  btn.sole.onpointermove = (e) => { if (e.buttons && Math.abs(e.movementX) + Math.abs(e.movementY) > 3) tickled?.(true) }
  answerB[0].onclick = () => void answer(false)
  answerB[1].onclick = () => void answer(true)
  $<HTMLButtonElement>('.mf-again').onclick = again

  // shaking one’s head: the picture goes with the hand, as the room does when somebody turns their eyes
  let grab: { id: number; x: number; y: number; px: number; py: number; ax: number; ay: number } | null = null
  stage.addEventListener('pointerdown', (e) => {
    if ((e.target as Element).closest('button, .mf-sheet, .mf-leaf')) return
    if (st === 'paper') return
    if (st !== 'ask' || !listening) return hurry()
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, ax: 0, ay: 0 }
    stage.setPointerCapture(e.pointerId)
  })
  stage.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return
    grab.ax += Math.abs(e.clientX - grab.px)
    grab.ay += Math.abs(e.clientY - grab.py)
    grab.px = e.clientX
    grab.py = e.clientY
    const side = grab.ax >= grab.ay
    if (!calm) {
      const lim = (v: number) => 70 * Math.tanh(v / 150)
      gsap.killTweensOf(pose, 'vx,vy')
      pose.vx = side ? lim(e.clientX - grab.x) : 0
      pose.vy = side ? 0 : lim(e.clientY - grab.y)
      put()
    }
    if (Math.max(grab.ax, grab.ay) > 420) (grab = null), void answer(!side, true)
  })
  const drop = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return
    const { ax, ay } = grab
    grab = null
    if (Math.max(ax, ay) >= 60) void answer(ay > ax, true)
    else void move({ vx: 0, vy: 0 }, 0.2)
  }
  stage.addEventListener('pointerup', drop)
  stage.addEventListener('pointercancel', drop)
  // with the paper up, there is only one thing to do, wherever the hand lands
  stage.addEventListener('click', (e) => { if (st === 'paper' && !(e.target as Element).closest('button')) void lower() })
  const onKey = (e: KeyboardEvent) => {
    if (st !== 'ask' || e.ctrlKey || e.metaKey || e.altKey || !e.key.startsWith('Arrow')) return
    if ((e.target as Element)?.closest?.('.sp-top, .mn-p, dialog, .sp-file, .sp-next')) return
    e.preventDefault()
    if (!e.repeat) void answer(e.key === 'ArrowUp' || e.key === 'ArrowDown')
  }
  addEventListener('keydown', onKey)

  // ------------------------------------------------ while nothing is asked of him
  const help = stuck(async () => {
    if (st === 'ask') {
      await say('look')
      if (listening) void say(`q${q}` as SayId, true)
    } else void say(st === 'paper' ? 'hear' : 'tags')
  }, { after: 14, times: 4, when: () => !busy && st !== 'end' && leaflet.hidden })
  const blink = () => {
    if (st !== 'paper' && st !== 'end' && !document.hidden) {
      doll.lids(true)
      later(130, () => doll.lids(false))
    }
    later(3200 + Math.random() * 3000, blink)
  }
  /** He turns a page now and then, so that whoever arrives sees there is somebody behind it. */
  const page = () => {
    if (st === 'paper' && !busy && !calm && !document.hidden) {
      sfx('papel', { vol: 0.25 })
      gsap.fromTo(pose, { turn: 0 }, { turn: 1, duration: 0.18, yoyo: true, repeat: 3, ease: 'sine.inOut', onUpdate: put })
    }
    later(7000, page)
  }
  later(1800, page)
  later(2500, blink)

  const clock = loop('relogio', 0.1)
  const ro = new ResizeObserver(size)
  ro.observe(stage)

  // ------------------------------------------------ in, and back in
  put()
  if (performance.now() - keep.at < 6000 && keep.st !== 'paper') {
    keep.done.forEach((k) => { done.add(k); const t = svg.querySelector(`[data-tag="${k}"]`)!; t.classList.add('is-known'); t.classList.toggle('is-long', FOUND[k][L].length > 3); const e = t.querySelector('text')!; e.textContent = FOUND[k][L]; e.setAttribute('font-size', FOUND[k][L].length > 3 ? '32' : '28') })
    ans = [...keep.ans]
    Object.assign(pose, REST, { paper: 1 })
    set('room')
    size()
    put()
    if (keep.st === 'end') { Object.assign(pose, { paper: 0 }); void toEnd() }
    else if (keep.st === 'ask') void toAsk()
    else void settle()
  } else {
    set('paper')
    size()
  }
  ctx.onEnd(() => {
    keep = { at: performance.now(), st, done: [...done], ans: [...ans] }
    alive = false
    gsap.killTweensOf(pose)
    removeEventListener('keydown', onKey)
    ro.disconnect()
    help.stop()
    clock.stop()
  })
}

const arrow = (r: number) => `<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g transform="rotate(${r} 16 16)"><path d="M4 16h24M10 9l-7 7 7 7M22 9l7 7-7 7"/></g></svg>`

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '527',
    body: (L) => `<section class="mf" aria-labelledby="mf-h">
      <svg class="mf-svg" role="img" aria-label="${T.stage[L]}" preserveAspectRatio="xMidYMin slice"></svg>
      <div class="mf-head-t"><p>SCP-527</p><h1 id="mf-h">${T.h[L]}</h1></div>
      <p class="mf-say" role="status" hidden></p>
      <p class="mf-sr sr-only" role="status"></p>
      <button type="button" class="mf-b mf-b-paper" aria-label="${T.paper[L]}"></button>
      ${THINGS.map((k) => `<button type="button" class="mf-b mf-b-${k}" aria-label="${T[k][L]}" hidden></button>`).join('')}
      <button type="button" class="mf-b mf-b-sole" aria-label="${T.sole[L]}" hidden></button>
      <div class="mf-ask" role="group" aria-label="${T.ask[L]}" hidden>
        <button type="button" class="mf-no">${arrow(0)}<span>${T.no[L]}</span></button>
        <button type="button" class="mf-yes">${arrow(90)}<span>${T.yes[L]}</span></button>
      </div>
      <div class="mf-leaf" role="dialog" aria-label="${T.leafP[L]}" hidden>
        <div><h2>${T.leafH[L]}</h2><p>${T.leafP[L]}</p>
        <ol>${NAMES.map((t, i) => `<li${i === 11 ? ' class="is-him"' : ''}>${t[L]}</li>`).join('')}</ol>
        <button type="button">${T.close[L]}</button></div>
      </div>
      <div class="mf-sheet" hidden>
        <h2>${T.sheet[L]}</h2>
        <table><thead><tr><td></td><th scope="col">${T.him[L]}</th><th scope="col">${T.you[L]}</th></tr></thead><tbody>
          ${ROW.map((r, i) => `<tr><th scope="row">${r[L]}</th><td>${(HIS[i] ? T.yes : T.no)[L]}</td><td class="mf-you"></td></tr>`).join('')}
          <tr class="is-head"><th scope="row">${T.head[L]}</th><td>${T.fishHead[L]}</td><td>${T.yourHead[L]}</td></tr>
          <tr><th scope="row">${T.needs[L]}</th><td colspan="2">${T.room[L]}</td></tr>
        </tbody></table>
        <button type="button" class="mf-again">${T.again[L]}</button>
      </div>
    </section>`,
    mount,
    file: {
      about: [
        x('A man, 1.67 m tall. His head is that of a gold barb, a small freshwater fish. Everything else about him is a human body with nothing unusual in it.', 'Um homem de 1,67 m. A cabeça é a de um barbo dourado, um peixinho de água doce. Todo o resto é um corpo humano sem nada de incomum.'),
        x('The head works the way anybody’s does: he talks normally. In his first interview he was asked about breathing underwater, talking to sea creatures, fish bites and sea gods. It was no to all of them. He has been like this since he was born.', 'A cabeça funciona como a de qualquer pessoa: ele fala normalmente. Na primeira entrevista perguntaram sobre respirar debaixo d’água, conversar com bichos do mar, mordida de peixe e deuses marinhos. Foi não para tudo. Ele é assim desde que nasceu.'),
        x('On the sole of his left foot a tattoo gives his name and says he belongs to the Little Misters, a collection by Dr. Wondertainment. He kept the leaflet, which lists twenty numbers. He is number 12.', 'Na sola do pé esquerdo, uma tatuagem traz o nome dele e diz que ele é um dos Pequenos Senhores, uma coleção do Dr. Wondertainment. Ele guardou o folheto, que tem vinte números. O dele é o 12.'),
        x('Agents found him in Boston in 2002, and he has lived at Site-19 since 2004.', 'Agentes o encontraram em Boston em 2002, e ele mora no Site-19 desde 2004.'),
      ],
      contain: [x('He lives in an ordinary room at Site-19. The file asks for nothing else.', 'Ele mora num quarto comum do Site-19. A ficha não pede mais nada.')],
    },
    ours: x('The newspaper, the fish in the bowl, the basin, the tags, what he says beyond the answers above and the interview turned on you are SCPVerse creations. In the file Dr. Baker does the asking, and does not have him try the water.', 'O jornal, o peixe no aquário, a bacia, as etiquetas, o que ele diz além das respostas acima e a entrevista virada para você são criação do SCPVerse. Na ficha, quem pergunta é o Dr. Baker, e ele não pede que o Sr. Peixe experimente a água.'),
  })
}
