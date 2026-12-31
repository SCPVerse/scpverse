// SCP-2719 to read: one sentence that opens parentheses and never closes one. What WENT inside is written among those already
// open; what BECAME inside opens another, and the brick gets one step deeper; what stayed OUTSIDE is alone on the white margin.
// The parentheses are the drawing: they pile up on the left, one more each time, and the count is the count of the table.
// The order is the table's. The numbers in data-f are the facts of folhas/2719.md, and the photo test counts them.
// Never said: inside what, why something is outside, who gives the orders, whether anyone comes back. When it says that the inside
// is distressed or dies, it is the inside, not the person. Kept for the end: transcendence taking turns with O5-1 to O5-4.
import './style.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** One line: what kind, the facts, the text. o = became (opens), n = went, w = the voice, m = on the margin. */
type Line = [kind: 'o' | 'n' | 'w' | 'm', facts: string, text: Text]
const TRANS = x('Transcendence became inside.', 'A transcendência virou dentro.')
const OUT = x('Transcendence, outside.', 'A transcendência, fora.')

// each list is what is written after one opening
const OPENINGS: Line[][] = [
  [['w', '2', x('I am an idea that points. What I point at goes inside. Or it becomes the inside.', 'Sou uma ideia que aponta. O que eu aponto vai para dentro. Ou vira o dentro.')], ['n', '5', x('A car, a 2008 Opel Astra, was already inside.', 'Um carro, um Opel Astra de 2008, já estava dentro.')], ['n', '6', x('Two prisoners, D-5789 and D-5794, went inside.', 'Dois presos, D-5789 e D-5794, foram para dentro.')]],
  [['o', '7', x('D-5796 became inside.', 'D-5796 virou dentro.')],
    ['w', '3', x('It works on things and on ideas. Inside what, nobody asked me.', 'Serve para coisas e para ideias. Dentro de quê, não me perguntaram.')],
    ['w', '1 4', x('The whole rule is to keep me inside. And to tell nothing more about me to staff who both think and are made of flesh.', 'A regra inteira é me manter dentro. E não contar mais nada de mim a funcionário que pense e também seja de carne.')],
    ['n', '8', x('D-5802 went inside. The inside was distressed.', 'D-5802 foi para dentro. O dentro ficou aflito.')],
    ['n', '9', x('Unit 2719-A, a place for keeping things, went inside. The inside died.', 'A unidade 2719-A, um lugar de guardar, foi para dentro. O dentro morreu.')]],
  [['o', '14', x('Uleåborg, in Finland, became inside.', 'Uleåborg, na Finlândia, virou dentro.')],
    ['n', '15', x('The people of Uleåborg went inside. It was noted down: as an evacuation, it worked.', 'A população de Uleåborg foi para dentro. Ficou anotado: como evacuação, deu certo.')],
    ['n', '17', x('SCP-682 went inside.', 'O SCP-682 foi para dentro.')]],
  [['o', '17', x('SCP-682 became inside.', 'O SCP-682 virou dentro.')], ['n', '17', x('It went inside. It went inside. It went inside.', 'Foi para dentro. Foi para dentro. Foi para dentro.')], ['m', '18', x('SCP-682, outside.', 'O SCP-682, fora.')]],
  [['o', '19', x('O5, the council that rules the Foundation, became inside.', 'O5, o conselho que manda na Fundação, virou dentro.')], ['n', '20', x('Dr. Zermelo went inside.', 'O Dr. Zermelo foi para dentro.')]],
  [['o', '21', x('Punishment became inside.', 'O castigo virou dentro.')], ['n', '22', x('O5-7, one of the council, went inside.', 'O5-7, uma pessoa do conselho, foi para dentro.')]],
  [['o', '23', x('Dr. Ilse Reynders became inside.', 'A Dra. Ilse Reynders virou dentro.')], ['w', '', x('Your name, please don’t tell me. Whatever I call goes in.', 'O seu nome, por favor, não me diga. O que eu chamo entra.')], ['m', '24', x('The order of time, outside. It was worth a try.', 'A ordem do tempo, fora. Valia tentar.')]],
  [['o', '25', x('Taree, in Australia, became inside.', 'Taree, na Austrália, virou dentro.')], ['n', '26', x('The people of Taree went inside.', 'A população de Taree foi para dentro.')]],
  [['o', '27', TRANS]],
  [['o', '27', x('O5-1 became inside.', 'O5-1 virou dentro.')]],
  [['o', '28', TRANS]],
  [['o', '28', x('O5-2 became inside.', 'O5-2 virou dentro.')]],
  [['o', '29', TRANS]],
  [['o', '29', x('O5-3 became inside.', 'O5-3 virou dentro.')]],
  [['o', '30', TRANS], ['n', '30', x('O5-4 went inside.', 'O5-4 foi para dentro.')]],
]

/** All the parentheses open so far, the newest in front. Drawn, not typed: a real "(" is there for whoever listens. */
const pile = (n: number) => {
  const gap = 15
  const w = 62 + gap * (n - 1)
  let s = ''
  for (let i = 0; i < n; i++) {
    const a = i * gap
    s += `<path d="M${56 + a} 4C${a - 6} 62 ${a - 6} 178 ${56 + a} 236C${19 + a} 176 ${19 + a} 64 ${56 + a} 4Z"${i === n - 1 ? ' class="is-new"' : ''}/>`
  }
  return `<svg class="q-pile" viewBox="0 0 ${w} 240" style="--w:${w}" aria-hidden="true">${s}</svg><span class="sr-only">(</span>`
}

export const view = () => readPage({
  id: '2719',
  name: x('Inside', 'Dentro'),
  hook: x('Something that points, and whatever it points at goes inside, or becomes the inside. Its page is one sentence that opens parentheses and never closes them.', 'Uma coisa que aponta, e o que ela aponta vai para dentro, ou vira o dentro. A página dela é uma frase que abre parênteses e nunca fecha.'),
  author: 'Randomini',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('It has been pointed at a car, at whole cities and at ideas.', 'Já foi apontado para um carro, para cidades inteiras e para ideias.'),
      risk: x('Whoever is pointed at goes inside or becomes inside, and nobody explains whether one can come back.', 'Quem é apontado vai para dentro ou vira dentro, e ninguém explica se dá para voltar.'),
    },
  },
  ours: x('The voice, its care with names, pointing being the same as calling, the parentheses and the colour of brick are SCPVerse’s creation. What was pointed at, the order and what happened come from the file.', 'A voz, o cuidado com os nomes, apontar ser o mesmo que chamar, os parênteses e a cor de tijolo são criação do SCPVerse. O que foi apontado, a ordem e o que aconteceu vêm da ficha.'),
  left: [
    x('Four more people known by a number, who went or became inside.', 'Mais quatro pessoas conhecidas por um número, que foram para dentro ou viraram dentro.'),
    x('Three more places for keeping things. One of them went inside first and became inside later.', 'Mais três lugares de guardar. Um deles primeiro foi para dentro e depois virou dentro.'),
  ],
  kin: [
    { id: '682', name: x('Hard-to-Destroy Reptile', 'O Réptil Difícil de Destruir'), why: x('Pointed at six times here. The sixth time, it was outside.', 'Apontado seis vezes aqui. Na sexta, estava fora.') },
    { id: '2718', name: x('What Happens After', 'O Que Vem Depois'), why: x('The number before this one, and also about somebody on the council.', 'O número logo antes deste, e também sobre alguém do conselho.') },
    { id: '055', name: x('[unknown]', '[desconhecido]'), why: x('Another thing whose file cannot say what it is.', 'Outra coisa que a própria ficha não consegue dizer o que é.') },
  ],
  next: { id: '682', name: x('Hard-to-Destroy Reptile', 'O Réptil Difícil de Destruir'), why: x('I pointed six times. Go and see what it is.', 'Apontei seis vezes. Vá ver o que ele é.') },
  body: (L, p) => {
    // a name with a number in it is never cut at its hyphen
    const t = (k: Text) => esc(k[L]).replace(/\b(?:D|O5|SCP|2719)-\w+/g, (m) => `<span class="q-nb">${m}</span>`)
    const P = ([k, f, s]: Line) => `<p class="is-${k}"${f ? ` data-f="${f}"` : ''}>${t(s)}</p>`
    const open = (lines: Line[], i: number) => `<section class="q-open" style="--d:${i}">
      <div class="q-in">${pile(i + 1)}<div class="q-say">${i ? '' : `<h1>${L === 'en' ? 'Inside' : 'Dentro'} <span>SCP-2719</span></h1>`}${lines.filter((l) => l[0] !== 'm').map(P).join('')}</div></div>
      ${lines.filter((l) => l[0] === 'm').map(P).join('')}</section>`
    return `<div class="q-page">${OPENINGS.map(open).join('')}
      <section class="q-out">${`<p data-f="31">${t(OUT)}</p>`.repeat(3)}</section>
      <footer class="q-foot">${p.bar}${p.left}<div class="q-cred"><p>${p.credit}</p><p>${p.ours}</p><p class="q-li">${p.source}${p.licence}</p></div>${p.next}</footer>
    </div>`
  },
  mount: ({ root, reduced, onEnd }) => {
    if (reduced) return
    // each new parenthesis arrives from the margin, once, and stops
    const eye = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.remove('is-far')
      eye.unobserve(e.target)
    }), { threshold: 0.3 })
    root.querySelectorAll('.q-pile').forEach((g) => { g.classList.add('is-far'); eye.observe(g) })
    onEnd(() => eye.disconnect())
  },
})
