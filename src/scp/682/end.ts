// The page of SCP-682 (/scp/682, under its cover): the certificate of the medal for whoever killed it. The log of tests announces
// the Foundation Star three times, for three people, and crosses out the three. So the page ends three times: the certificate is
// filled in, there is nothing under it but acid, and further down the animal is back.
// Facts: the file and Test Log T-98816-OC108/682. The certificate, the star and the box are ours. The log has no dates in order:
// never say that one test came after another unless the log ties them (the peanuts; the dune, the bag, the statue and the sewer).
import type { Lang } from '../../i18n'

type Say = [en: string, pt: string]
/** In the language of the page, with the numbers of things and people never broken in two at the end of a line. */
const pick = (L: Lang) => (s: Say) => (L === 'en' ? s[0] : s[1]).replace(/\b(SCP|D)-\d+/g, '<span class="md-nb">$&</span>')

// ---- drawings
const BODY = 'M4 128Q58 106 94 80L98 58 114 70Q130 60 148 56L156 30 172 51Q198 44 222 49L232 28 246 50Q262 55 274 50 290 33 318 35 336 37 346 50L386 60Q398 66 393 78L384 80 379 94 373 80 362 80 357 95 351 80 340 80 335 93 329 80Q318 82 313 92L322 101 327 90 333 102 343 103 348 92 354 104 364 104 369 94 375 105Q376 118 358 120L316 119Q292 117 278 110 264 120 260 132L264 152 280 166H234L232 136Q200 143 168 135L166 152 180 166H134L132 130Q118 114 98 119 58 129 4 134z'
/** The animal as a stencil: the bridges and the eye are holes, so whatever is behind shows through. */
const beast = (id: string, fill: string, more = '') => `<mask id="${id}"><rect width="400" height="170" fill="#fff"/><g stroke="#000" stroke-width="5" fill="none"><path d="M118 50V150M206 30V150M284 20L276 130"/></g><path d="M308 56q10-9 22 0-11 7-22 0z"/></mask><g mask="url(#${id})"><path d="${BODY}" fill="${fill}"/>${more}</g>`
const profile = (id: string, fill: string) => `<svg class="md-b" viewBox="0 0 400 170" aria-hidden="true" focusable="false">${beast(id, fill)}</svg>`
/** Crystal over the animal, from the tail up to `to`; from `from` on is what remains of it afterwards. */
const FACETS = Array.from({ length: 34 }, (_, i) => { const x = (i % 17) * 25 - 12, y = i < 17 ? 18 : 92; return `<path d="M${x} ${y + ((i * 7) % 5) * 5}l${17 + (i % 3) * 4} 30-9 46-20-22z" fill="${['#8fb3b8', '#cfd3ca', '#b9c9c6'][i % 3]}"/>` }).join('')
const crystal = (i: number, to: number, from = 0) => `<svg viewBox="0 0 400 170" aria-hidden="true" focusable="false"><clipPath id="md-c${i}"><path d="${from ? `M${from * 4} 0H400V170H${from * 4 - 22}l16-40-22-34 20-46z` : 'M0 0H400V170H0z'}"/></clipPath><clipPath id="md-k${i}"><path d="M0 0H${to * 4}l-14 44 18 40-16 38 10 48H0z"/></clipPath><g clip-path="url(#md-c${i})">${beast(`md-m${i}`, '#3a0f16', to ? `<g clip-path="url(#md-k${i})"><path d="${BODY}" fill="#a9c2c4"/><g clip-path="url(#md-body)">${FACETS}</g></g>` : '')}</g></svg>`
const RIVETS = [70, 140, 210, 350, 420, 490].flatMap((x) => [[x, 44], [44, x - 10], [516, x - 10]]).filter(([, y]) => y < 450).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.500" fill="#3a0f16"/>`).join('')
/** The chamber, cut open: five metres, the lining, the acid. `open` is the last scene, with the north wall gone. */
const chamber = (id: string, open: boolean, five: string, lining: string) => {
  const top = open ? 148 : 74
  return `<svg class="md-ch" viewBox="0 0 560 500" aria-hidden="true" focusable="false">
    <rect x="30" y="30" width="500" height="440" fill="#742d28"/><rect x="58" y="58" width="444" height="384" fill="#54191d"/>
    <path d="M58 ${top}q37-9 74 0t74 0 74 0 74 0 74 0 74 0V442H58z" fill="#8b9a0c"/><path d="M58 ${top}q37-9 74 0t74 0 74 0 74 0 74 0 74 0v30q-37 9-74 0t-74 0-74 0-74 0-74 0-74 0z" fill="#c9d62b"/>
    <g transform="translate(92 236) scale(.94)">${beast(id, '#2f3a08')}</g><ellipse cx="392" cy="289" rx="9" ry="${open ? 1.6 : 5}" fill="#ffb71c"/>
    <g fill="none" stroke="#f3f7a6" stroke-width="3"><circle cx="466" cy="262" r="6"/><circle cx="452" cy="224" r="4"/><circle cx="474" cy="196" r="8"/><circle cx="140" cy="250" r="5"/><circle cx="126" cy="212" r="7"/></g>
    <path d="M58 58H502V442H58z" fill="none" stroke="#cfd3ca" stroke-width="6"/>${RIVETS}
    ${open ? `<path d="M424 22h118v116l-32-6-10 14-26-30 12-18-34-10 4-28-32-8z" fill="#f8bfae"/><path d="M462 128l-14 12 10 14M508 152l-10 26 14 20-6 30" fill="none" stroke="#f8bfae" stroke-width="5"/><g fill="#742d28" stroke="#3a0f16" stroke-width="3"><path d="M498 34l34 8-8 30-30-6zM540 96l18 12-12 22-18-14zM470 60l18 6-8 16-14-8z"/></g>`
      : `<g fill="#fff1e2" font-family="'Sofia Sans Extra Condensed',Archivo,sans-serif" font-weight="700" font-size="28" text-anchor="middle"><text x="280" y="496" fill="#3a0f16">${five}</text><text x="280" y="465">${lining}</text></g><path d="M58 486h140M362 486h140M58 476v20M502 476v20" stroke="#3a0f16" stroke-width="3" fill="none"/>`}</svg>`
}
const star = `<svg class="md-star" viewBox="0 0 100 100" aria-hidden="true" focusable="false"><path d="M50 3L61 34 94 27 72 52 94 77 61 70 50 97 39 70 6 77 28 52 6 27 39 34z" fill="#ffb71c" stroke="#3a0f16" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="52" r="13" fill="none" stroke="#3a0f16" stroke-width="3"/></svg>`

/** The edge the acid leaves on the paper, in pixels up from the bottom, left to right: the same bite on every screen. */
const bite = (from: number, to: number, grow: number, side: boolean) => {
  const p = Array.from({ length: 23 }, (_, i) => { const k = 1 - i / 22, up = to ? from + (to - from) * k + Math.sin(i * 1.9) * 9 + Math.sin(i * 4.3) * 6 + grow : 0; return `${side ? `calc((100% - var(--pad) * 0.8 - ${grow}px) * ${k.toFixed(3)})` : `${(k * 100).toFixed(1)}%`} calc(100% - ${Math.max(0, up).toFixed(0)}px)` })
  // on the last one it has eaten the right side of the frame too, up to where the words begin
  if (side) p.unshift(...[[0, 30], [0.5, 34], [0.35, 41], [0.72, 48], [0.6, 57], [0.88, 62]].map(([k, y]) => `calc(100% - var(--pad) * ${k} - ${k ? grow : 0}px) ${y}%`))
  return `polygon(0 0,100% 0,${p.join(',')})`
}
const cut = (html: string) => `<s class="md-cut"><span>${html}</span><svg viewBox="0 0 100 20" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M1 13Q22 5 48 11T99 6"/></svg></s>`

// ---- the six lists of the file: a number, or a covered name (its length); + dead, ? missing
const RUNS = ['7 3 8+ D-129+ D-027+ D-173+ D-200+ D-193+', '3 12 7 D-124 D-137+ D-201+ D-202+ D-203+', '7 9 8 6+ D-018+ D-211+ D-216', '8 6 5 8 5 12 8+ 8+ 7+ 6+ 3+', 'D-221 10+ 8+ 6+ D-028+ D-111+ D-281+ D-209+', '10 6 D-291? 8+ 13+ D-299+ D-277+ D-278+ D-279+']

// ---- the tests, one idea a line: what they used, what happened, what it got out of it
const IDEAS: { t: Say; did: Say; got: Say }[] = [
  { t: ['A statue', 'Uma estátua'],
    did: ['Locked in with SCP-173, which moves when it is out of sight, the animal backed against the farthest wall and stared for six hours without a break. Then agents shot out its eyes, and the statue got to it.', 'Trancado com o SCP-173, que se mexe quando está fora da vista, o bicho encostou na parede mais longe e o encarou por seis horas sem parar. Aí agentes atiraram nos olhos dele, e a estátua o feriu.'],
    got: ['It healed, opened eyes all over its body, many under a hard, clear cover, and stared for twelve more hours.', 'Ele se curou, abriu olhos pelo corpo todo, muitos com uma capa dura e transparente, e encarou por mais doze horas.'] },
  { t: ['One peanut', 'Um amendoim'],
    did: ['Its skin swelled over 62% of its body, and it was helpless for an hour. So they threw in five thousand, with a hundred tons of flour and six hundred litres of punch made of peanuts.', 'A pele inchou em 62% do corpo, e ele ficou uma hora fora de combate. Então jogaram cinco mil, com cem toneladas de farinha e seiscentos litros de batida de amendoim.'],
    got: ['It swelled until the walls burst, got out and killed 75 people. Another 99 were injured. O5 refused to go on: the first allergy may have been an act, to make them try more.', 'Ele inchou até arrebentar as paredes, fugiu e matou 75 pessoas. Outras 99 ficaram feridas. O O5 recusou continuar: a primeira alergia pode ter sido fingida, para que tentassem mais.'] },
  { t: ['The Sun', 'O Sol'],
    did: ['They sent it off in a rocket. In five days it tore the ship open.', 'Mandaram o bicho num foguete. Em cinco dias ele rasgou a nave.'],
    got: ['In seven more it grew wings a kilometre wide and rode the solar wind home, after 28 days in space.', 'Em mais sete criou asas de um quilômetro e voltou no vento solar, depois de 28 dias no espaço.'] },
  { t: ['A laser', 'Um laser'],
    did: ['It was cut into two equal halves. Both grew back, eyed each other and, hours later, dropped. After two days with no sign of life, two Class D were sent in.', 'Foi cortado em duas metades iguais. As duas cresceram, se olharam e, horas depois, caíram. Após dois dias sem sinal de vida, mandaram entrar dois Classe D.'],
    got: ['It broke out, and many died. The halves worked together. When one was badly hurt, the other ate it.', 'Houve fuga, e muita gente morreu. As metades agiam juntas. Quando uma ficou muito ferida, a outra a comeu.'] },
  { t: ['Forgetting', 'Esquecer'],
    did: ['Eight days of treatment erased its memory. Like a newborn animal, it wanted to kill nothing. Then a mosquito bit it in its sleep.', 'Oito dias de tratamento apagaram a memória dele. Como um filhote, não queria matar nada. Aí um mosquito o picou enquanto dormia.'],
    got: ['It killed the mosquito, and the hatred was back. Seven people died in the escape. In four months its mind and most of its memories had returned.', 'Ele matou o mosquito, e o ódio voltou. Sete pessoas morreram na fuga. Em quatro meses tinham voltado a inteligência e a maior parte das lembranças.'] },
  { t: ['The dark', 'O escuro'],
    did: ['SCP-689, as the file asked. After five minutes with the lights off, the animal lay in a puddle with no sign of life. A Class D took three steps in.', 'O SCP-689, como a ficha pedia. Depois de cinco minutos de luz apagada, o bicho estava numa poça, sem sinal de vida. Um Classe D deu três passos na sala.'],
    got: ['It was playing dead. It attacked and escaped, killing one of the two agents on guard. SCP-689 killed the other.', 'Ele se fingia de morto. Atacou e fugiu, matando um dos dois agentes de guarda. O outro foi morto pelo SCP-689.'] },
  { t: ['A nuclear bomb', 'Uma bomba nuclear'],
    did: ['Somebody did ask. O5 said no.', 'Teve quem pedisse. O O5 disse não.'],
    got: ['If it lived through that and adapted, everyone would be lost.', 'Se ele sobrevivesse e se adaptasse, estaria tudo perdido para todo mundo.'] },
  { t: ['A broom', 'Uma vassoura'],
    did: ['Nobody approved this one. It stuck in the animal’s eye, and the animal took it out calmly, looked at it and tossed it aside.', 'Ninguém autorizou esta. Ela entrou no olho do bicho, e ele a tirou com calma, examinou e jogou de lado.'],
    got: ['It laughed: “They’re getting desperate.” Who threw the broom is still unknown.', 'Ele riu: “Estão ficando desesperados.” Ainda não se sabe quem jogou.'] },
]

const HOURS: { h: string; at: [to: number, from?: number]; p: Say }[] = [
  { h: '4:00', at: [0], p: ['It tears at the spot where it was touched. Several times, it asks what they have exposed it to.', 'Ele rasga o próprio corpo no lugar do contato. Pergunta várias vezes a que foi exposto.'] },
  { h: '8:00', at: [14], p: ['The crystal begins, much slower than usual.', 'O cristal começa, bem mais devagar que o normal.'] },
  { h: '12:00', at: [46], p: ['Extreme pain. Convulsions.', 'Muita dor. Convulsões.'] },
  { h: '13:00', at: [62], p: ['The crystal stops at 62% of its body. That whole part explodes.', 'O cristal para em 62% do corpo. Toda essa parte explode.'] },
  { h: '14:00', at: [0, 62], p: ['With much of its body gone, limbs included, it is already recovering. It says it will try to kill and eat everyone who took part in this test.', 'Sem boa parte do corpo, membros incluídos, ele já se recupera. Diz que vai tentar matar e comer toda a equipe deste teste.'] },
]

/** who speaks · what is said · how close the microphone is, for its own lines */
const TAPE: { who: 'dr' | 'd' | 'it'; near?: 1 | 2 | 4; note?: Say; say?: Say }[] = [
  { who: 'dr', say: ['Now, why did you kill those farmers?', 'Então, por que você matou aqueles fazendeiros?'] },
  { who: 'it', near: 1, note: ['no answer', 'sem resposta'] },
  { who: 'dr', say: ['Talk now, or we take you out of this test and put you back in…', 'Fale agora, ou tiramos você deste teste e pomos de volta no…'] },
  { who: 'it', near: 1, note: ['speaks, but not clearly enough to understand', 'fala, e não dá para entender'] },
  { who: 'dr', note: ['to D-085', 'para D-085'], say: ['Move the microphone closer.', 'Chegue o microfone mais perto.'] },
  { who: 'it', near: 2, say: ['…they were…', '…eles eram…'], note: ['the rest is lost', 'o resto se perde'] },
  { who: 'dr', note: ['to D-085', 'para D-085'], say: ['There is a limit to what that microphone can pick up. Closer!', 'Esse microfone tem limite. Mais perto!'] },
  { who: 'd', say: ['Look at its throat, man, it’s wrecked! It isn’t talk…', 'Olha a garganta dele, está destruída! Ele não está fal…'], note: ['screams', 'grita'] },
  { who: 'it', near: 4, note: ['attacking D-085', 'atacando D-085'], say: ['…they were… disgusting.', '…eles eram… nojentos.'] },
]

export function certificates(L: Lang): string {
  const t = pick(L)
  const bar = (n: number) => `<i class="md-bar" style="--n:${n}"></i>`
  const covered = (n: number) => `${bar(n)}<span class="sr-only">${t(['(name covered)', '(nome coberto)'])}</span>`
  const NAMES = [t(['Researcher Lee Roy Carlson', 'Pesquisador Lee Roy Carlson']), `Dr. ${covered(6)}`, `${t(['Dr.', 'Dra.'])} Samantha ${covered(8)}`]
  const cert = (id: string, from: number, to: number, lines: string, live = true) => `<div class="md-cert${live ? ' is-live' : ''}" style="--room:${to}px">
      <div class="md-burn" style="clip-path:${bite(from, to, 0, to > 200)}"></div><div class="md-paper" style="clip-path:${bite(from, to, 7, to > 200)}"><i></i></div>
      <div class="md-in">${star}${profile(id, '#a01f16')}<p class="md-ct">${t(['The Foundation Star', 'Estrela da Fundação'])}</p><p>${t(['for putting an end to SCP-682', 'por dar fim ao SCP-682'])}</p>${lines}</div></div>`
  const medal = (n: 1 | 2 | 3, h: Say, before: Say[], from: number, to: number, back: string) => `<section class="md-medal is-${n}" aria-labelledby="md-h${n}">
      <div class="md-tell"><h2 id="md-h${n}">${t(h)}</h2>${before.map((p) => `<p>${t(p)}</p>`).join('')}</div>
      ${cert(`md-p${n}`, from, to, `<p class="md-name">${cut(NAMES[n - 1])}</p><p class="md-sign">${t(['Signature', 'Assinatura'])}</p>`)}
      <div class="md-acid" aria-hidden="true"><svg viewBox="0 0 1200 40" preserveAspectRatio="none"><path d="M0 18q75-20 150 0t150 0 150 0 150 0 150 0 150 0 150 0 150 0V40H0z" fill="#c9d62b"/></svg><b></b><b></b><b></b><b></b><b></b></div>
      <div class="md-back">${back}</div></section>`
  const who = { dr: t(['Doctor', 'Doutor']), d: 'D-085', it: 'SCP-682' }
  const run = (s: string, i: number) => {
    const all = s.split(' '), dead = all.filter((q) => q.endsWith('+')).length
    const tag = (q: string) => { const k = q.endsWith('+') ? 'is-dead' : q.endsWith('?') ? 'is-lost' : '', n = q.replace(/[+?]/, ''); return `<span class="${k}">${n.startsWith('D') ? n : bar(Number(n))}</span>` }
    return `<li><b>${i + 1}</b><p>${t([`${all.length} names, ${dead} dead${i === 5 ? ', 1 missing' : ''}`, `${all.length} nomes, ${dead} mortos${i === 5 ? ', 1 desaparecido' : ''}`])}</p><div aria-hidden="true">${all.map(tag).join('')}</div></li>`
  }
  const out = (href: string, s: Say) => `<a href="${href}" target="_blank" rel="noopener noreferrer">${t(s)}<span class="sr-only"> ${t(['(opens in a new tab)', '(abre em outra aba)'])}</span></a>`
  return `<div class="md">
  <svg width="0" height="0" class="md-defs" aria-hidden="true" focusable="false"><clipPath id="md-body"><path d="${BODY}"/></clipPath></svg>
  <section class="md-open" aria-labelledby="md-h0">
    <div class="md-first"><h2 id="md-h0">${t(['The medal for killing this animal has been announced three times. All three lines are crossed out.', 'Três vezes já se anunciou a medalha por matar este animal. As três linhas estão riscadas.'])}</h2>
      <p>${t(['It is an enormous reptile that thinks, and in several interviews it has said how much it hates all life. The order is to destroy it as soon as possible. The same order admits that there is no way to do it: all anyone has managed is to hurt it badly.', 'Ele é um réptil enorme, que pensa, e em várias entrevistas já disse o quanto odeia tudo o que vive. A ordem é destruí-lo o quanto antes. A mesma ordem admite que não há como: o máximo que se conseguiu foi machucá-lo muito.'])}</p></div>
    ${cert('md-p0', 0, 0, `<ol class="md-three">${NAMES.map((n) => `<li>${cut(n)}</li>`).join('')}</ol>`, false)}
  </section>

  <section class="md-cell" aria-labelledby="md-h-cell">
    ${chamber('md-pc', false, '5 m × 5 m × 5 m', t(['25 cm of steel', '25 cm de aço']))}
    <div class="md-tell"><h2 id="md-h-cell">${t(['What had to be killed', 'O que era preciso matar'])}</h2>
      <p>${t(['It is kept in a chamber five metres long, wide and high, lined with 25 centimetres of steel that resists acid, and filled with hydrochloric acid until the animal is covered and unable to act. The Foundation keeps 50 kilometres of land around it empty of people.', 'Ele fica numa câmara de cinco metros de comprimento, largura e altura, forrada com 25 centímetros de aço que resiste a ácido e cheia de ácido clorídrico até o bicho ficar coberto e sem condições de agir. Em volta, a Fundação mantém 50 quilômetros de terra sem moradores.'])}</p>
      <p>${t(['Where it came from is unknown. It is highly intelligent: in its short time with SCP-079, a computer that thinks for itself, the two held a complex conversation.', 'De onde veio, não se sabe. É muito inteligente: no pouco tempo que passou com o SCP-079, um computador que pensa sozinho, os dois tiveram uma conversa complexa.'])}</p>
      <p>${t(['Its body changes fast, growing with what it eats and shrinking with what it sheds. Anything it swallows gives it energy, living or not. It has been seen walking and talking with 87% of its body destroyed or rotten.', 'O corpo muda depressa: cresce com o que come e encolhe com o que larga. Tudo o que ele engole vira energia, vivo ou não. Já foi visto andando e falando com 87% do corpo destruído ou podre.'])}</p>
      <p class="md-gill">${t(['Inside its nostrils there are gills that filter food out of any liquid. The acid that holds it down also feeds it, and it keeps growing back out of that acid.', 'Dentro das narinas há guelras que filtram comida de qualquer líquido. O ácido que o prende também o alimenta, e é desse ácido que ele se refaz o tempo todo.'])}</p></div>
  </section>

  <section class="md-rec" aria-labelledby="md-h-rec"><div>
    <h2 id="md-h-rec">${t(['Nobody may speak to it', 'Ninguém pode falar com ele'])}</h2>
    <p>${t(['The fear is that talking will send it into a rage. Anyone who tries without permission is restrained and taken away by force. In this recorded interview, D-085 is one of the Class D, the people the Foundation uses in tests.', 'O medo é que a conversa o deixe furioso. Quem tenta sem autorização é contido e retirado à força. Nesta entrevista gravada, D-085 é um dos Classe D, as pessoas que a Fundação usa em testes.'])}</p>
    <dl>${TAPE.map((q) => `<div class="is-${q.who}${q.near ? ` is-n${q.near}` : ''}"><dt>${who[q.who]}</dt><dd>${q.who === 'd' || q.near === 2 ? `${t(q.say!)} <em>(${t(q.note!)})</em>` : `${q.note ? `<em>(${t(q.note)})</em> ` : ''}${q.say ? t(q.say) : ''}`}</dd></div>`).join('')}</dl>
    <p class="md-off">${t(['The doctor leaves the room. The recording ends.', 'O doutor sai da sala. A gravação acaba.'])}</p></div>
  </section>

  <section class="md-runs" aria-labelledby="md-h-runs">
    <div class="md-tell"><h2 id="md-h-runs">${t(['Seventeen attempts', 'Dezessete tentativas'])}</h2>
      <p>${t(['It has tried to escape seventeen times, and six times it got out. No team of fewer than seven may face it. The file lists who went after it: 51 names in all, 31 of them marked as dead and one as missing. Many are blacked out, so one person may be on two lists.', 'Ele tentou fugir dezessete vezes, e em seis conseguiu. Nenhuma equipe com menos de sete pessoas pode enfrentá-lo. A ficha lista quem foi atrás dele: são 51 nomes, 31 marcados como mortos e um como desaparecido. Muitos estão cobertos de preto, e a mesma pessoa pode estar em duas.'])}</p>
      <p>${t(['On the fifth list, only D-221 is not marked as dead.', 'Na quinta lista, só D-221 não está marcado como morto.'])}</p></div>
    <ol>${RUNS.map(run).join('')}</ol>
    <p class="md-key" aria-hidden="true"><span class="is-dead">${t(['dead', 'morto'])}</span><span class="is-lost">${t(['missing', 'desaparecido'])}</span></p>
  </section>

  <section class="md-cry" aria-labelledby="md-h-cry">
    <div class="md-tell"><h2 id="md-h-cry">${t(['Ten hours of crystal', 'Dez horas de cristal'])}</h2><p>${t(['A doctor used SCP-409 on it, which turns things into crystal. Two generals and another doctor were watching.', 'Um doutor usou nele o SCP-409, que transforma as coisas em cristal. Dois generais e outro doutor assistiam.'])}</p></div>
    <ol>${HOURS.map((q, i) => `<li>${crystal(i, ...q.at)}<b>${q.h}</b><p>${t(q.p)}</p></li>`).join('')}</ol>
    <div class="md-tell is-two"><p>${t(['SCP-409 no longer works on it. That is why any other SCP is tried on a piece of the animal first. The pieces are often destroyed. The animal is not.', 'O SCP-409 não funciona mais nele. Por isso, qualquer outro SCP é testado antes num pedaço do bicho. Os pedaços muitas vezes são destruídos. O bicho, não.'])}</p>
      <p>${t(['The file ends with two requests. One is to use SCP-689, which kills people who have looked at it. The other is an idea from Dr. Gears: have SCP-182, a man who enters other minds, talk to the animal. SCP-182 does not even want to go into its building.', 'A ficha termina com dois pedidos. Um é usar o SCP-689, que mata quem olhou para ele. O outro é ideia do Dr. Gears: que o SCP-182, um homem que entra na mente dos outros, converse com o bicho. O SCP-182 não quer nem entrar no prédio dele.'])}</p></div>
  </section>

  <section class="md-ideas" aria-labelledby="md-h-ideas">
    <div class="md-tell"><h2 id="md-h-ideas">${t(['What it got out of each idea', 'O que ele ganhou com cada ideia'])}</h2><p>${t(['O5, the council that runs the Foundation, orders the tests, and a log keeps them. These are eight, in no order of date.', 'O O5, o conselho que manda na Fundação, manda fazer os testes, e um registro guarda todos. Aqui estão oito, sem ordem de data.'])}</p></div>
    <ol>${IDEAS.map((q) => `<li><h3>${t(q.t)}</h3><p>${t(q.did)}</p><p class="md-got">${t(q.got)}</p></li>`).join('')}</ol>
  </section>

  ${medal(1, ['The first medal', 'A primeira medalha'], [
    ['Researcher Carlson thought they might be making it too complicated. There were still plenty of ordinary things to try.', 'O pesquisador Carlson achava que talvez estivessem complicando demais. Ainda havia muita coisa comum para tentar.'],
    ['Under extreme heat it grew a second shell, of solid helium. The room was cooled, and the shell stayed. When Class D went in to fetch the animal, it shattered and killed everyone in the room. Carlson’s note says they had been baited.', 'No calor extremo, ele criou uma segunda casca, de hélio sólido. A sala esfriou, e a casca ficou. Quando os Classe D entraram para buscar o bicho, ela estourou e matou todos na sala. A nota de Carlson diz que aquilo era uma isca.'],
    ['In another test, a dune of living sand was dropped on it, and it sank out of sight. It dug its way out half a metre long, through a hole in its own skull. Carlson’s guess: sand had filled the space of its flesh, so it made a smaller body inside its head. He had already asked for SCP-101, in case it came out small.', 'Em outro teste, jogaram em cima dele uma duna de areia viva, e ele sumiu lá dentro. Saiu com meio metro, por um buraco no próprio crânio. O palpite de Carlson: a areia ocupava o espaço da carne, e ele fez um corpo menor dentro da cabeça. Carlson já tinha pedido o SCP-101, para o caso de ele sair pequeno.'],
    ['Small and burned, it was fed to SCP-101, a bag that eats. Half an hour later the bag began to gurgle, louder and louder, and burped it back up.', 'Pequeno e queimado, ele foi dado ao SCP-101, uma bolsa que come. Meia hora depois a bolsa começou a gorgolejar, cada vez mais alto, e o arrotou de volta.'],
    ['Then it was rushed to SCP-173, the statue, and everyone left the room. They heard metal bending, then screams, then nothing for fifteen minutes. What was left did not move and did not heal. They burned the room.', 'Aí ele foi levado às pressas até o SCP-173, a estátua, e todos saíram da sala. Ouviram metal torcendo, depois gritos, depois quinze minutos de silêncio. O que restou não se mexia nem se refazia. Queimaram a sala.'],
  ], 0, 70, `${profile('md-r1', '#c9d62b')}<p>${t(['In the log, that line is crossed out.', 'No registro, essa linha está riscada.'])}</p><p>${t(['Two weeks later it came up from the sewers of Site-19, whole, and attacked. People died before it was caught. The theory is that a trace of it had stuck to the statue and gone down the drain when the statue’s room was washed.', 'Duas semanas depois ele saiu do esgoto do Site-19, inteiro, e atacou. Gente morreu antes que o pegassem. A teoria é que um resto dele tinha ficado grudado na estátua e desceu pelo ralo quando lavaram a sala dela.'])}</p><p>${t(['The next request was to do it all again and clean the statue and every room as well. It was denied, with a note from O5:', 'O pedido seguinte era fazer tudo de novo e limpar também a estátua e todas as salas. Foi negado, com um bilhete do O5:'])}</p><p class="md-big">${t(['“Stop it, Carlson.”', '“Pare com isso, Carlson.”'])}</p>`)}

  ${medal(2, ['The second medal', 'A segunda medalha'], [
    ['A man went in with the weapon of SCP-5175 to run the animal through. It threw him across the chamber. He stabbed it, and it vanished. The medal was for a doctor.', 'Um homem entrou com a arma do SCP-5175 para furar o bicho. O bicho o jogou para o outro lado da câmara. O homem o acertou, e o bicho sumiu. A medalha era para um doutor.'],
  ], 80, 170, `<svg class="md-moon" viewBox="0 0 400 260" aria-hidden="true" focusable="false"><circle cx="180" cy="140" r="92" fill="#f3e2b8"/><g fill="#d9c08e"><circle cx="150" cy="110" r="17"/><circle cx="214" cy="168" r="23"/><circle cx="142" cy="178" r="10"/><circle cx="214" cy="92" r="8"/></g><path d="M44 196Q-8 250 180 214 380 170 352 92" fill="none" stroke="#f5b3a0" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/><g transform="translate(310 52) rotate(-24) scale(.2)">${beast('md-r2', '#c9d62b')}</g></svg><p>${t(['Crossed out as well.', 'Também foi riscada.'])}</p><p>${t(['Thirteen hours later, a base on the Moon reported something unknown in orbit. It was SCP-682, badly damaged.', 'Treze horas depois, uma base na Lua avisou que havia uma coisa desconhecida em órbita. Era o SCP-682, muito danificado.'])}</p>`)}

  ${medal(3, ['The third medal', 'A terceira medalha'], [
    ['SCP-3022 was fixed to its hide with duct tape, and the two were taken to a restroom, where that object works. Both disappeared. A note said the animal had not been seen since. The medal was for Dr. Samantha.', 'Prenderam o SCP-3022 no couro dele com fita adesiva e levaram os dois para um banheiro, onde aquele objeto funciona. Os dois sumiram. Uma nota dizia que o bicho não tinha mais aparecido. A medalha era para a Dra. Samantha.'],
  ], 210, 270, `<p>${t(['Crossed out.', 'Riscada.'])}</p><p>${t(['It came back inside another anomaly, SCP-984. Dr. Samantha was killed in the incident that followed.', 'Ele reapareceu dentro de outra anomalia, o SCP-984. A Dra. Samantha morreu no incidente que veio em seguida.'])}</p>`)}

  <section class="md-mind" aria-labelledby="md-h-mind"><h2 id="md-h-mind">${t(['The man who went into its mind', 'O homem que entrou na mente dele'])}</h2>
    <div><p>${t(['SCP-182 did agree in the end. For two minutes the animal roared and struck at the air. Then it stopped in the middle of the chamber and closed its eyes. SCP-182, who had never used his voice, screamed, wept and passed out. The animal got up, apparently unharmed.', 'O SCP-182 acabou aceitando. Por dois minutos o bicho urrou e atacou o ar. Então parou no meio da câmara e fechou os olhos. O SCP-182, que nunca tinha usado a voz, gritou, chorou e desmaiou. O bicho se levantou, ao que parece sem um arranhão.'])}</p>
    <p>${t(['The test was erased from SCP-182’s memory. He still suffers whenever he hears the animal mentioned.', 'Apagaram o teste da memória do SCP-182. Ele ainda sofre quando ouve falar do bicho.'])}</p></div></section>

  <section class="md-last" aria-labelledby="md-h-last">
    <div><h2 id="md-h-last">${t(['The north wall', 'A parede do norte'])}</h2>
    <p>${t(['The acid itself was once a test. An attempt had failed, and the animal was back in its chamber. As the acid rose, it moved to the middle and let itself be covered. In half an hour it was down to 43% of its body. Halfway through, a breach caused by SCP-498 badly damaged the north wall.', 'O próprio ácido também já foi um teste. Uma tentativa tinha fracassado, e o bicho estava de volta na câmara. Enquanto o ácido subia, ele foi até o meio e se deixou cobrir. Em meia hora estava reduzido a 43% do corpo. No meio disso, um incidente causado pelo SCP-498 danificou muito a parede do norte.'])}</p>
    <p class="md-rest">${t(['The wall gave way. It noticed. It stayed where it was, under the acid, and seemed to be resting.', 'A parede cedeu. Ele percebeu. Ficou onde estava, coberto de ácido, e parecia descansar.'])}</p></div>
    ${chamber('md-pz', true, '', '')}
  </section>

  <aside class="md-left" aria-labelledby="md-h-left"><h2 id="md-h-left">${t(['Still in the log', 'Ainda no registro'])}</h2>
    <ul><li>${t(['About two hundred more tests, from missiles to a neutron star.', 'Uns duzentos testes a mais, de mísseis a uma estrela de nêutrons.'])}</li>
      <li>${t(['Several stories about where it came from. They do not agree with each other.', 'Várias histórias sobre a origem dele. Elas não combinam entre si.'])}</li>
      <li>${t(['It met the eyes of SCP-023 and should have died a year later. On the date it was alive, and a star had exploded. Told about it, it said nothing for hours.', 'Ele olhou nos olhos do SCP-023 e devia morrer um ano depois. No dia marcado estava vivo, e uma estrela tinha explodido. Quando contaram a ele, passou horas sem falar.'])}</li></ul>
    <ul><li><a href="/scp/173">SCP-173</a> ${t(['The statue that carried a trace of it to the drain.', 'A estátua que levou um resto dele até o ralo.'])}</li>
      <li><a href="/scp/079">SCP-079</a> ${t(['The computer it once talked to.', 'O computador com quem ele conversou uma vez.'])}</li>
      <li><a href="/scp/5000">SCP-5000</a> ${t(['They read it the diary found in that suit. It answered: “You almost understood.”', 'Leram para ele o diário achado naquele traje. Ele respondeu: “Vocês quase entenderam.”'])}</li></ul>
    <p class="md-src">${t(['The tests come from', 'Os testes vêm do'])} ${out('https://scp-wiki.wikidot.com/experiment-log-t-98816-oc108-682', ['the test log of SCP-682', 'registro de testes do SCP-682'])}${t([', by Dr Gears and many other authors, under ', ', de Dr Gears e muitos outros autores, sob '])}${out('https://creativecommons.org/licenses/by-sa/3.0/', ['CC BY-SA 3.0', 'CC BY-SA 3.0'])}. ${t(['The credit for the file is at the end of the page.', 'O crédito da ficha está no fim da página.'])}</p></aside>
</div>`
}

/** A name is crossed out when it reaches the middle of the screen, or when the visitor jumps past it. In calm mode it is crossed out from the start. */
export function strike(root: HTMLElement, reduced: boolean): () => void {
  if (reduced) return () => {}
  const all = [...root.querySelectorAll<HTMLElement>('.md-cert.is-live .md-cut')]
  all.forEach((e) => e.classList.add('is-wait'))
  const io = new IntersectionObserver((seen) => seen.forEach((e) => {
    if (!e.isIntersecting) return
    e.target.classList.remove('is-wait')
    io.unobserve(e.target)
  }), { rootMargin: '99999px 0px -46% 0px' })
  all.forEach((e) => io.observe(e))
  return () => io.disconnect()
}
