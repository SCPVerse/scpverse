// The case of the month of each sector of the Site. The cases, the sectors' chiefs and what they sign are SCPVerse's own:
// none of them is an SCP article, and none has a number.
// `at` is how many contributions from everybody open that part of the story. The page must not show the number.
interface T { en: string; pt: string }
export type Sector = 'research' | 'containment' | 'taskforce' | 'antimemetics'
export interface SectorCase {
  title: T
  /** What is going on. It can be read alone. */
  open: T
  /** Exactly four, at 10, 30, 80 and 200. */
  steps: { at: number; text: T }[]
  end: T
}
type Pair = [en: string, pt: string]
const t = ([en, pt]: Pair): T => ({ en, pt })
const AT = [10, 30, 80, 200]
const c = (title: Pair, open: Pair, steps: [Pair, Pair, Pair, Pair], end: Pair): SectorCase => ({
  title: t(title), open: t(open), steps: steps.map((s, i) => ({ at: AT[i], text: t(s) })), end: t(end),
})

export const SECTORS: Record<Sector, { name: T; line: T; boss: T }> = {
  research: {
    name: t(['Research', 'Pesquisa']),
    line: t(['Opens what arrives, measures it and writes down what it did.', 'Abre o que chega, mede e anota o que a coisa fez.']),
    boss: t(['Dr. Averill, head of Research', 'Dra. Averill, chefe da Pesquisa']),
  },
  containment: {
    name: t(['Containment', 'Contenção']),
    line: t(['Looks after doors, locks and whatever is behind them.', 'Cuida das portas, das trancas e do que está atrás delas.']),
    boss: t(['Tavernier, containment supervisor', 'Tavernier, supervisor da Contenção']),
  },
  taskforce: {
    name: t(['Task force', 'Força-tarefa']),
    line: t(['Goes and sees when a camera is not enough.', 'Vai até lá quando a câmera não basta.']),
    boss: t(['Captain Sarrazin', 'Capitã Sarrazin']),
  },
  antimemetics: {
    name: t(['Antimemetics', 'Antimemética']),
    line: t(['Deals with the things people forget and leaves itself notes about them.', 'Trata daquilo que as pessoas esquecem e deixa bilhetes para si mesma.']),
    boss: t(['Nyman, duty officer', 'Nyman, do plantão da Antimemética']),
  },
}

export const SECTOR_CASES: Record<Sector, SectorCase[]> = {
  research: [
    c(['The sample that came first', 'A amostra que chegou antes'],
      ['A box of soil reached Research on the 3rd. The form requesting it is dated the 9th and is in the handwriting of a technician who has not filled in any form.', 'Uma caixa de terra chegou à Pesquisa no dia 3. O pedido dela tem a data do dia 9 e a letra de um técnico que ainda não preencheu pedido nenhum.'],
      [
        ['The technician was told not to request any soil. He says it had not crossed his mind until they told him.', 'Pediram ao técnico que não encomendasse terra. Ele diz que isso nem tinha passado pela cabeça dele até pedirem.'],
        ['The soil is from the Site’s own garden, two metres down. There is a flower bed on top, and it has not been touched this year.', 'A terra é do jardim do próprio Sítio, de dois metros de fundo. Em cima há um canteiro em que não mexeram este ano.'],
        ['The gardener dug. Two metres down there was a box just like the first, empty, with the label already filled in: “Research, deliver on the 3rd”.', 'O jardineiro cavou. A dois metros havia uma caixa igual à primeira, vazia, com a etiqueta já preenchida: “Pesquisa, entregar no dia 3”.'],
        ['On the 9th the technician found the form on his desk, complete except for the signature. He read it twice and went to look for a pen.', 'No dia 9, o técnico achou o pedido em cima da mesa, completo, só faltando a assinatura. Leu duas vezes e foi procurar uma caneta.'],
      ],
      ['He signed. The box was filled from the hole and left at reception for the night. In the morning it was gone, and the entry for the 3rd was in order.', 'Ele assinou. Encheram a caixa com a terra do buraco e a deixaram na recepção à noite. De manhã ela não estava mais lá, e o registro do dia 3 ficou em ordem.']),
    c(['The fern in the reading room', 'A samambaia da sala de leitura'],
      ['The fern in the reading room leans away from the window. It is turned round every evening, and by morning it is leaning towards the same corner again.', 'A samambaia da sala de leitura cresce para o lado contrário da janela. Toda noite viram o vaso, e de manhã ela está inclinada para o mesmo canto.'],
      [
        ['The pot was tried in five rooms, with a line drawn on the plan in each one. The five lines cross under the car park.', 'Puseram o vaso em cinco salas e riscaram a direção na planta. As cinco linhas se cruzam embaixo do estacionamento.'],
        ['At that point there is a drain cover. Through the holes in it, the inspector saw an electric light.', 'Naquele ponto há uma tampa de bueiro. Pelos furos dela, a inspetora viu uma lâmpada acesa.'],
        ['Under the cover there is a small cellar with a table, a bulb and another fern. That one leans up and to the left, towards the reading room.', 'Embaixo da tampa há um porão pequeno, com uma mesa, uma lâmpada e outra samambaia. Essa cresce para cima e para a esquerda, na direção da sala de leitura.'],
        ['The two pots were put on the same windowsill, a metre apart. By the next morning both plants were standing straight.', 'Puseram os dois vasos no mesmo parapeito, a um metro um do outro. Na manhã seguinte, as duas plantas estavam retas.'],
      ],
      ['They now share one large pot. The cellar was closed with the bulb still on, because the electrician could not find the switch.', 'Agora dividem um vaso grande. O porão foi fechado com a lâmpada acesa, porque o eletricista não encontrou o interruptor.']),
    c(['The average employee', 'O funcionário médio'],
      ['Research worked out the average height, shoe size and coffee intake of the staff. The next day a man with exactly those figures was queueing in the canteen, with a badge.', 'A Pesquisa calculou a altura média, o número médio de sapato e o consumo médio de café da equipe. No dia seguinte, um homem com exatamente essas medidas estava na fila do refeitório, de crachá.'],
      [
        ['He says he has 1.7 children and that the question is rude. The photograph in his wallet has been cut with great care.', 'Ele diz que tem 1,7 filho e que a pergunta é indelicada. A foto na carteira dele foi recortada com muito cuidado.'],
        ['Two very tall guards were hired on Monday. By the afternoon his trousers were a millimetre short.', 'Dois guardas muito altos foram contratados na segunda. À tarde, a calça dele já estava um milímetro curta.'],
        ['His work is neither late nor early. Asked about the new furniture, he gave the opinion of the whole floor, including the part about the armrests.', 'O trabalho dele não atrasa nem adianta. Perguntaram dos móveis novos, e ele deu a opinião do andar inteiro, até a parte sobre os braços das cadeiras.'],
        ['The survey was done again with him in it. No figure changed, so there is no arithmetical reason to send him away.', 'Refizeram a pesquisa contando com ele. Nenhum número mudou, então não há motivo aritmético para mandá-lo embora.'],
      ],
      ['He was given a contract, on the average salary, and a desk halfway down the corridor. He told the canteen that he is fairly happy.', 'Ganhou contrato, com o salário médio, e uma mesa no meio do corredor. No refeitório, contou que está razoavelmente feliz.']),
    c(['The cough in Room 12', 'A tosse da sala 12'],
      ['Every recording made in Room 12 has a cough in it, four minutes and ten seconds from the start. The room is empty during the recordings.', 'Toda gravação feita na sala 12 tem uma tosse aos quatro minutos e dez segundos. A sala fica vazia durante as gravações.'],
      [
        ['By Thursday the cough was hoarse. By Friday it had a sniffle.', 'Na quinta, a tosse estava rouca. Na sexta, veio com o nariz entupido.'],
        ['A glass of water was left on the table. In the next recording there is a swallow, and then a man says “thank you”.', 'Deixaram um copo de água na mesa. Na gravação seguinte, ouve-se um gole, e um homem diz “obrigado”.'],
        ['A question was recorded for him, and the answer came on the following tape. He is testing microphones in Room 12, in 1974, and wants to know who keeps coughing on his tapes.', 'Gravaram uma pergunta para ele, e a resposta veio na fita seguinte. Ele está testando microfones na sala 12, em 1974, e quer saber quem fica tossindo nas fitas dele.'],
        ['The two sides compared serial numbers. Both rooms are using the same tape recorder.', 'Os dois lados compararam os números de série. As duas salas usam o mesmo gravador.'],
      ],
      ['They agreed on a day and an hour, and the recorder was switched off in both years. The last tape has the cough, a laugh and the click of the button.', 'Combinaram dia e hora, e o gravador foi desligado nos dois anos. A última fita tem a tosse, uma risada e o clique do botão.']),
    c(['A staircase on the plan', 'Uma escada na planta'],
      ['The plan handed out to visitors shows a staircase between the library and the laundry. Between the library and the laundry there is a wall with a fire extinguisher.', 'A planta entregue aos visitantes mostra uma escada entre a biblioteca e a lavanderia. Entre a biblioteca e a lavanderia há uma parede com um extintor.'],
      [
        ['The plans come from the printer in the archive, which prints one at three every morning. The drawing it is sent has no staircase.', 'As plantas saem da impressora do arquivo, que imprime uma às três da manhã. O desenho que ela recebe não tem escada nenhuma.'],
        ['It corrects the drawing every night. The staircase now has a handrail, a landing and a small window.', 'Ela corrige o desenho toda noite. A escada já tem corrimão, patamar e uma janelinha.'],
        ['A researcher spent the evening beside the wall. At 19:40 she heard footsteps go up past her, and a bucket.', 'Uma pesquisadora passou o começo da noite ao lado da parede. Às 19h40, ouviu passos subindo bem perto dela, e um balde.'],
        ['They were the cleaners. They have used that staircase for years, find it steep, and had never been shown a plan.', 'Era a equipe da limpeza. Usa aquela escada há anos, acha íngreme e nunca tinha visto a planta.'],
      ],
      ['The staircase is on the official plan. People who study the plan still find a wall there, and the cleaners take them up by the arm. The printer was given a new cartridge.', 'A escada entrou na planta oficial. Quem estudou a planta continua dando de cara com a parede, e a equipe da limpeza leva a pessoa pelo braço. A impressora ganhou um cartucho novo.']),
    c(['Three grams on Tuesdays', 'Três gramas às terças'],
      ['On Tuesdays, every scale in the laboratory reads three grams too much. On Wednesdays they are right again.', 'Às terças, todas as balanças do laboratório marcam três gramas a mais. Na quarta, voltam ao normal.'],
      [
        ['A scale was borrowed from a bakery in town. It was right until nine on Tuesday morning.', 'Trouxeram uma balança emprestada de uma padaria da cidade. Ela funcionou bem até as nove da manhã de terça.'],
        ['The extra weight does not come from the samples. With the plate empty, the scale still says three grams.', 'O peso a mais não vem das amostras. Com o prato vazio, a balança continua marcando três gramas.'],
        ['The plate was dusted with flour. At nine a small ring appeared in it, about as wide as a fingertip.', 'Polvilharam farinha no prato. Às nove, apareceu na farinha uma rodinha do tamanho da ponta de um dedo.'],
        ['Lost property has a sewing box that was handed in on a Tuesday. It has needles, thread and an empty hollow, about as wide as a fingertip, for the thimble.', 'Nos achados e perdidos há uma caixa de costura entregue numa terça. Tem agulhas, linha e um encaixe vazio, do tamanho da ponta de um dedo, para o dedal.'],
      ],
      ['The box was left open beside the scale. At one minute past nine the reading went down to zero, and the hollow for the thimble is no longer empty to the touch.', 'Deixaram a caixa aberta ao lado da balança. Às nove e um, o número desceu a zero, e quem passa o dedo no encaixe agora sente o dedal.']),
  ],
  containment: [
    c(['The corridor that grows on Mondays', 'O corredor que cresce às segundas'],
      ['The corridor on the second floor is four centimetres longer every Monday. The man who lays the carpet was the first to notice.', 'O corredor do segundo andar fica quatro centímetros mais comprido toda segunda-feira. Quem descobriu foi o homem do carpete.'],
      [
        ['It happens between six and ten past six in the morning, always between doors 7 and 8. The paint does not crack.', 'Acontece entre as seis e as seis e dez da manhã, sempre entre as portas 7 e 8. A pintura não racha.'],
        ['From outside, the building is the same size. The canteen, at the far end, has been losing four centimetres a week, and the last table no longer fits.', 'Por fora, o prédio não mudou de tamanho. O refeitório, na outra ponta, perde quatro centímetros por semana, e a última mesa já não cabe.'],
        ['On the plans from 1962 the corridor was three metres longer. It was cut short to make room for the canteen.', 'Nas plantas de 1962, o corredor tinha três metros a mais. Foi encurtado para abrir espaço para o refeitório.'],
        ['The supervisor did the sum and had the canteen tables moved to the garden side. The corridor was given back its old lamp, which was in the basement.', 'O supervisor fez a conta e mandou passar as mesas do refeitório para o lado do jardim. O corredor recebeu de volta a luminária antiga, que estava no porão.'],
      ],
      ['When the three metres were complete, a Monday went by without a change. The carpet had been ordered in the right length.', 'Completados os três metros, passou uma segunda-feira sem mudança. O carpete já tinha sido encomendado no comprimento certo.']),
    c(['The light in cell 9', 'A luz da cela 9'],
      ['Cell 9 has been empty for two years. Every night at ten its light goes on, and the switch is on the outside.', 'A cela 9 está vazia há dois anos. Toda noite, às dez, a luz dela se acende, e o interruptor fica do lado de fora.'],
      [
        ['The corridor camera shows the switch going down. In the picture there is only the switch.', 'A câmera do corredor mostra o interruptor descendo. Na imagem só aparece o interruptor.'],
        ['The bulb was removed. At ten the light went on in cell 10, whose guest complained in writing.', 'Tiraram a lâmpada. Às dez, acendeu a luz da cela 10, e quem mora lá reclamou por escrito.'],
        ['With the bulb back in place, a guard left a novel on the bench. The next morning the marker was thirty pages further on.', 'Com a lâmpada de volta, um guarda deixou um romance no banco. Na manhã seguinte, o marcador estava trinta páginas adiante.'],
        ['According to the library, the last person held in cell 9 had borrowed that novel. They were transferred forty pages from the end.', 'Segundo a biblioteca, a última pessoa que ficou na cela 9 tinha pegado aquele romance. Foi transferida a quarenta páginas do fim.'],
      ],
      ['The book was finished on a Wednesday. The light now goes off at a quarter past eleven, and there was a request slip on the bench for the second volume.', 'O livro terminou numa quarta-feira. Agora a luz se apaga às onze e quinze, e no banco havia uma ficha pedindo o segundo volume.']),
    c(['Three o’clock, wrong keys', 'Três da tarde, chaves trocadas'],
      ['At three every afternoon, each key on the ground floor stops opening its own door and opens the one beside it. It lasts four minutes.', 'Às três da tarde, cada chave do térreo deixa de abrir a sua porta e abre a do lado. Dura quatro minutos.'],
      [
        ['The last door in the corridor has no door beside it. Its key opens the first one.', 'A última porta do corredor não tem vizinha. A chave dela abre a primeira.'],
        ['One key does not take part. It belongs to the broom cupboard, which at three is locked from the inside.', 'Uma chave fica de fora. É a do armário de vassouras, que às três está trancado por dentro.'],
        ['A guard waited in the corridor and heard the locks turn one after another, from left to right, with a pause at each. Then the handle of the cupboard moved.', 'Uma guarda esperou no corredor e ouviu as trancas girarem uma depois da outra, da esquerda para a direita, com uma pausa em cada. Depois, a maçaneta do armário se mexeu.'],
        ['In the 1979 rota there is a round at three: try each door with the key of the one before it. It was cancelled to save time, and the notice was never pinned up in the cupboard, where the guard on that round had his coffee.', 'Na escala de 1979 há uma ronda às três: testar cada porta com a chave da anterior. Foi cancelada para ganhar tempo, e o aviso não chegou ao armário, onde o guarda da ronda tomava café.'],
      ],
      ['The notice was pinned up inside the cupboard, decades late, with a cup of coffee under it. Since then the keys have opened their own doors, and the cup came back washed.', 'Pregaram o aviso dentro do armário, com décadas de atraso e um café embaixo. Desde então, cada chave abre a sua porta, e a xícara voltou lavada.']),
    c(['The crate that was returned', 'O caixote devolvido'],
      ['A crate sent to another Site has come back with a note: “address unknown”. The other Site exists and answers the phone.', 'Um caixote mandado para outro Sítio voltou com um aviso: “endereço desconhecido”. O outro Sítio existe e atende o telefone.'],
      [
        ['It left here weighing forty kilos and came back weighing fifty-two. The seals have not been touched.', 'Saiu daqui com quarenta quilos e voltou com cinquenta e dois. Os lacres estão intactos.'],
        ['On the X-ray there is another crate inside, a little smaller. The label on it has our address.', 'No raio X aparece outro caixote lá dentro, um pouco menor. A etiqueta dele tem o nosso endereço.'],
        ['The other Site rang to complain. A crate they had sent us was returned with the same note, and it is twelve kilos too heavy.', 'O outro Sítio ligou para reclamar. Um caixote que mandaram para cá foi devolvido com o mesmo aviso e está com doze quilos a mais.'],
        ['The two were opened at the same moment, with the telephone on loudspeaker. Each had what the other was waiting for, and a driver’s sandwich.', 'Os dois foram abertos na mesma hora, com o telefone no viva-voz. Em cada um estava o que o outro esperava, mais o sanduíche de um motorista.'],
      ],
      ['In spring both gates had been repainted, and the painter had swapped the plates. The driver went to the right place each time, read the gate and turned back.', 'Na primavera, os dois portões tinham sido pintados, e o pintor trocou as placas. O motorista foi ao lugar certo todas as vezes, leu o portão e deu meia-volta.']),
    c(['Eleven crates, twelve shadows', 'Onze caixas, doze sombras'],
      ['There are eleven crates in the lower warehouse. When the night lights go on, there are twelve shadows on the floor.', 'Há onze caixas no depósito de baixo. Quando acendem as luzes da noite, aparecem doze sombras no chão.'],
      [
        ['The extra shadow has rope handles. The Site does not own a crate with rope handles.', 'A sombra a mais tem alças de corda. O Sítio não tem caixa com alça de corda.'],
        ['A guard hung a coat in the empty space above it. The coat stayed up, one metre from the floor.', 'Um guarda pendurou o casaco no espaço vazio em cima dela. O casaco ficou no ar, a um metro do chão.'],
        ['They laid paper on whatever is there and rubbed it with a pencil. The letters came up one by one: LANTERNS, KEEP LIT.', 'Puseram papel sobre o que quer que esteja ali e esfregaram um lápis. As letras foram aparecendo: LAMPIÕES, MANTER ACESOS.'],
        ['The lid was found by feel, and so were the six lanterns under it, all out. The technician changed the wicks with her eyes closed, which she says was easier.', 'Acharam a tampa pelo tato, e também os seis lampiões embaixo dela, todos apagados. A técnica trocou os pavios de olhos fechados e diz que assim foi mais fácil.'],
      ],
      ['With the sixth lantern lit, the crate could be seen. It was added to the inventory, and the night guard now has oil on the list of things to check.', 'Aceso o sexto lampião, a caixa apareceu. Entrou no inventário, e a ronda da noite agora inclui conferir o óleo.']),
    c(['The alarm at door 31', 'O alarme da porta 31'],
      ['The alarm panel says that door 31 is open. The Site has thirty doors on that panel, and all of them are shut.', 'O painel de alarmes diz que a porta 31 está aberta. São trinta portas naquele painel, e todas estão fechadas.'],
      [
        ['The light went on at twenty past two in the morning. The panel has only thirty lamps on its order form.', 'A luz se acendeu às duas e vinte da madrugada. Na nota de compra do painel constam só trinta lâmpadas.'],
        ['The company that installed it kept the fitter’s notebook. For that day he wrote: “31 connected, they said to plaster over it”.', 'A firma que instalou guardou o caderno do técnico. Naquele dia ele escreveu: “31 ligada, mandaram passar reboco por cima”.'],
        ['Past door 30, before the stairs, the wall sounds hollow. The supervisor knocked three times and heard a telephone receiver swinging on its cord.', 'Depois da porta 30, antes da escada, a parede soa oca. O supervisor bateu três vezes e ouviu um fone de telefone balançando no fio.'],
        ['Under the plaster was a door, half open. Inside there is a guard’s chair, a newspaper from the week the Site was opened and a telephone off the hook.', 'Embaixo do reboco havia uma porta, entreaberta. Lá dentro, uma cadeira de guarda, um jornal da semana em que o Sítio abriu e um telefone fora do gancho.'],
      ],
      ['The guard hung up the telephone, shut the door, and the light went out. Door 31 is on the rounds, and the newspaper was left where it was.', 'O guarda pôs o fone no gancho, fechou a porta, e a luz se apagou. A porta 31 entrou na ronda, e o jornal ficou onde estava.']),
  ],
  taskforce: [
    c(['Twelve kilometres a night', 'Doze quilômetros por noite'],
      ['Every morning, van 4 has twelve kilometres more on the clock than it had the night before. It spends the night in the garage, with the gate locked.', 'Toda manhã, a van 4 tem doze quilômetros a mais no painel do que tinha na véspera. Ela passa a noite na garagem, com o portão trancado.'],
      [
        ['No petrol is missing. There is fresh red mud on the tyres, and the nearest red earth is on the old mill road.', 'O tanque não baixa. Há barro vermelho fresco nos pneus, e a terra vermelha mais próxima fica na estrada do moinho.'],
        ['A camera was left on the dashboard. It filmed the garage wall for four hours and then, from half past four, a road with pine trees.', 'Deixaram uma câmera no painel. Ela filmou a parede da garagem por quatro horas e, a partir das quatro e meia, uma estrada com pinheiros.'],
        ['The road ends at a bus stop. A man with a lunch box gets in, says good morning and gets out at our gate.', 'A estrada acaba num ponto de ônibus. Um homem com uma marmita entra, dá bom-dia e desce no nosso portão.'],
        ['He is a boilerman on the night shift. His bus was withdrawn in 2003, and he says that a van has come for him ever since.', 'É caldeireiro do turno da noite. A linha de ônibus dele acabou em 2003, e ele conta que desde então uma van passa para buscá-lo.'],
      ],
      ['The team now drives out for him at half past four, and van 4 sleeps through the night. He brought a cake and asked who the other driver had been.', 'Agora a equipe sai às quatro e meia para buscá-lo, e a van 4 passa a noite quieta. Ele trouxe um bolo e perguntou quem era o motorista de antes.']),
    c(['Seven in the photograph', 'Sete na foto'],
      ['The training team has six people. In the photograph taken at the end of each exercise there are seven, all with their helmets on.', 'A equipe em treinamento tem seis pessoas. Na foto tirada no fim de cada exercício há sete, todas de capacete.'],
      [
        ['Six answered the roll-call before the exercise and six after it. Stores had handed out seven helmets and got seven back.', 'Seis responderam à chamada antes do exercício, e seis depois. O almoxarifado tinha entregado sete capacetes e recebeu sete de volta.'],
        ['In every photograph the seventh is the one at the back, watching the door. The team has not been surprised from behind since the course began.', 'Em todas as fotos, a sétima pessoa é a do fundo, vigiando a porta. A equipe não foi surpreendida por trás desde o começo do curso.'],
        ['One helmet came back with a slip of paper inside: “strap too short”. The handwriting is not from the team.', 'Um capacete voltou com um papelzinho dentro: “tira curta demais”. A letra não é da equipe.'],
        ['Stores fitted a longer strap. In that day’s photograph, the one at the back has a thumb up.', 'O almoxarifado pôs uma tira mais comprida. Na foto daquele dia, quem está no fundo aparece com o polegar levantado.'],
      ],
      ['The team passed the course and was registered with seven places. At meals they leave a chair free, the one that faces the door.', 'A equipe passou no curso e foi registrada com sete vagas. Nas refeições, deixam uma cadeira livre, a que fica de frente para a porta.']),
    c(['Channel 8', 'Canal 8'],
      ['On channel 8, the captain’s orders come through ten minutes before she gives them. The voice is hers.', 'No canal 8, as ordens da capitã chegam dez minutos antes de ela abrir a boca. A voz é dela.'],
      [
        ['Sarrazin listened in and then gave a different order on purpose. The log shows that channel 8 had already given the different one.', 'Sarrazin escutou e deu outra ordem, de propósito. O registro mostra que o canal 8 já tinha dado a outra.'],
        ['One order arrived without a time: keep the east stairs clear on Friday. The captain says she would have no reason to order that.', 'Uma ordem veio sem hora: deixar a escada leste livre na sexta. A capitã diz que não teria motivo para mandar isso.'],
        ['The stairs were closed on Friday all the same. At two in the afternoon the water tank on the landing burst and emptied down three floors.', 'Fecharam a escada na sexta mesmo assim. Às duas da tarde, a caixa-d’água do patamar estourou e desceu três andares.'],
        ['At the bottom of the tank was a radio, lost in training last spring. It was tuned to channel 8.', 'No fundo da caixa havia um rádio, perdido num treino na primavera passada. Estava sintonizado no canal 8.'],
      ],
      ['The radio is dry and on the captain’s desk, with a battery that has been flat for months. It has said “well done” once, and Sarrazin is waiting to find out to whom.', 'O rádio secou e está na mesa de Sarrazin, com a bateria descarregada há meses. Já disse “bom trabalho” uma vez, e ela espera para saber a quem.']),
    c(['Wet boots', 'Botas molhadas'],
      ['Every morning there are eight pairs of wet boots outside the dormitory. The team’s own eight pairs are in the lockers, dry.', 'Toda manhã há oito pares de botas molhadas na porta do alojamento. Os oito pares da equipe estão nos armários, secos.'],
      [
        ['The sizes are the team’s, and the heels are worn down on the same sides. The water is salt.', 'Os números são os da equipe, e os saltos estão gastos dos mesmos lados. A água é salgada.'],
        ['The sand in the soles comes from a beach nine hundred kilometres away. The boots turn up on nights when the tide there is out.', 'A areia das solas é de uma praia a novecentos quilômetros daqui. As botas aparecem nas noites em que a maré de lá está baixa.'],
        ['The team stayed awake one night, and there were no boots. When all eight slept, all eight dreamed that they were walking on a beach behind a person with a lamp.', 'A equipe passou uma noite acordada, e não apareceu bota nenhuma. Quando os oito dormiram, os oito sonharam que andavam numa praia, atrás de uma pessoa com um lampião.'],
        ['Before going to bed they agreed to ask the person where they were going. The answer was the same in eight dreams: “to put the light back”.', 'Antes de deitar, combinaram perguntar à pessoa para onde estavam indo. A resposta foi igual nos oito sonhos: “devolver a luz”.'],
      ],
      ['On the last night they climbed a lighthouse and slept until ten. The boots outside the door were dry, and the lighthouse on that beach, which had been out of service, is working.', 'Na última noite, subiram num farol e dormiram até as dez. As botas na porta estavam secas, e o farol daquela praia, que estava desativado, voltou a funcionar.']),
    c(['The door at 7:12', 'A porta das 7h12'],
      ['The team broke down a storeroom door during an exercise. It was repaired the same day, and since then it breaks again every morning, at the same time and in the same way.', 'A equipe arrombou a porta de um depósito num exercício. Consertaram no mesmo dia, e desde então ela cede de novo toda manhã, na mesma hora e do mesmo jeito.'],
      [
        ['It happens at 7:12, the time of the exercise. On camera, the frame bursts in an empty corridor.', 'É às 7h12, a hora do exercício. Na câmera, o batente estoura num corredor vazio.'],
        ['The carpenter tried oak, then steel. The steel bent in the shape of a shoulder, and the shoulder is the size of the sergeant’s.', 'O carpinteiro tentou carvalho e depois aço. O aço entortou no formato de um ombro, e o tamanho é o do ombro do sargento.'],
        ['At 7:11 a voice in the corridor counts down from three. The sergeant recognised it and went to sit down.', 'Às 7h11, uma voz no corredor conta de três até um. O sargento reconheceu a voz e foi se sentar.'],
        ['The next day the sergeant was there at 7:11 and turned the handle. The door opened: on the day of the exercise it had not been locked either.', 'No dia seguinte, o sargento chegou às 7h11 e girou a maçaneta. A porta abriu: no dia do exercício ela também não estava trancada.'],
      ],
      ['The report on the exercise was corrected to “door open, force not needed”. The frame has held since that morning, and the ram went back to stores.', 'O relatório do exercício foi corrigido para “porta aberta, força desnecessária”. O batente aguenta desde aquela manhã, e o aríete voltou para o almoxarifado.']),
    c(['Biscuit, Thursday nights', 'Biscoito, noites de quinta'],
      ['The patrol rota has a Biscuit on Thursday nights. The task force has no one of that name, and it has no dog.', 'Na escala da patrulha, as noites de quinta são de Biscoito. A força-tarefa não tem ninguém com esse nome, e não tem cachorro.'],
      [
        ['There is a bowl under the guardroom sink. The night guard fills it on Thursdays, out of habit, and cannot say who taught him to.', 'Há uma tigela embaixo da pia da guarita. O guarda da noite enche a tigela às quintas, por costume, e não sabe dizer com quem aprendeu.'],
        ['On Thursdays the sensors in the yard record a patrol at knee height. It goes round the fence thirty times and stops twice at the kitchen door.', 'Às quintas, os sensores do pátio registram uma patrulha na altura do joelho. Ela dá trinta voltas na cerca e para duas vezes na porta da cozinha.'],
        ['A fox came in under the fence at one in the morning. The microphone has a bell, a single bark and the fox leaving.', 'Uma raposa entrou por baixo da cerca à uma da manhã. O microfone gravou um guizo, um latido só e a raposa indo embora.'],
        ['There is a personnel file under B. Taken on in 1991, never absent, and beside “retirement” is written “declined”, with a paw print.', 'No arquivo de pessoal há uma pasta na letra B. Contratação em 1991, nenhuma falta e, no campo “aposentadoria”, a palavra “recusou”, com a marca de uma pata.'],
      ],
      ['The rota stays as it is. A blanket was left in the guardroom, and on Friday mornings it is warm and covered in white hair.', 'A escala fica como está. Deixaram um cobertor na guarita, e nas manhãs de sexta ele está quente e cheio de pelo branco.']),
  ],
  antimemetics: [
    c(['One meal too many', 'Uma refeição a mais'],
      ['Every day at noon the kitchen prepares a meal with a name on the label. The cook reads the name, puts the tray out and can no longer say what it was.', 'Todo dia, ao meio-dia, a cozinha prepara uma refeição com um nome na etiqueta. A cozinheira lê o nome, põe a bandeja no balcão e já não sabe dizer qual era.'],
      [
        ['The tray comes back empty, with the cutlery crossed. The peas are always left at the edge of the plate.', 'A bandeja volta vazia, com os talheres cruzados. As ervilhas ficam sempre na beira do prato.'],
        ['Human Resources has a contract with a photograph. Three people were asked to describe the photograph, and all three described the curtain behind it.', 'O RH tem um contrato com foto. Pediram a três pessoas que descrevessem a foto, e as três descreveram a cortina do fundo.'],
        ['The kitchen stopped sending peas. The next tray came back with a note: “Thank you. Second floor, desk 14, since March”.', 'A cozinha parou de mandar ervilha. A bandeja seguinte voltou com um bilhete: “Obrigado. Segundo andar, mesa 14, desde março”.'],
        ['Desk 14 is tidy, and the work on it is up to date. Forty reports from there have been read, praised and credited to desk 13.', 'A mesa 14 está arrumada, com o serviço em dia. Quarenta relatórios feitos ali foram lidos, elogiados e atribuídos à mesa 13.'],
      ],
      ['The name was written on a card on the desk, and those who go past now read it aloud and say good morning. The kitchen still asks about the peas, to be sure.', 'Puseram na mesa um cartão com o nome, e quem passa lê em voz alta e dá bom-dia. A cozinha ainda pergunta da ervilha, para confirmar.']),
    c(['The ten o’clock meeting', 'A reunião das dez'],
      ['Every working day, five people walk out of room 5 at eleven with their notebooks full. None of the five knows what the meeting was about.', 'Em dia útil, cinco pessoas saem da sala 5 às onze com o caderno cheio. Nenhuma das cinco sabe do que tratou a reunião.'],
      [
        ['The notebooks are in their own handwriting. Every page says: “do not read this outside room 5”.', 'As anotações têm a letra de cada um. Todas as páginas dizem: “não ler fora da sala 5”.'],
        ['The camera shows an hour of calm discussion over a map. Each time the map comes into view, one of the five leans across it.', 'A câmera mostra uma hora de conversa tranquila em volta de um mapa. Sempre que o mapa vai aparecer, um dos cinco se debruça sobre ele.'],
        ['One of them came out with something written on her hand: “going well”. The next day it was “bring cake”.', 'Uma delas saiu com um recado escrito na mão: “está indo bem”. No dia seguinte, era “trazer bolo”.'],
        ['There was cake on the Friday. At eleven the five came out with their notebooks blank, and the map was in the bin, blank as well.', 'Na sexta teve bolo. Às onze, os cinco saíram com os cadernos em branco, e o mapa estava no lixo, em branco também.'],
      ],
      ['The minutes have two lines: “Matter closed. Last item: forget it, all in favour”. Room 5 is free at ten, and the five have lunch together without knowing how they met.', 'A ata tem duas linhas: “Assunto encerrado. Último item: esquecer, aprovado por todos”. A sala 5 está livre às dez, e os cinco almoçam juntos sem saber de onde se conhecem.']),
    c(['The party of 1999', 'A festa de 1999'],
      ['The album of staff parties goes from 1998 to 2000. Everyone who was there in 1999 says the party was very good and changes the subject.', 'O álbum das festas da equipe pula de 1998 para 2000. Quem estava aqui em 1999 diz que a festa foi muito boa e muda de assunto.'],
      [
        ['There is an invoice for that December: dinner for eighty, a band and a very large bunch of flowers.', 'Existe uma nota daquele dezembro: jantar para oitenta, uma banda e um buquê bem grande.'],
        ['The band remembers the evening. The guests danced facing the same side of the hall, and the singer does not know what was there.', 'A banda se lembra da noite. Os convidados dançaram virados para o mesmo lado do salão, e a cantora não sabe o que havia lá.'],
        ['The tablecloths are in the basement, with a note pinned on: “the photos are in the hem, when it no longer hurts”.', 'As toalhas de mesa estão no porão, com um bilhete preso: “as fotos estão na bainha, para quando não doer mais”.'],
        ['There were thirty photographs in the hem. In all of them the staff are hugging a person whose face is turned away, and that person is holding the flowers.', 'Havia trinta fotos na bainha. Em todas, a equipe abraça uma pessoa de rosto virado, e é ela que está com as flores.'],
      ],
      ['The page went back into the album. The caption had been written at the time: “Farewell party. The name was going to be forgotten anyway, so we had a dance”.', 'A página voltou para o álbum. A legenda tinha sido escrita na época: “Festa de despedida. O nome ia ser esquecido de qualquer jeito, então dançamos”.']),
    c(['Room 19', 'A sala 19'],
      ['On the third floor each door frame has a yellow note: “you have already checked this one”. They are in the handwriting of Nyman, the duty officer, who does not remember checking anything.', 'No terceiro andar, cada batente tem um bilhete amarelo: “esta você já conferiu”. A letra é de Nyman, do plantão, que não se lembra de ter conferido nada.'],
      [
        ['The notes are numbered from 1 to 26. Number 19 is missing.', 'Os bilhetes são numerados de 1 a 26. Falta o 19.'],
        ['Between doors 18 and 20 people walk a little faster. Asked what is there, they answer “wall” before the question is over.', 'Entre as portas 18 e 20, todo mundo aperta o passo. Se perguntam o que há ali, a resposta “parede” vem antes do fim da pergunta.'],
        ['A trolley was pushed along that wall with a blindfold on the person pushing it. Halfway along, it went in through a door.', 'Empurraram um carrinho rente à parede, com os olhos de quem empurrava vendados. No meio do caminho, ele entrou por uma porta.'],
        ['In room 19 there is a kettle, a camp bed and a colleague from Antimemetics who went in for a look in January. The colleague had been dictating the notes to Nyman through the door, one a night.', 'Na sala 19 há uma chaleira, uma cama de campanha e uma pessoa da Antimemética que entrou para dar uma olhada em janeiro. Era ela que ditava os bilhetes a Nyman pela porta, um por noite.'],
      ],
      ['The colleague went home, with overtime. Door 19 has a note of its own, “there is a room here”, and the cleaner replaces it every morning without remembering why.', 'A pessoa foi para casa, com hora extra. A porta 19 tem agora o seu bilhete, “aqui há uma sala”, que a limpeza troca toda manhã sem lembrar por quê.']),
    c(['The field after “name”', 'O campo depois de “nome”'],
      ['On every form at the Site there is a field between “name” and “date”. Staff leave it blank and, when it is pointed out to them, they read out the date.', 'Em todo formulário do Sítio existe um campo entre “nome” e “data”. A equipe deixa em branco e, quando alguém aponta, lê a data.'],
      [
        ['The archive has eleven forms with the field filled in, all from 1987. The answers include “my sister”, “him, on Sundays” and “the house by the station”.', 'No arquivo há onze formulários com o campo preenchido, todos de 1987. Entre as respostas estão “da minha irmã”, “dele, aos domingos” e “da casa perto da estação”.'],
        ['The typesetter who made the form is retired. He remembers that the sentence was short and that he rang his mother that evening.', 'O tipógrafo que montou o formulário está aposentado. Lembra que a frase era curta e que ligou para a mãe naquela noite.'],
        ['The label was cut into single letters, and each letter was given to a person in a separate room. All of them could read theirs.', 'Recortaram a frase letra por letra e deram cada letra a uma pessoa, em salas separadas. Todas conseguiram ler a sua.'],
        ['The letters were put in order by telephone, and Nyman, the duty officer, wrote the sentence on a board: “Who do you miss?”. The room was quiet for some time.', 'Juntaram as letras por telefone, e Nyman, do plantão, escreveu a frase num quadro: “De quem você sente falta?”. A sala ficou quieta por um bom tempo.'],
      ],
      ['The field was taken off the forms, and the question was moved to the wall of the tea room, with a pencil on a string. The first answer was Nyman’s, and the latest is a drawing of a dog.', 'O campo saiu dos formulários, e a pergunta foi para a parede da copa, com um lápis no barbante. A primeira resposta foi de Nyman, e a mais recente é o desenho de um cachorro.']),
    c(['The half hour after three', 'A meia hora depois das três'],
      ['Every clock in the Site goes from three o’clock to half past three. The staff only noticed because water boiled at three is cold by the time it reaches the cup.', 'Todos os relógios do Sítio passam das três para as três e meia. A equipe só percebeu porque a água fervida às três já está fria quando chega à xícara.'],
      [
        ['The seismograph does not stop. In the missing half hour it records the footsteps of the whole building, going down to the courtyard without hurrying.', 'O sismógrafo não para. Na meia hora que falta, ele registra os passos do prédio inteiro, descendo sem pressa para o pátio.'],
        ['At half past three there are leaves on people’s shoulders. The courtyard is paved from wall to wall.', 'Às três e meia, há folhas nos ombros das pessoas. O pátio é calçado de ponta a ponta.'],
        ['Nyman, the duty officer, went down with a pencil tied to one hand and came back with a drawing: a big tree, and the staff sitting round it with their shoes off.', 'Nyman, do plantão, desceu com um lápis amarrado na mão e voltou com um desenho: uma árvore grande e a equipe sentada em volta, sem sapato.'],
        ['The infirmary looked at its own figures. Since the half hour went missing, headaches after lunch have dropped by half.', 'A enfermaria foi olhar os próprios números. Desde que a meia hora sumiu, as dores de cabeça depois do almoço caíram pela metade.'],
      ],
      ['The half hour is on the timetable as “break”. Every afternoon the gardener finds the watering can empty and writes down that the courtyard has been watered.', 'A meia hora entrou no horário como “intervalo”. Toda tarde, o jardineiro acha o regador vazio e anota que o pátio foi regado.']),
  ],
}

const ORDER: Sector[] = ['research', 'containment', 'taskforce', 'antimemetics']

/** The case of a month ('2027-01'). The same month always gives the same case, and two months in a row never repeat one. */
export function caseOf(sector: Sector, month: string): SectorCase {
  const list = SECTOR_CASES[sector]
  const m = /^(\d{4})-(\d{2})$/.exec(month)
  const n = m ? Number(m[1]) * 12 + Number(m[2]) - 1 : 0
  return list[(n + ORDER.indexOf(sector)) % list.length]
}
