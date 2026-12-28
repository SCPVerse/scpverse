// The end of SCP-055: the sheet that lay under a torn one, rubbed with the side of a pencil. The words are where the graphite
// did not take, so they are read by what is missing. Whoever wrote them had one job, to remember that it exists; the same
// person finds the sheet today, in blue pen, and works it all out again. What happens next is in the last lines and nowhere
// before them. Nothing here says what SCP-055 is: only the three things the file says it is not.
// All the words are in the page as text too. Nothing is kept in the browser.
import './scp055-end.css'
import type { PageCtx } from '../../ui/scp-page'
import { write, type Stroke } from '../../ui/finger'
import { pieces, say, type Two } from '../prova/pvfim-kit'

const T = {
  h: ['The sheet underneath', 'A folha de baixo'] as Two,
  open: ['At Site-19 there is a closed room with the number SCP-055 on it. Whoever goes in sees what is inside, takes notes and even photographs it. A little later that person can no longer say what it was like.', 'No Site-19 existe uma sala fechada com o número SCP-055. Quem entra vê o que tem lá dentro, anota e até fotografa. Pouco depois, não sabe mais dizer como era.'] as Two,
  key: [['In the pencil', 'No lápis'], ['what was written on a sheet that somebody tore off.', 'o que estava escrito numa folha que arrancaram.']] as Two[],
  key2: [['In blue pen', 'Na caneta azul'], ['the person who found the pad this morning.', 'a pessoa que achou o bloco hoje de manhã.']] as Two[],
  hint: ['Rub the pencil here', 'Passe o lápis aqui'] as Two,
  ours: ['The sheet rubbed with pencil, the person in charge of remembering and what they write are SCPVerse creations too. The rule of the “not”, the room and its orders, the attempt that failed, the idea that nobody brought it and the fright of a few minutes come from the article.', 'A folha riscada de lápis, a pessoa encarregada de lembrar e o que ela escreve também são criação do SCPVerse. A regra do “não”, a sala e as ordens, a tentativa que falhou, a ideia de que ninguém trouxe e o susto de poucos minutos vêm do artigo.'] as Two,
}
/** pen: today, in blue. lead: found in the pencil. rub: the band still to be rubbed. void: where the drawing was. run: the pen, in a hurry. gap: ruled lines with nothing on them. */
type Row = { k: 'pen' | 'lead' | 'rub' | 'run' | 'calm'; t: Two } | { k: 'void'; t: Two } | { k: 'gap' }
const ROWS: Row[] = [
  { k: 'pen', t: ['There is a pad on my desk. The first sheet was torn off, but whoever wrote on it pressed hard. I rubbed a pencil over the one below.', 'Tem um bloco na minha mesa. Arrancaram a primeira folha, mas quem escreveu nela apertou a caneta. Passei o lápis na folha de baixo.'] },
  { k: 'lead', t: ['Number 55. It is not round. It is not invisible.', 'Número 55. Não é redondo. Não é invisível.'] },
  { k: 'lead', t: ['What it is slips out of my head. What it is not stays. That is why I only write down the not.', 'O que ele é escapa da cabeça. O que ele não é fica. Por isso só anoto o não.'] },
  { k: 'pen', t: ['I did the sum. If somebody noted that a thing is not round, there is a thing.', 'Fiz a conta. Se alguém anotou que uma coisa não é redonda, existe uma coisa.'] },
  { k: 'lead', t: ['Concrete room, 5 metres by 5, inside a cage that blocks radio signals. The door closes and locks by itself.', 'Sala de concreto, 5 metros por 5, dentro de uma gaiola que barra sinal de rádio. A porta fecha e tranca sozinha.'] },
  { k: 'lead', t: ['Do not post guards at the door. Whoever works nearby: keep 50 metres away.', 'Não pôr guarda na porta. Quem trabalha perto: ficar a 50 metros.'] },
  { k: 'pen', t: ['A locked room and no guard? The order has no signature and no reason.', 'Sala trancada e sem guarda? A ordem não tem assinatura nem motivo.'] },
  { k: 'void', t: ['There was a drawing here. It is not a circle.', 'Aqui havia um desenho. Não é um círculo.'] },
  { k: 'lead', t: ['Somebody has already tried to destroy it, or to take it to another Site. It did not work. The reason is not on file.', 'Já tentaram destruir, ou levar para outro Sítio. Não deu certo. O motivo não consta.'] },
  { k: 'lead', t: ['There is no record of who brought it. And what if nobody did? What if it was put here to watch us?', 'Não há registro de quem trouxe. E se ninguém trouxe? E se foi posto aqui para vigiar a gente?'] },
  { k: 'lead', t: ['My job is to remember that it exists.', 'Meu trabalho é lembrar que ele existe.'] },
  { k: 'rub', t: ['Do not throw this sheet away.', 'Não jogue esta folha fora.'] },
  { k: 'run', t: ['Site-19 is here. That room is in this building. How many people know? I have to warn somebody now. I am going to call', 'O Site-19 é aqui. Essa sala fica neste prédio. Quanta gente sabe? Preciso avisar alguém agora. Vou ligar para'] },
  { k: 'gap' },
  { k: 'calm', t: ['There is a pad on my desk. It is all scribbled over in pencil. I need to ask for a new one.', 'Tem um bloco na minha mesa. Está todo riscado de lápis. Preciso pedir um novo.'] },
]
const seed = (n: number) => () => ((n = (n * 16807) % 2147483647) - 1) / 2147483646

/** Words into rows no wider than `w`, for letters `h` tall. */
const wrap = (t: string, w: number, h: number) => {
  const per = Math.max(8, Math.floor(w / ((h / 6) * 5.3)))
  const rows: string[] = []
  for (const word of t.normalize('NFC').split(/\s+/)) {
    const last = rows[rows.length - 1]
    if (last !== undefined && last.length + 1 + word.length <= per) rows[rows.length - 1] = `${last} ${word}`
    else rows.push(word)
  }
  return rows
}
const trace = (st: Stroke[]) => st.map((s) => `M${s.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join('L')}`).join('')

/** One stroke of the side of a pencil: soft edges, and the tooth of the paper showing through. */
function side(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, w: number, r: () => number) {
  const n = Math.max(6, Math.round(w * 1.1))
  const l = Math.hypot(x1 - x0, y1 - y0) || 1
  const nx = -(y1 - y0) / l
  const ny = (x1 - x0) / l
  g.lineCap = 'butt'
  for (let i = 0; i < n; i++) {
    const o = (i / (n - 1) - 0.5) * w
    const soft = 1 - Math.pow(Math.abs(o) / (w / 2), 3) * 0.7
    const a = r() * 10
    const b = r() * 10
    g.strokeStyle = r() < 0.5 ? '#34363d' : '#43464e'
    g.globalAlpha = (0.34 + r() * 0.3) * soft
    g.lineWidth = 0.9 + r() * 1.3
    g.beginPath()
    g.moveTo(x0 + nx * o - ((x1 - x0) / l) * a, y0 + ny * o)
    g.lineTo(x1 + nx * o + ((x1 - x0) / l) * b, y1 + ny * o)
    g.stroke()
  }
  g.globalAlpha = 1
}
/** A band of it, back and forth, with ragged ends. `keep` leaves out what lies between two heights. */
function shade(g: CanvasRenderingContext2D, w: number, y0: number, y1: number, r: () => number) {
  const step = 9
  for (let y = y0 + 4; y < y1 - 2; y += step) for (let k = 0; k < 2; k++) side(g, 3 + r() * 13, y + r() * 4 + 3, w - 3 - r() * 13, y + r() * 4 - 3, 15, r)
}
/** The grain, where the pencil never reaches the bottom of the paper. */
function grain(g: CanvasRenderingContext2D, w: number, h: number, r: () => number) {
  g.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < (w * h) / 34; i++) {
    g.globalAlpha = 0.12 + r() * 0.34
    g.fillRect(r() * w, r() * h, 0.7 + r() * 1.3, 0.6 + r())
  }
  g.globalAlpha = 1
  g.globalCompositeOperation = 'source-over'
}
const canvas = (w: number, h: number, d: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement('canvas')
  c.width = Math.round(w * d)
  c.height = Math.round(h * d)
  const g = c.getContext('2d')!
  g.scale(d, d)
  return [c, g]
}

export function under({ root, L, reduced, onEnd }: PageCtx) {
  const { old, bar, credit, ours, links } = pieces(root)
  const el = document.createElement('section')
  el.className = 'gr'
  el.setAttribute('aria-labelledby', 'gr-h')
  const two = ([a, b]: Two[]) => `<p><b>${say(a, L)}</b> ${say(b, L)}</p>`
  el.innerHTML = `<header><h2 id="gr-h">${say(T.h, L)}</h2><p class="gr-open">${say(T.open, L)}</p><div class="gr-key"><div class="is-lead">${two(T.key)}</div><div class="is-pen">${two(T.key2)}</div></div></header>
    <div class="gr-pad"><div class="gr-in">${ROWS.map((q, i) => `<div class="gr-r is-${q.k}" data-i="${i}">${'t' in q ? `<p class="sr-only">${say(q.t, L)}</p>` : ''}</div>`).join('')}</div></div>
    <div class="gr-bar"></div><footer></footer>`
  el.querySelector('.gr-bar')!.append(bar)
  const mine = document.createElement('p')
  mine.textContent = say(T.ours, L)
  el.querySelector('footer')!.append(credit, ours, mine, ...links)
  old.replaceWith(el)

  const box = el.querySelector<HTMLElement>('.gr-in')!
  /** What the visitor has rubbed, in parts of the width, so that a new width does not lose it. */
  const rubbed: [number, number, number, number][] = []
  let wide = 0
  let end = () => {}
  const build = () => {
    const w = Math.floor(box.clientWidth)
    if (!w || w === wide) return
    wide = w
    end()
    const rule = parseFloat(getComputedStyle(box).lineHeight)
    const d = Math.min(devicePixelRatio || 1, 2)
    const big = w > 520
    for (const e of box.children as HTMLCollectionOf<HTMLElement>) {
      const q = ROWS[Number(e.dataset.i)]
      e.querySelectorAll('canvas, svg, .gr-pc').forEach((n) => n.remove())
      const r = seed(77 + Number(e.dataset.i) * 131)
      if (q.k === 'gap') {
        e.style.height = `${rule * (big ? 11 : 12)}px`
        continue
      }
      const text = say(q.t, L)
      if (q.k === 'lead' || q.k === 'rub') {
        // letters pressed into the paper, two ruled lines each on a wide sheet
        const h = big ? 21 : 17
        const pitch = big ? rule * 1.5 : rule * 1.25
        const pad = rule * 0.62
        const rows = wrap(text, w - (big ? 56 : 34), h)
        const H = Math.ceil((rows.length * pitch + pad * 2) / rule) * rule
        const top = (H - rows.length * pitch) / 2
        const st = rows.flatMap((t, j) => write(t, (big ? 28 : 17) + ((j * 7) % 6), top + j * pitch + (pitch - h) / 2, 1e6, h).strokes)
        const p = new Path2D(trace(st))
        const [c, g] = canvas(w, H, d)
        const [m, s] = canvas(w, H, d)
        c.className = 'gr-cv'
        c.setAttribute('aria-hidden', 'true')
        g.lineCap = g.lineJoin = 'round'
        const line = big ? 3.5 : 3
        const paint = () => {
          g.clearRect(0, 0, w, H)
          if (q.k === 'rub') {
            // the furrow by itself, before any pencil: a shadow in the paper
            g.strokeStyle = '#6a560c'
            g.lineWidth = line - 1.2
            g.stroke(p)
            g.globalCompositeOperation = 'destination-out'
            for (let i = 0; i < 3; i++) g.drawImage(m, 0, 0, w, H)
            g.globalCompositeOperation = 'source-over'
          }
          const [t, k] = canvas(w, H, d)
          k.drawImage(m, 0, 0, w, H)
          k.lineCap = k.lineJoin = 'round'
          k.globalCompositeOperation = 'source-atop'
          k.save()
          k.translate(1, 1.2)
          k.strokeStyle = 'rgb(12 13 18 / 0.75)'
          k.lineWidth = line + 1.6
          k.stroke(p)
          k.restore()
          k.globalCompositeOperation = 'destination-out'
          k.lineWidth = line
          k.stroke(p)
          g.drawImage(t, 0, 0, w, H)
        }
        const all = q.k === 'lead' || reduced
        if (all) {
          shade(s, w, 3, H - 3, r)
          grain(s, w, H, r)
        } else for (const [a, b, x, y] of rubbed) side(s, a * w, b * H, x * w, y * H, 26, r)
        paint()
        e.style.height = `${H + (q.k === 'rub' && !reduced ? rule * 2 : 0)}px`
        e.append(c)
        c.style.height = `${H}px`
        if (q.k === 'rub' && !reduced) end = pencil(e, c, w, H, s, r, paint)
      } else if (q.k === 'void') {
        // somebody drew here, pressing hard: the pencil went all over it, and nothing of it took, from one edge to the other
        const H = rule * (big ? 11 : 10)
        const [c, g] = canvas(w, H, d)
        c.className = 'gr-cv'
        c.setAttribute('aria-hidden', 'true')
        shade(g, w, 3, rule * 1.7, r)
        shade(g, w, H - rule * 3.3, H - rule * 1.6, r)
        grain(g, w, H, r)
        // the edge is only where the graphite thins out: no outline, and so no shape
        g.globalCompositeOperation = 'destination-out'
        for (const [a, b] of [[rule * 0.9, rule * 1.9], [H - rule * 2.5, H - rule * 3.5]]) {
          const f = g.createLinearGradient(0, a, 0, b)
          f.addColorStop(0, 'rgb(0 0 0 / 0)')
          f.addColorStop(1, '#000')
          g.fillStyle = f
          g.fillRect(0, Math.min(a, b), w, Math.abs(b - a))
        }
        e.style.height = `${H + rule * (wrap(text, w - 12, 14).length - 1)}px`
        c.style.height = `${H}px`
        e.append(c, hand(text, w, rule, 14, H - rule * 1.2))
      } else e.append(hand(text, w, rule, big ? 14 : 13.4, 0, q.k === 'run'))
      if (q.k === 'pen' || q.k === 'run' || q.k === 'calm') e.style.height = `${e.querySelector('svg')!.getAttribute('height')}px`
    }
  }
  build()
  const ro = new ResizeObserver(build)
  ro.observe(box)
  onEnd(() => {
    ro.disconnect()
    end()
  })

  /** The pen, on the ruled lines. In a hurry the letters lean, grow and crowd together. */
  function hand(text: string, w: number, rule: number, h: number, y = 0, run = false): SVGSVGElement {
    const rows = wrap(text, run ? (w - 26) * 1.02 : w - 12, h)
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    const H = rows.length * rule
    s.setAttribute('viewBox', `0 0 ${w} ${H}`)
    s.setAttribute('width', String(w))
    s.setAttribute('height', String(H))
    s.setAttribute('aria-hidden', 'true')
    s.style.top = `${y}px`
    s.innerHTML = rows.map((t, j) => {
      const k = run ? j / Math.max(1, rows.length - 1) : 0
      const g = h * (1 + k * 0.22)
      const at = `translate(${4 + ((j * 7) % 5) + k * 8} ${(j * rule + (rule - g) * 0.6).toFixed(1)})`
      return `<path transform="${at}${run ? ` skewX(${(-6 - k * 12).toFixed(1)}) scale(${(0.94 - k * 0.16).toFixed(2)} 1) rotate(${(-0.3 - k * 0.7).toFixed(2)})` : ''}" d="${trace(write(t, 0, 0, 1e6, g).strokes)}"/>`
    }).join('')
    return s
  }

  /** The last band is rubbed by the visitor: the pencil lies under it and goes where the finger goes. */
  function pencil(e: HTMLElement, c: HTMLCanvasElement, w: number, H: number, s: CanvasRenderingContext2D, r: () => number, paint: () => void) {
    const pc = document.createElement('div')
    pc.className = 'gr-pc'
    e.classList.add('is-live')
    pc.setAttribute('aria-hidden', 'true')
    pc.innerHTML = `<svg viewBox="0 0 190 26" width="190" height="26"><path d="M34 3H168V23H34L4 14.500z" fill="#e9b949"/><path d="M34 3H168V9.500H31z" fill="#f6d784"/><path d="M34 3L4 14.500L34 23Q28 19 32 16Q27 12 32 9Q28 6 34 3z" fill="#f2dfbe"/><path d="M13 11L3 14.500L13 17.200z" fill="#34363d"/><path d="M168 3h8v20h-8z" fill="#a9adb3"/><path d="M176 3h6q5 0 5 5v10q0 5-5 5h-6z" fill="#e0675c"/><path d="M34 3H182q5 0 5 5v10q0 5-5 5H34L4 14.500z" fill="none" stroke="#16181b" stroke-width="1.6" stroke-linejoin="round"/></svg><span>${say(T.hint, L)}</span>`
    e.append(pc)
    pc.style.top = `${H + 8}px`
    let last: [number, number] | null = null
    let raf = 0
    const lead = (x: number, y: number) => {
      pc.classList.add('is-held')
      pc.style.transform = `translate(${x.toFixed(1)}px, ${(y - H - 22).toFixed(1)}px) rotate(-14deg)`
    }
    const at = (ev: PointerEvent): [number, number] => {
      const q = c.getBoundingClientRect()
      return [Math.max(0, Math.min(w, ev.clientX - q.left)), Math.max(10, Math.min(H - 10, ev.clientY - q.top))]
    }
    const down = (ev: PointerEvent) => {
      if (ev.button) return
      e.setPointerCapture(ev.pointerId)
      last = at(ev)
      lead(...last)
    }
    const move = (ev: PointerEvent) => {
      if (!last) return
      const n = at(ev)
      if (Math.hypot(n[0] - last[0], n[1] - last[1]) < 3) return
      side(s, ...last, ...n, 26, r)
      if (rubbed.length < 4000) rubbed.push([last[0] / w, last[1] / H, n[0] / w, n[1] / H])
      last = n
      lead(...n)
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(paint)
    }
    const up = () => {
      if (!last) return
      last = null
      pc.style.transform = ''
    }
    const on = { pointerdown: down, pointermove: move, pointerup: up, pointercancel: up }
    for (const [k, f] of Object.entries(on)) e.addEventListener(k, f as EventListener)
    return () => {
      cancelAnimationFrame(raf)
      for (const [k, f] of Object.entries(on)) e.removeEventListener(k, f as EventListener)
    }
  }
}
