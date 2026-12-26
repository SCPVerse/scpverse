// The case desk, second version: one short card per file that shows up in the round, whether it is the answer or just another silent cell.
// Every fact was read in the article on the SCP Wiki and is told in our own words. No card may look like the chosen one: same size, same tone.
// The lines arrive one by one, with the pieces, and the same card serves several cases: the first line describes, and the one that would settle it comes last.
import { x, type Card } from './pvcaso-types'

export const CARDS: Record<string, Card> = {
  '018': {
    id: '018',
    facts: [
      x('A red rubber ball from 1969, six centimetres across.', 'Uma bolinha de borracha vermelha, de 1969, com seis centímetros.'),
      x('The first time it got loose, it only came to rest days later, in a lake.', 'Da primeira vez que se soltou, só parou dias depois, dentro de um lago.'),
      x('Each time it bounces, it goes about twice as high as before. It has passed 100 km/h.', 'Cada vez que quica, sobe mais ou menos o dobro. Já passou de 100 km/h.'),
    ],
    keep: x('In a padded box, sunk in the centre of a tank of thick goo that takes its speed away.', 'Numa caixa acolchoada, no centro de um tanque de gosma grossa que tira a velocidade dela.'),
  },
  '023': {
    id: '023',
    facts: [
      x('A shaggy black dog, a metre and a half tall at the shoulder.', 'Um cão preto e peludo, com um metro e meio de altura no ombro.'),
      x('It wants to be where two corridors cross, and burns its way through walls to get there.', 'Quer ficar onde dois corredores se cruzam e atravessa paredes queimando tudo para chegar lá.'),
      x('If you meet its eyes, you or somebody in your family dies exactly one year later.', 'Quem cruza o olhar com ele morre em exatamente um ano, ou perde alguém da família.'),
    ],
    keep: x('At a walled-off crossing of two corridors, with rubber balls in its eye sockets and nothing that reflects nearby.', 'Num cruzamento de corredores murado, com bolas de borracha no lugar dos olhos e nada que reflita por perto.'),
  },
  '049': {
    id: '049',
    facts: [
      x('His black case holds things bigger than itself, and diaries that no codebreaker has managed to read.', 'A valise preta guarda coisas maiores do que ela, e diários que nenhum decifrador conseguiu ler.'),
      x('He speaks English and medieval French, and treats the staff as fellow men of science.', 'Fala inglês e francês medieval e trata a equipe como gente da ciência, igual a ele.'),
      x('He is 1.9 m tall. The mask and the clothes grew out of his body, and his bare touch kills.', 'Tem 1,90 m. A máscara e a roupa cresceram do corpo, e o toque dele mata.'),
    ],
    keep: x('In a locked room for people. To be moved he is sedated, strapped into a harness and watched by two armed guards. Lavender calms him.', 'Num quarto trancado. Para sair de lá, é sedado, preso num arnês e vigiado por dois guardas armados. Lavanda o acalma.'),
  },
  '066': {
    id: '066',
    facts: [
      x('A kilo of braided yarn and ribbon. It hardly leaves its place, but its strands whip about very fast.', 'Um quilo de lã e fita trançadas. Quase não sai do lugar, mas os fios chicoteiam depressa.'),
      x('It used to give small surprises: a cupcake, a song, once a kitten that seemed to have no claws.', 'Antes dava pequenas surpresas: um bolinho, uma música, uma vez um gatinho que parecia não ter unhas.'),
      x('Since a pair of scissors came near it, it says one name over and over, in a deep tone.', 'Desde que chegaram perto com uma tesoura, repete um nome só, sem parar, em tom grave.'),
    ],
    keep: x('In a very hard metal box, checked once a month by a robotic arm, in under three seconds.', 'Numa caixa de metal muito duro, conferida uma vez por mês por um braço robótico, em menos de três segundos.'),
  },
  '073': {
    id: '073',
    facts: [
      x('A polite man with arms and legs of metal, who remembers every page he has ever read.', 'Um homem educado, com braços e pernas de metal, que se lembra de cada página que já leu.'),
      x('He walks freely indoors and has his meals with the staff, but he only eats meat.', 'Anda à vontade pelo prédio e come junto com os funcionários, mas só carne.'),
      x('Wood, paper and anything else that came from a plant falls apart as soon as he touches it.', 'Madeira, papel e tudo o que veio de planta se desfaz assim que ele encosta.'),
    ],
    keep: x('In two rooms with nothing made from plants, never outdoors, and nobody may raise a hand against him.', 'Em dois cômodos sem nada que venha de planta, nunca ao ar livre, e é proibido usar violência contra ele.'),
  },
  '096': {
    id: '096',
    facts: [
      x('Very thin and nearly colourless, 2.38 m tall. Each arm is a metre and a half long.', 'Magro demais e quase sem cor, com 2,38 m de altura. Cada braço tem um metro e meio.'),
      x('Docile nearly all the time: it spends the day pacing beside the east wall of its cell.', 'É dócil quase o tempo todo: passa o dia andando junto da parede leste da cela.'),
      x('If you see its face, even on film or in a photo, it comes for you. A drawing does nothing.', 'Se você vir o rosto, mesmo em filme ou foto, ele corre até você. Desenho não provoca nada.'),
    ],
    keep: x('In a sealed steel cube with no cameras, where pressure sensors and laser detectors say whether it is home.', 'Num cubo de aço vedado e sem câmeras, onde sensores de pressão e detectores a laser dizem se ele está em casa.'),
  },
  '098': {
    id: '098',
    facts: [
      x('A pack of crabs up to 48 cm tall, with blades where the claws should be.', 'Um bando de caranguejos de até 48 cm de altura, com lâminas no lugar das pinças.'),
      x('They like sand, shallow pools and good places to hide.', 'Gostam de areia, poça rasa e lugar para se esconder.'),
      x('While they hunt, they copy the sounds of their prey, human speech included, to confuse it.', 'Enquanto caçam, imitam os sons da presa, até fala de gente, para confundir.'),
    ],
    keep: x('In a room with sand, pools and driftwood. Every one of them is counted before the weekly cleaning.', 'Numa sala com areia, poças e madeira. Todos são contados antes da limpeza da semana.'),
  },
  '106': {
    id: '106',
    facts: [
      x('He looks like a very old man. He can stay still for days, waiting, and sudden light makes him withdraw.', 'Parece um homem muito velho. Fica dias parado, esperando, e um clarão de repente faz ele se recolher.'),
      x('What he touches rusts, rots and cracks for six hours, and is left with a black slime on it.', 'O que ele toca enferruja, apodrece e racha por seis horas, e fica com uma gosma preta.'),
      x('He goes into one side of a solid thing and comes out of another. No wall holds him for long.', 'Entra por um lado de uma coisa maciça e sai por outro. Parede nenhuma segura ele por muito tempo.'),
    ],
    keep: x('In a lead-lined steel box inside forty more layers, held in the air, with everybody sixty metres away.', 'Numa caixa de aço forrada de chumbo, dentro de outras quarenta camadas, suspensa no ar, com todos a sessenta metros.'),
  },
  '131': {
    id: '131',
    facts: [
      x('They grow fond of whoever treats them well, and make a fuss when that person goes near danger.', 'Eles se apegam a quem os trata bem e fazem um escândalo quando a pessoa chega perto do perigo.'),
      x('They roll about very fast, have no brakes, and have got lost in the air vents.', 'Rolam muito depressa, não têm freio e já se perderam nos dutos de ar.'),
      x('A pair, thirty centimetres tall, one orange and one yellow. Each has one blue eye that never closes.', 'Uma dupla de trinta centímetros, um laranja e um amarelo. Cada um tem um olho azul que nunca fecha.'),
    ],
    keep: x('They roam as they like, but somebody notes down where they are every hour. It is best not to pet them.', 'Andam por onde querem, mas a cada hora se anota onde estão. O melhor é não fazer carinho.'),
  },
  '173': {
    id: '173',
    facts: [
      x('It was moved to Site-19 in 1993. Where it had come from is still not known.', 'Foi levada para o Site-19 em 1993. De onde tinha vindo, ainda não se sabe.'),
      x('It is made of concrete and steel rods. When it is alone in its cell, stone can be heard scraping.', 'É feita de concreto e vergalhão. Quando está sozinha na cela, dá para ouvir pedra raspando.'),
      x('It is extremely hostile, but it cannot move while somebody has it in sight.', 'É extremamente hostil, mas não consegue se mover enquanto está à vista de alguém.'),
    ],
    keep: x('Behind a locked door. Three people go in together, and two of them never take their eyes off it.', 'Atrás de uma porta trancada. Entram três pessoas juntas, e duas nunca tiram os olhos dela.'),
  },
  '208': {
    id: '208',
    facts: [
      x('A short, stout, very hairy man from Egypt, cheerful and proud of his jokes.', 'Um egípcio baixinho, forte e muito peludo, alegre e orgulhoso das próprias piadas.'),
      x('He helps in the medical wing, everybody likes him, and he cannot stand snakes.', 'Ajuda na ala médica, todos gostam dele, e ele não suporta cobra.'),
      x('Wounds close just because he is near. He needs no instrument for that.', 'As feridas se fecham só de ele estar perto. Não precisa de instrumento nenhum.'),
    ],
    keep: x('In a room decorated like old Egypt, with music. He may go nearly anywhere, as long as somebody keeps an eye on him.', 'Num quarto decorado como o Egito antigo, com música. Pode ir a quase todo lugar, desde que fiquem de olho nele.'),
  },
  '247': {
    id: '247',
    facts: [
      x('Everybody who looks at it sees a small kitten with orange and black stripes.', 'Todo mundo que olha vê um gatinho com listras pretas e laranja.'),
      x('It purrs when somebody comes near, and lets itself be stroked for a while.', 'Ronrona quando chega gente e deixa que façam carinho por um tempo.'),
      x('Its weight and its bite marks are those of an adult tigress, and it attacks whoever strokes it.', 'O peso e a marca da mordida são de uma tigresa adulta, e ela ataca quem fez carinho.'),
    ],
    keep: x('In a zoo-like enclosure, far from the staff. The cleaners only go in while it is being fed somewhere else.', 'Num recinto de zoológico, longe dos funcionários. A limpeza só entra enquanto ele come em outro lugar.'),
  },
  '303': {
    id: '303',
    facts: [
      x('It stands on the far side of a closed door and wheezes. It has never said a word.', 'Fica do outro lado de uma porta fechada, com a respiração chiando. Nunca disse uma palavra.'),
      x('Whoever tries to open that door is frozen with fear until it leaves.', 'Quem tenta abrir a porta fica paralisado de medo até ele ir embora.'),
      x('It has never let one person see more than a tenth of it, and devices stop working nearby.', 'Nunca deixou uma pessoa ver mais que um décimo dele, e os aparelhos param de funcionar por perto.'),
    ],
    keep: x('The whole building is its cell. Every room should have two entrances, so that somebody can come round.', 'O prédio inteiro é a cela dele. Cada sala deve ter duas entradas, para alguém dar a volta.'),
  },
  '343': {
    id: '343',
    facts: [
      x('He looks like an older gentleman, but each visitor describes different features.', 'Parece um senhor de idade, mas cada visita descreve um rosto diferente.'),
      x('Whatever he asks for is brought to him, and people leave his room happier.', 'Tudo o que ele pede é levado até ele, e as pessoas saem do quarto mais felizes.'),
      x('He walks through a wall and is back in seconds. He stays in his room because he wants to.', 'Atravessa a parede e volta em segundos. Fica no quarto porque quer.'),
    ],
    keep: x('In a room he furnished himself. At least one person visits him every day, and locks are useless.', 'Num quarto que ele mesmo mobiliou. Pelo menos uma pessoa o visita por dia, e tranca não adianta.'),
  },
  '372': {
    id: '372',
    facts: [
      x('Two metres long and only 45 kilos, with sixteen thin legs that cling to nearly any surface.', 'Dois metros de comprimento e só 45 quilos, com dezesseis pernas finas que grudam em quase tudo.'),
      x('It senses what you are about to do and hides in the spot your sight skips.', 'Percebe o que você vai fazer e se esconde no ponto que a sua vista pula.'),
      x('Now and then you catch a flicker at the edge of your vision, and nothing else.', 'De vez em quando você percebe um vulto no canto da vista, e mais nada.'),
    ],
    keep: x('In a cell with motion detectors, fed through a chute. The guards wear cameras on their foreheads.', 'Numa cela com detectores de movimento, com a comida por um tubo. Os guardas usam câmera na testa.'),
  },
  '451': {
    id: '451',
    facts: [
      x('A former agent who cannot see or hear other people. He believes that he is alone.', 'Um ex-agente que não vê nem ouve as outras pessoas. Ele acredita que está sozinho.'),
      x('When something changes in front of him, he finds an explanation without anybody in it.', 'Quando algo muda na frente dele, arruma uma explicação em que não entra ninguém.'),
      x('He takes the food and the things he finds lying about, and writes in a diary.', 'Pega a comida e as coisas que encontra por aí e escreve num diário.'),
    ],
    keep: x('Two guards follow him around the building, and false clues are left out so that he will stay.', 'Dois guardas o seguem pelo prédio, e pistas falsas ficam espalhadas para ele não ir embora.'),
  },
  '504': {
    id: '504',
    facts: [
      x('On the outside it is an ordinary tomato, and tests find nothing different.', 'Por fora é um tomate comum, e os exames não acham nada de diferente.'),
      x('When it hears a poor joke, it flies at whoever told it. A recording will do.', 'Quando ouve uma piada ruim, voa em quem contou. Gravação também serve.'),
      x('It leaves at 160 km/h or more. If it has been cut up, every piece flies.', 'Sai a 160 km/h ou mais. Se estiver cortado, voam todos os pedaços.'),
    ],
    keep: x('In soundproof rooms. The staff wear masks that shut out sound and are told not to try to be funny.', 'Em salas à prova de som. A equipe usa máscaras que isolam o ouvido e tem ordem de não bancar a engraçadinha.'),
  },
  '507': {
    id: '507',
    facts: [
      x('Blond, green eyes, a little overweight. He goes by half a dozen nicknames.', 'Loiro, de olhos verdes, um pouco acima do peso. Atende por meia dúzia de apelidos.'),
      x('When he goes out, an agent goes with him. There are weeks when nobody may touch him.', 'Quando sai do quarto, vai um agente junto. Há semanas em que é proibido encostar nele.'),
      x('He is pulled into other versions of the world, without choosing when, and comes back later. Whoever is touching him goes too.', 'É puxado para outras versões do mundo, sem escolher quando, e volta depois. Quem estiver encostado nele vai junto.'),
    ],
    keep: x('He walks about with an agent beside him and carries a tracker. If he comes back far away, three agents fetch him.', 'Anda pelo prédio com um agente do lado e um rastreador. Se volta longe, três agentes vão buscá-lo.'),
  },
  '524': {
    id: '524',
    facts: [
      x('A white rabbit with black markings, gentle with everyone.', 'Um coelho branco com manchas pretas, manso com todo mundo.'),
      x('It eats anything: wood, steel, glass. Nothing has ever upset its stomach.', 'Come qualquer coisa: madeira, aço, vidro. Nada nunca fez mal a ele.'),
      x('Sometimes it eats itself, starting with the tail, and is back, whole, half an hour later.', 'Às vezes come a si mesmo, começando pelo rabo, e meia hora depois está de volta, inteiro.'),
    ],
    keep: x('In a pen with sensors, always with a keeper, so that it does not chew something important.', 'Num cercado com sensores, sempre com alguém cuidando, para não roer nada importante.'),
  },
  '529': {
    id: '529',
    facts: [
      x('A small grey tabby, in perfect health and fond of people. She lives loose on the lower floors.', 'Uma gata pequena e listrada, que gosta de gente e tem ótima saúde. Vive solta nos andares de baixo.'),
      x('Nobody may give her cheese: she gets upset when there is not enough.', 'É proibido dar queijo a ela: fica chateada quando não é o bastante.'),
      x('Her body stops all at once after the ribs. She walks as if the rest were there.', 'O corpo dela termina de repente, logo depois das costelas. Ela anda como se o resto existisse.'),
    ],
    keep: x('No lock is needed. She goes about the lower floors as she likes, and cheese is not allowed.', 'Não precisa de tranca. Ela anda à vontade pelos andares de baixo, e queijo é proibido.'),
  },
  '650': {
    id: '650',
    facts: [
      x('A black figure, 1.67 m tall, with a smooth head and no hands.', 'Uma figura preta, de 1,67 m, com a cabeça lisa e sem mãos.'),
      x('The moment it is not watched, it turns up behind whoever is there, in another pose.', 'Assim que deixam de vigiar, aparece atrás de quem estiver ali, em outra pose.'),
      x('It changes place without a sound, and so far it has only given people a fright.', 'Muda de lugar sem fazer som nenhum, e até hoje só deu susto.'),
    ],
    keep: x('In a well-lit locked room, with three people watching it and one another at all times.', 'Numa sala trancada e bem iluminada, com três pessoas vigiando a figura e umas às outras o tempo todo.'),
  },
  '662': {
    id: '662',
    facts: [
      x('Every attempt to film him as he leaves has failed.', 'Toda tentativa de filmar a hora em que ele vai embora deu errado.'),
      x('He cleans, cooks and brings nearly anything he is asked for, always very politely.', 'Ele limpa, cozinha e traz quase tudo o que pedem, sempre com muita educação.'),
      x('A small silver bell with no clapper. Shake it, and a short British butler comes round the corner.', 'Um sininho de prata sem badalo. Balance, e um mordomo britânico baixinho aparece na esquina do corredor.'),
    ],
    keep: x('In its case lined with red velvet, inside a locker, and polished regularly.', 'No estojo forrado de veludo vermelho, dentro de um armário, e polido com frequência.'),
  },
  '689': {
    id: '689',
    facts: [
      x('A seated skeleton carved in green soapstone, thirty centimetres tall.', 'Um esqueleto sentado, de pedra-sabão verde, com trinta centímetros de altura.'),
      x('Pictures of it are harmless. Only seeing it in person puts you at risk.', 'Imagem gravada não faz mal. O risco é só para quem viu pessoalmente.'),
      x('If it is left unwatched for an instant, it vanishes, and one person who has seen it dies.', 'Se fica um instante sem vigia, desaparece, e morre uma das pessoas que já a viram.'),
    ],
    keep: x('Under strong lights that never go out, with two people inside the chamber who do nothing but look.', 'Debaixo de luzes fortes que nunca se apagam, com duas pessoas na câmara que só ficam olhando.'),
  },
  '811': {
    id: '811',
    facts: [
      x('A thin green woman, 1.71 m tall, with rough skin and black, oily hair.', 'Uma mulher verde e magra, de 1,71 m, com a pele áspera e o cabelo preto e oleoso.'),
      x('Her palms and soles are sticky, and turn whatever was once alive into a dark liquid.', 'As palmas e os pés são pegajosos e transformam em líquido escuro tudo o que já foi vivo.'),
      x('She hunts live animals, hides in still water and knows only a few words.', 'Caça bicho vivo, se esconde em água parada e só sabe algumas palavras.'),
    ],
    keep: x('In a round glass enclosure with mud, water plants and 25 °C. Whoever goes in wears a full suit.', 'Num viveiro redondo de vidro, com lama, plantas de brejo e 25 °C. Quem entra usa traje completo.'),
  },
  '890': {
    id: '890',
    facts: [
      x('A man of about forty with grey eyes, in green scrubs, often still wearing the mask.', 'Um homem de uns quarenta anos, de olhos cinza, com roupa verde de cirurgia e quase sempre de máscara.'),
      x('He operates on engines and clocks as if they were bodies, and about four in five work again.', 'Opera motores e relógios como se fossem corpos, e uns quatro em cada cinco voltam a funcionar.'),
      x('He interviews each machine before surgery. People and animals do not interest him.', 'Entrevista cada máquina antes da cirurgia. Gente e bicho não interessam a ele.'),
    ],
    keep: x('In a room with medical books, away from any machine. Now and then he is given a broken one.', 'Num quarto com livros de medicina, longe de qualquer máquina. De vez em quando ganha uma quebrada.'),
  },
  '939': {
    id: '939',
    facts: [
      x('Their breath has no smell, and whoever is close by keeps no memory of it.', 'O hálito não tem cheiro, e quem está por perto fica sem lembrança nenhuma.'),
      x('They are scarlet, have no eyes at all, and keep away from anywhere bright.', 'São escarlates, não têm olhos e não suportam claridade.'),
      x('They hunt in a pack and lure people with the exact speech of those they have killed.', 'Caçam em bando e atraem as pessoas com a fala exata de quem já mataram.'),
    ],
    keep: x('In two dark concrete cells with infrared cameras. Whoever goes in wears a sealed suit and two pulse monitors.', 'Em duas celas escuras de concreto, com câmera infravermelha. Quem entra usa traje vedado e dois monitores de pulso.'),
  },
  '999': {
    id: '999',
    facts: [
      x('Fifty-four kilos of see-through orange slime, which can spread out until it is very flat.', 'São 54 quilos de gosma laranja e transparente, que se espalha até ficar bem fininha.'),
      x('It is drawn to people who are unhappy, loves to play, and will not eat meat.', 'Vai atrás de quem está infeliz, adora brincar e não come carne.'),
      x('Its scent changes with whoever is near, and touching it puts anybody in a good mood.', 'O perfume dele muda conforme quem está perto, e encostar nele deixa qualquer um de bom humor.'),
    ],
    keep: x('By day it goes wherever it likes, but at night it has to be in its pen. When it is bored, somebody plays with it.', 'De dia ele anda à vontade, mas à noite tem que estar no cercado. Quando se entedia, alguém brinca com ele.'),
  },
  '1048': {
    id: '1048',
    facts: [
      x('A teddy bear, 33 cm tall, that walks, dances and wraps its arms round people’s shins.', 'Um ursinho de pelúcia de 33 cm que anda, dança e agarra a canela das pessoas.'),
      x('It cheered up everybody who met it, and once drew pictures for the cleaning staff.', 'Animou todo mundo que o conheceu e já fez desenhos para o pessoal da limpeza.'),
      x('The file suspects that it builds copies of itself, out of whatever it can find. The copies attack.', 'A ficha suspeita que ele monta cópias dele mesmo, com o que encontra. As cópias atacam.'),
    ],
    keep: x('Nobody knows where it is. No other teddy bear may come into the building, and its copies are destroyed.', 'Não se sabe onde ele está. Nenhum outro ursinho entra no prédio, e as cópias são destruídas.'),
  },
}
