// SCP-585 to read: a geologist was called to measure holes made by a pencil, and took out a cylinder of stone around each one.
// The three stand side by side on one scale (--m is a metre), so the page is as long as the third hole: half a metre, five,
// fifty. It opens on the sheet of paper of the test: the pencil wrote on it at twenty turns and cut it in half at thirty, title
// and all (the h1 is written twice, once in each half). What the file says about the thing is told on the way down, one fact at each depth.
// Kept for the bottom and never hinted at before: the fire at a hundred turns and the melted sharpener. The steel belongs to
// thirty turns and the metres to rock. The rule about fifty turns came after the fire, so it is told after it.
import './r585.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { broken, cores, drop, flask, hang, hero, holes, loops, paintCore, point, shavings, under } from './r585-art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('Just ten', 'Só mais'), x('more', 'dez'), x('turns', 'voltas')],
  t20: x('They took an ordinary pencil that nobody had used and turned it in the sharpener SCP-585. At twenty turns, it wrote like any other.', 'Pegaram um lápis comum, que ninguém tinha usado, e giraram no apontador SCP-585. Com vinte voltas, ele escrevia como qualquer outro.'),
  t30: x('At thirty, the point cut a sheet of paper in half. Dropped from one metre, the pencil went ten centimetres into a steel bar.', 'Com trinta, a ponta cortou uma folha de papel ao meio. Largado de um metro, o lápis entrou dez centímetros numa barra de aço.'),
  what: x('The sharpener is small, made of bright plastic, with two holes, the kind a child has. Every turn makes the point sharper, and no one has found the limit.', 'O apontador é pequeno, de plástico colorido, com dois furos, desses de criança. Cada volta afia mais a ponta, e ninguém achou o limite.'),
  rock: x('Then they moved on to rock.', 'Depois passaram para a rocha.'),
  me: x('I am the geologist they called in to measure the holes. I took out a cylinder of stone around each one and sawed it in half. The three are down here, on the same scale.', 'Sou o geólogo que chamaram para medir os furos. Tirei um cilindro de pedra em volta de cada um e serrei ao meio. Os três estão aqui embaixo, na mesma escala.'),
  turns: x('turns', 'voltas'),
  string: x('They tied the pencil to a string and let it go from one metre up. The height was always the same. Only the number of turns changed.', 'Amarraram o lápis num barbante e soltaram de um metro de altura. A altura foi sempre a mesma. Só mudou o número de voltas.'),
  n40: [x('Half a metre', 'Meio metro'), x('Forty turns. I carried this one under my arm.', 'Quarenta voltas. Este eu trouxe debaixo do braço.')],
  n50: [x('Five metres', 'Cinco metros'), x('Fifty turns. Ten more, and a hole ten times deeper.', 'Cinquenta voltas. Dez a mais, e um furo dez vezes mais fundo.')],
  go: x('Go straight to 50 metres', 'Ir direto aos 50 metros'),
  notes: [
    { at: 10, art: shavings, h: x('Less and less wood', 'Cada vez menos madeira'), t: x('After the first twenty turns, each one shaves off much less than the one before. The pencil hardly gets shorter, and the hole keeps going.', 'Depois das vinte primeiras voltas, cada uma tira muito menos madeira que a anterior. O lápis quase não encolhe, e o furo continua.') },
    { at: 18, art: broken, h: x('The broken tip', 'A ponta quebrada'), t: x('The tip can be snapped off. The piece stays just as sharp, and just as dangerous.', 'Dá para quebrar a ponta. O pedaço que se solta continua afiado e perigoso.') },
    { at: 26, art: holes, h: x('The second hole', 'O segundo furo'), t: x('In the large hole you turn the pencil the other way, and each turn undoes one. The point goes back to what it was. The wood that came off does not.', 'No furo grande, o lápis gira ao contrário, e cada volta desfaz uma. A ponta volta a ser o que era. A madeira que saiu não volta.') },
    { at: 35, art: cores, h: x('Only with graphite', 'Só com grafite'), t: x('Wood, plastic or paper will do, as long as there is graphite in the middle. So will a stick of pure graphite. Wood on its own does not get that point.', 'Serve madeira, plástico ou papel, desde que haja grafite no meio. Serve também grafite puro. Madeira sozinha não ganha essa ponta.') },
    { at: 41.5, art: under, h: x('Four of them', 'Eram quatro'), t: x('They were found in a primary school, with “The Factory” in raised letters underneath. What happened there is blacked out in the file.', 'Foram achados numa escola primária, com “The Factory” (A Fábrica) em relevo embaixo. O que houve lá está apagado na ficha.') },
  ],
  small: x('small', 'pequeno'), large: x('large', 'grande'),
  n60: [x('Fifty metres', 'Cinquenta metros'), x('Sixty turns. Ten times deeper once again. I asked whether they were going to stop.', 'Sessenta voltas. Dez vezes mais fundo outra vez. Perguntei se iam parar.')],
  h100: x('A hundred turns', 'Cem voltas'),
  t100: [
    x('The point gave off extreme heat, and the wood of the pencil burst into flames. They went on testing the graphite, and what came of it is blacked out in the file.', 'A ponta soltou um calor extremo, e a madeira do lápis pegou fogo. Ainda testaram o grafite, e o que deu está apagado na ficha.'),
    x('They thought the pencil was too dangerous to keep. If they ever needed another, it was easy to make. So they decided to undo the point.', 'Acharam o lápis perigoso demais para guardar. Se um dia precisassem de outro, era fácil fazer. Então resolveram desfazer a ponta.'),
    x('They put it in the large hole of the sharpener, where turning the other way undoes each turn. The point was so hot that the sharpener melted.', 'Puseram o lápis no furo grande do apontador, onde girar ao contrário desfaz cada volta. A ponta estava tão quente que o apontador derreteu.'),
    x('I was waiting for the fourth cylinder. They sent me this.', 'Eu esperava o quarto cilindro. Me mandaram isto.'),
  ],
  keep: x('What was put away', 'O que ficou guardado'),
  keeps: [
    x('The pencil they wanted to get rid of was kept after all. It is locked in a vault, inside a glass vacuum flask. It has a number of its own, SCP-585-a, and testing it takes special permission.', 'O lápis de que queriam se livrar acabou guardado. Está trancado num cofre, dentro de um frasco de vidro a vácuo. Tem número próprio, SCP-585-a, e fazer teste com ele exige autorização especial.'),
    x('The three sharpeners that are left are at Site-19. Every other pencil has its point undone at the end of the test. Going past fifty turns now takes permission from the council that runs the Foundation.', 'Os três apontadores que sobraram ficam no Site-19. Todo outro lápis tem a ponta desfeita no fim do teste. Passar de cinquenta voltas agora exige licença do conselho que comanda a Fundação.'),
  ],
}
const M50 = Array.from({ length: 50 }, (_, i) => i + 1)
const marks = (n: number) => `<div class="c-mk">${M50.slice(0, n).map((d) => `<i class="${d % 10 ? '' : 'is-ten'}" style="--d:${d}">${d === n ? '' : `${d} m`}</i>`).join('')}</div>`
const core = (turns: number, d: number) => `<div class="c-core is-t${turns}" style="--d:${d}" data-core="${d}"><div class="c-st"></div>${marks(d < 1 ? 0 : d)}</div>`

const id = (t: string) => esc(t).replace(/SCP-585/, '<span class="c-id">$&</span>')
const title = (l: 'en' | 'pt-BR') => T.h.map((w) => `<span>${esc(w[l])}</span>`).join(' ')

export const view = () => readPage({
  id: '585',
  name: x('Sharpeners', 'Apontadores'),
  hook: x('A pencil sharpener with no limit. Go down along the stone and see how far the pencil went.', 'Um apontador de lápis que não tem limite. Desça ao lado da pedra e veja até onde o lápis entrou.'),
  author: 'GwenWinterheart',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('Only the pencil that goes through it changes. The damage goes as far as that pencil falls.', 'Só muda o lápis que passa por ele. O estrago vai até onde esse lápis cair.'),
      risk: x('The sharpener hurts nobody. The point of the pencil, after many turns, goes through almost anything.', 'O apontador não machuca. A ponta do lápis, depois de muitas voltas, atravessa quase tudo.'),
    },
  },
  ours: x('The title on the sheet, the geologist, the cylinders of stone, the layers of the rock and the bit of melted plastic that was sent to him are SCPVerse creations. The file only says how far the pencil went in.', 'O título na folha, o geólogo, os cilindros de pedra, as camadas da rocha e o pedaço de plástico derretido que mandaram para ele são criação do SCPVerse. A ficha só diz quanto o lápis entrou.'),
  left: [
    x('The count starts from a pencil that was never sharpened. At twenty turns it reaches the finest point an ordinary sharpener can give.', 'A conta começa num lápis nunca apontado. Com vinte voltas, ele chega à ponta mais fina que um apontador comum consegue dar.'),
    x('It works best on thin cylinders of wood. What an ordinary sharpener cannot shave, this one cannot either.', 'Ele funciona melhor com cilindros finos de madeira. O que um apontador comum não raspa, este também não raspa.'),
    x('Where the school was, the number of the vault and the name of the doctor who authorises the tests are all blacked out.', 'O lugar da escola, o número do cofre e o nome de quem autoriza os testes estão cobertos.'),
  ],
  kin: [
    { id: '914', name: x('The Clockworks', 'A Máquina de Engrenagens'), why: x('A machine that also refines whatever is put in. On its finest setting, there is no telling what comes out.', 'Uma máquina que também refina o que recebe. No ajuste mais fino, não dá para prever o que sai.') },
    { id: '871', name: x('Self-Replacing Cake', 'O Bolo que Volta'), why: x('Cakes that multiply when they are left uneaten. That sum also starts small.', 'Bolos que se multiplicam quando sobram. Essa conta também começa pequena.') },
  ],
  next: { id: '018', name: x('Super Ball', 'Super-Bola'), why: x('A toy that also gives back more each time: it bounces to twice the height it fell from.', 'Um brinquedo que também devolve mais a cada vez: quica até o dobro da altura de onde caiu.') },
  body: (l, p) => `
    <section class="c-top is-${l}">
      <div class="c-hi"><div class="c-a"><p>${id(T.t20[l])}</p>${loops}</div><div class="c-cut"><h1>${title(l)}</h1></div>${point}</div>
      <div class="c-lo"><div class="c-cut" aria-hidden="true"><div class="c-h1">${title(l)}</div></div><div class="c-b"><p>${esc(T.t30[l])}</p>${hero}<p>${esc(T.what[l])}</p></div></div></section>
    <section class="c-shaft">
      <div class="c-heads">${[60, 50, 40].map((n) => `<p class="is-t${n}"><b>${n}</b> ${esc(T.turns[l])}${hang}</p>`).join('')}<div class="c-str"><h2>${esc(T.rock[l])}</h2><p>${esc(T.string[l])}</p><p>${esc(T.me[l])}</p></div></div>
      <div class="c-rock">
        <div class="c-stones" aria-hidden="true">${core(60, 50)}${core(50, 5)}${core(40, 0.5)}</div>
        <div class="c-n is-40"><h2>${esc(T.n40[0][l])}</h2><p>${esc(T.n40[1][l])}</p></div>
        <div class="c-n is-50"><h2>${esc(T.n50[0][l])}</h2><p>${esc(T.n50[1][l])}</p><a class="c-go" href="#c-50m">${esc(T.go[l])}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2v15m-6-6 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg></a></div>
        ${T.notes.map((n) => `<div class="c-n is-side" style="--at:${n.at}">${typeof n.art === 'string' ? n.art : n.art(T.small[l], T.large[l])}<h2>${esc(n.h[l])}</h2><p>${esc(n.t[l])}</p></div>`).join('')}
        <div class="c-n is-60" id="c-50m" tabindex="-1"><h2>${esc(T.n60[0][l])}</h2><p>${esc(T.n60[1][l])}</p></div>
      </div>
    </section>
    <section class="c-end"><div class="c-gap" aria-hidden="true"></div><div class="c-hot"><h2>${esc(T.h100[l])}</h2>${T.t100.map((q) => `<p>${esc(q[l])}</p>`).join('')}${drop}</div></section>
    <section class="c-keep">${flask}<div><h2>${esc(T.keep[l])}</h2>${T.keeps.map((q) => `<p>${esc(q[l])}</p>`).join('')}${p.bar}</div></section>
    <footer class="c-foot">${p.next}${p.left}<div><p>${p.credit}</p><p>${p.ours}</p><p class="c-li">${p.source}${p.licence}</p></div></footer>`,
  mount: ({ root, reduced, onEnd }) => {
    const rock = root.querySelector<HTMLElement>('.c-rock')!, go = root.querySelector<HTMLAnchorElement>('.c-go')!, end = root.querySelector<HTMLElement>('#c-50m')!
    let was = '', wait = 0
    const draw = () => {
      const now = `${rock.clientWidth}x${rock.clientHeight}`
      if (now === was) return
      was = now
      rock.querySelectorAll<HTMLElement>('.c-core').forEach((c, i) => { paintCore(c.querySelector('.c-st')!, c.clientHeight / +c.dataset.core!, i + 3) })
    }
    draw()
    const seen = new ResizeObserver(() => { clearTimeout(wait); wait = window.setTimeout(draw, 160) })
    seen.observe(rock)
    // fifty metres is a long way to scroll. The address stays as it is: a # is not a place in this site
    const jump = (e: Event) => {
      e.preventDefault()
      end.scrollIntoView({ block: 'center', behavior: reduced ? 'instant' : 'smooth' })
      end.focus({ preventScroll: true })
    }
    go.addEventListener('click', jump)
    onEnd(() => { clearTimeout(wait); seen.disconnect(); go.removeEventListener('click', jump) })
  },
})
