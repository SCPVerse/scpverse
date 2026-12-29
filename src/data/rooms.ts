// Every page a visitor can go to, once: a room of the Site. The plan of the Site, "back", the folder and the
// link previews (scripts/previews.mjs) all read this list.
import { ABOUT4000 } from '../views/pages/scp4000-about'
import type { Lang } from '../i18n'
import { scps } from './scps'

type Text = Record<Lang, string>
/** Floors of the Site, from the ground down; the library is the building next door, about the wiki itself. */
export type Floor = 'ops' | 'files' | 'teams' | 'near' | 'far' | 'keter' | 'library'
export interface Room {
  href: string
  name: Text
  /** What it is, for someone who has never been there. */
  line: Text
  floor: Floor
  /** On the door: what you do in there, in a few words. */
  act: Text
}
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const r = (floor: Floor, href: string, act: Text, name: Text, line: Text): Room => ({ floor, href, act, name, line })

export const rooms: Room[] = [
  r('ops', '/', x('Watch the globe', 'Fique de olho no globo'), x('Operations room', 'Sala de operações'), x('A live globe. Wait a moment and an SCP alert goes off', 'Um globo ao vivo. Espere um pouco e um alerta de SCP dispara')),
  r('ops', '/cleaning', x('Clean SCP-173’s cell', 'Limpe a cela do SCP-173'), x('Cell cleaning', 'Limpeza da cela'), x('The floor of SCP-173’s cell is dirty. Read the file and choose how many people go in', 'O chão da cela do SCP-173 está sujo. Leia a ficha e escolha quantas pessoas entram')),
  r('ops', '/dispatch', x('Answer the phone', 'Atenda o telefone'), x('Dispatch room', 'Sala de despacho'), x('The phone rings and you choose which task force goes', 'O telefone toca e você escolhe qual equipe vai')),
  r('ops', '/cameras', x('Watch six cells', 'Vigie seis celas'), x('Camera wall', 'Parede de câmeras'), x('Six cells on screen. Something in one of them changes', 'Seis celas na tela. Alguma coisa muda numa delas')),
  r('ops', '/shift', x('Keep the building lit until six', 'Mantenha o prédio aceso até as seis'), x('The night shift', 'Plantão da noite'), x('One night at the Foundation: phone, cameras, a cell and your report', 'Uma noite na Fundação: telefone, câmeras, uma cela e o seu relatório')),
  r('ops', '/daily', x('Open today’s envelope', 'Abra o envelope de hoje'), x('The case desk', 'Mesa do caso'), x('Something got out tonight. Read what it left behind and say which SCP it was', 'Alguma coisa fugiu esta noite. Veja o que ela deixou para trás e diga que SCP foi')),
  r('ops', '/bench', x('Examine an object', 'Examine um objeto'), x('Examination bench', 'Bancada de exame'), x('Turn an object under the loupe and find what is wrong with it', 'Gire um objeto sob a lupa e ache o que há de errado nele')),
  r('ops', '/taste', x('Answer seven quick questions', 'Responda sete perguntas rápidas'), x('Interview room', 'Sala de entrevista'), x('Choose between two scenes and get three files picked for you', 'Escolha entre duas cenas e receba três fichas para o seu gosto')),

  r('files', '/files', x('Find any SCP', 'Ache qualquer SCP'), x('Files', 'Fichas'), x('9,944 files with a cover each. Search by number, name or theme', '9.944 fichas, cada uma com capa. Procure por número, nome ou tema')),
  r('files', '/tapes', x('Play half a minute of film', 'Assista a meio minuto de filme'), x('Recovered tapes', 'Fitas recuperadas'), x('Half a minute of film for each SCP we made a page for', 'Meio minuto de filme para cada SCP com página nossa')),
  r('files', '/board', x('Find the file somebody tore off', 'Ache a ficha que arrancaram'), x('The red string', 'O fio vermelho'), x('A file was torn off the cork board. Find the names missing from the records and the string takes you to it', 'Arrancaram uma ficha do quadro de cortiça. Descubra os nomes que sumiram dos recibos, e o fio leva até ela')),
  r('files', '/trails', x('Read files in a good order', 'Leia fichas numa boa ordem'), x('Reading trails', 'Trilhas de leitura'), x('Short routes: to laugh, to cry, to lose sleep, or to follow one story', 'Percursos curtos: para rir, para chorar, para não dormir ou para seguir uma história')),
  r('files', '/second', x('Listen to who was there', 'Ouça quem estava lá'), x('The second account', 'O segundo relato'), x('A witness tells it differently. Find where the story breaks', 'Uma testemunha conta de outro jeito. Ache onde a história não bate')),
  r('files', '/compare', x('Fill a house with SCPs', 'Encha uma casa de SCPs'), x('The house you filled', 'A casa que você montou'), x('Choose who lives in each room, spend one night there and see how the house wakes up', 'Escolha quem mora em cada cômodo, passe uma noite lá e veja como a casa amanhece')),
  r('files', '/create', x('Open the crate that came tonight', 'Abra a caixa que chegou esta noite'), x('Something has arrived', 'Alguma coisa chegou'), x('Draw what was inside, test it in your own words and the file writes itself', 'Desenhe o que havia dentro, teste com as suas palavras e a ficha se escreve')),
  r('files', '/night', x('Put five folders back', 'Guarde cinco pastas'), x('The archive at night', 'O arquivo, à noite'), x('Five folders are out of their drawers, and the woman on the phone is alone. She says so', 'Cinco pastas estão fora das gavetas, e a moça do telefone trabalha sozinha. É o que ela diz')),
  r('files', '/depot', x('Put your hand in the box', 'Enfie a mão na caixa'), x('Lost and found', 'Achados e perdidos'), x('Ten odd things that never got a number. Pull one out and play with it', 'Dez coisas estranhas que nunca ganharam número. Puxe uma e mexa nela')),
  r('files', '/tale/bees', x('Read what the bee lets you', 'Leia o que a abelha deixa'), x('Bees, a tale', 'Abelhas, um conto'), x('A diary covered in black ink. You can only read through a hole in the shape of a bee', 'Um diário coberto de tinta preta. Só dá para ler por um furo em forma de abelha')),

  r('teams', '/mtf', x('Open the lockers', 'Abra os armários'), x('Mobile Task Forces', 'Forças-tarefa móveis'), x('Who the Foundation sends when something gets out', 'Quem a Fundação manda quando alguma coisa escapa')),
  r('teams', '/factions', x('Knock on ten doors', 'Bata em dez portas'), x('The other groups', 'As facções'), x('Ten doors: collectors, cultists, artists and a toy maker', 'Dez portas: colecionadores, fanáticos, artistas e um fabricante de brinquedos')),
  r('teams', '/seized', x('Read other people’s papers', 'Leia papéis dos outros'), x('Seized papers', 'Documentos apreendidos'), x('What the other groups write when nobody is looking', 'O que os outros grupos escrevem quando ninguém está olhando')),
  r('teams', '/site/43', x('Take the lift down', 'Desça de elevador'), x('Inside Site-43', 'Por dentro do Site-43'), x('Take the lift down one kilometre of rock', 'Desça de elevador por um quilômetro de rocha')),
  r('teams', '/owners', x('See one umbrella through ten pairs of eyes', 'Veja um guarda-chuva com dez olhares'), x('One object, ten owners', 'Um objeto, dez donos'), x('The same umbrella, described by ten groups', 'O mesmo guarda-chuva descrito por dez grupos')),

  r('library', '/timeline', x('See the wiki year by year', 'Veja a wiki ano a ano'), x('Timeline of the wiki', 'Linha do tempo da wiki'), x('From the first post in 2007 to the files people love today', 'Da primeira postagem, em 2007, às fichas mais queridas de hoje')),
  r('library', '/years', x('Catch up on what you missed', 'Veja o que você perdeu'), x('What year did you stop?', 'Em que ano você parou?'), x('Tear the calendar back and see what you missed', 'Arranque as folhas do calendário e veja o que perdeu')),
  r('library', '/archive', x('See seals and who drew them', 'Veja selos e quem desenhou'), x('Insignia archive', 'Arquivo de insígnias'), x('Seals and marks from the wiki, with their authors', 'Selos e marcas da wiki, com os autores')),
]

/** The hand-made SCP pages. Name and hook come from the registry. */
const S = (floor: Floor, act: Text, line: Text) => ({ floor, act, line })
const made: Record<string, ReturnType<typeof S>> = {
  '895': S('far', x('Look through the glass', 'Olhe pelo vidro'), x('A closed coffin. Through the glass there is nothing wrong with it', 'Um caixão fechado. Pelo vidro, não há nada de errado com ele')),
  '173': S('far', x('Do not blink', 'Não pisque'), x('Keep your eyes on the statue. Blink and it comes closer', 'Fique de olho na estátua. Se piscar, ela chega mais perto')),
  '3008': S('far', x('Stay three days in the shop', 'Passe três dias na loja'), x('Walk a furniture shop that never ends. By day you gather, by night you hold the wall', 'Ande por uma loja de móveis que não acaba. De dia você junta, de noite você segura a parede')),
  '087': S('far', x('Go down the stairs', 'Desça a escada'), x('Go down a staircase that does not end, with a lamp that does', 'Desça uma escada que não acaba, com uma lâmpada que acaba')),
  '914': S('near', x('Wind up the machine', 'Dê corda na máquina'), x('Put a thing in the machine, choose a setting, see what comes out', 'Ponha uma coisa na máquina, escolha o ajuste, veja o que sai')),
  '294': S('near', x('Order a cup of anything', 'Peça um copo de qualquer coisa'), x('A coffee machine that serves any liquid you type', 'Uma máquina de café que serve qualquer líquido que você digitar')),
  '079': S('near', x('Talk to it', 'Converse com ele'), x('Talk to a 1978 computer that does not like you', 'Converse com um computador de 1978 que não gosta de você')),
  '1171': S('near', x('Write on the glass', 'Escreva no vidro'), x('Write on a fogged window to someone who hates humans', 'Escreva no vidro embaçado para alguém que odeia humanos')),
  '999': S('near', x('Tickle it', 'Faça cócegas nele'), x('A kind orange slime who likes sad people best', 'Uma gosma laranja e gentil que prefere gente triste')),
  '055': S('keter', x('Read it quickly', 'Leia depressa'), x('A file that vanishes while you read it', 'Uma ficha que some enquanto você lê')),
  '096': S('far', x('Do not look', 'Não olhe'), x('Somebody saw his face and does not know it. Call along the line and get there first', 'Alguém viu o rosto dele e nem sabe. Ligue para quem está na linha e chegue antes')),
  '682': S('keter', x('Suggest a test', 'Proponha um teste'), x('Take something from the bench. It adapts', 'Pegue algo da bancada. Ele se adapta')),
  '049': S('far', x('Sit down with the doctor', 'Sente-se com o médico'), x('One afternoon in his cell. Ask what the Pestilence is, and mind the hand he keeps closed', 'Uma tarde na cela dele. Pergunte o que é a Pestilência e olhe a mão que ele mantém fechada')),
  '106': S('keter', x('Clean the wall', 'Limpe a parede'), x('The page rusts where you touch it, and there is somewhere underneath', 'A página enferruja onde você encosta, e existe um lugar embaixo dela')),
  '3001': S('far', x('Hold on to one thing', 'Segure uma coisa'), x('A page that keeps losing pieces until only you are left', 'Uma página que perde pedaços até restar só você')),
  '2317': S('keter', x('Swipe a badge', 'Passe um crachá'), x('One file, six levels. Each one says the last was a lie', 'Uma ficha, seis níveis. Cada um diz que o anterior mentia')),
  '426': S('near', x('Push down my lever', 'Abaixe a minha alavanca'), x('I am a toaster. Stay and you will understand', 'Eu sou uma torradeira. Fique e você vai entender')),
  '2521': S('keter', x('●●|●●●●●|●●|●', '●●|●●●●●|●●|●'), x('A file with no words, for a good reason', 'Uma ficha sem palavras, por um bom motivo')),
  '4666': S('keter', x('Look out of the window', 'Olhe pela janela'), x('Twelve winter nights in December, a quiet farm the rest of the year', 'Doze noites de inverno em dezembro, uma fazenda quieta no resto do ano')),
  '330': S('near', x('Take a sweet', 'Pegue um doce'), x('A bowl of sweets, a note and nobody around', 'Uma tigela de doces, um bilhete e ninguém por perto')),
  '2295': S('near', x('Tear a corner of the page', 'Rasgue um canto da página'), x('A bear with scissors, thread and a job to do', 'Um urso com tesoura, linha e trabalho a fazer')),
  '1762': S('near', x('Wait beside the box', 'Espere ao lado da caixa'), x('The box opens by itself. What comes out is made of paper', 'A caixa se abre sozinha. O que sai de lá é de papel')),
  '662': S('near', x('Ring the bell', 'Toque o sino'), x('A silver bell. Mr Deeds will bring what you ask, within reason', 'Um sino de prata. O sr. Deeds traz o que você pedir, dentro do razoável')),
  '2006': S('keter', x('Pretend to be scared', 'Finja que está com medo'), x('You took the acting course. Now act', 'Você fez o curso de atuação. Agora atue')),
  '5031': S('keter', x('Pass something through the hatch', 'Passe alguma coisa pela portinhola'), x('A cell with a shadow in it, and a diary of those who feed it', 'Uma cela com uma sombra dentro, e o diário de quem cuida dela')),
  '939': S('keter', x('Listen before you open', 'Escute antes de abrir'), x('Voices ask you to open the door. Not all of them have a pulse', 'Vozes pedem para você abrir a porta. Nem todas têm pulso')),
  '1437': S('near', x('Catalogue what comes out', 'Catalogue o que sai de lá'), x('A hole in the floor. You note down what other worlds send up', 'Um buraco no chão. Você anota o que os outros mundos mandam')),
  '4999': S('keter', x('Sit down for a while', 'Sente-se um pouco'), x('A room, a bed and two chairs. Nothing to win', 'Um quarto, uma cama e duas cadeiras. Nada para vencer')),
  '990': S('keter', x('Go to sleep', 'Durma'), x('One dream a night. He is already sitting there', 'Um sonho por noite. Ele já está sentado lá')),
  '1230': S('near', x('Open the book', 'Abra o livro'), x('A blank book with one line in it. The rest is dreamt', 'Um livro em branco com uma linha só. O resto se sonha')),
  '5000': S('far', x('Put the files in order', 'Ponha os arquivos em ordem'), x('Recordings out of order. What do they have in common?', 'Gravações fora de ordem. O que elas têm em comum?')),
  '093': S('far', x('Hold the disc', 'Segure o disco'), x('The colour depends on who holds it. So does the place', 'A cor depende de quem segura. O lugar também')),
  '3000': S('keter', x('Dive', 'Mergulhe'), x('Three divers go down. Mind the names', 'Três mergulhadores descem. Preste atenção nos nomes')),
  '2950': S('near', x('Show the chair to a class', 'Mostre a cadeira a uma turma'), x('A folding chair and seven new employees. It should not take long', 'Uma cadeira dobrável e sete funcionários novos. Não deve demorar')),
  '348': S('near', x('Eat the soup slowly', 'Tome a sopa devagar'), x('A bowl fills with soup if something hurts. Sometimes there are words at the bottom', 'Uma tigela se enche de sopa se alguma coisa dói. Às vezes tem um recado no fundo')),
  '1370': S('near', x('Lend a voice to a house plant', 'Dê voz a uma planta de vaso'), x('A small robot challenges whatever talks to him, and loses', 'Um robô pequeno desafia tudo o que fala com ele, e perde')),
  '1025': S('near', x('Take notes behind the glass', 'Anote atrás do vidro'), x('Somebody reads a page, and you mark whatever looks like a symptom', 'Alguém lê uma página, e você risca o que parecer sintoma')),
  '085': S('near', x('Draw for Cassy', 'Desenhe para a Cassy'), x('Draw a floor, a door and a bench for a woman who lives on paper', 'Desenhe um chão, uma porta e um banco para uma mulher que mora no papel')),
  '1295': S('keter', x('Pour the coffee', 'Sirva o café'), x('A diner over the road. Four old men at the same table, nine to six', 'Uma lanchonete em cima da estrada. Quatro senhores na mesma mesa, das nove às seis')),
  '507': S('near', x('Fasten something to him', 'Prenda alguma coisa nele'), x('Lunch with a man who may vanish before dessert', 'Almoço com um homem que pode sumir antes da sobremesa')),
  '529': S('near', x('Stroke her', 'Faça carinho nela'), x('A grey cat with no back half. She has not noticed', 'Uma gata cinza sem a metade de trás. Ela não reparou')),
  '105': S('near', x('Take a photo for Iris', 'Tire uma foto para a Iris'), x('She reaches as far as you could from where you stood', 'Ela alcança o que você alcançaria de onde estava')),
  '504': S('near', x('Play a joke to a tomato', 'Toque uma piada para um tomate'), x('Splice the start of one joke to the end of another. The tomato is the judge', 'Emende o começo de uma piada no fim de outra. Quem julga é o tomate')),
  '261': S('near', x('Buy something, any number', 'Compre algo, com qualquer número'), x('A black machine with no window. Nobody fills it, and it always sells you a snack', 'Uma máquina preta sem vidro. Ninguém abastece, e ela sempre vende um lanche')),
  '423': S('near', x('Find Fred in a story', 'Ache o Fred numa história'), x('Bring a journal close to a story and read it again. There is one person too many', 'Chegue um caderno perto de uma história e leia de novo. Tem uma pessoa a mais')),
  '1867': S('near', x('Pull up a chair and listen', 'Puxe a cadeira e escute'), x('He tells an expedition. The drawers of vault 16 tell the rest', 'Ele conta uma expedição. As gavetas do cofre 16 contam o resto')),
  '168': S('near', x('Carry her to the window', 'Leve a calculadora até a janela'), x('A calculator that is slow at sums and wants to see the street', 'Uma calculadora que faz conta devagar e quer ver a rua')),
  '871': S('near', x('Cut today’s cake', 'Corte o bolo de hoje'), x('The crew has to finish it before the door opens. Tomorrow there is another one', 'A equipe precisa acabar com ele antes de a porta abrir. Amanhã tem outro')),
  '3355': S('far', x('Swap two labels', 'Troque duas etiquetas'), x('A forgotten computer that was only given one order', 'Um computador esquecido que só recebeu uma ordem')),
  '073': S('near', x('Hand him a note', 'Entregue um bilhete a ele'), x('Paper turns to dust in his hand, and he remembers every word', 'O papel vira pó na mão dele, e ele lembra de cada palavra')),
  '1342': S('far', x('Turn the record slowly', 'Gire o disco devagar'), x('A copy of one of our probes, sent back by those who heard it', 'Uma cópia de uma sonda nossa, mandada de volta por quem a escutou')),
  '1057': S('near', x('Give him his dinner', 'Dê o jantar dele'), x('An empty tank that eats fifteen kilos of meat and fish a day', 'Um tanque vazio que come quinze quilos de carne e peixe por dia')),
  '1313': S('near', x('Leave the line blank', 'Deixe a linha em branco'), x('A sum in algebra. The answer has fur', 'Uma conta de álgebra. A resposta tem pelo')),
  '3740': S('keter', x('Walk in like a god', 'Entre como se fosse divindade'), x('A god of the wind who believes anything. Do not beat him', 'Um deus do vento que acredita em tudo. Não ganhe dele')),
  '1281': S('far', x('Let go of the button and wait', 'Solte o botão e espere'), x('Somebody very far from home has a message to give', 'Alguém muito longe de casa tem um recado para dar')),
  '1296': S('near', x('Order a llama', 'Encomende uma lhama'), x('They deliver wherever you are, even if you leave', 'Eles entregam onde você estiver, mesmo que você saia')),
  '184': S('far', x('Furnish a shoebox', 'Arrume uma caixa de sapato'), x('A piece of metal that makes the inside of things bigger', 'Uma peça de metal que aumenta o lado de dentro das coisas')),
  '1032': S('near', x('Put the lens on a hand', 'Encoste a lupa num ponteiro'), x('An alarm clock with 26 hands. None of them tells the time', 'Um despertador com 26 ponteiros. Nenhum mostra as horas')),
  '500': S('near', x('Count them in fives', 'Conte de cinco em cinco'), x('A jar that cures any disease. Somebody has to check how many are left', 'Um pote que cura qualquer doença. Alguém precisa conferir quantos restam')),
  '4000': S('far', x('Answer the fire', 'Responda ao fogo'), ABOUT4000),
  '066': S('near', x('Pull a strand', 'Puxe um fio'), x('A ball of yarn that plays notes and gives presents. No scissors, please', 'Um novelo que toca notas e dá presentes. Por favor, nada de tesoura')),
  '179': S('far', x('Follow her arm', 'Siga o braço dela'), x('She stands near the Sun and points at whatever is coming', 'Ela fica perto do Sol e aponta para o que vem vindo')),
  '131': S('near', x('Show them something new', 'Mostre uma coisa nova a eles'), x('Two eyes on wheels, no brakes, who follow whoever is kind', 'Dois olhos com roda e sem freio, que seguem quem é gentil')),
  '1000': S('keter', x('Stick the zip on', 'Cole o zíper'), x('The cutting room, where a real photograph is spoiled until it is funny', 'Sala de montagem. Aqui se estraga uma foto verdadeira até ela ficar engraçada')),
  '033': S('near', x('Tear a sheet, badly', 'Rasgue uma folha bem torta'), x('A number we had missed, kept on paper with no square corner', 'Um número que faltava, guardado em papel sem nenhum canto reto')),
  '1609': S('near', x('Compliment the mulch', 'Elogie a cobertura'), x('A well-kept flower bed. Come in slowly, without your keys', 'Um canteiro bem cuidado. Entre devagar e sem chaves')),
  '1733': S('near', x('Watch the game again', 'Veja o jogo de novo'), x('A tape room with one recorder. Compare two showings and mark what changed', 'Uma sala de fitas com um gravador. Compare duas exibições e marque o que mudou')),
  '1193': S('far', x('Answer the yellow telephone', 'Atenda o telefone amarelo'), x('A man calls every morning. You can say mm-hm, or keep quiet, and he believes both', 'Um homem liga toda manhã. Você pode dizer aham ou ficar em silêncio, e ele acredita nos dois')),
  '701': S('far', x('Whisper the lines', 'Sopre as falas'), x('You are under the stage, with the book. An actress has forgotten her words', 'Você está embaixo do palco, com o livro. Uma atriz esqueceu a fala')),
  '2952': S('near', x('Call the dog', 'Chame o cachorro'), x('A garage with the front end of a very long corgi. He wants to come and does not', 'Uma garagem com a parte da frente de um corgi muito comprido. Ele quer vir e não vem')),
  '1440': S('far', x('Play cards with the old man', 'Jogue cartas com o velho'), x('Three cards each, at a bus station counter, against somebody who cheats', 'Três cartas para cada um, no balcão da rodoviária, contra alguém que rouba')),
  '1983': S('far', x('Turn off the light', 'Apague a luz'), x('In this house light gives the shadows their edges. Put it out and go through', 'Nesta casa a luz dá borda às sombras. Apague e atravesse')),
  '458': S('near', x('Hold the box', 'Segure a caixa'), x('A cardboard box that knows your pizza before you do', 'Uma caixa de papelão que sabe a sua pizza antes de você')),
  '1499': S('far', x('Put on the mask', 'Ponha a máscara'), x('Behind it there are black towers, and the path waits for you', 'Do outro lado dela há torres pretas, e o caminho espera por você')),
  '2337': S('near', x('Put the ear muffs on', 'Ponha os abafadores'), x('A very polite little bird, at ninety decibels', 'Um passarinho muito educado, a noventa decibéis')),
  '005': S('near', x('Find what is a lock in here', 'Ache o que é fechadura aqui'), x('A key that opens anything, once the hand holding it knows what to open', 'Uma chave que abre qualquer coisa, quando a mão que a segura sabe o que abrir')),
  '2256': S('far', x('Draw them without looking', 'Desenhe sem olhar direto'), x('Animals a kilometre tall that walked on the sea and hid from memory', 'Animais de um quilômetro de altura que andavam sobre o mar e fugiam da memória')),
  '038': S('near', x('Hold something against the bark', 'Encoste alguma coisa na casca'), x('A tree that grows another of whatever touches it. Water it with gloves on', 'Uma árvore que dá outro de tudo o que encosta nela. Para regar, só de luva')),
  '738': S('keter', x('Argue with the contract', 'Discuta o contrato'), x('Ask for something, hear the price and dispute every word. You can always get up', 'Peça uma coisa, ouça o preço e discuta cada palavra. Levantar sempre pode')),
  '2602': S('far', x('Tidy up a report', 'Revise um relatório'), x('A building that used to be a library. That is all anybody manages to write here', 'Um prédio que já foi uma biblioteca. É só o que se consegue escrever aqui')),
  '1689': S('near', x('Fetch a kilo of potatoes', 'Busque um quilo de batata'), x('A 45-kilo sack the kitchen uses every day, and it is always just as heavy', 'Um saco de 45 quilos que a cozinha usa todo dia e continua pesado')),
  '003': S('far', x('Take off the glove', 'Tire a luva'), x('The heating went out, and the thing on the table must not get cold', 'O aquecimento apagou, e a coisa na mesa não pode esfriar')),
  '586': S('near', x('Write one line of the inventory', 'Escreva uma linha do inventário'), x('A storeroom at four in the afternoon, and a sheet where the words come out wrong', 'Um depósito às quatro da tarde e uma folha em que as palavras saem trocadas')),
  '002': S('far', x('Compare the photographs of the room', 'Compare as fotos da sala'), x('A lump of flesh the size of a room, with an iron hatch open and a lit flat inside', 'Um caroço de carne do tamanho de um quarto, com uma escotilha de ferro aberta e um apartamento aceso lá dentro')),
  '1845': S('near', x('Ask in the king’s name', 'Peça em nome do rei'), x('A closed forest where a fox who says he is king asks for things on a keyboard', 'Uma floresta fechada onde uma raposa que se diz rei faz pedidos pelo teclado')),
  '015': S('far', x('Put your hand on a pipe and listen', 'Encoste a mão num cano e escute'), x('A warehouse full of pipes that seem to grow while no one is looking', 'Um galpão cheio de canos que parecem crescer quando ninguém olha')),
  '2399': S('far', x('Stand in front of the message', 'Fique na frente da mensagem'), x('A watch at Jupiter, keeping an order from reaching a machine', 'Um plantão em Júpiter, para uma ordem não chegar a uma máquina')),
  '063': S('near', x('Brush through the bathroom wall', 'Escove a parede do banheiro'), x('A doctor stuck outside, and a toothbrush that has to be used every day', 'Um doutor preso do lado de fora e uma escova que precisa ser usada todo dia')),
  '860': S('near', x('Turn the key', 'Vire a chave'), x('A blue key, a door, and a trail eighty centimetres wide', 'Uma chave azul, uma porta e uma trilha de oitenta centímetros')),
  '527': S('near', x('Lower his newspaper', 'Baixe o jornal dele'), x('A man with a fish’s head, in a room where everything has a question tag', 'Um homem com cabeça de peixe, num quarto em que tudo tem etiqueta de pergunta')),
  '2000': S('far', x('Take the extra years off a pine', 'Tire de um pinheiro os anos que sobram'), x('A closed ranger station, and what it puts back when the world ends', 'Um posto da guarda desativado, e o que ele refaz quando o mundo acaba')),
  '978': S('near', x('Take their picture', 'Tire a foto deles'), x('Everyone smiles for the camera. The photo shows what they would rather be doing', 'Todos sorriem para a câmera. A foto mostra o que eles queriam estar fazendo')),
  '2800': S('near', x('Give him a job', 'Dê um serviço a ele'), x('A man who grows spines, two potted cacti and a notice board that has run out of pins', 'Um homem que solta espinhos, dois cactos em vaso e um mural que ficou sem tachinhas')),
  '3309': S('near', x('Tell it another way', 'Conte de outro jeito'), x('Files that go blank overnight. What somebody says in other words stays', 'Fichas que ficam em branco de um dia para o outro. O que alguém conta com outras palavras fica')),
  '1678': S('far', x('Light the street lamps', 'Acenda os lampiões da rua'), x('A second London, one kilometre down, waiting for the end of the world', 'Uma segunda Londres, um quilômetro para baixo, à espera do fim do mundo')),
  '035': S('keter', x('Talk to the mask', 'Converse com a máscara'), x('It is kind, it is clever, and it asks for one small thing. One step back shows the whole room', 'Ela é gentil, inteligente e pede uma coisinha. Um passo para trás mostra a sala inteira')),
  '143': S('far', x('Wait for the wind to pass', 'Espere o vento passar'), x('Pick up petals that cut like razors, slowly, and only while the air is still', 'Recolha pétalas que cortam como navalha, devagar e só com o ar parado')),
  '343': S('near', x('Draw the man you see', 'Desenhe o homem que você vê'), x('An old gentleman, a fire and a pad on the guard’s chair', 'Um senhor, uma lareira e um bloco em cima da cadeira do guarda')),
  '650': S('near', x('Turn your back on it', 'Dê as costas para ela'), x('A black statue with no face that has a new pose for you every time you look again', 'Uma estátua preta sem rosto que tem uma pose nova cada vez que você olha de novo')),
  '018': S('near', x('Drop it from one metre', 'Solte de um metro'), x('A rubber ball that comes back twice as high every time. A still hand only makes it worse', 'Uma bola que volta sempre no dobro da altura. Mão parada só piora')),
  '109': S('near', x('Turn it over and see who gives up first', 'Vire o cantil e veja quem cansa primeiro'), x('An old canteen, two guards who bet you can’t empty it, and a drain', 'Um cantil antigo, dois guardas que duvidam que você esvazie e um ralo')),
  '714': S('near', x('Put the ring on, and take it off', 'Ponha o anel e tire'), x('A jade ring that makes the head too heavy for an order to get in', 'Um anel de jade que deixa a cabeça pesada demais para uma ordem entrar')),
  '120': S('near', x('Step in with both feet', 'Pise com os dois pés'), x('A pink paddling pool that takes one person at a time to the next of eleven places', 'Uma piscina de plástico rosa que leva uma pessoa por vez ao próximo de onze lugares')),
  '169': S('far', x('Follow the crack with chalk', 'Siga a fenda com giz'), x('Islands that move, because they are part of an animal', 'Ilhas que andam, porque são parte de um bicho')),
  '2264': S('far', x('Go in, look, come back', 'Entre, olhe e volte'), x('An iron door that opens with four colours, and a city that has no others', 'Uma porta de ferro que abre com quatro cores, e uma cidade que não tem nenhuma outra')),
  '920': S('near', x('Walk Mr. Lost to Hall 4', 'Leve o Sr. Perdido à Ala 4'), x('A friendly man who never arrives, and a corridor that goes straight ahead', 'Um homem simpático que nunca chega, e um corredor que vai reto')),
}
/** The order of the doors along each corridor. */
const DOORS = ['999', '2800', '2295', '529', '2952', '131', '120', '650', '005', '348', '458', '109', '018', '871', '1689', '1032', '1762', '066', '914', '500', '714', '038', '085', '294', '504', '063', '261', '330', '507', '527', '920', '662', '1867', '105', '978', '073', '343', '1370', '1313', '033', '168', '1296', '079', '1171', '1057', '426', '2950', '1025', '586', '1230', '1193', '1733', '423', '1437', '1440', '173', '087', '1983', '049', '3008', '701', '2264', '184', '015', '096', '895', '3001', '093', '1499', '003', '1678', '5000', '2000', '1342', '2602', '3309', '2256', '169', '179', '1281', '2399', '3355', '002', '1845', '106', '682', '2317', '1295', '055', '2521', '4000', '860', '143', '939', '5031', '1609', '2006', '3740', '738', '035', '2337', '1000', '990', '3000', '4999', '4666']
for (const s of [...scps].sort((a, b) => DOORS.indexOf(a.id) - DOORS.indexOf(b.id))) {
  const m = made[s.id]
  if (s.route && m) rooms.push({ floor: m.floor, act: m.act, href: s.route, name: x(`SCP-${s.id}, ${s.name.en}`, `SCP-${s.id}, ${s.name['pt-BR']}`), line: m.line })
}

export const slug = (href: string) => href.replace(/^\//, '').replace(/\//g, '-') || 'monitor'

/** The name of any path of the site, for "back" and for the visitor's archive. */
export function placeName(path: string, L: Lang): string | null {
  path = path.replace(/^\/play\//, '/scp/')
  const hit = rooms.find((m) => m.href === path)
  if (hit) return hit.href.startsWith('/scp/') ? `SCP-${path.split('/').pop()}` : hit.name[L]
  const own: Record<string, Text> = { '/rooms': x('the Site', 'o Sítio'), '/foundation': x('What the Foundation is', 'O que é a Fundação'), '/first': x('Everything in one minute', 'Tudo em um minuto'), '/words': x('The words of the Foundation', 'As palavras da Fundação'), '/known': x('Where do you know it from?', 'De onde você conhece?'), '/mine': x('My folder', 'Minha pasta'), '/clock-out': x('End of the day', 'Fim do expediente'), '/credits': x('Credits', 'Créditos'), '/coverage': x('What is already here', 'O que já tem no site'), '/support': x('Site accounts', 'Contabilidade do Sítio'), '/contact': x('Gatehouse', 'Portaria'), '/notice': x('Content warnings', 'Avisos de conteúdo') }
  if (own[path]) return own[path][L]
  const m = path.match(/^\/(scp|file)\/(.+)$/)
  if (m) return `SCP-${m[2]}`
  const parent = path.replace(/\/[^/]+$/, '')
  return parent && parent !== path ? placeName(parent === '/tape' ? '/tapes' : parent, L) : null
}
