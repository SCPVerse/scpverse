// SCP-871: everything that is said or written in the cell. The four people are ours; the numbers belong to the file.
import type { Text } from '../../ui/scp-page'
import type { Part } from './scp871-cake'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** 0 Dalva, 1 Anselmo, 2 Teco, 3 Ivone, the guard, who takes Teco's chair. */
export type Who = 0 | 1 | 2 | 3
export const NAMES = ['Dalva', 'Anselmo', 'Teco', 'Ivone']
export const WISH = [x('with a topping', 'uma com enfeite'), x('an exact eighth', 'um oitavo certo'), x('a thin one', 'uma fininha'), x('whatever is left', 'o que sobrar')]
export const ENOUGH = x('done for today', 'por hoje chega')

const say = (who: Who, en: string, pt: string) => ({ who, t: x(en, pt) })
/** Keys are the voice keys, after "871." */
export const SAY = {
  hello: say(0, 'Right on time. It is only cake. It just has to be finished, the whole of it, today.', 'Chegou na hora. É só bolo. Só que tem de acabar tudo, e é hoje.'),
  ask0: say(0, 'One with something on top for me, please. You have the knife.', 'Para mim, uma com enfeite em cima. A faca é sua.'),
  ask1: say(1, 'I will have an eighth. The marks on the platter are there for that.', 'Eu quero um oitavo. As marcas no prato servem para isso.'),
  ask2: say(2, 'A thin one. There was a birthday at my house yesterday.', 'A minha, fininha. Ontem teve aniversário lá em casa.'),
  // Dalva
  d1: say(0, 'Who makes these? Nobody makes these.', 'Quem é que faz isso? Ninguém faz.'),
  d2: say(0, 'Four years here and I still look at the slice before I start.', 'Quatro anos aqui, e eu ainda olho a fatia antes de começar.'),
  d3: say(0, 'It is a good one today. They are all good. That is not the point.', 'O de hoje está bom. Todos são bons. A questão não é essa.'),
  dbare: say(0, 'No topping. I will survive.', 'Veio sem enfeite. Eu sobrevivo.'),
  dbig: say(0, 'That is a slice and a half. The rest goes to somebody else.', 'Isso é uma fatia e meia. O resto passa adiante.'),
  dend: say(0, 'That is me done for today.', 'Eu parei por hoje.'),
  // Anselmo
  a1: say(1, 'An eighth. Clean work.', 'Um oitavo. Trabalho limpo.'),
  a2: say(1, 'Another eighth. I am writing it down.', 'Outro oitavo. Estou anotando.'),
  abig: say(1, 'More than an eighth. The surplus goes back.', 'Passou de um oitavo. O excedente volta.'),
  asmall: say(1, 'A little under. I will put it down as an eighth, but I know.', 'Faltou um pouco. Vou anotar como oitavo, mas eu sei.'),
  aend: say(1, 'My share is finished. I have it in writing.', 'A minha parte acabou. Está anotado.'),
  // Teco
  t1: say(2, 'Thank you. It is good. That is the problem.', 'Obrigado. É bom. O problema é esse.'),
  t2: say(2, 'I dream about toast.', 'Eu sonho com pão com manteiga.'),
  tbig: say(2, 'I can manage the tip today. The rest is for whoever wants it.', 'Hoje eu dou conta da pontinha. O resto é de quem quiser.'),
  tend: say(2, 'That is it for me. I will call Ivone, she is at the door.', 'Para mim deu. Vou chamar a Ivone, ela está na porta.'),
  // Ivone
  i0: say(3, 'I heard there was some left. I skipped lunch.', 'Ouvi dizer que sobrou. Eu não almocei.'),
  i1: say(3, 'Three shifts at that door, smelling this.', 'Três turnos naquela porta, sentindo esse cheiro.'),
  i2: say(3, 'You can send another one.', 'Pode mandar outra.'),
  full: say(1, 'They have had enough. Somebody else.', 'Aí já chega. Sirva outra pessoa.'),
  first: say(1, 'The cut comes first. From the middle to the edge.', 'Primeiro o corte. Do meio até a borda.'),
  rule: say(2, 'The canteen here is not allowed to serve dessert. It is my favourite rule.', 'Aqui a cantina é proibida de servir sobremesa. É a minha regra preferida.'),
  // the bin
  bin1: say(0, 'You threw it away? Look at the platter.', 'Jogou fora? Olhe o prato.'),
  bin2: say(1, 'Spoil it and it is back at once. Whole. And tomorrow’s comes at the same time as ever.', 'Estragou, ele volta na hora. Inteiro. E o de amanhã continua marcado para o mesmo horário.'),
  bin3: say(2, 'From the top, then.', 'Do começo, então.'),
  bin4: say(1, 'Again. I am taking the bin out of the room.', 'De novo. Vou tirar a lixeira da sala.'),
  // crumbs, and the way out
  wipe: say(1, 'Now the crumbs. The platter has to shine.', 'Agora os farelos. O prato tem de brilhar.'),
  look: say(3, 'Nobody leaves. There is still cake on somebody.', 'Ninguém sai. Ainda tem bolo em alguém.'),
  mine: say(1, 'Platter, table, room, people. All clean. You may open the door.', 'Prato, mesa, sala, gente. Tudo limpo. Pode abrir a porta.'),
  bye0: say(0, 'Tomorrow it comes back a little different. Keep an eye on it.', 'Amanhã ele volta um pouco diferente. Repare.'),
  bye2: say(2, 'Just once it could come with cheese.', 'Um dia ele podia vir com queijo.'),
  next: say(1, 'That is one. Now the next.', 'Esse foi. Agora o próximo.'),
  // leaving some behind
  over: say(1, 'That is more than a tenth. Tomorrow there will be another one beside it.', 'Isso passa de um décimo. Amanhã aparece outro do lado.'),
  under: say(1, 'Less than a tenth. The file only covers more than that. I will not sleep.', 'Menos de um décimo. A ficha só fala de quando passa disso. Eu não vou dormir.'),
  // the next day
  photo: say(0, 'Look at yesterday’s photo. Something changed. Can you tell what?', 'Olhe a foto de ontem. Alguma coisa mudou. Você sabe o quê?'),
  vtop: say(0, 'It was the topping. I saw it from the door.', 'Era o enfeite. Eu vi da porta.'),
  vfill: say(0, 'It was the filling. You only find out with the knife.', 'Era o recheio. Só dá para saber com a faca.'),
  vsponge: say(0, 'It was the sponge. You only find out with the knife.', 'Era a massa. Só dá para saber com a faca.'),
  vcoat: say(0, 'It was the icing. You could not miss it.', 'Era a cobertura. Dava para ver de longe.'),
  vedge: say(0, 'It was the piping. Nobody ever gets that one.', 'Era o acabamento. Esse ninguém acerta.'),
  vdrip: say(0, 'It was the glaze on the sides.', 'Era a calda dos lados.'),
  vkind: say(1, 'That is not yesterday’s cake at all. One time in twenty it changes for real.', 'Esse nem parece o de ontem. Uma vez em cada vinte, ele muda para valer.'),
  away: say(2, 'While you were out we saw to it. There was coconut. A lot of coconut.', 'Enquanto você não vinha, a gente deu conta. Teve coco. Muito coco.'),
  more: say(1, 'Yesterday’s is still here, and it brought company.', 'O de ontem continua aqui, e trouxe companhia.'),
  many: say(1, 'There were more. The other crews ate the rest. They would like a word with you.', 'Eram mais. As outras equipes comeram o resto. Elas querem falar com você.'),
  door: say(3, 'This is the cell next door. There are 237 of them. Every hand helps.', 'Esta é a cela do lado. São 237. Toda mão ajuda.'),
} satisfies Record<string, { who: Who; t: Text }>
export type Say = keyof typeof SAY
export const CHANGED: Record<Part, Say> = { top: 'vtop', fill: 'vfill', sponge: 'vsponge', coat: 'vcoat', edge: 'vedge', drip: 'vdrip', kind: 'vkind' }

export const T = {
  name: x('Self-Replacing Cake', 'O Bolo que Volta'),
  region: x('The table in the cell', 'A mesa da cela'),
  knife: x('Knife. The arrows turn it, Enter cuts', 'Faca. As setas giram, Enter corta'),
  oclock: x('o’clock on the platter', 'horas no prato'),
  serve: x('Serve', 'Servir'),
  toss: x('Throw a slice in the bin', 'Jogar uma fatia na lixeira'),
  napkins: x('napkins only', 'só guardanapo'),
  waiting: x('Waiting for its turn', 'Esperando a vez'),
  leave: x('Leave the rest and go', 'Deixar o resto e sair'),
  sweep: x('Gather the crumbs', 'Juntar os farelos'),
  crumb: x('A crumb on', 'Um farelo em'),
  yesterday: x('yesterday', 'ontem'),
  photo: x('Yesterday’s cake', 'O bolo de ontem'),
  close: x('Put the photo back', 'Devolver a foto'),
  cut: x('Cut', 'Corte feito'),
  back: x('A whole cake is on the platter again.', 'Tem um bolo inteiro no prato outra vez.'),
  // the paper on the door
  cell: x('Cell', 'Cela'), of: x('of 237', 'de 237'),
  pDone: x('Eaten to the last crumb', 'Comido até o último farelo'),
  pDoneB: x('Platter, table and room are clean. Everybody was searched, Anselmo twice.', 'Prato, mesa e sala limpos. Todo mundo foi revistado, o Anselmo duas vezes.'),
  pUnder: x('Closed with a little left', 'Fechada com um restinho'),
  pUnderB: x('Less than a tenth of the cake stayed on the platter. The file only covers more than that.', 'Ficou menos de um décimo do bolo no prato. A ficha só fala de quando passa disso.'),
  pOver: x('Closed with cake inside', 'Fechada com bolo dentro'),
  pOverB: x('More than a tenth is still on the platter. It will not go away, and it will not be alone.', 'Mais de um décimo continua no prato. Ele não some, e não vai ficar sozinho.'),
  pAway: x('Thanks for the hand', 'Valeu pela ajuda'),
  pAwayB: x('This one belongs to the crew next door. Tomorrow they take it from here.', 'Este é da equipe do lado. Amanhã ela continua daqui.'),
  nextAt: x('Next cake', 'Próximo bolo'),
  nextTwo: x('Two on the table', 'Dois na mesa'),
  nextMore: x('More on the table', 'Mais bolos na mesa'),
  around: x('at about', 'por volta das'),
  today: x('today', 'hoje'), tomorrow: x('tomorrow', 'amanhã'),
  hours: x('In about {n} hours.', 'Daqui a umas {n} horas.'), hour: x('In about an hour.', 'Daqui a mais ou menos uma hora.'), soon: x('Any minute now.', 'A qualquer minuto.'),
  until: x('There is still time to finish it before then.', 'Ainda dá tempo de acabar com ele antes disso.'),
  knifeUp: x('Pick up the knife', 'Pegar a faca'),
  neighbour: x('Help in the cell next door', 'Ajudar na cela ao lado'),
  sums: x('See what happens if nobody eats it', 'Ver o que acontece se ninguém comer'),
  // the sum
  sum: x('And if nobody eats it?', 'E se ninguém comer?'),
  sumP: x('Move the days along.', 'Passe os dias.'),
  day: x('Day', 'Dia'),
  s0: x('One cake stays on the platter.', 'Um bolo fica no prato.'),
  s1: x('A day later there are two. The first one is still there.', 'Um dia depois são dois. O primeiro continua lá.'),
  s2: x('{n} cakes. Each one brings another.', '{n} bolos. Cada um traz mais um.'),
  s15: x('{n} cakes. There is no plan for keeping more than 20,000.', '{n} bolos. Não existe plano para guardar mais de 20.000.'),
  s80: x('The estimate in the file stops here: starting from a single cake, nobody can live on Earth any more.', 'A estimativa da ficha para aqui: a partir de um bolo só, ninguém mais consegue morar na Terra.'),
  sumN: x('The rule, the 20,000 and the 80 days are in the file. The days up to 15 are that rule applied: each cake left whole makes one more every 24 hours.', 'A regra, os 20.000 e os 80 dias estão na ficha. Os dias até o 15 são essa regra aplicada: cada bolo que fica faz mais um a cada 24 horas.'),
}
export const HERE = [
  x('Cut the cake, serve the crew and gather the crumbs, until the platter is clean. Tomorrow there is another one.', 'Corte o bolo, sirva a equipe e junte os farelos, até o prato ficar limpo. Amanhã tem outro.'),
  x('Drag the knife across the cake to cut, then drag a slice to somebody’s plate. A tap on the cake also cuts, and a tap on a name serves the next slice. On the keyboard: Tab to the knife, arrows to turn it, Enter to cut, then Tab to a name.', 'Arraste a faca pelo bolo para cortar, depois arraste a fatia até o prato de alguém. Um toque no bolo também corta, e um toque num nome serve a próxima fatia. No teclado: Tab até a faca, setas para girar, Enter para cortar, depois Tab até um nome.'),
  x('The next cake comes 24 hours later, for real. This browser keeps the time and what was left on the platter. There is no hurry on this page.', 'O próximo bolo chega 24 horas depois, de verdade. Este navegador guarda a hora e o que sobrou no prato. Nesta página não há pressa.'),
]
