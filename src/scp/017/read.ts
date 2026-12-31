// SCP-017 to read: the film of the cell on a light table, and nobody speaks: each photo has a line with a fact. In a negative light
// and dark change places, and here that is the rule of the file itself: the room is black because it is full of light, and the
// figure is the only clear thing. Limits: nobody goes in except to change lamps; it is not a child, has no face and does not
// chase people; the file says "object", so nothing here says that a person vanished. The reader's own shadow is for the end.
import './style.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { develop, type Shot } from './film'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('The light never goes out', 'Aqui a luz não apaga'),
  what: x('No shadow may fall on this figure of smoke. It is about 80 centimetres tall and shaped like a person. If anything shades it, it leaps on that thing at once, covers it whole and goes back to the size it was. Whatever was covered is gone.', 'Nenhuma sombra pode cair neste vulto de fumaça. Ele tem uns 80 centímetros e forma de gente. Se algo lhe faz sombra, na mesma hora ele salta em cima, cobre inteiro e volta ao tamanho de antes. O que foi coberto some.'),
  neg: x('This is a negative: whatever was bright comes out black, and whatever was dark comes out clear.', 'Isto é um negativo: o que era claro sai preto, e o que era escuro sai claro.'),
  pos: x('The same photo with light and dark in their places. There is no dark corner in the room.', 'A mesma foto, com o claro e o escuro no lugar. Não há canto escuro na sala.'),
  lamps: x('The discs are powerful arc floodlights, on the walls, the ceiling and the floor, all aimed at the box. It is lit from every side, all the time.', 'Os discos são holofotes fortes, de arco, nas paredes, no teto e no chão, todos virados para a caixa. A luz vem de todos os lados, o tempo todo.'),
  him: x('The small smudge is SCP-017, in a clear acrylic box of 100 by 50 by 50 cm, hung in the middle of the room.', 'A mancha pequena é o SCP-017, numa caixa de acrílico transparente de 100 por 50 por 50 cm, pendurada no meio da sala.'),
  flip: x('See the room as it is', 'Ver a sala como ela é'),
  back: x('Back to the negative', 'Voltar ao negativo'),
  suit: x('The room is concrete, six metres by six and four metres high. People go in for one reason only: to change a lamp. They wear a suit that reflects light from head to foot, and they are warned not to step in front of a floodlight that is on.', 'A sala é de concreto, com seis metros por seis e quatro de altura. Só se entra lá por um motivo: trocar lâmpada. A pessoa veste uma roupa que reflete luz da cabeça aos pés e é avisada para não passar na frente de um holofote aceso.'),
  watch: x('A team in the control room watches the floodlights and the emergency generator. A lamp burnt out, or the generator has a problem? The team calls for repairs at once.', 'Na sala de controle, uma equipe vigia os holofotes e o gerador de emergência. Queimou uma lâmpada, ou o gerador deu problema? A equipe chama o conserto na mesma hora.'),
  zoom: x('The body is like that of a small child, with no feature to tell it by. It seems to be made of a shroud of shadow, like smoke. The Foundation has looked for something underneath. It found nothing, and still does not rule it out.', 'O corpo lembra o de uma criança pequena, sem nenhum traço que o identifique. Parece feito de um manto de sombra, como fumaça. A Fundação já procurou alguma coisa ali debaixo. Não achou nada, e ainda não descarta que haja.'),
  end: x('The last photo is small. Lean in over the table, and look where your shadow falls.', 'A última foto é pequena. Incline-se sobre a mesa e olhe onde cai a sua sombra.'),
  a: x('Negative of the cell: a black room and a small clear figure inside a box.', 'Negativo da cela: uma sala preta e um vulto claro e pequeno dentro de uma caixa.'),
  aPos: x('The same photo with light and dark in their places: a blinding white room and a small dark figure.', 'A mesma foto com o claro e o escuro no lugar: uma sala branca de tanta luz e um vulto escuro e pequeno.'),
  then: x('Next file to read', 'Próxima ficha para ler'),
  aZoom: x('The clear figure enlarged: smoke in the shape of a body, with no face.', 'O vulto claro ampliado: fumaça em forma de corpo, sem rosto.'),
}
const ROLL: { shot: Shot; f: string; t: Text; a?: Text }[] = [
  { shot: 'still', f: '5', t: x('Light from every side.', 'Luz de todos os lados.') },
  { shot: 'shade', f: '15', t: x('The ladder for changing a lamp was left in front of a floodlight. Its shadow reaches the box, and in the negative it comes out bright.', 'A escada de trocar lâmpada ficou na frente de um holofote. A sombra dela chega à caixa e, no negativo, sai clara.'), a: x('Negative: a stepladder stands on the floor in front of a floodlight, with a new lamp on top. Its shadow comes out bright, runs along the floor and reaches the box.', 'Negativo: uma escada de abrir está de pé no chão, na frente de um holofote, com uma lâmpada nova em cima. A sombra dela sai clara, corre pelo chão e chega à caixa.') },
  { shot: 'leap', f: '15 16', t: x('At once, and very fast, it leaps on the thing that cast the shadow and covers it whole.', 'Na mesma hora, e muito rápido, ele salta na coisa que fez a sombra e a cobre inteira.'), a: x('Negative: the box is empty. The smoke is all over the ladder, and the steps can still be made out through it.', 'Negativo: a caixa está vazia. A fumaça está por toda a escada, e ainda dá para ver os degraus por baixo.') },
  { shot: 'still', f: '17', t: x('It goes back to its usual size. Of the thing there is no trace.', 'Volta ao tamanho de antes. Da coisa não sobra vestígio.') },
]
const shot = (s: Shot, seed: number, a: string, more = '') => `<canvas data-shot="${s}" data-seed="${seed}" role="img" aria-label="${a}" ${more}></canvas>`
const edge = (n: string) => `<span class="k-n" aria-hidden="true">${n}</span>`

export const view = () => readPage({
  id: '017',
  name: x('Shadow Person', 'Homem Sombra'),
  hook: x('A figure of smoke that must never be in the shade. Look at the film of its cell, photo by photo.', 'Um vulto de fumaça que nunca pode ficar na sombra. Veja o filme da cela dele, foto por foto.'),
  author: 'Sam Swicegood (CityToast)',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('It only reaches whatever casts a shadow on it.', 'Só alcança o que faz sombra nele.'),
      risk: x('What it covers vanishes without a trace. The file says “object” and does not say what would become of a person.', 'O que ele cobre some sem deixar vestígio. A ficha fala em “objeto” e não diz o que aconteceria com uma pessoa.'),
    },
  },
  ours: x('The drawings of the photos, the ladder that casts the shadow in them (the file only says that people go in to change lamps, and does not say what casts a shadow), the light table, the round close-up and your shadow at the end are SCPVerse creations. The file has one picture, taken from footage of it.', 'Os desenhos das fotos, a escada que faz sombra neles (a ficha só diz que se entra para trocar lâmpada, e não diz o que faz sombra), a mesa de luz, a ampliação redonda e a sua sombra no fim são criação do SCPVerse. A ficha tem uma imagem só, tirada de uma filmagem dele.'),
  left: [x('A last note sends anyone with BETA clearance or higher to a separate document, #017-1.', 'Uma nota no fim manda quem tem autorização BETA ou mais alta ler um documento à parte, o #017-1.')],
  kin: [
    { id: '173', name: x('The Sculpture', 'A Escultura'), why: x('There, the eyes may not leave it. Here, the light may not.', 'Lá, é o olhar que não pode sair de cima. Aqui, é a luz.') },
    // written here so that the automatic line, which makes the roar the cause, is not added below: the test log does not say that
    { id: '682', name: x('Hard-to-Destroy Reptile', 'O Réptil Difícil de Destruir'), why: x('682 roared, and the shadow seemed to stumble and went to a far corner.', 'O 682 rugiu, e a sombra pareceu tropeçar e foi para um canto.') },
  ],
  next: { id: '1983', name: x('Doorway to Nowhere', 'Porta para Lugar Nenhum'), why: x('They sent a camera in there. The picture cut out at the door.', 'Lá entraram com uma câmera. A imagem sumiu na porta.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const words = (k: Text) => t(k).replace('SCP-017', '<span class="k-nb">SCP-017</span>')
    return `
    <div class="k-lead k-film">${edge('SCP-017')}<h1>${t(T.h)}</h1></div>
    <p class="k-what" data-f="11 13 15 16 17">${words(T.what)}</p>
    <section class="k-one">
      <div class="k-big k-film">${edge('SCP-017')}<div class="k-f">${shot('still', 3, t(T.a))}${shot('still', 3, t(T.aPos), 'data-pos="1" class="k-pos"')}</div>${edge('1')}</div>
      <div class="k-side"><p class="k-say0" aria-live="polite">${t(T.neg)}</p><p class="k-l1" data-f="4 5">${t(T.lamps)}</p><p class="k-l2" data-f="2">${words(T.him)}</p><button type="button" class="k-flip" aria-pressed="false">${t(T.flip)}</button></div>
    </section>
    <div class="k-suit"><p data-f="3 8 9 10">${t(T.suit)}</p><p data-f="6 7">${t(T.watch)}</p></div>
    <ol class="k-roll">${ROLL.map((r, i) => `<li class="is-${r.shot}"><div class="k-film">${edge(String(i + 11))}<div class="k-f">${shot(r.shot, i * 5 + 1, t(r.a ?? T.a))}</div></div><p data-f="${r.f}">${t(r.t)}</p></li>`).join('')}</ol>
    <section class="k-glass"><div class="k-lupa"><div class="k-lens">${shot('still', 3, t(T.aZoom), 'data-zoom="3.7" data-x="0" data-y="0.02"')}</div></div><p data-f="12 13 14">${t(T.zoom)}</p></section>
    <section class="k-bag" data-f="1">${p.bar}</section>
    <section class="k-end"><div class="k-say"><p>${t(T.end)}</p></div>
      <div class="k-last k-film">${edge('36')}<div class="k-f">${shot('still', 8, t(T.a))}</div></div>
      <svg class="k-you" viewBox="0 0 1600 1500" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M806 20C922 14 1012 96 1022 214C1030 316 1000 398 944 452C950 500 984 534 1044 556C1190 604 1420 640 1530 760C1640 860 1720 1000 1800 1600H-200C-120 1080 -40 940 60 850C200 730 470 690 590 596C628 560 658 520 656 458C606 404 578 322 586 226C596 108 690 24 806 20Z"/></svg>
      <footer class="k-foot"><div class="k-cut k-film">${p.next.replace('<b>', `<span class="k-then">${t(T.then)}</span><b>`)}</div><div class="k-txt"><div data-f="19">${p.left}</div><p>${p.credit}</p><p data-f="18">${p.ours}</p><p class="k-li">${p.source}${p.licence}</p></div></footer>
    </section>`
  },
  mount: ({ root, L, reduced, later, onEnd }) => {
    let was = 0
    let busy: (() => void) | null = null
    const run = () => {
      if (busy || root.clientWidth === was) return
      was = root.clientWidth
      busy = develop(root, (ok) => { busy = null; root.classList.toggle('has-film', ok); run() })
    }
    later(30, run)
    let wait = 0
    const size = new ResizeObserver(() => { clearTimeout(wait); wait = window.setTimeout(run, 200) })
    size.observe(root)
    const flip = root.querySelector<HTMLButtonElement>('.k-flip')!
    const big = root.querySelector<HTMLElement>('.k-one')!
    const set = (on: boolean) => {
      big.classList.toggle('is-pos', on)
      flip.setAttribute('aria-pressed', String(on))
      flip.textContent = (on ? T.back : T.flip)[L]
      root.querySelector('.k-say0')!.textContent = (on ? T.pos : T.neg)[L]
      const [neg, pos] = big.querySelectorAll('canvas')
      neg.toggleAttribute('aria-hidden', on)
      pos.toggleAttribute('aria-hidden', !on)
    }
    flip.addEventListener('click', () => {
      set(!big.classList.contains('is-pos'))
      // on a phone the photo may have gone past: bring it back, or the change happens out of sight
      const r = big.getBoundingClientRect()
      if (r.top < -r.height * 0.3) scrollBy({ top: r.top - 12, behavior: reduced ? 'instant' : 'smooth' })
    })
    big.querySelectorAll('canvas')[1].setAttribute('aria-hidden', 'true')
    // your shadow: it comes in as you arrive, and leans with the mouse or the finger, the head far more than the shoulders.
    // The photos never answer it: nobody is covered here
    const end = root.querySelector<HTMLElement>('.k-end')!
    const you = root.querySelector<SVGElement>('.k-you')!
    let raf = 0
    let lean = 0
    const place = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = end.getBoundingClientRect()
        const far = Math.min(1, Math.max(0, (r.top + innerHeight * 0.1) / (innerHeight * 0.8)))
        // it leans about the shoulders, 800 down in the drawing of 1600 by 1500, however large the drawing came out
        const s = getComputedStyle(you)
        you.style.transformOrigin = `50% ${Math.round(800 * Math.max(parseFloat(s.width) / 1600, parseFloat(s.height) / 1500))}px`
        you.style.transform = `translate(${Math.round(lean * innerWidth * 0.08)}px, ${Math.round(far * 300)}px) skewX(${(-18 * lean).toFixed(1)}deg)`
      })
    }
    const toward = (x: number) => { lean = x / innerWidth - 0.5; place() }
    // a finger that scrolls stops sending pointer events, so it is followed by its touches
    const move = (e: PointerEvent) => { if (e.pointerType !== 'touch') toward(e.clientX) }
    const touch = (e: TouchEvent) => toward(e.touches[0].clientX)
    const hands = ['touchstart', 'touchmove'] as const
    if (!reduced) {
      addEventListener('scroll', place, { passive: true })
      root.addEventListener('pointermove', move)
      hands.forEach((n) => root.addEventListener(n, touch, { passive: true }))
      place()
    }
    onEnd(() => { busy?.(); cancelAnimationFrame(raf); clearTimeout(wait); size.disconnect(); removeEventListener('scroll', place); root.removeEventListener('pointermove', move); hands.forEach((n) => root.removeEventListener(n, touch)) })
  },
  // the hum of the table's own tubes
  scene: (c, out) => {
    const g = c.createGain()
    g.gain.value = 0.02
    g.connect(out)
    const nodes = [120, 240.6].map((hz, i) => {
      const o = c.createOscillator()
      o.frequency.value = hz
      const v = c.createGain()
      v.gain.value = i ? 0.35 : 1
      o.connect(v).connect(g)
      o.start()
      return o
    })
    return { nodes }
  },
})
