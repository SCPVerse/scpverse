// A10: the reading trails. The order and the reasons are ours, written after reading each article.
// `words` is the length of the original article (counted on 2026-12-24, author lists left out);
// `mind` is a warning we add when the wiki's tags do not say what we saw while reading.
import type { Text } from '../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export interface Step {
  /** The number of a file, or the name of a story's page when `tale` is here. */
  id: string
  /** Why this one, and why at this point of the trail. */
  why: Text
  words: number
  mind?: Text
  /** The class would give the ending away: the trail does not print it. */
  hush?: true
  /** A story of the wiki that is not a file: it has no number and no class. */
  tale?: { title: string; author: string; url: string; pt?: { title: string; url: string }; /** Where it can be read here, whole and in English. */ ours?: string }
  /** The mark falls off by itself and is never kept: nobody remembers having opened it. The trail ends without it. */
  slips?: true
}
export interface Trail {
  id: string
  name: Text
  /** One line on the map. */
  line: Text
  /** What to expect, on the trail's own page. */
  lead: Text
  color: string
  steps: Step[]
  end: { h: Text; p: Text }
  /** A page of ours that goes on from where the trail ends. */
  more?: { href: string; t: Text }
  /** Only on the trails that follow one story through several files: what holds them together, after the line
   *  about there being no official version (`noOne` in src/views/trails/index.ts). */
  story?: Text
  /** The view from the top: sky, sun, far hills, near hills. */
  view: [string, string, string, string]
}

export const TRAILS: Trail[] = [
  {
    id: 'laugh',
    name: x('To laugh', 'Para rir'),
    line: x('Serious people, ridiculous reports.', 'Gente séria, relatórios ridículos.'),
    lead: x('The Foundation never laughs at itself, and that is where the joke is. It starts with the shortest file and ends with one you may want to visit.', 'A Fundação nunca ri de si mesma, e a graça está aí. Começa pela ficha mais curta e termina numa que dá vontade de visitar.'),
    color: '#b3311d',
    view: ['#ffd98a', '#e4512b', '#d98f55', '#8c3a24'],
    steps: [
      { id: '586', words: 361, why: x('Two minutes, and you will laugh at the object class. It shows you the tone of this trail right away.', 'São dois minutos, e você já ri na classe do objeto. Mostra de cara o tom desta trilha.') },
      { id: '504', words: 977, mind: x('people get hurt by tomatoes', 'gente se machuca com tomate'), why: x('After a joke in the writing, a test log. Someone reads bad jokes aloud and the tomatoes grade them.', 'Depois da piada no texto, um registro de testes. Alguém conta piadas ruins e os tomates dão a nota.') },
      { id: '1370', words: 726, why: x('Now the joke is a character. Read its titles aloud and wait for the houseplant.', 'Agora a piada é um personagem. Leia os títulos dele em voz alta e espere a planta.') },
      { id: '426', words: 777, why: x('Here the joke moves into the grammar. On our page, it moves into you.', 'Aqui a piada passa para a gramática. Na nossa página, passa para você.') },
      { id: '2006', words: 850, why: x('We kept the sweetest for last: a monster who is terrible at scaring people, and a doctor with the manners to scream.', 'O mais simpático ficou para o fim: um monstro péssimo em dar susto e um doutor educado o bastante para gritar.') },
    ],
    end: { h: x('Five files later, still in a good mood.', 'Cinco fichas depois, e você de bom humor.'), p: x('If somebody asks why you are smiling at a containment report, say it is confidential.', 'Se perguntarem por que você está rindo de um relatório de contenção, diga que é confidencial.') },
  },
  {
    id: 'awake',
    name: x('To lose sleep', 'Para perder o sono'),
    line: x('From Everest to your window.', 'Do Everest até a sua janela.'),
    lead: x('Each stop is closer to home than the one before. It starts on the highest mountain in the world and ends outside a family’s house.', 'Cada parada fica mais perto de casa que a anterior. Começa na montanha mais alta do mundo e termina do lado de fora da casa de uma família.'),
    color: '#2b2f77',
    view: ['#20264f', '#f3efdc', '#39406f', '#12152f'],
    steps: [
      { id: '5140', words: 1050, why: x('It is far away and almost nobody goes there. You can still tell yourself it is not your problem.', 'É longe e quase ninguém vai até lá. Ainda dá para fingir que não é problema seu.') },
      { id: '610', words: 1114, why: x('Down from the mountain, to villages near Lake Baikal. The fear stops being a place and becomes something you catch.', 'Descendo da montanha, vilarejos perto do lago Baikal. O medo deixa de ser um lugar e vira uma coisa que se pega.') },
      { id: '1983', words: 2140, mind: x('violent deaths and despair', 'mortes violentas e desespero'), why: x('An empty farmhouse, with a letter in it written for you. It is the longest night of the trail.', 'Uma casa de fazenda vazia, com uma carta escrita para você. É a noite mais longa da trilha.') },
      { id: '087', words: 469, why: x('A university, a door that looks like a broom cupboard, and a child crying downstairs. Read it with the sound on.', 'Uma universidade, uma porta com cara de armário de limpeza e uma criança chorando lá embaixo. Leia com som.') },
      { id: '4666', words: 2865, mind: x('torture and the death of children', 'tortura e morte de crianças'), why: x('The last stop is a house with children in it. It is the heaviest file here, so leave it for a day when you are well.', 'A última parada é uma casa com crianças. É a ficha mais pesada daqui, então deixe para um dia em que você esteja bem.') },
    ],
    end: { h: x('That noise was the fridge.', 'Esse barulho foi a geladeira.'), p: x('Probably. Leave the hall light on tonight. Nobody has to know.', 'Provavelmente. Deixe a luz do corredor acesa hoje. Ninguém precisa saber.') },
  },
  {
    id: 'cry',
    name: x('To cry a little', 'Para chorar'),
    line: x('Someone took care of somebody.', 'Alguém cuidou de alguém.'),
    lead: x('Five files about being looked after, and about missing it. It begins with a bowl of soup, and the last stop asks for a quiet moment.', 'Cinco fichas sobre ser cuidado e sobre sentir falta disso. Começa com um prato de sopa, e a última parada pede um momento de silêncio.'),
    color: '#0f5f73',
    view: ['#f0c4b4', '#fff3dc', '#6f9aa3', '#1d4f5c'],
    steps: [
      { id: '348', words: 979, why: x('It opens gently: you are ill, and there is soup. Read the messages at the bottom of the bowl slowly.', 'Começa com jeito: você está doente e tem sopa. Leia devagar os recados no fundo da tigela.') },
      { id: '2295', words: 708, mind: x('serious injuries', 'ferimentos graves'), why: x('From someone who feeds you to someone who mends you. Notice what it uses for thread and cloth.', 'De quem dá comida para quem conserta. Repare no que ele usa como linha e pano.') },
      { id: '085', words: 944, mind: x('loneliness and depression', 'solidão e depressão'), why: x('Now someone the Foundation should have looked after better. She lives in a drawing pad.', 'Agora, alguém de quem a Fundação devia ter cuidado melhor. Ela mora num bloco de desenho.') },
      { id: '1762', words: 1587, why: x('Paper dragons who write letters. The dates matter: read them in order and notice who stops turning up.', 'Dragões de papel que escrevem cartas. As datas importam: leia na ordem e repare em quem deixa de aparecer.') },
      { id: '4999', words: 780, mind: x('people dying alone', 'pessoas que morrem sozinhas'), why: x('It comes last because there is nothing to read after it. Five minutes, no monster, and one kind gesture.', 'Vem por último porque depois dela não dá para ler mais nada. Cinco minutos, nenhum monstro e um gesto de carinho.') },
    ],
    end: { h: x('Breathe. There is soup.', 'Respire. Tem sopa.'), p: x('Send a message to someone today. It does not need a reason.', 'Mande uma mensagem para alguém hoje. Não precisa de motivo.') },
  },
  {
    id: 'places',
    name: x('Impossible places', 'Lugares impossíveis'),
    line: x('Each door is bigger inside.', 'Cada porta é maior por dentro.'),
    lead: x('You start with an object that fits in one hand and end in a room that holds everybody. At each stop, the space gets bigger.', 'Você começa com um objeto que cabe na mão e termina numa sala onde cabe todo mundo. A cada parada, o espaço aumenta.'),
    color: '#0d6b45',
    view: ['#c9e4d2', '#f7e27a', '#5aa583', '#0f4a34'],
    steps: [
      { id: '184', words: 669, why: x('The smallest one explains the trail: a thing that makes any house grow inside. Look for the wooden microwave.', 'O menor explica a trilha: uma coisa que faz qualquer casa crescer por dentro. Procure o micro-ondas de madeira.') },
      { id: '3008', words: 4245, mind: x('people killed at night', 'mortes durante a noite'), why: x('From a house to a shop with no end. In the middle there is the diary of someone who lived in it.', 'De uma casa para uma loja sem fim. No meio, há o diário de alguém que morou nela.') },
      { id: '1437', words: 1803, mind: x('bodies and signs of torture', 'corpos e sinais de tortura'), why: x('One hole, many worlds. The same file comes back in other hands, and each version says something about whoever wrote it.', 'Um buraco, muitos mundos. A mesma ficha volta por outras mãos, e cada versão conta alguma coisa de quem a escreveu.') },
      { id: '1678', words: 2303, why: x('A whole city, one kilometre down. Read the announcements from its loudspeakers and work out who it was built for.', 'Uma cidade inteira, um quilômetro para baixo. Leia os avisos dos alto-falantes e descubra para quem ela foi feita.') },
      { id: '4001', words: 6214, mind: x('the deaths of children, mentioned', 'menção à morte de crianças'), why: x('The biggest room on the map, with every person who ever lived on its shelves. Take your time, and look for yourself.', 'A maior sala do mapa, com todas as pessoas que já viveram nas estantes. Vá com calma e procure por você.') },
    ],
    end: { h: x('The way out was right behind you.', 'A saída estava bem atrás de você.'), p: x('Before you close this page, check that your room is still the size it used to be.', 'Antes de fechar a página, confira se o seu quarto continua do mesmo tamanho.') },
  },
  {
    id: 'classics',
    name: x('The classics', 'Os clássicos'),
    line: x('The five everybody mentions.', 'Os cinco de que todo mundo fala.'),
    lead: x('If you have only heard of SCP, begin here. Four monsters that shaped the rest, and one good reason to stay.', 'Se você só ouviu falar de SCP, comece por aqui. Quatro monstros que deram forma ao resto e um bom motivo para ficar.'),
    color: '#1b1d1c',
    view: ['#f2d15c', '#ffffff', '#8c8a6a', '#2b2d28'],
    steps: [
      { id: '173', words: 237, why: x('The first of all, from 2007. It takes one minute, and every other file follows its way of writing.', 'O primeiro de todos, de 2007. Leva um minuto, e todas as outras fichas seguem o jeito dele de contar.') },
      { id: '096', words: 1215, why: x('The rule is turned around. You had to look at the first one; you must never see this one.', 'A regra se inverte. Para o primeiro, era preciso olhar. Este não pode ser visto nunca.') },
      { id: '049', words: 3829, mind: x('surgery on bodies', 'cirurgias em corpos'), why: x('The monster can talk now, and he is polite. The interviews are the best part.', 'Agora o monstro conversa, e é educado. O melhor são as entrevistas.') },
      { id: '682', words: 927, why: x('This one talks too, and hates you. Read it to understand half the jokes on the wiki.', 'Este também fala, e odeia você. Leia para entender metade das piadas da wiki.') },
      { id: '999', words: 1078, why: x('After four that kill, one that hugs. It is here to show that the Foundation keeps all sorts of things.', 'Depois de quatro que matam, um que abraça. Está aqui para mostrar que a Fundação guarda de tudo.') },
    ],
    end: { h: x('Now you get the references.', 'Agora você pega as referências.'), p: x('From here on, any trail will do. You already speak the language.', 'Daqui em diante, qualquer trilha serve. Você já fala a língua.') },
  },
  {
    id: 'format',
    name: x('They break the format', 'As que quebram o formato'),
    line: x('The file itself is the trick.', 'O truque está na própria ficha.'),
    lead: x('These only work because they are written as files. Read two or three classics first, so that you know what is being broken.', 'Estas só funcionam porque são fichas. Leia antes dois ou três clássicos, para saber o que está sendo quebrado.'),
    color: '#7a2272',
    view: ['#e9c3e4', '#ffe9a8', '#a4609c', '#4c1547'],
    steps: [
      { id: '2602', words: 857, why: x('It still looks like a normal file, but the writer cannot stop repeating something. Count how many times.', 'Ainda parece uma ficha comum, mas quem escreve não consegue parar de repetir uma coisa. Conte quantas vezes.') },
      { id: '2439', words: 980, mind: x('swearing and talk of suicide', 'palavrões e menção a suicídio'), why: x('Now the writer is the wrong person: a prisoner, scratching a wall. The spelling goes, and the form stays.', 'Agora quem escreve é a pessoa errada: um prisioneiro, riscando a parede. A ortografia se perde e a forma continua.') },
      { id: '2521', words: 0, why: x('Here the words go away. It is all drawings, and you will understand it.', 'Aqui as palavras vão embora. É tudo desenho, e você vai entender.') },
      { id: '1893', words: 1170, mind: x('some versions show a beating and a suicide', 'algumas versões mostram espancamento e suicídio'), why: x('The words come back, but as a story. Read it, wait a minute, reload the page and read it again.', 'As palavras voltam, mas em forma de conto. Leia, espere um minuto, recarregue a página e leia de novo.') },
      { id: '3393', words: 900, why: x('For the end, a file about the only thing the others left out: whoever is reading. Go all the way down.', 'Para o fim, uma ficha sobre a única coisa que faltava: quem está lendo. Vá até o final.') },
    ],
    end: { h: x('This ending used to be a library.', 'Este final já foi uma biblioteca.'), p: x('You read five files, and at least one of them read you back.', 'Você leu cinco fichas, e pelo menos uma delas leu você.') },
  },
  {
    id: 'friends',
    name: x('Someone to talk to', 'Alguém para conversar'),
    line: x('Friendship, where nobody planned for it.', 'Amizade, onde ninguém tinha planejado.'),
    lead: x('Nearly everything here is locked in a room by itself. In each of these files, someone sits down and talks to it anyway.', 'Quase tudo aqui vive trancado e sozinho numa sala. Em cada uma destas fichas, alguém se senta e conversa mesmo assim.'),
    color: '#b0205e',
    view: ['#ffd9c7', '#fff3b0', '#d98a94', '#7c2f4f'],
    steps: [
      { id: '131', words: 748, why: x('Two small creatures with one eye each follow anyone who is kind to them. Get used to them first; the rest of the trail takes more patience.', 'Duas criaturinhas de um olho só seguem quem é gentil com elas. Comece por aqui, que é fácil. O resto da trilha pede mais paciência.') },
      { id: '2337', words: 675, why: x('This one wants to chat as well, but a friendly word from him can burst an eardrum. Wait for the gummy worms.', 'Este também quer papo, só que um bom-dia dele pode furar o tímpano de alguém. Espere pelas minhocas de goma.') },
      { id: '2800', words: 1631, mind: x('depression and self-harm', 'depressão e automutilação'), why: x('After two who make friends easily, a man who thinks he has to be a hero first. Look at what the staff start letting him do.', 'Depois de dois que fazem amizade fácil, um homem que acha que antes precisa ser herói. Repare no que a equipe começa a deixar que ele faça.') },
      { id: '5031', words: 1935, mind: x('animals die', 'morrem animais'), why: x('Now it is the researcher who takes the first step. The reports begin with a killer and end with a dinner.', 'Agora quem dá o primeiro passo é quem pesquisa. Os relatórios começam com um assassino e terminam com um jantar.') },
      { id: '5094', words: 1532, why: x('A friendship with a great many years missing from the middle. A teacher made of pixels remembers a pupil who has grown up.', 'Uma amizade com muitos anos de intervalo. Uma professora feita de pixels se lembra de uma criança que já cresceu.') },
      { id: '1281', words: 1181, why: x('The last one came from much further away, to say one thing to whoever was there. Someone was there.', 'A última veio de muito mais longe, para dizer uma coisa a quem estivesse aqui. Tinha alguém aqui.') },
    ],
    end: { h: x('Tell someone about one of these.', 'Conte uma dessas para alguém.'), p: x('The last file asked for exactly that, more or less.', 'A última ficha pediu mais ou menos isso.') },
  },
  {
    id: 'small',
    name: x('Small odd things', 'Coisas pequenas e estranhas'),
    line: x('They would fit in a drawer. Better not.', 'Caberiam numa gaveta. Melhor não.'),
    lead: x('There are no monsters on this trail. You could find any of these things at a jumble sale and take it home.', 'Nesta trilha não há monstros. Qualquer uma destas coisas poderia estar numa feirinha, e você levaria para casa.'),
    color: '#80580a',
    view: ['#cfe6df', '#fff1c2', '#c9a65a', '#5f4310'],
    steps: [
      { id: '585', words: 545, why: x('A pencil sharpener that does its job and does not know when to stop. Every object on this trail has something of that.', 'Um apontador que faz o serviço dele e não sabe a hora de parar. Todos os objetos desta trilha têm um pouco disso.') },
      { id: '018', words: 645, why: x('The same idea in a toy. Do the sums while you read: one metre, two, four, eight.', 'A mesma ideia num brinquedo. Vá fazendo a conta enquanto lê: um metro, dois, quatro, oito.') },
      { id: '067', words: 908, why: x('The first two took no notice of you. This one takes your hand and has something to write.', 'Os dois primeiros nem ligavam para você. Esta pega a sua mão e tem o que escrever.') },
      { id: '3108', words: 1531, mind: x('it is fired at people too', 'também atiram em pessoas'), why: x('A break for laughing. The test log is a list of things that came out slightly worse.', 'Uma pausa para rir. O registro de testes é uma lista de coisas que ficaram um pouco piores.') },
      { id: '216', words: 1092, mind: x('human remains', 'restos humanos'), why: x('The smallest place with the most room in it. The log gets stranger the further down you read.', 'O menor lugar com mais espaço dentro. Quanto mais você desce no registro, mais estranho fica.') },
      { id: '2950', words: 831, hush: true, why: x('The least interesting object they have, and far too big for a drawer. Read all of it, even after it seems to be over.', 'O objeto mais sem graça que eles têm, e grande demais para uma gaveta. Leia até o fim, mesmo depois que parecer que acabou.') },
    ],
    end: { h: x('Have a look at your desk.', 'Agora olhe a sua mesa.'), p: x('It is probably fine. If the pencil sinks into the wood, stop turning it.', 'Deve estar tudo certo. Se o lápis afundar na madeira, pare de girar.') },
  },
  {
    // C4-a, 29/12/2026. What ties the stops, from the texts: Bartholomew Hughes is in the first, the second and the last; class W is in
    // the second and the third; Marion Wheeler is in the second and the last. The words of 3125 are the front page plus what opens with the code.
    id: 'forget',
    name: x('What nobody can remember', 'O que ninguém consegue lembrar'),
    line: x('You may have read this one before.', 'Talvez você já tenha lido isto.'),
    lead: x('Some things erase themselves from the head of whoever sees them. This trail begins with one of them and then meets the woman whose job is to remember.', 'Algumas coisas se apagam da cabeça de quem as vê. Esta trilha começa por uma delas e depois encontra a mulher que trabalha para lembrar.'),
    story: x('The three files and the story on this trail belong to the same one. All are by qntm, who wrote the first together with CptBellman.', 'As três fichas e o conto desta trilha são da mesma. Todos são de qntm, que escreveu a primeira junto com CptBellman.'),
    color: '#586069',
    view: ['#d5dcdc', '#f6f1df', '#8fa9b0', '#35474f'],
    steps: [
      { id: '055', words: 937, slips: true, why: x('Everything on this trail starts here. People keep finding this file by chance, are alarmed for a few minutes, and forget it. Keep one name in mind, if you can: Bartholomew Hughes.', 'Tudo nesta trilha começa aqui. As pessoas acham esta ficha por acaso, se assustam por alguns minutos e esquecem. Guarde um nome, se conseguir: Bartholomew Hughes.') },
      { id: 'we-need-to-talk-about-fifty-five', words: 2604, mind: x('a man is shot', 'um homem leva tiros'), tale: { title: 'We Need To Talk About Fifty-Five', author: 'qntm', ours: '/tale/antimemetics/we-need-to-talk-about-fifty-five', url: 'https://scp-wiki.wikidot.com/we-need-to-talk-about-fifty-five', pt: { title: 'Nós Precisamos Falar Sobre O Cinquenta E Cinco', url: 'https://scp-pt-br.wikidot.com/we-need-to-talk-about-fifty-five' } }, why: x('Marion Wheeler can talk about SCP-055, because she takes a pill that keeps the memory in. Her boss swears that her division does not exist. Remember the pill, class W: it comes back at the next stop.', 'Marion Wheeler consegue falar do SCP-055, porque toma um comprimido que segura a lembrança. O chefe jura que a divisão dela não existe. Lembre do comprimido, classe W: ele volta na próxima parada.') },
      { id: '2256', words: 892, mind: x('a kind of animal dies out', 'uma espécie de animal se extingue'), why: x('A quiet stop, out at sea. The people of one Pacific island had something very close to the class W pill, so for hundreds of years only they could see these animals. Words go missing from the file as you read on.', 'Uma parada calma, em alto-mar. O povo de uma ilha do Pacífico tinha algo muito parecido com o comprimido classe W, e por centenas de anos só eles viram estes animais. Faltam palavras na ficha, cada vez mais, até o fim.') },
      { id: '3125', words: 1982, mind: x('many deaths', 'muitas mortes'), why: x('It comes last because it is the heaviest, and because you already know the people in it: Hughes came up with a machine that could stop it, and Marion Wheeler signs a note. A keypad stops you near the start of the page. The code is five digits, spelled out in the small line at the top.', 'Vem por último porque é a mais pesada e porque você já conhece as pessoas: Hughes pensou numa máquina capaz de parar isso, e Marion Wheeler assina uma nota. Logo no começo da página, um teclado barra a leitura. O código tem cinco dígitos e está por extenso na linha pequena do alto.') },
    ],
    end: { h: x('What were we talking about?', 'Do que a gente estava falando mesmo?'), p: x('If you want to keep any of it, write it down in pencil. The third stop says why.', 'Se quiser guardar alguma coisa, anote a lápis. A terceira parada diz por quê.') },
    more: { href: '/tale/antimemetics', t: x('Read the whole story', 'Ler a história inteira, em inglês') },
  },
  {
    // C4-c, 29/12/2026. What ties the stops: the tattoo is in all four; the list of twenty is printed in 909, 527 and 2933, and 920 points to the one in 909.
    // 2933 never says who his father is, so neither do we.
    id: 'misters',
    name: x('The Little Misters of Dr. Wondertainment', 'Os Little Misters do Dr. Wondertainment'),
    line: x('People made as a collection.', 'Gente feita como coleção.'),
    lead: x('Four men with nearly the same words tattooed on them: a name, “from Little Misters” and “by Dr. Wondertainment”. The first one carries the full list in his pocket. The last one is the darkest.', 'Quatro homens com quase a mesma tatuagem: um nome, “from Little Misters” e “by Dr. Wondertainment”. O primeiro leva a lista completa no bolso. O último é o mais sombrio.'),
    story: x('The four files on this trail belong to the same one. Three people wrote them, and they share a single list of names.', 'As quatro fichas desta trilha são da mesma. Três pessoas as escreveram, todas com uma única lista de nomes.'),
    color: '#1c5fae',
    view: ['#bfe0f2', '#ffe48a', '#7fae8f', '#274d3c'],
    steps: [
      { id: '909', words: 772, why: x('Number four. Read the list from his pocket with care, because the next three are on it. In the interview, watch who ends up asking “Where am I?”', 'O número quatro. Leia com calma a lista que estava no bolso dele, porque os próximos três estão nela. Na entrevista, repare em quem acaba perguntando “Onde estou?”') },
      { id: '527', words: 438, why: x('Number twelve, and the funniest. Asked what he can do, he names four others from the list who got better powers. He got the head of a fish.', 'O número doze, e o mais engraçado. Quando perguntam o que ele sabe fazer, cita quatro outros da lista que ganharam poderes melhores. Ele ganhou uma cabeça de peixe.') },
      { id: '920', words: 409, mind: x('people who vanish', 'pessoas que somem'), why: x('Number sixteen. His file sends you back to the list from the first stop. He cannot choose where he goes, and whoever takes him somewhere, or follows him, gets lost too.', 'O número dezesseis. A ficha dele manda você de volta à lista da primeira parada. Ele não consegue escolher para onde vai, e quem o leva ou o segue também se perde.') },
      { id: '2933', words: 1484, mind: x('someone in constant pain, and a man who will not get out', 'alguém com dor o tempo todo e um homem que não vai sair de lá'), why: x('Number nineteen, and the hardest to read. The list calls him Mr. Scary. He says his name is Mr. Smiles, and scratches the rust off his leg to show it.', 'O número dezenove, e o mais difícil de ler. A lista o chama de Mr. Scary. Ele diz que se chama Mr. Smiles, e raspa a ferrugem da perna para mostrar.') },
    ],
    end: { h: x('The list tells you to find them all.', 'A lista manda encontrar todos.'), p: x('If you come across number sixteen, let him walk on alone.', 'Se cruzar com o número dezesseis, deixe que ele siga sozinho.') },
  },
]
/** Minutes at 200 words a minute; the drawn file counts as three. */
export const minsOf = (s: Step) => (s.words ? Math.max(1, Math.round(s.words / 200)) : 3)
/** The stops that can be ticked off for good. */
export const keeps = (t: Trail) => t.steps.filter((s) => !s.slips)
export const trailMins = (t: Trail) => t.steps.reduce((n, s) => n + minsOf(s), 0)
