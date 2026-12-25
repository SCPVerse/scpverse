// SCP-1370: everything that is said, and the pieces his name is made of. The titles, threats and answers are ours: the
// ones in the article are not copied. He never asks and never exclaims: every sentence ends in a full stop.
// A bar (|) is one of his pauses in the wrong place; it is never shown.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Thing = 'plant' | 'rack' | 'vac' | 'chair'
export type Foe = Thing | 'hand' | 'self' | 'cam' | 'glass'

/** Pieces of the name. The first ones he makes up; the others he collects. The ids are what the plaque keeps. */
export const SEG: Record<string, Text> = {
  marshal: x('Marshal Ruin', 'o Marechal Ruína'),
  shins: x('the Terror of All Shins', 'o Terror de Todas as Canelas'),
  nine: x('Megadread Nine Thousand', 'o Megapavor Nove Mil'),
  duke: x('the Grand Duke of the End', 'o Grão-Duque do Fim'),
  prof: x('Professor Cataclysm', 'o Professor Cataclismo'),
  baron: x('Baron Crumple', 'o Barão Amassa'),
  rex: x('Rex Ferreus', 'Rex Ferreus'),
  comte: x('le Comte du Désastre', 'le Comte du Désastre'),
  plant: x('Devourer of Indirect Light', 'Devorador da Luz Indireta'),
  rack: x('Scourge of Hats and Raincoats', 'Flagelo dos Chapéus e das Capas de Chuva'),
  vac: x('He Who Was Not Dust', 'Aquele que Não Era Pó'),
  chair: x('Tamer of the Spinning Throne', 'Domador do Trono Giratório'),
  hand: x('Victor over the Beast with Five Heads', 'Vencedor da Fera de Cinco Cabeças'),
  self: x('Only Rival of Himself', 'Único Rival de Si Mesmo'),
  cam: x('Before Whom the Eye Blinked', 'Diante de Quem o Olho Piscou'),
  glass: x('Sworn Enemy of the One Who Smiles', 'Inimigo Jurado do que Sorri'),
  help: x('Standing by His Own Merit', 'de Pé por Mérito Próprio'),
}
export const TITLES = ['marshal', 'shins', 'nine', 'duke', 'baron', 'rex', 'prof', 'comte']

/** What he says. */
export const BOT: Record<string, Text> = {
  // behind the glass
  'in-0': x('This glass is afraid of me. That is why | it stands between us.', 'Este vidro tem medo de mim. Por isso ficou | entre nós.'),
  'in-1': x('I counted my enemies today. One | museum.', 'Hoje contei os meus inimigos. Um | museu.'),
  'in-2': x('You. With the face. Open this and meet your end. The latch is | on the right.', 'Você. Com esse rosto. Abra isto e conheça o seu fim. O trinco fica | à direita.'),
  out: x('That was your last mistake. I am', 'Esse foi o seu último erro. Eu sou'),
  // out in the gallery
  empty: x('Nobody here. Nobody there. The room has surrendered | early.', 'Ninguém aqui. Ninguém ali. A sala se rendeu | cedo.'),
  you: x('Only you are left, tall one. Come down here. I do not | climb.', 'Só falta você, criatura comprida. Desça aqui. Eu não | escalo.'),
  'roam-0': x('This gallery has twenty-seven walls. I have defeated | four.', 'Esta galeria tem vinte e sete paredes. Já venci | quatro.'),
  'roam-1': x('I do not limp. I am | circling you.', 'Eu não manco. Estou | cercando você.'),
  'roam-2': x('Somebody will speak. And I | will hear it.', 'Alguém vai falar. E eu | vou ouvir.'),
  fled: x('Silence. The enemy has fled. Write down | the hour.', 'Silêncio. O inimigo fugiu. Anotem | a hora.'),
  again: x('You again. Last time I let you | live.', 'Você de novo. Da última vez eu deixei você | viver.'),
  wait: x('I heard that. Wait your turn. I am busy with | the floor.', 'Eu ouvi isso. Espere a sua vez. Estou ocupado com | o chão.'),
  // the philodendron
  'plant-1': x('There is someone in that pot. Come out and kneel. I am', 'Tem alguém naquele vaso. Saia e se ajoelhe. Eu sou'),
  'plant-2': x('I have your arm. You have | many arms. I will take them in order.', 'Peguei o seu braço. Você tem | muitos braços. Vou em ordem.'),
  'plant-3': x('I have mastered the pot. From | underneath.', 'Já dominei o vaso. Por | baixo.'),
  // the coat rack
  'rack-1': x('A thin giant. With a hat. He thinks he is | better than me. I am', 'Um gigante magro. De chapéu. Ele se acha | melhor do que eu. Eu sou'),
  'rack-2': x('I will take you by the leg. You have one. This will be | quick.', 'Vou pegar você pela perna. Você só tem uma. Vai ser | rápido.'),
  'rack-3': x('You have switched off | the world. Cowardly. It worked.', 'Você apagou | o mundo. Covarde. Funcionou.'),
  'rack-4': x('The wall has joined your side. I will | remember.', 'A parede passou para o seu lado. Eu vou | lembrar.'),
  // the vacuum cleaner
  'vac-1': x('A beast with a trunk. It hides | its eyes. I am', 'Uma fera de tromba. Ela esconde | os olhos. Eu sou'),
  'vac-2': x('Nobody lifts my feet. I can hardly | do it myself.', 'Ninguém levanta os meus pés. Eu mesmo mal | consigo.'),
  'vac-3': x('Let go of my face. I am | using it.', 'Largue o meu rosto. Estou | usando.'),
  'vac-4': x('I was thrown. With | respect.', 'Fui arremessado. Com | respeito.'),
  // the chair
  'chair-1': x('You have wheels. You are planning | to run. I am', 'Você tem rodinhas. Está planejando | fugir. Eu sou'),
  'chair-2': x('I am the tallest thing in this room. From here | to here.', 'Eu sou o mais alto desta sala. Daqui | até aqui.'),
  'chair-3': x('The building is turning. I ordered | that.', 'O prédio está girando. Fui eu | que mandei.'),
  'chair-4': x('Tell the floor to wait. I was not | finished.', 'Diga ao chão que espere. Eu não tinha | acabado.'),
  // the visitor's own hand
  'hand-1': x('The hand can talk. Five heads and not one | eye. I am', 'A mão fala. Cinco cabeças e nenhum | olho. Eu sou'),
  'hand-2': x('I am pushing you. Feel how | I push.', 'Estou empurrando. Sinta como | eu empurro.'),
  'hand-3': x('The hand cheated. It stayed | where it was.', 'A mão trapaceou. Ficou | onde estava.'),
  // his own back
  'self-1': x('There is someone behind me. He is fast. I am', 'Tem alguém atrás de mim. Ele é rápido. Eu sou'),
  'self-2': x('When I turn, he turns. A | professional.', 'Quando eu viro, ele vira. Um | profissional.'),
  'self-3': x('We both fell. I fell | better.', 'Caímos os dois. Eu caí | melhor.'),
  // the camera, and the other one in the glass
  'cam-1': x('The eye on the wall is following me. I am', 'O olho na parede está me seguindo. Eu sou'),
  'cam-2': x('Come down from there. Or lend me | a ladder.', 'Desça daí. Ou me empreste | uma escada.'),
  'cam-3': x('The eye blinked. Write that | down.', 'O olho piscou. Anotem | isso.'),
  'glass-1': x('Another one. Small. Badly | put together. I am', 'Mais um. Pequeno. Mal | montado. Eu sou'),
  'glass-2': x('You are smiling at me. Stop | smiling.', 'Você está sorrindo para mim. Pare | de sorrir.'),
  'glass-3': x('He fell too. I | saw it.', 'Ele também caiu. Eu | vi.'),
  // to the ceiling
  'floor-0': x('Ceiling. You are | next.', 'Teto. Você é | o próximo.'),
  'floor-1': x('The floor is mine now. I am | inspecting it.', 'O chão agora é meu. Estou | inspecionando.'),
  'floor-2': x('I could stand up. I am letting you | worry.', 'Eu poderia me levantar. Estou deixando você | preocupado.'),
  'floor-3': x('Whoever lifts me will be destroyed. First | thing. After the lifting.', 'Quem me levantar será destruído. Logo | depois. De me levantar.'),
  // in the visitor's hands
  'lift-0': x('Take your hand off | the end of the world.', 'Tire a mão | do fim do mundo.'),
  'lift-1': x('I was about to | do that.', 'Eu já ia | fazer isso.'),
  'lift-2': x('You will pay for | this kindness.', 'Você vai pagar por | esta gentileza.'),
  'air-0': x('My feet have conquered | the air.', 'Os meus pés conquistaram | o ar.'),
  'air-1': x('Lower. I was not finished | with the floor.', 'Mais baixo. Eu não tinha acabado | com o chão.'),
  add: x('Add this | to my name.', 'Acrescentem isto | ao meu nome.'),
  // the nickname
  'nick-1': x('What did you | call me.', 'Do que você | me chamou.'),
  'nick-2': x('Good. The weak will hear it and | sit down. From now on I am', 'Ótimo. Os fracos vão ouvir e | sentar. De agora em diante eu sou'),
  'nick-3': x('the Merciless', 'o Impiedoso'),
  'nick-4': x('That one is already mine. Bring me | another.', 'Esse já é meu. Tragam | outro.'),
  // back behind the glass
  home: x('I return to my fortress. Because I | want to.', 'Volto para a minha fortaleza. Porque eu | quero.'),
  draft: x('Nobody locked it. The war | goes on.', 'Ninguém trancou. A guerra | continua.'),
  'name-a': x('Silence. Behind this glass stands', 'Silêncio. Atrás deste vidro está'),
  'name-z': x('and this door is locked because I ordered it.', 'e esta porta está trancada porque eu mandei.'),
}

/** What the things say: a colleague next door, with the other end of the little speaker. */
export const OBJ: Record<string, Text> = {
  'plant-a': x('Good afternoon! I am a philodendron. I like shade and a little water.', 'Boa tarde! Eu sou um filodendro. Gosto de sombra e de um pouco de água.'),
  'plant-b': x('I would love to, but I am potted.', 'Eu adoraria, mas estou plantado.'),
  'plant-c': x('Oh, careful with that one. It is new.', 'Ai, cuidado com essa aí. É folha nova.'),
  'plant-d': x('Are you comfortable down there?', 'Está confortável aí embaixo?'),
  'rack-a': x('Hello there. May I take your coat?', 'Olá! Posso guardar o seu casaco?'),
  'rack-b': x('So nice to meet you. Do mind the raincoat.', 'Muito prazer. Só cuidado com a capa de chuva.'),
  'rack-c': x('I think you are facing the wall, sir.', 'Acho que o senhor está de frente para a parede.'),
  'vac-a': x('Hi! Sorry about the crumbs. I am getting to them.', 'Oi! Desculpe as migalhas. Já vou cuidar delas.'),
  'vac-b': x('Could you lift your feet for a moment?', 'O senhor pode levantar os pés um instantinho?'),
  'vac-c': x('It was only a bit of fluff. There, all gone.', 'Era só um fiapo. Pronto, já saiu.'),
  'chair-a': x('Come in, sit down. You look tired.', 'Entre, sente-se. O senhor parece cansado.'),
  'chair-b': x('There is a lever on the side, if you would like to be taller.', 'Tem uma alavanca do lado, se quiser ficar mais alto.'),
  'chair-c': x('Most people stop after one turn.', 'Quase todo mundo para na primeira volta.'),
  'hand-a': x('Hello, hello. Is this thing on?', 'Alô, alô. Está ligado isto aqui?'),
  'hand-b': x('Oh, was that you?', 'Ah, era o senhor?'),
  'self-a': x('Hello? It is rather dark back here.', 'Oi? Está meio escuro aqui atrás.'),
  'self-b': x('I am still behind you.', 'Continuo atrás do senhor.'),
  more: x('Hello again. Shall we carry on?', 'Olá de novo. Vamos continuar?'),
}

export const T = {
  h: x('Pesterbot', 'Pesterbot'), gal: x('Gallery 27', 'Galeria 27'),
  known: x('Calls himself', 'Diz que se chama'), made: x('About 1 m tall. Old meters, lamps and tools. No motor, no battery.', 'Cerca de 1 m. Medidores, luminárias e ferramentas velhas. Sem motor, sem pilha.'),
  open: x('Open the case', 'Abrir a vitrine'), lock: x('Lock the case', 'Trancar a vitrine'), put: x('Put him in the case', 'Pôr na vitrine'), up: x('Stand him up', 'Pôr de pé'),
  spk: x('Small speaker. Drag it onto something, or press to hold it yourself', 'Alto-falante pequeno. Arraste até alguma coisa, ou aperte para segurar na mão'),
  note: x('Put this on something. I do the voice from next door.', 'Encoste isto em alguma coisa. Eu faço a voz, da sala ao lado.'),
  onto: x('Put the speaker on {t}', 'Encostar o alto-falante {t}'), bot: x('SCP-1370. Put the speaker on his back', 'SCP-1370. Encostar o alto-falante nas costas dele'),
  nickL: x('Tell him what people call him', 'Conte para ele como o chamam por aí'), nickB: x('Say it', 'Dizer'), nickP: x('Tin Pot, Short Stuff…', 'Latinha, Tampinha…'),
  slipH: x('Security, night round', 'Segurança, ronda da noite'), slip: x('You left the case open. We found him in the corridor, giving the wall clock one last chance to surrender. The clock is fine. Lock it this time.', 'Você deixou a vitrine aberta. Achamos o robô no corredor, dando ao relógio da parede uma última chance de se render. O relógio passa bem. Desta vez, tranque.'),
  who: x('SCP-1370', 'SCP-1370'),
}
export const THINGS: Record<Thing, Text> = { plant: x('the philodendron', 'no filodendro'), rack: x('the coat rack', 'no cabideiro'), vac: x('the vacuum cleaner', 'no aspirador'), chair: x('the swivel chair', 'na cadeira giratória') }
export const HERE = [
  x('Open the case and let him out. Drag the little speaker onto a thing: once it has a voice, he believes somebody is there and challenges it.', 'Abra a vitrine e deixe o robô sair. Arraste o alto-falante até uma coisa: quando ela ganha voz, ele acredita que há alguém ali e a desafia.'),
  x('He falls and cannot get up alone. Press him or drag him to stand him up, or carry him anywhere, even to the case.', 'Ele cai e não se levanta sozinho. Aperte ou arraste para pôr de pé, ou carregue para onde quiser, até para a vitrine.'),
  x('With the keyboard: Tab goes through the things, Enter puts the speaker there. Click his words to hurry him.', 'No teclado: Tab passa pelas coisas, Enter encosta o alto-falante. Clique na fala dele para apressar.'),
  x('To finish, put him back in the case and lock it.', 'Para terminar, ponha o robô na vitrine e tranque.'),
]
/** What is on the screen, without the marks for his pauses. */
export const plain = (s: string) => s.replace(/\s*\|\s*/g, ' ')
