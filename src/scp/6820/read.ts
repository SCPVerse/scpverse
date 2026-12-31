// SCP-6820 to read: out of our building in daylight, down the shaft, one floor for each paper of
// file 1, and at the bottom the hall of the machine, in three dimensions, which keeps the mark of everything they tried on it (file 2).
// Then the lift again, with six people in it; what was erased speaks; and there is one more file, for whoever asks.
//   one.ts, two.ts, three.ts   the words      way.ts   the flat drawings      hall.ts   the hall (three)
// Where the reader is decides everything: the gaps between the papers move the hall, both ways, and nothing depends on the clock.
import './style.css'
import still from './hall.jpg'
import { loop, sfx, type Layer } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { ascent, series, up } from './end'
import { same, write, x } from './kit'
import { START, type Hall, type Pose } from './pose'
import { one } from './one'
import { three } from './three'
import { gap, plate, two } from './two'
import { building, car, cloud, hoses } from './way'

/** [word] is a hole: what is written there comes later, and is not theirs. The sentence reads both ways. */
const SHEET: Text[] = [
  x('Project ANTIKILL began in January 1968. It had one purpose: to destroy [me], everywhere and for good.', 'O Projeto ANTIKILL começou em janeiro de 1968. Tinha um único objetivo: acabar [comigo], em todo lugar e para sempre.'),
  x('We set other SCPs against [me], SCP-173 and SCP-096 among them. None of them could finish it.', 'Jogamos outros SCPs contra [mim], o SCP-173 e o SCP-096 entre eles. Nenhum conseguiu terminar o serviço.'),
  x('On 5 August 2021 we switched the machine on, and [I] was gone: from the world, from the past and from every mind.', 'Em 5 de agosto de 2021 ligamos a máquina, e [eu] já não estava em lugar nenhum: nem no mundo, nem no passado, nem na memória.'),
  x('We cannot say what [I] was. The hatred for [me] is still here.', 'Não sabemos dizer o que [eu] era. O ódio por [mim] continua aqui.'),
]
const T = {
  name: x('Termination Attempt', 'Tentativa de Extermínio'),
  lead: x('The Foundation built a machine under its main offices to erase one thing. It worked. They no longer know what the thing was.', 'A Fundação construiu uma máquina embaixo da sede para apagar uma coisa. Deu certo. O que era a coisa, eles já não sabem.'),
  hate: x('They still hate it.', 'Continuam odiando.'),
  from: x('These papers come from a world next to ours. When one world ends and cannot be mended, its files are sent to the others, as a warning.', 'Estes papéis vêm de um mundo vizinho. Quando um mundo acaba e não tem conserto, os arquivos dele são mandados aos outros, como aviso.'),
  sec: x('Site-01, Section A', 'Sítio-01, Seção A'), cls: x('Class: Thaumiel', 'Classe: Thaumiel'),
  sheet: x('A sheet from the file', 'Uma folha do arquivo'), again_: x('The same sheet again', 'A mesma folha de novo'), missing: x('[missing]', '[falta]'),
  mine: x('I remember all of you.', 'Eu me lembro de todos vocês.'),
  on: x('It is still running', 'Ela continua ligada'), onWhy: x('The hall is bigger than the building above it. There is no known way to switch the machine off.', 'O salão é maior que o prédio em cima dele. Não se conhece um jeito de desligar a máquina.'),
  hint: x('Drag the machine to walk round it.', 'Arraste a máquina para andar em volta dela.'), again: x('Read it again.', 'Leia de novo.'),
  cv: x('A round metal machine, as tall as a building, hangs from a disc in a misty hall. Dishes on towers point at it. The left and right arrows walk round it.', 'Uma máquina redonda de metal, da altura de um prédio, pendurada num disco dentro de um salão com névoa. Antenas em torres apontam para ela. As setas para a esquerda e a direita andam em volta dela.'),
  err: x('Error.', 'Erro.'), more: x('There is one more file.', 'Há mais um arquivo.'), open: x('Pull it out', 'Puxar'), extra: x('File 3 of 2', 'Arquivo 3 de 2'),
  over: x('There are no more papers.', 'Não há mais papéis.'), go: x('Where to', 'Para onde'), stop: x('The lift stops at', 'O elevador para em'),
}
/** The buttons of the lift. */
const STOPS: [string, string, Text][] = [
  ['d-1', '−1', x('What was it?', 'O que era?')], ['d-2', '−2', x('6 June 2006', '6 de junho de 2006')], ['d-3', '−3', x('The plan', 'O plano')], ['d-4', '−4', x('One week after', 'Uma semana depois')],
  ['d-hall', '−5', x('The machine', 'A máquina')], ['d-try', '−5', x('Six attempts', 'Seis tentativas')], ['d-lift', '−5', x('The lift, 2022', 'O elevador, 2022')], ['d-last', '−5', x('The last attempt', 'A última tentativa')], ['d-third', '3', x('File 3 of 2', 'Arquivo 3 de 2')],
]

/** The third file stays out while the page is drawn again in the other language. A new visit finds it where it was. */
let pulled = false

const clamp = (k: number) => Math.min(1, Math.max(0, k))
const ramp = (v: number, a: number, b: number) => clamp((v - a) / (b - a))
/** Up from a to b, down from c to d. */
const bump = (v: number, a: number, b: number, c: number, d: number) => ramp(v, a, b) * (1 - ramp(v, c, d))
const mix = (a: number, b: number, k: number) => a + (b - a) * k

export const view = () => readPage({
  id: '6820',
  name: T.name,
  hook: x('They erased a thing from the world and from every memory. The hatred for it is still there.', 'Apagaram uma coisa do mundo e da memória de todos. O ódio por ela continua.'),
  author: 'Placeholder McD, Liryn & syuzhet',
  acs: { clear: 6, contain: 'thaumiel', second: 'apollyon', disrupt: 'amida', risk: 'critical', origin: 'file' },
  ours: x('The way down, the drawings, the hall in three dimensions, the look of each attempt, the eye, the emblem, the sheet that changes, the projection on the wall, the bar that comes off, the paper that is pulled out, the way back up with its answers and the plain names of the parts are SCPVerse creations. The original covers the name of what was erased. The label of the article on the wiki and the hidden file point to SCP-682. The shape of the machine follows the picture by syuzhet. The emblem they show the machine is redrawn by hand after the image of SCP-2140 by Petrograd, which uses the logo by far2 (both CC BY-SA 3.0) and the Necrofonticon typeface by Juan Carlos Porcel; the one the machine welds on uses the same letters. In the talk the doors of the lift open on the bunker; that the eye is seen from there is ours. What the emblem, the pointer, the virus and the other things used in the attempts do comes from their own files. The papers, the talks and the words of the thing are retold in our own words, and shortened, in the order of the original.', 'A descida, os desenhos, o salão em três dimensões, a aparência de cada tentativa, o olho, o emblema, a folha que muda, a projeção na parede, a tarja que sai, o papel que se puxa, a subida com as respostas e os nomes simples das partes são criações do SCPVerse. O original tapa o nome do que foi apagado. A etiqueta do artigo na wiki e o arquivo escondido apontam para o SCP-682. A forma da máquina segue a imagem de syuzhet. O emblema que mostram à máquina foi redesenhado à mão a partir da imagem do SCP-2140, de Petrograd, que usa o logo de far2 (os dois em CC BY-SA 3.0) e a fonte Necrofonticon, de Juan Carlos Porcel; o que a máquina solda usa as mesmas letras. Na conversa, as portas do elevador abrem para o abrigo; que o olho apareça dali é criação nossa. O que fazem o emblema, o apontador, o vírus e as outras coisas usadas nas tentativas vem das fichas deles. Os papéis, as conversas e as palavras da coisa foram recontados com as nossas palavras, e encurtados, na ordem do original.'),
  left: [
    x('Moving pictures of the machine and of the idea, made by syuzhet.', 'Imagens em movimento da máquina e da ideia, feitas por syuzhet.'),
    x('The technical side: how each section works and what the departments are called.', 'A parte técnica: como cada seção funciona e como se chamam os departamentos.'),
    x('The names of the churches, and of the other things used in the attempts.', 'Os nomes das igrejas e das outras coisas usadas nas tentativas.'),
  ],
  kin: [
    { id: '3125', name: x('The Escapee', 'O Fugitivo'), why: x('Readers take it for the spider with five legs.', 'Para os leitores, é a aranha de cinco pernas.') },
    { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('Nobody can keep it in mind.', 'Não há quem consiga guardar na memória.') },
    { id: '2719', name: x('Inside', 'Dentro'), why: x('The pointer.', 'O apontador.') },
    { id: '079', name: x('Old AI', 'A IA Velha'), why: x('The old computer they asked for advice.', 'O computador velho a quem pediram conselho.') },
    { id: '2521', name: same('●●|●●●●●|●●|●'), why: x('It comes for whoever describes it in words.', 'Vem buscar quem o descreve em palavras.') },
    { id: '2140', name: x('Retroconversion', 'Retroconversão'), why: x('The emblem that changes what a person has always been.', 'O emblema que muda o que uma pessoa sempre foi.') },
    { id: '217', name: x('The Clockwork Virus', 'O Vírus Mecânico'), why: x('It turns flesh into clockwork.', 'Transforma carne em engrenagem.') },
  ],
  next: { id: '682', name: x('Hard-to-Destroy Reptile', 'O Réptil Difícil de Destruir'), why: x('In our world, this file still has its name.', 'No nosso mundo, esta ficha ainda tem o nome.') },
  late: ['bar', 'left', 'next'],
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]), opened = pulled
    const holed = (n: 1 | 2) => `
      <article class="d-sheet is-holed" data-sheet="${n}" aria-label="${t(n === 1 ? T.sheet : T.again_)}">
        <svg class="d-paper" aria-hidden="true"><path class="d-back"/><path class="d-cut" fill="none"/></svg>
        <header><b>SCP-6820</b><span>${t(T.sec)}</span><span>${t(T.cls)}</span></header>
        ${SHEET.map((s, i) => `<p data-f="4${i ? '' : ' 9'}">${t(s).replace(/\[([^\]]+)\]/g, `<span class="d-hole"><span class="sr-only" data-was>${t(T.missing)}</span><em aria-hidden="true">$1</em></span>`).replace(/SCP-(?:173|096)/g, '<span class="d-nb">$&</span>')}</p>`).join('')}
        ${n === 2 ? `<p class="d-voice" aria-hidden="true">${t(T.mine)}</p>` : ''}
      </article>`
    return `
    <div class="d-way">
      <div class="d-shaft" aria-hidden="true"></div>
      <div class="d-track" aria-hidden="true"><div class="d-car">${car()}</div></div>
      <section class="d-top">
        <i class="d-sun" aria-hidden="true"></i>${cloud('is-a')}${cloud('is-b')}
        <div class="d-title"><h1>${t(T.name)} <span>SCP-6820</span></h1><p data-f="3 25">${t(T.lead)} <b>${t(T.hate)}</b></p><p class="d-from" data-f="1">${t(T.from)}</p></div>
        <div class="d-house">${building()}</div>
      </section>
      <div class="d-earth"><i class="d-grass" aria-hidden="true"></i>${write(one, L)}<div class="d-deep">${hoses()}</div></div></div>
    </div>
    <div class="d-hall">
      <div class="d-view"><div class="d-frame"><img src="${still}" alt="" hidden><canvas tabindex="0" role="img" aria-label="${t(T.cv)}"></canvas><i class="d-veil"></i></div></div>
      <div class="d-flow">
        ${plate('is-first', () => `<h2 id="d-hall" tabindex="-1">${t(T.on)}</h2><p data-f="6">${t(T.onWhy)}</p><p class="d-hint">${t(T.hint)}</p>`)(L)}
        ${holed(1)}${gap('open', 250)(L)}<p class="d-again">${t(T.again)}</p>${holed(2)}
        ${write(two, L)}
      </div>
    </div>
    <div class="d-after">
      <div class="d-err"${opened ? ' hidden' : ''}><button type="button" class="d-open"><span class="d-msg"><strong>${t(T.err)}</strong> ${t(T.more)}</span> <span class="d-tip"><span>${t(T.extra)}</span> <b>${t(T.open)}</b></span></button></div>
      <section class="d-third"${opened ? '' : ' hidden'}><h2 id="d-third" tabindex="-1">${t(T.extra)}</h2>${write(three, L)}<div class="d-acid"><i aria-hidden="true"><svg viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="M0 20Q50 2 100 20T200 20T300 20T400 20T500 20T600 20T700 20T800 20T900 20T1000 20T1100 20T1200 20V41H0Z"/></svg></i><p data-f="75">${t(T.over)}</p></div></section>
      ${up(L, p.next)}
      <footer class="d-foot">${p.bar}
        ${series('6820', L)}
        <div class="d-cols"><div>${p.left}</div><div><p>${p.credit}</p><p>${t(x('The original borrows part of its text and form from “SCP-682”, by Dr Gears and Epic Phail Spy, under the same licence.', 'O original usa parte do texto e da forma de “SCP-682”, de Dr Gears e Epic Phail Spy, sob a mesma licença.'))}</p><p>${p.ours}</p><p class="d-links">${p.source}${p.licence}</p></div></div>
      </footer>
    </div>
    <nav class="d-panel" aria-label="${t(T.go)}" hidden><button type="button" class="d-now" aria-expanded="false"><span class="sr-only">${t(T.stop)} </span><b></b><i></i></button>
      <ul hidden>${STOPS.map(([id, n, k]) => `<li data-stop="${id}"${id === 'd-third' && !opened ? ' hidden' : ''}><button type="button"><b>${n}</b><span>${t(k)}</span></button></li>`).join('')}</ul></nav>`
  },
  mount: ({ root, reduced, onEnd, entered }) => {
    const $ = <E extends Element = HTMLElement>(s: string) => root.querySelector<E>(s)!
    const all = <E extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<E>(s)]
    const hallEl = $('.d-hall'), flow = $('.d-flow'), frame = $('.d-frame'), cv = $<HTMLCanvasElement>('canvas'), carEl = $('.d-car'), way = $('.d-way')
    const sheets = all('.is-holed'), over = all('.d-flow :is(.d-sheet, .d-plate)'), gaps = all('.d-gap'), soft = all('.d-flow :is(.d-sheet, .d-plate, .d-lost, .d-poem p, .d-again)')
    const cues = all('[data-cue]'), insides = all('.f-in > p'), lines = all('[data-line]'), end = $('.is-end'), third = $('.d-third'), tip = $('.d-tip'), photo = $('.f-photo')
    const talk = all('.d-talk .f-say'), seats = all<SVGElement>('.v-who'), lostc = $('.is-lostc')
    root.classList.toggle('is-still', reduced)

    // ---- the sheets with holes: they go through the paper, and the hall is seen behind them
    const cut = () => sheets.forEach((s) => {
      const W = s.offsetWidth, H = s.offsetHeight, full = s.classList.contains('is-full')
      const r = (n: number) => n.toFixed(1)
      const holes = full ? [] : [...s.querySelectorAll<HTMLElement>('.d-hole')].map((h) => [h.offsetLeft, h.offsetTop - 1, h.offsetWidth, h.offsetHeight + 2])
      const line = holes.map(([l, t, w, h]) => `M${r(l)} ${r(t)}v${r(h)}h${r(w)}v-${r(h)}z`).join('')
      const svg = s.querySelector('.d-paper')!
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
      svg.querySelector('.d-back')!.setAttribute('d', `M0 0H${W - 34}L${W} 34V${H}H0z${line}`)
      svg.querySelector('.d-cut')!.setAttribute('d', holes.map(([l, t, w, h]) => `M${r(l)} ${r(t + h)}V${r(t)}H${r(l + w)}`).join(''))
    })
    const fill = (s: HTMLElement) => {
      if (s.classList.contains('is-full')) return
      s.classList.add('is-full')
      s.querySelectorAll<HTMLElement>('.d-hole').forEach((h, i) => { h.style.setProperty('--i', String(i)); h.querySelector('[data-was]')!.remove(); h.querySelector('em')!.removeAttribute('aria-hidden') })
      s.querySelector('.d-voice')?.removeAttribute('aria-hidden')
      cut()
    }
    cut()
    void document.fonts.ready.then(cut)
    const ro = new ResizeObserver(cut)
    sheets.forEach((s) => ro.observe(s))
    let alive = true
    onEnd(() => { alive = false; ro.disconnect() })

    // ---- where the reader is decides everything
    let hall: Hall | null = null, hum: Layer | null = null, tick: Layer | null = null, raf = 0, before = -1
    const now: Pose = { ...START }, q: Record<string, number> = {}, step = (v: number) => (reduced ? Math.round(v) : v)
    /** For what comes and goes again: in calm mode it stands still in the middle of it, where it can be seen. */
    const pass = (v: number, mid: number) => (reduced ? (v < 0.2 ? 0 : v < 0.8 ? mid : 1) : v)
    const seen = (e: HTMLElement, vh: number) => { const r = e.getBoundingClientRect(); return r.bottom < 0 || r.top > vh ? 0 : ramp(vh - r.top, vh * 0.04, vh * 0.34) * ramp(r.bottom, vh * 0.12, vh * 0.42) }
    /** A sound that goes with a moment: once, going down, when the reader comes to it on foot. */
    const NOISE: [string, number, string, number][] = [['crew', 0.12, 'passo-metal', 0.3], ['crew', 0.3, 'passo-metal', 0.35], ['crew', 0.5, 'passo-metal', 0.35], ['crew', 0.8, 'metal', 0.5], ['limbs', 0.3, 'corrente', 0.45], ['limbs', 0.55, 'impacto', 0.5], ['flip', 0.45, 'metal', 0.4], ['dead', 0.1, 'alavanca', 0.6], ['soil', 0.2, 'explosao', 0.4], ['back', 0.7, 'elevador-porta', 0.5], ['doors', 0.1, 'elevador-sino', 0.35], ['doors', 0.2, 'elevador-porta', 0.5], ['lost', 0.2, 'porta-pesada', 0.4], ['shut', 0.1, 'porta-pesada', 0.3]]
    const was: Record<string, number> = {}
    const look = () => {
      raf = 0
      const vh = innerHeight, y = -hallEl.getBoundingClientRect().top / vh
      // the lift of the drawing grows until it is the lift of the story
      const c = carEl.getBoundingClientRect(), grow = reduced ? (y > 0.3 ? 1 : 0) : ramp(y, 0.02, 0.7), k = 1 - (1 - grow) ** 2
      frame.style.visibility = y <= 0 || grow === 0 ? 'hidden' : 'visible'
      if (grow < 1) {
        const w = innerWidth, cx = c.left + c.width / 2, top = vh / 2 - c.height / 2
        frame.style.clipPath = `inset(${((top + 8) * (1 - k)).toFixed(1)}px ${((w - cx - c.width / 2 + 7) * (1 - k)).toFixed(1)}px ${((vh - top - c.height + 7) * (1 - k)).toFixed(1)}px ${((cx - c.width / 2 + 7) * (1 - k)).toFixed(1)}px)`
      } else frame.style.clipPath = ''
      for (const e of gaps) { const r = e.getBoundingClientRect(); q[e.dataset.gap!] = clamp((vh * 0.55 - r.top) / Math.max(1, r.height - vh * 0.45)) }
      // a line that makes something happen: from when it comes up to where it is read, until it is a third of a screen further
      const slim = innerWidth <= 820 && hall !== null, mark = slim ? 0.86 : 0.7
      for (const e of cues) q[e.dataset.cue!] = clamp((vh * mark - e.getBoundingClientRect().top) / (vh * 0.36))
      let deep = 0
      for (const e of insides) deep += clamp((vh * mark - e.getBoundingClientRect().top) / (vh * 0.07))

      const { open, crew, limbs, flip, dead, gear, soil, back, seven, stab, doors, lost, wakes, shut: gone } = q, cut = doors > 0.86 ? 1 : 0, rage = q.rage * (1 - q.idea), ajar = 0.34 * q.ajar
      // each part of what it says opens the eye a little more, and after the last one it shuts
      const told = lines.length ? lines.reduce((n, e) => n + clamp((vh * 0.86 - e.getBoundingClientRect().top) / (vh * 0.36)), 0) / lines.length : 0, ends = ramp(gone, 0.02, 0.5)
      now.read = step(Math.max(ramp(wakes, 0.1, 0.7), ...over.map((s) => seen(s, vh))))
      now.crew = pass(ramp(crew, 0, 0.74), 0.5); now.seal = step(ramp(crew, 0.76, 0.94)); now.limbs = pass(limbs, 0.6)
      now.flip = step(ramp(flip, 0.12, 0.82)); now.dead = step(bump(dead, 0.08, 0.13, 0.7, 0.76)); now.white = step(ramp(dead, 0.7, 0.92))
      now.gear = step(ramp(gear, 0.04, 0.92)); now.soil = step(ramp(soil, 0.04, 0.55)) - 0.72 * step(ramp(soil, 0.78, 1))
      now.doors = step(ramp(y, 0.75, 1.55)) * (1 - step(ramp(back, 0.66, 0.92))) + mix(step(ajar * 2) / 2, 1, step(ramp(doors, 0.08, 0.3))); now.out = step(ramp(y, 1.3, 2.3)) * (1 - step(ramp(back, 0.2, 0.68))) + cut
      now.car = step(ramp(back, 0.5, 0.94)) * (1 - cut); now.cut = cut; now.leave = step(ramp(doors, 0.06, 0.36)); now.seven = step(ramp(seven, 0.12, 0.78)); now.stab = pass(ramp(stab, 0.16, 0.86), 0.45)
      now.near = Math.max(step(bump(open, 0.02, 0.34, 0.8, 1)), 0.45 * step(bump(flip, 0.02, 0.3, 0.86, 1)), 0.5 * step(q.poke * (1 - q.low)), 0.3 * step(bump(gear, 0.02, 0.3, 0.86, 1)), step(ramp(wakes, 0, 0.5)))
      // in calm mode too: the colour comes with the scroll, never at once
      now.wake = Math.max(bump(open, 0.4, 0.58, 0.8, 0.94), 0.5 * bump(limbs, 0.4, 0.55, 0.8, 0.95), 0.62 * rage, ramp(back, 0, 0.3))
      // until the doors of the lift open there is only a light in there. Then the light has lids, and they open
      const asleep = back > 0.95 ? 0.001 : 0
      // behind the doors it is not quite shut: a line of light says that this is an eye
      now.eye = Math.max(asleep, asleep && doors > 0 ? 0.3 * (1 - ramp(lost, 0.02, 0.4)) : 0, step(ramp(doors, 0.36, 0.6)) * (1 - ramp(lost, 0.02, 0.4)) + (told > 0 ? (0.1 + 0.9 * told) * ramp(told, 0, 0.06) * (1 - ends) : 0))
      now.ring = step(q.ring); now.far = step(Math.max(q.ring * (1 - q.rage), q.old * (1 - ramp(dead, 0.04, 0.4)))); now.acid = step(q.acid * (1 - q.idea)); now.poke = step(q.poke * (1 - q.low)); now.low = step(q.low * (1 - q.up))
      now.dim = step(q.dim * (1 - ramp(crew, 0.84, 1))); now.nest = deep; now.old = step(q.old * (1 - ramp(dead, 0.86, 1))); now.fail = step(q.fail)
      now.feed = q.feed + q.cover + q.gone; now.halt = step(ramp(stab, 0.6, 0.9)); now.last = lines.length ? clamp((vh * 0.75 - lines[lines.length - 1].getBoundingClientRect().top) / (vh * 0.3)) * (1 - ends) : 0
      // on a narrow screen what is being read stays under the machine
      const above = sheets[1].getBoundingClientRect().bottom, edge = slim ? 0.42 * vh * ramp(-above, 0, vh * 0.3) : 0
      now.high = edge > 0 ? 1 : 0
      flow.style.clipPath = edge > 0 ? `inset(${(edge - flow.getBoundingClientRect().top).toFixed(1)}px 0 0 0)` : ''
      // and it goes out softly where the picture begins, never through the middle of a letter
      soft.forEach((e) => {
        const r = edge > 0 ? e.getBoundingClientRect() : null, m = r && r.top < edge + 2 && r.bottom > edge ? `linear-gradient(transparent ${(edge - r.top).toFixed(0)}px, #000 ${(edge - r.top + 58).toFixed(0)}px)` : ''
        if (e.style.maskImage !== m) e.style.maskImage = m
      })
      hall?.pose({ ...now })
      root.style.setProperty('--wake', now.wake.toFixed(2))
      root.style.setProperty('--veil', Math.max(bump(doors, 0.74, 0.85, 0.87, 0.97), ramp(lost, 0.16, 0.6) * (1 - 0.92 * ramp(told, 0.03, 0.5)), ramp(gone, 0.2, 0.62)).toFixed(3))
      root.style.setProperty('--says', (ramp(told, 0.02, 0.2) * (1 - ends)).toFixed(3))
      if (third.hidden) root.style.setProperty('--tip', ramp(vh - tip.parentElement!.parentElement!.getBoundingClientRect().top, vh * 0.5, vh * 1.1).toFixed(3))
      else {
        // the paper goes out round its photograph and the three lights stay; the microphone comes nearer; the acid comes up over what it said
        const ph = photo.getBoundingClientRect(), last = end.getBoundingClientRect().top
        root.style.setProperty('--burn', ramp(vh * 0.44 - (ph.top + ph.height / 2), 0, vh * 0.24).toFixed(3))
        root.style.setProperty('--by', ramp(vh * 1.25 - last, 0, vh * 0.6).toFixed(3))
        root.style.setProperty('--rise', clamp((vh * 0.72 - last) / (vh * 1.1)).toFixed(3))
      }

      // having gone past is enough: whoever jumped over the gap finds it changed as well
      if (open > 0.55) fill(sheets[0])
      const again = sheets[1].getBoundingClientRect()
      if (again.top < vh * 0.42 && (again.bottom > 0 || open === 1)) fill(sheets[1])
      if (lostc.getBoundingClientRect().top < vh * 0.36) root.classList.add('is-noc')
      const who = talk.filter((e) => e.getBoundingClientRect().top < vh * 0.6).at(-1)?.style.getPropertyValue('--seat') ?? ''
      seats.forEach((e) => e.classList.toggle('is-dim', who !== '' && e.dataset.at !== who))

      // ---- sound
      const jump = before < 0 || Math.abs(scrollY - before) > vh * 1.5
      if (jump && y > 0) hall?.snap()
      before = scrollY
      q.arrive = ramp(y, 0.2, 1.4)
      for (const [g, at, name, vol] of [['arrive', 0.12, 'elevador-sino', 0.35] as const, ['arrive', 0.5, 'elevador-porta', 0.5] as const, ...NOISE]) { const last = was[g] ?? 0; if (!jump && last < at && q[g] >= at) sfx(name, { vol }) }
      for (const g of Object.keys(q)) was[g] = q[g]
      const here = y > 0.2 && hallEl.getBoundingClientRect().bottom > vh * 0.4
      hum?.set(!here || now.dead > 0.4 || (lost > 0.3 && told < 0.05) || gone > 0.4 ? 0 : 0.05 + now.doors * 0.09 + now.near * 0.05, 0.6)
      tick?.set(here && now.gear > 0.8 && now.car < 0.5 && lost < 0.2 ? 0.16 : 0, 0.8)
      way.classList.toggle('is-gone', y > 1.05)
      place()
    }
    const ask = () => { raf ||= requestAnimationFrame(look) }

    // ---- the buttons of the lift
    const panel = $('.d-panel'), list = $('.d-panel ul'), btn = $('.d-now'), stops = all('[data-stop]').map((e) => ({ e, to: root.querySelector<HTMLElement>(`#${e.dataset.stop}`)! }))
    const shut = () => { list.hidden = true; btn.setAttribute('aria-expanded', 'false') }
    let at_ = '', soon = 0
    onEnd(() => clearTimeout(soon))
    const place = () => {
      const s = stops.filter((o) => !o.e.hidden && o.to.getBoundingClientRect().top < innerHeight * 0.6).at(-1)
      panel.hidden = !s || $('.d-up').getBoundingClientRect().top < innerHeight * 0.8 || (third.hidden && $('.d-err').getBoundingClientRect().top < innerHeight * 0.6)
      panel.classList.toggle('is-in', scrollY < hallEl.offsetTop)
      const id = s?.e.dataset.stop ?? ''
      if (id === at_) return
      at_ = id
      stops.forEach((o) => { const b = o.e.querySelector('button')!; if (o === s) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current') })
      btn.querySelector('b')!.textContent = s?.e.querySelector('b')!.textContent ?? ''
      btn.querySelector('i')!.textContent = s?.e.querySelector('span')!.textContent ?? ''
      // the name of the floor is shown for a moment, and then only its number
      panel.classList.add('is-new'); clearTimeout(soon); soon = window.setTimeout(() => panel.classList.remove('is-new'), 2400)
    }
    btn.addEventListener('click', () => { list.hidden = !list.hidden; btn.setAttribute('aria-expanded', String(!list.hidden)) })
    const goTo = (e: HTMLElement) => { scrollTo({ top: Math.max(0, e.getBoundingClientRect().top + scrollY - innerHeight * (innerWidth <= 820 && hall && flow.contains(e) ? 0.47 : 0.24)), behavior: 'instant' }); look(); e.focus({ preventScroll: true }) }
    stops.forEach((o) => o.e.addEventListener('click', () => { shut(); goTo(o.to) }))
    const away = (e: Event) => { if (!panel.contains(e.target as Node)) shut() }
    const esc_ = (e: KeyboardEvent) => { if (e.key === 'Escape' && !list.hidden) { shut(); btn.focus() } }
    document.addEventListener('pointerdown', away); document.addEventListener('keydown', esc_)
    onEnd(() => { document.removeEventListener('pointerdown', away); document.removeEventListener('keydown', esc_) })

    // ---- the file that was not in the list
    // its first lines are already in sight. Pulled, the same paper comes up from where it was
    const pull = () => {
      if (!third.hidden) return
      const at = Math.max(0, Math.min(innerHeight * 0.9, tip.getBoundingClientRect().top)), h = $('#d-third')
      pulled = true
      $('.d-err').hidden = true; third.hidden = false; $('[data-stop=d-third]').hidden = false
      sfx('papel-grande', { vol: 0.5 })
      const top = h.getBoundingClientRect().top + scrollY
      scrollTo({ top: top - at, behavior: 'instant' })
      look(); h.focus({ preventScroll: true })
      if (reduced) scrollTo({ top: top - innerHeight * 0.1, behavior: 'instant' })
      else requestAnimationFrame(() => scrollTo({ top: top - innerHeight * 0.1, behavior: 'smooth' }))
    }
    const open_ = $('.d-open')
    open_.addEventListener('click', pull)
    let held: number | null = null
    open_.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') held = e.clientY })
    open_.addEventListener('pointermove', (e) => { if (held !== null && held - e.clientY > 30) { held = null; pull() } })
    open_.addEventListener('pointerup', () => { held = null })

    // ---- the way back up
    onEnd(ascent(root, reduced, look))

    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    onEnd(() => { cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask) })
    look()

    // the words that are not theirs come a moment after the sentence
    if (!reduced) {
      const stray = all('[data-stray]')
      stray.forEach((e) => e.classList.add('is-wait'))
      const io = new IntersectionObserver((es) => es.forEach((s) => { if (s.isIntersecting) { s.target.classList.remove('is-wait'); io.unobserve(s.target) } }), { rootMargin: '0px 0px -22% 0px' })
      stray.forEach((e) => io.observe(e))
      onEnd(() => io.disconnect())
    }

    // ---- the hall is heavy: it is built once the page has been drawn
    const near = new IntersectionObserver(([s]) => hall?.run(s.isIntersecting), { rootMargin: '20% 0px' })
    onEnd(() => { near.disconnect(); hall?.end(); hum?.stop(1); tick?.stop(1) })
    void entered.then(() => import('./hall')).then(async (m) => {
      if (!alive) return
      const made = await m.makeHall(cv, reduced)
      if (!alive) return made?.end()
      hall = made
      hum = loop('maquina', 0); tick = loop('relogio', 0)
      if (!hall) {
        // no three dimensions in this browser: a photograph of the same hall, and a drawing of each attempt
        cv.remove()
        $<HTMLImageElement>('.d-frame img').hidden = false
        all('.d-flat').forEach((e) => { e.hidden = false })
        root.classList.add('is-flat')
        look()
        return
      }
      near.observe(hallEl)
      look()
      hall.still()
      if (import.meta.env.DEV) (window as unknown as { hall: Hall }).hall = hall // for tools/check
    })

    let from: number | null = null
    const down = (e: PointerEvent) => { from = e.clientX; cv.setPointerCapture(e.pointerId); cv.classList.add('is-held') }
    const move = (e: PointerEvent) => { if (from === null) return; hall?.turn(-((e.clientX - from) / innerWidth) * 2.4); from = e.clientX }
    const up = () => { from = null; cv.classList.remove('is-held') }
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
    cv.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); hall?.turn(d * 0.14) } })
    const at = (e: PointerEvent) => { if (e.pointerType === 'mouse') hall?.look((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1) }
    addEventListener('pointermove', at, { passive: true })
    onEnd(() => removeEventListener('pointermove', at))
  },
})
