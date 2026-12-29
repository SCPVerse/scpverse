// The end of SCP-5000: the armour seen from the inside, from the visor down to the soles, telling its own story. What it did
// for whoever wore it, it still does to whoever reads: the man is in every sentence, he is called "nobody", and the eye goes
// past him. At the knee, where he switched the filter off, his name shows for the first time. So "nobody" is always the subject
// here, and every sentence must stay true with the name in its place (rascunho/5000/troca.cjs prints them that way).
// The numbers in the comments are the facts of folhas/5000-fim.md. The drawings show only the inside, with no body in it.
import './scp5000-end.css'
import { esc, type PageCtx } from '../../ui/scp-page'
import { hrefOf } from '../../data/files'
import { pieces, say, type Two } from '../prova/pvfim-kit'

const NAME = 'Pietro Wilson'
const T = {
  h: ['From the inside', 'Por dentro'] as Two,
  again: ['Switch the filter back on', 'Ligar o filtro de novo'] as Two,
  read: ['Read without the filter', 'Ler sem o filtro'] as Two,
  off: ['The filter is off. His name is written in every place where he was, from the visor down.', 'O filtro está desligado. O nome dele aparece em cada lugar onde ele estava, da viseira para baixo.'] as Two,
  on: ['The filter is on again.', 'O filtro está ligado de novo.'] as Two,
  up: ['Go up to the visor', 'Subir até a viseira'] as Two,
  gone: ['What he said has been scraped off the plate.', 'O que ele disse foi raspado da chapa.'] as Two,
  left: ['What the original also has', 'O que o original tem a mais'] as Two,
  kin: ['Tied to this story', 'Ligados a esta história'] as Two,
  ours: ['The voice of the armour, the telling that calls Pietro Wilson “nobody”, the engraved plates and the drawings of the inside are SCPVerse creations too. The body kept alive, the shop, the statues, the last line, the memory exam, the December dates and what is said in Ganzir come from the article. So does the filter, but there it does not hide the name of whoever wears the armour: that part is ours.', 'A voz da armadura, o relato que chama Pietro Wilson de “ninguém”, as chapas gravadas e os desenhos por dentro também são criação do SCPVerse. O corpo mantido vivo, a loja, as estátuas, a última linha, o exame de memória, as datas de dezembro e as falas de Ganzir vêm do artigo. O filtro também, mas lá ele não esconde o nome de quem veste a armadura: isso é nosso.'] as Two,
}
const LEFT: Two[] = [
  ['The lists of SCPs let loose on the world, one by one.', 'As listas de SCPs soltos no mundo, um por um.'],
  ['The whole conversation in the jeweller’s, joke by joke.', 'A conversa inteira na joalheria, piada por piada.'],
  ['A news report from Sweden, cut short in the middle.', 'Uma reportagem na Suécia, cortada no meio.'],
  ['The hardest scenes of the road, which we left out.', 'As cenas mais duras do caminho, que deixamos de fora.'],
  ['The loose voices after the last line, all of them.', 'As falas soltas depois da última linha, todas.'],
]
const KIN: [string, Two][] = [
  ['579', ['where the briefcase was going. Its own file also hides what it is.', 'para onde ia a maleta. A ficha dele também esconde o que ele é.']],
  ['1437', ['the hole the man from the shop was heading for.', 'o buraco para onde ia o homem da loja.']],
  ['2000', ['the machine that remakes mankind, which the Foundation destroys in this diary.', 'a máquina que refaz a humanidade, destruída pela Fundação neste diário.']],
]

/** {n} and {N} are the man. */
const VISOR: Two[] = [
  // 13 15
  ['On 2 January 2020, {n} climbed into me in a hurry and shut the helmet.', 'No dia 2 de janeiro de 2020, {n} me vestiu correndo e fechou o capacete.'],
  // 13
  ['Soldiers with real identification had gathered everyone at Site-06 in the canteen and opened fire. They were Task Force Zeta-19, “Lonely Only”. {N} got away.', 'Soldados com identificação verdadeira tinham reunido todo mundo do Site-06 no refeitório e atirado. Eram a força-tarefa Zeta-19, a “Lonely Only”. {N} escapou.'],
  // 3 17
  ['I am a suit of armour. Whoever wears me stays in plain sight, and the others look and do not notice. That is my filter. It hides the name of whoever is in here too. The Foundation built me. On its drawings I am the Absolute Exclusion Harness.', 'Sou uma armadura. Quem me veste continua à vista, e os outros olham e não reparam. Esse é o meu filtro. Ele esconde também o nome de quem está aqui dentro. Foi a Fundação que me fez. Nos desenhos dela, sou o Arnês de Exclusão Absoluta.'],
  // 18
  ['The soldiers took nothing. They checked the bodies and left. {N} stayed and watched, too scared to run.', 'Os soldados não levaram nada. Conferiram os corpos e foram embora. {N} ficou olhando, com medo demais para correr.'],
  // 11
  ['I write down what is thought in here. {N} thought everyone else was dead.', 'Eu escrevo o que se pensa aqui dentro. {N} achou que era o único que tinha sobrado.'],
]
const SHOULDER: Two[] = [
  // 20
  ['I look after the body I carry. Inside me there is no need for food, water or sleep. After hours of desert there was a shelter for agents, with bottles in it. {N} drank water all the same, out of habit.', 'Eu cuido do corpo que carrego. Aqui dentro não é preciso comida, água nem sono. Depois de horas de deserto, apareceu um abrigo de agentes, com garrafas. {N} bebeu água mesmo assim, por costume.'],
]
const CHEST: Two[] = [
  // 21 22
  ['It was there that the message arrived. The O5 Council, which runs the Foundation, had sent it to every government and newspaper. For more than a hundred years it had kept what cannot be explained. Now its mission was to exterminate the human race. There would be no other message.', 'Foi ali que chegou a mensagem. O conselho O5, que comanda a Fundação, a enviou a todos os governos e jornais. Por mais de cem anos, ela guardou o que não se explica. Agora a missão era exterminar a humanidade. Não haveria outra mensagem.'],
  // 29
  ['As a reason, the message gave only circumstances outside the Foundation’s control. {N} wanted to know why.', 'Como motivo, a mensagem só falava em circunstâncias fora do controle da Fundação. {N} queria saber por quê.'],
  // 23
  ['The attack was made with the SCPs, let loose or put to use. {N} wrote it all down for whoever might be left.', 'O ataque foi feito com os próprios SCPs, soltos ou usados como arma. {N} anotou tudo, para quem sobrasse.'],
]
const CHEST2: Two[] = [
  // 31
  ['Then television and the internet stopped all over the world, in a few seconds.', 'Depois, a televisão e a internet pararam no mundo inteiro, em poucos segundos.'],
  // 32 33
  ['{N} had once been a sick boy who loved Sherlock Holmes. Something kept knocking over the flowerpots at home, and {n} hid a cheap camera to find out what.', '{N} tinha sido um menino doente que adorava Sherlock Holmes. Alguma coisa derrubava os vasos de casa, e {n} escondeu uma câmera barata para descobrir o quê.'],
  // 34 45
  ['It was a stray cat. The father killed it. Everyone except the father would have been better off without that camera. All the same, {n} wanted answers, even at the risk of ending like the cat.', 'Era um gato de rua. O pai matou o gato. Menos o pai, todos estariam melhor sem aquela câmera. Mesmo assim, {n} queria respostas, ainda que acabasse como o gato.'],
  // 35 36 37 38
  ['{N} set off for Site-19, a tourist at the end of the world. On the way, {n} buried a soldier killed by his own comrades.', '{N} partiu para o Site-19, como turista no fim do mundo. No caminho, {n} enterrou um soldado morto pelos próprios colegas.'],
]
const DEC = {
  h: ['December file', 'Arquivo de dezembro'] as Two,
  // 46
  open: ['Site-19. The researchers chat like colleagues about how to kill more people. Something is missing from their eyes. These dates were in the database.', 'Site-19. Os pesquisadores conversam como colegas sobre como matar mais gente. Falta alguma coisa nos olhos deles. Estas datas estavam no banco de dados.'] as Two,
  rows: [
    // 47
    [['16 December 2019', '16 de dezembro de 2019'], ['The O5 single out PNEUMA, a project for erasing memories on a mass scale. It works on the collective unconscious, the part that all minds share. There was a breakthrough in mapping it. The rest is censored.', 'O O5 destaca o PNEUMA, um projeto para apagar memórias em massa. Ele trabalha no inconsciente coletivo, a parte que todas as mentes têm em comum. Houve um avanço em mapear esse lugar. O resto está censurado.']],
    // 48
    [['17 December', '17 de dezembro'], ['The O5 vote, and the vote is unanimous. The Ethics Committee agrees. What they voted on is censored.', 'O O5 vota, e a votação é unânime. O Comitê de Ética concorda. O assunto está censurado.']],
    // 49
    [['19 December', '19 de dezembro'], ['Instructions, also censored, go out to the heads of every Site. A wave of resignations follows. Dr Charles Gears is one of them.', 'Seguem instruções, também censuradas, para a chefia de todos os Sítios. Vem uma onda de demissões. O doutor Charles Gears é um dos que saem.']],
    // 50
    [['22 December', '22 de dezembro'], ['Files go out to all the staff with one line: “harden your hearts”. The resignations stop at once.', 'Saem arquivos para toda a equipe, com uma frase: “endureçam o coração”. As demissões param na hora.']],
    // 51
    [['25 December', '25 de dezembro'], ['All communication with the Sites is cut. Over the next week, the staff kill most of the SCPs that are human or that like people. A team is sent to kill Gears. The file does not say whether they managed it.', 'Toda a comunicação com os Sítios é cortada. Na semana seguinte, a própria equipe mata a maior parte dos SCPs humanos e dos que gostam de gente. Mandam um grupo matar Gears. O arquivo não diz se conseguiram.']],
    // 52
    [['2 January 2020', '2 de janeiro de 2020'], ['The staff of every Exclusionary Site are killed. Right after that, the Foundation declares war on mankind.', 'O pessoal de todos os Sítios de Exclusão é morto. Logo em seguida, a Fundação declara guerra à humanidade.']],
  ] as [Two, Two][],
  // 10
  note: ['Exclusionary Site: a place built to keep information safe when reality changes. Site-06 is one.', 'Sítio de Exclusão: lugar feito para guardar informação quando a realidade muda. O Site-06 é um deles.'] as Two,
  // 53
  end: ['An order planted in the mind would explain why the staff obeyed. It would not explain why the O5 wanted this.', 'Uma ordem plantada na mente explicaria a obediência da equipe. Faltaria explicar por que o O5 quis isso.'] as Two,
}
const GLOVE: Two[] = [
  // 54
  ['The world was ending and the files were still censored. {N} was furious.', 'O mundo acabando, e os arquivos ainda censurados. {N} ficou furioso.'],
  // 60 62 63
  ['After that, about three months are missing from me. Then it is half a country further on. {N} was carrying a briefcase. What was inside had to get to SCP-579. {N} felt there was a purpose now, without knowing which.', 'Depois disso, faltam uns três meses na minha memória. Aí já é meio país adiante. {N} carregava uma maleta. O que havia nela tinha de chegar ao SCP-579. {N} sentia que agora existia um propósito, sem saber qual.'],
  // 67
  ['There were too many dead along the way to count. {N} gave up burying them.', 'Os mortos pelo caminho eram tantos que não dava para contar. {N} desistiu de enterrar os outros.'],
  // 70
  ['The Foundation made Yellowstone erupt and destroyed SCP-2000, the machine that could remake mankind. The ash was only a matter of time.', 'A Fundação fez Yellowstone entrar em erupção e destruiu o SCP-2000, a máquina capaz de refazer a humanidade. A cinza era só questão de tempo.'],
  // 75
  ['One night some soldiers of the GOC, the coalition fighting the Foundation, were making coffee by a fire. {N} sat with them. {N} thought of showing up and asking for help. It was too big a risk.', 'Uma noite, soldados da GOC, a coalizão que lutava contra a Fundação, faziam café numa fogueira. {N} sentou com eles. {N} pensou em aparecer e pedir ajuda. Era arriscado demais.'],
]
const GAN = {
  h: ['Ganzir file', 'Arquivo de Ganzir'] as Two,
  // 76 77
  open: ['Ganzir, a fortress city in the Atlantic, built for the last humans. Sound only. Commander Morrison asks the questions, with the scientist Rhodes beside him. The prisoner is Samuel Ross, the first captured Foundation soldier who talks.', 'Ganzir, cidade-fortaleza no Atlântico, feita para os últimos humanos. Só há som. Quem pergunta é o comandante Morrison, com Rhodes, cientista, ao lado. O preso é Samuel Ross, o primeiro soldado da Fundação capturado que fala.'] as Two,
  rows: [
    // 78
    ['Morrison', ['Your colleagues have not said a word. Why are you talking to me?', 'Seus colegas não disseram uma palavra. Por que você está falando comigo?']],
    ['Ross', ['We did a job together in Tenerife. I had a mask on. I recognised you and it made me laugh. That is all.', 'Fizemos um trabalho juntos em Tenerife. Eu estava de máscara. Reconheci você e achei graça. Só por isso.']],
    // 81
    ['Ross', ['Once you find out that you are not supposed to feel pain, there is nothing left to fear.', 'Quando você descobre que não devia sentir dor, não sobra nada para temer.']],
    ['Morrison', ['What does that mean?', 'O que isso quer dizer?']],
    // 82
    ['Ross', ['You… No, you wouldn’t want me to say.', 'Você… Não, você não ia querer que eu dissesse.']],
    ['Morrison', ['I would, very much.', 'Quero, e muito.']],
    ['Ross', ['I’m not talking to you.', 'Não estou falando com você.']],
    // 83
    ['', ['Rhodes confirms that both are protected against everything the Foundation uses to kill through the mind. They insist. Ross says it, and the microphone does not catch it. They ask him to say it louder.', 'Rhodes confirma que os dois estão protegidos contra tudo o que a Fundação usa para matar pela mente. Eles insistem. Ross diz, e o microfone não pega. Pedem que ele fale mais alto.']],
    ['Ross', null],
    ['', ['Morrison and Rhodes start to scream. It goes on until the recording ends. Ross speaks over it.', 'Morrison e Rhodes começam a gritar. O grito vai até o fim da gravação. Ross fala por cima.']],
    // 84
    ['Ross', ['Look what you’ve done to yourselves. I told you that you wouldn’t like it. That’s why you hear your voice.', 'Olhem o que vocês fizeram com vocês mesmos. Eu avisei que não iam gostar. É por isso que você ouve a sua voz.']],
    ['Ross', ['We fight in the light so you can die in the dark.', 'Nós lutamos na luz para vocês morrerem no escuro.']],
    ['Ross', ['…disgusting.', '…que nojo.']],
  ] as [string, Two | null][],
  note: ['The Foundation’s old saying is the other way round: its people die in the dark so that others can live in the light.', 'O antigo lema da Fundação é o contrário: morrer no escuro para que os outros vivam na luz.'] as Two,
  // 85
  end: ['Right after that the city fell, from the inside and from the outside.', 'Logo depois a cidade caiu, por dentro e por fora.'] as Two,
}
const WAIST: Two[] = [
  // 68 86 87
  ['Anything could be contaminated. From then on, no eating and no drinking. I took care of the body. The briefcase helped less each time, and felt worse. {N} began to ask if there really was a reason to go to SCP-579.', 'Tudo podia estar contaminado. Dali em diante, nada de comer nem de beber. Do corpo, cuidava eu. A maleta ajudava cada vez menos, e a sensação era pior. {N} começou a se perguntar se tinha mesmo um motivo para ir ao SCP-579.'],
  // 89 90
  ['There were statues on the roads, soldiers with empty eye sockets and blades for arms, that only move when out of sight. {N} called them Blinkers. They do not notice whoever wears me. But if a statue has to stop, they can work out that someone is looking.', 'Havia estátuas nas estradas, soldados com buracos no lugar dos olhos e lâminas no lugar dos braços, que só se mexem fora da vista. {N} chamou as estátuas de Blinkers. Elas não reparam em quem me veste. Mas, se uma tem de parar, elas deduzem que há um olhar ali.'],
  // 91
  ['On the horizon there was a person stretched from the ground to the clouds, with black gaps around it like wings. Foundation soldiers were shooting at it. {N} found it strange to see the Foundation fight an anomaly.', 'No horizonte apareceu uma pessoa esticada do chão até as nuvens, com vãos pretos em volta, como asas. Soldados da Fundação atiravam nela. {N} estranhou ver a Fundação combater uma anomalia.'],
  // 92 93
  ['One day somebody died close by. {N} could have helped, and no help came. {N} gave up on the list of SCPs in the middle of a line.', 'Um dia, uma pessoa morreu ali perto. {N} podia ter ajudado, e a ajuda não veio. {N} largou a lista de SCPs no meio de uma linha.'],
]
/** The first time his name is seen. */
const SAT: Two = ['Pietro Wilson sat down on the floor.', 'Pietro Wilson sentou no chão.']
const KNEE: Two[] = [
  // 94
  ['At night, in an abandoned jeweller’s, a middle-aged man was sitting by a fire. On my camera, his head is a horseshoe crab. Here the filter was switched off.', 'À noite, numa joalheria abandonada, um homem de meia-idade estava sentado perto de uma fogueira. Na minha câmera, a cabeça dele é um caranguejo-ferradura. Aqui, o filtro foi desligado.'],
  SAT,
  ['He had recognised the man from a file. “I got away too,” he said. “Did you get away too?”', 'Ele tinha reconhecido o homem de uma ficha. “Eu também fugi”, disse. “Você também fugiu?”'],
  // 95 55 96
  ['The man asked when he had last slept. Pietro said that inside me there is no need. “You do need to sleep. Your face is a disaster.” They laughed about Pesterbot, a robot that promised on television to rule the world. Pietro had not laughed for a long time.', 'O homem perguntou quando ele tinha dormido pela última vez. Pietro disse que comigo não precisa. “Precisa dormir, sim. A sua cara está um desastre.” Os dois riram do Pesterbot, um robô que prometia na televisão dominar o mundo. Fazia tempo que Pietro não ria.'],
  // 97 98
  ['The man had been Senior Staff and had seen the second file. It was a set of images with something hidden in them: eggs, trees, religious things. On him it had not worked properly. It had not felt like an order. It felt like being released from something.', 'O homem tinha sido do alto escalão e viu o segundo arquivo. Eram imagens com alguma coisa escondida dentro: ovos, árvores, coisas de religião. Nele, não pegou direito. Não parecia uma ordem. Parecia que alguma coisa o soltava.'],
  // 100 101 102
  ['He did not know what SCP-579 is, and that worried him, because he himself had been somebody important. He was on his way to a hole that leads to another universe. At the door he said: “I hope you find what you’re looking for, at least.” “Me too,” said Pietro.', 'O homem não sabia o que é o SCP-579, e isso o preocupava, porque ele mesmo tinha sido gente importante. Estava a caminho de um buraco que dá em outro universo. Da porta, disse: “Espero que pelo menos você ache o que procura.” “Eu também”, disse Pietro.'],
  // 94
  ['It is the only recording he left without a comment. Then the filter came back on.', 'É a única gravação que ele deixou sem comentário. Depois, o filtro voltou.'],
]
const LEG: Two[] = [
  // 103 104
  ['Site-62C held SCP-579 and should have been a priority. It was abandoned, with no guards. {N} felt as if a gun were pressed to the back of the neck. It was SCP-579 looking. {N} went in.', 'O Site-62C guardava o SCP-579 e devia ser prioridade. Estava abandonado, sem guardas. {N} sentiu como se houvesse uma arma na nuca. Era o SCP-579 olhando. {N} entrou.'],
  // 105 90
  ['A light flickered in the corridor, and there was a statue under it. The statues worked out that {n} was in the corridor. They slashed at everything. This cut is from there, and it went through to the leg.', 'Uma luz piscou no corredor, e havia uma estátua embaixo dela. As estátuas deduziram que {n} estava no corredor. Cortaram tudo. Este talho é de lá, e chegou à perna.'],
  // 105
  ['They were not giving chase. They were going to the same place. {N} had to get there first.', 'Elas não estavam perseguindo. Iam para o mesmo lugar. {N} tinha de chegar antes.'],
]
const SOLE: Two[] = [
  // 106
  ['{N} made it. The door would hold for a few minutes. There was a hole in the floor, and SCP-579 was far below. Thrown from up there, the briefcase would miss. It would only arrive if somebody carried it down in the fall. {N} wrote: “That’s not fair.”', '{N} chegou. A porta aguentaria uns minutos. Havia um buraco no piso, e o SCP-579 estava lá embaixo. Jogada dali, a maleta erraria. Só chegaria se fosse levada na queda. {N} escreveu: “Não é justo.”'],
  // 107
  ['{N} had wanted to be the detective and was only the murder victim, the one who dies for someone else’s story.', '{N} queria ser o detetive e era só a vítima do crime, a que morre na história de outra pessoa.'],
]
// 108
const WHY: Two[] = [
  ['Why is this happening?', 'Por que isto está acontecendo?'],
  ['Why is the Foundation killing everybody?', 'Por que a Fundação está matando todo mundo?'],
  ['Why is this happening?', 'Por que isto está acontecendo?'],
  ['Why did they send out those files?', 'Por que mandaram aqueles arquivos?'],
  ['Why is this happening?', 'Por que isto está acontecendo?'],
  ['Why did Ganzir fall?', 'Por que Ganzir caiu?'],
  ['Why is this happening?', 'Por que isto está acontecendo?'],
  ['Why am I taking this briefcase across the world?', 'Por que estou levando esta maleta pelo mundo?'],
  ['Why is this happening?', 'Por que isto está acontecendo?'],
]
const SOLE2: Two[] = [
  // 109 110
  ['{N} asked whoever reads this to work it out and explain. The door was giving way. {N} took the first step.', '{N} pediu a quem lesse que descobrisse e explicasse. A porta estava cedendo. {N} deu o primeiro passo.'],
  // 111
  ['The diary has one more line. It says: so that’s how it is.', 'O diário tem mais uma linha. Ela diz: então é assim.'],
]
const KNEW: Two = ['{N} understood.', '{N} entendeu.']
// 111 112
const AFTER: Two = ['The life signs stopped. I still have a few voices from later. They are out of order, and nothing says whose they are.', 'Os sinais vitais sumiram. Ainda guardo umas falas de depois. Estão fora de ordem, e nada diz de quem são.']
const VOICES: Two[] = [['“We shouldn’t have looked.”', '“A gente não devia ter olhado.”'], ['“It’ll take time.”', '“Vai levar tempo.”'], ['“It is me.”', '“Sou eu.”'], ['“I feel sick.”', '“Estou passando mal.”']]
// 4
const TURN: Two[] = [['I am broken. The filter no longer works.', 'Estou quebrada. O filtro não funciona mais.'], ['Pietro Wilson understood. He did not write down what.', 'Pietro Wilson entendeu. Não deixou escrito o quê.']]
const NOW: Two[] = [
  // 5 6 9
  ['On 12 April 2020 I appeared in a flash of light in the room of SCP-579, at Site-62C. His body was inside me. A long fall had killed him.', 'Em 12 de abril de 2020, apareci num clarão na sala do SCP-579, no Site-62C. O corpo dele estava aqui dentro. Uma queda longa o tinha matado.'],
  // 1 2 4
  ['These days I am kept switched off in an ordinary storage unit at Site-22. I protected whoever wore me. Now all I can do is store files. They are also on a protected server, with copies for whoever asks.', 'Hoje fico desligada, num depósito comum do Site-22. Eu protegia quem me vestia. Agora só consigo guardar arquivos. Eles também estão num servidor protegido, com cópia para quem pedir.'],
  // 6 7 8
  ['In this world, Pietro Wilson is alive. He works at Site-06, the same one {n} got away from. They examined his memory and asked him about me. He knew nothing.', 'Neste mundo, Pietro Wilson está vivo. Trabalha no Site-06, o mesmo de onde {n} escapou. Examinaram a memória dele e perguntaram sobre mim. Ele não sabia de nada.'],
]

// ---- the drawings: flat, like the pictures above, and always from the inside
const A = '#c9ccc4', B = '#8f978f', D = '#1c2529', O = '#e2521d'
const row = (c: number, f: (i: number) => string) => Array.from({ length: c }, (_, i) => f(i)).join('')
/** One side of the lining. The line starts where the one above stopped, so the wall never breaks. */
const wall = (a: number, mid: number, b: number) => {
  const d = (k: number) => `M0 0H${a - k}C${a - k} 26 ${mid - k} 24 ${mid - k} 50S${b - k} 74 ${b - k} 100H0Z`
  const one = `<path class="is-pad" d="${d(0)}"/><path class="is-shell" d="${d(16)}"/>`
  return `<svg class="nb-wall" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${one}</svg><svg class="nb-wall is-r" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${one}</svg>`
}
const svg = (box: string, cls: string, s: string) => `<svg class="nb-art ${cls}" viewBox="${box}" aria-hidden="true">${s}</svg>`
const buckle = (x: number, y: number) => `<path d="M${x - 34} ${y}h68v46h-68z" fill="${A}"/><path d="M${x - 22} ${y + 12}h44v22h-44z" fill="${D}"/><path d="M${x - 3} ${y + 4}h6v34h-6z" fill="${B}"/>`
const ART = {
  // the only window
  visor: `<svg class="nb-visor" viewBox="0 0 1440 470" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h1440v470H0z" fill="#59656a"/><path d="M0 0h1440v70Q720 -10 0 70z" fill="#6f7b7d"/>${row(9, (i) => `<path d="M${60 + i * 150} ${[44, 30, 20, 13, 10, 13, 20, 30, 44][i]}h120v10h-120z" fill="#59656a"/>`)}<path d="M212 118Q720 34 1228 118Q1272 128 1264 172L1238 306Q1230 340 1190 346Q720 418 250 346Q210 340 202 306L176 172Q168 128 212 118z" fill="${D}"/><clipPath id="nb-win"><path d="M240 144Q720 66 1200 144Q1234 150 1228 182L1206 292Q1200 316 1170 320Q720 386 270 320Q240 316 234 292L212 182Q206 150 240 144z"/></clipPath><g clip-path="url(#nb-win)"><path d="M180 60h1080v340H180z" fill="#ccd2ca"/><circle cx="930" cy="212" r="50" fill="#f7f8f2"/><path d="M180 262Q420 206 700 250T1260 226V400H180z" fill="#b4bbb3"/><path d="M180 306Q520 256 820 300T1260 286V400H180z" fill="${B}"/><path d="M430 60h150L450 400H300zM610 60h44L524 400h-44z" fill="#f7f8f2" opacity=".3"/></g><path d="M0 470V330Q90 350 150 470zM1440 470V330Q1350 350 1290 470z" fill="#424d51"/><path d="M470 470Q500 410 560 404H880Q940 410 970 470z" fill="#424d51"/><path d="M560 404h320v14H560z" fill="#6f7b7d"/></svg>`,
  shoulder: svg('0 0 400 360', 'is-sh', `<path d="M58 0h74l16 214-74 0zM268 0h74l-16 214h-74z" fill="#57635f"/><path d="M70 0h8l16 214h-8zM322 0h8l-16 214h-8z" fill="${B}"/>${buckle(111, 210)}${buckle(289, 210)}<path d="M92 256h40l8 78-30 18-26-18zM268 256h40l8 78-26 18-30-18z" fill="#57635f"/><path d="M200 0V92Q200 160 200 176V360" fill="none" stroke="#3a4549" stroke-width="40"/><path d="M200 0V360" fill="none" stroke="${B}" stroke-width="40" stroke-dasharray="9 9"/><path d="M178 0h8v360h-8z" fill="${A}" opacity=".35"/>`),
  chest: svg('0 0 400 380', 'is-ch', `<path d="M28 40h344v244H28z" fill="#4a3a33"/><path d="M52 60h296v204H52z" fill="${D}"/>${row(6, (i) => `<path d="M${78 + (i % 3) * 90} ${84 + (i > 2 ? 84 : 0)}h64v64h-64z" fill="#7a3216"/><path class="nb-cell" d="M${86 + (i % 3) * 90} ${92 + (i > 2 ? 84 : 0)}h48v48h-48z" fill="${O}"/>`)}<path d="M110 264v40q0 24 40 24h20q24 0 24 52M200 264v116M290 264v40q0 24-40 24h-20q-24 0-24 52" fill="none" stroke="${B}" stroke-width="7"/><path d="M155 264v24q0 20 24 26 14 6 14 66M245 264v24q0 20-24 26-14 6-14 66" fill="none" stroke="${O}" stroke-width="5"/>${[[40, 52], [360, 52], [40, 272], [360, 272]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${B}"/>`).join('')}`),
  // looking down into an empty glove: five ways in, and nothing in them
  glove: svg('0 0 400 400', 'is-gl', `<path d="M78 400V214Q60 190 40 176L4 128Q-6 96 22 88 44 84 60 104L96 146 100 56Q104 24 132 24 158 24 160 56V36Q164 4 192 4 220 4 222 36V56Q226 26 252 28 278 30 278 60V104Q284 80 306 82 330 86 328 112V280Q326 340 300 400z" fill="#46524f"/><g fill="#0e1214"><path d="M114 164V62Q116 40 131 40 145 40 145 62V160zM176 156V44Q178 20 192 20 207 20 207 44V156zM238 160V66Q240 44 253 44 264 46 264 66V166zM292 182V112Q294 98 306 98 316 100 316 114V186z"/><path d="M84 190L20 126Q8 110 22 102 34 98 48 114L98 168z"/></g><path d="M96 214Q200 178 312 214V300Q200 336 96 300z" fill="#364144"/><path d="M96 226Q200 190 312 226M96 288Q200 324 312 288" fill="none" stroke="${B}" stroke-width="4" stroke-dasharray="12 9"/><path d="M78 356h234v44H78z" fill="#5b6764"/>`),
  waist: `<svg class="nb-belt" viewBox="0 0 1440 170" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 34h1440v102H0z" fill="#46514f"/><path d="M0 46h1440M0 124h1440" stroke="#6f7a75" stroke-width="4" stroke-dasharray="16 12"/>${row(5, (i) => `<ellipse cx="${900 + i * 74}" cy="85" rx="11" ry="13" fill="#0e1214"/>`)}<path d="M610 6h220v158H610z" fill="#8f978f"/><path d="M640 36h160v98H640z" fill="#161b1e"/><path d="M712 20h18v130h-18z" fill="#6f7a75"/></svg>`,
  // the bellows of the joint
  knee: svg('0 0 400 360', 'is-kn', row(9, (i) => `<path d="M${24 + Math.abs(4 - i) * 10} ${16 + i * 37}Q200 ${76 + i * 37} ${376 - Math.abs(4 - i) * 10} ${16 + i * 37}V${42 + i * 37}Q200 ${102 + i * 37} ${24 + Math.abs(4 - i) * 10} ${42 + i * 37}z" fill="${i % 2 ? '#333d3f' : '#4a5654'}"/>`)),
  // daylight has only one more way in
  leg: `<svg class="nb-gash" viewBox="0 0 1440 620" preserveAspectRatio="xMaxYMin slice" aria-hidden="true"><path class="nb-beam" d="M1440 40L1130 96 0 420V620L1130 150 1440 110z" fill="#39444a"/><path d="M1440 34L1116 92Q1108 124 1130 156L1440 116z" fill="#eef1ea"/><path d="M1440 34L1116 92l20 10 304-52zM1130 156L1440 116v12l-300 40z" fill="${B}"/></svg>`,
  // the insoles, from above
  sole: svg('0 0 400 420', 'is-so', [0, 1].map((k) => `<g transform="${k ? 'translate(400 0) scale(-1 1)' : ''}"><path d="M64 26Q120-8 156 40 182 96 164 176 152 232 164 296 172 372 116 390 56 392 54 320 58 262 42 196 14 82 64 26z" fill="#232b2e"/><path d="M74 48Q116 22 142 56 160 100 148 160L52 164Q34 92 74 48zM72 300H150Q156 366 114 372 70 370 72 300z" fill="#161b1e"/>${row(5, (i) => `<path d="M58 ${184 + i * 20}h92v7H58z" fill="#161b1e"/>`)}</g>`).join('')),
}
/** Where the letters were, somebody went over the metal until it shone. */
const scraped = `<svg class="nb-scrape" viewBox="0 0 520 64" preserveAspectRatio="none" aria-hidden="true"><path d="M6 14L500 4 514 30 508 56 20 62 2 40z" fill="#c9cfc8"/>${row(46, (i) => { const x = (i * 97) % 480, y = 6 + ((i * 31) % 50), l = 40 + ((i * 53) % 120); return `<path d="M${x} ${y}L${Math.min(516, x + l)} ${y + ((i * 7) % 13) - 6}" stroke="${['#eef1ea', '#87908a', '#f7f8f2', '#a4aca5'][i % 4]}" stroke-width="${1 + (i % 3)}"/>` })}</svg>`

/** `kept.off` is the filter: it lives with the page, so a new language does not switch it back on. */
export function inside({ root, L, reduced }: PageCtx, kept: { off: boolean }) {
  const { old, bar, credit, ours, links } = pieces(root)
  const warn = old.querySelector<HTMLElement>('.spf-w')
  const word = (big: boolean) => (big ? say(['Nobody', 'Ninguém'], L) : say(['nobody', 'ninguém'], L))
  const put = (t: Two) => esc(say(t, L)).replace(/\{([nN])\}/g, (_, k) => `<span class="nb-n">${word(k === 'N')}</span>`).replace(/(?:SCP|Site|Zeta)-\w+/g, '<span class="nb-k">$&</span>')
  const ps = (a: Two[], cls = '') => a.map((t) => { const c = cls || (t === SAT ? 'nb-sat' : ''); return `<p${c ? ` class="${c}"` : ''}>${put(t)}</p>` }).join('')
  const stop = (k: string, h: Two, w: [number, number, number], art: string, text: string) => `<section class="nb-s is-${k}">${wall(...w)}${art}<div class="nb-t"><h3>${say(h, L)}</h3>${text}</div></section>`
  const plate = (k: string, h: Two, w: [number, number, number], text: string) => `<section class="nb-s is-file is-${k}">${wall(...w)}<div class="nb-plate"><i></i><i></i><i></i><i></i><h3>${say(h, L)}</h3>${text}</div></section>`
  const el = document.createElement('section')
  el.className = 'nb'
  el.setAttribute('aria-labelledby', 'nb-h')
  el.innerHTML = `<div class="nb-in">
    <section class="nb-s is-visor">${ART.visor}${wall(100, 40, 96)}<div class="nb-t"><h2 id="nb-h" tabindex="-1">${say(T.h, L)}</h2><h3>${say(['Visor', 'Viseira'], L)}</h3>${ps(VISOR)}</div></section>
    ${stop('shoulder', ['Shoulders', 'Ombros'], [96, 40, 14], ART.shoulder, ps(SHOULDER))}
    ${stop('chest', ['Chest', 'Peito'], [14, 26, 30], ART.chest, `${ps(CHEST)}${ps(CHEST2)}`)}
    ${plate('dec', DEC.h, [30, 22, 34], `<p>${put(DEC.open)}</p><dl>${DEC.rows.map(([d, t]) => `<div><dt>${say(d, L)}</dt><dd>${put(t)}</dd></div>`).join('')}</dl><p class="nb-note">${put(DEC.note)}</p><p>${put(DEC.end)}</p>`)}
    ${stop('glove', ['Glove', 'Luva'], [34, 66, 56], ART.glove, ps(GLOVE))}
    ${plate('gan', GAN.h, [56, 40, 52], `<p>${put(GAN.open)}</p><div class="nb-talk">${GAN.rows.map(([who, t]) => (t ? `<p${who ? '' : ' class="is-heard"'}>${who ? `<b>${who}</b> ` : ''}${put(t)}</p>` : `<p><b>${who}</b> ${scraped}<span class="sr-only">${say(T.gone, L)}</span></p>`)).join('')}</div><p class="nb-note">${put(GAN.note)}</p><p>${put(GAN.end)}</p>`)}
    ${stop('waist', ['Waist', 'Cintura'], [52, 98, 60], ART.waist, ps(WAIST))}
    ${stop('knee', ['Knee', 'Joelho'], [60, 24, 70], ART.knee, ps(KNEE))}
    ${stop('leg', ['Leg', 'Perna'], [70, 84, 88], ART.leg, ps(LEG))}
    ${stop('sole', ['Soles', 'Solas'], [88, 30, 100], ART.sole, `${ps(SOLE)}<ul class="nb-why">${WHY.map((t, i) => `<li${i % 2 ? '' : ' class="is-back"'}>${put(t)}</li>`).join('')}</ul>${ps(SOLE2)}${ps([KNEW], 'nb-knew')}`)}
    <section class="nb-s is-dark"><div class="nb-t">${ps([AFTER])}<ul class="nb-voices">${VOICES.map((t) => `<li>${put(t)}</li>`).join('')}</ul>${ps([TURN[0]])}${ps([TURN[1]], 'nb-turn')}</div></section>
    <section class="nb-s is-now"><div class="nb-t">${ps(NOW)}<div class="nb-act"><button type="button" data-filter></button><button type="button" data-up hidden>${say(T.up, L)}</button></div><p class="nb-say" role="status"></p></div></section>
  </div>
  <div class="nb-out"><div class="nb-bar"></div>
    <div class="nb-more"><div><h3>${say(T.left, L)}</h3><ul>${LEFT.map((t) => `<li>${put(t)}</li>`).join('')}</ul></div><div><h3>${say(T.kin, L)}</h3><ul class="nb-kin">${KIN.map(([id, t]) => `<li><a href="${hrefOf(id)}">SCP-${id}</a> <span>${put(t)}</span></li>`).join('')}</ul></div></div>
    <footer></footer></div>`
  if (bar) el.querySelector('.nb-bar')!.append(bar)
  const mine = document.createElement('p')
  mine.textContent = say(T.ours, L)
  el.querySelector('footer')!.append(credit, ours, mine, ...(warn ? [warn] : []), ...links)
  old.replaceWith(el)

  const flip = el.querySelector<HTMLButtonElement>('[data-filter]')!
  const up = el.querySelector<HTMLButtonElement>('[data-up]')!
  const names = [...el.querySelectorAll<HTMLElement>('.nb-n')].map((e) => [e, e.textContent!] as const)
  const draw = () => {
    for (const [e, was] of names) e.textContent = kept.off ? NAME : was
    el.classList.toggle('is-off', kept.off)
    flip.textContent = say(kept.off ? T.again : T.read, L)
    up.hidden = !kept.off
  }
  draw()
  flip.addEventListener('click', () => {
    kept.off = !kept.off
    // the name is longer than the word: the button must not slide away from the finger
    const y = flip.getBoundingClientRect().top
    draw()
    scrollBy({ top: flip.getBoundingClientRect().top - y, behavior: 'instant' })
    el.querySelector('.nb-say')!.textContent = say(kept.off ? T.off : T.on, L)
  })
  up.addEventListener('click', () => {
    el.querySelector<HTMLElement>('#nb-h')!.focus({ preventScroll: true })
    el.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' })
  })
}
