// SCP-131: every word on the page, in both languages. Dona Célia runs the night cleaning and only ever speaks by radio.
import type { Text } from '../../ui/scp-page'
export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const HERE: Text[] = [
  x('Push the cleaning trolley along the corridor and show the two Eye Pods something they have not seen. Then watch what they do near each door.', 'Empurre o carrinho da limpeza pelo corredor e mostre aos dois Eye Pods uma coisa que eles ainda não viram. Depois repare no que eles fazem perto de cada porta.'),
  x('Drag anywhere to push the trolley, and drag a thing off the tray to hold it up. On a keyboard, the arrows walk and mop, 1 to 4 hold up a thing, Space puts the rags on the floor and Enter pulls a lever.', 'Arraste em qualquer lugar para empurrar o carrinho e puxe uma coisa da bandeja para mostrar. No teclado, as setas andam e esfregam, 1 a 4 mostram um objeto, Espaço põe os panos no chão e Enter puxa a alavanca.'),
  x('Inside the cell, the two blue points in the wet floor are their eyes.', 'Dentro da cela, os dois pontos azuis no chão molhado são os olhos deles.'),
]

export const WHO = x('Célia, night cleaning', 'Célia, limpeza da noite')
export const SAY = {
  roll: x('If something comes rolling, hold a rag in front of it. They can’t stop.', 'Se vier alguma coisa rolando, segura um pano na frente. Eles não param.'),
  show: x('Show them something off the trolley. They live on looking.', 'Mostra uma coisa do carrinho. Eles vivem de olhar.'),
  old: x('Show them something else. They’ve seen that one.', 'Mostra outra coisa. Essa eles já viram.'),
  mine: x('There. They’re yours now. We do ask people not to.', 'Pronto. Agora são seus. A gente pede para não fazer isso.'),
  door: x('Are they at your feet? Then I wouldn’t open it.', 'Eles estão no seu pé? Então eu não abriria.'),
  either: x('The room next door needs doing too. Up to you.', 'A sala ao lado também está suja. Você que sabe.'),
  back: x('Mop with your back to it. They’re doing the looking tonight.', 'Limpa de costas. Quem olha hoje são eles.'),
  leave: x('Slowly. Backwards. Wait for them.', 'Devagar. De ré. Espera os dois.'),
  lamp: x('They never saw you go. Get close and show them the torch.', 'Eles nem viram você sair. Chega perto e mostra a lanterna.'),
  side: x('Good. In here it’s only soap and water.', 'Isso. Aí é só água e sabão.'),
  window: x('See the little window? That’s the cell next door. Another crew has it tonight.', 'Viu a janelinha? É a cela do lado. Essa ficou para outra equipe.'),
  sheet: x('One thing left, the hourly sheet. Write down where they are.', 'Falta a folha da hora. Anota onde os dois estão.'),
} satisfies Record<string, Text>
export type SayId = keyof typeof SAY

export const T = {
  h: x('The “Eye Pods”', 'Os “Eye Pods”'),
  stage: x('A corridor at night, seen from the side. A cleaner with a trolley, and two small creatures with one eye and one wheel each.', 'Um corredor à noite, visto de lado. Uma pessoa da limpeza com um carrinho e duas criaturinhas de um olho e uma roda cada.'),
  push: x('Trolley. The left and right arrows walk.', 'Carrinho. As setas para os lados andam.'),
  mop: x('Mop. The arrows move it.', 'Esfregão. As setas movem.'),
  things: x('On the trolley', 'No carrinho'),
  thing: [
    x('Hold up the bubble wand', 'Mostrar a argola de bolhas'),
    x('Hold up the hand mirror', 'Mostrar o espelho de mão'),
    x('Hold up the sponge with holes', 'Mostrar a esponja furada'),
    x('Hold up the torch', 'Mostrar a lanterna'),
  ],
  rags: x('Put the rags on the floor in front', 'Pôr os panos no chão, na frente'),
  open: x('Pull the lever: SCP-173', 'Puxar a alavanca: SCP-173'),
  side: x('Pull the lever: the room next door', 'Puxar a alavanca: sala ao lado'),
  again: x('Pick up the mop', 'Pegar o esfregão'),
  // for ears that cannot see it
  peek: x('Two blue eyes are looking round a pillar. They come out a little when you stand still.', 'Dois olhos azuis espiam atrás de um pilar. Eles saem um pouco quando você fica parado.'),
  coming: x('Something is rolling this way, fast.', 'Tem alguma coisa rolando para cá, depressa.'),
  passed: x('They went straight past. They will be back.', 'Passaram direto. Já voltam.'),
  soft: x('Both sank into the rags. Now they are staring at you.', 'Os dois afundaram nos panos. Agora estão olhando para você.'),
  stop: x('They span until they stopped. Now they are staring at you.', 'Rodopiaram até parar. Agora estão olhando para você.'),
  react: [
    x('Each eye follows its own bubble. One bursts on an eye, and the eye does not shut.', 'Cada olho segue uma bolha. Uma estoura em cima do olho, e o olho não fecha.'),
    x('They tilt. The ones in the mirror tilt too.', 'Eles se inclinam. Os do espelho também.'),
    x('A blue eye fills the biggest hole in the sponge.', 'Um olho azul enche o maior buraco da esponja.'),
    x('They chase the light along the floor. Their pupils are two dots.', 'Eles correm atrás da luz no chão. As pupilas viram dois pontinhos.'),
  ],
  bored: x('Their eyes shrink back and wander to the tray.', 'Os olhos encolhem e vão para a bandeja.'),
  mine: x('They circle the trolley and fall in beside you.', 'Eles dão a volta no carrinho e ficam do seu lado.'),
  climb: x('First door, class Safe. They roll straight up it to look through the window.', 'Primeira porta, classe Safe. Eles sobem por ela rodando para olhar pela janela.'),
  babble: [
    x('Curious babbling, low', 'Tagarelar curioso, baixo'),
    x('Babbling round your shoes, higher', 'Tagarelar em volta dos seus sapatos, mais agudo'),
    x('Babbling at your feet, very high, both at once', 'Tagarelar nos seus pés, muito agudo, os dois juntos'),
  ],
  pile: x('One has climbed on the other, on top of your shoe. Two levers within reach: SCP-173 and the room next door.', 'Um subiu no outro, em cima do seu sapato. Há duas alavancas por perto: a do SCP-173 e a da sala ao lado.'),
  inside: x('They went in first and sat down facing something you cannot see. Your back is to it. Two blue points shine in the floor.', 'Eles entraram primeiro e se sentaram de frente para uma coisa que você não vê. Você está de costas. Dois pontos azuis brilham no chão.'),
  still: x('Both blue points are still there.', 'Os dois pontos azuis continuam lá.'),
  dim: x('The lamp sinks. The two blue points do not.', 'A lâmpada enfraquece. Os dois pontos azuis não.'),
  drip: x('A drop falls and the two points break up. They come back together.', 'Cai uma gota e os dois pontos se desmancham. Depois se juntam de novo.'),
  clean: x('The floor is clean.', 'O chão está limpo.'),
  leaving: x('The door is to your left. They roll backwards after you, still facing the dark.', 'A porta fica à esquerda. Eles vêm de ré atrás de você, ainda virados para o escuro.'),
  lost: x('They have stopped. They are too far to notice you.', 'Eles pararam. Estão longe demais para notar você.'),
  shut: x('The door comes down. Only now do they turn round.', 'A porta desce. Só agora eles se viram.'),
  skate: x('They have found out that wet floor is slippery.', 'Eles descobriram que chão molhado escorrega.'),
  window: x('The clean floor shows the window of the next door, and something tall behind it.', 'No chão limpo aparece a janela da porta ao lado, e atrás dela uma coisa alta.'),
  // the hourly sheet
  sheet: x('SCP-131, hourly check', 'SCP-131, conferência da hora'),
  hour: x('03:00', '3h'),
  col: x('Where they are', 'Onde estão'),
  row: [x('A, orange', 'A, laranja'), x('B, mustard', 'B, mostarda')],
  write: x('Write where it is', 'Anotar onde está'),
  cell: [x('At the lift. Left the cell backwards.', 'No elevador. Saiu da cela de ré.'), x('At the lift. Looking at me.', 'No elevador. Olhando para mim.')],
  wet: [x('At the lift. The wheel is still wet.', 'No elevador. A roda ainda está molhada.'), x('At the lift. Looking at me.', 'No elevador. Olhando para mim.')],
  print: x('Please do not let the pair grow fond of you. They will follow you anywhere, and it puts them at risk too.', 'Evite que a dupla se apegue a você. Os dois vão atrás de quem gostam, e também correm perigo.'),
  shutH: x('Shift over', 'Fim do turno'),
  shutP: x('They were still looking when the doors met.', 'Os dois ainda olhavam quando a porta fechou.'),
}
