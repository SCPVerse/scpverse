// SCP-1730 to read: the card model of a Site that this world only planned. In the other world it was built, went wrong and
// landed in Texas; Dr. Scott, who came out of it, ties tags to the model to say what the real one was. The model stops at the
// ground and the real one went on below, so what he is ashamed of is written in the hole left by a block he takes out. At the
// end he lifts the model and the cloth has kept its colour where it stood.
// What the file will not let us say: who switched the machine on the first time, how many came out in all, where it went.
// Left out on purpose: the child, the violence, the experiments. The page says only that there was a sabotage.
import './r1730.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { at, light, type Eye } from './r1730-model'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('The', 'O Sítio-13'), x('Site-13', 'que vocês'), x('you never built', 'não construíram')],
  what: x('SCP-1730 was a building from another world that turned up, already in ruins, in the Texas desert. Whatever had been locked inside was loose, the corridors changed places, and hardly anybody who went in came out. The building was surrounded, and teams went in to bring back whoever was still alive.', 'O SCP-1730 foi um prédio de outro mundo que apareceu, já em ruínas, no deserto do Texas. O que estava preso lá dentro tinha se soltado, os corredores mudavam de lugar e quase ninguém que entrava saía. O prédio foi cercado, e equipes entraram para buscar quem ainda estivesse vivo.'),
  me: [
    x('I am one of those they brought back. My name is Mohammad Scott. I worked in that building, in my world, for the SCP Foundation. It finds strange and dangerous things and locks them up in places called Sites. You have a Foundation here too.', 'Eu sou um dos que eles tiraram de lá. Meu nome é Mohammad Scott. Eu trabalhava naquele prédio, no meu mundo, para a Fundação SCP. Ela encontra coisas estranhas e perigosas e as tranca em lugares chamados Sítios. Aqui vocês também têm uma Fundação.'),
    x('Yours showed me this model today. I laughed. I laugh when I am nervous. Then I asked for tags and string.', 'A de vocês me mostrou esta maquete hoje. Eu ri. Eu rio quando fico nervoso. Depois pedi etiquetas e barbante.'),
  ],
  here: x('Here', 'Aqui'), mine: x('In my world', 'No meu mundo'), cut: x('cancelled', 'cancelado'), up: x('built', 'construído'),
  hereP: x('Site-13, in Alaska, was cancelled so that Site-19 could be built.', 'O Sítio-13, no Alasca, foi cancelado para erguerem o Sítio-19.'),
  mineP: x('Site-19 was cancelled so that Site-13 could be built.', 'O Sítio-19 foi cancelado para erguerem o Sítio-13.'),
  tags: [
    [x('It arrived like this, but broken', 'Chegou assim, só que quebrado'), x('Your Foundation found the mark of Site-13 on the building, and wild plants from Alaska around it. The power station was damaged and still running. The lights went out and came back.', 'A Fundação de vocês achou a marca do Sítio-13 no prédio e, em volta dele, vegetação do Alasca. A usina estava danificada e continuava ligada. A luz caía e voltava.')],
    [x('They went in by the front door', 'Entraram pela porta da frente'), x('The first teams got lost, and most of those people died. A robot vanished as well. On several walls somebody had written: “What happened to Site-13?”', 'As primeiras equipes se perderam, e a maior parte daquela gente morreu. Um robô também sumiu. Em várias paredes estava escrito: “O que aconteceu com o Sítio-13?”')],
    [x('My radio', 'O meu rádio'), x('My team had thirty people. When I got a radio working, there were twelve of us. The message asked for help and played over and over, until two teams found us.', 'Minha equipe tinha trinta pessoas. Quando consegui pôr um rádio para funcionar, éramos doze. A mensagem pedia socorro e tocava sem parar, até que duas equipes nos acharam.')],
  ],
  below: x('What the model does not show', 'O que a maquete não mostra'),
  belowP: [
    x('I took the main building out of its place. The model ends here. The real one went on down, floor after floor.', 'Tirei o prédio principal do lugar. A maquete acaba aqui. O de verdade continuava para baixo, andar depois de andar.'),
    x('My Foundation ran out of money and began to take orders from another organisation. Site-13 became the place where we destroyed the very things we were meant to keep.', 'A minha Fundação ficou sem dinheiro e passou a obedecer a outra organização. O Sítio-13 virou o lugar onde se destruía o que nós devíamos guardar.'),
    x('I heard about it. I had a good post and money for my research, so I lowered my head and went on working.', 'Eu ouvia falar. Tinha um bom cargo e verba para a minha pesquisa, então baixei a cabeça e continuei trabalhando.'),
    x('Dr. Vera Hadley stood against it and lost her post. One night she wrote to me about a plan. I paid no attention. The next day she sabotaged the Site, and everything got loose.', 'A Dra. Vera Hadley foi contra e perdeu o cargo. Uma noite ela me escreveu sobre um plano. Não dei atenção. No dia seguinte ela sabotou o Sítio, e tudo se soltou.'),
  ],
  go: x('Open this file', 'Abrir esta ficha'),
  mach: x('The machine', 'A máquina'),
  machP: [
    x('This was not in your model. I made it out of black card and green pins. It could pull the whole Site out of our world and throw it into another. It was the last resort, and it had never been tested.', 'Isto não estava na maquete de vocês. Fiz com papelão preto e alfinetes verdes. Ela podia arrancar o Sítio inteiro do nosso mundo e jogar em outro. Era o último recurso, e nunca tinha sido testada.'),
    x('The director begged me to switch it on, then pulled a gun on me. I refused. Even if it worked, we would only be handing our problem to another world. I ran. Somebody switched it on, and I do not know who. We woke up in Texas.', 'O diretor implorou que eu ligasse, depois apontou uma arma para mim. Eu recusei. Mesmo que funcionasse, só estaríamos passando o nosso problema para outro mundo. Fugi. A máquina foi ligada, não sei por quem. Acordamos no Texas.'),
  ],
  run: x('The way out', 'A saída'),
  runP: x('When the teams were taking us out, something enormous came after us from below. To stop it, Captain Hollis had the cells of other giants opened, and they fought it. The rest of us climbed. She went back to the machine to buy us time.', 'Quando as equipes nos tiravam de lá, uma coisa enorme veio de baixo atrás de nós. Para segurar essa coisa, a capitã Hollis mandou abrir as celas de outros gigantes, e eles brigaram. Nós subimos. A capitã voltou para a máquina, para nos dar tempo.'),
  end: [
    x('There was a white flash, and the building vanished with Captain Hollis inside. It left a crater more than one kilometre wide.', 'Houve um clarão branco, e o prédio sumiu com a capitã Hollis dentro. Deixou uma cratera de mais de um quilômetro.'),
    x('So the machine did hand the problem on. Your people ask me to which world. There is no way to know.', 'A máquina passou o problema adiante, afinal. O pessoal de vocês me pergunta para que mundo. Não há como saber.'),
    x('I have lifted the model off the table. This is where it stood.', 'Tirei a maquete da mesa. Ela ficava aqui.'),
  ],
  cls: x('How the file classes it now', 'Como a ficha o classifica agora'),
  model: x('White card model of a Site in the snow: a main building, a power station with three chimneys, sheds and small trees.', 'Maquete de papelão branco de um Sítio na neve: um prédio principal, uma usina com três chaminés, galpões e árvores pequenas.'),
  machine: x('A drum of black card with green pins in it, and one small white figure standing in front.', 'Um tambor de papelão preto com alfinetes verdes espetados e um bonequinho branco parado na frente.'),
}
const small = () => innerWidth <= 640
/** The four views of the model. The page is laid out from these numbers, so the strings always meet the card. */
const EYES: Record<string, (w: number, h: number) => Eye> = {
  hero: (w) => ({ of: 'site', yaw: 0.2, pitch: small() ? 44 : 34, at: small() ? [0.1, 0, 0.7] : [0, 0, 0.2], scale: small() ? w / 8.4 : Math.min(w / 16.4, 104), ground: -0.4 }),
  side: (w) => ({ of: 'site', yaw: -32, pitch: 21, at: small() ? [1.2, 0.9, 0] : [0, 0.5, 0.2], scale: small() ? w / 9.4 : Math.min(w / 15.2, 116), ground: -0.4 }),
  block: (w) => ({ of: 'block', yaw: -32, pitch: 36, at: [0.35, 0.9, -1.2], scale: w / 5.6, ground: 0 }),
  machine: (w) => ({ of: 'machine', yaw: -24, pitch: 26, at: [0.2, 0.95, 0.5], scale: w / 7, ground: 0 }),
}
/** What each tag is tied to: the roof of the power station, the front door, the mast. */
const KNOT: [number, number, number][] = [[-4.6, 1.75, -1.1], [0.5, 0.62, 0.1], [5.6, 1.92, -2.5]]

export const view = () => readPage({
  id: '1730',
  name: x('What Happened to Site-13?', 'O que Aconteceu com o Sítio-13?'),
  hook: x('A building from another world, found in ruins in Texas. Somebody who worked there tells its story on the model of a Site that this world never built.', 'Um prédio de outro mundo, achado em ruínas no Texas. Quem trabalhou nele conta a história em cima da maquete de um Sítio que este mundo nunca construiu.'),
  author: 'djkaktus',
  acs: {
    contain: 'neutralized', clear: 3, origin: 'ours',
    why: {
      disrupt: x('It came up in the middle of a desert park and did not spread. What is left there is the crater.', 'Surgiu no meio de um parque no deserto e não se espalhou. O que restou ali foi a cratera.'),
      risk: x('While it stood there, most of those who went in died or were lost. Since it left, nothing strange has been seen at the place.', 'Enquanto esteve ali, a maioria de quem entrou morreu ou se perdeu. Depois que ele se foi, não se viu mais nada estranho no lugar.'),
    },
  },
  ours: x('The model, the tags, the card machine, the table and the look of the buildings are SCPVerse creations. In the file Dr. Scott gives an interview and writes nothing. The file is far longer and more violent, and says more about what led to the sabotage; we left that out.', 'A maquete, as etiquetas, a máquina de papelão, a mesa e o desenho dos prédios são criação do SCPVerse. Na ficha, o Dr. Scott dá uma entrevista e não escreve nada. A ficha é muito mais longa e violenta, e conta mais sobre o que levou à sabotagem; deixamos isso de fora.'),
  next: { id: '2000', name: x('Deus Ex Machina', 'Deus Ex Machina'), why: x('Another great place under the ground, kept for the day when everything has failed.', 'Outro lugar enorme debaixo da terra, guardado para o dia em que tudo tiver falhado.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    const num = (cut: string, up: string) => `<span class="m-num" aria-hidden="true"><i><b class="is-cut">${cut}</b>${t(T.cut)}</i><i><b>${up}</b>${t(T.up)}</i></span>`
    return `
    <section class="m-hero"><canvas data-eye="hero" role="img" aria-label="${t(T.model)}"></canvas>
      <h1 class="is-${L === 'en' ? 'en' : 'pt'}">${T.h.map((w) => `<span data-w="${t(w)}">${t(w)}</span>`).join(' ')}</h1></section>
    <section class="m-in"><p class="m-lead">${t(T.what)}</p><div>${ps(T.me)}</div></section>
    <section class="m-two"><div>${num('13', '19')}<h2>${t(T.here)}</h2><p>${t(T.hereP)}</p></div><div>${num('19', '13')}<h2>${t(T.mine)}</h2><p>${t(T.mineP)}</p></div></section>
    <section class="m-side"><canvas data-eye="side" aria-hidden="true"></canvas><i class="m-edge" aria-hidden="true"></i><svg class="m-str" aria-hidden="true"></svg>
      <div class="m-tags">${T.tags.map(([h, q]) => `<div class="m-tag"><h2>${t(h)}</h2><p>${t(q)}</p></div>`).join('')}</div></section>
    <section class="m-out"><div class="m-hole"><h2>${t(T.below)}</h2>${ps(T.belowP)}</div><canvas data-eye="block" aria-hidden="true"></canvas></section>
    <section class="m-mach"><div><h2>${t(T.mach)}</h2>${ps(T.machP)}</div><canvas data-eye="machine" role="img" aria-label="${t(T.machine)}"></canvas><div class="m-run"><h2>${t(T.run)}</h2><p>${t(T.runP)}</p></div></section>
    <section class="m-gone"><div class="m-was"><div>${ps(T.end)}</div><canvas class="m-lift" aria-hidden="true"></canvas></div>
      <div class="m-last"><svg viewBox="0 0 300 120" aria-hidden="true"><path d="M-10 70C40 20 90 118 140 66S190 10 214 40 196 92 232 84 270 62 300 63"/></svg>${p.next.replace('</a>', `<span class="m-go">${t(T.go)} <i aria-hidden="true">→</i></span></a>`)}</div></section>
    <footer class="m-foot"><div><h2>${t(T.cls)}</h2>${p.bar}</div><div class="m-small"><p>${p.credit}</p><p>${p.ours}</p><p class="m-li">${p.source}${p.licence}</p></div></footer>`
  },
  mount: ({ root, reduced, onEnd }) => {
    const pics = [...root.querySelectorAll<HTMLCanvasElement>('canvas[data-eye]')]
    const eyeOf = (c: HTMLCanvasElement) => EYES[c.dataset.eye!](c.clientWidth, c.clientHeight)
    const [hero, side] = pics
    const h1 = root.querySelector<HTMLElement>('h1')!
    const svg = root.querySelector<SVGSVGElement>('.m-str')!
    const tags = [...root.querySelectorAll<HTMLElement>('.m-tag')]
    const lay = () => {
      // the title stands on the snow at the front of the model
      h1.style.top = `${hero.offsetTop + hero.clientHeight / 2 + at(eyeOf(hero), [0, 0, 6.35])[1]}px`
      const box = svg.parentElement!.getBoundingClientRect()
      const lip = side.clientHeight
      const eye = eyeOf(side)
      let d = ''
      tags.forEach((g, i) => {
        const r = g.getBoundingClientRect()
        const [ex, ey] = [r.left - box.left + r.width / 2, r.top - box.top + 24]
        if (small() && i) {
          const q = tags[i - 1].getBoundingClientRect()
          d += `M${q.left - box.left + q.width / 2} ${q.bottom - box.top - 14}L${ex} ${ey}`
          return
        }
        const [kx, ky] = at(eye, small() ? [-0.5, 2.7, -1.1] : KNOT[i])
        const [px, py] = [side.clientWidth / 2 + kx, lip / 2 + ky]
        // slack over the snow, over the lip of the table, then straight down with the weight of the tag
        d += `M${px} ${py}C${px + (ex - px) * 0.1} ${py + (lip - py) * 0.75} ${ex} ${lip - 90} ${ex} ${lip}L${ex} ${ey}`
      })
      svg.innerHTML = `<path class="m-s0" d="${d}"/><path class="m-s1" d="${d}"/><path class="m-s2" d="${d}"/>`
    }
    let undo: (() => void) | null = null
    let was = 0
    const lift = root.querySelector<HTMLCanvasElement>('.m-lift')!
    let seen: IntersectionObserver | null = null
    const paint = () => {
      if (innerWidth === was) return
      was = innerWidth
      undo?.()
      undo = light(pics.map((el) => ({
        el, eye: eyeOf(el),
        done: () => {
          el.classList.add('is-lit')
          if (el !== hero || reduced || seen) return
          // the same model, standing on its place until the reader gets there
          lift.width = el.width
          lift.height = el.height
          lift.getContext('2d')!.drawImage(el, 0, 0)
          if (lift.parentElement!.getBoundingClientRect().top < innerHeight * 0.6) return
          lift.classList.add('is-on')
          seen = new IntersectionObserver((e) => { if (e.some((q) => q.isIntersecting || q.boundingClientRect.top < 0)) { lift.classList.add('is-up'); seen!.disconnect() } }, { rootMargin: '0px 0px -45% 0px' })
          seen.observe(lift.parentElement!)
        },
      })))
      if (!undo) root.classList.add('no-gl')
    }
    lay()
    paint()
    void document.fonts.ready.then(lay)
    let wait = 0
    const size = new ResizeObserver(() => { clearTimeout(wait); wait = window.setTimeout(() => { lay(); paint() }, 200) })
    size.observe(root)
    onEnd(() => { clearTimeout(wait); size.disconnect(); seen?.disconnect(); undo?.() })
  },
  scene: () => {
    const wind = loop('vento', 0.16)
    return { nodes: [], end: () => wind.stop(1) }
  },
})
