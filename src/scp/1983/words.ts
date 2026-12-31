// SCP-1983, "Apagar a luz": every word of the chapter, in both languages. Braga is the only voice. The keys are the ones in
// pesquisa/falas/1983.json.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** Five sheets of a notebook, written on a knee with the left hand. */
export const SHEETS: Record<1 | 2 | 3 | 4 | 5 | 6, [key: string, text: Text][]> = {
  1: [
    ['f1b', x('Done? Thank you. They only stop getting out when somebody comes in and closes it. It took us three doors to work that out.', 'Fechou? Obrigado. Elas só param de sair quando alguém entra e fecha. Levamos três portas para entender isso.')],
    ['f1c', x('Teodoro Braga, agent, 34 years old, and sorry about most of them.', 'Teodoro Braga, agente, 34 anos e arrependido de quase todos.')],
    ['f1d', x('Don’t try going back that way. I did. It isn’t the yard out there any more.', 'Não tente voltar por aí. Eu tentei. Do outro lado já não é o quintal.')],
    ['f1e', x('I came with Denise and four more. I’ll leave a few sheets along the way, for whoever is next. If that’s you, good evening.', 'Vim com a Denise e mais quatro. Vou largar umas folhas pelo caminho, para quem vier depois. Se for você, boa noite.')],
  ],
  2: [
    ['f2a', x('I know it sounds stupid. Turn it off anyway.', 'Eu sei que parece burrice. Apague assim mesmo.')],
    ['f2b', x('In the light a shadow has edges. I hit my forehead on that one, and it won. In the dark my hand went through.', 'Na luz, a sombra tem borda. Bati a testa nessa aí, e ela ganhou. No escuro a minha mão passou.')],
    ['f2c', x('That goes for anything that shines. Your flashlight too, I’m afraid.', 'Vale para tudo que acende. A sua lanterna também, sinto muito.')],
    ['f2d', x('The ones that walk find you by the shadow you make. No light, no shadow. Congratulations, you’re gone.', 'As que andam acham você pela sombra que você faz. Sem luz, sem sombra. Parabéns, você sumiu.')],
  ],
  3: [
    ['f3a', x('Yes, it’s a shopping mall. Inside a house. I’ve stopped asking too.', 'Sim, é um shopping. Dentro de uma casa. Eu também parei de perguntar.')],
    ['f3b', x('If a light comes on, they go and see. I turned one on behind me once and walked past the thing. My knees still haven’t forgiven me.', 'Se uma luz acende, elas vão ver. Uma vez acendi uma atrás de mim e passei do lado da coisa. Meus joelhos não me perdoaram.')],
    ['f3c', x('Denise whistles when she’s scared. I write. To each their own.', 'A Denise assobia quando está com medo. Eu escrevo. Cada um com a sua.')],
    ['f3d', x('Her left boot squeaks. I told her a thousand times to change it. If you hear it, tell her I kept walking.', 'A bota esquerda dela range. Pedi mil vezes para trocar. Se você ouvir, diga que eu continuei andando.')],
  ],
  4: [
    ['f4a', x('Sorry about the handwriting. I’m left-handed and there’s no desk.', 'Desculpe a letra. Sou canhoto e não tem mesa.')],
    ['f4b', x('This is the closet from my old school. There’s even gum under the shelf. I’m not going to check if it’s mine.', 'Este é o armário da minha escola. Tem até chiclete embaixo da prateleira. Não vou conferir se é meu.')],
    ['f4c', x('When one goes by I put the light out and count to twenty. It has worked nine times. I don’t', 'Quando uma passa, eu apago e conto até vinte. Já deu certo nove vezes. Eu não')],
  ],
  5: [
    ['f4d', x('Sorry. There was one at the door. Where was I?', 'Desculpe. Tinha uma na porta. Onde eu estava?')],
    ['f4e', x('I followed one to the middle of the house. They pile up light in there, all they can carry: table lamps, candles, a bicycle light. All of it around what they took from us.', 'Segui uma até o meio da casa. Elas juntam luz lá dentro, tudo o que conseguem carregar: abajur, vela, farol de bicicleta. Em volta do que tiraram da gente.')],
    ['f4f', x('Somebody has to go in and finish it. I got as far as the door. Take my flashlight, it’s braver than I am.', 'Alguém tem de entrar e acabar com aquilo. Eu fui até a porta. Leve a minha lanterna, ela tem mais coragem do que eu.')],
    ['f4g', x('And there are people on the wall. Shadows of people, with nobody making them. They pull to get away and they can’t. I think what’s holding them is', 'E tem gente na parede. Sombra de gente, sem ninguém para fazer. Elas puxam para sair e não conseguem. Acho que o que segura essa gente é')],
  ],
  6: [],
}
export const FIRST: [string, Text] = ['f1a', x('Close the door. Then we’ll talk.', 'Feche a porta. Depois a gente conversa.')]
/** What he writes on the wall while the flashlight is on him. */
export const LAST: [string, Text] = ['f5a', x('If you made it this far, then I wasn’t the one who finished it. I’m glad it was you.', 'Se você chegou até aqui, então não fui eu que terminei. Fico contente que tenha sido você.')]
export const MORE: [string, Text][] = [
  ['f5b', x('You sat down. Good. This floor is terrible, but the company is fine.', 'Você sentou. Que bom. Este chão é péssimo, mas a companhia é boa.')],
  ['f5c', x('I’m going to write that down too.', 'Vou anotar isso também.')],
]

/** Pencil on the walls. Only a flashlight shows it. */
export const WALL: Record<string, [string, Text]> = {
  hall1: ['p1', x('this chair\nhates me', 'esta cadeira\nme odeia')],
  hall2: ['p2', x('follow the cord', 'siga o fio')],
  hall3: ['p3', x('it’s MY light\nthat does this', 'é a MINHA luz\nque faz isso')],
  mall1: ['p4', x('nobody in\nthe windows', 'não tem ninguém\nnas vitrines')],
  mall2: ['p5', x('shoe shop.\nnone in my size', 'loja de sapato.\nnenhum do meu número')],
  mall3: ['p6', x('Denise,\nI went this way', 'Denise,\nfui por aqui')],
  nest0: ['p7', x('I got this far.\nT. B.', 'até aqui eu vim.\nT. B.')],
}

export const UI = {
  scene: x('A house seen from the side, one room at a time', 'Uma casa vista de lado, um cômodo por vez'),
  title: x('Turn off the light', 'Apagar a luz'),
  lead: x('You are number fourteen. They gave you a camera and 25 metres of cable, and pointed at the door.', 'Você é o número catorze. Deram a você uma câmera, 25 metros de cabo, e apontaram a porta.'),
  leadDark: x('The house is only a house now. On the step there is a flashlight, with a sheet of paper around it.', 'A casa agora é só uma casa. No degrau há uma lanterna, com uma folha enrolada nela.'),
  leadLamp: x('The door is closed. There is a light on in the front room, and it has not moved.', 'A porta está fechada. Tem uma luz acesa na sala da frente, e ela não se mexe.'),
  leadHalls: x('The door is closed. In the front window a light comes on, and somebody puts it out.', 'A porta está fechada. Na janela da frente uma luz se acende, e alguém apaga.'),
  long: x('A quiet, tense story of about 10 minutes. Nothing jumps out at you. It keeps your place at every sheet.', 'Uma história tensa e quieta, de uns 10 minutos. Nada pula na tela. Ela guarda o seu lugar a cada folha.'),
  start: x('Go in', 'Entrar'), go: x('Back to where you were', 'Voltar para onde você estava'), over: x('Go in from the start', 'Entrar desde o começo'),
  fold: x('Fold the sheet', 'Dobrar a folha'), leave: x('Leave it there', 'Deixar onde está'),
  // what a hand can take
  door: x('Hold to push it shut', 'Segure para fechar a porta'), sheet: x('Sheet of paper', 'Folha de caderno'), next: x('Go on', 'Seguir'),
  cord: x('Cord of the lamp', 'Cordinha da lâmpada'), plug: x('Plug', 'Tomada'), win: x('Switch of the shop window', 'Interruptor da vitrine'), bulb: x('Cord of the bulb', 'Cordinha da lâmpada'),
  candle: x('Candle', 'Vela'), shade: x('Table lamp', 'Abajur'), bike: x('Bicycle light', 'Farol de bicicleta'), sign: x('Shop sign', 'Letreiro'), desk: x('Desk lamp', 'Luminária'), string: x('String of lights', 'Varal de luzes'), hum: x('Something humming', 'Alguma coisa zumbindo'), put: x('A lamp they brought', 'Lâmpada que trouxeram'),
  lampOff: x('Turn off your flashlight', 'Apagar a sua lanterna'), lampOn: x('Turn on your flashlight', 'Acender a sua lanterna'),
  swap: x('Take Braga’s flashlight', 'Pegar a lanterna do Braga'), closet: x('Into the closet', 'Entrar no armário'),
  back: x('Turn back, down the corridor', 'Dar meia-volta pelo corredor'), nest: x('Return to the room of lights', 'Voltar à sala das luzes'),
  sit: x('Sit down next to him', 'Sentar ao lado dele'), last: x('Turn off the last light', 'Apagar a última luz'), note: x('A sheet on the floor', 'Uma folha no chão'),
  on: x('on', 'acesa'), off: x('off', 'apagada'),
}
export type UiKey = keyof typeof UI

/** For whoever is listening to the page instead of looking at it: where you are now. */
export const HERE: Record<'door' | 'hall' | 'mall' | 'closet' | 'nest' | 'last' | 'round', Text> = {
  door: x('A front room. Behind you the door is wide open on the day, and something black is coming towards the light.', 'Uma sala. Atrás de você a porta está aberta para o dia, e alguma coisa preta vem vindo na direção da luz.'),
  hall: x('The corridor of an apartment. A ceiling lamp throws the shadow of a chair across it, from wall to wall.', 'O corredor de um apartamento. Uma lâmpada no teto joga a sombra de uma cadeira de parede a parede.'),
  mall: x('A shopping mall at night. Five shop windows are lit, each one with the shadow of somebody at the back. Something black walks in front of the last ones.', 'Um shopping de noite. Cinco vitrines acesas, cada uma com a sombra de alguém no fundo. Alguma coisa preta anda na frente das últimas.'),
  closet: x('A school closet with coats and a bulb. There is a sheet on a blanket.', 'Um armário de escola, com casacos e uma lâmpada. Há uma folha em cima de um cobertor.'),
  nest: x('A big room full of lamps, candles and signs. On the wall there are shadows of people, with nobody making them.', 'Uma sala grande, cheia de abajures, velas e letreiros. Na parede há sombras de gente, sem ninguém para fazer.'),
  last: x('It is all dark. You have a flashlight in your hand.', 'Está tudo escuro. Você tem uma lanterna na mão.'),
  round: x('The corridors again. They have put a lamp there.', 'Os corredores outra vez. Elas puseram uma lâmpada ali.'),
}
/** Things heard or felt. They are written where they happen, because not everybody plays with the sound on. */
export const CAP = {
  steps: x('footsteps', 'passos'), squeak: x('footsteps. one of the shoes squeaks', 'passos. um dos sapatos range'),
  turned: x('the squeaking ones stop. they go back in', 'os que rangem param. voltam para dentro'),
  know: x('somebody leaving', 'alguém indo embora'), knowS: x('somebody leaving. one boot squeaks', 'alguém indo embora. uma bota range'),
  latch: x('the latch. the day is gone', 'o trinco. o dia acabou'), hard: x('it is hard, like a wall', 'é dura, como uma parede'), through: x('your hand goes through', 'a mão atravessa'),
  seen: x('it has seen your shadow', 'ela viu a sua sombra'),
  burst: x('The light went out on its own. You ran back into the dark.', 'A luz se apagou sozinha. Você correu de volta para o escuro.'),
  edge: x('In the light, that one had edges.', 'Na luz, aquela tinha borda.'),
  near: x('something stopped outside the door', 'alguma coisa parou do outro lado da porta'), away: x('it went on', 'ela seguiu'),
  hum: x('a hum', 'um zumbido'), pen: x('a pen on paper', 'uma caneta no papel'), knock: x('two knocks on the door frame', 'dois toques no batente'), whistle: x('somebody whistles, by the door', 'alguém assobia, perto da porta'),
  brought: x('they brought another light', 'trouxeram outra luz'), out: x('off', 'apagou'), lit: x('on', 'acendeu'), cable: x('The cable of the camera ends here, cut.', 'O cabo da câmera acaba aqui, cortado.'),
}

export type EndKey = 'dark' | 'lamp' | 'halls'
export const ENDS: Record<EndKey, Text[]> = {
  dark: [
    x('In the morning the front door opened on a living room. The people outside found a camera, a cable cut clean through and five sheets from a notebook.', 'De manhã, a porta da frente deu em uma sala. Quem estava do lado de fora achou uma câmera, um cabo partido e cinco folhas de caderno.'),
    x('Number fourteen was not in the house. The Foundation gave them a medal it had given only once before to somebody in the same uniform.', 'O número catorze não estava na casa. Ganhou da Fundação uma medalha que só uma outra pessoa de uniforme igual já tinha recebido.'),
  ],
  lamp: [
    x('The others are gone. Denise whistled once from the door, and he did not look up.', 'Os outros foram embora. A Denise assobiou uma vez, da porta, e ele não levantou os olhos.'),
    x('The door is still closed, and while somebody is inside nothing gets out. He writes. You hold the light.', 'A porta continua fechada, e enquanto houver alguém aqui dentro nada sai. Ele escreve. Você segura a luz.'),
  ],
  halls: [
    x('They put a light, you put it out. They bring another one. Now and then there are footsteps, and they go towards the door.', 'Elas põem uma luz, você apaga. Elas trazem outra. De vez em quando há passos, e eles vão para o lado da porta.'),
    x('It has no end. The front door stays closed, and it has been a while since anybody outside saw a shadow on the step.', 'Isso não acaba. A porta da frente segue fechada, e faz tempo que quem está lá fora não vê uma sombra no degrau.'),
  ],
}
export const END_UI = {
  doc: x('Sheet 5', 'Folha 5'), cut: x('The rest of the sheet is blank.', 'O resto da folha está em branco.'), none: x('Blank. He is still waiting for light to write by.', 'Em branco. Ele ainda espera uma luz para escrever.'),
  mark: x('Sometimes it is the light that holds you.', 'Às vezes é a luz que prende.'),
  again: x('Go back to the last light', 'Voltar à última luz'), nest: x('Go back to the room of lights', 'Voltar à sala das luzes'), over: x('Go in again, from the front door', 'Entrar de novo, pela porta da frente'), stay: x('Keep putting them out', 'Continuar apagando'),
}
