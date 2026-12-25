// SCP-2000: every word on the page, and the years. The page never says that this has happened before.
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export const T = {
  lead: x('The world ended twenty-one years ago. This morning a stranger found this ranger station unlocked and started what is under it. The first thing it did was wake you up.', 'O mundo acabou há vinte e um anos. Hoje cedo um andarilho achou este posto da guarda destrancado e ligou o que há embaixo dele. A primeira coisa que a máquina fez foi acordar você.'),
  enter: x('Go in', 'Entrar'),
  date: x('The pine by the door came down last winter. Each ring is a year. Drag the brass line to the year where history should carry on.', 'O pinheiro da porta caiu no inverno. Cada anel é um ano. Arraste a linha de latão até o ano de onde a história deve continuar.'),
  range: x('Year where history carries on', 'Ano de onde a história continua'),
  resume: x('Carry on from {y}', 'Continuar de {y}'),
  end: x('{y}, the end', '{y}, o fim'),
  now: x('{y}, now', '{y}, agora'),
  noteT: x('Twenty years back, no further. The buildings are still standing. For the next time, if there is one.', 'Vinte anos para trás, no máximo. Os prédios ainda estão de pé. Para a próxima vez, se houver.'),
  noteBy: x('Dr. Eisenhower, historian', 'Dra. Eisenhower, historiadora'),
  hall: x('Under the station, the machines that remake people are warming up. Touch the dark ones to try them again.', 'Embaixo do posto, as máquinas que refazem as pessoas estão esquentando. Toque nas apagadas para tentar de novo.'),
  repair: x('Repair done by', 'Conserto pronto em'),
  lit: x('Replicator {n}, lit', 'Replicador {n}, aceso'),
  dark: x('Replicator {n}, dark', 'Replicador {n}, apagado'),
  anyway: x('Carry on as it is', 'Seguir assim mesmo'),
  later: x('Thirty-one years later, there are people in the valley.', 'Trinta e um anos depois, há gente no vale.'),
  peel: x('Out there, everybody has agreed that it is {y}. The pine still says {n}. Run the blade along it and take off the extra years.', 'Lá fora, todos já combinaram que é {y}. O pinheiro ainda diz {n}. Passe a lâmina e tire os anos que sobram.'),
  left: x('There are still years left here.', 'Aqui ainda sobraram anos.'),
  blade: x('Blade. The left and right arrows run it along the trunk.', 'Lâmina. As setas para os lados passam a lâmina no tronco.'),
  paper: x('The end of the world is sawdust now. A corner of the note has come loose.', 'O fim do mundo virou serragem. Uma ponta do bilhete se soltou.'),
  lift: x('Lift the note', 'Levantar o bilhete'),
  nails: x('Tags, nailed to the bark in other years. The wood grew over them.', 'Etiquetas, pregadas na casca em outros anos. A madeira cresceu por cima.'),
  first: x('first time', 'primeira vez'),
  yours: x('a drawing', 'um desenho'),
  make: x('Make this year’s tag', 'Fazer a etiqueta deste ano'),
  tag: x('This one goes on the young pine by the door. Leave a mark of yours on it.', 'Esta vai no pinheiro novo, ao lado da porta. Deixe nela um sinal seu.'),
  write: x('Write “first time”', 'Escrever “primeira vez”'),
  wipe: x('Wipe it', 'Apagar'),
  nail: x('Nail it up', 'Pregar'),
  gas: x('Only the valve is left. The gas makes everybody forget these years, you too.', 'Só falta a válvula. O gás faz todo mundo esquecer estes anos, você também.'),
  valve: x('Open the valve', 'Abrir a válvula'),
  open: x('Ranger station, open', 'Posto da guarda, aberto'),
  morning: x('Good morning! It is {y}.', 'Bom dia! Hoje é {y}.'),
  show: x('On show: a pine trunk, cut down this year.', 'Em exposição: tronco de pinheiro, cortado este ano.'),
  ask: x('Is this your first time here?', 'É a sua primeira vez aqui?'),
  yes: x('Yes, my first time', 'Sim, a primeira'),
  voice: x('Recorded voice', 'Voz gravada'),
}
export type Say = 'any' | 'year' | 'lamps' | 'wood' | 'gas'
export const SAY: Record<Say, Text> = {
  any: x('Good morning. We had your latest scan on file. Now we need a year from you.', 'Bom dia. O seu último exame estava no arquivo. Agora falta você dizer o ano.'),
  year: x('Whoever wakes up will think it has always been that year.', 'Quem acordar vai achar que sempre foi esse ano.'),
  lamps: x('One in three will not start. The repair is running late.', 'Um em cada três não liga. O conserto está atrasado.'),
  wood: x('Another team is doing the stars. You have the tree.', 'Outra equipe cuida das estrelas. A árvore é com você.'),
  gas: x('You won’t remember me either. Good morning, for tomorrow.', 'De mim você também não vai lembrar. Bom dia, para amanhã.'),
}
export const HERE = x('Choose the year where history carries on, wake the machines, and take the extra years off a tree so that it agrees with the calendar.', 'Escolha o ano de onde a história continua, ligue as máquinas e tire de uma árvore os anos que sobram, para ela concordar com o calendário.')
export const HOW = x('Drag on the wood: the line and the blade follow your hand. On the keyboard, the arrows move the line, the blade and the choice of replicator, and Enter tries it again.', 'Arraste na madeira: a linha e a lâmina seguem a sua mão. No teclado, as setas movem a linha, a lâmina e a escolha do replicador, e Enter tenta de novo.')
export const ABOUT = [
  x('An installation buried under Yellowstone, built to put humanity back after the end of the world. It holds five hundred thousand replicators, and one surviving person is enough to start it. It then wakes a new copy of any key staff who are missing.', 'Uma instalação enterrada em Yellowstone, feita para refazer a humanidade depois do fim do mundo. São quinhentos mil replicadores, e basta uma pessoa viva para ligar tudo. Aí ela acorda uma cópia nova de cada funcionário importante que estiver faltando.'),
  x('Somebody with the highest clearance sets the date from which history resumes. When the work is done, tree rings, stars and laboratory dates are falsified, and an amnestic released all over the world makes everybody forget.', 'Alguém com o acesso mais alto escolhe a data em que a história recomeça. No fim da obra, anéis de árvore, estrelas e datações de laboratório são falsificados, e um amnéstico solto no mundo inteiro faz todo mundo esquecer.'),
  x('It has been used at least twice. The records from before the first known time are lost.', 'Ela já foi usada pelo menos duas vezes. Os registros anteriores à primeira que se conhece se perderam.'),
  x('It is not working well. Only 60 to 75% of what it makes is viable, and the date for the end of the repairs keeps moving.', 'Ela não anda bem. Só de 60 a 75% do que produz é viável, e a data do fim do conserto vive mudando.'),
]
export const CONTAIN = [
  x('The way in is disguised as a disused ranger station. Whoever works there cannot leave the park, and has their memory replaced when transferred.', 'A entrada parece um posto da guarda desativado. Quem trabalha ali não pode sair do parque e tem a memória trocada quando é transferido.'),
  x('Rings of devices keep reality and time steady around it. If twenty years go by after the end and nobody has started it, it opens to any human being.', 'Aparelhos em volta mantêm firmes a realidade e o tempo. Se passarem vinte anos do fim sem que a liguem, ela abre para qualquer ser humano.'),
]
export const OURS = x('The pine, the blade, the tags, the recorded voice, the gas with its valve and the years on this page are ours, and so are the machines that will not start. The false tree rings, the historian’s advice and the faulty output come from the file.', 'O pinheiro, a lâmina, as etiquetas, a voz gravada, o gás com a válvula e os anos desta página são nossos, e também as máquinas que não ligam. Os anéis falsos, o conselho da historiadora e a produção com defeito vêm da ficha.')
export const WARN = x('The original mentions human remains and people grown without consciousness.', 'O original fala de restos humanos e de pessoas criadas sem consciência.')
