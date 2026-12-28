// SCP-423: a journal, a desk with a tape measure on it and a folder of papers. You read a short story, bring the journal
// within a metre of it, read it again and find where he got in. Then he goes back to the journal and you talk about it.
// He is never drawn. What the visitor writes lives in two variables below and is not stored, sent or read aloud.
import './scp423.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { record } from '../../ui/game'
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { ASKS, FRED, HERE, LATE, PAPERS, SAY, T, x, type Ask, type Entry, type PaperId, type Say } from './scp423-lines'
import { enter, fits, grave, isFred, nameOf, plain, reply, review, sentences, type Way } from './scp423-fred'

type View = 'book' | 'read' | 'table' | 'hunt' | 'tray' | 'write' | 'end'
/** him: 1 it is him, 2 something he moved. */
interface Row { k: string; t: string; p: boolean; him: 0 | 1 | 2; was?: string }
/** Only while this tab is open: the name, the story and a word he liked. */
const mine = { name: null as string | null, own: '', word: null as string | null }
const visits: Partial<Record<PaperId, number>> = {}
const FOUND = '423.found'
const M = { bw: 0.15, bh: 0.21, sw: 0.21, sh: 0.297 } // metres

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.jn')
  const sayEl = $('.jn-say')
  const news = $('.jn-news')
  const table = $('.jn-table')
  const mini = $<HTMLButtonElement>('.jn-mini')
  const msheet = $('.jn-msheet')
  const tape = $('.jn-tape')
  const gapEl = $('.jn-gap')
  const sheet = $('.jn-sheet')
  const body = $('.jn-body')
  const tool = $<HTMLButtonElement>('.jn-tool')
  const tray = $('.jn-tray')
  const book = $('.jn-book')
  const log = $('.jn-log')
  const form = $<HTMLFormElement>('.jn-form')
  const inp = $<HTMLInputElement>('.jn-in')
  const give = $<HTMLButtonElement>('.jn-give')
  const shut = $<HTMLButtonElement>('.jn-shut')
  const lamp = $<HTMLButtonElement>('.jn-lamp')
  const endEl = $('.jn-end')
  const ear = $<HTMLButtonElement>('.jn-ear')
  const again = $<HTMLButtonElement>('.jn-again')
  const cv = $<HTMLCanvasElement>('.jn-ink')
  const g = cv.getContext('2d')!
  const mouse = matchMedia('(hover: hover)').matches
  const put = (q: string, o: Record<string, string>) => q.replace(/\{(\w+)\}/g, (_, k: string) => o[k])

  let alive = true
  let view: View = 'book'
  let scene: 'hi' | 'name' | 'talk' | 'night' | 'shut' = 'hi'
  let busy = false
  let hurry = () => {}
  const never = new Promise<never>(() => {})
  const pause = (ms: number) => new Promise<void>((ok) => {
    const id = ctx.later(ms, ok)
    hurry = () => (clearTimeout(id), ok())
  }).then(() => (alive ? undefined : never))

  // ------------------------------------------------ the woman across the desk
  let spoken = 0
  const say = (k: Say): Promise<void> => {
    const t = SAY[k][L]
    const me = ++spoken
    sayEl.textContent = t
    if (!reduced) gsap.fromTo(sayEl, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' })
    return new Promise((ok) => {
      void voice(`423.${k}`).then((v) => {
        if (me !== spoken || !alive) v.stop()
        if (v.on) void v.done.then(() => alive && ok())
        else ctx.later(700 + t.length * 40, () => alive && ok())
      })
    })
  }
  const told = new Set<Say>()
  const once = (k: Say) => (told.has(k) ? undefined : (told.add(k), say(k)))

  // ------------------------------------------------ ink that walks
  let W = 1
  let H = 1
  let inkId = 0
  const box = (el: Element) => {
    const a = el.getBoundingClientRect()
    const b = stage.getBoundingClientRect()
    return { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }
  }
  type Box = ReturnType<typeof box>
  /** Letters running over grains of paper. It gets quieter as fewer of them are left to settle. */
  const sand = (sec: number, vol = 1, slow = false) => {
    const n = Math.round(sec * 26)
    for (let i = 0; i < n; i++) {
      const k = i / n
      const at = (slow ? 1 - (1 - k) ** 0.5 : k) * sec + Math.random() * 0.05
      hush({ f: 2600 + Math.random() * 3600, q: 3, dur: 0.02 + Math.random() * 0.03, vol: 0.022 * vol * (slow ? 1 - k * 0.7 : 1), at, attack: 0.002, pan: Math.random() - 0.5 })
    }
  }
  const ink = (from: Box, to: Box, ms: number): Promise<void> => {
    if (reduced) return pause(500)
    const text = 'Fred estava aqui, só olhando. Fred was here, only looking.'.replace(/\s/g, '')
    const dpr = Math.min(devicePixelRatio || 1, 2)
    cv.width = W * dpr
    cv.height = H * dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0)
    const inside = (b: Box) => [b.x + b.w * (0.15 + Math.random() * 0.7), b.y + b.h * (0.12 + Math.random() * 0.76)]
    const px = Math.max(12, Math.min(19, W / 56))
    const all = Array.from({ length: 96 }, (_, i) => ({ c: text[i % text.length], a: inside(from), b: inside(to), t0: Math.random() * 0.5, w: (Math.random() - 0.5) * 46, r: Math.random() * 6, s: px * (0.75 + Math.random() * 0.5) }))
    const id = ++inkId
    const t0 = performance.now()
    return new Promise((ok) => {
      const step = () => {
        if (!alive || id !== inkId) return
        const k = (performance.now() - t0) / ms
        g.clearRect(0, 0, W, H)
        if (k >= 1) return ok()
        g.fillStyle = root.classList.contains('is-dark') ? '#c9d6f2' : '#1f2f55'
        for (const q of all) {
          const p = Math.max(0, Math.min(1, (k - q.t0) / 0.5))
          if (p <= 0 || p >= 1) continue
          const e = p * p * (3 - 2 * p)
          const dx = q.b[0] - q.a[0]
          const dy = q.b[1] - q.a[1]
          const d = Math.hypot(dx, dy) || 1
          const off = Math.sin(p * Math.PI) * q.w + Math.sin(p * 17 + q.r) * 5
          g.save()
          g.globalAlpha = Math.min(1, p * 6, (1 - p) * 6)
          g.translate(q.a[0] + dx * e - (dy / d) * off, q.a[1] + dy * e + (dx / d) * off)
          g.rotate(Math.sin(p * 13 + q.r) * 0.5)
          g.font = `500 ${q.s}px Fredoka, sans-serif`
          g.fillText(q.c, 0, 0)
          g.restore()
        }
        requestAnimationFrame(step)
      }
      step()
    })
  }

  // ------------------------------------------------ what is on the desk now
  const LAYERS: [HTMLElement, View[]][] = [[table, ['table']], [sheet, ['read', 'hunt', 'write']], [tray, ['tray']], [book, ['book']], [endEl, ['end']]]
  const turn = (v: View) => {
    view = v
    root.dataset.v = v
    for (const [el, on] of LAYERS) {
      const show = on.includes(v)
      const was = !el.hidden
      el.hidden = !show
      if (show && !was && !reduced) gsap.fromTo(el, { opacity: 0, y: 26, scale: 0.94 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out', clearProps: 'transform,opacity' })
    }
    lamp.hidden = !Object.keys(visits).length || scene === 'night' || scene === 'shut' || !['book', 'tray'].includes(v) || busy
    size()
  }
  const lampOk = () => void (lamp.hidden = !Object.keys(visits).length || (scene !== 'talk') || !['book', 'tray'].includes(view))

  // ------------------------------------------------ the sheet
  let paper: PaperId = 'queue'
  let entry: Entry | null = null
  let way: Way | null = null
  let rows: Row[] = []
  let got = new Set<string>()
  let toolDo = () => {}
  const P = (id: PaperId) => PAPERS.find((p) => p.id === id)!
  const seenTitles = () => PAPERS.filter((p) => visits[p.id] && p.id !== 'pad').map((p) => `“${p.title[L]}”`)
  const fill = (t: string) => t.replace('{titles}', seenTitles().join(', ') || '…')
  const plainRows = (): Row[] => paper === 'own' ? sentences(mine.own).map((s, i) => ({ k: `s${i}`, t: s.t, p: s.p, him: 0 as const })) : P(paper).lines.map((l) => ({ k: l.k, t: fill(l.t[L]), p: !!l.p, him: 0 as const }))
  const withHim = (e: Entry): Row[] => {
    const out = plainRows()
    for (const h of e.hits) {
      const him = h.main ? 1 : 2
      if (h.after) out.splice(out.findIndex((r) => r.k === h.after) + 1, 0, { k: h.k, t: h.t[L], p: !!h.p, him })
      else {
        const r = out.find((q) => q.k === h.k)!
        r.was = r.t
        r.t = h.t[L]
        r.him = him
      }
    }
    return out
  }
  const setTool = (t: string, fn: () => void, strong = true) => {
    tool.textContent = t
    tool.classList.toggle('is-low', !strong)
    toolDo = fn
  }
  /** Writes the rows on the paper. `tap`: they can be touched. `loose`: every word is a piece of its own, to be stirred. */
  const lay = (tap: boolean, loose = false) => {
    body.replaceChildren()
    let p: HTMLElement | null = null
    for (const r of rows) {
      if (!p || r.p) body.append((p = document.createElement('p')))
      else p.append(' ')
      const s = document.createElement('span')
      s.className = 'jn-s'
      s.dataset.k = r.k
      if (loose) for (const [i, w] of r.t.split(' ').entries()) {
        if (i) s.append(' ')
        const b = document.createElement('i')
        b.className = 'jn-w'
        b.textContent = w
        s.append(b)
      }
      else s.textContent = r.t
      if (tap) {
        s.setAttribute('role', 'button')
        s.tabIndex = 0
      }
      p.append(s)
    }
  }
  /** A sheet does not grow: when there is more to say, the letters get smaller. */
  const shrink = () => {
    sheet.style.setProperty('--k', '1')
    const room = Number(sheet.dataset.h || 0)
    if (!room) return
    for (let k = 1; k > 0.88 && body.offsetHeight > room; k -= 0.01) sheet.style.setProperty('--k', k.toFixed(2))
  }
  const open = (id: PaperId) => {
    paper = id
    entry = way = null
    got = new Set()
    rows = plainRows()
    sheet.className = `jn-sheet is-${id}`
    sheet.style.setProperty('--k', '1')
    $('.jn-h').textContent = id === 'own' ? T.ownT[L] : P(id).title[L]
    $('.jn-pic').hidden = id !== 'moon'
    $('.jn-own').hidden = true
    msheet.className = `jn-msheet is-${id}`
    lay(false)
  }
  const read = (id: PaperId) => {
    open(id)
    setTool(T.read[L], () => toTable())
    turn('read')
    sfx('papel', { vol: 0.4 })
    void once('read')
    focusEnd($('.jn-h'))
  }

  // ------------------------------------------------ one metre
  let wide = true
  let u = 500
  let pos = { x: 0, y: 0 }
  let at = { x: 0, y: 0 } // the paper
  let gap = 1.3
  let crossing = false
  const START = () => (wide ? 1.36 : 1.25)
  const moveTo = (px: number, py: number) => {
    const w = M.bw * u
    const h = M.bh * u
    // it stays on the desk and never slides under the paper
    pos = wide ? { x: Math.max(10, Math.min(at.x - w - 0.05 * u, px)), y: Math.max(at.y - 0.1 * u, Math.min(at.y + 0.17 * u, py)) }
      : { x: Math.max(64, Math.min(W - w - 14, px)), y: Math.max(at.y + (M.sh + 0.05) * u, Math.min(H - h - 14, py)) }
    const dx = Math.max(0, at.x - (pos.x + w), pos.x - (at.x + M.sw * u))
    const dy = Math.max(0, at.y - (pos.y + h), pos.y - (at.y + M.sh * u))
    gap = Math.hypot(dx, dy) / u
    mini.style.transform = `translate(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px)`
    const m = gap.toLocaleString(L, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    gapEl.textContent = `${m} m`
    gapEl.style.transform = wide ? `translate(${(pos.x + w).toFixed(1)}px, ${(at.y + (M.sh + 0.05) * u - 34).toFixed(1)}px) translateX(-50%)` : `translate(58px, ${pos.y.toFixed(1)}px) translateY(-50%)`
    mini.setAttribute('aria-label', `${T.mini[L]}. ${put(T.gap[L], { n: m })}`)
    table.classList.toggle('is-near', gap <= 1)
    if (gap <= 1 && view === 'table') void cross()
  }
  const goGap = (d: number) => (wide ? moveTo(at.x - (d + M.bw) * u, pos.y) : moveTo(pos.x, at.y + (M.sh + d) * u))
  const size = () => {
    W = stage.clientWidth
    H = stage.clientHeight
    fitGhost()
    if (!W || view !== 'table') return
    wide = W >= 760
    const head = box(sayEl)
    if (wide) {
      u = Math.min((W - 96) / 1.86, 820, (H - 330) / 0.42)
      at = { x: (W + 1.78 * u) / 2 - M.sw * u, y: Math.max(head.y + head.h + 40, H * 0.56 - (M.sh * u) / 2) }
    } else {
      const top = head.y + Math.max(head.h, 50) + 14
      u = (H - top - 24) / (M.sh + M.bh + 1.27)
      at = { x: Math.max(70, (W - M.sw * u) / 2), y: top }
    }
    mini.style.width = `${M.bw * u}px`
    mini.style.height = `${M.bh * u}px`
    msheet.style.cssText = `width:${M.sw * u}px;height:${M.sh * u}px;transform:translate(${at.x}px,${at.y}px) rotate(1.2deg)`
    // the tape is glued along the edge of the desk; zero is at the paper
    const len = 1.5
    const big = u > 420
    let d = ''
    let t = ''
    for (let c = 0; c <= len * 100; c += big ? 2 : 5) {
      const q = (c / 100) * u
      const s = c % 10 === 0 ? 14 : c % 5 === 0 ? 10 : 6
      const a = wide ? len * u - q : q
      d += wide ? `M${a.toFixed(1)} 0v${s}` : `M0 ${a.toFixed(1)}h${s}`
      if (c && c < 150 && c % (big ? 10 : 20) === 0) t += `<text x="${wide ? a.toFixed(1) : 17}" y="${wide ? 27 : (a + 5).toFixed(1)}" text-anchor="${wide ? 'middle' : 'start'}" class="${c === 100 ? 'is-m' : ''}">${c}</text>`
    }
    tape.innerHTML = `<svg width="${wide ? len * u : 46}" height="${wide ? 34 : len * u}" aria-hidden="true"><path d="${d}"/>${t}</svg>`
    tape.style.transform = wide ? `translate(${at.x - len * u}px, ${at.y + (M.sh + 0.05) * u}px)` : `translate(10px, ${at.y + M.sh * u}px)`
    const c = $('.jn-chalk')
    c.style.cssText = wide ? `width:3px;height:${(M.sh + 0.12) * u}px;transform:translate(${at.x - u - 1}px,${at.y - 0.07 * u}px)` : `height:3px;width:${W - 74}px;transform:translate(58px,${at.y + (M.sh + 1) * u}px)`
    const wt = $('.jn-watch')
    wt.style.transform = wide ? `translate(${at.x + M.sw * u * 0.5 - 32}px, ${at.y - 92}px)` : `translate(${W - 74}px, ${at.y + 6}px)`
    if (!crossing) {
      pos = wide ? { x: 0, y: at.y + 0.045 * u } : { x: (W - M.bw * u) / 2 + 14, y: 0 }
      goGap(Math.max(gap, 1.04))
    }
  }
  const toTable = () => {
    crossing = false
    gap = START()
    table.classList.remove('is-cross')
    turn('table')
    goGap(START())
    sfx('livro', { vol: 0.25 })
    void say('table')
    mini.focus({ preventScroll: true })
  }
  const cross = async () => {
    if (crossing) return
    crossing = true
    help.ok()
    drain()
    table.classList.add('is-cross')
    void say('cross')
    const first = (visits[paper] = (visits[paper] ?? 0) + 1) - 1
    const nobody = paper !== 'own' && !!P(paper).none
    sand(2.4)
    cap(x('letters running over wood', 'letras correndo pela madeira'))
    note({ f: 196, to: 220, dur: 2.2, vol: 0.02, type: 'triangle', attack: 0.8 })
    await ink(box(mini), box(msheet), 2700)
    if (nobody) {
      await pause(700)
      sand(1.6, 0.7)
      await ink(box(msheet), box(mini), 1900)
    } else await pause(250)
    if (view !== 'table') return
    if (nobody) {
      lay(true)
      setTool(T.book[L], () => void back())
      turn('hunt')
      focusEnd($('.jn-h'))
      return void say('none')
    }
    if (paper === 'own') {
      const all = sentences(mine.own)
      way = enter(all, L, first)
      rows = plainRows()
      rows.splice(way.at, 0, { k: 'x', t: way.line, p: false, him: 1 })
    } else {
      const es = P(paper).entries
      entry = es[first % es.length]
    }
    await stir()
    void say(paper === 'own' ? 'yours' : 'hunt')
    news.textContent = T.moved[L]
    if (paper === 'pad') ctx.later(3600, () => view === 'hunt' && !got.size && void say('pad'))
  }
  /** Every letter moves at once, so nothing gives away which of them are new. */
  const stir = async () => {
    turn('hunt')
    setTool(T.skip[L], () => void back(), false)
    tool.disabled = true
    sheet.classList.add('is-stir')
    lay(false, true)
    sheet.dataset.h = String(Math.max(body.offsetHeight, body.clientHeight))
    const far = () => ({ x: () => (Math.random() - 0.5) * 70, y: () => (Math.random() - 0.5) * 16, rotation: () => (Math.random() - 0.5) * 24 })
    sand(1.9, 0.9)
    if (reduced) await gsap.to(body, { opacity: 0, duration: 0.4 })
    else await gsap.to(body.querySelectorAll('.jn-w'), { ...far(), opacity: 0.15, duration: 0.75, ease: 'sine.in', stagger: { amount: 0.35, from: 'random' } })
    if (!alive) return never
    if (entry) rows = withHim(entry)
    lay(false, true)
    shrink()
    if (reduced) await gsap.to(body, { opacity: 1, duration: 0.5 })
    else await gsap.from(body.querySelectorAll('.jn-w'), { ...far(), opacity: 0.15, duration: 0.85, ease: 'power2.out', stagger: { amount: 0.4, from: 'random' } })
    if (!alive) return never
    sheet.classList.remove('is-stir')
    tool.disabled = false
    lay(true)
    if (mouse) body.querySelector<HTMLElement>('.jn-s')?.focus({ preventScroll: true })
  }

  // ------------------------------------------------ the hunt
  const pencil = (s: HTMLElement, r: Row) => {
    const bare = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, '').toLowerCase()
    const old = new Set((r.was ?? '').split(' ').map(bare))
    s.replaceChildren()
    r.t.split(' ').forEach((w, i) => {
      if (i) s.append(' ')
      const me = /^\W*Fred/.test(w)
      if (!me && (!r.was || old.has(bare(w)))) return s.append(w)
      const b = document.createElement('b')
      b.className = me ? 'is-name' : ''
      b.textContent = w
      s.append(b)
    })
  }
  let wrong = 0
  const touch = (s: HTMLElement) => {
    if (view !== 'hunt' || sheet.classList.contains('is-stir') || scene === 'night') return
    const r = rows.find((q) => q.k === s.dataset.k)!
    if (!r.him) {
      s.classList.add('is-same')
      note({ f: 180, to: 160, dur: 0.08, vol: 0.03 })
      if (!P2()) void say((['same1', 'same2', 'same3'] as const)[wrong++ % 3])
      if (!got.has('main')) help.miss()
      return
    }
    if (got.has(r.k)) return
    help.ok()
    got.add(r.k)
    s.classList.remove('is-hint')
    s.classList.add('is-him')
    s.setAttribute('aria-pressed', 'true')
    pencil(s, r)
    sfx('caneta', { vol: 0.5 })
    const left = rows.filter((q) => q.him && !got.has(q.k)).length
    if (r.him === 1) {
      got.add('main')
      note({ f: 523, dur: 0.5, vol: 0.03, type: 'triangle' })
      note({ f: 659, dur: 0.7, vol: 0.03, type: 'triangle', at: 0.12 })
      if (paper !== 'own') {
        const list = [...new Set([...getNote<string[]>(FOUND, []), paper])]
        setNote(FOUND, list)
        record('scp-423', list.length)
      }
      setTool(T.book[L], () => void back())
      void say(paper === 'pass' && left ? 'never' : left ? 'more' : 'him')
    } else void say(!got.has('main') ? 'also' : left ? 'more' : 'last')
  }
  /** Nothing to find in a list: she has said so already. */
  const P2 = () => paper !== 'own' && !!P(paper).none
  /** The white between two lines belongs to the nearest one: nobody aims at the ink. */
  const nearest = (x: number, y: number) => {
    let hit: HTMLElement | null = null
    let far = 16
    for (const s of body.querySelectorAll<HTMLElement>('.jn-s[role]'))
      for (const r of s.getClientRects()) {
        const d = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom))
        if (d < far) (far = d), (hit = s)
      }
    return hit
  }
  body.addEventListener('click', (e) => {
    const s = (e.target as HTMLElement).closest<HTMLElement>('.jn-s[role]') ?? nearest(e.clientX, e.clientY)
    if (s) touch(s)
  })
  body.addEventListener('keydown', (e) => {
    const s = (e.target as HTMLElement).closest<HTMLElement>('.jn-s[role]')
    if (s && (e.key === 'Enter' || e.key === ' ')) e.preventDefault(), touch(s)
  })
  tool.addEventListener('click', () => toolDo())

  // ------------------------------------------------ the journal
  let asks: Ask[] = [...ASKS]
  let after: string | null = null
  let answers = 0
  const ghost = (): Ask => (scene === 'hi' ? { q: T.hello, a: FRED.hi } : scene === 'name' ? { q: T.shy, a: FRED.noname } : scene === 'night' ? { q: T.night, a: FRED.come } : asks[0] ?? { q: T.night, a: FRED.still })
  /** Nobody should send a question they cannot read whole: a long one goes above the line. */
  const pen = document.createElement('canvas').getContext('2d')!
  const fitGhost = () => {
    if (!inp.clientWidth) return
    pen.font = getComputedStyle(inp).font
    form.classList.toggle('is-long', pen.measureText(inp.placeholder).width > inp.clientWidth - 8)
    $('.jn-ghost').textContent = inp.placeholder
  }
  const line = () => {
    inp.placeholder = ghost().q[L]
    fitGhost()
    give.hidden = scene !== 'talk'
    form.hidden = scene === 'shut'
    shut.hidden = scene !== 'shut'
    lampOk()
  }
  /** The page is full: the oldest lines are on the leaf before this one. */
  const leaf = () => {
    while (log.scrollHeight > log.clientHeight + 2 && log.firstElementChild?.hasAttribute('data-old')) log.firstElementChild.remove()
    log.scrollTop = log.scrollHeight
  }
  const old = () => [...log.children].forEach((p) => p.setAttribute('data-old', ''))
  const me = (t: string) => {
    old()
    const p = document.createElement('p')
    p.className = 'jn-me'
    p.textContent = t
    log.append(p)
    leaf()
    sfx('caneta', { vol: 0.45 })
  }
  const he = async (t: string) => {
    const p = document.createElement('p')
    p.className = 'jn-he'
    const a = document.createElement('span')
    const b = document.createElement('span')
    b.className = 'jn-wait'
    b.textContent = t
    p.append(a, b)
    log.append(p)
    leaf()
    news.textContent = `Fred: ${t}`
    if (reduced) {
      b.className = ''
      await pause(250 + t.length * 9)
    } else {
      const c = [...t]
      for (let i = 0; i < c.length && !rush; i += 2) {
        a.textContent = c.slice(0, i + 2).join('')
        b.textContent = c.slice(i + 2).join('')
        if (i % 6 === 0) hush({ f: 3400 + Math.random() * 1500, q: 4, dur: 0.03, vol: 0.012 })
        await pause(/[.!?:]/.test(c[i + 1] ?? c[i]) ? 210 : 44)
      }
    }
    rush = false
    p.textContent = t
    await pause(240)
  }
  /** Somebody clicked while he was writing: the line is finished at once. */
  let rush = false
  const drain = () => {
    const mineNow = [...log.querySelectorAll('.jn-he')]
    if (!mineNow.length) return
    mineNow.forEach((p) => p.remove())
    log.classList.add('is-left')
  }
  const talk = async (ls: string[]) => {
    busy = true
    book.classList.add('is-busy')
    lampOk()
    for (const t of ls) await he(t)
    busy = false
    book.classList.remove('is-busy')
    line()
  }
  /** He comes in over the edge of the page. */
  const arrive = async () => {
    busy = true
    book.classList.add('is-busy')
    const b = box($('.jn-page'))
    sand(1.3, 0.8)
    await ink({ x: W - 10, y: b.y + b.h * 0.2, w: 60, h: b.h * 0.5 }, { x: b.x + 20, y: b.y + 30, w: b.w * 0.7, h: b.h * 0.4 }, 1500)
  }
  const back = async () => {
    const e = entry
    const w = way
    const main = rows.find((r) => r.him === 1)
    const all = rows.filter((r) => r.him).every((r) => got.has(r.k))
    const none = P2() ? P(paper).none! : null
    const hitMain = got.has('main')
    turn('book')
    line()
    const said = told.has('drain') || !log.classList.contains('is-left') ? null : once('drain')
    log.classList.remove('is-left')
    if (!said) sayEl.textContent = ''
    await arrive()
    const out: string[] = []
    if (main && !hitMain) out.push(put(FRED.missed[L], { line: main.t.replace(/“/g, '‘').replace(/”/g, '’') }))
    if (none) out.push(...none.back.map((t) => t[L]))
    if (e) out.push(...e.back.map((t) => t[L]), ...(hitMain && e.all && all ? [e.all[L]] : e.some ? [e.some[L]] : []))
    if (w) out.push(...review(sentences(mine.own), w, L))
    const ask = none?.ask ?? e?.ask
    asks = asks.filter((q) => ASKS.includes(q))
    if (ask) asks.unshift(ask)
    const n = Object.keys(visits).length
    after = w ? null : (visits.own || n < 3 ? (n === 2 ? FRED.crowd : FRED.another) : FRED.you)[L]
    if (!ask && after) out.push(after), (after = null)
    old()
    await talk(out)
    if (mouse) inp.focus({ preventScroll: true })
  }
  const send = async () => {
    if (busy) return void ((rush = true), hurry())
    const own = inp.value.trim()
    const q = ghost()
    const same = !own || plain(own) === plain(q.q[L])
    inp.value = ''
    help.ok()
    me(own || q.q[L])
    busy = true
    book.classList.add('is-busy')
    inp.placeholder = ''
    if (scene === 'night') return void coming()
    await pause(650)
    if (own && grave(own)) return void talk([reply(own, L, answers++).t])
    if (scene === 'hi') {
      scene = 'name'
      await talk([(getNote<string[]>(FOUND, []).length ? FRED.known : FRED.hi)[L]])
      void once('under')
    } else if (scene === 'name') {
      mine.name = own ? nameOf(own) : null
      const hi = mine.name ? put((isFred(mine.name) ? FRED.twin : FRED.named)[L], { name: mine.name }) : FRED.noname[L]
      scene = 'talk'
      await talk([hi, FRED.bring[L]])
      void once('give')
    } else if (same) {
      if (asks[0] === q) asks.shift()
      const more = after
      after = null
      await talk([q.a[L], ...(more ? [more] : [])])
    } else {
      const r = reply(own, L, answers++)
      if (r.word) mine.word = r.word
      await talk([r.t])
    }
  }
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    void send()
  })
  $('.jn-page').addEventListener('click', () => busy && ((rush = true), hurry()))

  // ------------------------------------------------ the folder
  const fillTray = () => {
    const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L21 4"/></svg><span class="sr-only">, ${T.was[L]}</span>`
    $('.jn-papers').innerHTML = PAPERS.map((p) => `<li><button type="button" class="is-${p.id}" data-p="${p.id}"><b>${esc(p.title[L])}</b><span aria-hidden="true">${esc(fill(p.lines[0].t[L]))}</span>${visits[p.id] ? tick : ''}</button></li>`).join('')
      + `<li><button type="button" class="is-own" data-p="own"><b>${(mine.own ? T.ownT : T.blank)[L]}</b>${visits.own ? tick : ''}</button></li>`
  }
  const openTray = () => {
    if (!Object.keys(visits).length) return read('queue')
    fillTray()
    turn('tray')
    sfx('papel-grande', { vol: 0.3 })
    sayEl.textContent = ''
    focusEnd($('.jn-tray h2'))
  }
  give.addEventListener('click', () => {
    if (busy) return void ((rush = true), hurry())
    openTray()
  })
  tray.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (!b) return
    if (!b.dataset.p) return turn('book'), line()
    if (b.dataset.p === 'own') return write()
    read(b.dataset.p as PaperId)
  })
  // ------------------------------------------------ a sheet of theirs
  const ta = $<HTMLTextAreaElement>('.jn-ta')
  const write = () => {
    open('own')
    body.replaceChildren()
    $('.jn-own').hidden = false
    ta.value = mine.own
    setTool(T.ownGo[L], () => {
      mine.own = ta.value.trim()
      // not one to walk into and joke about
      if (grave(mine.own)) return delete visits.own, turn('book'), line(), old(), (sayEl.textContent = ''), void talk([reply(mine.own, L, 0).t])
      if (!mine.own) return openTray()
      if (!fits(mine.own) || !sentences(mine.own).length) return void say('small'), ta.focus({ preventScroll: true })
      open('own')
      toTable()
    })
    ownTool()
    turn('write')
    sfx('papel', { vol: 0.4 })
    void say('write')
    if (mouse) ta.focus({ preventScroll: true })
  }
  const ownTool = () => (tool.textContent = ta.value.trim() ? T.ownGo[L] : T.ownBack[L])
  ta.addEventListener('input', () => { mine.own = ta.value; ownTool() })

  // ------------------------------------------------ the lamp goes out
  const dusk = async () => {
    if (scene !== 'talk') return
    if (busy) return void ((rush = true), hurry())
    scene = 'night'
    busy = true
    book.classList.add('is-busy')
    root.classList.add('is-dark')
    sfx('botao', { vol: 0.5 })
    hum?.set(0, 0.3)
    evening = loop('noite', 0.1)
    turn('book')
    line()
    inp.placeholder = ''
    fitGhost()
    log.querySelectorAll('.jn-he').forEach((p) => p.remove())
    news.textContent = T.gone[L]
    await say('night')
    if (scene !== 'night') return
    // the last place he would want to leave
    const id: PaperId = visits.pass ? 'pass' : visits.own ? 'own' : visits.moon ? 'moon' : 'queue'
    open(id)
    if (id !== 'own') rows = withHim(P(id).entries[0]).map((r) => ({ ...r, him: 0 as const }))
    const last: Row = { k: 'z', t: id === 'own' ? LATE[L] : P(id).night![L], p: true, him: 1 }
    rows.push(last)
    lay(false)
    sheet.dataset.h = ''
    const s = body.querySelector<HTMLElement>('[data-k="z"]')!
    pencil(s, last)
    s.classList.add('is-him')
    setTool(T.call[L], () => {
      turn('book')
      busy = false
      book.classList.remove('is-busy')
      line()
      void say('call')
      if (mouse) inp.focus({ preventScroll: true })
    })
    turn('hunt')
    s.scrollIntoView({ block: 'nearest' })
    void say('where')
    focusEnd($('.jn-h'))
  }
  lamp.addEventListener('click', () => void dusk())
  const coming = async () => {
    sayEl.textContent = ''
    await pause(500)
    await arrive()
    const bye = mine.name ? put(FRED.bye[L], { name: mine.name }) : FRED.bye0[L]
    await talk([FRED.come[L], bye, ...(mine.word ? [put(FRED.dream[L], { word: mine.word })] : [])])
    scene = 'shut'
    line()
    void say('shut')
    shut.focus({ preventScroll: true })
  }
  shut.addEventListener('click', () => {
    sfx('livro', { vol: 0.5 })
    ear.removeAttribute('aria-disabled')
    again.hidden = true
    endEl.classList.remove('is-calm', 'is-heard')
    turn('end')
    void say('ear')
    ear.focus({ preventScroll: true })
  })
  ear.addEventListener('click', async () => {
    if (endEl.classList.contains('is-heard')) return
    endEl.classList.add('is-heard')
    sayEl.textContent = ''
    evening?.set(0.03, 0.8)
    sand(6, 1.3, true)
    cap(T.sand)
    news.textContent = T.sand[L]
    await pause(6300)
    endEl.classList.add('is-calm')
    cap(T.quiet)
    note({ f: 262, dur: 2.4, vol: 0.025, type: 'triangle', attack: 0.6 })
    await pause(1100)
    ear.setAttribute('aria-disabled', 'true')
    again.hidden = false
    void say('done')
    again.focus({ preventScroll: true })
  })
  again.addEventListener('click', () => {
    root.classList.remove('is-dark')
    sfx('botao', { vol: 0.5 })
    evening?.stop()
    evening = null
    hum?.set(0.08, 0.5)
    scene = 'hi'
    asks = [...ASKS]
    after = null
    log.replaceChildren()
    turn('book')
    line()
    void say('hello')
    if (mouse) inp.focus({ preventScroll: true })
  })

  // ------------------------------------------------ hands
  let grab: { x: number; y: number; px: number; py: number } | null = null
  let dragged = false
  let slid = 0
  mini.addEventListener('pointerdown', (e) => {
    if (e.button) return
    gsap.killTweensOf(auto)
    grab = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }
    dragged = false
    mini.setPointerCapture(e.pointerId)
    mini.classList.add('is-held')
  })
  mini.addEventListener('pointermove', (e) => {
    if (!grab) return
    const dx = e.clientX - grab.x
    const dy = e.clientY - grab.y
    if (Math.hypot(dx, dy) > 5) dragged = true
    if (!dragged) return
    moveTo(grab.px + dx, grab.py + dy)
    if (performance.now() - slid > 110) {
      slid = performance.now()
      hush({ f: 700, to: 520, q: 0.7, dur: 0.14, vol: 0.03 })
    }
  })
  const drop = () => {
    grab = null
    mini.classList.remove('is-held')
  }
  mini.addEventListener('pointerup', drop)
  mini.addEventListener('pointercancel', drop)
  const auto = { d: 0 }
  mini.addEventListener('click', () => {
    if (dragged) return void (dragged = false)
    if (crossing) return
    auto.d = gap
    gsap.to(auto, { d: 0.92, duration: reduced ? 0.01 : 1, ease: 'power1.inOut', onUpdate: () => void (view === 'table' && goGap(auto.d)) })
  })
  mini.addEventListener('keydown', (e) => {
    const d = { ArrowRight: wide ? -1 : 0, ArrowLeft: wide ? 1 : 0, ArrowUp: -1, ArrowDown: 1 }[e.key]
    if (d === undefined) return
    e.preventDefault()
    if (d) goGap(Math.max(0.06, Math.min(START(), gap + d * 0.08)))
  })

  // ------------------------------------------------ when nobody moves
  const help = stuck((n) => {
    if (view === 'book') return void say(scene === 'hi' ? 'hello' : scene === 'night' ? 'call' : scene === 'shut' ? 'shut' : scene === 'talk' ? 'give' : 'under')
    if (view === 'table') return void say('table')
    if (view === 'end') return void say('ear')
    if (view !== 'hunt' || got.has('main') || P2()) return
    if (paper !== 'own' && entry && n % 2 === 0) {
      spoken++
      sayEl.textContent = entry.hint[L]
      const i = P(paper).entries.indexOf(entry)
      void voice(`423.hint-${paper}-${i ? 'b' : 'a'}`)
      return
    }
    // the second time she points at it with the pencil
    body.querySelector(`[data-k="${rows.find((r) => r.him === 1)!.k}"]`)?.classList.add('is-hint')
  }, { after: 22, times: 14, when: () => !busy && (view === 'book' || view === 'table' ? !crossing : view === 'hunt' ? !got.has('main') && scene !== 'night' : view === 'end' && !endEl.classList.contains('is-heard')) })

  let hum: Layer | null = null
  let evening: Layer | null = null
  const ro = new ResizeObserver(size)
  ro.observe(stage)
  turn('book')
  line()
  sayEl.textContent = SAY.hello[L]
  void ctx.entered.then(() => {
    if (!alive) return
    hum = loop('lampada', 0.08)
    if (scene === 'hi' && !log.children.length) void say('hello')
  })
  ctx.onEnd(() => {
    alive = false
    inkId++
    spoken++
    ro.disconnect()
    help.stop()
    hum?.stop()
    evening?.stop()
    gsap.killTweensOf([auto, sayEl, body, ...body.querySelectorAll('.jn-w')])
    root.classList.remove('is-dark')
    delete root.dataset.v
  })
}

/** Three cats on a roof. It stays three, whatever the text says. */
const cats = (alt: string) => {
  const cat = (cx: number, c: string, k = 1) => `<g transform="translate(${cx} 78) scale(${k} 1)"><path d="M-13 0Q-16 -22 -6 -27L-8 -41L-1 -35H6L12 -41L11 -27Q17 -14 15 0z" fill="${c}"/><path d="M14 -3Q30 -4 27 -21" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/></g>`
  return `<svg class="jn-pic" viewBox="0 0 440 104" role="img" aria-label="${alt}" hidden><rect width="440" height="104" fill="#33456f"/><circle cx="352" cy="32" r="21" fill="#f6ecc8"/><path d="M0 104V84L70 76H440V104z" fill="#8f4a35"/><path d="M0 90L70 82H440" stroke="#6d3526" stroke-width="3" fill="none"/>${cat(130, '#f3ede0')}${cat(196, '#d98a3d', -1)}${cat(286, '#8b93a3')}<path d="M400 78V26M386 34h28M390 44h20" stroke="#1d2744" stroke-width="3"/></svg>`
}
const lampSvg = `<svg viewBox="0 0 170 84" aria-hidden="true"><path d="M85 46V8" stroke="#a98545" stroke-width="9" stroke-linecap="round"/><circle cx="85" cy="9" r="8" fill="#c9a25c"/><rect x="6" y="22" width="158" height="50" rx="25" fill="#1d6a4b"/><rect x="16" y="29" width="138" height="15" rx="7.500" fill="#57a883" opacity=".75"/><path d="M128 72v9" stroke="#c9a25c" stroke-width="3"/><circle cx="128" cy="80" r="3.600" fill="#c9a25c"/></svg>`

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '423',
    body: (L) => `<section class="jn" aria-labelledby="jn-t">
      <div class="jn-top"><h1 id="jn-t">SCP-423<small>${T.name[L]}</small></h1><p class="jn-say" role="status"></p></div>
      <p class="jn-news sr-only" role="status"></p>
      <div class="jn-table" role="group" aria-label="${T.desk[L]}" hidden><div class="jn-chalk" aria-hidden="true"></div><div class="jn-tape"></div><div class="jn-msheet" aria-hidden="true"><i></i></div>
        <svg class="jn-watch" viewBox="0 0 64 64" width="60" height="60" aria-hidden="true"><path d="M32 8V2M26 2h12" stroke="#8a6a35" stroke-width="5"/><circle cx="32" cy="35" r="26" fill="#c9a25c"/><circle cx="32" cy="35" r="21" fill="#fdf8ea"/><path d="M32 17v4M32 49v4M14 35h4M46 35h4" stroke="#3b2c1a" stroke-width="2.500"/><path class="jn-hand" d="M32 37V19" stroke="#b5382a" stroke-width="3" stroke-linecap="round"/></svg>
        <button type="button" class="jn-mini"><i></i><b>423</b></button><output class="jn-gap" aria-hidden="true"></output></div>
      <article class="jn-sheet" hidden><div class="jn-paper"><h2 class="jn-h"></h2>${cats(T.cat[L])}<div class="jn-body"></div><div class="jn-own" hidden><label for="jn-ta" class="sr-only">${T.ownL[L]}</label><textarea id="jn-ta" class="jn-ta" maxlength="900" autocomplete="off" spellcheck="false" placeholder="${T.ownP[L]}"></textarea><p>${T.keep[L]}</p></div></div><button type="button" class="jn-tool"></button></article>
      <div class="jn-tray" hidden><h2>${T.tray[L]}</h2><ul class="jn-papers"></ul><button type="button" class="jn-tool is-low">${T.close[L]}</button></div>
      <div class="jn-book" role="group" aria-label="${T.journal[L]}"><div class="jn-left" aria-hidden="true"><p><b>423</b>${T.rules[L].split('|').map((t) => `<span>${t}</span>`).join('')}</p></div>
        <div class="jn-page"><div class="jn-log"></div><form class="jn-form"><label for="jn-in" class="sr-only">${T.line[L]}</label><input id="jn-in" class="jn-in" maxlength="220" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="send"><p class="jn-ghost" aria-hidden="true"></p><button type="submit">${T.send[L]}</button></form></div>
        <button type="button" class="jn-tool jn-give" hidden>${T.give[L]}</button><button type="button" class="jn-tool jn-shut" hidden>${T.shut[L]}</button></div>
      <div class="jn-end" hidden><button type="button" class="jn-ear" aria-label="${T.ear[L]}"><b>423</b><em>${'fredfredfredfred'.split('').map((c, i) => `<i style="--i:${i}">${c}</i>`).join('')}</em><span>${T.ear[L]}</span></button><button type="button" class="jn-tool jn-again" hidden>${T.again[L]}</button></div>
      <button type="button" class="jn-lamp" hidden>${lampSvg}<span>${T.lamp[L]}</span></button>
      <canvas class="jn-ink" aria-hidden="true"></canvas>
    </section>`,
    mount,
    file: {
      about: [
        x('Somebody without a body, who lives in written stories. In any of them he turns up as a minor character called Fred, or something close to it: usually an ordinary man, sometimes a pupil or an animal, if the story asks for it. The other characters never find him odd.', 'Alguém sem corpo, que vive em histórias escritas. Em qualquer uma ele aparece como um personagem secundário chamado Fred, ou quase isso: em geral um homem comum, às vezes um aluno ou um bicho, se a história pedir. Os outros personagens nunca estranham.'),
        x('He goes from one text to another when he wants to, if they are within a metre of each other. It takes up to three minutes, and every page changes at once. If there is more to tell than there is paper, the letters shrink. Drawings stay as they were.', 'Ele passa de um texto para outro quando quer, se estiverem a menos de um metro. Leva até três minutos, e todas as páginas mudam de uma vez. Se há mais para contar do que papel, a letra encolhe. Os desenhos ficam como estavam.'),
        x('It has to be on paper and it has to have somebody in it. A phone book did nothing, a very tight poem had no room, and he cannot get into electronic files. Research notes will do: some came back signed by a guest researcher called Fred.', 'Precisa estar no papel e precisa ter alguém dentro. Uma lista telefônica não deu em nada, um poema apertado demais não tinha espaço, e em arquivo eletrônico ele não entra. Anotação de pesquisa serve: algumas voltaram assinadas por um pesquisador visitante chamado Fred.'),
        x('In a blank journal he answers whatever is written to him, and the answers vanish when he goes elsewhere. He likes stories with many people in the background, where he can watch in peace. He refused to be the hero of a book written for him, and he has changed the course of a story to stop somebody from being hurt.', 'Num caderno em branco, ele responde ao que escrevem para ele, e as respostas somem quando ele vai para outro lugar. Gosta de histórias com muita gente no fundo, onde pode assistir em paz. Recusou ser o herói de um livro escrito para ele, e já mudou o rumo de uma história para impedir que machucassem alguém.'),
      ],
      contain: [
        x('A small room with three bookshelves. At night he stays in a plain journal marked 423. If he is not there on time, he loses his reading.', 'Uma sala pequena com três estantes. À noite ele fica num caderno simples marcado 423. Se não estiver lá na hora, fica sem leitura.'),
        x('Everybody is searched for written material on the way in and on the way out. Paper is checked for him and then burned. Notes about him are taken on a computer.', 'Todo mundo é revistado na entrada e na saída, atrás de material escrito. O papel é conferido, para ver se ele não está ali, e depois queimado. As anotações sobre ele são feitas no computador.'),
      ],
    },
    ours: x('The stories, the researcher and everything Fred says here are SCPVerse creations, and the three minutes were shortened. The file does not settle whether a story keeps him after he leaves; here it goes back to how it was. His answers were written beforehand and chosen by a few words of yours. What you write stays in this tab and is not saved or sent. The phone book, the poem, the book written for him and the story he changed come from “Experiment Log 423 A” by DrEverettMann, SCP Wiki, also under CC BY-SA 3.0.', 'As histórias, a pesquisadora e tudo o que Fred diz aqui são criação do SCPVerse, e os três minutos foram encurtados. A ficha não resolve se uma história continua com ele depois que ele sai; aqui ela volta a ser como era. As respostas dele já estavam escritas e são escolhidas por algumas palavras suas. O que você escreve fica nesta aba e não é guardado nem enviado. A lista telefônica, o poema, o livro escrito para ele e a história que ele mudou vêm do “Experiment Log 423 A”, de DrEverettMann, da SCP Wiki, também sob CC BY-SA 3.0.'),
  })
}
