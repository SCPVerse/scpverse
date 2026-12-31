// S24. Site-43 cut in half (/site/43). You scroll and the lift goes down. The plan is ours; what each
// place holds comes from the Site-43 dossier and from the files, in our own words.
import './site43.css'
import { gsap } from 'gsap'
import type { View } from '../../router'
import type { Lang } from '../../i18n'
import { room, tr } from '../../ui/room'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { hrefOf } from '../../data/files'
import { hush, note } from '../../audio/sound'
import { cavern, lake, plant, rock, ROOM, surface, who } from './art'

interface Cell { art: string; id?: string; name: Text; line: Text; wide?: boolean }
const cell = (art: string, name: Text, line: Text, id?: string, wide?: boolean): Cell => ({ art, name, line, id, wide })

const RESEARCH: Cell[] = [
  cell('archive', tr('Archives and Revision', 'Arquivos e Revisão'), tr('They read old papers looking for anomalies nobody has noticed yet.', 'Leem papel velho atrás de anomalias que ninguém percebeu ainda.'), undefined, true),
  cell('memetic', tr('Memetics', 'Memética'), tr('Images and phrases that do something to whoever takes them in. They keep a disease you catch by reading, and the sentence that cures it.', 'Imagens e frases que fazem algo com quem entra em contato. Cuidam de uma doença que se pega lendo, e da frase que cura.'), '5382'),
  cell('ghost', tr('Spectrometry', 'Espectrometria'), tr('They do not hunt ghosts. They measure them.', 'Não caçam fantasmas. Medem.')),
]
const LIVE: Cell[] = [
  cell('canteen', tr('Habitation and Sustenance', 'Habitação e Sustento'), tr('Somebody has to remind the researchers to eat.', 'Alguém precisa lembrar os pesquisadores de comer.')),
  cell('train', tr('Vehicle bay', 'Garagem'), tr('A train that swallows what it touches and grows another carriage. It stays uncoupled.', 'Um trem que engole o que encosta nele e ganha mais um vagão. Fica desengatado.'), '6122'),
]
const SMALL: Cell[] = [
  cell('small', tr('The safe', 'O cofre'), tr('Eight age-rating stickers. Put one on a film and the film changes to match.', 'Oito adesivos de classificação indicativa. Cole num filme e o filme muda para combinar.'), '5488'),
  cell('vinyl', tr('Data storage', 'Depósito de dados'), tr('A children’s record with ninety minutes on it. There is room for twenty-two.', 'Um disco infantil com noventa minutos de gravação. Caberiam vinte e dois.'), '6301'),
  cell('tapes', tr('Tape shelf', 'Estante de fitas'), tr('Household hints with Eleonor. Nobody remembers recording it, or buying it.', 'Dicas de casa com a Eleonor. Ninguém lembra de ter gravado, nem de ter comprado.'), '5428'),
]
const STACK: { h: Text; d: number; cells: Cell[] }[] = [
  { h: tr('Security and Containment', 'Segurança e Contenção'), d: 1024, cells: [cell('doors', tr('Thirty-four cells', 'Trinta e quatro celas'), tr('What is locked here is magical, and it leaks. That is why this floor is on top.', 'O que fica trancado aqui é mágico, e vaza. Por isso este andar fica em cima.'), undefined, true)] },
  { h: tr('Applied Occultism', 'Ocultismo Aplicado'), d: 1032, cells: [cell('occult', tr('The laboratory', 'O laboratório'), tr('They swear they are not wizards. They study the leak before passing it on to the floor below.', 'Juram que não são magos. Estudam o que vazou antes de mandar para o andar de baixo.'), undefined, true)] },
  { h: tr('Abatement', 'Tratamento'), d: 1040, cells: [
    cell('mirror', tr('Refinery D', 'Refinaria D'), tr('Philip does the cleaning. The one in the glass goes with him everywhere, and only he can hear it.', 'Philip faz a limpeza. O que mora no vidro vai com ele para todo lado, e só ele escuta.'), '5056'),
    cell('breach', tr('Refinery D, 8 September', 'Refinaria D, 8 de setembro'), tr('Every year, on the same day, the same accident happens again.', 'Todo ano, no mesmo dia, o mesmo acidente acontece de novo.'), '5243'),
    cell('window', tr('The incinerator', 'O incinerador'), tr('Dr. Ilse Reynders has been locked in there since 1943 and has not aged a day. Somebody comes to the window to talk, every day.', 'Ilse Reynders está presa ali desde 1943 e não envelheceu um dia. Todo dia alguém vai até a janela conversar.'), '5616', true),
  ] },
]
const T = {
  en: {
    lead: 'From outside, a water company in a provincial park. Scroll down: the lift goes with you.', ours: 'The plan is an SCPVerse creation. The wiki does not publish the floors.', sign: 'WATER SUPPLY', depth: 'depth',
    lakeH: 'Lake Huron', lakeP: 'There are creatures living on the bottom. The Foundation gave up on catching them in the forties. The peoples of the lakes already knew how to live alongside them.', rockH: 'One kilometre of rock', rockP: 'All the way down there is nothing to see. Somebody in the lift always makes the same joke.',
    f1: 'Research', f2: 'Living quarters and garage', f3: 'Small things', open: 'Open {id}', stackH: 'What leaks, falls', stackP: 'The three floors below are stacked on purpose. The magical waste comes out of the cells, goes through the laboratory and reaches the refinery by gravity.',
    drop: 'Release a drop', again: 'Release another', clean: 'It is just dirty water now. Almost always.', wH: 'And under everything', wP: 'Wynn Rydderech was one of the first directors. He is still down here, building refineries that nobody ordered. They have never found the edge.',
    src: 'Sources', dossier: 'Site-43 dossier, by HarryBlank', back: 'Go up again', lic: 'Files by HarryBlank, Nickthebrick1, AWeirdBird, GremlinGroup, Grigori Karpin and LORDXVNV, CC BY-SA 3.0. Drawings and text here: SCPVerse.',
  },
  'pt-BR': {
    lead: 'Por fora, uma companhia de água num parque. Role para baixo: o elevador desce com você.', ours: 'A planta é criação do SCPVerse. A wiki não publica os andares.', sign: 'COMPANHIA DE ÁGUA', depth: 'profundidade',
    lakeH: 'Lago Huron', lakeP: 'Há criaturas vivendo no fundo. A Fundação desistiu de capturá-las nos anos quarenta. Os povos dos lagos já sabiam conviver com elas.', rockH: 'Um quilômetro de rocha', rockP: 'A descida inteira não tem nada para ver. Alguém no elevador sempre faz a mesma piada.',
    f1: 'Pesquisa', f2: 'Alojamento e garagem', f3: 'Coisas pequenas', open: 'Abrir o {id}', stackH: 'O que vaza, cai', stackP: 'Os três andares abaixo foram empilhados de propósito. O resíduo mágico sai das celas, passa pelo laboratório e chega à refinaria pela gravidade.',
    drop: 'Soltar uma gota', again: 'Soltar outra', clean: 'Agora é só água suja. Quase sempre.', wH: 'E embaixo de tudo', wP: 'Wynn Rydderech foi um dos primeiros diretores. Continua aqui embaixo, construindo refinarias que ninguém encomendou. Nunca acharam onde termina.',
    src: 'Fontes', dossier: 'Dossiê do Site-43, de HarryBlank', back: 'Subir de volta', lic: 'Fichas de HarryBlank, Nickthebrick1, AWeirdBird, GremlinGroup, Grigori Karpin e LORDXVNV, CC BY-SA 3.0. Desenhos e texto daqui: SCPVerse.',
  },
}

export function site43View(): View {
  return room('s43', tr('Inside Site-43', 'Por dentro do Site-43'), (main, L, end) => {
    const t = T[L]
    const calm = reducedMotion()
    const cellHtml = (c: Cell, l: Lang) => {
      const art = `<svg viewBox="0 0 480 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${ROOM[c.art]()}</svg>`
      const text = `<span class="c-t"><b>${esc(c.name[l])}</b><span>${esc(c.line[l])}</span>${c.id ? `<em>${t.open.replace('{id}', `SCP-${c.id}`)}</em>` : ''}</span>`
      const cls = `c${c.wide ? ' is-wide' : ''}`
      return c.id ? `<a class="${cls}" href="${hrefOf(c.id)}">${art}${text}</a>` : `<div class="${cls}">${art}${text}</div>`
    }
    const floor = (h: string, d: number, cells: Cell[]) => `<section class="fl" data-d="${d}"><h2>${esc(h)}</h2><div class="cs">${cells.map((c) => cellHtml(c, L)).join('')}</div></section>`
    main.innerHTML = `
      <div class="lift" aria-hidden="true"><div class="car"><svg viewBox="0 0 80 110">${`<rect width="80" height="110" fill="#ffe9a8"/><rect y="98" width="80" height="12" fill="#2b1713"/>`}${who(26, 99, 72, '#fff0dc', '#8a5236')}${who(56, 99, 78, '#c43c2c', '#e0ac84', '#5a2b1e')}</svg><output></output></div></div>
      <header class="top" data-d="0"><div class="top-t"><h1>Site-43</h1><p>${t.lead}</p><p class="ours">${t.ours}</p></div>${surface()}${plant(t.sign)}</header>
      <section class="lk" data-d="0">${lake()}<a class="note" href="${hrefOf('5494')}"><b>${t.lakeH}</b><span>${t.lakeP}</span><em>${t.open.replace('{id}', 'SCP-5494')}</em></a></section>
      <section class="rk" data-d="140">${rock()}<div class="note"><b>${t.rockH}</b><span>${t.rockP}</span></div></section>
      <div class="site">
        ${floor(t.f1, 1000, RESEARCH)}${floor(t.f2, 1008, LIVE)}${floor(t.f3, 1016, SMALL)}
        <div class="stack"><div class="st-h"><div><h2>${t.stackH}</h2><p>${t.stackP}</p></div><button type="button" class="drop-b">${t.drop}</button></div>
          ${STACK.map((s) => floor(s.h[L], s.d, s.cells)).join('')}
          <div class="pipe" aria-hidden="true"><i></i></div><p class="clean" role="status"></p></div>
      </div>
      <section class="cv" data-d="1100">${cavern()}<a class="note" href="${hrefOf('5520')}"><b>${t.wH}</b><span>${t.wP}</span><em>${t.open.replace('{id}', 'SCP-5520')}</em></a></section>
      <footer class="end"><button type="button" class="up">${t.back}</button><p><a href="https://scp-wiki.wikidot.com/secure-facility-dossier-site-43" target="_blank" rel="noopener noreferrer">${t.dossier}${newTab()}</a></p><p>${t.lic}</p></footer>`

    // the lift reads the depth from the marks on each section
    const marks = [...main.querySelectorAll<HTMLElement>('[data-d]')]
    const out = main.querySelector<HTMLOutputElement>('.car output')!
    const car = main.querySelector<HTMLElement>('.car')!
    const nf = new Intl.NumberFormat(L)
    let last = -1
    const read = () => {
      const c = car.getBoundingClientRect()
      const y = c.top + c.height / 2
      let v = 0
      for (let i = 0; i < marks.length; i++) {
        const r = marks[i].getBoundingClientRect()
        if (r.top > y) break
        const a = Number(marks[i].dataset.d)
        const b = Number(marks[i + 1]?.dataset.d ?? 1180)
        v = a + (b - a) * Math.min(1, (y - r.top) / r.height)
      }
      v = Math.round(v)
      if (v === last) return
      last = v
      out.textContent = `${nf.format(v)} m`
    }
    read()
    addEventListener('scroll', read, { passive: true })
    addEventListener('resize', read)
    end(() => {
      removeEventListener('scroll', read)
      removeEventListener('resize', read)
    })

    // the drop
    const stack = main.querySelector<HTMLElement>('.stack')!
    const drop = stack.querySelector<HTMLElement>('.pipe i')!
    const pipe = stack.querySelector<HTMLElement>('.pipe')!
    const said = stack.querySelector<HTMLElement>('.clean')!
    const btn = stack.querySelector<HTMLButtonElement>('.drop-b')!
    let fall: gsap.core.Timeline | null = null
    btn.addEventListener('click', () => {
      fall?.kill()
      said.textContent = ''
      const h = pipe.clientHeight - 34
      note({ f: 620, to: 180, dur: 0.22, vol: 0.12 })
      const done = () => {
        said.textContent = t.clean
        btn.textContent = t.again
        hush({ f: 900, to: 240, dur: 0.5, vol: 0.12 })
        note({ f: 340, to: 120, dur: 0.3, vol: 0.12 })
      }
      if (calm) {
        gsap.set(drop, { y: h, opacity: 1, backgroundColor: '#9adbe0' })
        done()
        said.scrollIntoView({ block: 'center' })
        return
      }
      const from = scrollY
      const to = scrollY + said.getBoundingClientRect().top - innerHeight * 0.6
      const cam = { y: from }
      let free = false
      const letGo = () => { free = true }
      addEventListener('wheel', letGo, { once: true, passive: true })
      addEventListener('touchmove', letGo, { once: true, passive: true })
      fall = gsap.timeline({ onComplete: done })
        .set(drop, { y: 0, opacity: 1, backgroundColor: '#ff4fae', scale: 1 })
        .to(drop, { y: h, duration: 4.6, ease: 'power1.in' }, 0)
        .to(cam, { y: to, duration: 4.6, ease: 'power1.in', onUpdate: () => { if (!free) scrollTo({ top: cam.y, behavior: 'instant' }) } }, 0)
        .to(drop, { backgroundColor: '#f2b632', duration: 0.8, onStart: () => note({ f: 420, to: 260, dur: 0.18, vol: 0.09 }) }, 2.2)
        .to(drop, { backgroundColor: '#9adbe0', duration: 0.8, onStart: () => note({ f: 300, to: 200, dur: 0.18, vol: 0.09 }) }, 3.5)
        .to(drop, { scaleX: 1.5, scaleY: 0.5, duration: 0.14, yoyo: true, repeat: 1 })
    })
    end(() => fall?.kill())
    main.querySelector('.up')!.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' }))

    if (!calm) {
      const loops = [
        gsap.fromTo(main.querySelector('.pan'), { x: 60, y: -12 }, { x: -110, y: 30, duration: 11, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
        gsap.to(main.querySelector('.pan-t'), { rotation: 9, svgOrigin: '842 470', duration: 2.2, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
        gsap.fromTo(main.querySelector('.dg'), { x: 0 }, { x: 14, duration: 5, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
        gsap.fromTo(main.querySelector('.gh'), { y: 4 }, { y: -10, duration: 3, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
        gsap.fromTo(main.querySelectorAll('.fla'), { scaleY: 0.94, transformOrigin: '50% 100%' }, { scaleY: 1.05, transformOrigin: '50% 100%', duration: 0.7, repeat: -1, yoyo: true, stagger: 0.2, ease: 'sine.inOut' }),
      ]
      end(() => loops.forEach((l) => l.kill()))
      const pipes = main.querySelectorAll<SVGPathElement>('.grow path')
      const io = new IntersectionObserver((e) => {
        if (!e.some((x) => x.isIntersecting)) return
        io.disconnect()
        gsap.fromTo(pipes, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 5, stagger: 1.1, ease: 'none' })
      }, { threshold: 0.3 })
      gsap.set(pipes, { strokeDasharray: 1, strokeDashoffset: 1 })
      io.observe(main.querySelector('.cv')!)
      end(() => io.disconnect())
    }
  })
}
