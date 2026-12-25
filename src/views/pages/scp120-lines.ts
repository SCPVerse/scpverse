// SCP-120: every word of the page, in both languages. The keys are the voice keys (pesquisa/falas/120.json).
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** The eleven places in the order of the file, by what the pool looks like. */
export type Col = 'blue' | 'white' | 'black' | 'yellow' | 'brown' | 'grey'
export const RING: Col[] = ['blue', 'white', 'black', 'white', 'black', 'yellow', 'brown', 'black', 'grey', 'black', 'black']

export type Item = 'mail' | 'radio' | 'coats' | 'air' | 'tools' | 'water'
export const ITEMS: { k: Item; kg: number; n: Text }[] = [
  { k: 'mail', kg: 3, n: x('Mail', 'Cartas') },
  { k: 'radio', kg: 7, n: x('Radio', 'Rádio') },
  { k: 'coats', kg: 9, n: x('Coats', 'Casacos') },
  { k: 'air', kg: 11, n: x('Air', 'Ar') },
  { k: 'tools', kg: 14, n: x('Tools', 'Ferramentas') },
  { k: 'water', kg: 18, n: x('Water', 'Água') },
]
/** Overalls and boots. They count. */
export const CLOTHES = 5
export const LIMIT = 37.8

/** The places somebody comes back from. The number is the one painted on the floor. */
export type Place = 1 | 2 | 4 | 6 | 7 | 9
export const NEEDS: Record<Place, Item[]> = { 1: ['radio', 'mail'], 2: ['tools', 'mail'], 4: ['air', 'coats'], 6: ['water', 'tools'], 7: ['water', 'radio'], 9: ['air', 'mail'] }
export const ASK: Record<Place, Text> = {
  1: x('1. The ship asks for radio and mail', '1. O navio pede rádio e cartas'),
  2: x('2. Greenland asks for tools and mail', '2. A Groenlândia pede ferramentas e cartas'),
  4: x('4. The Himalayas are short of air and coats', '4. No Himalaia faltam ar e casacos'),
  6: x('6. The Sahara asks for water and tools', '6. O Saara pede água e ferramentas'),
  7: x('7. The Gobi asks for water and radio', '7. O Gobi pede água e rádio'),
  9: x('9. The Moon asks for air and mail', '9. A Lua pede ar e cartas'),
}

export const WHO = {
  cap: x('Captain', 'Capitã'),
  mate: x('First mate', 'Imediato'),
  mech: x('Mechanic', 'Mecânica'),
  guard: x('Guard at the outpost', 'Guarda do posto'),
  watch: x('Lookout', 'Vigia'),
  lunar: x('Moon crew', 'Equipe da Lua'),
  orange: x('Woman in orange', 'Mulher de laranja'),
} satisfies Record<string, Text>
export type Who = keyof typeof WHO

export const SAY = {
  p1: x('Blue is the ship. Fill the backpack and step in with both feet. Your clothes count in the weight.', 'Azul é o navio. Encha a mochila e pise com os dois pés. A roupa conta no peso.'),
  p2: x('The pool is white now. Two of the places are white, so trust the pin on the floor.', 'Agora a piscina está branca. Dois lugares são brancos, então confie no pino do chão.'),
  p4: x('White again. It was black in between, and a person had to go through that one.', 'Branca de novo. No meio ela ficou preta, e uma pessoa teve de passar.'),
  p6: x('Yellow. There was another black before it. Yes, another person.', 'Amarela. Antes veio outro preto. Sim, outra pessoa.'),
  p7: x('Brown, the Gobi. Always one at a time. With two people on it, it won’t open.', 'Marrom, o Gobi. Sempre uma pessoa por vez. Com duas em cima, ela não abre.'),
  p8: x('Black. This one isn’t yours. Take a step back.', 'Preta. Essa não é sua. Dê um passo para trás.'),
  p9: x('Grey. That’s the Moon. Your turn.', 'Cinza. É a Lua. Sua vez.'),
  over: x('Too heavy. For you the pool is just a floor now. Take something out of the backpack.', 'Peso demais. Para você a piscina virou chão. Tire alguma coisa da mochila.'),
  one: x('Feel it give? Now the other foot.', 'Sentiu ceder? Agora o outro pé.'),
  hint: x('Touch what you want to carry. Then move a boot over the edge, into the light.', 'Toque no que quer levar. Depois passe uma bota pela borda, para dentro da luz.'),
  o0: x('I’m going. I was only finishing my coffee.', 'Já vou. Só estava terminando o café.'),
  hint8: x('She is waiting for you to step back. Or to do something else.', 'Ela está esperando você dar um passo para trás. Ou fazer outra coisa.'),
  two: x('Two on it. It shut. When you leave, take your feet out together, or one of you falls.', 'Duas pessoas em cima. Fechou. Na hora de sair, tirem o pé juntas, senão uma cai.'),
  a1: x('Mind the roll! A dry radio at last. The old one went out in the rain with me.', 'Cuidado com o balanço! Enfim um rádio seco. O velho saiu na chuva comigo.'),
  m1: x('Mind the roll! We’re still missing part of the order. I’ll put it on the next list.', 'Cuidado com o balanço! Ainda falta coisa do pedido. Ponho na próxima lista.'),
  a2: x('With these tools the generator runs tonight. If you can call this night.', 'Com essas ferramentas o gerador volta hoje à noite. Se é que isto é noite.'),
  m2: x('That isn’t the whole order. The generator can wait another week. We’ll wear gloves in bed.', 'O pedido não veio inteiro. O gerador espera mais uma semana. A gente dorme de luva.'),
  a4: x('Nobody lives up there. Leave the air and the coats in the tent for whoever needs them one day. Keep off the boards.', 'Aí em cima não mora ninguém. Deixe o ar e os casacos na barraca, para quem precisar um dia. Não pise nas tábuas.'),
  m4: x('Nobody lives up there. Leave what you have in the tent. It isn’t enough for a night. Keep off the boards.', 'Aí em cima não mora ninguém. Deixe na barraca o que levou. Não dá para uma noite. Não pise nas tábuas.'),
  a6: x('Water, and tools for the pump! Sit in the shade. We don’t work at noon.', 'Água, e ferramenta para a bomba! Sente na sombra. Ao meio-dia a gente não trabalha.'),
  m6: x('Sit in the shade. Without the whole order the pump stays broken, and I stay on buckets.', 'Sente na sombra. Sem o pedido inteiro a bomba segue quebrada, e eu sigo no balde.'),
  a7: x('Now I can call if that gets close. Yesterday I could see seven stakes. Today, five.', 'Agora dá para chamar se aquilo chegar perto. Ontem eu via sete estacas. Hoje, cinco.'),
  m7: x('That is growing. Yesterday I could see seven stakes. Today, five. Bring the whole order next time.', 'Aquilo está crescendo. Ontem eu via sete estacas. Hoje, cinco. Na próxima, traga o pedido inteiro.'),
  a9: x('Let go of it slowly, things take a while to fall here. The Earth is always in that corner of the window.', 'Solte devagar, aqui tudo demora a cair. A Terra fica sempre nesse canto da janela.'),
  m9: x('Something’s missing, but you came. The Earth is always in that corner of the window.', 'Faltou coisa, mas você veio. A Terra fica sempre nesse canto da janela.'),
  far: x('Number eight? It’s behind the Moon, on the far side. We never see it from here.', 'O número oito? Fica atrás da Lua, do outro lado. Daqui a gente nunca vê.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

export const AT: Record<Place, { who: Who; back: Text; name: Text }> = {
  1: { who: 'mate', back: x('Go back by helicopter', 'Voltar de helicóptero'), name: x('In the hold of a ship, in the Pacific', 'No porão de um navio, no Pacífico') },
  2: { who: 'mech', back: x('Go back by plane', 'Voltar de avião'), name: x('Greenland', 'Groenlândia') },
  4: { who: 'cap', back: x('Go down the mountain', 'Descer a montanha'), name: x('A mountain in the Himalayas', 'Uma montanha no Himalaia') },
  6: { who: 'guard', back: x('Go back by lorry', 'Voltar de caminhão'), name: x('The Sahara', 'O Saara') },
  7: { who: 'watch', back: x('Take the train', 'Pegar o trem'), name: x('The Gobi desert', 'O deserto de Gobi') },
  9: { who: 'lunar', back: x('Wait for the ship home', 'Esperar a nave de volta'), name: x('The Moon', 'A Lua') },
}

export const T = {
  h: x('The paddling pool that sends people away', 'A piscina de plástico que manda gente embora'),
  bootL: x('Left boot', 'Bota esquerda'),
  bootR: x('Right boot', 'Bota direita'),
  bag: x('Backpack: take out the last thing', 'Mochila: tirar a última coisa'),
  shelf: x('What you can carry', 'O que dá para levar'),
  dial: x('{n} kilos with your clothes. The line is at 37.8.', '{n} quilos com a roupa. O limite é 37,8.'),
  back: x('Take a step back', 'Dar um passo para trás'),
  fell: x('You fall through.', 'Você cai por ela.'),
  solid: x('The boot stops on something smooth.', 'A bota para numa coisa lisa.'),
  gone: x('She put the other foot in, and the pool turned grey.', 'Ela pôs o outro pé, e a piscina ficou cinza.'),
  endMoon: x('Black, number ten. Eleven is black too. Then comes the ship.', 'Preta, número dez. O onze também é preto. Depois vem o navio.'),
  cup: x('The cup the woman in orange left is still warm.', 'O copo da mulher de laranja ainda está morno.'),
  endTwo: x('The pool stopped at eight, on black. Tonight Command has no way out.', 'A piscina parou no oito, no preto. Esta noite o Comando não tem saída.'),
  coffee: x('The woman in orange asked for another coffee.', 'A mulher de laranja pediu outro café.'),
  againMoon: x('Come back when it is blue', 'Voltar quando estiver azul'),
  capIn: x('something soft and heavy', 'uma coisa macia e pesada'),
  capSolid: x('a boot on a smooth floor', 'uma bota num chão liso'),
} satisfies Record<string, Text>

export const HERE: Text[] = [
  x('Choose what to carry in the backpack, then step into the pool. Its colour and the pin on the floor say where you will come out.', 'Escolha o que levar na mochila e pise na piscina. A cor dela e o pino no chão dizem onde você vai sair.'),
  x('Touch things to pick them up or put them back, or drag them. Drag each boot over the edge, or just touch it. Above 37.8 kilos, clothes included, the pool won’t let you through.', 'Toque nas coisas para pegar ou devolver, ou arraste. Arraste cada bota por cima da borda, ou só toque nela. Acima de 37,8 quilos, contando a roupa, a piscina não deixa passar.'),
  x('With the keyboard: Tab goes from one thing to the next, and Enter picks it up or moves the boot.', 'No teclado: Tab vai de uma coisa à outra, e Enter pega a coisa ou move a bota.'),
]
export const ABOUT: Text[] = [
  x('A pink plastic paddling pool, two and a half metres across. No saw, drill, shell or laser has marked it. The light inside ripples to its own rhythm, whatever touches it.', 'Uma piscina rosa de plástico, com dois metros e meio de largura. Serra, broca, projétil e laser não deixaram marca. A luz de dentro ondula no próprio ritmo, seja o que for que encoste nela.'),
  x('It takes one awake human at a time, carrying less than 37.8 kilos, clothes included. Anyone else finds a smooth bottom under the light.', 'Ela leva um ser humano acordado por vez, carregando menos de 37,8 quilos, contando a roupa. Quem não cumpre isso encontra um fundo liso embaixo da luz.'),
  x('There are eleven destinations, always in the same order. Six have been made ready: a ship, Greenland, a mountain, two deserts and the Moon. The other five are points in space near the Earth and the Moon. They show as black, and there is no way back from them.', 'São onze destinos, sempre na mesma ordem. Seis foram preparados: um navio, a Groenlândia, uma montanha, dois desertos e a Lua. Os outros cinco são pontos no espaço, perto da Terra e da Lua. Aparecem em preto, e de lá não há volta.'),
]
export const CONTAIN: Text[] = [
  x('It is filmed and guarded in a building of its own beside a Command site, which would use it to get people out in an emergency. Whoever wants to use it fills in a form.', 'Fica filmada e vigiada num prédio só dela, ao lado de um Comando, que a usaria para tirar gente de lá numa emergência. Quem quer usar preenche um formulário.'),
  x('The team called Sigma-6, the “Puddlejumpers”, looks after the pool and the places on the other side. The pool only moves on to the next place when a person goes through, black ones included.', 'A equipe Sigma-6, os “Puddlejumpers”, cuida da piscina e dos lugares do outro lado. Ela só passa para o próximo lugar quando uma pessoa atravessa, e isso inclui os pretos.'),
]
export const OURS = x('The yellow boots, the Captain’s words, the orders, the numbers on the floor, the woman in orange and her coffee are SCPVerse creations, and so is what each place says. The file only mentions a helicopter at the ship and an airstrip in Greenland; the other ways back are ours. Falling as soon as the weight comes off and two people stepping out together are our reading of its rules.', 'As botas amarelas, as falas da Capitã, os pedidos, os números no chão, a mulher de laranja e o café dela são criação do SCPVerse, assim como o que se diz em cada lugar. A ficha só fala em helicóptero no navio e em pista de pouso na Groenlândia; as outras voltas são nossas. Cair assim que o peso diminui e as duas pessoas saírem juntas são a nossa leitura das regras dela.')
