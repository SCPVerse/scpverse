// SCP-1499: every word on the page. The voices are in pesquisa/falas/1499.json, with the same texts.
import type { Text } from '../../ui/scp-page'
import type { Tell } from './scp1499-land'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** doc: the doctor at the radio, who only knows what she hears · guard: a watchman at the station, on the telephone */
export type Who = 'doc' | 'guard'
export const WHO: Record<Who, Text> = { doc: x('Doctor', 'Doutora'), guard: x('Station watchman, on the phone', 'Segurança da estação, ao telefone') }

export const LINES = {
  chin: { by: 'doc', ...x('Bring the mask up from your chin and hold it for a second. I’ll be on the radio.', 'Sobe a máscara pelo queixo e segura um segundo. Eu fico no rádio.') },
  loose: { by: 'doc', ...x('It didn’t seal, so you’re still here. Hold it for a whole second.', 'Não vedou, por isso você continua aqui. Segura um segundo inteiro.') },
  seal: { by: 'doc', ...x('Sealed? Count to one. I can hear you breathing.', 'Vedou? Conta até um. Estou ouvindo você respirar.') },
  only: { by: 'doc', ...x('I only have the sound here. Tell me what is in front of you.', 'Daqui só tenho o som. Me diga o que tem na sua frente.') },
  cubes: { by: 'doc', ...x('Hollow cubes. The one before you said that too, and took the mask off in there.', 'Cubos ocos. Quem foi antes falou a mesma coisa, e tirou a máscara aí dentro.') },
  steps: { by: 'doc', ...x('I hear footsteps under you, and they aren’t yours. Take the mask off.', 'Estou ouvindo passos embaixo de você, e não são seus. Tira a máscara.') },
  back: { by: 'doc', ...x('Off and back. Same chair, six minutes later.', 'Tirou, voltou. Mesma cadeira, seis minutos depois.') },
  again: { by: 'doc', ...x('The place over there is waiting where you left it. Put it on again.', 'O lugar de lá ficou esperando onde você parou. Põe de novo.') },
  chalk: { by: 'doc', ...x('Look at the ground. Is that your chalk mark?', 'Olha para o chão. É a sua marca de giz?') },
  last: { by: 'doc', ...x('Somebody else wore it after you. You start where they stopped.', 'Outra pessoa usou depois de você. Você começa onde ela parou.') },
  long: { by: 'doc', ...x('It has been in the box since you took it off. The place should be the same.', 'Ela ficou na caixa desde que você tirou. O lugar deve ser o mesmo.') },
  down: { by: 'doc', ...x('Eighteen steps down. I counted yours.', 'Dezoito degraus para baixo. Contei os seus passos.') },
  out: { by: 'doc', ...x('The echo is gone. Are you outside?', 'O eco sumiu. Você saiu?') },
  quiet: { by: 'doc', ...x('They stopped talking. So did you.', 'Eles pararam de falar. Você também.') },
  seen: { by: 'doc', ...x('What happened? I heard somebody run, and it wasn’t you.', 'O que houve? Ouvi alguém correr, e não foi você.') },
  afraid: { by: 'doc', ...x('That one ran from you too?', 'Esse também correu de você?') },
  towers: { by: 'doc', ...x('Two rows of towers, evenly spaced. I’m drawing them.', 'Duas fileiras de torres, com a mesma distância. Estou desenhando.') },
  dots: { by: 'doc', ...x('Little bumps on the ground, in a line. Noted.', 'Bolinhas no chão, em linha. Anotei.') },
  two: { by: 'doc', ...x('Two of them, holding on to each other. Are they fighting?', 'Dois deles, agarrados um no outro. Estão brigando?') },
  blades: { by: 'doc', ...x('Blades in a row, and only one person fits at a time. Noted.', 'Lâminas em fila, e só passa um de cada vez. Anotei.') },
  bridge: { by: 'doc', ...x('Your steps sound hollow now. Is it a bridge?', 'Seus passos ficaram ocos. É uma ponte?') },
  pit: { by: 'doc', ...x('Lines at the bottom of the pit, in pairs, and they don’t end. Noted.', 'Linhas no fundo do fosso, de duas em duas, sem fim. Anotei.') },
  hide: { by: 'doc', ...x('Nowhere to hide on a bridge? The mask is a way to hide.', 'Não tem onde se esconder na ponte? Tirar a máscara também esconde.') },
  great: { by: 'doc', ...x('The great tower. Go in by the small door, on the right.', 'A torre grande. Entra pela porta pequena, à direita.') },
  same: { by: 'doc', ...x('Wait. They are all on the same note.', 'Espera. Eles estão no mesmo tom.') },
  crowd: { by: 'doc', ...x('All of them facing the same side. Waiting for what?', 'Todos virados para o mesmo lado. Esperando o quê?') },
  only2: { by: 'doc', ...x('Something heavy is coming in. Stay at the door. You are only there to look.', 'Tem uma coisa pesada chegando. Fica na porta. Você só está aí para olhar.') },
  stop: { by: 'doc', ...x('They stopped. All at once.', 'Pararam. Todos de uma vez.') },
  off: { by: 'doc', ...x('Take it off. Now.', 'Tira. Agora.') },
  way: { by: 'doc', ...x('If you want to come back, just take it off.', 'Se quiser voltar, é só tirar.') },
  fog: { by: 'doc', ...x('If the glass is fogged, take it off and wipe it. Your place is kept.', 'Se o vidro embaçou, tira e limpa. O seu lugar fica guardado.') },
  wiped: { by: 'doc', ...x('Glass wiped. Put it on when you want.', 'Vidro limpo. Põe quando quiser.') },
  home: { by: 'doc', ...x('It’s seven forty. You are here. Breathe.', 'São sete e quarenta. Você está aqui. Respira.') },
  paper: { by: 'doc', ...x('I drew where you walked. I have seen this drawing somewhere.', 'Desenhei por onde você andou. Já vi esse desenho em algum lugar.') },
  match: { by: 'doc', ...x('Every station has stairs and columns. It could be a coincidence.', 'Toda estação tem escada e coluna. Pode ser coincidência.') },
  camera: { by: 'guard', ...x('Three people saw somebody in a mask. The camera didn’t.', 'Três pessoas viram alguém de máscara. A câmera, não.') },
} satisfies Record<string, { by: Who } & Text>
export type Say = keyof typeof LINES

/** What the visitor says on the radio, and the word the doctor writes down. */
export const TELLS: Record<Tell, { ask: Text; you: Text; word: Text; say: Say }> = {
  cubes: { ask: x('Say: hollow cubes', 'Contar: cubos ocos'), you: x('“Hollow cubes. Black, all of them.”', '“Cubos ocos. Todos pretos.”'), word: x('hollow cubes', 'cubos ocos'), say: 'cubes' },
  towers: { ask: x('Say: towers', 'Contar: torres'), you: x('“Black towers, on both sides.”', '“Torres pretas, dos dois lados.”'), word: x('towers', 'torres'), say: 'towers' },
  dots: { ask: x('Say: dots on the ground', 'Contar: bolinhas no chão'), you: x('“There is a line of little bumps on the ground.”', '“Tem uma linha de bolinhas no chão.”'), word: x('little bumps', 'bolinhas'), say: 'dots' },
  two: { ask: x('Say: two, holding on', 'Contar: dois agarrados'), you: x('“Two of them have grabbed each other.”', '“Dois deles se agarraram.”'), word: x('two, holding on', 'dois agarrados'), say: 'two' },
  blades: { ask: x('Say: blades in a row', 'Contar: lâminas em fila'), you: x('“A row of blades, up to my waist.”', '“Uma fila de lâminas, na altura da cintura.”'), word: x('blades', 'lâminas'), say: 'blades' },
  bridge: { ask: x('Say: a bridge', 'Contar: uma ponte'), you: x('“There is a bridge ahead.”', '“Tem uma ponte na frente.”'), word: x('bridge', 'ponte'), say: 'bridge' },
  pit: { ask: x('Say: a pit, with lines', 'Contar: um fosso com linhas'), you: x('“A pit. There are bright lines at the bottom.”', '“Um fosso. Tem linhas claras lá embaixo.”'), word: x('pit with lines', 'fosso com linhas'), say: 'pit' },
  great: { ask: x('Say: the great tower', 'Contar: a torre grande'), you: x('“One tower much bigger than the others.”', '“Uma torre muito maior que as outras.”'), word: x('great tower', 'torre grande'), say: 'great' },
  crowd: { ask: x('Say: all of them', 'Contar: todos eles'), you: x('“They are all here. They have their backs to me.”', '“Estão todos aqui. De costas para mim.”'), word: x('all of them', 'todos eles'), say: 'crowd' },
}

export const T = {
  h: x('The Gas Mask', 'A máscara de gás'),
  mask: x('Gas mask. Drag it up to your face and hold it for one second. Enter puts it on by itself', 'Máscara de gás. Arraste até o rosto e segure um segundo. Enter põe sozinho'),
  put: x('Bring it up to your face', 'Leve até o rosto'),
  hold: x('Hold it', 'Segure'),
  off: x('Take the mask off', 'Tirar a máscara'),
  pull: x('pull down', 'puxe para baixo'),
  land: x('The other side, seen through the mask. W A S D or the up and down arrows walk, the mouse or the left and right arrows look, E tells the doctor what you see, M takes the mask off', 'O outro lado, visto pela máscara. W A S D ou as setas para cima e para baixo andam, o mouse ou as setas para os lados olham, E conta para a doutora o que você vê, M tira a máscara'),
  you: x('You', 'Você'),
  on: x('Go ahead', 'Seguir em frente'),
  backs: x('Go back a little', 'Voltar um pouco'),
  behind: x('Wait behind the cube', 'Esperar atrás do cubo'),
  anyway: x('Go ahead anyway', 'Seguir mesmo assim'),
  stay: x('Stay at the door', 'Ficar na porta'),
  keys: x('Walk with W, A, S and D, or with the arrow keys', 'Ande com W, A, S e D ou com as setas'),
  noLand: x('This browser cannot draw the other side in three dimensions, so it comes in still pictures.', 'Este navegador não desenha o outro lado em três dimensões, então ele vem em quadros parados.'),
  day: x('Thursday', 'Quinta-feira'),
  paperHead: x('THE CITY', 'CIDADE'),
  news: x('Person in gas mask vanishes in the middle of the crowd', 'Pessoa de máscara de gás some no meio da multidão'),
  lead: x('Passengers on platform 2 say that somebody in a gas mask was standing at the side door when the 7:40 train came in. A woman pointed. The person took the mask off and was gone.', 'Passageiros da plataforma 2 contam que alguém de máscara de gás estava parado na porta lateral quando o trem das 7h40 chegou. Uma mulher apontou. A pessoa tirou a máscara e sumiu.'),
  ran: x('Earlier, in the main hall, a man had run out without saying why.', 'Antes, no saguão, um homem saiu correndo sem dizer por quê.'),
  gone: x('“It was right in front of me, and then it wasn’t”, says another passenger.', '“Estava na minha frente e, de repente, não estava mais”, diz outra passageira.'),
  twice: x('It is the second time this month.', 'É a segunda vez neste mês.'),
  thrice: x('It is the third time. The station now has a guard at the side door.', 'É a terceira vez. A estação pôs um guarda na porta lateral.'),
  where: x('Where it was seen', 'Onde foi vista'),
  sheet: x('The doctor’s drawing. Drag it onto the map in the newspaper, or press Enter', 'O desenho da doutora. Arraste até a planta no jornal, ou aperte Enter'),
  over: x('Lay the drawing on the map', 'Ponha o desenho sobre a planta'),
  stopped: x('The next test was the last one. Whoever was wearing the mask tried to stop what they saw, and people died. There are no more tests.', 'O teste seguinte foi o último. Quem usava a máscara quis impedir o que viu, e pessoas morreram. Não há mais testes.'),
  again: x('Put the mask on again', 'Pôr a máscara de novo'),
  key: x('Ask for the key to the box', 'Pedir a chave da caixa'),
  shut: x('Three times. The box is locked now, with two agents beside it. This is what was left out of it.', 'Três vezes. Agora a caixa está trancada, com dois agentes ao lado. Isto é o que ficou de fora.'),
  // the printed map
  map: { cubes: x('Left luggage', 'Guarda-volumes'), stair: x('Stairs', 'Escada'), towers: x('Main hall', 'Saguão'), blades: x('Ticket gates', 'Catracas'), bridge: x('Footbridge', 'Passarela'), crowd: x('Platform 2', 'Plataforma 2'), door: x('Side door', 'Porta lateral') },
  // for whoever cannot see it
  srThere: x('The table is gone. You are among black walls, under a sky the colour of bone.', 'A mesa sumiu. Você está entre paredes pretas, embaixo de um céu cor de osso.'),
  srBack: x('You are back in the same chair, in the same room.', 'Você está de volta na mesma cadeira, na mesma sala.'),
  srHush: x('The rough voices stop. One of them is about to turn around.', 'As vozes roucas param. Um deles vai se virar.'),
  srTurn: x('One of them turns around and looks.', 'Um deles se vira e olha.'),
  srSeen: x('It saw you. It opens all its eyes, steps back and runs away.', 'Ele viu você. Abre todos os olhos, recua e corre.'),
  srSing: x('A huge hall. Dozens of them, with their backs to you, all on one note.', 'Um salão enorme. Dezenas deles, de costas para você, todos na mesma nota.'),
  srLong: x('A light at the end of the hall. Something very long comes in behind them, with a row of round lights.', 'Uma luz no fundo do salão. Uma coisa muito comprida entra por trás deles, com uma fileira de luzes redondas.'),
  srPoint: x('Silence. One of them has turned around and is pointing at you.', 'Silêncio. Um deles se virou e está apontando para você.'),
  srAll: x('Now all of them are looking at you.', 'Agora todos estão olhando para você.'),
  srPaper: x('A newspaper on the table, with a small map of a station. Beside it, the doctor’s drawing.', 'Um jornal na mesa, com uma planta pequena de uma estação. Ao lado, o desenho da doutora.'),
  srMatch: x('The drawing covers the map line by line: hollow cubes over left luggage, blades over ticket gates, the great tower over platform 2.', 'O desenho cobre a planta linha por linha: cubos ocos sobre o guarda-volumes, lâminas sobre as catracas, a torre grande sobre a plataforma 2.'),
}

/** Calm: nine still pictures, and what is in each. */
export const STILL: Text[] = [
  x('A black room with a broken roof. Hollow cubes against the walls.', 'Uma sala preta com o teto quebrado. Cubos ocos encostados nas paredes.'),
  x('A stair between two walls. At the bottom, two of them walk past.', 'Uma escada entre duas paredes. Lá embaixo, dois deles passam.'),
  x('Outside. Black towers in two rows, and tall shapes walking between them.', 'Do lado de fora. Torres pretas em duas fileiras, e vultos altos andando entre elas.'),
  x('Closer. Each one has something different grown on it.', 'Mais perto. Cada um tem uma coisa diferente crescida no corpo.'),
  x('Two of them are holding on to each other.', 'Dois deles estão agarrados um no outro.'),
  x('A row of blades and, behind it, a bridge.', 'Uma fila de lâminas e, atrás dela, uma ponte.'),
  x('The bridge. Far below, pairs of bright lines that do not end.', 'A ponte. Lá embaixo, pares de linhas claras que não acabam.'),
  x('A tower much bigger than the others. There is a small door at its side.', 'Uma torre muito maior que as outras. Tem uma porta pequena do lado.'),
  x('A huge hall, and all of them with their backs to you.', 'Um salão enorme, e todos eles de costas para você.'),
]

export const HERE: Text[] = [
  x('Bring the gas mask up to your face and hold it for one second. You see another place. Take it off and you are back in the chair; put it on and you go on from where it came off.', 'Leve a máscara de gás até o rosto e segure um segundo. Você vê outro lugar. Tire, e está de volta na cadeira; ponha, e continua de onde ela saiu do rosto.'),
  x('Over there you walk with W A S D or the left thumb and look with the mouse or the right thumb. E, or the round button, tells the doctor what is in front of you. M, or the bottom of the mask, takes it off.', 'Lá você anda com W A S D ou o polegar esquerdo e olha com o mouse ou o polegar direito. E, ou o botão redondo, conta para a doutora o que está na sua frente. M, ou a parte de baixo da máscara, tira.'),
  x('When the voices stop, one of them is about to turn around. Get behind a cube or a tower, or take the mask off.', 'Quando as vozes param, um deles vai se virar. Fique atrás de um cubo ou de uma torre, ou tire a máscara.'),
]
