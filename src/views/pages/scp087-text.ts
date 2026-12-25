// SCP-087: words. Three descents, in the order of the exploration documents, each with the note the
// team left by the door and the report that comes out of what happened on the stairs.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Mode = 'one' | 'two' | 'three'
/** Seconds of light at full; the lamp drains slower on the way down. */
export const LAMP = 120
export interface Trip { id: Mode; n: string; note: Text; meet: [number, number] }
/** meet: the flight on whose next landing it stands. Each descent goes past the one before it, whatever the draw. */
export const TRIPS: Trip[] = [
  { id: 'one', n: 'I', meet: [8, 11], note: x('Take the lamp. In the corridor it lights everything. In there it stops at the ninth step. Go down as far as you can and come back to tell us.', 'Leve a lâmpada. No corredor ela ilumina tudo. Aí dentro, a luz para no nono degrau. Desça até onde der e volte para contar.') },
  { id: 'two', n: 'II', meet: [10, 13], note: x('A stronger lamp this time, and a bag of little lights. Stick one on every landing, to light the way back.', 'Desta vez, uma lâmpada mais forte e um saco de luzinhas. Cole uma em cada patamar, para iluminar a volta.') },
  { id: 'three', n: 'III', meet: [12, 14], note: x('In your backpack there is food and water for a day. Look for the lights from last time. We cannot see them from here.', 'Na mochila tem água e comida para um dia. Procure as luzinhas da última vez. Daqui não dá para ver nenhuma.') },
]
/**
 * What each descent finds on the landing where the one before it met the face, as in the documents: there the second
 * finds a cut wall on the 51st, where the first turned back, and the third a hole on the 89th, where the second did.
 */
export type Mark = 'cut' | 'hole'
/** The landing where the lights go dark on the second climb, and where the third finds something sticky. */
export const FELL = 5
/**
 * The team at the door, over the radio. `f`: the flight it comes on, going down, or the landing of a mark (`plus` flights
 * later), or the flight where the third one gives up; `back`: when it has been seen;
 * `home`: the flight where you are heard again on the way up. Keys: 087.<k>, in pesquisa/falas/087.json.
 */
export interface Call { k: string; f?: number | Mark | 'meet'; plus?: number; back?: true; home?: number; t: Text }
const HOME: Call = { k: 'home', home: 3, t: x('We can hear you again. The door is open.', 'Ouvimos você de novo. A porta está aberta.') }
export const HELP: Call = { k: 'help', t: x('We can hear you. Hold “Down” and go.', 'Estamos ouvindo você. Segure “Descer” e vá.') }
export const CALLS: Record<Mode, Call[]> = {
  one: [
    { k: 'one1', f: 2, t: x('We hear nothing from here. Can you describe the sound?', 'Daqui não se ouve nada. Pode descrever o som?') },
    { k: 'one2', f: 3, t: x('We are picking it up now. Some two hundred metres down. Please continue.', 'Agora o choro chega até aqui. Uns duzentos metros para baixo. Continue, por favor.') },
    { k: 'one5', f: 5, t: x('It is no louder on our side. Keep going and tell us what changes.', 'Para nós, o som não aumentou. Continue e avise se alguma coisa mudar.') },
    { k: 'one8', f: 8, t: x('You have been in the dark for a long time. Feeling uneasy is normal. Please continue.', 'Você está há muito tempo no escuro. Ficar com medo é normal. Continue, por favor.') },
    { k: 'one-back', back: true, t: x('What are you seeing? Please go closer and light it up.', 'O que você está vendo? Chegue mais perto e ilumine, por favor.') },
    HOME,
  ],
  two: [
    { k: 'two1', f: 1, t: x('One light on every landing. Press it, and tell us that it works.', 'Uma luzinha em cada patamar. Aperte e diga para nós se acendeu.') },
    { k: 'two4', f: 4, t: x('The little light does not even reach the first step. Noted. Please continue.', 'A luzinha não chega nem ao primeiro degrau. Anotado. Continue, por favor.') },
    { k: 'two7', f: 'cut', t: x('We see the cut on the camera. Stop there. The next step is broken.', 'Vimos o corte pela câmera. Pare aí. O próximo degrau está quebrado.') },
    { k: 'two10', f: 'cut', plus: 1, t: x('Going on is part of what we agreed. Please continue.', 'Seguir em frente faz parte do combinado. Continue, por favor.') },
    { k: 'two-back', back: true, t: x('Slow down. Turn round. We need a better look at the face.', 'Mais devagar. Vire para trás. Precisamos ver melhor o rosto.') },
    HOME,
  ],
  three: [
    { k: 'three1', f: 1, t: x('Look at the wall of the first landing. The little light should be there.', 'Olhe a parede do primeiro patamar. A luzinha devia estar aí.') },
    { k: 'three5', f: 5, t: x('Can you describe the smell, please?', 'Pode descrever o cheiro, por favor?') },
    { k: 'three9', f: 'hole', t: x('Stop. There is a hole ahead of you. Go round it by the wall.', 'Pare. Tem um buraco na sua frente. Passe rente à parede.') },
    { k: 'three11', f: 7, t: x('You have food and water for a whole day. Please keep going down.', 'Você tem comida e água para um dia inteiro. Continue descendo, por favor.') },
    // the third time nothing answers when you turn round: only the noise
    { k: 'three-back', back: true, t: x('', '') },
  ],
}
export const HERE: Text[] = [
  x('Open the door, go down the stairs with the lamp and come back to tell what you saw, before the light ends.', 'Abra a porta, desça a escada com a lâmpada e volte para contar o que viu, antes que a luz acabe.'),
  x('Scroll, swipe, use the arrows, or hold “Down” and “Up”. A quick tap keeps you walking.', 'Role, deslize o dedo, use as setas, ou segure “Descer” e “Subir”. Um toque rápido deixa você andando.'),
  x('With the lamp off the light lasts longer, but you feel your way down very slowly. Next to a little light you walk better.', 'Com a lâmpada desligada a luz dura mais, mas você vai tateando, bem devagar. Perto de uma luzinha, anda melhor.'),
  x('The deeper you go, the faster the dark drinks the lamp and the worse the radio gets. Where the floor is broken, stop before you go on.', 'Quanto mais fundo, mais rápido o escuro bebe a lâmpada e pior fica o rádio. Onde o chão estiver quebrado, pare antes de seguir.'),
  x('If something is standing on the landing above, stop, switch the lamp off and wait. If it is right in front of you, there is only one way left.', 'Se houver alguma coisa parada no patamar de cima, pare, desligue a lâmpada e espere. Se estiver bem na sua frente, só sobra um caminho.'),
]
type Lines = Record<number, string>
/** f: the deepest flight. l: little lights left. m: the flight where it met the face (the third goes on down from there). */
export interface Log { f: number; l: number; m?: number }
/** What the reports need to know: the log, and where the marks of the descents before it are. */
export interface Told extends Log { cut: number; hole: number }
export const T = {
  en: {
    lead: 'The door says janitor. Behind it, the stairs go down into the dark, and somebody is crying.', go: 'Go down', trip: 'Exploration', again: 'Re-enact this descent',
    sealed: 'After the fourth exploration, nobody goes down any more. Something is knocking from the inside, once every second or two.', foam: 'Line the door with foam', padded: 'Six centimetres of foam on the inside of the door. Since then, nobody has heard any knocking.',
    four: 'The longest of them all. After it, nobody was allowed in.', bars: 'Data expunged', idle: 'The key turns the wrong way round. The door is open.',
    down: 'Down', up: 'Up', off: 'Switch lamp off', on: 'Switch lamp on', out: 'Leave the file', led: 'Stick a little light here', exit: 'Go out the door',
    aria: 'A bare concrete staircase in the dark, seen by the light you carry',
    team: 'The team, on the radio', noise: 'Only noise.', trip7: 'You ran over the broken step. The lamp hit the wall.', trip9: 'You nearly fell in. The lamp hit the floor.', safe7: 'You step over the broken stair.', safe9: 'You go round it, with your back to the wall.',
    lines: { 1: 'Your light stops at the ninth step. The flight has thirteen.', 3: 'Thirteen steps, a landing, turn. Thirteen steps.', 6: 'There should be a basement by now.', 10: 'You are no closer to the voice.', 16: 'The building ended a while ago.', 24: 'Nobody made a drawing with this many floors.' } as Lines,
    own: { one: { 2: 'There is a child down there, crying and asking for help.' }, two: { 1: 'A stronger lamp, and the light stops at the same step.', 2: 'The voice again. The same distance as last time.' }, three: { 1: 'The lights are gone. The wall is sticky where they were.', 2: 'The voice again. The same distance as always.', 5: 'Something sticky on the floor. It smells of old iron.' } } as Record<Mode, Lines>,
    cut2: 'The face was here last time. Now the wall has a cut, smooth as glass, and the next step is rubble. Stop.', cut3: 'The cut and the broken step are still here. Stop before you cross.', hole: 'The face was here last time. Now it is a hole, a metre wide. Stop. Far below, a light comes on and goes out.',
    ups: { one: { 5: 'The voice is as far away as before. Now it is behind you.', 1: 'The voice has stopped.' }, two: { 7: 'One of the little lights is higher than you left it.', 1: 'The voice has stopped.' }, three: {} } as Record<Mode, Lines>,
    /** The third one, running down: by how many flights. */
    flee: { 1: 'You count two pairs of footsteps.', 2: 'The voice is closer. It had never been closer.', 4: 'You can make out the words now: “please, down here”.' } as Lines,
    still: 'You stopped. The voice goes on asking.', enough: 'You are not getting anywhere. That is enough. Go back up.', other: 'You stop. The other pair of feet takes one more step.', face: 'There is a face on the next landing. It has no pupils.', wait: 'There is something on the next landing. In calm mode we do not draw it.', climb: 'Climb.', behind: 'It was behind you the whole time. It is between you and the door, and it is looking at the camera.', calmBehind: 'Something is standing between you and the door. In calm mode we do not draw it.', only: 'There is only down.', fall: 'You missed a step.',
    ahead: 'Something is standing on the landing above. Stop. Switch the lamp off and wait.', calmAhead: 'Something is standing on the landing above. In calm mode we do not draw it. Switch the lamp off and wait.', gone: 'The heart stopped beating. You can switch the lamp on.', past: 'You walked past it. The lamp is weaker now.', grew: 'You count the steps in the dark. Always thirteen.', half: 'The dark is drinking the light.', low: 'The lamp is almost out.', early: 'You are at the door. They ask what you saw. Nothing yet.', dark: 'In the dark, you go with one hand on the wall.', stuck: 'It stays on the wall.',
    rep: 'Report', hang: 'Pin it by the door', retry: 'Send somebody else',
    dead: (f: number) => [`Contact lost on flight ${f}.`, 'The picture was black for fourteen minutes. On the sound, somebody breathing, the crying, and a heart too fast to be a person’s.', 'Then the footsteps came up the stairs, without a word.'],
    told: {
      one: ({ f }: Told) => [`Went down ${f} flights. The crying never got any closer, and the recording has it at the same volume all the way.`, `Saw a face on landing ${f}. No pupils, no nostrils, no mouth. Ran back up.`, 'The crying stopped on the last flight.'],
      two: ({ f, l, cut }: Told) => [`Went down ${f} flights and left ${l === 0 ? 'no lights' : l === 1 ? 'one light' : `${l} lights`} on the walls.`, `On landing ${cut}, where the face had been, there is a cut in the concrete, smooth as glass.`, `This time the face was on landing ${f}. It moves.`, 'Came out, sat down on the floor of the corridor and has not spoken since.'],
      three: ({ f, hole }: Told) => [`Went down ${f} flights. The lights from last time were gone. On landing ${hole}, where the face had been, there is a hole with no bottom in sight.`, 'On turning to come back, the face was already there, looking into the camera. The only way was down. For the first time, the crying got closer.', 'Picture and sound end here. Nobody came up.'],
    } as Record<Mode, (o: Told) => string[]>,
    capSob: 'a child crying, far below', capNear: 'the child, close: “please… down here”', capHeart: 'a heart, too fast to be a person’s, and something cracking', capLow: 'a low sound, very close', capClick: 'the lamp clicks', capKnock: 'knocking from the inside of the door', capHiss: 'the radio hisses and breaks up',
  },
  'pt-BR': {
    lead: 'Na porta está escrito zeladoria. Atrás dela, uma escada desce no escuro, e alguém está chorando.', go: 'Descer', trip: 'Exploração', again: 'Reconstituir esta descida',
    sealed: 'Depois da quarta exploração, ninguém mais desce. Alguma coisa bate do lado de dentro, uma vez a cada segundo ou dois.', foam: 'Forrar a porta com espuma', padded: 'Seis centímetros de espuma, do lado de dentro da porta. Desde então, ninguém ouviu mais nenhuma batida.',
    four: 'A mais longa de todas. Depois dela, proibiram a entrada.', bars: 'Dados expurgados', idle: 'A chave gira para o lado contrário. A porta está aberta.',
    down: 'Descer', up: 'Subir', off: 'Desligar a lâmpada', on: 'Ligar a lâmpada', out: 'Largar a ficha', led: 'Colar uma luzinha aqui', exit: 'Sair pela porta',
    aria: 'Uma escada de concreto no escuro, vista pela luz que você carrega',
    team: 'A equipe, pelo rádio', noise: 'Só chiado.', trip7: 'Você pisou correndo no degrau quebrado. A lâmpada bateu na parede.', trip9: 'Você quase caiu. A lâmpada bateu no chão.', safe7: 'Você passa por cima do degrau quebrado.', safe9: 'Você dá a volta, com as costas na parede.',
    lines: { 1: 'Sua luz para no nono degrau. O lance tem treze.', 3: 'Treze degraus, um patamar, vira. Treze degraus.', 6: 'Já era para ter um porão aqui.', 10: 'Você não chegou mais perto da voz.', 16: 'O prédio acabou faz tempo.', 24: 'Ninguém desenhou uma planta com tantos andares.' } as Lines,
    own: { one: { 2: 'Tem uma criança lá embaixo, chorando e pedindo ajuda.' }, two: { 1: 'Lâmpada mais forte, e a luz para no mesmo degrau.', 2: 'A voz de novo. À mesma distância da última vez.' }, three: { 1: 'As luzinhas sumiram. A parede está grudenta onde elas estavam.', 2: 'A voz de novo. À mesma distância de sempre.', 5: 'Alguma coisa pegajosa no chão. Cheira a ferro enferrujado.' } } as Record<Mode, Lines>,
    cut2: 'O rosto estava aqui da outra vez. Agora a parede tem um corte, liso como vidro, e o próximo degrau virou entulho. Pare.', cut3: 'O corte e o degrau quebrado continuam aqui. Pare antes de passar.', hole: 'O rosto estava aqui da outra vez. Agora é um buraco de um metro. Pare. Bem lá embaixo, uma luz acende e apaga.',
    ups: { one: { 5: 'A voz está tão longe quanto antes. Agora, atrás de você.', 1: 'A voz parou.' }, two: { 7: 'Uma das luzinhas está mais alta do que você deixou.', 1: 'A voz parou.' }, three: {} } as Record<Mode, Lines>,
    flee: { 1: 'Você conta dois pares de passos.', 2: 'A voz está mais perto. Ela nunca tinha chegado mais perto.', 4: 'Agora dá para entender as palavras: “por favor, aqui embaixo”.' } as Lines,
    still: 'Você parou. A voz continua pedindo.', enough: 'Você não está chegando a lugar nenhum. Já chega. Suba.', other: 'Você para. O outro par de pés dá mais um passo.', face: 'Tem um rosto no próximo patamar. Sem pupilas.', wait: 'Tem alguma coisa no próximo patamar. No modo calmo, a gente não desenha.', climb: 'Suba.', behind: 'Ele estava atrás de você o tempo todo. Está entre você e a porta, e olha para a câmera.', calmBehind: 'Tem alguma coisa entre você e a porta. No modo calmo, a gente não desenha.', only: 'Só dá para descer.', fall: 'Você errou um degrau.',
    ahead: 'Tem alguma coisa parada no patamar de cima. Pare. Desligue a lâmpada e espere.', calmAhead: 'Tem alguma coisa parada no patamar de cima. No modo calmo, a gente não desenha. Desligue a lâmpada e espere.', gone: 'O coração parou de bater. Pode ligar a lâmpada.', past: 'Você passou por ela. A lâmpada ficou mais fraca.', grew: 'Você conta os degraus no escuro. São sempre treze.', half: 'O escuro está bebendo a luz.', low: 'A lâmpada está quase no fim.', early: 'Você está na porta. Perguntam o que você viu. Nada ainda.', dark: 'No escuro, você vai com a mão na parede.', stuck: 'Ficou presa na parede.',
    rep: 'Relatório', hang: 'Prender ao lado da porta', retry: 'Mandar outra pessoa',
    dead: (f: number) => [`Contato perdido no lance ${f}.`, 'A imagem ficou preta por catorze minutos. No som, uma respiração, o choro e um coração rápido demais para ser de gente.', 'Depois os passos subiram a escada, sem uma palavra.'],
    told: {
      one: ({ f }: Told) => [`Desceu ${f} lances. O choro nunca chegou mais perto, e na gravação ele tem o mesmo volume do começo ao fim.`, `Viu um rosto no patamar ${f}. Sem pupilas, sem narinas, sem boca. Voltou correndo.`, 'O choro parou no último lance.'],
      two: ({ f, l, cut }: Told) => [`Desceu ${f} lances e deixou ${l === 0 ? 'nenhuma luzinha' : l === 1 ? 'uma luzinha' : `${l} luzinhas`} nas paredes.`, `No patamar ${cut}, onde estava o rosto, tem um corte no concreto, liso como vidro.`, `Desta vez o rosto estava no patamar ${f}. Ele anda.`, 'Quem desceu saiu, sentou no chão do corredor e não falou mais.'],
      three: ({ f, hole }: Told) => [`Desceu ${f} lances. As luzinhas da última vez tinham sumido. No patamar ${hole}, onde estava o rosto, tem um buraco sem fundo à vista.`, 'Na hora de voltar, o rosto já estava ali, olhando para a câmera. Só dava para descer. Pela primeira vez, o choro ficou mais perto.', 'Imagem e som acabam aqui. Ninguém subiu.'],
    } as Record<Mode, (o: Told) => string[]>,
    capSob: 'choro de criança, bem lá embaixo', capNear: 'a criança, perto: “por favor… aqui embaixo”', capHeart: 'um coração, rápido demais para ser de gente, e alguma coisa estalando', capLow: 'um som grave, muito perto', capClick: 'clique da lâmpada', capKnock: 'batidas do lado de dentro da porta', capHiss: 'o rádio chia e falha',
  },
} satisfies Record<Lang, unknown>
