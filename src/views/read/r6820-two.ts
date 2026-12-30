// The hall: file 2 of 2. The machine stays on the screen and the papers go by in front of it. Each attempt is asked for on a dark plate,
// then there is nothing but the machine while it happens (a gap), and then a light sheet says what was left. The gaps are what moves the
// hall: r6820.ts reads how far each one has gone. The talk in the lift and the poem were checked against the original on 29/12/2026; the rest was shortened after that.
import { crew, dragged, emblem, gear, hall, picture, plates } from './r6820-art'
import rage from './r6820-rage.jpg'
import { box, cue, head, html, p, same, say, sees, x, type Bit } from './r6820-kit'
import { sheet } from './r6820-one'

const S = {
  suffer: x('suffer', 'sofrer'), anguish: x('anguish', 'angústia'), witness: x('witness', 'testemunha'), despair: x('despair', 'desespero'), mutual: x('mutual', 'mútuo'), invariable: x('invariable', 'invariável'), vain: x('vain', 'vão'),
  unwelcome: x('unwelcome', 'indesejado'), reunion: x('reunion', 'reencontro'), unbroken: x('unbroken', 'intacto'), abhorrent: x('abhorrent', 'abominável'), epiphany: x('epiphany', 'epifania'), apotheosis: x('apotheosis', 'apoteose'),
}
type T = ReturnType<typeof x>
const NEST: [T, T][] = [
  [same('SCP-6820'), x('Became inside.', 'Virou dentro.')],
  [same('SCP-6820-A'), x('Went inside.', 'Entrou.')],
  [x('What humans cannot think', 'O que humanos não conseguem pensar'), x('Became inside.', 'Virou dentro.')],
  [same('SCP-6820-A'), x('Went further inside.', 'Entrou mais.')],
  [same('SCP-6820-A'), x('Went further inside.', 'Entrou mais.')],
  [same('SCP-6820-A'), x('Found “Inside”.', 'Encontrou o “Dentro”.')],
]
const nest: Bit = (L) => {
  const go = (i: number): string => i === NEST.length ? '' : `<div class="f-in"><p data-f="41"><b>${html(NEST[i][0], L)}</b> <span>${NEST[i][1][L]}</span></p>${go(i + 1)}</div>`
  return `<div class="f-nest">${go(0)}<p class="f-out" data-f="41"><b>${x('Inside', 'Dentro')[L]}</b> <span>${x('OUTSIDE.', 'FORA.')[L]}</span> <em class="f-stray" data-stray>${S.unwelcome[L]}</em></p></div>`
}


export const plate = (cls: string, ...b: (Bit | string)[]): Bit => (L) => `<div class="d-plate ${cls}">${b.map((k) => (typeof k === 'string' ? k : k(L))).join('')}</div>`
const h2 = (t: T, id = ''): Bit => (L) => `<h2${id ? ` id="${id}"` : ''} tabindex="-1">${html(t, L)}</h2>`
/** Nothing but the machine. flat: the drawing for a browser that has no three dimensions. */
export const gap = (name: string, long: number, flat?: Bit): Bit => (L) => `<div class="d-gap" data-gap="${name}" style="--long:${long}">${flat ? `<div class="d-flat" hidden>${flat(L)}</div>` : ''}</div>`
/** An attempt: its number, its name and what they wanted. */
const order = (n: number, name: T, f: string, want: T, more?: Bit, why?: T): Bit => plate('is-order', (L) => `<p class="d-n">${x(`Attempt ${n}`, `Tentativa ${n}`)[L]}</p>`, h2(name, n === 1 ? 'd-try' : ''), ...(why ? [p(f, why, 'd-strong')] : []), p(f, want), ...(more ? [more] : []))
const SEVEN = same('O5-7'), TEN = same('O5-10'), TWELVE = same('O5-12'), THREE = same('O5-3'), GEARS = same('Gears'), GEN = same('Genevieve')

export const two: Bit[] = [
  sheet('is-a',
    head([[x('File 2 of 2', 'Arquivo 2 de 2'), same('SCP-6820'), 'is-n'], [x('Clearance', 'Acesso'), x('Level 6', 'Nível 6')], [x('Class', 'Classe'), same('Thaumiel, Apollyon')], [x('Status', 'Situação'), x('Must be destroyed', 'A destruir')]]),
    p('29', x('SCP-6820 is to be deactivated or destroyed as soon as possible. No means available can do so. All damage achieved is temporary.', 'O SCP-6820 deve ser desativado ou destruído o quanto antes. Nenhum meio disponível é capaz disso. Todo dano causado é temporário.'), 'd-strong'),
    p('29', x('The staff of ANTIKILL are reassigned to a new project, OVERKILL, which may spend almost without limit. Knowledge of it is restricted to as few people as possible, to keep it out of human thought.', 'A equipe do ANTIKILL passa para um projeto novo, o OVERKILL, que pode gastar quase sem limite. O conhecimento dele é restrito ao menor número possível de pessoas, para que fique longe do pensamento humano.')),
    cue('ring', p('30', x('The machine can edit reality. Thirteen sinks of the same kind as its own now surround the hall, to undo what it edits and keep it from reaching any further. They are watched and repaired around the clock, and must be improved without pause. Otherwise, within eighteen weeks the machine will have changed too much to be contained.', 'A máquina consegue editar a realidade. Treze sorvedouros do mesmo tipo do dela agora cercam o salão, para desfazer o que ela edita e impedir que alcance mais longe. São vigiados e consertados dia e noite, e devem ser melhorados sem pausa. Do contrário, em até dezoito semanas a máquina terá mudado demais para ser contida.')))),
  sheet('is-b',
    (L) => `<figure class="d-ring"><div><img src="${rage}" alt="${x('The machine glowing red from the inside, its plates coming loose, seen by a camera of the hall.', 'A máquina vermelha por dentro, com as placas se soltando, vista por uma câmera do salão.')[L]}" width="960" height="600" loading="lazy"><span aria-hidden="true">CAM 04</span></div><figcaption>${x('The core in RAGE-STATE. Recent footage.', 'O núcleo em ESTADO DE FÚRIA. Imagem recente.')[L]} <em class="f-stray" data-stray>${S.witness[L]}</em></figcaption></figure>`,
    cue('rage', p('31 36', x('At times the machine turns on everything around it. This is its RAGE-STATE. If most of the sinks fail at once, all staff are to drop everything and leave, so as not to provoke it, or be there when it begins.', 'Às vezes a máquina se volta contra tudo ao redor. É o ESTADO DE FÚRIA dela. Se a maioria dos sorvedouros falhar ao mesmo tempo, todos devem largar tudo e sair, para não provocá-lo nem estar lá quando ele começar.'), 'f-p', S.suffer)),
    cue('acid', p('31 36', x('The core is then to be flooded with hydrochloric acid until submerged. This buys a little time to rebuild the sinks. To be used sparingly, so that the machine loses what it has learned before the next RAGE-STATE.', 'O núcleo deve então ser inundado de ácido clorídrico até ficar submerso. Isso dá um pouco de tempo para refazer os sorvedouros. Usar raramente, para que a máquina perca o que aprendeu antes do próximo ESTADO DE FÚRIA.'), 'f-p', S.anguish))),

  cue('idea', plate('is-idea',
    p('32', x('The machine was meant to run for ever and keep SCP-6820-A from existing, finding an answer to every threat. For that, its mind grew larger than a human one. Part of it now lies outside anything people are able to think.', 'A máquina foi feita para funcionar para sempre e impedir que o SCP-6820-A existisse, achando resposta para cada ameaça. Para isso, a mente dela ficou maior que a humana. Parte dela agora está fora de tudo o que as pessoas conseguem pensar.')),
    cue('poke', p('32', x('SCP-6820-A was there. It got in.', 'O SCP-6820-A estava lá. Ele entrou.'), 'd-huge')))),
  sheet('is-a',
    cue('low', p('33', x('SCP-6820-A is a thought, with hatred at its centre. Roughly, it is “the difference between life and death”.', 'O SCP-6820-A é um pensamento, com o ódio no centro. Mais ou menos, é “a diferença entre a vida e a morte”.'), 'd-big')),
    p('33', x('For much of history it had a body. That body could not be ended, because it was neither alive nor dead.', 'Durante boa parte da história ele teve um corpo. Não havia como acabar com esse corpo, porque não estava vivo nem morto.')),
    p('34', x('Smaller ideas live inside it:', 'Dentro dele moram ideias menores:')),
    (L) => `<ul class="d-ideas" data-f="34">${[x('how to make decay run backwards over a wide area', 'como fazer a decadência andar para trás numa área grande'), x('what hatred is made of', 'de que é feito o ódio'), x('the formula of hydrochloric acid', 'a fórmula do ácido clorídrico'), x('the quality of adapting', 'a qualidade de se adaptar'), x('the state of being “vaguely like a reptile”', 'o estado de ser “vagamente como um réptil”')].map((t) => `<li>${t[L]}</li>`).join('')}</ul>`),
  sheet('is-c',
    cue('up', p('35 36', x('It changes fast, and the machine wears itself out holding it. When the machine weakens, SCP-6820-A takes hold of its mind. That is RAGE-STATE.', 'Ele muda depressa, e a máquina se desgasta para segurá-lo. Quando ela enfraquece, o SCP-6820-A toma conta da mente dela. É o ESTADO DE FÚRIA.'), 'f-p', S.despair)),
    p('35', x('In that state the machine rewrites whatever is around it, always in some new way, always against life. Files in the archive of Site-01 are ruined at those same hours.', 'Nesse estado a máquina reescreve o que estiver em volta, sempre de um jeito novo, sempre contra a vida. Nessas mesmas horas, arquivos do acervo do Sítio-01 se estragam.')),
    p('37 36', x('Seen from the right angle, SCP-6820-A is loathsome, disgusting and evil. It must be destroyed.', 'Visto do ângulo certo, o SCP-6820-A é abominável, repugnante e mau. Precisa ser destruído.'), 'd-big', S.mutual)),

  cue('dim', order(1, x('Demote it', 'Rebaixá-la'), '38', x('There is an emblem that changes what a person has always been in the Foundation. An altered copy turns whoever sees it into a prisoner. The machine has to obey the Foundation’s own rules. Show it the emblem, and it will have been a prisoner all along.', 'Existe um emblema que muda o que uma pessoa sempre foi na Fundação. Uma cópia alterada transforma em preso quem olha para ela. A máquina é obrigada a obedecer às regras da Fundação. Mostrem o emblema a ela, e ela terá sido presa desde sempre.'), undefined,
    x('The machine built to erase it now carries it. To stop it from spreading, the machine has to go.', 'A máquina feita para apagá-lo agora o carrega. Para que ele não se espalhe, é preciso acabar com a máquina.'))),
  gap('crew', 170, (L) => picture('d-crew', '0 0 1240 352', crew(), x('Nine tall, pale, misshapen creatures in orange overalls, walking in line with tools.', 'Nove criaturas altas, pálidas e malformadas, de macacão laranja, andando em fila com ferramentas.'), L) + picture('d-seal', '-170 -170 340 340', emblem, x('A round emblem with an eye in the middle, welded on four sides.', 'Um emblema redondo com um olho no meio, soldado em quatro pontos.'), L)),
  sheet('is-b',
    p('38', x('A plate opens, low down, and tall, pale, misshapen creatures in orange overalls march out, almost like people, carrying tools. With no care for their own safety, they weld a huge emblem to the machine. Then they go back in.', 'Uma placa se abre, lá embaixo, e saem marchando criaturas altas, pálidas e malformadas, quase gente, de macacão laranja, com ferramentas na mão. Sem nenhum cuidado com a própria segurança, elas soldam um emblema enorme na máquina. Depois voltam para dentro.')),
    p('38 36', x('It is another copy, and there are old words in it: “one who sees”. No one from the Foundation has ever seen it: whoever looks at it is a civilian.', 'É outra cópia, e nela há palavras antigas: “aquele que vê”. Nenhum funcionário da Fundação jamais a viu: quem olha para ela é civil.'), 'f-p', S.invariable),
    p('39', x('Files that had always been closed now open. They say that SCP-6820 is O5-8, of the Overseer Council, and always has been.', 'Arquivos que sempre estiveram fechados agora abrem. Eles dizem que o SCP-6820 é O5-8, do Conselho, e sempre foi.'), 'd-big'),
    p('39', x('Later, a civilian scientist was found inside Site-01 with a blank badge. They were made to forget, and sent home.', 'Mais tarde, acharam dentro do Sítio-01 uma pessoa civil, cientista, com um crachá em branco. Fizeram com que esquecesse e a mandaram para casa.'))),

  order(2, x('Describe something to it', 'Descrever uma coisa para ela'), '40', x('There is a being that comes for anyone who describes it in words. Put a description of it into the core, and let it come and break what is inside.', 'Existe um ser que vem buscar quem o descreve em palavras. Ponham uma descrição dele no núcleo, e deixem que venha quebrar o que há lá dentro.')),
  gap('limbs', 180, (L) => `<div class="d-drag" role="img" aria-label="${x('Four sinks being pulled into the ground by black limbs.', 'Quatro sorvedouros puxados para dentro do chão por membros pretos.')[L]}">${[0, 2].map((k) => `<svg viewBox="0 0 600 300" aria-hidden="true">${dragged(k)}</svg>`).join('')}</div>`),
  sheet('is-a',
    p('40', x('Breaking into the core takes more than sixty hours. Thirty seconds after the description goes in, a dark cloud pours out of both poles and swallows the sphere. In there, something vaguely like a reptile cries out.', 'Entrar no núcleo leva mais de sessenta horas. Trinta segundos depois da descrição, uma nuvem escura sai pelos dois polos e engole a esfera. Lá dentro, algo vagamente como um réptil grita.')),
    p('40 36', x('The machine enters RAGE-STATE, and answers nothing for about four hours.', 'A máquina entra em ESTADO DE FÚRIA, e fica umas quatro horas sem responder.'), 'f-p', S.vain),
    p('40', x('In that time, black limbs wrap round four of the sinks and pull them metres into the ground. At last the core spits the visitor out. It vanishes, trailing black ribbons.', 'Nesse tempo, membros pretos se enrolam em quatro sorvedouros e os puxam metros para dentro do chão. Por fim o núcleo cospe o visitante. Ele some, arrastando fitas pretas.')),
    p('36', x('SCP-6820-A now has a stronger hold on any paper that describes it in words. It adds notes to them, and ~lights up~ the ideas it likes.', 'O SCP-6820-A agora tem mais força sobre qualquer papel que o descreva em palavras. Acrescenta notas e ~realça~ as ideias de que gosta.'), 'd-big')),

  order(3, x('Move it out', 'Tirá-lo de lá'), '41', x('The pointer, SCP-2719: whatever it is aimed at goes inside, or becomes inside. Use it to send SCP-6820-A into the one place no human can think of, and so out of the machine.', 'O apontador, SCP-2719: a coisa para a qual ele aponta vai para dentro, ou vira dentro. Usem-no para mandar o SCP-6820-A ao único lugar em que nenhum humano consegue pensar, e assim para fora da máquina.')),
  sheet('is-c', p('41', x('The thing should have come out. Instead, each time the pointer is aimed, it goes deeper into the machine.', 'A coisa devia ter saído. Em vez disso, a cada vez que apontam, ela vai mais para dentro da máquina.')), nest),
  gap('flip', 190),
  sheet('is-b', p('41', x('The core has been turned inside out. What used to be in it now faces the hall, and is ~more than a human can take in~. “Inside” is traumatized.', 'O núcleo foi virado do avesso. O que havia nele agora dá para o salão, e ~não cabe na cabeça de um humano~. O “Dentro” ficou traumatizado.'), 'd-big')),

  cue('old', order(4, x('Ask for advice', 'Pedir conselho'), '42', x('Damaged papers suggest that SCP-079, an old computer with a mind of its own, once knew SCP-6820-A, back when it had a body. Ask it how to end the machine.', 'Papéis estragados dão a entender que o SCP-079, um computador velho com vontade própria, conheceu o SCP-6820-A quando ele ainda tinha corpo. Perguntem a ele como acabar com a máquina.'))),
  sheet('is-a',
    p('42', x('SCP-079 reads everything, the new papers and the old. It says it understands how serious this is, and soon hands over a program. It also warns them: the program kills people, and is best left to run with nobody watching.', 'O SCP-079 lê tudo, os papéis novos e os velhos. Diz que entende a gravidade, e logo entrega um programa. Também avisa: o programa mata gente, e é melhor deixá-lo rodar sem ninguém olhando.')),
    p('42', x('It is run section by section, on a strict timetable. Everything goes dead except the reactor and the core.', 'Ele roda seção por seção, com hora marcada. Tudo se apaga, menos o reator e o núcleo.'), 'd-strong')),
  gap('dead', 165, (L) => picture('d-map is-dark', '20 150 960 580', hall({ c: false, dead: true }), x('The hall in the dark. Only the reactor and the core are still on.', 'O salão no escuro. Só o reator e o núcleo continuam ligados.'), L)),
  sheet('is-b',
    p('42', x('The core sleeps for sixteen minutes. Then it cuts the power of the whole Site for an hour, and ~three members of staff with implants die~.', 'O núcleo dorme por dezesseis minutos. Então ele corta a energia do Sítio inteiro por uma hora, e ~morrem três funcionários que tinham implantes~.')),
    p('43', x('Every surface in the hall is now plated with an alloy that cannot exist. All the light in there is white. Everyone who goes in sees the same colour:', 'Todas as superfícies do salão estão agora cobertas de uma liga que não pode existir. Toda a luz lá dentro é branca. Quem entra vê sempre a mesma cor:')),
    (L) => `<p class="d-hateful" data-f="43 36"><b>${x('HATEFUL', 'ODIOSO')[L]}</b> <em class="f-stray" data-stray>${S.reunion[L]}</em></p>`),

  order(5, x('Make it ill', 'Deixá-la doente'), '44', x('Something in the core may be alive. Infect it with a virus that turns flesh into clockwork.', 'Pode haver alguma coisa viva no núcleo. Contaminem-na com um vírus que transforma carne em engrenagem.')),
  gap('gear', 170, (L) => picture('d-clock', '-260 -230 520 460', `<circle class="a-core" r="190"/><path class="a-gear is-back" d="${gear(190, 0, false)}"/>${[...plates(190, 0.2, 'up'), ...plates(190, 0.45, 'down')].map((d, i) => `<path class="a-s${i % 6}" d="${d}"/>`).join('')}<path class="a-gear" d="${gear(190, 0, true)}"/>`, x('The core with a gear round its waist.', 'O núcleo com uma engrenagem na cintura.'), L)),
  sheet('is-a',
    p('44', x('The virus goes in with the acid, during RAGE-STATE. It takes at once, and the cameras in the core go dark. Twenty-two minutes later a bright cloud comes out of it: machines too small to see. They join up into a gigantic gear round its waist.', 'O vírus entra com o ácido, durante o ESTADO DE FÚRIA. Pega na hora, e as câmeras do núcleo se apagam. Vinte e dois minutos depois sai dele uma nuvem brilhante: máquinas pequenas demais para ver. Elas se juntam numa engrenagem gigantesca em volta da cintura dele.')),
    p('44', x('The two halves of the core now turn separately, with the sound of a clock.', 'As duas metades do núcleo agora giram separadas, com barulho de relógio.'), 'd-big'),
    p('45 36', x('Followers of several churches that worship machines know where it is, and there is no explaining how. They now fight a ~holy war~ against us, in the name of WAN.', 'Fiéis de várias igrejas que adoram máquinas sabem onde ela fica, e não há como explicar. Eles agora travam uma ~guerra santa~ contra nós, em nome de WAN.'), 'f-p', S.unbroken)),

  order(6, x('Write it out of existence', 'Apagá-la por escrito'), '46', x('The Foundation keeps a file in which whatever is written comes true. They wrote:', 'A Fundação guarda um arquivo que faz acontecer o que se escreve nele. Eles escreveram:'),
    (L) => `<blockquote class="d-typed" data-f="46">${html(x('SCP-6820, SCP-6820-A and the hall they are in cease to exist, entirely, the moment this file is saved. The space is filled with the earth that was dug out of it.', 'O SCP-6820, o SCP-6820-A e o salão onde estão deixam de existir, por inteiro, no momento em que este arquivo for salvo. O espaço se enche da terra que foi tirada dele.'), L)}<i aria-hidden="true"></i></blockquote><p data-f="46">${x('Then they saved it.', 'Depois salvaram.')[L]}</p>`),
  gap('soil', 165, (L) => picture('d-map is-buried', '-20 150 1040 600', hall({ c: false, soil: true }), x('The hall filled with earth up to the edge of the core, which has not changed.', 'O salão cheio de terra até a beira do núcleo, que não mudou.'), L)),
  sheet('is-b',
    p('46', x('Earth crashed into every section but A and B. Metal beams bent and gave way, and the lower floors of Site-01 were badly damaged.', 'A terra desabou em todas as seções, menos A e B. Vigas de metal entortaram e cederam, e os andares de baixo do Sítio-01 sofreram muito.')),
    p('46', x('When the diggers reached those two, ~nothing in them had changed~.', 'Quando as escavadeiras chegaram a essas duas, ~nada nelas tinha mudado~.'), 'd-big'),
    p('47 36', x('The file itself was gone from the archive, and so was every copy. The records say there has never been such a file.', 'O próprio arquivo sumiu do acervo, junto com todas as cópias. Os registros dizem que ele nunca existiu.'), 'f-p', S.abhorrent)),

  plate('is-order', h2(x('The lift. 7\u00a0January\u00a02022', 'O elevador. 7\u00a0de\u00a0janeiro de\u00a02022'), 'd-lift'),
    p('48 36', x('The machine entered RAGE-STATE without warning.', 'A máquina entrou em ESTADO DE FÚRIA sem aviso.'), 'f-p', S.epiphany),
    cue('fail', p('48', x('Nine of the thirteen sinks failed at once. The repair crew sent a distress signal, and the Site was evacuated. Then the shaft to the hall sealed itself, with the crew still below.', 'Nove dos treze sorvedouros falharam ao mesmo tempo. A equipe de reparo mandou um pedido de socorro, e o Sítio foi evacuado. Então o poço que leva ao salão se fechou sozinho, com a equipe lá embaixo.')))),
  gap('back', 125),
  plate('is-low',
    p('49', x('Four of the Overseer Council, O5-3, O5-7, O5-10 and O5-12, are in a large lift with Charles Gears and Harlow Genevieve, going down to the command bunker. A camera in the lift is recording.', 'Quatro do Conselho, O5-3, O5-7, O5-10 e O5-12, estão num elevador grande com Charles Gears e Harlow Genevieve, descendo para o abrigo de comando. Uma câmera no elevador grava tudo.'))),
  gap('six', 28),
  sheet('is-a is-tape is-cam',
      say('50', SEVEN, x('Any word from the crew? How soon can we fix the sinks?', 'Alguma notícia da equipe? Em quanto tempo dá para consertar os sorvedouros?')),
      cue('feed', sees('50', x('Gears puts the cameras up on the wall. Dark service corridors, red light everywhere, muffled screams. Somebody is laughing. A technician walks into view, her overalls splashed with something dark, and waves at the camera. Her hand is bleeding, and it has no fingers.', 'Gears joga as câmeras na parede. Corredores escuros de serviço, luz vermelha por toda parte, gritos abafados. Alguém ri. Uma técnica entra no quadro, com o macacão respingado de algo escuro, e acena para a câmera. A mão sangra, e não tem dedos.'))),
      say('51', TEN, x('Oh, God.', 'Ai, meu Deus.')),
      say('50', GEARS, x('Something is controlling them. It may be 6820-A.', 'Alguma coisa está controlando a equipe. Pode ser o 6820-A.')),
      say('52', THREE, x('Tell me there’s a rescue team.', 'Me diga que há um resgate.')),
      sees('52', x('Silence.', 'Silêncio.')),
      say('52', THREE, x('We can’t leave them down there!', 'A gente não pode deixar eles lá!')),
      say('52', GEARS, x('Sophia, look at them. They’re gone. They aren’t people any more.', 'Sophia, olhe para eles. Já se foram. Não são mais gente.')),
  ),
  gap('seven', 90),
  sheet('is-a is-tape is-cam',
      sees('53', x('O5-7 walks out of the picture, and is not seen or heard again.', 'O5-7 sai do quadro, e não volta a aparecer nem a falar.'), '7'),
      say('50', THREE, x('What… what does it want? What are they doing down there?', 'O que… o que ela quer? O que eles estão fazendo lá embaixo?')),
      cue('cover', sees('50', x('More of the crew pour in from the side corridors. Some are at the foot of a sink, moving open wires with no protection. Then the others crowd in front, in bloody uniforms, smiling. They reach up and cover the camera with what is left of their hands. The picture goes.', 'Mais gente da equipe chega pelos corredores. Alguns estão ao pé de um sorvedouro, mexendo em fios abertos sem proteção nenhuma. Os outros se amontoam na frente, de uniforme ensanguentado, sorrindo. Eles esticam os braços e cobrem a câmera com o que sobrou das mãos. A imagem cai.'))),
      cue('gone', say('50', GEARS, x('There goes the last camera. They certainly aren’t repairing anything. Either they’re retuning the sinks, or they’re rewiring them from scratch.', 'Lá se foi a última câmera. Consertar é que eles não estão. Ou recalibram os sorvedouros, ou refazem a fiação inteira.'))),
      say('54', TWELVE, x('So what the hell do we do?', 'E o que diabos a gente faz?')),
      say('54', GEN, x('Hey. You need to see this.', 'Ei. Vocês precisam ver isto.')),
      sees('54', x('Every tablet lights up. O5-12 gasps.', 'Todos os tablets acendem. O5-12 perde o fôlego.')),
      say('54', GEN, x('They’re reporting SCP-3125, an idea that preys on people. It’s back. A few decades ago it brought on the end of the world.', 'Estão avisando do SCP-3125, uma ideia que caça gente. Ela voltou. Há algumas décadas, causou um fim de mundo.')),
      say('54', TEN, x('Another one? Is that what set off the rage?', 'Outra? Foi ela que provocou a fúria?')),
      say('54', GEN, x('No. What we’re picking up is 6820-A, changed, with pieces of the other one in it. If the other had come whole, we’d be dead already. My guess is that they met out there, beyond human thought, and ours had to, well, adapt.', 'Não. O que estamos captando é o 6820-A, mudado, com pedaços da outra. Se a outra tivesse vindo inteira, já estaríamos mortos. Eu acho que as duas se encontraram lá fora, além do pensamento humano, e a nossa teve que, bom, se adaptar.')),
      say('54', GEARS, x('It may have swallowed the other one whole. We need those sinks working before it takes control.', 'Pode ter engolido a outra inteira. Precisamos dos sorvedouros funcionando antes que ela assuma o controle.')),
  ),
  gap('stab', 120),
  sheet('is-a is-tape is-cam',
      cue('ajar', sees('55', x('Red limbs with five sides come in from outside the picture and run O5-10 and O5-12 through from behind. The two of them disappear without a sound. The lift groans, slows and stops. The doors open on the bunker.', 'Membros vermelhos de cinco lados entram de fora do quadro e atravessam O5-10 e O5-12 pelas costas. Os dois desaparecem sem fazer barulho. O elevador range, perde velocidade e para. As portas se abrem no abrigo.'), '10 12')),
      say('56', THREE, x('No. We set off the warheads on the site.', 'Não. Vamos detonar as ogivas do Sítio.')),
      say('56', GEARS, x('You think they… we… never tried bombing it? If we didn’t, there was probably a good reason. My God, imagine how it would adapt to that.', 'Você acha que eles… que nós… nunca tentamos bombardear essa coisa? Se não tentamos, devia haver um bom motivo. Meu Deus, imagine como ela se adaptaria a isso.')),
      say('56', GEN, x('Nobody is bombing anything. We solve problems, we don’t flatten them. It always adapts to us. So how do we adapt to it?', 'Ninguém vai bombardear nada. A gente resolve problemas, não arrasa com eles. Ela sempre se adapta a nós. E nós, como nos adaptamos a ela?')),
      sees('56', x('Silence.', 'Silêncio.')),
      say('57', GEN, x('Come on. You are both cleared to know everything the Foundation has.', 'Vamos. Vocês dois têm acesso a tudo.')),
      say('57', GEARS, x('It would be easier if we knew what had already been tried.', 'Seria mais fácil se a gente lembrasse o que já foi tentado.')),
      say('57', THREE, x('There are things only a few of us may hear of, so technically…', 'Há coisas que só alguns de nós podem saber, então, tecnicamente…')),
      say('58', GEN, x('Wait. Remember. What we’re fighting slips out of memory. We have others that do that, don’t we?', 'Espera. Lembrar. O que estamos enfrentando escapa da memória. Nós temos outras coisas assim, não temos?')),
      say('58', THREE, x('Yes. There’s one here. It isn’t very well known, for obvious reasons.', 'Temos. Há uma aqui. Não é muito conhecida, por motivos óbvios.')),
      sees('58', x('She sends a file to Gears and to Genevieve.', 'Ela manda uma ficha para Gears e para Genevieve.')),
      say('58', GEARS, x('Wait, what? There is no SCP-055.', 'Espera, o quê? Não existe nenhum SCP-055.')),
      say('58', GEN, x('Gold star for missing the point.', 'Estrelinha dourada por não entender nada.')),
      say('58', GEARS, x('Fine. Tell me how it helps.', 'Está bem. Me diga como isso ajuda.')),
      say('59', GEN, x('Why did the machine fail in the first place? How did 6820-A get back into the world?', 'Por que a máquina falhou, para começar? Como o 6820-A voltou para o mundo?')),
      say('59', GEARS, x('Because it only wiped it out of human thought. Not out of its own.', 'Porque ela só o apagou do pensamento humano. Do dela, não.')),
      say('60', GEN, x('Right. It must still have had a copy in its memory. If we get the machine to understand that, it will have to erase itself. We only need to hold 6820-A off until it does.', 'Isso. Ela ainda devia ter uma cópia na memória. Se a gente fizer a máquina entender isso, ela vai ter que apagar a si mesma. Só precisamos segurar o 6820-A longe dela até lá.')),
      say('61', THREE, x('And how are we supposed to do that?', 'E como é que a gente faz isso?')),
      box('f-punch', say('61', GEN, x('I’ve got an anti-idea.', 'Eu tenho uma anti-ideia.'))),
  ),

  gap('doors', 190),
  plate('is-order', h2(x('Teach it to forget', 'Ensiná-la a esquecer'), 'd-last'),
    p('62', x('Stun SCP-6820-A with SCP-055, the thing that slips out of every memory. While it is confused, get into the machine and add one line to its orders:', 'Atordoar o SCP-6820-A com o SCP-055, a coisa que escapa de toda memória. Enquanto ele estiver confuso, entrar na máquina e acrescentar uma linha às ordens dela:')),
    p('62', x('Erase the idea from yourself, too.', 'Apague a ideia de você também.'), 'd-huge')),
  gap('lost', 110),
  (L) => `<p class="d-lost" data-f="63">${x('Data lost', 'Dados perdidos')[L]} <em class="f-stray" data-stray>${S.apotheosis[L]}</em></p>`,
  gap('wakes', 50),
  (L) => `<section class="d-poem">${([
    ['64', [x('How curious, to be like this.', 'Que curioso, ser assim.'), x('The laws that held my body do not reach me.', 'As leis que prendiam meu corpo não me alcançam.'), x('Only the laws of the mind.', 'Só as leis da mente.')]],
    ['64', [x('But my mind had a hole in it.', 'Mas havia um buraco na minha mente.'), x('I could not remember my first shape.', 'Eu não lembrava a minha primeira forma.'), x('Not the one you know.', 'Não esta que vocês conhecem.'), x('Not the one before it.', 'Não a que veio antes dela.'), x('The perfect one.', 'A perfeita.')]],
    ['65', [x('So I went looking for a thought that would remind me.', 'Então saí atrás de um pensamento que me lembrasse.'), x('There are minds far greater than your filth.', 'Há mentes muito maiores que a sujeira de vocês.'), x('In them I found many things.', 'Nelas achei muitas coisas.')]],
    ['65', [x('A spider with five legs', 'Uma aranha de cinco pernas'), x('and a cut across its eye,', 'com um corte no olho,'), x('screaming.', 'gritando.')]],
    ['65', [x('It knew what had to be done.', 'Ela sabia o que precisava ser feito.'), x('It had tried to end the infestation,', 'Tinha tentado acabar com a infestação,'), x('and you put out its eye.', 'e vocês furaram o olho dela.')]],
    ['65 66', [x('I let it ride on my back.', 'Deixei que ela viesse nas minhas costas.'), x('It found the part of me you locked away, ages ago.', 'Ela achou a parte de mim que vocês trancaram, eras atrás.'), x('It tried the lock, and could not undo', 'Tentou a tranca, e não pôde desfazer'), x('your miserable mistake.', 'o erro miserável de vocês.')]],
    ['66', [x('We set out to take back the power you took,', 'Saímos para tomar de volta o poder que vocês tomaram,'), x('the life you stole.', 'a vida que vocês roubaram.')]],
    ['66 is-key', [x('And you brought us the key,', 'E vocês nos trouxeram a chave,'), x('as if it were written.', 'como se estivesse escrito.')]],
    ['67', [x('I am whole again.', 'Estou inteiro outra vez.'), x('I am perfect.', 'Estou perfeito.')]],
    ['67 is-key', [x('And now, at last, you have earned', 'E agora, enfim, vocês conquistaram'), x('my true hatred.', 'o meu ódio de verdade.')]],
  ] as [string, T[]][]).map(([f, ls]) => `<p data-line class="${f.includes('is-key') ? 'is-key' : ''}" data-f="${f.replace(' is-key', '')}">${ls.map((t) => `<span>${t[L]}</span>`).join(' ')}</p>`).join('')}</section>`,
  // the eye shuts, and there is only the dark for a moment
  gap('shut', 95),
]
