// SCP-978: the photograph shows what they wanted to be doing. Whoever is inside the frame goes stiff and smiles; whoever is
// outside it lets something slip. The picture develops beside the person, and the visitor decides who gets to see it.
import './scp978.css'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { Time } from '../scene-time'
import * as A from './scp978-art'
import { ABOUT, CONTAIN, HERE, LABEL, NAME, OURS, SAME, SAY, T, WARN, x, type Fate, type Key, type Person, type SayId, type Who } from './scp978-lines'

interface Shot extends A.Print { fate?: Fate }
interface State {
  st: 'aim' | 'out' | 'self' | 'end'
  fx: number
  fy: number
  glad: Partial<Record<Who, boolean>>
  cup: A.World['cup']
  log: Shot[]
  now: Shot | null
  ready: boolean
  /** The picture of whoever is playing: not taken, face down, seen. */
  me: '' | 'down' | 'seen'
  told: string[]
}
interface Kept { log: Shot[]; me: 'down' | 'seen'; cup: A.World['cup']; glad: State['glad'] }
const ALL: Who[] = ['b', 't', 'n', 'o', 'l']
const FOUR: Person[] = ['t', 'n', 'o', 'l']
/** Where a good picture is: one of them, or two. From left to right. */
const STOPS: [Key, number, number][] = [['t', 226, 500], ['tn', 322, 468], ['n', 440, 456], ['nb', 556, 456], ['b', 670, 486], ['bo', 780, 490], ['o', 890, 500], ['ol', 1010, 500], ['l', 1196, 500]]
/** Who answers for a picture. */
const LEAD: Record<Key, Person> = { t: 't', n: 'n', o: 'o', l: 'l', b: 't', tn: 't', nb: 'n', bo: 'o', ol: 'l', web: 't', none: 't' }
const fresh = (): State => ({ st: 'aim', fx: 440, fy: 456, glad: {}, cup: 'hand', log: [], now: null, ready: false, me: '', told: [] })
let left: { s: State } | null = null
const lim = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
const picture = (o: Shot) => { const q = A.print(o); return `<svg viewBox="${A.crop(o)}" aria-hidden="true"><g class="ph-a">${q.back}</g><g class="ph-b">${q.front}</g></svg>` }

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.dj')
  const view = $('.dj-view')
  const world = $<SVGSVGElement>('.dj-room')
  const frame = $<HTMLButtonElement>('.dj-frame')
  const cam = $<HTMLButtonElement>('.dj-cam')
  const turnB = $<HTMLButtonElement>('.dj-turn')
  const photo = $('.dj-photo')
  const face = $('.dj-pic')
  const giveB = $<HTMLButtonElement>('.dj-give')
  const fileB = $<HTMLButtonElement>('.dj-file')
  const burnB = $<HTMLButtonElement>('.dj-burn')
  const sayP = $('.dj-say')
  const sr = $('.dj-sr')
  const mine = $('.dj-mine')
  const album = $('.dj-album')
  const flash = $('.dj-flash')
  const tm = new Time()
  const kept = getNote<Kept | null>('978.album', null)
  // whoever leaves in the middle finds the room as it was
  const S: State = left ? left.s : kept?.log ? { ...fresh(), st: 'end', log: kept.log, me: kept.me === 'seen' ? 'seen' : 'down', cup: kept.cup, glad: kept.glad ?? {} } : fresh()
  left = null

  // ------------------------------------------------ the people
  const mood: A.Who978 = { t: 'idle', n: 'idle', b: 'idle', o: 'idle', l: 'idle' }
  const at = {} as Record<Who, SVGGElement>
  ALL.forEach((w) => (at[w] = world.querySelector<SVGGElement>(`[data-w="${w}"]`)!))
  const draw = (w: Who) => (at[w].innerHTML = A.one(w, { mood, cup: S.cup }))
  const rest = (w: Who): A.Mood => (S.glad[w] ? 'after' : 'idle')
  const be = (w: Who, m: A.Mood) => {
    if (mood[w] === m) return
    mood[w] = m
    draw(w)
  }
  const inFrame = (): Who[] => ALL.filter((w) => Math.abs(A.AT[w][0] - S.fx) <= 140 && A.AT[w][1] > S.fy - A.HALF + 24 && A.AT[w][1] < S.fy + 125)
  const keyNow = (): Key => {
    const m = inFrame()
    const k = STOPS.find(([k]) => k.length === m.length && m.every((w) => k.includes(w)))
    if (k) return k[0]
    if (m.length) return m[0]
    return Math.abs(A.SPIDER[0] - S.fx) < 150 && S.fy - A.SPIDER[1] < 170 ? 'web' : 'none'
  }
  /** Everybody in the frame holds a smile. The others go back to their business. */
  let posing = ''
  const pose = () => {
    const m = S.st === 'aim' ? inFrame() : []
    const k = m.join('')
    if (k !== posing && k && S.st === 'aim') note({ f: 1500, type: 'sine', dur: 0.03, vol: 0.012 })
    posing = k
    ALL.forEach((w) => {
      if (m.includes(w)) be(w, S.glad[w] ? 'after' : 'pose')
      else if (mood[w] === 'pose') be(w, rest(w))
    })
  }

  // ------------------------------------------------ where things are
  let k = 1
  let X = 0
  let Y = 0
  let narrow = false
  let slide = false
  let speaker: Person = 't'
  const px = (wx: number) => X + wx * k
  const py = (wy: number) => Y + wy * k
  const put = (e: HTMLElement, l: number, t: number) => (e.style.transform = `translate(${Math.round(l)}px, ${Math.round(t)}px)`)
  const home = { x: 0, y: 0, w: 0, h: 0 }
  const lay = () => {
    const w = stage.clientWidth
    const h = stage.clientHeight
    const out = S.st === 'out'
    narrow = w < 900
    k = h / 900
    slide = w < 1440 * k * 0.86
    if (!slide) k = Math.min(k, w / 1440)
    // the picture, and what can be done with it
    const q = narrow ? Math.min(w * 0.56, h * 0.32) : Math.min(310, h * 0.36)
    const edge = narrow ? 13 : 17
    home.w = q + edge * 2
    home.h = q + edge * 2 + (narrow ? 22 : 32)
    stage.style.setProperty('--q', `${Math.round(q)}px`)
    stage.style.setProperty('--edge', `${edge}px`)
    const mem = S.now ? A.members(S.now.key) : []
    const head = mem.length ? Math.min(...mem.map((v) => (v === 'b' && S.glad.b ? 318 : A.AT[v][1]))) : S.fy
    X = slide ? w / 2 - S.fx * k : (w - 1440 * k) / 2
    Y = h - 900 * k
    const bottom = narrow ? 122 : 0
    home.y = narrow ? h - bottom - home.h : 0
    const pill = home.y - 54
    if (out && narrow) Y = Math.min(Y, pill - 50 - head * k)
    world.style.width = `${2240 * k}px`
    world.style.transform = `translate(${(X - 400 * k).toFixed(1)}px, ${(Y - 200 * k).toFixed(1)}px)`
    const fs = A.HALF * 2 * k
    frame.style.width = frame.style.height = `${fs}px`
    put(frame, px(S.fx - A.HALF), py(S.fy - A.HALF))
    // the picture stands beside the person, so that both can be seen at once
    if (narrow) home.x = (w - home.w) / 2
    else {
      const r0 = px(S.fx + A.HALF) + 26
      home.x = r0 + home.w < w - 36 ? r0 : px(S.fx - A.HALF) - 26 - home.w
      home.y = lim(py(S.fy) - home.h / 2 - 20, 84, h - home.h - 140)
    }
    if (!held) place()
    const tw = narrow ? Math.min(92, (w - 206) / 2) : (home.w - 14) / 2
    ;[fileB, burnB].forEach((b, i) => {
      b.style.width = `${tw}px`
      put(b, narrow ? w - 8 - (2 - i) * tw - (1 - i) * 6 : home.x + i * (tw + 14), narrow ? h - 112 : home.y + home.h + 14)
    })
    const gx = mem.length ? mem.reduce((a, v) => a + A.AT[v][0], 0) / mem.length : S.fx
    const gw = giveB.offsetWidth
    put(giveB, lim(px(gx) - gw / 2, 8, w - gw - 8), narrow ? pill : py(778))
    // words
    const [sx, sy] = A.AT[speaker]
    const bw = sayP.offsetWidth
    let bx = lim(px(sx) - bw / 2, 10, w - bw - 10)
    // never over the face of whoever is in the frame
    if (S.st === 'aim' && !narrow && Math.abs(sx - S.fx) >= A.HALF) bx = sx < S.fx ? Math.max(10, Math.min(bx, px(S.fx - A.HALF) - bw - 12)) : Math.min(w - bw - 10, Math.max(bx, px(S.fx + A.HALF) + 12))
    if (out && !narrow) bx = home.x > px(S.fx) ? Math.max(10, Math.min(bx, home.x - bw - 18)) : Math.min(w - bw - 10, Math.max(bx, home.x + home.w + 18))
    const by = Math.min(py(sy) - 62 * k, S.st === 'aim' && S.fy > 400 && (slide || Math.abs(sx - S.fx) < A.HALF) ? py(S.fy - A.HALF) - 14 : out && narrow ? py(head) - 62 * k : 9999) - sayP.offsetHeight
    put(sayP, bx, Math.max(narrow ? 66 : 78, by))
    sayP.style.setProperty('--tail', `${lim(px(sx) - bx, 22, bw - 22)}px`)
  }
  const place = (x0 = home.x, y0 = home.y, sc = 1, turn = narrow ? -1.5 : 1.5) => (photo.style.transform = `translate(${x0.toFixed(1)}px, ${y0.toFixed(1)}px) rotate(${turn}deg) scale(${sc})`)

  // ------------------------------------------------ words
  let turn = 0
  const quiet = () => (turn++, sayP.classList.remove('is-on'))
  const say = async (id: SayId) => {
    const my = ++turn
    const s = SAY[id] as { w: Person; t: typeof T.h }
    speaker = s.w
    sayP.innerHTML = `<b>${esc(NAME[s.w][L])}</b> ${esc(s.t[L])}`
    // as wide as its longest line, and no wider
    sayP.style.width = ''
    const lines = document.createRange()
    lines.selectNodeContents(sayP)
    sayP.style.width = `${Math.ceil(lines.getBoundingClientRect().width) + 34}px`
    sayP.classList.add('is-on')
    lay()
    const v = await voice(`978.${id}`, { pan: lim((px(A.AT[s.w][0]) / stage.clientWidth) * 2 - 1, -0.6, 0.6) })
    if (tm.dead) return v.stop()
    await tm.wait(v.on ? v.seconds * 1000 + 300 : 1500 + s.t[L].length * 46)
    if (my === turn) tm.also(tm.wait(2600).then(() => void (my === turn && quiet())))
  }
  const aside = (id: SayId) => tm.also(say(id))
  const once = (id: SayId) => (S.told.includes(id) ? false : (S.told.push(id), true))
  const help = stuck((n) => (S.st === 'aim' ? aside(S.log.length ? 'two' : 'hello') : S.st === 'out' && aside(n > 0 ? 'three' : 'three')), { after: 24, times: 2, when: () => (S.st === 'aim' && !S.told.includes('you')) || (S.st === 'out' && S.ready) })

  // ------------------------------------------------ aiming
  /** Once the finch is on top of its cage, the frame goes up to fit it. */
  const tall = (s: (typeof STOPS)[number]) => (S.glad.b && s[0].includes('b') ? 446 : s[2])
  const aim = (fx: number, fy: number, snap: boolean) => {
    S.fx = lim(fx, 190, 1250)
    S.fy = lim(fy, 215, 560)
    if (snap && S.fy > 372) {
      const b = STOPS.reduce((a, c) => (Math.abs(c[1] - S.fx) < Math.abs(a[1] - S.fx) ? c : a))
      S.fx = b[1]
      S.fy = tall(b)
    }
    lay()
    pose()
  }
  const tell = () => {
    const m = [...inFrame()].sort((a, b) => A.AT[a][0] - A.AT[b][0]).map((w) => (w === 'b' ? T.bird[L] : NAME[w][L]))
    sr.textContent = `${T.inframe[L]} ${m.length ? m.join(` ${T.and[L]} `) : keyNow() === 'web' ? T.web[L] : T.nobody[L]}.`
  }
  let grab: { id: number; x: number; y: number; fx: number; fy: number; far: boolean } | null = null
  view.addEventListener('pointerdown', (e) => {
    if (S.st !== 'aim' || e.button) return
    grab = { id: e.pointerId, x: e.clientX, y: e.clientY, fx: S.fx, fy: S.fy, far: false }
    view.setPointerCapture(e.pointerId)
  })
  view.addEventListener('pointermove', (e) => {
    if (!grab || e.pointerId !== grab.id) return
    const dx = e.clientX - grab.x
    const dy = e.clientY - grab.y
    if (!grab.far && Math.hypot(dx, dy) < 7) return
    grab.far = true
    stage.classList.add('is-drag')
    aim(grab.fx + (slide ? -dx : dx) / k, grab.fy + (slide ? 0 : dy / k), false)
  })
  const drop = (e: PointerEvent) => {
    if (!grab || e.pointerId !== grab.id) return
    const g = grab
    grab = null
    stage.classList.remove('is-drag')
    if (g.far) aim(S.fx, S.fy, true)
    else if (e.type === 'pointerup') {
      // a tap looks at whatever was tapped: the empty chair belongs to Lia's picture
      const r = view.getBoundingClientRect()
      const wx = (e.clientX - r.left - X) / k
      const wy = (e.clientY - r.top - Y) / k
      aim(wx, wy < 300 && Math.abs(wx - AIMN) > 70 ? wy + 40 : 500, true)
    }
    tell()
  }
  const AIMN = A.AT.n[0]
  view.addEventListener('pointerup', drop)
  view.addEventListener('pointercancel', drop)

  // ------------------------------------------------ the picture
  const spot = (e: HTMLElement) => { const a = e.getBoundingClientRect(); const b = stage.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2] }
  let keyed = false
  const go = (st: State['st']) => {
    S.st = st
    stage.dataset.st = st
    const cast = !!S.now && A.members(S.now.key).length > 0
    giveB.hidden = st !== 'out' || !cast
    fileB.hidden = burnB.hidden = photo.hidden = st !== 'out'
    if (S.now && cast) giveB.textContent = T.give[S.now.key][L]
    cam.hidden = frame.hidden = st !== 'aim'
    turnB.hidden = st !== 'aim' || !S.told.includes('you')
    mine.hidden = st !== 'self'
    album.hidden = st !== 'end'
    lay()
  }
  const born = () => {
    // the picture comes up from behind the camera
    const [cx, cy] = spot(cam)
    place(cx - home.w / 2, cy - home.h * 0.5, 0.72, 0)
  }
  const motor = () => {
    hush({ f: 2400, q: 0.8, dur: 0.05, vol: 0.11 })
    note({ f: 96, to: 132, type: 'sawtooth', dur: 0.95, vol: 0.022, at: 0.16, attack: 0.05 })
    hush({ f: 900, to: 1500, q: 2.4, dur: 0.95, vol: 0.05, at: 0.16, attack: 0.08 })
    cap(x('a click, and a small motor', 'um clique e um motorzinho'))
  }
  const light = () => {
    if (reduced) return
    flash.classList.remove('is-on')
    void flash.offsetWidth
    flash.classList.add('is-on')
  }
  let develop = 0
  const reveal = async (now: boolean) => {
    const my = ++develop
    photo.className = `dj-photo${now ? ' is-1 is-2' : ''}`
    if (now) return
    await tm.wait(reduced ? 500 : 1300)
    if (my !== develop) return
    photo.classList.add('is-1')
    await tm.wait(reduced ? 1200 : 2100)
    if (my !== develop) return
    photo.classList.add('is-2')
    await tm.wait(reduced ? 500 : 2300)
    if (my !== develop || !S.now) return
    S.ready = true
    const o = S.now
    const same = A.plain(o.key, o.glad)
    sr.textContent = `${T.shows[L]} ${(same && o.key !== 'none' ? SAME : LABEL[o.key])[L]}`
    if (o.key === 'web' || o.key === 'none') aside(`same-${o.key}`)
    else if (same) aside(`same-${o.key === 'b' ? 'b' : LEAD[o.key]}` as SayId)
  }
  const shoot = async () => {
    if (S.st !== 'aim' || grab?.far) return
    const key = keyNow()
    help.ok()
    S.now = { cx: Math.round(S.fx), cy: Math.round(S.fy), key, glad: { ...S.glad }, cup: S.cup }
    S.ready = false
    const cast = A.members(key)
    quiet()
    motor()
    light()
    face.innerHTML = picture(S.now)
    stage.classList.add('is-still')
    photo.className = 'dj-photo'
    photo.hidden = false
    born()
    held = true
    void photo.offsetWidth
    stage.classList.remove('is-still')
    cast.forEach((w) => be(w, rest(w)))
    go('out')
    held = false
    place()
    sr.textContent = T.blank[L]
    if (keyed) (giveB.hidden ? fileB : giveB).focus({ preventScroll: true })
    tm.also(reveal(false))
    await tm.wait(950)
    if (S.now && !S.ready) sfx('papel', { vol: 0.25 }), aside(`wait-${key}`)
  }
  cam.onclick = () => tm.also(shoot())

  let busy = false
  const decide = async (fate: Fate) => {
    const o = S.now
    if (S.st !== 'out' || !o || busy) return
    const cast = A.members(o.key)
    if (fate === 'give' && !cast.length) return
    busy = true
    help.ok()
    develop++
    const seen = S.ready
    const same = A.plain(o.key, o.glad)
    const lead = LEAD[o.key]
    quiet()
    sr.textContent = ''
    const [tx, ty] = fate === 'give' ? [px(cast.reduce((a, w) => a + A.AT[w][0], 0) / cast.length), py(cast[0] === 'n' ? 500 : 565)] : spot(fate === 'file' ? fileB : burnB)
    photo.classList.add('is-off')
    place(tx - home.w / 2, ty - home.h / 2, 0.14, 0)
    sfx('papel', { vol: 0.35, pan: fate === 'give' ? -0.2 : 0.3 })
    await tm.wait(reduced ? 200 : 520)
    if (fate === 'file') sfx('livro', { vol: 0.35 })
    if (fate === 'burn') sfx('carimbo', { vol: 0.3 })
    S.log.push({ ...o, fate })
    S.now = null
    S.ready = false
    go('aim')
    busy = false
    if (keyed) frame.focus({ preventScroll: true })
    if (fate === 'give') {
      record('scp-978', S.log.filter((l) => l.fate === 'give').length)
      const hold = cast.filter((w) => w !== 'b' || cast.length === 1)
      reading = hold
      const cup = S.cup
      if (o.key === 'l' && cup === 'hand') S.cup = 'chair'
      if (o.key === 'ol') S.cup = 'gone'
      cast.forEach((w) => (S.glad[w] = true))
      hold.forEach((w) => be(w, 'look'))
      await tm.wait(reduced ? 900 : 1500)
      reading = []
      const line = !seen && o.key !== 'b' ? (`blind-${lead}` as SayId) : same ? null : (`give-${o.key}` as SayId)
      if (cast.includes('b') && !o.glad.b) sfx('trinco', { vol: 0.35 }), chirp(0.5)
      cast.forEach((w) => ((mood[w] = 'after'), draw(w)))
      if (o.key === 'l' || o.key === 'ol') sfx('copo', { vol: 0.2, pan: 0.4 })
      if (cast.includes('t') && !o.glad.t) sfx('tecido', { vol: 0.3, pan: -0.4 })
      if (line) await say(line)
    } else {
      if (cast.length && !same) be(lead, S.glad[lead] ? 'after' : 'idle')
      await say(`${fate}-${lead}`)
    }
    if (stage.dataset.st !== 'aim') return
    pose()
    const met = FOUR.every((w) => S.log.some((l) => A.members(l.key).includes(w)))
    if (met && once('you')) {
      go('aim')
      await say('you')
    } else if (!met && S.log.length >= 2 && !S.log.some((l) => A.members(l.key).length === 2) && once('two')) await say('two')
  }
  let reading: Who[] = []
  giveB.onclick = () => tm.also(decide('give'))
  fileB.onclick = () => tm.also(decide('file'))
  burnB.onclick = () => tm.also(decide('burn'))

  // it can be carried there by hand
  let held = false
  let pull: { id: number; x: number; y: number } | null = null
  const over = (e: PointerEvent): Fate | null => {
    const hit = (b: HTMLElement, more: number) => { const r = b.getBoundingClientRect(); return !b.hidden && e.clientX > r.left - more && e.clientX < r.right + more && e.clientY > r.top - more && e.clientY < r.bottom + more }
    if (hit(fileB, 10)) return 'file'
    if (hit(burnB, 10)) return 'burn'
    const r = stage.getBoundingClientRect()
    const wx = (e.clientX - r.left - X) / k
    const wy = (e.clientY - r.top - Y) / k
    return hit(giveB, 12) || (S.now && A.members(S.now.key).some((w) => Math.abs(A.AT[w][0] - wx) < 95 && wy > A.AT[w][1] - 60 && wy < (narrow ? A.AT[w][1] + 60 : 740))) ? 'give' : null
  }
  photo.addEventListener('pointerdown', (e) => {
    if (S.st !== 'out' || busy || e.button) return
    pull = { id: e.pointerId, x: e.clientX, y: e.clientY }
    held = true
    photo.setPointerCapture(e.pointerId)
    photo.classList.add('is-held')
  })
  photo.addEventListener('pointermove', (e) => {
    if (!pull || e.pointerId !== pull.id) return
    place(home.x + e.clientX - pull.x, home.y + e.clientY - pull.y, 1, 0)
    const o = over(e)
    giveB.classList.toggle('is-over', o === 'give')
    fileB.classList.toggle('is-over', o === 'file')
    burnB.classList.toggle('is-over', o === 'burn')
  })
  const letGo = (e: PointerEvent) => {
    if (!pull || e.pointerId !== pull.id) return
    const far = Math.hypot(e.clientX - pull.x, e.clientY - pull.y) > 12
    pull = null
    held = false
    photo.classList.remove('is-held')
    ;[giveB, fileB, burnB].forEach((b) => b.classList.remove('is-over'))
    const o = far && e.type === 'pointerup' ? over(e) : null
    if (o && !(o === 'give' && giveB.hidden)) tm.also(decide(o))
    else place()
  }
  photo.addEventListener('pointerup', letGo)
  photo.addEventListener('pointercancel', letGo)

  // ------------------------------------------------ the last one
  const lookB = $<HTMLButtonElement>('.dj-look')
  const keepB = $<HTMLButtonElement>('.dj-keep')
  const shutB = $<HTMLButtonElement>('.dj-shut')
  const own = $<HTMLButtonElement>('.dj-own')
  const yoursSvg = `<svg viewBox="${A.YOURS}" aria-hidden="true">${A.yours()}</svg>`
  const self = async (from: 'start' | 'back') => {
    quiet()
    go('self')
    lookB.hidden = keepB.hidden = shutB.hidden = own.hidden = true
    own.classList.remove('is-up')
    mine.classList.toggle('is-shot', from === 'back')
    ALL.forEach((w) => be(w, rest(w)))
    if (from === 'start') {
      sfx('metal', { vol: 0.12 })
      await tm.wait(reduced ? 900 : 1700)
      motor()
      light()
      await tm.wait(reduced ? 300 : 700)
      S.me = 'down'
      mine.classList.add('is-shot')
    }
    own.hidden = false
    if (S.me === 'seen') return seeOwn()
    lookB.hidden = keepB.hidden = false
    if (keyed) lookB.focus({ preventScroll: true })
    await tm.wait(500)
    await say('yours')
  }
  const seeOwn = () => {
    S.me = 'seen'
    quiet()
    own.classList.add('is-up')
    lookB.hidden = keepB.hidden = true
    shutB.hidden = false
    sr.textContent = T.me[L]
    if (keyed) shutB.focus({ preventScroll: true })
  }
  own.onclick = lookB.onclick = () => { if (S.me === 'down') sfx('papel', { vol: 0.4 }), seeOwn() }
  keepB.onclick = shutB.onclick = () => end(true)
  turnB.onclick = () => tm.also(self('start'))

  const end = (now: boolean) => {
    quiet()
    if (now) {
      setNote('978.album', { log: S.log.slice(-12), me: S.me === 'seen' ? 'seen' : 'down', cup: S.cup, glad: S.glad } satisfies Kept)
      sfx('livro', { vol: 0.4 })
    }
    // the last picture of each thing, and never more than a page of them
    const page: Shot[] = []
    for (const o of [...S.log].reverse()) if (page.length < 5 && !page.some((q) => q.key === o.key)) page.unshift(o)
    const cell = (o: Shot) => {
      const same = A.plain(o.key, o.glad) && o.key !== 'none'
      if (o.fate === 'give') return `<li class="is-gone"><div class="dj-print"><i></i></div><p>${esc(T.with[o.key][L])}</p></li>`
      if (o.fate === 'burn') return `<li><div class="dj-print is-back"></div><p>${esc(T.burning[L])}</p></li>`
      return `<li><div class="dj-print is-1 is-2"><div class="dj-pic">${picture(o)}</div></div><p>${esc((same ? SAME : LABEL[o.key])[L])}</p></li>`
    }
    $('.dj-page').innerHTML = page.map(cell).join('') + `<li class="is-mine"></li>`
    const slot = $('.is-mine')
    const mineNow = () => {
      slot.innerHTML = S.me === 'seen' ? `<div class="dj-print is-1 is-2" role="img" aria-label="${esc(T.me[L])}"><div class="dj-pic">${yoursSvg}</div></div><p>${esc(T.mine[L])}</p>` : `<button type="button" class="dj-print is-back" aria-label="${esc(T.look[L])}"></button><p>${esc(T.unseen[L])}</p>`
      const b = slot.querySelector('button')
      if (b) b.onclick = () => {
        S.me = 'seen'
        sfx('papel', { vol: 0.4 })
        setNote('978.album', { ...(getNote<Kept | null>('978.album', null) ?? { log: S.log, cup: S.cup, glad: S.glad }), me: 'seen' })
        mineNow()
        focusEnd(slot)
      }
    }
    mineNow()
    go('end')
    if (now) focusEnd(album)
  }
  $<HTMLButtonElement>('.dj-again').onclick = () => {
    setNote('978.album', null)
    Object.assign(S, fresh())
    ALL.forEach((w) => ((mood[w] = 'idle'), draw(w)))
    sfx('trinco', { vol: 0.4 })
    go('aim')
    aim(S.fx, S.fy, true)
    if (keyed) frame.focus({ preventScroll: true })
    aside('hello')
  }

  // ------------------------------------------------ keys
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Tab' || e.key.startsWith('Arrow') || e.key === 'Enter' || e.key === ' ') keyed = true
    if (S.st !== 'aim' || document.querySelector('dialog[open], .mn-p:not([hidden])')) return
    const t = e.target as HTMLElement
    if (t !== document.body && t !== main && !stage.contains(t)) return
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (d) {
      const next = d > 0 ? STOPS.find((s) => s[1] > S.fx + 4) : [...STOPS].reverse().find((s) => s[1] < S.fx - 4)
      if (next) aim(next[1], S.fy < 372 ? S.fy : tall(next), S.fy >= 372)
    } else if (e.key === 'ArrowUp') aim(Math.abs(S.fx - A.SPIDER[0]) < 150 ? A.SPIDER[0] : S.fx, 226, false)
    else if (e.key === 'ArrowDown' && S.fy < 372) aim(S.fx, 500, true)
    else return
    e.preventDefault()
    // so that Enter, next, is the button of the camera
    if (document.activeElement !== cam) frame.focus({ preventScroll: true })
    tell()
  }
  addEventListener('keydown', onKey)
  frame.onclick = (e) => { if (e.detail === 0) tm.also(shoot()) }

  // ------------------------------------------------ what slips when the camera is elsewhere
  const chirp = (at0 = 0) => [0, 0.11, 0.2, 0.36].forEach((d, i) => note({ f: 3300 + (i % 2) * 500, to: 2900 + (i % 2) * 700, type: 'sine', dur: 0.06, vol: 0.012, at: at0 + d, pan: 0 }))
  const blink = async (w: Who) => {
    at[w].classList.add('is-blink')
    await tm.wait(120)
    at[w].classList.remove('is-blink')
  }
  const life = async () => {
    const queue: Who[] = ['n', 'l', 't', 'b', 'o']
    for (let i = 0; ; i++) {
      await tm.wait(reduced ? 3400 : 1700)
      if (document.hidden || S.st === 'end' || S.st === 'self') continue
      const w = queue[i % 5]
      if (posing.includes(w) || reading.includes(w) || (S.st === 'out' && S.now && A.members(S.now.key).includes(w))) { if (!reduced && w !== 'b') await blink(w); continue }
      if (S.glad[w]) { if (!reduced && w !== 'b') await blink(w); continue }
      be(w, 'slip')
      if (w === 'b') chirp()
      if (w === 'n') [0, 0.32, 0.64].forEach((d) => hush({ f: 420, q: 3, dur: 0.04, vol: 0.03, at: d, pan: -0.3 }))
      await tm.wait(2100)
      if (mood[w] === 'slip') be(w, rest(w))
    }
  }

  const air: Layer[] = []
  void ctx.entered.then(() => { if (!tm.dead) air.push(loop('ventilacao', 0.14), loop('relogio', 0.1)) })
  const ro = new ResizeObserver(() => { stage.classList.add('is-still'); lay(); requestAnimationFrame(() => stage.classList.remove('is-still')) })
  ro.observe(stage)
  own.innerHTML = `<div class="dj-pic">${yoursSvg}</div>`

  // where we were
  ALL.forEach((w) => ((mood[w] = rest(w)), draw(w)))
  if (S.st === 'end') end(false)
  else if (S.st === 'self') tm.also(self(S.me ? 'back' : 'start'))
  else if (S.st === 'out' && S.now) {
    face.innerHTML = picture(S.now)
    go('out')
    if (S.ready) tm.also(reveal(true))
    else tm.also(reveal(false))
  } else {
    go('aim')
    pose()
    if (once('hello')) tm.also(tm.wait(1100).then(() => (stage.dataset.st === 'aim' ? say('hello') : undefined)))
  }
  tm.also(life())

  ctx.onEnd(() => {
    left = { s: S }
    turn++
    tm.stop()
    help.stop()
    ro.disconnect()
    air.forEach((l) => l.stop())
    removeEventListener('keydown', onKey)
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '978',
    body: (L) => `<section class="dj" data-st="aim" aria-labelledby="dj-h">
      <div class="dj-view">
        <svg class="dj-room" viewBox="-400 -200 2240 1220" role="img" aria-label="${esc(T.stage[L])}">${A.room(false)}${A.spider(false)}${ALL.map((w) => `<g data-w="${w}"></g>`).join('')}</svg>
      </div>
      <button type="button" class="dj-frame" aria-label="${esc(T.aim[L])}"><i></i><i></i><i></i><i></i></button>
      <h1 id="dj-h" class="dj-title"><span>SCP-978</span>${esc(T.h[L])}</h1>
      <button type="button" class="dj-cam" aria-label="${esc(T.shoot[L])}">${A.camBack}<b>${esc(T.shootS[L])}</b></button>
      <button type="button" class="dj-turn" hidden>${esc(T.turn[L])}</button>
      <button type="button" class="dj-give" hidden></button>
      <button type="button" class="dj-file" aria-label="${esc(T.fileL[L])}" hidden>${A.album}<b>${esc(T.file[L])}</b></button>
      <button type="button" class="dj-burn" aria-label="${esc(T.burnL[L])}" hidden>${A.envelope}<b>${esc(T.burn[L])}</b></button>
      <div class="dj-photo" hidden><div class="dj-pic"></div></div>
      <div class="dj-mine" hidden>
        <div class="dj-lens">${A.camFront}</div>
        <button type="button" class="dj-own" aria-label="${esc(T.look[L])}" hidden></button>
        <div class="dj-two"><button type="button" class="dj-look">${esc(T.look[L])}</button><button type="button" class="dj-keep">${esc(T.keep[L])}</button><button type="button" class="dj-shut">${esc(T.shut[L])}</button></div>
      </div>
      <p class="dj-say" role="status"></p>
      <section class="dj-album" aria-label="${esc(T.album[L])}" hidden><ul class="dj-page"></ul><button type="button" class="dj-again">${esc(T.again[L])}</button></section>
      <div class="dj-flash" aria-hidden="true"></div>
      <p class="dj-sr sr-only" role="status"></p>
    </section>`,
    mount,
    file: { about: ABOUT, contain: CONTAIN },
    warn: WARN,
    ours: OURS,
  })
}
