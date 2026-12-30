// Part 2, the power station: an old password, the papers of the people who worked there, and a voice on the radio.
import { alone, box, line, log, say, scene, wall, x, type Bit } from './r1730-kit'

const eng = x('Engineer 242', 'Engenheiro 242')
export const two: Bit[] = [
  scene(x('An old password', 'Uma senha antiga')),
  log(
    x('Before the robot, three people had tried the power station: team Y-24. The door was locked, and blowing it open could have brought the roof down on them.', 'Antes do robô, três pessoas tinham tentado a usina: a equipe Y-24. A porta estava trancada, e explodi-la podia derrubar o teto em cima deles.'),
    x('One of them had an idea. In our world there is an old director called Jameson. They rang him and asked for the password he used back when Site-19 was being built.', 'Alguém da equipe teve uma ideia. No nosso mundo há um diretor antigo, chamado Jameson. Ligaram para ele e pediram a senha que ele usava na época em que o Sítio-19 foi construído.'),
  ),
  box('m-door', line('', x('Hello, Researcher Jameson.', 'Olá, Pesquisador Jameson.'))),
  log(
    x('The door opened. The two worlds had once been that much alike.', 'A porta abriu. Os dois mundos já tinham sido parecidos a esse ponto.'),
    x('Inside, one of the reactors was far too hot. There were dead people around it, and under them the question about Site-13. Pipes ran from the reactors straight into the ground, all with the same label.', 'Lá dentro, um dos reatores estava quente demais. Havia gente morta em volta dele e, embaixo, a pergunta sobre o Sítio-13. Dos reatores saíam canos direto para baixo da terra, todos com a mesma etiqueta.'),
  ),
  wall(x('Body pit', 'Poço dos corpos'), undefined, 'is-label'),
  log(x('The three went down after the pipes. The signal began to break up.', 'Os três desceram atrás dos canos. O sinal começou a falhar.')),
  say(x('The captain of Y-24', 'O capitão da Y-24'), x('“There’s a light over there.”', '“Tem uma luz ali.”')),
  say(x('Another of the three', 'Outro dos três'), x('“Hello? Do you need help?”', '“Oi? Você precisa de ajuda?”')),
  log(
    x('Nothing else came. A day later the team was given up for lost.', 'Não veio mais nada. Um dia depois, a equipe foi dada como perdida.'),
    x('After a week, one of their cameras came on for thirteen seconds. Some people were standing round a table, looking down. One of them turned to face the lens.', 'Depois de uma semana, a câmera de um deles ligou por treze segundos. Umas pessoas estavam em volta de uma mesa, olhando para baixo. Uma delas virou o rosto para a lente.'),
    x('The black mud was tested. It was blood, mixed with waste from the reactors.', 'A lama preta foi examinada. Era sangue, misturado com resto de reator.'),
  ),

  scene(x('What the robot sent out', 'O que o robô mandou')),
  box('m-paper is-ethics',
    line('is-to', x('To Dr. Hadley', 'À Dra. Hadley')),
    line('', x('Thank you for writing to us. You are at Site-13 because you are among the best in your profession, and we cannot spare you. We will not allow you to transfer.', 'Agradecemos o seu contato. A senhora está no Sítio-13 porque é das melhores na sua profissão, e não podemos abrir mão disso. A sua transferência não será permitida.')),
    line('', x('We understand your concern about the Director’s orders. Please bear in mind that an anomaly in human form only looks human. The rights we grant to people do not apply to it.', 'Entendemos a sua preocupação com as ordens do diretor. Lembre, porém, que uma anomalia em forma de gente só parece gente. Os direitos que garantimos às pessoas não valem para ela.')),
    line('', x('Our work is to learn all that can be learned from each one. After that, we destroy it.', 'O nosso trabalho é aprender com cada uma tudo o que der. Depois disso, nós a destruímos.')),
    line('is-by', x('Chair, Ethics Committee, SCP Foundation. Head of Ethics, Global Occult Coalition', 'Chefe do Comitê de Ética, Fundação SCP. Chefe de Ética, Coalizão Oculta Global'))),
  log(x('Among the other files are the everyday papers of the Site. They tested one prisoner until he died, brought him back, and began again.', 'Entre os outros arquivos estão os papéis do dia a dia do Sítio. Testavam um preso até ele morrer, traziam-no de volta e começavam outra vez.')),
  box('m-slips',
    box('m-paper is-slip', line('', x('The waste from the pit is meant to be piped away. It keeps getting sucked back up into the reactor. It’s toxic, and I don’t want to send my people in to clean it.', 'Os resíduos do poço deviam ir embora pelo cano. Vivem sendo puxados de volta para dentro do reator. Aquilo é tóxico, e não quero mandar o meu pessoal limpar.')), line('is-by', x('Engineer 129', 'Engenheiro 129'))),
    box('m-paper is-slip is-2', line('', x('New orders from Director Emerson: terminate the whole wing of those in human form. When it suits you, we can start to empty the floors.', 'Novas ordens do diretor Emerson: eliminar a ala inteira dos que têm forma de gente. Quando for conveniente, começamos a esvaziar os andares.')), line('is-by', x('Dr. 790', 'Dr. 790')))),

  scene(x('Engineer 242 writes to Hadley', 'O Engenheiro 242 escreve a Hadley')),
  box('m-paper is-note',
    line('', x('Dr. Hadley, the Thresher is set the way you wanted. When you give the word, the reactors will go up to the full 55 gigawatts it needs. I doubt that they will survive it.', 'Dra. Hadley, a Thresher está ajustada como a senhora pediu. Quando der a ordem, os reatores vão subir até os 55 gigawatts de que ela precisa. Duvido que eles aguentem.')),
    line('', x('It isn’t my machine, so forgive me for saying this. It is still very unstable. The small tests were encouraging, but it is only meant for when there is nothing else left to try. It could damage reality here, and also in the place where it ends up. I hope you know what you’re doing.', 'A máquina não é minha, então me desculpe por dizer isto. Ela ainda é muito instável. Os testes pequenos foram animadores, mas ela só existe para quando não sobrar mais nada a tentar. Pode estragar a realidade daqui, e também a do lugar aonde ela for parar. Espero que a senhora saiba o que está fazendo.')),
    line('is-by', eng)),
  box('m-paper is-note is-2',
    line('', x('They took your patient today. I changed his record, and I made sure the way out of the pit is still blocked. I don’t know what you have planned.', 'Hoje levaram o seu paciente. Eu troquei o registro dele e garanti que a saída do poço continua entupida. Não sei o que a senhora planejou.')),
    line('is-by', eng)),
  log(x('Hadley’s patient was a boy, Elijah, who lived only on blood. They ordered him destroyed, as they did with the others. She altered his record so that he would survive.', 'O paciente de Hadley era um menino, Elijah, que só vivia de sangue. Mandaram destruí-lo, como faziam com os outros. Ela mexeu no papel dele para que ele sobrevivesse.')),

  scene(x('Hadley writes to the director', 'Hadley escreve ao diretor')),
  box('m-paper is-hadley',
    line('is-to', x('Director Emerson,', 'Diretor Emerson,')),
    line('', x('First of all: calling your scientists by numbers was always a joke. If you want to wipe out a person, all it takes is a cubicle.', 'Antes de tudo: chamar os seus cientistas por número sempre foi uma piada. Para apagar uma pessoa, basta um cubículo.')),
    line('', x('It is my fault that everything got loose. I won’t lie to you about that.', 'A culpa de tudo ter se soltado é minha. Sobre isso não vou mentir.')),
    line('', x('Elijah never chose to be what he is. He had as much right to live as you or I. You wanted him gone like all the rest, so I changed his record.', 'Elijah não escolheu ser como é. Tinha tanto direito de viver quanto você ou eu. Você quis se livrar dele como de todos os outros, então eu mudei o registro dele.')),
    line('', x('Now you get to choose. Stay, and be eaten by the creatures you have tortured. Or switch on the Thresher and hope it drops you in a kinder world than this one. Either way, ours will be rid of you.', 'Agora a escolha é sua. Fique, e seja devorado pelas criaturas que você torturou. Ou ligue a Thresher e torça para ela largar você num mundo melhor do que este. De um jeito ou de outro, o nosso se livra de você.')),
    line('is-big', x('This is your death camp, Elliott. You will die in it.', 'Este é o seu campo de morte, Elliott. Você vai morrer nele.')),
    line('is-by', x('Hadley', 'Hadley')),
    line('is-ps', x('All this because you were after a promotion. I hope it was worth it.', 'Tudo isso porque você queria uma promoção. Espero que tenha valido a pena.')),
    line('is-ps', x('And if you want to talk it over, I’ll be down in the basement, with Elijah.', 'E, se quiser conversar, estarei no porão, com Elijah.'))),

  scene(x('February 2016', 'Fevereiro de 2016')),
  log(x('A long time goes by with no team inside. Then, one morning, a voice comes up on the radio.', 'Passa muito tempo sem nenhuma equipe lá dentro. Aí, numa manhã, uma voz aparece no rádio.')),
  box('m-radio', '<i aria-hidden="true"></i>',
    line('', x('“Hello. My name is Mohammad Scott. I am a researcher at Site-13.', '“Olá. Meu nome é Mohammad Scott. Sou pesquisador do Sítio-13.')),
    line('', x('My team and I were left behind in here. There were thirty of us. Twelve are left.', 'Eu e a minha equipe fomos deixados para trás aqui dentro. Éramos trinta. Restam doze.')),
    line('', x('We are almost out of supplies and ammunition. Without help, I doubt we will last another month. Our position follows, in a code from the 1980s.', 'Os mantimentos e a munição estão acabando. Sem ajuda, duvido que a gente dure mais um mês. A nossa posição vem a seguir, num código dos anos 1980.')),
    line('', x('This message will play over and over. It stops only if I die.', 'Esta mensagem vai tocar sem parar. Ela só para se eu morrer.')),
    line('is-big', x('Please help us.”', 'Por favor, nos ajudem.”'))),
  alone(x('The message ends. It starts again.', 'A mensagem acaba. Começa outra vez.')),
]
