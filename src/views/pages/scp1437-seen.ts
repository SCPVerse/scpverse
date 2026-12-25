// SCP-1437: what each place on a thing looks like, in the same order as its spots, for whoever listens to the page.
// Only what the eye would find there. That something is odd is for the visitor to notice.
import type { Text } from '../../ui/scp-page'
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const SEEN: Record<string, Text[]> = {
  coin: [x('a man in profile, under the word Liberty', 'um homem de perfil, embaixo da palavra Liberty'), x('1998', '1998'), x('three dollars', 'três dólares'), x('one head, two open wings', 'uma cabeça, duas asas abertas')],
  map: [x('People’s Republic of New Waters, in Spanish, across the whole continent', 'República Popular de Águas Novas, em espanhol, por cima do continente inteiro'), x('Pacific', 'Pacífico'), x('Atlantic', 'Atlântico'), x('1 to 20 million', '1 para 20 milhões')],
  coral: [x('red branches of coral, as tall as towers', 'galhos vermelhos de coral, da altura de torres'), x('something with wings, larger than a building', 'uma coisa com asas, maior que um prédio'), x('calm, blue-green', 'calma, verde-azulada'), x('New York, summer', 'Nova York, verão'), x('the rent is still too high', 'o aluguel continua caro')],
  painting: [x('blue', 'azul'), x('yellow, with no clouds', 'amarelo, sem nuvens'), x('small, with a roof', 'pequena, com telhado'), x('three, white, grazing', 'três, brancas, pastando'), x('Scotland, from nature', 'Escócia, do natural')],
  ball: [x('five straight sides and five corners', 'cinco lados retos e cinco pontas'), x('FIFA', 'FIFA'), x('a small round hole', 'um furinho redondo'), x('five corners here too', 'também com cinco pontas')],
  watch: [x('numbers from 1 to 10', 'números de 1 a 10'), x('brown leather', 'couro marrom'), x('to Dad, so you arrive on time', 'para o pai, para não chegar atrasado')],
  postcard: [x('a night sky with two moons', 'um céu de noite com duas luas'), x('leaning over the sand', 'inclinado sobre a areia'), x('greetings from the coast', 'lembranças do litoral'), x('the sea is lovely and the hotel is not', 'o mar está uma delícia e o hotel não')],
  fingers: [x('fingers longer than the faces', 'dedos mais compridos que os rostos'), x('four people in a row, in white coats, almost smiling', 'quatro pessoas em fila, de jaleco, quase sorrindo'), x('research team, Christmas', 'equipe de pesquisa, Natal')],
  news: [x('yellow sky all day, light hail of frogs by evening', 'céu amarelo o dia todo, rãs fracas à tardinha'), x('mayor promises, again, to fix the bridge', 'prefeito promete, de novo, a ponte'), x('green bicycle, little used', 'bicicleta verde, pouco uso')],
  calendar: [x('Mon, Tue, Wed, Thu, Fri, Sat, Sun, Non', 'seg, ter, qua, qui, sex, sáb, dom, non'), x('red numbers, under Non', 'números em vermelho, embaixo de non'), x('the 19th', 'dia 19'), x('May, 31 days', 'maio, 31 dias'), x('milk, batteries, call mother', 'leite, pilha, ligar para a mãe')],
  gold: [x('please send rain', 'por favor, mandem chuva'), x('round, thick, golden', 'redondo, grosso, dourado'), x('nothing written', 'nada escrito')],
  cube: [x('SCP Corp. Cube. Purpose: unknown. Do not turn', 'SCP Corp. Cubo. Utilidade: nenhuma. Não girar'), x('lot 7, no bids', 'lote 7, sem lances'), x('six colours, all mixed up', 'seis cores, todas misturadas'), x('mixed up on this side too', 'deste lado também está misturado')],
  wine: [x('safe for humans, do not give to your superiors', 'próprio para humanos, não servir à chefia'), x('red wine, 2009', 'tinto, 2009'), x('whole', 'inteiro')],
  auction: [x('a statue, and two people to look at it', 'uma estátua, e junto duas pessoas para olhar'), x('eternal toaster', 'torradeira eterna'), x('SCP Corporation, spring auction', 'SCP Corporation, leilão de primavera'), x('secure, contain, sell', 'proteger, conter, vender'), x('card or gold', 'cartão ou ouro')],
  leaflet: [x('families, four for the price of three', 'família, quatro pagam três'), x('see the hole!', 'visite o buraco!'), x('dark, with a fence and two people beside it', 'escuro, com uma cerca e duas pessoas ao lado'), x('a street map, from the bus station', 'um mapa de ruas, a partir da rodoviária')],
  mug: [x('small, on the left', 'pequeno, do lado esquerdo'), x('night shift, do not wash', 'plantão, não lavar'), x('thin, in the middle, running down', 'fina, no meio, de cima para baixo')],
  stapler: [x('table 1437', 'mesa 1437'), x('number 0092', 'número 0092'), x('red and rounded', 'vermelha e arredondada')],
  badge: [x('level 6', 'nível 6'), x('three arrows, pointing in', 'três setas, apontando para dentro'), x('somebody with short hair, not smiling', 'alguém de cabelo curto, sem sorrir'), x('if found, do not wear it', 'se achar, não use')],
  patch: [x('pointing out', 'apontando para fora'), x('wash cold', 'lavar a frio')],
  menu: [x('lizard. It ran out and grew back', 'lagarto. Acabou e já cresceu'), x('talk to the lizard', 'fale com o lagarto'), x('soup, and soup again', 'sopa, e sopa de novo'), x('fish', 'peixe')],
  scroll: [x('degree of heresy: slight, serious or unforgivable. Unforgivable is ticked', 'grau de heresia: leve, grave ou imperdoável. Está marcado imperdoável'), x('bless again in two years, bring your own water', 'benzer a cada dois anos, levar a própria água'), x('1437', '1437'), x('red wax, with a cross', 'cera vermelha, com uma cruz')],
  masters: [x('delivered to Our Masters Above', 'entregue a Nossos Mestres Lá de Cima'), x('sent Above', 'vai para Lá de Cima'), x('one diamond, in good state', 'um diamante, em bom estado'), x('please send more', 'mandem mais')],
  vacancy: [x('the last one dropped something in', 'quem estava antes jogou uma coisa lá dentro'), x('night cataloguer', 'catalogação noturna'), x('the hole', 'o buraco'), x('urgent', 'urgente')],
  postit: [x('do not catch the next one, in the same handwriting as these labels', 'não pegue o próximo, com a mesma letra destas etiquetas'), x('you will', 'você vai pegar'), x('nothing written', 'nada escrito')],
}
