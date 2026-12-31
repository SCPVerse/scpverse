// SCP-1295: everything that is said at the table and in the ear, and every word on the page. Nobody here says what the
// four are, and neither does the page: the conversation is ours, built on the one recorded in the addendum
// (sixty years of the same question, the pie, the coffee, the bomb, the elephants, the day they will ride on).
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Man = 'w' | 'f' | 'p' | 'd'
export type Who = Man | 'c'
export const NAME: Record<Man, string> = { w: 'Warren', f: 'Frederick', p: 'Pat', d: 'Dwight' }

/** Voice: who speaks. The key in the recordings is 1295.<key>. */
export const CAST: Record<Who, string> = {
  w: 'Warren: man, about 75, broad, gravel voice, short temper, finishes whatever he starts',
  f: 'Frederick: man, about 75, very thin, hopeful, always looking at somebody else’s plate',
  p: 'Pat: man, about 75, neat and precise, soft-spoken, proud of a trade nobody thanks him for',
  d: 'Dwight: man, about 75, tall, tired and kind, never in a hurry, loves the coffee',
  c: 'chief of the outpost: woman, about 45, whispering into an earpiece, dry, good under pressure',
}

export const SAY: Record<string, [Who, Text, string]> = {
  // ---- nine o'clock
  'in.1': ['w', x('Same table.', 'A mesma mesa.'), 'gruff, stating a fact'],
  'in.2': ['d', x('Coffee, please. No hurry. We aren’t going anywhere.', 'Café, por favor. Sem pressa, a gente não vai a lugar nenhum.'), 'kind, settling into the chair'],
  'in.again': ['d', x('You again. Good. You pour it well.', 'Você de novo. Que bom. Você serve direito.'), 'pleased, settling into the chair'],
  // ---- one cup each
  'cup.w1': ['w', x('That’s strong. Good. I’ve had worse, out on campaign.', 'Forte. Gostei. Já tomei coisa pior em campanha.'), 'after a sip, approving'],
  'cup.w2': ['p', x('You were the reason it was worse, Warren.', 'Era pior por sua causa, Warren.'), 'dry'],
  'cup.f1': ['f', x('Rain on the fields all week. They’ll have more wheat than they can store.', 'Choveu a semana toda nas lavouras. Vai sobrar trigo.'), 'gloomy, as if it were bad news'],
  'cup.f2': ['d', x('My condolences, Frederick.', 'Meus pêsames, Frederick.'), 'sincere'],
  'cup.p1': ['p', x('Hear that fellow sneeze? Down in the chest, with a whistle. You don’t get many like that now.', 'Ouviu o espirro daquele moço? Vem do peito, com chiado. Hoje em dia é raro.'), 'like a man who hears good music'],
  'cup.p2': ['w', x('Let the man have his eggs, Pat.', 'Deixa o rapaz comer os ovos dele, Pat.'), 'tired of it'],
  'cup.d1': ['d', x('This, right here. Without this coffee I’d have left you three years ago.', 'Isto aqui. Se não fosse este café, eu já tinha largado vocês três.'), 'eyes closed over the cup'],
  'cup.d2': ['f', x('He’s been saying that for sixty years.', 'Faz sessenta anos que ele diz isso.'), 'to the waiter, confiding'],
  'spill.w': ['w', x('I’ve crossed rivers smaller than that saucer.', 'Já atravessei rio menor que esse pires.'), 'looking at the spilt coffee'],
  'spill.f': ['f', x('Leave it. I’ll have what’s in the saucer.', 'Deixa. Eu bebo o do pires também.'), 'quick, protective of the saucer'],
  'spill.p': ['p', x('I have napkins. I always have napkins.', 'Eu tenho guardanapo. Eu sempre tenho guardanapo.'), 'already unfolding one'],
  'spill.d': ['d', x('Easy. Nobody ever got away from me by rushing.', 'Calma. Ninguém nunca escapou de mim por ter pressa.'), 'gentle, amused'],
  // ---- the pie
  'pie.ask': ['w', x('And a slice of that cherry pie, when you can.', 'E um pedaço daquela torta de cereja, quando der.'), 'almost polite'],
  'pie.w1': ['f', x('Any chance you’ll leave a bit, Warren?', 'Será que hoje sobra um pedacinho, Warren?'), 'as if asking for the first time'],
  'pie.w2': ['w', x('I finish what I start. Ask me again tomorrow.', 'Eu termino tudo o que começo. Pergunta de novo amanhã.'), 'mouth half full'],
  'pie.w3': ['f', x('I will.', 'Vou perguntar.'), 'cheerful'],
  'pie.f1': ['f', x('For me? Oh, that’s gone already.', 'Para mim? Opa. Já foi.'), 'it vanished in one bite'],
  'pie.f2': ['w', x('That was mine.', 'Aquela era minha.'), 'low, dangerous'],
  'pie.p': ['p', x('No, thank you. It’s his. And you don’t want to be the one who kept it from him.', 'Não, obrigado. É dele. E é melhor não deixar o Warren esperando.'), 'handing it back'],
  'pie.d': ['d', x('Only the coffee for me. The pie is Warren’s.', 'Para mim, só o café. A torta é do Warren.'), 'kind'],
  // ---- Pat goes out
  'pat.1': ['p', x('Excuse me, gentlemen. I’m going to wash my hands.', 'Com licença, senhores. Vou lavar as mãos.'), 'getting up'],
  'pat.2': ['p', x('Everybody does it now. It’s been terrible for business.', 'Agora todo mundo lava. Foi péssimo para o meu negócio.'), 'sighing on the way out'],
  'pat.c1': ['c', x('Nobody has sneezed for a minute. I don’t like it. Count the table.', 'Faz um minuto que ninguém espirra. Não gostei. Conte quantos tem na mesa.'), 'whispering, uneasy'],
  'pat.c2': ['c', x('It starts right away with that one. Fifty metres around him, and growing. He must be outside.', 'Com esse começa na hora. Cinquenta metros em volta dele, e crescendo. Ele deve estar lá fora.'), 'whispering, faster'],
  'pat.c3': ['c', x('It’s the latch on the door. Lift it. And smile.', 'É o trinco da porta. Levante. E sorria.'), 'whispering, clear'],
  'pat.3': ['p', x('That door never liked me.', 'Essa porta nunca foi com a minha cara.'), 'coming back in, not offended'],
  'pat.4': ['p', x('Ah. Bless you!', 'Ah. Saúde!'), 'delighted, after a loud sneeze'],
  'pat.c4': ['c', x('All right. He didn’t notice a thing. Breathe.', 'Pronto. Ele não percebeu nada. Respire.'), 'relieved'],
  // ---- Frederick goes out
  'fred.1': ['f', x('I’m going to see if it’s clearing up.', 'Vou ver se o tempo abriu.'), 'getting up, hopeful'],
  'fred.2': ['w', x('What are you hoping for this time?', 'Está torcendo para quê desta vez?'), 'without looking up'],
  'fred.3': ['f', x('Sun. Two or three years of it.', 'Sol. Uns dois ou três anos seguidos.'), 'dreamy, on the way out'],
  'fred.4': ['w', x('What do you read in there all day, Dwight?', 'O que você tanto lê nesse jornal, Dwight?'), 'bored'],
  'fred.5': ['d', x('The back page. I like to see who turned up.', 'A última página. Gosto de ver quem apareceu.'), 'turning the page, serene'],
  'fred.c1': ['c', x('My man at the counter is putting salt on the menu. Who’s missing?', 'Meu agente no balcão está pondo sal no cardápio. Quem está faltando?'), 'whispering, not joking'],
  'fred.c2': ['c', x('That one takes over two hours to begin. When it does, it covers half a kilometre.', 'Esse demora mais de duas horas para começar. Quando começa, já pega meio quilômetro.'), 'whispering'],
  'fred.c3': ['c', x('The delivery is blocking the door. Get those crates out of the way.', 'A entrega ficou na frente da porta. Tire as caixas dali.'), 'whispering, urgent'],
  'fred.6': ['f', x('Still raining. What a pity. Did I miss lunch?', 'Continua chovendo. Uma pena. Perdi o almoço?'), 'coming back, wet'],
  'fred.7': ['w', x('You did.', 'Perdeu.'), 'flat'],
  'fred.8': ['f', x('And that bit there on your plate?', 'E esse restinho aí no seu prato?'), 'hopeful again'],
  'fred.9': ['w', x('No.', 'Não.'), 'flat'],
  // ---- the second pot
  'more.ask': ['d', x('Is there a drop left for me?', 'Ainda tem um gole para mim?'), 'lifting the empty cup'],
  'more.1': ['d', x('We’re only stuck here because of you, you know, Warren.', 'A gente só está parado aqui por sua causa, Warren.'), 'without anger, an old story'],
  'more.2': ['w', x('A cloud that size goes up! Anybody would have thought it was time.', 'Subiu uma nuvem daquele tamanho! Qualquer um ia achar que era a hora.'), 'defending himself, an old story'],
  'more.3': ['p', x('It was one bomb.', 'Era só uma bomba.'), 'precise'],
  'more.4': ['w', x('Now it’s all buttons and little aeroplanes. In my day there were elephants.', 'Hoje é tudo botão e aviãozinho. No meu tempo tinha elefante.'), 'nostalgic'],
  'more.5': ['f', x('They were good elephants.', 'Eram bons elefantes.'), 'nostalgic'],
  // ---- Warren and Dwight go out
  'both.1': ['w', x('Say that again outside, Dwight.', 'Repete isso lá fora, Dwight.'), 'getting up, more out of habit than anger'],
  'both.2': ['d', x('With you? You know who has the last word.', 'Com você? Você sabe quem fica com a última palavra.'), 'folding the paper, patient'],
  'both.3': ['w', x('Nobody touches the pie.', 'Ninguém encosta na torta.'), 'to Frederick'],
  'both.c1': ['c', x('Is something burning? Why is nobody getting up?', 'Tem alguma coisa queimando? Por que ninguém se levanta?'), 'whispering, confused'],
  'both.c2': ['c', x('The cars are stopping on the road. All of them. I’ve locked my door. Just to be safe.', 'Os carros estão parando na estrada. Todos. Eu tranquei a minha porta. Só por garantia.'), 'whispering, suddenly frightened of everything'],
  'both.c3': ['c', x('My two at the counter are out cold. That’s both men at once. The awning came down on them. There’s a crank by the door, and I’m not going near it.', 'Meus dois do balcão apagaram. São os dois de uma vez. O toldo caiu em cima deles. Tem uma manivela do lado da porta, e eu não chego perto dela.'), 'whispering, frightened, forcing herself to be useful'],
  'both.4': ['w', x('Who was the genius who hung that thing?', 'Quem foi o gênio que pendurou aquilo?'), 'soaked, furious'],
  'both.5': ['d', x('It was quite peaceful under there.', 'Estava uma paz ali embaixo.'), 'soaked, content'],
  'both.6': ['w', x('Frederick. I counted the cherries.', 'Frederick. Eu contei as cerejas.'), 'slow, threatening'],
  'both.c4': ['c', x('They’re waking up. The road is moving. I’m going to unlock my door now.', 'Eles estão acordando. A estrada andou. Vou destrancar a minha porta.'), 'embarrassed, back to herself'],
  // ---- before six
  'eve.1': ['d', x('It won’t be long now. I can feel it.', 'Falta pouco. Eu sinto.'), 'looking at the road, calm'],
  'eve.2': ['w', x('You felt it when this coffee was a nickel.', 'Você já sentia isso quando este café custava um tostão.'), 'fond, hiding it'],
  'eve.3': ['p', x('There’s no rush. I like the place.', 'Sem pressa. Eu gosto do lugar.'), 'warm'],
  'eve.4': ['f', x('And one of these days there’ll be pie left over.', 'E um dia desses ainda vai sobrar torta.'), 'full of faith'],
  'eve.5': ['w', x('Until then. Tomorrow at nine?', 'Até lá, então. Amanhã às nove?'), 'getting up'],
  'eve.6': ['d', x('While there’s coffee.', 'Enquanto tiver café.'), 'getting up last'],
  'eve.c': ['c', x('Our car followed them as far as the bend. After the bend there was nobody. Same as every day.', 'Nosso carro foi atrás deles até a curva. Depois da curva não tinha ninguém. Como todo dia.'), 'tired, off duty'],
  // ---- the ear, when the table waits
  'ear.pot': ['c', x('The pot is right there. Hold it over a cup and let go at the red line.', 'O bule está aí na sua frente. Segure em cima da xícara e solte na linha vermelha.'), 'whispering, patient, first day at work'],
  'ear.low': ['c', x('A little more. Up to the line.', 'Mais um pouco. Até a linha.'), 'whispering'],
  'ear.pie': ['c', x('It’s under the glass dome. Take it over to him.', 'Está na redoma de vidro. Leve até ele.'), 'whispering'],
  'ear.more': ['c', x('That one stays for the coffee. Don’t let him run out.', 'Aquele ali fica por causa do café. Não deixe faltar.'), 'whispering'],
  // ---- when somebody is only looked at
  'poke.w': ['w', x('What? I’m in the middle of something.', 'Que foi? Estou no meio de uma coisa.'), 'moving sugar cubes about like troops'],
  'poke.f': ['f', x('Is anybody using that sugar?', 'Esse açúcar é de alguém?'), 'innocent'],
  'poke.p': ['p', x('Did you wash your hands? You shouldn’t have.', 'Lavou as mãos? Não precisava.'), 'polite, a little sad'],
  'poke.d': ['d', x('Take your time. I can wait.', 'Fique à vontade. Eu espero.'), 'kind, and it is true'],
}

export const T = {
  h1: x('SCP-1295, Meg’s Good Eatin’', 'SCP-1295, Meg’s Good Eatin’'),
  sign: x('Food · Coffee', 'Comida · Café'),
  lead: x('Four old men come in at nine, take the same table and stay until six. Pour the coffee. Don’t let anything get in their way.', 'Quatro senhores chegam às nove, sentam na mesma mesa e ficam até as seis. Sirva o café. Não deixe nada atrapalhar.'),
  now: x('It’s {h}. They’re at the table already.', 'São {h}. Eles já estão na mesa.'),
  early: x('It’s {h}. They come at nine.', 'São {h}. Eles chegam às nove.'),
  late: x('It’s {h}. They left at six.', 'São {h}. Eles foram embora às seis.'),
  go: x('Light the sign', 'Acender o letreiro'),
  last: x('Remember yesterday’s shift', 'Lembrar do turno de ontem'),
  region: x('The diner, seen from behind the counter', 'A lanchonete, vista de trás do balcão'),
  ear: x('In your ear', 'No seu ouvido'),
  cup: x('{n}’s cup, empty. Hold to pour, or press once to fill it to the line.', 'Xícara de {n}, vazia. Segure para servir, ou aperte uma vez para encher até a linha.'),
  cupOk: x('{n}’s cup, full', 'Xícara de {n}, cheia'),
  pot: x('Coffee pot', 'Bule de café'),
  pie: x('Cherry pie, under a glass dome. Press to take Warren a slice.', 'Torta de cereja, na redoma. Aperte para levar um pedaço ao Warren.'),
  radio: x('Radio on the counter', 'Rádio do balcão'),
  latch: x('Latch on the door', 'Trinco da porta'),
  crate: x('Crate in front of the door', 'Caixa na frente da porta'),
  crank: x('Awning crank. Hold to turn.', 'Manivela do toldo. Segure para girar.'),
  coin: x('Coin left where {n} sat', 'Moeda no lugar de {n}'),
  check: x('Table four', 'Mesa quatro'),
  four: x('4 coffees', '4 cafés'), one: x('1 cherry pie', '1 torta de cereja'), two: x('2 cherry pies (Frederick says it was a mistake)', '2 tortas de cereja (Frederick diz que foi engano)'),
  looked: x('1 cherry pie, only looked at: no charge', '1 torta de cereja, só olhada: cortesia'),
  spilt: x('{n} in the saucer', '{n} no pires'),
  quick: x('Nobody outside noticed anything. That’s what a good day looks like.', 'Lá fora ninguém percebeu nada. É assim que é um dia bom.'),
  slow: x('The petrol station rang, half a kilometre away. For a while nobody there could tell what was on the menu and what was the menu. It has passed.', 'Ligaram do posto de gasolina, a meio quilômetro. Por um tempo ninguém lá sabia o que era do cardápio e o que era o cardápio. Já passou.'),
  take: x('They left four coins. Pick one up.', 'Eles deixaram quatro moedas. Pegue uma.'),
  again: x('Tomorrow at nine', 'Amanhã às nove'),
}
export const COIN: Record<Man, Text> = {
  w: x('An elephant with a tower on its back. Worn smooth by a great many hands.', 'Um elefante com uma torre nas costas. Gasta de tanto passar de mão em mão.'),
  f: x('An ear of wheat. Somebody has scratched the grains off, one by one.', 'Uma espiga de trigo. Alguém raspou os grãos, um por um.'),
  p: x('It smells of vinegar. There was a time when people washed money like that before they would touch it.', 'Cheira a vinagre. Houve um tempo em que lavavam o dinheiro assim antes de encostar nele.'),
  d: x('Small, thin, silver. The kind once placed under a tongue, to pay for the crossing.', 'Pequena, fina, de prata. Dessas que se punham embaixo da língua, para pagar a travessia.'),
}
/** What changed in the room, for those who listen instead of looking. Never why. */
export const SEE: Record<string, Text> = {
  out3: x('Pat has gone out. The latch falls behind him.', 'Pat saiu. O trinco caiu atrás dele.'),
  fx3: x('The driver at the counter stops in the middle of a sneeze, breathes in through a clear nose and lays a hand on his stomach. The woman beside him does the same.', 'O motorista do balcão para no meio de um espirro, respira pelo nariz limpo e põe a mão na barriga. A mulher ao lado faz o mesmo.'),
  out2: x('Frederick has gone out. A delivery is pushed in and left against the door.', 'Frederick saiu. Uma entrega foi empurrada para dentro e ficou encostada na porta.'),
  fx2: x('The clock says ten to three. The driver salts the menu and picks up his knife and fork. The woman is looking at her pencil and tucking in a napkin.', 'O relógio marca dez para as três. O motorista põe sal no cardápio e pega o garfo e a faca. A mulher olha para o lápis e prende um guardanapo na gola.'),
  out1: x('Warren and Dwight have gone out. The awning comes down over the doorway.', 'Warren e Dwight saíram. O toldo desabou na frente da porta.'),
  fx1: x('The two at the counter lean on their hands. The toast is smoking and neither of them moves.', 'Os dois do balcão apoiam o rosto na mão. A torrada solta fumaça e nenhum dos dois se mexe.'),
  fx4: x('On the road below, every car pulls over and puts its hazard lights on.', 'Na estrada lá embaixo, todos os carros encostam e ligam o pisca-alerta.'),
  fx14: x('The two at the counter put their heads down on their arms and sleep.', 'Os dois do balcão deitam a cabeça nos braços e dormem.'),
  fx0: x('At the counter, everything is as it was.', 'No balcão, tudo voltou a ser como era.'),
  gone: x('The table is empty. There are four coins on it.', 'A mesa ficou vazia. Há quatro moedas nela.'),
}
