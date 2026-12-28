// SCP-3008, the chapter "O que se carrega" (only with ?cap=1): what is said from the dinner of the second night to the
// morning after it (j), and from that morning to the last page of W. (k). The rest of the page is in pv3008-words.ts.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import type { Who } from './pv3008-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Seat = 'rui' | 'caio' | 'yara'
/** What this piece remembers. at: 0 dinner, 1 the small bed, 2 the box, 3 the night, 4 voices at the gate, 5 morning, 6 one thing each, 7 the aisle, 8 the page, 9 over. */
export interface Eve { at: number; seat?: Seat; box?: 'in' | 'out'; hole?: boolean; /** The walls they put back with their own hands. */ held?: string[]; tucked?: boolean; /** They looked for him before anything pointed there. */ looked?: boolean }

export const DINNER = {
  jIn: ['yara', 'Just in time. Sit down, there is room.', 'Chegou na hora. Senta, tem lugar.'],
  jSeatRui: ['rui', 'You can see the gate from here. I like that.', 'Daqui dá para ver o portão. Eu gosto.'],
  jSeatCaio: ['caio', 'Come closer. That chair does not wobble.', 'Chega mais. Essa cadeira não balança.'],
  jSeatYara: ['yara', 'Go on, take my sister’s place. When she gets here we will squeeze up.', 'Pode sentar no lugar da minha irmã. Quando ela chegar, a gente aperta.'],
  jEat: ['yara', 'Eat while it is hot.', 'Come enquanto está quente.'],
  jRule: ['nair', 'Everybody says one thing they miss. I will start. Somebody complaining about my coffee.', 'Cada um diz uma coisa de que sente falta. Eu começo. De alguém reclamando do meu café.'],
  jCaio1: ['caio', 'My boy waking me up too early. He was three. He is five by now.', 'Do meu filho me acordando cedo demais. Ele tinha três anos. Já tem cinco.'],
  jRui1: ['rui', 'The space station. I used to go up on the roof to watch it go by.', 'Da estação espacial. Eu subia no telhado para ver ela passar.'],
  jYara1: ['yara', 'What station?', 'Que estação?'],
  jRui2: ['rui', 'A house that goes round the Earth. There are people living in it.', 'Uma casa que dá a volta na Terra. Tem gente morando dentro.'],
  jYara2: ['yara', 'My Earth has not got one. I like it. Tell me again later.', 'Na minha Terra não tem isso. Gostei. Depois conta de novo.'],
  jPlate: ['yara', 'That plate is my sister’s. She’s always late.', 'Esse prato é da minha irmã. Ela sempre se atrasa.'],
  jAsk: ['yara', 'And you? What do you miss?', 'E você? Sente falta de quê?'],
  jWin: ['rui', 'A window. I had forgotten there was such a thing.', 'Janela. Eu já tinha esquecido que existia.'],
  jWho: ['yara', 'Then tomorrow I will put out one more plate. The table can take it.', 'Então amanhã eu ponho mais um prato. A mesa aguenta.'],
  jMute: ['nair', 'You do not have to say. We ask again tomorrow.', 'Não precisa dizer. Amanhã a gente pergunta de novo.'],
  jRui3: ['rui', 'I would like to sleep one whole night. At least now I have a clock. The one you brought works.', 'Eu queria dormir uma noite inteira. Pelo menos agora tenho relógio. O que você trouxe funciona.'],
  jBed1: ['caio', 'Come here a second. I want to show you something.', 'Vem cá um instante. Quero mostrar uma coisa.'],
  jBed2: ['caio', 'It’s small, isn’t it? He’s probably too big for it by now.', 'É pequena, né? Ele já nem deve caber.'],
  jBed3: ['caio', 'There. If he turns up, it is ready.', 'Assim. Se ele aparecer, está pronta.'],
  jBox1: ['yara', 'And the box of food you brought me? Put it here by the table. It is tomorrow’s lunch.', 'E a caixa de comida que você me trouxe? Põe aqui perto da mesa. É o almoço de amanhã.'],
  jLight: ['me', 'Too light for a box of food.', 'É leve demais para uma caixa de comida.'],
  jRustle: ['me', 'It sounds like cardboard when I walk.', 'Faz barulho de papelão quando eu ando.'],
  jCloth: ['me', 'There is a bit of cloth caught in the lid. The colour of their shirts.', 'Tem um pano preso na tampa. Da cor da camisa deles.'],
  jGate: ['rui', 'Don’t like the look of it? Leave it outside if you want. I open the gate for you.', 'Não gostou dela? Se quiser, deixa lá fora. Eu abro o portão para você.'],
  jIn2: ['yara', 'Thank you. I will open it in the morning.', 'Obrigada. Amanhã cedo eu abro.'],
  jOut2: ['yara', 'That is all right. We share what is left.', 'Tudo bem. A gente divide o que sobrou.'],
  jIdle: ['yara', 'I will get it.', 'Deixa que eu levo.'],
  jSpy: ['rui', 'The hole in the gate is to see the face of whoever knocks. Somebody has to be there all night.', 'O buraco no portão é para ver o rosto de quem bate. Alguém tem que ficar ali a noite toda.'],
  jNight: ['rui', 'I have done eleven nights. Would you take the hole tonight, so I can sleep?', 'Já fiquei onze noites. Hoje você fica no buraco, para eu dormir?'],
  jHole: ['rui', 'If anybody knocks, ask to see a face. And wake me up.', 'Se alguém bater, pede para ver o rosto. E me acorda.'],
  jWall: ['rui', 'That is fine. I sleep tomorrow.', 'Tudo bem. Amanhã eu durmo.'],
  jQuiet: ['rui', 'You get some rest. I will stay at the hole.', 'Descansa você. No buraco eu fico.'],
  jBack: ['nair', 'It went back. That one will hold till morning.', 'Voltou para o lugar. Essa aguenta até de manhã.'],
  jCall: ['nair', 'Twice as many tonight. There must be a folded one somewhere near. A folded one calls more.', 'Hoje veio o dobro. Deve ter algum dobrado aqui perto. Dobrado chama mais.'],
  jCallOut: ['nair', 'They are gathering round something out there. A folded one calls more.', 'Eles estão juntando em volta de alguma coisa lá fora. Dobrado chama mais.'],
  jWood: ['caio', 'It is good wood. It will hold.', 'É madeira boa. Aguenta.'],
  jKnock: ['novo', 'Open up, please! We came from Aisle 630!', 'Abre, por favor! A gente veio do Corredor 630!'],
  jFace: ['novo', 'Look! Two eyes, a nose, a mouth!', 'Olha! Dois olhos, nariz, boca!'],
  jSlept: ['rui', 'I slept for two hours. It was great.', 'Dormi duas horas. Foi ótimo.'],
  jOpen: ['rui', 'There are people out there. Real people. I’m opening.', 'Tem gente ali fora. Gente mesmo. Eu abro.'],
  jStuck: ['rui', 'It is stuck. From outside I can shut it.', 'Emperrou. De fora eu consigo fechar.'],
  jCalmOut: ['rui', 'There may be more of them. I will wait out there with the light on.', 'Pode vir mais gente. Eu espero lá fora, com a luz acesa.'],
  jCome: ['yara', 'Come, sit down. There is a plate to spare.', 'Vem, senta. Tem um prato sobrando.'],
  jRuiUp: ['yara', 'Rui? It is morning. I made you a plate.', 'Rui? Já amanheceu. Fiz seu prato.'],
  jClock: ['me', 'His clock is right. The food is getting cold.', 'O relógio dele está certo. A comida está esfriando.'],
  jArm: ['me', 'At the bottom, a folded arm. The sleeve is from one of their shirts.', 'No fundo, um braço dobrado. A manga é da camisa deles.'],
  jArmOut: ['me', 'They clawed the box open in the night. At the bottom, a folded arm, in the sleeve of one of their shirts.', 'Eles rasgaram a caixa de noite. No fundo, um braço dobrado, com a manga da camisa deles.'],
  jMine: ['yara', 'I was the one who asked for food.', 'Fui eu que pedi comida.'],
  // the day they leave
  kWall: ['nair', 'That wall will not take another night. Today we move to the town at the Checkouts.', 'Esse muro não aguenta outra noite. Hoje a gente se muda para a vila dos Caixas.'],
  kThing: ['nair', 'Everybody takes one thing.', 'Cada um leva uma coisa.'],
  kCaio: ['caio', 'The bed stays. The blanket comes with me.', 'A cama fica. A coberta vai comigo.'],
  kClock: ['yara', 'I am taking Rui’s clock. When he finds us, he will want it back.', 'Vou levar o relógio do Rui. Quando ele achar a gente, vai querer de volta.'],
  kBook: ['nair', 'I am taking W.’s notebook. He went to look for the way out and never came back.', 'Eu levo o caderno do W. Ele foi procurar a saída e nunca voltou.'],
  kKnock: ['nair', 'When somebody knocks on the gate, I still think it is him.', 'Quando batem no portão, eu ainda acho que é ele.'],
  kLook: ['nair', 'By day they take no notice of anything. But those two stopped, and they are looking at the box.', 'De dia eles não ligam para nada. Mas aqueles dois pararam e viraram para a caixa.'],
  kFar: ['nair', 'A folded arm calls the others. If the box comes with us, tonight they come after everybody.', 'Um braço dobrado chama os outros. Se a caixa for com a gente, hoje à noite eles vêm atrás de todo mundo.'],
  kIn: ['nair', 'The folded ones that were around it, I put inside.', 'Os dobrados que estavam em volta dela, eu pus lá dentro.'],
  kHelp: ['nair', 'Nobody could have known. Help me take this far away.', 'Ninguém tinha como saber. Me ajuda a levar isso para longe.'],
  kHeavy: ['me', 'It weighs the same as yesterday. Only now I know what is inside.', 'Pesa o mesmo que ontem. Só que agora eu sei o que tem dentro.'],
  kHeavyOut: ['me', 'Yesterday it was too light. With the folded ones inside, it is heavy.', 'Ontem era leve demais. Com os dobrados dentro, pesa.'],
  kTurn: ['me', 'The staff turn their heads wherever the box goes.', 'Os funcionários viram a cabeça para onde a caixa vai.'],
  kWay: ['nair', 'Take it to Pickup, down this aisle. We take the next one, far from it.', 'Leva até a Retirada, por este corredor. A gente vai pelo do lado, longe dela.'],
  kSee: ['yara', 'Over here! We can see you!', 'Aqui! A gente está vendo você!'],
  kFollow: ['me', 'The staff are following the box, slowly. If I stop, they stop.', 'Os funcionários vêm atrás da caixa, devagar. Se eu paro, eles param.'],
  kNear: ['nair', 'Not far now! In our aisle none of the staff turned.', 'Falta pouco! No nosso corredor nenhum funcionário virou.'],
  kFree: ['me', 'I put the box down. Now the staff are looking at the pile.', 'Larguei a caixa. Agora os funcionários olham para a pilha.'],
  kDone: ['nair', 'There. Here it is far from everybody.', 'Pronto. Aqui ela fica longe de todo mundo.'],
  kHand: ['nair', 'That sheet on the floor. It is W.’s handwriting.', 'Essa folha no chão. É a letra do W.'],
  kFool: ['nair', 'Silly man. You should have just gone.', 'Bobo. Era só ter ido.'],
} satisfies Record<string, [Who, string, string]>

export type How = 'walk' | 'eat' | 'say' | 'bed' | 'box' | 'carry' | 'post' | 'hold' | 'face' | 'haul' | 'put' | 'leaf'
/** What the hand does for each thing somebody asked: with keys or a mouse, and with fingers. */
export const HOW: Record<How, [Text, Text]> = {
  walk: [x('W, A, S, D to walk. The mouse or the arrows look. E sits down.', 'W, A, S e D andam. O mouse ou as setas olham. E senta.'), x('Left thumb walks, right thumb looks. Touch a chair.', 'O polegar esquerdo anda, o direito olha. Toque numa cadeira.')],
  eat: [x('Look at your plate and press E.', 'Olhe para o seu prato e aperte E.'), x('Touch your plate.', 'Toque no seu prato.')],
  say: [x('Look at an answer and press E.', 'Olhe para uma resposta e aperte E.'), x('Touch an answer.', 'Toque numa resposta.')],
  bed: [x('Look at the small bed and press E.', 'Olhe para a caminha e aperte E.'), x('Touch the small bed.', 'Toque na caminha.')],
  box: [x('Look at the box and press E.', 'Olhe para a caixa e aperte E.'), x('Touch the box.', 'Toque na caixa.')],
  carry: [x('Take it to the table or to the gate and press E.', 'Leve até a mesa ou até o portão e aperte E.'), x('Touch the table or the gate.', 'Toque na mesa ou no portão.')],
  post: [x('Look at the gate or at the wall and press E.', 'Olhe para o portão ou para a parede e aperte E.'), x('Touch the gate or the wall.', 'Toque no portão ou na parede.')],
  hold: [x('Look at the one that shakes and press E.', 'Olhe para a que balança e aperte E.'), x('Touch the one that shakes.', 'Toque na que balança.')],
  face: [x('Press E at the hole.', 'Aperte E no buraco.'), x('Touch the hole.', 'Toque no buraco.')],
  haul: [x('Follow the chalk arrows. W walks.', 'Siga as setas de giz. W anda.'), x('Follow the chalk arrows. Your left thumb walks.', 'Siga as setas de giz. O polegar esquerdo anda.')],
  put: [x('Look at the pile and press E.', 'Olhe para a pilha e aperte E.'), x('Touch the pile.', 'Toque na pilha.')],
  leaf: [x('Look at the sheet and press E.', 'Olhe para a folha e aperte E.'), x('Touch the sheet.', 'Toque na folha.')],
}
export const DT = {
  en: {
    lead: 'You came in for a lamp and the shop has no end. On the second night a town of shelves let you in. This afternoon you brought Rui a clock and Yara a box of food. Dinner is on the table. At ten the lights go off and the faceless staff attack.',
    go: 'Go to dinner', on: 'Go back to where I stopped',
    sRui: 'Sit by Rui', sCaio: 'Sit by Caio', sYara: 'Sit by Yara', eat: 'Eat', aWin: '“A window.”', aWho: '“Somebody.”', tuck: 'Smooth the blanket', box: 'Pick up the box', boxin: 'Leave it by the table', boxout: 'Leave it outside', hole: 'Take the hole', wall: 'Take the wall', holdN: 'Push with Yara', holdG: 'Push the gate back', holdS: 'Push with Caio', face: '“Show your face.”', clock: 'Look at his clock', near: 'Go closer',
    endT: 'At breakfast, Yara set two extra plates: her sister’s and Rui’s.', endP: 'This piece of the chapter ends here.', endA: 'Go back to dinner', endB: 'Go back to the night', endC: 'Get up from the table', put: 'Leave it here', leaf: 'Pick up the sheet', doorT: 'At the end of the aisle there is a white door.', doorA: 'Go back to the morning', doorS: 'A long aisle between shelves. At the far end, small, a white door, open, with daylight behind it.', plates: 'Eight plates on the table. Two of them have nobody: the one for Yara’s sister and the one for Rui.',
  },
  'pt-BR': {
    lead: 'Você veio comprar uma luminária e a loja não acaba. Na segunda noite, uma vila feita de estantes deixou você entrar. Hoje à tarde você trouxe um relógio para o Rui e uma caixa de comida para a Yara. O jantar está na mesa. Às dez a luz apaga e os funcionários sem rosto atacam.',
    go: 'Ir jantar', on: 'Voltar para onde parei',
    sRui: 'Perto do Rui', sCaio: 'Perto do Caio', sYara: 'Perto da Yara', eat: 'Comer', aWin: '“De uma janela.”', aWho: '“De uma pessoa.”', tuck: 'Esticar a coberta', box: 'Pegar a caixa', boxin: 'Deixar perto da mesa', boxout: 'Deixar lá fora', hole: 'Ficar no buraco', wall: 'Ficar na parede', holdN: 'Empurrar com a Yara', holdG: 'Empurrar o portão', holdS: 'Empurrar com o Caio', face: '“Mostra o rosto.”', clock: 'Ver o relógio dele', near: 'Chegar perto',
    endT: 'No café da manhã, Yara pôs dois pratos a mais: o da irmã e o do Rui.', endP: 'Este pedaço do capítulo termina aqui.', endA: 'Voltar para o jantar', endB: 'Voltar para a noite', endC: 'Levantar da mesa', put: 'Deixar aqui', leaf: 'Pegar a folha', doorT: 'No fim do corredor tem uma porta branca.', doorA: 'Voltar para a manhã', doorS: 'Um corredor comprido entre estantes. Lá no fim, pequena, uma porta branca, aberta, com luz de dia do outro lado.', plates: 'Oito pratos na mesa. Dois não têm ninguém: o da irmã da Yara e o do Rui.',
  },
} satisfies Record<Lang, Record<string, string>>
/** The last page of W.'s notebook, as it is in this chapter. */
export const LEAF: Record<Lang, string[]> = {
  en: ['Day 71', 'I saw the way out. White, at the end of the checkouts.', 'I looked back to call Nair. When I turned round again, it was bookcases.', 'It only stays while somebody is looking at it. Next time I will not look back.', 'W.'],
  'pt-BR': ['Dia 71', 'Vi a saída. Branca, no fim dos caixas.', 'Olhei para trás para chamar a Nair. Quando virei de novo, eram estantes.', 'Ela só fica enquanto alguém olha para ela. Da próxima vez eu não olho para trás.', 'W.'],
}
/** What the ear gets, for whoever has captions on. */
export const DCC = {
  rustle: x('cardboard shifts inside the box', 'papelão se mexe dentro da caixa'),
  drag: x('a small bed is dragged over the floor', 'uma caminha arrastada pelo chão'),
  back: x('the wall slides back into place', 'a parede volta para o lugar'),
  shut: x('the gate shuts', 'o portão fecha'),
  tick: x('a clock ticks', 'um relógio faz tique-taque'),
  knock: x('people knocking on the gate', 'gente batendo no portão'),
  sag: x('part of the wall gives way by itself', 'um pedaço do muro cede sozinho'),
  laden: x('slow, heavy steps, and cardboard at each one', 'passos lentos e pesados, com papelão a cada um'),
}
export const DHERE: Text[] = [
  x('You are at dinner in a town built inside a furniture shop with no end. Choose a chair, listen, help. At ten the lights go off. The next day, the box goes to Pickup: the chalk arrows lead there.', 'Você está jantando numa vila feita dentro de uma loja de móveis sem fim. Escolha uma cadeira, escute, ajude. Às dez a luz apaga. No dia seguinte, a caixa vai para a Retirada: as setas de giz levam até lá.'),
  x('Nothing here can catch you. If you stay still, the others do what has to be done and the morning comes all the same.', 'Aqui nada pega você. Se você ficar sem fazer nada, os outros fazem o que precisa e a manhã chega do mesmo jeito.'),
]
export const DOURS = x(' In this chapter, what each one says at dinner, the plate of the sister, the small bed, the clock, the two people from Aisle 630, Rui going out to shut the gate, the plate Yara makes for him, you having brought the box, what each one takes away in the morning, the staff turning to the box by day, the walk to Pickup and the page where W. looks back to call Nair are ours. The diary does tell of a dinner where people said what they missed, and that the attacks got worse until a piece of one of the staff was found inside a box of supplies; it never says how it got in.', ' Neste capítulo, são nossos o que cada um diz no jantar, o prato da irmã, a caminha, o relógio, as duas pessoas do Corredor 630, Rui sair para fechar o portão, o prato que Yara faz para ele, você ter trazido a caixa, o que cada um leva de manhã, os funcionários virarem para a caixa de dia, a caminhada até a Retirada e a página em que W. olha para trás para chamar a Nair. O diário conta, sim, que as pessoas falaram do que sentiam falta num jantar e que os ataques pioraram até acharem um pedaço de funcionário dentro de uma caixa de mantimentos. Como ele foi parar ali, a ficha não diz.')
