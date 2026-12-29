// SCP-008 to read: the evacuation plan of a building whose rule is to have no evacuation plan. A fire inspector from outside draws a
// green arrow in every room, somebody rubs it out and writes the reason beside it. His lines get shorter, the arrows get greyer and
// stubbier, until a room that has none. The only arrow left is his own, and it goes through four empty rooms, one for each month.
// Where each essential fact of the sheet is told: 3 8 9 10 11 samples · 7 rule · 12 13 spread · 14 15 16 sick · 22 24 25 26 walk ·
// 23 animals · 20 wait · 4 6 burn · 28 origin · 29 30 russia · 5 last · 31 street. Also told: 18 19 and half of 21 (walk, sick).
// Kept for the end, and not to be said before it (nor in hook or acs): the four months and the cure.
// Cut for being too heavy: the dead flesh, the thick blood, the wounds, and the one way to stop a body. The file says "no evacuation
// plan", never "no door"; it does not say how many sites there are, nor what G2 means, nor who built them.
import './r008.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { drawPlan } from './r008-plan'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
interface Said { i: Text; r: Text[]; label?: Text }
const T = {
  h: x('Zombie Plague', 'Epidemia Zumbi'),
  what: x('SCP-008, escape plan', 'SCP-008, planta de fuga'),
  open: { i: x('You forgot to draw the way out.', 'Vocês esqueceram de desenhar a saída.'), r: [x('A disease is kept here. It kills everyone it infects, and afterwards they get up. Do not draw a way out.', 'Aqui se guarda uma doença. Ela mata todos que pega, e depois eles se levantam. Não desenhe saída.')] },
  samples: {
    label: x('Samples', 'Amostras'),
    i: x('I drew the arrow and you rubbed it out. Why?', 'Desenhei a seta e vocês apagaram. Por quê?'),
    r: [
      x('It is a prion, a protein that makes people ill. There are samples of it in every known site of this kind, which we call G2 here.', 'É um príon, uma proteína que adoece as pessoas. Há amostras dela em todos os locais conhecidos deste tipo, que aqui chamamos de G2.'),
      x('It infects everyone exposed to it and it kills them all. It is handled as an extreme biological hazard.', 'Pega em todos os que são expostos e mata todos. É tratada como perigo biológico extremo.'),
      x('The study is secret. Above all, it exists to prevent research that could one day lead to somebody making the disease.', 'O estudo é secreto. Serve, acima de tudo, para impedir pesquisas que um dia levem alguém a fabricar a doença.'),
    ],
  },
  rule: { i: x('Without an escape plan I can’t approve the building.', 'Sem plano de fuga eu não aprovo o prédio.'), r: [x('The rule at every G2 site is not to prepare an evacuation plan.', 'A regra em todos os locais G2 é não preparar plano de evacuação.')] },
  spread: {
    i: x('And this way, with a mask on?', 'E por aqui, de máscara?'),
    r: [
      x('The disease does not travel through air or water.', 'A doença não passa pelo ar nem pela água.'),
      x('It gets in through exposed mucous membranes, such as the eyes and the mouth, and it is carried by every fluid in the body. Whoever leaves may take it along.', 'Ela entra pelas mucosas expostas, como olhos e boca, e vai em todos os líquidos do corpo. Quem sai pode levar a doença junto.'),
    ],
  },
  sick: {
    label: x('Infirmary', 'Enfermaria'),
    i: x('Anyone who feels ill has to get out.', 'Quem passar mal precisa sair.'),
    r: [
      x('The symptoms show within three hours. It looks like flu, with a high fever. Later on, the person loses their reason.', 'Os sintomas aparecem em até três horas. Parece gripe, com febre alta. Mais tarde, a pessoa perde a razão.'),
      x('The coma comes about 20 hours after the first symptom, and 12 after the confusion becomes clear. That coma already counts as death.', 'O coma vem cerca de 20 horas depois do primeiro sintoma, e 12 depois que a confusão fica clara. Esse coma já conta como morte.'),
      x('All the organs stop. The nerves and the muscles go on working for several hours.', 'Todos os órgãos param. Os nervos e os músculos seguem funcionando por várias horas.'),
    ],
  },
  walk: {
    label: x('Corridor', 'Corredor'),
    i: x('The dead don’t use corridors.', 'Morto não usa corredor.'),
    r: [
      x('These do. The body gets used to the damage and does the basics: it stands up, balances on two legs, walks, grabs, crawls. Little is left of what the person knew, and reasoning is almost gone.', 'Estes usam. O corpo se acostuma ao estrago e faz o básico: levanta, se equilibra em duas pernas, anda, agarra, rasteja. Sobra pouco do que a pessoa sabia, e o raciocínio quase some.'),
      x('It goes with energy after whatever it sees, hears or smells that seems to be a living person. If it reaches someone, it tries to eat them.', 'Ele vai com energia atrás do que vê, ouve ou cheira e lhe parece gente viva. Se alcança alguém, tenta comer.'),
      x('The blood holds much more oxygen, and the muscles gain strength and stamina. What is left of the body can take a great deal. It is very hard to stop one of them.', 'O sangue guarda muito mais oxigênio, e os músculos ganham força e fôlego. O corpo que sobra aguenta muito. É muito difícil parar um deles.'),
    ],
  },
  animals: { i: x('And animals?', 'E os bichos?'), r: [x('An animal that catches it stays still. Its brain is too damaged.', 'Bicho que pega fica parado. O cérebro dele se estraga demais.')] },
  wait: { i: x('Then lock up and wait.', 'Então tranquem e esperem.'), r: [x('The body can come to use so little energy that it lasts more than ten years without food.', 'O corpo pode passar a gastar tão pouco que aguenta mais de dez anos sem comer.')] },
  burn: [
    { i: x('Power cut?', 'Faltou luz?'), r: [x('The place is burned and irradiated.', 'O lugar é queimado e irradiado.')] },
    { i: x('Silence?', 'Silêncio?'), r: [x('After eight hours with no news at all, the place is burned and irradiated.', 'Com oito horas sem notícia nenhuma, o lugar é queimado e irradiado.')] },
    { i: x('Soldiers?', 'Soldados?'), r: [x('If a political or military action could end with the building dismantled, the place is burned and irradiated.', 'Se uma ação política ou militar puder acabar com o prédio desmontado, o lugar é queimado e irradiado.')] },
    { i: x('A leak?', 'Vazou?'), r: [x('If the disease gets out, the place is burned and irradiated.', 'Se a doença escapa, o lugar é queimado e irradiado.')] },
  ],
  origin: { i: x('Where did it come from?', 'De onde ela veio?'), r: [x('There is strong evidence that it did not form naturally on Earth. If it had, relatives of it would already have taken the place of much of nature.', 'Há indício forte de que ela não se formou naturalmente na Terra. Se tivesse sido aqui, parentes dela já teriam tomado o lugar de boa parte da natureza.')] },
  russia: {
    i: x('And the other sites?', 'E os outros locais?'),
    r: [
      x('In 1959, after the G2 sites were discovered, a joint effort with the Soviet Union was agreed, to find them and put an end to the disease. It was short.', 'Em 1959, depois da descoberta dos locais G2, foi combinado um trabalho em conjunto com a União Soviética, para achar esses locais e acabar com a doença. Durou pouco.'),
      x('Since it ended, nobody knows what became of the part the Russians kept.', 'Desde que terminou, ninguém sabe o que houve com a parte que ficou com os russos.'),
    ],
  },
  last: { i: x('Just mine, then. From my desk to the street.', 'Só a minha, então. Da minha mesa até a rua.'), r: [x('Four months from now.', 'Daqui a quatro meses.'), x('Whoever works here and leaves spends that time in isolation.', 'Quem trabalha aqui e sai passa esse tempo isolado.')] },
  months: [x('Month 1', 'Mês 1'), x('Month 2', 'Mês 2'), x('Month 3', 'Mês 3'), x('Month 4', 'Mês 4')],
  cure: x('There is a cure. SCP-500 heals the disease completely, even in advanced cases.', 'Existe cura. O SCP-500 cura a doença por completo, até em caso avançado.'),
}

export const view = () => readPage({
  id: '008',
  name: x('Zombie Plague', 'Epidemia Zumbi'),
  hook: x('A disease that kills everyone it infects, and then they get up. An inspector tries to draw the way out of the place where it is kept.', 'Uma doença que mata todos que pega, e depois eles se levantam. Um inspetor tenta desenhar a saída do lugar onde ela fica guardada.'),
  author: 'Unknown Author',
  acs: {
    contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('It passes from person to person through the fluids of the body, and never through air or water.', 'Passa de pessoa para pessoa pelos líquidos do corpo, e nunca pelo ar nem pela água.'),
      risk: x('Whoever catches it falls ill within three hours and dies in about a day. The body walks again and looks for living people.', 'Quem pega adoece em até três horas e morre em cerca de um dia. O corpo volta a andar e procura gente viva.'),
    },
  },
  ours: x('The inspector, the plan with its rooms, the erased arrows, the reasons written beside them and the four months applying to him too are SCPVerse creations. In the file, the four months are for those who work there.', 'O inspetor, a planta com as salas, as setas apagadas, os motivos escritos ao lado e os quatro meses valerem também para ele são criação do SCPVerse. Na ficha, os quatro meses são para quem trabalha lá.'),
  left: [
    x('A drawing of the protein, with its recipe removed from the file.', 'Um desenho da proteína, com a receita dela retirada do arquivo.'),
    x('The notice at the door: the file is secret, by order of the council.', 'O aviso na entrada: o arquivo é secreto, por ordem do conselho.'),
    x('What happens to the flesh and the blood after death, and how a body like that is stopped. We left it out because it is too heavy.', 'O que acontece com a carne e o sangue depois da morte, e como se para um corpo desses. Deixamos de fora por ser pesado demais.'),
  ],
  kin: [
    { id: '610', name: x('The Flesh that Hates', 'A Carne que Odeia'), why: x('Another contagion that takes over the body.', 'Outro contágio que toma conta do corpo.') },
    { id: '049', name: x('Plague Doctor', 'Médico da Peste'), why: x('He wants to cure a plague that only he can see.', 'Quer curar uma peste que só ele vê.') },
  ],
  next: { id: '500', name: x('Panacea', 'Panaceia'), why: x('The cure for this one.', 'A cura desta aqui.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const said = (s: Said, tag = 'div') => `${s.label ? `<p class="f-label">${t(s.label)}</p>` : ''}<p class="f-i">${t(s.i)}</p><${tag} class="f-r">${s.r.map((q) => `<p>${t(q)}</p>`).join('')}</${tag}>`
    const row = (k: string, inner: string) => `<section class="f-row is-${k}" data-row="${k}"><div class="f-art" aria-hidden="true"></div>${inner}</section>`
    return `<div class="f-plan">
      ${row('open', `<header><h1>${t(T.h)}</h1><p class="f-label">${t(T.what)}</p></header>${said(T.open)}`)}
      ${row('samples', said(T.samples))}
      ${row('rule', said(T.rule))}
      ${row('spread', said(T.spread))}
      ${row('sick', said(T.sick))}
      ${row('walk', said(T.walk))}
      ${row('pair', `<div class="f-cell">${said(T.animals)}</div><div class="f-cell">${said(T.wait)}</div>`)}
      ${row('burn', T.burn.map((b) => `<div class="f-cell">${said(b)}</div>`).join(''))}
      ${row('origin', said(T.origin))}
      ${row('russia', said(T.russia))}
      ${row('last', said(T.last))}
      ${T.months.map((m, i) => row(`m${i + 1}`, `<p class="f-label">${t(m)}</p>`)).join('')}
      <section class="f-street"><p>${t(T.cure).replace('SCP-500', '<span>SCP-500</span>')}</p></section>
    </div>
    <div class="f-end"><div class="f-cls">${p.bar}</div>${p.next}<footer>${p.left}<div class="f-small"><p>${p.credit}</p><p>${p.ours}</p><p class="f-li">${p.source}${p.licence}</p></div></footer></div>`
  },
  mount: ({ root, reduced, onEnd }) => onEnd(drawPlan(root, reduced)),
  scene: () => {
    const air = loop('ventilacao', 0.06)
    return { nodes: [], end: () => air.stop(1.2) }
  },
})
