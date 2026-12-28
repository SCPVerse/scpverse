// SCP-682: the words. What each test is, what is written down at each moment of it, what it leaves on the
// animal, on the building and on the list of people who still sign. The facts are from Experiment Log
// T-98816-OC108/682; the wording, the departments, the damage to the building and what it says are ours,
// except the broom line, which it says in the log.
import type { Text } from '../../ui/scp-page'
import type { Exit, Test } from './scp682-scenes'
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const SKIPPED = x('Skipped, by order of O5.', 'Dispensada por ordem do O5.')
const NOT_DONE = x('Not done.', 'Não foi feita.')

export type Dept = 'canteen' | 'cleaning' | 'upkeep' | 'money' | 'guard' | 'head'
/** In the order they give up when nobody has a better reason to. */
export const DEPTS: { id: Dept; name: Text; quit: Text }[] = [
  { id: 'canteen', name: x('Canteen', 'Cantina'), quit: x('I only came to bring the coffee.', 'Eu só vim trazer o café.') },
  { id: 'cleaning', name: x('Cleaning', 'Limpeza'), quit: x('We clean floors. That is not a floor any more.', 'A gente limpa chão. Isso aí não é mais chão.') },
  { id: 'upkeep', name: x('Repairs', 'Reparos'), quit: x('I am out of boards.', 'Acabaram as tábuas.') },
  { id: 'money', name: x('Finance', 'Finanças'), quit: x('There is no money left. There was none before, either.', 'Acabou o dinheiro. Antes também não tinha.') },
  { id: 'guard', name: x('Security', 'Guarda'), quit: x('Who is holding the door?', 'Quem está segurando a porta?') },
  { id: 'head', name: x('Director', 'Direção'), quit: x('I was never here.', 'Eu nunca estive aqui.') },
]
/** Said once, low, in the quiet before it goes. In the file it swore to kill everyone involved in a test. */
export const LEAVING = x('I know who was in this room.', 'Eu sei quem estava nesta sala.')
/** The same department, asked to sign something it already signed once. */
export const TWICE = x('You have already tried this.', 'Vocês já tentaram isso.')

export interface Entry {
  /** On the bench. */
  tag: Text
  /** On the form. */
  item: Text
  /** What it did to a piece of the animal first: the log asks for that before every test. */
  piece: Text
  log: Record<string, Text>
  /** What stays on the animal. */
  grows?: Text
  /** What stays on the building. */
  slip: Text
  /** Who stops signing over it, and why. */
  by?: Dept
  quit?: Text
  say: Text
  /** The one thing somebody can do in the middle of it. */
  act?: Text
  /** Tried a second time. */
  tag2?: Text
  item2?: Text
  log2: Record<string, Text>
  say2: Text
}
export const TESTS: Record<Test, Entry> = {
  nitro: {
    tag: x('Nitrogen', 'Nitrogênio'), item: x('One tonne of liquid nitrogen', 'Uma tonelada de nitrogênio líquido'),
    piece: x('Froze right through. One tap with a hammer and it shattered.', 'Congelou inteira. Uma martelada e quebrou.'),
    log: {
      pour: x('Poured on it from the ceiling.', 'Despejado do teto, em cima dele.'),
      frozen: x('Frozen solid for ten minutes. Somebody clapped.', 'Congelou inteiro por dez minutos. Alguém bateu palma.'),
      melt: x('It is making its own heat. Thawed in three minutes.', 'Está fazendo calor por dentro. Derreteu o gelo em três minutos.'),
      burn: x('It did not stop there. The steel of the chamber is running.', 'E continuou esquentando. O aço da câmara está escorrendo.'),
    },
    grows: x('It kept the furnace. There is an ember behind the ribs and two vents on the back.', 'Ficou com a fornalha: brasa atrás das costelas e duas chaminés nas costas.'),
    slip: x('Hole in the chamber wall and in the corridor floor. Boards on the wall. For the floor, walk around it.', 'Buraco na parede da câmara e no chão do corredor. Na parede, tábuas. No chão, dê a volta.'),
    by: 'upkeep', quit: x('I laid that floor on Monday.', 'Eu coloquei esse piso na segunda.'),
    say: x('It was cold. Then I thought about you.', 'Estava frio. Aí pensei em vocês.'),
    log2: { again: x('The nitrogen boiled before it touched. The animal settled under it, like somebody in a shower.', 'O nitrogênio ferveu antes de encostar. Ele se ajeitou embaixo, como quem toma banho.') },
    say2: x('Leave it on.', 'Pode deixar ligado.'),
  },
  heat: {
    tag: x('Heat', 'Calor'), item: x('Extremely high temperature', 'Temperatura altíssima'),
    piece: x('Caught fire and became ordinary ash.', 'Pegou fogo e virou cinza comum.'),
    log: {
      coils: x('Heating coils on, until the wall glowed.', 'Resistências ligadas até a parede ficar em brasa.'),
      shell: x('It grew a second shell, of solid helium. At this heat that should not exist.', 'Cresceu uma segunda casca, de hélio sólido. Nesse calor, isso não devia existir.'),
      shatter: x('SCP-682 had been waiting for the door. The shell burst, the room froze, and everyone who went in died.', 'O SCP-682 estava esperando a porta. A casca estourou, a sala congelou e quem entrou morreu.'),
    },
    act: x('Cool the room and send the team in', 'Esfriar a sala e mandar a equipe entrar'),
    grows: x('Some of the pale plates stayed on its back.', 'Algumas placas claras continuaram nas costas.'),
    slip: x('The D-class personnel who went in to collect SCP-682 died. The observation window cracked.', 'Os Classe D que entraram para buscar o SCP-682 morreram. O vidro da observação trincou.'),
    by: 'guard', quit: x('The shell was bait. None of us saw it.', 'A casca era uma isca. Nenhum de nós percebeu.'),
    say: x('You always come in.', 'Vocês sempre entram.'),
    log2: { again: x('It lay down under the coils and closed its eyes. We turned them off out of spite.', 'Deitou debaixo das resistências e fechou os olhos. Desligamos de raiva.') },
    say2: x('Warmer.', 'Mais quente.'),
  },
  water: {
    tag: x('Water', 'Água'), item: x('Ordinary water, enough to drown it', 'Água comum, o bastante para afogar'),
    piece: SKIPPED,
    log: {
      tap: x('Acid out, water in.', 'Saiu o ácido, entrou a água.'),
      under: x('Subject under water. It is not moving.', 'Ele está debaixo da água. Não se mexe.'),
      drink: x('It drank the chamber.', 'Ele bebeu a câmara.'),
      steam: x('The water came back out through its skin, as steam. 2,500 °C.', 'A água voltou pela pele, em vapor. 2.500 °C.'),
      clear: x('The steam cleared. It looks rested.', 'O vapor baixou. Ele parece descansado.'),
    },
    grows: x('The gills it had inside its nostrils now run down the neck as well. Pores on the side, and a throat that stretches.', 'As guelras que ele tinha dentro das narinas agora descem pelo pescoço. Poros na lateral e uma garganta que estica.'),
    slip: x('Steam in the wiring. No light in the corridor, and the paint is on the floor.', 'Entrou vapor na fiação. Corredor sem luz, e a tinta foi parar no chão.'),
    by: 'cleaning', quit: x('And who is going to dry this?', 'E quem vai secar isso?'),
    say: x('Hating you makes me thirsty.', 'Odiar vocês dá sede.'),
    log2: { again: x('It opened its mouth under the pipe. The level never went up.', 'Abriu a boca embaixo do cano. O nível nem chegou a subir.') },
    say2: x('Is that all you have?', 'Só tem isso?'),
  },
  vacuum: {
    tag: x('No air', 'Sem ar'), item: x('Taking the air out of the chamber', 'Tirar o ar da câmara'),
    piece: NOT_DONE,
    log: {
      out: x('99% of the air is out. The dust stopped halfway down.', 'Saiu 99% do ar. A poeira parou no meio da queda.'),
      sleep: x('Almost no signs of life.', 'Quase nenhum sinal de vida.'),
      gas: x('The chamber is filling up again. The gas is coming from the animal.', 'A câmara está enchendo de novo. O gás sai dele.'),
      boom: x('The air met the gas. The blast door is now in the corridor.', 'O ar encontrou o gás. A porta blindada foi parar no corredor.'),
    },
    act: x('Let the air back in', 'Devolver o ar'),
    grows: x('It keeps some of that gas in bags on its back.', 'Guardou um pouco desse gás em bolsas nas costas.'),
    slip: x('Blast door destroyed. Boards, until another one comes.', 'Porta blindada destruída. Tábuas, até chegar outra.'),
    by: 'upkeep', quit: x('That was the door. The door!', 'Aquilo era a porta. A porta!'),
    say: x('You call that air?', 'Vocês chamam isso de ar?'),
    log2: { again: x('It did not even lie down. It breathed its own gas and watched us wait.', 'Nem se deitou. Respirou o próprio gás e ficou olhando a gente esperar.') },
    say2: x('I was comfortable.', 'Estava agradável.'),
  },
  peanut: {
    tag: x('Peanut', 'Amendoim'), item: x('One peanut', 'Um amendoim'),
    piece: NOT_DONE,
    log: {
      toss: x('Thrown into its mouth, from a safe distance.', 'Jogado na boca dele, de uma distância segura.'),
      wait: x('Three minutes. Nothing.', 'Três minutos. Nada.'),
      swell: x('It is allergic. 62% of the skin is swollen.', 'É alergia. 62% da pele inchou.'),
      down: x('Out of action for an hour. The canteen cut a cake.', 'Fora de combate por uma hora. A cantina cortou um bolo.'),
    },
    grows: x('The swelling went down, except in the cheeks.', 'O inchaço passou, menos nas bochechas.'),
    slip: x('Its back pushed the chamber wall out. Boards. Hand in all peanuts at the canteen.', 'As costas dele empurraram a parede da câmara. Tábuas. Entreguem todo amendoim na cantina.'),
    by: 'canteen', quit: x('Do not even think of asking me for five thousand.', 'Nem pensem em me pedir cinco mil.'),
    say: x('Oh, no. Please. Not more of those.', 'Ah, não. Por favor. Mais disso, não.'),
    tag2: x('All of them', 'Todos eles'), item2: x('Five thousand peanuts, a hundred tonnes of peanut flour and six hundred litres of peanut punch', 'Cinco mil amendoins, cem toneladas de farinha de amendoim e seiscentos litros de batida de amendoim'),
    log2: {
      rain: x('Everything into the chamber, the flour through the ventilation.', 'Tudo para dentro da câmara, a farinha pela ventilação.'),
      more: x('It is swelling. 32%. 54%. We are very happy.', 'Está inchando. 32%. 54%. Estamos muito felizes.'),
      break: x('89%. The walls gave in first.', '89%. As paredes cederam primeiro.'),
      gone: x('It is not coughing any more.', 'Ele parou de tossir.'),
    },
    say2: x('Thank you.', 'Obrigado.'),
  },
  broom: {
    tag: x('Broom', 'Vassoura'), item: x('A broom. Nobody authorised this', 'Uma vassoura. Ninguém autorizou'),
    piece: NOT_DONE,
    log: {
      asleep: x('It was asleep.', 'Ele estava dormindo.'),
      throw: x('Somebody threw a broom. It went into the eye and stayed there.', 'Alguém jogou uma vassoura. Entrou no olho e ficou.'),
      wake: x('It took the broom out, without hurry.', 'Ele tirou a vassoura, sem pressa.'),
      study: x('It is studying the broom.', 'Está estudando a vassoura.'),
      toss: x('It threw the broom away and laughed.', 'Jogou a vassoura para o lado e riu.'),
    },
    grows: x('The tip of the tail has bristles now. It sweeps.', 'A ponta da cauda agora tem cerdas. Ela varre.'),
    slip: x('Broom stuck in the corridor wall. Whoever threw it can come and get it.', 'Vassoura fincada na parede do corredor. Quem jogou que venha buscar.'),
    by: 'cleaning', quit: x('It was our broom. It was not us.', 'A vassoura era nossa. Não foi a gente.'),
    say: x("They're getting desperate.", 'Estão ficando desesperados.'),
    log2: { throw: x('Same broom, same arm.', 'Mesma vassoura, mesmo braço.'), again: x('It caught the broom in the air and sent it back the way it came.', 'Pegou a vassoura no ar e devolveu pelo mesmo caminho.') },
    say2: x('You missed a spot.', 'Faltou varrer ali.'),
  },
  statue: {
    tag: x('SCP-173', 'SCP-173'), item: x('SCP-173, the statue that moves when nobody looks', 'SCP-173, a estátua que anda quando ninguém olha'),
    piece: SKIPPED,
    log: {
      crane: x('Lowered into the chamber.', 'Descida para dentro da câmara.'),
      stare: x('It backed against the wall and has been staring at the statue for six hours.', 'Ele encostou na parede e está encarando a estátua há seis horas.'),
      dark: x('For a moment, nobody was looking.', 'Por um instante, ninguém olhou.'),
      back: x('The statue got to it. It healed at once and chose another wall.', 'A estátua chegou nele. Ele sarou na hora e escolheu outra parede.'),
      dark2: x('We tried the light again.', 'Apagamos a luz de novo.'),
      eyes: x('Too late. It has eyes all over, under clear caps. Twelve more hours, and nobody blinked.', 'Tarde demais. Tem olho no corpo todo, com capa transparente. Mais doze horas, e ninguém piscou.'),
    },
    act: x('Turn off the light', 'Apagar a luz'),
    grows: x('It kept the eyes.', 'Ficou com os olhos.'),
    slip: x('SCP-173 is in the corridor, waiting for transport. Somebody keep looking at it.', 'O SCP-173 está no corredor, esperando transporte. Alguém fique olhando para ele.'),
    by: 'guard', quit: x('Eighteen hours without blinking. I quit.', 'Dezoito horas sem piscar. Eu me demito.'),
    say: x('It does not talk. I prefer it to you.', 'Ele não fala. Prefiro ele a vocês.'),
    log2: { dark: x('Light off.', 'Luz apagada.'), again: x('Light on. The statue had not moved a centimetre. The new eyes see in the dark.', 'Luz acesa. A estátua não andou um centímetro. Os olhos novos enxergam no escuro.') },
    say2: x('Blink. Go on.', 'Pisquem. Vamos.'),
  },
  shop: {
    tag: x('SCP-3008', 'SCP-3008'), item: x('SCP-3008, the furniture shop with no end', 'SCP-3008, a loja de móveis sem fim'),
    piece: NOT_DONE,
    log: {
      crate: x('Closed in a tank.', 'Fechado num tanque.'),
      cart: x('Sent into the shop on a remote-controlled cart. Signal lost at the first corner.', 'Mandado para dentro da loja num carrinho por controle remoto. Sinal perdido na primeira curva.'),
      wait: x('Twenty-four hours without it.', 'Vinte e quatro horas sem ele.'),
      boxes: x('The staff came out with eighteen sealed boxes, put them down and went back in. Nobody wants to open one.', 'Os funcionários saíram com dezoito caixas lacradas, puseram no chão e voltaram para dentro. Ninguém quer abrir.'),
      burst: x('They tore open by themselves on the way. There is a live piece in every box.', 'Rasgaram sozinhas no caminho. Tem um pedaço vivo em cada caixa.'),
      wrong: x('It was putting itself together wrong. It was contained before it finished.', 'Ele estava se montando errado. Foi contido antes de terminar.'),
    },
    act: x('Have the boxes moved', 'Mandar levar as caixas'),
    grows: x('One leg on the back, and four pegs that belong nowhere.', 'Uma perna nas costas e quatro cavilhas que não são de lugar nenhum.'),
    slip: x('Cardboard up to the ceiling. One screw left over. If it is yours, say so.', 'Papelão até o teto. Sobrou um parafuso. Se for seu, avise.'),
    by: 'money', quit: x('They charged us for eighteen deliveries.', 'Cobraram dezoito fretes.'),
    say: x('No manual. I did not need one.', 'Veio sem manual. Não precisei.'),
    log2: { crate: x('Closed in a tank, again.', 'Fechado no tanque, de novo.'), cart: x('Into the shop.', 'Para dentro da loja.'), again: x('The staff put the cart straight back outside, with a note: no returns.', 'Os funcionários botaram o carrinho para fora na mesma hora, com um bilhete: não aceitamos troca.') },
    say2: x('Even they do not want your problem.', 'Nem eles querem o problema de vocês.'),
  },
  sun: {
    tag: x('The Sun', 'O Sol'), item: x('The Sun', 'O Sol'),
    piece: NOT_DONE,
    log: {
      crate: x('Animal in the cage, cage in the rocket.', 'Ele na jaula, a jaula no foguete.'),
      launch: x('Launched at the Sun. Applause.', 'Lançado na direção do Sol. Aplausos.'),
      d5: x('Day 5. It tore the ship open.', 'Dia 5. Rasgou a nave.'),
      d12: x('Day 12. It has wings. One kilometre from tip to tip.', 'Dia 12. Tem asas. Um quilômetro de ponta a ponta.'),
      d28: x('Day 28. It is steering home on the solar wind.', 'Dia 28. Está voltando para casa no vento solar.'),
      crash: x('It landed.', 'Pousou.'),
    },
    grows: x('When the teams reached it, the wings were gone. They were never found. Burnt spines stayed on its back.', 'Quando as equipes chegaram, as asas tinham sumido. Nunca foram achadas. Nas costas ficaram espinhos queimados.'),
    slip: x('Hole in the roof. Bring an umbrella.', 'Buraco no teto. Tragam guarda-chuva.'),
    by: 'head', quit: x('I signed for a rocket. It was back before the bill.', 'Eu assinei a compra de um foguete. Ele voltou antes da conta.'),
    say: x('I saw all of it from up there. It was disgusting.', 'Vi tudo lá de cima. Que nojo.'),
    log2: { crate: x('Another rocket.', 'Outro foguete.'), launch: x('Launched. Nobody clapped.', 'Lançado. Ninguém aplaudiu.'), again: x('It knows the way now. Four days, there and back.', 'Agora ele sabe o caminho. Quatro dias, ida e volta.') },
    say2: x('I missed you.', 'Senti falta de vocês.'),
  },
  toaster: {
    tag: x('SCP-426', 'SCP-426'), item: x('Me, SCP-426', 'Eu, o SCP-426'),
    piece: NOT_DONE,
    log: {
      rise: x('I am a toaster. They brought me to the window.', 'Eu sou uma torradeira. Me trouxeram até a janela.'),
      look: x('It looked at me. I looked at it.', 'Ele olhou para mim. Eu olhei para ele.'),
      pop: x('I made toast.', 'Eu fiz torradas.'),
      deny: x('Request denied. I would do nothing to it.', 'Pedido negado. Eu não faria nada com ele.'),
    },
    slip: x('I am in the corridor, plugged into the wall. Whoever writes about me writes like this.', 'Estou no corredor, ligada na tomada. Quem escreve sobre mim escreve assim.'),
    say: x('I make toast. How disgusting.', 'Eu faço torradas. Que nojo.'),
    log2: { rise: x('They brought me again.', 'Me trouxeram de novo.'), again: x('Denied again. I burned one side.', 'Negado de novo. Queimei um lado.') },
    say2: x('I am also available in red.', 'Também existo em vermelho.'),
  },
}

/** The way out: through what was broken last. */
export const OUT: Record<Exit | 'nuts', { title: Text; how: Text; his: Text[] }> = {
  floor: { title: x('It left through the floor', 'Saiu pelo chão'), how: x('It kept the heat from your nitrogen, lay down, and the floor went with it.', 'Guardou o calor do nitrogênio de vocês, deitou, e o chão foi junto.'), his: [x('You made the hole.', 'O buraco é de vocês.'), x('I only used it.', 'Eu só usei.')] },
  door: { title: x('It left through the door', 'Saiu pela porta'), how: x('It leaned on the boards. The gas that took the door out had been its own idea.', 'Encostou nas tábuas. O gás que arrancou a porta tinha sido ideia dele.'), his: [x('Boards.', 'Tábuas.'), x('You closed me in with boards.', 'Me fecharam com tábuas.')] },
  drain: { title: x('It left through the drain', 'Saiu pelo ralo'), how: x('It made itself small enough for the pipe. We found it two weeks later, coming up from the sewer.', 'Ficou pequeno o bastante para o cano. Achamos duas semanas depois, saindo do esgoto.'), his: [x('I can be small.', 'Eu sei ser pequeno.'), x('You cannot be safe.', 'Vocês não sabem ficar seguros.')] },
  wall: { title: x('It left through the wall', 'Saiu pela parede'), how: x('It leaned on the plate that one peanut had pushed out.', 'Encostou na placa que um amendoim só já tinha empurrado.'), his: [x('One peanut.', 'Um amendoim.'), x('That was all I needed.', 'Não precisei de mais.')] },
  roof: { title: x('It left through the roof', 'Saiu pelo teto'), how: x('It climbed out through the hole it had made when it landed. It did not need the wings.', 'Subiu pelo buraco que ele mesmo abriu quando pousou. Nem precisou das asas.'), his: [x('You showed me the way up.', 'Vocês me mostraram a saída.')] },
  box: { title: x('It left with the cardboard', 'Saiu com o papelão'), how: x('It closed itself in a box and waited for the collection. Two of us helped to carry it.', 'Fechou-se numa caixa e esperou a coleta. Dois de nós ajudaram a carregar.'), his: [x('Thank you for the lift.', 'Obrigado pela carona.')] },
  glass: { title: x('It left through your window', 'Saiu pela sua janela'), how: x('Nothing else was broken, so it broke that. You were standing on this side.', 'Não tinha mais nada quebrado, então ele quebrou isso. Vocês estavam do lado de cá.'), his: [x('You were standing too close.', 'Vocês estavam perto demais.')] },
  nuts: { title: x('It left through the wall', 'Saiu pela parede'), how: x('It grew to almost twice its size and the walls gave way. In the escape, 75 staff were killed and 99 were injured. Some of us now think that the first allergy was faked.', 'Ele ficou com quase o dobro do tamanho e as paredes cederam. Na fuga, 75 funcionários morreram e 99 ficaram feridos. Tem gente aqui achando que a primeira alergia foi fingida.'), his: [x('I was never allergic.', 'Eu nunca tive alergia.'), x('But you were so happy.', 'Mas vocês estavam tão felizes.')] },
}

/** An idea in somebody's own words. The first line that fits wins. */
export const IDEAS: [RegExp, Test | Text][] = [
  [/crian|beb[eê]\b|\bchild|\bkids?\b|\bbaby|\bbabies/i, x('No. That is not tested here.', 'Não. Isso aqui ninguém testa.')],
  [/\b409\b|cristal|crystal/i, x('SCP-409 turned 62% of it into crystal and stopped there. It is immune now.', 'O SCP-409 transformou 62% dele em cristal e parou aí. Agora ele é imune.')],
  [/\b0?79\b|computad|computer/i, x('The two of them have already talked. SCP-079 still asks about it. Nobody wants a second meeting.', 'Os dois já conversaram. O SCP-079 ainda pergunta por ele. Ninguém quer um segundo encontro.')],
  [/nitrog|congel|gelad|\bgelo|\bfrio|\bfri[oa]\b|freez|frozen|\bcold\b|\bice\b/i, 'nitro'],
  [/toaster|torrad|\b426\b|\bpão\b|\bbread\b|\btoast/i, 'toaster'],
  [/\b3008\b|ikea|\bloja|\bm[oó]ve(l|is)|\bshop|\bstore\b|furnitur/i, 'shop'],
  [/\b173\b|est[aá]tua|statue|sculptur|escultura/i, 'statue'],
  [/vassour|\bbroom|varrer|\bsweep/i, 'broom'],
  [/amendoi|peanut|\bnuts?\b|alerg|allerg|pa[cç]oca/i, 'peanut'],
  [/\bsol\b|\bsun\b|espa[cç]o|\bspace\b|foguet|rocket|\blua\b|\bmoon\b|estrela|\bstar\b/i, 'sun'],
  [/sem ar\b|v[aá]cuo|vacuum|sufoc|suffocat|\bair\b|\boxig|\boxyg|\bar\b/i, 'vacuum'],
  [/[aá]gua|\bwater|afog|drown|\bmar\b|\bsea\b|\bchuv|\brain/i, 'water'],
  [/fogo|\bfire|\bquei?m|\bburn|calor|\bheat|\bhot\b|quente|\blava\b|vulc|volcan|forno|\boven|laser/i, 'heat'],
  [/bomb|nuclear|m[ií]ssil|missile|\barma|\bgun|\btiro|\bshoot|explo|granad|tanque de guerra/i, x('Weapons are in the full log, page after page. It is still here.', 'Arma já está no registro completo, página atrás de página. Ele continua aqui.')],
  [/[aá]cido|\bacid/i, x('The acid it is kept in incapacitates it. Even so, it regenerates from it.', 'O ácido em que ele fica o incapacita. Mesmo assim, ele se refaz dali.')],
  [/convers|falar|fale|\btalk|\bspeak|\bask\b|pergunt/i, x('Nobody is allowed to talk to it. It is in the file.', 'É proibido falar com ele. Está na ficha.')],
  [/abra[cç]|\bhug|\blove|\bamor|amig|friend|\b999\b|carinho|\bpet\b/i, x('That was tried with SCP-999, a slime that makes people happy. It laughed and seemed to fall asleep. When they took SCP-999 away, it escaped and killed people.', 'Isso já foi testado com o SCP-999, uma geleia que deixa as pessoas felizes. Ele riu e pareceu dormir. Quando tiraram o SCP-999, ele escapou e matou gente.')],
  [/deix|\bleave|sozinho|\balone|nada\b|nothing|solt|\bfree\b|release/i, x('Everybody liked it. Nobody had the courage to sign.', 'Todo mundo gostou. Ninguém teve coragem de assinar.')],
]
export const NOIDEA = x('There is nothing like that in the drawer. We kept your idea. For now, it has to be something from the bench.', 'Não tem nada assim na gaveta. Guardamos a sua ideia. Por enquanto, tem que ser algo da bancada.')

/** Notes from whoever is on duty, when nobody touches anything, by what the room is waiting for. */
export const NUDGE: Record<'first' | 'more' | 'again', Text> = {
  first: x('Take anything from the bench. We have tried almost everything, so no pressure.', 'Pegue qualquer coisa da bancada. A gente já tentou quase tudo, então fique à vontade.'),
  more: x('There is still stuff on the bench. Look at what grew on it before you choose.', 'Ainda tem coisa na bancada. Olhe o que nasceu nele antes de escolher.'),
  again: x('It already knows that one. Take something with no tick on the label.', 'Essa ele já conhece. Pegue algo sem o risquinho na etiqueta.'),
}
