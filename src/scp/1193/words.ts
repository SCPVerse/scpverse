// SCP-1193, "Aham": everything that is said, and everything that is written down. A bar | is where somebody breathes.
// The recordings are listed from here (tools/check/jobs/r29-1193-falas.cjs writes pesquisa/falas/1193.json).
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Who = 'D' | 'M' | 'P'
export const NAME: Record<Who, Text> = { D: x('David', 'David'), M: x('Marlene', 'Marlene'), P: x('His cousin', 'O primo') }
/** For whoever chooses the voices. */
export const CAST: Record<Who, string> = {
  D: 'David: homem, uns 40 anos, voz de barítono claro, gentil e cansado. Fala devagar, como quem não quer incomodar, com um sorriso pequeno que se ouve. Faz graça sem perceber. Respira fundo e demora a respirar. Nunca ameaça, nunca se faz de coitado. Chega pelo telefone.',
  M: 'Marlene: mulher, uns 58 anos, voz baixa e um pouco rouca, prática, de quem fez o mesmo plantão nove anos. Seca por fora, carinhosa por baixo. Fala andando pela sala, sem telefone.',
  P: 'O primo: homem, uns 65 anos, voz grave e muito educada, de quem tira o chapéu para falar. Mais lento que o David, com pausas longas e tranquilas. Tem de soar bondoso do começo ao fim, sem nenhuma ameaça. Chega pelo telefone, um pouco mais longe.',
}
export interface Say { w: Who; how: string; t: Text }
const s = (w: Who, how: string, en: string, pt: string): Say => ({ w, how, t: x(en, pt) })

export const SAY = {
  // ---- Monday
  m1: s('M', 'olhando a pessoa de cima a baixo, satisfeita', 'So you’re taking my chair? Good. | Nine years I sat in it.', 'É você que fica no meu lugar? Que bom. | Nove anos nesta cadeira.'),
  m2: s('M', 'prática, já andando', 'The grate first. Half a turn on each bolt. | The director insists.', 'Primeiro, a grade. Meia volta em cada parafuso. | A direção faz questão.'),
  m3: s('M', 'natural, para acalmar', 'Yes, it’s a hand. | It’s always like that, very still. You can come closer.', 'É, é uma mão. | Ela fica sempre assim, quietinha. Pode chegar perto.'),
  m4: s('M', 'aprovando', 'There. Nice and firm.', 'Pronto. Ficou firme.'),
  m5: s('M', 'explicando uma coisa que ela já explicou muitas vezes', 'The phone rings five times. Answer by the third. | After that he thinks we’ve gone to lunch.', 'O telefone toca cinco vezes. Atenda até a terceira. | Depois disso ele acha que a gente saiu para almoçar.'),
  m6: s('M', 'mais baixo, com carinho por ele', 'He’s good people. | When we correct him, he hangs up. So say mm-hm.', 'Ele é boa gente. | Quando a gente corrige, ele desliga. Então diga aham.'),
  m7: s('M', 'prática', 'The mouthpiece has a fault. It only opens while the hook is held down. | Pick it up and try.', 'O bocal tem um defeito: só abre com o gancho apertado. | Tire o fone e experimente.'),
  m8: s('M', 'instruindo, sem pressa', 'Hold the hook down until the whole word is out.', 'Segure o gancho até sair a palavra inteira.'),
  m8b: s('M', 'paciente', 'A little longer. Hold it, don’t let go.', 'Mais um pouquinho. Segure sem soltar.'),
  m9: s('M', 'quase rindo', 'That’s it. | That’s the whole job.', 'Isso. | É o trabalho todo.'),
  m10: s('M', 'já na escada; a segunda parte sai baixinho, sem olhar para trás', 'I’m going up. He’ll ring any minute. | Be kind to him.', 'Vou subir. Ele liga já, já. | Seja gentil com ele.'),
  a0: s('D', 'aliviado, sem ironia', 'Ah, you’re back from lunch.', 'Ah, o senhor voltou do almoço.'),
  a1: s('D', 'tímido, com medo de ter errado o número', 'Hello? Good morning. | Is this the hospital?', 'Alô? Bom dia. | É do hospital?'),
  a1y: s('D', 'solta o ar, aliviado', 'Oh, good. | I always worry I’ve rung somebody’s house.', 'Ah, que bom. | Sempre tenho medo de ligar para a casa de alguém.'),
  a1n: s('D', 'ouve o silêncio e se convence sozinho', 'It is, yes. | It sounds like a serious place.', 'É, sim. | Dá para ouvir que é um lugar sério.'),
  a2: s('D', 'se apresentando, educado', 'This is David. | Do you have my file there, sir?', 'Aqui é o David. | O senhor está com a minha ficha aí?'),
  a2y: s('D', 'contente de não precisar explicar', 'Then you know about the cast.', 'Então já sabe do gesso.'),
  a2n: s('D', 'esperando enquanto a pessoa procura', 'You’re looking for it. Take your time. | It’s the one with the cast.', 'Está procurando. Pode procurar com calma. | É a do gesso.'),
  a3: s('D', 'informando, como quem fala com um médico', 'The top one is fine. | It’s the bottom one that itches.', 'O de cima está ótimo. | É o de baixo que coça.'),
  a4: s('D', 'pensativo, puxando assunto', 'The days are long down here. | Up there too?', 'Aqui embaixo o dia demora. | Aí também?'),
  a4y: s('D', 'surpreso de ter companhia nisso', 'They are, aren’t they? | I thought it was only me.', 'Demora, né? | Achei que fosse só comigo.'),
  a4n: s('D', 'sorrindo', 'You don’t say much. | I like that.', 'O senhor fala pouco. | Eu gosto.'),
  a5: s('D', 'agradecido, baixinho', 'You’re the only one who doesn’t ask me to repeat myself.', 'O senhor é o único que não me manda repetir.'),
  a6: s('D', 'pedindo licença', 'I’ll call again tomorrow. | May I?', 'Amanhã eu ligo de novo. | Posso?'),
  a6y: s('D', 'animado, contido', 'It’s a deal. | Have a good day at work.', 'Combinado. | Bom trabalho aí.'),
  a6n: s('D', 'compreensivo', 'I’ll call, then. | If you can’t talk, just don’t pick up.', 'Vou ligar, então. | Se não puder falar, é só não atender.'),
  // ---- Tuesday
  b1: s('D', 'comentando uma bobagem', 'Good morning, sir. | It got a little tight yesterday. Must be the weather.', 'Bom dia, senhor. | Ontem apertou um pouquinho. Deve ser o tempo.'),
  b2: s('D', 'sem jeito, achando graça de si mesmo', 'I’m in the kitchen. I came to check on the cakes, | and my arm got into a gap.', 'Estou na cozinha. Vim ver os bolos, | e o braço entrou num vão.'),
  b3: s('D', 'curioso de verdade', 'It should be hot in here, | shouldn’t it?', 'Aqui devia estar quente, | não devia?'),
  b3y: s('D', 'intrigado, leve', 'It’s just that I can’t feel it. | Funny.', 'É que eu não sinto. | Engraçado.'),
  b3n: s('D', 'explicando a pergunta', 'I ask because I can’t feel it.', 'Pergunto porque eu não sinto.'),
  b4: s('D', 'oferecendo ajuda', 'If I tell you where it bends, | will you write it down?', 'Se eu contar onde dobra, | o senhor anota?'),
  b4y: s('D', 'começa a ditar, com gosto', 'Let’s go, then. | After the elbow it runs straight, a good long way. Then it bends.', 'Então vamos. | Depois do cotovelo vai reto, um bom pedaço. Aí dobra.'),
  b4n: s('D', 'decide ajudar mesmo assim', 'I’ll just talk. | After the elbow it runs straight, a good long way. Then it bends.', 'Eu vou falando. | Depois do cotovelo vai reto, um bom pedaço. Aí dobra.'),
  b5: s('D', 'achando a coisa mais normal do mundo', 'Then straight again, | and it bends. Same as yours.', 'Aí vai reto de novo, | e dobra. Igual ao do senhor.'),
  b6: s('D', 'atento ao som do outro lado', 'I heard the pencil stop. Out of paper? | Pull some more. There’s plenty left.', 'Ouvi o lápis parar. Acabou o papel? | Puxe mais. Ainda tem bastante.'),
  b7: s('D', 'ditando, tranquilo', 'Another good long way, | and it bends.', 'Mais um bom pedaço, | e dobra.'),
  b8: s('D', 'ditando, tranquilo', 'And one more. | This is the one in the oven.', 'E mais um. | Esse é o que está no forno.'),
  b9: s('D', 'parou para pensar nisso pela primeira vez', 'After the fifth I don’t know. | I never had to count.', 'Depois do quinto eu não sei. | Nunca precisei contar.'),
  b10: s('D', 'uma ponta de dúvida, querendo ouvir que sim', 'That’s how it goes, isn’t it? | For everybody.', 'É assim mesmo, não é? | Com todo mundo.'),
  b10y: s('D', 'tranquilizado', 'That’s what I thought.', 'Foi o que eu pensei.'),
  b10n: s('D', 'depois de uma pausa, se consolando', 'Well. | We’re all put together differently.', 'Bom. | Cada um é de um jeito.'),
  b11: s('D', 'com carinho pelo primo', 'One of these days my cousin is coming to get me. | Then you’ll have a rest from me.', 'Qualquer dia meu primo vem me buscar. | Aí o senhor descansa de mim.'),
  b12: s('D', 'agradecido de verdade', 'Thank you for writing it down. | Nobody ever does.', 'Obrigado por anotar. | Ninguém anota.'),
  // ---- Wednesday
  c1: s('D', 'feliz, mais rápido que nos outros dias', 'Good morning! | I woke up well today. It feels like a Sunday.', 'Bom dia! | Hoje eu acordei bem. Parece domingo.'),
  c2: s('D', 'rindo de si mesmo', 'I’ve forgotten how to bend the bottom one. | But I’ll practise.', 'Já esqueci como é dobrar o de baixo. | Mas eu vou treinar.'),
  c3: s('D', 'segura a esperança na primeira palavra; a voz sobe na pergunta', 'So… | are you taking it off today?', 'Então… | vocês tiram hoje?'),
  c3y: s('D', 'explode de alegria e já se mexe; a frase fica pela metade', 'Today? Really today? | Then let me just', 'Hoje? Hoje mesmo? | Então deixa eu só'),
  c4: s('D', 'assustado com o que fez, envergonhado', 'Sorry. | Sorry. I got excited. I didn’t mean to.', 'Desculpa. | Desculpa. Eu me animei. Foi sem querer.'),
  c5: s('D', 'preocupado', 'Did anything break up there?', 'Quebrou alguma coisa aí?'),
  c5y: s('D', 'mortificado', 'Oh, goodness. | I’ll keep still. I promise.', 'Ai, meu Deus. | Eu fico quieto. Prometo.'),
  c5n: s('D', 'aliviado', 'Good. | I only heard a little dust fall.', 'Que bom. | Só ouvi cair um pozinho.'),
  c6: s('D', 'entendendo sozinho, sem mágoa', 'So it isn’t today after all. | You were being polite.', 'Então não é hoje. | O senhor falou por educação.'),
  c7: s('D', 'sério e doce', 'When you say mm-hm, I believe it. | When it’s a no, you can keep quiet. I’ll understand.', 'Quando o senhor diz aham, eu acredito. | Quando for não, pode ficar quieto. Eu entendo.'),
  c3n: s('D', 'a esperança desce devagar', 'No, then.', 'Não, né?'),
  c8: s('D', 'tentando de novo, menor', 'But this week, | right?', 'Mas esta semana, | não é?'),
  c8y: s('D', 'animado outra vez, já se ajeitando; a frase fica pela metade', 'This week! | Then let me get comfortable and', 'Esta semana! | Então deixa eu ir me ajeitando'),
  c8n: s('D', 'aceitando, com delicadeza', 'All right. | When it’s a no, you keep quiet. I’ve noticed. It’s kind of you.', 'Está certo. | Quando é não, o senhor fica quieto. Já reparei. É gentil da sua parte.'),
  c9: s('D', 'se despedindo, cansado e em paz', 'I’m going to call my cousin. | Until tomorrow, sir.', 'Vou ligar para o meu primo. | Até amanhã, senhor.'),
  // ---- Thursday
  e1: s('D', 'mais quieto que nos outros dias', 'Good morning. | Are there trucks outside?', 'Bom dia. | Tem caminhão aí fora?'),
  e1y: s('D', 'graça pequena, sem força', 'I thought it was my stomach.', 'Achei que fosse o meu estômago.'),
  e1n: s('D', 'graça pequena, sem força', 'It must be my stomach, then.', 'Deve ser o meu estômago, então.'),
  e2: s('D', 'pensou nisso a noite inteira', 'I’ve been thinking about Monday, when it got tight. | It was the day you arrived.', 'Fiquei pensando no aperto de segunda. | Foi no dia em que o senhor chegou.'),
  e3: s('D', 'constatando, sem acusar', 'Everyone who answers tells me they know nothing about it. | You never said that.', 'Todo mundo que atende diz que não sabe de nada. | O senhor nunca disse isso.'),
  e4: s('D', 'com cuidado, como quem segura uma coisa que pode quebrar', 'It was you who put me here, | wasn’t it?', 'Foi o senhor que me pôs aqui, | não foi?'),
  e5: s('D', 'quase sussurrando, sem raiva nenhuma', 'I’m not angry. | I just wanted to know.', 'Não estou bravo. | Só queria saber.'),
  e6y: s('D', 'demora a conseguir falar; aliviado', 'Thank you. | Nobody had ever told me.', 'Obrigado. | Ninguém nunca tinha me dito.'),
  e6n: s('D', 'depois de um silêncio longo, cuidando do outro', 'It’s all right. | I already knew.', 'Tudo bem. | Eu já sabia.'),
  e7: s('D', 'um elogio sincero', 'It’s a good, firm hold. | You did careful work.', 'Está bem preso. | O senhor fez com capricho.'),
  e8: s('D', 'mudando de assunto, mais leve', 'My cousin will call tomorrow. He’s older, very polite. | Will you talk to him?', 'Amanhã meu primo vai ligar. É mais velho, muito educado. | O senhor fala com ele?'),
  e8y: s('D', 'contente', 'Thank you. | He likes people who listen.', 'Obrigado. | Ele gosta de gente que escuta.'),
  e8n: s('D', 'liberando a pessoa', 'If you can’t, | let it ring. He’ll understand.', 'Se não der, | deixe tocar. Ele entende.'),
  e9: s('D', 'baixinho', 'Until tomorrow, sir.', 'Até amanhã, senhor.'),
  // ---- Friday
  f1: s('P', 'cumprimenta e espera; cortesia antiga', 'Good morning. | Is that where David is?', 'Bom dia. | É aí que está o David?'),
  f1y: s('P', 'contente, sem pressa', 'I’m glad to hear it. | I’ve looked in a great many places.', 'Que alegria. | Procurei em muito lugar.'),
  f1n: s('P', 'compreensivo', 'It is. | He told me you think before you speak.', 'É aí, sim. | Ele me disse que o senhor pensa antes de falar.'),
  f2: s('P', 'gratidão sincera', 'Thank you for looking after him. | He talks about you all the time.', 'Obrigado por cuidar dele. | Ele fala do senhor o tempo todo.'),
  f3: s('P', 'pede licença como quem abre uma porta para alguém', 'I’ve come for David. I have hold of him, from the other side. | May I pull?', 'Vim buscar o David. Já estou segurando, do outro lado. | Posso puxar?'),
  f4n: s('P', 'entende devagar; gentil', 'I see. | There’s no hurry at all.', 'Entendi. | Não tem pressa nenhuma.'),
  f5n: s('P', 'decidindo ali mesmo, com um sorriso', 'Then I’ll stay here with him. | I think that’s what was missing.', 'Então eu fico aqui com ele. | Acho que era isso que faltava.'),
  f4y: s('P', 'educado, já fazendo força', 'Excuse me, then.', 'Com licença, então.'),
  f6: s('D', 'longe do fone, calmo, para o primo', 'Leave it, cousin. | It’s held just right.', 'Deixa, primo. | Está preso direitinho.'),
  f7: s('D', 'com respeito e uma tristeza leve', 'Whoever did this | knew what they were doing.', 'Quem fez isso | sabia o que estava fazendo.'),
  // ---- the Monday after
  g1: s('D', 'no meio de uma conversa que já vinha de antes', 'If you put fennel in, it doesn’t go dry.', 'Se puser erva-doce, não fica seco.'),
  g2: s('P', 'implicando com carinho', 'It goes dry because you forget it in the oven.', 'Fica seco porque você esquece no forno.'),
  g3: s('D', 'ofendido de brincadeira', 'I forgot once.', 'Esqueci uma vez.'),
  g4: s('P', 'sem mudar o tom', 'Once a week.', 'Uma vez por semana.'),
  g5: s('D', 'percebe que atenderam; feliz', 'Oh, good morning! | Do you like cake, sir?', 'Ah, bom dia! | O senhor gosta de bolo?'),
  g5y: s('D', 'triunfante, para o primo', 'See? He does.', 'Está vendo? Ele gosta.'),
  g5n: s('P', 'defendendo a pessoa', 'He’s thinking. | Cake is a serious matter.', 'Ele está pensando. | Bolo é assunto sério.'),
  g6: s('D', 'despreocupado, sem querer nada', 'We’ll be down here for a while. | You don’t have to stay on the line.', 'A gente vai ficando por aqui. | Não precisa segurar a ligação.'),
  g7: s('D', 'um suspiro longo, de quem tira o sapato', 'Ah. | Much better.', 'Ah. | Bem melhor.'),
} satisfies Record<string, Say>
export type Key = keyof typeof SAY
export const plain = (t: string) => t.replace(/ ?\| ?/g, ' ')

export const DAYS = [
  { wd: x('Monday', 'Segunda-feira'), sm: x('Mon', 'Seg'), h: '8:41' },
  { wd: x('Tuesday', 'Terça-feira'), sm: x('Tue', 'Ter'), h: '9:20' },
  { wd: x('Wednesday', 'Quarta-feira'), sm: x('Wed', 'Qua'), h: '9:12' },
  { wd: x('Thursday', 'Quinta-feira'), sm: x('Thu', 'Qui'), h: '9:48' },
  { wd: x('Friday', 'Sexta-feira'), sm: x('Fri', 'Sex'), h: '9:03' },
  { wd: x('Monday', 'Segunda-feira'), sm: x('Mon', 'Seg'), h: '8:52' },
] as const
export const hour = (h: string, pt: boolean) => (pt ? h.replace(':', 'h') : h)

export const UI = {
  word: x('Mm-hm', 'Aham'),
  lead: x('A man calls this basement every morning. He thinks you are somebody important. Marlene says: just agree.', 'Um homem liga para este porão toda manhã. Ele acha que você é alguém importante. A Marlene diz: só concorde.'),
  start: x('Go down to the basement', 'Descer ao porão'),
  go: x('Go down on {d}', 'Descer na {d}'),
  over: x('Start again from Monday', 'Começar de novo na segunda'),
  long: x('About ten minutes. It keeps your place every morning.', 'Uns dez minutos. A cada manhã, fica guardado onde você parou.'),
  scene: x('The basement', 'O porão'),
  bolt: x('Hold and turn half a turn', 'Segure e gire meia volta'),
  loose: x('Undo half a turn', 'Afrouxar meia volta'),
  pick: x('Pick up', 'Tirar o fone'),
  hook: x('Hold to say mm-hm', 'Segure para dizer aham'),
  pencil: x('Draw down to the cross', 'Desenhe até a cruz'),
  roll: x('Pull the paper', 'Puxe o papel'),
  vellum: x('Slide the tracing paper into place', 'Encaixe o papel vegetal'),
  tear: x('Tear off the lower part: the plan stays incomplete', 'Rasgar a parte de baixo: o plano fica incompleto'),
  clip: x('Clip the corner down: the plan is ready', 'Prender a ponta: o plano fica pronto'),
  leaf: x('Tear off the day', 'Arrancar a folha'),
  leave: x('Leave the bolts as they are', 'Deixar os parafusos assim'),
  hang: x('Put it back on the clipboard', 'Devolver à prancheta'),
  doc: x('Document 1193-2-LTR', 'Documento 1193-2-LTR'),
  dir: x('The director’s office', 'Direção'),
  back4: x('Go back to Friday', 'Voltar para a sexta'),
  back3: x('Go back to Thursday', 'Voltar para a quinta'),
  quiet: x('silence', 'silêncio'),
  you: x('What you said to him', 'O que você disse a ele'),
} satisfies Record<string, Text>

/** Lettering on the things themselves. */
export const INK = {
  tape: x('SAY MM-HM', 'DIGA AHAM'),
  hand: x('hand', 'mão'),
  mine: x('(I never asked the rest. M.)', '(o resto eu nunca perguntei. M.)'),
  n1: x('straight, a good long way', 'reto, um bom pedaço'),
  n2: x('same as mine', 'igual ao meu'),
  n3: x('one more', 'mais um'),
  n4: x('in the oven', 'no forno'),
  n5: x('after this he doesn’t know', 'daqui para baixo ele não sabe'),
  plan: x('carry out if there is movement', 'executar se houver movimento'),
}

/** The director's notes, typed. */
export const NOTES = {
  tue: [x('Write down whatever he says about his own body: size, shape, where it is.', 'Anote tudo o que ele disser do próprio corpo: tamanho, forma, onde está.'), x('There is paper on the wall. His word counts as a measurement.', 'Tem papel na parede. O que ele contar vale como medida.')],
  wed: [x('Your drawing arrived. Five elbows, one every four kilometres. It matches the needles.', 'O seu desenho chegou. Cinco cotovelos, um a cada quatro quilômetros. Bate com as agulhas.'), x('Very useful. Keep agreeing with him.', 'Muito útil. Continue concordando com ele.')],
  thuQ: [x('Yesterday, 9:12: movement at 11, 7 and 2 km, right after your answer.', 'Ontem, 9h12: movimento a 11, 7 e 2 km, logo depois da sua resposta.'), x('The plan is ready. We used your drawing. The trucks wait in the yard.', 'O plano ficou pronto. Usamos o seu desenho. Os caminhões esperam no pátio.')],
  thu: [x('Yesterday, 9:12: the needles rose a little. You kept quiet, and they settled. We are preparing anyway.', 'Ontem, 9h12: as agulhas subiram um pouco. Você ficou em silêncio, e elas se acalmaram. Vamos nos preparar mesmo assim.'), x('The plan is ready. We used your drawing. The trucks wait in the yard.', 'O plano ficou pronto. Usamos o seu desenho. Os caminhões esperam no pátio.')],
}

export type EndKey = 'quiet' | 'pull' | 'ring'
export const ENDS: Record<EndKey, { at: Text; p: Text[] }> = {
  quiet: { at: x('Monday, 8:52', 'Segunda-feira, 8h52'), p: [x('Two people on the line, talking about cake. Neither of them asked about the cast.', 'Dois na linha, falando de bolo. Nenhum perguntou do gesso.'), x('The 11 km needle goes on drawing by itself, very low.', 'A agulha de 11 km continua desenhando sozinha, bem baixinho.')] },
  pull: { at: x('Friday, 9:07', 'Sexta-feira, 9h07'), p: [x('All three needles filled the paper. The telephone fell. Then David told his cousin to stop.', 'As três agulhas encheram o papel. O telefone caiu. Depois o David mandou o primo parar.'), x('The arm is where it was. The trucks have their engines on. The plan still exists only on paper, and nobody has touched the grate.', 'O braço está onde estava. Os caminhões ficaram com o motor ligado. O plano continua só no papel, e ninguém tocou na grade.')] },
  ring: { at: x('Friday, 9:05', 'Sexta-feira, 9h05'), p: [x('Five rings, and nobody answered. Then two lines talked to each other on the needle paper, at different heights, for four minutes.', 'Cinco toques, e ninguém atendeu. Depois, no papel das agulhas, dois traços conversaram por quatro minutos, em alturas diferentes.'), x('We do not know what they wanted to ask for.', 'Não sabemos o que queriam pedir.')] },
}
export const PLAN = {
  whole: x('The drawing on the wall is complete. The plan is ready.', 'O desenho da parede está inteiro. O plano está pronto.'),
  torn: x('The lower part of the drawing is missing. Below the fifth elbow, his size and shape are provisional.', 'Falta a parte de baixo do desenho. Do quinto cotovelo em diante, tamanho e forma são provisórios.'),
  stampW: x('READY', 'PRONTO'), stampT: x('PROVISIONAL', 'PROVISÓRIO'),
  loose: x('Grate bolts: half a turn looser. Reason: left blank.', 'Parafusos da grade: meia volta a menos. Motivo: em branco.'),
}

/** What a sound means, for captions, and what happened, for a screen reader. */
export const CAP = {
  ring: x('the yellow telephone rings', 'o telefone amarelo toca'),
  low: x('the 11 km needle, then 7, then 2', 'a agulha de 11 km, depois a de 7, depois a de 2'),
  shake: x('everything shakes; dust falls from the ceiling', 'tudo treme; cai poeira do teto'),
  settle: x('the needles calm down', 'as agulhas se acalmam'),
  truck: x('two trucks stop outside the window', 'dois caminhões param do lado de fora da janela'),
  engine: x('truck engines, running', 'motor dos caminhões, ligado'),
  hang: x('he hangs up', 'ele desliga'),
  breath: x('a slow breath', 'uma respiração lenta'),
  wire: x('the line trembles by itself', 'o fio treme sozinho'),
  drip: x('a drop in the drain', 'uma gota no ralo'),
  gone: x('steps going up the stairs', 'passos subindo a escada'),
  said: x('You said mm-hm.', 'Você disse aham.'),
  kept: x('You kept quiet.', 'Você ficou em silêncio.'),
  bolt: x('Bolt {n} of 4 is firm.', 'Parafuso {n} de 4, firme.'),
  match: x('The lines match your drawing one by one. There is one extra stroke, straight across, below the fifth elbow. Beside it: carry out if there is movement.', 'As linhas batem com o seu desenho, uma a uma. Há um traço a mais, reto, abaixo do quinto cotovelo. Ao lado dele: executar se houver movimento.'),
  torn: x('The lower part comes off in your hand.', 'A parte de baixo sai na sua mão.'),
  held: x('The drawing stays whole on the wall.', 'O desenho fica inteiro na parede.'),
}
