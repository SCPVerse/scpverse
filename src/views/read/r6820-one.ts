// The way down: file 1 of 2, one floor for each of its papers. What happened is written on the earth, in light letters; what was filed
// is on a light sheet. The words were checked against the original on 29/12/2026 and then shortened.
import { gene, hall, picture } from './r6820-art'
import { box, h3, head, html, p, same, say, sees, x, type Bit } from './r6820-kit'
import { dig, gears, meeting, records, seam, stones } from './r6820-way'

type T = ReturnType<typeof x>
const EIGHT = same('O5-8'), GEN = same('Genevieve'), GEARS = same('Gears'), PLACE = same('Place H.')
/** A light sheet. n: how it lies. */
export const sheet = (cls: string, ...b: (Bit | string)[]): Bit => (L) => `<article class="d-sheet is-flat-sheet ${cls}">${box('d-in', ...b)(L)}</article>`
const floor = (n: string, side: 'l' | 'r', art: string, title: T, ...b: Bit[]): Bit => (L) => `
  <section class="d-floor is-${side}"><div class="d-room">${art}</div><div class="d-say"><h2 id="d-${n.slice(1)}" tabindex="-1"><span>${n}</span> ${html(title, L)}</h2>${b.map((k) => k(L)).join('')}</div></section>`
/** Two things side by side, with the shaft between them. */
const pair = (l: Bit, r: Bit, cls = ''): Bit => (L) => `<div class="d-pair ${cls}"><div>${l(L)}</div><div>${r(L)}</div></div>`
const only = (side: 'l' | 'r', b: Bit): Bit => (L) => `<div class="d-pair is-one is-${side}"><div>${b(L)}</div></div>`

const PLAN = x('Plan of the hall under Site-01, cut in half: the core in the middle, eight sections with letters from A to H.', 'Planta do salão embaixo do Sítio-01, cortado ao meio: o núcleo no centro e oito seções com letras de A a H.')
const GONE = x('The same plan. Section C is not in it any more.', 'A mesma planta. A Seção C já não está nela.')
const part = (k: string, name: T, t: T, f: string): Bit => (L) =>
  `<li class="${k === 'C' ? 'is-c' : ''}" data-f="${f}"><b aria-hidden="true">${k}</b><p><strong>${html(name, L)}</strong> ${html(t, L)}</p></li>`

export const one: Bit[] = [
  floor('−1', 'r', records(), x('What was it?', 'O que era?'),
    p('2', x('Everybody who worked on the machine is being asked the same question. They have the bills, the plans and fifty years of reports.', 'Todos os que trabalharam na máquina ouvem a mesma pergunta. Eles têm as contas, as plantas e cinquenta anos de relatórios.')),
    p('2', x('None of it says the name.', 'O nome não está em nada disso.'), 'd-strong')),
  pair(
    sheet('is-a',
      head([[x('File 1 of 2', 'Arquivo 1 de 2'), same('SCP-6820'), 'is-n'], [x('Clearance', 'Acesso'), x('Level 4', 'Nível 4')], [x('Class', 'Classe'), same('Thaumiel')], [x('Status', 'Situação'), x('Under investigation', 'Sob investigação')]]),
      p('2', x('All documents of Project ANTIKILL are under review by its own staff, by internal security and by the Overseer Council. They are to establish:', 'Todos os documentos do Projeto ANTIKILL estão em revisão pela própria equipe, pela segurança interna e pelo Conselho. Deve-se apurar:')),
      (L) => `<ol class="d-ask" data-f="2">${[
        x('What SCP-6820-A was.', 'O que era o SCP-6820-A.'),
        x('Why it was destroyed for good, with no need and against the rules.', 'Por que foi destruído de vez, sem necessidade e contra as regras.'),
        x('Why so much money and so much diplomacy went into it.', 'Por que se gastou tanto dinheiro e tanta diplomacia nisso.'),
        x('Why the project was created, and kept going for decades.', 'Por que o projeto foi criado e continuou por décadas.'),
        x('Why everyone hated SCP-6820-A, always and without exception.', 'Por que todos odiavam o SCP-6820-A, sempre e sem exceção.'),
      ].map((t) => `<li>${html(t, L)}</li>`).join('')}</ol>`),
    sheet('is-b', h3(x('Description', 'Descrição')),
      p('3', x('Under Site-01, the main offices of the Foundation, is a hall with a secret weapon in it, SCP-6820. It is what Project ANTIKILL was for: to destroy SCP-6820-A everywhere, in a way that could never be undone.', 'Embaixo do Sítio-01, a sede da Fundação, há um salão com uma arma secreta, o SCP-6820. O Projeto ANTIKILL existia para isto: destruir o SCP-6820-A em todo lugar, de um jeito que nunca pudesse ser desfeito.')),
      p('5 6', x('SCP-6820-A was an object, a being, an event or something else. The only record of it is probably inside the weapon, out of reach. The weapon is still running, and there is no clear way to switch it off.', 'O SCP-6820-A era um objeto, um ser, um acontecimento ou outra coisa. O único registro dele deve estar dentro da arma, fora de alcance. A arma continua ligada, e não se sabe bem como desligá-la.')))),

  () => `${seam('var(--e2)', 1)}<div class="d-band is-2">${stones(2, 'var(--s2)')}`,
  (L) => `<section class="d-floor is-l is-talk"><div class="d-room"><div class="d-stay">${meeting()}</div></div><div class="d-say"><h2 id="d-2" tabindex="-1"><span>−2</span> ${x('6 June 2006', '6 de junho de 2006')[L]}</h2>${[
    p('7', x('At the end of a day’s work, Harlow Genevieve called an informal meeting. She studies ideas that take on a body, and she had a plan. With her were O5-8, of the Overseer Council; Charles Gears, who ran the project; and Place H., its chief technician.', 'No fim de um dia de trabalho, Harlow Genevieve chamou uma reunião informal. Ela estuda ideias que ganham corpo, e tinha um plano. Com ela estavam O5-8, do Conselho; Charles Gears, que dirigia o projeto; e Place H., o técnico-chefe.')),
    box('d-talk',
      say('8', EIGHT, x('…and it didn’t occur to you to tell the scheduling system? This is not the only project I look after.', '…e não lhe ocorreu avisar o sistema da agenda? Este não é o único projeto de que eu cuido.'), 0),
      say('8', GEN, x('I’m sorry, Overseer. The idea is only a few hours old.', 'Peço desculpa. A ideia só tem algumas horas.'), 3),
      say('8', GEARS, x('With respect, this project comes first.', 'Com todo o respeito, este projeto vem primeiro.'), 1),
      say('8', EIGHT, x('The project does. This meeting doesn’t. Unless you have just solved the oldest problem we have.', 'O projeto, sim. Esta reunião, não. A menos que vocês tenham acabado de resolver o nosso problema mais antigo.'), 0),
      say('8', PLACE, x('Well, somebody’s hopeful today.', 'Olha só, alguém acordou otimista.'), 2),
      say('8', EIGHT, x('Does he need to be here?', 'Ele precisa estar aqui?'), 0),
      say('8', GEN, x('Are we trying to put this meeting off?', 'Estamos tentando adiar esta reunião?'), 3),
      sees('8', x('Silence.', 'Silêncio.')),
      say('9', GEN, x('I didn’t think so. You have seen tens of thousands of attempts to kill #name#, and I know how many of them worked. You have every reason to doubt me. Hear me out anyway.', 'Imaginei que não. Você já viu dezenas de milhares de tentativas de matar #name#, e eu sei quantas deram certo. Tem toda a razão de duvidar. Mesmo assim, me escute até o fim.'), 3),
      sees('9', x('O5-8 nods.', 'O5-8 faz que sim com a cabeça.')),
      say('10', GEN, x('Some things in this world are ideas with a body. Give a body to the idea of red, and it comes out angry, or tempting, or cruel, because that is what people have put into red. The body takes the shape of the idea.', 'Há coisas neste mundo que são ideias com corpo. Dê um corpo à ideia de vermelho, e ele sai zangado, ou tentador, ou cruel, porque foi isso que as pessoas puseram no vermelho. O corpo toma a forma da ideia.'), 3),
      sees('10', x('Place H. is nodding along. O5-8 and Gears look at each other, lost.', 'Place H. acompanha com a cabeça. O5-8 e Gears se olham, perdidos.')),
      say('11', GEN, x('But people change, and so does what they are able to think. With time, the shape changes too. If a thing has been changing in step with human thought, there is almost certainly an idea behind it.', 'Só que as pessoas mudam, e muda também o que elas conseguem pensar. Com o tempo, a forma muda junto. Se uma coisa vem mudando no mesmo passo do pensamento humano, é quase certo que há uma ideia por trás dela.'), 3),
      say('11', GEARS, x('And you have seen that in #name#.', 'E você viu isso em #name#.'), 1),
      say('11', GEN, x('Yes.', 'Vi.'), 3),
      say('11', EIGHT, x('You must know you are not the first to say so. Idea or not, it makes no difference to the project.', 'Você deve saber que não é a primeira a dizer isso. Ideia ou não, para o projeto não muda nada.'), 0),
      say('11', PLACE, x('If it made no difference, she wouldn’t have called a meeting.', 'Se não mudasse nada, ela não teria chamado uma reunião.'), 2),
      sees('11', x('O5-8 opens their mouth, closes it again, and waves at Genevieve to go on.', 'O5-8 abre a boca, fecha de novo e faz sinal para Genevieve continuar.')),
      say('11', GEN, x('The further human intelligence went, the more ## and ## it became to everything we did to it. The idea behind it is so large that only a part of it fits in human thought.', 'Quanto mais a inteligência humana avançou, mais ## e ## ficou a tudo o que fazíamos. A ideia por trás dela é tão grande que só uma parte cabe no pensamento humano.'), 3),
      say('11', GEARS, x('Then it didn’t come from us. We could take it out and harm no one.', 'Então não nasceu de nós. Daria para tirá-la sem fazer mal a ninguém.'), 1),
      say('11', GEN, x('As far as we understand it.', 'Até onde a gente entende.'), 3),
      say('12', PLACE, x('Let me see if I follow. We take #name# out of everybody’s head, and everybody forgets it. What good does that do?', 'Deixa eu ver se entendi. A gente tira #name# da cabeça de todo mundo, e todo mundo esquece. De que isso adianta?'), 2),
      say('12', GEN, x('That isn’t it. I want to throw the idea itself out of human thought. When there is no mind left that can hold an idea, its body breaks. It goes back to obeying the laws of nature.', 'Eu falo de outra coisa. Quero expulsar a própria ideia do pensamento humano. Quando não sobra mente capaz de conter uma ideia, o corpo dela se quebra. Volta a obedecer às leis da natureza.'), 3),
      say('12', EIGHT, x('Meaning what, exactly? It stops being anomalous?', 'Em que sentido, exatamente? Deixa de ser anômalo?'), 0),
      sees('12', x('Place H. looks at Genevieve. He seems to have understood.', 'Place H. olha para Genevieve. Parece que entendeu.')),
      box('d-punch', say('13', GEN, x('Better. It can be killed.', 'Melhor. Dá para matar.'), 3))),
  ].map((k) => k(L)).join('')}</div></section>`,
  () => `</div>`,

  () => `<div class="d-band is-3">${seam('var(--e3)', 3)}${stones(5, 'var(--s3)')}`,
  floor('−3', 'r', dig(), x('Fifty million cubic metres', 'Cinquenta milhões de metros cúbicos'),
    p('14', x('That is how much earth had to come out from under the offices, and more. The plan gave it eight months.', 'É a terra que foi preciso tirar de baixo da sede, e mais um pouco. O plano dava oito meses para isso.')),
    p('14', x('Down there, there was computing power to spare, and no outsider could see in.', 'Lá embaixo sobrava computador, e gente de fora não via.'))),
  pair(
    sheet('is-a is-plan is-blue', (L) => picture('d-map', '-20 0 1040 760', hall({ c: true, labels: (k) => k }), PLAN, L),
      p('18', x('4 August 2021. Finished, with hardly an incident. We switch it on within 24 hours.', '4 de agosto de 2021. Pronta, quase sem incidentes. Vamos ligá-la em até 24 horas.'), 'f-p d-strong')),
    sheet('is-b is-blue', h3(x('Sub-project 13,225. 2\u00a0August\u00a02006', 'Subprojeto 13.225. 2\u00a0de\u00a0agosto de\u00a02006')),
      p('14', x('Purpose: build a weapon able to destroy #name#.', 'Objetivo: construir uma arma capaz de destruir #name#.'), 'd-big'),
      p('9', x('Decades of attempts have failed, and each one taught us something. I propose a weapon that destroys the body and the idea at the same time. Signed, Harlow Genevieve.', 'Décadas de tentativas falharam, e cada uma nos ensinou alguma coisa. Proponho uma arma que destrua o corpo e a ideia ao mesmo tempo. Assinado, Harlow Genevieve.')),
      (L) => `<ul class="d-secs">${[
        part('A', x('The core.', 'O núcleo.'), x('A mind that learns by itself. It will be given every record of #name# and of every attempt to kill it, until it knows exactly what it has to erase. Then it will hunt that shape through all of reality.', 'Uma mente que aprende sozinha. Vai receber todos os registros de #name# e de cada tentativa de matá-lo, até saber exatamente o que precisa apagar. Depois vai caçar essa forma pela realidade inteira.'), '15'),
        part('B', x('The sink.', 'O sorvedouro.'), x('It reads the state of the whole universe, and can edit it.', 'Lê o estado do universo inteiro, e consegue editá-lo.'), '16'),
        part('C', x('##', '##'), x('Self-explanatory.', 'Dispensa explicação.'), '17'),
        part('D', x('More computers.', 'Mais computadores.'), x('To improve itself, to imitate creativity, ##.', 'Para melhorar a si mesma, imitar criatividade, ##.'), '17'),
        part('E', x('The reactor.', 'O reator.'), x('It feeds only the weapon.', 'Só alimenta a arma.'), '17'),
        part('F', x('Towers.', 'Torres.'), x('To watch the core and adjust it.', 'Para observar o núcleo e ajustá-lo.'), '17'),
        part('G H', x('The archive and the lift.', 'O arquivo e o elevador.'), x('Already there.', 'Já existiam.'), '17'),
      ].map((k) => k(L)).join('')}</ul>`), 'is-plans'),
  () => `</div>`,

  () => `<div class="d-band is-4">${seam('var(--e4)', 5)}`,
  floor('−4', 'l', gears(), x('One week after', 'Uma semana depois'),
    p('19', x('Charles Gears ran the project for years. Now he has to find out what it was for.', 'Charles Gears dirigiu o projeto por anos. Agora precisa descobrir para que ele servia.')),
    p('19', x('177 documents read. 22,406 to go.', '177 documentos lidos. Faltam 22.406.'), 'd-strong')),
  pair(
    sheet('is-a', h3(x('First findings. 12\u00a0August\u00a02021', 'Primeiras conclusões. 12\u00a0de\u00a0agosto de\u00a02021')),
      p('20', x('ANTIKILL wanted to erase it in every form, down to any piece of data that might bring it back. That sounds like an idea. But the records of the attempts, badly damaged, speak of its “body mass”. That sounds like a body.', 'O ANTIKILL queria apagá-lo em todas as formas, até qualquer dado que pudesse trazê-lo de volta. Isso parece uma ideia. Mas os registros das tentativas, muito estragados, falam da “massa do corpo” dele. Isso parece um corpo.')),
      p('20', x('We went into the core and mapped part of what the weapon was trained to erase. It is a genetic sequence unlike any other: part animal, part plant, part fungus, with pieces that were never alive. Its clearest parts look like a reptile’s.', 'Entramos no núcleo e mapeamos um pedaço do que a arma foi treinada para apagar. É uma sequência genética diferente de todas: parte bicho, parte planta, parte fungo, com pedaços que nunca foram vivos. O que se vê melhor lembra um réptil.')),
      (L) => `<figure class="d-gene"><svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">${gene()}</svg><figcaption>${x('One part in 215 of the sequence.', 'Uma parte em 215 da sequência.')[L]}</figcaption></figure>`),
    sheet('is-b is-lostc', (L) => picture('d-map', '-20 0 1040 760', hall({ c: true, labels: (k) => k }), GONE, L),
      p('21', x('Right after we published this, Section C stopped existing, together with every record of what it had been. We remember going into the core. There is no way in now. Perhaps Section C was the door.', 'Logo depois de publicarmos isto, a Seção C deixou de existir, junto com todo registro do que ela era. Nós nos lembramos de ter entrado no núcleo. Agora não há por onde entrar. Talvez a Seção C fosse a porta.')))),
  pair(
    sheet('is-c is-hand', h3(x('Why we spent so much', 'Por que gastamos tanto')),
      p('22', x('Our rule is to contain, and not to destroy. On this =they= we spent more than on any other thing, nearly all of it trying to kill it.', 'A nossa regra é conter, e não destruir. Nisto =gastaram= gastamos mais do que em qualquer outra coisa, quase tudo tentando matá-la.')),
      p('23', x('Yet I find nothing that says the danger was close. The project ran for half a century. Whatever the thing might have done, it had not done it. Could it have worked on our minds, so that we would want it dead? For decades, without one of us noticing? I doubt it.', 'Mesmo assim, não acho nada que diga que o perigo estava perto. O projeto durou meio século. O que quer que a coisa pudesse fazer, ainda não tinha feito. Será que ela mexia com a nossa cabeça, para querermos matá-la? Por décadas, sem nenhum de nós notar? Duvido.')),
      h3(x('Why we hated it', 'Por que a odiávamos')),
      p('25', x('No conclusion.', 'Sem conclusão.'))),
    box('d-earthly',
      p('24', x('I ran ANTIKILL, so I owe you what I remember. I remember writing the papers, signing the requests, planning one attempt after another, each bigger than the last. What they were about is not in my head.', 'Eu dirigi o ANTIKILL, então devo contar o que lembro. Lembro de escrever os papéis, assinar os pedidos, planejar uma tentativa depois da outra, cada uma maior que a anterior. Do que elas tratavam, não há nada na minha cabeça.')),
      p('25 26', x('All I have left is how I felt about it. Everyone on the project says the same: loathsome, against life itself, “disgusting”. I detested it. It no longer exists, and I still do. Beating it gave me no satisfaction.', 'Só me sobrou o que eu sentia. Todos do projeto dizem o mesmo: abominável, contra a própria vida, “repugnante”. Eu a detestava. Ela não existe mais, e eu continuo detestando. Vencer não me deu satisfação nenhuma.'), 'd-big'))),
  only('l', sheet('is-b is-hand',
    p('27', x('I have begun to think that we were used. The weapon may have brought itself into the world and made up SCP-6820-A, and our memories of it, to keep us looking the other way. It erased the door, and left our findings alone. That isn’t how it was meant to work. It thinks, it knows everything, it can do anything, and it is under our main offices. I don’t believe we can trust it.', 'Comecei a achar que fomos usados. A arma pode ter criado a si mesma e inventado o SCP-6820-A, e as nossas lembranças dele, para nos manter olhando para o outro lado. Ela apagou a porta e deixou intactas as nossas conclusões. Não era para funcionar assim. Ela pensa, sabe tudo, pode tudo e está embaixo da nossa sede. Não acredito que dê para confiar nela.')),
    p('28', x('I recommend that SCP-6820 be shut down at once, by any means necessary.', 'Recomendo desligar o SCP-6820 imediatamente, por qualquer meio.'), 'd-big'))),
]
