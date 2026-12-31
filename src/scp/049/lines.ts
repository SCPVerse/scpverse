// Every word spoken in the visit to SCP-049, in both languages, with the direction for the voices. The screen and
// ../pesquisa/falas/049.json (tools/check/jobs/k049-falas.cjs) read this same table. All of it is ours; the facts
// behind it come from the article.
import type { Text } from '../../ui/scp-page'
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** d: the doctor. h: Dr. Hamm on the intercom. g: the guard at the door. */
export type Who = 'd' | 'h' | 'g'
export interface Line { who: Who; t: Text; how: string }
const d = (en: string, pt: string, how = 'calm, courteous, unhurried'): Line => ({ who: 'd', t: x(en, pt), how })
const h = (en: string, pt: string, how = 'low, close to the microphone, a tired and kind doctor'): Line => ({ who: 'h', t: x(en, pt), how })
const g = (en: string, pt: string, how = 'firm, short'): Line => ({ who: 'g', t: x(en, pt), how })

export const LINES = {
  // ---- at the door
  'h.goal': h('Good afternoon. You are taking my place today. For months I have asked him what the Pestilence is, and I still cannot say. Find out. And do not let him think that you have it.', 'Boa tarde. Hoje você entra no meu lugar. Há meses eu pergunto a ele o que é a Pestilência, e ainda não sei responder. Descubra. E não deixe ele achar que você tem.'),
  'h.sit': h('He is polite, you will see. Take the chair in front of him.', 'Ele é educado, você vai ver. Sente na cadeira em frente a ele.'),

  // ---- hello
  hello: d('Good afternoon! I was expecting Doctor Hamm. Please, sit down. Tell me, what is your speciality?', 'Boa tarde! Eu esperava o doutor Hamm. Por favor, sente. E me diga, qual é a sua especialidade?', 'pleased to have company, curious'),
  'spec.med': d('A colleague! Then I can speak freely. You must be hungry.', 'Colega! Então posso falar à vontade. Você deve estar com fome.', 'delighted'),
  'spec.write': d('Someone who writes. I write too, every day. You must be hungry.', 'Alguém que escreve. Eu também escrevo, todo dia. Você deve estar com fome.', 'delighted'),
  'spec.cook': d('A cook! Then forgive me in advance for my table. You must be hungry.', 'Da cozinha! Então já peço desculpas pela minha mesa. Você deve estar com fome.', 'amused, a little shy'),
  bag: d('I asked for a dinner, and your people brought it. I keep it in the bag. Would you pull it out for me?', 'Eu pedi um jantar, e a sua gente trouxe. Guardei na bolsa. Você puxa para mim?'),
  'bag.1': d('The plates. Good. There is more, keep pulling.', 'Os pratos. Ótimo. Tem mais, continue puxando.'),
  'bag.2': d('The cheese. No, you are right, it is wider than the bag. It never seems to mind.', 'O queijo. Sim, você reparou, ele é mais largo que a bolsa. Ela nunca reclama.', 'matter of fact, slightly amused'),
  'bag.3': d('Ah. No. That is the spare lightning rod. That is not for dinner.', 'Ah. Não. Esse é o para-raios reserva. Isso não é do jantar.', 'embarrassed, comic timing'),
  'bag.4': d('The salted pork, at last. Help yourself. I do not need to eat, but it puts my head in order.', 'A carne de porco, até que enfim. Sirva-se. Eu não preciso comer, mas comer me põe a cabeça em ordem.', 'content'),
  'eat.cheese': d('The cheese first. I would have done the same.', 'O queijo primeiro. Eu faria igual.', 'approving'),
  'eat.pork': d('The pork. Then your tongue still finds the salt. Good.', 'A carne. Então a sua língua ainda acha o sal. Bom.', 'approving, like a doctor'),
  'eat.cracker': d('One cracker. A bird eats more than that.', 'Uma bolacha. Um passarinho come mais que isso.', 'gently worried'),
  'eat.none': d('Not hungry. I see. Since when?', 'Sem fome. Sei. Desde quando?', 'suddenly attentive'),
  'look.hands': d('Forgive me. Your hands. May I see them?', 'Desculpe. As suas mãos. Posso ver?', 'soft, but he has stopped everything else'),

  // ---- your questions
  ask1: d('Doctor Hamm always brings a question. You must have brought one too.', 'O doutor Hamm sempre traz uma pergunta. Você também deve ter trazido a sua.', 'inviting'),
  ask2: d('You have another question. I can see it from here.', 'Você tem outra pergunta. Dá para ver daqui.', 'amused'),
  ask3: d('One more, and then I will show you something.', 'Mais uma, e depois eu mostro uma coisa.', 'conspiratorial'),
  'q.what': d('What it is? The only illness there is. The others are words for beginners. It has a name, everybody used the name. It was... no. It will come to me.', 'O que é? A única doença que existe. As outras são palavras de principiante. Ela tem um nome, todo mundo usava o nome. Era... não. Daqui a pouco eu lembro.', 'sure at first, then searching for a word and not finding it'),
  'q.black': d('The Black Death? I do not know that one. Is it from around here?', 'Peste negra? Essa eu não conheço. É daqui da região?', 'honestly puzzled'),
  'q.see': d('How do I see it? As you see that milk has turned. The person feels nothing, the family notices nothing. I look, and there it is. May I look closer?', 'Como eu vejo? Do jeito que você vê que o leite azedou. A pessoa não sente nada, a família não nota nada. Eu olho, e está lá. Posso olhar mais de perto?', 'intimate, leaning in'),
  'q.me': d('You? Not today. I would have to look again tomorrow. It enters without knocking. Show me your hands.', 'Você? Hoje, não. Amanhã eu teria que olhar de novo. Ela entra sem bater. Me mostre as mãos.', 'kind, then intent'),

  // ---- his questions
  sleep: d('My turn. Have you been sleeping well?', 'Minha vez. Você tem dormido bem?'),
  'sleep.good': d('Sleeps well. I shall write that down.', 'Dorme bem. Vou anotar.', 'writing while he speaks'),
  'sleep.bad': d('Badly. Since when? Let me see your eyes from closer.', 'Mal. Desde quando? Deixe eu ver os seus olhos mais de perto.', 'worried, leaning in'),
  'sleep.you': d('Me? When the work lets me. But you did not answer.', 'Eu? Quando o trabalho deixa. Mas você não me respondeu.', 'laughs softly, then notices'),
  care: d('And if you fell ill, who would look after you?', 'E se você adoecesse, quem cuidaria de você?'),
  'care.some': d('Somebody. That is good. Most of the people I treated had nobody.', 'Alguém. Que bom. Quase todos que eu tratei não tinham ninguém.', 'relieved, a little sad'),
  'care.none': d('Nobody. Nobody would even notice... It loves that. It loves a closed door.', 'Ninguém. Ninguém nem ia notar... Ela adora isso. Ela adora uma porta fechada.', 'breath growing heavy, distressed'),
  'care.you': d('I would! With all my heart. We could start now.', 'Eu cuidaria! De todo o coração. Podemos começar agora.', 'moved, too eager'),

  // ---- the notebook
  journal: d('You listen well. I want you to see my notebook. Turn it towards you.', 'Você sabe ouvir. Quero que veja o meu caderno. Pode virar para o seu lado.', 'warm'),
  'journal.far': d('You listen well. I want you to see my notebook. Bring your chair back, you cannot read from there.', 'Você sabe ouvir. Quero que veja o meu caderno. Traga a cadeira de volta, daí não dá para ler.', 'warm'),
  'book.open': d('Many clever people have asked to read it. Touch a line and I will tell you what it says.', 'Muita gente inteligente já pediu para ler. Toque numa linha e eu conto o que ela diz.', 'proud'),
  'read.goat': d('The goat. It had the Pestilence. Three days of work, then the cure. It walked!', 'A cabra. Tinha a Pestilência. Três dias de trabalho, depois a cura. Ela andou!', 'proud, then stops one word too early'),
  'read.ape': d('The orangutan. It had the Pestilence. Five attempts, then the cure.', 'O orangotango. Tinha a Pestilência. Cinco tentativas, depois a cura.', 'less proud, stops one word too early'),
  'read.ox': d('The ox. It had the Pestilence. Eight days, then the cure. It walked.', 'O boi. Tinha a Pestilência. Oito dias, depois a cura. Ele andou.', 'flat, stops one word too early'),
  'read.shop': d('That one is only yesterday’s shopping. The pork arrived. The cheese, not yet.', 'Essa é só a lista de compras de ontem. A carne chegou. O queijo, ainda não.', 'light, unguarded'),
  'book.stay': d('You stopped at the last sign on each line. Nobody ever stops there.', 'Você parou no último sinal de cada linha. Ninguém para nesse.', 'very quiet'),
  'book.shut': d('Do not be ashamed. Nobody can read it. It is a pity, everything is in there.', 'Não se envergonhe. Ninguém consegue ler. É uma pena, está tudo aí.', 'kind'),
  'truth.soft': d('What is missing? Very little. It is always... very little. Thank you for asking it like that.', 'O que falta? Pouco. Falta sempre... pouco. Obrigado por perguntar desse jeito.', 'long pause in the middle, almost a confession'),
  'truth.hard': d('It works! They get up! Would you leave a rotten beam in the roof because the new one is ugly?', 'Funciona! Eles se levantam! Você deixaria uma viga podre no telhado só porque a nova é feia?', 'wounded, breath heavy, still polite'),
  'truth.quiet': d('The handwriting. Nobody ever praised the handwriting.', 'A letra. Ninguém nunca elogiou a letra.', 'touched, and relieved that you said no more'),

  // ---- the end of the afternoon
  'mem.good': d('Before I forget. You told me you have been sleeping badly.', 'Antes que eu esqueça. Você me disse que tem dormido mal.', 'too casual'),
  'mem.bad': d('Before I forget. You told me you have been sleeping well.', 'Antes que eu esqueça. Você me disse que tem dormido bem.', 'too casual'),
  'mem.you': d('Before I forget. I asked how you sleep, and you asked about me.', 'Antes que eu esqueça. Eu perguntei como você dorme, e você perguntou de mim.', 'too casual'),
  'mem.right': d('So you did. It was I who wrote it wrong. A clear head, very good.', 'É verdade. Fui eu que anotei errado. Cabeça clara, muito bom.', 'satisfied'),
  'mem.wrong': d('But you did not say that. I have it written here. Why did you agree?', 'Mas você não disse isso. Está anotado aqui. Por que concordou?', 'worried, very still'),
  'mem.told': d('There. It was not difficult. I shall write it down.', 'Pronto. Não era difícil. Vou anotar.', 'gentle'),
  'well.med': d('You look after people, so you will not be offended by one last question. Are you feeling well?', 'Você cuida de gente, então não vai se ofender com uma última pergunta. Você está se sentindo bem?', 'soft; this is the question that matters'),
  'well.write': d('You may put this in your report. One last question. Are you feeling well?', 'Pode pôr isto no seu relatório. Uma última pergunta. Você está se sentindo bem?', 'soft; this is the question that matters'),
  'well.cook': d('It is good to eat with someone who cooks. One last question. Are you feeling well?', 'É bom jantar com alguém que cozinha. Uma última pergunta. Você está se sentindo bem?', 'soft; this is the question that matters'),
  'well.again': d('So tell me. Are you feeling well?', 'Então me diga. Você está se sentindo bem?', 'patient, a little graver'),
  'well.odd': d('You do not know? That is what they say, at the beginning. Allow me.', 'Não sabe? É o que dizem, no começo. Com licença.', 'leaning in, tender'),
  'page.no': d('A page out of the notebook? Now? You want to take my work away, like the others.', 'Uma página do caderno? Agora? Você quer levar o meu trabalho embora, como os outros.', 'hurt, breath heavy'),
  'look.long': d('Stay still. I am looking... There is something. I am not sure. Stay a little longer.', 'Fique assim. Estou olhando... Tem alguma coisa. Não tenho certeza. Fique mais um pouco.', 'whispering, intent'),

  // ---- how he takes what you do
  'do.hands': d('Clean. No tremor. Thank you. I am sorry, it is an old habit.', 'Limpas. Sem tremor. Obrigado. Desculpe, é um hábito antigo.', 'relieved'),
  'do.hands0': d('Very clean. And I had not even asked.', 'Muito limpas. E eu nem tinha pedido.', 'mildly surprised'),
  'do.hands1': d('Again? You show them a great deal. Is there something on them?', 'De novo? Você mostra muito as mãos. Tem alguma coisa nelas?', 'suspicion waking up'),
  'do.chair': d('Too close. You are right, forgive me. I forget myself when I look at someone.', 'Perto demais. Tem razão, me desculpe. Eu me esqueço quando olho para alguém.', 'sincere apology'),
  'do.chair0': d('So far away? As you wish. I can still see you from here.', 'Tão longe? Como quiser. Daqui eu ainda vejo você.', 'polite, slightly hurt'),
  'do.closer': d('Ah, closer. The light is better here.', 'Ah, mais perto. Aqui a luz é melhor.', 'pleased'),
  'do.lav': d('Lavender... Yes. Thank you. For a moment I was far from here.', 'Lavanda... Sim. Obrigado. Por um momento eu estava longe daqui.', 'one long breath, coming back to himself'),
  'do.lav0': d('For me? How kind. This used to grow by the road, near... no. It will come to me.', 'Para mim? Que gentileza. Isso crescia na beira da estrada, perto de... não. Daqui a pouco eu lembro.', 'melting, then puzzled'),
  'do.button': d('There is no need for that, I assure you. Look, I take my hand back. You see?', 'Não é preciso, eu garanto. Olhe, eu recolho a mão. Está vendo?', 'careful, placating'),
  'do.button0': d('The button? What have I done? People only hold that when they have something to hide.', 'O botão? O que foi que eu fiz? Só segura isso quem tem algo a esconder.', 'hurt, attentive'),
  'sub.goat': d('The goat! A model patient. Animals are not my strong side, but she forgave me everything.', 'A cabra! Paciente exemplar. Bicho não é o meu forte, mas ela me perdoou tudo.', 'lit up, forgetting what worried him'),
  'sub.rod': d('The lightning rod? For the end of a treatment. Doctor Hamm kept the good one and gave me an electric stick. It works, but it has no thunder.', 'O para-raios? É para o fim do tratamento. O doutor Hamm ficou com o bom e me deu um bastão elétrico. Funciona, mas falta o trovão.', 'lit up, then wistful'),
  'sub.town': d('Montauban! A pink town, all brick, with a river. I worked well there, until your people knocked.', 'Montauban! Uma cidade cor-de-rosa, toda de tijolo, com um rio. Eu trabalhei bem lá, até a sua gente bater na porta.', 'fond'),
  // he explains what he is worried about, when you answer something else
  'not.hands': d('That is kind, but it is your hands I am looking at.', 'É gentil, mas eu estou olhando para as suas mãos.', 'patient'),
  'not.near': d('I heard you. Let me look closer first.', 'Eu ouvi. Antes, deixe eu olhar mais de perto.', 'distracted, very near'),
  'not.breath': d('Not now... I need air. I need to... one moment.', 'Agora não... Preciso de ar. Preciso... um momento.', 'short of breath'),
  'not.still': d('I am still thinking about what you said.', 'Ainda estou pensando no que você disse.', 'motionless'),
  'not.glove': d('Hush. It will not hurt. It is only a touch.', 'Calma. Não vai doer. É só um toque.', 'tender, frightening'),
  // you go on as if nothing had happened
  'on.hands': d('You did not show me. I noticed.', 'Você não me mostrou. Eu reparei.', 'quiet'),
  'on.near': d('You did not move away. The ill never do.', 'Você não se afastou. Quem está doente não se afasta.', 'near, quiet'),
  'on.breath': d('Forgive me. It has passed. No, it has not.', 'Desculpe. Já passou. Não, não passou.', 'breath still heavy'),
  'on.still': d('You insist on it. I am writing down that you insist.', 'Você insiste nisso. Vou anotar que insiste.', 'cool'),

  // ---- endings
  'end.page': d('Take it. Keep it dry. If you ever finish it before I do, write to me.', 'Leve. Não deixe molhar. Se você terminar antes de mim, me escreva.', 'giving away something precious'),
  'end.well': d('Nothing. Not a trace! You are well. You cannot imagine how seldom I get to say it.', 'Nada. Nem sinal! Você está bem. Você não imagina como é raro eu poder dizer isso.', 'pure relief, joy'),
  'end.early': d('Already? Your plate is still full... Well. Mind the corridor.', 'Já? O seu prato ainda está cheio... Bem. Cuidado no corredor.', 'disappointed host'),
  'end.run': d('Wait! It was almost over. You are ill, you should not be walking!', 'Espere! Já estava quase acabando. Você está doente, não devia andar!', 'alarmed for you'),
  'end.ill': d('There it is. Now I see it. What a pity. I was so enjoying our talk.', 'Está aí. Agora eu vejo. Que pena. Eu estava gostando tanto da nossa conversa.', 'deep, quiet disappointment'),
  'end.guards': d('There is no need to shout, gentlemen. I am going. Somebody should look at that visitor.', 'Não precisa gritar, senhores. Eu vou. Alguém devia examinar essa visita.', 'dignified, worried about you'),
  'end.guards0': d('Gentlemen, we were having dinner. I do not understand.', 'Senhores, nós estávamos jantando. Eu não entendo.', 'bewildered'),
  'g.hands': g('Doctor. Both hands on the table.', 'Doutor. As duas mãos na mesa.'),
  'g.in': g('Step back from the table! You, out. Now.', 'Afaste-se da mesa! E você, para fora. Agora.', 'loud, entering the room'),

  // ---- Dr. Hamm teaches what he has learnt to read
  'h.hands': h('Show him your palms. Each doubt opens one of his fingers. Once the hand is open he touches you, and that kills.', 'Mostre as palmas. A cada dúvida ele abre um dedo. Com a mão aberta ele toca em você, e o toque mata.', 'whispering, urgent but calm'),
  'h.near': h('He comes closer when he wants to be sure. Pull your chair back.', 'Ele chega perto quando quer ter certeza. Afaste a cadeira.', 'whispering'),
  'h.breath': h('Listen to him breathe. Offer the lavender. It always works.', 'Escute a respiração dele. Ofereça a lavanda. Sempre funciona.', 'whispering'),
  'h.still': h('Head tilted, pen in the air: he did not like the subject. Talk about something else.', 'Cabeça de lado, pena no ar: ele não gostou do assunto. Fale de outra coisa.', 'whispering'),
  'h.glove': h('Four fingers. One is left. Put your hand on the button, or come out.', 'Quatro dedos. Só falta o mínimo. Ponha a mão no botão, ou saia pela porta.', 'whispering, afraid'),
  'h.good': h('He closed a finger, well done. It looks like a glove, but it is his skin.', 'Ele fechou um dedo, muito bem. Parece luva, mas é a pele dele.', 'relieved'),
  'h.book': h('Nobody here can read it. But he will read it aloud. Compare the lines: which sign is there every time he says "Pestilence"?', 'Aqui ninguém consegue ler. Mas ele vai ler em voz alta. Compare as linhas: que sinal aparece toda vez que ele diz "Pestilência"?', 'whispering, excited'),
} satisfies Record<string, Line>
export type Key = keyof typeof LINES

/** What he does, told in words once he has stopped speaking, for everybody and for whoever cannot see the picture. */
export const BODY: Record<string, Text> = {
  calm: x('He writes in the notebook, at ease.', 'Ele escreve no caderno, tranquilo.'),
  wait: x('He waits, one hand closed on the table.', 'Ele espera, com uma mão fechada na mesa.'),
  read: x('He reads aloud, with his eyes on the page.', 'Ele lê em voz alta, de olho na página.'),
  hands: x('He stops writing and stares at your hands.', 'Ele para de escrever e olha para as suas mãos.'),
  near: x('He leans over the table, towards you.', 'Ele se debruça sobre a mesa, na sua direção.'),
  breath: x('He is breathing hard. His shoulders rise and fall.', 'Ele respira com força. Os ombros sobem e descem.'),
  still: x('He stops with the pen in the air and tilts his head.', 'Ele para com a pena no ar e inclina a cabeça.'),
  glove: x('His hand comes across the table. Only the little finger is still closed.', 'A mão dele avança pela mesa. Só o dedo mínimo ainda está fechado.'),
  ease: x('He closes one finger.', 'Ele fecha um dedo.'),
}
/** How many fingers he has opened: one for each doubt. */
export const OPEN: Text[] = [
  x('His hand is closed.', 'A mão dele está fechada.'),
  x('One finger of his hand is open.', 'Um dedo da mão dele está aberto.'),
  x('Two fingers of his hand are open.', 'Dois dedos da mão dele estão abertos.'),
  x('Three fingers of his hand are open.', 'Três dedos da mão dele estão abertos.'),
  x('Four fingers of his hand are open.', 'Quatro dedos da mão dele estão abertos.'),
  x('His hand is open.', 'A mão dele está aberta.'),
]

/** What you say. Short, spoken. */
export const SAY: Record<string, Text> = {
  'spec.med': x('I look after people', 'Eu cuido de gente'),
  'spec.write': x('I write reports', 'Eu escrevo relatórios'),
  'spec.cook': x('I cook', 'Eu cozinho'),
  'eat.none': x('I am not hungry', 'Estou sem fome'),
  'q.what': x('What is the Pestilence?', 'O que é a Pestilência?'),
  'q.black': x('Is it the Black Death?', 'É a peste negra?'),
  'q.see': x('How do you see it in someone?', 'Como o senhor vê isso em alguém?'),
  'q.me': x('Do I have it?', 'Eu tenho?'),
  'sleep.good': x('I sleep well', 'Durmo bem'),
  'sleep.bad': x('Badly, lately', 'Mal, ultimamente'),
  'sleep.you': x('Do you sleep, doctor?', 'E o senhor, dorme?'),
  'care.some': x('Someone at home', 'Alguém lá de casa'),
  'care.none': x('Nobody, I think', 'Ninguém, eu acho'),
  'care.you': x('Would you?', 'O senhor cuidaria?'),
  'truth.soft': x('What is still missing, doctor?', 'O que ainda falta, doutor?'),
  'truth.hard': x('So the cure does not work', 'Então a cura não funciona'),
  'truth.quiet': x('I was admiring the handwriting', 'Eu estava admirando a letra'),
  'mem.yes': x('Yes, I did', 'Disse, sim'),
  'mem.no.good': x('No. I said I sleep well', 'Não. Eu disse que durmo bem'),
  'mem.no.bad': x('No. I said I sleep badly', 'Não. Eu disse que durmo mal'),
  'mem.tell': x('I sleep well enough', 'Durmo bem, sim'),
  'mem.dodge': x('Did I? I do not remember', 'Foi? Não lembro'),
  'well.yes': x('I feel fine. You can look', 'Estou bem. Pode olhar'),
  'well.odd': x('I am not sure. Why?', 'Não sei. Por quê?'),
  'well.page': x('May I take a page with me?', 'Posso levar uma página comigo?'),
  on: x('As I was saying...', 'Como eu ia dizendo...'),
  'on.glove': x('Stay seated and wait', 'Ficar na cadeira e esperar'),
  'sub.goat': x('And the goat, how was she?', 'E a cabra, como era?'),
  'sub.rod': x('What is the lightning rod for?', 'Para que serve o para-raios?'),
  'sub.town': x('What is Montauban like?', 'Como é Montauban?'),
}
/** The things within reach. */
export const THING: Record<string, Text> = {
  seat: x('Sit down', 'Sentar'),
  hands: x('Show your hands', 'Mostrar as mãos'),
  chair: x('Move your chair back', 'Afastar a cadeira'),
  closer: x('Pull your chair closer', 'Puxar a cadeira'),
  lav: x('Offer the lavender', 'Oferecer a lavanda'),
  button: x('Hand on the button', 'Mão no botão'),
  press: x('Press the button', 'Apertar o botão'),
  door: x('Leave', 'Sair'),
  bag: x('Pull something out', 'Puxar da bolsa'),
  book: x('Turn the notebook', 'Virar o caderno'),
  cheese: x('Hard cheese', 'Queijo curado'),
  pork: x('Salted pork', 'Porco salgado'),
  cracker: x('Crackers', 'Bolachas'),
  none: x('I am not hungry', 'Estou sem fome'),
}

/**
 * Why each finger was opened: what you did, and what he made of it. He says these himself on the last page, so
 * that nobody is left wondering what went wrong.
 */
export const WHY: Record<string, { did: Text; saw: Text }> = {
  meal: { did: x('You sat down to dinner', 'Você veio jantar'), saw: x('The fingers were slow. I began to count.', 'Os dedos estavam lentos. Comecei a contar.') },
  none: { did: x('You did not want to eat', 'Você não quis comer'), saw: x('No hunger. It eats first.', 'Sem fome. Ela come primeiro.') },
  what: { did: x('You asked me its name', 'Você perguntou o nome dela'), saw: x('It wanted to know whether I remembered.', 'Era ela querendo saber se eu lembrava.') },
  see: { did: x('You asked how I see it', 'Você perguntou como eu vejo'), saw: x('Up close, the breath had changed.', 'De perto, o ar que saía já era outro.') },
  me: { did: x('You asked whether you have it', 'Você perguntou se tem'), saw: x('Those who ask already suspect.', 'Quem pergunta já desconfia.') },
  sleep: { did: x('You told me you sleep badly', 'Você contou que dorme mal'), saw: x('It works at night.', 'Ela trabalha de noite.') },
  care: { did: x('You said nobody would look after you', 'Você disse que ninguém cuidaria de você'), saw: x('Then it has had all the time it wanted.', 'Então ela teve todo o tempo do mundo.') },
  you: { did: x('You asked me to look after you', 'Você me pediu para cuidar de você'), saw: x('I took it as a yes.', 'Eu entendi que era um sim.') },
  hard: { did: x('You said my cure does not work', 'Você disse que a minha cura não funciona'), saw: x('That was the illness speaking. It is afraid of me.', 'Ali quem falou foi ela. Ela tem medo de mim.') },
  agree: { did: x('You agreed with something you never said', 'Você concordou com uma coisa que não disse'), saw: x('It had already reached the memory.', 'Ela já tinha chegado na memória.') },
  odd: { did: x('You did not know if you were well', 'Você não soube dizer se estava bem'), saw: x('The healthy know.', 'Quem está bem sabe.') },
  page: { did: x('You asked for my page at a bad moment', 'Você pediu a minha página na hora errada'), saw: x('It wants the notebook. It always did.', 'Ela quer o caderno. Sempre quis.') },
  look: { did: x('You asked me to look, and I was already in doubt', 'Você me pediu para olhar, e eu já estava em dúvida'), saw: x('I looked for a long time, and it looked back.', 'Olhei muito tempo, e ela olhou de volta.') },
  again: { did: x('You kept showing me your hands', 'Você ficou me mostrando as mãos'), saw: x('Too eager to look clean.', 'Pressa demais de mostrar que estavam limpas.') },
  button: { did: x('You reached for the button for no reason', 'Você pôs a mão no botão sem motivo'), saw: x('Afraid of what I might find.', 'Medo do que eu ia achar.') },
  hands: { did: x('I asked to see your hands and you went on talking', 'Pedi para ver as suas mãos e você continuou falando'), saw: x('You were hiding them from me.', 'Estava escondendo de mim.') },
  near: { did: x('I came close and you did not move away', 'Cheguei perto e você não se afastou'), saw: x('It has no fear of anybody.', 'Ela não tem medo de ninguém.') },
  breath: { did: x('I could not breathe and you went on talking', 'Eu mal respirava e você continuou falando'), saw: x('The air in the room was already bad.', 'O ar da sala já estava ruim.') },
  still: { did: x('The subject troubled me and you insisted', 'O assunto me incomodava e você insistiu'), saw: x('It likes to insist.', 'Ela gosta de insistir.') },
  other: { did: x('I was worried about one thing and you did another', 'Eu me preocupava com uma coisa e você fazia outra'), saw: x('You no longer understood me.', 'Você já não me entendia.') },
  glove: { did: x('I held out my hand and you stayed', 'Estendi a mão e você ficou'), saw: x('Then you wanted to be cured.', 'Então você queria a cura.') },
}

/** What you found out about the Pestilence, for Dr. Hamm. In the order of the note; `ask` is what you left unasked. */
export const FACTS: Record<string, { got: Text; ask?: Text }> = {
  name: { got: x('He says it is the only illness there is, and he cannot remember what others called it.', 'Ele diz que é a única doença que existe, e não lembra como os outros chamavam.'), ask: x('what he calls it', 'o que ela é, nas palavras dele') },
  black: { got: x('He does not know what the Black Death is.', 'Ele não sabe o que é a peste negra.'), ask: x('whether it is the Black Death', 'se é a peste negra') },
  see: { got: x('Whoever has it feels nothing. Only he can tell.', 'Quem tem não sente nada. Só ele percebe.'), ask: x('how he sees it', 'como ele enxerga') },
  day: { got: x('Being well today is no promise. He would look again tomorrow.', 'Estar bem hoje não garante nada. Amanhã ele olharia de novo.'), ask: x('whether I had it', 'se eu tinha') },
  yet: { got: x('In the notebook, after each cure, he writes “not yet”. He skips that sign when he reads aloud.', 'No caderno, depois de cada cura, ele escreve “ainda não”. Quando lê em voz alta, pula esse sinal.'), ask: x('what the last sign on each line says', 'o que diz o último sinal de cada linha') },
}
