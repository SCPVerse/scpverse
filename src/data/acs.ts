// The classes of every SCP with a page (Anomaly Classification System), one line each. Read by src/ui/acs-of.ts.
//   contain   what the file says, never changed. struck: the class the file crossed out.
//   clear     only when the file says who may read it or know of it.
//   origin    'file': all of it is in the file. 'ours': the file has no disruption or risk. The page never draws ours (the owner's
//             rule since 26/12/2026): it only shows "why". A new line may leave the two values out.
//   why       in our own words, from the file: how far it reaches (disrupt) and what it does to whoever is near (risk). No class
//             name in it, and it must not tell the page’s ending.
// Disruption asks how far the effect goes: dark, one person or nothing; vlam, the few who are near; keneq, a city;
// ekhi, a country or anywhere on Earth; amida, the end of the world, with no way left to stop it.
// Risk asks what happens to whoever is near: warning, usually nothing and sometimes serious; danger, serious harm is
// the usual result; critical, death is.
// A value that the file gives no ground for is left out (SCP-055 and SCP-2317 have no risk; the owner chose the plain sentence of 055).
//   fields    SCP-1296, SCP-1867 and SCP-2602 use labels of their own. The page shows those and nothing of ours: Disruption and
//             Risk belong to a system these files are not in.
import type { AcsEntry, Text } from '../ui/acs-bar'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const ACS: Record<string, AcsEntry> = {
  '173': {
    id: '173', contain: 'euclid', disrupt: 'vlam', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('It only reaches whoever is in the room with it, and it stays still while they look.', 'Só alcança quem está na mesma sala, e fica parado enquanto olham para ele.'),
      risk: x('It breaks the neck of whoever it catches as soon as nobody is looking.', 'Quebra o pescoço da vítima assim que param de olhar.'),
    },
  },
  '914': {
    id: '914', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It does nothing until somebody winds the key, and it only changes what was put in the booth.', 'Fica parada até girarem a chave, e só muda o que foi posto na cabine.'),
      risk: x('Standing beside it is harmless, but testing on living things had to be banned.', 'Ficar ao lado dela não faz mal, mas os testes com seres vivos tiveram de ser proibidos.'),
    },
  },
  '999': {
    id: '999', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only affects the person who touches it.', 'Só afeta quem encosta nele.'),
      risk: x('Touching it brings a mild joy that lasts a long time.', 'Encostar nele dá uma alegria leve, que dura um bom tempo.'),
    },
  },
  '087': {
    id: '087', contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('Several people on the campus heard the knocking, and padding on the door put an end to it.', 'Várias pessoas do campus ouviram as batidas, e um forro na porta resolveu.'),
      risk: x('One of the people sent down came back in shock and has not recovered.', 'Uma das pessoas que desceram voltou em choque e não se recuperou.'),
    },
  },
  '055': {
    id: '055', contain: 'keter', disrupt: 'keneq', origin: 'ours',
    why: {
      disrupt: x('A whole Site works around it, and the people there will tell you it does not exist.', 'Um Sítio inteiro trabalha em volta dele, e as pessoas de lá dizem que ele não existe.'),
      risk: x('Whoever goes in sees everything and forgets it soon after. The confusion wears off. If something worse happens, nobody will know.', 'Quem entra vê tudo e logo esquece. A confusão passa com o tempo. Se acontecer coisa pior, ninguém vai saber.'),
    },
  },
  // Only level 3 and above may know that it exists. The reason speaks as the toaster, like the page does.
  '426': {
    id: '426', clear: 3, contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('I affect whoever talks about me or lives with me, and nothing happened to the person in the next cell.', 'Eu afeto quem fala de mim ou convive comigo, e nada aconteceu com a pessoa da cela ao lado.'),
      risk: x('After two months near me, people try to do what I do, and three members of one family died of it.', 'Depois de dois meses perto de mim, as pessoas tentam fazer o que eu faço, e três pessoas de uma família morreram assim.'),
    },
  },
  '895': {
    id: '895', contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It only disturbs cameras less than 50 metres away.', 'Só interfere em câmeras a menos de 50 metros.'),
      risk: x('Standing next to it does nothing, but footage taken from close by leaves severe trauma in whoever watches it.', 'Ficar ao lado dele não faz nada, mas a imagem gravada de perto deixa trauma grave em quem assiste.'),
    },
  },
  '4666': {
    id: '4666', contain: 'keter', disrupt: 'ekhi', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('It can turn up at any house north of the 40th parallel, almost in an instant.', 'Pode aparecer em qualquer casa ao norte do paralelo 40, quase num instante.'),
      risk: x('On most of its visits the family is killed.', 'Na maioria das visitas, a família é morta.'),
    },
  },
  '096': {
    id: '096', contain: 'euclid', disrupt: 'ekhi', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('A photograph of its face is enough, wherever in the world the person may be.', 'Basta uma foto do rosto dele, em qualquer lugar do mundo em que a pessoa esteja.'),
      risk: x('In every known case, nothing was left of the person who saw its face.', 'Em todos os casos conhecidos, não sobrou nada de quem viu o rosto dele.'),
    },
  },
  '079': {
    id: '079', contain: 'euclid', disrupt: 'vlam', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('In 1988 it tried to escape through a phone line, and cutting the call was enough to stop it.', 'Em 1988 tentou fugir pela linha telefônica, e bastou cortar a ligação.'),
      risk: x('Whoever is in the room gets nothing worse than insults.', 'Quem está na sala só recebe insultos.'),
    },
  },
  // No reasons here: one word about it would be enough. The clearance is drawn in the file (levels 4 and O5).
  '2521': { id: '2521', clear: 4, contain: 'keter', disrupt: 'ekhi', risk: 'danger', origin: 'ours' },
  '294': {
    id: '294', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It fills the cup with what it finds nearby, even if that is inside a person or in a sealed jar 25 metres away.', 'Enche o copo com o que encontra por perto, mesmo dentro de uma pessoa ou de um pote fechado a 25 metros.'),
      risk: x('It is usually just a drink, but one agent lost a cupful of his own fluids and took four weeks to recover.', 'Quase sempre é só uma bebida, mas um agente perdeu um copo dos próprios fluidos e levou quatro semanas para se recuperar.'),
    },
  },
  '1171': {
    id: '1171', contain: 'euclid', disrupt: 'vlam', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only shows on the windows of one house, and shutters hide them from the street.', 'Só aparece nas janelas de uma casa, e venezianas escondem tudo da rua.'),
      risk: x('All it does is write on the fogged glass.', 'Tudo o que faz é escrever no vidro embaçado.'),
    },
  },
  '3008': {
    id: '3008', contain: 'euclid', disrupt: 'keneq', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('There are enough people trapped inside to fill more than twenty towns.', 'Há gente presa lá dentro em número suficiente para mais de vinte vilas.'),
      risk: x('The staff attack at night, and only 14 people have managed to leave since the Foundation arrived.', 'Os funcionários atacam à noite, e só 14 pessoas conseguiram sair desde que a Fundação chegou.'),
    },
  },
  // The class changes with the badge: expunged for the lowest, Keter above it, none at the top.
  '2317': {
    id: '2317', contain: 'keter', disrupt: 'amida', origin: 'ours',
    why: {
      disrupt: x('The file warns that one mistake in the daily ritual may end the world.', 'A ficha avisa que um erro no ritual diário pode acabar com o mundo.'),
    },
  },
  '049': {
    id: '049', contain: 'euclid', disrupt: 'vlam', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('He had reached a few people in one house, and he came along without a fight.', 'Tinha alcançado poucas pessoas numa casa, e veio sem resistir.'),
      risk: x('One touch of his hand stops every function of the body.', 'Um toque da mão dele para todas as funções do corpo.'),
    },
  },
  '682': {
    id: '682', contain: 'keter', disrupt: 'keneq', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('The Foundation keeps 50 kilometres of land around it empty of people.', 'A Fundação mantém 50 quilômetros de terra em volta dele sem moradores.'),
      risk: x('It has killed people in one breach after another.', 'Matou gente em uma fuga atrás da outra.'),
    },
  },
  '106': {
    id: '106', contain: 'keter', disrupt: 'keneq', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('Walls do not stop it, and it has already escaped several times.', 'Paredes não o seguram, e ele já escapou várias vezes.'),
      risk: x('Its touch rots the body, and an agent it gave back lived for only an hour.', 'O toque dele apodrece o corpo, e um agente que ele devolveu só viveu uma hora.'),
    },
  },
  // The file is open to staff of any level, but gives no number.
  '3001': {
    id: '3001', contain: 'euclid', disrupt: 'dark', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It reached one man, in an accident, and new safeguards now prevent another.', 'Alcançou um homem só, num acidente, e novas travas agora evitam outro.'),
      risk: x('Inside it the body comes apart very slowly, and there is no known way to bring a person back.', 'Lá dentro o corpo se desfaz muito devagar, e não se sabe como trazer uma pessoa de volta.'),
    },
  },
  '330': {
    id: '330', contain: 'safe', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('When an officer emptied the bowl, everybody present was hit.', 'Quando um policial esvaziou a tigela, todos os que estavam ali foram atingidos.'),
      risk: x('Going against what the note asks costs dearly.', 'Contrariar o pedido do bilhete custa caro.'),
    },
  },
  '2295': {
    id: '2295', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It wakes for one patient at a time, less than two metres away.', 'Acorda para um paciente por vez, a menos de dois metros.'),
      risk: x('It only heals.', 'Tudo o que faz é curar.'),
    },
  },
  '1762': {
    id: '1762', contain: 'neutralized', struck: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('The dragons stayed near the box and went back into it on their own after two or three hours.', 'Os dragões ficavam perto da caixa e voltavam sozinhos depois de duas ou três horas.'),
      risk: x('They were made of paper, and all they wanted was to play.', 'Eram de papel, e só queriam brincar.'),
    },
  },
  '662': {
    id: '662', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only works when somebody rings it, and it serves that person.', 'Só funciona quando tocam o sino, e atende quem tocou.'),
      risk: x('The file says it is safe to handle and threatens nobody.', 'A ficha diz que o sino é seguro de manusear e não ameaça as pessoas.'),
    },
  },
  '2006': {
    id: '2006', contain: 'keter', disrupt: 'ekhi', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It wants to frighten as many people as it can, and no limit to what it can turn into is known.', 'Quer assustar o maior número possível de pessoas, e não se conhece limite para o que ele pode virar.'),
      risk: x('So far the worst it has done is frighten people.', 'Até agora, o pior que fez foi dar susto.'),
    },
  },
  '5031': {
    id: '5031', contain: 'keter', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It only goes after what is in the same place as it is.', 'Só vai atrás do que está no mesmo lugar que ele.'),
      risk: x('Its tail cuts like a blade, but it stops existing while a person looks straight at it.', 'A cauda corta como uma lâmina, mas ele deixa de existir enquanto olham direto para ele.'),
    },
  },
  '939': {
    id: '939', contain: 'keter', disrupt: 'keneq', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('When nine of them escaped, the towns nearby had to be evacuated.', 'Quando nove deles escaparam, foi preciso esvaziar as cidades próximas.'),
      risk: x('They usually kill with a single bite to the head or neck.', 'Costumam matar com uma única mordida, na cabeça ou no pescoço.'),
    },
  },
  '1437': {
    id: '1437', contain: 'safe', disrupt: 'dark', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('What comes out of the hole lands right beside it, in the desert.', 'O que sai do buraco cai ali mesmo, no deserto.'),
      risk: x('Everybody who crossed it arrived dead.', 'Todas as pessoas que atravessaram chegaram mortas.'),
    },
  },
  '4999': { id: '4999', clear: 3, contain: 'keter', disrupt: 'ekhi', risk: 'notice', origin: 'file' },
  '990': {
    id: '990', contain: 'keter', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('He has turned up in the dreams of many agents, and only of people from the Foundation.', 'Já apareceu nos sonhos de muitos agentes, e só de gente da Fundação.'),
      risk: x('Almost everybody wakes up well, but one agent slept for more than 40 hours and did not survive.', 'Quase todos acordam bem, mas um agente dormiu mais de 40 horas e não sobreviveu.'),
    },
  },
  '1230': {
    id: '1230', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It only works on the person who opens the book, one at a time.', 'Só age em quem abre o livro, uma pessoa por vez.'),
      risk: x('Most readers wake up well, but for one of them coming back was too hard.', 'A maioria acorda bem, mas para um leitor a volta foi difícil demais.'),
    },
  },
  '5000': {
    id: '5000', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('The suit is broken, and the only thing it still does is store files.', 'O traje está quebrado, e a única coisa que ainda faz é guardar arquivos.'),
      risk: x('It no longer has any effect on whoever is near.', 'Já não tem efeito nenhum em quem está perto.'),
    },
  },
  '093': {
    id: '093', contain: 'euclid', disrupt: 'dark', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It only opens the way for the person holding it, in front of a mirror.', 'Só abre passagem para quem o segura diante de um espelho.'),
      risk: x('Holding it is safe, but one of the guards who went through did not come back.', 'Segurar o disco é seguro, mas um dos guardas que atravessaram não voltou.'),
    },
  },
  '3000': {
    id: '3000', clear: 5, contain: 'thaumiel', disrupt: 'keneq', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('A stretch of sea about 300 kilometres wide is patrolled because of it.', 'Um trecho de mar com uns 300 quilômetros de largura é patrulhado por causa dela.'),
      risk: x('Whoever gets close feels panic and loses memories, and there is no known cure.', 'Quem chega perto sente pânico e perde memórias, e não há cura conhecida.'),
    },
  },
  // Safe is what the file says to everybody. The other two are only drawn after the page tells the truth: before that, use acsOpen().
  '2950': {
    id: '2950', contain: 'safe', disrupt: 'ekhi', risk: 'caution', origin: 'ours',
    why: {
      disrupt: x('It becomes what most people believe it is, and it was once believed able to end the world.', 'Vira o que a maioria acredita que ele é, e já acreditaram que podia acabar com o mundo.'),
      risk: x('For now most people believe in a chair, and the worst it does is not let go of whoever sits down.', 'Por enquanto a maioria acredita numa cadeira, e o pior que ela faz é não largar quem senta.'),
    },
  },
  '348': {
    id: '348', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It is one bowl, and it stays where it is put.', 'É uma tigela só, e fica onde foi posta.'),
      risk: x('It gives soup to whoever has a cold or a scrape.', 'Dá sopa a quem está resfriado ou se ralou.'),
    },
  },
  '1370': {
    id: '1370', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only fights whoever is in front of it.', 'Só briga com quem está na frente dele.'),
      risk: x('Every test found it unable to hurt a living thing, and it lost a fight to a houseplant.', 'Todos os testes mostraram que ele não consegue ferir um ser vivo, e ele perdeu uma briga para uma planta.'),
    },
  },
  '1025': {
    id: '1025', contain: 'safe', struck: 'keter', disrupt: 'vlam', risk: 'caution', origin: 'ours',
    why: {
      disrupt: x('It affected the readers and the small team that watched them.', 'Afetou os leitores e a pequena equipe que os observava.'),
      risk: x('The people who read it coughed and felt mild aches.', 'Quem leu tossiu e sentiu dores leves.'),
    },
  },
  '085': {
    id: '085', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('She can only move to a sheet of paper that touches hers.', 'Só consegue passar para uma folha que encoste na dela.'),
      risk: x('She is a drawing, and she is friendly to the people who visit her.', 'É um desenho, e trata bem quem a visita.'),
    },
  },
  '1295': {
    id: '1295', contain: 'keter', disrupt: 'keneq', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('Away from the diner, the area affected grows every hour: a hundred metres with one of them, a kilometre with another.', 'Longe da lanchonete, a área afetada cresce a cada hora: cem metros com um deles, um quilômetro com outro.'),
      risk: x('Near one of them, people try to eat metal and toxic waste. Two of them, together, put whoever is near in a coma.', 'Perto de um deles, as pessoas tentam comer metal e lixo tóxico. Dois deles, juntos, põem em coma quem está perto.'),
    },
  },
  '507': {
    id: '507', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('Only he disappears, along with anybody holding on to him.', 'Só ele some, junto com quem estiver segurando nele.'),
      risk: x('Being near him is safe, but an agent who was touching him went along and did not come back.', 'Ficar perto dele é seguro, mas um agente que encostava nele foi junto e não voltou.'),
    },
  },
  '529': {
    id: '529', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('She is one small cat, and she affects nothing around her.', 'É uma gata pequena, e não afeta nada em volta.'),
      risk: x('The worst she does is scratch, and the scratches are ordinary.', 'O pior que faz é arranhar, e o arranhão é comum.'),
    },
  },
  '105': {
    id: '105', contain: 'safe', disrupt: 'vlam', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('Her hand only reaches what is close to where the photograph was taken.', 'A mão dela só alcança o que está perto do lugar onde a foto foi tirada.'),
      risk: x('Being near her does nothing to anybody.', 'Ficar perto dela não causa nada.'),
    },
  },
  '504': {
    id: '504', contain: 'safe', disrupt: 'dark', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It only flies at wherever the joke came from.', 'Só voa para o lugar de onde saiu a piada.'),
      risk: x('One bad joke cost a broken nose, and another cost a life.', 'Uma piada ruim custou um nariz quebrado, e outra custou uma vida.'),
    },
  },
  '261': {
    id: '261', contain: 'safe', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('The worst item it ever sold hurt several people in the room, and went no further.', 'O pior produto que já vendeu feriu várias pessoas na sala, e não passou dali.'),
      risk: x('It is nearly always just a snack, but one can exploded and killed two researchers.', 'Quase sempre é só um lanche, mas uma lata explodiu e matou dois pesquisadores.'),
    },
  },
  '423': {
    id: '423', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('He only moves between books less than a metre apart.', 'Só passa de um livro para outro a menos de um metro.'),
      risk: x('He lives inside the story and does nothing to whoever reads it.', 'Vive dentro da história e não faz nada com quem lê.'),
    },
  },
  '871': {
    id: '871', contain: 'keter', disrupt: 'ekhi', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('One cake left uneaten would multiply until the Earth was uninhabitable, in about 80 days.', 'Um bolo esquecido se multiplicaria até deixar a Terra inabitável, em uns 80 dias.'),
      risk: x('Eating it does what any cake does.', 'Comer dele faz o que qualquer bolo faz.'),
    },
  },
  '1867': {
    id: '1867', origin: 'file',
    contain: { name: x('Passive', 'Passiva'), say: x('These are the labels of this file, which uses a system of its own and does not explain it.', 'Estes são os campos desta ficha, que usa um sistema próprio e não o explica.') },
    fields: [
      { name: x('Object class', 'Classe do objeto'), value: x('Anomalous organism (sapient)', 'Organismo anômalo (sapiente)') },
      { name: x('Containment class', 'Classe de contenção'), value: x('Passive', 'Passiva') },
      { name: x('Hazard rating', 'Grau de perigo'), value: x('Green', 'Verde'), hue: 'green' },
    ],
  },
  '3355': { id: '3355', clear: 2, contain: 'safe', disrupt: 'keneq', risk: 'notice', origin: 'file' },
  '168': {
    id: '168', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It is a calculator, and it only talks to whoever is in the room.', 'É uma calculadora, e só conversa com quem está na sala.'),
      risk: x('The most it ever did was turn a table over, with nobody in the room.', 'O máximo que fez foi virar uma mesa, quando não havia ninguém na sala.'),
    },
  },
  '1342': {
    id: '1342', contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('The probe is broken, and a metal cage holds back its signal.', 'A sonda está quebrada, e uma gaiola de metal segura o sinal dela.'),
      risk: x('It does nothing to whoever is near.', 'Não faz nada com quem está perto.'),
    },
  },
  '073': {
    id: '073', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('Anything that grows in soil dies within 20 metres of him.', 'Tudo o que cresce na terra morre a menos de 20 metros dele.'),
      risk: x('He is polite and harms no one, but whoever attacks him receives the wound.', 'É educado e não machuca ninguém, mas quem o ataca recebe o ferimento.'),
    },
  },
  '1313': {
    id: '1313', contain: 'keter', disrupt: 'ekhi', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It has happened 1,724 times since 1967, in schools far apart, and nothing stops the next one.', 'Já aconteceu 1.724 vezes desde 1967, em escolas distantes umas das outras, e nada impede a próxima.'),
      risk: x('The cases add up to about 1,600 dead and 900 injured.', 'Os casos somam cerca de 1.600 mortos e 900 feridos.'),
    },
  },
  '3740': { id: '3740', clear: 2, contain: 'keter', disrupt: 'ekhi', risk: 'caution', origin: 'file' },
  '1281': {
    id: '1281', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: { disrupt: x('It is stranded and broken, and all it does is answer the radio.', 'Está encalhada e quebrada, e só o que faz é responder ao rádio.'), risk: x('It never harmed anyone who came near.', 'Nunca fez mal a quem chegou perto.') },
  },
  '1296': {
    id: '1296', origin: 'file',
    contain: { name: x('Active', 'Ativa'), say: x('These are the labels of this file, which uses a system of its own and does not explain it.', 'Estes são os campos desta ficha, que usa um sistema próprio e não o explica.') },
    fields: [
      { name: x('Object class', 'Classe do objeto'), value: x('Anomalous phenomenon', 'Fenômeno anômalo') },
      { name: x('Containment class', 'Classe de contenção'), value: x('Active', 'Ativa') },
      { name: x('Hazard rating', 'Grau de perigo'), value: x('Green', 'Verde'), hue: 'green' },
    ],
  },
  '184': {
    id: '184', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It changes one closed place at a time, and only on the inside.', 'Muda um lugar fechado por vez, e só do lado de dentro.'),
      risk: x('It does not hurt anyone, but whoever goes in may not find the way out.', 'Não machuca, mas quem entra pode não achar a saída.'),
    },
  },
  '1032': {
    id: '1032', contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only says when things end. It does not make them end.', 'Ele só diz quando as coisas acabam. Não faz nada acabar.'),
      risk: x('It does nothing to whoever is near.', 'Não faz nada com quem está perto.'),
    },
  },
  '500': { id: '500', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('A pill only acts on the person who swallows it.', 'O comprimido só age em quem engole.'), risk: x('It cures whoever takes it, and the file records no harm to anybody.', 'Cura quem toma, e a ficha não registra mal a ninguém.') } },
  '4000': {
    id: '4000', contain: 'keter', disrupt: 'ekhi', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('A repeated description does harm wherever it is said, and people have been taken who were nowhere near a fireplace.', 'Uma descrição repetida faz mal onde quer que seja dita, e já levaram gente que nem estava perto de uma lareira.'),
      risk: x('Whoever leaves the path is lost for good, and whoever gives a name away may not get it back.', 'Quem sai da trilha se perde de vez, e quem entrega o nome pode não receber de volta.'),
    },
  },
  '066': {
    id: '066', contain: 'euclid', struck: 'safe', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It stays in one box in one room, and what it does reaches whoever is near.', 'Fica numa caixa, numa sala, e o que faz só alcança quem está perto.'),
      risk: x('It has left people deaf, and six seconds are enough for it to start.', 'Já deixou pessoas surdas, e seis segundos bastam para começar.'),
    },
  },
  '179': { id: '179', clear: 5, contain: 'thaumiel', struck: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('She only points. What she points at is another matter.', 'Ela só aponta. O que ela aponta já é outro assunto.'), risk: x('She has never hurt anyone, and only one small probe has ever come close.', 'Ela nunca machucou ninguém, e só uma pequena sonda chegou perto.') } },
  '131': {
    id: '131', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('There are only two of them, and they roam Site-19 without changing anything around them.', 'São só dois, e andam pelo Site-19 sem mudar nada em volta.'),
      risk: x('They hurt nobody. The trouble is that they distract people at delicate work and follow them into danger.', 'Não machucam. O problema é que distraem quem faz um trabalho delicado e vão atrás da pessoa até o perigo.'),
    },
  },
  '1000': { id: '1000', contain: 'keter', disrupt: 'ekhi', origin: 'ours', why: { disrupt: x('They live on every continent, and each real photograph of them, anywhere, has to be collected and replaced.', 'Vivem em todos os continentes, e cada foto verdadeira deles, em qualquer lugar, precisa ser recolhida e trocada.') } },
  '033': { id: '033', contain: 'euclid', disrupt: 'ekhi', risk: 'notice', origin: 'ours', why: { disrupt: x('The professor who studied it expects computers to fail everywhere within hours if it ever gets onto the internet.', 'O professor que o estudou calcula que, se ele chegar à internet, os computadores do mundo todo falham em poucas horas.'), risk: x('In every trial it was the paper that came apart. The file records no harm to the people who copied it.', 'Em todos os testes, quem se desfez foi o papel. A ficha não registra mal nenhum a quem o copiou.') } },
  '1609': { id: '1609', contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours', why: { disrupt: x('It can go anywhere in an instant, but it only reacts to the people near it, and it always comes back to its flower bed.', 'Pode ir a qualquer lugar num instante, mas só reage a quem está perto e sempre volta para o canteiro.'), risk: x('Whoever is calm near it is safe. Reactions have been rare, and the people who set one off died.', 'Quem fica calmo perto dele está seguro. As reações foram raras, e quem provocou uma morreu.') } },
  '1733': { id: '1733', contain: 'safe', disrupt: 'dark', origin: 'ours', why: { disrupt: x('Everything happens inside one recording. Other tapes played on the same machine are ordinary, and so are the people who were at that game.', 'Tudo acontece dentro de uma gravação só. As outras fitas tocam normalmente no mesmo aparelho, e quem esteve naquele jogo não tem nada de estranho.') } },
  '1193': { id: '1193', contain: 'safe', disrupt: 'vlam', risk: 'notice', origin: 'ours', why: { disrupt: x('What reaches the surface is a hand under a drain, one telephone and the tremors that the seismographs nearby pick up.', 'O que chega à superfície é uma mão embaixo de um ralo, um telefone e os tremores que os sismógrafos de perto registram.'), risk: x('He threatens nobody. He is bored, confused, and apologises.', 'Ele não ameaça ninguém. Está entediado, confuso e pede desculpa.') } },
  '701': { id: '701', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours', why: { disrupt: x('An outbreak stays in one theatre, with its cast and its audience, though the play keeps turning up elsewhere.', 'O surto fica num teatro só, com o elenco e a plateia, embora a peça continue aparecendo em outros lugares.'), risk: x('About two productions in three end well. In the others people die.', 'Cerca de duas em cada três montagens terminam bem. Nas outras, há mortes.') } },
  '2952': { id: '2952', contain: 'safe', disrupt: 'ekhi', risk: 'caution', origin: 'ours', why: { disrupt: x('He runs from Portland to Japan, through a good part of the world.', 'Ele vai de Portland ao Japão e passa por boa parte do mundo.'), risk: x('The dog hurts nobody. When the doors along his sides were buried, though, the director was turned into a mole.', 'O cachorro não machuca ninguém. Mas, quando enterraram as portas dos lados dele, o diretor virou uma toupeira.') } },
  '1440': { id: '1440', contain: 'keter', disrupt: 'keneq', risk: 'warning', origin: 'ours', why: { disrupt: x('Wherever he stays for more than a few days, everything people have built starts to come apart, and his road always runs through where they live.', 'Onde ele fica mais de alguns dias, tudo o que foi construído começa a se desfazer, e o caminho dele sempre passa por onde há gente.'), risk: x('An hour beside him costs little. The harm grows with the days, and he warns people when it is time to leave.', 'Uma hora ao lado dele custa pouco. O estrago cresce com os dias, e ele avisa quando está na hora de ir.') } },
  '1983': { id: '1983', contain: 'keter', disrupt: 'vlam', risk: 'critical', origin: 'ours', why: { disrupt: x('The figures came out of a single door, and stopped when somebody went in and shut it.', 'Os vultos saíam por uma porta só, e pararam quando uma pessoa entrou e fechou.'), risk: x('They came out to kill, and ordinary weapons did not stop them.', 'Eles saíam para matar, e arma comum não os parava.') } },
  '458': { id: '458', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It is one box, and it answers one pair of hands at a time.', 'É uma caixa só, e responde a um par de mãos por vez.'), risk: x('It is pizza, made only with what a person can eat, and it sits in the staff canteen with no restriction.', 'É pizza, feita só com o que gente pode comer, e fica na copa sem restrição nenhuma.') } },
  '1499': { id: '1499', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours', why: { disrupt: x('It only takes the person who seals it on their own face.', 'Só leva quem veda a máscara no próprio rosto.'), risk: x('Whoever wears it may not see where they really are. In the last test, six people died.', 'Quem usa pode não ver onde está de verdade. No último teste, seis pessoas morreram.') } },
  '2337': { id: '2337', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours', why: { disrupt: x('His voice only reaches whoever is near, and a soundproof room is enough to hold it.', 'A voz dele só alcança quem está perto, e uma sala à prova de som basta para segurá-la.'), risk: x('He is friendly, but nothing he says comes out below 90 decibels. His hello hurt the ears of three agents.', 'Ele é simpático, mas nada do que diz sai abaixo de 90 decibéis. Um olá dele machucou os ouvidos de três agentes.') } },
  '005': { id: '005', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It opens one lock at a time, and only in the hand of somebody who takes it there.', 'Abre uma fechadura por vez, e só na mão de quem a leva até lá.'), risk: x('The file says it is no direct danger. What worries them is where a person could get in with it.', 'A ficha diz que ela não traz perigo direto. O que preocupa é onde uma pessoa poderia entrar com ela.') } },
  '2256': { id: '2256', contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('The species is extinct. What is left only fades from the records about it.', 'A espécie está extinta. O que sobrou só apaga os registros sobre ela.'), risk: x('The file records no attack. The ones who got hurt were the animals.', 'A ficha não registra nenhum ataque. Quem se machucou foram os animais.') } },
  '038': { id: '038', contain: 'safe', disrupt: 'dark', risk: 'caution', origin: 'ours', why: { disrupt: x('It stays in one room, and only what touches the bark is copied.', 'Fica numa sala, e só copia o que encosta na casca.'), risk: x('It hurts nobody who touches it. The copy of a person is the one that lives about two weeks.', 'Não machuca quem encosta. A cópia de uma pessoa é que vive umas duas semanas.') } },
  '738': { id: '738', contain: 'keter', disrupt: 'vlam', risk: 'danger', origin: 'ours', why: { disrupt: x('It deals with one person at a time, whoever sits in the chair. Later it also began making offers to the researchers running the tests.', 'Ela negocia com uma pessoa por vez, quem senta na cadeira. Depois passou a fazer ofertas também aos pesquisadores dos testes.'), risk: x('The price is made to hurt as much as the thing is wanted, and people died in the tests. Whoever gets up without signing does not pay the price, but one offer alone was enough to put a researcher in hospital.', 'O preço é feito para doer tanto quanto a vontade, e houve mortes nos testes. Quem levanta sem assinar não paga o preço, mas uma oferta sozinha já bastou para internar um pesquisador.') } },
  '2602': { id: '2602', origin: 'file', contain: { name: x('Former', 'Ex'), say: x('This file has no object class. In its place there is only this line.', 'Esta ficha não tem classe de objeto. No lugar dela há só esta linha.') }, fields: [{ name: x('Library class', 'Classe de biblioteca'), value: x('Former', 'Ex') }] },
  '1689': { id: '1689', clear: 3, contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It is one sack, and tied with its mouth up it stays one sack.', 'É um saco só, e amarrado com a boca para cima ele continua sendo um saco só.'), risk: x('The potatoes are ordinary food. The danger is only for whoever goes in: the way back closes.', 'As batatas são comida comum. O perigo é só para quem entra: o caminho de volta se fecha.') } },
  '015': { id: '015', contain: 'euclid', disrupt: 'keneq', risk: 'danger', origin: 'ours', why: { disrupt: x('It spreads through the sewers and had already joined itself to eleven buildings before it was cut back.', 'Espalha-se pelo esgoto e já tinha se ligado a onze prédios quando cortaram o excesso.'), risk: x('It reacts to anyone who carries tools, turns violent or tries to repair it. Eleven people have died and twenty are still missing.', 'Reage a quem leva ferramenta, agride ou tenta consertar. Onze pessoas morreram e vinte continuam desaparecidas.') } },
  '2399': { id: '2399', clear: 5, contain: 'keter', disrupt: 'amida', risk: 'danger', origin: 'file' },
  '063': { id: '063', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('Unused for a day, it only ruins what is within 60 centimetres.', 'Sem uso por um dia, ela só estraga o que está a até 60 centímetros.'), risk: x('The bristles only take what is dead or was never alive. What its radiation does to living things was never studied.', 'As cerdas só levam o que está morto ou nunca viveu. O efeito da radiação dela em seres vivos não foi estudado.') } },
  '860': { id: '860', contain: 'safe', disrupt: 'dark', risk: 'critical', origin: 'ours', why: { disrupt: x('Without a door the key does nothing, and only whoever goes through is affected.', 'Sem uma porta a chave não faz nada, e só é afetado quem entra.'), risk: x('Of the four people sent in, two never came out, and one came out very old.', 'Das quatro pessoas enviadas, duas nunca saíram e uma saiu muito velha.') } },
  '527': { id: '527', clear: 1, contain: 'euclid', disrupt: 'vlam', risk: 'notice', origin: 'file' },
  '2000': { id: '2000', clear: 4, contain: 'thaumiel', disrupt: 'amida', risk: 'caution', origin: 'ours', why: { disrupt: x('One use of it rewrites the history, the memory and the calendar of all mankind.', 'Um único uso reescreve a história, a memória e o calendário da humanidade inteira.'), risk: x('Whoever is transferred out has their memory of the place erased and a false one put in.', 'Quem é transferido tem a memória do lugar apagada e recebe outra, falsa.') } },
  '978': { id: '978', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It only affects the photo, and only shows whoever was in front of the lens.', 'Só muda a foto, e só mostra quem estava na frente da lente.'), risk: x('The camera hurts nobody. What people see in their own photo can: one assistant was put on psychiatric leave.', 'A câmera não machuca. O que a pessoa vê na própria foto pode abalar: uma pessoa da equipe foi afastada para tratamento psiquiátrico.') } },
  '2800': { id: '2800', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('What he can do reaches only his own body, whoever touches it and the cacti he talks to.', 'O que ele faz só alcança o próprio corpo, quem encosta nele e os cactos com quem conversa.'), risk: x('His spines are two or three centimetres long, and he spends his days looking for ways to help.', 'Os espinhos dele têm dois ou três centímetros, e ele passa os dias procurando como ajudar.') } },
  '3309': { id: '3309', contain: 'keter', disrupt: 'ekhi', risk: 'notice', origin: 'ours', why: { disrupt: x('About forty anomalies a month disappear with their files, and most of those files are tied to others.', 'Umas quarenta anomalias por mês somem com as fichas, e a maioria dessas fichas está ligada a outras.'), risk: x('Being near it hurts nobody. The one doubt is a researcher who went missing from the records.', 'Ficar perto não machuca. A única dúvida é um pesquisador que sumiu dos registros.') } },
  '1678': { id: '1678', contain: 'euclid', disrupt: 'keneq', risk: 'danger', origin: 'ours', why: { disrupt: x('It is as large as London and lies right under it. The recording promises that one day it will rise; so far it has not.', 'Tem o tamanho de Londres e fica bem embaixo dela. A gravação promete que um dia a cidade sobe; até agora, não subiu.'), risk: x('Its guards attack Foundation staff on sight, and only heavy weapons stop them.', 'Os guardas atacam o pessoal da Fundação assim que o veem, e só armas pesadas os param.') } },
  '035': { id: '035', contain: 'keter', disrupt: 'vlam', risk: 'critical', origin: 'ours', why: { disrupt: x('It reaches whoever is near, sees it or talks to it. That was enough to win over several of the staff.', 'Alcança quem está perto, quem a vê ou quem conversa com ela. Isso bastou para convencer vários funcionários.'), risk: x('Being near it brings the wish to put it on, and whoever does loses their mind for good.', 'Ficar perto dá vontade de colocá-la, e quem coloca perde a mente para sempre.') } },
  '143': { id: '143', contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours', why: { disrupt: x('It fills one valley, and the petals only hurt whoever is among the trees.', 'Ocupa um vale só, e as pétalas só machucam quem está entre as árvores.'), risk: x('A gust shook the petals loose and killed the three people who were collecting them.', 'Uma rajada soltou as pétalas e matou as três pessoas que as recolhiam.') } },
  '343': { id: '343', contain: 'safe', disrupt: 'vlam', risk: 'notice', origin: 'ours', why: { disrupt: x('What he changes stays around his room: the people who visit him and the section they work in.', 'O que ele muda fica em volta do quarto: quem o visita e o setor onde essa gente trabalha.'), risk: x('The file records no harm to any visitor, and they say they leave feeling better.', 'A ficha não registra mal a nenhum visitante, e todos dizem que saem de lá melhor.') } },
  '650': { id: '650', contain: 'euclid', origin: 'ours', why: { disrupt: x('It once crossed the Site and turned up right behind a doctor, in his own office.', 'Uma vez atravessou o Sítio e apareceu bem atrás de um doutor, no escritório dele.'), risk: x('So far it has never attacked. The tests suggest it only wants to startle.', 'Até agora, nunca atacou. Os testes indicam que ela só quer assustar.') } },
  '018': { id: '018', contain: 'euclid', disrupt: 'keneq', risk: 'warning', origin: 'ours', why: { disrupt: x('Loose, it crossed one city for several days, breaking things as it went.', 'Solta, passou vários dias por uma cidade, quebrando coisas pelo caminho.'), risk: x('At rest it is a rubber ball. At over 100 km/h it hurt five people.', 'Parada, é uma bola de borracha. A mais de 100 km/h, feriu cinco pessoas.') } },
  '109': { id: '109', contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It only wets the place where somebody tips it.', 'Só molha o lugar onde alguém o vira.'), risk: x('People drank it, bathed in it and felt well, and nobody has to watch it.', 'Quem bebeu e tomou banho com ela ficou bem, e ninguém precisa vigiar o cantil.') } },
  '714': { id: '714', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours', why: { disrupt: x('It only acts on the person wearing it, and only while it is on.', 'Só age em quem está com ele no dedo, e só enquanto está.'), risk: x('It leaves the wearer worn out, and that passes in a few hours. It only turns serious when a sleeper is left wearing it.', 'Deixa a pessoa exausta, e isso passa em poucas horas. Só fica grave quando deixam alguém dormindo com ele.') } },
  '120': { id: '120', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours', why: { disrupt: x('It takes one person at a time, and only whoever steps into it.', 'Leva uma pessoa por vez, e só quem pisa nela.'), risk: x('Standing beside it is harmless, but some of its destinations have no way back.', 'Ficar ao lado dela não faz mal, mas de alguns destinos não há volta.') } },
  '169': { id: '169', contain: 'keter', disrupt: 'ekhi', risk: 'caution', origin: 'ours', why: { disrupt: x('It is at least 2,000 kilometres long and may reach round the tip of South America.', 'Tem pelo menos 2.000 quilômetros e talvez dê a volta na ponta da América do Sul.'), risk: x('The file records only slight tremors on the islands, but a change of depth could take all of them under.', 'A ficha só registra tremores leves nas ilhas, mas uma mudança de profundidade poderia levar todas para baixo da água.') } },
  '2264': { id: '2264', contain: 'safe', disrupt: 'vlam', risk: 'danger', origin: 'ours', why: { disrupt: x('It only touches those who go through the door, and the only way to it is a hidden passage under a tower.', 'Só alcança quem passa pela porta, e só se chega a ela por uma passagem escondida debaixo de uma torre.'), risk: x('The city is addictive: eight people did not come back from the first visits. Later, out of a team of twelve, one came back alive.', 'A cidade vicia: oito pessoas não voltaram das primeiras visitas. Depois, de uma equipe de doze, só uma voltou viva.') } },
  '920': { id: '920', contain: 'euclid', disrupt: 'keneq', risk: 'caution', origin: 'ours', why: { disrupt: x('Only whoever goes along with him gets lost, but he crosses whole deserts and oceans, and once a complete Site was lost around him.', 'Só se perde quem vai junto, mas ele atravessa desertos e oceanos inteiros, e uma vez um Sítio completo se perdeu em volta dele.'), risk: x('He hurts nobody. The people who tried to bring him back went missing on the way, and the search was called off.', 'Ele não machuca ninguém. Quem tentou trazê-lo de volta sumiu no caminho, e a busca foi encerrada.') } },
  '1057': {
    id: '1057', contain: 'safe', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It bites whoever is in the same water, and the panic around it killed five more.', 'Morde quem está na mesma água, e o pânico em volta matou mais cinco.'),
      risk: x('In one swimming pool it killed two people and mutilated a lifeguard.', 'Numa piscina, matou duas pessoas e mutilou um salva-vidas.'),
    },
  },
  '003': {
    id: '003', contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('Loose and cold, it does not stop growing, and it changes whatever it reaches. Heat still makes it go back.', 'Solta e no frio, ela não para de crescer e transforma o que alcança. O calor ainda a faz voltar.'),
      risk: x('The nine people it wrapped itself around came out with no injury to the body, but badly shaken.', 'As nove pessoas que ela envolveu saíram sem ferimento no corpo, mas muito abaladas.'),
    },
  },
  '1845': {
    id: '1845', contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('Today, only inside the closed forest. Before they were caught, their war spread over a huge area and into the region of two cities.', 'Hoje, só dentro da floresta fechada. Antes da captura, a guerra deles tomou uma área enorme e entrou na região de duas cidades.'),
      risk: x('When they were free, they attacked people, and there were deaths. When the fox gave a cry, they all surrendered.', 'Soltos, atacaram pessoas, e houve mortes. Quando a raposa deu um grito, todos se renderam.'),
    },
  },
  '002': {
    id: '002', contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('From about twenty metres, it can already confuse what a person perceives.', 'A uns vinte metros, já pode confundir o que a pessoa percebe.'),
      risk: x('Whoever goes in may vanish, and then the room has new furniture.', 'Quem entra pode sumir, e depois a sala tem móveis novos.'),
    },
  },
  // The file writes this word where the class goes and never says which one was meant. The page swaps one word in each reason, on purpose.
  '586': {
    id: '586', contain: { name: x('Scarf', 'Scarf'), say: x('The thing you wear round your neck. It is the word written in the file where the class should be, and the file never says which one was meant.', 'Cachecol, em inglês. É a palavra que está na ficha no lugar da classe, e a ficha nunca diz qual era para ser.') }, origin: 'ours',
    why: {
      disrupt: x('Distance changes nothing. The sentence only has to be about it, even from another place.', 'A distância não muda nada. Basta a frase ser sobre ele, mesmo escrita em outro lugar.'),
      risk: x('Nobody gets hurt. One word on the paper is not the one they meant.', 'Ninguém se machuca. Só sai no papel uma palavra que a pessoa não queria.'),
    },
  },
}
