// SCP-354 to read: the pool has no edge, so the page is one stretch of ground, from the trees to the red, with stakes in it. Each
// stake holds a paper of the file itself, in the voice of whoever wrote it: the report, the head of the old area (notes in pencil),
// the diary of the Alpha mission (diary.ts), and the interview of one agent from the new post. The head of the old area, the
// head of the new post, the doctor who had the idea and the doctor who asks the questions are four people. Nobody here is ours.
// What the file will not let us say: how much it grew, in which year, that the pump ever ran, that the pool attacks minds (the
// new head believes so), that it is blood. That it grows is told near the end only, and the small pool of the photo comes after it.
import './style.css'
import { loop } from '../../audio/samples'
import type { Lang } from '../../i18n'
import { icons } from '../../ui/icons'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { hose, photo, sketch, woods, type sketches } from './art'
import { diary } from './diary'
import { paintGround } from './ground'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('Where', 'Onde'), x('the ground', 'acaba'), x('ends', 'o chão')],
  no: x('SCP-354 The Red Pool · northern Canada', 'SCP-354 A Poça Vermelha · norte do Canadá'),
  what: x('Stop at the first stake. Further down, the ground turns into a red pool, and every so often a creature climbs out of it. Nearly all of them attack.', 'Pare na primeira estaca. Mais para baixo, o chão vira uma poça vermelha, e de tempos em tempos sai dela uma criatura. Quase todas atacam.'),
  foundBy: x('Report: how it was found', 'Relatório: como acharam'),
  found: [
    x('It seems the survivors of a plane crash were the first to find the pool. It became a legend in the region. The Foundation set up a lookout post there, Epsilon-38, to watch the pool and keep the curious away.', 'Ao que parece, quem achou a poça foram sobreviventes de um avião que caiu. Ela virou lenda na região. A Fundação pôs ali um posto de vigia, o Epsilon-38, para observar a poça e afastar curiosos.'),
    x('One day, at 2:03 in the afternoon, something came out of the pool and the post stopped answering. Everyone there was found dead.', 'Um dia, às 14h03, alguma coisa saiu da poça, e o posto parou de responder. Todos ali foram achados mortos.'),
    x('The pool cannot be moved, so Area-354 was built around it: a wall six metres high with cameras on top, and armed guards on walkways above the liquid.', 'Não dá para tirar a poça do lugar. Então construíram a Área-354 em volta dela: um muro de seis metros, com câmeras no alto, e guardas armados em passarelas por cima do líquido.'),
    x('Nobody goes near the pool. The only exception is an attempt to get rid of it, with permission from the top command.', 'Ninguém chega perto da poça. A única exceção é uma tentativa de acabar com ela, com permissão do alto comando.'),
  ],
  edgeBy: x('Report: the pool', 'Relatório: a poça'),
  edge: [
    x('There is no finding the edge. The earth mixes with the liquid, redder and softer, and at no point can anyone say: the ground stops here.', 'Não dá para achar a margem. A terra se mistura ao líquido, cada vez mais vermelha e mole, e em nenhum ponto dá para dizer: o chão acaba aqui.'),
    x('The liquid is as thick as blood, but it did not come from anything alive. The further down, the denser it gets. Nobody has reached the bottom yet.', 'O líquido é grosso feito sangue, mas não veio de nenhum ser vivo. Quanto mais fundo, mais denso. Até hoje ninguém chegou ao fundo.'),
  ],
  out: x('What has come out of it', 'O que já saiu de lá'),
  outNo: x('Each number is the order they came out in. Some are missing: that part of the list was blacked out or lost.', 'O número é a ordem em que saíram. Faltam alguns: essa parte da lista foi apagada ou se perdeu.'),
  headBy: x('Note from the head of the area', 'Bilhete do chefe da área'),
  thrice: x('That makes three times we have had to call Omega-7. Able can’t complain: you could see he enjoyed fighting creature number 11.', 'Já é a terceira vez que precisamos chamar a Ômega-7. Abel não pode reclamar: dava para ver que ele gostou de lutar com a criatura número 11.'),
  quiet: [
    x('Nothing has come out for twenty-two months. Before this, the longest gap was eight.', 'Faz vinte e dois meses que não sai nada. Antes, o maior intervalo tinha sido de oito.'),
    x('Either the pool has died, or it is gathering strength for something big. The top command thinks it has died: they took away 30% of my staff and cut 25% of the money. I fear for all of us.', 'Ou a poça morreu, ou está juntando força para algo grande. O alto comando acha que morreu: levou embora 30% da minha equipe e cortou 25% do dinheiro. Tenho medo por todos nós.'),
  ],
  goneBy: x('Report: the morning they left', 'Relatório: a manhã em que foram embora'),
  gone: [
    x('One morning the whole staff of Area-354 left together, with cars and supplies. They switched off the power first, so nobody was running from an emergency.', 'Numa manhã, a equipe inteira da Área-354 foi embora junta, com carros e mantimentos. Antes de sair, desligaram a energia: não era uma fuga às pressas.'),
    x('A team called Theta-12 was sent to find out what had happened. Before it arrived, the area’s own warhead went off and destroyed everything. The number of dead is blacked out.', 'Uma equipe, a Theta-12, foi mandada para descobrir o que houve. Antes de ela chegar, a ogiva da própria área explodiu e destruiu tudo. O número de mortos está apagado.'),
    x('The convoy was seen heading south, fast. Theta-12 had orders to talk to them, and leave to kill anyone who resisted. Armed prisoners and researchers from the old staff opened fire. Nobody from Theta-12 was left, and the others were never heard from again.', 'O comboio foi visto indo para o sul, depressa. A Theta-12 tinha ordem de falar com eles, e licença para matar quem resistisse. Presos armados e pesquisadores da antiga equipe atiraram nela. Ninguém da Theta-12 sobrou, e dos outros nunca mais se soube.'),
  ],
  slab: [
    x('A new post was built in the same place. It no longer studies the pool: it is only there to hold it in, under this slab, half a metre of concrete.', 'No mesmo lugar construíram um posto novo. Ele já não estuda a poça: só serve para segurá-la, embaixo desta laje, de meio metro de concreto.'),
    x('The head of the new post believes the pool attacked the minds of the old staff.', 'O chefe do posto novo acha que a poça atacou a mente da equipe antiga.'),
  ],
  talkBy: x('Interview: a doctor questions an agent from the new post', 'Entrevista: um doutor faz perguntas a um agente do posto novo'),
  doc: x('Doctor', 'Doutor'), agent: x('Agent', 'Agente'),
  seen: x('A friend of mine measured the edges of the pool once, and compared them with the photos from when it was found. Do you know what he found out?', 'Um amigo meu mediu as margens da poça uma vez e comparou com as fotos de quando a acharam. Sabe o que ele descobriu?'),
  grab: x('The agent grabs the doctor. The doctor calls the guards.', 'O agente agarra o doutor. O doutor chama os guardas.'),
  grows: x('It is growing. The pool gets bigger and stronger every day.', 'Ela está crescendo. A poça fica maior e mais forte a cada dia.'),
  photoBy: x('The pool, when it was found', 'A poça, quando a acharam'),
  last: x('Give him something to calm him down. We will go on in the morning, if he is in his right mind by then.', 'Deem um calmante a ele. Continuamos de manhã, se até lá ele estiver bem da cabeça.'),
  photo: x('Drawing of an old photograph: a small pool among trees.', 'Desenho de uma foto antiga: uma poça pequena entre árvores.'),
  docs: x('The diary comes from “Exploratory Mission 354 Alpha”, also by Dave Rapp.', 'O diário vem de “Exploratory Mission 354 Alpha”, também de Dave Rapp.'),
  docsA: x('Read the original diary', 'Ler o diário original (em inglês)'),
}
// who = 'd' for the doctor, 'a' for the agent
type Line = ['d' | 'a', Text]
const WHY: Line[] = [
  ['d', x('Why did draining the pool seem like a good idea?', 'Por que esvaziar a poça parecia uma boa ideia?')],
  ['a', x('Another doctor thought of it, and the top command agreed. It was a way out. I have read the file on the pool. It is a joke: it makes it look as if we have the thing under control.', 'Outro doutor pensou nisso, e o alto comando deixou. Era uma saída. Eu li a ficha da poça. É uma piada: faz parecer que está tudo sob controle.')],
  ['d', x('And you do not?', 'E não está?')],
  ['a', x('There is half a metre of concrete on top. Even so, every time a creature wants to come up, it ends up loose in the building. People die, every time. I have seen things I can’t describe to you.', 'Tem meio metro de concreto em cima. Mesmo assim, toda vez que um bicho quer subir, ele acaba solto no prédio. Sempre morre gente. Eu vi coisas que não dá para contar.')],
]
const PUMP: Line[] = [
  ['a', x('We pulled the slab aside, and they put in the hose of a big pump.', 'Puxamos a laje para o lado, e puseram a mangueira de uma bomba grande.')],
  ['a', x('Then everything stopped being real. You know a dream where you know you are dreaming, and have to wake up to get away? We all felt it at the same moment, and it came from the pool.', 'Aí tudo deixou de ser real. Sabe quando você sonha, sabe que é sonho e precisa acordar para fugir? Todos nós sentimos isso na mesma hora, e vinha da poça.')],
]
const ANGRY: Line[] = [
  ['d', x('What happened when you switched the pump on?', 'O que aconteceu quando ligaram a bomba?')],
  ['a', x('We never did. The pool would not let us.', 'Nunca ligamos. A poça não deixou.')],
  ['a', x('Until now it was only playing, throwing monsters at us. This time we tried to kill it. Now it is angry.', 'Até agora ela só brincava, jogando monstros na gente. Desta vez nós tentamos matá-la. Agora ela está com raiva.')],
]
const OUT: { n: Text; k?: keyof typeof sketches; t: Text; wide?: true }[] = [
  { n: x('No. 1', 'Nº 1'), k: 'bat', t: x('A giant bat. This is what killed everyone at the lookout post.', 'Um morcego gigante. Foi ele que matou todos no posto de vigia.') },
  { n: x('No. 2', 'Nº 2'), t: x('As big as a bear, and covered in sharp spines. Bullets hardly got through. They finished it with fire.', 'Do tamanho de um urso, coberto de espinhos afiados. Bala quase não entrava. Acabaram com ele com fogo.') },
  { n: x('No. 3', 'Nº 3'), k: 'ball', t: x('A black ball that floated and fired deadly radiation. The head of the area hit it with a sledgehammer. It shut down, then blew up and hurt him badly. He recovered, and was praised for it.', 'Uma esfera preta que flutuava e lançava radiação que matava. O chefe da área acertou nela com uma marreta. Ela desligou, depois explodiu e o feriu muito. Ele se recuperou e foi elogiado.') },
  { n: x('No. 4', 'Nº 4'), t: x('A reptile almost five metres tall, upright like a person. It got past the wall and out of the area. They called in Omega-7, Able’s team, and Omega-7 beat it.', 'Um réptil de quase cinco metros, de pé como gente. Passou pelo muro e saiu da área. Chamaram a Ômega-7, a equipe de Abel, e ela o venceu.') },
  { n: x('No. 6', 'Nº 6'), t: x('A man came out. They shot him at once. The tests showed an ordinary person. The head of the area complained that they had been too quick.', 'Saiu um homem. Atiraram na hora. Os testes mostraram uma pessoa comum. O chefe da área reclamou da pressa.') },
  { n: x('No. 14', 'Nº 14'), k: 'arms', t: x('Five tentacles. They reached over the wall and pulled people down into the pool. None of those people came back.', 'Cinco tentáculos. Passaram por cima do muro e puxaram gente para o fundo da poça. Nenhuma dessas pessoas voltou.') },
  { n: x('No. 15 and No. 16', 'Nº 15 e nº 16'), k: 'cat', wide: true, t: x('A big cat made of ice jumped the wall, dodged most of the bullets and mauled anyone who fought it. Then another came out, made of hot stone, and attacked nobody. The ice cat went for it and lost. The stone one cooled down, stopped moving and became an ornament in a doctor’s office.', 'Um felino de gelo pulava o muro, desviava de quase todo tiro e feria quem o enfrentava. Depois saiu outro, de pedra quente, que não atacou ninguém. O de gelo foi para cima dele e perdeu. O de pedra esfriou, parou de se mexer e virou enfeite na sala de um doutor.') },
  { n: x('No. 18', 'Nº 18'), t: x('A machine shaped like a person, and invisible. It killed nearly 90% of the area’s guards. An hour after coming out, it switched itself off.', 'Uma máquina com forma de gente, invisível. Matou quase 90% dos guardas da área. Uma hora depois de sair, desligou sozinha.') },
]

const text = (L: Lang) => (k: Text) => esc(k[L])
/** A sheet nailed to a board: k says whose paper it is. */
const paper = (k: 'is-rep' | 'is-note' | 'is-talk', by: string, inner: string) => `<div class="r-pap ${k}"><i class="r-nail" aria-hidden="true"></i><p class="r-by">${by}</p>${inner}</div>`
const lines = (a: Line[], L: Lang) => a.map(([w, q], i) => `<p class="r-q is-${w}">${i && a[i - 1][0] === w ? '' : `<b>${esc((w === 'd' ? T.doc : T.agent)[L])}</b> `}${esc(q[L])}</p>`).join('')
const board = (cls: string, inner: string) => `<div class="r-s ${cls}"><div class="r-w"><div class="r-t">${inner}</div></div><i class="r-tie" data-tie></i></div>`
const ps = (a: Text[], L: Lang) => a.map((q) => `<p>${esc(q[L])}</p>`).join('')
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
  ours: x('The ground, the rope, the stakes, the drawings on them, the damp paper of the diary and the drawn photograph are SCPVerse creations. So are the title and the shortened texts. The file does not say how much the pool has grown.', 'O chão, a corda, as estacas, os desenhos nelas, o papel molhado do diário e a foto desenhada são criação do SCPVerse. O título e os textos encurtados também. A ficha não diz quanto a poça cresceu.'),
  left: [
    x('In the diary, grass so sharp that it cuts the skin, and a stream that is not water.', 'No diário, uma grama que fura a pele e um riacho que não é de água.'),
    x('On the other side, the compass changes its mind and a day lasts 43 and a half hours.', 'Do outro lado, a bússola muda de ideia e o dia dura 43 horas e meia.'),
    x('A tree that falls on a tent. The owner swears it was not that close.', 'Uma árvore que cai numa barraca. O dono jura que ela não estava tão perto.'),
    x('The biologist asked to take Able along on the mission. The top command refused.', 'O biólogo pediu para levar Abel na missão. O alto comando não deixou.'),
  ],
  kin: [
    { id: '076', name: x('Able', 'Abel'), why: x('He fights in Omega-7, and enjoyed one of the fights here.', 'Ele luta na Ômega-7 e gostou de uma das lutas daqui.') },
    { id: '093', name: x('Red Sea Object', 'Objeto do Mar Vermelho'), why: x('Another red thing that leads to an empty world, with diaries by those who went.', 'Outra coisa vermelha que leva a um mundo vazio, com diários de quem foi.') },
  ],
  next: { id: '087', name: x('The Stairwell', 'A Escadaria'), why: x('They have not found the bottom of that one either.', 'Dessa também não acharam o fundo.') },
  body: (L, p) => {
    const t = text(L)
    return `
    <svg class="r-f" aria-hidden="true"><filter id="g354" x="-2%" y="-2%" width="104%" height="104%"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.500" xChannelSelector="R" yChannelSelector="G" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".7 .5" numOctaves="2" seed="9"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.9 2.250" result="t"/><feComposite in="d" in2="t" operator="in"/></filter></svg>
    <div class="r-sky">${woods()}<p class="r-what"><b class="r-no">${esc(T.no[L])}</b>${esc(T.what[L])}</p></div>
    <div class="r-land"><div class="r-ground" aria-hidden="true"></div><svg class="r-rope" aria-hidden="true"></svg>
      <h1 class="${L === 'en' ? 'r-en' : ''}">${T.h.map((w) => `<span>${esc(w[L])}</span>`).join(' ')}</h1>
      ${board('is-1', paper('is-rep', t(T.foundBy), ps(T.found, L)))}
      ${board('is-2', paper('is-rep', t(T.edgeBy), ps(T.edge, L)))}
      ${board('is-list', `<h2>${t(T.out)}</h2><p>${t(T.outNo)}</p>`)}
      <section class="r-out">${OUT.map((o, i) => board(`is-o is-o${i + 1}${o.wide ? ' is-wide' : ''}`, `${o.k ? sketch(o.k) : ''}<p><b class="r-n">${t(o.n)}</b>${t(o.t)}</p>`)).join('')}</section>
      ${board('is-3', paper('is-note', t(T.headBy), `<p>${t(T.thrice)}</p>`))}
      ${diary(L)}
      ${board('is-4', paper('is-note', t(T.headBy), ps(T.quiet, L)))}
      ${board('is-4b', paper('is-rep', t(T.goneBy), ps(T.gone, L)))}
      <section class="r-slab"><div class="r-top">${ps(T.slab, L)}${p.bar}</div></section>
      ${board('is-5a', paper('is-talk', t(T.talkBy), lines(WHY, L)))}
      <div class="r-in">${hose()}${ring}</div>
      ${board('is-5', paper('is-talk', t(T.agent), `<div>${lines(PUMP, L).replace(/<b>.*?<\/b> /, '')}</div>`))}
      ${board('is-5c', paper('is-talk', t(T.talkBy), lines(ANGRY, L)))}
      <div class="r-lone">${board('is-6', paper('is-talk', t(T.agent), `<p>${t(T.seen)}</p><p class="r-act">${t(T.grab)}</p>`))}${ring}</div>
      <p class="r-grow">${t(T.grows)}</p>
      <figure class="r-pic">${photo(t(T.photo))}<figcaption>${t(T.photoBy)}</figcaption>${ring}</figure>
      <p class="r-last"><b>${t(T.doc)}</b> ${t(T.last)}</p>
      <div class="r-tag"><i class="r-tie" data-tie></i>${p.next}${ring}</div>
      <footer class="r-foot"><p>${p.credit}</p><p>${t(T.docs)}</p><p>${p.ours}</p><p class="r-li">${p.source}<a class="rp-a" href="https://scp-wiki.wikidot.com/exploratory-mission-354-alpha" target="_blank" rel="noopener noreferrer">${t(T.docsA)}${newTab()}${icons.external}</a>${p.licence}</p>${p.left}</footer>
    </div>`
  },
  mount: ({ root, reduced, onEnd }) => {
    const land = root.querySelector<HTMLElement>('.r-land')!
    const box = root.querySelector<HTMLElement>('.r-ground')!
    const rope = root.querySelector<SVGSVGElement>('.r-rope')!
    const foot = (s: string) => { const r = root.querySelector(s)!.getBoundingClientRect(); return r.bottom - land.getBoundingClientRect().top }
    let was = ''
    let alive = true
    let busy: (() => void) | null = null
    const now = () => `${land.clientWidth}x${land.clientHeight}`
    const draw = () => {
      if (!alive || busy || now() === was) return
      was = now()
      tie(land, rope)
      busy = paintGround(box, () => { was = now(); return { levels: [
        { y: 0, at: 0.02 }, { y: foot('h1'), at: 0.2 }, { y: foot('.is-1'), at: 0.26 }, { y: foot('.is-2'), at: 0.34 },
        { y: foot('.r-out'), at: 0.4 }, { y: foot('.r-diary'), at: 0.46 }, { y: foot('.is-4'), at: 0.5 }, { y: foot('.is-4b'), at: 0.54 }, { y: foot('.is-5a'), at: 0.68 },
        { y: foot('.is-5'), at: 0.82 }, { y: foot('.is-5c'), at: 0.94 }, { y: foot('.is-6') - 120, at: 1.12 },
      ], words: [...root.querySelectorAll<HTMLElement>('h1 span')], slab: [foot('.r-slab') - root.querySelector<HTMLElement>('.r-slab')!.offsetHeight, foot('.r-slab')] } }, (ok) => {
        busy = null
        root.classList.toggle('has-ground', ok)
        tie(land, rope)
        // the page may have changed size while the card was working
        draw()
      })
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
    onEnd(() => { alive = false; busy?.(); clearTimeout(wait); seen.disconnect(); land.removeEventListener('click', poke as (e: Event) => void) })
  },
  scene: () => {
    const wind = loop('vento', 0.22)
    return { nodes: [], end: () => wind.stop(1) }
  },
})

/** The rope: tied to each stake in turn, slack on the ground between them. After the last stake it goes under, and comes up at the tag: nothing crosses what is said in the open red. */
function tie(land: HTMLElement, svg: SVGSVGElement): void {
  const o = land.getBoundingClientRect()
  const pts = [...land.querySelectorAll('[data-tie]')].map((e) => { const r = e.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, r.width / 2] })
  const [a] = pts
  const cutAt = pts.length - 2, parts: string[] = []
  let d = `M${-20} ${a[1] - 190}C${a[0] * 0.3} ${a[1] - 150} ${a[0] * 0.4} ${a[1] - 10} ${a[0]} ${a[1]}`
  pts.slice(1).forEach(([px, py], i) => {
    const [qx, qy, qw] = pts[i]
    if (i === cutAt) { parts.push(d); d = `M${qx} ${qy}` }
    const s = Math.sign(px - qx) || 1
    const far = Math.hypot(px - qx, py - qy)
    if (Math.abs(py - qy) < 160) { d += `Q${(qx + px) / 2} ${Math.max(py, qy) + far * 0.2} ${px} ${py}`; return }
    // out past the side of the board, down along the ground, and up to the next one
    const out = Math.min(land.clientWidth - 14, Math.max(14, qx + s * (qw + 70)))
    d += `C${out} ${qy + 70} ${out + s * 40} ${qy + (py - qy) * 0.45} ${(out + px) / 2} ${qy + (py - qy) * 0.62}S${px - s * 120} ${py + 60} ${px} ${py}`
  })
  svg.setAttribute('viewBox', `0 0 ${land.clientWidth} ${land.clientHeight}`)
  parts.push(d)
  const y = (q: string, side: 'top' | 'bottom') => land.querySelector(q)!.getBoundingClientRect()[side] - o.top
  const down = y('.r-lone', 'bottom'), up = y('.r-tag', 'top'), H = land.clientHeight
  // the last stretch fades by its own ink, one gradient per strand: a mask as tall as the page is too heavy for a phone
  const inks: [string, number][] = [['rgb(24 8 6)', 0.55], ['#c9b184', 1], ['#7a6238', 1]]
  const stop = (at: number, c: string, k: number) => `<stop offset="${(at / H).toFixed(5)}" stop-color="${c}" stop-opacity="${k}"/>`
  svg.innerHTML = `<defs>${inks.map(([c, k], n) => `<linearGradient id="r354-g${n}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="${H}">${stop(down + 20, c, k)}${stop(down + 110, c, 0)}${stop(up - 110, c, 0)}${stop(up - 30, c, k)}</linearGradient>`).join('')}</defs>`
    + parts.map((q, i) => inks.map((_, n) => `<path class="r-r${n}"${i ? ` style="stroke:url(#r354-g${n})"` : ''} d="${q}"/>`).join('')).join('')
}
