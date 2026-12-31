// SCP-1171 (S18, J11, M16): the window fogs over; you write in it with a finger, and someone on the other side
// writes back. In the file Beauremont takes whoever answers for one of his own, and nobody corrects him. He cannot
// see the other room and nobody sees him: through the wiped glass there is only the yard and the Foundation's wall.
// What he feels is read in the writing: pleased, he signs with his odd smiley; crossed, his letters grow and press;
// told he is writing to a human, he turns small, neat and sweet, and boasts about it to the doctor afterwards.
import './style.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { hush } from '../../audio/sound'
import { loop as around, sfx } from '../../audio/samples'
import { loop, read, write, type Pt, type Stroke } from '../../ui/finger'
import type { Lang } from '../../i18n'
import { AGAIN, BRAG, DRAW, ELSE, FIRST, HUMAN_TALK, SAYS, SCRAWL, WORDS } from './lines'
import { ASKS, GOSSIP, L1171, SLIP, START_CHIPS, STREET, TALK, type Ask, type Mark } from './game'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  en: {
    lead: 'The window fogs up on its own. Write on the glass.', lab: 'Type it, and it goes on the glass', ph: 'Type here', send: 'Write', win: 'A fogged window. Write or draw on it with a finger or the mouse.', he: 'Beauremont wrote', me: 'You wrote', log: 'What has been on the glass',
    hold: 'Wait. He is still writing.', busy: 'He is writing… A tap hurries him.', deaf: 'He is not answering. Wipe the glass.', face: 'and drew his little smiling face', hard: 'in big letters, pressed hard into the glass', sweet: 'in small, very neat letters',
    note: 'Note from a colleague, taped to the frame', tell: 'He cannot see you. He thinks you are like him, and the doctor never corrected him. Neither should you: let him talk, do not argue for humans, and mind what you say about your own body.', ideas: 'What came to my mind:', help: 'Just tap one of these. Or write on the glass, with a finger, in short capital words.',
    winT: 'He took you for one of his own', winL: 'The doctor got this far the same way: never agreeing, never arguing. He loves company, so go on writing for as long as you like. Just do not tell him what you are.', winA: 'Wipe the glass and start over',
    loseT: 'Now he is all manners', loseL: 'That is how he treats a human to its face. You can go on writing, he will be charming. When you wipe the glass he will take you for the doctor, and you will hear the other version.', loseA: 'Wipe the glass with your sleeve',
    crossT: 'He took offence', crossL: 'Humans, and anyone who sticks up for humans: he cannot stand either. You were right, and he left the living room. The doctor never argued with him, and that is why he still writes.', crossA: 'Wipe the glass and try to patch it up',
  },
  'pt-BR': {
    lead: 'A janela embaça sozinha. Escreva no vidro.', lab: 'Digite, e vai para o vidro', ph: 'Digite aqui', send: 'Escrever', win: 'Uma janela embaçada. Escreva ou desenhe com o dedo ou o mouse.', he: 'Beauremont escreveu', me: 'Você escreveu', log: 'O que já passou pelo vidro',
    hold: 'Espere. Ele ainda está escrevendo.', busy: 'Ele está escrevendo… Um toque apressa.', deaf: 'Ele não está respondendo. Limpe o vidro.', face: 'e desenhou a carinha dele, sorrindo', hard: 'em letras grandes, apertando o vidro', sweet: 'em letra pequena, muito caprichada',
    note: 'Bilhete de um colega, preso na moldura', tell: 'Ele não vê você. Acha que você é igual a ele, e o doutor nunca corrigiu. Não corrija também: dê corda, não defenda humano e cuidado com o que conta do seu corpo.', ideas: 'O que me veio à cabeça:', help: 'É só tocar em uma destas. Ou escreva no vidro com o dedo, letra de forma, palavra curta.',
    winT: 'Ele acha que você é dos dele', winL: 'O doutor chegou até aqui do mesmo jeito: sem concordar e sem discutir. Ele adora companhia, então escreva o quanto quiser. Só não conte o que você é.', winA: 'Limpar o vidro e começar de novo',
    loseT: 'Agora ele é só educação', loseL: 'É assim que ele trata um humano na frente dele. Pode continuar escrevendo, ele vai ser um encanto. Quando você limpar o vidro, ele vai achar que é o doutor, e aí você escuta a outra versão.', loseA: 'Passar a manga no vidro',
    crossT: 'Ele se ofendeu', crossL: 'Humanos, e quem defende humanos: ele não suporta nenhum dos dois. Você tinha razão, e ele saiu da sala. O doutor nunca discutiu com ele, e é por isso que ele ainda escreve.', crossA: 'Limpar o vidro e tentar fazer as pazes',
  },
}
const HERE = [
  x('Beauremont cannot stand humans, and he thinks you are one of his kind. Talk to him without spoiling that.', 'Beauremont não suporta humanos e acha que você é da espécie dele. Converse sem estragar isso.'),
  x('Tap an answer on the note, type your own, or write on the glass with a finger, in short capital words.', 'Toque em uma resposta do bilhete, digite a sua ou escreva no vidro com o dedo, em letra de forma, palavras curtas.'),
  x('What he says he is like: seven tendrils tall, brown shell, blue eyes, a green glow.', 'Como ele diz que é: sete tentáculos de altura, casca marrom, olhos azuis, brilho verde.'),
  x('Watch his writing. Pleased, he draws a small face. Crossed, the letters grow and press. To a human, he writes small and very politely.', 'Repare na letra. Contente, ele desenha uma carinha. Contrariado, a letra cresce e aperta. Para um humano, ele escreve pequeno e com muita educação.'),
  x('Sticking up for humans twice offends him. Two slips about your body, and even he works it out. You can also just say it.', 'Defender humano duas vezes ofende. Dois descuidos sobre o seu corpo, e até ele percebe. Você também pode simplesmente contar.'),
]
/** How crossed he is, in four steps: letter height, pen width. Never shown as a number. */
const HAND: [number, number][] = [[6, 1.25], [7.2, 1.6], [8.6, 2.1], [10.4, 2.7]]
const NOT = /\b(nao|not)\b/
const plain = (t: string) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim()

/** What the window looks out on: our own back yard at dusk, in the rain, and the tall wall the Foundation built. */
function yard(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const g = c.getContext('2d')!
  const sky = g.createLinearGradient(0, 0, 0, h * 0.5)
  sky.addColorStop(0, '#0a2630')
  sky.addColorStop(1, '#1d4a4c')
  g.fillStyle = sky
  g.fillRect(0, 0, w, h)
  g.filter = `blur(${Math.max(2, w / 420)}px)`
  // a palm next door, over the wall
  g.strokeStyle = g.fillStyle = '#071c1d'
  g.lineCap = 'round'
  g.lineWidth = h * 0.022
  g.beginPath()
  g.moveTo(w * 0.8, h * 0.5)
  g.quadraticCurveTo(w * 0.79, h * 0.3, w * 0.77, h * 0.15)
  g.stroke()
  g.lineWidth = h * 0.016
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.02 + i * 0.12)
    g.beginPath()
    g.moveTo(w * 0.77, h * 0.15)
    g.quadraticCurveTo(w * 0.77 + Math.cos(a) * h * 0.14, h * 0.13 + Math.sin(a) * h * 0.12, w * 0.77 + Math.cos(a) * h * 0.24, h * 0.24 + Math.sin(a) * h * 0.06)
    g.stroke()
  }
  // the wall
  g.fillStyle = '#23423d'
  g.fillRect(0, h * 0.36, w, h * 0.42)
  g.fillStyle = '#15302d'
  g.fillRect(0, h * 0.36, w, h * 0.025)
  g.fillStyle = 'rgb(8 28 27 / 0.55)'
  for (let i = 0; i < 9; i++) g.fillRect(w * (i * 0.125 + 0.03), h * 0.385, w * 0.004, h * 0.395)
  // the lawn, and a rotary clothes line nobody uses
  g.fillStyle = '#0b2a1f'
  g.fillRect(0, h * 0.78, w, h * 0.22)
  g.strokeStyle = '#0a1c1c'
  g.lineWidth = h * 0.012
  g.beginPath()
  g.moveTo(w * 0.52, h * 0.86)
  g.lineTo(w * 0.52, h * 0.5)
  for (const d of [-1, 1]) {
    g.moveTo(w * 0.52, h * 0.56)
    g.lineTo(w * 0.52 + d * h * 0.3, h * 0.49)
  }
  g.stroke()
  g.filter = 'none'
  // the porch light, from this side
  const q = g.createRadialGradient(w * 0.1, h * 0.62, 0, w * 0.1, h * 0.62, w * 0.42)
  q.addColorStop(0, 'rgb(224 138 44 / 0.62)')
  q.addColorStop(1, 'transparent')
  g.fillStyle = q
  g.fillRect(0, 0, w, h)
  return c
}
function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const li = L === 'en' ? 0 : 1
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const cv = $<HTMLCanvasElement>('.u-w canvas')
  const g = cv.getContext('2d')!
  const live = $('.u-r')
  let W = 0
  let H = 0
  let bg = yard(8, 8)
  const fog = document.createElement('canvas')
  const f = fog.getContext('2d')!
  const mist = document.createElement('canvas') // what the fog looks like when nobody touched it
  const haze = document.createElement('canvas') // the same, thicker: the condensation nobody can explain
  let heat = 0 // 0 pleased, 1 puzzled, 2 crossed, 3 fed up
  let sweet = false // he knows, and is being charming about it
  let shut = false
  const mood = () => (sweet ? 0 : heat)
  const thicken = () => {
    const h = haze.getContext('2d')!
    h.globalAlpha = 1
    h.drawImage(mist, 0, 0)
    h.globalAlpha = shut ? 0.86 : [0, 0.24, 0.42, 0.6][mood()]
    h.fillStyle = '#eef6f3'
    h.fillRect(0, 0, W, H)
    if (!shut) return
    // a window closed for good runs with water
    h.globalAlpha = 0.5
    h.strokeStyle = '#c3d6d2'
    h.lineCap = 'round'
    for (let i = 0; i < 26; i++) {
      const px = ((i * 0.618) % 1) * W
      h.lineWidth = W * (0.0015 + (i % 4) * 0.0008)
      h.beginPath()
      h.moveTo(px, ((i * 0.37) % 0.5) * H)
      h.lineTo(px + (i % 3) * 2, (0.5 + ((i * 0.23) % 0.5)) * H)
      h.stroke()
    }
  }
  const size = () => {
    const r = cv.getBoundingClientRect()
    if (!r.width) return
    const k = Math.min(1.5, devicePixelRatio || 1)
    W = cv.width = fog.width = mist.width = haze.width = Math.round(r.width * k)
    H = cv.height = fog.height = mist.height = haze.height = Math.round(r.height * k)
    bg = yard(W, H)
    const m = mist.getContext('2d')!
    const q = m.createLinearGradient(0, 0, 0, H)
    q.addColorStop(0, '#9fb5b4')
    q.addColorStop(0.6, '#b9cbc8')
    q.addColorStop(1, '#8fa8a8')
    m.fillStyle = q
    m.fillRect(0, 0, W, H)
    for (let i = 0; i < (W * H) / 260; i++) {
      const a = Math.random()
      m.fillStyle = a < 0.5 ? `rgb(255 255 255 / ${0.05 + a * 0.2})` : `rgb(20 60 62 / ${0.02 + (a - 0.5) * 0.14})`
      m.beginPath()
      m.arc(Math.random() * W, Math.random() * H, 0.6 + Math.random() ** 3 * 3.4, 0, 7)
      m.fill()
    }
    thicken()
    f.globalAlpha = 0.95
    f.drawImage(haze, 0, 0)
    f.globalAlpha = 1
  }
  size()
  const ro = new ResizeObserver(size)
  ro.observe(cv)
  ctx.onEnd(() => ro.disconnect())
  const u = () => Math.min(W, H * 1.3) / 100
  const wipe = (a: Pt, b: Pt, w: number) => {
    f.globalCompositeOperation = 'destination-out'
    f.strokeStyle = 'rgb(0 0 0 / 0.92)'
    f.lineWidth = w
    f.lineCap = f.lineJoin = 'round'
    f.beginPath()
    f.moveTo(...a)
    f.lineTo(b[0] + 0.01, b[1])
    f.stroke()
    f.globalCompositeOperation = 'source-over'
  }
  const drops: { x: number; y: number; v: number; to: number }[] = []
  const drip = (p: Pt) => {
    if (!reduced && drops.length < 14 && Math.random() < 0.4) drops.push({ x: p[0], y: p[1], v: H * (0.0003 + Math.random() * 0.0011), to: p[1] + H * (0.05 + Math.random() * 0.2) })
  }
  // both hands use the same pen: a queue of strokes, drawn at the speed of a finger
  let pen: { q: Stroke[]; i: number; w: number; his: boolean; face?: number; done: () => void } | null = null
  let heal = 0.0016
  let raf = 0
  let last = performance.now()
  let owed = 0
  const frame = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    // the fog comes back in small sips: thinner ones round off and stain the glass with colour
    // by the clock, so that a slow machine is not left with two lines on top of each other
    owed += heal * (1 + mood() / 3) * 4 * dt * 60
    if (owed >= 0.06) {
      f.globalAlpha = Math.min(1, owed)
      owed = 0
      f.drawImage(haze, 0, 0)
      f.globalAlpha = 1
    }
    if (pen) {
      let go = reduced ? 9e9 : dt * u() * (pen.his ? 210 : 260)
      while (pen && go > 0) {
        const st = pen.q[0]
        if (!st) {
          const d = pen.done
          pen = null
          d()
          break
        }
        const a = st[Math.max(0, pen.i - 1)]
        const b = st[pen.i]
        wipe(a, b, pen.w)
        go -= Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1]))
        if (++pen.i >= st.length) {
          pen.i = 0
          pen.q.shift()
          go -= u() * 3
          if (pen.q.length >= (pen.face ?? 0)) drip(b) // his smiley stays clean
          if (!reduced) hush({ f: pen.his ? 1500 - mood() * 230 : 2100, to: pen.his ? 1100 - mood() * 200 : 2600, q: 7, dur: 0.08, vol: 0.1 + (pen.his ? mood() * 0.026 : 0) })
        }
      }
    }
    for (const d of drops) {
      const y = d.y + d.v * dt * 60
      wipe([d.x, d.y], [d.x, y], u() * 0.7)
      d.y = y
    }
    for (let i = drops.length; i--; ) if (drops[i].y > drops[i].to) drops.splice(i, 1)
    g.drawImage(bg, 0, 0)
    g.globalAlpha = shut ? 1 : 0.95
    g.drawImage(fog, 0, 0)
    g.globalAlpha = 1
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  ctx.onEnd(() => cancelAnimationFrame(raf))

  // ---- the conversation
  const chips = $('.u-q')
  const paper = $('.u-n')
  const words = $('.u-nt')
  const more = $('.u-nh')
  const hint = $('.u-t')
  const lines = L1171[L]
  const used = new Map<string, number>()
  const next = (id: string, a: string[]) => {
    const n = used.get(id) ?? 0
    used.set(id, n + 1)
    return a[n % a.length]
  }
  let wait = 0
  /** He takes his time on purpose: a breath, the writing, a moment to read it. A tap moves him on. */
  let pause: { read: boolean; run: () => void } | null = null
  const soon = (ms: number, then: () => void, read = false) => {
    let ran = false
    const run = () => {
      if (ran) return
      ran = true
      if (pause?.run === run) pause = null
      then()
    }
    pause = { read, run }
    ctx.later(ms, run)
  }
  /** The line being written appears whole; with nothing being written, the reading time ends. */
  let hurried = -Infinity // one tap too many, just after, is not an answer either
  const hurry = () => {
    hurried = performance.now()
    const p = pen
    if (p) {
      pen = null
      p.q.forEach((st) => st.forEach((b, i) => wipe(st[Math.max(0, i - 1)], b, p.w)))
      p.done()
    } else if (pause) {
      if (reduced) f.drawImage(haze, 0, 0)
      pause.run()
    }
    while (pause && !pause.read) pause.run()
  }
  /** His smiley, as the file describes it: an oval, a curved line, two dots under it, one above, two at the left. */
  const smile = (cx: number, cy: number, r: number): Stroke[] => {
    const arc = (n: number, f: (i: number) => Pt): Stroke => Array.from({ length: n + 1 }, (_, i) => f(i / n))
    const dot = ([a, b]: number[]) => arc(6, (k) => [cx + a * r + Math.cos(k * 7) * r * 0.05, cy + b * r + Math.sin(k * 7) * r * 0.05])
    return [
      arc(34, (k) => [cx + Math.cos(k * 6.5 - 1.6) * r * 1.25, cy + Math.sin(k * 6.5 - 1.6) * r]),
      arc(12, (k) => [cx + (k * 1.1 - 0.3) * r, cy + (0.02 + Math.sin(k * Math.PI) * 0.26) * r]),
      ...[[0.05, 0.62], [0.5, 0.6], [0.25, -0.48], [-0.72, -0.26], [-0.74, 0.24]].map(dot),
    ]
  }
  /** Writes one line, as large as his mood. `then` runs once it is on the glass and there was time to read it. */
  const his = (text: string, o: { then?: () => void; start?: () => void; quiet?: boolean } = {}) => {
    clearTimeout(repeat)
    heal = 0.02 // the glass mists over first
    soon(900, () => {
      if (reduced) f.drawImage(haze, 0, 0)
      const m = mood()
      heal = 0.0002 + m * 0.00014 // the more crossed he is, the sooner the fog covers it
      const face = m === 0 && !sweet
      let h = u() * (sweet ? 4.9 : HAND[m][0]) * (W < H ? 1.1 : 1)
      const room_ = H * (face ? 0.56 : 0.76)
      let l = write(text, W * 0.06, H * 0.09, W * 0.88, h)
      while (l.h > room_ && h > u() * 3.6) l = write(text, W * 0.06, H * 0.09, W * 0.88, (h *= 0.94))
      const q = l.strokes
      const words_ = q.length
      if (face) q.push(...smile(W * 0.86, H * 0.09 + l.h + u() * 8, u() * 7))
      pen = { q, i: 0, w: Math.min(u() * (sweet ? 1.05 : HAND[m][1]), h * 0.27), his: true, face: q.length - words_, done: () => {
        ctx.later(9000, () => pen || shut || (heal = mode === 'busy' ? 0.0016 : 0.0005 + m * 0.0003))
        if (o.then) soon(700 + text.length * 28, o.then, true)
      } }
      if (!o.quiet) {
        live.textContent = `${s.he}: ${text} (${sweet ? s.sweet : face ? s.face : m > 1 ? s.hard : ''})`.replace(' ()', '')
        log(1, text)
        if (m > 1) cap(x('a finger squeaks hard on the glass', 'um dedo range com força no vidro'))
      }
      o.start?.()
      // when the fog has eaten the line, he writes it again
      repeat = ctx.later(26000, () => {
        if (pen || cur || mine.length) return
        if (mode === 'ask' || mode === 'hello') his(text, { quiet: true })
        else if (mode === 'after' && !inp.value) gossip()
      })
    })
  }
  let repeat = 0
  const log = (who: 0 | 1, t2: string) => {
    const p = document.createElement('p')
    p.className = who ? 'is-he' : ''
    p.innerHTML = `<b>${who ? s.he : s.me}</b> ${esc(t2)}`
    const box = $('.u-log')
    box.append(p)
    while (box.children.length > 6) box.firstElementChild!.remove()
  }
  const all = (list: string[], then: () => void) => {
    const [a, ...rest] = list
    his(a, { then: () => (rest.length ? all(rest, then) : then()) })
  }

  // ---- hello, his questions, and one of two endings. If he likes you, you can go on writing
  type Mode = 'hello' | 'busy' | 'ask' | 'after' | 'shut'
  let mode: Mode = 'busy'
  let asks: Ask[] = []
  let at = 0
  let good = 0
  let slips = 0 // things only a human would say of itself
  let spats = 0 // times you stood up for humans
  let blurred = false
  /** What he has just brought up, waiting for a neighbour's opinion. */
  let cue: Ask | null = null
  const told = new Set<string>()
  const asked = new Set<string>()
  const show = (n: number) => {
    heat = Math.max(0, Math.min(3, n))
    $('.u-w').dataset.mood = shut ? 'shut' : sweet ? 'sweet' : String(heat)
    thicken()
  }
  let keys = false // the last answer came from the keyboard: keep the focus where the answers are
  const buttons = (a: string[]) => {
    chips.innerHTML = a.map((c) => `<button type="button">${esc(c)}</button>`).join('')
    if (keys && [document.body, paper].includes(document.activeElement as HTMLElement)) chips.querySelector('button')!.focus({ preventScroll: true })
  }
  const shuffle = <V,>(a: V[]) => {
    const o = [...a]
    for (let i = o.length; i-- > 1; ) {
      const k = Math.floor(Math.random() * (i + 1))
      ;[o[i], o[k]] = [o[k], o[i]]
    }
    return o
  }
  /** Three subjects for the note, the ones you have not brought up first. */
  const topics = () => {
    if (sweet) return HUMAN_TALK[li]
    const left = TALK[L].filter((t) => !asked.has(t))
    if (left.length < 3) asked.clear()
    return (left.length < 3 ? TALK[L] : shuffle(left)).slice(0, 3)
  }
  /** Nobody writes: he complains about the street. Each story once, and never to a human's face. */
  const gossip = () => {
    if (sweet) return
    const a = shuffle(GOSSIP[L].filter((o) => !told.has(o.id)))[0]
    if (!a) return
    told.add(a.id)
    his(a.q, { start: () => {
      cue = a
      buttons(shuffle(a.a).map((o) => o.t))
    } })
  }
  const question = () => {
    const a = asks[at]
    blurred = false
    his(a.q, { start: () => {
      buttons(shuffle(a.a).map((o) => o.t))
      mode = 'ask'
    } })
  }
  const tell = () => {
    paper.classList.remove('is-end')
    words.innerHTML = `<p>${s.tell}</p><p class="u-i">${s.ideas}</p>`
  }
  /** The colleague tapes another note over the first one. */
  const tape = (title: string, text: string, label: string) => {
    more.textContent = ''
    paper.classList.add('is-end')
    sfx('papel', { vol: 0.2 })
    words.innerHTML = `<h2>${esc(title)}</h2><p>${esc(text)}</p><button type="button" class="u-a">${esc(label)}</button>`
    words.querySelector('button')!.addEventListener('click', (e) => rub(e))
    focusEnd(paper)
    ctx.later(80, () => paper.scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' }))
  }
  /** A sleeve across the glass, and he looks up again. */
  const rub = (e?: Event) => {
    if (mode === 'busy') return
    mode = 'busy'
    keys = (e as MouseEvent | undefined)?.detail === 0
    if (keys) paper.focus({ preventScroll: true }) // the button is about to go; the answers come back here
    clearTimeout(repeat)
    chips.innerHTML = ''
    if (reduced) return begin()
    heal = 0.0004
    const zig: Stroke = []
    for (let i = 0; i <= 90; i++) zig.push([W * (0.5 + 0.56 * Math.sin(i / 4.8)), H * (0.06 + (i / 90) * 0.9)])
    pen = { q: [zig], i: 0, w: u() * 17, his: false, done: () => soon(700, begin) }
    // a sleeve on wet glass
    for (let i = 0; i < 3; i++) sfx('tecido', { vol: 0.16, at: i * 0.42, pan: i % 2 ? 0.4 : -0.4 })
    hush({ f: 900, to: 1700, q: 1.2, dur: 1.4, vol: 0.05, attack: 0.2 })
    $('.u-w').scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }
  type End = 'kin' | 'human' | 'cross'
  const over = (end: End) => {
    mode = 'busy'
    chips.innerHTML = ''
    sweet = end === 'human'
    show(end === 'cross' ? 3 : 0)
    all(end === 'kin' ? lines.won : end === 'human' ? lines.found : lines.cross, () => {
      record('scp-1171', good)
      setNote('1171.kind', end === 'human' ? 'human' : 'kin')
      if (end !== 'cross') {
        // either way he goes on writing: charmed, or charming
        mode = 'after'
        if (end === 'kin') tape(s.winT, s.winL, s.winA)
        else tape(s.loseT, s.loseL, s.loseA)
        return buttons(topics())
      }
      // he walks off, and the window mists over until there is nothing left to see
      shut = true
      show(3)
      main.querySelector('.u')!.classList.add('is-shut')
      heal = reduced ? 1 : 0.004
      if (reduced) f.drawImage(haze, 0, 0)
      hush({ f: 500, to: 240, q: 0.6, dur: 2.6, vol: 0.12, attack: 0.9 })
      cap(x('water running down the glass', 'água escorrendo no vidro'))
      ctx.later(reduced ? 200 : 3000, () => {
        f.drawImage(haze, 0, 0)
        mode = 'shut'
        tape(s.crossT, s.crossL, s.crossA)
      })
    })
  }
  const step = (then: string) => {
    at++
    mode = 'busy'
    chips.innerHTML = ''
    his(then, { then: () => (slips > 1 ? over('human') : spats > 1 ? over('cross') : at >= asks.length ? over('kin') : question()) })
  }
  /** Which of the three answers this is, or -1. "I do not think it is fair" is not standing up for anybody. */
  const mark = (a: Ask, p: string): number => {
    const exact = a.a.findIndex((o) => plain(o.t) === p)
    if (exact >= 0) return exact
    const not = NOT.test(p)
    if (a.re[2].test(p) && (!not || /nao (tenho|brilh)|do ?n ?t (have|glow)/.test(p))) return 2
    if (a.re[1].test(p) && (!not || /import|matter|nao e tudo|nem todo|not (all|everything)/.test(p))) return 1
    return a.re[0].test(p) ? 0 : -1
  }
  /** What an answer does to him. */
  const weigh = (m: Mark) => {
    if (m === 'human') slips++
    if (m === 'fan') spats++
    show(m === 'ok' ? heat - 1 : m === 'fan' ? 1 + spats : Math.max(1, heat))
  }
  const begin = () => {
    shut = sweet = false
    main.querySelector('.u')!.classList.remove('is-shut')
    more.textContent = ''
    tell()
    // three about the street and two about the body, the ones he has not asked you before first
    const old = getNote<string[]>('1171.asked', [])
    const pick = (street: boolean, n: number) => shuffle(ASKS[L].filter((a) => STREET.includes(a.id) === street)).sort((a, b) => old.indexOf(a.id) - old.indexOf(b.id)).slice(0, n)
    asks = shuffle([...pick(true, 3), ...pick(false, 2)])
    const ids = asks.map((a) => a.id)
    setNote('1171.asked', [...old.filter((i) => !ids.includes(i)), ...ids])
    cue = null
    at = good = 0
    slips = spats = 0
    show(0)
    f.drawImage(haze, 0, 0)
    chips.innerHTML = ''
    mode = 'busy'
    // right after a human, he takes you for the doctor and tells the other version
    const boast = getNote<string>('1171.kind', 'kin') === 'human'
    setNote('1171.kind', 'kin')
    all(boast ? [BRAG[li], lines.test] : [lines.test], question)
    $('.u-w').scrollIntoView({ block: 'nearest', behavior: reduced ? 'instant' : 'smooth' })
  }
  const heard = (p: string) => SAYS.find((a) => a.re.test(p) && !(a.to === 'human' && NOT.test(p)))
  const chat = (q: string) => {
    const hit = heard(plain(q))
    const k = sweet ? 'human' : 'kin'
    if (hit?.to === 'kin') {
      sweet = false
      show(0)
    }
    if (k === 'human' && !hit) return next('nice', lines.nice)
    return hit ? next(hit.id + k, hit[k][li]) : next(`else.${k}`, ELSE[k][li])
  }
  const answer = (q: string) => {
    const p = plain(q)
    // said outright, at any point: he turns polite there and then
    if (!sweet && SLIP.test(p) && !NOT.test(p)) return over('human')
    if (mode === 'hello') {
      mode = 'busy'
      chips.innerHTML = ''
      show(0)
      return his(chat(q), { then: begin })
    }
    if (mode === 'after') {
      const on = cue
      const i = on ? mark(on, p) : -1
      cue = null
      if (on && i >= 0) {
        weigh(on.a[i].m)
        const then = slips > 1 ? 'human' : spats > 1 ? 'cross' : null
        if (then) mode = 'busy'
        return his(on.a[i].say, then ? { then: () => over(then) } : { start: () => buttons(topics()) })
      }
      asked.add(q)
      return his(chat(q), { start: () => buttons(topics()) })
    }
    if (mode !== 'ask') return
    const a = asks[at]
    const i = mark(a, p)
    if (i < 0) {
      help.miss()
      if (blurred) return step(lines.skip)
      blurred = true
      mode = 'busy'
      return his(`${q ? lines.slang : lines.blur} ${a.q}`, { start: () => {
        buttons(shuffle(a.a).map((o) => o.t))
        mode = 'ask'
      } })
    }
    help.ok()
    more.textContent = ''
    if (a.a[i].m === 'ok') good++
    weigh(a.a[i].m)
    step(a.a[i].say)
  }
  /** Its line jumps to the end when you answer a question you have already read. */
  const ready = () => {
    if (mode === 'busy' || mode === 'shut') {
      hint.textContent = mode === 'shut' ? s.deaf : s.hold
      ctx.later(2500, () => (hint.textContent = ''))
      return false
    }
    if (pen?.his) {
      for (const st of pen.q) st.forEach((b, i) => wipe(st[Math.max(0, i - 1)], b, pen!.w))
      pen = null
    }
    return !pen
  }
  let mine: Stroke[] = []
  let rubbed = 0
  const judge = () => {
    const ss = mine
    mine = []
    if (!ss.length || !ready()) return
    // while it asks, the glass only has to tell a handful of words apart
    const list = mode === 'ask' ? [...asks[at].a.map((o) => plain(o.t).toUpperCase().replace(/ /g, '')), 'HUMANO', 'HUMAN'] : WORDS
    const w = read(ss, list)
    if (w) {
      log(0, w)
      const o = mode === 'ask' && asks[at].a.find((v) => plain(v.t).toUpperCase().replace(/ /g, '') === w)
      return answer(o ? o.t : w)
    }
    if (mode === 'ask') return answer('')
    const go = mode === 'hello' ? begin : undefined
    if (go) {
      mode = 'busy'
      chips.innerHTML = ''
    }
    his(loop(ss) ? next('draw', DRAW[li]) : next('scrawl', SCRAWL[li]), { then: go })
  }
  const pos = (e: PointerEvent): Pt => {
    const r = cv.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H]
  }
  let cur: Stroke | null = null
  let sq = 0
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture(e.pointerId)
    clearTimeout(wait)
    cur = [pos(e)]
    if (mode !== 'shut') rubbed = 0
    heal = 0.0009
    wipe(cur[0], cur[0], u() * 2)
  })
  cv.addEventListener('pointermove', (e) => {
    const p = pos(e)
    if (!cur) return
    wipe(cur[cur.length - 1], p, u() * (mode === 'shut' ? 11 : 2))
    rubbed += Math.hypot(p[0] - cur[cur.length - 1][0], p[1] - cur[cur.length - 1][1])
    cur.push(p)
    if (++sq % 9 === 0) hush({ f: 1900 + Math.random() * 500, to: 2500, q: 9, dur: 0.07, vol: 0.07 })
  })
  const up = () => {
    if (!cur) return
    // a tap (no line drawn) while he is writing hurries him, and is not an answer
    const [from] = cur
    if (mode !== 'shut' && (mode === 'busy' || pen || performance.now() - hurried < 1500) && cur.every(([a, b]) => Math.hypot(a - from[0], b - from[1]) < u() * 3)) {
      cur = null
      if (mine.length) wait = window.setTimeout(judge, 1700)
      return mode === 'busy' || pen ? hurry() : void (hurried = performance.now())
    }
    drip(cur[cur.length - 1])
    mine.push(cur)
    cur = null
    clearTimeout(wait)
    // rubbing the shut window dry works as well as the button
    if (mode === 'shut') {
      mine = []
      return void (rubbed > W * 1.5 && rub())
    }
    wait = window.setTimeout(judge, 1700)
  }
  cv.addEventListener('pointerup', up)
  cv.addEventListener('pointercancel', up)
  ctx.onEnd(() => clearTimeout(wait))
  const inp = $<HTMLInputElement>('.u-f input')
  const put = (raw: string) => {
    const q = raw.trim().slice(0, 40)
    if (!q || !ready()) return false
    log(0, q)
    const h = u() * 5.4
    const o = write(q.toUpperCase(), W * 0.06, 0, W * 0.88, h)
    const y = H * 0.94 - o.h
    const was = mode
    mode = 'busy'
    chips.innerHTML = ''
    pen = { q: o.strokes.map((st) => st.map(([a, b]) => [a, b + y] as Pt)), i: 0, w: u() * 1.6, his: false, done: () => soon(reduced ? 100 : 600, () => {
      mode = was
      answer(q)
    }) }
    return true
  }
  $('.u-f').addEventListener('submit', (e) => {
    e.preventDefault()
    if (put(inp.value)) inp.value = ''
  })
  // the note says he is writing, so a tap on it hurries him too
  paper.addEventListener('click', (e) => {
    if (mode === 'busy' && !(e.target as HTMLElement).closest('button, a')) hurry()
  })
  chips.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    keys = e.detail === 0
    // the answers go away with the one that was pressed; the next ones come back to this same note
    if (put(b.textContent!) && keys) paper.focus({ preventScroll: true })
  })
  // nobody answers, or he could not read it twice: the colleague adds a line
  const help = stuck(() => (more.textContent = s.help), { when: () => (mode === 'ask' || mode === 'hello') && !pen })
  ctx.onEnd(help.stop)
  // rain in the yard, and water that never stops gathering on the glass
  const rain = around('chuva', 0.1)
  const drip2 = around('goteira', 0.05, { rate: 0.8, pan: 0.3 })
  ctx.onEnd(() => (rain.stop(), drip2.stop()))
  const seen = getNote('1171.seen', '')
  setNote('1171.seen', '1')
  tell()
  // he starts out shouting at nobody in particular; the face only comes once somebody answers
  const boast = getNote<string>('1171.kind', 'kin') === 'human'
  show(boast || seen ? 0 : 2)
  void ctx.entered.then(() =>
    ctx.later(reduced ? 100 : 700, () => {
      // last time you were a human: today he takes you for the doctor, and boasts
      const first = boast ? BRAG[li] : seen ? AGAIN[li] : FIRST[li]
      setNote('1171.kind', 'kin')
      his(first, { start: () => {
        buttons(START_CHIPS[L])
        mode = 'hello'
      } })
    }),
  )
}
const body = (L: Lang) => {
  const s = T[L]
  return `<section class="u" aria-labelledby="u-h"><div class="u-h"><h1 id="u-h">SCP-1171</h1><p>${s.lead}</p></div>
    <div class="u-g"><div class="u-w" data-mood="0"><canvas role="img" aria-label="${s.win}"></canvas></div>
      <aside class="u-n" tabindex="-1" aria-label="${s.note}"><div class="u-nt"></div><div class="u-q" data-busy="${s.busy}"></div><p class="u-nh" role="status"></p></aside>
      <form class="u-f"><label><span>${s.lab}</span><input maxlength="40" autocomplete="off" spellcheck="false" placeholder="${s.ph}" /></label><button>${s.send}</button><p class="u-t" role="status"></p></form></div>
    <div class="u-l"><h2>${s.log}</h2><div class="u-log"></div></div><p class="u-r sr-only" role="status"></p></section>`
}
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '1171',
    body,
    mount,
    scene: (c, out) => {
      // a fridge somewhere in the house; the rain is a recording and lives in mount()
      const o = c.createOscillator()
      const h = c.createGain()
      o.frequency.value = 82
      h.gain.value = 0.03
      o.connect(h).connect(out)
      o.start()
      return { nodes: [o] }
    },
    file: {
      about: [
        x('A two-storey house in Queensland, Australia, built in 1958. Some of its windows are always fogged, whatever the weather.', 'Uma casa de dois andares em Queensland, na Austrália, construída em 1958. Algumas janelas estão sempre embaçadas, com qualquer tempo.'),
        x('Something writes in the fog, and reads what is written back. It says its name is Beauremont, that it is not human, and that it lives in another world, in a living room. Humans live there too. It cannot stand them, or anyone who likes them.', 'Alguma coisa escreve no embaçado e lê o que se responde. Diz que se chama Beauremont, que não é humano e que vive em outro mundo, numa sala. Lá também há humanos. Ele não suporta nem eles, nem quem gosta deles.'),
        x('It thinks the doctor who answers is one of its own kind. Nobody has corrected it.', 'Acha que quem responde, o doutor, é da espécie dele. Ninguém desmentiu.'),
        x('It says it looks quite ordinary: blue eyes, a brown shell, a green glow, and a height of seven tendrils.', 'Diz que tem uma aparência bem comum: olhos azuis, casca marrom, brilho verde e sete tentáculos de altura.'),
        x('The last owner thought it was ghosts. The Foundation bought the house and altered his memory.', 'O último dono achava que era fantasma. A Fundação comprou a casa e alterou a memória dele.'),
      ],
      contain: [
        x('The doctor lives in the house and says they are a technical writer. Agents live there as lodgers.', 'O doutor mora na casa e diz que escreve manuais técnicos. Agentes moram lá como inquilinos.'),
        x('A high wall around the back yard, and shutters on every fogged window that faces the street.', 'Um muro alto em volta do quintal e venezianas em toda janela embaçada que dá para a rua.'),
      ],
    },
    ours: x('What Beauremont writes here, his neighbours, the colleague’s note, the view of the yard and the misted-over ending were written by SCPVerse after the interview logs. It is a script: what you write stays in your browser. The prejudice is the character’s, and the joke is on him.', 'O que Beauremont escreve aqui, os vizinhos dele, o bilhete do colega, a vista do quintal e o final com o vidro embaçado são do SCPVerse, a partir dos registros de entrevista. É um roteiro: o que você escreve fica no seu navegador. O preconceito é do personagem, e a piada é ele.'),
  })
}
