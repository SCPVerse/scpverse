// S36. What the Foundation radio says. Every line is an SCPVerse creation.
import type { Text } from '../ui/scp-page'
const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const BULLETINS: Text[] = [
  tr('Site-19. The lift on level three is stuck again. The people inside are fine. The fourth one has not been identified.', 'Site-19. O elevador do nível três travou de novo. As pessoas lá dentro estão bem. A quarta ainda não foi identificada.'),
  tr('Lunch today is soup. Yesterday was also soup. If you do not remember yesterday, see your supervisor.', 'O almoço de hoje é sopa. O de ontem também foi. Se você não se lembra de ontem, procure quem chefia o seu setor.'),
  tr('Whoever left a red umbrella in corridor C, please collect it. The corridor is flooding.', 'Quem deixou um guarda-chuva vermelho no corredor C, por favor, venha buscar. O corredor está alagando.'),
  tr('Reminder. The fire exit on level six is not an exit. It was not there last week.', 'Lembrete. A saída de emergência do nível seis não é uma saída. Ela não estava lá na semana passada.'),
  tr('Site-43. Lake level: normal. Water colour: we would rather not say.', 'Site-43. Nível do lago: normal. Cor da água: preferimos não dizer.'),
  tr('The night shift asks the day shift to stop leaving notes signed by the night shift.', 'O turno da noite pede ao turno do dia que pare de deixar bilhetes assinados pelo turno da noite.'),
  tr('Weather for the surface. Clear sky. For the other levels, there is no weather. If there is, report it.', 'Previsão para a superfície: céu limpo. Nos outros níveis não há previsão do tempo. Se houver, avise.'),
  tr('There are three people in the archive. The list has two names. Would the third one please sign the list.', 'Há três pessoas no arquivo. A lista tem dois nomes. Pedimos à terceira que assine a lista.'),
  tr('Lost and found: one key, one left shoe, one left shoe, one left shoe.', 'Achados e perdidos: uma chave, um sapato esquerdo, um sapato esquerdo, um sapato esquerdo.'),
  tr('Today marks one hundred and twelve days without incidents. Correction. Today marks zero days.', 'Hoje completamos cento e doze dias sem incidentes. Correção. Hoje completamos zero dias.'),
  tr('The choir rehearsal is cancelled. If you can hear the choir, stay where you are.', 'O ensaio do coral foi cancelado. Se você está ouvindo o coral, fique onde está.'),
  tr('Coffee has been restored on level two. Thank you for your patience. Thank you for putting down the chairs.', 'O café voltou no nível dois. Obrigado pela paciência. Obrigado por largarem as cadeiras.'),
  tr('Attention, containment. The door that should be closed is closed. The other door, we are checking.', 'Atenção, contenção. A porta que deveria estar fechada está fechada. A outra, estamos verificando.'),
  tr('A telephone is ringing in room 212. There is no telephone in room 212. Do not be polite.', 'Um telefone está tocando na sala 212. Não há telefone na sala 212. Não seja educado.'),
  tr('The visitor who has been reading for a while: drink some water. This is a kind request.', 'Quem está lendo há bastante tempo: beba um copo de água. É um pedido gentil.'),
  tr('Good evening to whoever is listening from outside. We know. It is all right.', 'Boa noite a quem está ouvindo de fora. Nós sabemos. Está tudo bem.'),
  tr('Site-7. The wind on the platforms is strong and the post boat will be late. The archive is asking for the return of a box that it has not lent yet.', 'Site-7. O vento nas plataformas está forte e o barco do correio vai atrasar. O arquivo pede de volta uma caixa que ainda não emprestou.'),
  tr('Site-41 says hello to everybody who used to work there. If that is you, you will not remember. Hello.', 'O Site-41 manda um abraço a quem já trabalhou lá. Se for o seu caso, você não deve se lembrar. Um abraço.'),
  tr('The two SCP-131 are coming down the main ramp. They have no brakes. Please hold the door at the bottom.', 'Os dois SCP-131 estão descendo a rampa principal. Eles não têm freio. Por favor, segurem a porta lá de baixo.'),
  tr('There is a full moon tonight. Turn off the wireless network before the moon rises. The canteen has no more meat to spare.', 'Hoje é lua cheia. Desliguem a rede sem fio antes de a lua nascer. O refeitório não tem mais carne para emprestar.'),
  tr('SCP-2337 wishes everyone a good morning. We are passing it on so that he does not have to say it himself.', 'O SCP-2337 deseja bom dia a todos. Estamos dando o recado para que ele não precise falar pessoalmente.'),
  tr('To whoever is watering the flowers. Say something nice to the wood chips. They used to be a chair, and they have not got over it.', 'A quem estiver regando as flores: diga uma coisa gentil às lascas de madeira. Elas já foram uma cadeira e ainda não superaram.'),
  tr('There is cake in the canteen. There will be cake tomorrow. Please, take two slices.', 'Tem bolo no refeitório. Amanhã também vai ter. Por favor, peguem duas fatias.'),
  tr('The new door plates have arrived. After forty-seven comes forty-nine. It is not a mistake.', 'Chegaram as placas novas das portas. Depois da quarenta e sete vem a quarenta e nove. Não é engano.'),
  tr('Site-28. The exhibition on the second floor is closed. The painting of the exhibition is open. Please do not go in there either.', 'Site-28. A exposição do segundo andar está fechada. O quadro que mostra a exposição está aberto. Também não entrem nele, por favor.'),
  tr('Site-12. The library closes in ten minutes. Readers who came in before the dam was built should stop at the front desk.', 'Site-12. A biblioteca fecha em dez minutos. Quem entrou antes da construção da represa deve passar no balcão.'),
  tr('A letter has arrived for Site-06. The postman would like to know which of the three. He has already been to two.', 'Chegou uma carta para o Site-06. O carteiro quer saber qual dos três. Ele já foi a dois.'),
  tr('Site-11. The bakery on the corner is a real bakery. The one across the road is ours. Please stop showing your badge at the first one.', 'Site-11. A padaria da esquina é uma padaria de verdade. A do outro lado da rua é nossa. Parem de mostrar o crachá na primeira.'),
  tr('The kitchen downstairs is out of garlic powder again. Leave it at the door and walk away. If you hear a thank you, you may answer.', 'A cozinha lá de baixo está sem alho em pó de novo. Deixem na porta e podem ir embora. Se ouvirem um obrigado, podem responder.'),
  tr('The clocks go back one hour tonight. The ones in the east wing go back as usual.', 'Hoje à noite os relógios atrasam uma hora. Os da ala leste atrasam como sempre.'),
  tr('This is a test of the alarm. That was a test of the alarm. If you can still hear it, it is not ours.', 'Isto é um teste do alarme. Isso foi um teste do alarme. Se você ainda está ouvindo, o alarme não é nosso.'),
]
/** The open file, when we have something of its own to say. */
export const ABOUT: Record<string, Text> = {
  '173': tr('To whoever has file 173 open. We ask you to blink one eye at a time.', 'A quem está com a ficha 173 aberta: pedimos que pisque um olho de cada vez.'),
  '087': tr('We are getting a signal from the stairs. It is crying. Please do not answer.', 'Estamos recebendo um sinal da escada. É um choro. Por favor, não responda.'),
  '055': tr('Now, a notice about the file that is open. It was important. We have forgotten it.', 'Agora, um aviso sobre a ficha que está aberta. Era importante. Nós esquecemos.'),
  '426': tr('Good evening. I am a toaster. The announcer apologises. I am a toaster.', 'Boa noite. Eu sou uma torradeira. A locução pede desculpas. Eu sou uma torradeira.'),
  '999': tr('SCP-999 is on the loose in the corridors. Nobody is in a hurry to catch it.', 'O SCP-999 está solto pelos corredores. Ninguém está com pressa de pegar.'),
  '096': tr('To whoever has file 096 open. If there is a photograph on your desk, turn it over. Do not check first.', 'A quem está com a ficha 096 aberta: se houver uma foto na sua mesa, vire para baixo. Não confira antes.'),
  '079': tr('This station is not connected to SCP-079. It asked us to say so.', 'Esta estação não está ligada ao SCP-079. Foi ele quem pediu para avisar.'),
  '2521': tr('The station would rather not speak about the file that is open.', 'A estação prefere não falar sobre a ficha que está aberta.'),
  '294': tr('Whoever asked the machine for a cup of silence: it is ready. You cannot hear it from here.', 'Quem pediu à máquina um copo de silêncio: está pronto. Daqui não dá para ouvir.'),
  '1171': tr('A message for SCP-1171. The neighbour says it is your turn to clean the window.', 'Recado para o SCP-1171. Quem mora do outro lado diz que é a sua vez de limpar a janela.'),
  '3008': tr('Attention, customers. The shop is now closed. The exit is not where you left it.', 'Atenção, clientes. A loja está fechada. A saída não está mais onde vocês deixaram.'),
  '2317': tr('We are asked to remind you that there are seven chains. There were seven chains.', 'Pedem para lembrar que são sete correntes. Eram sete correntes.'),
  '914': tr('Whoever put the staff list through SCP-914 on Very Fine: your new colleagues have arrived.', 'Quem passou a lista de funcionários no SCP-914 em Very Fine: seus novos colegas chegaram.'),
  '4666': tr('Tonight, count the footprints in the snow. Then count the people in the house.', 'Hoje à noite, conte as pegadas na neve. Depois, conte as pessoas da casa.'),
}
export const ABOUT_ANY: Text[] = [
  tr('Somebody has just opened a file. We thank you for your interest. So does the file.', 'Alguém acabou de abrir uma ficha. Agradecemos o interesse. A ficha também.'),
  tr('Notice to the team on the file that is open. You have a reader. Please look busy.', 'Aviso à equipe da ficha que está aberta. Tem alguém lendo. Por favor, façam cara de ocupados.'),
  tr('The object in the open file is in its place. We checked just now, because you asked.', 'O objeto da ficha aberta está no lugar dele. Conferimos agora, porque você perguntou.'),
]
export const NUMBERS = ['087', '055', '426', '999', '096', '079', '294', '1171', '3008', '2317', '914', '173']
export const DIGITS: Record<string, string[]> = { en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], 'pt-BR': ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove'] }
