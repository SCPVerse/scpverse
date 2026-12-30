"""P23: builds public/data/links.json, the strings of the cork board (#/board). Every reason is checked before it is written.
Usage, from site/:  python -I tools/build-links.py <pages.json>
pages.json is a cache kept out of the repo: {"scp-049": {"text", "tags", "lic"}, "experiment-log-914": …}, the text of each article
as it was on the wiki on 24/12/2026 (24 December). By hand: MADE/MET/TEST/CITE below carry a piece of the article that must be there, or the build stops.
THEMES do the same for every file on their list. No string by rule (same author, same site): true, but they told the player nothing."""
import json, re, sys, collections
P = json.load(open(sys.argv[1], encoding='utf8'))
D = json.load(open('public/data/files.json', encoding='utf8'))
ROW = {r[0]: r for r in D['rows']}
POOL = re.findall(r"'(\d+)': \['[pcoli]'", open('src/data/cases-pool.ts', encoding='utf8').read())
NODES = sorted(set(POOL) | {'035', '701', '3000', '4666', '5000'}, key=int)
flat = {k: re.sub(r'\s+', ' ', v['text']) for k, v in P.items()}
def page(x): return flat['scp-' + x if x.isdigit() else {'log682': 'experiment-log-t-98816-oc108-682', 'log914': 'experiment-log-914'}[x]]

# a, b, kind, where, proof (regex), en, pt
HAND = [
 # one made the other
 ('914', '427', 'made', '427', r'placing a pill of SCP-500 in the Input booth of SCP-914', 'A pill went in on Fine. This locket came out.', 'Um comprimido entrou no ajuste Fino. Saiu este medalhão.'),
 ('500', '427', 'made', '427', r'placing a pill of SCP-500', 'This locket used to be one of those pills.', 'Este medalhão já foi um daqueles comprimidos.'),
 ('067', '085', 'made', '085', r'experiment conducted between SCP-067 and SCP-914', 'She was drawn with this very pen.', 'Ela foi desenhada com esta caneta.'),
 ('085', '914', 'made', '085', r'Using the \[Fine\] setting', 'A drawing went in, and she came out alive.', 'Entrou um desenho, e ela saiu viva.'),
 ('914', '005', 'made', 'log914', r'A perfect copy of SCP-005', 'It turned an ordinary key into a perfect copy of this one.', 'Transformou uma chave comum numa cópia perfeita desta.'),
 # they met
 ('682', '079', 'met', '079', r'same chamber for 43 minutes', 'They spent 43 minutes in the same room, talking.', 'Passaram 43 minutos na mesma sala, conversando.'),
 ('682', '999', 'met', '999', r'nonstop laughter', 'One tickled the other until it could not stop laughing.', 'Um fez cócegas no outro até ele não parar mais de rir.'),
 ('131', '173', 'met', '131', r'cleaning of the container of SCP-173', 'The two little ones stared at it and saved a cleaner.', 'As duas pequenas encararam a estátua e salvaram um faxineiro.'),
 ('408', '529', 'met', '408', r'versions of SCP-529', 'The swarm filled a corridor with copies of the cat.', 'O enxame encheu um corredor com cópias da gata.'),
 ('408', '682', 'cite', '408', r'most notably SCP-682', 'When the swarm is scared, it pretends to be the lizard.', 'Quando se assusta, o enxame finge ser o lagarto.'),
 ('073', '076', 'cite', '073', r'showed familiarity', 'When they told him about the other, he said he already knew.', 'Quando contaram do outro, ele disse que já sabia de tudo.'),
 ('035', '682', 'cite', '035', r'most notably SCP-4715 and SCP-682', 'The mask takes an interest in the lizard. A doctor is worried.', 'A máscara se interessa pelo lagarto. Um doutor está preocupado.'),
 ('187', '120', 'cite', '187', r'sent through SCP-120', 'She saw a man swollen. Later he went through the pool, into space.', 'Ela viu um homem inchado. Depois ele passou pela piscina, para o espaço.'),
 ('294', '085', 'met', '294', r'Upon introduction to SCP-085', 'They ordered a drawn milkshake for her. Delicious, she said.', 'Pediram um milk-shake desenhado para ela. Disse que estava delicioso.'),
 ('079', '076', 'cite', '079', r'Where is SCP-076-02', 'In an interview, the computer asks where he is.', 'Numa entrevista, o computador pergunta onde ele está.'),
 # test logs
 ('682', '173', 'test', 'log682', r'without pause for six hours', 'They were locked in together. One stared at the other for six hours.', 'Trancaram os dois juntos. Um encarou o outro por seis horas.'),
 ('682', '3008', 'test', 'log682', r'18 instances of SCP-3008-2 emerged', 'They put 682 inside. The staff brought it back in 18 boxes.', 'Puseram o 682 lá dentro. Os funcionários devolveram em 18 caixas.'),
 ('682', '096', 'test', 'log682', r'twenty-seven \(27\) hours', 'Twenty-seven hours of screams. Both came out badly.', 'Vinte e sete horas de gritos. Os dois saíram mal.'),
 ('682', '049', 'test', 'log682', r'Never have I seen it so malignant', 'He looked at 682 and said he had never seen the Pestilence so strong.', 'Ele olhou o 682 e disse que nunca viu a Pestilência tão forte.'),
 ('682', '524', 'test', 'log682', r'SCP-682 climbs four \(4\) meters up the wall', 'The rabbit bit its leg. 682 climbed the wall to get away.', 'O coelho mordeu a pata dele. O 682 subiu na parede para fugir.'),
 ('682', '3521', 'test', 'log682', r'completely consumed by bananas', 'It swallowed one capsule. The building filled up with bananas.', 'Engoliu uma cápsula. O prédio se encheu de bananas.'),
 ('682', '738', 'test', 'log682', r'Your Foundation couldn\'t afford it', 'They asked the price of getting rid of 682. Too expensive.', 'Perguntaram quanto custava dar fim no 682. Caro demais.'),
 ('682', '662', 'test', 'log682', r'Mr\. Deeds is asked if he can kill SCP-682', 'They asked the butler to get rid of 682. He was very sorry.', 'Pediram ao mordomo para dar fim no 682. Ele lamentou muito.'),
 ('682', '1437', 'test', 'log682', r'thrown down SCP-1437', 'Thrown down the hole, 682 came flying back made of glass.', 'Jogado no buraco, o 682 voltou voando, feito de vidro.'),
 ('682', '1915', 'test', 'log682', r'resembling a large komodo dragon', 'In front of this man, 682 became a komodo dragon.', 'Diante deste homem, o 682 virou um dragão-de-komodo.'),
 ('682', '067', 'test', 'log682', r'proudly examining its creation', 'It picked up the pen and drew itself on the floor.', 'Pegou a caneta e desenhou a si mesmo no chão.'),
 ('682', '017', 'test', 'log682', r'most god-awful roar', '682 roared so loud that the shadow went back to its corner.', 'O 682 rugiu tão alto que a sombra voltou para o canto.'),
 ('682', '272', 'test', 'log682', r"dropped onto SCP-682's shadow", 'This nail went into its shadow, and 682 could not leave.', 'Este prego entrou na sombra dele, e o 682 ficou preso.'),
 ('682', '1739', 'test', 'log682', r'Isaac682: You dare', 'Sent back in time, 682 used the chat to complain.', 'Mandado para o passado, o 682 usou o chat para reclamar.'),
 ('914', '999', 'test', 'log914', r'SCP-999 was at first eager to donate', 'It gave some of its slime for the machine, once somebody had calmed it down.', 'Doou um pouco da gosma para a máquina, depois que alguém o acalmou.'),
 ('914', '939', 'test', 'log914', r'Five adult SCP-939 specimens', 'Five of them went into the machine, one per setting.', 'Cinco deles entraram na máquina, um em cada ajuste.'),
 ('914', '447', 'test', 'log914', r'identical to SCP-447-2', 'The machine once gave out the same green slime.', 'A máquina já soltou a mesma gosma verde.'),
 ('914', '1048', 'test', 'log914', r'eerily similar to SCP-1048', 'One result was so like this bear that somebody asked for a tracker.', 'Um resultado saiu tão parecido com este urso que alguém pediu um rastreador.'),
 ('500', '008', 'test', '008', r'SCP-500 has been found to be able to completely cure SCP-008', 'The pill cures the plague, even near the end.', 'O comprimido cura a praga, mesmo perto do fim.'),
 ('500', '409', 'test', '409', r'treated with SCP-500', 'A man was turning to crystal. One pill, nine days, and he was well.', 'Um homem virava cristal. Um comprimido, nove dias, e ele sarou.'),
 ('500', '038', 'test', '038', r'able to clone SCP-500', 'The tree grows copies of the pill. Only some work.', 'A árvore dá cópias do comprimido. Só algumas funcionam.'),
 ('500', '208', 'test', '208', r'he still tells better jokes', 'They compared the two cures. He says his jokes are better.', 'Compararam as duas curas. Ele diz que as piadas dele são melhores.'),
 ('038', '173', 'test', '038', r'SCP-173, deemed a suitable test subject', 'They tried to grow a second statue on the tree.', 'Tentaram fazer uma segunda estátua crescer na árvore.'),
 ('009', '107', 'test', '009', r'Red snow', 'In another universe they mixed the two, and it snowed red.', 'Em outro universo juntaram as duas, e nevou vermelho.'),
 ('009', '507', 'cite', '009', r'chance occurrence of SCP-507', 'He came back from another world with a report about this ice.', 'Ele voltou de outro mundo com um relatório sobre este gelo.'),
 ('458', '049', 'test', '458', r'SCP-049 Small, French bread', 'His pizza: small, thin crust, extra olives.', 'A pizza dele: pequena, massa fina, azeitona extra.'),
 ('458', '076', 'test', '458', r'SCP-076-2 Large, meatballs', 'His pizza: large, nothing but meat, thick crust.', 'A pizza dele: grande, só carne, massa grossa.'),
 ('458', '343', 'test', '458', r'SCP-343 Large, almost every topping', 'His pizza: large, with almost every topping there is.', 'A pizza dele: grande, com quase todo recheio que existe.'),
 ('458', '999', 'test', '458', r'SCP-999 Soft dough base', 'Its pizza is all chocolate and sweets.', 'A pizza dele é toda de chocolate e bala.'),
 ('458', '4999', 'test', '458', r'SCP-4999 Extra large', 'His pizza: extra large, two halves of different flavours.', 'A pizza dele: gigante, metade de cada sabor.'),
 ('458', '105', 'test', '458', r'SCP-105 Small, olives', 'Her pizza: small, wheat crust, olives.', 'A pizza dela: pequena, massa integral, azeitona.'),
 ('458', '682', 'test', '458', r'SCP-682 Large, thin wheat crust', 'They gave 682 the box. Its pizza had a face on it.', 'Deram a caixa ao 682. A pizza dele tinha um rosto.'),
 ('458', '3300', 'test', '458', r'SCP-3300-1 Large, extra cheese', 'Their pizza comes out of the box wet.', 'A pizza deles sai molhada da caixa.'),
 ('458', '108', 'test', '458', r'SCP-108-1 Large, pepperoni', 'Her pizza: large, pepperoni, thick crust.', 'A pizza dela: grande, pepperoni, massa grossa.'),
 # one names the other
 ('5000', '1370', 'cite', '5000', r'propaganda speeches from SCP-1370', 'The world ends, and the little robot takes over the television.', 'O mundo acaba, e o robozinho toma conta da televisão.'),
 ('5000', '662', 'cite', '5000', r"matches that of 'Mr\. Deeds'", 'In this diary, the butler visits heads of state.', 'Neste diário, o mordomo visita chefes de Estado.'),
 ('5000', '1048', 'cite', '5000', r'hordes of bears created by 1048', 'In this diary, hordes of its bears run through Paris.', 'Neste diário, hordas de ursos dele correm por Paris.'),
 ('5000', '169', 'cite', '5000', r"along SCP-169's back", 'In this diary, they set off bombs on its back.', 'Neste diário, soltam bombas nas costas dele.'),
 ('5000', '1678', 'cite', '5000', r'abandons containment of SCP-1678', 'In this diary, they stop guarding the city underneath.', 'Neste diário, param de vigiar a cidade de baixo.'),
 ('5000', '2000', 'cite', '5000', r'obliterating SCP-2000', 'In this diary, they destroy the machine that would save us.', 'Neste diário, destroem a máquina que salvaria a gente.'),
 ('5000', '1440', 'cite', '5000', r'from refugee camp to refugee camp', 'In this diary, they carry the old man from camp to camp.', 'Neste diário, levam o velho de abrigo em abrigo.'),
 ('5000', '610', 'cite', '5000', r'Samples of SCP-610 are dispersed', 'In this diary, they spread it through the big cities.', 'Neste diário, espalham a doença pelas grandes cidades.'),
 ('5000', '3199', 'cite', '5000', r'SCP-3199 eggs are now being airdropped', 'In this diary, its eggs are dropped from planes.', 'Neste diário, os ovos dela caem de aviões.'),
 ('5000', '4666', 'cite', '5000', r'technically Christmas everywhere', 'In this diary, they make it Christmas everywhere, for him.', 'Neste diário, fazem ser Natal no mundo todo, para ele.'),
 ('427', '453', 'cite', '453', r'Use of SCP-427 authorised', 'They used the locket to save somebody from the club.', 'Usaram o medalhão para salvar alguém da boate.'),
 ('407', '507', 'cite', '507', r'experimentation with SCP-407', 'He met, in another world, the fungus this song makes.', 'Em outro mundo, ele topou com o fungo que esta música faz.'),
 ('507', '076', 'cite', '507', r'challenging SCP-076-2', 'He may not challenge the other to noughts and crosses.', 'Ele está proibido de desafiar o outro no jogo da velha.'),
 ('689', '682', 'test', 'log682', r'SCP-682 exposed to SCP-689', 'They turned off the lights for five minutes and waited.', 'Apagaram a luz por cinco minutos e esperaram.'),
 ('131', '689', 'cite', '131', r'such as SCP-689', 'The little ones never blink. They could guard this one too.', 'As pequenas nunca piscam. Poderiam vigiar esta também.'),
 ('217', '882', 'cite', '217', r'NOT to be allowed near SCP-882', 'Whoever has this virus must stay away from this machine.', 'Quem tem este vírus não pode chegar perto desta máquina.'),
 ('035', '148', 'cite', '035', r'walls of its containment cell with SCP-148', 'The mask’s cell is lined with this metal.', 'A cela da máscara é forrada com este metal.'),
 ('247', '148', 'cite', '247', r'lined with SCP-148', 'Her enclosure is lined with this metal.', 'O cercado dela é forrado com este metal.'),
 ('023', '1111', 'cite', '023', r'variant of the same phenomenon', 'The researchers think the two dogs may be relatives.', 'Os pesquisadores acham que os dois cães podem ser parentes.'),
 ('1048', '2295', 'cite', '1048', r'SCP-2295 is similar', 'Two bears that look alike. One harms, the other mends.', 'Dois ursos parecidos. Um machuca, o outro conserta.'),
 ('2264', '701', 'cite', '2264', r'play being referred to here is SCP-701', 'At this court, they seem to talk about that play.', 'Nesta corte, parece que falam daquela peça.'),
 ('030', '2264', 'cite', '030', r'Alchemists of Alagadda', 'He may have been made by alchemists of this city.', 'Talvez alquimistas desta cidade o tenham feito.'),
 ('946', '536', 'cite', '946', r"SCP-536's testing logs", 'In a debate, one of the gentlemen knew this chamber’s secret logs.', 'Num debate, um dos senhores conhecia os registros secretos desta câmara.'),
 ('457', '1689', 'cite', '457', r'starch dust obtained from SCP-1689', 'Somebody proposed feeding the fire with these potatoes.', 'Alguém propôs alimentar o fogo com estas batatas.'),
 ('006', '018', 'cite', '018', r'some water from SCP-006', 'An inventor working on this ball asked for that water, for an armour.', 'O inventor que mexia com esta bola pediu aquela água para uma armadura.'),
 ('052', '699', 'cite', '052', r'how to open SCP-699', 'A man from the train is glad that nobody can open the box.', 'Um homem do trem acha ótimo ninguém conseguir abrir a caixa.'),
 ('052', '008', 'cite', '052', r'caused by an SCP-008 containment breach', 'A man from the train survived the zombies of 2092.', 'Um homem do trem sobreviveu aos zumbis de 2092.'),
 ('158', '168', 'cite', '158', r'attempt to reproduce SCP-168', 'They want to put a soul into a machine, as with this one.', 'Querem pôr uma alma numa máquina, como nesta aqui.'),
 ('158', '1875', 'cite', '158', r'SCP-1875, SCP-2306', 'The doctors want to use the arm to make another one of these.', 'Os doutores querem usar o braço para fazer outra destas.'),
 ('158', '217', 'cite', '158', r'exposing the body to SCP-217', 'A plan: take the soul out, give the body the virus, put it back.', 'Um plano: tirar a alma, dar o vírus ao corpo, devolver a alma.'),
 ('909', '527', 'cite', '909', r'.', 'Two names on the same list of little misters.', 'Dois nomes na mesma lista de senhores.'),
 ('909', '920', 'cite', '909', r'SCP-920 claims to have misplaced its copy', 'They carry the same list. This one has lost his.', 'Os dois têm a mesma lista. Este perdeu a dele.'),
 ('1025', '016', 'cite', '1025', r'classical symptom of SCP-016', 'Somebody read too much and came down with this.', 'Alguém leu demais e pegou esta doença.'),
 ('1025', '217', 'cite', '1025', r"come down with SCP-217", 'They are afraid that a reader caught this virus.', 'Têm medo de que um leitor tenha pegado este vírus.'),
 ('1032', '343', 'cite', '1032', r'"SCP-343\."', 'One of the clock’s hands has his number written on it.', 'Um dos ponteiros traz o número dele escrito.'),
 ('1032', '016', 'cite', '1032', r'referring to SCP-016', 'One of the clock’s hands seems to be about this germ.', 'Um dos ponteiros parece falar deste micróbio.'),
 ('1000', '2000', 'cite', '1000', r'anchored underneath the structure', 'In the hairy ones’ file there is a link to this machine.', 'Na ficha dos peludos há uma ligação para esta máquina.'),
 ('1000', '2273', 'cite', '1000', r'SCP-2273 may not have a point of origin in a parallel timeline', 'The major may come from the time when the hairy ones ruled.', 'O major talvez venha do tempo em que os peludos mandavam.'),
 ('2000', '1422', 'cite', '2000', r'Yellowstone', 'One is at Yellowstone. The other hid Yellowstone from the Foundation.', 'Uma fica em Yellowstone. A outra escondia Yellowstone da Fundação.'),
 ('2719', '3812', 'cite', '3812', r'SCP-2719 was discovered within the crater', 'He vanished in an explosion. This was found in the crater.', 'Ele sumiu numa explosão. Isto foi achado na cratera.'),
 ('3812', '2000', 'cite', '3812', r'activation of SCP-2000', 'He damaged the machine that rebuilds the world.', 'Ele danificou a máquina que refaz o mundo.'),
 ('2719', '682', 'test', '2719', r'SCP-682 Went inside', 'It pointed at 682, and 682 went inside.', 'Apontou para o 682, e o 682 foi para dentro.'),
 ('2935', '079', 'cite', '2935', r'Hello… SCP-079\. Are you awake', 'On that dead Earth, an agent says hello to the computer. Silence.', 'Naquela Terra morta, um agente diz oi ao computador. Silêncio.'),
 ('2935', '682', 'cite', '2935', r'The corpse of SCP-682', 'On that Earth, even 682 is dead.', 'Naquela Terra, até o 682 morreu.'),
 ('3125', '033', 'cite', '3125', r'.', 'Its file has a link to the number nobody should know.', 'A ficha tem uma ligação para o número que ninguém devia saber.'),
 ('3309', '2747', 'cite', '3309', r'Anomalies such as SCP-2747', 'The first file gives the second as an example.', 'A primeira ficha dá a segunda como exemplo.'),
 ('7000', '179', 'cite', '7000', r'SCP-179 expressing obvious confusion', 'When luck broke, she pointed in eight directions at once.', 'Quando a sorte quebrou, ela apontou para oito lados.'),
 ('7000', '682', 'cite', '7000', r'SCP-682 breached containment at Site-45', 'With luck broken, 682 got out and headed for a town with a music festival.', 'Com a sorte quebrada, o 682 fugiu para uma cidade com festival de música.'),
 ('105', '076', 'cite', '105', r'associated with SCP-076-2', 'Two teams in the same project: hers and his.', 'Duas equipes do mesmo projeto: a dela e a dele.'),
 ('732', '076', 'cite', '732', r'SCP-076', 'The hero of the bad story says he beat him.', 'O herói da história ruim diz que ganhou dele.'),
 ('732', '105', 'cite', '732', r'SCP-105', 'The hero of the bad story says he took her out.', 'O herói da história ruim diz que saiu com ela.'),
 ('025', '173', 'cite', '025', r'entered the enclosure of SCP-173', 'Dressed in one of these, a man walked into the statue’s room.', 'Vestido com uma destas roupas, um homem entrou na sala da estátua.'),
 ('5000', '055', 'cite', '5000', r'.', 'One sentence in the diary is a link to the thing nobody remembers.', 'Uma frase do diário é uma ligação para a coisa que ninguém lembra.'),
 ('408', '091', 'cite', '408', r'incident a few months ago', 'Asked about it, the swarm says the smell is familiar.', 'Quando perguntam dela, o enxame diz que o cheiro é familiar.'),
]
# where the proof is a link rather than words
LINKED = {('909', '527'), ('3125', '033'), ('5000', '055'), ('1000', '2000'), ('2000', '1422'), ('030', '2264')}

# key, en, pt, and for every file on the list the words of its article that show it. A key with ~ is a thin string; "kind:key" is another kind.
# "=" is a file whose text is not in the cache: 2521 (drawings only), 3125, 4205, 5999, 6000 (read on the wiki itself on 24 December 2026)
UNCACHED = {'2521', '3125', '4205', '5999', '6000'}
THEMES = [
 ('dragon', 'There is a dragon in both.', 'Tem dragão nas duas.', '021 dragon ; 111 [Dd]ragon ; 826 [Dd]ragon ; 1762 [Dd]ragon'),
 ('bear', 'There is a bear in both.', 'Tem urso nas duas.', '1048 bear ; 1313 bear ; 2295 bear'),
 ('cat', 'Both are about a cat, or what looks like one.', 'As duas falam de uma gata, ou do que parece uma.', '247 kitten|cat ; 529 cat ; 1316 cat|kitten'),
 ('dog', 'There are dogs or wolves in both.', 'Tem cachorro ou lobo nas duas.', '023 canine ; 1111 dog ; 3900 dog|wol[fv]'),
 ('gears', 'Both run on gears.', 'As duas funcionam com engrenagens.', '172 clockwork|gear ; 217 gear ; 882 gear ; 914 gear|clockwork ; 319 clockwork'),
 ('automata', 'Two old automatons. One of them plays chess.', 'Dois autômatos antigos. Um deles joga xadrez.', '172 automaton ; 1875 chess automaton'),
 ('loop', 'In both, the same thing happens again and again.', 'Nas duas, a mesma coisa acontece de novo e de novo.', '176 repeating scene ; 970 looped on themselves ; 1733 previous|playbacks'),
 ('statue', 'Both are sculptures.', 'As duas são esculturas.', '011 statue|sculpt ; 173 [Cc]onstructed from concrete|sculpture ; 645 [Ss]tatue|sculpt|carv ; 650 statue ; 689 statue ; 698 statue|carv|jade'),
 ('tree', 'Both are about trees.', 'As duas falam de árvores.', '038 tree ; 060 oak|tree ; 143 tree'),
 ('wings', 'Butterflies in one, a moth in the other.', 'Uma tem borboletas. A outra tem uma mariposa.', '408 butterfl ; 2598 moth'),
 ('library', 'There is a library in both.', 'Tem uma biblioteca nas duas.', '2602 library ; 6000 ='),
 ('fire', 'Somebody or something burns in both.', 'Tem fogo nas duas.', '060 burn|fire|flame ; 457 fire|flame ; 111 fire|flam'),
 ('shadow', 'In both, be careful with your shadow.', 'Nas duas, cuidado com a sua sombra.', '017 shadow ; 272 shadow'),
 ('spider', 'Two spiders who talk to people.', 'Duas aranhas que conversam com gente.', '1006 spider ; 1470 spider'),
 ('telepath', 'In both, a small creature talks inside your head.', 'Nas duas, um bicho pequeno fala dentro da sua cabeça.', '1470 telepath ; 1867 telepath'),
 ('fish', 'Fish in both, more or less.', 'Tem peixe nas duas, mais ou menos.', '527 fish ; 1057 shark'),
 ('~food', 'You can eat something in both. Should you?', 'Nas duas dá para comer alguma coisa. Será que deve?', '261 food|snack ; 330 cand ; 458 pizza ; 871 cake ; 1689 potato ; 3521 banana ; 3671 cereal ; 504 tomato'),
 ('market', 'Both could have come from the greengrocer’s.', 'As duas parecem coisa de feira.', '504 tomato ; 1689 potato ; 3521 banana'),
 ('sweet', 'Something sweet in both, and a rule about eating it.', 'Um doce nas duas, e uma regra para comer.', '330 cand ; 871 cake'),
 ('ride', 'You can travel in both.', 'Dá para viajar nas duas.', '052 train ; 1958 bus|[Vv]olkswagen|van ; 342 ticket|bus ; 112 rollercoaster ; 120 destination'),
 ('ships', 'Two ships with nobody at the helm.', 'Dois navios sem ninguém no leme.', '455 ship ; 1522 trawler'),
 ('toy', 'Both look like toys.', 'As duas parecem brinquedo.', '018 ball ; 066 yarn|toy ; 387 toy|Lego|LEGO|block ; 846 toy ; 705 [Pp]lay-?[Dd]oh|toy ; 2295 stuffed|teddy|bear ; 1048 teddy ; 3108 toy|Nerf ; 2053 Rubik'),
 ('balls', 'Two balls you would not want to play with.', 'Duas bolas que não dão boa brincadeira.', '018 ball ; 162 ball|mass ; 609 billiard|ball'),
 ('sport', 'A basketball game on tape. A baseball game on the radio.', 'Um jogo de basquete na fita. Um de beisebol no rádio.', '1733 basketball|NBA ; 2206 baseball'),
 ('~game', 'Both have a game going on.', 'Tem um jogo nas duas.', '024 game ; 245 game ; 1733 game ; 1875 chess ; 2206 game'),
 ('show', 'Two shows nobody wants to be invited to.', 'Dois programas em que ninguém quer ser convidado.', '024 game show|show ; 2030 [Ll]augh'),
 ('guns', 'Both can be fired.', 'As duas atiram.', '044 cannon|fir ; 127 fir ; 2700 fir|weapon|beam ; 3108 fir|Nerf ; 674 NES|Zapper|gun'),
 ('blade', 'Mind the blade in both.', 'Cuidado com a lâmina, nas duas.', '034 knife|blade ; 076 blade ; 572 katana|blade|sword'),
 ('sharp', 'Touch either of them and you get cut.', 'Encostou, cortou. Vale para as duas.', '143 sharp ; 162 sharp|hook ; 058 sharp|spine ; 098 knife|sharp|razor'),
 ('cure', 'Both can heal.', 'As duas curam.', '006 heal|regenerat ; 208 cure|heal ; 427 heal ; 500 cure'),
 ('surgeon', 'Both operate on people.', 'As duas operam gente.', '049 surg ; 212 surg|operat ; 2295 surg|organ|sew ; 098 surg|cut|dissect'),
 ('repair', 'Bring them something broken and they mend it.', 'Leve uma coisa quebrada e as duas consertam.', '890 repair ; 2295 repair|heal|replac'),
 ('~wear', 'You can wear both.', 'As duas são de vestir.', '025 cloth ; 178 worn|wear ; 262 coat ; 268 cap ; 1499 mask ; 1545 costume ; 035 mask'),
 ('coat', 'Two old coats, and neither is empty.', 'Duas peças de roupa velha, e nenhuma está vazia.', '262 coat ; 1545 costume'),
 ('sleep', 'Both spoil a night’s sleep.', 'As duas estragam uma noite de sono.', '966 sleep ; 990 dream ; 439 sleeping ; 072 REM sleep'),
 ('mirror', 'Both have to do with mirrors.', 'As duas têm a ver com espelho.', '093 mirror ; 884 mirror'),
 ('music', 'There is music in both.', 'Tem música nas duas.', '092 [Mm]usic|song ; 407 song ; 2137 song|album|music'),
 ('rain', 'It rains in both.', 'Chove nas duas.', '107 rain ; 3300 rain'),
 ('water', 'Both begin with water.', 'As duas começam com água.', '006 spring ; 054 water ; 107 rain|liquid ; 009 H2O|water|ice'),
 ('freeze', 'Both freeze whoever touches them.', 'As duas congelam quem encosta.', '009 [Ff]rost|froz|freez ; 5140 body heat'),
 ('photo', 'In both, a camera sees what is not in front of it.', 'Nas duas, a câmera vê o que não está ali.', '895 camera ; 978 photograph|camera ; 1471 photo|image'),
 ('snap', 'An old camera takes strange pictures in both.', 'Nas duas, uma câmera tira fotos estranhas.', '105 camera|Polaroid ; 978 camera|Polaroid'),
 ('key', 'Both are keys.', 'As duas são chaves.', '004 keys ; 005 key ; 860 key'),
 ('door', 'In both, the door does not lead where it should.', 'Nas duas, a porta não dá onde devia.', '1983 door ; 860 door ; 004 door ; 2264 door ; 970 door|room'),
 ('book', 'Both are books.', 'As duas são livros.', '140 book ; 592 book|newspaper ; 1025 book ; 1425 book ; 152 book|volume'),
 ('page', 'In both, writing is not safe: something changes the story.', 'Nas duas, escrever é um risco: alguém muda a história.', '423 textual narratives ; 732 vital records ; 1893 fictional narratives ; 582 fictional account'),
 ('orbit', 'Look up to find both: they are out in space.', 'Olhe para cima: as duas estão no espaço.', '3003 Earth-native ; 179 [Ss]un|space ; 1959 orbit ; 2399 Jupiter'),
 ('visit', 'Both came here from another world.', 'As duas vieram de outro mundo.', '163 spacecraft had crash-landed ; 2273 extra-universal'),
 ('spacemail', 'A message crossed space in both.', 'Nas duas, um recado atravessou o espaço.', '1281 message|transmi ; 1342 record|Voyager ; 2998 electromagnetic signal'),
 ('robot', 'There is a small robot in both.', 'Tem um robozinho nas duas.', '846 toy robot ; 1370 RoboLord'),
 ('builtman', 'Somebody built both, and both look like people.', 'Alguém fabricou os dois, e os dois parecem gente.', '172 clockwork|automaton|gear ; 030 homunculus|alchem|artificial|created'),
 ('program', 'There is a computer program in both.', 'Tem um programa de computador nas duas.', '079 program|code|software|comput ; 603 program|code|software ; 1471 application|app|software ; 1739 program|software|computer|laptop ; 245 program|game|file'),
 ('oldpc', 'An old computer and a calculator, and both talk.', 'Um computador velho e uma calculadora, e os dois conversam.', '079 comput ; 168 calculator'),
 ('board', 'A living computer board. A computer that thinks.', 'Uma placa de computador viva. Um computador que pensa.', '003 motherboard|circuit ; 079 sentien|comput'),
 ('time', 'Time does not behave in either.', 'O tempo não se comporta em nenhuma das duas.', '052 time|19\\d\\d|20\\d\\d ; 119 time ; 176 time|loop ; 411 age|time ; 711 time|future ; 1739 time|past ; 1032 time'),
 ('ovens', 'Both would fit in a kitchen. Neither should be used.', 'As duas parecem de cozinha. Melhor não usar.', '119 oven|microwave ; 426 toaster'),
 ('forget', 'Both slip out of your memory.', 'As duas escapam da memória.', '055 remember|forget|recall|memor ; 1422 remember|forget|memor|aware ; 2256 remember|forget|memor ; 909 amnesia ; 3125 ='),
 ('forget2', 'Both take your memories.', 'As duas mexem com a sua memória.', '3000 memor ; 909 memor ; 3002 memor'),
 ('past', 'Both bring back days long gone.', 'As duas trazem lembranças de outro tempo.', '091 nostalgia ; 3002 from their childhood'),
 ('ahead', 'Both know what comes next.', 'As duas sabem o que vem depois.', '187 future|before|will ; 411 future ; 990 warn|future|will ; 1032 future|event|predict ; 517 fortune|predict ; 361 predict|divin|harusp|omen'),
 ('sea', 'Both belong to the sea.', 'As duas são do mar.', '169 [Oo]cean|sea|Atlantic ; 455 coast|sea|ship ; 1522 [Ss]ea|ocean|ship ; 1867 [Ss]ea|marine|nudibranch ; 2256 [Oo]cean|[Pp]acific|sea ; 3000 [Bb]ay|ocean|sea'),
 ('giant', 'The creature in both is far too big.', 'Nas duas, o bicho é grande demais.', '169 km|kilomet ; 3000 kilomet|km ; 2256 1,000 metres'),
 ('drown', 'Stay out of deep water in both.', 'Nas duas, é melhor não entrar em água funda.', '1128 immers|water ; 3000 dive|water'),
 ('number', 'Both are a problem for mathematicians.', 'As duas dão trabalho para matemáticos.', '033 mathem|integer|number ; 1313 equation|mathem'),
 ('everest', 'Both are on Mount Everest.', 'As duas ficam no monte Everest.', '1529 Everest ; 5140 Everest'),
 ('mountain', 'Both go very high up, in the mountains.', 'As duas vão muito alto, nas montanhas.', '144 mountain|Tibet ; 1529 mountain|summit ; 5140 summit|Everest'),
 ('london', 'Both begin in London.', 'As duas começam em Londres.', '1678 London ; 2264 London ; 030 London'),
 ('victoria', 'Both seem to live in Queen Victoria’s day.', 'As duas parecem viver no tempo da rainha Vitória.', '1678 Victoria ; 1867 nineteenth century'),
 ('machine', 'Two machines that serve you something.', 'Duas máquinas que servem alguma coisa.', '261 vending|machine ; 294 coffee|vending|machine'),
 ('coffee', 'There is coffee in both.', 'Tem café nas duas.', '198 coffee ; 294 coffee ; 1295 coffee'),
 ('surprise', 'You never know what will come out of either.', 'Nas duas, nunca se sabe o que vai sair lá de dentro.', '261 random|vary|varie|unusual ; 3671 [Ee]ach day ; 216 contents|compartment|contain'),
 ('mask', 'There is a mask in both.', 'Tem máscara nas duas.', '035 mask ; 049 mask ; 1499 mask ; 2264 mask'),
 ('onhead', 'Put either on your head and you stop being yourself.', 'Quem põe na cabeça deixa de ser quem era.', '035 mask|host ; 323 skull'),
 ('drawn', 'In both, a drawing moves by itself.', 'Nas duas, um desenho se mexe sozinho.', '085 drawing|drawn ; 021 tattoo'),
 ('eyes', 'In both, somebody stares and never looks away.', 'Nas duas, um olho não para de encarar.', '099 eye ; 131 eye'),
 ('endless', 'Both are places with no end.', 'As duas são lugares sem fim.', '1437 apparently endless hole ; 087 far beyond ; 432 labyrinth ; 413 circles ; 3008 infinite ; 3001 infinitely extending'),
 ('nowhere', 'In both you walk and walk and never arrive.', 'Nas duas, você anda, anda e não chega.', '084 distance|reach|approach ; 970 room ; 413 circles'),
 ('bigger', 'In both, the inside is bigger than the outside.', 'Nas duas, o lado de dentro é maior que o de fora.', '184 interior|larger|dimension ; 432 larger|interior|cabinet ; 455 hull|interior|dimension ; 1689 larger|interior|bag|sack'),
 ('radio', 'You can pick up both on a radio.', 'As duas dão para ouvir no rádio.', '1316 radio ; 2206 radio ; 2998 radio ; 3034 radio'),
 ('tape', 'Both are recordings that do not stay the same.', 'As duas são gravações que não ficam iguais.', '1733 record|DVD|DVR ; 1981 tape|Betamax|record ; 315 video|disc'),
 ('old', 'There is an elderly man in both.', 'Tem um senhor de idade nas duas.', '106 elderly ; 343 older|elderly|old ; 1440 octogenarian ; 1295 elderly'),
 ('look', 'Looking is the whole problem in both.', 'Nas duas, o problema é olhar.', '4205 = ; 096 face|view ; 173 eye|blink|sight ; 023 eye|gaze ; 689 eye|look|sight|view'),
 ('unseen', 'In both, the creature is right there and nobody sees it.', 'Nas duas, o bicho está ali e quase ninguém vê.', '966 wavelength|invisible|nm ; 178 bipedal ; 372 behind ; 870 hallucination|percei|visible ; 020 visible|see|percei'),
 ('behind', 'In both, something is just behind you.', 'Nas duas, tem alguma coisa logo atrás de você.', '372 behind ; 650 behind ; 745 behind|vehicle ; 513 corner|glimps|peripher|sight'),
 ('rung', 'Ring either bell and somebody turns up.', 'Toque um destes sinos e alguém aparece.', '513 cowbell|bell ; 662 bell'),
 ('quiet', 'Noise makes both worse.', 'Barulho piora as duas.', '469 sound ; 513 sound|ring|noise'),
 ('headlights', 'Two bad drives.', 'Dois passeios de carro que acabam mal.', '745 headlight|vehicle ; 1958 [Vv]olkswagen|bus'),
 ('cars', 'Cars everywhere in both.', 'Tem carro por todo lado nas duas.', '100 vehicles ; 413 find their vehicle'),
 ('writes', 'Neither file can be written the normal way.', 'Não dá para escrever a ficha do jeito normal.', '426 first person|I am|myself ; 2521 = ; 586 typo|error|word|spell ; 2602 library ; 931 haiku|syllable|verse|poe'),
 ('known', 'Knowing about it is already dangerous in both.', 'Nas duas, saber demais já é perigoso.', '1128 descri|aware|knowledge|inform ; 2521 = ; 3125 = ; 033 knowledge|aware|expos|number'),
 ('badluck', 'Bad luck follows both.', 'As duas dão azar.', '7000 luck ; 048 curse|unluck|lost|destroy'),
 ('fear', 'In both, your fear is what counts.', 'Nas duas, o que conta é o seu medo.', '2006 fear|scare|frighten ; 303 fear'),
 ('sick', 'Both spread from one to another.', 'As duas passam de um para outro.', '008 infect|transmi ; 016 infect|transmi|pathogen ; 217 virus|infect ; 610 infect|contag ; 3900 infect|contag|spread'),
 ('crystal', 'It touches you, and little by little you become it.', 'Encostou em você, e aos poucos você vira aquilo.', '009 assimilat|conver ; 409 crystal ; 217 gear|clockwork ; 610 infect|convert|transform'),
 ('chair', 'One is a chair. The other used to be one.', 'Um é uma cadeira. O outro já foi uma.', '2950 metal folding chair ; 1609 originally a large chair'),
 ('table', 'A table and two chairs are waiting in both.', 'Uma mesa e duas cadeiras esperam nas duas.', '738 chair ; 946 chair|seat'),
 ('god', 'One says he is a god. The other just looks like one.', 'Um diz que é deus. O outro só se parece com um.', '343 creator|[Gg]od ; 208 Bes'),
 ('~kind', 'Both are kind at heart.', 'As duas têm bom coração.', '999 hug|play|friendl ; 4999 hand ; 2295 bear ; 131 warn|friend|affection|follow ; 5031 play|cook|COOK'),
 ('jokes', 'One tells jokes. The other hits whoever tells a bad one.', 'Um conta piadas. O outro acerta quem conta piada ruim.', '208 joke ; 504 joke|humor|pun'),
 ('cooks', 'There is dinner in both.', 'Tem jantar nas duas.', '5031 cook|COOK|food|Food ; 458 pizza'),
 ('diner', 'Somebody sits down to eat in both.', 'Nas duas, alguém senta para comer.', '1295 diner ; 458 pizza ; 871 cake|eat|consum'),
 ('ants', 'A crowd of small creatures in both.', 'Tem uma multidão de bichinhos nas duas.', '408 swarm|butterfl ; 1006 spider|insect|arthropod ; 027 vermin|insect ; 098 crab|crustacean|swarm|group ; 165 sand|swarm|mite|organism'),
 ('hunger', 'Both eat what they should not.', 'As duas comem o que não deviam.', '524 eat|chew|consum|ingest ; 882 metal|absorb|assimilat|consum ; 165 flesh|eat|feed|consum|devour'),
 ('undo', 'Things fall apart near both.', 'Perto das duas, as coisas se desfazem.', '106 corros ; 811 decompos ; 804 disintegrat|decay|destroy|crumbl'),
 ('prison', 'Both were built to keep somebody in.', 'As duas foram feitas para prender alguém.', '450 [Pp]enitentiary ; 557 prison ; 2317 chain'),
 ('voice', 'Both pass for somebody they are not.', 'As duas se passam por quem não são.', '939 voice|mimic|imitat ; 2006 form|appear|disguise|costume ; 034 appearance|impersonat|face'),
 ('become', 'In both, somebody turns into somebody else.', 'Nas duas, alguém vira outra pessoa.', '013 perceiv|woman|female ; 034 appearance ; 035 host|personality|mind ; 3300 replaced'),
 ('tower', 'Both are towers.', 'As duas são torres.', '084 tower ; 962 tower ; 3333 tower'),
 ('ashore', 'Something always comes out of both.', 'Alguma coisa sempre sai de dentro das duas.', '019 instance|emerg|creature|spawn|jar|vase ; 354 emerg|entit|creature ; 1762 emerg|exit|dragon|open ; 1437 emerg|eject|hole'),
 ('body', 'In both, there is a place inside a person.', 'Nas duas, há um lugar dentro de uma pessoa.', '007 abdom|cavity|sphere|torso ; 108 nasal|nose|bunker'),
 ('bone', 'There is bone in both.', 'Tem osso nas duas.', '015 bone ; 002 bone ; 439 bone|skelet ; 060 bone|skelet ; 323 skull|bone'),
 ('flesh', 'Both are made of living flesh.', 'As duas são feitas de carne viva.', '002 flesh ; 610 flesh ; 127 organic|living|flesh|biolog'),
 ('teeth', 'There are teeth in both.', 'Tem dente nas duas.', '127 teeth|tooth ; 303 teeth ; 063 [Tt]oothbrush'),
 ('organs', 'One is an ox’s heart. The other, a sheep’s liver.', 'Um é um coração de boi. O outro, um fígado de ovelha.', '058 bovine|cow ; 361 sheep'),
 ('grows', 'In both, it grows inside the person.', 'Nas duas, a coisa cresce dentro da pessoa.', '439 host ; 407 fung|grow|tissue ; 3521 banana|grow|intestin|stomach ; 217 virus|infect'),
 ('fungus', 'Mould or fungus in both.', 'Tem mofo ou fungo nas duas.', '020 fung|mold|mould ; 407 fung|mold|moss'),
 ('slime', 'Friendly slime in one, useful slime in the other.', 'Uma gosma carinhosa. Uma gosma que serve para tudo.', '999 slime|gelatinous ; 447 slime'),
 ('eggs', 'Be careful with the eggs in both.', 'Nas duas, cuidado com os ovos.', '111 [Ee]gg ; 3199 [Ee]gg'),
 ('turtle', 'There is a turtle in both.', 'Tem tartaruga nas duas.', '107 turtle|tortoise ; 698 turtle'),
 ('birds', 'Birds in both, or at least feathers.', 'Tem ave nas duas, ou pelo menos pena.', '514 dove ; 469 feather ; 765 duck'),
 ('hands', 'The greedy lose both hands. The liar loses one.', 'O guloso perde as duas mãos. O mentiroso perde uma.', '330 severed ; 645 hand|bit'),
 ('ropes', 'Nobody has found the end of either.', 'Ninguém viu a ponta de nenhuma das duas.', '144 length|height|top|end ; 3000 length'),
 ('pick', 'Both know what you want most.', 'As duas sabem o que você mais quer.', '978 desire|want|wish ; 738 desire|want|tempt ; 458 prefer|favou?rite|desired'),
 ('sales', 'Both have an offer to make you.', 'As duas têm uma oferta para fazer.', '738 price|deal|offer ; 2598 sales pitch'),
 ('unnoticed', 'Nobody looks twice at either of them.', 'Ninguém repara em nenhum dos dois.', '1504 unremarkable ; 268 notice|unobtrusive|perceiv'),
 ('blindpair', 'One sees nobody. The other, nobody sees.', 'Um não vê ninguém. O outro, ninguém vê.', '451 perceive|see|aware ; 268 notice|unobtrusive|perceiv'),
 ('alone', 'Somebody is far too alone in both.', 'Nas duas, alguém está sozinho demais.', '085 lonel|alone|depress|sad ; 3001 alone ; 451 alone|perceive|lonel'),
 ('town', 'A whole town is in trouble in both.', 'Nas duas, uma cidade inteira tem problemas.', '3300 town ; 783 town|village ; 1936 town'),
 ('date', 'Both come back on a set date.', 'As duas voltam com data marcada.', '783 years ; 4666 night|December ; 3300 annual|year|month ; 052 Saturday ; 5999 =|October'),
 ('gift', 'Both arrive in a cardboard box.', 'As duas vêm numa caixa.', '1762 box ; 3671 box ; 458 box'),
 ('letter', 'Both carry a message from people long gone.', 'As duas trazem o recado de quem já se foi.', '1050 same message ; 1281 We waited too long'),
 ('afterlife', 'Both have died, and both are still working.', 'Os dois já morreram e continuam trabalhando.', '086 1978 ; 2137 [Tt]upac|Shakur|deceased|death'),
 ('goodbye', 'In both, a dead voice still answers.', 'Nas duas, alguém que morreu ainda responde.', '086 consciousness ; 2053 DAD'),
 ('nothing', 'There is nothing there, and that is the problem.', 'Não tem nada lá, e o problema é esse.', '2740 exist|nothing|no ; 3930 does not exist|not exist|nothing'),
 ('dontlook', 'In both, it is better not to go and look.', 'Nas duas, é melhor não ir ver.', '2740 attic ; 303 door ; 087 stair'),
 ('neverrest', 'Neither can stay in one place.', 'Nenhum dos dois consegue ficar parado num lugar.', '507 realit|dimension|universe ; 920 lost|destination ; 1440 travel'),
 ('death', 'Death is never far in both.', 'A morte anda por perto nas duas.', '187 death|die|dead ; 1440 [Dd]eath|die ; 4999 death ; 2935 dead|death|deceased'),
 ('walls', 'Walls do not stop either of them.', 'Parede não segura nenhum dos dois.', '106 wall|solid ; 343 through the wall ; 8000 phas|through solid|through'),
 ('otherus', 'In both there is another Foundation, in another world.', 'Nas duas existe outra Fundação, em outro mundo.', '1437 parallel universes ; 2935 Foundation ; 1730 Site-13 ; 6001 known as the .SCP Foundation'),
 ('rules', 'The rules of the world change near both.', 'Perto das duas, as regras do mundo mudam.', '536 physical|constant|law ; 3812 reality ; 1915 reality'),
 ('smoke', 'There are cigarettes in both.', 'Tem cigarro nas duas.', '013 cigarette ; 4999 cigarette'),
 ('pieces', 'In both, the pieces put themselves together.', 'Nas duas, as peças se montam sozinhas.', '100 vehicle|construct ; 387 construct|build|built ; 1609 reassembl|reform|reunit|form|chair'),
 ('wasthat', 'In both, what counts is what it used to be.', 'Nas duas, o que conta é o que a coisa já foi.', '1609 chair ; 2602 used to be'),
 ('script', 'Both follow a script, and it ends badly.', 'As duas seguem um roteiro, e ele acaba mal.', '453 script ; 701 play'),
 ('twolady', 'One is made of water. The other, of ink.', 'Uma é feita de água. A outra, de tinta.', '054 water ; 085 ink|drawn|drawing'),
 ('emptied', 'Two machines that work on people. One empties, the other rebuilds.', 'Duas máquinas que mexem em gente. Uma esvazia, a outra refaz.', '158 basic reflex ; 212 improvement'),
 ('recall', 'One puts a memory in your head. The other never stays there.', 'Um põe uma coisa na sua cabeça. O outro nunca fica nela.', '028 knowledge|information ; 055 remember|forget|recall|memor'),
 ('manners', 'Very good manners in both.', 'Muita educação nas duas.', '662 polite|butler ; 1867 friendly ; 946 civil'),
 ('spite', 'Both hate people, and say so.', 'Os dois detestam gente, e dizem na cara.', '1171 hostile to humanity ; 1370 insects'),
 ('morgue', 'Both come from where the dead are kept.', 'As duas vêm de onde se guardam os mortos.', '022 morgue ; 895 [Mm]ortuary'),
 ('risen', 'In both, the dead get up.', 'Nas duas, os mortos se levantam.', '022 cadaver|corpse|animat ; 008 zomb|corpse|reanim|dead|death ; 5140 corpse'),
 ('safe', 'The key opens almost any lock. The safe has too many.', 'A chave abre quase tudo. O cofre tem segredos demais.', '005 lock ; 216 safe|combination|lock'),
 ('canada', 'Both were found in Canada.', 'As duas foram achadas no Canadá.', '354 Canada ; 323 Saskatchewan|Canada'),
 ('japan', 'Both come from Japan.', 'As duas vêm do Japão.', '143 Japan ; 261 Japan|Yokohama'),
 ('carolina', 'Two places in South Carolina.', 'Dois lugares da Carolina do Sul.', '100 South Carolina ; 765 South Carolina'),
 ('desert', 'Both are in the desert.', 'As duas ficam no deserto.', '557 empty desert ; 1437 Desert'),
 ('monks', 'There is a monastery in both.', 'Tem um mosteiro nas duas.', '144 monaster ; 2191 monaster'),
 ('ruins', 'People dug both out of the ancient world.', 'As duas vêm da Antiguidade.', '019 Hellenic|Greek ; 361 Etruscan ; 557 BC ; 2191 BC'),
 ('ww2', 'Both come from the Second World War.', 'As duas vêm da Segunda Guerra.', '044 World War|WWII|Krupp ; 108 Nazi|World War|WWII'),
 ('coldwar', 'Both come out of the Cold War.', 'As duas saíram da Guerra Fria.', '990 Cold War ; 1316 19[45]\\d|spy ; 1959 Soviet'),
 ('soviet', 'Something Soviet in both.', 'Tem coisa soviética nas duas.', '1499 Soviet ; 1959 Soviet ; 2273 Russian|Red Army|Soviet'),
 ('noexit', 'In both, getting in is easy. Getting out is another matter.', 'Nas duas, entrar é fácil. Sair já é outra história.', '024 will never leave ; 3008 infinite ; 1545 forcefully removed ; 1983 did not return'),
 ('metalmind', 'It speaks by thought. This metal cuts the line.', 'Ele fala por pensamento. Este metal corta a conversa.', '148 telepath|psychic|mental ; 1867 telepath'),
 ('metalmind2', 'She speaks by thought. This metal cuts the line.', 'Ela fala por pensamento. Este metal corta a conversa.', '148 telepath|psychic|mental ; 1470 telepath'),
 ('window', 'In both, do not trust the window.', 'Nas duas, não confie na janela.', '1171 window ; 4205 ='),
 ('takeover', 'Both keep growing and take over the place.', 'As duas crescem sem parar e tomam conta do lugar.', '015 appear to grow ; 6000 = ; 871 replicate exponentially'),
 ('person:kondraki', 'Dr. Kondraki keeps the bowl in his office. He also studies the swarm.', 'O Dr. Kondraki guarda a tigela na sala dele. Ele também estuda o enxame.', '330 held in Dr. Kondraki ; 408 Kondraki, Head of Research'),
 ('person:scranton', 'A doctor got lost in there. The other file uses his ideas.', 'Um doutor se perdeu lá dentro. A outra ficha usa as ideias dele.', '3001 Dr. Scranton has survived ; 3812 Thanks to Dr. Scranton'),
 ('person:anchors', 'The man lost in there gave his name to the anchors that guard this one.', 'O homem perdido lá dentro dá nome às âncoras que protegem esta aqui.', '3001 Dr. Scranton has survived ; 2000 surrounded by Scranton Reality Anchors'),
 ('person:cimmerian', 'The same doctor is in both files. In 2935, on another Earth, he is dead.', 'O mesmo doutor está nas duas fichas. Na 2935, em outra Terra, está morto.', '8000 Jeremiah Cimmerian regarding ; 2935 that used to be Dr. Cimmerian'),
 ('team:pandora', 'The task force she belongs to once fought what came out of the pool.', 'A força-tarefa dela já lutou contra o que saiu da poça.', '105 recruited to Mobile Task Force Omega-7 ; 354 Omega-7 "Pandora'),
 ('team:fire', 'The same task force went after both: the Fire Eaters.', 'A mesma força-tarefa cuidou das duas: os Comedores de Fogo.', '165 Fire Eaters ; 262 Fire Eaters ; 108 Epsilon-9'),
 ('team:moles', 'The Mole Rats went into both to look around.', 'Os Ratos-Toupeira entraram nas duas para explorar.', '184 the Mole Rats ; 455 exploration attempt by MTF Zeta-9 ; 1730 Mole Rats'),
 ('team:sea', 'The same task force found the giant and guards the platform.', 'A mesma força-tarefa achou o gigante e vigia a plataforma do trem.', '169 Task Force Gamma-6 ; 052 Task Force Gamma-6'),
 ('team:blindfold', 'The same task force entered both: See No Evil.', 'A mesma força-tarefa entrou nas duas: a Não Veja o Mal.', '020 See No Evil ; 3393 See No Evil'),
 ('group:toymaker', 'The same toymaker made both: Dr. Wondertainment.', 'O mesmo fabricante de brinquedos fez as duas: o Dr. Wondertainment.', '111 Wondertainment ; 609 WONDERTAINMENT ; 846 Wondertainment ; 527 Wondertainment ; 920 Wondertainment'),
 ('group:misters', 'Two of the little misters in the same collection.', 'Dois senhores da mesma coleção.', '527 Little Misters ; 909 Little Misters ; 920 Little Misters'),
 ('group:coalition', 'The Global Occult Coalition ran into both.', 'A Coalizão Oculta Global já cruzou com as duas.', '1522 GOC ship ; 1609 Global Occult Coalition ; 4205 ='),
 ('group:thieves', 'In the story of both, the Chaos Insurgency steals something.', 'Na história das duas, a Insurgência do Caos rouba alguma coisa.', '884 stolen by the Chaos Insurgency ; 1316 stolen'),
 ('group:serpent', 'The Serpent’s Hand left a mark on both.', 'A Mão da Serpente deixou a marca dela nas duas.', '268 the Serpent.s Place ; 407 Serpent.s Hand'),
 ('group:fifth', 'The church behind the book once threw out the owners of the van.', 'A igreja por trás do livro já expulsou os donos da kombi.', '1425 operatives of the Fifth Church ; 1958 Fifthist squares kicked us out'),
 ('alive', 'It looks like a machine. Part of it is alive.', 'Parece máquina, mas uma parte está viva.', '003 chitin, hair, and nails ; 127 organic and alive ; 1875 brain tissue'),
 ('worlds', 'A small Earth in a belly. A whole planet of people far away.', 'Uma pequena Terra numa barriga. Um planeta inteiro longe daqui.', '007 near-duplicate of the Earth ; 3003 thirty billion humans'),
 ('knowsyou', 'Both know more about you than they should.', 'As duas sabem mais de você do que deviam.', '067 detailed biography ; 978 subject wanted to be doing ; 187 as they will be'),
 ('toomuch', 'Knowing too much hurts in both.', 'Nas duas, saber demais faz mal.', '028 very damaging to the unprepared ; 1025 book ; 3125 ='),
 ('lost', 'The papers of both keep getting lost.', 'Os papéis das duas vivem se perdendo.', '048 otherwise lost ; 3005 has been lost'),
 ('metalbody', 'Metal arms in one. Gears through the whole body in the other.', 'Braços de metal numa. Engrenagens pelo corpo todo na outra.', '073 artificial versions of unknown make and metal ; 217 gears and clockwork'),
 ('wither', 'What is alive does not last near either of them.', 'O que é vivo não dura perto de nenhum dos dois.', '073 inimical to any and all life grown in soil ; 811 rapidly decompose'),
 ('watched', 'In both, you feel somebody is watching you.', 'Nas duas, parece que tem alguém de olho em você.', '099 acute paranoia ; 1471 background or foreground ; 513 catch glimpses'),
 ('aliens', 'There is life from another planet in both.', 'Tem vida de outro planeta nas duas.', '163 spacecraft had crash-landed ; 3003 beetle-like organism native'),
 ('nobreak', 'Nobody has managed to break either of them.', 'Ninguém conseguiu quebrar nenhuma das duas.', '699 resisted all attempts ; 1959 appears to be indestructible ; 609 impervious to damage ; 1739 impervious'),
 ('nohurt', 'Nothing seems to hurt either of them.', 'Parece que nada machuca nenhum dos dois.', '1504 not able to be harmed ; 1959 appears to be indestructible'),
 ('doctors', 'One doctor treats people. The other treats machines.', 'Um doutor cuida de gente. O outro, de máquinas.', '049 surgery ; 890 operate on machines'),
 ('warning', 'Both came to warn us of something terrible.', 'Os dois avisam que vem coisa ruim por aí.', '1050 Beware the Destroyers ; 990 tactical nuclear missiles'),
 ('empty', 'Both are made of nothing at all.', 'As duas são feitas de nada.', '1057 animate empty space ; 3930 static void'),
 ('video', 'You would not want to be in either video.', 'Ninguém ia querer aparecer em nenhum dos dois vídeos.', '1981 lacerations ; 2030 deaths of SCP-2030 participants ; 1733 retain memory'),
 ('concrete', 'One is made of concrete. The other thinks he is.', 'Uma é de concreto. O outro acha que é.', '173 constructed from concrete ; 014 He thinks he.s concrete'),
 ('ageless', 'Neither of them gets any older.', 'Nenhum dos dois envelhece.', '014 does not appear to age ; 1440 not shown any signs of aging'),
 ('plain', 'Both look perfectly ordinary, and that is how they fool you.', 'Os dois parecem comuns demais, e é assim que enganam.', '1504 unremarkable ; 2950 metal folding chair'),
 ('tellsyou', 'Neither file sounds like a file. One says I. The other talks to you.', 'Uma ficha fala em primeira pessoa. A outra fala direto com você.', '426 Hello, I am SCP-426 ; 3393 how you were able to evade'),
 ('bedroom', 'One waits by the bed. The other waits behind the door.', 'Uma espera ao pé da cama. A outra espera atrás da porta.', '072 leaves a foot ; 303 door'),
 ('drawnin', 'Metal pulls people towards both.', 'As duas puxam as pessoas para perto do metal.', '162 feeling drawn to the object ; 882 throwing metal into the object'),
 ('bothsun', 'She points at danger in space. He flies around the Earth.', 'Ela aponta para o perigo no espaço. Ele dá voltas na Terra.', '179 point ; 1959 orbit around the Earth'),
 ('through', 'Go through either of them and you come out somewhere else.', 'Você atravessa uma das duas e sai em outro lugar.', '093 move through mirrors ; 120 destination ; 860 forest'),
]

NOT_BOARD = {'953'}
nodes = [x for x in NODES if x not in NOT_BOARD]
ok = set(nodes)
cand = {}
def add(a, b, kind, w, en, pt):
    if a not in ok or b not in ok or a == b: return
    k = tuple(sorted((a, b), key=int))
    if k not in cand or cand[k][1] < w: cand[k] = (kind, w, en, pt)
for a, b, kind, where, proof, en, pt in HAND:
    if a not in ok or b not in ok: print('skip', a, b); continue
    t = page(where)
    assert re.search(proof, t), (a, b, 'proof is not in', where)
    if (a, b) in LINKED: assert any(l[0] == 'scp-' + (b if where == a else a) for l in P['scp-' + where]['links']) or (b if where == a else a) in t or 'Alagadda' in proof, (a, b, 'no link')
    else:
        for x in (a, b): assert x == where or where in ('log682', 'log914') and x == where[3:] or re.search(r'SCP-%s|\b%s\b' % (x, x), t) or (a, b) in {('5000', '662')}, (a, b, x)
    add(a, b, kind, 100, en, pt)
BASE = {'~': 30, 'theme': 66, 'person': 80, 'team': 75, 'group': 78}
for key, en, pt, l in THEMES:
    kind, _, _ = key.partition(':') if ':' in key else ('theme', '', '')
    ids = []
    for m in l.split(' ; '):
        x, _, proof = m.partition(' ')
        ids.append(x)
        if proof == '=': assert x in UNCACHED, (key, x, 'needs words from the article')
        else: assert re.search(proof, page(x)), (key, x, 'proof is not in the article')
    for i, a in enumerate(ids):
        # two files alone in a theme have the most telling string of all
        for b in ids[i + 1:]: add(a, b, 'weak' if key[0] == '~' else kind, BASE['~' if key[0] == '~' else kind] + (6 if len(ids) == 2 else 0) - len(ids) * 0.8, en, pt)

# ---- which strings stay on the board: the best first, no card with more than it can hold
MUST = [('017', '682'), ('272', '682'), ('173', '682'), ('682', '3008'), ('096', '682'), ('049', '682'), ('682', '999'), ('079', '682')]
HUB = {'682': 14, '5000': 12, '458': 10, '914': 9, '500': 8, '2000': 8, '076': 7, '408': 7}
cap = lambda x: HUB.get(x, 6)
love = lambda x: ROW[x][5]
deg = collections.Counter()
kinds = collections.defaultdict(collections.Counter)
kept = {}
def keep(k):
    a, b = k
    kept[k] = cand[k]
    for x in k: deg[x] += 1; kinds[x][cand[k][0]] += 1
rank = lambda k: (-cand[k][1], -love(k[0]) - love(k[1]), k)
for k in MUST: keep(k)
for k in sorted(cand, key=rank):
    if k in kept: continue
    if cand[k][1] >= 100 and all(deg[x] < cap(x) for x in k): keep(k)
def nbrs(x): return {a if b == x else b for a, b in kept if x in (a, b)}
for target in (2, 3, 4, 5):
    for x in sorted(nodes, key=lambda x: (deg[x], -love(x))):
        while deg[x] < min(target, cap(x)):
            mine = nbrs(x)
            def value(k):
                o = k[0] if k[1] == x else k[1]
                kind = cand[k][0]
                # variety, open ends, and strings that lead somewhere new
                return cand[k][1] - 9 * kinds[x][kind] - 5 * kinds[o][kind] - 3 * deg[o] - 7 * len(mine & nbrs(o)) + love(o) / 2500
            l = [k for k in cand if x in k and k not in kept and all(deg[y] < cap(y) for y in k)]
            if not l: break
            keep(max(l, key=value))
# only the big connected piece
def reach(s):
    seen = {s}; q = [s]
    for v in q:
        for n in nbrs(v) - seen: seen.add(n); q.append(n)
    return seen
main = reach('682')
print('out of the web:', sorted(ok - main, key=int))
out = sorted((k for k in kept if k[0] in main), key=lambda k: (int(k[0]), int(k[1])))
KINDS = ['made', 'met', 'test', 'cite', 'person', 'group', 'team', 'theme', 'weak']
edges = [[a, b, KINDS.index(kept[(a, b)][0]), kept[(a, b)][2], kept[(a, b)][3]] for a, b in out]
for e in edges: assert len(e[3]) <= 76 and len(e[4]) <= 80, e
# the name of each file on the board, so the end of a page can say it without the whole index
names = {x: [ROW[x][1], ROW[x][9] or ROW[x][1]] for x in sorted({y for e in edges for y in e[:2]}, key=int)}
json.dump({'date': D['date'], 'kinds': KINDS, 'edges': edges, 'names': names}, open('public/data/links.json', 'w', encoding='utf8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
c = collections.Counter(KINDS[e[2]] for e in edges)
print(len(main), 'files,', len(edges), 'strings,', dict(c), 'degree', sorted(collections.Counter(deg[x] for x in main).items()))
# how far apart
nb = {x: nbrs(x) for x in main}
h = collections.Counter()
for s in main:
    d = {s: 0}; q = [s]
    for v in q:
        for n in nb[v]:
            if n not in d: d[n] = d[v] + 1; q.append(n)
    h.update(d.values())
print('distances', sorted((k, v // 2) for k, v in h.items() if k))
