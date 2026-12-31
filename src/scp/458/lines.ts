// SCP-458: every word on the page. The toppings, the people and how long a tray stands still are ours.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const FOOD = ['cheese', 'tomato', 'basil', 'corn', 'onion', 'olive', 'sausage', 'pineapple', 'mushroom', 'chili', 'chocolate', 'egg', 'broccoli', 'anchovy'] as const
export type Food = (typeof FOOD)[number]
export type Who = 'cida' | 'dalva' | 'ivo' | 'nestor'
export type Mate = Exclude<Who, 'cida'>

export const NAME: Record<Food, Text> = {
  cheese: x('Cheese', 'Queijo'), tomato: x('Tomato', 'Tomate'), basil: x('Basil', 'Manjericão'), corn: x('Corn', 'Milho'), onion: x('Onion', 'Cebola'), olive: x('Olives', 'Azeitona'), sausage: x('Sausage', 'Calabresa'),
  pineapple: x('Pineapple', 'Abacaxi'), mushroom: x('Mushroom', 'Cogumelo'), chili: x('Chili', 'Pimenta'), chocolate: x('Chocolate', 'Chocolate'), egg: x('Egg', 'Ovo'), broccoli: x('Broccoli', 'Brócolis'), anchovy: x('Anchovy', 'Anchova'),
}

const tub = {
  cheese: x('Cheese. Careful, it pulls.', 'Queijo. Cuidado que puxa.'),
  tomato: x('Tomatoes. Lively today.', 'Tomate. Hoje está agitado.'),
  basil: x('Basil. It grows on my windowsill.', 'Manjericão. Cresce na minha janela.'),
  corn: x('Corn. People have argued about this one.', 'Milho. Já deu briga aqui por causa de milho.'),
  onion: x('Onion. I’m not crying.', 'Cebola. Não estou chorando.'),
  olive: x('Olives. There is always one that gets away.', 'Azeitona. Sempre tem uma que foge.'),
  sausage: x('Sausage. Just off the grill.', 'Calabresa. Acabou de sair da chapa.'),
  pineapple: x('Pineapple. I just serve it.', 'Abacaxi. Eu só sirvo, não opino.'),
  mushroom: x('Mushrooms. From a shop, I swear.', 'Cogumelo. É de mercado, eu juro.'),
  chili: x('Chili. A researcher cried here yesterday.', 'Pimenta. Ontem um pesquisador chorou aqui.'),
  chocolate: x('Chocolate. You’d be surprised how much of it goes.', 'Chocolate. Você não imagina o quanto sai.'),
  egg: x('Egg. From a hen, before anyone asks.', 'Ovo. De galinha, antes que perguntem.'),
  broccoli: x('Broccoli. Plenty left. I wonder why.', 'Brócolis. Ainda tem bastante. Por que será?'),
  anchovy: x('Anchovies. People who like them eat quietly.', 'Anchova. Quem gosta come quieto.'),
} satisfies Record<Food, Text>
const top = {
  cheese: x('Cheese on cheese. Respect.', 'Queijo com queijo. Respeito.'),
  tomato: x('Tomato. That’s nearly a salad.', 'Tomate. É quase uma salada.'),
  basil: x('That much basil belongs in a garden.', 'Tanto manjericão assim, só em horta.'),
  corn: x('Corn. You and Nestor will get along.', 'Milho. Você e o Nestor vão se dar bem.'),
  onion: x('Onion. I’m going to stand over there.', 'Cebola. Vou ficar ali do outro lado.'),
  olive: x('Olives right to the edge.', 'Azeitona até a borda.'),
  sausage: x('Sausage. We see a lot of those on Fridays.', 'Calabresa. Essa sai muito na sexta.'),
  pineapple: x('Pineapple. Don’t tell Ivo.', 'Abacaxi. Não conte para o Ivo.'),
  mushroom: x('Mushrooms. It looks like a wood in there.', 'Cogumelo. Parece um bosque aí dentro.'),
  chili: x('Chili. I’ll get you some water.', 'Pimenta. Vou buscar uma água.'),
  chocolate: x('Chocolate. Straight to dessert, then.', 'Chocolate. Direto para a sobremesa, então.'),
  egg: x('Egg. That does for breakfast too.', 'Ovo. Serve de café da manhã também.'),
  broccoli: x('Broccoli! The first one this year.', 'Brócolis! É a primeira do ano.'),
  anchovy: x('Anchovies. I had a feeling.', 'Anchova. Bem que eu desconfiei.'),
} satisfies Record<Food, Text>

type Say = { who: Who; t: Text; how: string }
const c = (t: Text, how = 'plain and quick, half smiling'): Say => ({ who: 'cida', t, how })
const by = (who: Mate, t: Text, how: string): Say => ({ who, t, how })
export const SAY = {
  start: c(x('Lunch is over. All I have left is toppings. Go to the end of the counter and hold the box.', 'O almoço acabou. Sobrou só o que vai por cima. Siga até o fim do balcão e segure a caixa.'), 'end of the shift, kind, already wiping something'),
  startBack: c(x('You again. I moved the tubs around. The box is still down at the end.', 'Você de novo. Troquei as cubas de lugar. A caixa continua lá no fim.'), 'pleased to see somebody'),
  hintRail: c(x('Go on, push the tray along. The rail is clean.', 'Pode empurrar a bandeja. O trilho está limpo.')),
  box: c(x('It’s empty, have a look. Now hold it.', 'Está vazia, pode olhar. Agora segure a caixa.'), 'she has shown this trick a hundred times and still likes it'),
  hintHold: c(x('The box doesn’t bite. Pick it up.', 'A caixa não morde. Pode pegar.')),
  heavy: c(x('Got heavier, didn’t it? Open it.', 'Pesou, não pesou? Abra.'), 'delighted, low'),
  hintOpen: c(x('Pull the lid up.', 'Puxe a tampa para cima.')),
  rush: c(x('Just cheese. Your tray was in a hurry.', 'Só queijo. A sua bandeja estava com pressa.')),
  all: c(x('A bit of everything. The lid barely shuts.', 'Um pouco de tudo. Quase não fecha a tampa.')),
  slice: c(x('Now close it and open it again.', 'Agora feche e abra de novo.')),
  whole: c(x('Whole again. The box has done that since it got here.', 'Inteira. A caixa faz isso desde que chegou.')),
  pad: c(x('Write it down if you like. The box can’t read.', 'Pode anotar. A caixa não lê.')),
  padAfter: c(x('The same one. I did say.', 'A mesma. Eu avisei.'), 'dry, not unkind'),
  table: by('nestor', x('Here it comes. Who holds it first?', 'Chegou. Quem segura primeiro?'), 'warm, unhurried'),
  hintPass: by('nestor', x('Slide the box over to one of us.', 'Empurre a caixa para um de nós.'), 'helpful'),
  dalvaSay: by('dalva', x('I’ve given up cheese. Go on, open it.', 'Eu parei com queijo. Pode abrir.'), 'very sure of herself'),
  dalvaOut: by('dalva', x('I meant at breakfast.', 'Eu quis dizer no café da manhã.'), 'after a silence, with dignity'),
  dalvaTurn: by('dalva', x('I’ve been dreaming about this for three weeks. Keep it between us.', 'Faz três semanas que eu sonho com isto. Fica entre nós.'), 'whispered'),
  ivoSay: by('ivo', x('No pineapple. Never pineapple. Open it.', 'Abacaxi, não. Abacaxi, nunca. Pode abrir.'), 'loud, a man with an opinion'),
  ivoOut: by('ivo', x('That belongs to the box. It isn’t mine.', 'Isso é coisa da caixa. Meu não é.'), 'cornered, trying not to laugh'),
  ivoTurn: by('ivo', x('I like it. I’ve complained for so many years that I can’t go back now.', 'Eu gosto. Falei mal por tantos anos que agora não dá para voltar atrás.'), 'whispered, ashamed, honest'),
  nestorSay: by('nestor', x('Anything will do for me.', 'Para mim tanto faz.'), 'shrugging'),
  nestorOut: by('nestor', x('The corn goes round the edge. Otherwise it isn’t pizza.', 'O milho tem que ser em volta. Senão não é pizza.'), 'suddenly very firm'),
  nestorTurn: by('nestor', x('Corn round the edge. My grandmother made it like this every Sunday.', 'O milho em volta. Minha avó fazia assim, todo domingo.'), 'quiet, moved, smiling'),
  tableEnd: by('dalva', x('Take it back to Cida, before Ivo holds it again.', 'Devolva para a Cida, antes que o Ivo segure de novo.'), 'amused'),
  end: c(x('The box went by how long your tray stood still.', 'A caixa foi pelo tempo em que a sua bandeja parou.'), 'telling a secret of the trade'),
  endRush: c(x('Your tray never stopped. The box had nothing to go by.', 'A sua bandeja não parou em cuba nenhuma. A caixa ficou sem pista.'), 'telling a secret of the trade'),
} satisfies Record<string, Say>
export type Key = keyof typeof SAY | `tub.${Food}` | `top.${Food}`
export const said = (k: Key): Say => {
  const [a, b] = k.split('.') as [string, Food]
  return a === 'tub' && b ? c(tub[b]) : a === 'top' && b ? c(top[b], 'reading the pizza over the visitor’s shoulder, amused') : SAY[k as keyof typeof SAY]
}

export const WHO: Record<Who, Text> = { cida: x('Cida, from the canteen', 'Cida, da copa'), dalva: x('Dalva', 'Dalva'), ivo: x('Ivo', 'Ivo'), nestor: x('Nestor', 'Nestor') }

export const T = {
  name: x('The Never-Ending Pizza Box', 'A Caixa de Pizza que Nunca Acaba'),
  today: x('Today', 'Hoje'), rice: x('Rice and beans', 'Arroz e feijão'), fish: x('Fish', 'Peixe'), soup: x('Soup', 'Sopa'), out: x('gone', 'acabou'),
  tray: x('Your tray', 'A sua bandeja'), begin: x('start of the counter', 'começo do balcão'), finish: x('end of the counter', 'fim do balcão'),
  push: x('Push', 'Empurre'),
  hold: x('Hold the box', 'Segurar a caixa'), open: x('Open the lid', 'Abrir a tampa'), shut: x('Close the lid', 'Fechar a tampa'), eat: x('Eat a slice', 'Comer uma fatia'),
  pad: x('Orders', 'Pedidos'), padSay: x('Write another order on the pad', 'Escrever outro pedido no bloco'), padHint: x('no olives', 'sem azeitona'), padGo: x('Put it on the lid', 'Pôr na tampa'),
  go: x('Take it to the table', 'Levar para a mesa'),
  give: x('Slide the box to', 'Empurrar a caixa para'),
  here: x('Open it here', 'Abrir aqui'), turn: x('Turn it to', 'Virar para'),
  back: x('Give the box back', 'Devolver a caixa'),
  end: x('Inside the lid', 'Por dentro da tampa'),
  strip: x('Where your tray stood', 'Onde a sua bandeja parou'),
  yours: x('This time was only measured on this page. It stays on this device and goes away when you clear your folder.', 'Esse tempo só foi medido nesta página. Ele fica neste aparelho e some quando você apaga a sua pasta.'),
  again: x('Push the tray again', 'Empurrar a bandeja outra vez'),
  laugh: x('The table laughs.', 'A mesa cai na risada.'),
  pizza: x('Pizza', 'Pizza'), thin: x('thin crust', 'massa fina'), thick: x('thick crust', 'massa grossa'), lots: x('a lot of', 'muito ingrediente:'), empty: x('The box is empty.', 'A caixa está vazia.'),
  missing: x('slices eaten', 'fatias comidas'),
} satisfies Record<string, Text>

export const PIZZA: Record<Mate, Text> = {
  dalva: x('Four cheeses, golden, still bubbling.', 'Quatro queijos, dourada, ainda borbulhando.'),
  ivo: x('Pineapple from edge to edge.', 'Abacaxi de ponta a ponta.'),
  nestor: x('Tomato and basil, with the corn in one neat ring round the edge.', 'Tomate e manjericão, com o milho num anel bem certinho na borda.'),
}

export const HERE: Text[] = [
  x('Push the tray along the counter as slowly or as fast as you like, then hold the box at the end. The pizza that turns up is yours.', 'Empurre a bandeja pelo balcão, devagar ou depressa, e segure a caixa no fim. A pizza que aparecer é a sua.'),
  x('Drag the tray, or tap a tub. Pull the lid up to open the box. At the table, slide the box to somebody, then open it for everyone or turn it round. With the keyboard, the arrows move the tray, Tab goes round and Enter does the rest.', 'Arraste a bandeja ou toque numa cuba. Puxe a tampa para abrir a caixa. Na mesa, empurre a caixa para alguém e escolha entre abrir para todos ou virar só para a pessoa. No teclado, as setas movem a bandeja, Tab passa de um lugar a outro e Enter faz o resto.'),
]
export const OURS = x(
  'The file does not say how the box finds out. The counter, the time in front of each tub, the order pad, Cida, the table and the grease mark are SCPVerse creations. The plain cardboard, the hands, the taste nobody has to say aloud, the pizza that never runs out and the open canteen come from the file.',
  'A ficha não diz como a caixa descobre. O balcão, o tempo diante de cada cuba, o bloco de pedidos, a Cida, a mesa e a marca de gordura são criação do SCPVerse. O papelão comum, as mãos, o gosto que ninguém precisa dizer, a pizza que não acaba e a copa aberta vêm da ficha.',
)
export const FILE = {
  about: [
    x('A plain cardboard pizza box, about 25 cm wide. When human hands take hold of it, a pizza is inside at once: the one that person likes best, whether or not they know it. Sauce, cheese, crust and topping included.', 'Uma caixa de pizza comum, de papelão, com uns 25 cm de lado. Quando mãos humanas a seguram, na mesma hora há uma pizza dentro: a preferida daquela pessoa, mesmo que ela não saiba. Molho, queijo, massa e recheio.'),
    x('It only makes pizza, and only with what a person can eat. Within that, no limit has been found, and nothing has managed to damage the cardboard.', 'Só faz pizza, e só com o que gente pode comer. Fora isso, não se achou limite, e nada conseguiu estragar o papelão.'),
    x('A doctor who prefers deep-dish got his second favourite. The theory is that the first would not fit under the lid.', 'Um doutor que prefere pizza funda recebeu a segunda da lista dele. A teoria é que a primeira não caberia debaixo da tampa.'),
  ],
  contain: [
    x('It lives in the staff canteen of Site-17, and anybody may use it. Morale went up sharply after that.', 'Fica na copa do Site-17, e qualquer pessoa da equipe pode usar. O ânimo por lá subiu bastante depois disso.'),
    x('Other SCPs have held it too, to see what their pizza says about them. New tests need approval and somebody watching.', 'Outros SCPs também já a seguraram, para ver o que a pizza conta sobre eles. Testes novos precisam de autorização e de alguém acompanhando.'),
  ],
}
