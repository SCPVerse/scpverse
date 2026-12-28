// SCP-067 to read: a shopping list in which every sentence has two owners. It starts as what the man meant to write, in plain
// upright letters, and halfway through it is the pen's, in its perfect slanted hand. His part gets shorter each time: six words,
// one word, two letters, one letter, none. The stroke of the last word does not stop: it runs down the page and becomes a drawing
// as wide as the screen. Only after it does he have sentences that nobody turns away.
// The hand belongs to the pen from the moment he holds it: his half is what he meant to write, never what he wrote.
// Left out: the taste of blood, the winged creature, the monkey. "He could have stopped" is kept for the last line:
// not in the hook, the class or the first screen.
import './r067.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { pen, tree } from './r067-ink'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** Before the bar, what he meant to put down; after it, what came out. */
const LIST = [
  x('Milk, bread, coffee |and the licence plate of the car I had last year.', 'Leite, pão, café |e a placa do carro que eu tinha no ano passado.'),
  x('An ordinary pen, |because this one, SCP-067, takes the arm of whoever holds it, from the elbow down, and the hand writes by itself.', 'Uma caneta comum, |porque esta, a SCP-067, toma o braço de quem a segura, do cotovelo para baixo, e a mão escreve sozinha.'),
  x('A dozen eggs |was what I meant to put here when that plate came out, and I had forgotten it.', 'Doze ovos |era o que eu ia pôr aqui quando saiu aquela placa, que eu já tinha esquecido.'),
  x('Some rice, |and my full name, my age, my fear of lifts.', 'Arroz, |e o meu nome inteiro, a minha idade, o meu medo de elevador.'),
  x('Beans |like my grandmother’s, and the tree in her yard, the one with the crooked branch, cut down when I was nine.', 'Feijão |como o da minha avó, e a árvore do quintal dela, a do galho torto, que cortaram quando eu tinha nove anos.'),
  x('Ink |is not needed: this pen never runs dry, and nobody has found where it keeps any. The ink is a kind that would soon ruin another pen.', 'Tinta |não precisa: esta caneta não seca, e ninguém achou onde a tinta fica. É uma tinta que logo estragaria outra caneta.'),
  x('Tea|, and last year’s crash, and the other car, which was blue. I had lost that too.', 'Chá|, e a batida do ano passado, e o outro carro, que era azul. Isso eu também tinha perdido.'),
  x('Re|searchers will analyse this list, like everything this pen writes or draws. The pen is kept in a wooden box lined with felt, with a cork on its tip, because the tip goes through skin at a light touch.', 'Pe|squisadores vão analisar esta lista, como tudo que esta caneta escreve ou desenha. A caneta fica guardada numa caixa de madeira forrada de feltro, com uma rolha na ponta, porque a ponta fura a pele com pouca força.'),
  x('I| never learned to draw, and the hand is making a drawing.', 'E|u nunca aprendi a desenhar, e a mão está fazendo um desenho.'),
]
const LAST = [x('I feel the paper, the tip, every curve, and the line of this word', 'Sinto o papel, a ponta, cada curva, e o traço desta palavra'), x('continues', 'continua')]
const T = {
  back: x('The pen finished, and the hand is mine again.', 'A caneta terminou, e a mão voltou a ser minha.'),
  tree: x('It is my grandmother’s tree, crooked branch and all.', 'É a árvore da minha avó, com o galho torto e tudo.'),
  say: x('They say that whoever holds this pen loses command of the arm. I was loving the drawing.', 'Dizem que quem segura esta caneta perde o comando do braço. Eu estava amando o desenho.'),
  end: x('I could have stopped.', 'Eu podia ter parado.'),
}

export const view = () => readPage({
  id: '067',
  name: x('The Artist’s Pen', 'A Caneta do Artista'),
  hook: x('An old fountain pen that takes the hand of whoever holds it and writes what the person had forgotten. Read the shopping list to the end of the line.', 'Uma caneta antiga que toma a mão de quem a segura e escreve o que a pessoa já tinha esquecido. Leia a lista de compras até o fim do traço.'),
  author: 'FritzWillie',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('Only whoever is holding the pen, and only from the elbow to the hand that holds it.', 'Só quem está com a caneta na mão, e só do cotovelo até essa mão.'),
      risk: x('The hand stops obeying until the pen is done. The tip is sharp enough to go through skin.', 'A mão deixa de obedecer até a caneta terminar. A ponta é afiada a ponto de furar a pele.'),
    },
  },
  ours: x('The man, his shopping list, his grandmother, the crooked tree, the colour of the car and the fear of lifts are SCPVerse creations. So is showing what he meant to write: in the file the hand is the pen’s from the moment someone picks it up. There, the one who wrote about the crash and the one who drew are two different people.', 'O homem, a lista de compras, a avó, a árvore torta, a cor do carro e o medo de elevador são criação do SCPVerse. Mostrar o que ele queria escrever também: na ficha, a mão já é da caneta desde que alguém a pega. Lá, quem escreveu sobre a batida e quem desenhou são duas pessoas diferentes.'),
  next: { id: '085', name: x('Hand-drawn “Cassy”', 'Cassy, Desenhada à Mão'), why: x('A drawing that looks back at you.', 'Um desenho que olha de volta.') },
  body: (L, p) => {
    const two = (k: Text) => { const [a, b] = k[L].split('|'); return `<span class="k-his">${esc(a)}</span><span class="k-pens">${esc(b)}</span>` }
    return `<div class="k-sheet">
      <div class="k-list">
        <h1>${two(LIST[0])}</h1>
        <p>${two(LIST[1])}</p>
        <p class="k-tip">${two(LIST[2])}<span class="k-at">${pen()}</span></p>
        ${LIST.slice(3).map((k) => `<p>${two(k)}</p>`).join('')}
      </div>
      <div class="k-art">
        <p class="k-last"><span class="k-pens">${esc(LAST[0][L])} <span class="k-word">${esc(LAST[1][L])}</span></span></p>
        ${tree()}
        <svg class="k-line" aria-hidden="true"><path class="k-s" pathLength="1" style="--i:-1"/></svg>
      </div>
      <div class="k-mine"><p>${esc(T.back[L])} ${esc(T.tree[L])}</p><p>${esc(T.say[L])}</p><p class="k-end">${esc(T.end[L])}</p></div>
      <div class="k-box"><p>SCP-067, ${L === 'en' ? 'The Artist’s Pen' : 'A Caneta do Artista'}</p>${pen(true)}</div>
      <div class="k-class">${p.bar}</div>
      <div class="k-foot"><p>${p.credit}</p><p>${p.ours}</p><p class="k-li">${p.source}${p.licence}</p>${p.next}</div>
    </div>`
  },
  mount: ({ root, reduced, onEnd }) => {
    const q = <E extends Element>(s: string) => root.querySelector<E>(s)!
    const art = q<HTMLElement>('.k-art'), word = q<HTMLElement>('.k-word'), line = q<SVGPathElement>('.k-line path'), wood = q<SVGElement>('.k-tree')
    const at = q<HTMLElement>('.k-at'), sheet = q<HTMLElement>('.k-sheet')
    const lay = () => {
      // the tail leaves the end of the word, turns under it, goes down the left edge and is the ground the tree stands on
      const a = art.getBoundingClientRect(), w = word.getBoundingClientRect(), t = wood.getBoundingClientRect()
      const k = Math.max(t.width / 1440, t.height / 800), g = t.bottom - a.top - 100 * k, W = a.width
      const sx = w.right - a.left - 3, sy = w.bottom - a.top - w.height * 0.3, out = Math.min(W - 14, sx + W * 0.16), low = sy + 96, l = W * 0.035
      line.setAttribute('d', `M${sx} ${sy}C${sx + 14} ${sy + 5} ${out} ${sy - 26} ${out} ${sy + 34}C${out} ${low + 6} ${out - W * 0.1} ${low + 10} ${Math.min(W * 0.4, out - W * 0.16)} ${low}S${l} ${low - 10} ${l} ${low + 120}C${l} ${g - 90} ${l - 8} ${g} ${W * 0.13} ${g}S${W * 0.4} ${g + 5} ${W * 0.56} ${g + 1}S${W * 0.85} ${g - 5} ${W + 6} ${g}`)
      // the pen lies towards the side that has room, and stands steeper on a phone
      const s = sheet.getBoundingClientRect(), room = s.right - at.getBoundingClientRect().left
      at.style.setProperty('--turn', s.width < 600 ? (room > 215 ? '55deg' : '125deg') : room > Math.min(440, s.width * 0.62) ? '17deg' : '163deg')
    }
    lay()
    const size = new ResizeObserver(lay)
    size.observe(art)
    void document.fonts.ready.then(lay)
    onEnd(() => size.disconnect())
    if (reduced) return
    art.classList.add('is-blank')
    const eye = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return
      art.classList.remove('is-blank')
      eye.disconnect()
    }, { rootMargin: '99999px 0px -30% 0px' })
    eye.observe(q('.k-last'))
    onEnd(() => eye.disconnect())
  },
  scene: () => {
    const room = loop('escritorio', 0.07)
    return { nodes: [], end: () => room.stop(1) }
  },
})
