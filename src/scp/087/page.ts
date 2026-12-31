// /scp/087: SCP-087 with an end of its own. Somebody was asked to add the staircase to the plan of the building and
// kept taping sheets below the last one. Each fact is written on the landing it belongs to, and each sheet carries more
// graphite than the one above. The measure at the side goes down with whoever reads: the voice is always 200 metres below.
// Depths come from exploration documents I to III of the file. Every ground is a plain tone, so the words never lose contrast.
import { view as page } from './game'
import './end.css' // after the page's own sheet: the end is worn on top of it
import type { Lang } from '../../i18n'
import { pieces, say, trial, type Two } from '../../ui/end-kit'

const T = {
  h: ['Plan of the staircase, as far as I got', 'Planta da escada, até onde eu cheguei'] as Two,
  lead: ['SCP-087 is an unlit staircase behind a false door, on a university campus. It goes down, and nobody has found the bottom. I was asked to draw all of it. When a sheet runs out, I tape another one below.', 'O SCP-087 é uma escada sem luz atrás de uma porta falsa, num campus universitário. Ela desce, e ninguém encontrou o fim. Pediram que eu desenhasse a escada inteira. Quando a folha acaba, eu colo outra embaixo.'] as Two,
  by: ['Drawn by the Foundation’s plans office', 'Desenho do setor de plantas da Fundação'] as Two,
  sheets: [
    { l: ['Ground floor', 'Térreo'], h: ['The door stays shut', 'A porta fica fechada'], t: ['From outside it looks like a janitor’s closet. It is reinforced steel. The lock only opens with the right voltage and the key turned the wrong way round. After the fourth exploration, nobody is allowed in. People heard knocking from the inside, so it was lined with six centimetres of foam.', 'Por fora parece um armário de limpeza. É aço reforçado. A fechadura só abre com a voltagem certa e a chave girada ao contrário. Depois da quarta exploração, ninguém pode entrar. Ouviram batidas vindas de dentro, e ela ganhou um forro de seis centímetros de espuma.'] },
    { l: ['First flight', 'Primeiro lance'], h: ['Thirteen steps, a landing, a turn', 'Treze degraus, um patamar, uma volta'], t: ['Then the same again. The steps slope at 38 degrees and the landing is a half-moon. There is no lamp and no window, and a stronger light does not reach any further.', 'E tudo de novo. Os degraus têm 38 graus de inclinação e o patamar é uma meia-lua. Não há lâmpada nem janela, e uma luz mais forte não chega mais longe.'] },
    { l: ['Any landing', 'Qualquer patamar'], h: ['Somebody is crying below', 'Alguém chora lá embaixo'], t: ['It sounds like a child asking for help, about 200 metres down. I noted the measure in the margin. Whoever goes down stays just as far from the voice, so I repeated it to the last sheet.', 'Parece uma criança pedindo socorro, uns 200 metros para baixo. Anotei a medida na margem. Quem desce continua à mesma distância da voz, então repeti o número até a última folha.'] },
    { l: ['Landing 51, about 200 metres down', 'Patamar 51, uns 200 metros de fundo'], h: ['The face', 'O rosto'], t: ['The first person sent down saw a face from here, with no pupils, nostrils or mouth, and ran back up. All four who went down met it. It is not the one asking for help.', 'A primeira pessoa enviada viu daqui um rosto sem pupilas, narinas ou boca, e voltou correndo. As quatro que desceram o encontraram. Não é ele que pede socorro.'] },
    { l: ['Landing 89, about 350 metres', 'Patamar 89, uns 350 metros'], h: ['The second person', 'A segunda pessoa'], t: ['The face came at them here. They got back up to the corridor, sat down on the floor in shock and have not recovered.', 'Aqui o rosto avançou. A pessoa conseguiu subir até o corredor, sentou no chão em choque e não se recuperou.'] },
    { l: ['Below landing 469, about 1.8 kilometres', 'Abaixo do patamar 469, uns 1,8 quilômetro'], h: ['The third and the fourth', 'A terceira e a quarta'], t: ['The third person turned to come back and the face was in the way. Contact was lost, and they did not return. The fourth went furthest of all, far below the building and the ground under it. That report was blacked out from top to bottom. The steps go on.', 'A terceira pessoa se virou para voltar, e o rosto estava no caminho. O contato caiu e ela não voltou. A quarta descida foi a mais longa, muito abaixo do prédio e do chão embaixo dele. O relatório dela veio coberto de tarjas pretas. Os degraus continuam.'] },
  ] as { l: Two; h: Two; t: Two }[],
  you: ['you', 'você'] as Two,
  voice: ['the voice: about 200 m below you', 'a voz: uns 200 m abaixo de você'] as Two,
  sheet: ['Sheet 7. There is no last sheet yet.', 'Folha 7. Ainda não existe a última.'] as Two,
  ours: ['The person who draws, the plan and the sheets taped together are SCPVerse creations too. The depths and the landings come from the file.', 'Quem desenha, a planta e as folhas coladas também são criação do SCPVerse. As profundidades e os patamares são da ficha.'] as Two,
}

/** One sheet's piece of the stairs: a flight that comes in at the top, the landing at the bottom, and the cut concrete under both. */
function stairs(svg: SVGSVGElement, i: number, last: boolean) {
  const box = svg.parentElement!
  const end7 = box.querySelector<HTMLElement>('.pl-box') // the last sheet has a flight and no words to go with it
  const [W, H] = [box.clientWidth, box.clientHeight]
  if (!W) return
  const wide = matchMedia('(min-width: 1180px)').matches
  const right = i % 2 === 1 // the side of the landing, and of the words on a wide sheet
  const tx = end7 ?? box.querySelector<HTMLElement>('.pl-tx')!
  // a wide sheet: from edge to edge. A phone: the flight has a strip of its own above the words, and a wall leads on beside them.
  const h = end7 ? tx.offsetTop - 44 : wide ? H : tx.offsetTop - 14
  const dx = h / 0.7813
  const M = right ? (x: number) => x : (x: number) => W - x
  const land = W / 2 + dx / 2 // flights lie one behind the other, so they all share the same middle
  const x0 = land - dx
  const n = 13
  let d = `M${M(wide ? x0 - 14 : 14)} 0L${M(x0)} 0`
  for (let k = 0; k < n; k++) d += `V${(((k + 1) * h) / n).toFixed(1)}H${M(x0 + ((k + 1) * dx) / n).toFixed(1)}`
  const top = d
  const end = wide ? W : W - 14
  const b = 15
  const under = `M${M(x0 + 8)} ${b}L${M(land - 2)} ${h + b}H${M(end)}`
  const slab = `M${M(x0)} 0${top.slice(top.indexOf('V'))}H${M(end)}V${h + b}H${M(land - 2)}L${M(x0 + 4)} ${b}Z`
  const wall = wide || end7 ? '' : last ? `M${M(end)} ${h + b}V${H}` : `M${M(end)} ${h}V${H}M${M(end - 7)} ${h + b}V${H}`
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`)
  svg.innerHTML = i === 0
    ? '' // the ground floor has the door, and its landing is drawn by the paper's lower edge
    : `<path class="s-cut" d="${slab}"/><g filter="url(#pl-pen)"><path class="s-top" d="${top}H${M(end)}"/><path class="s-low" d="${under}${wall}"/></g>`
}
const door = '<svg class="pl-door" viewBox="0 0 120 190" aria-hidden="true"><g filter="url(#pl-pen)"><path d="M8 188V6h104v182"/><path d="M20 188V18h80v170"/><path d="M32 52h56v18H32z"/><path d="M84 108v18M84 113H68"/><path d="M100 18l-6 6v164M20 18l6 6v164" /></g><g class="d-foam">'+Array.from({ length: 12 }, (_, k) => `<path d="M103 ${24 + k * 14}q4 5 0 10"/>`).join('')+'</g></svg>'

/** Also worn by the cover of this SCP, at /scp/NNN (front.ts beside it). */
export const dress = (root: HTMLElement, L: Lang) => {
  const { old, bar, credit, ours, links } = pieces(root)
  const el = document.createElement('section')
  el.className = 'pl'
  el.setAttribute('aria-labelledby', 'pl-h')
  el.innerHTML = `
    <svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs><filter id="pl-pen" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>
    <div class="pl-w"><div class="pl-all">
      <header class="pl-s is-0"><h2 id="pl-h">${say(T.h, L)}</h2><p class="pl-lead">${say(T.lead, L)}</p><p class="pl-by">${say(T.by, L)}</p><div class="pl-bar"></div></header>
      <ol>${T.sheets.map((s, i) => `<li class="pl-s is-${i + 1} ${i % 2 ? 'is-r' : 'is-l'}"><svg class="pl-st" aria-hidden="true"></svg>${i ? '' : door}<div class="pl-tx"><p class="pl-lv">${say(s.l, L)}</p><h3>${say(s.h, L)}</h3><p>${say(s.t, L)}</p></div></li>`).join('')}</ol>
      <footer class="pl-s is-7"><svg class="pl-st" aria-hidden="true"></svg><div class="pl-box"><p class="pl-no">${say(T.sheet, L)}</p></div></footer></div>
      <div class="pl-g" aria-hidden="true"><div><b>${say(T.you, L)}</b><i></i><span>${say(T.voice, L)}</span></div></div></div>`
  el.querySelector('.pl-bar')!.append(bar)
  const mine = document.createElement('p')
  mine.textContent = say(T.ours, L)
  const box = el.querySelector('.pl-box')!
  const row = document.createElement('div')
  row.className = 'pl-ln'
  row.append(...links)
  box.prepend(credit, ours, mine, row)
  old.replaceWith(el)
  const svgs = [...el.querySelectorAll<SVGSVGElement>('.pl-st')]
  const side = el.querySelector<HTMLElement>('.pl-g')!
  const draw = () => {
    svgs.forEach((s, i) => stairs(s, i, i === svgs.length - 2))
    // the measure starts where the stairs do
    const li = svgs[0].parentElement!
    side.style.setProperty('--from', `${li.offsetTop + li.offsetHeight}px`)
  }
  const ro = new ResizeObserver(draw)
  ro.observe(el)
  svgs.forEach((s) => ro.observe(s.parentElement!))
  return { el, off: () => ro.disconnect() }
}
export const view = () => trial(page(), 'fimescada', dress)
