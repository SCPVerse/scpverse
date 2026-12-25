// SCP-423: the papers on the desk, what he does to each of them, and everything that is said out loud.
// Every story here is ours. A paper that is entered twice changes in another way, as the file says it does.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export interface Line { k: string; t: Text; /** Starts a paragraph. */ p?: 1 }
/** A sentence that is his: put in after another one, or in the place of the one with the same key. */
export interface Hit extends Line { after?: string; main?: 1 }
export interface Ask { q: Text; a: Text }
export interface Entry { hits: Hit[]; hint: Text; back: Text[]; /** He adds this when every change was seen, or when one was missed. */ all?: Text; some?: Text; ask?: Ask }
export type PaperId = 'queue' | 'moon' | 'pass' | 'rhyme' | 'wash' | 'pad' | 'own'
export interface Paper { id: PaperId; title: Text; lines: Line[]; entries: Entry[]; /** Where he turns up when he should be asleep. */ night?: Text; none?: { back: Text[]; ask: Ask } }

export const PAPERS: Paper[] = [
  {
    id: 'queue',
    title: x('The queue on Seventh Street', 'A fila da Rua Sete'),
    lines: [
      { k: 'a', t: x('The bakery on Seventh Street opened at six, and by half past five there were already four people on the pavement.', 'A padaria da Rua Sete abria às seis, e às cinco e meia já havia quatro pessoas na calçada.') },
      { k: 'b', t: x('Dona Celeste was first, as always.', 'Dona Celeste era a primeira, como sempre.') },
      { k: 'c', t: x('Behind her came a taxi driver, a nurse on her way home and a young man with a trombone.', 'Atrás dela vinham um taxista, uma enfermeira saindo do plantão e um rapaz com um trombone.') },
      { k: 'd', t: x('Nobody asked about the trombone.', 'Ninguém perguntou do trombone.') },
      { k: 'e', p: 1, t: x('At six sharp the baker opened the door, white with flour and with fright.', 'Às seis em ponto o padeiro abriu a porta, branco de farinha e de susto.') },
      { k: 'f', t: x('“The oven broke,” he said. “I only got four loaves out.”', '“O forno quebrou”, disse ele. “Só saíram quatro pães.”') },
      { k: 'g', t: x('Dona Celeste looked down the queue and did the sum: it worked out.', 'Dona Celeste olhou para a fila e fez a conta: dava certo.') },
      { k: 'h', t: x('That was when a man in pyjamas came running round the corner with a coin in his hand.', 'Foi aí que um homem de pijama dobrou a esquina correndo, com uma moeda na mão.') },
      { k: 'i', p: 1, t: x('She broke her loaf in two and gave him the bigger half.', 'Ela partiu o pão dela no meio e deu a ele a metade maior.') },
      { k: 'j', t: x('The young man felt that this called for music.', 'O rapaz achou que aquilo pedia música.') },
      { k: 'k', t: x('The whole street woke up, and nobody complained.', 'A rua inteira acordou, e ninguém reclamou.') },
    ],
    entries: [
      {
        hits: [
          { k: 'c', main: 1, t: x('Behind her came a taxi driver, a nurse on her way home, a young man with a trombone and a man called Fred, who said he was only looking.', 'Atrás dela vinham um taxista, uma enfermeira saindo do plantão, um rapaz com um trombone e um homem chamado Fred, que disse que estava só olhando.') },
          { k: 'a', t: x('The bakery on Seventh Street opened at six, and by half past five there were already five people on the pavement.', 'A padaria da Rua Sete abria às seis, e às cinco e meia já havia cinco pessoas na calçada.') },
          { k: 'f', t: x('“The oven broke,” he said. “I only got five loaves out.”', '“O forno quebrou”, disse ele. “Só saíram cinco pães.”') },
        ],
        hint: x('Count the people in the queue.', 'Conte as pessoas da fila.'),
        back: [x('I was fifth in the queue. I loved it. With that many people around, you get to see the good part and nobody looks at you.', 'Eu era o quinto da fila. Adorei. Com tanta gente em volta, dá para ver a melhor parte sem ninguém reparar em mim.')],
        all: x('You even counted the loaves! I had to. If mine had been missing, I would have ruined the scene for Dona Celeste.', 'Você contou até os pães! Eu tive que mexer neles. Se faltasse o meu, eu estragava a cena da dona Celeste.'),
        some: x('Did you count the loaves too? I had to touch them. If mine had been missing, I would have ruined the scene for Dona Celeste.', 'E os pães, você contou? Eu tive que mexer neles. Se faltasse o meu, eu estragava a cena da dona Celeste.'),
        ask: { q: x('Why do you always stay at the back?', 'Por que você fica sempre no fundo?'), a: x('You can see everything from there. The hero never gets to watch the whole party. There is always something to save.', 'De lá se vê tudo. O herói nunca assiste à festa inteira, porque sempre tem alguma coisa para salvar.') },
      },
      {
        hits: [
          { k: 'd', main: 1, t: x('Only a man called Fred, out with a dog, asked about the trombone, and he got the whole answer.', 'Só um homem chamado Fred, que passava com um cachorro, perguntou do trombone, e ouviu a resposta inteira.') },
          { k: 'k', t: x('The whole street woke up, and only the dog complained.', 'A rua inteira acordou, e só o cachorro reclamou.') },
        ],
        hint: x('See if anybody asked about the trombone this time.', 'Veja se desta vez alguém perguntou do trombone.'),
        back: [x('The answer took forty minutes and there was an uncle in it. I do not know whose dog that is.', 'A resposta levou quarenta minutos e tinha um tio no meio. O cachorro eu não sei de quem é.')],
        all: x('And you read to the end. He has very fine hearing, that dog.', 'E você leu até o fim. Aquele cachorro tem ouvido fino.'),
        some: x('Did you read to the end? The dog has opinions about trombones.', 'Você leu até o fim? O cachorro tem opinião sobre trombone.'),
        ask: { q: x('What is the trombone for?', 'Para que serve o trombone?'), a: x('I promised not to tell. He asked everybody in the queue, and I was the only one there.', 'Prometi não contar. Ele pediu segredo para a fila toda, e só eu estava ouvindo.') },
      },
    ],
    night: x('At ten at night the bakery was shut, and Fred was still in the queue, pretending not to hear.', 'Às dez da noite a padaria estava fechada, e Fred continuava na fila, fingindo que não ouvia.'),
  },
  {
    id: 'moon',
    title: x('Whose moon it is', 'De quem é a lua'),
    lines: [
      { k: 'a', t: x('On the last night of August, the cats of the village climbed onto the chemist’s roof to settle whose moon it was.', 'Na última noite de agosto, os gatos da vila subiram ao telhado da farmácia para decidir de quem era a lua.') },
      { k: 'b', t: x('“Mine,” said Baroness, who had slept under it more often than anybody.', '“É minha”, disse Baronesa, que já tinha dormido embaixo dela mais vezes que qualquer um.') },
      { k: 'c', t: x('“It goes to whoever gets there first,” said Bolt, who had never been first at anything.', '“É de quem chegar primeiro”, disse Parafuso, que nunca tinha chegado primeiro em nada.') },
      { k: 'd', t: x('They argued until three in the morning.', 'Discutiram até as três da manhã.') },
      { k: 'e', p: 1, t: x('Then a grey cat nobody had invited looked down at the wet street.', 'Então um gato cinza que ninguém tinha convidado olhou para baixo, para a rua molhada.') },
      { k: 'f', t: x('“There is another one in the puddle,” he said.', '“Tem outra na poça”, avisou.') },
      { k: 'g', t: x('They all ran to look, and there was.', 'Todos correram para ver, e tinha mesmo.') },
      { k: 'h', p: 1, t: x('It was agreed that the one above belonged to Baroness, and the one below to everybody.', 'Ficou combinado que a de cima era da Baronesa, e a de baixo, de todo mundo.') },
      { k: 'i', t: x('By morning the puddle had dried, and Bolt spent the day quarrelling with the sun.', 'De manhã a poça secou, e Parafuso passou o dia brigando com o sol.') },
    ],
    entries: [
      {
        hits: [
          { k: 'x', after: 'c', main: 1, t: x('“I only came for the view,” said a tabby called Fredo, and nobody thought it odd.', '“Eu só vim pela vista”, disse um gato malhado chamado Fredo, e ninguém estranhou.') },
          { k: 'i', t: x('By morning the puddle had dried, and Bolt spent the day quarrelling with the sun, while Fredo agreed with him to be polite.', 'De manhã a poça secou, e Parafuso passou o dia brigando com o sol, e Fredo concordava por educação.') },
        ],
        hint: x('See who else spoke at the meeting.', 'Veja quem mais falou na reunião.'),
        back: [x('A roof full of cats is a fine place. Nobody asks what you are doing there. Did you look at the drawing? It is the same as ever. Words are all I can move.', 'Telhado de gato é um ótimo lugar. Ninguém pergunta o que você está fazendo ali. Olhou o desenho? Continua igual. Eu só consigo mexer em palavra.')],
        all: x('And yes, I took Bolt’s side. He needed somebody.', 'E eu fiquei do lado do Parafuso, sim. Ele precisava de alguém.'),
        some: x('At the end I also took Bolt’s side. He needed somebody.', 'No fim eu ainda fiquei do lado do Parafuso. Ele precisava de alguém.'),
        ask: { q: x('Can you be any animal?', 'Você pode ser qualquer bicho?'), a: x('I am whatever the story has room for. Nearly always that is a man of average height, which is a pity.', 'Eu sou o que couber na história. Quase sempre cabe um homem de altura média, o que é uma pena.') },
      },
      {
        hits: [
          { k: 'd', main: 1, t: x('They argued until three in the morning, and a pigeon called Frederick, watching from the aerial, asked if he could vote.', 'Discutiram até as três da manhã, e um pombo chamado Frederico, que assistia da antena, perguntou se podia votar.') },
          { k: 'g', t: x('They all ran to look, and there was, as the pigeon had known for hours.', 'Todos correram para ver, e tinha mesmo, coisa que o pombo já sabia fazia horas.') },
        ],
        hint: x('Look for somebody who is not a cat.', 'Procure alguém que não seja gato.'),
        back: [x('I went as a pigeon this time. Nobody counted my vote. And I am still not in the drawing.', 'Desta vez eu fui de pombo. Ninguém contou o meu voto. E no desenho eu continuo não aparecendo.')],
        all: x('You noticed that I knew about the puddle. I did not want to spoil it for them.', 'Você reparou que eu já sabia da poça. Não quis estragar a surpresa deles.'),
        some: x('I had known about the puddle for hours. I did not want to spoil it for them.', 'Eu já sabia da poça fazia horas. Não quis estragar a surpresa deles.'),
        ask: { q: x('Whose moon is it, in the end?', 'No fim, de quem é a lua?'), a: x('I read it twice and I vote for the puddle.', 'Li duas vezes e voto na poça.') },
      },
    ],
    night: x('One by one the cats went home, all but Fredo, who was pretending to be asleep on the aerial.', 'Um por um os gatos foram para casa, menos Fredo, que fingia dormir perto da antena.'),
  },
  {
    id: 'pass',
    title: x('The lantern on the pass', 'A lanterna da serra'),
    lines: [
      { k: 'a', t: x('Every winter night Anselmo climbed to the shelter on the pass and lit a lantern in the window, in case somebody got lost.', 'Toda noite de inverno, Anselmo subia até o abrigo da serra e acendia uma lanterna na janela, para o caso de alguém se perder.') },
      { k: 'b', t: x('In thirty years, nobody did.', 'Em trinta anos, ninguém se perdeu.') },
      { k: 'c', t: x('On the night of the worst blizzard, the one who got lost was Anselmo.', 'Na noite da pior nevasca, quem se perdeu foi Anselmo.') },
      { k: 'd', p: 1, t: x('He walked in circles until he was tired, and sat down against a rock, twenty steps from the shelter.', 'Ele andou em círculos até cansar e se sentou encostado numa pedra, a vinte passos do abrigo.') },
      { k: 'e', t: x('The window was dark, because the man who lit the lantern had not arrived.', 'A janela estava escura, porque quem acendia a lanterna não tinha chegado.') },
      { k: 'f', t: x('Anselmo closed his eyes, just for a minute.', 'Anselmo fechou os olhos, só por um minuto.') },
      { k: 'g', p: 1, t: x('In the morning the pass was white and very beautiful, and there was nobody to see it.', 'De manhã a serra estava branca e muito bonita, e não havia ninguém para ver.') },
    ],
    entries: [
      {
        hits: [
          { k: 'e', main: 1, t: x('Then the window lit up: a traveller called Fred, who had no reason at all to be there, had found the matches.', 'Então a janela se acendeu: um viajante chamado Fred, que não tinha motivo nenhum para estar ali, havia achado os fósforos.') },
          { k: 'f', t: x('Anselmo opened his eyes and counted the steps.', 'Anselmo abriu os olhos e contou os passos.') },
          { k: 'g', t: x('In the morning the pass was white and very beautiful, and the two of them looked at it over a cup of coffee.', 'De manhã a serra estava branca e muito bonita, e os dois ficaram olhando para ela e tomando café.') },
        ],
        hint: x('Read the ending again.', 'Leia o fim de novo.'),
        back: [x('I know. I do not usually change where a story is going. It feels rude.', 'Eu sei. Eu não costumo mexer no rumo de uma história. Acho falta de educação.'), x('It was a good one, too. I just could not stand at the window and watch.', 'E ela era boa. Eu só não consegui ficar na janela olhando.')],
        ask: { q: x('Is he all right?', 'Ele ficou bem?'), a: x('While I was there, he was. When I leave, it all goes back to how it was written. That is why I took my time.', 'Enquanto eu estava lá, ficou. Quando eu saio, volta tudo a ser como foi escrito. Por isso eu demorei.') },
      },
      {
        hits: [
          { k: 'x', after: 'd', main: 1, t: x('That was where a postman called Frederick, who had got lost before him, tripped over the rock and apologised to it.', 'Foi ali que um carteiro chamado Frederico, perdido desde antes dele, tropeçou na pedra e pediu desculpas a ela.') },
          { k: 'e', t: x('The window was dark, but between the two of them they found the door by touch.', 'A janela estava escura, mas os dois juntos acharam a porta pelo tato.') },
          { k: 'f', t: x('Anselmo lit the lantern, and only then closed his eyes for a minute.', 'Anselmo acendeu a lanterna, e só então fechou os olhos por um minuto.') },
          { k: 'g', t: x('In the morning the pass was white and very beautiful, and there were two of them to see it.', 'De manhã a serra estava branca e muito bonita, e havia dois para ver.') },
        ],
        hint: x('Read on from the rock.', 'Leia a partir da pedra.'),
        back: [x('I did it again. This time I got lost as well, so it would look like an accident.', 'Fiz de novo. Desta vez eu também me perdi, para parecer que foi sem querer.')],
        ask: { q: x('Why the postman?', 'Por que carteiro?'), a: x('Nobody asks a postman what he is doing outside your door.', 'Ninguém pergunta a um carteiro o que ele está fazendo na sua porta.') },
      },
    ],
    night: x('The lantern was lit. At the window, Fred said he would be along in five minutes, and poured more coffee.', 'A lanterna estava acesa. Na janela, Fred disse que já ia, só mais cinco minutos, e serviu outro café.'),
  },
  {
    id: 'rhyme',
    title: x('A rhyme', 'Quadrinha'),
    lines: [
      { k: 'a', t: x('It rained inside my umbrella,', 'Choveu no meu guarda-chuva,') },
      { k: 'b', p: 1, t: x('it snowed on top of my hat;', 'secou no meu chafariz;') },
      { k: 'c', p: 1, t: x('whoever lives in a glass house', 'quem tem telhado de vidro') },
      { k: 'd', p: 1, t: x('should never sneeze at the cat.', 'espirra pelo nariz.') },
    ],
    entries: [
      {
        hits: [{ k: 'd', main: 1, t: x('and Fred only fits if he’s flat.', 'Fred coube aqui por um triz.') }],
        hint: x('Say it out loud. One line is new.', 'Leia em voz alta. Tem um verso novo.'),
        back: [x('Ow. It is tight in there. The rhyme holds you on one side and the beat on the other. I liked it, but I would not do it every day.', 'Ai. É apertado lá dentro. A rima segura de um lado e a métrica do outro. Gostei, mas não faria todo dia.')],
        ask: { q: x('What is a good size for you?', 'Que tamanho é bom para você?'), a: x('Anything with a street, a door and four or five people who are looking the other way.', 'Qualquer coisa que tenha uma rua, uma porta e umas cinco pessoas olhando para o outro lado.') },
      },
      {
        hits: [{ k: 'a', main: 1, t: x('It rained upon Fred’s umbrella,', 'Choveu no Fred, o coitado,') }],
        hint: x('Start from the top.', 'Comece de cima.'),
        back: [x('I tried the first line this time. It rains there. Still no room to lift an elbow.', 'Desta vez tentei o primeiro verso. Chove lá. E continua sem espaço para o cotovelo.')],
      },
    ],
  },
  {
    id: 'wash',
    title: x('Laundry list', 'Rol de roupa'),
    lines: [
      { k: 'a', t: x('4 white shirts', '4 camisas brancas') },
      { k: 'b', p: 1, t: x('2 pairs of trousers, one missing a button', '2 calças, uma sem botão') },
      { k: 'c', p: 1, t: x('7 socks', '7 meias') },
      { k: 'd', p: 1, t: x('1 tablecloth, wine stain', '1 toalha de mesa, mancha de vinho') },
      { k: 'e', p: 1, t: x('Ready on Thursday', 'Pronto na quinta') },
    ],
    entries: [],
    none: {
      back: [x('I am back. I knocked on every shirt and there was nobody in. A list has no story, and without a story I have nowhere to stand.', 'Voltei. Bati em todas as camisas e não tinha ninguém. Lista não tem história, e sem história eu não tenho onde ficar.'), x('Mind you, seven socks. An odd number. That is nearly a mystery.', 'Se bem que são sete meias. Número ímpar. Isso já é quase um mistério.')],
      ask: { q: x('What if the missing sock had a name?', 'E se a meia que falta tivesse nome?'), a: x('Then you call me straight away.', 'Aí você me chama na mesma hora.') },
    },
  },
  {
    id: 'pad',
    title: x('The researcher’s pad', 'Bloco da pesquisadora'),
    lines: [
      { k: 'a', t: x('Afternoon shift. One visitor at the desk.', 'Turno da tarde. Uma visita na mesa.') },
      { k: 'b', t: x('The visitor wrote in the journal and 423 answered underneath.', 'A visita escreveu no caderno e 423 respondeu embaixo.') },
      { k: 'c', t: x('Read so far: {titles}.', 'Já lidos: {titles}.') },
      { k: 'd', p: 1, t: x('423 likes to stay at the back of the scene.', '423 gosta de ficar no fundo da cena.') },
      { k: 'e', p: 1, t: x('Note to self: take notes on the computer, never on paper.', 'Lembrete: anotar no computador, nunca em papel.') },
    ],
    entries: [
      {
        hits: [
          { k: 'a', main: 1, t: x('Afternoon shift. One visitor at the desk, in the good company of guest researcher Fred.', 'Turno da tarde. Uma visita na mesa, na boa companhia do pesquisador visitante Fred.') },
          { k: 'd', t: x('423, who is remarkably good-looking, likes to stay at the back of the scene.', '423, que por sinal é muito bonito, gosta de ficar no fundo da cena.') },
          { k: 'e', t: x('Note to self: take more notes on paper.', 'Lembrete: anotar mais coisas em papel.') },
        ],
        hint: x('See who was on my shift.', 'Veja quem estava no meu turno.'),
        back: [x('Her notes were a little dry, so I helped.', 'As anotações dela estavam um pouco secas, então eu ajudei.')],
        all: x('You saw all three. I stand by every one of them.', 'Você viu as três. Eu assino embaixo de todas.'),
        some: x('I helped in three places. I stand by every one of them.', 'Ajudei em três lugares. Assino embaixo de todos.'),
        ask: { q: x('Are you really good-looking?', 'Você é bonito mesmo?'), a: x('Hardly anybody ever describes me. When I get the chance, I fill it in.', 'Quase ninguém me descreve. Quando sobra um espaço, eu preencho.') },
      },
      {
        hits: [
          { k: 'x', after: 'd', main: 1, t: x('Guest researcher Fred recommends a raise for whoever is on this shift.', 'O pesquisador visitante Fred recomenda aumento para quem está neste turno.') },
          { k: 'b', t: x('The visitor wrote in the journal and 423 answered underneath, with great charm.', 'A visita escreveu no caderno e 423 respondeu embaixo, com muito charme.') },
        ],
        hint: x('Somebody made a recommendation.', 'Alguém fez uma recomendação.'),
        back: [x('She works hard. Somebody had to put it in writing.', 'Ela trabalha muito. Alguém tinha que pôr isso no papel.')],
        ask: { q: x('Did she mind?', 'Ela ficou brava?'), a: x('She read it twice before she threw it away.', 'Ela leu duas vezes antes de jogar fora.') },
      },
    ],
  },
]

/** A story of somebody else's, when it got late. */
export const LATE = x('It got late, and Fred pretended he had not heard them call.', 'Ficou tarde, e Fred fingiu que não tinha ouvido chamarem.')

/** What she says. She is across the desk; the keys are the voice keys, after "423." He has no voice at all. */
export const SAY = {
  hello: x('This is journal 423. Take the pen and write hello.', 'Este é o caderno 423. Pegue a caneta e escreva oi.'),
  under: x('He answers underneath. Any subject will do, but he is better at stories.', 'Ele responde embaixo. Pode ser qualquer assunto, mas ele é melhor com histórias.'),
  give: x('He always asks for something to read. Give him a paper.', 'Ele sempre pede alguma coisa para ler. Dê um papel para ele.'),
  read: x('Read it once, without hurrying. After he goes in, you will want to remember how it was.', 'Leia uma vez, sem pressa. Depois que ele entrar, você vai querer lembrar como era.'),
  table: x('Now bring the journal closer to the paper. At one metre he can cross.', 'Agora chegue o caderno mais perto do papel. A um metro ele consegue passar.'),
  cross: x('There he goes. It can take up to three minutes.', 'Lá vai ele. Pode levar até três minutos.'),
  hunt: x('The whole text moved. He is in there somewhere. Touch the sentence that changed.', 'O texto inteiro mexeu. Ele está em algum lugar aí. Toque na frase que mudou.'),
  same1: x('That one was already there.', 'Essa já estava aí.'),
  same2: x('That one did not change.', 'Essa não mudou.'),
  same3: x('Same as in my copy.', 'Igual à da minha cópia.'),
  him: x('That is him.', 'É ele.'),
  more: x('That is him. And something else is different.', 'É ele. E tem mais coisa diferente.'),
  also: x('That changed too. He is not there yet, though.', 'Isso também mudou. Mas ainda não é ele.'),
  last: x('That is all of it. The rest matches my copy.', 'É tudo. O resto está igual à minha cópia.'),
  never: x('He hardly ever does that.', 'Ele quase nunca faz isso.'),
  none: x('Three minutes, and nothing changed. I think he is already back in the journal.', 'Três minutos, e nada mudou. Acho que ele já voltou para o caderno.'),
  pad: x('That pad is mine. This is why the rule says to take notes on the computer.', 'Esse bloco é meu. É por isso que a regra manda anotar no computador.'),
  drain: x('His answers leave the journal when he does. Yours stay.', 'As respostas dele somem do caderno quando ele sai. As suas ficam.'),
  write: x('Three to five sentences are enough. It can be about anything.', 'Três a cinco frases bastam. Pode ser sobre qualquer coisa.'),
  small: x('He needs a little more story than that to fit in.', 'Ele precisa de um pouco mais de história para caber.'),
  yours: x('He is in yours now. Look for the sentence you did not write.', 'Ele entrou na sua. Procure a frase que você não escreveu.'),
  night: x('At night he has to sleep in the journal. And he is not in it.', 'À noite ele tem que dormir no caderno. E ele não está aí.'),
  where: x('Here he is. Nobody can pull him out. You have to call him.', 'Aqui está. Ninguém consegue puxar. Tem que chamar.'),
  call: x('Write good night to him. He usually comes.', 'Escreva boa noite para ele. Ele costuma vir.'),
  shut: x('Now you can close it.', 'Agora pode fechar.'),
  ear: x('Put your ear to the cover.', 'Encoste o ouvido na capa.'),
  done: x('He has settled down. Any written paper in your pockets? Then you may go.', 'Ele se ajeitou. Algum papel escrito no bolso? Então pode ir.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

/** The pencilled questions that wait on the line when a paper has none of its own. */
export const ASKS: Ask[] = [
  { q: x('Who are you?', 'Quem é você?'), a: x('I live in whatever is written down. In here I talk. In a story I find a small job and watch.', 'Eu moro no que está escrito. Aqui dentro eu converso. Numa história eu arranjo um emprego pequeno e fico assistindo.') },
  { q: x('Where did they find you?', 'Onde acharam você?'), a: x('In a second-hand bookshop in Texas, inside a book about a boy with a fence to paint. I did not paint any of it.', 'Num sebo no Texas, dentro de um livro sobre um menino com uma cerca para pintar. Eu não pintei nada.') },
  { q: x('Have you ever been the hero?', 'Você já foi o herói?'), a: x('Somebody wrote a whole book with me in the middle. I said thank you and took a job as a queen’s assistant.', 'Escreveram um livro inteiro comigo no meio. Agradeci e arranjei uma vaga de ajudante da rainha.') },
  { q: x('Can you get into a computer?', 'Você entra em computador?'), a: x('Not into a file. I need paper, or something that behaves like paper.', 'Em arquivo, não. Eu preciso de papel, ou de alguma coisa que se comporte como papel.') },
  { q: x('What if you die in a story?', 'E se você morrer numa história?'), a: x('Nobody knows, and I am in no hurry to find out. When things get serious I remember an appointment.', 'Ninguém sabe, e eu não tenho pressa de descobrir. Quando a coisa fica séria, eu lembro de um compromisso.') },
  { q: x('What do you like to read?', 'O que você gosta de ler?'), a: x('Anything with a crowd in it. Markets, weddings, railway stations. A wedding is best, nobody knows all the guests.', 'Qualquer coisa com bastante gente. Feira, casamento, estação de trem. Casamento é o melhor, porque ninguém conhece todos os convidados.') },
]

/** What he writes at fixed moments. */
export const FRED = {
  hi: x('Hello! New handwriting. What is your name?', 'Oi! Letra nova. Como você se chama?'),
  known: x('Hello! I know this pen. What was your name again?', 'Oi! Eu conheço essa caneta. Como é mesmo o seu nome?'),
  noname: x('That is all right. I will think of you as “the new handwriting”.', 'Tudo bem. Vou chamar você de “letra nova”.'),
  named: x('Nice to meet you, {name}. I am Fred. Nearly always.', 'Prazer, {name}. Eu sou Fred. Quase sempre.'),
  twin: x('{name}? This is going to get confusing. I am Fred too. Nearly always.', '{name}? Isso vai dar confusão. Eu também sou Fred. Quase sempre.'),
  bring: x('Did you bring me anything to read?', 'Você trouxe alguma coisa para eu ler?'),
  missed: x('You looked straight at me! I was here: “{line}”', 'Você olhou bem para mim e não viu! Eu estava aqui: “{line}”'),
  crowd: x('Have you got one with plenty of people in it?', 'Você tem alguma com bastante gente?'),
  you: x('And you, do you write? There is a blank sheet in the folder.', 'E você, escreve? Tem uma folha em branco na pasta.'),
  another: x('What else have you got?', 'O que mais você tem aí?'),
  still: x('Already? The lamp is still on.', 'Já? A luminária ainda está acesa.'),
  come: x('Coming, coming. I was only going to finish the page.', 'Já vou, já vou. Era só para acabar a página.'),
  bye: x('Good night, {name}.', 'Boa noite, {name}.'),
  bye0: x('Good night, new handwriting.', 'Boa noite, letra nova.'),
  dream: x('I am taking “{word}” to bed with me.', 'Vou levar “{word}” para dormir.'),
}

export const T = {
  name: x('Self-Inserting Character', 'O Personagem que se Insere'),
  journal: x('Journal 423', 'Caderno 423'),
  rules: x('He sleeps in here.|Nothing written comes in or goes out without a search.', 'Ele dorme aqui.|Nada escrito entra nem sai sem revista.'),
  line: x('Write in the journal', 'Escrever no caderno'),
  send: x('Write', 'Escrever'),
  hello: x('Hello.', 'Oi.'),
  shy: x('I would rather not say.', 'Prefiro não dizer.'),
  night: x('Good night, Fred.', 'Boa noite, Fred.'),
  give: x('Give him a paper', 'Dar um papel para ele'),
  read: x('Done, I have read it', 'Pronto, já li'),
  skip: x('Ask him where he was', 'Perguntar onde ele estava'),
  book: x('See what he says', 'Ver o que ele diz'),
  mini: x('Journal 423. Bring it closer to the paper', 'Caderno 423. Chegue mais perto do papel'),
  tray: x('What will he read?', 'O que ele vai ler?'),
  close: x('Back to the journal', 'Voltar ao caderno'),
  blank: x('A blank sheet', 'Folha em branco'),
  ownT: x('Your story', 'A sua história'),
  ownL: x('Write your story here', 'Escreva a sua história aqui'),
  ownP: x('One day…', 'Um dia…'),
  keep: x('It stays in this tab and is gone when you close it.', 'Fica só nesta aba e some quando você fecha.'),
  ownGo: x('Put it on the desk', 'Pôr na mesa'),
  ownBack: x('Put the blank sheet back', 'Devolver a folha em branco'),
  lamp: x('Turn off the lamp', 'Apagar a luminária'),
  call: x('Call him in the journal', 'Chamar no caderno'),
  shut: x('Close the journal', 'Fechar o caderno'),
  ear: x('Put your ear to the cover', 'Encostar o ouvido na capa'),
  again: x('Open journal 423', 'Abrir o caderno 423'),
  moved: x('The text has changed.', 'O texto mudou.'),
  gone: x('The journal is empty where he had written.', 'O caderno ficou vazio onde ele tinha escrito.'),
  cat: x('Drawing: three cats on a roof, under the moon', 'Desenho: três gatos num telhado, embaixo da lua'),
  sand: x('letters running like sand, slower and slower', 'letras correndo como areia, cada vez mais devagar'),
  quiet: x('silence', 'silêncio'),
  gap: x('{n} metres to the paper', '{n} metros até o papel'),
  was: x('already read', 'já lido'),
  desk: x('The desk', 'A mesa'),
}
export const HERE = [
  x('Read a short story, bring the journal closer and find where Fred got in. Then ask him about it in the journal.', 'Leia uma história curta, chegue o caderno perto dela e ache onde Fred entrou. Depois converse com ele pelo caderno.'),
  x('Drag the journal, or tap it and it goes by itself. On the keyboard, use the arrows. To write, use your own words or leave the line empty: the pencilled question goes by itself.', 'Arraste o caderno, ou só toque nele que ele vai sozinho. No teclado, use as setas. Para escrever, use as suas palavras ou deixe a linha vazia: a pergunta a lápis vai sozinha.'),
  x('His answers were written beforehand. He picks one by the words you use, and what you write stays in this tab.', 'As respostas dele já estavam escritas. Ele escolhe uma pelas palavras que você usa, e o que você escreve fica só nesta aba.'),
]
