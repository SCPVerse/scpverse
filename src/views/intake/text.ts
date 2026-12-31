// Y12. The intake desk by day (/shift/day): what comes in the boxes, what each file asks for, and what happens when something is let in
// wrong. The facts are the ones already checked for src/data/short*.ts; SCP-4749 (Connor MacWarren) and SCP-3925 (ModernMajorGeneral) were
// read whole on 30/12/2026. The desk, the driver and the notes are SCPVerse creations. No box is judged on the spot: the notes come the day after.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'

const t = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Mark = 'dark' | 'cold' | 'quiet' | 'up' | 'cheese' | 'two' | 'level' | 'drop'
/** num, sign: the paper is wrong. seal, inside, mark, place: the box is. */
export type Fault = 'num' | 'sign' | 'seal' | 'inside' | 'mark' | 'place'
export type Act = 'keep' | 'ask' | 'back'
export const right = (f: Fault | null): Act => (!f ? 'keep' : f === 'num' || f === 'sign' ? 'ask' : 'back')

export interface Item { what: Text; file: Text; bad: Text; say?: Text; marks?: Mark[]; box: 'card' | 'wood' | 'steel'; fixed?: true }
export const ITEMS: Record<string, Item> = {
  '005': { box: 'steel', marks: ['level'], what: t('An old key', 'Uma chave antiga'), file: t('It opens locks of any kind. Leaving its room takes the approval of level 4.', 'Abre todo tipo de fechadura. Só sai da sala com aprovação do nível 4.'), bad: t('This morning every door in the corridor was open.', 'Hoje cedo todas as portas do corredor estavam abertas.') },
  '018': { box: 'card', marks: ['drop'], what: t('A red rubber ball', 'Uma bola de borracha vermelha'), file: t('Each bounce goes twice as high as the one before. Do not drop it.', 'Cada quique vai duas vezes mais alto que o anterior. Não deixe cair.'), bad: t('It fell off the shelf. Look up: that hole in the roof is new.', 'Ela caiu da prateleira. Olhe para cima: aquele buraco no teto é novo.'), say: t('They told me to drive slowly over the bumps.', 'Pediram para eu passar devagar nas lombadas.') },
  '063': { box: 'card', what: t('A blue toothbrush', 'Uma escova de dentes azul'), file: t('What the bristles touch stops existing, unless it is alive.', 'O que as cerdas tocam deixa de existir, a não ser que esteja vivo.'), bad: t('It lay on the shelf with the bristles down. The shelf now has a hole in the shape of a toothbrush.', 'Ela ficou na prateleira com as cerdas para baixo. A prateleira agora tem um buraco com o formato de uma escova.') },
  '066': { box: 'wood', what: t('A ball of yarn', 'Um novelo de lã'), file: t('It keeps saying “Eric”. Its box has to be whole.', 'Fica dizendo “Eric”. A caixa dele precisa estar inteira.'), bad: t('All night long somebody in the store room said “Eric”. None of us is called Eric.', 'A noite inteira alguém no depósito disse “Eric”. Nenhum de nós se chama Eric.'), say: t('Is your name Eric? No? Then I do not know who it wants.', 'Você se chama Eric? Não? Então não sei quem ele quer.') },
  '109': { box: 'wood', marks: ['up'], what: t('An army canteen', 'Um cantil do exército'), file: t('It never runs dry. Keep it upright and tightly closed.', 'Nunca seca. Guarde em pé e bem fechado.'), bad: t('It spent the night on its side. The store room has water up to the ankle.', 'Ele passou a noite deitado. O depósito está com água no tornozelo.') },
  '131': { box: 'wood', what: t('Two small creatures, each with one eye and one wheel', 'Duas criaturinhas, cada uma com um olho e uma roda'), file: t('They follow people they like. Do not let them get too attached to you.', 'Seguem as pessoas de quem gostam. Não deixe que se apeguem demais a você.'), bad: t('They followed Teo home. They are fine. Teo wants to keep them.', 'Elas seguiram o Téo até em casa. Estão bem. O Téo quer ficar com elas.'), say: t('Something in there watched me the whole way.', 'Alguma coisa aí dentro me olhou a viagem toda.') },
  '330': { box: 'wood', marks: ['two'], what: t('A bowl of sweets', 'Uma tigela de balas'), file: t('Two sweets each, and no more.', 'Duas balas para cada pessoa, e só.'), bad: t('Somebody took a third sweet. We are not going to talk about it.', 'Alguém pegou a terceira bala. Não vamos falar disso.'), say: t('I had two. The note says two.', 'Peguei duas. O bilhete diz duas.') },
  '348': { box: 'card', what: t('A soup bowl', 'Uma tigela de sopa'), file: t('It fills with soup when you are ill. An ordinary locker is enough.', 'Enche de sopa quando você está doente. Um armário comum basta.'), bad: t('Inês came in with a cold and found it full of soup. There was a message at the bottom. She will not say what it said.', 'A Inês chegou resfriada e a encontrou cheia de sopa. Tinha um recado no fundo. Ela não conta o que dizia.') },
  '426': { box: 'card', what: t('A toaster', 'Uma torradeira'), file: t('I am a toaster. Whoever talks about me says “I”.', 'Eu sou uma torradeira. Quem fala de mim diz “eu”.'), bad: t('I spent the night in the canteen. Bia wrote that sentence, and it is not about her.', 'Passei a noite no refeitório. Foi a Bia que escreveu esta frase, e não é sobre ela.'), say: t('I am a toaster. No, wait. I drive the truck.', 'Eu sou uma torradeira. Não, espere. Eu dirijo o caminhão.') },
  '458': { box: 'card', what: t('A pizza box', 'Uma caixa de pizza'), file: t('Your favourite pizza appears inside. It belongs in the canteen, free for all staff.', 'A sua pizza favorita aparece dentro. O lugar dela é no refeitório, de graça para todos.'), bad: t('Nobody told the canteen. Five people spent the night in the store room, “counting boxes”.', 'Ninguém avisou o refeitório. Cinco pessoas passaram a noite no depósito, “contando caixas”.'), say: t('It smelled of my favourite the whole way. How does it know?', 'Veio cheirando à minha favorita. Como ela sabe?') },
  '500': { box: 'steel', marks: ['cold', 'dark'], what: t('A jar of red pills', 'Um pote de comprimidos vermelhos'), file: t('Keep them cool, dry and away from bright light.', 'Lugar fresco, seco e longe de luz forte.'), bad: t('The jar stood in the sun all afternoon. There were forty-seven pills. Nobody knows how many still work.', 'O pote ficou no sol a tarde toda. Eram quarenta e sete comprimidos. Ninguém sabe quantos ainda funcionam.') },
  '504': { box: 'wood', marks: ['quiet'], what: t('Tomatoes', 'Tomates'), file: t('Tell a bad joke near them and they fly at you. Keep them where no sound gets in.', 'Conte uma piada ruim por perto e eles voam em você. Guarde onde não entre som.'), bad: t('Teo told the one about the penguin. He has a black eye and he smells of salad.', 'O Téo contou aquela do pinguim. Está com um olho roxo e cheirando a salada.'), say: t('They asked me not to be funny on the way. I am never funny.', 'Pediram para eu não ser engraçado no caminho. Eu nunca sou.') },
  '529': { box: 'wood', marks: ['cheese'], what: t('Half a cat, the front half', 'Meia gata, a metade da frente'), file: t('She is doing fine. Do not give her cheese.', 'Ela passa bem. Não dê queijo a ela.'), bad: t('Somebody gave her cheese, and less than she wanted. She has not looked at us since.', 'Alguém deu queijo a ela, e menos do que ela queria. Desde então ela não olha para nós.'), say: t('It purrs. I did not ask.', 'Está ronronando. Eu nem perguntei.') },
  '662': { box: 'steel', what: t('A silver bell', 'Um sininho de prata'), file: t('Ring it and a butler comes. It is safe to hold.', 'Balance, e vem um mordomo. Pode segurar sem medo.'), bad: t('Somebody rang it for fun. The butler has made forty sandwiches and nobody dares to tell him to stop.', 'Alguém tocou de brincadeira. O mordomo já fez quarenta sanduíches e ninguém tem coragem de mandar parar.') },
  '714': { box: 'steel', marks: ['level'], what: t('A green ring', 'Um anel verde'), file: t('It wears you out in minutes. Kept in a locker, for senior staff only.', 'Cansa você em minutos. Fica no armário, só para gente de cargo alto.'), bad: t('Nilo tried it on and fell asleep standing up. Bia took it off him in time.', 'O Nilo experimentou e dormiu em pé. A Bia tirou do dedo dele a tempo.') },
  '860': { box: 'wood', what: t('A blue key in a wooden box', 'Uma chave azul numa caixinha de madeira'), file: t('It opens a path through a misty forest. Keep it in its wooden box.', 'Abre um caminho por uma floresta com neblina. Guarde na caixinha de madeira.'), bad: t('It was hung on the hook with all the other keys. It took Inês until noon to tell which one it was.', 'Ela foi pendurada no gancho com todas as outras chaves. A Inês levou até o meio-dia para saber qual era.') },
  '1025': { box: 'card', what: t('A book about diseases', 'Um livro sobre doenças'), file: t('Whoever reads it is sure of having what is on the page. It stays in a locker with a password.', 'Quem lê tem certeza de estar com o que a página descreve. Fica num armário com senha.'), bad: t('Nilo read two pages. He says it is scurvy. The doctor found nothing.', 'O Nilo leu duas páginas. Diz que é escorbuto. O médico não achou nada.'), say: t('I did not read it. I feel fine. I think.', 'Eu não li. Estou ótimo. Eu acho.') },
  '1499': { box: 'steel', what: t('A gas mask', 'Uma máscara de gás'), file: t('Put it on and you vanish to a land of black towers. Take it off and you are back.', 'Quem põe some para uma terra de torres negras. Quem tira volta.'), bad: t('Bia tried it on and was gone for a minute. She would rather not talk about the towers.', 'A Bia experimentou e sumiu por um minuto. Ela prefere não falar das torres.') },
  // these cannot be in a box
  '087': { box: 'wood', fixed: true, what: t('A stairwell', 'Uma escadaria'), file: t('It is behind a steel door, and it goes down without end. Nobody may go in.', 'Fica atrás de uma porta de aço e desce sem fim. Ninguém pode entrar.'), bad: t('There was one step in the box. The rest of the stairs are still where they always were.', 'Tinha um degrau na caixa. O resto da escada continua onde sempre esteve.'), say: t('Stairs, they said. It weighs nothing.', 'É uma escada, disseram. Não pesa nada.') },
  '184': { box: 'steel', fixed: true, what: t('A small piece of metal', 'Um pedacinho de metal'), file: t('It never goes inside a building: the inside of the building grows.', 'Nunca entra em um prédio: o prédio cresce por dentro.'), bad: t('The corridor is eleven metres longer than yesterday. The coffee gets cold on the way.', 'O corredor está onze metros mais comprido que ontem. O café esfria no caminho.') },
  '3008': { box: 'card', fixed: true, what: t('A furniture shop', 'Uma loja de móveis'), file: t('A shop with no fixed exit. Its entrance is watched day and night.', 'Uma loja sem saída fixa. A entrada é vigiada dia e noite.'), bad: t('The box had a wardrobe to put together, with six screws too many. The shop is still where it was.', 'A caixa tinha um guarda-roupa para montar, com seis parafusos sobrando. A loja continua onde estava.'), say: t('Very flat, for a shop.', 'Muito fininha, para uma loja.') },
  '4749': { box: 'card', fixed: true, what: t('A paper towel dispenser', 'Um porta-toalhas de papel'), file: t('It is in a hotel toilet in Las Vegas. Where the door was, there is now a wall of concrete.', 'Está no banheiro de um hotel em Las Vegas. No lugar da porta, agora há uma parede de concreto.'), bad: t('It was an ordinary dispenser. The real one is behind its wall in Las Vegas. Somebody wanted to see what we let in.', 'Era um porta-toalhas comum. O de verdade está atrás da parede, em Las Vegas. Alguém queria ver o que a gente deixa entrar.'), say: t('It comes from Las Vegas. It is dripping a little.', 'Veio de Las Vegas. Está pingando um pouco.') },
}
export const MARK: Record<Mark, Text> = { dark: t('KEEP DARK', 'NO ESCURO'), cold: t('KEEP COOL', 'NO FRESCO'), quiet: t('NO JOKES', 'SEM PIADAS'), up: t('THIS WAY UP', 'ESTE LADO P/ CIMA'), cheese: t('NO CHEESE', 'SEM QUEIJO'), two: t('TWO EACH', 'DUAS POR PESSOA'), level: t('LEVEL 4', 'NÍVEL 4'), drop: t('DO NOT DROP', 'NÃO DERRUBE') }

/** One box of a day. `other`: for num, the number on the paper; for inside, what is really in the box. */
export interface Job { n: string; f: Fault | null; other?: string }
/** The first four days teach one thing each. After them the days are drawn (index.ts). */
export const DAYS: Job[][] = [
  [{ n: '426', f: null }, { n: '500', f: 'num', other: '005' }, { n: '063', f: 'seal' }, { n: '458', f: null }, { n: '714', f: 'sign' }],
  [{ n: '529', f: null }, { n: '1025', f: 'inside', other: '504' }, { n: '066', f: 'seal' }, { n: '348', f: null }, { n: '018', f: 'num', other: '081' }],
  [{ n: '504', f: null }, { n: '500', f: 'mark' }, { n: '109', f: null }, { n: '860', f: 'inside', other: '005' }, { n: '662', f: 'sign' }],
  [{ n: '131', f: null }, { n: '3008', f: 'place' }, { n: '330', f: 'mark' }, { n: '1499', f: null }, { n: '4749', f: 'place' }],
]
export type Rule = 'num' | 'seal' | 'sign' | 'inside' | 'mark' | 'place'
/** Which rule comes in on which day, counting from 0. */
export const RULES: { k: Rule; from: number; say: Text; name: Text }[] = [
  { k: 'num', from: 0, name: t('Number', 'Número'), say: t('The paper has the number of the box.', 'O papel tem o número da caixa.') },
  { k: 'sign', from: 0, name: t('Signature', 'Assinatura'), say: t('Somebody signed the paper.', 'Alguém assinou o papel.') },
  { k: 'seal', from: 0, name: t('Tape', 'Fita'), say: t('The red tape is whole.', 'A fita vermelha está inteira.') },
  { k: 'inside', from: 1, name: t('Window', 'Janelinha'), say: t('Behind the window is what the paper says.', 'Atrás da janelinha está o que o papel diz.') },
  { k: 'mark', from: 2, name: t('Marks', 'Marcas'), say: t('What the file asks for is marked on the box.', 'O que a ficha pede está marcado na caixa.') },
  { k: 'place', from: 3, name: t('Can it travel?', 'Dá para trazer?'), say: t('It can be in a box at all. Some things never leave where they are.', 'Dá para pôr numa caixa. Certas coisas nunca saem do lugar.') },
]
export const T = {
  en: {
    h: 'The intake desk', day: 'Day {n}', made: 'The desk, the driver and the notes are an SCPVerse creation. What each box holds, and how to keep it, comes from the files. SCP-3925 is by ModernMajorGeneral and SCP-4749 by Connor MacWarren, from the SCP Wiki, CC BY-SA 3.0.',
    note: 'Left on the desk', first: 'You have the desk from nine to five. Five boxes come today. Look at the box, look at the paper, and choose. If you are not sure of something, touch it.', by: ['Bia', 'Teo', 'Inês', 'Nilo'],
    calm: 'Yesterday went well. Every box is where it should be, and there is coffee.', begin: 'Open the door', rule: 'Look at five things', rules: 'What to check', fresh: 'New today',
    paper: 'Transfer sheet', num: 'Number', what: 'Inside', file: 'The file says', sign: 'Signed',
    keep: 'Keep it', ask: 'Ask for another paper', back: 'Send it back', how: 'All good: keep it. The paper is wrong: ask for another. The box is wrong: send it back.',
    driver: 'The driver', ways: ['Good morning. This one is for you.', 'Here is another one.', 'One more. Careful, please.', 'This one took me two hours.', 'The last one today.'], tape: 'The tape? It was like that when I got it.',
    same: 'The driver looks through the folder. It is the only paper there is, and there is nothing wrong with it.', fresh2: 'You are right, that was the wrong sheet. Here is the good one.', signed: 'Nobody signed it. Give me a minute… There, now it is signed.',
    kept: 'It goes on the shelf.', gone: 'It goes back on the truck.', soon: ['Nilo looks at the shelf. “Did that box just move?”', 'Nilo looks at the shelf. “Is it supposed to do that?”'],
    f: { num: 'Box: SCP-{a}. Paper: SCP-{b}.', signY: 'There is a signature at the bottom of the paper.', signN: 'The line for the signature is empty.', sealY: 'The tape goes over the lid in one piece.', sealN: 'The tape is cut across the lid.', inside: 'Behind the window: {a}. The paper says: {b}.', mark: 'On the box: {a}. The file says: {b}', none: 'no marks', place: 'The file says: {b}' },
    win: 'Slide the window open', winx: 'Slide the window shut',
    end: 'Five o’clock', row: { keep: 'kept', back: 'sent back', ask: 'kept, with a new paper' }, wait: 'If something was let in wrong, tomorrow’s note will say so.', next: 'Go to the next day', night: 'Stay for the night shift', all: 'Back to the Site',
    form: 'There is one more paper on the desk', fsay: 'Nobody brought it. It has your desk number on it, and thirty days to be handed in.', fback: 'The form is back on the desk, and it is longer. Something in it was not right. It asks about the day, so keep your eyes open.', ftitle: 'Please complete all fields', fend: 'Thank you for your assistance. Property of Central Records, {y}', fgo: 'Put it in the mail tray', fleave: 'Leave it there',
    fok: 'The tray is empty. Nobody opened it. The form had every answer right, and it will not come back.', fno: 'The tray is empty. Nobody opened it.', fleft: 'You switch off the lamp. The form is still on the desk.',
    fwhat: 'That was SCP-3925. About two hundred people a month find one at home. Three in four get rid of it on the first or second try. For the others it comes back longer, until it has thousands of pages.', fread: 'Read about SCP-3925', privacy: 'It only asks about your day at this desk. Your answers are not kept.', again: 'This shift is kept in this browser only.',
    q: { kept: 'How many boxes are on the shelf?', third: 'What did the paper of box {n} say was inside?', cap: 'What colour is the driver’s cap?', time: 'What time did box {n} arrive?', first: 'Which number came first?', ask: 'How many times did you ask for another paper?' }, caps: ['Red', 'Green', 'Blue', 'Yellow'],
  },
  'pt-BR': {
    h: 'Balcão de entrada', day: 'Dia {n}', made: 'O balcão, o motorista e os bilhetes são criação do SCPVerse. O que há em cada caixa, e como guardar, vem das fichas. O SCP-3925 é de ModernMajorGeneral e o SCP-4749 é de Connor MacWarren, da SCP Wiki, CC BY-SA 3.0.',
    note: 'Deixado em cima da mesa', first: 'O balcão é seu das nove às cinco. Hoje chegam cinco caixas. Olhe a caixa, olhe o papel e escolha. Se tiver dúvida de alguma coisa, toque nela.', by: ['Bia', 'Téo', 'Inês', 'Nilo'],
    calm: 'Ontem deu tudo certo. Cada caixa está onde deveria, e tem café.', begin: 'Abrir a porta', rule: 'Olhe cinco coisas', rules: 'O que conferir', fresh: 'Novo hoje',
    paper: 'Folha de transferência', num: 'Número', what: 'Dentro', file: 'A ficha diz', sign: 'Assinado',
    keep: 'Guardar', ask: 'Pedir outro papel', back: 'Devolver', how: 'Tudo certo: guarde. O papel está errado: peça outro. A caixa está errada: devolva.',
    driver: 'O motorista', ways: ['Bom dia. Esta é para você.', 'Mais uma aqui.', 'Outra. Com cuidado, por favor.', 'Esta me custou duas horas.', 'A última de hoje.'], tape: 'A fita? Já estava assim quando eu peguei.',
    same: 'O motorista procura na pasta. É o único papel que existe, e não tem nada de errado com ele.', fresh2: 'Tem razão, essa folha era de outra. Aqui está a certa.', signed: 'Ninguém assinou. Um minuto… Pronto, agora está assinada.',
    kept: 'Ela vai para a prateleira.', gone: 'Ela volta para o caminhão.', soon: ['O Nilo olha para a prateleira. “Aquela caixa se mexeu?”', 'O Nilo olha para a prateleira. “Ela devia fazer isso?”'],
    f: { num: 'Caixa: SCP-{a}. Papel: SCP-{b}.', signY: 'Há uma assinatura no pé do papel.', signN: 'A linha da assinatura está vazia.', sealY: 'A fita passa por cima da tampa em um pedaço só.', sealN: 'A fita está cortada bem na tampa.', inside: 'Atrás da janelinha: {a}. O papel diz: {b}.', mark: 'Na caixa: {a}. A ficha diz: {b}', none: 'nenhuma marca', place: 'A ficha diz: {b}' },
    win: 'Abrir a janelinha', winx: 'Fechar a janelinha',
    end: 'Cinco da tarde', row: { keep: 'guardada', back: 'devolvida', ask: 'guardada, com papel novo' }, wait: 'Se alguma coisa entrou errada, o bilhete de amanhã conta.', next: 'Ir para o dia seguinte', night: 'Ficar para o plantão da noite', all: 'Voltar ao Sítio',
    form: 'Tem mais um papel na mesa', fsay: 'Ninguém trouxe. Ele tem o número do seu balcão e trinta dias para ser entregue.', fback: 'O formulário voltou para a mesa, e está mais comprido. Alguma coisa nele não estava certa. Ele pergunta sobre o dia, então fique de olho.', ftitle: 'Preencha todos os campos', fend: 'Obrigado pela colaboração. Propriedade dos Registros Centrais, {y}', fgo: 'Pôr na bandeja do correio', fleave: 'Deixar ali',
    fok: 'A bandeja está vazia. Ninguém a abriu. O formulário estava todo certo e não volta mais.', fno: 'A bandeja está vazia. Ninguém a abriu.', fleft: 'Você apaga o abajur. O formulário continua na mesa.',
    fwhat: 'Esse era o SCP-3925. Umas duzentas pessoas por mês encontram um em casa. Três em cada quatro se livram dele na primeira ou na segunda tentativa. Para as outras ele volta maior, até ter milhares de páginas.', fread: 'Ler sobre o SCP-3925', privacy: 'Ele só pergunta sobre o seu dia neste balcão. Suas respostas não ficam guardadas.', again: 'Este turno fica guardado só neste navegador.',
    q: { kept: 'Quantas caixas estão na prateleira?', third: 'O que o papel da caixa {n} dizia que havia dentro?', cap: 'Qual é a cor do boné do motorista?', time: 'A que horas chegou a caixa {n}?', first: 'Qual número chegou primeiro?', ask: 'Quantas vezes você pediu outro papel?' }, caps: ['Vermelho', 'Verde', 'Azul', 'Amarelo'],
  },
}
/** What the note says about yesterday. {n}: the SCP. {o}: the other number. {b}: what came of it. */
const WHY: Record<'keep' | 'back', Partial<Record<Fault | 'ok', Text>>> = {
  keep: {
    num: t('The box was SCP-{n} and the paper said SCP-{o}. We put it in the room of the other one, and spent the night looking for it.', 'A caixa era o SCP-{n} e o papel dizia SCP-{o}. Pusemos na sala do outro e passamos a noite procurando.'),
    sign: t('Nobody had signed for SCP-{n}, so nobody was looking after it. {b}', 'Ninguém tinha assinado o SCP-{n}, então ninguém estava cuidando dele. {b}'),
    seal: t('The tape on the box of SCP-{n} was cut. {b}', 'A fita da caixa do SCP-{n} estava cortada. {b}'),
    inside: t('The box said SCP-{n}, but SCP-{o} was inside. {b}', 'A caixa dizia SCP-{n}, mas dentro estava o SCP-{o}. {b}'),
    mark: t('The box of SCP-{n} was missing a mark, so nobody knew. {b}', 'Faltava uma marca na caixa do SCP-{n}, e ninguém soube. {b}'),
    place: t('SCP-{n} cannot be in a box. {b}', 'O SCP-{n} não cabe em caixa nenhuma. {b}'),
  },
  back: {
    ok: t('There was nothing wrong with SCP-{n}. It went all the way round the city and it is on the truck again.', 'Não havia nada de errado com o SCP-{n}. Ele deu a volta na cidade e está no caminhão de novo.'),
    num: t('Only the paper of SCP-{n} was wrong. A new sheet would have done. The driver made the whole trip twice.', 'Só o papel do SCP-{n} estava errado. Uma folha nova resolvia. O motorista fez a viagem inteira duas vezes.'),
    sign: t('SCP-{n} was only missing a signature. The driver had a pen in his pocket the whole time.', 'No SCP-{n} só faltava a assinatura. O motorista estava com a caneta no bolso o tempo todo.'),
  },
}
export interface Slip { n: string; f: Fault | null; o?: string; a: 'keep' | 'back' }
export const tell = (s: Slip, l: Lang): string => {
  const w = WHY[s.a][s.f ?? 'ok']
  const from = s.f === 'inside' && s.o ? s.o : s.n
  return w ? w[l].replace('{n}', s.n).replace('{o}', s.o ?? '').replace('{b}', ITEMS[from]?.bad[l] ?? '') : ''
}
