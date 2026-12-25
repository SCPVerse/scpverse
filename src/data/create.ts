// A16: the pieces the visitor combines into a file of their own. All ours; every pair reads as a
// whole sentence in both languages, so there is no gender or article left to fix.
type P = [string, string]
export interface Thing { id: string; pick: P; is: P; the: P; tag: string }
const th = (id: string, tag: string, pick: P, is: P, the: P): Thing => ({ id, tag, pick, is, the })
export const THINGS: Thing[] = [
  th('door', 'portal', ['A door', 'Uma porta'], ['a wooden door with no wall around it', 'uma porta de madeira sem parede em volta'], ['The door', 'A porta']),
  th('phone', 'auditory', ['A phone', 'Um telefone'], ['a public phone that was never plugged in', 'um orelhão que nunca foi ligado a nada'], ['The phone', 'O orelhão']),
  th('cat', 'feline', ['A cat', 'Um gato'], ['a cat of about nine years old, or so it seems', 'um gato de uns nove anos, pelo que parece'], ['The cat', 'O gato']),
  th('room', 'building', ['A room', 'Um quarto'], ['a hotel room that is not on the floor plan', 'um quarto de hotel que não está na planta'], ['The room', 'O quarto']),
  th('song', 'musical', ['A song', 'Uma música'], ['a song of three minutes that nobody recorded', 'uma música de três minutos que ninguém gravou'], ['The song', 'A música']),
  th('lake', 'aquatic', ['A lake', 'Um lago'], ['a lake eleven metres across, with no bottom', 'um lago de onze metros de largura e sem fundo'], ['The lake', 'O lago']),
  th('book', 'document', ['A notebook', 'Um caderno'], ['a school notebook that always has one blank page left', 'um caderno escolar em que sempre sobra uma folha em branco'], ['The notebook', 'O caderno']),
  th('tree', 'plant', ['A tree', 'Uma árvore'], ['a mango tree growing in a basement', 'uma mangueira que cresceu num porão'], ['The tree', 'A mangueira']),
  th('neighbour', 'humanoid', ['A person', 'Uma pessoa'], ['a neighbour whom everybody knows and nobody can describe', 'alguém da vizinhança que todos conhecem e ninguém sabe descrever'], ['This neighbour', 'Essa pessoa']),
  th('star', 'extraterrestrial', ['A star', 'Uma estrela'], ['a star that can be seen from one street only', 'uma estrela que só dá para ver de uma rua'], ['The star', 'A estrela']),
]
export interface Does { id: string; pick: P; does: P; keep: P }
const d = (id: string, pick: P, does: P, keep: P): Does => ({ id, pick, does, keep })
export const DOES: Does[] = [
  d('truth', ['Tells the truth', 'Diz a verdade'], ['answers questions, and never lies', 'responde perguntas e nunca mente'], ['Nobody may ask it about themselves. This rule was added after the second week.', 'Ninguém pode perguntar sobre a própria vida. Esta regra entrou na segunda semana.']),
  d('forget', ['Erases an hour', 'Apaga uma hora'], ['takes the last hour from the memory of whoever comes near', 'tira a última hora da memória de quem chega perto'], ['Staff write down what they are doing before going in, and read it on the way out.', 'A equipe anota o que está fazendo antes de entrar e lê a anotação ao sair.']),
  d('copy', ['Makes copies', 'Faz cópias'], ['makes an exact copy of anything left beside it', 'faz uma cópia exata de tudo que fica do lado'], ['Count the staff on the way in and again on the way out. The two numbers must match.', 'Conte a equipe na entrada e de novo na saída. Os dois números precisam bater.']),
  d('move', ['Changes place', 'Muda de lugar'], ['turns up in places where nobody left it', 'aparece em lugares onde ninguém deixou'], ['Two people confirm where it is every hour. If they disagree, believe neither.', 'Duas pessoas confirmam onde está a cada hora. Se elas discordarem, não acredite em nenhuma.']),
  d('back', ['Repeats a day', 'Repete o dia'], ['goes back to the day before, together with everyone in the building', 'volta para o dia anterior, junto com todo mundo no prédio'], ['Keep one calendar outside the building. It is the only one that counts.', 'Mantenha um calendário fora do prédio. É o único que vale.']),
  d('grow', ['Grows with talk', 'Cresce com conversa'], ['grows a little each time somebody describes it', 'cresce um pouco cada vez que alguém descreve como é'], ['Keep this file short.', 'Mantenha esta ficha curta.']),
  d('favour', ['Asks a favour', 'Pede um favor'], ['asks for one small favour, very politely', 'pede um favor pequeno, com muita educação'], ['Do the favour. The one time it was refused is described in a file you cannot open.', 'Faça o favor. A única vez em que recusaram está numa ficha que você não pode abrir.']),
  d('calm', ['Calms people', 'Acalma as pessoas'], ['makes everyone nearby feel that all is well', 'faz todo mundo em volta sentir que está tudo bem'], ['Shifts last twenty minutes. A guard who says that all is well must be replaced.', 'Os turnos duram vinte minutos. Troque o guarda que disser que está tudo bem.']),
  d('lead', ['Leads elsewhere', 'Leva a outro lugar'], ['leads to a place that is not on any map', 'leva a um lugar que não está em nenhum mapa'], ['Nobody goes in without a rope. Nobody pulls the rope if it goes slack.', 'Ninguém entra sem corda. Ninguém puxa a corda se ela afrouxar.']),
]
export interface When { id: string; pick: P; when: P; keep: P }
const w = (id: string, pick: P, when: P, keep: P): When => ({ id, pick, when, keep })
export const WHENS: When[] = [
  w('always', ['All the time', 'O tempo todo'], ['It never stops.', 'Isso não para nunca.'], ['There is no safe hour.', 'Não existe horário seguro.']),
  w('rain', ['When it rains', 'Quando chove'], ['It only happens when it rains.', 'Só acontece quando chove.'], ['Check the forecast every six hours.', 'Confira a previsão do tempo a cada seis horas.']),
  w('look', ['When nobody looks', 'Quando ninguém olha'], ['It only happens when nobody is looking.', 'Só acontece quando ninguém está olhando.'], ['Three cameras, on three different power lines.', 'Três câmeras, cada uma em uma rede elétrica diferente.']),
  w('night', ['At 3:07', 'Às 3h07'], ['It happens every night at 3:07.', 'Acontece toda noite, às 3h07.'], ['From 3:00 to 3:15 the corridor stays empty.', 'Das 3h às 3h15 o corredor fica vazio.']),
  w('name', ['When named', 'Quando chamam'], ['It starts when somebody says its name.', 'Começa quando alguém diz o nome.'], ['Use the number, never the name.', 'Use o número, nunca o nome.']),
  w('third', ['On the third visit', 'Na terceira visita'], ['Nothing happens until the third visit.', 'Nada acontece até a terceira visita.'], ['Each employee may go in twice in a lifetime.', 'Cada pessoa da equipe pode entrar duas vezes na vida.']),
]
export interface Where { id: string; pick: P; found: P }
export const WHERES: Where[] = [
  { id: 'school', pick: ['A closed school', 'Uma escola fechada'], found: ['It was found in a school that had been closed since 1998. The lights were on.', 'Foi encontrado numa escola fechada desde 1998. As luzes estavam acesas.'] },
  { id: 'bus', pick: ['The last bus stop', 'O ponto final'], found: ['A bus driver in Manaus reported it at the last stop of the line, on a Tuesday.', 'Quem avisou foi um motorista de ônibus de Manaus, no ponto final da linha, numa terça-feira.'] },
  { id: 'auction', pick: ['An auction', 'Um leilão'], found: ['It was lot 41 at an auction in Lisbon. There were forty lots in the catalogue.', 'Era o lote 41 de um leilão em Lisboa. O catálogo tinha quarenta lotes.'] },
  { id: 'yard', pick: ['A back yard', 'Um quintal'], found: ['One of our own researchers had it in the back yard and never thought it was strange.', 'Estava no quintal de alguém da nossa equipe de pesquisa, que nunca achou estranho.'] },
  { id: 'sea', pick: ['The open sea', 'O alto-mar'], found: ['It was drifting in the middle of the Atlantic, perfectly dry.', 'Flutuava no meio do Atlântico, completamente seco.'] },
  { id: 'letter', pick: ['A letter to us', 'Uma carta para nós'], found: ['Somebody wrote to us to complain about it. The letter had our real address.', 'Alguém escreveu reclamando. A carta tinha o nosso endereço verdadeiro.'] },
]
/** Class, asked the way a beginner would answer it. cls indexes CLASSES. */
export interface Risk { id: string; cls: number; pick: P; why: P; keep: P }
export const RISKS: Risk[] = [
  { id: 'safe', cls: 0, pick: ['Lock it and it stays', 'Trancou, ficou'], why: ['Safe does not mean harmless. It means we know how to keep it.', 'Safe não quer dizer inofensivo. Quer dizer que sabemos como guardar.'], keep: ['Keep it in a standard locker.', 'Guarde num armário comum, trancado.'] },
  { id: 'euclid', cls: 1, pick: ['We are not sure', 'A gente não tem certeza'], why: ['Euclid is for what we do not fully understand.', 'Euclid é para o que ainda não entendemos direito.'], keep: ['Keep it in a cell with one guard inside the room and one outside.', 'Mantenha numa cela, com um guarda dentro e outro fora.'] },
  { id: 'keter', cls: 2, pick: ['It keeps getting out', 'Vive escapando'], why: ['Keter is for what is very hard to hold.', 'Keter é para o que é muito difícil de segurar.'], keep: ['There is no cell that works. A team follows it at all times.', 'Nenhuma cela funciona. Uma equipe acompanha o tempo todo.'] },
  { id: 'thaumiel', cls: 3, pick: ['It helps us', 'Ajuda a gente'], why: ['Thaumiel is what we use to hold the others.', 'Thaumiel é o que usamos para segurar os outros.'], keep: ['Only the council knows where it is kept.', 'Só o conselho sabe onde fica guardado.'] },
  { id: 'neutral', cls: 6, pick: ['It stopped', 'Parou de funcionar'], why: ['Neutralized is for what no longer does anything. As far as we know.', 'Neutralized é para o que já não faz nada. Até onde sabemos.'], keep: ['Keep it anyway.', 'Guarde mesmo assim.'] },
]
