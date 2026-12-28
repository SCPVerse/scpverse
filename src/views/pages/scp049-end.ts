// The end of SCP-049: an anatomical plate that Doctor Hamm began. In the old books a paper flap lifts the clothes and shows
// the body; here the flap has nothing to lift. His notes are strips with a red dot, as on the intercom. Under the figure the
// hand changes, and that is where the page says why: nothing above it may give that away, not even to a screen reader.
import './scp049-end.css'
import type { PageCtx } from '../../ui/scp-page'
import { pieces, say, type Two } from '../prova/pvfim-kit'
import { AT, figure, flap, tug } from './scp049-end-art'

const T = {
  h: ['Anatomical plate of SCP-049', 'Prancha de anatomia do SCP-049'] as Two,
  by: ['Drawing and notes by Doctor Raymond Hamm', 'Desenho e notas do doutor Raymond Hamm'] as Two,
  open: ['SCP-049 is 1.9 metres tall, speaks politely and looks like a plague doctor from the old days, with a hood and a bird’s beak. The Foundation, which keeps things that have no explanation, holds him at Site-19. I interview him there. He speaks several languages, and likes English and medieval French best. I drew him split down the middle: on the left, the X-ray; on the right, what anybody sees.', 'O SCP-049 tem 1,9 metro, fala com educação e parece um médico da peste de antigamente, com capuz e bico de ave. A Fundação, que guarda coisas sem explicação, mantém ele no Site-19, e eu faço as entrevistas. Ele fala várias línguas e prefere o inglês e o francês medieval. Desenhei o corpo partido ao meio: à esquerda, o raio X; à direita, o que qualquer pessoa vê.'] as Two,
  pic: ['A full-length figure split down the middle. On the left, the X-ray: a skeleton like a person’s, with the beak growing out of the bones of the face. On the right, the outside: a dark hood, half of a beaked mask, a robe down to the floor and a closed hand holding a black bag.', 'Uma figura de corpo inteiro, partida ao meio. À esquerda, o raio X: um esqueleto como o de gente, com o bico saindo dos ossos do rosto. À direita, o lado de fora: capuz escuro, metade de uma máscara de bico, manto até o chão e a mão fechada segurando uma bolsa preta.'] as Two,
  pull: ['pull', 'puxe'] as Two,
  flap: ['Pull the paper flap of the robe', 'Puxar a aba de papel do manto'] as Two,
  no: ['It does not lift. These are not clothes.', 'Não levanta. Não é roupa.'] as Two,
  notes: [
    [['The face', 'O rosto'], [['I asked him to take the mask off for the exam. He found that funny. It looks like ceramic, but it is chitin, the stuff of a beetle’s shell, and it grows out of the bones of his face.', 'Pedi que ele tirasse a máscara para o exame. Ele achou graça. Parece cerâmica, mas é quitina, o material da casca do besouro, e sai dos ossos do rosto dele.']]],
    [['The robe', 'O manto'], [['In old anatomy books, a paper flap lifts the clothes to show the body. I made one here, and it does not lift. The robe and the gloves are a thick hide that grew on him over the years. Under it, the X-ray shows bones laid out like ours. What there is between the two, I do not know.', 'Nos livros antigos de anatomia, uma aba de papel levanta a roupa e mostra o corpo. Fiz uma aqui, e ela não levanta. O manto e as luvas são um couro grosso que cresceu nele com os anos. Por baixo, o raio X mostra ossos arrumados como os nossos. O que há entre uma coisa e outra, eu não sei.']]],
    [['The hand', 'A mão'], [['If his skin touches yours, your whole body stops working. The autopsies of the people he touched never found out how. Sometimes he regrets it afterwards.', 'Se a pele dele encosta na sua, o seu corpo inteiro para de funcionar. As autópsias das pessoas que ele tocou nunca descobriram como. Às vezes ele se arrepende depois.']]],
    [['The bag', 'A bolsa'], [['From here come the tools he uses to operate on the dead. Many of them get up again. They hardly move, remember nothing of who they were, and attack if provoked. He calls them cured.', 'Daqui saem os instrumentos com que ele opera os mortos. Muitos se levantam. Quase não se mexem, não lembram nada de quem eram e atacam se alguém provoca. Ele diz que estão curados.'], ['That is how he was found, in a house in Montauban, in the south of France. The police were fighting several of them, and he stood watching and taking notes. Then he came with us because he wanted to.', 'Foi assim que o acharam, numa casa em Montauban, no sul da França. A polícia lutava com vários deles, e ele assistia e anotava. Depois veio conosco porque quis.']]],
    [['The Pestilence', 'A Pestilência'], [['The disease he sees in some people, and that no exam of ours finds. It is because of it that he kills and operates. When I ask what it is, he is amazed that I still do not know. His notebooks may explain it, but our linguists cannot read the language they are in.', 'A doença que ele vê em algumas pessoas e que nenhum exame nosso encontra. É por causa dela que ele mata e opera. Quando pergunto o que é, ele se espanta de eu ainda não saber. Os cadernos dele talvez expliquem, mas os nossos linguistas não conhecem aquela língua.'], ['I have kept number 5 for it. I still have to find out where to draw the line to.', 'Guardei o número 5 para ela. Falta descobrir até onde puxar a linha.']]],
  ] as [Two, Two[]][],
  // ---- another hand
  rest: [
    ['The notes with the red dot stop here. On 16 April 2017 Doctor Hamm went in for one more interview, and SCP-049 killed him. I am Doctor Elijah Itkin. I finished the sheet.', 'As notas com o ponto vermelho param aqui. Em 16 de abril de 2017, o doutor Hamm entrou para mais uma entrevista, e SCP-049 o matou. Eu sou o doutor Elijah Itkin. Terminei a folha.'],
    ['They had known each other for months. That day SCP-049 grew anxious and asked Hamm if he was feeling well. Hamm answered that the interview had to be done. He was found three hours later, already operated on.', 'Os dois se conheciam havia meses. Naquele dia SCP-049 foi ficando ansioso e perguntou se Hamm estava se sentindo bem. Hamm respondeu que a entrevista precisava ser feita. Ele só foi encontrado três horas depois, já operado.'],
    ['Doctor Sherman questioned SCP-049 first. It would not accept the word “dead”. It said that Hamm was ill, that it had cured him, and it kept repeating this with less and less breath.', 'O doutor Sherman foi o primeiro a interrogar SCP-049, que não aceitou a palavra “morto”. Disse que Hamm estava doente, que tinha curado Hamm, e foi repetindo isso cada vez com menos fôlego.'],
    ['I went on 7 May, three weeks later. It waved the matter away: a pity, but the work goes on. I told it that Sherman had heard mourning in its voice. It began to repeat the word, stopped halfway, and admitted that perhaps it had.', 'Eu fui em 7 de maio, três semanas depois. SCP-049 fez pouco caso com a mão: uma pena, mas o trabalho continua. Contei que Sherman tinha ouvido luto na voz dele. Ele começou a repetir a palavra, parou no meio e admitiu que talvez.'],
  ] as Two[],
  now: ['How it is kept now', 'Como ele fica guardado agora'] as Two,
  rule: ['In a cell at Site-19. Before it goes out, it is sedated and strapped into a harness with a collar, with at least two armed guards beside it. If it gets worked up, lavender calms it. Today it meets no member of staff and receives no bodies to study. The order holds until the committee agrees on what to do.', 'Numa cela do Site-19. Para sair, ele é sedado e preso num arnês com coleira, com pelo menos dois guardas armados ao lado. Se ele se agita, lavanda acalma. Hoje, não encontra nenhum funcionário nem recebe corpos para estudar. A ordem vale até o comitê decidir o que fazer com ele.'] as Two,
  last: ['I checked the numbers on the plate. I left the 5 as Hamm left it, with no line.', 'Revisei os números da prancha. Deixei o 5 como Hamm deixou, sem linha.'] as Two,
  ours: ['The plate, Doctor Hamm’s notes and Doctor Itkin’s are SCPVerse creations too. The X-ray, the clothes that grew on the body, the three hours and the two interviews come from the article.', 'A prancha, as notas do doutor Hamm e as do doutor Itkin também são criação do SCPVerse. O raio X, a roupa que cresceu no corpo, as três horas e as duas entrevistas vêm do artigo.'] as Two,
}

export function plate({ root, L, reduced, onEnd, later }: PageCtx) {
  const { old, bar, credit, ours, links } = pieces(root)
  const p = (t: Two) => `<p>${say(t, L)}</p>`
  const el = document.createElement('section')
  el.className = 'pl'
  el.setAttribute('aria-labelledby', 'pl-h')
  el.innerHTML = `<div class="pl-sheet">
    <header><h2 id="pl-h">${say(T.h, L)}</h2><p class="pl-by">${say(T.by, L)}</p><div class="pl-ham">${p(T.open)}</div></header>
    <div class="pl-cut">
      <div class="pl-body">${figure(say(T.pic, L), say(T.pull, L))}<button type="button" class="pl-b" aria-label="${say(T.flap, L)}"></button><p class="pl-no" role="status"></p></div>
      <ol>${T.notes.map(([h, t], i) => `<li class="pl-ham"><h3><b>${i + 1}</b>${say(h, L)}</h3>${t.map(p).join('')}</li>`).join('')}</ol>
      <svg class="pl-lines" aria-hidden="true" focusable="false"></svg>
    </div>
    <div class="pl-itk">${T.rest.map(p).join('')}<h3>${say(T.now, L)}</h3>${p(T.rule)}<div class="pl-bar"></div><p class="pl-last"><b aria-hidden="true">5</b><span>${say(T.last, L)}</span></p></div>
    <footer></footer></div>`
  el.querySelector('.pl-bar')!.append(bar)
  const mine = document.createElement('p')
  mine.textContent = say(T.ours, L)
  el.querySelector('footer')!.append(credit, ours, mine, ...links)
  old.replaceWith(el)

  // ---- the lines, from each number to its place on the body, when the notes stand beside it
  const cut = el.querySelector<HTMLElement>('.pl-cut')!
  const fig = el.querySelector<SVGSVGElement>('.pl-fig')!
  const lines = el.querySelector<SVGSVGElement>('.pl-lines')!
  const nums = [...el.querySelectorAll<HTMLElement>('.pl-cut h3 b')]
  const draw = () => {
    const c = cut.getBoundingClientRect()
    const f = fig.getBoundingClientRect()
    if (!c.width || getComputedStyle(lines).display === 'none') return
    const k = f.width / 480
    lines.setAttribute('viewBox', `0 0 ${c.width} ${c.height}`)
    lines.innerHTML = AT.map((a, i) => {
      if (!a.to) return ''
      const n = nums[i].getBoundingClientRect()
      const x = f.left - c.left + (240 + a.to[0]) * k
      const y = f.top - c.top + a.to[1] * k
      const nx = n.left - c.left
      const d = `M${x.toFixed(1)} ${y.toFixed(1)}L${(nx - 30).toFixed(1)} ${(n.top - c.top + n.height / 2).toFixed(1)}H${nx.toFixed(1)}`
      return `<path class="is-halo" d="${d}"/><path d="${d}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.5"/>`
    }).join('')
  }
  draw()
  const ro = new ResizeObserver(draw)
  ro.observe(cut)
  onEnd(() => ro.disconnect())

  // ---- the flap: it gives a finger's width, the hide comes along, and it goes back
  const b = el.querySelector<HTMLButtonElement>('.pl-b')!
  const no = el.querySelector<HTMLElement>('.pl-no')!
  const shape = el.querySelector<SVGPathElement>('.pl-cutout')!
  const skin = el.querySelector<SVGPathElement>('.pl-tug')!
  const tab = el.querySelector<SVGPathElement>('.pl-tab')!
  const word = el.querySelector<SVGTextElement>('.pl-pull')!
  let at: [number, number] = [0, 0]
  let from: [number, number] | null = null
  let raf = 0
  const set = (x: number, y: number) => {
    at = [x, y]
    shape.setAttribute('d', flap(x, y))
    skin.setAttribute('d', tug(x, y))
    skin.style.opacity = String(Math.min(1, Math.hypot(x, y) / 14))
    tab.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
    word.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(-4 318 874)`)
  }
  /** However far the hand goes, the flap never gives more than this. */
  const give = (d: number) => Math.sign(d) * 22 * (1 - Math.exp(-Math.abs(d) / 70))
  const tell = () => {
    if (no.textContent) return
    no.textContent = say(T.no, L)
  }
  const back = () => {
    cancelAnimationFrame(raf)
    const [x, y] = at
    const t0 = performance.now()
    const step = () => {
      const t = (performance.now() - t0) / 420
      if (t >= 1) return set(0, 0)
      const k = Math.exp(-5 * t) * Math.cos(t * 9)
      set(x * k, y * k)
      raf = requestAnimationFrame(step)
    }
    step()
  }
  b.addEventListener('pointerdown', (e) => {
    if (e.button) return
    cancelAnimationFrame(raf)
    from = [e.clientX, e.clientY]
    b.setPointerCapture(e.pointerId)
  })
  b.addEventListener('pointermove', (e) => {
    if (!from) return
    const dx = e.clientX - from[0]
    const dy = e.clientY - from[1]
    if (Math.hypot(dx, dy) > 8) tell()
    if (!reduced) set(give(dx), give(dy) * 0.7)
  })
  const drop = () => {
    if (!from) return
    from = null
    if (!reduced) back()
  }
  b.addEventListener('pointerup', drop)
  b.addEventListener('pointercancel', drop)
  // a tap or the keyboard: the same tug, by itself
  b.addEventListener('click', () => {
    tell()
    if (reduced || Math.hypot(...at) > 3) return
    set(16, -12)
    later(90, back)
  })
  onEnd(() => cancelAnimationFrame(raf))
}
