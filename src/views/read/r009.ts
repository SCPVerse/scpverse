// SCP-009 to read: a thermometer read from the cold to the heat. The glass runs down the side of the whole page, and the big letters
// do what the red water does at that mark: they drift as steam, sway as water, and set in slabs as ice, at the warm end. When the
// degrees run out the same glass measures metres, each bar drawn to scale, and they only get shorter. The last one has no number.
// Not before their place: the spider (the notice at the top only names the theme), Cassidy missing, the sea.
import './r009.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { beach, flakes, pool, slabs, steam, tank, trade, tunnel, wave } from './r009-art'
import * as T from './r009-text'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const view = () => readPage({
  id: '009',
  name: x('Red Ice', 'Gelo Vermelho'),
  hook: x('Red water that melts in the cold and freezes in the heat. Any water it touches turns into it.', 'Uma água vermelha que derrete no frio e congela no calor. Toda água que encosta nela vira a mesma coisa.'),
  author: 'Chameleon X',
  acs: {
    contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('It is held in a frozen tank. If it ever reached the sea, it could end life on the planet.', 'Está presa num tanque gelado. Se alcançasse o mar, poderia acabar com a vida no planeta.'),
      risk: x('A touch feels only slightly warm. After that, the water in the body itself begins to freeze.', 'Quem encosta sente só um calor leve. Depois, a água do próprio corpo começa a congelar.'),
    },
  },
  ours: x('The thermometer, the change from degrees to metres, the order of the measures, the puddle in the street and the drawings are SCPVerse creations.', 'O termômetro, a troca de graus por metros, a ordem das medidas, a poça da rua e os desenhos são criação do SCPVerse.'),
  left: [
    x('How the tests are done: in a vacuum, in protective suits, with 12 hours of isolation afterwards.', 'Como se fazem os testes: no vácuo, com roupa de proteção e 12 horas de isolamento depois.'),
    x('The ban on cooling it too much, and a plan to use it in energy research, now shelved.', 'A proibição de esfriá-la demais, e um plano de usá-la em pesquisa de energia, hoje engavetado.'),
    x('A hint that another SCP may be involved in its origin, with the number blacked out.', 'Uma pista de que outro SCP pode ter a ver com a origem dela, com o número apagado.'),
    x('The recording of the cave, with every line the agents say.', 'A gravação da caverna, com todas as falas dos agentes.'),
  ],
  kin: [
    { id: '3023', name: x('And then it decided to be an angry spider', 'E então aquilo decidiu ser uma aranha raivosa'), why: x('What Cassidy recognised in the cave.', 'O que Cassidy reconheceu na caverna.') },
    { id: '507', name: x('Reluctant Dimension Hopper', 'Saltador de Dimensões Relutante'), why: x('The report about the red snow came back with him.', 'O relatório da neve vermelha voltou com ele.') },
  ],
  next: { id: '354', name: x('The Red Pool', 'A Poça Vermelha'), why: x('The pool in the cave reminded Hewes of this one.', 'O poço da caverna fez Hewes se lembrar deste.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]).replace(/SCP-\d+|−\d+ °C|\b\d+ (?:metres|metros|minutes|minutos)\b/g, (m) => `<span class="h-nb">${m}</span>`)
    const line = ([f, k]: T.Line, cls = 'h-p') => `<p class="${cls}" data-f="${f}">${t(k)}</p>`
    const all = (list: readonly T.Line[]) => list.map((s) => line(s)).join('')
    const big = ([f, k]: T.Line, draw: (s: string) => string, cls: string) => `<h2 class="h-big ${cls}" data-f="${f}" aria-label="${esc(k[L])}">${draw(esc(k[L]))}</h2>`
    const mark = (k: Text) => `<p class="h-mark"><span>${t(k)}</span></p>`
    /** One stretch of the glass. `s` is what the red water is there. */
    const part = (c: string, s: 'gas' | 'wet' | 'ice', inner: string) => `<section class="h-part is-${c}"><i class="h-tube is-${s}" aria-hidden="true"></i><div class="h-in">${inner}</div></section>`
    return `<div class="h-all">
    ${part('steam', 'gas', `<h1>${t(x('Red Ice', 'Gelo Vermelho'))} <span>SCP-009</span></h1>${big(T.STEAM, steam, 'is-gas')}${line(T.WHAT, 'h-what')}${line(T.GUIDE, 'h-guide')}`)}
    ${part('runs', 'wet', `${mark(x('−100 °C: the steam turns to water', '−100 °C: o vapor vira água'))}${big(T.RUNS, wave, 'is-wet')}<div class="h-two">${all(T.LOOKS)}</div>`)}
    ${part('tank', 'wet', `${mark(x('−30 to −25 °C: where it is kept', '−30 a −25 °C: onde ela fica guardada'))}<div class="h-side"><div>${all(T.TANK)}</div>${tank()}</div>`)}
    ${part('alarm', 'wet', `${mark(x('−5 °C: the alarm', '−5 °C: o alarme'))}<p class="h-lock" data-f="${T.ALARM[0]}">${t(T.ALARM[1])}</p>${line(T.FLOOD)}`)}
    ${part('zero', 'ice', `${mark(x('0 °C: where ordinary ice melts', '0 °C: onde o gelo comum derrete'))}${big(T.ZERO, slabs, 'is-ice')}<div class="h-two">${all(T.TRADE)}</div>${trade()}`)}
    ${part('warm', 'ice', `${mark(x('Above 0 °C: everything else', 'Acima de 0 °C: todo o resto'))}${line(T.PASS, 'h-say')}<ul class="h-taken">${T.TAKEN.map((k) => `<li>${t(k)}</li>`).join('')}</ul><div class="h-two">${line(T.LIST)}${line(T.TIME)}</div>`)}
    ${part('hand', 'ice', `${big(T.HAND, slabs, 'is-ice is-long')}<div class="h-one">${all(T.FROST)}</div>`)}
    ${part('snow', 'ice', `${flakes()}${line(T.SNOW, 'h-say')}<div class="h-two">${all(T.REPORT)}</div>`)}
    ${part('found', 'ice', `<div class="h-one">${all(T.FOUND)}</div><p class="h-turn">${t(T.TURN)}</p>`)}
    ${T.STEPS.map((s, i) => part(`step is-s${i}`, 'ice', `${mark(s.mark)}<i class="h-bar" style="--m:${s.m}" aria-hidden="true"></i><div class="h-one">${all(s.lines)}</div>${i === 3 ? pool() : i === 5 ? tunnel() : ''}`)).join('')}
    ${part('sea', 'ice', `${mark(x('Metres: the number is blacked out', 'Metros: o número está apagado'))}${line(T.LASTMARK)}${big(T.SEA, slabs, 'is-ice')}<div class="h-one">${all(T.ROCK)}</div>`)}
    <div class="h-end">${beach()}<p class="h-grey" data-f="52">${t(T.GREY)}</p></div>
    </div>
    <footer class="h-foot"><div class="h-cols"><div>${p.bar}${p.next}</div><div>${p.left}</div></div>
      <div class="h-small"><p>${p.credit}</p><p>${p.ours}</p><p class="h-links">${p.licence}${p.source}</p></div></footer>`
  },
  scene: () => {
    const wind = loop('vento', 0.09)
    return { nodes: [], end: () => wind.stop(1.2) }
  },
})
