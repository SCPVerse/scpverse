// SCP-1689: every word on the page, in both languages. The one who talks runs the kitchen, and wants her potatoes.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Untie the sack and put a kilo of potatoes in the crate. You can stop there, or keep reaching in until you are inside.', 'Desamarre o saco e ponha um quilo de batata no caixote. Dá para parar aí, ou continuar enfiando o braço até entrar.'),
  x('Inside, drag the potatoes in front of you into the hollow behind you. The hollow moves, and you move with it. A tap sends one armful back on its own.', 'Lá dentro, arraste as batatas da frente para o vão atrás de você. O vão anda, e você anda junto. Um toque manda um braçado para trás sozinho.'),
  x('On a keyboard, the arrows choose what to lift, Space or Enter passes it back, B knocks and Esc asks to be pulled out.', 'No teclado, as setas escolhem o que tirar, Espaço ou Enter passa para trás, B bate na parede e Esc pede para ser puxado.'),
]

export const WHO = x('Zuleide, kitchen', 'Zuleide, cozinha')
export const SAY = {
  kilo: x('One kilo. Don’t bother choosing, they’re all the same.', 'Um quilo. Não precisa escolher, são todas iguais.'),
  done: x('That’s the kilo. Tie it up and bring it over.', 'Deu o quilo. Amarra o saco e traz para cá.'),
  bend: x('When your arm turns a corner, come back.', 'Quando o braço fizer curva, volta.'),
  room: x('You’re inside? Then bring some for the soup. Will you be long?', 'Você entrou? Então traz para a sopa também. Vai demorar?'),
  dig: x('Take what’s in front of you and put it behind you. It’s how everybody gets about in there.', 'Tira da frente e põe atrás de você. Lá dentro todo mundo anda assim.'),
  conc: x('That’s no potato. There’s a hole higher up, climb through it.', 'Isso não é batata, não. Tem um furo mais para cima, passa por ele.'),
  tree: x('A tree? Sit down for a minute, then. A short one.', 'Uma árvore? Então senta um minuto. Dos curtos.'),
  stop: x('Did you stop? Don’t stop. They don’t.', 'Você parou? Não para. Elas não param.'),
  bike: x('A bicycle. And who was riding it?', 'Uma bicicleta. E quem é que pedalava?'),
  knock: x('I’m losing you. Knock three times and listen.', 'Está cortando. Bate três vezes e escuta.'),
  up: x('That’s our people, above you. Dig up to them.', 'É a nossa turma, aí em cima. Cava para lá.'),
  over: x('That’s a kilo four hundred. Put two back.', 'Deu um quilo e quatrocentos. Devolve duas.'),
  tie: x('Now it’s right. Tie it, and leave the mouth facing up.', 'Agora está certo. Amarra, com a boca para cima.'),
  pulled: x('Hold on to the rope, we’re pulling.', 'Segura na corda que a gente puxa.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY

/** The note on the crate changes with the menu. */
export const NOTE: Text[] = [
  x('1 kilo, please', '1 quilo, por favor'),
  x('1 kilo, for mash', '1 quilo, para purê'),
  x('1 kilo, for soup', '1 quilo, para sopa'),
  x('1 kilo, for gnocchi', '1 quilo, para nhoque'),
  x('1 kilo, chips today', '1 quilo, hoje é frita'),
  x('1 kilo. Drink the milk', '1 quilo. Toma o leite'),
]
export const T = {
  h: x('Bag of Holding Potatoes', 'Saco sem fundo de batatas'),
  stage: x('A storeroom. A tied jute sack stands on a platform scale that reads 45 kilos, beside an empty crate on a kitchen scale.', 'Um depósito. Um saco de juta amarrado está numa balança que marca 45 quilos, ao lado de um caixote vazio em cima de uma balança de cozinha.'),
  untie: x('Untie the sack', 'Desamarrar o saco'),
  tie: x('Tie the sack', 'Amarrar o saco'),
  take: x('Put a potato in the crate', 'Pôr uma batata no caixote'),
  back: x('Put a potato back in the sack', 'Devolver uma batata ao saco'),
  arm: x('Reach further in', 'Enfiar o braço'),
  deeper: x('Further down', 'Mais fundo'),
  seam: x('From outside, the sack ends here', 'Por fora, o saco acaba aqui'),
  door: x('What you take from the front has to fit behind you', 'O que você tirar da frente tem que caber atrás'),
  work: x('Potatoes in front of you. Press to pass an armful behind you, use the arrows to choose another.', 'Batatas na sua frente. Aperte para passar um braçado para trás, use as setas para escolher outro.'),
  knockB: x('Knock on the wall', 'Bater na parede'),
  rope: x('Tug the rope', 'Puxar a corda'),
  ropeWhy: x('Tug the rope to be pulled out', 'Puxar a corda para sair'),
  // for ears that cannot see it
  opened: x('The mouth of the sack is full of potatoes. The scale still says 45 kilos.', 'A boca do saco está cheia de batata. A balança continua em 45 quilos.'),
  one: x('Another one has come up in its place. In the crate: ', 'Outra subiu no lugar dela. No caixote: '),
  hollow: x('There is a gap between the potatoes, and it goes down a long way.', 'Ficou um vão entre as batatas, e ele desce bastante.'),
  seamP: x('Your hand has gone past the bottom of the sack.', 'A sua mão passou do fundo do saco.'),
  wood: x('Your fingers touch a sheet of wood. It gives.', 'Os seus dedos encostam numa tábua. Ela cede.'),
  room: x('You are in a small plywood room, open on one side. The open side is a wall of potatoes.', 'Você está numa salinha de compensado, aberta de um lado. O lado aberto é uma parede de batata.'),
  moved: x('Passed back. You can step forward.', 'Foi para trás. Dá para avançar um passo.'),
  floor: x('Under the potatoes there is a concrete floor.', 'Embaixo das batatas tem um piso de concreto.'),
  sill: x('A concrete wall, with a hole in it one step up.', 'Uma parede de concreto, com um furo um degrau acima.'),
  dirt: x('Beyond the wall the ground is earth and dead grass. It is outdoors, and full of potatoes.', 'Depois da parede o chão é de terra e capim seco. É o lado de fora, cheio de batata.'),
  tree: x('A dead tree, still rooted. You sit down against it and the lamp dims.', 'Uma árvore morta, ainda com raiz. Você se encosta nela e a lanterna enfraquece.'),
  bud: x('A potato is swelling into your space.', 'Uma batata está inchando para dentro do seu vão.'),
  budded: x('It split in two. The hollow is one armful smaller.', 'Ela virou duas. O vão perdeu um braçado.'),
  bike: x('A bent bicycle, lying in a hollow of its own.', 'Uma bicicleta torta, caída num vão só dela.'),
  old: x('This is the hollow you left last time. The potatoes have had part of it back.', 'É o vão que você deixou da outra vez. As batatas já tomaram uma parte.'),
  shut: x('The way in is gone: it is all potato behind you. The radio crackles.', 'O caminho de volta sumiu: atrás de você é tudo batata. O rádio chia.'),
  knocked: x('Knock ', 'Batida '),
  answer: x('Three knocks answer, from above and ahead.', 'Três batidas respondem, de cima e da frente.'),
  higher: x('You climb onto what you put behind you. The knocking is closer.', 'Você sobe no que pôs para trás. As batidas estão mais perto.'),
  through: x('A spade comes through the potatoes, and light with it.', 'Uma pá atravessa as batatas, e a luz vem junto.'),
  weigh: x('Back in the storeroom. The crate weighs 1.4 kilos. The sack weighs 45.', 'De volta ao depósito. O caixote pesa 1,4 quilo. O saco pesa 45.'),
  concS: x('A dull knock on concrete', 'Batida seca no concreto'),
  // the way out
  form: x('Storeroom, way out', 'Depósito, saída'),
  took: x('Took out', 'Levou'),
  tookV: x('1 kilo of potatoes', '1 quilo de batata'),
  ask: x('Did you come across anything in there? Draw it.', 'Encontrou alguma coisa lá dentro? Desenhe.'),
  pad: x('Drawing space', 'Espaço para desenhar'),
  sketch: { wall: x('Sketch the wall', 'Riscar a parede'), tree: x('Sketch the tree', 'Riscar a árvore'), bike: x('Sketch the bicycle', 'Riscar a bicicleta'), spud: x('Sketch a potato', 'Riscar uma batata') },
  clean: x('Rub it out', 'Apagar'),
  hand: x('Hand it in', 'Entregar'),
  endH: x('The soup is on', 'A sopa está no fogo'),
  endP: x('The sack still weighs 45 kilos. The hollow you made closes by half every two hours or so.', 'O saco continua com 45 quilos. O vão que você abriu se fecha pela metade a cada duas horas, mais ou menos.'),
  endD: x(' Your drawing is up on the wall.', ' O seu desenho ficou na parede.'),
  smallH: x('One kilo, delivered', 'Um quilo, entregue'),
  smallP: x('The sack still weighs about 45 kilos. The kitchen has a permit for it.', 'O saco continua com uns 45 quilos. A cozinha tem licença para isso.'),
  milk: x('From the infirmary: before you go in', 'Da enfermaria: antes de entrar'),
}
