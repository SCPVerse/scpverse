// SCP-3812 to read: what B typed and what Sam answered. The numbers are the facts of folhas/3812.md.
// Up to 1999 Sam is under B. From then on he is over B, and the drawing under him shows what HE said. Nobody explains that.
// The two at the end are both Sam: the one who wakes up (W) and the one who is unmaking the world (U). Never swap them.
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Said = readonly [facts: string, words: Text]
/** One floor of the page: Sam's line, B's lines, and which scene is under Sam. */
export interface Floor { id: string; sam?: Said; b: readonly Said[]; scene?: string }

export const DEAD: readonly Said[] = [
  ['6', x('Sam Howell died in 1996, and I put a full stop after it.', 'Sam Howell morreu em 1996, e eu pus um ponto final.')],
  ['6 7', x('He stepped over the full stop.', 'Ele passou por cima do ponto.')],
]
export const WHO: readonly Said[] = [
  ['6 7', x('He was an ordinary man, Black, American. They had taken him for dead, and then he was seen climbing out of his grave, and then he wasn’t there.', 'Era um homem comum, negro, americano. Já o davam por morto quando foi visto saindo do túmulo. Depois não estava mais lá.')],
  ['58 59', x('I write the laws of that world, and the story comes out of them. I wanted a man who would always be above whatever was above him, to see how many floors there are. I forgot that I was above him too.', 'Eu escrevo as leis daquele mundo, e delas sai a história. Quis um homem que ficasse sempre acima do que estivesse acima dele, para ver quantos andares existem. Esqueci que eu também estava acima dele.')],
]
export const UP: Said = ['58', x('Who’s that talking, up there?', 'Quem está falando aí em cima?')]

export const BEFORE: readonly Floor[] = [
  { id: 'desert', scene: 'desert', b: [['36', x('In 1997 he crossed a desert. Wherever he went, the weather turned mild, and it stayed mild for a while behind him. I hadn’t typed that.', 'Em 1997 ele cruzou um deserto. Por onde ia, o tempo ficava ameno, e continuava ameno um pouco depois que ele passava. Eu não tinha datilografado aquilo.')]], sam: ['36', x('I was hot.', 'Eu estava com calor.')] },
  { id: 'repair', b: [
    ['11 14', x('He can’t tell any more what is there from what isn’t, or the living from the dead. When what he sees doesn’t fit the world, and it hurts him, it’s the world that changes.', 'Ele já não sabe o que está ali e o que não está, nem quem é vivo e quem é morto. Quando o que ele vê não combina com o mundo, e isso dói, é o mundo que muda.')],
    ['15 5', x('Sometimes the change is badly done, and things are left over: memories that disagree, old records, two of the same person. The people it touches don’t notice. Most of them probably no longer exist.', 'Às vezes a mudança sai mal feita, e sobram restos: lembranças que não batem, registros velhos, a mesma pessoa em dobro. Quem é mudado não percebe. A maioria provavelmente nem existe mais.')],
    ['18', x('He is gentle nearly all the time, and wanders. Now and then something in him breaks loose, without warning, and whatever is alive nearby dies.', 'Quase sempre é manso e anda sem rumo. De vez em quando, sem aviso, algo nele se solta, e morre o que estiver vivo por perto.')],
  ], sam: ['14', x('I look away, I look back, and it’s different.', 'Eu desvio o olho, olho de novo, e está diferente.')] },
]

/** 1999, Site-17. Quint speaks inside what B types. */
export const ROOM: readonly { b?: Said; sam?: Said }[] = [
  { b: ['20', x('1999, Site-17. Dr. Quint asks him how he feels today.', '1999, Sítio-17. Dr. Quint pergunta como ele está hoje.')], sam: ['20', x('The things I see won’t go away. It’s like talking to a dozen people at once, and there are more every day. It hurts.', 'As coisas que eu vejo não vão embora. É como falar com uma dúzia de pessoas ao mesmo tempo, e todo dia tem mais. Dói.')] },
  { b: ['21', x('Quint says they only want to help.', 'Quint diz que só querem ajudar.')], sam: ['21 22', x('In the story, you don’t try. I can see what you’re thinking. You’re afraid of what I could do.', 'Na história, você não tenta. Dá para ver o que você está pensando. Você tem medo do que eu posso fazer.')] },
  { b: ['23', x('Quint wants to know what story, and who tells it.', 'Quint quer saber que história é essa, e quem conta.')], sam: ['23', x('You can’t see him. He used to be above us. I think he’s below me now.', 'Você não consegue ver. Ele já esteve acima da gente. Acho que agora está abaixo de mim.')] },
]
export const TURN: readonly { b?: Said; sam: Said }[] = [
  { sam: ['24', x('Yes, you. I see you down there. I don’t know what you did to me.', 'É, você. Estou vendo você aí embaixo. Não sei o que você fez comigo.')], b: ['23', x('Quint looks around the room. It’s just the two of them.', 'Quint olha em volta. Na sala, só os dois.')] },
  { sam: ['24', x('I’m scared. I need help.', 'Estou com medo. Preciso de ajuda.')], b: ['24', x('I looked around too.', 'Eu também olhei em volta.')] },
  { sam: ['25', x('Never mind. I have to', 'Deixa para lá. Eu tenho que')] },
]

export const OVER: readonly Floor[] = [
  { id: 'cell', scene: 'cell', b: [
    ['16 25', x('He was gone before he finished the sentence. I typed a cell around him, with thick walls. No cell holds him. He erases it, or he’s suddenly somewhere else, not always on purpose. Drugs do nothing.', 'Ele sumiu antes de terminar a frase. Datilografei uma cela em volta dele, de parede grossa. Nenhuma cela o segura. Ele a apaga, ou de repente está em outro lugar, nem sempre de propósito. Remédio não pega.')],
    ['13', x('For years he asked the doctors for help. Then he closed up, and stopped answering.', 'Durante anos ele pediu ajuda aos médicos. Depois se fechou, e parou de responder.')],
  ], sam: ['16', x('There aren’t any walls.', 'Não tem parede nenhuma.')] },
  { id: 'island', scene: 'island', b: [
    ['38', x('There was an island off California. On 12 December 1999, by every sign, it stopped existing. At least 200 people half remember it. Fourteen can’t explain where their relatives went.', 'Havia uma ilha na costa da Califórnia. Em 12 de dezembro de 1999, ao que tudo indica, ela deixou de existir. Ao menos 200 pessoas se lembram dela, vagamente. Catorze não sabem explicar o sumiço de parentes.')],
    ['39', x('On the sea floor they found a boat, still tied up to a dock.', 'No fundo do mar acharam um barco, ainda amarrado a um cais.')],
  ], sam: ['38', x('It’s all water here.', 'Aqui é tudo água.')] },
  { id: 'steppe', scene: 'steppe', b: [
    ['42', x('In May 2004, Mongolia may have been gone for three days. People there have broken memories of it. The Earth strayed as much as 1.5% from its path.', 'Em maio de 2004, a Mongólia talvez tenha sumido por três dias. Moradores guardam lembranças partidas. A Terra se desviou até 1,5% do caminho.')],
  ], sam: ['42', x('There’s a piece missing.', 'Está faltando um pedaço.')] },
  { id: 'scream', b: [
    ['43', x('September 2004. By the records, everyone on Earth heard him screaming in their heads, at the same moment. None of them remember.', 'Setembro de 2004. Pelos registros, todo mundo na Terra o ouviu gritar dentro da cabeça, no mesmo instante. Não sobrou quem se lembre.')],
  ], sam: ['43', x('Help me!', 'Me ajuda!')] },
  { id: 'erased', scene: 'erased', b: [
    ['46', x('There may once have been governments that found out about him and tried to kill him. He took them off the Earth, and everybody’s memory of them too.', 'Pode ter havido governos que o descobriram e tentaram matá-lo. Ele os tirou da Terra, e a lembrança deles também.')],
    ['49 47', x('The Foundation keeps one line about it. The line has disappeared at least sixteen times, and somebody always types it again from memory.', 'A Fundação guarda uma linha sobre isso. A linha já sumiu ao menos dezesseis vezes, e sempre tem quem a escreva de novo, de memória.')],
  ], sam: ['46', x('What governments?', 'Que governos?')] },
  { id: 'word', b: [
    ['32', x('A whole idea seems to be missing too, maybe a feeling. It was still around in the 1980s. Which one, the Foundation can’t say.', 'Parece que falta também uma ideia inteira, talvez um sentimento. Nos anos 1980 ainda existia. Qual, a Fundação não sabe dizer.')],
    ['26 27 30', x('Dr. Kari Yamamara calls him the most dangerous thing on Earth, perhaps in the universe. The instruments that measure reality don’t pick him up, and they aren’t faulty. He can’t be killed. That leaves waiting, or pretending to be in control.', 'Dr. Kari Yamamara diz que ele é a coisa mais perigosa da Terra, talvez do universo. Os aparelhos que medem a realidade não o detectam, e não é defeito. Matar, não dá. Resta esperar, ou fingir que há controle.')],
    ['2', x('Their label for him is Keter, partly contained. One of their own notes says that it means next to nothing. He could leave whenever he liked.', 'A etiqueta dele é Keter, contido em parte. Uma nota deles mesmos admite que isso não quer dizer quase nada. Ele pode sair quando quiser.')],
  ], sam: ['32', x('I had a word for this.', 'Eu tinha uma palavra para isso.')] },
  { id: 'tower', b: [
    ['29', x('Yamamara has a theory, the worst of three. There are stories stacked on stories, and each one writes the one below. He belongs to a floor above theirs.', 'Yamamara tem uma explicação, a pior de três. Há histórias empilhadas, e cada uma escreve a de baixo. Ele é de um andar acima do deles.')],
    ['64', x('Dr. Scranton once described something like him: a tower that has to be taller than every other tower, itself included.', 'O Dr. Scranton já descreveu uma coisa assim: uma torre obrigada a ser mais alta que todas as outras e que ela mesma.')],
  ], sam: ['64', x('How many floors are there?', 'Quantos andares tem?')] },
  { id: 'hole', scene: 'hole', b: [
    ['51', x('So I tried to take him out of the story. In Paraguay I typed a hole under his feet, with no bottom. He fell, and he was already standing.', 'Então tentei tirá-lo da história. No Paraguai, datilografei um buraco debaixo dos pés dele, sem fundo. Ele caiu, e já estava de pé.')],
  ], sam: ['51', x('There’s ground here.', 'Aqui tem chão.')] },
  { id: 'rods', scene: 'rods', b: [
    ['52 53', x('I typed tungsten rods falling from the sky. Three, and then three thousand more. Each one went to dust half a metre from him. You could see it from the towns nearby, and nobody outside the Foundation seemed to notice.', 'Datilografei barras de tungstênio caindo do céu. Três, e depois mais três mil. Cada uma virou pó a meio metro dele. Dava para ver das cidades vizinhas, e ninguém de fora da Fundação pareceu notar.')],
  ], sam: ['52', x('It’s raining.', 'Está chovendo.')] },
  { id: 'point', scene: 'point', b: [
    ['56 57', x('I typed a point that swallows everything, right in front of him. He walked through it and went on. Seventy-two hours of this, and nothing killed him. Then he glowed white, slid sideways, and was gone for eight weeks.', 'Datilografei um ponto que engole tudo, bem na frente dele. Ele passou por dentro e seguiu. Foram 72 horas disso, e nada o matou. Aí ele brilhou branco, deslizou para o lado e sumiu por oito semanas.')],
  ], sam: ['56', x('I’m just passing through.', 'Só estou de passagem.')] },
  { id: 'sorry', b: [
    ['19 3', x('Since 19 July 2015 he has been over the South Pacific. A team called the Starlight Knights watches him day and night, and keeps five empty kilometres around him.', 'Desde 19 de julho de 2015 ele está sobre o Pacífico Sul. Uma equipe, os Cavaleiros da Luz das Estrelas, vigia dia e noite e mantém cinco quilômetros vazios em volta.')],
    ['60 61', x('I wrote to the heads of the Foundation, on a computer only they can open. I told them who I was, and that I’m sorry. If he has to rise above everything over him, he has to rise above himself. I have tried it all. I can’t undo him.', 'Escrevi aos chefes da Fundação, num computador que só eles abrem. Contei quem eu era e pedi desculpa. Se ele tem de passar por cima de tudo, tem de passar por cima de si mesmo. Tentei de tudo. Não consigo desfazê-lo.')],
    ['62 63', x('I think he’s above me now, and above whoever writes me, who isn’t happy about it. He’ll get to the top or he’ll never stop. Neither is good. I’m still looking for a way to fix this. I asked them to look too.', 'Acho que agora ele está acima de mim, e de quem me escreve, que não gostou nada. Ou ele chega ao topo, ou não para nunca. Nenhum dos dois é bom. Continuo procurando conserto. Pedi que procurassem também.')],
  ], sam: ['60', x('I can hear you typing.', 'Dá para ouvir você escrevendo.')] },
]

export const STAR: readonly Said[] = [
  ['66 67', x('20 December 2016. He turned into a white star with many points, spinning faster and faster, and he came down into the sea.', '20 de dezembro de 2016. Ele virou uma estrela branca de muitas pontas, girando cada vez mais depressa, e desceu no mar.')],
  ['68 66', x('The water sank, the sky went dark and caught fire, the Earth began to slow. My world was ending.', 'A água baixou, o céu escureceu e pegou fogo, a Terra começou a girar mais devagar. O meu mundo estava acabando.')],
  ['71', x('Then something almost like a man showed inside the star, talking to himself. A microphone on the sea floor caught both halves of it.', 'Aí apareceu dentro da estrela um vulto quase humano, que conversava consigo mesmo. Um microfone no fundo do mar pegou as duas metades.')],
]
/** At the foot of the screen for as long as they talk. It never changes. */
export const FOOT: Said = ['86', x('My hands are on the keys. I’m not typing anything.', 'Estou com as mãos nas teclas. Não estou escrevendo nada.')]
export const TALK: readonly (readonly ['W' | 'U', string, Text])[] = [
  ['W', '72', x('Where am I? What is this?', 'Onde eu estou? O que é isto?')],
  ['U', '72', x('Revenge. I’m unmaking the world. I’m unmaking all of it.', 'Vingança. Estou desfazendo o mundo. Estou desfazendo tudo.')],
  ['W', '72', x('What for?', 'Por quê?')],
  ['U', '73', x('We were in pain, and to him it was a joke. He played with us.', 'A gente sofria, e para ele era piada. Ele brincou com a gente.')],
  ['W', '74', x('I’m not a monster. I don’t kill.', 'Eu não sou um monstro. Eu não mato.')],
  ['U', '74', x('You already have. He made you into this.', 'Já matou. Foi ele quem fez você assim.')],
  ['W', '75', x('Who?', 'Quem?')],
  ['U', '75', x('Ben.', 'Ben.')],
  ['W', '75', x('Ben. Maybe I heard that name in a dream.', 'Ben. Acho que ouvi esse nome em sonho.')],
  ['U', '73', x('This is the world he made. It goes first.', 'Este é o mundo que ele fez. É o primeiro a cair.')],
  ['W', '76', x('Does a bird care which branch it flew from?', 'Que importa de que galho o pássaro levantou voo?')],
  ['U', '78', x('Easy for you to say. You never had to see a trillion lives at the same time.', 'Para você é fácil. Você não teve de ver um trilhão de vidas de uma vez só.')],
  ['W', '79 80', x('I saw a beach that doesn’t end. Every grain is a story, with laughter in it, and grief. Every one can be sung. Listen. You can hear them all together, very low.', 'Eu vi uma praia que não acaba. Cada grão é uma história, com riso e com tristeza. Cada um dá para cantar. Escuta. Dá para ouvir todos juntos, bem baixinho.')],
  ['U', '81', x('But it hurts so much.', 'Mas dói tanto.')],
  ['W', '81', x('It will, for a while. We’ll learn to keep up.', 'Vai doer por um tempo. A gente aprende a acompanhar.')],
  ['U', '82', x('And be what? A god?', 'E virar o quê? Um deus?')],
  ['W', '82', x('No. A star that comes up in the east, and moves away from all of this.', 'Não. Uma estrela que nasce no leste e vai se afastando de tudo isto.')],
  ['U', '83', x('It’s going to be lonely.', 'Vai ser solitário.')],
  ['W', '83', x('We’ll have each other.', 'A gente tem um ao outro.')],
  ['U', '83', x('I’m scared.', 'Estou com medo.')],
  ['W', '83 84', x('So am I. But Ben was in a story too, when he made us. One day we’ll be free of ours. They never will.', 'Eu também. Mas Ben também estava numa história quando fez a gente. Um dia a gente se livra da nossa. Eles, nunca.')],
  ['U', '84', x('That’s sad. I think that’s punishment enough.', 'Que triste. Acho que já é castigo bastante.')],
  ['W', '85', x('Let go of this world. Let him write it back the way it was.', 'Solta este mundo. Deixa ele escrever tudo de novo, como era.')],
  ['U', '85', x('Together?', 'Juntos?')],
  ['W', '85', x('Together.', 'Juntos.')],
]
export const TOP: readonly (readonly ['W' | 'U', string, Text])[] = [
  ['W', '86', x('Look down there.', 'Olha lá embaixo.')],
  ['U', '86', x('I see him. A man at a keyboard. He’s waiting to see what we’ll do.', 'Estou vendo. Um homem na frente de um teclado, esperando para ver o que a gente vai fazer.')],
  ['W', '87', x('It’s time to go. There’s a voice behind me, calling.', 'Está na hora de ir. Tem uma voz atrás de mim, chamando.')],
  ['U', '87', x('I’m coming. Goodbye.', 'Já vou. Tchau.')],
]
export const AFTER: readonly Said[] = [
  ['88', x('The world is the way it was. Only a few of the chiefs remember, and Dr. Everett Mann, who gathered what is known. Some records escaped the change.', 'O mundo está como era. Só se lembram alguns chefes e o Dr. Everett Mann, que juntou o que se sabe. Alguns registros escaparam da mudança.')],
  ['89 3', x('He has no shape now. Things still bend around him, and he doesn’t lash out any more. They still call him Keter, and they still keep the five kilometres clear.', 'Ele não tem mais forma. O que está em volta ainda se entorta, e ele não ataca mais. Ainda o chamam de Keter, e os cinco quilômetros continuam vazios.')],
  ['86', x('I’m leaving the space above this line empty.', 'Deixo vazio o espaço acima desta linha.')],
]
/** The line that keeps vanishing (fact 47). */
export const LINE = x('Kingdom of Alagadda. Republic of West Korea. Islamic Union of Eastern Samothrace.', 'Reino de Alagadda. República da Coreia Ocidental. União Islâmica da Samotrácia Oriental.')
