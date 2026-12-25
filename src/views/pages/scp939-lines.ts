// SCP-939: who is out there tonight, what each of them says, and what is only a voice saying it.
// The five of them, their jokes and that night were made up by SCPVerse. How the voices work comes from the file.
import type { Text } from '../../ui/scp-page'
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Who = 'okafor' | 'lindqvist' | 'rocha' | 'mei' | 'tavares'
export const TEAM: Who[] = ['okafor', 'lindqvist', 'rocha', 'mei', 'tavares']
/** Everybody with a voice at the door. Sato died in March: only the voice comes, and there is no pulse of theirs to look at. */
export type Voice = Who | 'sato' | 'duarte'
export const NAME: Record<Voice, string> = { okafor: 'Okafor', lindqvist: 'Lindqvist', rocha: 'Rocha', mei: 'Mei', tavares: 'Tavares', sato: 'Sato', duarte: 'Duarte' }
/** How high and how fast each one talks: the shape on the paper and the murmur without a recording. */
export const PITCH: Record<Voice, number> = { okafor: 108, lindqvist: 172, rocha: 146, mei: 214, tavares: 124, sato: 160, duarte: 134 }

/** What the visitor can say through the door. */
export type Ask = 'who' | 'wrist' | 'from' | 'again'
export const ASK: Record<Ask, Text> = {
  who: x('Who are you talking to?', 'Com quem você está falando?'),
  wrist: x('Press your wrist monitor. Twice.', 'Aperta o monitor do pulso. Duas vezes.'),
  from: x('Where were you when the lights went?', 'Onde você estava quando a luz caiu?'),
  again: x('Say that again.', 'Fala de novo.'),
}

/** Said over the radio before the lights go. A voice may bring some of it back later, word for word. */
export const ROLL: Record<Who, Text> = {
  okafor: x('Okafor, both on. If I am late, start the game without me.', 'Okafor, os dois ligados. Se eu demorar, comecem o jogo sem mim.'),
  lindqvist: x('Lindqvist. On.', 'Lindqvist. Ligados.'),
  rocha: x('Rocha here, both beating. Duarte, keep the coffee warm.', 'Rocha aqui, os dois batendo. Duarte, segura o café quente.'),
  mei: x('Mei, both on. The left one itches. The suit still says Sato on it.', 'Mei, os dois ligados. O esquerdo coça. O traje ainda tem o nome de Sato.'),
  tavares: x('Tavares, on. Sixteen degrees in here. Bring me a coat, somebody.', 'Tavares, ligados. Dezesseis graus aqui dentro. Alguém me traz um casaco.'),
}

/** A voice with nobody in it: three things its owner said once, in turn, whatever it is asked. */
export const FAKE: Record<Exclude<Voice, 'tavares' | 'duarte'>, [Text, Text, Text]> = {
  okafor: [x('Hello? It is me. Open the door, please.', 'Oi? Sou eu. Abre a porta, por favor.'), x('Rocha, it is me. I forgot my card.', 'Rocha, sou eu. Esqueci o crachá.'), x('Start the game without me.', 'Comecem o jogo sem mim.')],
  lindqvist: [x('Please. Somebody, please.', 'Por favor. Alguém, por favor.'), x('Lindqvist. On.', 'Lindqvist. Ligados.'), x('Wait. Wait for me.', 'Espera. Espera por mim.')],
  rocha: [x('Duarte, it is Rocha. Let me in.', 'Duarte, é Rocha. Me deixa entrar.'), x('Keep the coffee warm.', 'Segura o café quente.'), x('Mei, run. Mei, run.', 'Mei, corre. Mei, corre.')],
  mei: [x('I am hurt. Can you open up?', 'Eu me machuquei. Dá para abrir?'), x('The left one itches.', 'O esquerdo coça.'), x('Okafor? Okafor, is that you out there?', 'Okafor? Okafor, é você aí fora?')],
  sato: [x('Open the door! It is right behind me!', 'Abre a porta! Está bem atrás de mim!'), x('Where is everybody?', 'Cadê todo mundo?'), x('First day in the cells. Wish me luck.', 'Primeiro dia nas celas. Me deseja sorte.')],
}

export type Real = 'open' | Ask | 'plea' | 'in'
export const REAL: Record<Who, Record<Real, Text>> = {
  okafor: {
    open: x('Duarte, it is Okafor. I ran. I think I am alone out here.', 'Duarte, é Okafor. Vim correndo. Acho que não tem mais ninguém aqui.'),
    who: x('Duarte. You cheat at cards.', 'Duarte. Você rouba no baralho.'),
    wrist: x('Pressing. One. And two.', 'Apertando. Uma. E outra.'),
    from: x('By the pumps. They stopped. I came with one hand on the wall, all the way to your door.', 'Perto das bombas. Elas pararam. Vim com a mão na parede até a sua porta.'),
    again: x('I said I ran, and that there was nobody else. Now I am not so sure.', 'Falei que vim correndo e que não tinha mais ninguém. Agora já não sei.'),
    plea: x('Duarte. Something is scratching along the ceiling.', 'Duarte. Tem alguma coisa arranhando o teto.'),
    in: x('Switch on any light that still has a battery. And give me a chair. Thank you.', 'Acende qualquer luz que ainda tenha bateria. E me dá uma cadeira. Valeu.'),
  },
  lindqvist: {
    open: x('Door.', 'A porta.'),
    who: x('Duarte. Who else.', 'Duarte. Quem mais.'),
    wrist: x('Done. Twice.', 'Pronto. Duas vezes.'),
    from: x('Cell B. Nobody had locked it.', 'Na cela B. Ninguém tinha trancado.'),
    again: x('The door. Please, then.', 'A porta. Por favor, então.'),
    plea: x('I am going to count to ten, Duarte.', 'Vou contar até dez, Duarte.'),
    in: x('Seven. You took your time.', 'Sete. Você demorou.'),
  },
  rocha: {
    open: x('Duarte. Quietly. It is Rocha.', 'Duarte. Baixinho. É Rocha.'),
    who: x('Duarte, who never gave me back my umbrella.', 'Duarte, que até hoje não devolveu o meu guarda-chuva.'),
    wrist: x('I cannot. I took them both off. They get warm on the wrist, and those things feel heat.', 'Não dá. Tirei os dois. Eles esquentam no pulso, e aquilo sente calor.'),
    from: x('In the wash room, in cold water up to my chin. I threw the monitors across the room, and it went after them.', 'Na lavagem, com água fria até o queixo. Joguei os monitores longe, e aquilo foi atrás deles.'),
    again: x('I said quietly. That goes for you too.', 'Falei baixinho. Vale para você também.'),
    plea: x('I know what the rule on that door says. I wrote half of it.', 'Eu sei o que diz a regra dessa porta. Metade fui eu que escrevi.'),
    in: x('Good. Now we cross out my half of the rule.', 'Ótimo. Agora a gente risca a minha metade da regra.'),
  },
  mei: {
    open: x('Hello? Is this the door? How long have I been here?', 'Oi? É aqui a porta? Faz quanto tempo que eu estou aqui?'),
    who: x('You are… give me a second. You have the keys. I know your voice.', 'Você é… espera. Quem cuida das chaves. Eu conheço a sua voz.'),
    wrist: x('This one? There. I think the other one fell off.', 'Este aqui? Pronto. O outro eu acho que caiu.'),
    from: x('I took my mask off to tie my boot. Then I was here. Did I tell you that already?', 'Tirei a máscara para amarrar a bota. Aí eu já estava aqui. Eu já contei isso?'),
    again: x('Is this the door? Sorry. Did I ask you that?', 'É aqui a porta? Desculpa. Eu já perguntei?'),
    plea: x('I will sit down on the floor for a bit. I am so sleepy.', 'Vou sentar um pouco no chão. Me deu um sono.'),
    in: x('Hello, Duarte! Have the lights been out long?', 'Oi, Duarte! Faz tempo que a luz caiu?'),
  },
  tavares: {
    open: x('Duarte, it is Tavares. Sato is calling out here. Sato died in March.', 'Duarte, é Tavares. Sato está chamando aqui fora. Sato morreu em março.'),
    who: x('Duarte. I would shake your hand, but there is a door.', 'Duarte. Eu apertava a sua mão, mas tem uma porta.'),
    wrist: x('Twice. Look at your screen.', 'Duas vezes. Olha na sua tela.'),
    from: x('In the linen cupboard, under every sheet in there, so that no heat would get out.', 'No armário, debaixo de todos os lençóis, para não deixar escapar calor.'),
    again: x('I said that is Sato’s voice. There is no Sato any more. And it is right here.', 'Falei que aquela é a voz de Sato. Sato não existe mais. E está aqui do lado.'),
    plea: x('It is behind me, very close. It cannot stand light.', 'Está atrás de mim, bem perto. Aquilo não suporta luz.'),
    in: x('Coat. Somebody promised me a coat.', 'Casaco. Alguém me prometeu um casaco.'),
  },
}

/** The roll-call, when the lights come back. in: you opened. out: you did not. gone: nobody was ever behind the voice. */
export const CALL: Record<Who, { in: Text; out: Text; gone: Text }> = {
  okafor: {
    in: x('Here. Wants to know who won the game.', 'Presente. Quer saber quem ganhou o jogo.'),
    out: x('No answer. Both monitors stopped at 4:12, twenty metres from your door.', 'Não responde. Os dois monitores pararam às 4h12, a vinte metros da sua porta.'),
    gone: x('No answer. Both monitors stopped at 3:09. The voice went on calling until the lights came back.', 'Não responde. Os dois monitores pararam às 3h09. A voz continuou chamando até a luz voltar.'),
  },
  lindqvist: {
    in: x('Here.', 'Presente.'),
    out: x('Counted to ten and left through the decontamination chamber. Alive. Will not speak to you.', 'Contou até dez e saiu pela câmara de descontaminação. Está bem. Não fala com você.'),
    gone: x('No answer. Both monitors stopped at 3:09. The voice was still saying “on”.', 'Não responde. Os dois monitores pararam às 3h09. A voz ainda dizia “ligados”.'),
  },
  rocha: {
    in: x('Here, without monitors. By the rule, presumed dead. Is making coffee.', 'Presente, sem monitores. Pela regra, em óbito. Está passando um café.'),
    out: x('Walked in at 6:10, soaked, monitors in hand. Read the rule on the door out loud, and then looked at you.', 'Entrou às 6h10, com a roupa pingando e os monitores na mão. Leu a regra da porta em voz alta e olhou para você.'),
    gone: x('No answer. Both monitors stopped at 3:09. There is a cup of coffee going cold.', 'Não responde. Os dois monitores pararam às 3h09. Tem um café esfriando.'),
  },
  mei: {
    in: x('Here. Remembers nothing since the boot. Thinks it is still Tuesday.', 'Presente. Não lembra de nada depois da bota. Acha que ainda é terça.'),
    out: x('Found asleep against the other side of your door. Alive. Does not remember knocking. You do.', 'Estava dormindo, com as costas na sua porta, do lado de fora. Está bem. Não lembra que bateu. Você lembra.'),
    gone: x('No answer. Both monitors stopped at 3:09. The bootlace was still undone.', 'Não responde. Os dois monitores pararam às 3h09. O cadarço da bota ainda estava solto.'),
  },
  tavares: {
    in: x('Here, with two coats on. Asked for Sato’s name to be read out as well.', 'Presente, com dois casacos. Pediu que lessem o nome de Sato também.'),
    out: x('Went back to the linen cupboard. Both monitors beating. It took an hour of talking to get that door open from the inside.', 'Voltou para o armário dos lençóis. Os dois monitores batendo. Levou uma hora de conversa até abrir a porta por dentro.'),
    gone: x('', ''),
  },
}

/** For whoever had not reached the door when you opened it to the wrong voice. */
export const AWAY = x('Walked out at 6:05, by the other side.', 'Saiu às 6h05, pelo outro lado.')

/** Not on the list, and called for at the door all the same. */
export const SATO = x('Off the list since March. The voice asked to come in tonight, like any other.', 'Fora da lista desde março. Hoje a voz pediu para entrar, como qualquer outra.')

export const S = {
  region: x('The door of cell 1163, from the inside', 'A porta da cela 1163, vista de dentro'),
  rule: x('If both monitors stop, the voice no longer belongs to anybody. Do not answer it.', 'Se os dois monitores pararem, a voz não é mais de ninguém. Não responda.'),
  board: x('Pulse, two monitors each', 'Pulso, dois monitores por pessoa'),
  strip: x('Everything the door has heard tonight', 'Tudo o que a porta ouviu hoje'),
  voice: x('You know this voice: ', 'Você conhece esta voz: '),
  yours: x('This is your own voice.', 'Esta é a sua própria voz.'),
  you: x('You', 'Você'),
  first: x('2:40 in the morning. They are moving the pack to the other cell. Before going in, everybody checks in.', '2h40 da manhã. Hoje é dia de passar a matilha para a outra cela. Antes de entrar, cada um avisa.'),
  heard: x('Got it. Next', 'Recebido. Pode falar o próximo'),
  go: x('All in. Close the door', 'Todos dentro. Fechar a porta'),
  dark: x('3:09. The power is gone, and the pack is awake. The monitors have their own battery.', '3h09. Acabou a energia, e a matilha acordou. Os monitores têm bateria própria.'),
  wait: x('Somebody is coming down the corridor.', 'Alguém vem vindo pelo corredor.'),
  quiet: x('Nobody at the door.', 'Ninguém na porta.'),
  open: x('Hold to open', 'Segure para abrir'),
  shut: x('Do not open', 'Não abrir'),
  light: x('Corridor light', 'Luz do corredor'),
  lightLeft: x('works once', 'só uma vez'),
  lightGone: x('flat', 'sem bateria'),
  sawOne: x('For two seconds, the shadow of a person, with an arm over their eyes.', 'Por dois segundos, a sombra de uma pessoa, com o braço na frente dos olhos.'),
  sawNone: x('For two seconds, an empty corridor. On the glass, high up, the mark of a hand: three fingers and a thumb.', 'Por dois segundos, um corredor vazio. No vidro, lá no alto, a marca de uma mão: três dedos e um polegar.'),
  sawBoth: x('Somebody covers their eyes. Behind them, something large leaves in a hurry.', 'Alguém tapa os olhos. Atrás, uma coisa grande vai embora depressa.'),
  dents: x('On the screen, the trace of {n} jumps twice.', 'Na tela, o traço de {n} pula duas vezes.'),
  same: x('On the screen, nothing changes.', 'Na tela, nada muda.'),
  near: x('Two voices now. The other one is Sato’s, and there is no Sato on the monitor.', 'Agora são duas vozes. A outra é a de Sato, e não existe Sato no monitor.'),
  far: x('Nobody answers. Sato’s voice calls once more, further away, and then stops.', 'Ninguém responde. A voz de Sato chama mais uma vez, já longe, e para.'),
  hush: x('Say nothing for a while', 'Ficar em silêncio um pouco'),
  came: x('{n} comes in. The door closes.', '{n} entra. A porta fecha.'),
  left: x('You cover the glass and say nothing. After a while, the voice stops.', 'Você tapa o vidro e não responde. Depois de um tempo, a voz para.'),
  empty: x('You open the door. There is nobody in the corridor.', 'Você abre a porta. Não tem ninguém no corredor.'),
  empty2: x('You are in your chair. The door is closed. Did somebody knock?', 'Você está na cadeira. A porta está fechada. Alguém bateu?'),
  morning: x('6:00. The lights come back.', '6h. A luz volta.'),
  roll: x('Roll-call', 'Chamada'),
  both: x('two monitors beating', 'dois monitores batendo'), one: x('one beating, one stopped', 'um batendo, um parado'), none: x('both stopped', 'os dois parados'),
  mine: x('No answer. Then somebody does answer, from the corridor, with your voice: “{q}”', 'Não responde. Aí alguém responde do corredor, com a sua voz: “{q}”'),
  mineNone: x('No answer. Then somebody does answer, from the corridor, with your voice.', 'Não responde. Aí alguém responde do corredor, com a sua voz.'),
  again: x('Take the night shift again', 'Pegar o plantão de novo'),
  againLost: x('Send somebody else to that door', 'Mandar outra pessoa para essa porta'),
  file: x('Read the file', 'Ler a ficha'),
  help: x('A voice can be anybody’s. Ask it for something it could not have learned.', 'Uma voz pode ser de qualquer um. Peça alguma coisa que ela não teria como ter aprendido.'),
} satisfies Record<string, Text>
