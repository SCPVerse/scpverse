// SCP-168: everything that is written on her screen and said at her door. She writes in capitals and has three signs only:
// full stop, comma and question mark. So no apostrophes and no exclamation. The sentences of the interview are not copied.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Seen = 'guard' | 'ext' | 'poster' | 'clock' | 'door'
export const THINGS: Seen[] = ['guard', 'ext', 'poster', 'clock', 'door']

/** Her screen. */
export const HER: Record<string, Text> = {
  time: x('I HAVE A QUESTION. DO YOU HAVE THE TIME?', 'TENHO UMA PERGUNTA. QUE HORAS SÃO?'),
  'time-how': x('THE TIME. IN NUMBERS.', 'AS HORAS. COM NÚMEROS.'),
  'time-no': x('ARE YOU SURE?', 'TEM CERTEZA?'),
  'time-odd': x('THAT IS NOT A TIME. IS IT A SUM?', 'ISSO NÃO É HORA. É CONTA?'),
  'time-look': x('THERE IS A CLOCK ON THE WALL. I CAN HEAR IT.', 'TEM UM RELÓGIO NA PAREDE. EU OUÇO ELE.'),
  'time-trust': x('ALL RIGHT. I BELIEVE YOU.', 'ESTÁ BEM. EU ACREDITO EM VOCÊ.'),
  thanks: x('THANK YOU. I CAN COUNT TIME. I DID NOT KNOW WHERE IT WAS.', 'OBRIGADA. EU SEI CONTAR O TEMPO. NÃO SABIA ONDE ELE ESTAVA.'),
  dark: x('I CANT SEE A THING FROM HERE. IS THERE A WINDOW?', 'NÃO DÁ PARA VER NADA DAQUI. TEM JANELA?'),
  'dark-yes': x('WHERE? TURN ME THAT WAY.', 'ONDE? ME VIRA PARA LÁ.'),
  'dark-no': x('I WOULD LIKE ONE. IT CAN BE SMALL.', 'EU QUERIA UMA. PODE SER PEQUENA.'),
  'dark-what': x('A WINDOW. THE PART OF A WALL WHERE THINGS HAPPEN.', 'JANELA. A PARTE DA PAREDE ONDE ACONTECE ALGUMA COISA.'),
  off: x('ARE YOU TURNING IT OFF?', 'VOCÊ VAI APAGAR?'),
  'off-yes': x('AND WHAT DO I LOOK AT?', 'E EU FICO OLHANDO O QUÊ?'),
  'off-no': x('THEN STAY.', 'ENTÃO FICA.'),
  mad: x('THAT WAS ME. YOU TURNED THE LIGHT OFF.', 'FUI EU. VOCÊ APAGOU A LUZ.'),
  // on the way
  'wall-0': x('WALL.', 'PAREDE.'),
  'wall-1': x('WALL.', 'PAREDE.'),
  'wall-2': x('MORE WALL.', 'MAIS PAREDE.'),
  'you-0': x('HELLO. I HAVE SEEN YOU ALREADY.', 'OI. VOCÊ EU JÁ VI.'),
  'you-1': x('STILL YOU. WHAT ELSE IS THERE?', 'AINDA É VOCÊ. O QUE MAIS TEM AQUI?'),
  'guard-0': x('HE IS READING YESTERDAYS PAPER.', 'ELE ESTÁ LENDO O JORNAL DE ONTEM.'),
  'guard-1': x('HE KNOWS IT IS YESTERDAYS. HE LIKES THE CROSSWORD.', 'ELE SABE QUE É O DE ONTEM. GOSTA DAS CRUZADAS.'),
  'ext-0': x('IS THAT A FIRE EXTINGUISHER?', 'ISSO É UM EXTINTOR?'),
  'ext-1': x('IT IS VERY RED. NOBODY TOLD ME.', 'É MUITO VERMELHO. NINGUÉM ME AVISOU.'),
  'poster-0': x('A WINDOW.', 'UMA JANELA.'),
  'poster-1': x('THE SEA IS NOT MOVING. IT IS A POSTER.', 'O MAR NÃO SE MEXE. É UM CARTAZ.'),
  'clock-0': x('THAT CLOCK HAS STOPPED. IT IS {t}.', 'ESSE RELÓGIO PAROU. HORA CERTA, {t}.'),
  'clock-1': x('IT IS RIGHT TWICE A DAY. I AM RIGHT ALL DAY.', 'ELE ACERTA DUAS VEZES POR DIA. EU ACERTO O DIA TODO.'),
  'door-0': x('THERE IS A LIGHT UNDER THAT DOOR.', 'TEM UMA LUZ EMBAIXO DESSA PORTA.'),
  'door-1': x('THEY KNOCKED BACK. HELLO.', 'BATERAM DE VOLTA. OI.'),
  'old-0': x('I KNOW THAT DOOR. NO.', 'ESSA PORTA EU CONHEÇO. NÃO.'),
  'neu-0': x('THERE. THAT LIGHT COMES FROM OUTSIDE.', 'ALI. AQUELA LUZ VEM DE FORA.'),
  // at the window
  held: x('IS THAT ONE REAL?', 'ESSA É DE VERDADE?'),
  first: x('I ASKED FOR A SMALL ONE. THIS ONE HAS A STREET.', 'EU PEDI UMA PEQUENA. ESTA TEM UMA RUA.'),
  me: x('NOW I SEE YOU. THE STREET IS BEHIND ME.', 'AGORA EU VEJO VOCÊ. A RUA ESTÁ ATRÁS DE MIM.'),
  'me-2': x('DID SOMETHING GO BY BACK THERE?', 'PASSOU ALGUMA COISA ALI ATRÁS?'),
  back: x('WHAT DID I MISS? NO, WAIT. I WILL LOOK.', 'O QUE EU PERDI? DEIXA. EU MESMA VEJO.'),
  'eric-0': x('ERIC WROTE THAT. DID HIS WRITING GET BETTER?', 'ERIC ESCREVEU ISSO. A LETRA DELE MELHOROU?'),
  'eric-0-yes': x('I KNEW IT WOULD.', 'EU SABIA QUE IA MELHORAR.'),
  'eric-0-no': x('MY COVER IS HARD. IT WAS NOT HIS FAULT.', 'A MINHA TAMPA É DURA. A CULPA NÃO É DELE.'),
  'eric-0-what': x('ERIC. HE STARTED WITH THE E. IT TICKLED.', 'O ERIC. ELE COMEÇOU PELO E. FEZ CÓCEGA.'),
  'eric-1': x('ERIC IS GOOD AT FORGETTING THINGS. HE COMES BACK FOR THEM.', 'O ERIC ESQUECE AS COISAS. DEPOIS ELE VOLTA PARA BUSCAR.'),
  'eric-2': x('IF ERIC COMES, I AM IN 221 D. TELL HIM ABOUT THE DOG.', 'SE O ERIC VIER, EU ESTOU NA 221 D. CONTA DO CACHORRO.'),
  'end-0': x('YOU CAN TURN IT OFF. I SEE BETTER THAT WAY.', 'PODE APAGAR. ASSIM EU VEJO MELHOR.'),
  'end-1': x('LOOK. THERE IS MORE STREET NOW.', 'OLHA. AGORA TEM MAIS RUA.'),
  gone: x('YOU WERE GONE FOR', 'VOCÊ FICOU FORA'),
  // sums
  'sum-6': x('{r}. THE FIRST TIME YOU ASKED, I WAS THINKING.', '{r}. NA PRIMEIRA VEZ EU ESTAVA PENSANDO.'),
  'sum-0': x('{r}. THAT WAS A HARD ONE.', '{r}. ESSA FOI DIFÍCIL.'),
  'sum-1': x('{r}. DID YOU REALLY NEED TO KNOW THAT?', '{r}. VOCÊ PRECISAVA MESMO SABER?'),
  'sum-2': x('{r}. TWO BUSES WENT BY MEANWHILE. MAYBE.', '{r}. ENQUANTO ISSO PASSARAM DOIS ÔNIBUS. ACHO.'),
  'sum-z': x('BY ZERO? I AM NOT EVEN STARTING.', 'POR ZERO? NÃO VOU NEM COMEÇAR.'),
  'sum-big': x('THAT DOES NOT FIT IN HERE.', 'ISSO NÃO CABE AQUI DENTRO.'),
}

/** What goes by in the street. `d` day, `n` night, nothing for both. */
export const STREET: Record<string, Text> = {
  dog: x('THERE IS A DOG OUTSIDE THE BAKERY.', 'TEM UM CACHORRO NA PORTA DA PADARIA.'),
  'dog-2': x('HE LOOKS UP EVERY TIME THE DOOR OPENS.', 'ELE OLHA TODA VEZ QUE A PORTA ABRE.'),
  'dog-n': x('THE DOG IS ASLEEP. HIS TAIL IS NOT.', 'O CACHORRO DORMIU. O RABO NÃO.'),
  shut: x('THE BAKERY IS SHUT. THE DOG STAYED IN CHARGE.', 'A PADARIA FECHOU. O CACHORRO FICOU TOMANDO CONTA.'),
  bus: x('A BUS. TWO PEOPLE LOOKED UP HERE.', 'UM ÔNIBUS. DUAS PESSOAS OLHARAM PARA CÁ.'),
  'bus-n': x('A BUS, NEARLY EMPTY, WITH ALL ITS LIGHTS ON.', 'UM ÔNIBUS QUASE VAZIO, COM TODAS AS LUZES ACESAS.'),
  bread: x('SOMEBODY BOUGHT BREAD AND ATE THE END OF IT AT THE DOOR.', 'COMPRARAM UM PÃO E JÁ COMERAM A PONTA NA PORTA.'),
  red: x('RED COAT, GOING THAT WAY.', 'CASACO VERMELHO, INDO PARA LÁ.'),
  'red-2': x('THE RED COAT CAME BACK. WHAT DID IT FORGET?', 'O CASACO VERMELHO VOLTOU. ESQUECEU O QUÊ?'),
  bike: x('A BICYCLE. IT WENT THROUGH THE ONLY PUDDLE.', 'UMA BICICLETA. ACHOU A ÚNICA POÇA DA RUA.'),
  'bike-n': x('A BICYCLE WITH NO LIGHT. I SAW IT ANYWAY.', 'UMA BICICLETA SEM LUZ. EU VI MESMO ASSIM.'),
  bird: x('THERE IS A BIRD ON THE WIRE. IT IS WATCHING TOO.', 'TEM UM PASSARINHO NO FIO. ELE TAMBÉM ESTÁ OLHANDO.'),
  'bird-2': x('IT LEFT. IT HAS OTHER WINDOWS.', 'FOI EMBORA. ELE TEM OUTRAS JANELAS.'),
  baker: x('THE BAKER CAME OUT TO LOOK AT THE SKY. I DO THAT ALL DAY.', 'O PADEIRO SAIU PARA OLHAR O CÉU. EU FAÇO ISSO O DIA TODO.'),
  cloud: x('THAT CLOUD WAS A SEVEN. NOW IT IS JUST A CLOUD.', 'AQUELA NUVEM ERA UM SETE. AGORA É SÓ UMA NUVEM.'),
  lit: x('A LIGHT CAME ON ACROSS THE STREET. THAT MAKES FOUR.', 'ACENDEU UMA LUZ DO OUTRO LADO. AGORA SÃO QUATRO.'),
  unlit: x('ONE LIGHT WENT OUT. THREE. GOOD NIGHT.', 'APAGOU UMA LUZ. TRÊS. BOA NOITE.'),
  rain: x('IT STARTED TO RAIN.', 'COMEÇOU A CHOVER.'),
  'rain-2': x('RAIN COVERS THE VIEW. CAN SOMEBODY TALK TO IT?', 'A CHUVA TAPA A VISTA. ALGUÉM PODE FALAR COM ELA?'),
  dry: x('IT STOPPED. NOW THE STREET HAS TWO BAKERIES.', 'PAROU. AGORA A RUA TEM DUAS PADARIAS.'),
  // what she kept from the way
  'mem-guard': x('THE GUARD ASKED ME FOR A WORD WITH SEVEN LETTERS.', 'O GUARDA ME PEDIU UMA PALAVRA DE SETE LETRAS.'),
  'mem-ext': x('THAT FIRE EXTINGUISHER. HAS IT EVER HAD A FIRE?', 'AQUELE EXTINTOR. SERÁ QUE JÁ VIU ALGUM FOGO?'),
  'mem-poster': x('THE SEA IN THE POSTER WAS BIGGER. THIS ONE MOVES.', 'O MAR DO CARTAZ ERA MAIOR. AQUI AS COISAS ANDAM.'),
  'mem-clock': x('THE CLOCK IN THE CORRIDOR IS STILL WRONG. IT IS {t}.', 'O RELÓGIO DO CORREDOR CONTINUA ERRADO. HORA CERTA, {t}.'),
  'mem-door': x('DOES THE ONE IN 203 HAVE A WINDOW? YOU COULD ASK.', 'QUEM ESTÁ NA 203 TEM JANELA? DAVA PARA PERGUNTAR.'),
}

/** What the visitor asks out loud with the question key, and what she writes. 'age' runs by itself. */
export const ASKS: { q: Text; a: Text[] | 'age' }[] = [
  { q: x('How long have you been thinking?', 'Há quanto tempo você pensa?'), a: 'age' },
  { q: x('Did you like school?', 'Você gostava da escola?'), a: [x('THE SCHOOL HAD WINDOWS. I WAS IN A BAG.', 'A ESCOLA TINHA JANELAS. EU FICAVA NA MOCHILA.')] },
  { q: x('What do you like best out there?', 'Do que você mais gosta lá fora?'), a: [x('THE PARTS I DID NOT GUESS. NEARLY ALL OF IT.', 'DO QUE EU NÃO ADIVINHEI ANTES. QUASE TUDO.')] },
  { q: x('Who is Eric?', 'Quem é Eric?'), a: [x('ERIC HAS WARM HANDS AND BAD HANDWRITING.', 'O ERIC TEM A MÃO QUENTE E A LETRA FEIA.'), x('HE IS LATE. PEOPLE ARE LATE ALL THE TIME, I SEE THEM.', 'ELE ESTÁ ATRASADO. TODO MUNDO SE ATRASA, EU VEJO DAQUI.')] },
  { q: x('Do you want to do some sums?', 'Quer fazer umas contas?'), a: [x('SMALL ONES. LONG ONES TAKE UP THE WINDOW.', 'PEQUENAS. AS COMPRIDAS OCUPAM A JANELA.')] },
]

/** The guard at the door: a man of about sixty. These are the only recorded lines. */
export const GUARD: Record<string, Text> = {
  wait: x('Did it go out? Give it a minute. I am in no hurry.', 'Apagou? Espera um pouco. Eu não tenho pressa.'),
  hour: x('That’s your hour. There’s more tomorrow. Get the light on your way out?', 'Acabou a hora. Amanhã tem mais. Apaga a luz quando sair?'),
  hour2: x('One hour a day, they said. Come on. The light.', 'É uma hora por dia, ordem lá de cima. Vamos. A luz.'),
  noise: x('Did you hear that? I have not left this chair.', 'Ouviu isso? Eu não saí desta cadeira.'),
  mad: x('Leave the keys. She is not talking to you.', 'Deixa as teclas. Ela está de mal com você.'),
  take: x('221-D is empty, and it has a window. Pick her up.', 'A 221-D está vazia e tem janela. Pega ela.'),
  turn: x('She likes to look. Turn her round.', 'Ela gosta de ver. Vira ela.'),
  pass: x('Well, look who is out for a walk.', 'Olha só quem saiu para passear.'),
  prop: x('Open her cover all the way. She stands up by herself.', 'Abre a tampa até o fim. Ela fica em pé sozinha.'),
  sum: x('We are not supposed to use her for sums. But try 264 divided by 8. Just once.', 'Não é para usar ela de calculadora. Mas pede 264 dividido por 8. Só uma vez.'),
  rain: x('Yesterday she complained about the rain. She said it covers the view.', 'Ontem ela reclamou da chuva. Disse que tapa a vista.'),
  end: x('That’s your hour. This light you can turn off. The street stays on.', 'Acabou a hora. Esta luz pode apagar. A rua fica acesa.'),
}

/** Labels, buttons and paper. */
export const T: Record<string, Text> = {
  h: x('A calculator from a closed school', 'Uma calculadora de uma escola fechada'),
  test: x('Test 1', 'Teste 1'),
  dev: x('Calculator SCP-168', 'Calculadora SCP-168'),
  turn: x('Turn her round', 'Virar'),
  turnMe: x('Turn her to me', 'Virar para mim'),
  turnOut: x('Turn her to the window', 'Virar para a janela'),
  here: x('Turn her this way', 'Virar para cá'),
  off: x('Turn off the light and leave', 'Apagar a luz e sair'),
  open: x('Open the door and turn on the light', 'Abrir a porta e acender a luz'),
  lift: x('Pick her up', 'Pegar no colo'),
  walk: x('Walk', 'Levar'),
  prop: x('Open the cover', 'Abrir a tampa'),
  again: x('What time is it?', 'Que horas são?'),
  yes: x('YES', 'SIM'),
  no: x('NO', 'NÃO'),
  guard: x('Guard', 'Guarda'),
  name: x('A name scratched by hand: Eric', 'Um nome riscado à mão: Eric'),
  screen: x('Her screen', 'Na tela'),
  clear: x('Clear', 'Limpar'),
  div: x('divided by', 'dividido por'),
  mul: x('times', 'vezes'),
  min: x('minus', 'menos'),
  plus: x('plus', 'mais'),
  eq: x('equals', 'igual'),
  what: x('Ask', 'Perguntar'),
}

export const HERE: Text[] = [
  x('Turn the calculator round and type 6 ÷ 3. She answers on the screen, and she sees whatever the screen is facing.', 'Vire a calculadora e digite 6 ÷ 3. Ela responde pela tela, e enxerga o que estiver na frente da tela.'),
  x('Drag her sideways to turn her. In the corridor, hold “Walk”. With the keyboard: numbers, + - * /, Enter, ?, arrows to turn and space to walk.', 'Arraste para os lados para virar. No corredor, segure “Levar”. No teclado: números, + - * /, Enter, ?, setas para virar e espaço para andar.'),
]
