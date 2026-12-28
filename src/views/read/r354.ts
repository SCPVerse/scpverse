// SCP-354 to read: the pool has no edge, so whoever was sent to measure it had to decide where to drive each stake. The page is
// one stretch of ground, from the trees to the red, with the boards standing in it, written in carpenter's pencil.
// What the file will not let us say: how much it grew, in which year, that the pump ever ran, that the pool attacks minds (the
// new head believes so), that it is blood. That it grows is told on the last stake only. No snow: the file has none.
import './r354.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { hose, photo, sketch, woods, type sketches } from './r354-art'
import { paintGround } from './r354-ground'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('Where', 'Onde'), x('the ground', 'acaba'), x('ends', 'o chão')],
  no: x('SCP-354 · northern Canada', 'SCP-354 · norte do Canadá'),
  what: x('Stop at the first stake. Further down, the ground turns into a red pool, and every so often a creature climbs out of it. Nearly all of them attack.', 'Pare na primeira estaca. Mais para baixo, o chão vira uma poça vermelha, e de tempos em tempos sai dela uma criatura. Quase todas atacam.'),
  who: [
    x('The pool cannot be moved, so they built a post around it.', 'Não dá para tirar a poça do lugar, então construíram um posto em volta dela.'),
    x('Today they are going to try to drain the pool. I was sent to measure how far it reaches. I drive a stake at every stop and write on it.', 'Hoje vão tentar esvaziar a poça. Eu vim medir até onde ela vai. Finco uma estaca em cada parada e escrevo nela.'),
  ],
  edge: [
    x('I cannot find the edge. The earth gets redder and softer, and at no point can I say: the ground stops here.', 'Não acho a margem. A terra vai ficando vermelha e mole, e em nenhum ponto dá para dizer: o chão acaba aqui.'),
    x('It is as thick as blood, but it did not come from anything alive. The further down, the denser it gets. Nobody has reached the bottom yet.', 'O líquido é grosso feito sangue, mas não veio de nenhum ser vivo. Quanto mais fundo, mais denso. Até hoje ninguém chegou ao fundo.'),
  ],
  out: x('What has come out of it', 'O que já saiu de lá'),
  slab: x('The new post keeps the pool covered with this slab, half a metre of concrete. Even so, when something wants to come up, it gets loose inside the post.', 'O posto novo deixa a poça tampada com esta laje, de meio metro de concreto. Mesmo assim, quando alguma coisa quer subir, acaba solta dentro do posto.'),
  before: [
    x('Before this post there was another one, with a wall six metres high, walkways over the pool and armed guards. Then twenty-two months went by and nothing came out.', 'Antes deste posto houve outro, com um muro de seis metros, passarelas por cima da poça e guardas armados. Aí passaram vinte e dois meses sem sair nada.'),
    x('One morning the whole staff left together, with cars and supplies. The warhead kept there went off and destroyed everything. The head of this new post thinks the pool got into their minds.', 'Numa manhã, a equipe inteira foi embora junta, com carros e mantimentos. A ogiva que ficava lá explodiu e destruiu tudo. Quem chefia este posto novo acha que a poça mexeu com a cabeça deles.'),
  ],
  pump: [
    x('They pulled the slab aside and put the hose in.', 'Puxaram a laje para o lado e puseram a mangueira.'),
    x('Everything stopped looking real. You know a dream where you know you are dreaming, and have to wake up to get away? All of us felt it at the same moment.', 'Tudo deixou de parecer de verdade. Sabe quando você sonha, sabe que é sonho e precisa acordar para fugir? Todos nós sentimos isso na mesma hora.'),
    x('We could not switch the pump on.', 'Não conseguimos ligar o motor que ia puxar o líquido.'),
  ],
  last: [
    x('I walked in up to my knees to drive this one.', 'Entrei até o joelho para fincar esta.'),
    x('I have the photographs from when the pool was found. Back then it ended here, at this stake.', 'Tenho comigo as fotos de quando acharam a poça. Naquele tempo ela acabava aqui, nesta estaca.'),
    x('All the red you crossed to get here was solid ground.', 'Todo o vermelho que você atravessou até aqui era chão firme.'),
  ],
  photo: x('Drawing of an old photograph: a small pool among trees, with a pencil arrow at its edge.', 'Desenho de uma foto antiga: uma poça pequena entre árvores, com uma seta a lápis na margem.'),
}
const OUT: { k: keyof typeof sketches; t: Text }[] = [
  { k: 'bat', t: x('A giant bat, the first one. It killed everybody at the lookout.', 'Um morcego gigante, o primeiro. Matou todos os vigias.') },
  { k: 'ball', t: x('A metal ball that floated and shot out radiation. It was stopped with a sledgehammer.', 'Uma esfera de metal que flutuava e lançava radiação. Foi parada com uma marreta.') },
  { k: 'cat', t: x('A big cat made of ice. Another, of hot stone, let people be and killed the ice one.', 'Um felino de gelo. Outro, de pedra quente, deixou as pessoas em paz e matou o de gelo.') },
  { k: 'arms', t: x('Five tentacles. They pulled people under, and those people were never found.', 'Cinco tentáculos. Puxaram gente para o fundo, e essas pessoas não foram achadas.') },
]

const board = (cls: string, inner: string) => `<div class="r-s ${cls}"><div class="r-w"><div class="r-t">${inner}</div></div><i class="r-tie" data-tie></i></div>`
const ps = (a: Text[], L: 'en' | 'pt-BR') => a.map((q) => `<p>${esc(q[L])}</p>`).join('')
const ring = '<i class="r-ring" aria-hidden="true"><b></b><b></b><b></b></i>'

export const view = () => readPage({
  id: '354',
  name: x('The Red Pool', 'A Poça Vermelha'),
  hook: x('A red pool that creatures come out of. Go from stake to stake and read what is written on each one.', 'Uma poça vermelha de onde saem criaturas. Vá de estaca em estaca e leia o que está escrito em cada uma.'),
  author: 'Dave Rapp',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('The place is remote, but one creature did get out of the area, and the pool was already a legend in the region.', 'O lugar é isolado, mas uma criatura já escapou da área, e a poça já era lenda na região.'),
      risk: x('Whoever works near it tends to end up hurt or dead, although it can lie quiet for months.', 'Quem trabalha perto costuma acabar ferido ou morto, embora ela passe meses quieta.'),
    },
  },
  ours: x('Whoever measures, the written stakes and their drawings, the walk into the pool, the rope, the look of the place and the photograph are SCPVerse creations. In the file, a colleague of one agent measured the pool once and compared it with the old photos. The file gives neither the day nor how much it changed. We put it on the day of the pump.', 'Quem mede, as estacas escritas e os desenhos nelas, a entrada na poça, a corda, o desenho do lugar e a foto são criação do SCPVerse. Na ficha, um colega de um agente mediu a poça uma vez e comparou com as fotos antigas. A ficha não diz o dia nem quanto mudou. Nós pusemos isso no dia da mangueira.'),
  next: { id: '087', name: x('The Stairwell', 'A Escadaria'), why: x('They have not found the bottom of that one either.', 'Dessa também não acharam o fundo.') },
  body: (L, p) => `
    <svg class="r-f" aria-hidden="true"><filter id="g354" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.500" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".7 .5" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.9 2.250" result="t"/><feComposite in="d" in2="t" operator="in"/></filter></svg>
    <div class="r-sky">${woods()}<p class="r-what"><b class="r-no">${esc(T.no[L])}</b>${esc(T.what[L])}</p></div>
    <div class="r-land"><div class="r-ground" aria-hidden="true"></div><svg class="r-rope" aria-hidden="true"></svg>
      <h1 class="${L === 'en' ? 'r-en' : ''}">${T.h.map((w) => `<span>${esc(w[L])}</span>`).join(' ')}</h1>
      ${board('is-1', ps(T.who, L))}
      ${board('is-2', ps(T.edge, L))}
      <section class="r-out"><h2 class="sr-only">${esc(T.out[L])}</h2>${OUT.map((o, i) => board(`is-o is-o${i + 1}`, `${sketch(o.k)}<p>${esc(o.t[L])}</p>`)).join('')}</section>
      ${board('is-4', ps(T.before, L))}
      <section class="r-slab"><div class="r-top"><p>${esc(T.slab[L])}</p>${p.bar}</div></section>
      <div class="r-in">${hose()}${ring}</div>
      ${board('is-5', ps(T.pump, L))}
      <div class="r-lone">${board('is-6', photo(esc(T.photo[L])) + ps(T.last, L))}${ring}</div>
      <div class="r-tag"><i class="r-tie" data-tie></i>${p.next}${ring}</div>
      <footer class="r-foot"><p>${p.credit}</p><p>${p.ours}</p><p class="r-li">${p.source}${p.licence}</p></footer>
    </div>`,
  mount: ({ root, reduced, onEnd }) => {
    const land = root.querySelector<HTMLElement>('.r-land')!
    const box = root.querySelector<HTMLElement>('.r-ground')!
    const rope = root.querySelector<SVGSVGElement>('.r-rope')!
    const foot = (s: string) => { const r = root.querySelector(s)!.getBoundingClientRect(); return r.bottom - land.getBoundingClientRect().top }
    let was = ''
    let alive = true
    const draw = () => {
      const size = `${land.clientWidth}x${land.clientHeight}`
      if (!alive || size === was) return
      was = size
      const ok = paintGround(box, [
        { y: 0, at: 0.02 }, { y: foot('h1'), at: 0.2 }, { y: foot('.is-1'), at: 0.26 }, { y: foot('.is-2'), at: 0.4 },
        { y: foot('.r-out'), at: 0.47 }, { y: foot('.is-4'), at: 0.54 }, { y: foot('.is-5'), at: 0.8 }, { y: foot('.is-6') - 120, at: 1.12 },
      ], [...root.querySelectorAll<HTMLElement>('h1 span')], [foot('.r-slab') - root.querySelector<HTMLElement>('.r-slab')!.offsetHeight, foot('.r-slab')])
      root.classList.toggle('has-ground', ok)
      tie(land, rope)
    }
    void document.fonts.load('600 100px Fredoka').then(() => requestAnimationFrame(draw))
    let wait = 0
    const seen = new ResizeObserver(() => { clearTimeout(wait); wait = window.setTimeout(draw, 160) })
    seen.observe(land)
    // where it is all liquid, a touch leaves rings
    const poke = (e: PointerEvent) => {
      const r = land.getBoundingClientRect()
      if (reduced || (e.target as HTMLElement).closest('a, button, .r-w') || e.clientY - r.top < foot('.is-5')) return
      const el = document.createElement('i')
      el.className = 'r-ring is-poke'
      el.innerHTML = '<b></b><b></b>'
      el.style.left = `${e.clientX - r.left}px`
      el.style.top = `${e.clientY - r.top}px`
      land.append(el)
      window.setTimeout(() => el.remove(), 4200)
    }
    land.addEventListener('click', poke as (e: Event) => void)
    onEnd(() => { alive = false; clearTimeout(wait); seen.disconnect(); land.removeEventListener('click', poke as (e: Event) => void) })
  },
  scene: () => {
    const wind = loop('vento', 0.22)
    return { nodes: [], end: () => wind.stop(1) }
  },
})

/** The measuring rope: tied to each stake in turn, slack on the ground between them, and under the surface at the end. */
function tie(land: HTMLElement, svg: SVGSVGElement): void {
  const o = land.getBoundingClientRect()
  const pts = [...land.querySelectorAll('[data-tie]')].map((e) => { const r = e.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, r.width / 2] })
  const [a] = pts
  let d = `M${-20} ${a[1] - 190}C${a[0] * 0.3} ${a[1] - 150} ${a[0] * 0.4} ${a[1] - 10} ${a[0]} ${a[1]}`
  pts.slice(1).forEach(([px, py], i) => {
    const [qx, qy, qw] = pts[i]
    const s = Math.sign(px - qx) || 1
    const far = Math.hypot(px - qx, py - qy)
    if (Math.abs(py - qy) < 160) { d += `Q${(qx + px) / 2} ${Math.max(py, qy) + far * 0.2} ${px} ${py}`; return }
    // out past the side of the board, down along the ground, and up to the next one
    const out = Math.min(land.clientWidth - 14, Math.max(14, qx + s * (qw + 70)))
    d += `C${out} ${qy + 70} ${out + s * 40} ${qy + (py - qy) * 0.45} ${(out + px) / 2} ${qy + (py - qy) * 0.62}S${px - s * 120} ${py + 60} ${px} ${py}`
  })
  svg.setAttribute('viewBox', `0 0 ${land.clientWidth} ${land.clientHeight}`)
  svg.innerHTML = `<path class="r-r0" d="${d}"/><path class="r-r1" d="${d}"/><path class="r-r2" d="${d}"/>`
}
