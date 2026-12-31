// SCP-1867: everything that is said or written in the reading room. The five expeditions are ours, told in his manner.
// The rule comes from the file: nothing he says counts without two other sources. His own journal tells the truth and is
// still his, so it never fills a line. The two papers that do fill them agree with each other and correct one word of his.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** What the slug does while he says what he is doing. */
export type Act = 'still' | 'go' | 'munch' | 'lift' | 'turn' | 'near' | 'warm' | 'away'
export type Gift = 'cane' | 'hat' | 'lens' | 'rug' | 'tea'
export type Look = 'receipt' | 'telegram' | 'letter' | 'note' | 'journal' | 'flower' | 'lab' | 'book' | 'plate' | 'jar' | 'cathedral' | 'poster' | 'register' | 'novel'
export interface Piece {
  k: string
  look: Look
  /** On the drawer, once it was opened. Nine letters at most. */
  tag: Text
  head: Text
  body: Text
  /** Fills a line of the sheet: what it says, in a few words. */
  gist?: Text
  /** Does not: why. */
  why?: Text
  /** What he says when it comes out. */
  say: Text
  /** Newer than 1910: his gills open and he talks about something else. */
  late?: true
}
export interface Story {
  k: string
  gift: Gift
  title: Text
  /** Three lines before the claim. He asks for the gift between the second and the third. */
  tell: [Text, Text, Text]
  acts: [Act, Act, Act, Act]
  ask: Text
  thanks: Text
  /** The line that grows every time he tells the story again. */
  claim: [Text, Text, Text]
  /** The word that grows, as the sheet has it, and as he dictates it. */
  word: [Text, Text, Text]
  mine?: [Text, Text, Text]
  /** What the two papers say instead. */
  fix: Text
  /** The clerk's sentence. [..] can be crossed out; {w} is the word above. */
  sheet: Text
  proof?: Text
  pieces: [Piece, Piece, Piece, Piece, Piece]
  reply: Text
  his: Text
  theirs: Text
  /** He made it smaller, not bigger. */
  less?: true
}

const journal = x('In his own hand. The rule asks for somebody else.', 'É a letra dele. A regra pede outra pessoa.')

export const STORIES: Story[] = [
  {
    k: 'ice',
    gift: 'cane',
    title: x('The lake that sang', 'O lago que cantava'),
    tell: [
      x('It was the winter of 1881, and Lake Baikal had taken up singing.', 'Era o inverno de 1881, e o lago Baikal tinha dado para cantar.'),
      x('From underneath, you understand. Something down there would hold one note for an hour, and then change it without so much as a cough.', 'Por baixo do gelo, entenda bem. Alguma coisa lá no fundo segurava a mesma nota por uma hora, e depois mudava de nota sem a menor cerimônia.'),
      x('I lay down on the ice and answered with my flute. I play abominably. It was patient with me.', 'Deitei-me no gelo e respondi com a minha flauta. Toco pessimamente. A coisa teve paciência comigo.'),
    ],
    acts: ['go', 'still', 'munch', 'go'],
    ask: x('Forgive me. My cane, if you would be so kind. I never tell this one without it.', 'Perdão. Minha bengala, por obséquio. Esta eu nunca conto sem ela.'),
    thanks: x('Much obliged. Now I am standing properly.', 'Muito agradecido. Agora, sim, estou de pé como se deve.'),
    claim: [
      x('Thirty days I lay there. On the last night it played my own tune back to me, without the mistakes.', 'Fiquei trinta dias deitado ali. Na última noite ela me devolveu a minha própria música, sem os erros.'),
      x('Sixty days I lay there. On the last night it played my own tune back to me, without the mistakes.', 'Fiquei sessenta dias deitado ali. Na última noite ela me devolveu a minha própria música, sem os erros.'),
      x('The whole winter I lay there. On the last night it played my own tune back to me, without the mistakes.', 'Fiquei o inverno inteiro deitado ali. Na última noite ela me devolveu a minha própria música, sem os erros.'),
    ],
    word: [x('thirty days', 'trinta dias'), x('sixty days', 'sessenta dias'), x('the whole winter', 'o inverno inteiro')],
    fix: x('three days', 'três dias'),
    sheet: x('In [1881] he spent {w} lying on the ice of [Lake Baikal], and [something below] played his tune back.', 'Em [1881], passou {w} deitado no gelo do [lago Baikal], e [alguma coisa lá embaixo] tocou a música dele.'),
    pieces: [
      { k: 'receipt', look: 'receipt', tag: x('Receipt', 'Recibo'), head: x('Irkutsk, February 1881', 'Irkutsk, fevereiro de 1881'), body: x('To the English lord: one sledge and two dogs, three days. One stove, borrowed, returned without its door. For the music under the ice there is no charge. Dorzhiev.', 'Ao lorde inglês: um trenó e dois cachorros, três dias. Um fogareiro emprestado, devolvido sem a porta. Pela música debaixo do gelo não se cobra nada. Dorjiev.'), gist: x('sledge for three days', 'trenó por três dias'), say: x('Mr. Dorzhiev. An honest man. The door of the stove is another story.', 'O senhor Dorjiev. Homem honesto. A porta do fogareiro já é outra história.') },
      { k: 'flower', look: 'flower', tag: x('Flower', 'Flor'), head: x('Madeira, 1894', 'Ilha da Madeira, 1894'), body: x('Picked by the road. It turned out to be common.', 'Colhida na beira da estrada. Era bem comum, afinal.'), why: x('Another island, thirteen years later. Nothing about the lake.', 'Outra viagem, treze anos depois. Nada sobre o lago.'), say: x('Madeira! I went for the wine and stayed for the beetles.', 'A Madeira! Fui pelo vinho e fiquei pelos besouros.') },
      { k: 'journal', look: 'journal', tag: x('Journal', 'Diário'), head: x('Journal no. 9', 'Diário nº 9'), body: x('Third day. It has learned my tune, and plays it better than I do. I can no longer feel my ear. We leave in the morning.', 'Terceiro dia. Já aprendeu a minha música, e toca melhor do que eu. Não sinto mais a orelha. Partimos amanhã cedo.'), why: journal, say: x('My own hand. Do notice how firm the strokes are. I was wearing mittens.', 'Minha própria letra. Repare na firmeza do traço. Eu estava de luvas.') },
      { k: 'lab', look: 'lab', tag: x('Report', 'Laudo'), head: x('Laboratory, 2012', 'Laboratório, 2012'), body: x('Journal no. 9. Paper and ink made around 1880. No sign of forgery.', 'Diário nº 9. Papel e tinta fabricados por volta de 1880. Nenhum sinal de falsificação.'), why: x('It proves that the paper is old. It was not at the lake.', 'Prova que o papel é antigo. Ele não esteve no lago.'), late: true, say: x('Two thousand and… Dear me, tea is late today.', 'Dois mil e… Ora, como o chá está atrasado hoje.') },
      { k: 'telegram', look: 'telegram', tag: x('Telegram', 'Telegrama'), head: x('Irkutsk, 1881', 'Irkutsk, 1881'), body: x('ENGLISHMAN THREE DAYS ON THE ICE STOP LAKE IS ANSWERING HIM STOP PLEASE SEND DRY SOCKS STOP', 'INGLÊS HÁ TRÊS DIAS NO GELO PT LAGO ESTÁ RESPONDENDO PT FAVOR MANDAR MEIAS SECAS PT'), gist: x('three days on the ice', 'três dias no gelo'), say: x('I never learned who sent it. The socks arrived.', 'Nunca soube quem mandou. As meias chegaram.') },
    ],
    reply: x('Three, thirty. The cold makes a day considerably longer.', 'Três, trinta. O frio estica muito os dias.'),
    his: x('I spent {w} upon the ice of Lake Baikal and taught it a tune. It had talent. I had a flute.', 'Passei {w} no gelo do lago Baikal e ensinei a ele uma música. Ele tinha talento. Eu tinha uma flauta.'),
    theirs: x('Three days. The stove came home without its door. Something under the ice did play the tune: two people heard it who had no reason to flatter him.', 'Três dias. O fogareiro voltou sem a porta. Alguma coisa debaixo do gelo tocou mesmo a música: ouviram duas pessoas que não tinham por que agradá-lo.'),
  },
  {
    k: 'duel',
    gift: 'hat',
    title: x('The matter of the fern', 'O caso da samambaia'),
    tell: [
      x('Padua, 1888. Professor Malaspina had called my fern a moss. In print.', 'Pádua, 1888. O professor Malaspina tinha chamado a minha samambaia de musgo. Por escrito.'),
      x('I should explain that this fern walked. It crossed the greenhouse by night, and by morning it was in somebody else’s pot.', 'Devo explicar que essa samambaia andava. De noite ela atravessava a estufa, e de manhã estava no vaso de outra planta.'),
      x('So I sent him my glove, and he sent it back, darned. For a scoundrel he was a very courteous man.', 'Mandei-lhe a minha luva, e ele a devolveu cerzida. Para um canalha, era um homem muito cortês.'),
    ],
    acts: ['still', 'go', 'lift', 'still'],
    ask: x('One moment. My hat. A man cannot be insulted bareheaded.', 'Um momento. Minha cartola. Ninguém pode ser insultado de cabeça descoberta.'),
    thanks: x('Ah. It still fits.', 'Ah. Ainda serve.'),
    claim: [
      x('We met at dawn, in the rain, with swords. I touched him at the second pass.', 'Encontramo-nos ao amanhecer, na chuva, de espada na mão. Toquei-o no segundo golpe.'),
      x('We met at dawn, in the rain, with sabres, on horseback. I touched him at the second pass.', 'Encontramo-nos ao amanhecer, na chuva, a cavalo, de sabre na mão. Toquei-o no segundo golpe.'),
      x('We met at dawn, in the rain, with one cannon each. I touched him at the second pass.', 'Encontramo-nos ao amanhecer, na chuva, com um canhão para cada um. Toquei-o no segundo golpe.'),
    ],
    word: [x('with swords', 'de espada na mão'), x('with sabres, on horseback', 'a cavalo, de sabre na mão'), x('with one cannon each', 'com um canhão para cada um')],
    fix: x('with umbrellas', 'de guarda-chuva na mão'),
    sheet: x('In [Padua], in [1888], he fought [Professor Malaspina] {w}, over [a fern that walked].', 'Em [Pádua], em [1888], enfrentou [o professor Malaspina] {w}, por causa de [uma samambaia que andava].'),
    pieces: [
      { k: 'book', look: 'book', tag: x('Book', 'Livro'), head: x('The Art of the Sword, 1860', 'A Arte da Espada, 1860'), body: x('Four hundred pages. They are still joined at the edge, as they came from the printer.', 'Quatrocentas páginas. Continuam coladas na borda, como saíram da gráfica.'), why: x('A book about swords. Nobody has opened it.', 'Um livro sobre espadas. Nunca foi aberto.'), say: x('A classic. I know it by heart.', 'Um clássico. Sei de cor.') },
      { k: 'letter', look: 'letter', tag: x('Letter', 'Carta'), head: x('Dear Theodore,', 'Caro Theodore,'), body: x('You went home with my umbrella and I with yours. Yours is bent where you hit me. The fern is in my pot again. Very well, it is a fern. Your friend, Malaspina', 'Você foi embora com o meu guarda-chuva e eu fiquei com o seu. O seu entortou quando me acertou. A samambaia está outra vez no meu vaso. Está bem, é uma samambaia. Seu amigo, Malaspina'), gist: x('hit with an umbrella', 'golpe de guarda-chuva'), say: x('We wrote to each other for years. His handwriting was dreadful, and I miss it.', 'Trocamos cartas durante anos. A letra dele era um horror, e me faz falta.') },
      { k: 'fern', look: 'lab', tag: x('Report', 'Laudo'), head: x('Site greenhouse, 2012', 'Estufa do Sítio, 2012'), body: x('On Monday the fern was in pot 4. This morning it is in pot 7. The door was locked.', 'Na segunda-feira a samambaia estava no vaso 4. Hoje cedo está no vaso 7. A porta estava trancada.'), why: x('The fern does walk. It does not say what they fought with.', 'A samambaia anda mesmo. Mas não diz com que eles brigaram.'), late: true, say: x('Two thousand and twelve what? Never mind. Have you noticed how green the light is in here?', 'Dois mil e doze o quê? Deixe estar. Já reparou como a luz daqui é verde?') },
      { k: 'journal', look: 'journal', tag: x('Journal', 'Diário'), head: x('Journal no. 16', 'Diário nº 16'), body: x('It rained. Neither of us owned a sword, so we used our umbrellas. At the second pass we opened them, and went for coffee.', 'Choveu. Nenhum dos dois tinha espada, então usamos os guarda-chuvas. No segundo golpe resolvemos abri-los e fomos tomar café.'), why: journal, say: x('An umbrella is a sword that has thought of everything.', 'O guarda-chuva é uma espada que pensou em tudo.') },
      { k: 'bill', look: 'receipt', tag: x('Bill', 'Conta'), head: x('Café in Padua, 1888', 'Café em Pádua, 1888'), body: x('Two gentlemen, soaked: two coffees. They had been fencing outside with umbrellas, over a plant. Afterwards they fought over who would pay.', 'Dois senhores encharcados: dois cafés. Tinham duelado na calçada com os guarda-chuvas, por causa de uma planta. Depois brigaram para ver quem pagava.'), gist: x('fencing with umbrellas', 'duelo de guarda-chuva'), say: x('He paid. I have never forgiven him.', 'Quem pagou foi ele. Nunca o perdoei.') },
    ],
    reply: x('Umbrellas. Well, I did say that it was raining.', 'Guarda-chuvas. Bem, eu avisei que chovia.'),
    his: x('I met Professor Malaspina at dawn, {w}, in defence of a fern. We were both magnificent, and rather wet.', 'Encontrei o professor Malaspina ao amanhecer, {w}, em defesa de uma samambaia. Estávamos ambos magníficos, e bastante molhados.'),
    theirs: x('With umbrellas. They stopped at the second pass and went for coffee. The fern walks. Malaspina wrote to him about it for the rest of his life.', 'De guarda-chuva. Pararam no segundo golpe e foram tomar café. A samambaia anda. Malaspina escreveu a ele sobre isso pelo resto da vida.'),
  },
  {
    k: 'fog',
    gift: 'lens',
    title: x('A call in the fog', 'Visita ao nevoeiro'),
    tell: [
      x('The Isle of Skye, 1893. For a week the fog had not left one valley, and all the others were in sunshine.', 'Ilha de Skye, 1893. Fazia uma semana que o nevoeiro não saía de um vale, e em todos os outros havia sol.'),
      x('Now, a fog that will not leave is a fog that lives there. I went in to pay my respects.', 'Ora, nevoeiro que não vai embora é nevoeiro que mora ali. Entrei para me apresentar.'),
      x('I heard it breathing. With every breath the valley went a little whiter.', 'Ouvi a respiração dele. A cada fôlego, o vale ficava um pouco mais branco.'),
    ],
    acts: ['go', 'near', 'still', 'turn'],
    ask: x('Might I trouble you for my lens? I like to see whom I am talking to.', 'Posso pedir a minha lupa? Gosto de ver com quem estou falando.'),
    thanks: x('Splendid. You are a good deal larger than I supposed.', 'Esplêndido. A visita é bem maior do que eu supunha.'),
    claim: [
      x('And there it stood before me, as tall as a cathedral. I took off my hat. One does.', 'E ali estava ele na minha frente, alto como uma catedral. Tirei o chapéu. Era o mínimo.'),
      x('And there it stood before me, as tall as two cathedrals. I took off my hat. One does.', 'E ali estava ele na minha frente, alto como duas catedrais. Tirei o chapéu. Era o mínimo.'),
      x('And there it stood before me, taller than the mountain, and the mountain had noticed. I took off my hat.', 'E ali estava ele na minha frente, mais alto que a montanha, e a montanha já tinha reparado. Tirei o chapéu.'),
    ],
    word: [x('as tall as a cathedral', 'alto como uma catedral'), x('as tall as two cathedrals', 'alto como duas catedrais'), x('taller than the mountain', 'mais alto que a montanha')],
    fix: x('as tall as a teapot', 'alto como um bule'),
    sheet: x('On [Skye], in [1893], he met the animal that [breathes out fog]. It was {w}.', 'Em [Skye], em [1893], encontrou o bicho que [solta nevoeiro pela boca]. Era {w}.'),
    pieces: [
      { k: 'jar', look: 'jar', tag: x('Jar', 'Vidro'), head: x('Opened here in 2012', 'Aberto aqui em 2012'), body: x('Fog. We opened the jar for one second. It took two hours to find the laboratory again.', 'Nevoeiro. Abrimos o vidro por um segundo. Levamos duas horas para achar o laboratório de novo.'), why: x('The fog is real. It does not say how tall the animal was.', 'O nevoeiro existe. Mas não diz a altura do bicho.'), late: true, say: x('Twenty… I believe I shall sit down. I am sitting down. Good.', 'Dois mil… Acho que vou me sentar. Já estou sentado. Ótimo.') },
      { k: 'plate', look: 'plate', tag: x('Plate', 'Chapa'), head: x('Photograph on glass, Skye, 1893', 'Fotografia em vidro, Skye, 1893'), body: x('A small round animal in the heather, beside a teapot. They are the same height. It is breathing out.', 'Um bicho pequeno e redondo no meio do mato, ao lado de um bule. Têm a mesma altura. Ele está soltando o ar.'), gist: x('same height as the teapot', 'da altura do bule'), say: x('It was standing a long way off. The teapot was, too.', 'Ele estava muito longe. O bule também.') },
      { k: 'cathedral', look: 'cathedral', tag: x('Postcard', 'Postal'), head: x('Cologne Cathedral', 'Catedral de Colônia'), body: x('157 metres. Bought at the station, 1890.', '157 metros. Comprado na estação, 1890.'), why: x('This is a real cathedral. It has never been to Skye.', 'Esta é uma catedral de verdade. Nunca esteve em Skye.'), say: x('For comparison. One must be scientific.', 'Para comparação. É preciso ser científico.') },
      { k: 'note', look: 'note', tag: x('Note', 'Bilhete'), head: x('Dunvegan school, 1893', 'Escola de Dunvegan, 1893'), body: x('My pupils measured it while it drank. Nineteen centimetres, the same as the gentleman’s teapot. They would like to know when it is coming back. Morag MacInnes, teacher', 'Meus alunos o mediram enquanto ele bebia água. Dezenove centímetros, a altura do bule do cavalheiro. Querem saber quando ele volta. Morag MacInnes, professora'), gist: x('19 cm, like the teapot', '19 cm, como o bule'), say: x('Miss MacInnes. Her pupils asked better questions than the Royal Society.', 'A senhorita MacInnes. Os alunos dela perguntavam melhor que a Academia inteira.') },
      { k: 'journal', look: 'journal', tag: x('Journal', 'Diário'), head: x('Journal no. 22', 'Diário nº 22'), body: x('It came up to my shin. I took off my hat all the same. We had tea, and it did not care for the biscuits.', 'Batia na minha canela. Tirei o chapéu mesmo assim. Tomamos chá, e ele não quis saber dos biscoitos.'), why: journal, say: x('One’s shin is a relative measure.', 'A canela é uma medida muito relativa.') },
    ],
    reply: x('It carried itself like a cathedral. You would have said the same.', 'Mas o porte era de catedral. No meu lugar, a visita diria o mesmo.'),
    his: x('In the fog of Skye I was received by an animal {w}. I took off my hat. It breathed upon me, very civilly.', 'No nevoeiro de Skye fui recebido por um animal {w}. Tirei o chapéu. Ele soprou em mim, com muita educação.'),
    theirs: x('Nineteen centimetres. A class of children measured it. The fog is its own: there is some in a jar, and it has not settled since 1893.', 'Dezenove centímetros. Quem mediu foi uma turma de crianças. O nevoeiro é dele mesmo: há um pouco num vidro, e não assentou desde 1893.'),
  },
  {
    k: 'echo',
    gift: 'rug',
    title: x('The echo that went first', 'O eco que falava antes'),
    tell: [
      x('The Andes, 1878. There is a pass up there where the echo answers before you speak.', 'Andes, 1878. Existe lá em cima uma passagem onde o eco responde antes de a gente falar.'),
      x('It is most inconvenient. One opens one’s mouth to ask the way, and has already been told.', 'É muito inconveniente. A pessoa abre a boca para perguntar o caminho e já recebeu a resposta.'),
      x('At dusk the snow came, and the echo began saying goodbye to me. I did not care for its tone.', 'No fim da tarde veio a neve, e o eco começou a se despedir de mim. Não gostei do tom.'),
    ],
    acts: ['go', 'munch', 'go', 'still'],
    ask: x('It is the altitude. Would you pass me the rug? It is for my knees.', 'É a altitude. Pode me passar a manta? É para os joelhos.'),
    thanks: x('Better. The knees are always the first to complain.', 'Melhorou. Os joelhos são sempre os primeiros a reclamar.'),
    claim: [
      x('I found the path and crossed alone. On the far side I thought of saying thank you, and heard: “Not at all.”', 'Achei o caminho e atravessei sozinho. Do outro lado pensei em agradecer, e ouvi: “Não há de quê.”'),
      x('I found the path and crossed alone, in the dark. On the far side I thought of saying thank you, and heard: “Not at all.”', 'Achei o caminho e atravessei sozinho, no escuro. Do outro lado pensei em agradecer, e ouvi: “Não há de quê.”'),
      x('I found the path and crossed alone, in the dark, carrying the mule. On the far side I heard: “Not at all.”', 'Achei o caminho e atravessei sozinho, no escuro, carregando a mula. Do outro lado ouvi: “Não há de quê.”'),
    ],
    word: [x('alone', 'sozinho'), x('alone, in the dark', 'sozinho, no escuro'), x('alone, in the dark, carrying the mule', 'sozinho, no escuro, carregando a mula')],
    fix: x('with Casimira Quispe', 'com Casimira Quispe'),
    sheet: x('In [1878], in [the Andes], he crossed {w} the pass where [the echo answers first].', 'Em [1878], nos [Andes], atravessou {w} a passagem onde [o eco responde antes].'),
    pieces: [
      { k: 'journal', look: 'journal', tag: x('Journal', 'Diário'), head: x('Journal no. 5', 'Diário nº 5'), body: x('Mrs. Quispe knew the path. I knew Latin. She tied me to the mule, and I am told that I slept. I owe her the crossing and a hat.', 'Dona Casimira sabia o caminho. Eu sabia latim. Ela me amarrou na mula, e dizem que dormi. Devo a ela a travessia e um chapéu.'), why: journal, say: x('I do mention her in the journal. I mention her distinctly.', 'No diário ela está citada. Citei-a com todas as letras.') },
      { k: 'guide', look: 'note', tag: x('Account', 'Relato'), head: x('Casimira Quispe, guide, 1878', 'Casimira Quispe, guia, 1878'), body: x('One English gentleman taken across the pass, asleep on my mule. The echo said that he would pay late. He paid late.', 'Um cavalheiro inglês levado até o outro lado, dormindo na minha mula. O eco avisou que ele ia pagar atrasado. Pagou atrasado.'), gist: x('she took him across', 'foi ela que o levou'), say: x('The finest guide in the Andes. I was about to say so.', 'A melhor guia dos Andes. Eu ia dizer isso agora mesmo.') },
      { k: 'poster', look: 'poster', tag: x('Poster', 'Cartaz'), head: x('ALONE ACROSS THE ANDES', 'SOZINHO PELOS ANDES'), body: x('A lecture by Lord Blackwood. London, 1880. Tea will be served.', 'Palestra de lorde Blackwood. Londres, 1880. Será servido chá.'), why: x('He wrote the title. That is him again.', 'Quem escreveu o título foi ele. É ele de novo.'), say: x('A full house. Several people stayed awake.', 'Casa cheia. Várias pessoas ficaram acordadas.') },
      { k: 'inn', look: 'register', tag: x('Register', 'Registro'), head: x('Inn below the pass, 1878', 'Pousada ao pé da passagem, 1878'), body: x('Arrived at night: Mrs. Quispe, guide, on foot. One gentleman, tied to her mule, asleep. The echo had already ordered the soup.', 'Chegaram à noite: dona Casimira Quispe, guia, a pé. Um cavalheiro amarrado na mula dela, dormindo. A sopa o eco já tinha pedido.'), gist: x('she came with him, on foot', 'ela veio junto, a pé'), say: x('Excellent soup. Now that I did face alone.', 'Excelente sopa. Essa, sim, eu enfrentei sozinho.') },
      { k: 'lab', look: 'lab', tag: x('Report', 'Laudo'), head: x('Field team, 2012', 'Equipe de campo, 2012'), body: x('We shouted in the pass. The recorder has the echo four seconds before the shout.', 'Gritamos na passagem. No gravador, o eco vem quatro segundos antes do grito.'), why: x('The echo is real. It does not say who crossed.', 'O eco existe. Mas não diz quem atravessou.'), late: true, say: x('A recorder? A charming instrument. My sister played it, until we asked her not to.', 'Gravador? Conheci um. Trabalhava em cobre, homem distinto.') },
    ],
    reply: x('You are quite right. When you write it down, put her name first.', 'Tem toda a razão. Quando for escrever, ponha o nome dela primeiro.'),
    his: x('Casimira Quispe took me over the pass. I also crossed it {w}, and have the poster to prove it.', 'Casimira Quispe me levou até o outro lado. Também atravessei {w}, e tenho o cartaz para provar.'),
    theirs: x('She walked. He slept. The echo does answer first, and about the money it was right. She was paid in 1880, with a hat.', 'Ela foi a pé. Ele foi dormindo. O eco responde antes, de fato, e sobre o dinheiro acertou. Ela recebeu em 1880, com um chapéu junto.'),
  },
  {
    k: 'light',
    gift: 'tea',
    title: x('The light in the bathtub', 'A luz na banheira'),
    tell: [
      x('Horta, in the Azores, 1909. A fisherman sold me a small light in a bucket.', 'Horta, nos Açores, 1909. Um pescador me vendeu uma luzinha dentro de um balde.'),
      x('It lived in sea water, and it brightened when one spoke to it. Latin did nothing. For a novel it lit the whole room.', 'Ela vivia em água do mar, e acendia quando alguém lhe falava. Com latim, nada. Com um romance, iluminava o quarto inteiro.'),
      x('I kept it in the bathtub of the hotel for twenty-one nights. The management was very decent about it.', 'Morou na banheira do hotel por vinte e uma noites. A gerência foi muito compreensiva.'),
    ],
    acts: ['still', 'near', 'still', 'away'],
    ask: x('Would you put a cup of tea here beside me? This one wants a cup of tea.', 'Pode pôr uma xícara de chá aqui ao meu lado? Esta pede um chá.'),
    thanks: x('Thank you. Just there. I am fond of the warmth.', 'Obrigado. Bem aí. Gosto do calorzinho.'),
    claim: [
      x('Then I dropped it in the harbour. Clumsy of me. These things happen.', 'Depois eu a deixei cair no porto. Descuido meu. Acontece.'),
      x('Then I mislaid it in the harbour. Clumsy of me. These things happen.', 'Depois eu a perdi no porto. Descuido meu. Acontece.'),
      x('Then it was stolen from me in the harbour, by a gull. These things happen.', 'Depois ela me foi roubada no porto, por uma gaivota. Acontece.'),
    ],
    word: [x('dropped it', 'deixou-a cair'), x('mislaid it', 'perdeu-a'), x('lost it to a gull', 'perdeu-a para uma gaivota')],
    mine: [x('I dropped it in the harbour', 'Deixei-a cair no porto'), x('I mislaid it in the harbour', 'Perdi-a no porto'), x('A gull took it in the harbour', 'Uma gaivota a levou no porto')],
    fix: x('let it go', 'soltou-a'),
    sheet: x('In [Horta], in [1909], he kept a light in [the bathtub] for [twenty-one nights]. Then he {w} in the harbour.', 'Em [Horta], em [1909], cuidou de uma luz na [banheira] por [vinte e uma noites]. Depois, {w} no porto.'),
    proof: x('You need not check that one. The drawers stick, in this weather.', 'Esta nem precisa conferir. Com este tempo, as gavetas emperram.'),
    pieces: [
      { k: 'novel', look: 'novel', tag: x('Novel', 'Romance'), head: x('Hotel library, Horta', 'Biblioteca do hotel, Horta'), body: x('Swollen with sea water. The bookmark is in the last chapter.', 'Inchado de água do mar. O marcador está no último capítulo.'), why: x('It got wet. It does not say how.', 'Molhou-se. Mas não diz como.'), say: x('Borrowed. I have been meaning to return it.', 'Emprestado. Estou para devolver.') },
      { k: 'journal', look: 'journal', tag: x('Journal', 'Diário'), head: x('Journal no. 35, last page', 'Diário nº 35, última página'), body: x('It had grown dim in the bath. Tonight I let it go. I had meant to say a few words, and read it a chapter instead.', 'Ela andava apagada na banheira. Hoje à noite eu a soltei. Queria dizer algumas palavras, e acabei lendo um capítulo para ela.'), why: journal, say: x('That page is private.', 'Essa página é particular.') },
      { k: 'hotel', look: 'receipt', tag: x('Bill', 'Conta'), head: x('Hotel, Horta, 1909', 'Hotel, Horta, 1909'), body: x('Twenty-one baths not taken. One pair of trousers dried: the guest had sat in the sea to let his light go. He asked for a candle for the room.', 'Vinte e um banhos não tomados. Uma calça posta para secar: o hóspede se sentou no mar para soltar a luz dele. Pediu uma vela para o quarto.'), gist: x('sat in the sea to let it go', 'sentou no mar para soltá-la'), say: x('An excellent hotel. Too observant, perhaps, for a hotel.', 'Excelente hotel. Observador demais, talvez, para um hotel.') },
      { k: 'label', look: 'lab', tag: x('Report', 'Laudo'), head: x('Horta, 2012', 'Horta, 2012'), body: x('The fishermen here talk to the harbour at night. They say that something answers, with light.', 'Os pescadores daqui conversam com o porto à noite. Dizem que alguma coisa responde, com luz.'), why: x('Something is there. It does not say how it got there.', 'Alguma coisa está lá. Mas não diz como foi parar lá.'), late: true, say: x('Still? … I mean, what a very odd label.', 'Ainda? … Quero dizer, que etiqueta esquisita.') },
      { k: 'harbour', look: 'register', tag: x('Log', 'Livro'), head: x('Harbour book, Horta, 1909', 'Livro do porto, Horta, 1909'), body: x('The Englishman came down with a basin and let a light go by the steps. He read aloud to the water until his lamp ran dry. We did not have the heart to charge him.', 'O inglês desceu com uma bacia e soltou uma luz perto da escada. Leu em voz alta para a água até o lampião secar. Ninguém teve coragem de cobrar a taxa.'), gist: x('let a light go by the steps', 'soltou uma luz na escada'), say: x('They were not supposed to be awake.', 'Não era para eles estarem acordados.') },
    ],
    reply: x('Well. It seemed to like being read to. One does, you know, in a small basin, of an evening.', 'Pois é. Ela parecia gostar que lessem para ela. Numa bacia pequena, à noite, faz bem ouvir alguém.'),
    his: x('Kept a small light for twenty-one nights. {w}. Nothing further to report.', 'Cuidei de uma luzinha por vinte e uma noites. {w}. Nada mais a relatar.'),
    theirs: x('He let it go, and read to it from the steps. We read this page to him aloud. He asked for no corrections.', 'Ele a soltou, e leu para ela sentado na escada. Lemos esta página para ele em voz alta. Não pediu nenhuma correção.'),
    less: true,
  },
]

/** What he says besides the stories. Keys are the voice keys, after "1867." */
export const SAY = {
  ahem: x('Ahem.', 'Hum-hum.'),
  far: x('Do come in. And bring the chair closer, I dislike shouting.', 'Entre, entre. E traga a cadeira para perto, não gosto de gritar.'),
  greet: x('Lord Theodore Thomas Blackwood, explorer and naturalist. I would get up, but I have only just sat down.', 'Lorde Theodore Thomas Blackwood, explorador e naturalista. Eu me levantaria, mas acabei de me sentar.'),
  five: x('Five o’clock exactly. I knew you were a person of principle.', 'Cinco em ponto. Eu sabia que a visita era gente de princípios.'),
  back: x('You came back. The last visitor only wanted to know about my diet.', 'A visita voltou. A última só queria saber da minha alimentação.'),
  back2: x('There you are. I have been telling the wall about you.', 'Aí está. Andei falando da visita para a parede.'),
  back3: x('Sit down, sit down. Somebody has been moving my rocks about.', 'Sente-se, sente-se. Andaram mudando as minhas pedras de lugar.'),
  back4: x('I was hoping it would be you.', 'Eu torcia para que fosse a mesma visita.'),
  again: x('I do not believe I have ever told you this one.', 'Esta eu creio que nunca lhe contei.'),
  met: x('How do you do? I do not believe we have met.', 'Muito prazer. Creio que ainda não nos conhecemos.'),
  proof: x('You will want proof. Everybody does here. Open the drawers, I never throw anything away.', 'Vai querer provas. Aqui todo mundo quer. Abra as gavetas, eu nunca joguei nada fora.'),
  one: x('One. They never take my word for it.', 'Um. Nunca se contentam com a minha palavra.'),
  write: x('Would you write it down for me? The pen has grown rather heavy lately.', 'Pode escrever por mim? A pena anda muito pesada ultimamente.'),
  bye: x('Do come again. I am nearly always in.', 'Volte sempre. Eu quase nunca saio.'),
  label: x('…I see. It must be the heat. Go and lie down, and have somebody bring you a strong cup of tea. We shall say no more about it.', '…Entendo. Deve ser o calor. Vá se deitar um pouco e peça um chá bem forte. Não se fala mais nisso.'),
  label2: x('You have been reading labels again. Until tomorrow.', 'Andou lendo etiquetas outra vez. Até amanhã.'),
  // when somebody does not know what to do
  chair: x('Hello? There is a perfectly good chair.', 'Olá? Tem uma cadeira muito boa aí.'),
  pull: x('The brass handles, dear visitor. One pulls.', 'Os puxadores de latão, cara visita. É só puxar.'),
  two: x('They always want two papers that were not written by me. I have never understood why one of me is not enough.', 'Aqui eles sempre querem dois papéis que não sejam meus. Nunca entendi por que um de mim não basta.'),
  word: x('Is one of the words crooked? I was speaking quickly.', 'Alguma palavra ficou torta? Eu estava falando depressa.'),
  stamp: x('The stamp, if you please. I enjoy the noise.', 'O carimbo, por favor. Gosto do barulho.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

export const GIFTS: Record<Gift, { name: Text; give: Text }> = {
  cane: { name: x('cane', 'bengala'), give: x('Lean the cane on the tank', 'Encostar a bengala no aquário') },
  hat: { name: x('top hat', 'cartola'), give: x('Put the hat on the tank', 'Pôr a cartola no aquário') },
  lens: { name: x('lens', 'lupa'), give: x('Stand the lens against the glass', 'Encostar a lupa no vidro') },
  rug: { name: x('rug', 'manta'), give: x('Lay the rug over the corner', 'Pôr a manta no canto do aquário') },
  tea: { name: x('cup of tea', 'xícara de chá'), give: x('Set the tea beside the tank', 'Pôr o chá ao lado do aquário') },
}

export const T = {
  name: x('A Gentleman', 'Um Cavalheiro'),
  room: x('The reading room', 'A sala de leitura'),
  pull: x('Pull the chair closer', 'Puxar a cadeira'),
  push: x('Push the chair back', 'Afastar a cadeira'),
  on: x('Do go on', 'Continue, por favor'),
  species: x('variable neon slug, 11.7 cm', 'lesma-do-mar, 11,7 cm'),
  read: x('Read the label to him', 'Ler a etiqueta para ele'),
  told: x('You read out: “Sir, it says here that you are a sea slug.”', 'Você lê em voz alta: “Aqui diz que o senhor é uma lesma-do-mar.”'),
  slug: x('A small aquarium. A black sea slug with green stripes and an orange edge is crawling over a pale rock.', 'Um aquário pequeno. Uma lesma-do-mar preta, de listras verdes e borda laranja, anda sobre uma pedra clara.'),
  drawer: x('Drawer', 'Gaveta'),
  shut: x('not opened yet', 'ainda fechada'),
  vault: x('Vault 16', 'Cofre 16'),
  put: x('Put it on the sheet', 'Pôr na ficha'),
  keep: x('Back in the drawer', 'Guardar na gaveta'),
  lift: x('Hold it up to the light', 'Erguer contra a luz'),
  dark: x('Dark glass. Against the light there may be something in it.', 'Vidro escuro. Contra a luz deve aparecer alguma coisa.'),
  note: x('Come closer. He speaks softly.', 'Chegue mais perto. Ele fala baixo.'),
  wire: x('TELEGRAPH', 'TELÉGRAFO'),
  // the sheet
  sheet: x('Checking a statement', 'Conferência de relato'),
  rule: x('Nothing he says counts without two other sources.', 'Nada do que ele diz vale sem duas outras fontes.'),
  says: x('He says', 'Ele diz'),
  wait: x('(still talking)', '(ainda falando)'),
  first: x('First source', 'Primeira fonte'),
  second: x('Second source', 'Segunda fonte'),
  cross: x('The two agree with each other, and one word of his does not fit. Cross it out.', 'As duas concordam entre si, e uma palavra dele não bate. Risque.'),
  agree: x('On that, the papers agree with him.', 'Nisso os papéis concordam com ele.'),
  stamp: x('Stamp it', 'Carimbar'),
  marks: [x('CONFIRMED, WITH EXAGGERATIONS', 'CONFIRMADO, COM EXAGEROS'), x('CONFIRMED, WITH ONE OMISSION', 'CONFIRMADO, COM UMA OMISSÃO')],
  hand: x('Write it for him', 'Escrever por ele'),
  // what the slug was seen doing
  obs: x('Watching', 'Observação'),
  still: x('did not move', 'não se mexeu'),
  go: x('crawled {n} mm', 'andou {n} mm'),
  munch: x('is eating', 'está comendo'),
  lift0: x('raised its head', 'levantou a cabeça'),
  turn: x('turned round', 'deu meia-volta'),
  warm: x('went over to the tea', 'foi para perto do chá'),
  away: x('turned to the rock', 'virou-se para a pedra'),
  gills: x('opened its gills wide', 'abriu bem as brânquias'),
  // the thirty-sixth journal
  book: x('Journal no. 36', 'Diário nº 36'),
  told0: x('As he tells it', 'Como ele conta'),
  kept: x('As the drawers have it', 'Como está nas gavetas'),
  walked: x('Distance covered by the lord during this account: {n} cm.', 'Distância percorrida pelo lorde durante o relato: {n} cm.'),
  next: x('The lord is receiving', 'O lorde recebe'),
  before: x('Page before', 'Página anterior'),
  after: x('Page after', 'Página seguinte'),
  shutB: x('Close the journal', 'Fechar o diário'),
}

export const HERE: Text[] = [
  x('Pull the chair close to hear him and bring what he asks for. Then open the drawers, put two papers that are not his on the sheet, and cross out the word that does not fit.', 'Puxe a cadeira para ouvi-lo e leve o que ele pedir. Depois abra as gavetas, ponha na ficha dois papéis que não sejam dele e risque a palavra que não bate.'),
  x('He is heard only from near. Each visit brings another story, and the ones you know grow when he tells them again.', 'Só se ouve o lorde de perto. Cada visita traz outra história, e as que você já conhece crescem quando ele conta de novo.'),
]

export const FILE = {
  about: [
    x('A sea slug of an ordinary species, 11.7 cm long, that speaks by thought. It is heard as far as a normal voice would be. It introduces itself as Lord Theodore Thomas Blackwood, British explorer, talks like an Englishman of the late nineteenth century, and is friendly with everybody.', 'Uma lesma-do-mar de espécie comum, com 11,7 cm, que fala por pensamento. Dá para ouvi-la à distância de uma voz normal. Ela se apresenta como lorde Theodore Thomas Blackwood, explorador britânico, fala como um inglês do fim do século XIX e é simpática com todo mundo.'),
    x('It does not notice, or chooses not to notice, whatever does not add up in its own account, and anything that happened after about 1910.', 'Ela não percebe, ou prefere não perceber, o que não bate no próprio relato, nem nada que tenha acontecido depois de 1910, mais ou menos.'),
    x('Asked for proof, it gave an address in England. The house existed. Under it was a vault with more than three thousand pieces, a library and a laboratory that still worked: plants, insects and animals that nobody had ever described, fossils, globes of other planets.', 'Quando pediram provas, ela deu um endereço na Inglaterra. A casa existia. Embaixo havia um cofre com mais de três mil peças, uma biblioteca e um laboratório que ainda funcionava: plantas, insetos e bichos que ninguém tinha descrito, fósseis, globos de outros planetas.'),
    x('There were also thirty-five handwritten journals, as old as they claim to be. They match what it tells, except that in conversation it exaggerates. Whether there was ever anybody else behind the name, the file does not say.', 'Havia também trinta e cinco diários escritos à mão, tão antigos quanto dizem ser. Eles batem com o que ela conta, só que na conversa ela exagera. Se houve outra pessoa por trás desse nome, a ficha não diz.'),
  ],
  contain: [
    x('A small aquarium, with the care that any slug of the species needs. It may ask for small comforts. The pieces of the collection are in secure storage vault 16.', 'Um aquário pequeno, com os cuidados que qualquer lesma da espécie pede. Ela pode pedir pequenos confortos. As peças da coleção ficam no cofre 16.'),
    x('No person, place or object it describes is investigated before at least two other sources confirm it.', 'Nenhuma pessoa, lugar ou objeto que ela descreva é investigado antes que pelo menos duas outras fontes confirmem.'),
  ],
}
export const OURS = x('The reading room, the five expeditions, the people in them, the papers in the drawers and journal no. 36 are SCPVerse creations. The slug, the vault, the thirty-five journals and the rule of the two sources come from the file.', 'A sala de leitura, as cinco expedições, as pessoas que aparecem nelas, os papéis das gavetas e o diário nº 36 são criação do SCPVerse. A lesma, o cofre, os trinta e cinco diários e a regra das duas fontes vêm da ficha.')
