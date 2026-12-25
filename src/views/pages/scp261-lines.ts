// SCP-261: every word on the page that is not on a product. The machine is mute: the only voice is the Food Safety
// officer on the speaker, who writes down what comes out, as the procedures ask. pesquisa/falas/261.json holds SAY.
import type { Text } from '../../ui/scp-page'
import { x } from './scp261-kit'

export const SAY = {
  hello: x('Food Safety here, on the speaker. You buy, you open. I write it down.', 'Aqui é a Segurança Alimentar, no alto-falante. Você compra, você abre. Eu anoto.'),
  slot: x('The coin goes in the slot, on the right.', 'A moeda vai na fenda, do lado direito.'),
  three: x('Now three numbers. Any three.', 'Agora três números. Quaisquer três.'),
  open: x('Pull on the packet. It opens its own way.', 'Puxe a embalagem. Cada uma abre do seu jeito.'),
  numbers: x('Everybody looks for a pattern in the numbers. There is none. We checked.', 'Todo mundo procura uma lógica nos números. Não tem. Nós conferimos.'),
  much: x('No more than five hundred yen at a time, please. Too much money confuses it.', 'Mais de quinhentos ienes de uma vez, não. Dinheiro demais confunde a máquina.'),
  fast: x('Slow down. Two purchases that close together, and it starts making things up.', 'Devagar. Duas compras tão juntas assim, e ela começa a inventar.'),
  hot: x('Do you hear that? It needs a rest. Move the clock on. I will wait two hours if you will.', 'Está ouvindo isso? Ela precisa descansar. Adiante o relógio. Se você esperar duas horas, eu espero.'),
  unplug: x('You pulled the plug? It will sell anyway. It only gets worse faster.', 'Você tirou da tomada? Ela vende do mesmo jeito. Só piora mais depressa.'),
  yen: x('Yen only. People have tried everything.', 'Só iene. Já tentaram de tudo.'),
  knock: x('Hollow, yes. We had a key made and opened it. There has never been any food in there.', 'É oca, sim. Fizemos uma chave e abrimos. Nunca teve comida aí dentro.'),
  string: x('I can see the string.', 'Eu estou vendo o barbante.'),
  danger: x('Not that one. Leave it shut and put it in my drawer. You will have your money back.', 'Esse não. Deixe fechado e ponha na minha gaveta. Eu devolvo o seu dinheiro.'),
  taken: x('Thank you. That is what the drawer is for.', 'Obrigada. É para isso que a gaveta existe.'),
  rested: x('Two hours. It has gone quiet. You can go on.', 'Duas horas. Ela sossegou. Pode continuar.'),
  ten: x('That was ten. Ten a day, that is the rule. And look, it seems to know.', 'Foram dez. São dez por dia, é a regra. E olhe, parece que ela sabe.'),
  enough: x('That is it. It has had enough of us.', 'Pronto. Ela cansou da gente.'),
  tape: x('Put it up where the old tape is. It has been there before.', 'Cole onde está a fita velha. Esse aviso já esteve aí.'),
  out: x('Everyone out. Walk, please. Leave the door open.', 'Todo mundo para fora. Andando, por favor. Deixem a porta aberta.'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY

export const T = {
  name: x('Pan-dimensional Vending Machine', 'Máquina de Vendas Pandimensional'),
  stage: x('The break room, with the machine', 'A copa, com a máquina'),
  dish: x('Your change', 'O seu troco'), pad: x('Keypad', 'Teclado'), key: x('Key', 'Tecla'),
  coin: { '1': x('1 yen coin', 'Moeda de 1 iene'), '10': x('10 yen coin', 'Moeda de 10 ienes'), '100': x('100 yen coin', 'Moeda de 100 ienes'), '500': x('500 yen coin', 'Moeda de 500 ienes'), '1000': x('1,000 yen note', 'Nota de 1.000 ienes'), string: x('100 yen coin on a string', 'Moeda de 100 ienes com barbante'), other: x('A quarter dollar', 'Moeda de um real'), '0': x('Zero yen coin', 'Moeda de zero iene') },
  ret: x('Coin return button', 'Botão de devolver moeda'), cup: x('Take the coins from the return', 'Pegar as moedas da gavetinha'), cupNone: x('Coin return, empty', 'Gavetinha de troco, vazia'),
  flap: x('Lift the flap', 'Levantar a portinhola'), flapNone: x('Delivery flap, nothing there', 'Portinhola, nada ali'), body: x('Knock on the machine', 'Bater na máquina'), pull: x('Pull the string', 'Puxar o barbante'),
  clock: x('Move the clock on: let it rest for two hours', 'Adiantar o relógio: deixar ela descansar duas horas'), plug: x('Pull the plug', 'Tirar da tomada'), plugIn: x('Plug it back in', 'Pôr de volta na tomada'),
  sheet: x('Item record', 'Registro de itens'), cols: [x('no.', 'nº'), x('since', 'espera'), x('yen', 'ienes'), x('item', 'item')], first: x('1st', '1ª'), shut: x('not opened', 'fechado'), wait: x('in the machine', 'na máquina'), off: x('unplugged', 'sem tomada'), seized: x('confiscated, refunded', 'apreendido, devolvido'), see: x('See the record', 'Ver o registro'), hide: x('Put the sheet back', 'Devolver a folha'),
  pick: x('Pick one up again.', 'Pegue qualquer uma de novo.'), toMachine: x('Back to the machine', 'Voltar à máquina'),
  shelf: x('Packets on the counter', 'Embalagens no balcão'), keep: x('Leave it on the counter', 'Deixar no balcão'), drawer: x('Put it in the safety drawer', 'Pôr na gaveta da Segurança'),
  oursShort: x('Made up by SCPVerse. From {p}.', 'Invenção do SCPVerse. Veio de {p}.'),
  ours: x('Made up by SCPVerse. From {p}, {l}.', 'Invenção do SCPVerse. Veio de {p}, {l}.'), file: x('Really came out of it: it is in the file.', 'Saiu dela de verdade: está na ficha.'), log: x('Really came out of it: it is in the experiment log.', 'Saiu dela de verdade: está no registro de testes.'),
  start: x('Put a coin in the slot.', 'Ponha uma moeda na fenda.'), dial: x('Now any three numbers.', 'Agora três números, quaisquer.'), credit: x('{n} yen in', '{n} ienes dentro'), no: x('no.', 'nº'),
  poor: x('Three numbers and no money. It waits, politely.', 'Três números e nenhum dinheiro. Ela espera, com educação.'),
  back: x('It gives the money back.', 'Ela devolve o dinheiro.'), foreign: x('It drops straight into the return.', 'Caiu direto na gavetinha.'), full: x('It takes no more until you choose.', 'Ela não aceita mais nada até você digitar.'), nothing: x('Nothing in there, nothing comes out.', 'Não tinha nada dentro, não saiu nada.'),
  zero: x('You asked for change and had put nothing in. A coin of zero yen drops out.', 'Você pediu troco sem ter posto nada. Cai uma moeda de zero iene.'), zeroSrc: x('It did this to them too: experiment log.', 'Fez isso com eles também: registro de testes.'),
  got: x('You take it back.', 'Você pega de volta.'), stringOut: x('The coin comes back out. The yen it was worth stayed in.', 'A moeda sai inteira. O valor dela ficou lá dentro.'), knock: x('It sounds like an empty cupboard.', 'Parece um armário vazio.'),
  work: [x('Something in there makes up its mind.', 'Alguma coisa lá dentro se decide.'), x('A hum, a pause, and a weight looking for the way down.', 'Um zumbido, uma pausa e um peso procurando o caminho de descer.'), x('It shakes. This is not the noise of a spring.', 'Ela treme. Isso não é barulho de mola.'), x('It bangs from the inside. Light comes through the door seam.', 'Batem por dentro. Sai luz pela fresta da porta.')],
  fell: x('Something fell. Lift the flap.', 'Caiu alguma coisa. Levante a portinhola.'), more: x('There is more in the tray.', 'Tem mais coisa na bandeja.'),
  unplugged: x('The hum stops. The keys still answer.', 'O zumbido para. As teclas continuam respondendo.'), plugged: x('The hum comes back.', 'O zumbido volta.'),
  resting: x('Nobody touches it. The light in the window goes round.', 'Ninguém encosta nela. A luz da janela dá a volta.'),
  shutTry: x('It does not open for you.', 'Não abre para você.'),
  no3: x('It is warm, it hums, and every drawing on it is a warning.', 'Está morna, zumbe, e todo desenho nela é um aviso.'),
  spit: x('Nobody pressed anything. Your coins come back, one by one, and a sheet of paper slides into the tray.', 'Ninguém apertou nada. As suas moedas voltam, uma por uma, e uma folha de papel escorrega na bandeja.'),
  honeyed: x('The money comes back. Then, from the slot below, honey. A great deal of honey.', 'O dinheiro volta. E da abertura de baixo sai mel. Muito mel.'),
  sign: x('A sign, by hand, in Japanese: out of order. It is the last thing it will sell today.', 'Um aviso feito à mão, em japonês: fora de serviço. É a última coisa que ela vende hoje.'),
  signTyped: x('Pinned to it, a typed slip: “Service required.”', 'Preso nele, um papelzinho datilografado: “Precisa de assistência.”'),
  stick: x('Tape it to the machine', 'Colar na máquina'), signName: x('A sheet of paper', 'Uma folha de papel'),
  again: x('Peel the sign off', 'Descolar o aviso'), againAir: x('Open the window and go back in', 'Abrir a janela e voltar'),
  verbs: { can: x('Pull the ring', 'Puxar o anel'), bottle: x('Twist the cap', 'Girar a tampinha'), bag: x('Tear it open', 'Rasgar o saco'), box: x('Lift the lid', 'Levantar a tampa'), tube: x('Twist the top', 'Girar a ponta'), cup: x('Peel the foil', 'Puxar o papel-alumínio'), wrap: x('Tear the wrapper', 'Rasgar o papel'), jar: x('Unscrew the lid', 'Abrir o pote'), net: x('Undo the bow', 'Desfazer o laço') },
}
export const END = {
  calm: { h: x('Out of order', 'Fora de serviço'), p: [x('When they found it, in an alley behind a shopping centre in Yokohama, it had a sign just like this one taped to the door. By hand, in Japanese. Nobody in the neighbourhood knew who had put it there.', 'Quando acharam a máquina, num beco atrás de um shopping em Yokohama, ela tinha um aviso igual a este colado na porta. À mão, em japonês. Ninguém do bairro sabia quem tinha posto.'), x('That much is in the file. That the machine itself hands out the sign is our guess.', 'Isso está na ficha. Que a própria máquina entrega o aviso é palpite nosso.')] },
  honey: { h: x('Service required', 'Precisa de assistência'), p: [x('You pushed it: too soon, too much, or with no power. In the log it once filled itself with honey, gave the money back with a typed note, and only worked again after several hours of cleaning.', 'Você forçou: cedo demais, dinheiro demais ou sem tomada. No registro, uma vez ela se encheu de mel, devolveu o dinheiro com um bilhete datilografado e só voltou a funcionar depois de horas de limpeza.'), x('The sign is our guess: it was found with one like it.', 'O aviso é palpite nosso: ela foi achada com um igual.')] },
  air: { h: x('The room smells of orange', 'A sala cheira a laranja'), p: [x('That can was made for another air. In the file, two researchers died opening one, and the tests stopped there. The place smelled of citrus for days.', 'Aquela lata foi feita para outro ar. Na ficha, dois pesquisadores morreram ao abrir uma, e os testes pararam ali. O lugar cheirou a cítrico por dias.'), x('You were told in time, and there was a drawer. The machine, for its part, did not get a scratch.', 'Avisaram você a tempo, e havia uma gaveta. A máquina, por sua vez, não ganhou um arranhão.')] },
} as const
export const NOTE = {
  nums: x('Numbers typed: {n}. They had nothing to do with anything.', 'Números digitados: {n}. Não tiveram a ver com nada.'),
  slow: x('You gave it time, and it was almost kind.', 'Você deu tempo a ela, e ela foi quase gentil.'), rough: x('The closer together the purchases, the less it looked like food.', 'Quanto mais juntas as compras, menos parecia comida.'), rest: x('It got better after a rest. That is in the log too.', 'Melhorou depois de descansar. Isso também está no registro.'),
}
