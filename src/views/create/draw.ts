// P28: the drawing bench. A sheet of paper, a pen, paint, an eraser and a drawer of shapes in many materials.
// It works with a finger, a mouse or the keyboard, and everything can be undone.
import type { Lang } from '../../i18n'
import { COLORS, MATS, SHAPES } from '../../data/create-lab'
import { sfx } from '../../audio/samples'
import { hush, note } from '../../audio/sound'
import { conjure, drawShape, play, S, shapeAt, sheet, step, thin, type Op } from './ink'

type Tool = 'pen' | 'fill' | 'rub' | 'hand'
const T = {
  en: { h: 'What was inside?', p: 'Photographs of it come out blank. The file needs your drawing.', pen: 'Pen', fill: 'Paint', rub: 'Eraser', hand: 'Move', shapes: 'Shapes', mir: 'Mirror', undo: 'Undo', thin: 'Thin', mid: 'Medium', fat: 'Thick', done: 'Put it on the table', self: 'I cannot draw. Let it show itself', again: 'Let it show itself again', leak: 'The paint ran off the sheet. Close the outline, or paint inside a shape.', none: 'The sheet is still blank. A single line is enough.', sheet: 'Drawing sheet. With the Move tool, arrows move the chosen shape, plus and minus change its size, comma and full stop turn it, Delete removes it.', small: 'Smaller', big: 'Bigger', left: 'Turn', back: 'Send behind', del: 'Remove', mat: 'Material', shape: 'Shape', close: 'Close the drawer', put: 'on the sheet', color: 'Colour', pick: 'Tap a shape on the sheet to move it.' },
  'pt-BR': { h: 'O que havia dentro?', p: 'As fotos saem em branco. A ficha precisa do seu desenho.', pen: 'Caneta', fill: 'Tinta', rub: 'Borracha', hand: 'Mover', shapes: 'Formas', mir: 'Espelho', undo: 'Desfazer', thin: 'Fino', mid: 'Médio', fat: 'Grosso', done: 'Pôr na mesa', self: 'Não sei desenhar. Que ela se mostre', again: 'Que ela se mostre de novo', leak: 'A tinta escorreu para fora da folha. Feche o contorno ou pinte dentro de uma forma.', none: 'A folha ainda está em branco. Um risco já basta.', sheet: 'Folha de desenho. Com a ferramenta Mover, as setas movem a forma escolhida, mais e menos mudam o tamanho, vírgula e ponto giram, Delete remove.', small: 'Menor', big: 'Maior', left: 'Girar', back: 'Pôr atrás', del: 'Tirar', mat: 'Material', shape: 'Forma', close: 'Fechar a gaveta', put: 'na folha', color: 'Cor', pick: 'Toque numa forma da folha para mover.' },
}
const I: Record<string, string> = {
  pen: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4', fill: 'M4 12l8-8 8 8-8 8zM4 12h16M20 15q3 4 0 5q-3-1 0-5', rub: 'M3 16l9-10 8 7-7 8H7zM8 11l8 7', hand: 'M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3',
  shapes: 'M3 3h8v8H3zM17 3l4 8h-8zM7 13a4 4 0 1 0 .1 0M14 14h7v7h-7z', mir: 'M12 2v20M9 6L3 18h6zM15 6l6 12h-6z', undo: 'M8 5L3 10l5 5M3 10h11a6 6 0 0 1 0 11h-4',
}
const icon = (k: string) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${I[k]}"/></svg>`

export interface Bench { stop(): void }
export function bench(host: HTMLElement, L: Lang, from: Op[], o: { change: (ops: Op[]) => void; done: (ops: Op[]) => void }): Bench {
  const s = T[L]
  const li = L === 'en' ? 0 : 1
  let ops: Op[] = from
  const past: Op[][] = []
  let tool: Tool = 'pen'
  let color = 0
  let width = 7
  let mirror = false
  let mat = MATS[Math.floor(Math.random() * MATS.length)].id
  let pick = -1
  host.innerHTML = `<div class="mk-w"><div class="mk-wh"><h2 tabindex="-1">${s.h}</h2><p>${s.p}</p></div>
    <div class="mk-pa"><canvas class="mk-cv" width="600" height="600" tabindex="0" role="img" aria-label="${s.sheet}"></canvas><i class="mk-ax" hidden></i>
      <div class="mk-hd" hidden><button type="button" data-h="small" aria-label="${s.small}">−</button><button type="button" data-h="big" aria-label="${s.big}">+</button><button type="button" data-h="turn" aria-label="${s.left}">↻</button><button type="button" data-h="back">${s.back}</button><button type="button" data-h="del">${s.del}</button></div></div>
    <div class="mk-to">
      <div class="mk-tl" role="group">${(['pen', 'fill', 'rub', 'hand', 'shapes'] as const).map((k) => `<button type="button" data-t="${k}">${icon(k)}<span>${s[k]}</span></button>`).join('')}<button type="button" data-t="mir" aria-pressed="false">${icon('mir')}<span>${s.mir}</span></button><button type="button" data-t="undo">${icon('undo')}<span>${s.undo}</span></button></div>
      <div class="mk-pn"><div class="mk-co" role="group" aria-label="${s.color}">${COLORS.map((c, i) => `<button type="button" data-c="${i}" aria-label="${c.name[li]}" title="${c.name[li]}" style="--c:${c.c}"></button>`).join('')}</div>
      <div class="mk-wi" role="group">${([[3, s.thin], [7, s.mid], [18, s.fat]] as const).map(([w, n]) => `<button type="button" data-w="${w}" aria-label="${n}"><i style="width:${w + 3}px;height:${w + 3}px"></i></button>`).join('')}</div></div>
      <div class="mk-dr" hidden><div class="mk-ma" role="group" aria-label="${s.mat}">${MATS.map((m) => `<button type="button" data-m="${m.id}"><canvas width="44" height="44"></canvas><span>${m.name[li]}</span></button>`).join('')}</div><div class="mk-sh" role="group" aria-label="${s.shape}">${SHAPES.map((h) => `<button type="button" data-s="${h.id}" aria-label="${h.name[li]}" title="${h.name[li]}"><canvas width="104" height="104"></canvas></button>`).join('')}</div></div>
      <p class="mk-ms" role="status"></p>
      <div class="mk-go"><button type="button" class="mk-b" data-done>${s.done}</button><button type="button" class="mk-lk" data-self>${s.self}</button></div>
    </div></div>`
  const q = <E extends HTMLElement>(x: string) => host.querySelector<E>(x)!
  const cv = q<HTMLCanvasElement>('.mk-cv')
  const g = cv.getContext('2d')!
  const k = cv.width / S
  const hd = q('.mk-hd')
  let base = sheet(ops, k)
  const msg = (x: string) => (q('.mk-ms').textContent = x)

  const view = (live?: Op) => {
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.clearRect(0, 0, cv.width, cv.height)
    g.drawImage(base, 0, 0)
    if (live) step(g, live, k)
    const h = ops[pick]
    if (h?.k === 'h' && tool === 'hand') {
      g.save()
      g.setTransform(k, 0, 0, k, 0, 0)
      g.translate(h.x, h.y)
      g.rotate((h.r * Math.PI) / 180)
      const r = h.s * 0.56
      g.strokeStyle = '#2f5fae'
      g.lineWidth = 2.5
      g.setLineDash([8, 6])
      g.strokeRect(-r, -r, r * 2, r * 2)
      g.setLineDash([])
      g.fillStyle = '#2f5fae'
      g.beginPath()
      g.arc(r, r, 13, 0, 7)
      g.fill()
      g.restore()
    }
    hd.hidden = !(h?.k === 'h' && tool === 'hand')
  }
  const redo = () => {
    base = sheet(ops, k)
    view()
  }
  const set = (next: Op[], keep = false) => {
    if (!keep) past.push(ops), past.length > 80 && past.shift()
    ops = next
    redo()
    o.change(ops)
    ;(q('[data-t="undo"]') as HTMLButtonElement).disabled = !past.length
  }
  const paint = () => {
    host.querySelectorAll<HTMLElement>('[data-t]').forEach((b) => {
      const id = b.dataset.t!
      if (id === 'undo') return void ((b as HTMLButtonElement).disabled = !past.length)
      b.setAttribute('aria-pressed', String(id === 'mir' ? mirror : id === 'shapes' ? !q('.mk-dr').hidden : id === tool && q('.mk-dr').hidden))
    })
    host.querySelectorAll<HTMLElement>('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.c) === color)))
    host.querySelectorAll<HTMLElement>('[data-w]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.w) === width)))
    host.querySelectorAll<HTMLElement>('[data-m]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.m === mat)))
    q('.mk-ax').hidden = !mirror
    cv.dataset.tool = tool
    host.querySelectorAll<HTMLElement>('[data-s]').forEach((b) => {
      const c = b.querySelector('canvas')!
      const x = c.getContext('2d')!
      x.setTransform(1, 0, 0, 1, 0, 0)
      x.clearRect(0, 0, 104, 104)
      x.translate(52, 52)
      x.scale(0.9, 0.9)
      drawShape(x, b.dataset.s!, mat)
    })
  }
  host.querySelectorAll<HTMLElement>('[data-m]').forEach((b) => {
    const x = b.querySelector('canvas')!.getContext('2d')!
    x.translate(22, 22)
    x.scale(0.46, 0.46)
    drawShape(x, 'ball', b.dataset.m!)
  })
  const drawer = (on: boolean) => {
    q('.mk-dr').hidden = !on
    q('.mk-pn').hidden = on
    msg('')
    if (on) sfx('gaveta', { vol: 0.3 })
    paint()
  }

  // ---------------------------------------------------------------- the sheet
  const at = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * S, ((e.clientY - r.top) / r.height) * S]
  }
  let live: Op | null = null
  let grab: { how: 'move' | 'size'; x: number; y: number; from: Extract<Op, { k: 'h' }>; flip: number; far: boolean } | null = null
  let scratch = 0
  /** The rest of the drawing, below and above the shape being dragged. */
  const without = () => {
    const c = document.createElement('canvas')
    c.width = c.height = cv.width
    play(c.getContext('2d')!, ops.filter((_, i) => i < pick), k)
    return c
  }
  const down = (e: PointerEvent) => {
    if (live || grab || (e.pointerType === 'mouse' && e.button)) return
    const [x, y] = at(e)
    cv.setPointerCapture(e.pointerId)
    msg('')
    if (tool === 'fill') {
      const hit = shapeAt(ops, x, y)
      const over = ops.slice(hit.i + 1).some((p) => p.k === 's')
      if (hit.i >= 0 && !over) set(ops.map((p, i) => (i === hit.i ? { ...p, c: color } : p)) as Op[])
      else {
        const f: Op = { k: 'f', c: color, x: Math.round(x), y: Math.round(y), ...(mirror && Math.abs(x - S / 2) > 6 ? { m: 1 as const } : {}) }
        const c = sheet(ops, k)
        if (!step(c.getContext('2d')!, f, k)) return msg(s.leak), note({ f: 160, to: 110, dur: 0.16, vol: 0.07 }), undefined
        set([...ops, f])
      }
      sfx('despeja', { vol: 0.22 })
      return
    }
    if (tool === 'hand') {
      const h = ops[pick]
      if (h?.k === 'h') {
        const r = h.s * 0.56
        const a = (h.r * Math.PI) / 180
        const cx = h.x + r * Math.cos(a) - r * Math.sin(a)
        const cy = h.y + r * Math.sin(a) + r * Math.cos(a)
        if (Math.hypot(x - cx, y - cy) < 30) {
          grab = { how: 'size', x, y, from: h, flip: 1, far: false }
          base = without()
          return
        }
      }
      const hit = shapeAt(ops, x, y)
      pick = hit.i
      const p = ops[pick]
      if (p?.k === 'h') {
        grab = { how: 'move', x, y, from: p, flip: hit.mirrored ? -1 : 1, far: false }
      } else msg(ops.some((z) => z.k === 'h') ? s.pick : '')
      return view()
    }
    const m = mirror ? { m: 1 as const } : {}
    live = tool === 'rub' ? { k: 'e', w: width * 2 + 8, p: [x, y], ...m } : { k: 's', c: color, w: width, p: [x, y], ...m }
    view(live)
  }
  const move = (e: PointerEvent) => {
    if (live && (live.k === 's' || live.k === 'e')) {
      for (const c of e.getCoalescedEvents?.() ?? [e]) {
        const [x, y] = at(c)
        live.p.push(x, y)
      }
      if (performance.now() > scratch) {
        scratch = performance.now() + 90
        hush({ f: live.k === 's' ? 3200 : 900, dur: 0.07, vol: 0.022, q: 2 })
      }
      return view(live)
    }
    if (!grab) return
    const [x, y] = at(e)
    if (!grab.far) {
      if (Math.hypot(x - grab.x, y - grab.y) < 4) return
      grab.far = true
      past.push(ops)
      base = without()
    }
    const f = grab.from
    const n = { ...f }
    if (grab.how === 'move') {
      n.x = Math.round(Math.min(S, Math.max(0, f.x + (x - grab.x) * grab.flip)))
      n.y = Math.round(Math.min(S, Math.max(0, f.y + y - grab.y)))
    } else {
      n.s = Math.round(Math.min(460, Math.max(24, (Math.hypot(x - f.x, y - f.y) / 0.56) * Math.SQRT1_2)))
      n.r = Math.round((Math.atan2(y - f.y, x - f.x) * 180) / Math.PI - 45)
      if (Math.abs(n.r % 90) < 5) n.r = Math.round(n.r / 90) * 90
    }
    ops = ops.map((p, i) => (i === pick ? n : p))
    view(n)
  }
  const up = () => {
    if (live && (live.k === 's' || live.k === 'e')) {
      const done = { ...live, p: thin(live.p) } as Op
      live = null
      set([...ops, done])
    } else if (grab) {
      const far = grab.far
      grab = null
      if (far) set(ops, true)
      else redo()
    }
  }
  cv.addEventListener('pointerdown', down)
  cv.addEventListener('pointermove', move)
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', up)

  const tweak = (f: (h: Extract<Op, { k: 'h' }>) => Op) => {
    const h = ops[pick]
    if (h?.k === 'h') set(ops.map((p, i) => (i === pick ? f(h) : p)))
  }
  const act = (a: string) => {
    if (a === 'small') tweak((h) => ({ ...h, s: Math.max(24, Math.round(h.s * 0.86)) }))
    else if (a === 'big') tweak((h) => ({ ...h, s: Math.min(460, Math.round(h.s * 1.16)) }))
    else if (a === 'turn') tweak((h) => ({ ...h, r: (h.r + 15) % 360 }))
    else if (a === 'del' && ops[pick]) {
      const i = pick
      pick = -1
      set(ops.filter((_, j) => j !== i))
      cv.focus({ preventScroll: true })
    } else if (a === 'back' && ops[pick]) {
      const x = ops[pick]
      const rest = ops.filter((p) => p !== x)
      pick = 0
      set([x, ...rest])
    }
  }
  cv.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key]
    if (!(ops[pick]?.k === 'h')) return
    if (d) tweak((h) => ({ ...h, x: h.x + d[0], y: h.y + d[1] }))
    else if (e.key === '+' || e.key === '=') act('big')
    else if (e.key === '-') act('small')
    else if (e.key === '.') act('turn')
    else if (e.key === ',') tweak((h) => ({ ...h, r: (h.r + 345) % 360 }))
    else if (e.key === 'Delete' || e.key === 'Backspace') act('del')
    else return
    e.preventDefault()
  })
  const undo = () => {
    if (!past.length) return
    ops = past.pop()!
    pick = -1
    redo()
    o.change(ops)
    paint()
    sfx('papel', { vol: 0.2 })
  }
  const keys = (e: KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !(e.target as HTMLElement).matches('input,textarea')) {
      e.preventDefault()
      undo()
    }
  }
  window.addEventListener('keydown', keys)
  host.onclick = (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('button')
    if (!b) return
    const d = b.dataset
    if (d.t === 'undo') undo()
    else if (d.t === 'mir') {
      mirror = !mirror
      paint()
    } else if (d.t === 'shapes') drawer(q('.mk-dr').hidden)
    else if (d.t) {
      tool = d.t as Tool
      drawer(false)
      if (tool === 'hand' && !(ops[pick]?.k === 'h')) pick = ops.reduce((a, p, i) => (p.k === 'h' ? i : a), -1)
      msg(tool === 'hand' && pick < 0 ? s.pick : '')
      view()
    } else if (d.c) {
      color = Number(d.c)
      if (tool === 'rub') tool = 'pen'
      if (tool === 'hand') tweak((h) => ({ ...h, c: color }))
      paint()
    } else if (d.w) {
      width = Number(d.w)
      paint()
    } else if (d.m) {
      mat = d.m
      if (tool === 'hand') tweak((h) => ({ ...h, t: mat, c: undefined }) as Op)
      paint()
    } else if (d.s) {
      const own = SHAPES.find((x) => x.id === d.s)!
      const n = ops.filter((p) => p.k === 'h').length
      const part = !!own.one && n > 0
      const x = mirror ? 330 : 240 + (n ? ((n * 53) % 90) - 45 : 0)
      set([...ops, { k: 'h', h: own.id, t: mat, x, y: 240 + (n ? ((n * 37) % 80) - 40 : 0), s: part ? 96 : n ? 140 : 230, r: 0, ...(mirror ? { m: 1 as const } : {}) }])
      pick = ops.length - 1
      tool = 'hand'
      msg(`${own.name[li]} ${s.put}.`)
      sfx('copo', { vol: 0.25 })
      paint()
      view()
      // on a phone the drawer covers the tools: one shape at a time
      if (innerWidth < 761) drawer(false)
    } else if (d.h) act(d.h)
    else if (d.self !== undefined) {
      pick = -1
      set(conjure())
      b.textContent = s.again
      sfx('papel-grande', { vol: 0.35 })
    } else if (d.done !== undefined) {
      const c = base.getContext('2d')!.getImageData(0, 0, base.width, base.height).data
      let ink = 0
      for (let i = 3; i < c.length; i += 16) if (c[i] > 60) ink++
      if (ink < 20) return void msg(s.none)
      o.done(ops)
    }
  }
  paint()
  view()
  return {
    stop() {
      window.removeEventListener('keydown', keys)
      host.onclick = null
    },
  }
}
