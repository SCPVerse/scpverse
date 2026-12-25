// SCP-1230 (P29): a green book with one line in it. You fall asleep on the page, and the Book Keeper makes up an
// adventure around you, a little late with every prop, out of cut paper. Then he shows you the door and asks how it was.
import './scp1230.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice } from '../../audio/samples'
import * as A from './scp1230-art'
import { makeBook, type Piece } from './scp1230-book'
import { FILE, HERE, PART, SAY, T, TITLE, TRAIT, WISH, x, type Say, type Wish } from './scp1230-story'

type Place = 'fire' | 'moon' | 'sea'
type Scene = 'shut' | 'line' | 'meadow' | 'doll' | 'map' | 'gap' | 'blade' | 'giant' | 'dragon' | 'sheet' | 'whale' | 'feast' | 'door' | 'note' | 'after'
interface Keep { scene: Scene; name: string; look: A.Look; done: Place[]; eye: number; mouth: number; wing: number; stay: number; dawn: number; wish: Wish | null; again: boolean; ask: string }
interface Kept { name?: string; look?: A.Look; wish?: Wish | null; ask?: string; n?: number }
const kept = () => getNote<Kept>('1230.kept', {})
const save = (o: Kept) => setNote('1230.kept', { ...kept(), ...o })

function mount(ctx: PageCtx, k: Keep) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement = HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.hb')
  const story = $('.hb-story')
  const say = $('.hb-say')
  const act = $('.hb-do')
  const out = $<HTMLButtonElement>('.hb-out')
  const paper = $('.hb-note')
  const rest = [...main.children].filter((e) => e !== stage) as HTMLElement[]
  const slow = reduced ? 0 : 1
  const book = makeBook($('.hb-cam'), reduced)
  const fire = loop('fogo', 0)
  const sea = loop('mar', 0)
  const night = loop('noite', 0.12)
  let turn = 0 // changes with every scene, so nothing late reaches the next one
  let hint: (() => void) | null = null
  let hot = new Map<string, () => void>()

  // ------------------------------------------------ words
  const ink = (t: string) => esc(t).replace(/\{(\w)\}/g, (_, c: string) => (c === 'n' ? `<b>${esc(k.name || s.nameless)}</b>` : c === 'h' ? TRAIT[0][k.look[0]][L] : c === 'b' ? TRAIT[1][k.look[1]][L] : TRAIT[2][k.look[2]][L])).replace('{title}', `<b>${TITLE[k.look[0]][L]}</b>`).replace(/\[([^|\]]+)\|([^\]]+)\]/g, '<s aria-hidden="true">$1</s> <em>$2</em>')
  const write = (t: string) => {
    stage.classList.remove('is-write')
    void stage.offsetWidth
    stage.classList.toggle('is-write', !reduced)
    story.innerHTML = ink(t)
    for (let i = 0; i < Math.min(8, t.length / 12); i++) hush({ f: 3000 + ((i * 370) % 900), q: 3, dur: 0.1, vol: 0.016, at: i * 0.13 })
  }
  const speak = (q: Say) => {
    say.innerHTML = `${A.keeperHead}<p>${esc(q.t[L])}</p>`
    void voice(`1230.${q.k}`)
    const b = 190 + (q.t[L].length % 6) * 9
    if (!reduced) for (let i = 0; i < Math.min(8, q.t[L].length / 10); i++) note({ f: b + ((i * 53) % 70), to: b + ((i * 31) % 40), type: 'triangle', dur: 0.1, vol: 0.016, at: 0.2 + i * 0.14 })
    const arm = book.get('keeper')?.querySelector('.arm')
    if (arm && !reduced) gsap.fromTo(arm, { rotation: 0 }, { rotation: -14, svgOrigin: '170 160', duration: 0.22, yoyo: true, repeat: 5 })
  }
  const wait = (ms: number, fn: () => void) => {
    const n = turn
    ctx.later(ms, () => n === turn && fn())
  }
  const time = () => {
    const m = 22 * 60 + 10 + Math.round(k.dawn * 505)
    return new Date(2000, 0, 1, Math.floor(m / 60) % 24, m % 60).toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' })
  }
  const later = (n: number) => {
    k.dawn = Math.min(1, k.dawn + n)
    out.innerHTML = `${A.outside(k.dawn)}<span>${s.out.replace('{t}', time())}</span>`
  }
  const buttons = (...b: [string, string, boolean?][]) => {
    act.innerHTML = b.map(([id, t, q]) => `<button type="button" data-do="${id}"${q ? ' class="is-q"' : ''}>${t}</button>`).join('')
  }
  const cheer = (f = 523) => [0, 4, 7, 12].forEach((q, i) => note({ f: f * 2 ** (q / 12), dur: 0.5, vol: 0.045, type: 'triangle', at: i * 0.09 }))

  // ------------------------------------------------ people and things
  const hero = (x0: number, z: number, o: Partial<Piece> = {}): Piece => ({ id: 'hero', x: x0, z, art: A.heroArt(k.look), k: 0.72, ...o })
  const keeper = (x0: number, z: number, o: Partial<Piece> = {}): Piece => ({ id: 'keeper', x: x0, z, art: A.keeper(), k: 0.84, from: 'right', late: 0.7, ...o })
  /** What you asked for last time is on every page now. */
  const wished = (): Piece[] => (k.wish === 'cat' ? [{ id: 'wish', x: 300, z: 600, art: A.cat(), k: 0.8, late: 1.6 }] : k.wish === 'dragon' ? [{ id: 'wish', x: 290, z: 596, art: A.dragon(0, 1), k: 0.36, late: 1.6 }] : k.wish === 'snack' ? [{ id: 'wish', x: 300, z: 600, art: A.basket(), k: 0.8, late: 1.6 }] : [])
  const sky = (): Piece[] => [{ id: 'cloud', x: 830, z: 60, art: A.cloud(), k: 0.85, from: 'drop', hang: true, up: 260, late: 0.4 }, { id: 'sun', x: 330, z: 40, art: A.sun(), k: 0.8, from: 'drop', hang: true, up: 230, late: 0.8 }]
  /** Two rows of hills behind everything, the far one paler. */
  const back = (a = '#9fcf8a', b: string = A.K.leaf, c: string = A.K.deep): Piece[] => [{ id: 'far', x: 600, z: 26, art: A.hills(1120, 330, a, '#ffffff', 7) }, { id: 'hills', x: 600, z: 74, art: A.hills(1140, 210, b, c, 1) }]
  const lay = (g: A.Ground, p: Piece[]) => {
    const turning = stage.dataset.leaf === '1' && !reduced
    if (turning) window.setTimeout(() => main.isConnected && k.scene === stage.dataset.scene && book.ground(A.ground(g)), 620)
    else book.ground(A.ground(g))
    // on the first page the slip with the name covers the near edge, so whoever was asked for waits further up
    book.spread([...p, ...wished().map((q) => (k.scene === 'meadow' ? { ...q, x: 455, z: 430 } : q))], turning)
  }
  const pop = (x0: number, z: number, f: string, up = 40) => {
    if (reduced) return
    const id = `b${Math.random()}`
    const el = book.add({ id, x: x0, z, art: A.burst(f), up })
    gsap.fromTo(el.firstElementChild, { scale: 0.2 }, { scale: 1.2, opacity: 0, transformOrigin: '50% 50%', duration: 0.8, ease: 'power2.out', onComplete: () => book.drop(id) })
  }
  const touch = (id: string, fn: () => void) => void hot.set(id, fn)
  const cool = (...ids: string[]) => ids.forEach((id) => {
    const e = book.get(id) as HTMLButtonElement | null
    hot.delete(id)
    if (e) (e.disabled = true), e.classList.remove('is-hot')
  })

  // ------------------------------------------------ scenes
  const lock = (on: boolean) => {
    document.documentElement.style.overflow = on ? 'hidden' : ''
    rest.forEach((e) => (e.inert = on))
    if (on) window.scrollTo(0, 0)
  }
  const K2 = '#e3c47d'
  const SC: Record<Scene, () => void> = {
    shut() {
      book.shut(true)
      book.ground('')
      book.tilt(34)
      write(k.again ? s.after : s.lead)
      if (k.again) {
        say.textContent = ''
        buttons(['open', s.again], ['file', s.file, true], ['wipe', s.wipe, true])
      } else buttons(['open', s.open])
      touch('book', () => go('line'))
    },
    line() {
      book.ground('')
      book.open()
      book.tilt(30)
      const p = $('.hb-page.is-r')
      p.innerHTML = `<p>${s.line}</p>`
      write(s.blank)
      buttons(['sleep', s.sleep])
    },
    meadow() {
      later(0)
      lay('meadow', [...sky().map((p) => ({ ...p, late: (p.late ?? 0) + (p.id === 'sun' ? 2.6 : 1.4) })), ...back(), { id: 'pine', x: 290, z: 250, art: A.pine(), k: 1.2, late: 0.5 }, { id: 'pine2', x: 400, z: 180, art: A.pine(), k: 0.9, late: 0.6 }, { id: 'tree', x: 930, z: 330, art: A.tree(), k: 1.3, late: 0.9 }, keeper(660, 500, { late: 0.8 })])
      const t = book.get('tree')!.firstElementChild as SVGElement
      t.style.transform = 'rotate(180deg)'
      write(s.meadow)
      wait(1300 * slow, () => speak(k.again || kept().n ? SAY.back : SAY.hello))
      wait(5600 * slow + 100, () => {
        t.style.transition = reduced ? '' : 'transform .6s cubic-bezier(.3,1.6,.5,1)'
        t.style.transform = ''
        sfx('papel', { vol: 0.5 })
        speak(SAY.tree)
      })
      if (k.ask && !k.wish) wait(11500, () => (say.innerHTML = `${A.keeperHead}<p>${esc(s.asked.replace('{w}', k.ask))}</p>`))
      act.innerHTML = `<form data-name><label for="hb-n">${s.name}</label><input id="hb-n" name="n" maxlength="24" autocomplete="off" placeholder="${s.nameP}" value="${esc(k.name)}"><button>${s.nameB}</button></form>`
      act.querySelector('form')!.style.cssText = 'display:flex;flex-wrap:wrap;gap:10px;align-items:center'
      hint = () => speak(SAY.tree)
    },
    doll() {
      lay('meadow', [...back(), keeper(960, 420, { late: 0.2 })])
      const box = document.createElement('div')
      box.className = 'hb-flaps'
      box.innerHTML = ([0, 1, 2] as const).map((i) => `<button type="button" data-flap="${i}" aria-label="${PART[i][L]}: ${TRAIT[i][k.look[i]][L]}">${A.flap(i, k.look[i])}</button>`).join('')
      stage.append(box)
      stage.classList.add('is-doll')
      write(k.look[1] === 2 ? s.doll2 : s.doll)
      speak(SAY.doll)
      buttons(['me', s.me])
      hint = () => speak(SAY.doll)
    },
    map() {
      const at: Record<Place, [number, number]> = { fire: [330, 300], moon: [600, 220], sea: [900, 290] }
      const art: Record<Place, [A.Art, number]> = { fire: [A.volcano(!k.done.includes('fire')), 0.82], moon: [A.tower(), 0.98], sea: [A.lighthouse(k.done.includes('sea')), 0.94] }
      const P = Object.keys(at) as Place[]
      lay('map', [...back(), ...P.map((p): Piece => ({ id: p, x: at[p][0], z: at[p][1], art: art[p][0], k: art[p][1], hot: k.done.includes(p) ? undefined : s.places[p], late: 0.2 })), ...(k.done.includes('moon') ? [{ id: 'luna', x: 750, z: 30, art: A.moon(), k: 0.9, up: 255 } as Piece, { id: 'gi', x: 710, z: 260, art: A.giant(k.eye, k.mouth, true), k: 0.42 } as Piece] : [{ id: 'luna', x: 594, z: 224, art: A.moon(), k: 0.5, up: 172 } as Piece]), ...k.done.map((p): Piece => ({ id: `f${p}`, x: at[p][0] + (p === 'moon' ? -70 : 90), z: at[p][1] + 26, art: A.flag(), k: 1.1, late: 0.7 })), hero(560, 560), keeper(800, 600, { k: 0.74 })])
      write(k.done.length ? s.map2 : s.map)
      speak(k.done.length ? SAY.map2 : SAY.map)
      if (k.done.length) buttons(['feast', s.party, k.done.length < 3])
      else buttons()
      P.filter((p) => !k.done.includes(p)).forEach((p) => touch(p, () => {
        cool(...P)
        buttons()
        book.move('hero', at[p][0], at[p][1] + 90, 1.3)
        steps()
        wait(1400 * slow, () => go(p === 'fire' ? 'gap' : p === 'moon' ? 'giant' : 'sheet'))
      }))
      hint = () => speak(k.done.length ? SAY.map2 : SAY.map)
    },
    // ---- the volcano
    gap() {
      fire.set(0.12)
      lay('ash', [...back('#c7a9c4', '#8a6a92', '#6a3f68'), { id: 'volc', x: 600, z: 90, art: A.volcano(), k: 1 }, { id: 'cl', x: 290, z: 440, art: A.cliff(), k: 1.12 }, { id: 'cr', x: 910, z: 440, art: A.cliff(true), k: 1.12 }, hero(270, 450, { up: 196, k: 0.8 }), keeper(930, 450, { up: 196, k: 0.8 }), { id: 'bridge', x: 600, z: 480, art: A.bridge(), k: 1.16, up: 210, from: 'drop', late: 2.2, hot: s.bridge }])
      write(s.gap)
      wait(900 * slow, () => speak(SAY.gap))
      const b = book.get('bridge')!.firstElementChild as SVGElement
      b.style.cssText = `transform-origin:50% 50%;transform:rotate(38deg);transition:transform ${reduced ? 0 : 0.45}s cubic-bezier(.3,1.5,.5,1),translate .2s,scale .2s`
      let n = 0
      touch('bridge', () => {
        n++
        b.style.transform = `rotate(${[90, 180, 360][n - 1]}deg)`
        sfx('papel', { vol: 0.5 })
        hush({ f: 700, to: 1500, q: 1, dur: 0.2, vol: 0.12 })
        if (n < 3) return speak(n === 1 ? SAY.turn1 : SAY.turn2)
        cool('bridge')
        book.move('bridge', 600, 446, 0.5, 146)
        cheer(392)
        speak(SAY.fits)
        wait(700 * slow, () => (book.move('hero', 780, 452, 1.8, 206), steps(8)))
        wait(1500 * slow, () => (write(s.gapDone), buttons(['blade', s.next])))
      })
      hint = () => speak(SAY.gap)
    },
    blade() {
      fire.set(0.2)
      lay('rock', [...back('#c7a9c4', '#8a6a92', '#6a3f68'), { id: 'volc', x: 600, z: 200, art: A.volcano(), k: 1.2 }, { id: 'pine', x: 270, z: 260, art: A.pine(), k: 1 }, { id: 'sword', x: 600, z: 455, art: A.sword(), k: 0.78, up: 56, hot: s.pull, late: 0.5 }, { id: 'loaf', x: 600, z: 470, art: A.loaf(), late: 0.4 }, hero(390, 540, { k: 0.84 }), keeper(830, 540)])
      const bread = book.get('loaf')!
      bread.style.pointerEvents = 'none'
      write(s.blade)
      wait(900 * slow, () => speak(SAY.blade))
      const hic = () => {
        const v = book.get('volc')?.firstElementChild
        if (v && !reduced) gsap.fromTo(v, { scaleY: 1 }, { scaleY: 1.06, transformOrigin: '50% 100%', duration: 0.12, yoyo: true, repeat: 1 })
        note({ f: 170, to: 260, dur: 0.09, vol: 0.05, type: 'sine' })
        wait(3400, hic)
      }
      wait(2600, hic)
      let n = 0
      touch('sword', () => {
        n++
        hush({ f: 260, to: 520, q: 2, dur: 0.22, vol: 0.25 })
        if (!reduced) gsap.fromTo(bread.firstElementChild, { scaleY: 1 }, { scaleY: 1.12, transformOrigin: '50% 100%', duration: 0.14, yoyo: true, repeat: 1 })
        if (n < 3) return book.move('sword', 600, 455, 0.25, 56 + n * 22), speak(n === 1 ? SAY.pull1 : SAY.pull2)
        cool('sword')
        turn++
        book.move('sword', 440, 524, 0.6, 150)
        pop(600, 460, A.K.gold, 120)
        cheer()
        sfx('metal', { vol: 0.4 })
        fire.set(0.05, 2)
        cap(x('a very long yawn', 'um bocejo muito comprido'))
        note({ f: 110, to: 220, dur: 1.2, vol: 0.09, type: 'sine', at: 0.8, attack: 0.4 })
        note({ f: 220, to: 82, dur: 1.9, vol: 0.09, type: 'sine', at: 1.9, attack: 0.1 })
        wait(1500 * slow, () => (book.redraw('volc', A.volcano(false)), speak(SAY.yawn), write(s.yawn[k.look[1]]), won('fire')))
      })
      hint = () => speak(SAY.blade)
    },
    // ---- the tower
    giant() {
      k.eye = k.mouth = -1
      lay('road', [...back(), { id: 'tower', x: 320, z: 90, art: A.tower(), k: 0.95 }, { id: 'tree', x: 910, z: 170, art: A.tree(), k: 1.2 }, { id: 'gi', x: 600, z: 340, art: A.giant(-1, -1, false), k: 1 }, { id: 'eyes', x: 600, z: 344, art: dash(170, 74), up: 224, hot: s.eyes, late: 0.8 }, { id: 'mouth', x: 600, z: 345, art: dash(116, 62), up: 160, hot: s.mouth, late: 0.9 }, hero(350, 560, { k: 0.8 }), keeper(860, 570)])
      write(s.giant)
      speak(SAY.giant)
      const turnFace = (w: 'eye' | 'mouth') => () => {
        k[w] = (k[w] + 1) % 3
        book.redraw('gi', A.giant(k.eye, k.mouth, false))
        sfx('papel', { vol: 0.5 })
        note({ f: w === 'eye' ? 660 : 440, dur: 0.14, vol: 0.05, type: 'triangle' })
        const e = book.get(w === 'eye' ? 'eyes' : 'mouth')!
        e.classList.add('is-set')
        if (k.eye >= 0 && k.mouth >= 0 && !act.children.length) buttons(['wake', s.wake])
      }
      touch('eyes', turnFace('eye'))
      touch('mouth', turnFace('mouth'))
      touch('wake', () => {
        cool('eyes', 'mouth')
        book.drop('eyes')
        book.drop('mouth')
        hot.delete('wake')
        book.redraw('gi', A.giant(k.eye, k.mouth, true))
        cheer(330)
        note({ f: 82, to: 98, dur: 1.4, vol: 0.12, type: 'triangle' })
        speak(SAY.face)
        book.move('hero', 760, 342, 1.2, 142)
        wait(1200 * slow, () => (write(s.giantDone), buttons(['dragon', s.next])))
      })
      hint = () => speak(SAY.giant)
    },
    dragon() {
      k.wing = -1
      lay('road', [...back(), { id: 'tower', x: 350, z: 170, art: A.tower(), k: 1.05 }, { id: 'cloud', x: 860, z: 40, art: A.cloud(), k: 0.8, from: 'drop', hang: true, up: 270 }, { id: 'dr', x: 600, z: 350, art: A.dragon(-1), k: 0.98, late: 0.3 }, { id: 'moon', x: 600, z: 356, art: A.moon(), k: 0.7, up: 36, late: 0.3 }, hero(330, 480, { k: 0.8 }), keeper(890, 480), { id: 'w0', x: 440, z: 620, art: A.umbrella(), k: 0.74, hot: s.wings[0], late: 1.2 }, { id: 'w1', x: 600, z: 626, art: A.kite(), k: 0.7, hot: s.wings[1], late: 1.4 }, { id: 'w2', x: 760, z: 620, art: A.leaves(), k: 0.8, hot: s.wings[2], late: 1.6 }])
      write(s.dragon)
      speak(SAY.dragon)
      ;[0, 1, 2].forEach((w) => touch(`w${w}`, () => {
        k.wing = w
        cool('w0', 'w1', 'w2')
        ;[0, 1, 2].forEach((q) => book.drop(`w${q}`))
        book.redraw('dr', A.dragon(w))
        sfx('asas-papel', { vol: 0.7 })
        speak([SAY.wing0, SAY.wing1, SAY.wing2][w])
        const g = book.get('dr')!.querySelector('.wing')
        if (g && !reduced) gsap.fromTo(g, { scaleY: 1 }, { scaleY: 0.72, svgOrigin: '170 150', duration: 0.18, yoyo: true, repeat: 25 })
        wait(700 * slow, () => (book.move('dr', 640, 200, 2.6, 130), book.move('moon', 640, 206, 2.6, 166)))
        wait(3300 * slow, () => (book.move('moon', 760, 60, 0.8, 250), cheer(659), pop(760, 62, A.K.gold, 220), write(s.fly[k.look[1]]), won('moon')))
      }))
      hint = () => speak(SAY.dragon)
    },
    // ---- the sea
    sheet() {
      sea.set(0.08)
      lay('sand', [...back('#b9dfe8', K2, '#c9a45f'), { id: 'light', x: 880, z: 170, art: A.lighthouse(false), k: 1.05 }, { id: 'cloud', x: 420, z: 40, art: A.cloud(), k: 0.95, from: 'drop', hang: true, up: 280 }, hero(330, 440, { k: 0.84 }), keeper(850, 480), { id: 'sheet', x: 600, z: 520, art: A.sheet(0), k: 1.35, hot: s.fold, late: 0.8 }])
      write(s.sea)
      speak(SAY.boat)
      let n = 0
      touch('sheet', () => {
        n++
        sfx('papel-grande', { vol: 0.5 })
        hush({ f: 1500, to: 3000, q: 1, dur: 0.22, vol: 0.13 })
        const el = book.get('sheet')!.firstElementChild
        const put = () => book.redraw('sheet', A.sheet(n))
        if (reduced) put()
        else gsap.to(el, { scaleX: 0.06, transformOrigin: '50% 100%', duration: 0.16, onComplete: () => { put(); gsap.from(book.get('sheet')!.firstElementChild, { scaleX: 0.06, transformOrigin: '50% 100%', duration: 0.3, ease: 'back.out(2)' }) } })
        speak([SAY.fold1, SAY.fold2, SAY.fold3][n - 1])
        if (n < 3) return
        cool('sheet')
        sea.set(0.3)
        book.ground(A.ground('deep'))
        cheer(440)
        sfx('agua', { vol: 0.4 })
        book.add({ id: 'wv1', x: 600, z: 470, art: A.waves(1000, A.K.sky), from: 'left' })
        book.add({ id: 'wv2', x: 600, z: 590, art: A.waves(1000, A.K.sea, 80), from: 'right' })
        book.move('hero', 600, 516, 1, 78)
        wait(1200 * slow, () => (write(s.seaDone), buttons(['whale', s.next])))
      })
      hint = () => speak(SAY.boat)
    },
    whale() {
      sea.set(0.3)
      stage.classList.add('is-eve')
      const H: [number, number][] = [[330, 300], [470, 370], [610, 318], [750, 378], [880, 296]]
      lay('deep', [{ id: 'night', x: 600, z: 40, art: A.night(), k: 1.04 }, { id: 'wv0', x: 600, z: 230, art: A.waves(1000, '#4b7fa6') }, { id: 'wh', x: 640, z: 360, art: A.whale(false), k: 1, late: 0.4 }, { id: 'wv1', x: 600, z: 440, art: A.waves(1000, A.K.sea), from: 'left' }, { id: 'boat', x: 370, z: 530, art: A.sheet(3), k: 0.9, up: 10, from: 'left', late: 0.7 }, hero(370, 528, { k: 0.56, up: 58, from: 'left', late: 0.7 }), { id: 'wv2', x: 600, z: 610, art: A.waves(1000, '#256b92', 80), from: 'right' }, keeper(880, 600, { k: 0.8 }), ...H.map(([q, u], i): Piece => ({ id: `h${i}`, x: q, z: 46, up: u - 142, art: A.hole(), k: 0.9, hot: `${s.poke}, ${i + 1}/5`, late: 1 }))])
      write(s.whale)
      wait(900 * slow, () => speak(SAY.whale))
      if (!reduced) gsap.to(book.get('wh')!.firstElementChild, { y: 9, duration: 2.1, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      let n = 0
      H.forEach((_, i) => touch(`h${i}`, () => {
        cool(`h${i}`)
        book.redraw(`h${i}`, A.star())
        n++
        note({ f: [523, 587, 659, 784, 880][n - 1], dur: 0.9, vol: 0.07, type: 'triangle' })
        note({ f: [1046, 1174, 1318, 1568, 1760][n - 1], dur: 0.6, vol: 0.025, type: 'sine', at: 0.04 })
        hush({ f: 2600, q: 2, dur: 0.05, vol: 0.15 })
        const e = book.get(`h${i}`)!.firstElementChild
        if (!reduced) gsap.from(e, { scale: 0, rotation: -90, transformOrigin: '50% 50%', duration: 0.45, ease: 'back.out(2.4)' })
        if (n === 2) speak(SAY.poke)
        if (n < 5) return
        speak(SAY.light)
        book.redraw('wh', A.whale(true))
        note({ f: 196, to: 294, dur: 1.3, vol: 0.09, type: 'sine', at: 0.5, attack: 0.2 })
        note({ f: 294, to: 220, dur: 1.4, vol: 0.09, type: 'sine', at: 1.7, attack: 0.1 })
        wait(700 * slow, () => (pop(400, 540, A.K.gold, 90), write(s.whaleDone[k.look[1]]), won('sea')))
      }))
      hint = () => speak(SAY.whale)
    },
    // ---- the end of the story
    feast() {
      const d = k.done
      lay('square', [...back(), { id: 'volc', x: 290, z: 150, art: A.volcano(!d.includes('fire')), k: 0.78 }, { id: 'light', x: 920, z: 160, art: A.lighthouse(d.includes('sea')), k: 0.9 }, ...(d.includes('moon') ? [{ id: 'gi', x: 560, z: 210, art: A.giant(k.eye, k.mouth, true), k: 0.86 } as Piece, { id: 'dr', x: 770, z: 90, art: A.dragon(k.wing), k: 0.6, up: 230, from: 'right', late: 1.2 } as Piece] : []), { id: 'flags', x: 600, z: 230, art: A.flags(), k: 0.86, from: 'drop', hang: true, up: 330, late: 0.9 }, { id: 'c1', x: 600, z: 340, art: A.crowd(9), k: 0.78, late: 0.5 }, hero(600, 490, { k: 0.95, late: 0.2 }), { id: 'c2', x: 600, z: 610, art: A.crowd(8), k: 0.72, late: 0.8 }, keeper(870, 500)])
      write(s.feast)
      wait(800 * slow, () => speak(SAY.feast))
      buttons(['door', s.next])
      const tune = [523, 659, 784, 659, 698, 880, 784, 0, 587, 698, 659, 523, 587, 494, 523]
      tune.forEach((f, i) => f && note({ f, dur: 0.24, vol: 0.045, type: 'triangle', at: 1 + i * 0.24 }))
      tune.forEach((_, i) => i % 2 || note({ f: i % 4 ? 196 : 131, dur: 0.2, vol: 0.04, type: 'triangle', at: 1 + i * 0.24 }))
      if (!reduced) ['c1', 'c2'].forEach((id, i) => gsap.to(book.get(id)!.firstElementChild, { y: -9, duration: 0.24, delay: 1 + i * 0.24, yoyo: true, repeat: 23, ease: 'sine.out' }))
      for (let i = 0; i < 4; i++) wait(1300 + i * 700, () => pop(380 + i * 150, 300, [A.K.red, A.K.gold, A.K.pink, '#fffdf5'][i], 260))
    },
    door() {
      stage.classList.add('is-eve')
      lay('dusk', [...back('#c79ac0', '#7a5a92', '#5f3566'), { id: 'pine', x: 300, z: 240, art: A.pine(), k: 1.2 }, { id: 'tree', x: 920, z: 220, art: A.tree(), k: 1.15 }, { id: 'exit', x: 600, z: 330, art: A.door(), k: 1.1, hot: s.back, late: 0.5 }, hero(410, 550, { k: 0.84 }), keeper(810, 540, { late: 0.3 })])
      write(s.door)
      wait(700 * slow, () => speak(SAY.door))
      buttons(['exit', s.back], ...(k.stay < 3 ? [['stay', s.stay, true] as [string, string, boolean]] : []))
      touch('exit', () => {
        cool('exit')
        buttons()
        book.move('hero', 600, 350, 1.2)
        steps()
        sfx('porta-madeira', { vol: 0.6 })
        wait(1300 * slow, () => go('note'))
      })
      touch('stay', () => {
        k.stay++
        later(k.stay === 3 ? 1 : 0.13)
        speak([SAY.stay1, SAY.stay2, SAY.stay3][k.stay - 1])
        if (k.stay === 1) {
          book.add({ id: 'h2', x: 330, z: 200, art: A.hills(460, 170, A.K.leaf, A.K.deep, 4) })
          book.add({ id: 'cow', x: 350, z: 330, art: A.cow(), k: 0.8, from: 'left', late: 0.6 })
        }
        if (k.stay === 3) {
          write(s.folded)
          buttons(['exit', s.back])
          book.fold(['cow', 'pine', 'tree', 'h2', 'hills', 'far'], 0.45)
        }
      })
      hint = () => speak(SAY.door)
    },
    note() {
      // through the door it is morning; pulled out half way, it is whatever time it was out there
      if (from === 'door') k.dawn = Math.max(k.dawn, 0.9)
      ;[392, 523, 659].forEach((f, i) => note({ f, dur: 1.6, vol: 0.04, type: 'triangle', at: 0.2 + i * 0.2 }))
      record('scp-1230', k.done.length)
      save({ name: k.name, look: k.look, n: (kept().n ?? 0) + (paper.dataset.on ? 0 : 1) })
      paper.dataset.on = '1'
      paper.hidden = false
      const n = Math.min(3, k.done.length + k.stay)
      paper.innerHTML = `<div><h2>${s.woke}</h2><p>${s.slept[n]} ${s.slept2.replace('{t}', time())}</p><p>${s.card}</p><p class="hb-g">${s.q}</p></div><div class="hb-r"><div class="hb-w">${(Object.keys(WISH) as Wish[]).map((w) => `<button type="button" data-wish="${w}">${A.doodle[w]}<span>${WISH[w].b[L]}</span></button>`).join('')}</div><form data-ask><label for="hb-m">${s.margin}</label><input id="hb-m" name="m" maxlength="90" autocomplete="off" placeholder="${s.ph}"><button>${s.give}</button></form><div class="hb-end"><button type="button" class="is-q" data-wish="">${s.nothing}</button></div><small>${s.priv}</small></div>`
      focusEnd(paper.querySelector('h2')!)
    },
    after() {
      k.again = true
      k.done = []
      k.stay = 0
      k.dawn = 0
      SC.shut()
      wait(300, () => note({ f: 98, dur: 0.6, vol: 0.05, type: 'triangle' }))
    },
  }
  const dash = (w: number, h: number): A.Art => ({ w, h, s: A.svg(w, h, `<rect x="4" y="4" width="${w - 8}" height="${h - 8}" rx="26" fill="#fffdf5" fill-opacity=".001" stroke="${A.K.red}" stroke-width="5" stroke-dasharray="13 10"/>`) })
  const steps = (n = 5) => { for (let i = 0; i < n; i++) hush({ f: 900 + (i % 2) * 300, q: 2, dur: 0.05, vol: 0.08, at: 0.1 + i * 0.22 }) }
  const won = (p: Place) => {
    if (!k.done.includes(p)) k.done.push(p)
    buttons([k.done.length === 3 ? 'feast' : 'map', s.next])
  }
  /** The reader's words are answered, and he signs. */
  const answer = (w: Wish | null, text: string) => {
    if (w) k.wish = w
    k.ask = text
    save({ wish: k.wish, ask: text })
    const r = paper.querySelector('.hb-r')!
    const reply = w ? WISH[w].r.t[L] : text ? s.read : s.none
    if (w) void voice(`1230.${WISH[w].r.k}`)
    for (let i = 0; i < 12; i++) hush({ f: 2900 + ((i * 410) % 900), q: 3, dur: 0.12, vol: 0.02, at: 0.2 + i * 0.16 })
    r.innerHTML = `${text ? `<p>“${esc(text)}”</p>` : ''}<p class="hb-g" tabindex="-1">${reply}</p><div class="hb-sign"><p>${s.soon}</p><svg viewBox="0 0 210 60" aria-hidden="true"><path d="M6 44Q22 4 26 12Q28 24 14 50M16 30Q34 14 42 14M20 30Q32 44 46 44Q54 24 60 32Q58 46 70 42Q78 26 84 34Q80 48 94 42Q104 28 104 40Q104 62 92 56Q100 40 122 38Q132 26 138 36Q136 48 150 40Q172 30 204 44" fill="none" stroke="#17683a" stroke-width="4" stroke-linecap="round"/></svg><p>${s.sign}</p></div><div class="hb-end"><button type="button" data-do="after">${s.shut}</button></div>`
    focusEnd(r.querySelector('.hb-g')!)
  }

  // ------------------------------------------------ moving between scenes
  const DREAM: Scene[] = ['meadow', 'doll', 'map', 'gap', 'blade', 'giant', 'dragon', 'sheet', 'whale', 'feast', 'door']
  let from: Scene = k.scene
  const go = (n: Scene, first = false) => {
    from = k.scene
    turn++
    hint = null
    hot = new Map()
    const inDream = DREAM.includes(n)
    stage.dataset.leaf = !first && inDream && DREAM.includes(k.scene) ? '1' : ''
    k.scene = n
    main.querySelector('.hb-flaps')?.remove()
    stage.classList.remove('is-doll', 'is-eve')
    stage.classList.toggle('is-dream', inDream)
    stage.classList.toggle('is-end', n === 'note')
    stage.dataset.scene = n
    say.textContent = ''
    act.textContent = ''
    paper.hidden = true
    out.hidden = !inDream
    fire.set(0)
    sea.set(0)
    night.set(inDream ? 0 : 0.12)
    lock(inDream || n === 'note')
    if (inDream) {
      if (!$('.hb-cam').classList.contains('is-open')) book.open()
      $('.hb-page.is-r').innerHTML = ''
      book.tilt(innerWidth < 700 ? 46 : 54)
      if (n !== 'meadow') later(['gap', 'giant', 'sheet', 'feast', 'door'].includes(n) ? 0.1 : 0.04)
    }
    if (n === 'note') book.spread([], false), $('.hb-slip').hidden = true
    else $('.hb-slip').hidden = false
    SC[n]()
    // the keyboard goes on from the page, not from the top of the site
    if (!first && n !== 'note' && !stage.contains(document.activeElement)) stage.focus({ preventScroll: true })
  }
  const doIt = (id: string) => {
    if (id === 'open') go('line')
    else if (id === 'sleep') fall()
    else if (id === 'me') go('map')
    else if (['blade', 'dragon', 'whale', 'map', 'feast', 'door', 'after'].includes(id)) go(id as Scene)
    else if (id === 'file') main.querySelector('.sp-file, .sp-foot, footer')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    else if (id === 'wipe') {
      setNote('1230.kept', {})
      Object.assign(k, { name: '', wish: null, ask: '', look: [0, 0, 0], again: false })
      write(s.wiped)
      buttons(['open', s.again], ['file', s.file, true])
    } else hot.get(id)?.()
  }
  /** The letters come off the page first. */
  const fall = () => {
    act.textContent = ''
    cap(x('the page breathing', 'a página respirando'))
    ;[262, 330, 392, 523, 659].forEach((f, i) => note({ f, dur: 2.4, vol: 0.04, type: 'triangle', at: i * 0.2, attack: 0.2 }))
    const p = $('.hb-page.is-r p')
    if (!reduced && p) {
      p.innerHTML = [...s.line].map((c) => `<i style="display:inline-block;white-space:pre;font-style:normal">${c}</i>`).join('')
      p.style.display = 'block'
      p.style.paddingTop = '270px'
      gsap.to(p.children, { y: -420, x: () => (Math.random() - 0.5) * 240, rotation: () => (Math.random() - 0.5) * 120, opacity: 0, duration: 1.6, stagger: 0.06, ease: 'power1.in' })
    }
    wait(1900 * slow, () => go('meadow'))
  }

  const click = (e: Event) => {
    const t = e.target as Element
    const b = t.closest<HTMLElement>('[data-do], [data-flap], [data-wish], .hb-p.is-hot')
    if (t.closest('.hb-out')) return go('note')
    if (!b) return void (k.scene === 'shut' || k.scene === 'after' ? t.closest('.hb-plane') && go('line') : t.closest('.hb-cam, .hb-sky') && help.miss())
    help.ok()
    if (b.dataset.do) return doIt(b.dataset.do)
    if (b.dataset.wish !== undefined) return answer((b.dataset.wish || null) as Wish | null, '')
    if (b.dataset.flap) {
      const i = +b.dataset.flap as 0 | 1 | 2
      k.look[i] = (k.look[i] + 1) % 3
      sfx('papel', { vol: 0.5 })
      hush({ f: 1200, to: 2600, q: 1, dur: 0.16, vol: 0.1 })
      const put = () => ((b.innerHTML = A.flap(i, k.look[i])), b.setAttribute('aria-label', `${PART[i][L]}: ${TRAIT[i][k.look[i]][L]}`))
      if (reduced) put()
      else gsap.to(b, { rotationY: -80, duration: 0.16, overwrite: true, onComplete: () => { put(); gsap.to(b, { rotationY: 0, duration: 0.34, ease: 'back.out(1.8)' }) } })
      story.innerHTML = ink(k.look[1] === 2 ? s.doll2 : s.doll)
      return
    }
    hot.get(b.dataset.id!)?.()
  }
  const submit = (e: Event) => {
    e.preventDefault()
    const f = e.target as HTMLFormElement
    if (f.matches('[data-name]')) {
      k.name = String(new FormData(f).get('n') ?? '').trim().slice(0, 24)
      return go('doll')
    }
    answer(null, String(new FormData(f).get('m') ?? '').trim().slice(0, 90))
  }
  const key = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.mn-b[aria-expanded="true"], dialog[open]') && DREAM.includes(k.scene)) go('note')
  }
  const size = () => book.size()
  stage.addEventListener('click', click)
  stage.addEventListener('submit', submit)
  window.addEventListener('keydown', key, true)
  window.addEventListener('resize', size)
  const help = stuck(() => (k.scene === 'shut' ? write(k.again ? s.after : s.idle) : k.scene === 'line' ? write(s.idle2) : hint?.()), { times: 6, when: () => k.scene !== 'note' && k.scene !== 'after' && scrollY < 200 && !(document.activeElement instanceof HTMLInputElement) })
  stage.classList.toggle('is-calm', reduced)
  if (k.scene === 'after') k.scene = 'shut'
  if (k.scene !== 'shut' && k.scene !== 'note') book.open()
  go(k.scene, true)
  if (import.meta.env.DEV) (window as unknown as { __1230: unknown }).__1230 = { k, go }
  ctx.onEnd(() => {
    turn++
    help.stop()
    book.end()
    ;[fire, sea, night].forEach((l) => l.stop())
    lock(false)
    window.removeEventListener('keydown', key, true)
    window.removeEventListener('resize', size)
  })
}

export const view = () => {
  setHere(...HERE)
  const o = kept()
  const k: Keep = { scene: 'shut', name: o.name ?? '', look: (o.look ?? [0, 0, 0]).slice() as A.Look, done: [], eye: 0, mouth: 0, wing: 0, stay: 0, dawn: 0, wish: o.wish ?? null, again: false, ask: o.ask ?? '' }
  return scpPage({
    id: '1230',
    body: (L) => {
      const s = T[L]
      return `<section class="hb" tabindex="-1" aria-label="${s.region}"><div class="hb-lib">${A.library}</div><div class="hb-sky"></div>
        <button type="button" class="hb-out" hidden></button><div class="hb-cam"></div>
        <div class="hb-slip"><h1 class="hb-h"><small>SCP-1230</small>${s.h}</h1><p class="hb-story" aria-live="polite"></p><div class="hb-say" aria-live="polite"></div><div class="hb-do"></div></div><div class="hb-note" hidden></div></section>`
    },
    mount: (ctx) => mount(ctx, k),
    scene: (c, out, noise) => {
      // a warm room full of paper
      const n = noise()
      const f = c.createBiquadFilter()
      const v = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 420
      v.gain.value = 0.03
      n.connect(f).connect(v).connect(out)
      n.start()
      return { nodes: [n] }
    },
    file: FILE as { about: Text[]; contain: Text[] },
    ours: x('This adventure, the Kingdom of Lampia and everything the Keeper says were written by SCPVerse. The green book, its one line, the Book Keeper, the volcano and the sword Caladius come from the file, and so does the reader who stayed two hundred years.', 'Esta aventura, o Reino de Abajúria e tudo o que o Guardião diz foram escritos pelo SCPVerse. O livro verde, a frase única, o Guardião do Livro, o vulcão e a espada Caladius vêm da ficha, e também o leitor que ficou duzentos anos.'),
  })
}
