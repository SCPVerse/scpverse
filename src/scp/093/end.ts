// The page of SCP-093, for whoever never plays: the sheet of whoever checked the tapes, in two columns. What the camera shows is on
// one side; what the person who was there says or does is on the other. They disagree, and nothing on the page says why.
// Five parts, one for each colour the disc took (src/ui/parts.ts). Before the red one, nothing may join the creatures to the people
// on the tape, nor say that the technician came back changed, nor that there was an agent.
import { scpById } from '../../data/scps'
import { tab } from '../../store'
import { cameFrom } from '../../ui/history'
import { partSaved, parts } from '../../ui/parts'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { hrefOf } from '../../data/reads'
import { getLang, type Lang } from '../../i18n'
import { defs, disc } from './art'
import { all, array, city, corner, crossing, face, field, lift, mirror, pendant, roll, room, tubes, wall, window300 } from './end-art'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type Block =
  | { p: Text }
  | { cam?: Text; per?: Text; alone?: true }
  | { pic: string; alt: Text; is?: string }
  | { paper: string; head: Text; lines: Text[]; art?: string }
  | { words: Text[] }
  | { log: [Text | null, Text | null][] }
  | { cut: 'turn' | 'end' }
  | { move: Text }
const p = (en: string, pt: string): Block => ({ p: x(en, pt) })

const OPEN = {
  cam: x('About three hundred people stand around the house, all looking up.', 'Umas trezentas pessoas em pé em volta da casa, todas olhando para cima.'),
  per: x('A prisoner from the second test is at the window. “There’s nothing there.”', 'Uma presa, do segundo teste, está na janela. “Não tem nada ali.”'),
  what: x('She got there through a mirror. Whoever holds this disc of red stone can walk through one. On the other side is an empty country, and the colour of the disc decides where you come out.', 'Ela chegou lá por um espelho. Quem segura este disco de pedra vermelha consegue atravessar um. Do outro lado há um país vazio, e a cor do disco decide em que ponto a pessoa sai.'),
  nav: x('The tests are meant to be read in order.', 'Os testes devem ser lidos em ordem.'),
}
const BLUE: Block[] = [
  p('The disc is 7.62 centimetres across, cut from a red stone like cinnabar, and covered in rings and unknown signs. In a living hand it changes colour. The suspicion is that the colour follows the holder’s regrets: their guilt, or the lack of it.', 'O disco tem 7,62 centímetros. É de uma pedra vermelha parecida com cinábrio, coberta de círculos e sinais desconhecidos. Na mão de alguém vivo, muda de cor. A suspeita é que a cor siga os arrependimentos de quem segura: a culpa, ou a falta dela.'),
  p('It lies on a mirror at all times, with a camera watching. Away from the mirror and out of a hand, it rolls to the nearest thing that reflects, faster and faster, through whatever is in the way. Neither the disc nor the mirror breaks.', 'Fica sempre em cima de um espelho, com uma câmera ligada. Fora do espelho e da mão, rola até a coisa mais próxima que reflita, cada vez mais rápido, e atravessa o que estiver na frente. Nem o disco nem o espelho se quebram.'),
  { pic: 'roll', is: 'low', alt: x('The red disc on a mirror. Behind it, three walls in a row, each with a round hole the size of the disc.', 'O disco vermelho em cima de um espelho. Atrás dele, três paredes em fila, cada uma com um furo redondo do tamanho do disco.') },
  p('How the Foundation got it is not on record. An old document says it was found on the shore of the Red Sea in 1968, giving off a low sigh and a dim blue light.', 'Não há registro de como a Fundação o conseguiu. Um documento antigo diz que ele foi achado na praia do Mar Vermelho em 1968, com um suspiro baixo e um brilho azul.'),
  p('That it opens mirrors was found out by accident. Two members of staff were arguing over who would pay for lunch, one tripped the other, and whoever held the disc went into the mirror.', 'Que ele abre espelhos, descobriram por acaso. Dois funcionários discutiam quem ia pagar o almoço, um derrubou o outro, e quem segurava o disco entrou no espelho.'),
  p('In the tests, whoever goes through wears a harness on 300 metres of cable and a camera, and takes a light, food and water. On this side, a team called Control watches the picture and talks to them. The pistol is handed over only on the other side. Using the disc outside an approved test is harshly punished.', 'Nos testes, quem atravessa vai com um cinto preso a 300 metros de cabo e uma câmera, e leva luz, comida e água. Do lado de cá, uma equipe, o Controle, acompanha a imagem e fala com essa pessoa. A pistola só é entregue do outro lado. Usar o disco fora de um teste aprovado é punido com rigor.'),
  p('The first is D-20384, a prisoner of 34 who had killed someone. In his hand the disc turns blue. He comes out on a plain with no trees and no animals.', 'O primeiro é D-20384, um preso de 34 anos que tinha matado uma pessoa. Na mão dele o disco fica azul. Ele sai numa planície sem árvore nem bicho.'),
  { cam: x('Everything is tinged with blue.', 'Tudo tem um tom azul.'), per: x('“There’s no blue here. There never was.”', '“Aqui não tem azul nenhum. Nunca teve.”') },
  p('Further on, the grass is dying around a hole dug with primitive tools. About 100 metres down there is a concrete corridor with lights on, a bad smell and six doors. A seventh, at the far end, is blocked by metal shelves.', 'Mais adiante, o mato morre em volta de um buraco cavado com ferramenta primitiva. Uns 100 metros abaixo há um corredor de concreto com luz acesa, mau cheiro e seis portas. Uma sétima, lá no fim, está tapada por prateleiras de metal.'),
  p('Somebody has lived in one of the rooms: a bed of old blankets, boxes of cereal, empty bottles, cuttings on the wall. All the cuttings but one crumble at his touch. Then a shriek like grinding metal covers every other sound for three and a half seconds.', 'Alguém morou num dos quartos: há uma cama de cobertores velhos, caixas de cereal, garrafas vazias e recortes na parede. Todos, menos um, viram pó quando ele toca. Então um guincho de metal cobre todos os outros sons por três segundos e meio.'),
  { cam: x('Control asks for nothing: the headsets have been taken off.', 'O Controle não pede nada: tinham tirado os fones.'), per: x('The noise stops. “Can you repeat that?”', 'O barulho para. “Pode repetir o pedido?”') },
  p('The door of the room has started to close by itself. He is told to leave.', 'A porta do quarto começou a se fechar sozinha. Mandam que ele saia dali.'),
  { cam: x('At the end of the corridor, the seventh door is open a crack, and there is a face in it. The door closes without a sound.', 'No fim do corredor, a sétima porta tem uma fresta, e na fresta há um rosto. A porta se fecha sem barulho.'), per: x('He mentions nothing. Control only sees the face later, on the tape.', 'Ele não comenta nada. O Controle só vê o rosto depois, na fita.') },
  p('He forces another door open a little and films what looks like a hand, palm up. Control calls him back. On the way, another 100 metres of cable are suddenly pulled through. It goes slack, then tight.', 'Ele força outra porta até ela ceder um pouco e filma o que parece ser uma mão, com a palma para cima. O Controle manda voltar. No caminho, mais 100 metros de cabo correm de repente. O cabo afrouxa e depois estica.'),
  { cam: x('He is climbing slowly out of the hole. Control tells him to stop.', 'Ele sobe devagar pelo buraco. O Controle manda parar.'), per: x('“I’m not climbing. The rope is pulling me up.”', '“Eu não estou subindo. É a corda que está me puxando.”') },
  p('Up on the plain nothing looks different to him. He had walked to the hole in a straight line. Now more cable is showing, and at one point it turns off at a right angle.', 'Lá em cima, para ele, a planície continua igual. Ele tinha andado até o buraco em linha reta. Agora aparece mais cabo, e num ponto ele dobra em ângulo reto.'),
  { cut: 'turn' },
  { pic: 'field', alt: x('A blue plain. Thirty-seven grey people stand in the grass, facing the camera.', 'Uma planície azul. Trinta e sete pessoas cinzentas estão em pé no mato, de frente para a câmera.') },
  { cam: x('He turns the camera all the way round. Behind him stand 37 people, silent, their features impossible to make out. There is no blue on them.', 'Ele gira a câmera em volta inteira. Atrás dele estão 37 pessoas em pé, caladas, sem que dê para distinguir o rosto. Nelas não há azul.'), per: x('Only one thing seems odd to him: the angle of the cable.', 'Só uma coisa lhe parece estranha: o ângulo do cabo.') },
  p('Control reels in the cable and tells him to follow it back. He starts screaming.', 'O Controle recolhe o cabo e manda que ele volte seguindo a linha. Ele começa a gritar.'),
  { cam: x('There is nothing where he is aiming.', 'Não há nada onde ele aponta.'), per: x('He fires five shots.', 'Ele dá cinco tiros.') },
  p('He makes it back. In the five seconds or so the mirror takes to close, those watching see an immense creature with no face, easily fifty times the size of a person, dragging itself towards them. At least one of them thinks there are bullet marks in the smooth face.', 'Ele consegue voltar. Nos cerca de cinco segundos que o espelho leva para se fechar, quem olha vê uma criatura imensa, sem rosto, facilmente cinquenta vezes maior que uma pessoa, se arrastando na direção deles. Pelo menos um acha que há marcas de tiro na cara lisa.'),
  { pic: 'face', is: 'glass', alt: x('In a mirror, a huge smooth head with no features, and two arms reaching forward over a blue plain.', 'Num espelho, uma cabeça enorme e lisa, sem feições, e dois braços que avançam por uma planície azul.') },
  { paper: 'news', head: x('The cutting he brought back: the capital is clean', 'O recorte que ele trouxe: a capital está limpa'), lines: [
    x('The Most Holy Father of the United Lands of the Son announces that the Blessed Militia has pushed back many of the Unclean. New Rome, the capital, is rid of them, and its people may go home.', 'O Santíssimo Padre das Terras Unidas do Filho anuncia que a Milícia Abençoada fez recuar muitos dos Impuros. Nova Roma, a capital, está livre deles, e quem mora nela pode voltar para casa.'),
    x('Those who live in the countryside must not return to their farms. The Unclean still walk the fields, and go on growing.', 'Quem mora no campo não deve voltar para a fazenda. Os Impuros ainda andam pelas plantações, e continuam crescendo.'),
    x('Some accuse our soldiers of sinning in the homes where they stay. To accuse falsely a man who bears His mark is the gravest of sins, and will be punished.', 'Há quem acuse nossos soldados de pecar nas casas onde se hospedam. Acusar em falso quem traz a marca d’Ele é o mais grave dos pecados, e será punido.'),
  ] },
]
const GREEN: Block[] = [
  p('D-54493, a woman of 23, comes out on an abandoned farm: a ploughed field where nothing grows, the remains of a scarecrow, a two-storey house.', 'D-54493, uma mulher de 23 anos, sai numa fazenda abandonada: um campo arado onde nada cresce, os restos de um espantalho, uma casa de dois andares.'),
  p('Two small bicycles lean against the house. She screams at Control, asking if this is some kind of sick joke. Her crime had involved two children. Control has never seen this place either, and does not know whether the disc is tying her past to it.', 'Duas bicicletas pequenas estão encostadas na casa. Ela grita com o Controle, perguntando se aquilo é brincadeira de mau gosto. O crime dela envolvia duas crianças. O Controle também nunca tinha visto o lugar, e não sabe se o disco liga o passado dela a ele.'),
  p('In the cellar, a hatch opens on to a white concrete shelter with bunks. In it are three skeletons and a diary. On the wall, something the colour of amber has forced the cover of a network socket a little way out.', 'No porão, uma escotilha dá para um abrigo de concreto branco, com beliches. Lá estão três esqueletos e um diário. Na parede, uma coisa cor de âmbar afastou um pouco a tampa de uma tomada de rede.'),
  { cam: x('Someone is looking down at her from the top of the hatch. When she touches the first rung, the figure draws back.', 'Alguém olha para ela do alto da escotilha. Quando ela toca no primeiro degrau, a figura recua.'), per: x('“There’s nothing up there.” She climbs.', '“Não tem nada lá em cima.” Ela sobe.') },
  p('At the top she closes the hatch. Then she freezes.', 'Lá em cima, ela fecha a escotilha. Então para, imóvel.'),
  { cam: x('Control reports no sound.', 'O Controle diz que não há som nenhum.'), per: x('“Are you hearing that?”', '“Vocês estão ouvindo isso?”') },
  p('From the cellar she sees, about 700 metres away, two gigantic creatures crossing the land. They have no face, and their bodies end at the trunk. They pull themselves along on arms that shorten and stretch.', 'Do porão ela vê, a uns 700 metros, duas criaturas gigantes cruzando o campo. Não têm rosto, e o corpo delas acaba no tronco. Elas se puxam com braços que encolhem e esticam.'),
  { pic: 'crossing', is: 'low', alt: x('Far off across a green field, two creatures made of a trunk and long arms drag themselves along, past a ruined scarecrow.', 'Ao longe, num campo verde, duas criaturas feitas só de tronco e braços compridos se arrastam, para lá de um espantalho em ruínas.') },
  p('They take about ten minutes to go out of sight. She begs to come back. Control says no, and orders her into the house.', 'Levam uns dez minutos para sumir. Ela implora para voltar. O Controle nega e manda que entre na casa.'),
  p('Upstairs, she cleans the dust off a bedroom window. About 4 kilometres away there is a city. As she draws back, the camera tilts down.', 'No andar de cima, ela limpa o pó da janela de um quarto. A uns 4 quilômetros há uma cidade. Quando ela recua, a câmera se inclina para baixo.'),
  { pic: 'window300', alt: x('From a window, looking down: about three hundred grey people fill the green field around the house, with their heads tipped back.', 'De uma janela, olhando para baixo: umas trezentas pessoas cinzentas enchem o campo verde em volta da casa, com a cabeça erguida.') },
  { cam: x('About three hundred people stand around the house, all looking up.', 'Umas trezentas pessoas em pé em volta da casa, todas olhando para cima.'), per: x('“There’s nothing there.”', '“Não tem nada ali.”') },
  p('Control tells her to come back, and she agrees at once. Near the way out, a loud groan makes the picture shake. This time the test room hears and feels it too.', 'O Controle manda que ela volte, e ela aceita na hora. Perto da saída, um gemido alto faz a imagem tremer. Desta vez, a sala do teste também o ouve e sente.'),
  { paper: 'diary', head: x('The diary from the shelter', 'O diário do abrigo'), lines: [
    x('My name is Herverf Jakulsiv and I am a farmer. There are four of us: my wife, Opheri, our two children and me.', 'Meu nome é Herverf Jakulsiv e sou lavrador. Somos quatro: minha mulher, Opheri, nossos dois filhos e eu.'),
    x('A soldier came by asking for food and a roof, and gave me this book in return. He told me to get the shelter ready and not to let any other soldier know we live here. In the morning he was gone. We found his clothes and all his gear about a mile off. Him we never found.', 'Passou um soldado pedindo comida e teto, e me deu este livro em troca. Mandou preparar o abrigo e não deixar nenhum outro soldado saber que moramos aqui. De manhã, tinha sumido. Achamos a roupa e todo o equipamento dele a cerca de um quilômetro e meio. Ele, não.'),
    x('One night it reached the house. Not all of us made it to the shelter.', 'Uma noite aquilo chegou à casa. Nem todos nós alcançamos o abrigo.'),
    x('Something seeped through the plug in the wall, with that smell. We kept away from it, and it went as hard as rock.', 'Uma coisa vazou pela tomada da parede, com aquele cheiro. Ficamos longe, e ela endureceu como pedra.'),
    x('There is not enough food. I went up to look. Ten, twenty, thirty of those things with no face, I lost count, all going in a circle around the house. We will not get out of this. I am sorry.', 'A comida não vai dar. Subi para olhar. Dez, vinte, trinta daquelas coisas sem rosto, perdi a conta, todas andando em círculo em volta da casa. Desta não vamos sair. Me perdoem.'),
    x('My grandfather used to say they are everything that was evil in us. He told me: if you see this sign, run, run far, and never go back to where you saw it. It was on the stone he wore around his neck, under his shirt.', 'Meu avô contava que eles são tudo o que havia de mau em nós. Ele me disse: se você vir este sinal, corra, corra para longe, e nunca volte ao lugar onde viu. Estava na pedra que ele usava no pescoço, por baixo da camisa.'),
  ], art: 'pendant' },
  p('Those who reached the shelter never left it. The sign on the grandfather’s stone is one of the deep cuts in the disc.', 'Quem alcançou o abrigo não saiu mais. O sinal da pedra do avô é um dos cortes fundos do disco.'),
]
const VIOLET: Block[] = [
  p('D-84930, a man of 21, had killed a police officer. He comes out in the centre of a big modern city, grey and silent. The cars have no steering wheel, and several are full of a brown mass. He finds a clean one, gets in and shuts the doors.', 'D-84930, um homem de 21 anos, tinha matado um policial. Ele sai no centro de uma cidade grande e moderna, cinza e muda. Os carros não têm volante, e vários estão cheios de uma massa marrom. Ele acha um limpo, entra e fecha as portas.'),
  { cam: x('A face is looking into the car, watching him.', 'Um rosto olha para dentro do carro, observando o homem.'), per: x('He says nothing about it. Control only notices when the tape is reviewed.', 'Ele não fala nada. O Controle só repara quando a fita é revista.') },
  p('Four armed people cross over to join him. He is told to take off the harness, and the cable is wound back in.', 'Quatro pessoas armadas atravessam para acompanhá-lo. Mandam que ele tire o cinto, e o cabo é recolhido.'),
  { cut: 'end' },
  p('They go up to floor 114 of the nearest building. From there they see a city stained with brown, and one of the creatures dragging itself along a raised road.', 'Sobem até o 114º andar do prédio mais próximo. De lá veem uma cidade manchada de marrom e uma das criaturas se arrastando por uma via elevada.'),
  { pic: 'city', alt: x('A violet city of tall buildings, some with brown stains running down them. A creature with no face crawls along a raised road.', 'Uma cidade violeta de prédios altos, alguns com manchas marrons escorridas. Uma criatura sem rosto se arrasta por uma via elevada.') },
  p('Back at the lift, the button for floor 74 is already lit. Nobody had gone near it.', 'De volta ao elevador, o botão do 74 já está aceso. Ninguém tinha chegado perto.'),
  p('On floor 74 they find a doctor’s office. The visitors’ list is dated 1953. Behind a locked door stand six capsules: two broken, one empty, three with people floating in them. The charts say they are there to wash away their sins, in a bath called the Lord’s Tears.', 'No 74 eles encontram um consultório. A lista de visitas tem datas de 1953. Atrás de uma porta trancada há seis cápsulas: duas quebradas, uma vazia e três com gente flutuando dentro. Os prontuários dizem que estão ali para lavar os pecados, num banho chamado Lágrimas do Senhor.'),
  p('D-84930, who had come along quietly, starts to panic in a corner.', 'D-84930, que vinha calado, entra em pânico num canto.'),
  { pic: 'corner', alt: x('The corner of a violet hall. A man is crouching against the wall, and grey people stand around him, leaving a path open in the middle.', 'O canto de um salão violeta. Um homem está agachado contra a parede, e pessoas cinzentas o cercam em pé, com um caminho aberto no meio.') },
  { cam: x('People surround him.', 'Há pessoas em volta dele, por todos os lados.'), per: x('He screams at them. The team leader, in the same room, reports: “He’s alone in the corner.”', 'Ele grita com elas. O chefe da equipe, na mesma sala, informa: “Ele está sozinho no canto.”') },
  { cam: x('The people step aside to let the guard through, and close up again behind him. They do not take their eyes off D-84930.', 'As pessoas abrem caminho para o guarda passar e fecham atrás dele. Não tiram os olhos de D-84930.'), per: x('One of the guards walks over, gets him to his feet and brings him out of the corner.', 'Um dos guardas vai até lá, levanta o homem e o tira do canto.') },
  { paper: 'ledger', head: x('From the doctor’s binder, taken on the way out', 'Da pasta do médico, levada na saída'), lines: [
    x('Patient: Alberious Farafan, farmer.', 'Paciente: Alberious Farafan, lavrador.'),
    x('Says he lost his family to the Unclean. He went to the High Fathers of the city to demand that they answer and pay for it. They deny that there are Unclean outside the Unfertile Lands.', 'Diz que perdeu a família para os Impuros. Foi cobrar dos Altos Padres da cidade que respondessem e pagassem por isso. Eles negam que haja Impuros fora das Terras Inférteis.'),
    x('He struck one of the Fathers, was arrested and sentenced to have his soul cleansed. His family really is missing, so the rest of the sentence was dropped.', 'Bateu num dos Padres, foi preso e condenado a ter a alma lavada. A família dele sumiu mesmo, então o resto da pena foi perdoado.'),
    x('Mixture: 80% Tears. More than I am comfortable with.', 'Mistura: 80% de Lágrimas. Mais do que eu gostaria.'),
  ] },
  p('Out in the street, the creature on the raised road turns its smooth face to them, lifts its head and roars. One arm stretches down to the ground. The team runs. All but one guard get through. D-84930 crosses, and the mirror closes.', 'Na rua, a criatura da via elevada vira a cara lisa para eles, ergue a cabeça e urra. Um braço se estica até o chão. A equipe corre. Todos passam, menos um guarda. D-84930 atravessa, e o espelho se fecha.'),
  p('In the test room he drops the disc, tries to fight his way out and draws his pistol. The team leader kills him.', 'Na sala do teste, ele larga o disco, tenta fugir à força e saca a pistola. O chefe da equipe o mata.'),
  p('To open the mirror again, they need someone in whose hand the disc turns a similar colour. It takes several minutes. On the other side there is a horrible smell, and only the guard’s uniform and belongings.', 'Para abrir o espelho de novo, precisam de alguém em cuja mão o disco fique de uma cor parecida. Levam vários minutos. Do outro lado há um cheiro horrível, e só o uniforme e as coisas do guarda.'),
  p('His camera had gone on filming. It shows him feeling the air for a way back that has closed, then looking up as the creature comes down over him. The picture stays dark for about 65 seconds. Then the creature climbs back on to its road, and goes on the way it was going.', 'A câmera dele tinha continuado a filmar. Mostra o guarda tateando o ar, à procura da passagem que se fechou, e olhando para cima enquanto a criatura desce sobre ele. A imagem fica escura por uns 65 segundos. Depois a criatura sobe de novo na via, e segue na direção em que ia.'),
]
const YELLOW: Block[] = [
  p('Prisoners are not sent any more. A doctor with no crime in his past offers to go, because in his hand the disc turns a new colour.', 'Não mandam mais presos. Um doutor sem crime nenhum no passado se oferece, porque na mão dele o disco toma uma cor nova.'),
  p('He goes without a cable, sure that he will be safe: no creature has been seen inside a building. He comes out among the white cubicles of an office.', 'Ele vai sem cabo, certo de que estará seguro: nenhuma criatura foi vista dentro de um prédio. Sai entre as baias brancas de um escritório.'),
  p('In a cabinet every folder is yellow but seven. Those are blue, with praying hands on them, and he takes them. The computer plays angel bells. He sees no power sockets, and still everything works.', 'Num armário, as pastas são todas amarelas, menos sete. Essas são azuis, com mãos em oração, e ele as leva. O computador toca sinos de anjo. Ele não vê tomada nenhuma, e mesmo assim tudo funciona.'),
  p('The lift goes from 115 down to minus 115. The way back is marked with a traffic cone, and he presses the lowest floor.', 'O elevador vai do 115 ao menos 115. Deixam um cone para marcar a volta, e ele aperta o andar mais baixo.'),
  { pic: 'lift', is: 'lift', alt: x('Inside a yellow lift, fourteen grey people stand around a dark figure, leaving a space around him.', 'Num elevador amarelo, catorze pessoas cinzentas estão em pé em volta de uma figura escura, com um espaço livre ao redor dela.') },
  { move: x('Move the doctor', 'Mexa o doutor de lugar') },
  { cam: x('The image fails, and comes back with 14 more people in the lift. Whenever the doctor moves, they move to give him room. After 35 seconds it fails again, and he is alone.', 'A imagem falha e volta com mais 14 pessoas no elevador. Quando o doutor se mexe, elas se mexem para dar espaço a ele. Depois de 35 segundos falha de novo, e ele está sozinho.'), per: x('To judge by the way the picture ducks and sways, he is dancing.', 'Pelo jeito como a imagem se abaixa e balança, ele está dançando.') },
  p('At minus 108 a bad smell comes up from below. He gets out at minus 110, in an observation room. A monitor shows what the cameras there are filming.', 'No menos 108 vem de baixo um cheiro ruim. Ele sai no menos 110, numa sala de observação. Um monitor mostra o que as câmeras dali filmam.'),
  { pic: 'tubes', alt: x('On a yellow monitor, long rows of broken glass tubes. Between them, a huge creature with no face crawls on the floor.', 'Num monitor amarelo, fileiras compridas de tubos de vidro quebrados. Entre eles, uma criatura enorme e sem rosto se arrasta no chão.') },
  p('There are thousands of tubes like the ones in the doctor’s office, and every one the camera passes is broken. On the floor, a creature about six storeys tall crawls in circles and bumps into the walls.', 'São milhares de tubos como os do consultório, e todos por onde a câmera passa estão quebrados. No chão, uma criatura de uns seis andares se arrasta em círculos e bate nas paredes.'),
  { cam: x('Another of the images shows the doctor himself, at his monitor.', 'Outra das imagens mostra o próprio doutor, diante do monitor.'), per: x('He looks up. A camera is floating past him, with nothing to hold it up.', 'Ele olha para cima. Uma câmera passa flutuando, sem nada que a segure.') },
  p('Hidden behind the video there is a note for whoever finds it: on floor 54, under a desk, is a safe with a weapon. Use it, save yourself. From it the doctor brings back a notebook, a revolver and bullets full of an untested liquid.', 'Escondido atrás do vídeo há um bilhete para quem o achar: no andar 54, embaixo de uma mesa, há um cofre com uma arma. Use-a, salve-se. O doutor traz de lá um caderno, um revólver e balas cheias de um líquido nunca testado.'),
  { paper: 'notes', head: x('The notebook from the safe', 'O caderno do cofre'), lines: [
    x('I am Herval Toliwis. For 23 years my job has been to watch over the people who bathe in the Tears.', 'Sou Herval Toliwis. Faz 23 anos que o meu trabalho é vigiar as pessoas que se banham nas Lágrimas.'),
    x('An Unclean has appeared in the hall of the tubes. It has broken almost all of them and taken the people who were inside. I saw the video of how it came to be. That is why I can no longer keep quiet.', 'Um Impuro surgiu no salão dos tubos. Quebrou quase todos e levou quem estava neles. Vi o vídeo de como ele surgiu. Por isso não consigo mais ficar calado.'),
    x('We were told to leave last, to make sure it stays contained. That means: distract it, and die.', 'Mandaram que a gente saísse por último, para garantir que ele fique preso. Isso quer dizer: distrair a criatura e morrer.'),
    x('I had a sample of it analysed. By our count it is more than 200 years old. They are not sinners. I suspect they are people like us.', 'Mandei analisar uma amostra dele. Pela nossa conta, tem mais de 200 anos. Eles não são pecadores. Desconfio que são gente como nós.'),
    x('The smell is not the smell of the dead. It comes from a thing that ought to be dead and never learned how.', 'O cheiro não é de morto. Vem de uma coisa que já devia ter morrido e nunca aprendeu como.'),
    x('I am making a liquid that may work against them. I leave the bullets and the gun here, because I am too weak to use them. I am taking my family to the fields. I will protect them with my head, and not with anger.', 'Estou fazendo um líquido que talvez sirva contra eles. Deixo aqui as balas e a arma, porque sou fraco demais para usá-las. Vou levar a minha família para o campo. Vou protegê-la com a cabeça, e não com raiva.'),
    x('My orders are to switch the machines off. I am leaving them on. Someone will read this, and someone will know.', 'A ordem é desligar as máquinas. Vou deixar tudo ligado. Alguém vai ler isto, e alguém vai saber.'),
  ] },
]
const RED: Block[] = [
  p('The disc goes from hand to hand among the staff until another new colour appears. In a maintenance technician’s hand it turns a fierce red and glows, far brighter than usual. He agrees to go, and takes the gun from the safe.', 'O disco passa de mão em mão entre os funcionários até surgir outra cor nova. Na de um técnico da manutenção, fica de um vermelho feroz e brilha, bem mais forte que o de sempre. Ele aceita ir, e leva a arma do cofre.'),
  { pic: 'array', alt: x('A round room of red stone. A column with holes stands in the middle, and discs like this one cover the walls. A few places are empty.', 'Uma sala redonda de pedra vermelha. Há uma coluna com furos no meio, e discos iguais a este cobrem as paredes. Alguns lugares estão vazios.') },
  p('This time the picture has no tint. It is the room that is red: round, of stone, with a column turning in the middle and walls covered in discs like this one. He came in through an empty place in the wall, where a disc is missing. There are others.', 'Desta vez a imagem não tem tom nenhum. A sala é que é vermelha: redonda, de pedra, com uma coluna que gira no meio e paredes cobertas de discos iguais a este. Ele entrou por um lugar vazio da parede, onde falta um disco. Há outros.'),
  p('Downstairs there are old computers with reels of tape turning. A screen shows one word at a time.', 'Embaixo há computadores antigos, com rolos de fita girando. Uma tela mostra uma palavra de cada vez.'),
  { words: [x('Clean', 'Limpo'), x('Unclean', 'Impuro'), x('Clean', 'Limpo'), x('Clean', 'Limpo'), x('Lost', 'Perdido'), x('Unclean', 'Impuro')] },
  p('Someone from Control goes through to collect copies of the texts, and comes back. About thirty minutes later the image is lost and the mirror closes by itself, for one minute and 48 seconds. Then the technician walks out. He looks well, and says little.', 'Uma pessoa do Controle atravessa para buscar as cópias dos textos e volta. Uns trinta minutos depois, a imagem se perde e o espelho se fecha sozinho, por um minuto e 48 segundos. Então o técnico sai. Parece bem, e fala pouco.'),
  p('During the interview he goes into convulsions. With the gun from the safe he shoots one of the team dead. Two bullets do not bring him down. When they finally kill him he does not bleed: what leaks out is green and brown.', 'Na conversa ele tem convulsões. Com a arma do cofre, atira e mata uma pessoa da equipe. Dois tiros não o derrubam. Quando enfim o matam, ele não sangra: o que vaza é verde e marrom.'),
  p('A second recorder, in his pack, had switched itself on after the image was lost. The file does not say what is on it. The tests stop there. What is left is what that room’s computers had stored.', 'Um segundo gravador, na mochila dele, tinha ligado depois que a imagem se perdeu. A ficha não conta o que ele gravou. Os testes param ali. Resta o que os computadores da sala guardavam.'),
  { paper: 'print', head: x('Reports', 'Relatórios'), lines: [
    x('Three Unfertile Lands have grown by a quarter in seven days. The holy chambers in them were found empty, every one.', 'Três Terras Inférteis cresceram um quarto em sete dias. As câmaras sagradas que havia nelas foram achadas vazias, todas.'),
    x('The great land of Hufussia has fallen, the whole of it. Levina asks us for help. Refused: we have Unclean of our own.', 'A grande terra de Hufussia caiu, inteira. Levina pede a nossa ajuda. Negada: temos os nossos próprios Impuros.'),
    x('Those in command will go up from the platforms to the refuge in the sky. The keys of the Gateway are being thrown out, so that this does not spread from here to other places and times.', 'Quem está no comando vai subir, pelas plataformas, para o refúgio no céu. As chaves do Portal estão sendo jogadas fora, para que isto não se espalhe daqui para outros lugares e tempos.'),
  ] },
  p('The next text is the log of that escape.', 'O texto seguinte é o registro dessa fuga.'),
  { log: [
    [null, x('Evacuation under way. Ship 1 has left. Ship 2 has left.', 'Evacuação em andamento. A nave 1 partiu. A nave 2 partiu.')],
    [x('Let us go.', 'Soltem a gente.'), x('Ship 3: error, launch cancelled. Go to ship 4.', 'Nave 3: erro, partida cancelada. Vão para a nave 4.')],
    [x('Why us?', 'Por que nós?'), x('Ship 4 is late. It is full.', 'A nave 4 atrasou. Está lotada.')],
    [x('What did we do?', 'O que foi que nós fizemos?'), x('System off.', 'Sistema desligado.')],
    [x('Listen.', 'Escutem.'), null],
  ] },
  { pic: 'wall', is: 'low', alt: x('Up close, the red wall covered in discs like this one. One place is empty.', 'De perto, a parede vermelha coberta de discos iguais a este. Um lugar está vazio.') },
  { paper: 'joke', head: x('Typed by someone who was not meant to be there', 'Digitado por quem não devia estar ali'), lines: [
    x('What is this place, lol. People are typing here so I’m typing too. I found a rock in the pond by my house, all shiny, picked it up and kind of fell in here.', 'Que lugar é este, haha. Tem gente escrevendo aqui, então vou escrever também. Achei uma pedra no lago perto de casa, toda brilhante, peguei e meio que caí aqui.'),
    x('There’s a guy who keeps telling me to come downstairs, and he won’t stop yelling for help. Oh, found the door, it’s in the floor. I’ll go tell him to be quiet and then I’m going home. Back soon.', 'Tem um cara que fica pedindo para eu descer, e não para de gritar por socorro. Ah, achei a porta, é no chão. Vou lá mandar ele ficar quieto e depois vou para casa. Já volto.'),
  ] },
  p('The last one is signed by an agent of the Foundation.', 'O último é assinado por um agente da Fundação.'),
  { paper: 'agent', head: x('Report', 'Relatório'), lines: [
    x('I came here with SCP-093. In my world it is 1972. In this one, life ended in about 1954.', 'Vim para cá com o SCP-093. No meu mundo é 1972. Neste, a vida acabou por volta de 1954.'),
    x('Some 350 years ago, He arrived. People took Him for a god. He said the world was dirty with sin and had to be cleansed by a war against the sinners. For ten years He gave people machines and science to prepare for it, and in those years He disappeared. The war came anyway. The weapon was people, bathed in His Tears.', 'Há uns 350 anos, Ele chegou. Foi tratado como deus. Disse que o mundo estava sujo de pecado e que era preciso limpá-lo com uma guerra contra os pecadores. Por dez anos deu máquinas e ciência para prepará-la, e nesse tempo sumiu. A guerra veio assim mesmo. A arma foram pessoas, banhadas nas Lágrimas d’Ele.'),
    x('I found the study of someone else who ended up here with a copy of the disc. The Unclean were human beings, until they were exposed to a very pure form of the Tears. The Tears attract them. So in each region a person stayed in one place with the purest Tears, to hold them there: an Unfertile Land. It stopped working. I do not know why.', 'Achei o estudo de outra pessoa que veio parar aqui com uma cópia do disco. Os Impuros eram seres humanos, até serem expostos a uma forma muito pura das Lágrimas. As Lágrimas os atraem. Por isso, em cada região, uma pessoa ficava num ponto com as Lágrimas mais puras, para segurá-los ali: uma Terra Infértil. Deixou de funcionar. Não sei por quê.'),
    x('You can stand beside one of them, if you can stand the stench. If it notices you, it can be as quick as lightning.', 'Dá para ficar ao lado de um deles, se você aguentar o fedor. Se ele notar você, pode ser rápido como um raio.'),
    x('I keep hearing voices under the floor, asking for things. I want to leave this written down before I look any further. I sent SCP-093 back through the mirror, to seal the way. These things must not get into our world.', 'Continuo ouvindo vozes embaixo do piso, pedindo coisas. Quero deixar isto escrito antes de olhar o resto do lugar. Mandei o SCP-093 de volta pelo espelho, para fechar a passagem. Essas coisas não podem entrar no nosso mundo.'),
    x('I do not think they can die. I think dying is all they want.', 'Acho que eles não conseguem morrer. Acho que morrer é só o que querem.'),
    x('The screens in this room have started asking me for help. I remember touching the Tears. I tasted them, just a little.', 'As telas desta sala começaram a me pedir socorro. Eu me lembro de ter tocado nas Lágrimas. Provei, só um pouco.'),
  ] },
  { pic: 'all', is: 'all', alt: x('The blue, green, violet and yellow of the four tests, side by side. Grey people stand in front of them, and turn their heads towards you.', 'O azul, o verde, o violeta e o amarelo dos quatro testes, lado a lado. Pessoas cinzentas estão em pé na frente deles e viram a cabeça para você.') },
  { cam: x('“I have seen the faces of the people, of the Unclean. They come up on the images of the machine, in this room, looking at me. I think they are all over this world, and only machines can see them now. They do not look sad, or happy. They look curious. They want to know why it was them.”', '“Vi o rosto das pessoas, dos Impuros. Elas aparecem nas imagens da máquina, nesta sala, olhando para mim. Acho que estão neste mundo inteiro, e hoje só as máquinas conseguem vê-las. Não parecem tristes, nem felizes. Parecem curiosas. Querem saber por que foi com elas.”'), alone: true },
  { paper: 'agent is-late', head: x('Report, the last lines', 'Relatório, últimas linhas'), lines: [
    x('I touched the Unclean, and they showed me things that do not match the records. They remember all of it. Every person they touch becomes part of them, with everything that person knew, felt and feared. They want me to find Him and kill Him.', 'Toquei nos Impuros, e eles me mostraram coisas que não batem com os registros. Eles se lembram de tudo. Cada pessoa que eles tocam passa a fazer parte deles, com tudo o que sabia, sentia e temia. Querem que eu ache Ele e o mate.'),
    x('There never was a war. It was Him. It. A thing that slipped in from between the worlds and called to them as if it were their god, and they believed it. It is still here.', 'Nunca houve guerra. Foi Ele. Aquilo. Uma coisa que se enfiou por entre os mundos e chamou por eles como se fosse o deus deles, e eles acreditaram. Ainda está aqui.'),
    x('The SCP-093 He brought with Him, or built, I do not know, belongs to Him. It lets Him go from world to world, and He calls out through the rock. So I broke it. I threw pieces of it away, and those doors are shut. Ours is shut too. I cannot go home. But He is stuck too.', 'O SCP-093 que Ele trouxe, ou construiu, não sei, é d’Ele. Com ele, Ele passa de um mundo para outro, e chama através da pedra. Por isso eu quebrei. Joguei pedaços fora, e aquelas portas estão fechadas. A nossa também. Não posso voltar para casa. Mas Ele também está preso.'),
    x('I hit Him. I shot Him. He is down. He will not stay down for long. I tried everything I knew. Now I only want to slee', 'Bati n’Ele. Atirei. Ele caiu. Vai se levantar, e não demora. Eu tentei tudo o que sabia. Agora só quero dorm'),
  ] },
  p('The disc from the tests is on the mirror. The camera is still on.', 'O disco dos testes está no espelho. A câmera continua ligada.'),
]
const wiki = (k: string) => `https://scp-wiki.wikidot.com/scp-093-${k}`
const COLOURS: { name: Text; hand: Text; story: Block[]; src: string[] }[] = [
  { name: x('Blue', 'Azul'), hand: x('In the hand of a prisoner', 'Na mão de um preso'), story: BLUE, src: ['blue-test', 'recovered-materials'] },
  { name: x('Green', 'Verde'), hand: x('In the hand of a prisoner, a woman', 'Na mão de uma presa'), story: GREEN, src: ['green-test', 'recovered-materials'] },
  { name: x('Violet', 'Violeta'), hand: x('In the hand of a third prisoner', 'Na mão de um terceiro preso'), story: VIOLET, src: ['violet-test', 'recovered-materials'] },
  { name: x('Yellow', 'Amarelo'), hand: x('In the hand of a doctor', 'Na mão de um doutor'), story: YELLOW, src: ['yellow-test', 'recovered-materials'] },
  { name: x('Red', 'Vermelho'), hand: x('In the hand of a technician', 'Na mão de um técnico'), story: RED, src: ['red-test', 'recovered-materials'] },
]
const S = {
  cam: x('Camera', 'Câmera'), per: x('Person', 'Pessoa'), none: x('Nothing.', 'Nada.'),
  last: x('Last', 'Por último'), next: x('Put the disc in another hand', 'Pôr o disco em outra mão'), nextLast: x('Put the disc in one last hand', 'Pôr o disco numa última mão'),
  nav: x('The five colours', 'As cinco cores'),
  voice: x('Another voice', 'Outra voz'), machine: x('Computer', 'Computador'), back: x('Go on where you stopped:', 'Continuar de onde parou:'),
  src: x('In the original, by NekoChris, CC BY-SA 3.0:', 'No original, de NekoChris, CC BY-SA 3.0:'), test: x('this test', 'este teste'), found: x('the papers found', 'os papéis achados'),
  left: x('What we left out', 'O que ficou de fora'), kin: x('Close to this one', 'Perto desta'),
}
const LEFT = [
  x('The rest of the old document, three more newspaper cuttings, the fire plan of that building, and how the revolver works.', 'O resto do documento antigo, mais três recortes de jornal, o plano de incêndio daquele prédio e o funcionamento do revólver.'),
  x('The most violent passages. Here each became one sentence, or is missing.', 'As passagens mais violentas. Aqui cada uma virou uma frase, ou falta.'),
]
const KIN: [string, Text][] = [
  ['1499', x('Another object that takes whoever uses it to a different land.', 'Outro objeto que leva quem o usa para uma terra diferente.')],
  ['3008', x('Another place that not everybody comes back from.', 'Outro lugar de onde nem todo mundo volta.')],
  ['087', x('Another descent on film, with a face in the picture.', 'Outra descida filmada, com um rosto na imagem.')],
]
const toGo = (n: number) => (n > 1 ? x(`${n} more to go`, `Faltam ${n}`) : x('1 more to go', 'Falta 1'))
const PICS: Record<string, () => string> = { roll, field, face, crossing, window300, city, corner, lift, tubes, array, wall, all }
const plate = (cls = '') => `<svg class="rv-disc${cls}" viewBox="-150 -150 300 300" aria-hidden="true" focusable="false">${disc}</svg>`

/** The whole page, in the language asked. */
export function sheet(L: Lang): string {
  const t = (k: Text) => esc(k[L]).replace(/D-\d+/g, '<span class="rv-n">$&</span>')
  // a side with nothing to say is drawn as a silent track, never left blank
  const pane = (k: 'cam' | 'per', say?: Text | null, head: Text = S[k]) => `<div class="rv-${k}${say ? '' : ' is-none'}"><b>${t(head)}</b>${say ? `<p>${t(say)}</p>` : `<p class="sr-only">${t(S.none)}</p><i class="rv-mute" aria-hidden="true"></i>`}</div>`
  const two = (cam?: Text | null, per?: Text | null, cls = '') => `<div class="rv-two${cls}">${pane('cam', cam)}${pane('per', per)}</div>`
  const draw = (b: Block): string => {
    if ('p' in b) return `<p class="rv-t">${t(b.p)}</p>`
    if ('pic' in b) return `<div class="rv-pic is-${b.is ?? 'wide'}" data-pic="${b.pic}" role="img" aria-label="${esc(b.alt[L])}">${PICS[b.pic]()}</div>`
    if ('paper' in b) return `<div class="rv-paper is-${b.paper}"><h3>${t(b.head)}</h3>${b.lines.map((q) => `<p>${t(q)}</p>`).join('')}${b.art ? pendant() : ''}</div>`
    if ('words' in b) return `<ol class="rv-words">${b.words.map((q) => `<li>${t(q)}</li>`).join('')}</ol>`
    if ('log' in b) return `<div class="rv-log">${b.log.map(([c, q]) => `<div class="rv-two">${pane('cam', c, S.voice)}${pane('per', q, S.machine)}</div>`).join('')}</div>`
    if ('cut' in b) return `<i class="rv-${b.cut}" aria-hidden="true"></i>`
    if ('move' in b) return `<label class="rv-move"><span>${t(b.move)}</span><input type="range" min="16" max="84" value="50" data-him></label>`
    return two(b.cam, b.per, b.alone ? ' is-alone' : '')
  }
  return `<svg width="0" height="0" class="rv-defs" aria-hidden="true" focusable="false">${defs}</svg>
  <div class="rv-open">${two(OPEN.cam, OPEN.per)}
    <div class="rv-in">${plate()}<div><p class="rv-what">${t(OPEN.what)}</p>
      <nav class="rv-nav" aria-label="${t(S.nav)}"><p>${t(OPEN.nav)}</p><ol>${COLOURS.map((c, i) => `<li><button type="button" class="is-c${i + 1}" data-to-part="${i + 1}"><i aria-hidden="true"></i><b>${i + 1}</b> <span>${t(c.name)}</span>${i === 4 ? ` <small>${t(S.last)}</small>` : ''}</button></li>`).join('')}</ol></nav></div></div></div>
  ${COLOURS.map((c, i) => `<section class="rv-part is-c${i + 1}" data-part="${i + 1}"><header class="rv-head">${plate()}<div><h2 data-part-h tabindex="-1">${i + 1}. ${t(c.name)}</h2><p>${t(c.hand)}</p></div></header>
    <div class="rv-run">${c.story.map(draw).join('')}</div>
    ${i < 4 ? `<button type="button" class="rv-next is-to${i + 2}" data-to-part="${i + 2}"><span class="rv-glass">${mirror}${plate(' is-go')}</span><span class="rv-say">${t(i === 3 ? S.nextLast : S.next)}</span><b>${i + 2}. ${t(COLOURS[i + 1].name)}</b><small>${t(toGo(4 - i))}</small></button>` : `<div class="rv-left"><div><h3>${t(S.left)}</h3><ul>${LEFT.map((q) => `<li>${t(q)}</li>`).join('')}</ul></div><div><h3>${t(S.kin)}</h3><ul>${KIN.map(([id, why]) => `<li><a href="${hrefOf(id)}"><b>SCP-${id}</b> ${t(scpById(id).name)}</a><span>${t(why)}</span></li>`).join('')}</ul></div></div>`}
    <p class="rv-src">${t(S.src)} ${c.src.map((k, j) => `<a href="${wiki(k)}" target="_blank" rel="noopener">${t(j ? S.found : S.test)}${newTab()}</a>`).join(' ')}</p></section>`).join('\n')}`
}

const KEPT = 'scpverse.093.part'
/** What moves: the disc goes to the mirror between two parts, the people in the lift make room, and the last crowd turns its heads. */
export function run(page: HTMLElement, reduced: boolean): () => void {
  const ends: (() => void)[] = []
  const root = page.closest<HTMLElement>('.sfr')!
  // back from the game or the tape the address has no part in it: the one that was open is put there before the parts are read
  const was = Number(tab.get(KEPT) ?? 0)
  const byAddress = new URLSearchParams(location.search).has('parte')
  tab.del(KEPT)
  if (was > 1 && ['/play/093', '/tape/093'].includes(cameFrom()) && !new URLSearchParams(location.search).has('parte')) {
    const q = new URLSearchParams(location.search)
    q.set('parte', String(was))
    history.replaceState(history.state, '', `${location.pathname}?${q}`)
  }
  // somebody who comes back by the plain address is offered the part where they stopped
  const saved = partSaved('093')
  let offer: HTMLButtonElement | null = null
  if (saved > 1 && saved <= COLOURS.length && !new URLSearchParams(location.search).has('parte')) {
    offer = document.createElement('button')
    offer.type = 'button'
    offer.className = 'rv-back'
    offer.dataset.toPart = String(saved)
    offer.textContent = `${S.back[getLang()]} ${saved}. ${COLOURS[saved - 1].name[getLang()]}`
    page.querySelector('.rv-nav')!.append(offer)
  }
  const book = parts({
    root: page, id: '093', count: COLOURS.length, onEnd: (fn) => ends.push(fn),
    shown: (_, by) => {
      if (by !== 'start') offer?.remove()
      page.querySelectorAll('.is-going').forEach((e) => e.classList.remove('is-going'))
    },
    before: (_, b) => {
      if (reduced) return
      b.classList.add('is-going')
      return new Promise((go) => { const n = window.setTimeout(() => go(0), b.matches('.rv-next') ? 900 : 260); ends.push(() => clearTimeout(n)) })
    },
  })
  const keep = (e: Event) => { if ((e.target as Element).closest('.fr-go, .fr-tp')) tab.set(KEPT, String(book.now())) }
  root.addEventListener('click', keep, true)
  ends.push(() => root.removeEventListener('click', keep, true))

  // whoever arrives by the address of a part goes to its start and not to the cover; a reload or Back already keeps its height
  const kept = (history.state as { read?: { id: string } } | null)?.read?.id === '093'
  if (byAddress && !kept && !['/play/093', '/tape/093'].includes(cameFrom())) book.open(book.now())

  const box = page.querySelector<HTMLElement>('[data-lift]')!, slide = page.querySelector<HTMLInputElement>('[data-him]')!
  const men = [...box.querySelectorAll<HTMLElement>('.rv-p')]
  const stand = (c: number) => {
    const at = room(c)
    men.forEach((m, i) => m.style.setProperty('--x', `${((at[i] ?? c) * 100).toFixed(1)}%`))
  }
  slide.addEventListener('input', () => stand(Number(slide.value) / 100))
  box.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const r = box.getBoundingClientRect(), c = Math.min(0.84, Math.max(0.16, (e.clientX - r.left) / r.width))
    slide.value = String(Math.round(c * 100))
    stand(c)
  })
  stand(0.5)

  const last = page.querySelector<HTMLElement>('[data-pic="all"]')!
  const see = new IntersectionObserver((l) => { if (l.some((e) => e.isIntersecting)) { last.classList.add('is-seen'); see.disconnect() } }, { threshold: 0.45 })
  if (reduced) last.classList.add('is-seen')
  else see.observe(last)
  ends.push(() => see.disconnect())
  return () => ends.forEach((fn) => fn())
}
