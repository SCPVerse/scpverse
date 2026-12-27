// SCP-017 to read: the film of the cell on a light table, told by whoever develops it and never went in. In a negative light and
// dark change places, and here that is the rule of the file itself: the room is black because it is full of light, and the
// figure is the only clear thing. Limits: nobody goes in except to change lamps; it is not a child, has no face and does not
// chase people; the file says "object", so nothing here says that a person vanished. The reader's own shadow is for the end.
import './r017.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { develop, type Shot } from './r017-film'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('The light never goes out', 'Aqui a luz não apaga'),
  what: x('SCP-017 is a figure made of smoke, shaped like a person and about 80 centimetres tall. If something casts a shadow on it, it leaps at that thing and covers it completely. Then it goes back to its usual size, and the thing is gone.', 'O SCP-017 é um vulto de fumaça, com forma de gente e uns 80 centímetros de altura. Se alguma coisa faz sombra nele, ele salta em cima dessa coisa e a cobre inteira. Depois volta ao tamanho de sempre, e a coisa some.'),
  me: x('It is kept locked up by the Foundation, which puts away what science cannot explain. There is a camera on the wall of the cell, and I develop the film. This is my table: it lights up from below, so that the photos can be seen. I have never been in the cell.', 'Quem o mantém preso é a Fundação, que guarda o que a ciência não explica. Há uma câmera na parede da cela, e eu revelo o filme. Esta é a minha mesa: ela acende por baixo, para dar para ver as fotos. Na cela eu nunca entrei.'),
  neg: x('This is a negative: whatever was bright comes out black, and whatever was dark comes out clear.', 'Isto é um negativo: o que era claro sai preto, e o que era escuro sai claro.'),
  pos: x('The same photo with light and dark in their places. There is no dark corner in the room.', 'A mesma foto, com o claro e o escuro no lugar. Não há canto escuro na sala.'),
  lamps: x('The discs are floodlights, on the walls, the ceiling and the floor. The light comes from every side.', 'Os discos são holofotes, nas paredes, no teto e no chão. A luz vem de todos os lados.'),
  him: x('The small smudge is SCP-017, in a clear one-metre acrylic box, hung in the middle of the room.', 'A mancha pequena é o SCP-017, numa caixa de acrílico transparente de um metro, pendurada no meio da sala.'),
  flip: x('See the room as it is', 'Ver a sala como ela é'),
  back: x('Back to the negative', 'Voltar ao negativo'),
  suit: x('People go in for one reason only: to change a lamp. They wear a suit that reflects light from head to foot, and they may not walk in front of a floodlight that is on, or their shadow would fall on it. Another team spends the day watching the lamps and the emergency generator.', 'Só se entra lá por um motivo: trocar lâmpada. A pessoa veste uma roupa que reflete luz da cabeça aos pés e não pode passar na frente de um holofote aceso, para não fazer sombra nele. Outra equipe passa o dia vigiando as lâmpadas e o gerador de emergência.'),
  zoom: x('With the magnifying glass I look for something under the smoke. The Foundation has looked as well. It found nothing, and still does not rule it out. The body is like that of a small child, but there is no face, and no feature to tell it by.', 'Com a lupa, procuro alguma coisa debaixo da fumaça. A Fundação também já procurou. Não achou nada, mas ainda não descarta que haja. O corpo lembra o de uma criança pequena, só que não tem rosto nem traço nenhum que o identifique.'),
  end: [
    x('This is the last photo on the roll. It is small, so lean in over the table.', 'Esta é a última foto do rolo. É pequena, então se incline sobre a mesa.'),
    x('I switched on the lamp behind you. Look where your shadow falls.', 'Acendi a lâmpada que fica atrás de você. Olhe onde cai a sua sombra.'),
  ],
  a: x('Negative of the cell: a black room and a small clear figure inside a box.', 'Negativo da cela: uma sala preta e um vulto claro e pequeno dentro de uma caixa.'),
  aPos: x('The same photo with light and dark in their places: a blinding white room and a small dark figure.', 'A mesma foto com o claro e o escuro no lugar: uma sala branca de tanta luz e um vulto escuro e pequeno.'),
  aZoom: x('The clear figure enlarged: smoke in the shape of a body, with no face.', 'O vulto claro ampliado: fumaça em forma de corpo, sem rosto.'),
}
const ROLL: { shot: Shot; t: Text; a?: Text }[] = [
  { shot: 'still', t: x('Small, standing still.', 'Pequeno, parado.') },
  { shot: 'still', t: x('The same.', 'Igual.') },
  { shot: 'shade', t: x('Something got in front of a floodlight. I cannot tell what it was. Its shadow reached the box.', 'Uma coisa ficou na frente de um holofote. Não sei dizer o que era. A sombra dela chegou à caixa.'), a: x('Negative: a shape with no name near a lamp, and a pale band of shadow from it to the box.', 'Negativo: uma forma sem nome perto de uma lâmpada, e uma faixa clara de sombra que vai dela até a caixa.') },
  { shot: 'leap', t: x('This is it, on top of the thing.', 'Este é ele, em cima da coisa.'), a: x('Negative: a huge clear cloud covers half of the room.', 'Negativo: uma nuvem clara e enorme cobre metade da sala.') },
  { shot: 'still', t: x('The room is as it was in photo 11. There is no trace of the thing.', 'A sala está como na foto 11. Da coisa não sobrou vestígio.') },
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
  ours: x('Whoever develops the film, the camera, every photo, the thing that got in front of the light, the magnifying glass and the lamp behind you are SCPVerse creations. The file mentions footage of it, but does not describe it.', 'Quem revela o filme, a câmera, todas as fotos, a coisa que ficou na frente da luz, a lupa e a lâmpada atrás de você são criação do SCPVerse. A ficha fala de uma filmagem dele, mas não a descreve.'),
  next: { id: '1983', name: x('Doorway to Nowhere', 'Porta para Lugar Nenhum'), why: x('They sent a camera in there too. The picture cut out at the door.', 'Lá também entraram com uma câmera. A imagem sumiu na porta.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const words = (k: Text) => t(k).replace('SCP-017', '<span class="k-nb">SCP-017</span>')
    return `
    <div class="k-lead k-film"><h1>${t(T.h)}</h1></div>
    <p class="k-what">${words(T.what)}</p><p class="k-me">${t(T.me)}</p>
    <section class="k-one">
      <div class="k-big k-film">${edge('SCP-017')}<div class="k-f">${shot('still', 3, t(T.a))}${shot('still', 3, t(T.aPos), 'data-pos="1" class="k-pos"')}</div>${edge('1')}</div>
      <div class="k-side"><p class="k-say0" aria-live="polite">${t(T.neg)}</p><p class="k-l1">${t(T.lamps)}</p><p class="k-l2">${words(T.him)}</p><button type="button" class="k-flip" aria-pressed="false">${t(T.flip)}</button></div>
    </section>
    <p class="k-suit">${t(T.suit)}</p>
    <ol class="k-roll">${ROLL.map((r, i) => `<li><div class="k-film">${edge(String(i + 11))}<div class="k-f">${shot(r.shot, i * 5 + 1, t(r.a ?? T.a))}</div></div><p>${t(r.t)}</p></li>`).join('')}</ol>
    <section class="k-glass"><div class="k-lupa"><div class="k-lens">${shot('still', 3, t(T.aZoom), 'data-zoom="3.7" data-x="0" data-y="0.02"')}</div></div><p>${t(T.zoom)}</p></section>
    <section class="k-bag">${p.bar}</section>
    <section class="k-end"><div class="k-say">${T.end.map((q) => `<p>${t(q)}</p>`).join('')}</div>
      <div class="k-last k-film">${edge('36')}<div class="k-f">${shot('still', 8, t(T.a))}</div></div>
      <svg class="k-you" viewBox="0 0 1600 1500" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="M806 20C922 14 1012 96 1022 214C1030 316 1000 398 944 452C950 500 984 534 1044 556C1190 604 1420 640 1530 760C1640 860 1720 1000 1800 1600H-200C-120 1080 -40 940 60 850C200 730 470 690 590 596C628 560 658 520 656 458C606 404 578 322 586 226C596 108 690 24 806 20Z"/></svg>
      <footer class="k-foot"><div class="k-cut k-film">${p.next}</div><p>${p.credit}</p><p>${p.ours}</p><p class="k-li">${p.source}${p.licence}</p></footer>
    </section>`
  },
  mount: ({ root, L, reduced, later, onEnd }) => {
    let was = 0
    const run = () => { if (root.clientWidth !== was) { was = root.clientWidth; root.classList.toggle('has-film', develop(root)) } }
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
    // your shadow: it comes in as you arrive, and leans with the mouse
    const end = root.querySelector<HTMLElement>('.k-end')!
    const you = root.querySelector<SVGElement>('.k-you')!
    let raf = 0
    let lean = 0
    const place = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        const r = end.getBoundingClientRect()
        const far = Math.min(1, Math.max(0, (r.top + innerHeight * 0.1) / (innerHeight * 0.8)))
        you.style.transform = `translate(${lean}px, ${far * 300}px)`
      })
    }
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { lean = (e.clientX / innerWidth - 0.5) * 150; place() } }
    if (!reduced) {
      addEventListener('scroll', place, { passive: true })
      root.addEventListener('pointermove', move)
      place()
    }
    onEnd(() => { cancelAnimationFrame(raf); clearTimeout(wait); size.disconnect(); removeEventListener('scroll', place); root.removeEventListener('pointermove', move) })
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
