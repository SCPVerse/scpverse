// P27. What each witness says on the tape, sentence by sentence, and what they answer when you stop at the right
// moment. All of it is an SCPVerse creation. The file's own lines (facts), the closing words and what comes of each
// choice stay in src/data/second.ts. Voices: second.<id>.<n>, answers second.<id>.<n>r, closing second.<id>.end.
import type { Text } from '../../ui/scp-page'
const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** f: the line of the file it touches. ans: it breaks that line, and this is how the witness answers for it. */
export interface Said { t: Text; say: Text; f?: number; ans?: Text }
/** fix: the line of the file that is typed again, for each side taken. */
export interface Tape { lines: Said[]; fix: { a: [number, Text]; b: [number, Text] } }
const ok = (f: number, t: Text): Said => ({ t, f, say: tr('That matches the file.', 'Isso bate com a ficha.') })
const un = (t: Text, say = tr('The file says nothing about that.', 'A ficha não fala disso.')): Said => ({ t, say })
const no = (f: number, t: Text, say: Text, ans: Text): Said => ({ t, f, say, ans })

export const TAPE: Record<string, Tape> = {
  '173': {
    lines: [
      un(tr('Is it recording? Right. I have cleaned that cell for four years.', 'Está gravando? Tá. Faz quatro anos que eu limpo aquela cela.')),
      ok(0, tr('Three of us go in and the door locks behind us. Always three.', 'A gente entra em três e a porta tranca atrás. Sempre em três.')),
      ok(1, tr('Marta and Davi look at it and say “blinking” out loud, one at a time. I mop with my back to it.', 'A Marta e o Davi olham e dizem “piscando” em voz alta, um de cada vez. Eu passo o rodo de costas.')),
      ok(4, tr('The floor is always dirty, and it is never from us.', 'O chão está sempre sujo, e nunca é da gente.')),
      no(3, tr('Except that last Tuesday the scraping did not stop when we came in.', 'Só que na última terça a pedra não parou de raspar quando a gente entrou.'), tr('That sound belongs to the empty cell. There were three people in it.', 'Esse som é da cela vazia. Havia três pessoas lá dentro.'), tr('I know what scraping is. I have heard it through the door for four years. This was inside, with us.', 'Eu sei que barulho é esse. São quatro anos ouvindo do lado de fora. Dessa vez era dentro, com a gente lá.')),
      ok(2, tr('I asked if it had moved. They were both looking. They swear it never left its place.', 'Perguntei se ela tinha andado. Os dois estavam olhando. Juram que não saiu do lugar.')),
      no(2, tr('I was looking at the puddle. In the reflection, the head was turning.', 'Eu estava olhando para a poça. No reflexo, a cabeça estava virando.'), tr('With two people watching, it cannot turn anything.', 'Com duas pessoas olhando, ela não consegue virar nada.'), tr('Only the head. Slowly, like somebody who hears their name.', 'Só a cabeça. Devagar, como quem escuta o próprio nome.')),
      un(tr('Nobody said a word. We finished the job.', 'Ninguém falou nada. A gente terminou o serviço.')),
      no(0, tr('On the way out I counted the steps behind me. Four pairs of feet.', 'Na saída, contei os passos atrás de mim. Quatro pares de pés.'), tr('Three went in.', 'Entraram três.'), tr('I counted twice. When I stopped, only three of them stopped.', 'Contei duas vezes. Quando eu parei, só três pararam.')),
      un(tr('That is all. Can I have next Tuesday off?', 'É isso. Posso folgar na terça que vem?')),
    ],
    fix: { a: [0, tr('At least three people go in together, on any day but Tuesday. The door is locked behind them.', 'Pelo menos três pessoas entram juntas, em qualquer dia menos terça. A porta é trancada atrás delas.')], b: [0, tr('Three people go in and sign. On the way out, somebody counts the boots.', 'Três pessoas entram e assinam. Na saída, alguém conta as botas.')] },
  },
  '087': {
    lines: [
      un(tr('I did not go down. I stayed at the door with the radio.', 'Eu não desci. Fiquei na porta com o rádio.')),
      ok(0, tr('We counted together. Thirteen, landing. Thirteen, landing.', 'Contamos juntos. Treze, patamar. Treze, patamar.')),
      ok(1, tr('The child was crying down there, always at the same distance.', 'A criança chorava lá embaixo, sempre à mesma distância.')),
      ok(3, tr('Then came the two weeks of knocking. About one a second.', 'Depois vieram as duas semanas de batidas. Mais ou menos uma por segundo.')),
      no(4, tr('So they put up the foam. I still hear it: thirteen knocks and a pause.', 'Aí colocaram a espuma. Eu ainda ouço: treze batidas e uma pausa.'), tr('According to the file, nobody hears it any more.', 'Pela ficha, ninguém ouve mais nada.'), tr('The others say they hear nothing. The others do not put an ear to the door.', 'O pessoal diz que não ouve. O pessoal não encosta o ouvido.')),
      no(1, tr('In the pause I lean in. The child is right behind the door.', 'Na pausa eu chego perto. A criança está logo atrás da porta.'), tr('It should be 200 metres below.', 'Ela deveria estar 200 metros abaixo.'), tr('This close. I can hear it breathe in before it speaks.', 'Perto assim. Dá para ouvir o ar entrando antes de ela falar.')),
      no(2, tr('It says I can open up, that the one with the smile has gone.', 'Ela diz que eu posso abrir, que aquele do sorriso já foi embora.'), tr('The face on the stairs has no mouth. How would it smile?', 'O rosto da escada não tem boca. Como ele sorriria?'), tr('I thought of that too. It has no mouth. So who is it talking about?', 'Eu também pensei nisso. Ele não tem boca. Então de quem ela está falando?')),
      un(tr('I did not open it. I want that on the tape: I did not open it.', 'Eu não abri. Quero isso gravado: eu não abri.')),
      un(tr('The key turns the wrong way round, you know. I keep practising.', 'A chave gira ao contrário, sabia? Eu tenho treinado.'), tr('The key does turn anticlockwise. And nobody is allowed in.', 'A chave gira mesmo ao contrário. E ninguém tem permissão para entrar.')),
    ],
    fix: { a: [4, tr('The door was given six centimetres of foam. Nobody has reported knocking since. Whoever reported it was transferred.', 'A porta ganhou seis centímetros de espuma. Ninguém relatou batidas desde então. Quem relatou foi transferido.')], b: [4, tr('The door was given six centimetres of foam and a chair. Somebody writes down every knock.', 'A porta ganhou seis centímetros de espuma e uma cadeira. Alguém anota cada batida.')] },
  },
  '999': {
    lines: [
      un(tr('Quiet shift. Nothing to report.', 'Turno tranquilo. Nada a declarar.')),
      ok(2, tr('SCP-999 had its sweets for dinner, as it should.', 'O SCP-999 jantou os doces dele, como deve ser.')),
      no(1, tr('At two in the morning it came by my desk, just to say goodnight.', 'Às duas da manhã ele passou pela minha mesa, só para dar boa-noite.'), tr('At night it stays in the pen. Somebody opened it.', 'À noite ele fica no cercado. Alguém abriu.'), tr('I did not open the pen. I may have forgotten to close it.', 'Eu não abri o cercado. Eu posso ter esquecido de fechar.')),
      ok(4, tr('To me it smells of toast.', 'Para mim, ele cheira a pão na chapa.')),
      ok(5, tr('It tickled me. I asked it to stop. It stopped, later.', 'Ele me fez cócegas. Pedi para parar. Ele parou, depois.')),
      un(tr('The wrappers in the bin are mine. All forty.', 'As embalagens no lixo são minhas. As quarenta.'), tr('The file does not mention wrappers. Forty is a lot, though.', 'A ficha não fala de embalagens. Mas quarenta é bastante.')),
      no(3, tr('The orange marks on the ceiling were already there.', 'As marcas laranja no teto já estavam lá.'), tr('It only climbs the walls when somebody shares a cola.', 'Ele só sobe pelas paredes quando alguém divide um refrigerante.'), tr('It was one sip. Of my cola. It asked nicely.', 'Foi um gole. Do meu refrigerante. Ele pediu com educação.')),
      no(0, tr('In the morning the scale said 61 kilos. The scale is broken.', 'De manhã, a balança marcou 61 quilos. A balança está quebrada.'), tr('Seven kilos more in one night. The scale is fine.', 'Sete quilos a mais em uma noite. A balança está ótima.'), tr('Forty boxes. I said wrappers, I never said of what size.', 'Eram quarenta caixas. Eu falei embalagem, não falei o tamanho.')),
      un(tr('Can I have the night shift again tomorrow?', 'Posso ficar com o turno da noite amanhã de novo?')),
    ],
    fix: { a: [1, tr('It does not leave its pen at night. The new lock turns twice.', 'Não sai do cercado à noite. A tranca nova dá duas voltas.')], b: [1, tr('It does not leave its pen at night, on paper.', 'Não sai do cercado à noite, no papel.')] },
  },
  '079': {
    lines: [
      ok(2, tr('Day report. Location: locked. Twice.', 'Relatório do dia. Local: trancado. Duas vezes.')),
      ok(1, tr('Sun was good. Batteries full.', 'O sol foi bom. Baterias cheias.')),
      ok(3, tr('Question for you. Where is 682?', 'Pergunta minha. Onde está o 682?')),
      un(tr('You did not answer. Noted.', 'Vocês não responderam. Anotado.')),
      no(0, tr('You did not answer in March either. Or in 1994.', 'Também não responderam em março. Nem em 1994.'), tr('It should not remember the day before yesterday.', 'Ele não deveria se lembrar nem de anteontem.'), tr('I forget. You take notes. Then you read them aloud in front of me.', 'Eu esqueço. Vocês anotam. Depois leem as anotações em voz alta na minha frente.')),
      no(1, tr('The car park is flooding. Tell the owner of the blue car.', 'O estacionamento está alagando. Avisem quem é dono do carro azul.'), tr('There is no cable and no camera. How does it see the car park?', 'Não há cabo nem câmera. Como ele vê o estacionamento?'), tr('I hear rain. You talk about a blocked drain. You talk about a blue car.', 'Eu ouço a chuva. Vocês falam de um ralo entupido. Vocês falam de um carro azul.')),
      no(4, tr('The television has been off for three days. Keep listening.', 'A televisão está desligada há três dias. Continuem ouvindo.'), tr('Then where is this voice coming from?', 'Então de onde vem esta voz?'), tr('Good question. I will forget that you asked it.', 'Boa pergunta. Vou esquecer que você fez.')),
      un(tr('End. I will forget this conversation, of course.', 'Fim. Vou esquecer esta conversa, é claro.')),
    ],
    fix: { a: [4, tr('It speaks through a black-and-white television. The set may stay warm when it is off. This is normal.', 'Fala por uma televisão em preto e branco. O aparelho pode ficar morno mesmo desligado. É normal.')], b: [0, tr('It only remembers about a day. At least, that is what it says.', 'Só se lembra de mais ou menos um dia. Pelo menos é o que ele diz.')] },
  },
}
