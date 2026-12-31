// Achados e perdidos: every word on the counter. The ten things are entries of the wiki's Log of Anomalous Items, Vol I,
// told in our words. `by` is who added the entry, read in the page history (revision in `rev`); the licence box of the
// page names Sophia Light for the whole of it, and the foot of our page says both.
import type { Lang } from '../../i18n'
export type Text = Record<Lang, string>
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const IDS = ['globe', 'can', 'mirror', 'sharpener', 'letter', 'notebook', 'flute', 'puck', 'ball', 'feather'] as const
export type Id = (typeof IDS)[number]
export interface Label { name: Text; /** With its article, for a sentence. */ the: Text; /** Marker on the closed tag. */ warn: Text; /** The same, spelled out for whoever is lost. */ how: Text; what: Text; from: Text; fate: Text; by: string; rev: number; keys: Text }

export const LABEL: Record<Id, Label> = {
  globe: {
    name: x('Snow globe', 'Globo de neve'), the: x('a snow globe', 'um globo de neve'), warn: x('DO NOT SHAKE', 'NÃO SACUDIR'),
    how: x('Hold it and rock it side to side.', 'Segure e balance de um lado para o outro.'),
    what: x('Where the snow should fall there is a nuclear blast the size of an orange. Every shake gives a different one. Outside the glass there is no heat, no sound and no radiation. Sometimes a shed or a car turns up in there, and feels it.', 'No lugar da neve vem uma explosão nuclear do tamanho de uma laranja. Cada sacudida dá uma diferente. Do lado de fora do vidro não chega calor, som nem radiação. Às vezes aparece um galpão ou um carro lá dentro, e eles sentem.'),
    from: x('Sokrovenno, Russia', 'Sokrovenno, Rússia'), fate: x('In storage.', 'Guardado no depósito.'), by: 'carriontrooper', rev: 12, keys: x('Left and right arrows shake it.', 'As setas para os lados sacodem.'),
  },
  can: {
    name: x('Can of worms', 'Lata de minhocas'), the: x('a can of worms', 'uma lata de minhocas'), warn: x('OPENING IT WON’T HELP', 'ABRIR NÃO ADIANTA'),
    how: x('Take the ring and pull it up.', 'Pegue a argola e puxe para cima.'),
    what: x('WORMS, says the white paint. Under the lid there is another lid, and under that one, another. The laboratory did the sums and thinks they never end.', 'A tinta branca diz WORMS, minhocas em inglês. Debaixo da tampa tem outra tampa, e debaixo dessa, mais uma. O laboratório fez as contas e acha que elas não acabam.'),
    from: x('West Virginia, United States', 'Virgínia Ocidental, Estados Unidos'), fate: x('Locker for anomalous items.', 'Armário dos itens anômalos.'), by: 'DrBerggren', rev: 606, keys: x('Enter pulls the ring.', 'Enter puxa a argola.'),
  },
  mirror: {
    name: x('Table mirror', 'Espelho de mesa'), the: x('a mirror', 'um espelho'), warn: x('WAVE, THEN WAIT', 'DÊ TCHAU E ESPERE'),
    how: x('Move your hand in front of the glass.', 'Passe a mão na frente do vidro.'),
    what: x('It reflects everything 3.86 seconds late. The light leaves the glass as fast as it does from any mirror, so the measurements do not say where the time goes.', 'Reflete tudo com 3,86 segundos de atraso. A luz sai do vidro na mesma velocidade de qualquer espelho, então as medições não dizem para onde vai esse tempo.'),
    from: x('Ukraine', 'Ucrânia'), fate: x('Being tested at Site-73.', 'Em testes no Site-73.'), by: 'LongWalkHome', rev: 693, keys: x('The arrows wave your hand.', 'As setas mexem a mão.'),
  },
  sharpener: {
    name: x('Pencil sharpener', 'Apontador de mesa'), the: x('a pencil sharpener', 'um apontador'), warn: x('TURN IT. PENCILS LIKE IT.', 'GIRE. O LÁPIS GOSTA.'),
    how: x('Take the handle and go round and round.', 'Pegue a manivela e dê voltas.'),
    what: x('It puts wood back. Any stub that goes in grows, turn by turn, until it looks the way it left the factory, with no point.', 'Põe madeira de volta. Qualquer toco que entra vai crescendo a cada volta, até ficar do jeito que saiu da fábrica, sem ponta.'),
    from: x('A classroom in Africa, November 2015', 'Uma sala de aula na África, novembro de 2015'), fate: x('It used to rescue old pencils in the supply closet. Now it is under lock and key in a researcher’s room.', 'Salvava lápis velhos no armário do material. Agora fica trancado na sala de um pesquisador.'), by: 'deku_link', rev: 1016, keys: x('The arrows turn the handle.', 'As setas giram a manivela.'),
  },
  letter: {
    name: x('Message paper', 'Papel de recado'), the: x('a sheet of message paper', 'uma folha de recado'), warn: x('DO NOT FOLD', 'NÃO DOBRAR'),
    how: x('Pull the top edge down to the bottom.', 'Puxe a borda de cima até embaixo.'),
    what: x('Folded in half, it writes down who is near, what they look like and everything they did, in the slang of London around 1900.', 'Dobrada ao meio, a folha anota quem está por perto, como é e tudo o que fez, na gíria de Londres de 1900.'),
    from: x('412 Missionary Street, London, February 2015', 'Missionary Street, 412, Londres, fevereiro de 2015'), fate: x('There were 364 sheets. In June 2015, 363 went missing from storage. This one was left in the empty locker, folded.', 'Eram 364 folhas. Em junho de 2015, 363 sumiram do depósito. Esta ficou no armário vazio, dobrada.'), by: 'SnakeoilSage', rev: 922, keys: x('Enter folds and unfolds it.', 'Enter dobra e desdobra.'),
  },
  notebook: {
    name: x('Notebook', 'Caderno'), the: x('a notebook', 'um caderno'), warn: x('WRITE AT YOUR OWN RISK', 'ESCREVA POR SUA CONTA'),
    how: x('Write or draw something on the page.', 'Escreva ou desenhe alguma coisa na página.'),
    what: x('Whatever you write in it gets a review right below. It judges novels, checks facts and suggests improvements.', 'Tudo o que se escreve nele ganha uma crítica logo embaixo. Julga romances, confere fatos e sugere melhorias.'),
    from: x('A book-of-the-week club in Spain', 'Um clube do livro da semana, na Espanha'), fate: x('Stored at Site-14. A request to use it in research is waiting for an answer.', 'Guardado no Site-14. Um pedido para usá-lo em pesquisa espera resposta.'), by: 'The_Direful_Spring', rev: 1175, keys: x('Type a sentence and press Enter.', 'Digite uma frase e aperte Enter.'),
  },
  flute: {
    name: x('Pan flute', 'Flauta de pã'), the: x('a pan flute', 'uma flauta de pã'), warn: x('DO NOT BLOW', 'NÃO SOPRAR'),
    how: x('Press one of the pipes and hold.', 'Aperte um dos tubos e segure.'),
    what: x('Blow it and a man’s voice makes a pun about music, always in the player’s own language. Whose voice it is, the log does not know.', 'Quem sopra ouve uma voz de homem fazer trocadilho com música, sempre na língua de quem tocou. De quem é a voz, o registro não sabe.'),
    from: x('A music shop in Salonica, Greece, 1991', 'Uma loja de música em Salônica, Grécia, 1991'), fate: x('In storage.', 'Guardada no depósito.'), by: 'Tagliafierro', rev: 580, keys: x('Arrows choose a pipe. Hold the space bar to blow.', 'As setas escolhem o tubo. Segure espaço para soprar.'),
  },
  puck: {
    name: x('Hockey puck', 'Disco de hóquei'), the: x('a hockey puck', 'um disco de hóquei'), warn: x('DO NOT PUSH', 'NÃO EMPURRAR'),
    how: x('Drag it and let go halfway.', 'Arraste e solte no meio do caminho.'),
    what: x('It slides over any surface with no friction that anybody could measure. Once pushed, it goes on until something stops it.', 'Desliza em qualquer superfície sem atrito que desse para medir. Depois do empurrão, segue até alguma coisa parar o disco.'),
    from: x('Handed in by the ice hockey club of Darwin, Australia, 2016', 'Entregue pelo clube de hóquei no gelo de Darwin, Austrália, 2016'), fate: x('In storage.', 'Guardado no depósito.'), by: 'Jack Ike', rev: 1167, keys: x('The arrows push it.', 'As setas empurram.'),
  },
  ball: {
    name: x('Puzzle ball', 'Bola de quebra-cabeça'), the: x('a puzzle ball', 'uma bola de quebra-cabeça'), warn: x('DO NOT PULL APART', 'NÃO SEPARAR'),
    how: x('Pull one side of it away from the other.', 'Puxe um lado para longe do outro.'),
    what: x('Take it apart and the pieces make two balls, both the same as the first. A piece lost from one sometimes turns up inside another.', 'Desmontada, as peças dão duas bolas iguais à primeira. Uma peça perdida de uma às vezes aparece dentro da outra.'),
    from: x('Bowral, Australia, 2016', 'Bowral, Austrália, 2016'), fate: x('Three came in. Inside them were the pieces of fifteen more. The tests have made another four.', 'Chegaram três. Dentro delas havia peças para mais quinze. Os testes já renderam outras quatro.'), by: 'Taffeta', rev: 1241, keys: x('Left and right arrows pull it apart.', 'As setas para os lados separam.'),
  },
  feather: {
    name: x('Feather', 'Pena'), the: x('a feather', 'uma pena'), warn: x('IT LIKES THE RADIO', 'ELA GOSTA DO RÁDIO'),
    how: x('Drop it from up high. Then turn the radio on.', 'Solte lá do alto. Depois ligue o rádio.'),
    what: x('It changes colour about every two seconds. With music playing within twelve metres, it keeps time.', 'Muda de cor a cada dois segundos, mais ou menos. Com música tocando a até doze metros, ela acompanha o ritmo.'),
    from: x('An old abandoned club in the Philippines', 'Uma casa noturna abandonada, nas Filipinas'), fate: x('In storage. It comes out for the Christmas parties.', 'Guardada no depósito. Sai de lá para as festas de Natal.'), by: 'SansTSkele', rev: 1176, keys: x('The up arrow lifts it and lets go.', 'A seta para cima levanta e solta.'),
  },
}

export const UI = {
  h: x('Lost and found', 'Achados e perdidos'),
  reach: x('Put your hand in the box', 'Enfiar a mão na caixa'), empty: x('The box is empty', 'A caixa ficou vazia'),
  back: x('Back in the box:', 'Devolver à caixa:'), keep: x('Leave on the shelf:', 'Deixar na prateleira:'), grab: x('Take from the shelf:', 'Pegar da prateleira:'),
  radio: x('Radio', 'Rádio'), radioNote: x('only after six', 'só depois das seis'),
  box1: x('LOST AND FOUND', 'ACHADOS E PERDIDOS'), box2: x('done? put it back', 'mexeu? devolve'), shelf: x('may stay here', 'pode ficar aqui'),
  open: x('Read the tag', 'Ler a etiqueta'), shut: x('Turn the tag over', 'Virar a etiqueta'),
  from: x('Found', 'Achado em'), fate: x('Where it went', 'Destino'), by: x('In the log by', 'No registro por'),
  got: x('In your hand:', 'Na sua mão:'),
  here: x('There is a cardboard box on the counter. Put your hand in, feel around, pull something out and play with it. Leave it on the shelf, or put it back in the box.', 'Tem uma caixa de papelão no balcão. Enfie a mão, sinta o que tem lá dentro, puxe uma coisa e mexa nela. Depois deixe na prateleira ou devolva à caixa.'),
  here2: x('With the keyboard: Tab goes from the box to the thing in your hand, its tag, the shelf and the radio. Each thing says which keys move it.', 'Pelo teclado: Tab vai da caixa para o que está na sua mão, a etiqueta, a prateleira e o rádio. Cada coisa diz quais teclas mexem nela.'),
}
export const FOOT = {
  h: x('Whose things these are', 'De quem é cada coisa'),
  p: x('The Foundation keeps a log of things too strange to throw away and too small for a file of their own. These ten are in the first volume. Each entry was added by one person, whose name is on the tag.', 'A Fundação tem um registro de coisas estranhas demais para jogar fora e pequenas demais para ter ficha. Estas dez estão no primeiro volume. Cada entrada foi escrita por uma pessoa, e o nome dela está na etiqueta.'),
  src: x('Read the original log', 'Ler o registro original, em inglês'),
  lic: x('“Log Of Anomalous Items, Vol I”, credited to Sophia Light on the SCP Wiki. The names of the entries come from the page history. CC BY-SA 3.0.', '“Log Of Anomalous Items, Vol I”, com crédito a Sophia Light na SCP Wiki. Os nomes das entradas vêm do histórico da página. CC BY-SA 3.0.'),
  ours: x('Made up for the SCPVerse: the counter, the box, the radio and its tune, the glove, the puns, the reviews in the notebook, what the paper writes about you, and the way each thing looks.', 'Criação do SCPVerse: o balcão, a caixa, o rádio e a música dele, a luva, os trocadilhos, as críticas do caderno, o que o papel escreve sobre você e o desenho de cada coisa.'),
}

/** What the live region says when something happens. */
export const HAPPENS = {
  globe: x('A tiny mushroom cloud rises inside the glass, without a sound.', 'Um cogumelo minúsculo sobe dentro do vidro, sem som nenhum.'),
  can: x('The lid comes off. There is another lid underneath.', 'A tampa sai. Tem outra tampa embaixo.'),
  mirror: x('In the glass, your hand does what it did almost four seconds ago.', 'No vidro, a sua mão faz o que fez há quase quatro segundos.'),
  sharpener: x('The shavings go back up and the pencil grows.', 'As lascas sobem de volta e o lápis cresce.'),
  sharpenerEnd: x('The pencil is whole again, with no point.', 'O lápis está inteiro de novo, sem ponta.'),
  puck: x('The puck slides from one end to the other and does not slow down.', 'O disco desliza de ponta a ponta e não perde velocidade.'),
  ball: x('Each half grew into a whole ball.', 'Cada metade virou uma bola inteira.'),
  feather: x('The feather falls swaying, and changes colour on the way.', 'A pena cai balançando e muda de cor no caminho.'),
}

/** One pun per pipe, C to B. They are ours; the note is in the pun. */
export const PUNS: Record<Lang, string[]> = {
  en: ['Found at last! Long time no C.', 'Filed under the wrong instrument. A D-meaning mistake.', 'Go easy on that one. E’s had a long day.', 'F at first you don’t succeed, blow again.', 'G, thanks. Most people just shake me.', 'I’ll give you an A for effort. It’s this one.', 'Leave me on the shelf and I’ll B quiet.'],
  'pt-BR': ['Anos nesta caixa e ninguém teve dó. Eu tenho: é este.', 'Esse aí emperra. Quando canta, só anda de ré.', 'Mi tira da caixa e já quer que eu cante?', 'Fá favor de soprar sem cuspir.', 'Tanto tempo no escuro, e olha: ainda tenho sol.', 'Perdeu alguma coisa? Procura no lá. Fica logo depois do sol.', 'Si bem me lembro, já me sopraram melhor.'],
}

export interface Seen { kind: string; n?: number; s?: number; a?: string }
type Crit = Record<string, Text[]>
export const CRIT: Crit = {
  dot: [x('A full stop. I can only hope.', 'Um ponto. Final, espero.'), x('Short. The best part is the margin.', 'Curto. O melhor trecho é a margem.')],
  line: [x('One line. The plot goes from left to right.', 'Uma linha. A trama vai da esquerda para a direita.'), x('A dash. Something was about to be said.', 'Um travessão. Alguma coisa ia ser dita.')],
  zero: [x('A zero. That is also the mark.', 'Um zero. É também a nota.'), x('Round. It ends where it began, like my patience.', 'Redondo. Acaba onde começou, como a minha paciência.')],
  mess: [x('Experimental. I suggest another experiment.', 'Experimental. Sugiro outra experiência.'), x('Dense prose. Cut half, then the other half.', 'Prosa densa. Corte metade, depois a outra metade.')],
  tiny: [x('Write bigger. The page does not bite.', 'Escreva maior. A página não morde.')],
  huge: [x('Fills the page and says little. It will sell well.', 'Ocupa a página e diz pouco. Vai vender bem.')],
  fast: [x('Written in {n} seconds. It shows.', 'Escrito em {n} segundos. Dá para notar.')],
  slow: [x('{n} seconds of work. I expected a second chapter.', '{n} segundos de trabalho. Eu esperava um segundo capítulo.')],
  few: [x('Promising. It lacks a beginning, a middle and an end.', 'Promissor. Faltam começo, meio e fim.'), x('I looked for the facts. I am still looking.', 'Procurei os fatos. Ainda procuro.'), x('The characters are flat. So is the paper, I admit.', 'Os personagens são planos. O papel também, admito.')],
  many: [x('{n} strokes. Three would do.', '{n} traços. Três bastavam.'), x('Ambitious. Number the pages, for the rescue team.', 'Ambicioso. Numere as páginas, para a equipe de resgate.')],
  sum: [x('Checked: that is {a}. I now doubt the rest.', 'Conta conferida: dá {a}. Agora duvido do resto.')],
  sumok: [x('The sum is right. The style is not.', 'A conta está certa. O estilo, não.')],
  ask: [x('Good question. Answer it by chapter two.', 'Boa pergunta. Responda até o capítulo dois.')],
  words: [x('Words: {n}. I would keep “{w}”.', 'Palavras: {n}. Eu deixaria “{w}”.'), x('“{w}”. And you left it in?', '“{w}”. E você deixou?'), x('All of it leans on “{w}”. It will not hold.', 'O texto inteiro se apoia em “{w}”. Não aguenta.')],
  word: [x('“{w}”. One word. The sequel could have two.', '“{w}”. Uma palavra. A continuação pode ter duas.'), x('“{w}”, and nothing else. At least it is short.', '“{w}”, e mais nada. Pelo menos é curto.')],
}
/** Words the notebook can read in a finger's handwriting. */
export const READ: Record<Lang, Record<string, string>> = {
  en: { HI: '“Hi.” Direct opening. And then?', LOVE: '“Love.” Worn subject. Try worms.', NO: '“No.” At last, conflict.', SCP: '“SCP.” Cite your source.', ME: '“Me.” An autobiography. Brave and brief.', OK: '“OK.” So is the writing.' },
  'pt-BR': { OI: '“Oi.” Abertura direta. E depois?', AMOR: '“Amor.” Tema gasto. Tente minhocas.', NAO: '“Não.” Enfim, um conflito.', SCP: '“SCP.” Cite a fonte.', EU: '“Eu.” Autobiografia. Corajosa e breve.', OK: '“Ok.” O texto também.' },
}

/** What the folded sheet writes. {o} is a thing with its article, {n} a number. */
export const GOSSIP = {
  head: x('Messages for Bertrand Bartleby', 'Recados para Bertrand Bartleby'),
  at: x('{h}, at the counter.', '{h}, ao balcão.'),
  who: x('One glove on view, cream wool and red rubber, and a blue sleeve. To the rest I cannot swear.', 'Uma só luva à vista, de lã clara e borracha vermelha, e manga azul. Do resto não dou notícia.'),
  none: x('Has done nothing yet but gawp.', 'Por ora, só fez papel de basbaque.'),
  take: x('Prigged {o} from the box, light-fingered as you please.', 'Surrupiou {o} da caixa, com mão de gatuno.'),
  put: x('Set {o} on the shelf, proud as a dog with two tails.', 'Largou {o} na prateleira, com ares de dono.'),
  back: x('Tired of {o} and slung it back.', 'Enfarou-se e devolveu {o}.'),
  globe: x('Shook a globe and blew the place to blazes, cool as you like.', 'Sacudiu um globo e mandou tudo pelos ares, na maior pachorra.'),
  can: x('Had the lids off one tin, {n} of them. Pluck, and no sense.', 'Arrancou tampas de uma lata só: {n}. Brio sem juízo.'),
  mirror: x('Waved at a looking glass like a swell at Ascot.', 'Fez salamaleques a um espelho.'),
  sharpener: x('Ground a mill till a pencil came over stout.', 'Deu à manivela até engordar um lápis.'),
  notebook: x('Wrote bosh in a book and got a wigging for it.', 'Escreveu disparates e levou descompostura.'),
  flute: x('Blew a pipe and stood chaff from it.', 'Soprou um pífaro e ouviu chalaça.'),
  puck: x('Sent a rubber skimming down the counter. Larking.', 'Atirou uma rodela no balcão. Que estroinice.'),
  ball: x('Halved a ball and came out with more balls.', 'Partiu uma bola e ficou com mais bolas.'),
  feather: x('Let a plume fall and stood moonstruck.', 'Soltou uma pluma e ficou no mundo da lua.'),
  radio: x('Set music going in working hours. A regular beano.', 'Pôs música em hora de serviço. Patuscada!'),
  letter: x('Folded my sheet. What cheek!', 'Dobrou a minha folha. Que topete!'),
}
