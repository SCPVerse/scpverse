// The words of SCP-085's page. Cassy writes; the only voice in the room is Ruth's, who has the night shift.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** What Cassy writes on the paper. One-stroke capitals, short: she writes with her finger. {n} is a name. */
export const CASSY = {
  hi: x('HI.', 'OI.'),
  floor: x('DRAW ME A FLOOR?', 'DESENHA UM CHÃO?'),
  longer: x('A BIT LONGER?', 'MAIS COMPRIDO?'),
  ball: x('NOW A BALL.', 'AGORA UMA BOLA.'),
  forgot: x('I ALWAYS FORGET.', 'SEMPRE ESQUEÇO.'),
  door: x('A DOOR?', 'E UMA PORTA?'),
  same: x('SAME SHEET.', 'MESMA FOLHA.'),
  dog: x("A DOG. I KNOW HE WON'T MOVE.", 'UM CACHORRO. SEI QUE NÃO SE MEXE.'),
  good: x('GOOD BOY.', 'BOM GAROTO.'),
  bench: x('A BENCH. A LONG ONE.', 'UM BANCO. COMPRIDO.'),
  name: x('WHAT IS YOUR NAME?', 'COMO VOCÊ CHAMA?'),
  hello: x('HI, {n}.', 'OI, {n}.'),
  noname: x('THAT IS FINE.', 'TUDO BEM.'),
  sit: x('SIT HERE.', 'SENTA AQUI.'),
  soon: x('BACK SOON, {n}.', 'JÁ VOLTO, {n}.'),
  soon0: x('BACK SOON.', 'JÁ VOLTO.'),
  back: x('YOU CAME BACK, {n}.', 'VOCÊ VOLTOU, {n}.'),
  back0: x('YOU CAME BACK.', 'VOCÊ VOLTOU.'),
  more: x('DRAW SOMETHING.', 'DESENHA ALGUMA COISA.'),
  nice: x('I LIKE IT.', 'GOSTEI.'),
  hat: x('HOW DO I LOOK?', 'FICOU BOM?'),
  what: x('WHAT IS IT?', 'O QUE É ISSO?'),
}
/** Ruth. The recorded lines are in pesquisa/falas/085.json, word for word. */
export const RUTHS = {
  intro: x('She lives on that sheet. Her voice never leaves the paper, so talk to her by drawing. The red pencil is yours.', 'Ela mora nessa folha. A voz dela não sai do papel, então converse desenhando. O lápis vermelho é seu.'),
  touch: x('Did you see? Things only move while she is touching them.', 'Reparou? As coisas só se mexem enquanto ela encosta.'),
  file: x('She knows she is a drawing. Somebody once left her own file lying on top of the sheet.', 'Ela sabe que é um desenho. Um dia esqueceram a ficha dela em cima da folha.'),
  still: x('Animals and people never wake up. She still asks for them.', 'Bicho e gente não acordam. Ela pede mesmo assim.'),
  stay: x('Take your time. I am not looking at the clock.', 'Pode ficar. Eu não estou olhando o relógio.'),
  time: x('That is it for tonight. The sheet stays in the room, and I have to check your pockets.', 'Por hoje é só. A folha fica na sala, e eu preciso olhar os seus bolsos.'),
  shut: x('She shut the door. It is the only thing in here that locks from her side.', 'Ela fechou a porta. É a única coisa aqui que tranca pelo lado dela.'),
  knock: x('She is in there. Knock first.', 'Ela está lá dentro. Bata antes.'),
  free: x('Draw whatever you like. If it is an animal or a person, tell me, or she will think it is a thing.', 'Desenhe o que quiser. Se for bicho ou gente, me avise, senão ela acha que é coisa.'),
  burn: x('The old sheet goes into the incinerator. Those are the rules. Are you sure?', 'A folha antiga vai para o incinerador. É a regra. Tem certeza?'),
  help: x('Do you want me to draw it? I draw badly. She does not mind.', 'Quer que eu desenhe? Eu desenho mal. Ela não liga.'),
  full: x('There is hardly any white left. Rub something out, or ask me for a clean sheet.', 'Quase não sobrou branco. Apague alguma coisa, ou me peça uma folha limpa.'),
}
export type RuthKey = keyof typeof RUTHS

export const T = {
  h1: x('Cassy', 'Cassy'), was: x('Cassandra', 'Cassandra'), who: x('Ruth, night shift', 'Ruth, do plantão'),
  sheet: x('The sheet where Cassy lives. You draw on it with the red pencil.', 'A folha onde a Cassy mora. Você desenha nela com o lápis vermelho.'),
  rub: x('Rub out', 'Apagar'), ask: x('Ask Ruth to draw', 'Pedir à Ruth que desenhe'), alive: x('It is an animal or a person', 'É bicho ou gente'),
  sit: x('Stay beside her', 'Ficar ao lado dela'), knock: x('Knock on the door', 'Bater na porta'), fresh: x('Ask for a clean sheet', 'Pedir uma folha limpa'),
  burn: x('Yes, burn it', 'Sim, pode queimar'), keep: x('No, leave it', 'Não, deixe assim'),
  nameL: x('Your name, on her paper', 'Seu nome, no papel dela'), nameOk: x('Write it', 'Escrever'), nameNo: x('I would rather not say', 'Prefiro não dizer'),
  writes: x('Cassy writes: {t}', 'Cassy escreve: {t}'),
}
/** What happens on the paper, for whoever cannot see it. */
export const SEEN = {
  open: x('A young woman drawn in black ink, in a summer dress and with a ponytail, sits hugging her knees on a white sheet. There is nothing else on it.', 'Uma moça desenhada à tinta preta, de vestido de verão e rabo de cavalo, está sentada abraçando os joelhos numa folha branca. Não há mais nada nela.'),
  wave: x('She notices the pencil, gets up and waves.', 'Ela percebe o lápis, se levanta e acena.'),
  floor: x('She jumps onto the line and walks along it, up and down every bump.', 'Ela pula para cima da linha e anda por ela, subindo e descendo cada calombo.'),
  ball: x('She throws the ball to you. The moment it leaves her hand it stops in the air.', 'Ela joga a bola para você. Assim que sai da mão dela, a bola para no ar.'),
  door: x('She knocks, opens the door, walks through it and comes out on the same sheet. She shrugs.', 'Ela bate, abre a porta, passa e sai na mesma folha. Dá de ombros.'),
  dog: x('She kneels and strokes the dog. The drawing does not move. She stays there with it for a while, then carries the ball over and leaves it next to its paws.', 'Ela se ajoelha e faz carinho no cachorro. O desenho não se mexe. Ela fica um tempo ali com ele, depois traz a bola na mão e deixa ao lado das patas.'),
  bench: x('She sits down at one end of the bench and leaves the rest free.', 'Ela se senta numa ponta do banco e deixa o resto livre.'),
  pat: x('She pats the bench beside her.', 'Ela bate com a mão no banco, ao lado dela.'),
  lean: x('She leans her head towards your pencil and stays like that.', 'Ela encosta a cabeça perto do seu lápis e fica assim.'),
  shut: x('She waves, goes behind the door you drew and closes it. Now nobody can see her.', 'Ela acena, vai para trás da porta que você desenhou e a fecha. Agora ninguém consegue vê-la.'),
  out: x('The door opens and she comes out.', 'A porta se abre e ela sai.'),
  hat: x('She puts it on her head.', 'Ela põe na cabeça.'), small: x('She picks it up, looks at it closely and leaves it hanging in the air.', 'Ela pega, olha de perto e deixa parado no ar.'),
  seat: x('She sits on it and swings her legs.', 'Ela se senta em cima e balança as pernas.'), tall: x('She leans on it. While she touches it, it sways.', 'Ela se encosta. Enquanto ela toca, a coisa balança.'),
  rope: x('She climbs onto the line and crosses it with her arms open.', 'Ela sobe na linha e atravessa de braços abertos.'), still: x('She strokes it. It does not move. She stays a little.', 'Ela faz carinho. Não se mexe. Ela fica um pouco.'),
  touch: x('She puts her palm against the tip of your pencil.', 'Ela encosta a palma da mão na ponta do seu lápis.'),
}
export const HERE = [
  x('Draw on Cassy’s sheet with the red pencil: hold and move. She writes what she would like, and she uses what you draw.', 'Desenhe na folha da Cassy com o lápis vermelho: segure e mova. Ela escreve o que queria, e usa o que você desenhar.'),
  x('It can be crooked. There is no wrong drawing and no hurry. “Rub out” takes away the last stroke, and Ruth can draw for you.', 'Pode sair torto. Não existe desenho errado nem pressa. “Apagar” tira o último traço, e a Ruth pode desenhar por você.'),
  x('The sheet stays in this browser as you left it, with everything on it.', 'A folha fica guardada neste navegador do jeito que você deixou, com tudo o que tem nela.'),
]
export const FILE = {
  about: [
    x('A woman drawn in black and white, about 15 centimetres tall, in a summer dress and with her long hair in a ponytail. She is awake, she thinks, and she would rather be called Cassy. A pen that is itself an anomaly (SCP-067) drew her, and the machine we call SCP-914 did the rest. Nobody has managed to do it twice.', 'Uma mulher desenhada em preto e branco, com uns 15 centímetros, de vestido de verão e cabelo comprido preso num rabo de cavalo. Está acordada, pensa e prefere ser chamada de Cassy. Uma caneta que também é anômala (SCP-067) fez o desenho, e a máquina que chamamos de SCP-914 fez o resto. Ninguém conseguiu repetir.'),
    x('Whatever is drawn on the same page is real for her: she can wear it, drink it or drive it. It moves while she touches it and stops as soon as she lets go. Animals and people are the exception. They stay ink.', 'O que estiver desenhado na mesma página é de verdade para ela: dá para vestir, beber, dirigir. A coisa se mexe enquanto ela encosta e para assim que ela solta. Bicho e gente são a exceção. Continuam sendo tinta.'),
    x('Her voice cannot be heard, so she writes and uses sign language. For a long time nobody told her what she was. Then a researcher let her own file touch her sheet, and she read it. Since then she has shown signs of depression. Having something to do helps: she once spent a year putting together a 1964 Mustang, part by part, from technical drawings.', 'A voz dela não dá para ouvir, então ela escreve e usa língua de sinais. Por muito tempo ninguém contou a ela o que ela era. Até que um pesquisador deixou a ficha dela encostar na folha, e ela leu. Desde então tem sinais de depressão. Ter o que fazer ajuda: ela já passou um ano montando um Mustang 1964, peça por peça, a partir de desenhos técnicos.'),
  ],
  contain: [
    x('She lives in one white drawing pad. People with Level 2 access may visit her, with somebody watching, and everybody is searched on the way in and on the way out.', 'Ela mora num único bloco de desenho branco. Quem tem acesso de nível 2 pode visitar, com alguém olhando, e todo mundo é revistado na entrada e na saída.'),
    x('No paper or canvas leaves the room. She can step from one sheet to another when they touch, so every scrap is checked and burnt. If there is a fire, the air in the room is replaced with carbon dioxide: put on an oxygen mask first.', 'Nenhum papel ou tela sai da sala. Ela passa de uma folha para outra quando as duas se encostam, então cada sobra é conferida e queimada. Se houver incêndio, o ar da sala é trocado por gás carbônico: ponha a máscara de oxigênio antes.'),
  ],
}
export const OURS = x('Ruth, the visit, everything Cassy writes here and the closed door were invented by SCPVerse. The drawing of Cassy is ours too, made in code.', 'A Ruth, a visita, tudo o que a Cassy escreve aqui e a porta fechada são criação do SCPVerse. O desenho da Cassy também é nosso, feito em código.')
