// SCP-1230: what the Book Keeper says and what gets written on the pages. In the story, [old|new] is a word crossed out
// and the one he put over it. {n} is the hero's name, {h} {b} {l} what the three flaps say about them.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export interface Say { k: string; t: Text }
const s = (k: string, en: string, pt: string): Say => ({ k, t: x(en, pt) })

export const TRAIT: [Text, Text, Text][] = [
  [x('a head full of questions', 'cabeça cheia de perguntas'), x('a stubborn head', 'cabeça-dura'), x('a head in the clouds', 'cabeça nas nuvens')],
  [x('a borrowed cape', 'uma capa emprestada'), x('a coat with a thousand pockets', 'um casaco de mil bolsos'), x('an accordion', 'uma sanfona')],
  [x('in a great hurry', 'com muita pressa'), x('one firm step at a time', 'com passo firme'), x('on tiptoe', 'na ponta dos pés')],
]
export const PART = [x('Turn the head', 'Virar a cabeça'), x('Turn the clothes', 'Virar a roupa'), x('Turn the boots', 'Virar as botas')]
/** What the three flaps make of you, in the end. */
export const TITLE: Text[] = [x('the One Who Asked', 'Quem Perguntou'), x('the One Who Insisted', 'Quem Teimou'), x('the One Who Dreamt It Better', 'Quem Sonhou Melhor')]

export const SAY = {
  hello: s('hello', 'Oh! You fell asleep! I was not expecting anybody. One minute, I had a sun here somewhere.', 'Ah! Você dormiu! Eu não esperava ninguém. Um minuto, eu tinha um sol aqui em algum lugar.'),
  back: s('back', 'You came back! I told the sun you would. It is late as well, wait.', 'Você voltou! Eu disse ao sol que voltava. Ele também está atrasado, espere.'),
  tree: s('tree', 'The tree goes the other way up. There. Now, who do I have the honour of making a hero of?', 'A árvore está de ponta-cabeça. Pronto. E agora, de quem eu tenho a honra de fazer um herói?'),
  doll: s('doll', 'And what is this person like? Turn the flaps until it looks like you. Nothing has to match.', 'E como é essa pessoa? Vire as tiras até ficar parecido. Nada precisa combinar.'),
  map: s('map', 'When I run out of names I look at whatever is on the library table. Three things have gone wrong. Touch the one that hurts the most.', 'Quando me falta nome, eu olho o que tem na mesa da biblioteca. Três coisas vão mal. Toque na que dói mais.'),
  map2: s('map2', 'I left everything the way you did it. There is still work, if you want some.', 'Deixei tudo do jeito que você fez. Ainda tem serviço, se quiser.'),
  gap: s('gap', 'There should be a bridge here. Sorry. I have it, I have it!', 'Aqui devia ter uma ponte. Desculpe. Está comigo, está comigo!'),
  turn1: s('turn1', 'Not standing up. Once more, please.', 'De pé, não. Mais uma vez, por favor.'),
  turn2: s('turn2', 'Upside down it is a boat. Once more.', 'De cabeça para baixo é um barco. Mais uma vez.'),
  fits: s('fits', 'It held! I was going to say I had planned it.', 'Aguentou! Eu ia dizer que foi de propósito.'),
  blade: s('blade', 'I ran out of stone. The bread is from yesterday, it holds just as well. Pull!', 'Acabou a pedra. O pão é de ontem, segura igual. Puxe!'),
  pull1: s('pull1', 'It moved! Did you see? It moved.', 'Mexeu! Você viu? Mexeu.'),
  pull2: s('pull2', 'Nearly. I should have used less glue.', 'Quase. Eu devia ter usado menos cola.'),
  yawn: s('yawn', 'A hundred years without sleep, poor thing. And I thought it was angry.', 'Cem anos sem dormir, coitado. E eu achando que era raiva.'),
  giant: s('giant', 'I meant to finish him today. Choose the eyes and the mouth. I trust you.', 'Eu ia terminar hoje. Escolha os olhos e a boca. Eu confio em você.'),
  face: s('face', 'He loves it. Look at him. He had never had a face before.', 'Ele adorou. Olhe só. Nunca tinha tido um rosto.'),
  dragon: s('dragon', 'He did not steal it. He wants to put it back, and I forgot his wings. What do we have here?', 'Ele não roubou. Ele quer devolver, e eu esqueci as asas. O que a gente tem aqui?'),
  wing0: s('wing0', 'Umbrellas! Of course. Now he can fly in the rain too.', 'Guarda-chuva! Claro. Agora ele voa até na chuva.'),
  wing1: s('wing1', 'Kites! I will have to hold the string. I do not mind.', 'Pipas! Vou ter que segurar a linha. Não me importo.'),
  wing2: s('wing2', 'Leaves! They last until the autumn. By then I will have thought of something.', 'Folhas! Duram até o outono. Até lá eu penso em alguma coisa.'),
  boat: s('boat', 'The boat is missing. Take this sheet and fold it. I will hold the corner.', 'Falta o barco. Pegue esta folha e dobre. Eu seguro a ponta.'),
  fold1: s('fold1', 'A mountain. Lovely, but it sinks.', 'Uma montanha. Bonita, mas afunda.'),
  fold2: s('fold2', 'A hat! It suits me. Fold it once more before I get attached to it.', 'Um chapéu! Combina comigo. Dobre mais uma vez antes que eu me apegue.'),
  fold3: s('fold3', 'A boat! In you get, quickly, the sea is drying.', 'Um barco! Suba, depressa, que o mar está secando.'),
  whale: s('whale', 'The stars! I knew something was missing. Poke the sky for me, it is only paper.', 'As estrelas! Eu sabia que faltava alguma coisa. Fure o céu para mim, é só papel.'),
  poke: s('poke', 'That one is crooked. I like it better.', 'Essa ficou torta. Gosto mais assim.'),
  light: s('light', 'She only wanted a light for the night. Now she has five.', 'Ela só queria uma luz para dormir. Agora tem cinco.'),
  feast: s('feast', 'They have been rehearsing. I cut them all out this afternoon, holding hands, so nobody would be shy.', 'Eles ensaiaram. Recortei todos hoje à tarde, de mãos dadas, para ninguém ficar com vergonha.'),
  door: s('door', 'It is getting light out there. I would like you to stay. That is exactly why I am showing you the door.', 'Lá fora está clareando. Eu queria que você ficasse. É por isso mesmo que eu mostro a porta.'),
  stay1: s('stay1', 'One more hill, then. There is a cow on it. I think it is a cow.', 'Mais uma colina, então. Tem uma vaca nela. Eu acho que é uma vaca.'),
  stay2: s('stay2', 'Somebody once stayed two hundred years in here. Out there it was a single day. I thought I was being kind.', 'Uma vez alguém ficou duzentos anos aqui. Lá fora foi um dia só. Eu achava que estava sendo bom.'),
  stay3: s('stay3', 'That is enough. The page is over, and somebody out there is making coffee. Go. And come back soon.', 'Agora chega. A página acabou, e lá fora alguém está passando café. Vá. E volte logo.'),
}
/** His answers to what was missing. What you ask for is there the next night. */
export const WISH = {
  dragon: { b: x('More dragons', 'Mais dragões'), r: s('w.dragon', 'More dragons. Noted. A small one, so it fits on every page.', 'Mais dragões. Anotado. Um pequeno, que caiba em toda página.') },
  cat: { b: x('A cat', 'Um gato'), r: s('w.cat', 'A cat. Of course. How could I forget the cat?', 'Um gato. Claro. Como é que eu fui esquecer o gato?') },
  snack: { b: x('Something to eat', 'Um lanche'), r: s('w.snack', 'A snack. I will leave a basket at every bend.', 'Um lanche. Vou deixar uma cesta em cada curva.') },
}
export type Wish = keyof typeof WISH

export const T = {
  en: {
    region: 'The green book', h: 'A Hero is Born', lead: 'A green book with nothing on the cover. Open it.', open: 'Open the book', line: 'A hero is born', blank: 'The rest of the pages are blank. Your eyes are heavy.', sleep: 'Sleep right here', idle: 'It is only a book. Open it.', idle2: 'There is only one line, and you have read it. Go to sleep.',
    out: 'Out there it is {t}. Wake up', name: 'Who goes there?', nameP: 'your name, or another one', nameB: 'That is what they call me', nameless: 'Somebody', me: 'That is me', party: 'Go to the party',
    meadow: 'Once upon a time there was [a castle|a lawn], and someone stood on it, waiting for a reader.', doll: 'It was {n}, with {h}, wearing {b}, who went everywhere {l}.', doll2: 'It was {n}, with {h}, playing {b}, who went everywhere {l}.',
    map: '{n} came to the Kingdom of [Lamp|Lampia], where the [two|three] roads each led to a problem.', map2: 'Back at the crossroads, {n} found the roads [shorter|exactly where they were].', places: { fire: 'The volcano that cannot sleep', moon: 'The tower with the moon in it', sea: 'The lighthouse that went out' }, done: 'solved',
    gap: '{n} climbed the Ashen Spire {l}. Half way up there was [a view|a hole].', bridge: 'Turn the bridge', gapDone: 'And {n} crossed over, on a bridge that [had always been there|arrived just in time].',
    blade: 'At the top, stuck in a [rock|loaf], was Caladius, the Blessed Blade.', pull: 'Pull the sword', yawn: ['The sword came out, and after it came a yawn a hundred years long. {n} tucked the volcano in with the cape.', 'The sword came out, and after it came a yawn a hundred years long. One of the thousand pockets had a pillow in it.', 'The sword came out, and after it came a yawn a hundred years long. {n} played softly until the volcano snored.'],
    giant: 'Across the road to the tower slept a [terrible|unfinished] giant.', eyes: 'Change the eyes', mouth: 'Change the mouth', wake: 'Wake the giant', giantDone: 'The giant opened the eyes {n} had given him, said thank you and carried {n} the rest of the way on his [head|shoulder].',
    dragon: 'In the tower, a dragon was [guarding|minding] the moon.', wings: ['Give him the umbrella', 'Give him the kite', 'Give him the leaves'], fly: ['Off went the dragon, with the moon in his arms. {n} held the cape out like a flag, so he knew where to land.', 'Off went the dragon, with the moon in his arms. {n} found a hook for it, in pocket number six hundred.', 'Off went the dragon, with the moon in his arms, and {n} played the accordion until it stuck to the sky.'],
    sea: 'The lighthouse was out, and the sea was [rough|still rolled up in the corner].', fold: 'Fold the sheet', seaDone: 'It was a [ship|boat] for one, and {n} got in {l}.',
    whale: 'Out at sea, a whale was hugging the light. She was [wicked|afraid of the dark].', poke: 'Make a star', whaleDone: ['With five stars up, the whale gave back the light. {n} wrapped it in the cape so it would not catch cold.', 'With five stars up, the whale gave back the light. It fitted in a pocket. There were still 999 left.', 'With five stars up, the whale gave back the light, and hummed along with the accordion all the way home.'],
    feast: 'In Lampia they called {n} {title}, and there was a party that lasted [three days|until the glue dried].', next: 'Turn the page',
    door: 'On the last page there was a door, and on the other side of it, [the end|a library].', back: 'Go through the door', stay: 'Stay a little longer', folded: 'He folded the hills himself, one by one.',
    q: 'Was it good? Tell me what was missing. I study during the day, with the books in here.', margin: 'Write in the margin', ph: 'next time I would like…', give: 'Leave it on the page', read: 'I will read that three times and practise.', none: 'Nothing missing? I will find something.', nothing: 'Nothing was missing', sign: 'The Book Keeper', soon: 'Come back soon.', shut: 'Close the book',
    after: 'Whoever closes the book wipes the pages. Inside there is one line again.', priv: 'The name and the notes stay in this browser.', wipe: 'Make him forget me', wiped: 'He has forgotten. He will be just as pleased to see you.', asked: 'You asked for “{w}”. I am still learning how that is done.', again: 'Open it again', file: 'Read the file', woke: 'You woke up in the library, with your cheek on the page.', card: 'You remember all of it. There is a card under your elbow: “Site-12 Library. Write down what you dreamt within 48 hours.”', slept: ['It felt like an afternoon.', 'It felt like a whole summer.', 'It felt like three summers.', 'It felt like years.'], slept2: 'It is {t}.',
  },
  'pt-BR': {
    region: 'O livro verde', h: 'Surge Um Herói', lead: 'Um livro verde sem nada na capa. Abra.', open: 'Abrir o livro', line: 'Nasce um herói', blank: 'As outras páginas estão em branco. Seus olhos pesam.', sleep: 'Dormir ali mesmo', idle: 'É só um livro. Pode abrir.', idle2: 'É uma linha só, e você já leu. Pode dormir.',
    out: 'Lá fora, {t}. Acordar', name: 'Quem vem lá?', nameP: 'seu nome, ou outro', nameB: 'É assim que me chamam', nameless: 'Alguém', me: 'Sou eu', party: 'Ir para a festa',
    meadow: 'Era uma vez [um castelo|um gramado], e alguém de pé nele, à espera de um leitor.', doll: 'Era {n}, com {h} e {b}, que ia a todo lugar {l}.', doll2: 'Era {n}, com {h} e {b}, que ia a todo lugar {l}.',
    map: '{n} chegou ao Reino de [Abajur|Abajúria], onde [duas|três] estradas davam, cada uma, num problema.', map2: 'De volta à encruzilhada, {n} achou as estradas [mais curtas|no mesmo lugar].', places: { fire: 'O vulcão que não consegue dormir', moon: 'A torre com a lua dentro', sea: 'O farol que apagou' }, done: 'resolvido',
    gap: '{n} subiu a Agulha de Cinzas {l}. No meio do caminho havia [uma vista|um buraco].', bridge: 'Girar a ponte', gapDone: 'E {n} atravessou, por uma ponte que [sempre esteve lá|chegou bem na hora].',
    blade: 'No alto, fincada num [rochedo|pão], estava Caladius, a Lâmina Abençoada.', pull: 'Puxar a espada', yawn: ['A espada saiu, e atrás dela saiu um bocejo de cem anos. {n} cobriu o vulcão com a capa.', 'A espada saiu, e atrás dela saiu um bocejo de cem anos. Num dos mil bolsos havia um travesseiro.', 'A espada saiu, e atrás dela saiu um bocejo de cem anos. {n} tocou baixinho até o vulcão roncar.'],
    giant: 'Atravessado na estrada da torre dormia um gigante [terrível|por terminar].', eyes: 'Trocar os olhos', mouth: 'Trocar a boca', wake: 'Acordar o gigante', giantDone: 'O gigante abriu os olhos que ganhou de {n}, agradeceu e levou {n} o resto do caminho [na cabeça|no ombro].',
    dragon: 'Na torre, um dragão [guardava a|cuidava da] lua.', wings: ['Dar o guarda-chuva', 'Dar a pipa', 'Dar as folhas'], fly: ['Lá se foi o dragão, com a lua no colo. {n} abanou a capa para ele saber onde pousar.', 'Lá se foi o dragão, com a lua no colo. {n} achou um gancho para ela, no bolso número seiscentos.', 'Lá se foi o dragão, com a lua no colo, e {n} tocou sanfona até ela grudar no céu.'],
    sea: 'O farol estava apagado, e o mar estava [bravo|enrolado num canto].', fold: 'Dobrar a folha', seaDone: 'Era um [navio|barco] de um lugar só, e {n} embarcou {l}.',
    whale: 'Em alto-mar, uma baleia abraçava a luz do farol. Ela [era malvada|tinha medo do escuro].', poke: 'Fazer uma estrela', whaleDone: ['Com cinco estrelas no céu, a baleia devolveu a luz. {n} enrolou a luz na capa, para ela não pegar friagem.', 'Com cinco estrelas no céu, a baleia devolveu a luz. Coube num bolso. Ainda sobraram 999.', 'Com cinco estrelas no céu, a baleia devolveu a luz e foi cantarolando com a sanfona até a praia.'],
    feast: 'Em Abajúria deram a {n} o nome de {title}, com uma festa que durou [três dias|até a cola secar].', next: 'Virar a página',
    door: 'Na última página havia uma porta e, do outro lado dela, [o fim|uma biblioteca].', back: 'Passar pela porta', stay: 'Ficar mais um pouco', folded: 'Ele mesmo dobrou as colinas, uma por uma.',
    q: 'Foi bom? Diga o que faltou. Eu estudo de dia, com os livros daqui.', margin: 'Escreva na margem', ph: 'da próxima vez eu queria…', give: 'Deixar na página', read: 'Vou ler isso três vezes e treinar.', none: 'Não faltou nada? Eu vou achar alguma coisa.', nothing: 'Não faltou nada', sign: 'O Guardião do Livro', soon: 'Volte logo.', shut: 'Fechar o livro',
    after: 'Quem fecha o livro apaga as páginas. Lá dentro ficou uma linha só, de novo.', priv: 'O nome e os bilhetes ficam só neste navegador.', wipe: 'Fazer ele me esquecer', wiped: 'Ele esqueceu. Vai ficar igualmente feliz em ver você.', asked: 'Você pediu “{w}”. Ainda estou aprendendo como se faz.', again: 'Abrir de novo', file: 'Ler a ficha', woke: 'Você acordou na biblioteca, com a bochecha na página.', card: 'Você se lembra de tudo. Embaixo do seu cotovelo há um cartão: “Biblioteca do Sítio-12. Anote o que sonhou em até 48 horas.”', slept: ['Pareceu uma tarde.', 'Pareceu um verão inteiro.', 'Pareceram três verões.', 'Pareceram anos.'], slept2: 'Agora: {t}.',
  },
}
export const HERE: Text[] = [
  x('You open the green book, read its one line and fall asleep. In the dream the Book Keeper makes a story up as you go: give a name, turn the flaps to make your hero, and touch the paper pieces to help. At the end, go back through the door.', 'Você abre o livro verde, lê a única linha e dorme. No sonho, o Guardião do Livro inventa uma história na hora: dê um nome, vire as tiras para montar o herói e toque nas peças de papel para ajudar. No fim, volte pela porta.'),
  x('The little window at the top shows the library where you are asleep. Touch it, or press Esc, to wake up at any moment. With the keyboard: Tab to a piece, Enter to use it.', 'A janelinha no alto mostra a biblioteca onde você está dormindo. Toque nela, ou aperte Esc, para acordar a qualquer momento. No teclado: Tab até a peça, Enter para usar.'),
]
export const FILE = {
  about: [
    x('A green hardcover with no title. Whichever page you open it at says that a hero is born, and every other page is blank. Close it and it starts over. That night, whoever read it dreams of an adventure in which they are the hero.', 'Um livro verde de capa dura, sem título. Na página em que se abre está escrito que nasce um herói, e todas as outras estão em branco. Fechou, começa de novo. Naquela noite, quem leu sonha com uma aventura em que é o herói.'),
    x('In every dream there is a bearded man in a green cloak, the Book Keeper, who says he is the book. He builds the land out of the reader’s own imagination, enjoys it a great deal, and asks people to visit again. He can do it from any distance once the line has been read.', 'Em todos os sonhos aparece um homem de barba e capa verde, o Guardião do Livro, que diz ser o próprio livro. Ele monta a terra com a imaginação de quem lê, se diverte muito com isso e pede que voltem. Depois de lida a frase, ele consegue fazer isso de longe.'),
    x('Pain is dulled, everything is remembered, and time runs differently: a dream may last two hundred years while the reader sleeps through a single day. That happened once, to a professor. He woke up, and he did not survive coming back. It broke the Keeper’s heart, and for weeks every page was wet and said sorry.', 'A dor chega fraca, tudo fica na memória e o tempo corre de outro jeito: o sonho pode durar duzentos anos enquanto a pessoa dorme um dia só. Isso aconteceu uma vez, com um professor. Ele acordou e não sobreviveu à volta. O Guardião ficou arrasado, e por semanas todas as páginas ficaram molhadas, pedindo desculpa.'),
  ],
  contain: [
    x('It started in a locked cupboard. The Keeper asked, in a dream, to be moved somewhere with many books, preferably fiction, so that he could get better at this. Tests showed no danger, and he now lives behind the desk of the main library at Site-12.', 'No começo ficava num armário trancado. O Guardião pediu, num sonho, para ir a um lugar com muitos livros, de preferência de ficção, para melhorar no que faz. Os testes não mostraram perigo, e hoje ele mora atrás do balcão da biblioteca principal do Sítio-12.'),
    x('Staff of level 2 may borrow it if they are well. Afterwards they write down what they dreamt in the next 48 hours, and talk to a psychologist.', 'Quem é de nível 2 pode pegar, se estiver bem. Depois anota o que sonhou nas 48 horas seguintes e passa por uma conversa com a psicologia.'),
  ],
}
