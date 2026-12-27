// SCP-3008, rebuilt: every word, with who says it. Nobody explains the game: the loudspeaker, the staff, the
// telephone, a note on a bed and the people of the town do the talking.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import type { Kind } from './pv3008-kit'
import { DINNER } from './pv3008-dinner-words'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Who = 'me' | 'pa' | 'staff' | 'phone' | 'nair' | 'rui' | 'yara' | 'caio' | 'novo'
export const NAME: Record<Exclude<Who, 'me'>, Text> = {
  pa: x('Loudspeaker', 'Alto-falante'), staff: x('Staff', 'Funcionário'), phone: x('Telephone', 'Telefone'), nair: x('Nair', 'Nair'), rui: x('Rui', 'Rui'), yara: x('Yara', 'Yara'), caio: x('Caio', 'Caio'), novo: x('Somebody', 'Alguém'),
}
type L = [Who, string, string]
export const SAY = {
  hello: ['pa', 'Welcome to the store. Take your time.', 'Bem-vindos à loja. Fiquem à vontade.'],
  start: ['me', 'Just a lamp, and then I go home.', 'Só uma luminária e eu vou embora.'],
  notyet: ['me', 'I have not got the lamp yet.', 'Ainda não peguei a luminária.'],
  lamp: ['me', 'Got it. Now back to the door.', 'Peguei. Agora é só voltar para a porta.'],
  gone: ['me', 'The door was here.', 'A porta era aqui.'],
  lost: ['pa', 'Customer looking for the exit: please follow the arrows on the floor.', 'Cliente procurando a saída: por favor, siga as setas do chão.'],
  ask: ['me', 'Excuse me, where is the way out?', 'Com licença, onde fica a saída?'],
  blank: ['me', 'He has no face. He walked on as if I were not there.', 'Ele não tem rosto. Seguiu andando como se eu não estivesse aqui.'],
  food: ['me', 'Meatballs. Still hot, and nobody in the kitchen.', 'Almôndegas. Ainda quentes, e ninguém na cozinha.'],
  ate: ['me', 'My arms stopped shaking. I will hold better with food in me.', 'Meus braços pararam de tremer. De barriga cheia eu seguro melhor.'],
  phone1: ['phone', 'Tuesday the spoon behind, thank you, number of the seven, who by the door.', 'Terça a colher atrás, obrigado, número do sete, quem de porta.'],
  words: ['me', 'They are words, but they do not say anything.', 'São palavras, mas não dizem nada.'],
  room: ['me', 'A made bed, a clock, a note. Somebody lived here.', 'Uma cama arrumada, um relógio, um bilhete. Alguém morou aqui.'],
  heavy: ['me', 'Heavy, but I can manage.', 'Pesa, mas dá.'],
  five: ['pa', 'Attention, customers. The store closes in five minutes. Please make your way to the exits.', 'Atenção, clientes. A loja fecha em cinco minutos. Por favor, dirijam-se às saídas.'],
  closed: ['staff', 'The store is now closed. Please exit the building.', 'A loja está fechada. Por favor, saia do prédio.'],
  closed2: ['staff', 'The store has closed. Please make your way out.', 'A loja já fechou. Por favor, dirija-se à saída.'],
  turned: ['me', 'They stopped walking. All of them turned this way.', 'Eles pararam de andar. Todos viraram para cá.'],
  calmn: ['me', 'They are walking past out there. None of them comes in.', 'Eles passam lá fora. Nenhum entra.'],
  gives: ['me', 'It is giving way. I have to lean on it.', 'Está cedendo. Tenho que encostar nela.'],
  fell: ['me', 'It fell. I have to stand it up again.', 'Caiu. Tenho que levantar de novo.'],
  dawn: ['me', 'The lights are back. They left as if nothing had happened.', 'As luzes voltaram. Eles foram embora como se nada tivesse acontecido.'],
  hammer: ['me', 'A hammer. Somebody is building something, over there.', 'Martelo. Tem alguém construindo alguma coisa, para aquele lado.'],
  phone2: ['phone', 'The exit behind the exit, turn, turn, Tuesday, the exit is after the next.', 'A saída atrás da saída, vira, vira, terça, a saída fica depois do próximo.'],
  phone3: ['phone', 'Is after. Is after. Is after. Is after.', 'Fica depois. Fica depois. Fica depois. Fica depois.'],
  late: ['me', 'I was listening for hours. It is almost ten.', 'Fiquei horas ouvindo. São quase dez.'],
  glow: ['me', 'That light above the shelves is people. Run.', 'Aquela luz por cima das estantes é gente. Corre.'],
  here: ['nair', 'Over here! Run! We are holding it open!', 'Aqui! Corre! A gente está segurando aberto!'],
  stop: ['rui', 'Stop there. Show your face at the hole.', 'Para aí. Mostra o rosto no buraco.'],
  eyes: ['rui', 'Two eyes, one mouth. Open up, Yara!', 'Dois olhos, uma boca. Abre, Yara!'],
  town: ['nair', 'This is Exchange. It was written on the sign, so it became the name.', 'Aqui é a vila das Trocas. Estava escrito na placa, ficou o nome.'],
  thin: ['nair', 'That wall is thin. Bring something heavy and set it on the chalk.', 'Aquela parede está fina. Traz alguma coisa pesada e põe em cima do giz.'],
  good: ['nair', 'That will hold. Sit down, there is food.', 'Essa aguenta. Senta, tem comida.'],
  cook: ['yara', 'Eat. The restaurant fills up again at night. Nobody knows who cooks.', 'Come. O restaurante se enche de novo de noite. Ninguém sabe quem cozinha.'],
  shelf: ['caio', 'I came for a bookcase. That was two years ago.', 'Vim comprar uma estante. Faz dois anos.'],
  towns: ['rui', 'There are some twenty towns. Checkouts, Aisle 630, Trolleys. Trolleys is gone.', 'Tem umas vinte vilas. Caixas, Corredor 630, Carrinhos. Carrinhos não existe mais.'],
  holes: ['nair', 'Through the holes you can push them with the broom. They fold. But a folded one calls more.', 'Pelos buracos dá para empurrar eles com a vassoura. Eles dobram. Só que dobrado chama mais.'],
  walls: ['rui', 'Everybody to a wall!', 'Cada um numa parede!'],
  help1: ['yara', 'This one is giving way! Lean here!', 'Esta está cedendo! Encosta aqui!'],
  help2: ['caio', 'Over here! It is coming in!', 'Aqui! Está entrando!'],
  folded: ['nair', 'It folded. Tomorrow somebody has to carry it away.', 'Dobrou. Amanhã alguém tem que levar embora.'],
  held: ['nair', 'Morning. Now they do not even see us.', 'Amanheceu. Agora eles nem enxergam a gente.'],
  calmt: ['nair', 'They will walk around all night. Nobody touches the walls today. You can sleep.', 'Eles vão andar em volta a noite toda. Hoje ninguém encosta nas paredes. Pode dormir.'],
  carry: ['nair', 'Leave a folded one here and tomorrow there will be thirty. Help me take these to Pickup.', 'Se deixar um dobrado aqui, amanhã vêm trinta. Me ajuda a levar para a Retirada.'],
  tills: ['nair', 'They say the way out shows up among the checkouts. Never twice in the same place.', 'Dizem que a saída aparece no meio dos caixas. Nunca duas vezes no mesmo lugar.'],
  pile: ['me', 'There are hundreds. All of them with the same shirt.', 'São centenas. Todos com a mesma camisa.'],
  there: ['nair', 'Look. Over there, at the end. That is the way out.', 'Olha. Lá no fim. É a saída.'],
  choose: ['nair', 'Go, if you want to. Do not take your eyes off it. I am going back, there are people waiting for me.', 'Vai, se quiser. Não tira o olho dela. Eu vou voltar, tem gente me esperando.'],
  bye: ['pa', 'Attention, customers. The store closes in five minutes. Thank you for your visit.', 'Atenção, clientes. A loja fecha em cinco minutos. Obrigado pela visita.'],
  fades: ['me', 'It is fading. I have to keep looking at it.', 'Está sumindo. Tenho que olhar para ela.'],
  lostit: ['me', 'I looked away. When I turned back, it was bookcases.', 'Olhei para o lado. Quando virei de novo, eram estantes.'],
  back: ['nair', 'You came back. Get in, quickly.', 'Você voltou. Entra, rápido.'],
  yours: ['rui', 'Then the hole is yours tonight. You know the question.', 'Então hoje o buraco é seu. Você já sabe a pergunta.'],
  newone: ['novo', 'Hello? Is anybody there? I only came for a lamp.', 'Oi? Tem alguém aí? Eu só vim comprar uma luminária.'],
  // when somebody stands still for long
  hWalk: ['pa', 'Customer in the aisle: your left thumb walks and your right thumb looks. Touch a thing to use it.', 'Cliente parado no corredor: o polegar esquerdo anda e o direito olha. Toque numa coisa para usar.'],
  hWalkK: ['pa', 'Customer in the aisle: walk with W, A, S and D and look with the mouse. E uses what is in front of you.', 'Cliente parado no corredor: ande com W, A, S e D e olhe com o mouse. E usa o que está na sua frente.'],
  hArrow: ['pa', 'Customer: the arrows on the floor know the way.', 'Cliente: as setas do chão sabem o caminho.'],
  hBlock: ['me', 'The bookcase, the sofa, the dresser. Anything heavy, on the chalk marks.', 'A estante, o sofá, a cômoda. Qualquer coisa pesada, em cima das marcas de giz.'],
  hHold: ['me', 'The one that shakes. I have to stand against it.', 'A que está balançando. Tenho que ficar contra ela.'],
  ...DINNER, // only said with ?cap=1
} satisfies Record<string, L>
export type Say = keyof typeof SAY
export const line = (k: Say, L0: Lang) => ({ who: SAY[k][0] as Who, text: SAY[k][L0 === 'en' ? 1 : 2] as string })

const THING: Partial<Record<Kind, Text>> = {
  estante: x('the bookcase', 'a estante'), estante2: x('the bookcase', 'a estante'), sofa: x('the sofa', 'o sofá'), poltrona: x('the armchair', 'a poltrona'), roupeiro: x('the wardrobe', 'o guarda-roupa'), comoda: x('the dresser', 'a cômoda'), mesa: x('the table', 'a mesa'), cadeira: x('the chair', 'a cadeira'),
  luminaria: x('the floor lamp', 'a luminária'), planta: x('the plant', 'a planta'), criado: x('the bedside table', 'o criado-mudo'), caixas: x('the boxes', 'as caixas'), carrinho: x('the trolley', 'o carrinho'), muro: x('the wall', 'a parede'), muro2: x('the wall', 'a parede'), dobrado: x('the folded one', 'o dobrado'),
}
export const thing = (k: Kind, L0: Lang) => (THING[k] ?? THING.caixas!)[L0]

/** The minute each evening starts again at, after being caught: the game sets the clock with it, the card says it. */
export const DUSK = { n1: 1295, x2: 1310, n2: 1315, n3: 1310 }
export const at = (cp: string) => { const m = DUSK[cp as keyof typeof DUSK] ?? DUSK.n2; return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` }
export const T = {
  en: {
    lead: 'You went in for a lamp. The shop has no end.', go: 'Go into the store', on: 'Go back to where I slept', read: 'Read it instead of walking', cv: 'The shop, through your eyes. W, A, S and D walk, the up and down arrows walk too, the left and right arrows turn your head, E uses what is in front of you, R turns what you are carrying.',
    take: 'Take {x}', put: 'Put it here', drop: 'Put down {x}', lampT: 'Take the lamp', eat: 'Eat', phone: 'Answer', read1: 'Read the note', bed: 'Lie down and wait', hold: 'Lean on it', up: 'Stand it up again', broom: 'Push with the broom', face: 'Show your face', ask: 'Ask for the way out', door: 'Leave', page: 'Open the notebook', talk: 'Talk to {x}', carry: 'Pick up the folded one', pile: 'Leave it here', sleep: 'Sleep', out: 'Go out', askface: '“Show your face.”', nofit: 'It does not fit here', way: 'The way out', rot: 'Turn',
    walk: 'Walk forward', shut: 'Close', turn: 'Turn round',
    note: ['To whoever finds this bed', 'I slept here for six nights. By day they do not care about you. At ten the lights go off, and then they do.', 'Block the front with heavy things, on the chalk marks. If one shakes, lean on it until they stop.', 'Today I am going to look for people. If I do not come back, the bed is yours. W.'],
    p1: ['Day 9', 'I counted bookcases up to four hundred and stopped. The shop changes places when nobody is looking.', 'Yesterday I heard a hammer. They do not hammer. A hammer is people.', 'If the telephone rings, let it ring.'],
    p2: ['Day 40', 'Here in Exchange we compared what we remember. Caio has never heard of the Statue of Liberty. For Yara, nobody ever built a space station.', 'I think each of us came in through a door in a different world. That is why nobody comes looking.'],
    p3: ['Day 71', 'I saw the way out. White, at the end of the checkouts.', 'I looked back to call the others. When I turned round again, it was bookcases.', 'It only stays while somebody is looking at it. Next time I will not look back.'],
    chalk: 'EXCHANGE, THIS WAY. DO NOT ANSWER THE PHONE.',
    woke: 'You woke up in the same bed. The clock says {h}.', wokeT: 'You woke up in Exchange, on the same mattress. The clock says {h}.', wokeP: 'You woke up under the telephone. The clock says {h}.', wokeX: 'You woke up beside the pile. The clock says {h}, and the white door is there again.',
    why: { fell: '{X} gave way with nobody leaning on it. They came in through there.', open: 'The front was open. They walked in, in no hurry.', out: 'It was past ten and you were still in the aisles.', slow: 'You stopped in the aisle, and they do not stop.' },
    mark: ['A badge with no name is pinned to your shirt. You did not put it there.', 'Your shirt is the same colour as theirs now.'], again: 'Get up', calmA: 'Get up, with the staff standing still tonight',
    outT: 'Record of exit no. 15', outL: ['Walked out of the main door at 22:00 with a notebook that belonged to somebody else.', 'Says it was three days. Asked three times for the time.', 'Spoke of a town made of shelves, and of a woman called Nair.', 'Spoke of very polite staff. Refused to describe their faces.', 'Asked us to leave the light on.'], outS: 'Containment site of the store', pill: 'Take the medicine', outE: 'You went in for a lamp. They did not have the one you wanted.', outA: 'Go into the store', outB: 'Go back to the night of the white door',
    resT: 'People of Exchange', resY: 'You', resP: 'Almost every week somebody turns up on the other side with a lamp in their hand. You look through the hole and ask to see a face. Then you open.', resA: 'Start again, from the entrance', resB: 'Go back to the night of the white door',
    stT: 'Happy to help', stP: ['You walk the aisles. Your feet hurt a little, and then they do not.', 'A customer stops you and asks where the way out is.', 'You have nothing to answer with.'], stA: 'The store is now closed.', stB: 'Wake up before this', stN: 'Please exit the building.',
    paused: 'The page is too small to walk in. You can read it instead.',
    signs: { salas: 'LIVING ROOMS', quartos: 'BEDROOMS', estantes: 'BOOKCASES', roupeiros: 'WARDROBES', cozinhas: 'KITCHENS', luminarias: 'LIGHTING', estoque: 'WAREHOUSE', mesas: 'TABLES', plantas: 'PLANTS', '!trocas': 'EXCHANGE', '!retirada': 'PICKUP', '!caixas': 'CHECKOUTS', '!saida': 'EXIT', '!comida': 'RESTAURANT', '!entrada': 'ENTRANCE', '~vaga': 'ROOM, 30 M²', '~giz': 'EXCHANGE, THIS WAY' } as Record<string, string>,
    cc: { bang: 'a row of lights goes off', off: 'the last lights go off', on: 'the lights come back', pound: 'pounding on the furniture', steps: 'heavy steps', ring: 'a telephone rings', fall: 'furniture falls', fold: 'something folds, like cardboard', hammer: 'hammering', chime: 'loudspeaker chime', doors: 'glass doors' },
  },
  'pt-BR': {
    lead: 'Você entrou para comprar uma luminária. A loja não acaba.', go: 'Entrar na loja', on: 'Voltar para onde eu dormi', read: 'Ler em vez de andar', cv: 'A loja, pelos seus olhos. W, A, S e D andam, as setas para cima e para baixo também, as setas dos lados viram a cabeça, E usa o que está na sua frente, R gira o que você carrega.',
    take: 'Pegar {x}', put: 'Pôr aqui', drop: 'Largar {x}', lampT: 'Pegar a luminária', eat: 'Comer', phone: 'Atender', read1: 'Ler o bilhete', bed: 'Deitar e esperar', hold: 'Encostar', up: 'Levantar de novo', broom: 'Empurrar com a vassoura', face: 'Mostrar o rosto', ask: 'Perguntar pela saída', door: 'Sair', page: 'Abrir o caderno', talk: 'Falar com {x}', carry: 'Pegar o dobrado', pile: 'Deixar aqui', sleep: 'Dormir', out: 'Sair', askface: '“Mostra o rosto.”', nofit: 'Não cabe aqui', way: 'A saída', rot: 'Girar',
    walk: 'Andar para a frente', shut: 'Fechar', turn: 'Virar para trás',
    note: ['Para quem achar esta cama', 'Dormi aqui seis noites. De dia eles não ligam para você. Às dez a luz apaga, e aí eles ligam.', 'Tapa a frente com coisa pesada, em cima das marcas de giz. Se uma balançar, encosta nela até eles pararem.', 'Hoje vou procurar gente. Se eu não voltar, a cama é sua. W.'],
    p1: ['Dia 9', 'Contei estantes até quatrocentos e parei. A loja muda de lugar quando ninguém está olhando.', 'Ontem ouvi um martelo. Eles não martelam. Martelo é gente.', 'Se o telefone tocar, deixa tocar.'],
    p2: ['Dia 40', 'Aqui nas Trocas a gente comparou o que lembra. O Caio nunca ouviu falar da Estátua da Liberdade. Para a Yara, ninguém construiu estação espacial.', 'Acho que cada um entrou por uma porta de um mundo diferente. Por isso ninguém vem procurar.'],
    p3: ['Dia 71', 'Vi a saída. Branca, no fim dos caixas.', 'Olhei para trás para chamar os outros. Quando virei de novo, eram estantes.', 'Ela só fica enquanto alguém olha para ela. Da próxima vez eu não olho para trás.'],
    chalk: 'TROCAS, POR AQUI. NÃO ATENDA O TELEFONE.',
    woke: 'Você acordou na mesma cama. O relógio marca {h}.', wokeT: 'Você acordou nas Trocas, no mesmo colchão. O relógio marca {h}.', wokeP: 'Você acordou embaixo do telefone. O relógio marca {h}.', wokeX: 'Você acordou ao lado da pilha. O relógio marca {h}, e a porta branca está lá de novo.',
    why: { fell: '{X} cedeu sem ninguém encostado. Eles entraram por ali.', open: 'A frente estava aberta. Eles entraram andando, sem pressa.', out: 'Passou das dez e você ainda estava nos corredores.', slow: 'Você parou no corredor, e eles não param.' },
    mark: ['Tem um crachá sem nome preso na sua camisa. Não foi você que pôs.', 'Sua camisa agora é da mesma cor que a deles.'], again: 'Levantar', calmA: 'Levantar, com os funcionários parados esta noite',
    outT: 'Registro de saída nº 15', outL: ['Saiu andando pela porta principal às 22:00, com um caderno que era de outra pessoa.', 'Diz que foram três dias. Perguntou as horas três vezes.', 'Falou de uma vila feita de estantes e de uma mulher chamada Nair.', 'Falou de funcionários muito educados. Não quis descrever o rosto deles.', 'Pediu para deixar a luz acesa.'], outS: 'Sítio de contenção da loja', pill: 'Tomar o remédio', outE: 'Você entrou para comprar uma luminária. Não tinha a que você queria.', outA: 'Entrar na loja', outB: 'Voltar para a noite da porta branca',
    resT: 'Moradores das Trocas', resY: 'Você', resP: 'Quase toda semana aparece alguém do outro lado com uma luminária na mão. Você olha pelo buraco e pede para ver o rosto. Aí você abre.', resA: 'Começar de novo, pela entrada', resB: 'Voltar para a noite da porta branca',
    stT: 'Posso ajudar?', stP: ['Você anda pelos corredores. Os pés doem um pouco, depois não doem mais.', 'Um cliente para você e pergunta onde fica a saída.', 'Você não tem com o que responder.'], stA: 'A loja está fechada.', stB: 'Acordar antes disso', stN: 'Por favor, saia do prédio.',
    paused: 'A tela é pequena demais para andar por aqui. Dá para ler.',
    signs: { salas: 'SALAS', quartos: 'QUARTOS', estantes: 'ESTANTES', roupeiros: 'GUARDA-ROUPAS', cozinhas: 'COZINHAS', luminarias: 'LUMINÁRIAS', estoque: 'ESTOQUE', mesas: 'MESAS', plantas: 'PLANTAS', '!trocas': 'TROCAS', '!retirada': 'RETIRADA', '!caixas': 'CAIXAS', '!saida': 'SAÍDA', '!comida': 'RESTAURANTE', '!entrada': 'ENTRADA', '~vaga': 'QUARTO DE 30 M²', '~giz': 'TROCAS, POR AQUI' } as Record<string, string>,
    cc: { bang: 'uma fileira de luzes apaga', off: 'as últimas luzes apagam', on: 'as luzes voltam', pound: 'batidas nos móveis', steps: 'passos pesados', ring: 'um telefone toca', fall: 'móvel caindo', fold: 'alguma coisa dobra, como papelão', hammer: 'martelo', chime: 'sinal do alto-falante', doors: 'portas de vidro' },
  },
}
export type Words = (typeof T)['en']
export type CC = keyof Words['cc']
export const both = (k: CC) => ({ en: T.en.cc[k], 'pt-BR': T['pt-BR'].cc[k] })

export const HERE: Text[] = [
  x('You are inside a furniture shop with no end. By day you walk, carry furniture and find a place to sleep. At ten the lights go off and the staff come.', 'Você está dentro de uma loja de móveis sem fim. De dia você anda, carrega móveis e acha um lugar para dormir. Às dez as luzes apagam e os funcionários vêm.'),
  x('Mouse and keyboard: click the picture and the mouse looks around; Esc lets it go. W, A, S and D walk, Shift runs, E or a click uses what is in the middle of the picture. The left and right arrows turn your head, for whoever plays without a mouse.', 'Mouse e teclado: clique na imagem e o mouse passa a olhar em volta; Esc solta. W, A, S e D andam, Shift corre, E ou um clique usa o que está no meio da imagem. As setas dos lados viram a cabeça, para quem joga sem mouse.'),
  x('Carrying furniture: the outline on the floor shows where it will stay. The right button or R turns it. If the outline is red, it does not fit there.', 'Carregando um móvel: o contorno no chão mostra onde ele vai ficar. O botão direito ou R gira. Se o contorno estiver vermelho, ali não cabe.'),
  x('On a phone: the left thumb, anywhere on that half, walks, and pushed past the ring it runs. The right thumb looks. Touch a thing, or the round button, to use it.', 'No celular: o polegar esquerdo, em qualquer ponto daquela metade, anda, e passando do anel ele corre. O polegar direito olha. Toque numa coisa, ou no botão redondo, para usar.'),
  x('The painted arrows lead to where something happens. If you are caught, you wake up at the same dusk. In calm mode nobody chases you.', 'As setas pintadas levam aonde alguma coisa acontece. Se pegarem você, você acorda no mesmo fim de tarde. No modo calmo ninguém corre atrás de você.'),
]
