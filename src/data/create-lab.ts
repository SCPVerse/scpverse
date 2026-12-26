// P28: everything the laboratory says. Our own templates and rules; the visitor's words go in between, untouched.
// The advice comes from the wiki's guide on writing (how-to-write-an-scp), told in our words.
export type P = [en: string, pt: string]

// ------------------------------------------------------------------ what a thing can be made of
export interface Mat { id: string; name: P; of: P; base: string; line: string }
const mat = (id: string, name: P, of: P, base: string, line: string): Mat => ({ id, name, of, base, line })
export const MATS: Mat[] = [
  mat('wood', ['Wood', 'Madeira'], ['wood', 'madeira'], '#b07843', '#7f5128'),
  mat('metal', ['Metal', 'Metal'], ['metal', 'metal'], '#a3b0b8', '#6d7a83'),
  mat('glass', ['Glass', 'Vidro'], ['glass', 'vidro'], '#bfe3ea', '#f4ffff'),
  mat('bone', ['Bone', 'Osso'], ['bone', 'osso'], '#efe3c4', '#b9a679'),
  mat('fur', ['Fur', 'Pelo'], ['fur', 'pelo'], '#8a6244', '#5c3d27'),
  mat('paper', ['Paper', 'Papel'], ['paper', 'papel'], '#f8f1de', '#9fb3d1'),
  mat('stone', ['Stone', 'Pedra'], ['stone', 'pedra'], '#8f8c86', '#65625d'),
  mat('skin', ['Skin', 'Pele'], ['skin', 'pele'], '#dd9c88', '#b06a5b'),
  mat('water', ['Water', 'Água'], ['water that keeps its shape', 'água que não escorre'], '#4fa8cc', '#cdeefa'),
  mat('cloth', ['Cloth', 'Pano'], ['cloth', 'pano'], '#c2473b', '#f3d9b5'),
  mat('night', ['Night sky', 'Céu da noite'], ['something that looks like the night sky', 'algo que parece o céu da noite'], '#1d1b3d', '#f4e9b8'),
]
/** Shapes, in a box from -50 to 50. `one` and `more` are only for parts that the file counts. */
export interface Shape { id: string; name: P; d: string; extra?: string; one?: P; more?: P; own?: boolean }
const sh = (id: string, name: P, d: string, extra = '', one?: P, more?: P, own = false): Shape => ({ id, name, d, extra, one, more, own })
export const SHAPES: Shape[] = [
  sh('box', ['Box', 'Caixa'], 'M-44-40H44V44H-44Z', 'M-44-22H44'),
  sh('ball', ['Ball', 'Bola'], 'M-46 0A46 46 0 1 0 46 0A46 46 0 1 0-46 0Z'),
  sh('egg', ['Egg', 'Ovo'], 'M0-50C30-50 42-6 42 12C42 36 24 50 0 50C-24 50-42 36-42 12C-42-6-30-50 0-50Z'),
  sh('cone', ['Cone', 'Cone'], 'M0-50L42 46Q0 60-42 46Z'),
  sh('tube', ['Cylinder', 'Cilindro'], 'M-30-40Q0-54 30-40V40Q0 54-30 40Z', 'M-30-40Q0-26 30-40'),
  sh('blob', ['Blob', 'Gosma'], 'M-46 44Q-54-4-26-14Q-24-48 4-44Q34-42 30-12Q54-2 46 44Q26 34 14 46Q0 34-14 46Q-28 34-46 44Z'),
  sh('bottle', ['Bottle', 'Garrafa'], 'M-10-50H10V-24Q30-14 30 6V46H-30V6Q-30-14-10-24Z', 'M-30 8H30M-30 30H30', ['a bottle', 'uma garrafa'], ['bottles', 'garrafas']),
  sh('book', ['Book', 'Livro'], 'M-38-46H38V46H-38Z', 'M-26-46V46M-10-24H24M-10-10H16', ['a book', 'um livro'], ['books', 'livros']),
  sh('door', ['Door', 'Porta'], 'M-30-50H30V50H-30Z', 'M-20-40H20V-6H-20ZM-20 6H20V42H-20ZM22 0V2', ['a door', 'uma porta'], ['doors', 'portas']),
  sh('key', ['Key', 'Chave'], 'M-50 0A20 20 0 1 1-12 9H28V26H38V9H50V-9H-12A20 20 0 0 0-50 0Z', 'M-38 0A8 8 0 1 0-22 0A8 8 0 1 0-38 0', ['a key', 'uma chave'], ['keys', 'chaves']),
  sh('chair', ['Chair', 'Cadeira'], 'M-30-50H-18V-4H30V50H18V16H-18V50H-30Z', '', ['the shape of a chair', 'a forma de uma cadeira'], ['chairs', 'cadeiras']),
  sh('screen', ['Screen', 'Tela'], 'M-48-38H48V30H10V42H26V50H-26V42H-10V30H-48Z', 'M-40-30H40V22H-40Z', ['a screen', 'uma tela'], ['screens', 'telas']),
  sh('gear', ['Gear', 'Engrenagem'], 'M-9-50H9L12-36L24-30L36-38L46-24L36-12V0V12L46 24L36 38L24 30L12 36L9 50H-9L-12 36L-24 30L-36 38L-46 24L-36 12V-12L-46-24L-36-38L-24-30L-12-36Z', 'M-13 0A13 13 0 1 0 13 0A13 13 0 1 0-13 0', ['a gear', 'uma engrenagem'], ['gears', 'engrenagens']),
  sh('house', ['House', 'Casa'], 'M0-50L48-10H38V48H-38V-10H-48Z', 'M-10 48V16H12V48M-28 2H-14V-10H-28Z', ['a small house', 'uma casa pequena'], ['small houses', 'casas pequenas']),
  sh('star', ['Star', 'Estrela'], 'M0-50L13-17L48-15L21 8L30 42L0 23L-30 42L-21 8L-48-15L-13-17Z'),
  sh('leaf', ['Leaf', 'Folha'], 'M-46 40Q-50-34 46-44Q44 40-46 40Z', 'M-46 40L24-24', ['a leaf', 'uma folha'], ['leaves', 'folhas']),
  sh('leg', ['Leg', 'Perna'], 'M-14-50H12L8 28H30Q40 34 36 48H-14Z', '', ['one leg', 'uma perna'], ['legs', 'pernas']),
  sh('hand', ['Hand', 'Mão'], 'M-18 50V18L-42-4Q-44-16-32-14L-18-4V-40Q-12-50-6-40V-12V-46Q1-54 7-46V-12V-40Q14-48 20-40V-8V-28Q28-34 32-26V14Q32 30 20 36V50Z', '', ['one hand', 'uma mão'], ['hands', 'mãos']),
  sh('wing', ['Wing', 'Asa'], 'M-48 30Q-40-46 48-46Q40-30 30-24Q36-12 22-6Q24 8 8 10Q6 24-12 24Q-24 40-48 30Z', 'M-34 20Q-16-20 28-32M-24 24Q0 0 20-8', ['one wing', 'uma asa'], ['wings', 'asas']),
  sh('horn', ['Horn', 'Chifre'], 'M-34 46Q-30-10 40-50Q30 10 10 46Q-12 54-34 46Z', 'M-24 14Q-6 10 10 22M-6-14Q8-14 20-2', ['one horn', 'um chifre'], ['horns', 'chifres']),
  sh('tail', ['Tail', 'Rabo'], 'M-48 40Q-10 46-8 8Q-8-40 32-44Q52-44 48-24Q30-30 18-18Q10-8 12 14Q10 56-46 50Z', '', ['a tail', 'um rabo'], ['tails', 'rabos']),
  sh('eye', ['Eye', 'Olho'], 'M-48 0Q0-52 48 0Q0 52-48 0Z', '', ['one eye', 'um olho'], ['eyes', 'olhos'], true),
  sh('mouth', ['Mouth', 'Boca'], 'M-48-14Q0-34 48-14Q36 40 0 40Q-36 40-48-14Z', '', ['a mouth', 'uma boca'], ['mouths', 'bocas'], true),
]
export const COLORS: { c: string; name: P }[] = [
  { c: '#1d1a16', name: ['black', 'preto'] }, { c: '#fffaf0', name: ['white', 'branco'] }, { c: '#c9341f', name: ['red', 'vermelho'] }, { c: '#e87a24', name: ['orange', 'laranja'] }, { c: '#eebb2d', name: ['yellow', 'amarelo'] },
  { c: '#3f8f4f', name: ['green', 'verde'] }, { c: '#2f8f8a', name: ['teal', 'verde-azulado'] }, { c: '#2f5fae', name: ['blue', 'azul'] }, { c: '#7a4aa0', name: ['purple', 'roxo'] }, { c: '#e08aa0', name: ['pink', 'rosa'] }, { c: '#8a5a34', name: ['brown', 'marrom'] }, { c: '#8d929a', name: ['grey', 'cinza'] },
]

// ------------------------------------------------------------------ what a thing can do on the table
export interface Act { id: string; word: P; re: RegExp; does: P; ask: P; tips: [P, P]; keep: P; note: P; sound?: string }
const act = (id: string, word: P, re: RegExp, does: P, ask: P, t1: P, t2: P, keep: P, note: P, sound?: string): Act => ({ id, word, re, does, ask, tips: [t1, t2], keep, note, sound })
export const ACTS: Act[] = [
  act('float', ['floats', 'flutua'], /\b(float|levitat|hover|fl(y|ew|ies)|lifts?|rises?)|flutu|levit|\bvoa|voou|sobe |subiu|no ar\b/i,
    ['It leaves the table without any visible support.', 'O objeto sai da mesa sem apoio visível.'], ['What makes it come down?', 'O que faz a coisa descer?'],
    ['only its own name, said quietly', 'só o próprio nome, dito baixinho'], ['nothing so far; it comes down when it is tired', 'nada até agora; desce quando cansa'],
    ['The ceiling of the room is padded. Nobody opens a window.', 'O teto da sala é acolchoado. Ninguém abre janela.'], ['The ladder was signed out on Monday and has not been returned.', 'A escada foi retirada na segunda-feira e ainda não voltou.']),
  act('copy', ['makes copies', 'faz cópias'], /cop(y|ies|ied)|duplicat|doubl|twin|c[óo]pi(a|ou|ando)|dupli|igual a |id[êe]ntic|clon/i,
    ['It produces copies of what is near it. The copies are not perfect.', 'O objeto produz cópias do que está perto. As cópias não são perfeitas.'], ['What is wrong with the copy?', 'O que há de errado na cópia?'],
    ['it is a little younger', 'ela é um pouco mais nova'], ['it knows that it is the copy', 'ela sabe que é a cópia'],
    ['Count the objects in the room on the way in and on the way out. The numbers must match.', 'Conte os objetos da sala na entrada e na saída. Os números precisam bater.'], ['This paragraph appeared twice in the first draft.', 'Este parágrafo aparecia duas vezes no primeiro rascunho.']),
  act('sneak', ['moves when unseen', 'anda quando ninguém olha'], /mov(e|es|ed|ing)|walk|unseen|nobody (is )?look|chang(es|ed) place|\band(a|ou)\b(?! para tr)|\bmexe|mudou de lugar|muda de lugar|ningu[ée]m (est[áa] )?olha|caminh/i,
    ['It changes place whenever nobody is watching.', 'O objeto muda de lugar sempre que ninguém está olhando.'], ['Where does it always end up?', 'Aonde ela sempre vai parar?'],
    ['closer to whoever slept worst', 'mais perto de quem dormiu pior'], ['by the door, facing out', 'perto da porta, virada para fora'],
    ['Two cameras on two separate power lines. Its position is written down every fifteen minutes.', 'Duas câmeras em redes elétricas separadas. A posição é anotada a cada quinze minutos.'], ['Whoever moved the guard’s chair, please put it back.', 'Quem mudou a cadeira do guarda de lugar, por favor, devolva.'], 'cadeira'),
  act('grow', ['grows', 'cresce'], /grow|grew|bigger|larger|swell|cresc|aument|incha|maior/i,
    ['It grows. Each measurement so far is larger than the one before.', 'O objeto cresce. Cada medida, até agora, é maior do que a anterior.'], ['When does it stop?', 'Quando ela para?'],
    ['when somebody apologises', 'quando alguém pede desculpa'], ['it has not stopped; it is just slow', 'não parou; só é devagar'],
    ['Measure it at the start of every shift. Above two metres, nobody measures: everybody leaves.', 'Meça no início de cada turno. Acima de dois metros, ninguém mede: todos saem.'], ['A bigger table has been requested. Again.', 'Pedimos uma mesa maior. De novo.']),
  act('shrink', ['shrinks', 'encolhe'], /shr[iu]nk|smaller|tiny|encolh|diminu|menor|min[úu]scul/i,
    ['It becomes smaller while its weight stays the same.', 'O objeto diminui de tamanho e continua com o mesmo peso.'], ['What is it hiding from?', 'De que ela se esconde?'],
    ['from being thanked', 'de receber agradecimento'], ['from a sound that only it can hear', 'de um som que só ela ouve'],
    ['The floor is swept by hand and the dust is kept, with a date on it.', 'O chão é varrido à mão, e a poeira é guardada com data.'], ['If you found something small in your shoe, talk to us.', 'Se achou alguma coisa pequena no sapato, fale com a gente.']),
  act('erase', ['erases things', 'apaga coisas'], /eras|vanish|disappear|gone|remov|swallow|\beat|\bate\b|(?<!luz (se )?)apag|\bsome\b|sumi|desaparec|engol|\bcom(e|eu)(?![a-zà-ÿ])/i,
    ['Things near it stop existing. People remember them for a few hours more.', 'Coisas perto do objeto deixam de existir. As pessoas ainda se lembram delas por algumas horas.'], ['What did it leave behind?', 'O que ela deixou no lugar?'],
    ['the shadow', 'a sombra'], ['a gap in everybody’s story', 'um buraco na história de todo mundo'],
    ['Nothing goes into the room without a photograph and a written description.', 'Nada entra na sala sem fotografia e descrição por escrito.'], ['Item 4 of this list is not missing. There was never an item 4.', 'O item 4 desta lista não está faltando. Nunca existiu item 4.']),
  act('sing', ['sings', 'canta'], /s[iau]ng|song|music|melod|cant(a|ou|ando)|m[úu]sica|can[çc][ãa]o/i,
    ['It sings. Recordings of it contain only the silence of the room.', 'O objeto canta. As gravações só registram o silêncio da sala.'], ['Who recognised the song?', 'Quem reconheceu a música?'],
    ['the cleaner, who learned it as a child', 'quem limpa a sala, que aprendeu na infância'], ['everybody, and each one says it is a different one', 'todo mundo, e cada um diz que é outra'],
    ['Staff may not sing along, hum or tap their feet.', 'A equipe não pode cantar junto, cantarolar nem bater o pé.'], ['Please stop making requests.', 'Por favor, parem de pedir música.']),
  act('hum', ['hums', 'faz um zumbido'], /\bhum|buzz|vibrat|zumb|zun|vibr|ronron/i,
    ['It gives off a low hum, felt in the teeth before it is heard.', 'O objeto emite um zumbido baixo, que se sente nos dentes antes de ouvir.'], ['When is it silent?', 'Quando ela fica em silêncio?'],
    ['when somebody lies', 'quando alguém mente'], ['only on the anniversary of the day it was found', 'só no aniversário do dia em que foi achada'],
    ['No glass in the room. Shifts last forty minutes.', 'Nada de vidro na sala. Os turnos duram quarenta minutos.'], ['Three people changed dentists this month.', 'Três pessoas trocaram de dentista este mês.']),
  act('shake', ['trembles', 'treme'], /shak|shiver|trembl|quak|trem(e|eu|endo)|sacud|balan[çc]/i,
    ['It trembles. Instruments show no source for the movement.', 'O objeto treme. Os instrumentos não acham a origem do movimento.'], ['Is it cold, afraid or angry? How do you know?', 'É frio, medo ou raiva? Como você sabe?'],
    ['it stopped when we lent it a coat', 'parou quando emprestamos um casaco'], ['it only happens before bad news', 'só acontece antes de notícia ruim'],
    ['It is kept on a rubber mat, away from any shelf.', 'Fica sobre um tapete de borracha, longe de prateleiras.'], ['The coat has not been returned either.', 'O casaco também não voltou.']),
  act('glow', ['glows', 'brilha'], /glow|\bshin|lights? up|\blit up|gives? off light|bright|brilh|\bluz\b(?!( se)? apag)|ilumin|acend/i,
    ['It gives off light and no heat.', 'O objeto emite luz e não emite calor.'], ['What can be seen only in that light?', 'O que só dá para ver com essa luz?'],
    ['the writing on the back of your hand', 'o que está escrito nas costas da sua mão'], ['people who were in this room before', 'quem já esteve nesta sala'],
    ['The windows are painted black. Visitors wear welding goggles.', 'As janelas são pintadas de preto. Visitas usam óculos de solda.'], ['It is not to be used as a night light. You know who you are.', 'Não é para usar como abajur. Você sabe que é com você.']),
  act('weep', ['leaks', 'chora'], /cry|cries|cried|weep|tear|leak|drip|chor|l[áa]grim|ping|vaza|escorr/i,
    ['Clear water runs from it. The amount is always the same: one glass a day.', 'Escorre água limpa do objeto. A quantidade é sempre a mesma: um copo por dia.'], ['What happens to whoever dries it?', 'O que acontece com quem enxuga?'],
    ['they remember somebody they had forgotten', 'lembra de alguém que tinha esquecido'], ['nothing, but they always come back to do it again', 'nada, mas a pessoa sempre volta para enxugar de novo'],
    ['The water goes into a labelled bottle. Nobody drinks it and nobody waters plants with it.', 'A água vai para um frasco com etiqueta. Ninguém bebe nem rega planta com ela.'], ['The fern in the corridor is doing far too well.', 'A samambaia do corredor está bonita demais.'], 'agua'),
  act('breathe', ['breathes', 'respira'], /breath|sleep|asleep|snor|yawn|respir|dorm(e|iu|indo)|ronc|suspir|boceja/i,
    ['It breathes: eleven times a minute, awake or not.', 'O objeto respira: onze vezes por minuto, com ou sem alguém na sala.'], ['What does it breathe out?', 'O que ela solta quando respira?'],
    ['the smell of your first school', 'o cheiro da sua primeira escola'], ['a little less air than it took in', 'um pouco menos de ar do que puxou'],
    ['Do not cover it. If the breathing stops, call the doctor and the priest, in that order.', 'Não cubra. Se a respiração parar, chame o médico e o padre, nesta ordem.'], ['The night shift has started breathing at the same pace.', 'O turno da noite começou a respirar no mesmo ritmo.']),
  act('look', ['watches you', 'olha para você'], /look|watch|star(e|es|ed|ing)|follow|turn(s|ed)? to|olh(a|ou|ando) |encar|vigi|segu(e|iu)|observ/i,
    ['It turns to face whoever is in the room.', 'O objeto se vira para quem está na sala.'], ['Who does it prefer to look at?', 'Para quem ela prefere olhar?'],
    ['whoever is about to leave', 'quem está quase saindo'], ['the person who is not in the photograph', 'a pessoa que não aparece na foto'],
    ['Go in by the side door. Do not wave.', 'Entre pela porta lateral. Não acene.'], ['Somebody waved.', 'Alguém acenou.']),
  act('rewind', ['takes time back', 'volta o tempo'], /(ran?|go(es)?|went|turn(s|ed)?|tak(es|ing)|took|run(s|ning)?)( time)? back(wards)?\b|backwards|rewind|rewound|yesterday|time (goes|went|stop|r[ua]n)|(\band(a|ou) )?para tr[áa]s|volt(a|ou) (no|o) tempo|volt(a|ou) \S+ (minuto|hora|dia)|\bontem\b|o tempo (volt|par|and|corr)/i,
    ['Time near it runs back for a short while. The people keep their memories, and their coffee is hot again.', 'O tempo perto do objeto volta um pouco. As pessoas guardam as lembranças, e o café fica quente de novo.'], ['What was lost in those minutes?', 'O que se perdeu nesses minutos?'],
    ['an apology that nobody else heard', 'um pedido de desculpa que mais ninguém ouviu'], ['nothing; that is what worries us', 'nada; é isso que preocupa'],
    ['There is one clock outside the room. It is the only one that counts.', 'Há um relógio do lado de fora da sala. É o único que vale.'], ['This report was handed in before it was asked for.', 'Este relatório foi entregue antes de ser pedido.'], 'relogio'),
  act('none', ['does nothing', 'não faz nada'], /nothing|did not react|nada\b|n[ãa]o reagiu/i,
    ['It did not react. The staff finds this harder to deal with than a reaction.', 'O objeto não reagiu. A equipe acha isso mais difícil do que uma reação.'], ['And who did not believe that nothing happened?', 'E quem não acreditou que nada aconteceu?'],
    ['the guard, who asked for a transfer', 'o guarda, que pediu transferência'], ['you, and that is why you are still here', 'você, e é por isso que ainda está aqui'],
    ['Keep the results of the tests in which nothing happened. There are too many of them.', 'Guarde os resultados dos testes em que nada aconteceu. São muitos.'], ['Nothing to add.', 'Nada a acrescentar.']),
]
export const actOf = (id: string) => ACTS.find((a) => a.id === id)

// ------------------------------------------------------------------ the tests
export interface Extra { id: string; word: P; re: RegExp }
export interface Test { id: string; name: P; do: P; set: P; q: P; tips: P[]; extra: Extra[]; keep?: P; ask2?: P; tips2?: P[] }
const ex = (id: string, en: string, pt: string, re: RegExp): Extra => ({ id, word: [en, pt], re })
export const TESTS: Test[] = [
  { id: 'plant', name: ['Plant', 'Planta'], do: ['Put a fern beside it', 'Pôr uma samambaia ao lado'], set: ['A potted fern was left twenty centimetres from the object for ten minutes.', 'Uma samambaia em vaso ficou a vinte centímetros do objeto por dez minutos.'], q: ['Ten minutes have passed. What happened to the two of them?', 'Passaram dez minutos. O que aconteceu com as duas?'],
    tips: [['The fern leaned away from it, like someone changing seats on a bus.', 'A samambaia se inclinou para longe, como quem troca de lugar no ônibus.'], ['Every leaf withered except the one that was touching it.', 'Todas as folhas secaram, menos a que encostava nela.'], ['It bloomed. Ferns have no flowers.', 'Ela floresceu. Samambaia não dá flor.']],
    extra: [ex('plant-', 'the plant withers', 'a planta seca', /wither|died?\b|dry|wilt|sec(ou|a|aram)|murch|morr/i), ex('plant+', 'the plant grows', 'a planta cresce', /(fern|plant|leaf|leaves)[^.]*(gr[eo]w|bigger)|(samambaia|planta|folha)[^.]*(cresc|maior)/i), ex('plant*', 'the plant blooms', 'a planta floresce', /bloom|flower|flor/i)] },
  { id: 'clock', name: ['Clock', 'Relógio'], do: ['Put a clock beside it', 'Pôr um relógio ao lado'], set: ['A mechanical clock, checked against the one in the corridor, was placed beside the object.', 'Um relógio mecânico, acertado pelo do corredor, foi posto ao lado do objeto.'], q: ['The clock in the corridor says one thing. What does this one say?', 'O relógio do corredor diz uma coisa. E este?'],
    tips: [['It ran back seven minutes when somebody told a small lie.', 'Andou para trás sete minutos quando alguém contou uma mentira pequena.'], ['It stopped at the time I was born.', 'Parou na hora em que eu nasci.'], ['It is right. The one in the corridor changed.', 'Este está certo. O do corredor é que mudou.']],
    extra: [ex('clock-', 'it runs backwards', 'anda para trás', /back|rewound|para tr[áa]s|volt/i), ex('clock0', 'it stops', 'o relógio para', /stop|froze|par(ou|a|ado)\b/i), ex('clock+', 'it races', 'o relógio dispara', /fast|race|ahead|dispar|r[áa]pid|adiant/i)] },
  { id: 'mirror', name: ['Mirror', 'Espelho'], do: ['Put a mirror in front of it', 'Pôr um espelho na frente'], set: ['A wall mirror was placed in front of the object. Staff watched only the reflection.', 'Um espelho de parede foi posto na frente do objeto. A equipe olhou só para o reflexo.'], q: ['What is in the mirror?', 'O que há no espelho?'],
    tips: [['Everything in the room, except it.', 'Tudo o que há na sala, menos ela.'], ['The same thing, but older and tired.', 'A mesma coisa, só que mais velha e cansada.'], ['It moves in the mirror a second before it moves here.', 'No espelho ela se mexe um segundo antes de se mexer aqui.']],
    extra: [ex('mirror0', 'it has no reflection', 'não aparece no espelho', /no reflection|except it|not there|empty|menos ela|n[ãa]o aparece|sem reflexo|vazi/i), ex('mirror?', 'something else appears', 'aparece outra coisa', /something else|another|someone|older|different|outra|algu[ée]m|velh|diferent/i), ex('mirror<', 'the reflection is late', 'o reflexo se atrasa', /late|delay|before|second|atras|antes|segundo|depois/i)] },
  { id: 'guard', name: ['Guard', 'Guarda'], do: ['Call a guard into the room', 'Chamar um guarda'], set: ['One guard, who had not been told anything, stood beside the object for a whole shift.', 'Um guarda, que não sabia de nada, ficou ao lado do objeto por um turno inteiro.'], q: ['The guard came out different. How?', 'O guarda saiu diferente. Como?'],
    tips: [['Laughing at a joke that nobody told.', 'Rindo de uma piada que ninguém contou.'], ['He asked us what he was guarding. So did we.', 'Perguntou o que estava guardando. A gente também.'], ['He slept standing up and dreamed about our kitchen.', 'Dormiu em pé e sonhou com a nossa cozinha.']],
    extra: [ex('guard~', 'the guard falls asleep', 'o guarda dorme', /sle(ep|pt)|dream|dorm|sonh/i), ex('guard+', 'the guard laughs', 'o guarda ri', /laugh|smil|joke|\br(iu|indo|ir|i)\b|sorri|piada/i), ex('guard?', 'the guard forgets', 'o guarda esquece', /forg[eo]t|remember|asked|esquec|lembr|perguntou/i), ex('guard<', 'the guard leaves', 'o guarda vai embora', /left|leav|quit|ran|embora|saiu|fugi|demiss/i)],
    keep: ['No guard spends two shifts in a row with it.', 'Nenhum guarda passa dois turnos seguidos com o objeto.'] },
  { id: 'alone', name: ['Lights off', 'Luz apagada'], do: ['Leave it alone for the night', 'Deixar sozinha esta noite'], set: ['The lights were turned off and the room was locked for the night, with nobody inside.', 'As luzes foram apagadas e a sala ficou trancada a noite inteira, sem ninguém.'], q: ['Nobody was there to impress. What did it try to do?', 'Não havia ninguém para impressionar. O que ela tentou fazer?'],
    tips: [['It pushed the crate back to the door and got in.', 'Empurrou a caixa até a porta e entrou nela.'], ['It practised the voice of the person who brought it.', 'Treinou a voz de quem a trouxe.'], ['It tidied the room. Badly, but it tried.', 'Arrumou a sala. Mal, mas tentou.']],
    extra: [ex('alone>', 'it was somewhere else', 'estava em outro lugar', /door|moved|pushed|elsewhere|crate|porta|empurr|outro lugar|caixa/i), ex('alone#', 'it left marks', 'deixou marcas', /mark|scratch|wrote|drew|written|marca|risc|escrev|desenh|arranh/i)],
    ask2: ['So what does it want?', 'Então, o que ela quer?'], tips2: [['To be sent back, and not to say why.', 'Ser devolvida, sem ter que dizer por quê.'], ['Somebody who stays after the lights go out.', 'Alguém que fique depois que a luz apaga.'], ['To be useful once.', 'Ser útil uma vez.']] },
  { id: 'ask', name: ['Question', 'Pergunta'], do: ['Ask it something', 'Perguntar uma coisa'], set: ['A microphone was placed on the table.', 'Um microfone foi posto na mesa.'], q: ['What did you ask?', 'O que você perguntou?'],
    tips: [['Who sent you here?', 'Quem mandou você para cá?'], ['Does it hurt?', 'Dói?'], ['What were you before?', 'O que você era antes?']], extra: [],
    ask2: ['And what did it answer?', 'E o que ela respondeu?'], tips2: [['You did. Next week.', 'Você. Semana que vem.'], ['Only when you write it down.', 'Só quando você anota.'], ['It gave no answer. The next morning, the question was written on the table.', 'Não respondeu. De manhã, a pergunta estava escrita na mesa.']] },
  { id: 'yours', name: ['My own test', 'Meu teste'], do: ['Invent a test', 'Inventar um teste'], set: ['', ''], q: ['What did you do to it?', 'O que você fez com ela?'],
    tips: [['I told it a small lie.', 'Contei uma mentira pequena.'], ['I left my sandwich beside it and went to lunch.', 'Deixei o meu sanduíche do lado e saí para almoçar.'], ['I said I was going to throw it away.', 'Falei que ia jogar fora.']], extra: [],
    ask2: ['And then?', 'E aí?'], tips2: [['It copied the sandwich. The copy had no onion. I do not like onion.', 'Copiou o sanduíche. O da cópia veio sem cebola. Eu não gosto de cebola.'], ['It floated up to the ceiling and stayed there until I took it back.', 'Flutuou até o teto e ficou lá até eu retirar o que disse.'], ['Nothing. But my key no longer opens my house.', 'Nada. Mas a minha chave já não abre a minha casa.']] },
  { id: 'slip', name: ['The mistake', 'O erro'], do: ['Write down what went wrong', 'Anotar o que deu errado'], set: ['', ''], q: ['Somebody made a mistake with it on the first day. What did they do?', 'No primeiro dia alguém errou com ela. O que a pessoa fez?'],
    tips: [['Gave it a name.', 'Deu um nome para ela.'], ['Thought it was the lamp and took it home.', 'Achou que era o abajur e levou para casa.'], ['Said “see you tomorrow” and did not come.', 'Disse “até amanhã” e não veio.']], extra: [],
    ask2: ['Which rule was written because of that?', 'Que regra nasceu disso?'], tips2: [['Nobody says goodbye to it.', 'Ninguém se despede dela.'], ['It has no name, and staff must not suggest one.', 'Ela não tem nome, e a equipe não deve sugerir um.'], ['Whoever says a time must keep it.', 'Quem disser uma hora tem que cumprir.']] },
]
export const testOf = (id: string) => TESTS.find((t) => t.id === id)!

export const FEEL = { q: ['The lid is off. What did you feel, before you saw anything?', 'A tampa saiu. O que você sentiu, antes de ver qualquer coisa?'] as P, tips: [['That I had forgotten to call somebody back.', 'Que eu tinha esquecido de ligar de volta para alguém.'], ['Relief, and I do not know from what.', 'Alívio, e não sei de quê.'], ['That it had been waiting longer than I had been alive.', 'Que ela esperava há mais tempo do que eu tenho de vida.']] as P[] }
export const WHAT = { q: ['It is on the table. Say what it is in one sentence, as you would on the phone.', 'Ela está na mesa. Diga o que é em uma frase, como quem fala ao telefone.'] as P }
export const BLEND = { q: ['There is only one now. What does it do that neither of them did?', 'Agora só há uma. O que ela faz que nenhuma das duas fazia?'] as P, tips: [['It argues with itself, and both sides are right.', 'Discute com ela mesma, e os dois lados têm razão.'], ['It looks for the seam.', 'Procura a emenda.'], ['It is quiet. The other two never were.', 'Fica quieta. As outras duas nunca ficavam.']] as P[] }

// ------------------------------------------------------------------ class
/** Index into CLASSES. */
export const KINDS: { c: number; when: P; keep: P; tips: [P, P] }[] = [
  { c: 0, when: ['Lock it and it stays', 'Trancou, ficou'], keep: ['It is kept in an ordinary locker, with a lock.', 'Fica num armário comum, com cadeado.'], tips: [['It has never tried the door.', 'Nunca tentou abrir a porta.'], ['Everybody was calm, except the locker.', 'Todo mundo ficou calmo, menos o armário.']] },
  { c: 1, when: ['We do not understand it yet', 'Ainda não entendemos'], keep: ['It is kept in a cell of its own, with one guard outside and one inside.', 'Fica numa cela só para ele, com um guarda fora e outro dentro.'], tips: [['The same test gave two answers.', 'O mesmo teste deu duas respostas.'], ['It behaves when it knows we are writing.', 'Ela se comporta quando sabe que estamos anotando.']] },
  { c: 2, when: ['It keeps getting out', 'Vive escapando'], keep: ['No cell has worked for more than a week. A team follows it at all times.', 'Nenhuma cela funcionou por mais de uma semana. Uma equipe acompanha o tempo todo.'], tips: [['The cell was locked. It was the corridor that got in.', 'A cela estava trancada. O corredor é que entrou.'], ['We found it at home. Everybody’s home.', 'Achamos em casa. Na casa de todo mundo.']] },
  { c: 3, when: ['We use it to hold others', 'Usamos para conter outras'], keep: ['Only the council knows where it is kept, and why.', 'Só o conselho sabe onde fica e por quê.'], tips: [['Another one went quiet when they put it next door.', 'Outra ficou quieta quando puseram esta do lado.'], ['It asked for a job.', 'Ela pediu um emprego.']] },
  { c: 6, when: ['It stopped', 'Parou'], keep: ['It stays where it is, just in case.', 'Fica onde está, por via das dúvidas.'], tips: [['It got what it wanted.', 'Conseguiu o que queria.'], ['Nobody noticed on which day.', 'Ninguém percebeu em que dia foi.']] },
]

/** Notes from the afternoon shift. One shows at a time, when it is of use. */
export const NOTES: Record<string, P> = {
  feel: ['Start with what you felt. The explanation can wait.', 'Comece pelo que você sentiu. A explicação pode esperar.'],
  thing: ['“A thing that does a thing” is only half of it. Whose life does it make harder? Whose does it make better?', '“Uma coisa que faz uma coisa” é só metade. A vida de quem ela atrapalha? A de quem ela melhora?'],
  want: ['What it wants matters more than what it does. Turn off the light and leave it alone.', 'O que ela quer importa mais do que o que ela faz. Apague a luz e deixe-a em paz.'],
  slip: ['Every rule in a file was written after somebody got it wrong. Who got it wrong?', 'Toda regra de ficha foi escrita depois que alguém errou. Quem errou?'],
  black: ['You do not have to tell everything. One black bar in the right place is scarier than a paragraph.', 'Não precisa contar tudo. Uma tarja no lugar certo assusta mais do que um parágrafo.'],
  merge: ['Two of them on the same table is against the rules. I am only telling you where the rule is.', 'Duas na mesma mesa é contra a regra. Só estou avisando onde fica a regra.'],
}
