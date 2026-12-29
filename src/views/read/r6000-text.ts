// The words of SCP-6000 to read. `f` holds the numbers of the facts in folhas/6000.md that each piece tells, so nothing gets lost
// when a line is cut. A `say` is the tree, which only tells what passes near it; a `leaf` is what reached it in writing.
// The woman, the hissing voice and the Serpent keep three different names until fact 58b says two of them are the same.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Who = 't' | 'm' | 'y' | 's'
export const WHO: Record<Who, Text> = { t: x('Tilda', 'Tilda'), m: x('The serpent woman', 'A mulher serpente'), y: x('The young woman', 'A moça'), s: x('The hissing voice', 'A voz sibilante') }
/** A line of the page: plain text, somebody speaking (several paragraphs in a row are the same person), or the voice, large. */
export type Line = Text | [Who, ...Text[]] | { v: Text }
export type Art = 'floor' | 'milli' | 'fence' | 'bird' | 'green' | 'flash' | 'gone' | 'grey' | 'wave'
export type Piece =
  | { k: 'say'; f: string; t: Line[]; art?: Art; after?: true; big?: true }
  | { k: 'leaf'; f: string; top: Text; t: Line[]; map?: true }
  | { k: 'row'; f: string }
  | { k: 'sky'; f: string; t: Line[] }

export const OPEN = x('My leaves fell on one side only. On the other, they grew back with letters.', 'Minhas folhas caíram de um lado só. Do outro, nasceram com letras.')
export const FIRST = x('I am a tree in the Amazon, in Brazil. The air tore open near here, and on the other side of the tear there was a library with no roof and not one book. Whatever stood close to it began to look like it.', 'Sou uma árvore da Amazônia, no Brasil. O ar rasgou aqui perto, e do outro lado do rasgo havia uma biblioteca sem teto e sem livro nenhum. O que ficava perto dela começava a ficar parecido com ela.')

export const STORY: Piece[] = [
  { k: 'say', f: '5 6 8 9', t: [
    x('It was just before noon: half a kilometre of brightness, open in the air. Whoever sent the warning added that it was really beautiful.', 'Foi pouco antes do meio-dia: meio quilômetro de brilho, aberto no ar. Quem mandou o alerta acrescentou que era muito bonito.'),
    x('The tear grows with no steady pace, and the plants and animals around it change.', 'O rasgo cresce sem ritmo certo, e as plantas e os bichos em volta mudam.'),
  ] },
  { k: 'say', f: '16 17', t: [
    x('Three people came to look, and vanished in the forest. Those who went after them found a circle drawn on the ground. In the middle, a woman who was half serpent lay asleep. The beast that makes wind came down and took her.', 'Três pessoas vieram olhar e sumiram na mata. Quem foi atrás delas achou um círculo riscado no chão. No meio, dormia uma mulher metade serpente. O bicho que venta desceu e a levou.'),
  ] },
  { k: 'leaf', f: '5 7 10 11 12 13 14 15', top: x('This leaf grew today. It tells where the tear leads.', 'Esta folha nasceu hoje. Conta aonde o rasgo vai dar.'), t: [
    x('The Wanderer’s Library is outside the world, and is said to hold everything that is known. You get in through Ways: anything that looks like a door. The Foundation has known about it since 1955 and had never seen a Way this big.', 'A Biblioteca do Viajante fica fora do mundo, e dizem que guarda tudo o que se sabe. Entra-se pelos Caminhos: qualquer coisa que pareça uma porta. A Fundação a conhece desde 1955 e nunca tinha visto um Caminho deste tamanho.'),
    x('Librarians look after it. Whoever breaks the rules becomes one, to pay off the debt. A group meets there, the Serpent’s Hand. The Foundation was barred, because it hides what is strange.', 'Bibliotecários cuidam dela. Quem quebra as regras vira um deles, para pagar a dívida. Lá se reúne um grupo, a Mão da Serpente. A Fundação era proibida de entrar, porque esconde o que é estranho.'),
    x('Tilda Moose, who runs a Foundation base, Site-19, used to be a reader there. She once got in through a picture of a door. Looking up, you could see constellations on a false ceiling. All that ended when she joined the Foundation.', 'Tilda Moose, que dirige uma base da Fundação, o Site-19, já foi leitora de lá. Uma vez entrou pelo desenho de uma porta. Olhando para cima, viam-se constelações num teto falso. Tudo isso acabou quando ela foi para a Fundação.'),
  ] },
  { k: 'say', f: '18 19 20', t: [
    x('Four people come: Adam MacMillan, Nayra Flores, Esteban Bardem and the Tilda of the leaf. The air shines like oil on water. Trunks are turning into shelves, with no books. Where a huge piece of forest was, there is now a wing of the Library.', 'Chegam quatro pessoas: Adam MacMillan, Nayra Flores, Esteban Bardem e a Tilda da folha. O ar brilha como óleo na água. Os troncos vão virando estantes, sem livros. Onde havia um pedaço enorme de mata, agora há uma ala da Biblioteca.'),
  ] },
  { k: 'say', f: '22', big: true, art: 'floor', after: true, t: [x('Adam’s boot hits wood. Under the soil of the forest there is a floor.', 'A bota de Adam bate em madeira. Debaixo da terra da floresta há assoalho.')] },
  { k: 'say', f: '21 23', t: [
    x('Tilda stays outside, so as not to anger the Library. The other three go in. There is no ceiling, only dark, and the shelves have no varnish. The Library is unfinished.', 'Tilda fica do lado de fora, para não irritar a Biblioteca. Os outros três entram. Não há teto, só escuro, e as estantes estão sem verniz. A Biblioteca está inacabada.'),
  ] },
  { k: 'say', f: '24 25', art: 'milli', t: [
    x('A huge red millipede goes by between two shelves. It is an archivist. Adam calls to it, and a woman’s voice hisses:', 'Uma centopeia vermelha, enorme, passa entre duas estantes. É uma arquivista. Adam chama, e uma voz de mulher sibila:'),
    { v: x('I see what you came to do. Leave.', 'Vejo o que vieram fazer. Vão embora.') },
  ] },
  { k: 'say', f: '26 27 27b', t: [
    x('Librarians climb down, in the uniform of the three who had vanished. They work in there now. One brings Esteban down. Nayra goes back for him. Only Adam gets out, and the beast that makes wind takes him and Tilda.', 'Descem bibliotecários, com o uniforme dos três que tinham sumido. Agora eles trabalham lá dentro. Um derruba Esteban. Nayra volta por ele. Só Adam sai, e o bicho que venta leva Adam e Tilda.'),
  ] },
  { k: 'say', f: '4 28', art: 'fence', t: [
    x('Then comes the fence. The Foundation wants the tear hidden by any means. It will fence it off, study it and arrest the Serpent’s Hand. I hear them say the name of the plan: Project FUSILLADE, many shots at once.', 'Depois vem a cerca. A Fundação quer o rasgo escondido de qualquer jeito. Vai cercar, estudar e prender a Mão da Serpente. Ouço o nome do plano: Projeto FUSILLADE, muitos tiros de uma vez.'),
  ] },
  { k: 'leaf', f: '30 31 32 33 34', top: x('This one is about the woman who was asleep.', 'Esta conta da mulher que dormia.'), t: [
    x('She woke up, attacked and was held back. Tilda went to talk to her in her cell.', 'Ela acordou, atacou e foi contida. Tilda foi conversar com ela na cela.'),
    ['m', x('Jailor.', 'Carcereira.')],
    x('It is what the Serpent’s Hand calls people from the Foundation. She only remembered a dream: an apple tree, and a voice whispering stories in her ear. She saw her own body in a mirror and had not known. The voice had said it would make her look like itself.', 'É como a Mão da Serpente chama quem é da Fundação. Ela só se lembrava de um sonho: uma macieira, e uma voz contando histórias no ouvido dela. Viu o próprio corpo num espelho, e não sabia. A voz tinha dito que a faria parecida com ela.'),
    ['m', x('A trade. A story for a story.', 'Uma troca. Uma história por outra.')],
    ['t', x('Some fifteen years ago I got into the Five Archives, where the Library keeps what is forbidden even there. I took books and maps, and brought them to the Foundation.', 'Faz uns quinze anos, entrei nos Cinco Arquivos, onde a Biblioteca guarda o que é proibido até lá. Peguei livros e mapas e levei para a Fundação.')],
    ['m', x('You betrayed the Library.', 'Você traiu a Biblioteca.')],
    ['t', x('Yes.', 'Traí.')],
  ] },
  { k: 'leaf', f: '36 37 37b', top: x('On the next leaf, her side of the trade.', 'Na folha seguinte, a parte dela na troca.'), t: [
    ['m', x('A little girl could light fire with her hands. She ran away, met people like her and, through a door, the Library. She read everything. One thing bothered her: every story ended. What happened after?', 'Uma menina acendia fogo com as mãos. Fugiu, achou gente como ela e, por uma porta, a Biblioteca. Leu tudo. Uma coisa a incomodava: toda história acabava. O que vinha depois?'),
      x('Look for the Serpent’s Hand. They helped the girl. Maybe they can help you.', 'Procure a Mão da Serpente. Eles ajudaram a menina. Talvez ajudem você.')],
  ] },
  { k: 'leaf', f: '38 39', top: x('In this one, the Foundation goes after them.', 'Nesta, a Fundação vai atrás deles.'), t: [
    x('It raided fifty-seven hideouts at once, and there was no one in any of them. Thirty had open Ways, all leading to the same part of the Library as the tear. Tilda wrote to the Foundation’s council:', 'Invadiu cinquenta e sete esconderijos ao mesmo tempo, todos já vazios. Trinta tinham Caminhos abertos, que davam na mesma parte da Biblioteca que o rasgo. Tilda escreveu ao conselho da Fundação:'),
    ['t', x('I don’t see a happy ending for this story.', 'Não vejo um final feliz para esta história.')],
  ] },
  { k: 'say', f: '40', art: 'bird', t: [
    x('A small leaf tells it: at the base, Tilda and Adam meet with Kurtz and Vasquez, who plan how to contain us. They work out what I already felt in my bark: the tear turns everything into library. Leaves with letters. Jaguars with extra legs. Birds with writing on their wings.', 'Uma folha miúda conta: na base, Tilda e Adam se reúnem com Kurtz e Vasquez, que planejam como nos conter. Eles entendem o que eu já sentia na casca: o rasgo transforma tudo em biblioteca. Folhas com letras. Onças com patas a mais. Aves com texto nas asas.'),
  ] },
  { k: 'say', f: '41 42 43', t: [
    x('They set us on fire. I burned all afternoon. By night I was whole again.', 'Puseram fogo em nós. Queimei a tarde toda. À noite estava inteira.'),
    x('The bombs go through the tear and do not explode. It goes on growing.', 'As bombas passam pelo rasgo e não estouram. Ele continua crescendo.'),
  ] },
  { k: 'leaf', f: '44 45 46 47 47b', top: x('By this leaf, the serpent woman remembers more.', 'Nesta folha, a mulher serpente já se lembra de mais coisas.'), t: [
    ['m', x('The Serpent’s Hand began as a cult of the Serpent, who sang the Library into being and went to sleep beneath it. In that circle, in the forest, I spoke to her.', 'A Mão da Serpente nasceu como um culto à Serpente, que cantou a Biblioteca até ela existir e foi dormir debaixo dela. Naquele círculo, na mata, eu falei com ela.')],
    ['t', x('Does any story tell how to stop the Library?', 'Alguma história ensina a parar a Biblioteca?')],
    ['m', x('No. Endings don’t change, and they don’t matter. Your story seemed to end when you betrayed the Library. You only moved to another one. The girl solved her problem like that: she went on to the next story.', 'Não. Os finais não mudam, e não importam. A sua história parecia acabar quando você traiu a Biblioteca. Você só passou para outra. A menina resolveu o problema dela assim: ia para a história seguinte.'),
      x('When the world ends, in the stories, the Foundation has the Bookburners by its side. A fusillade against a wall of trees.', 'Quando o mundo acaba, nas histórias, a Fundação tem os Queimadores de Livros ao lado. Uma fusillade contra um muro de árvores.')],
    ['t', x('How do you know that name?', 'Como você sabe esse nome?')],
    x('FUSILLADE was secret. She had not been told. Bookburners are the Global Occult Coalition, a rival of the Foundation.', 'FUSILLADE era segredo. Não tinham contado a ela. Queimadores de Livros são a Coalizão Oculta Global, rival da Fundação.'),
  ] },
  { k: 'say', f: '48 49', t: [
    x('The Foundation calls on its rival, which sends four soldiers. By now we trees are full of books. They open some: leather outside, blank pages inside.', 'A Fundação chama a rival, que manda quatro soldados. A esta altura, nós, as árvores, estamos cheias de livros. Eles abrem alguns: couro por fora, páginas em branco por dentro.'),
  ] },
  { k: 'row', f: '49' },
  { k: 'say', f: '50 51 51b 52', art: 'green', t: [
    x('Beyond the tear, the shelves are still empty. There is a single book, thin and green, with the title IN PROGRESS. One soldier goes to take it, and the hissing voice says no.', 'Do outro lado do rasgo, as estantes continuam vazias. Há um livro só, fino e verde, com o título EM ANDAMENTO. Um soldado vai pegá-lo, e a voz sibilante diz que não.'),
    { v: x('Why are you here?', 'Por que estão aqui?') },
    x('Adam and Tilda are listening from the base. This one seems to be for them:', 'Adam e Tilda escutam da base. Esta parece ser para eles:'),
    { v: x('You survived for a reason. Both of you.', 'Vocês sobreviveram por um motivo. Os dois.') },
    x('The signal is lost. I did not see the soldiers come out. Within two hours, the tear had grown a great deal.', 'O sinal se perde. Não vi os soldados saírem. Em duas horas, o rasgo cresceu muito.'),
  ] },
  { k: 'leaf', f: '53', map: true, top: x('The veins of this leaf make a map. The marked spot is here.', 'As nervuras desta folha formam um mapa. O ponto marcado é aqui.'), t: [
    x('Radios all over the world pick up the voice, repeating the place of the tear and one sentence:', 'Rádios do mundo todo pegam a voz, repetindo o lugar do rasgo e uma frase:'),
    { v: x('The garden is the Serpent’s place.', 'O jardim é o lugar da Serpente.') },
  ] },
  { k: 'say', f: '54 55', t: [
    x('The internet finds out, and people try to get here on foot. The more people know, the faster the tear grows.', 'A internet descobre, e há quem tente chegar aqui a pé. Quanto mais gente sabe, mais depressa o rasgo cresce.'),
  ] },
  { k: 'say', f: '56', art: 'flash', t: [
    x('A burst of light, and Adam is among the trees, alone. He walks past me and goes in. This time he came because he wanted to.', 'Um clarão, e Adam está entre as árvores, sozinho. Passa por mim e entra. Desta vez, veio porque quis.'),
  ] },
  { k: 'leaf', f: '56 57', top: x('In his room he left a circle drawn on the floor and a letter for Tilda.', 'No quarto dele ficaram um círculo riscado no chão e uma carta para Tilda.'), t: [
    x('Sorry, Tilly.', 'Desculpe, Tilly.'),
    x('The librarians only attack people who try to stop this. I won’t try. I want to sit there and see the false stars again.', 'Os bibliotecários só atacam quem tenta impedir. Eu não vou tentar. Quero me sentar lá e ver de novo as estrelas falsas.'),
    x('I think this is my happy ending.', 'Acho que este é o meu final feliz.'),
    x('Adam', 'Adam'),
  ] },
  { k: 'leaf', f: '58 58b 59 60 60b 61', top: x('In this one, Tilda is angry.', 'Nesta, Tilda está com raiva.'), t: [
    ['t', x('You knew how it would end. You sent four men to their deaths.', 'Você sabia como ia acabar. Mandou quatro homens para a morte.')],
    ['m', x('No one has died, Jailor. Weren’t you listening to the Serpent?', 'Ninguém morreu, Carcereira. Você não estava ouvindo a Serpente?')],
    x('The hissing voice was the Serpent herself.', 'A voz sibilante era a própria Serpente.'),
    ['t', x('Then tell me the ending.', 'Então me conte o final.')],
    ['m', x('You don’t choose the ending, only how you take it. I learned that as a little girl.', 'O final você não escolhe, só como vai recebê-lo. Aprendi isso quando era menina.')],
    ['t', x('So the girl was you.', 'Então a menina era você.')],
    ['m', x('Yes. I have just remembered. This story ends with two people in a room, talking. Then they vanish into thin air.', 'Era. Acabei de me lembrar. Esta história termina com duas pessoas numa sala, conversando. Depois elas somem no ar.'), x('And it is written on your face: you want to see the Library again.', 'E está escrito na sua cara: você quer ver a Biblioteca de novo.')],
    ['t', x('Like hell I do.', 'Quero nada!')],
  ] },
  { k: 'say', f: '63', art: 'gone', t: [
    x('They could not contain it.', 'Não deu para conter.'),
    x('I have learned the name of the beast that makes wind: helicopter. Now they only fly away. What is left of the Foundation is leaving the planet.', 'Já sei o nome do bicho que venta: helicóptero. Agora eles só vão embora. Quem sobrou da Fundação está saindo do planeta.'),
  ] },
  { k: 'say', f: '64', big: true, t: [
    x('I can feel other trees, in forests where no root of mine ever reached. They all have shelves. We are more than half of the Earth. In about two weeks, we will be all of it.', 'Sinto outras árvores, de matas onde nunca chegou raiz minha. Todas têm prateleiras. Já somos mais da metade da Terra. Em umas duas semanas, seremos ela inteira.'),
  ] },
  { k: 'row', f: '' },
  { k: 'leaf', f: '35 51', top: x('Two old leaves, which had grown folded, opened today.', 'Hoje se abriram duas folhas antigas, que tinham nascido dobradas.'), t: [
    ['m', x('The Library is not infinite. It grows. It takes in stories that have ended, and they become shelves for others.', 'A Biblioteca não é infinita. Ela cresce. Recolhe histórias que acabaram, e elas viram estantes de outras.')],
    ['s', x('The Library takes in finished worlds too. You are welcome here.', 'A Biblioteca recolhe também mundos terminados. Vocês são bem-vindos aqui.')],
  ] },
  { k: 'leaf', f: '65 66 67 68 69 70 71', top: x('Tilda did not get on any helicopter. She stayed for one last talk.', 'Tilda não subiu em nenhum helicóptero. Ficou para uma última conversa.'), t: [
    ['t', x('The world is being eaten alive.', 'O mundo está sendo comido vivo.')],
    x('The serpent woman lights a flame at the tip of her finger.', 'A mulher serpente acende uma chama na ponta do dedo.'),
    ['m', x('One day the sun will burn out too. Knowing there is an end doesn’t ruin the story for us.', 'Um dia o sol também vai apagar. Saber que há um fim não estraga a história para nós.'),
      x('And there are always more stories. The Library is all the worlds: every world a story, every story a world. Now unlock these handcuffs.', 'E sempre há mais histórias. A Biblioteca é todos os mundos: cada mundo, uma história, e cada história, um mundo. Agora abra estas algemas.')],
    ['t', x('So it was all for nothing? What I did, what Adam did?', 'Então foi tudo à toa? O que eu fiz, o que Adam fez?')],
    ['m', x('It made a new story where there was nothing. Yours will be remembered forever.', 'Fez uma história nova onde não havia nada. A sua vai ser lembrada para sempre.')],
    ['t', x('And what if I don’t want new stories? You think people will read about us?', 'E se eu não quiser histórias novas? Será que vão ler sobre nós?')],
  ] },
  { k: 'say', f: '72', t: [x('The two of them vanish from the sensors. Seconds later, the building is Library too.', 'As duas somem dos sensores. Segundos depois, o prédio também é Biblioteca.')] },
  { k: 'sky', f: '14 73', t: [x('Above my branches there was a sky with sun. Now it is black, and it has constellations.', 'Acima dos meus galhos havia um céu com sol. Agora ele é preto e tem constelações.')] },
  { k: 'say', f: '73 74', t: [
    x('Tilda looks up. The cell is gone. She is among enormous shelves, every one full, and there are people reading. One of those shelves is me.', 'Tilda ergue os olhos. A cela não existe mais. Ela está entre estantes enormes, todas cheias, e há gente lendo. Uma dessas estantes sou eu.'),
    x('Where the serpent woman was, there is a young woman with a snake tattooed on her face.', 'No lugar da mulher serpente há uma moça, com uma serpente tatuada no rosto.'),
    ['y', x('Welcome home, Jailor.', 'Bem-vinda de volta, Carcereira.')],
  ] },
  { k: 'say', f: '75 76', t: [
    x('Some readers push back their hoods. Adam is there. So are Vasquez, Kurtz, Esteban and Nayra. Tilda hears that the end is not death. It was only the end of that story.', 'Alguns leitores tiram o capuz. Adam está ali. Vasquez, Kurtz, Esteban e Nayra também. Tilda ouve que o fim não é a morte. Era só o fim daquela história.'),
    ['t', x('Will there be others? With the Foundation? With me?', 'Vai haver outras? Com a Fundação? Comigo?')],
    ['y', x('There already are.', 'Já existem.')],
  ] },
  { k: 'say', f: '77', art: 'grey', t: [
    x('The young woman takes from me a book with a soft, grey cover. On it is written SCP-6000.', 'A moça tira de mim um livro de capa cinza e macia. Nela está escrito SCP-6000.'),
    ['y', x('Start reading.', 'Comece a ler.')],
  ] },
  { k: 'say', f: '78 79', art: 'wave', after: true, t: [
    x('Far off, the millipede from the first day waves a pincer at Tilda.', 'De longe, a centopeia do primeiro dia acena com a pinça para Tilda.'),
    ['t', x('I think this is it.', 'Acho que é este.')],
    ['y', x('This is what?', 'Este o quê?')],
    ['t', x('My happy ending.', 'O meu final feliz.')],
  ] },
]

/** After the end, in the credit: the two facts that change how all of it is read. */
export const NOTE = [
  x('The two papers behind this story turned up on their own in the Foundation’s archive, in June 2022, in a slot that should have been empty. They carry dates in 2030.', 'Os dois papéis desta história apareceram sozinhos no arquivo da Fundação, em junho de 2022, num espaço que devia estar vazio. Trazem datas de 2030.'),
  x('None of it happened in the ordinary world, and at that spot on the map there is nothing of note. The notice is signed by Maria Jones, who runs the archive.', 'Nada disso aconteceu no mundo comum, e naquele ponto do mapa não há nada de especial. Quem assina o aviso é Maria Jones, que dirige o arquivo.'),
]
