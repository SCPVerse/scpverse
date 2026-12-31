// SCP-1730 to read, in five parts: the card model of a Site that this world only planned, and the reader takes it apart. Each
// piece that comes off shows what there was under it in the real one, the one that came from another world: the power station, the
// shed with the antenna, the snow with everything on it. When the last piece is lifted the table is empty, and the cloth has kept
// its colour where the model stood. The parts are looked after by src/ui/parts.ts; the text is in p1.ts to p5.ts.
// Who speaks: the recordings (parts 1, 3 and 4), the letters (part 2), and only in part 5 Dr. Scott, who says "you" in the title.
// Told in one sober sentence each, never as a scene: the child, the tests, the attack on Hadley, the dead. The file leaves open who
// the woman and the bound man are, what the creature is, who switched the machine on the first time and what Hollis saw: so do we.
import './style.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { parts, partSaved } from '../../ui/parts'
import { readPage } from '../../ui/read-page'
import { html, write, x, type Bit } from './kit'
import { at, lamp, room, type Eye, type Piece } from './model'
import { one } from './p1'
import { two } from './p2'
import { three } from './p3'
import { four } from './p4'
import { five, pair } from './p5'

const T = {
  h: [x('The', 'O Sítio-13'), x('Site-13', 'que vocês'), x('you never built', 'não construíram')],
  card: x('On paper, over here, this building was cancelled before it existed. Still it turned up in Texas, in ruins, out of another world. Hardly anybody who went in came out.', 'Nos papéis daqui, este prédio foi cancelado antes de existir. Mesmo assim apareceu no Texas, em ruínas, vindo de outro mundo. Quase ninguém que entrou saiu.'),
  on: x('Go on from:', 'Continuar em:'),
  nav: x('The story has five parts, one for each piece of the model.', 'A história tem cinco partes, uma para cada peça da maquete.'),
  part: x('Part', 'Parte'),
  go: x('Open this file', 'Abrir esta ficha'),
  cls: x('How the file classes it now', 'Como a ficha o classifica agora'),
  model: x('White card model of a Site in the snow. The pieces already lifted are missing from it.', 'Maquete de papelão branco de um Sítio na neve. Faltam nela as peças que já foram levantadas.'),
}
/** Each part: its name, the line for whoever comes back another day, its story, and the words on the piece to lift at the end. */
const PARTS: { title: Text; back: Text; story: Bit[]; lift?: Text }[] = [
  { title: x('The front door', 'A porta da frente'), back: x('A building from another world turned up in Texas. Three groups went in by the front door.', 'Um prédio de outro mundo apareceu no Texas. Três grupos entraram pela porta da frente.'), story: one, lift: x('Lift the power station', 'Levantar a usina') },
  { title: x('The power station', 'A usina'), back: x('The power station of the lost building was still running. In it, and on the computer the robot found, were the papers of the people who had worked there.', 'A usina do prédio perdido continuava ligada. Nela, e no computador que o robô achou, estavam os papéis de quem trabalhou lá.'), story: two, lift: x('Lift the antenna', 'Levantar a antena') },
  { title: x('The antenna', 'A antena'), back: x('Scott’s message went on playing until somebody came for him. Five people went in first.', 'O rádio de Scott tocou até alguém ir atrás dele. Cinco pessoas entraram primeiro.'), story: three, lift: x('Lift the snow', 'Levantar a neve') },
  { title: x('Under the snow', 'Debaixo da neve'), back: x('The teams had found the survivors. Now there were dozens of people at the bottom of the building, and something enormous was after them.', 'As equipes acharam os sobreviventes. Agora eram dezenas de pessoas no fundo do prédio, e uma coisa enorme atrás delas.'), story: four, lift: x('Take the model off the table', 'Tirar a maquete da mesa') },
  { title: x('The empty place', 'O lugar vazio'), back: x('The building was gone, and it had left a crater. The people who got out told what they knew.', 'O prédio sumiu e deixou uma cratera. Quem saiu de lá contou o que sabia.'), story: five },
]
const small = () => innerWidth <= 640
type V3 = [number, number, number]
/** The model as each part finds it, and the piece that comes off at the end of it. */
const STATE: Eye['of'][] = ['site', 'site2', 'site3', 'tray', 'tray']
const PIECE: Piece[] = ['plant', 'shed', 'site3', 'tray']
/** The views of the model. The page is laid out from these numbers, so the strings always meet the card. */
const far = (w: number): Pick<Eye, 'yaw' | 'pitch' | 'at' | 'scale'> => ({ yaw: -32, pitch: 24, at: [0, 0.2, 1.1], scale: small() ? w / 19.4 : Math.min(w / 20.5, 84) })
const LIFT: ((w: number) => Pick<Eye, 'yaw' | 'pitch' | 'at' | 'scale'>)[] = [
  (w) => ({ yaw: -32, pitch: 21, at: small() ? [-3.9, 1, -1.5] : [-1.2, 1.35, 0], scale: small() ? w / 7 : Math.min(w / 14, 122) }),
  (w) => ({ yaw: -32, pitch: 21, at: small() ? [4.2, 1, -1.6] : [1.6, 1.35, -0.2], scale: small() ? w / 7 : Math.min(w / 14, 122) }),
  far, far,
]
function eyeOf(c: HTMLElement, n: number): Eye {
  const w = c.clientWidth, [kind, i] = [c.dataset.eye!.replace(/\d$/, ''), Number(/\d$/.exec(c.dataset.eye!)?.[0] ?? 0)]
  if (kind === 'hero') {
    const k = n > 1 ? 0.74 : 1
    return { of: STATE[n - 1], yaw: 0.2, pitch: small() ? 44 : 34, at: small() ? [0.1, 0, 0.7] : [0, 0, 0.2], scale: small() ? w / (n > 1 ? 15.6 : 8.4) : Math.min(w / 16.4, 104) * k, ground: -0.4, sun: n }
  }
  if (kind === 'base') return { of: STATE[i], ...LIFT[i - 1](w), ground: -0.4, sun: n }
  if (kind === 'lift') return { of: PIECE[i - 1], ...LIFT[i - 1](w), ground: i < 3 ? 0 : -0.4, sun: n }
  if (kind === 'legs') return { of: 'legs', yaw: -14, pitch: 14, at: [0.3, 0.8, 0], scale: w / 7.6, ground: 0, sun: 2 }
  if (kind === 'machine') return { of: 'machine', yaw: -24, pitch: 26, at: [0.2, 0.95, 0.5], scale: w / 7, ground: 0, sun: 3 }
  const THUMB: [Eye['of'], V3, number, number][] = [['door', [0, 1, -1], 5, 0], ['plant', [-4.6, 1.1, -2], 5.4, 0], ['shed', [4.8, 1, -2.4], 4.9, 0], ['site3', [0, 0.2, 1.1], 19.5, -0.4]]
  const [of, q, span, ground] = THUMB[i - 1]
  return { of, yaw: -32, pitch: 26, at: q, scale: w / span, ground, sun: 1 }
}

export const view = () => readPage({
  id: '1730',
  name: x('What Happened to Site-13?', 'O que Aconteceu com o Sítio-13?'),
  hook: x('A building from another world, found in ruins in Texas. The story in five parts, told on the model of a Site that this world never built.', 'Um prédio de outro mundo, achado em ruínas no Texas. A história em cinco partes, contada em cima da maquete de um Sítio que este mundo nunca construiu.'),
  author: 'djkaktus',
  acs: {
    contain: 'neutralized', clear: 3, origin: 'ours',
    why: {
      disrupt: x('It came up in a park in the middle of the desert and did not spread.', 'Surgiu num parque no meio do deserto e não se espalhou.'),
      risk: x('Most of those who went in died or were lost inside.', 'A maioria de quem entrou morreu ou se perdeu lá dentro.'),
    },
  },
  ours: x('The model, the tags, the string, the card machine and the look of the buildings and of the creatures are SCPVerse creations. The lines people say are reworded and shortened from the file. The most violent scenes became one sentence each.', 'A maquete, as etiquetas, os barbantes, a máquina de papelão e o desenho dos prédios e das criaturas são criação do SCPVerse. As falas são traduzidas e encurtadas da ficha. As cenas mais violentas viraram uma frase cada.'),
  // they tell how it ends: on the screen only in the last part (style.css, data-end)
  late: ['bar', 'left', 'next'],
  left: [
    x('A note from a team that the file never explains.', 'O bilhete de uma equipe que a ficha não explica de onde veio.'),
    x('The test sheets and daily papers of the Site, with all their violence.', 'As fichas de teste e os papéis do dia a dia do Sítio, com toda a violência.'),
    x('The full transcripts, with the plan of each team, room by room.', 'As transcrições inteiras, com o plano de cada equipe, sala por sala.'),
    x('The research note on the being with many hands, and how its gestures work.', 'A nota de pesquisa sobre o ser de muitas mãos, e como funcionam os gestos dele.'),
  ],
  kin: [
    { id: '993', name: x('Bobble the Clown', 'Bobble, o Palhaço'), why: x('Turns up here on a television.', 'Aparece aqui numa televisão.') },
    { id: '1370', name: x('Pesterbot', 'Pesterbot'), why: x('A robot in this story talks just like it.', 'Um robô daqui fala igualzinho.') },
    { id: '2845', name: x('The Deer', 'O Cervo'), why: x('One of the prisoners here brings it to mind.', 'Um dos presos daqui lembra este.') },
  ],
  next: { id: '2000', name: x('Deus Ex Machina', 'Deus Ex Machina'), why: x('Another great place under the ground, kept for the day when everything has failed.', 'Outro lugar enorme debaixo da terra, guardado para o dia em que tudo tiver falhado.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]), h = (k: Text) => html(k, L)
    const saved = partSaved('1730')
    const end = (i: number) => {
      const q = PARTS[i - 1].lift
      return q ? `<div class="m-next is-${PIECE[i - 1]}">${i < 4 ? `<canvas data-eye="base${i}" aria-hidden="true"></canvas>` : ''}<svg class="m-str" aria-hidden="true"></svg><canvas class="m-piece" data-eye="lift${i}" aria-hidden="true"></canvas>
        <button type="button" class="m-take" data-to-part="${i + 1}"><i class="m-hit" aria-hidden="true"></i><b>${t(q)}</b><span>${t(T.part)} ${i + 1}: ${t(PARTS[i].title)}</span></button></div>` : ''
    }
    return `
    <section class="m-hero"><canvas data-eye="hero" role="img" aria-label="${t(T.model)}"></canvas>
      <h1 class="is-${L === 'en' ? 'en' : 'pt'}">${T.h.map((w) => `<span data-w="${t(w)}">${t(w)}</span>`).join(' ')}</h1></section>
    <div class="m-top"><p class="m-card"><b>SCP-1730</b> ${h(T.card)}</p>
      <a class="m-on" data-to-part="${saved || 1}" hidden>${t(T.on)} <b>${t(PARTS[(saved || 1) - 1].title)}</b></a>
      <nav class="m-nav" aria-label="${t(T.nav)}"><p>${t(T.nav)}</p><ol>${PARTS.map((q, i) => `<li data-n="${i + 1}"><a data-to-part="${i + 1}">${i < 4 ? `<canvas data-eye="thumb${i + 1}" aria-hidden="true"></canvas>` : '<i class="m-bare" aria-hidden="true"></i>'}<span>${t(q.title)}</span></a></li>`).join('')}</ol></nav></div>
    ${PARTS.map((q, i) => `<section class="m-part is-p${i + 1}" data-part="${i + 1}"><div class="m-hole"><p class="m-nth">${t(T.part)} ${i + 1}</p><h2 data-part-h tabindex="-1">${t(q.title)}</h2><p class="m-back">${h(q.back)}</p></div>
      ${i === 0 ? pair(false)(L) : ''}<div class="m-run">${write(q.story, L)}</div>${end(i + 1)}</section>`).join('\n')}
    <div class="m-foot"><div data-end><h2>${t(T.cls)}</h2>${p.bar}${p.left}</div>
      <div class="m-side"><div class="m-last" data-end><svg viewBox="0 0 300 120" aria-hidden="true"><path d="M-10 70C40 20 90 118 140 66S190 10 214 40 196 92 232 84 270 62 300 63"/></svg>${p.next.replace('</a>', `<span class="m-go">${t(T.go)} <i aria-hidden="true">→</i></span></a>`)}</div>
      <div class="m-small"><p>${p.credit}</p><p>${p.ours}</p><p class="m-li">${p.source}${p.licence}</p></div></div></div>`
  },
  mount: ({ root, reduced, onEnd, later }) => {
    const pics = [...root.querySelectorAll<HTMLCanvasElement>('canvas[data-eye]')]
    const hero = pics[0]
    const h1 = root.querySelector<HTMLElement>('h1')!
    const on = root.querySelector<HTMLElement>('.m-on')!
    let now = 1

    const lay = () => {
      // the title stands on the snow at the front of the model; when the model is gone it lies on the cloth
      h1.style.top = now < 5 ? `${hero.offsetTop + hero.clientHeight / 2 + at(eyeOf(hero, now), [0, 0, 6.35])[1]}px` : ''
      const part = root.querySelector<HTMLElement>(`[data-part="${now}"]`)!
      const end = part.querySelector<HTMLElement>('.m-next')
      if (!end) return
      const piece = end.querySelector<HTMLElement>('.m-piece')!, take = end.querySelector<HTMLElement>('.m-take')!, hit = end.querySelector<HTMLElement>('.m-hit')!
      const eye = eyeOf(piece, now), box = end.getBoundingClientRect(), tag = take.getBoundingClientRect()
      const [cx, cy] = [piece.clientWidth / 2, piece.offsetTop + piece.clientHeight / 2]
      const r = room(eye, PIECE[now - 1])
      const [l, t] = [Math.max(0, cx + r.l), Math.max(0, cy + r.t)]
      const [w, h] = [Math.min(end.clientWidth, cx + r.r) - l, cy + r.b - t]
      Object.assign(hit.style, { left: `${l - (tag.left - box.left)}px`, top: `${t - (tag.top - box.top)}px`, width: `${w}px`, height: `${h}px` })
      // the string leaves the text, takes a turn round the piece, and hangs over the edge of the table with the tag
      const run = part.querySelector('.m-run')!.getBoundingClientRect()
      const sx = run.left - box.left + parseFloat(getComputedStyle(root).getPropertyValue('--cx'))
      const knot: V3 = now === 1 ? [-4.6, 1.75, -1.1] : now === 2 ? [5.6, 1.9, -2.5] : [0.5, 0.1, 6.6]
      const [kx, ky] = at(eye, knot), px = cx + kx, py = cy + ky
      const ex = tag.left - box.left + tag.width / 2, ey = tag.top - box.top + 24, lip = piece.offsetTop + piece.clientHeight
      const d = `M${sx} -2C${sx} ${py * 0.55} ${px} ${py * 0.3} ${px} ${py}C${px + (ex - px) * 0.1} ${py + (lip - py) * 0.75} ${ex} ${lip - 70} ${ex} ${lip}L${ex} ${ey}`
      let bare = ''
      if (now === 4) {
        const q = ([[-7.5, -0.4, -4.6], [7.5, -0.4, -4.6], [7.5, -0.4, 6.9], [-7.5, -0.4, 6.9]] as V3[]).map((v) => at(eye, v)).map(([a, b]) => `${cx + a} ${cy + b}`)
        bare = `<path class="m-shade" d="M${q.join('L')}Z"/>`
      }
      end.querySelector('.m-str')!.innerHTML = `${bare}<path class="m-s0" d="${d}"/><path class="m-s1" d="${d}"/><path class="m-s2" d="${d}"/>`
    }

    const sun = lamp()
    if (!sun) root.classList.add('no-gl')
    const done = new Map<HTMLCanvasElement, string>()
    const paint = () => {
      const key = (c: HTMLCanvasElement) => `${c.clientWidth} ${c.dataset.eye!.startsWith('thumb') ? 0 : now}`
      const todo = pics.filter((c) => c.clientWidth && done.get(c) !== key(c))
      if (!todo.length) return
      const off = new Map(todo.map((c) => { const r = c.getBoundingClientRect(); return [c, r.bottom < 0 ? innerHeight - r.bottom : Math.max(0, r.top)] }))
      todo.sort((a, b) => off.get(a)! - off.get(b)!)
      todo.forEach((c) => { if (c === hero || !done.has(c)) c.classList.remove('is-lit') })
      sun?.paint(todo.map((el) => ({ el, eye: eyeOf(el, now), done: () => { done.set(el, key(el)); el.classList.add('is-lit') } })))
    }

    parts({
      root, id: '1730', count: PARTS.length, onEnd,
      shown: (n, by) => {
        now = n
        on.hidden = !(by === 'start' && n === 1 && Number(on.dataset.toPart) > 1)
        root.querySelectorAll<HTMLElement>('.m-nav li').forEach((li) => li.classList.toggle('is-out', Number(li.dataset.n) <= n))
        root.querySelectorAll('.is-up').forEach((c) => c.classList.remove('is-up'))
        lay()
        paint()
      },
      before: (_, b) => {
        if (reduced || !b.matches('.m-take')) return
        // the piece is above the tag, part of it often out of the screen: it comes down, whole, to where the hand is.
        // With the tag at the top of the screen (a phone read to the end) it comes to rest under the tag instead.
        const end = b.parentElement!, piece = end.querySelector<HTMLElement>('.m-piece')!
        const hit = end.querySelector('.m-hit')!.getBoundingClientRect(), box = piece.getBoundingClientRect(), tag = b.getBoundingClientRect()
        const over = tag.top > 220
        const size = Math.min(1.1, innerWidth * 0.9 / hit.width, Math.max(innerHeight * 0.24, over ? tag.top - 70 : 0) / hit.height), half = hit.height * size / 2
        const [cx, cy] = [hit.left + hit.width / 2, hit.top + hit.height / 2]
        piece.style.transformOrigin = `${cx - box.left}px ${cy - box.top}px`
        piece.style.setProperty('--tx', `${innerWidth / 2 - cx}px`)
        piece.style.setProperty('--ty', `${(over ? Math.max(half + 70, tag.top - half) : tag.bottom + half + 8) - cy}px`)
        piece.style.setProperty('--ts', `${size}`)
        end.querySelectorAll('.m-piece, .m-str').forEach((c) => c.classList.add('is-up'))
        return new Promise((go) => { later(850, () => go(0)) })
      },
    })
    void document.fonts.ready.then(() => { if (root.isConnected) lay() })
    let wait = 0
    const size = new ResizeObserver(() => { clearTimeout(wait); wait = window.setTimeout(() => { lay(); paint() }, 200) })
    size.observe(root)
    onEnd(() => { clearTimeout(wait); size.disconnect(); sun?.end() })
  },
  scene: () => {
    const wind = loop('vento', 0.16)
    return { nodes: [], end: () => wind.stop(1) }
  },
})
