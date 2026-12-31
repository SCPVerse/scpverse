// P11: what is written on the doors, and what the guards say. The notes come from what each file tells; the people are
// ours. A guard only comments on things this browser already remembers.
import type { Lang } from '../../i18n'
import { getMine, getNote } from '../../store'
import { knocking, rusting } from '../../data/traces'
import type { Floor } from '../../data/rooms'
import { live } from '../../data/scps'

export type Text = Record<Lang, string>
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Walked = Exclude<Floor, 'library'>

/** Handwritten by the staff and taped beside the door. */
export const NOTE: Record<string, Text> = {
  '914': x('Say what goes in and which setting. Then sign.', 'Diga o que entra e em qual ajuste. Depois assine.'),
  '085': x('Leave any loose paper out here. All of it.', 'Deixe aqui fora qualquer papel solto. Todos.'),
  '1295': x('Leave the table alone.', 'Deixe a mesa quieta.'),
  '507': x('Check the board first. Past fourteen days, keep your hands to yourself.', 'Olhe o quadro antes. Passou de catorze dias, não encoste nele.'),
  '529': x('Leave the cheese outside. She will ask for it nicely, and you must still say no.', 'Deixe o queijo aqui fora. Ela vai pedir com jeitinho, e mesmo assim não dê.'),
  '105': x('The camera is signed out to you, for today only. She may not hold it without a signature.', 'A câmera está no seu nome, só por hoje. Sem autorização, ela não pode segurar.'),
  '504': x('No jokes in the corridor, please. If one slips out, duck.', 'Nada de piada no corredor. Se escapar uma, abaixe.'),
  '261': x('Yen only. If you are in a hurry, come back tomorrow.', 'Só aceita iene. Se estiver com pressa, volte amanhã.'),
  '423': x('Leave your novel out here. He is in there with a notebook, and he will be in chapter two by lunchtime.', 'Deixe o seu romance aqui fora. Ele está ali num caderno, e até o almoço já entrou no capítulo dois.'),
  '1867': x('If somebody clears their throat and the room is empty, look in the tank.', 'Se ouvir um pigarro e a sala estiver vazia, olhe no aquário.'),
  '168': x('One hour a day. She sees the street from there, so keep the window clear.', 'Uma hora por dia. Dali ela vê a rua: deixe a janela livre.'),
  '871': x('Nobody leaves with a crumb on them. The guard at the door is not joking.', 'Ninguém sai com farelo na roupa. Quem guarda a porta não está brincando.'),
  '3355': x('Leave it plugged in. It is working, and the parcels cannot wait.', 'Não tire da tomada. Ele está trabalhando, e as encomendas não esperam.'),
  '073': x('Leave the potted plant out here. And turn the pages for him, he cannot.', 'Deixe o vaso aqui fora. E vire as páginas para ele, que ele não pode.'),
  '1342': x('Nothing goes out of this room by radio. Not even a thank-you.', 'Nada sai desta sala por rádio. Nem um obrigado.'),
  '1057': x('If the tank looks empty, that’s him.', 'Se o tanque parecer vazio, é ele.'),
  '1313': x('One line is missing on purpose. If you know which, think about something else.', 'Falta uma linha de propósito. Se você sabe qual é, pense em outra coisa.'),
  '3740': x('Knock. State your title. If you have none, make one up out here.', 'Bata. Diga o seu título. Se não tem título, invente aqui fora.'),
  '1281': x('Keep it short. Thinking makes it run hot.', 'Fale pouco. Ela esquenta quando pensa.'),
  '1296': x('If a car is parked in the corridor, sign the slip. Do not ask how it got in.', 'Se tiver um carro parado no corredor, assine o canhoto. Não pergunte por onde ele entrou.'),
  '184': x('If anyone asks, it is a sculpture. Just do not offer it a house.', 'Se perguntarem, é uma escultura. Só não ofereça casa para ela.'),
  '1032': x('Do not try to help. Write down the time.', 'Não tente ajudar. Anote a hora.'),
  '500': x('Count them before you sign. The last person who only copied the number had to come back.', 'Conte antes de assinar. A última pessoa que só copiou o número teve de voltar.'),
  '4000': x('Knock, greet, thank. If they ask who you are, you would rather not say.', 'Bata, cumprimente, agradeça. Se perguntarem quem você é, prefira não dizer.'),
  '066': x('It gives something for every six notes. Please leave anything sharp out here.', 'A cada seis notas, ele dá alguma coisa. Deixe aqui fora tudo o que tiver ponta.'),
  '179': x('Cover the Sun before you look. She will still be there.', 'Cubra o Sol antes de olhar. Ela continua lá.'),
  '131': x('Mind your feet. They only crowd you when they mean it.', 'Olhe para os pés. Quando eles se amontoam aí, é aviso.'),
  '1000': x('If you laugh at the photos, good. That is the job.', 'Se você rir das fotos, ótimo. O trabalho é esse.'),
  '033': x('Tear it by hand. If a corner comes out nice, spoil it.', 'Rasga com a mão. Se um canto sair bonito, estraga.'),
  '1609': x('Good afternoon to you, and good afternoon to the mulch. Keys stay on the hook.', 'Boa tarde para você e boa tarde para a cobertura. As chaves ficam no gancho.'),
  '1733': x('Do not press play from the start for me. I will watch the copy.', 'Não aperta o play do começo por minha causa. Eu vejo a cópia.'),
  '1193': x('If the yellow telephone rings, answer before the third ring. He is polite.', 'Se o telefone amarelo tocar, atenda até o terceiro toque. Ele é educado.'),
  '701': x('If the cast says a line you do not know, look for it in the book.', 'Se o elenco disser uma fala que você não conhece, procure no livro.'),
  '2952': x('He will not come, however much you call. Pet him anyway.', 'Ele não vem, por mais que você chame. Faz carinho mesmo assim.'),
  '1440': x('Lose to him if you can. Whatever he wins stays whole.', 'Perca para ele, se conseguir. O que ele ganha não quebra.'),
  '1983': x('If a shadow stops you, put the light out. Do not push.', 'Se uma sombra barrar você, apague a luz. Não empurre.'),
  '458': x('Do not bother telling the box what you want. Just hold it.', 'Nem adianta dizer à caixa o que você quer. É só segurar.'),
  '1499': x('It stays in the box. The drawing on the wall was made by ear.', 'Ela fica na caixa. O desenho na parede foi feito de ouvido.'),
  '2337': x('Ear muffs on, both hands. He will say good morning. It is only good morning.', 'Abafadores nos ouvidos, com as duas mãos. Ele vai dar bom dia. É só um bom dia.'),
  '005': x('The key got up on its tray. Whoever is in there has just understood something.', 'A chave se levantou na bandeja. Quem está lá dentro acabou de entender alguma coisa.'),
  '2256': x('Look at the paper. They come closer when you do.', 'Olhe para o papel. É aí que eles chegam mais perto.'),
  '038': x('Hands in your pockets when you go past the trunk. It keeps a copy of everybody who leans.', 'Passe pelo tronco com as mãos no bolso. Ele guarda cópia de quem se encosta.'),
  '738': x('If the voice says it costs almost nothing, ask how you would know.', 'Se a voz disser que custa quase nada, pergunte como você saberia.'),
  '2602': x('Sign with a gap in it if you have to. The photographs cost more than they look.', 'Se precisar, assine com lacuna. As fotos custam mais do que parece.'),
  '1689': x('If something swells on the wall in front of you, do not stop to look.', 'Se alguma coisa inchar na parede da frente, não pare para olhar.'),
  '015': x('Leave your tools in the box. That goes for the one in your pocket.', 'Deixe as ferramentas na caixa. A do bolso também.'),
  '2399': x('If the hiss turns into music, something got through. Tell the desk before you finish the sentence.', 'Se o chiado virar música, alguma coisa passou. Avise a mesa antes de terminar a frase.'),
  '063': x('If you put a toothbrush down, bristles up. They have already replaced the ceiling below us once.', 'Se for largar uma escova de dentes, cerdas para cima. Já trocaram uma vez o teto do andar de baixo.'),
  '860': x('Look at the width of the trail before you put a foot on it. Eighty centimetres, no more.', 'Olhe a largura da trilha antes de pôr o pé. Oitenta centímetros, não mais.'),
  '527': x('Ask him whatever you like. Then be ready, because he asks it back.', 'Pergunte o que quiser. Só se prepare, porque ele pergunta de volta.'),
  '2000': x('Lift the note before you leave. I always forget to.', 'Levante o bilhete antes de sair. Eu sempre esqueço.'),
  '978': x('If you hand a photo over before it develops, they notice that you did not look.', 'Se você entregar a foto antes de ela revelar, a pessoa repara que você não olhou.'),
  '2800': x('If Daniel asks whether you need anything, find something. It can be small.', 'Se o Daniel perguntar se você precisa de alguma coisa, arrume uma. Pode ser pequena.'),
  '3309': x('Copies fade too. Say it your way and it stays.', 'Cópia também some. Diga do seu jeito, e fica.'),
  '1678': x('If the loudspeaker asks for your papers, put the light down. It works better than having papers.', 'Se o alto-falante pedir os seus papéis, abaixe a luz. Funciona melhor do que ter papéis.'),
  '035': x('Before you say yes, say out loud what it asked for.', 'Antes de dizer sim, diga em voz alta o que ela pediu.'),
  '143': x('Look at the paper by the window before you open anything. If it moves, wait.', 'Olhe o papel da janela antes de abrir qualquer coisa. Se ele mexer, espere.'),
  '343': x('Take your time in there. It won’t make you late.', 'Demore o quanto quiser lá dentro. Você não vai se atrasar.'),
  '650': x('If the wall in front of you gets darker, finish your coffee first. Then turn round.', 'Se a parede na sua frente escurecer, termine o café primeiro. Depois vire.'),
  '018': x('If it comes at you, do not put your hand up. Close the door.', 'Se ela vier na sua direção, não levante a mão. Feche a porta.'),
  '109': x('Turn it as far as you like. It ends when you close it.', 'Vire o quanto quiser. Só acaba quando você fecha.'),
  '714': x('The ring gives you one thing and charges you another. Notice what each of them is.', 'O anel dá uma coisa e cobra outra. Repare no que é cada uma.'),
  '120': x('Weigh your boots too. The pool does.', 'Pese as botas também. A piscina pesa.'),
  '169': x('Walk softly on that rock. It is due to breathe this month.', 'Pise leve nessa pedra. A respiração dela está marcada para este mês.'),
  '2264': x('If you hear a waltz in there, somebody left the door open.', 'Se você ouvir uma valsa aí dentro, deixaram a porta aberta.'),
  '920': x('It is straight ahead. If he starts talking, look at where you are.', 'É reto. Se ele puxar conversa, repare onde você está.'),
  '1370': x('If he threatens you, thank him. Then lock the case.', 'Se ele ameaçar você, agradeça. Depois tranque a vitrine.'),
  '294': x('Do not order by a person’s name. We mean it this time.', 'Não peça pelo nome de uma pessoa. Desta vez é sério.'),
  '999': x('Hugs allowed. Wash your coat after.', 'Pode abraçar. Lave o jaleco depois.'),
  '079': x('Do not bring anything with a plug.', 'Não traga nada que tenha tomada.'),
  '426': x('I am a toaster. If you wrote “I”, read this again.', 'Eu sou uma torradeira. Se você escreveu “eu”, leia de novo.'),
  '1171': x('He thinks we are the monsters. Be a good neighbour.', 'Ele acha que os monstros somos nós. Seja um bom vizinho.'),
  '330': x('Two. No more than two.', 'Dois. Não mais que dois.'),
  '662': x('Ring once. He is polite, so you be polite.', 'Toque uma vez. Ele é educado, então seja também.'),
  '1762': x('If the box opens by itself, call Ines.', 'Se a caixa abrir sozinha, chame a Inês.'),
  '2295': x('He needs scraps of cloth. Leave some here.', 'Ele precisa de retalhos. Deixe alguns aqui.'),
  '1230': x('One dream, then come out. He will want another visit.', 'Um sonho só, e saia. Ele vai querer outra visita.'),
  '1437': x('Things come out. Write down where they say they are from.', 'Saem coisas daí. Anote de onde elas dizem que vieram.'),
  '173': x('Three people. Say it before you blink.', 'Três pessoas. Avise antes de piscar.'),
  '096': x('We welded the window. Do not ask for a photo.', 'Soldamos o visor. Não peça foto.'),
  '049': x('He will ask how you feel. Say you are fine.', 'Ele vai perguntar como você se sente. Diga que está bem.'),
  '895': x('The camera lies. Look with your eyes.', 'A câmera mente. Olhe com os olhos.'),
  '3008': x('Closes at ten. You cannot see the back wall. There is none.', 'Fecha às dez. Não dá para ver a parede do fundo. Não tem.'),
  '3001': x('Nothing in there. Do not go and check.', 'Não tem nada aí dentro. Não vá conferir.'),
  '093': x('Leave your mirror at the desk.', 'Deixe o espelho na mesa.'),
  '5000': x('It is switched off. It still has files.', 'Está desligada. Ainda tem arquivos.'),
  '087': x('It is only a staircase. Count the steps anyway.', 'É só uma escada. Conte os degraus mesmo assim.'),
  '682': x('If it talks, do not answer.', 'Se ele falar, não responda.'),
  '106': x('If the paint goes soft, walk away.', 'Se a tinta amolecer, saia andando.'),
  '2317': x('Seven chains. It was seven.', 'Sete correntes. Eram sete.'),
  '939': x('If you hear a friend, it is not a friend.', 'Se ouvir um amigo, não é um amigo.'),
  '5031': x('It has a kitchen now. Knock first.', 'Agora ele tem cozinha. Bata antes.'),
  '2006': x('It wants to scare you. Be scared, please.', 'Ele quer assustar você. Assuste-se, por favor.'),
  '990': x('He only comes when you are asleep. No sitting here.', 'Ele só vem quando você dorme. Proibido sentar aqui.'),
  '3000': x('Write your name on your hand first.', 'Antes, escreva o seu nome na mão.'),
  '4999': x('We never see him go in.', 'A gente nunca vê ele entrar.'),
  '4666': x('Only from 21 December. Until then it is a wall.', 'Só a partir de 21 de dezembro. Até lá, é uma parede.'),
}

export interface Guard { name: string; coat: string; hat: 'cap' | 'none'; s: number; hr: number; hair: 'short' | 'bob' | 'bun' | 'curly'; talk: Text[] }
export const GUARDS: Record<Walked, Guard> = {
  ops: { name: 'Teo', coat: '#33549c', hat: 'cap', s: 1, hr: 0, hair: 'short', talk: [
    x('First week. They gave me a cap and a chair. I am not to use the chair.', 'Primeira semana. Me deram um boné e uma cadeira. A cadeira é proibido usar.'),
    x('The lift goes down to minus five. The button for minus six is only a scratch. I checked.', 'O elevador vai até o menos cinco. O botão do menos seis é só um risco. Eu conferi.'),
    x('If a phone rings in a room with no phone, we let it ring.', 'Se tocar um telefone numa sala sem telefone, a gente deixa tocar.')] },
  files: { name: 'Inês', coat: '#f3e6cb', hat: 'none', s: 4, hr: 1, hair: 'bun', talk: [
    x('Black bars are not always censorship. Sometimes the word walked out of the page.', 'Tarja preta nem sempre é censura. Às vezes a palavra saiu andando da folha.'),
    x('Quiet, please. Drawer 40 has just gone to sleep.', 'Silêncio, por favor. A gaveta 40 acabou de dormir.'),
    x('I read one file a night. Two if it is a sad one, so I do not end on it.', 'Leio uma ficha por noite. Duas, se for triste, para não terminar nela.')] },
  teams: { name: 'Nei', coat: '#23301f', hat: 'cap', s: 2, hr: 0, hair: 'short', talk: [
    x('The task forces leave their boots here. You can tell where they were by the mud.', 'As forças-tarefa deixam as botas aqui. Dá para saber onde estiveram pela lama.'),
    x('The man from the Coalition is polite. That is what worries me.', 'O homem da Coalizão é educado. É isso que me preocupa.'),
    x('Whatever they offer you at the end of the corridor, do not buy it.', 'O que oferecerem para você no fim do corredor, não compre.')] },
  near: { name: 'Nilo', coat: '#e0702c', hat: 'none', s: 3, hr: 3, hair: 'curly', talk: [
    x('This is the good floor. Things here only want you to follow the instructions.', 'Este é o andar bom. Aqui as coisas só querem que você siga a instrução.'),
    x('I changed that lamp on Monday. On Tuesday it thanked me.', 'Troquei aquela lâmpada na segunda. Na terça ela agradeceu.'),
    x('If something orange hugs your leg, let it. It has had a long day.', 'Se uma coisa laranja abraçar a sua perna, deixe. O dia dela foi longo.')] },
  far: { name: 'Bia', coat: '#2a3a4a', hat: 'cap', s: 0, hr: 0, hair: 'bun', talk: [
    x('Eleven years here. The trick is to look at the door and not at what is behind it.', 'Onze anos aqui. O segredo é olhar para a porta, e não para o que está atrás dela.'),
    x('The lights come on when you walk. If one comes on by itself, stop walking.', 'A luz acende quando você anda. Se uma acender sozinha, pare de andar.'),
    x('You do not have to prove anything to anybody on this floor.', 'Neste andar você não precisa provar nada para ninguém.')] },
  keter: { name: 'Rosa', coat: '#33416b', hat: 'cap', s: 2, hr: 0, hair: 'curly', talk: [
    x('Nobody comes down here alone, so today I am the other person.', 'Ninguém desce aqui sozinho. Hoje a outra pessoa sou eu.'),
    x('They ask if I am afraid. I am. That is why they chose me.', 'Perguntam se eu tenho medo. Tenho. Foi por isso que me escolheram.'),
    x('Walk in the middle. The walls on the left are older than the building.', 'Ande pelo meio. As paredes da esquerda são mais velhas que o prédio.')] },
}

const been = () => getNote<Record<string, number>>('been', {})
/** The rooms that exist: an address typed at random is remembered too, and it opens no gate. SCP-055 does not count, and nobody can say why. */
const CELLS = new Set(live.map((s) => s.route!).filter((p) => p !== '/scp/055'))
/** Containment rooms this visitor has been in. */
export const badge = () => Object.keys(been()).filter((p) => CELLS.has(p)).length
const num = (v: unknown) => (typeof v === 'number' ? v : Array.isArray(v) ? v.length : 0)

/** Everything a guard could remark on today, the most telling first. The key keeps them from repeating themselves. */
export function remarks(floor: Walked, hour: number): [string, Text][] {
  const b = been()
  const m = getMine()
  const out: [string, Text][] = []
  const say = (k: string, when: unknown, en: string, pt: string) => when && out.push([k, x(en, pt)])
  const top = Object.entries(b).filter(([p]) => CELLS.has(p)).sort((a, c) => c[1] - a[1])[0]
  const last = getNote<{ p?: string } | null>('last', null)?.p?.match?.(/^\/scp\/(\d+)$/)?.[1]
  const at = Math.max(0, ...Object.values(m.seen).map((s) => s.at))
  const days = at ? Math.floor((Date.now() - at) / 86_400_000) : 0
  const deep = floor === 'near' || floor === 'far' || floor === 'keter'
  say('knock', knocking() && deep, 'Did you hear a knock? It has been going on since you were on those stairs.', 'Você ouviu bater? Está assim desde que você andou naquela escada.')
  say('rust', rusting() && deep, 'There is a brown mark on your shoe. Do not touch it. Just keep walking and do not stop near a wall.', 'Tem uma mancha marrom no seu sapato. Não encoste. Continue andando e não pare perto da parede.')
  say('days', days >= 3, `You have not been here for ${days} days. The lamps got used to it.`, `Fazia ${days} dias que você não vinha. As lâmpadas já tinham se acostumado.`)
  say('last.' + last, last === '682', 'You were with 682 just now, were you not? You are speaking very quietly.', 'Você estava com o 682 agora há pouco, não estava? Está falando bem baixinho.')
  say('last.' + last, last === '999', 'You have orange on your sleeve. No, leave it. It suits you.', 'Tem laranja na sua manga. Não, deixe. Combina com você.')
  say('last.' + last, last === '096', 'You were at 096. I only have one question and you know which.', 'Você esteve no 096. Só tenho uma pergunta, e você sabe qual é.')
  say('last.' + last, last === '3008', 'Back from the store? What day is it out here, do you know?', 'Voltou da loja? Você sabe que dia é aqui fora?')
  say('3000', getNote('3000.last', null), 'Remind me of your name. It is not for me. It is so that you say it.', 'Me lembre o seu nome. Não é para mim. É para você dizer.')
  say('5000', getNote('5000.why', ''), 'Somebody left a theory inside the armour, in 5000. The handwriting looks like yours.', 'Deixaram uma teoria dentro da armadura, no 5000. A letra parece a sua.')
  say('top', top && top[1] >= 4, `Every time I look, you are at the door of SCP-${top?.[0].slice(5)}. It has noticed too.`, `Toda vez que eu olho, você está na porta do SCP-${top?.[0].slice(5)}. Ele também já reparou.`)
  say('cups', num(getNote('294.total', 0)) >= 4, `The coffee machine has written down ${num(getNote('294.total', 0))} orders from you. It asked for a holiday.`, `A máquina de café anotou ${num(getNote('294.total', 0))} pedidos seus. Ela pediu férias.`)
  say('914', num(getNote('914.runs', 0)) >= 3, 'Was it you who left all that brass dust at 914? Nilo is sweeping it up and counting.', 'Foi você que deixou aquele pó de latão todo no 914? O Nilo está varrendo e contando.')
  say('099', getNote('999.joy', 0) || getNote('999.cheered', 0), '999 has been waiting at its door. It knows the sound of your steps.', 'O 999 está esperando na porta. Ele conhece o barulho dos seus passos.')
  say('shift', getNote('shift.nights', 0), 'So you did a night shift. Then I do not need to explain about the telephone.', 'Então você já fez um plantão. Aí eu não preciso explicar do telefone.')
  say('dispatch', b['/dispatch'], 'Your voice is familiar. Were you on the emergency line?', 'A sua voz não me é estranha. Era você na linha de emergência?')
  say('fav', m.fav.length >= 5, `They tell me you have ${m.fav.length} files at home. In a folder. You keep them near the bed?`, `Me contaram que você tem ${m.fav.length} fichas em casa. Numa pasta. Fica perto da cama?`)
  say('055', b['/scp/055'], 'I was going to ask you about a door you went through. It has gone.', 'Eu ia perguntar de uma porta em que você entrou. Fugiu.')
  say('late', hour < 5, 'At this hour only two kinds of people walk here. I am the other kind.', 'A esta hora só dois tipos de gente andam aqui. Eu sou o outro tipo.')
  say('yard', badge() >= 12, 'You have more stamps on that badge than I do. Do you want my chair?', 'O seu crachá tem mais carimbo que o meu. Quer a minha cadeira?')
  return out
}
/** Corridors that open later: how many containment rooms the badge needs, and after which door the gate stands. */
export const GATE: Partial<Record<Walked, { need: number; after: number }>> = { far: { need: 3, after: 3 }, keter: { need: 6, after: 2 } }
