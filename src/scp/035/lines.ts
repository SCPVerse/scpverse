// SCP-035: everything the mask says, everything the psychologist says, and the few words that are the visitor's own.
// The mask praises whatever is done, and never asks for more than one small thing. The visitor's refusal wears thin the
// longer they stay close, and is whole again one step back.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export type Ask = 'lamp' | 'glass' | 'ear' | 'l1' | 'l2' | 'l3'
export const ASKS: Ask[] = ['lamp', 'glass', 'ear', 'l1', 'l2', 'l3']
export const LATCH: Ask[] = ['l1', 'l2', 'l3']

/** ask: the request. less: the same request made smaller. yes: after it is done. no: after it is refused twice. */
export const PLEA: Record<Ask, { ask: Text; less: Text; yes: Text; no: Text }> = {
  lamp: {
    ask: x('That lamp shines right in my face. Would you turn it to the wall a little?', 'Essa luminária bate bem no meu rosto. Vira ela um pouco para a parede?'),
    less: x('Just the shade, then. A finger’s width.', 'Só a cúpula, então. Um dedo para o lado.'),
    yes: x('There. Now I can see who came. You were worth the wait.', 'Pronto. Agora eu vejo quem veio. Valeu a espera.'),
    no: x('Quite right. I have got used to not seeing who I talk to.', 'Está certo. Já me acostumei a não ver com quem eu falo.'),
  },
  glass: {
    ask: x('There is dust between us. Would you wipe the glass with your hand?', 'Tem poeira entre nós dois. Passa a mão no vidro?'),
    less: x('One corner of it. Enough for one eye.', 'Só um cantinho. O bastante para um olho.'),
    yes: x('They change this case every two weeks, and not one of them has ever been this gentle with it.', 'Trocam esta caixa a cada duas semanas, e nenhum deles teve esse cuidado com ela.'),
    no: x('Of course. The dust and I are old friends.', 'Claro. A poeira e eu somos velhas amigas.'),
  },
  ear: {
    ask: x('That voice in your ear keeps talking over you. Take the earpiece off for a minute?', 'Essa voz no seu ouvido fala por cima de você. Tira o fone por um minuto?'),
    less: x('Only move it away a little. If they call, you will hear.', 'Só afasta um pouco. Se chamarem, você escuta.'),
    yes: x('Much better. You think so clearly without somebody else’s opinion in your ear.', 'Bem melhor. Você pensa com tanta clareza sem o palpite dos outros no ouvido.'),
    no: x('I understand. Some people need to be told what they heard.', 'Eu entendo. Tem gente que precisa que lhe digam o que ouviu.'),
  },
  l1: {
    ask: x('Three latches, for a face without hands. Undo one. There would still be two.', 'Três travas, para um rosto sem mãos. Solta uma. Ainda sobram duas.'),
    less: x('Half a turn, then. Half a turn opens nothing.', 'Meia-volta, então. Meia-volta não abre nada.'),
    yes: x('You see? Nothing happened.', 'Viu só? Não aconteceu nada.'),
    no: x('You are being careful. They like that here.', 'Você é uma pessoa cuidadosa. Aqui eles gostam disso.'),
  },
  l2: {
    ask: x('With that one undone, the second only rattles. That one too?', 'Com aquela solta, a segunda só faz barulho. Essa também?'),
    less: x('You can close both later, in one go. It saves you the trouble.', 'Depois você fecha as duas de uma vez. Dá menos trabalho.'),
    yes: x('You are the first person in this room who thinks for themselves.', 'Você é a primeira pessoa nesta sala que pensa por conta própria.'),
    no: x('Never mind. One was already a gift.', 'Não faz mal. Uma já foi um presente.'),
  },
  l3: {
    ask: x('One left. The lid stays where it is, I promise.', 'Falta uma. A tampa fica onde está, eu prometo.'),
    less: x('You came this far on your own. I only kept you company.', 'Você chegou até aqui por vontade própria. Eu só fiz companhia.'),
    yes: x('Now come closer. I would like you to see what I see.', 'Agora chega mais perto. Quero que você veja o que eu vejo.'),
    no: x('Then leave it. I have waited longer for people far less interesting.', 'Então deixa. Já esperei mais por gente bem menos interessante.'),
  },
}

/** What a refusal sounds like, the longer somebody stays close. From the fifth on it is not one any more. */
export const NO: Text[] = [
  x('No.', 'Não.'),
  x('Better not.', 'Melhor não.'),
  x('Not now.', 'Agora não.'),
  x('Later, maybe.', 'Depois, talvez.'),
  x('I don’t know if I should.', 'Não sei se eu devo.'),
  x('What if somebody sees?', 'E se alguém vir?'),
]
/** Its answers to a refusal that no longer refuses. */
export const ALMOST: Text[] = [
  x('That was nearly a yes.', 'Isso foi quase um sim.'),
  x('It stays between us. I have kept secrets for centuries.', 'Fica entre nós. Eu guardo segredos há séculos.'),
  x('Take your time. You have already decided.', 'Sem pressa. Você já decidiu.'),
]
/** Whatever was done, it likes it. */
export const LIKES = {
  fast: x('You did not even hesitate. I like that.', 'Você nem hesitou. Gosto disso.'),
  slow: x('You thought it over first. I like that.', 'Você pensou antes. Gosto disso.'),
  no: x('What a well-made no. I like that.', 'Que não bem dito. Gosto disso.'),
  back: x('You went to look at the room. I like that.', 'Você foi olhar a sala. Gosto disso.'),
}
export type Like = keyof typeof LIKES
export const OPEN = x('At last, somebody who looks at me. The others look at their clipboards.', 'Enfim, alguém que olha para mim. Os outros olham para a prancheta.')
export const AGAIN = {
  latch: x('I never forget anything. Last time you undid a latch for me.', 'Eu não esqueço nada. Da outra vez, você soltou uma trava para mim.'),
  some: x('I never forget anything. Last time you were so kind to me.', 'Eu não esqueço nada. Da outra vez, você foi tão gentil comigo.'),
  none: x('I never forget anything. Last time you gave me nothing, and I have thought of little else.', 'Eu não esqueço nada. Da outra vez você não me deu nada, e eu quase não pensei em outra coisa.'),
}
export const STAY = x('Then give me nothing. Only stay a little longer.', 'Então não me dê nada. Só fica mais um pouco.')
export const CALL = [
  x('Come back. I was getting to the best part.', 'Volta. Eu estava chegando na melhor parte.'),
  x('Did they tell you to step back, or was it your idea?', 'Mandaram você recuar, ou a ideia foi sua?'),
  x('I can wait. It is what I do best.', 'Eu espero. É o que eu faço de melhor.'),
]
export const UNDO = {
  lamp: x('In my eyes again. As you like.', 'Na minha cara outra vez. Como você quiser.'),
  ear: x('Ah. You have company.', 'Ah. Você tem companhia.'),
  latch: x('Do close it. You know how to open it now.', 'Pode fechar. Agora você já sabe abrir.'),
}
export const BYE = x('Go on. Tomorrow you will remember my voice better than your own.', 'Pode ir. Amanhã você vai lembrar da minha voz melhor do que da sua.')
export const EYES = x('That is you. Look how far you came. I only asked nicely.', 'Esse aí é você. Olha até onde você veio. Eu só pedi com jeito.')

export const IRENE = {
  start: x('I’m in your ear. If you lose the thread, take one step back.', 'Estou no seu ouvido. Se você perder o fio, dê um passo para trás.'),
  needle: x('Look at the recorder. The mask has been talking all this time, and the needle only moved for you.', 'Olhe o gravador. A máscara falou esse tempo todo, e a agulha só mexeu com você.'),
  look: x('Look around. Which of these things did you come here to do?', 'Olhe em volta. Qual dessas coisas você veio fazer aqui?'),
  clear: x('Everything is where it was. You can leave whenever you like.', 'Está tudo no lugar. Você pode sair quando quiser.'),
  back: x('There you are. I had been calling you.', 'Aí está você. Eu estava chamando.'),
  stay: x('The mask won’t run out of things to say. The one who ends this is you.', 'A máscara não vai ficar sem assunto. Quem encerra é você.'),
  dark: x('I had the lights cut. With the mask out of sight, the wanting is weaker. Follow my voice to the door.', 'Mandei cortar a luz. Sem a máscara à vista, a vontade enfraquece. Venha pela minha voz até a porta.'),
}
export type IreneId = keyof typeof IRENE

/** The visitor, as the recorder heard them. */
export const MINE: Record<Ask, Text> = {
  lamp: x('Like this?', 'Assim está bom?'),
  glass: x('There. All clean.', 'Pronto. Limpei.'),
  ear: x('Just for a minute.', 'Só um minuto.'),
  l1: x('Only the one.', 'Só essa.'),
  l2: x('Well, since the other one is open.', 'Já que a outra está solta.'),
  l3: x('All right. Nobody saw.', 'Tudo bem. Ninguém viu.'),
}

export const T = {
  h: x('The mask would like a word with you', 'A máscara quer conversar com você'),
  rule: x('Stay behind the yellow line.', 'Fique atrás da linha amarela.'),
  go: x('Look at the mask', 'Olhar para a máscara'),
  again: x('Look at the mask again', 'Olhar de novo para a máscara'),
  back: x('Take a step back', 'Dar um passo para trás'),
  out: x('Leave the room', 'Sair da sala'),
  irene: x('Irene, in the earpiece', 'Irene, no fone'),
  ireneDoor: x('Irene, at the door', 'Irene, na porta'),
  floor: x('The earpiece is on the floor. A small voice is still coming out of it.', 'O fone está no chão. Ainda sai uma voz pequena de dentro dele.'),
  door: x('Go to the voice', 'Ir até a voz'),
  do: {
    lamp: x('Turn the lamp', 'Virar a luminária'), glass: x('Wipe the glass', 'Limpar o vidro'), ear: x('Take the earpiece off', 'Tirar o fone'),
    l1: x('Undo the latch', 'Soltar a trava'), l2: x('Undo the latch', 'Soltar a trava'), l3: x('Undo the latch', 'Soltar a trava'),
  } as Record<Ask, Text>,
  fix: { lamp: x('Turn the lamp back', 'Virar de volta'), ear: x('Put the earpiece on', 'Pôr o fone'), latch: x('Lock the case', 'Trancar a caixa') },
  scene: x('A lead-lined cell. A white porcelain mask in a glass case with three latches, a lamp, a recorder and a yellow line on the floor.', 'Uma cela forrada de chumbo. Uma máscara branca de porcelana numa caixa de vidro com três travas, uma luminária, um gravador e uma linha amarela no chão.'),
  whisper: x('a whisper, inside your head', 'um sussurro, dentro da cabeça'),
}
export const PAPER = {
  h: x('What the recorder heard', 'O que o gravador ouviu'),
  sub: x('The room of SCP-035, one visit. One voice on the tape: yours.', 'Sala do SCP-035, uma visita. Uma voz na fita: a sua.'),
  gap: x('{n} s of silence', '{n} s de silêncio'),
  long: x('a long silence', 'silêncio longo'),
  step: x('one step back', 'um passo para trás'),
  close: x('a latch being closed', 'uma trava sendo fechada'),
  lampBack: x('the lamp being turned', 'a luminária sendo virada'),
  earBack: x('Irene? I’m here.', 'Irene? Estou aqui.'),
  dark: x('the lights are cut', 'a luz é cortada'),
  door: x('the door, three locks', 'a porta, três fechaduras'),
  by: x('Irene, psychologist on duty', 'Irene, psicóloga de plantão'),
  // what she writes under it
  asked: x('There isn’t a single request on this tape. Only your voice, agreeing.', 'Nesta fita não aparece pedido nenhum. Só a sua voz, concordando.'),
  none: x('The mask asked, you refused, and it asked for something smaller. That is how it starts with everybody.', 'A máscara pediu, você recusou, e ela pediu uma coisa menor. É assim que ela começa com todo mundo.'),
  short: x('You left before the mask could ask for much. It will have liked that too.', 'Você saiu antes de a máscara pedir muita coisa. Disso ela também deve ter gostado.'),
  praise: x('The mask liked that you were {a}, and it liked that you {b}. It would have liked anything.', 'A máscara gostou {a} e gostou {b}. Ela ia gostar de qualquer coisa.'),
  left: x('The crew that changes the glass case found {l}. They have put it right.', 'A equipe que troca a caixa de vidro encontrou {l}. Já arrumou.'),
  undone: x('You put things back with your own hands. The tape can’t hear that. I can.', 'Você pôs as coisas no lugar com as próprias mãos. Isso a fita não ouve. Eu ouvi.'),
  cut: x('With the third latch undone, the last thing it wanted was your face. Tomorrow somebody else takes this shift.', 'Com a terceira trava solta, só faltava o seu rosto. Amanhã outra pessoa pega este turno.'),
  again: x('Back to the yellow line', 'Voltar para a linha amarela'),
}
/** Two halves of “it liked that you…”. English takes them in two shapes, Portuguese in one. */
export const WHY: Record<Like, [Text, Text]> = {
  fast: [x('quick', 'da sua pressa'), x('did not hesitate', 'da sua pressa')],
  slow: [x('careful', 'da sua calma'), x('took your time', 'da sua calma')],
  no: [x('hard to persuade', 'do seu não'), x('said no', 'do seu não')],
  back: [x('wary', 'do seu passo para trás'), x('stepped away', 'do seu passo para trás')],
}
export const FOUND: Record<'lamp' | 'ear' | 'n1' | 'n2' | 'n3' | 'hand', Text> = {
  lamp: x('the lamp facing the wall', 'a luminária virada para a parede'),
  ear: x('the earpiece on the floor', 'o fone no chão'),
  hand: x('the print of a hand on the glass', 'a marca de uma mão no vidro'),
  n1: x('one latch undone', 'uma trava solta'),
  n2: x('two latches undone', 'duas travas soltas'),
  n3: x('three latches undone', 'três travas soltas'),
}

export const HERE = [
  x('Listen to the mask. What it asks for lights up: do it with your hand, or answer no.', 'Escute a máscara. O que ela pede fica aceso: faça com a mão, ou responda que não.'),
  x('“Take a step back” comes with the first thing it asks. From the line you see the whole room, can put things back, and can leave.', '“Dar um passo para trás” aparece com o primeiro pedido dela. Da linha, você vê a sala inteira, pode desfazer o que fez e pode sair.'),
  x('Keyboard: Tab and Enter work on everything. Esc takes the step back.', 'Teclado: Tab e Enter servem para tudo. Esc dá o passo para trás.'),
]
export const ABOUT: Text[] = [
  x('A white porcelain mask with the smile of comedy. At times it turns into tragedy, and every photo, film and drawing of it turns at the same moment.', 'Uma máscara branca de porcelana com o sorriso da comédia. Às vezes ela vira tragédia, e toda foto, filme e desenho dela vira no mesmo instante.'),
  x('Whoever comes within 2 metres, or sees it, feels a strong wish to put it on. The mind of anyone who does is lost, and from then on it is the mask that talks and moves.', 'Quem chega a menos de 2 metros, ou a vê, sente uma vontade forte de colocá-la. Quem coloca perde a mente, e daí em diante quem fala e se mexe é a máscara.'),
  x('In conversation it is charming, flattering and brilliant. Talking was enough to turn staff into its helpers, and some of them tried to get it out. It can also read thoughts, with or without a body.', 'Na conversa, ela é encantadora, elogia muito e tem uma inteligência rara. Só falando, transformou funcionários em ajudantes, e alguns tentaram tirá-la de lá. Também lê pensamentos, com ou sem um corpo.'),
  x('A thick fluid seeps from its eyes and mouth and eats away whatever it touches. Later the walls of the cell began to give off blood, and to decay as well.', 'Dos olhos e da boca escorre um líquido grosso que corrói tudo o que toca. Com o tempo, as paredes da cela passaram a soltar sangue e também começaram a se desfazer.'),
]
export const CONTAIN: Text[] = [
  x('An airtight glass case, because glass is what lasts longest. Every two weeks the mask gets a new one.', 'Uma caixa de vidro vedada, porque o vidro é o que resiste por mais tempo. A cada duas semanas a máscara ganha uma nova.'),
  x('A room lined with steel, iron and lead, its doors with three locks each, and at least two guards who never go in.', 'Uma sala forrada de aço, ferro e chumbo, com três fechaduras em cada porta e pelo menos dois guardas, que nunca entram.'),
  x('A psychologist is always on site, and staff are changed often. The mask is no longer allowed a body, however many times that is asked for.', 'Há sempre uma psicóloga ou um psicólogo de plantão, e a equipe é trocada com frequência. A máscara não pode mais ter um corpo, por mais que peçam.'),
]
export const OURS = x('An SCPVerse creation: this visit, everything the mask says, Irene, the latches on the case, the lamp, the yellow line and the recorder. In the file it does speak through the people who wear it, and its whispers leave no sound on the instruments. This page never uses a microphone or a camera.', 'Criação do SCPVerse: esta visita, tudo o que a máscara diz, a Irene, as travas da caixa, a luminária, a linha amarela e o gravador. Na ficha, ela fala por quem a põe no rosto, e os sussurros não deixam som nos aparelhos. Esta página não usa microfone nem câmera.')
export const WARN = x('The original speaks of suicide, deaths and blood.', 'O original fala de suicídio, mortes e sangue.')
