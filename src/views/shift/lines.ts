// P26: everything said during the night shift. Who says it, and the words in both languages; the voice of each line is
// shift.<key>. The people and what happens to them are SCPVerse creations; SCP-173, 087, 426 and 999 follow their files.
import type { Text } from '../../ui/scp-page'

/** you: what the visitor says. phone: a voice nobody can place. */
export type Who = 'bia' | 'nilo' | 'ines' | 'teo' | 'phone' | 'you'
const L = (who: Who, en: string, pt: string): [Who, Text] => [who, { en, 'pt-BR': pt }]

export const LINES = {
  // the start
  'hi.1': L('bia', 'Good evening! There are four of us in here, and you have the front desk.', 'Boa noite! Aqui dentro somos quatro, e a portaria é sua.'),
  'hi.2': L('bia', 'If the telephone rings, answer it. If a room is dark and you want to see, touch it and the camera lights up.', 'Se o telefone tocar, atenda. Se um cômodo estiver escuro e você quiser ver, toque nele que a câmera acende.'),

  // a voice in the basement
  'voice.1': L('phone', 'Hi, it is me, Bia. I am in the basement and the door is stuck. Open it from there?', 'Oi, sou eu, a Bia. Estou no porão e a porta travou. Abre para mim daí?'),
  'voice.open': L('you', 'Opening the basement.', 'Estou abrindo o porão.'),
  'voice.ask': L('you', 'Bia, what did you have for dinner?', 'Bia, o que você jantou?'),
  'voice.no': L('you', 'I will not open it.', 'Não vou abrir.'),
  'voice.2': L('phone', 'I had… dinner. Food. With the mouth. Can you open it now?', 'Jantei… janta. Comida. Com a boca. Agora você abre?'),
  'voice.3': L('phone', 'All right. Good night, then. I will try the other extension.', 'Tudo bem. Boa noite, então. Vou tentar o outro ramal.'),
  'voice.4': L('phone', 'Thank you. You are very kind. Everybody up there is so kind.', 'Obrigada. Você é muito gentil. Todo mundo aí em cima é tão gentil.'),
  'voice.5': L('bia', 'Did you call me? I heard you calling from the corridor. I have been here with my soup the whole time.', 'Você me chamou? Ouvi você me chamando no corredor. Eu estou aqui com a minha sopa o tempo todo.'),
  'voice.6': L('bia', 'My extension rang. It was your voice asking for the basement key. I asked what you had for dinner.', 'Tocou o meu ramal. Era a sua voz pedindo a chave do porão. Perguntei o que você tinha jantado.'),
  'voice.7': L('phone', 'Good evening. This is the front desk. There are five of us in here.', 'Boa noite. Aqui é da portaria. Aqui dentro somos cinco.'),
  'voice.end': L('bia', 'I am off. If I call you later, ask me about the soup.', 'Fui. Se eu ligar para você mais tarde, pergunte da sopa.'),
  'voice.endb': L('bia', 'I am off. I said good night to somebody in the corridor, and it answered with my voice.', 'Fui. Dei boa noite para alguém no corredor, e responderam com a minha voz.'),

  // the lamp in front of SCP-173
  'lamp.1': L('nilo', 'Front desk? The lamp in the corridor is flickering, right by SCP-173’s door. Do I change it now or leave it for the morning?', 'Portaria? A lâmpada do corredor está piscando, bem na porta do SCP-173. Troco agora ou deixo para a manhã?'),
  'lamp.now': L('you', 'Change it now. Bia will keep watch with you.', 'Troque agora. A Bia fica de olho com você.'),
  'lamp.later': L('you', 'Leave it. The morning shift has a ladder.', 'Deixe. O turno da manhã tem escada.'),
  'lamp.2': L('bia', 'I am looking. I am looking. Hurry up, Nilo, my eyes are stinging.', 'Estou olhando. Estou olhando. Anda, Nilo, que o olho está ardendo.'),
  'lamp.3': L('nilo', 'Done. New lamp. It did not scrape once.', 'Pronto. Lâmpada nova. Não raspou nem uma vez.'),
  'lamp.4': L('nilo', 'Good. I never liked ladders at this hour.', 'Melhor. Nunca gostei de escada a esta hora.'),
  'lamp.5': L('bia', 'The power dropped! Only the corridor is lit. Bless that new lamp.', 'Caiu a energia! Só o corredor está aceso. Abençoada lâmpada nova.'),
  'lamp.6': L('bia', 'The lamp died and the door is open! I am looking at it, but I cannot do this alone. Look at your screen!', 'A lâmpada morreu e a porta abriu! Estou olhando para ele, mas sozinha eu não dou conta. Olhe na sua tela!'),
  'lamp.7': L('nilo', 'Door shut. I will bring the ladder myself tomorrow.', 'Porta fechada. Amanhã eu mesmo trago a escada.'),
  'lamp.end': L('nilo', 'I am off. One lamp changed, nobody hurt. That is a good night.', 'Fui. Uma lâmpada trocada e ninguém machucado. Para mim, foi uma noite boa.'),
  'lamp.endb': L('nilo', 'I am off. I dreamed about that lamp, and I did not even sleep.', 'Fui. Sonhei com aquela lâmpada, e olha que eu nem dormi.'),

  // SCP-999 and Dr. Ines
  'hug.1': L('teo', 'Front desk, SCP-999 will not stop looking towards the laboratory. Dr. Ines has not slept for two nights. Can I take it to her?', 'Portaria, o SCP-999 não para de olhar para o lado do laboratório. A Dra. Inês não dorme há duas noites. Posso levar ele lá?'),
  'hug.yes': L('you', 'It does not leave the pen at night. Tell Dr. Ines to go to it.', 'De noite ele não sai do cercado. Diga para a Dra. Inês ir até ele.'),
  'hug.no': L('you', 'Take it. By the hand, and no sweets on the way.', 'Leve. De mão dada, e nada de doce no caminho.'),
  'hug.2': L('ines', 'What is this? No, I have work to… oh. Oh, that tickles. Stop. Do not stop.', 'O que é isso? Não, eu tenho que trab… ai. Ai, que cócega. Para. Não para.'),
  'hug.3': L('teo', 'It fell asleep in the middle of the corridor. It weighs 54 kilos, and there is nothing to hold on to.', 'Ele dormiu no meio do corredor. São 54 quilos, e não tem onde segurar.'),
  'hug.4': L('teo', 'She is asleep. It turned into a pillow. I put a blanket over both of them.', 'Ela dormiu. Ele virou um travesseiro. Pus uma manta em cima dos dois.'),
  'hug.5': L('ines', 'I finished the report. I have just read it. From page three on, it is about cheese.', 'Terminei o relatório. Acabei de ler. Da página três em diante, é sobre queijo.'),
  'hug.end': L('ines', 'I slept. I had forgotten what it was like. The report can wait, and I smell of oranges.', 'Eu dormi. Tinha esquecido como era. O relatório pode esperar, e eu estou com cheiro de laranja.'),
  'hug.endb': L('ines', 'I am going home to sleep. First I will stop by the pen of SCP-999. I am the one who should have gone there.', 'Vou para casa dormir. Antes, passo no cercado do SCP-999. Era eu que devia ter ido lá.'),

  // a parcel for the front desk
  'box.1': L('teo', 'A parcel came for the front desk. No sender. It is warm. Do you want me to open it?', 'Chegou um pacote para a portaria. Sem remetente. Está morno. Quer que eu abra?'),
  'box.yes': L('you', 'Open it in the canteen, near the sink.', 'Abra no refeitório, perto da pia.'),
  'box.no': L('you', 'Do not open it. Take it to Dr. Ines.', 'Não abra. Leve para a Dra. Inês.'),
  'box.2': L('teo', 'I am a toaster! I am silver, I have two slots, and I… wait. Why are you laughing?', 'Eu sou uma torradeira! Sou prateada, tenho dois buracos e… peraí. Por que você está rindo?'),
  'box.3': L('ines', 'Leave it shut. By the label, I am SCP-426. Nobody can talk about me except as… there. I have started.', 'Deixe fechado. Pela etiqueta, eu sou o SCP-426. Ninguém consegue falar de mim sem dizer… pronto. Já comecei.'),
  'box.4': L('bia', 'I went to get coffee. I brown both sides evenly. Did you know that? I am very proud of it.', 'Fui buscar um café. Eu doro os dois lados por igual. Você sabia? Tenho muito orgulho disso.'),
  'box.5': L('nilo', 'There is a box in the laboratory with a sign: “I am a toaster, do not open me”. Who writes these things?', 'Tem uma caixa no laboratório com uma placa: “eu sou uma torradeira, não me abra”. Quem escreve essas coisas?'),
  'box.end': L('teo', 'I am off. The box is sealed and I talk like a person. My mother will be pleased.', 'Fui. A caixa está lacrada e eu falo como gente. Minha mãe vai gostar.'),
  'box.endb': L('teo', 'I am off. Dr. Ines says I only have to change the subject. But I toast so well.', 'Fui. A Dra. Inês disse que é só eu mudar de assunto. Mas eu torro tão bem.'),

  // a door with no sign
  'door.1': L('nilo', 'Front desk, I found a door with no sign. It must be the broom cupboard. The key turns the wrong way. Shall I open it?', 'Portaria, achei uma porta sem placa. Deve ser o armário de vassouras. A chave gira ao contrário. Abro?'),
  'door.no': L('you', 'Do not open it. That door is not on my floor plan.', 'Não abra. Essa porta não está na minha planta.'),
  'door.yes': L('you', 'Open it and tell me what is there.', 'Abra e me diga o que tem.'),
  'door.2': L('nilo', 'Not on the plan? Then I will put a sign on it. “Not a cupboard.”', 'Não está na planta? Então vou pôr uma placa. “Não é armário.”'),
  'door.3': L('nilo', 'It is a staircase. I am going down a little. Thirteen steps, a landing. Thirteen, a landing…', 'É uma escada. Vou descer um pouco. Treze degraus, um patamar. Treze, um patamar…'),
  'door.4': L('teo', 'Front desk, somebody is knocking on the door with the sign. From the inside. I will read the sign to them.', 'Portaria, estão batendo na porta da placa. Pelo lado de dentro. Vou ler a placa para eles.'),
  'door.5': L('nilo', 'I am back. I heard crying, very far down, and I turned round. I ran all the way up, and it never got any further away.', 'Voltei. Ouvi um choro, muito lá embaixo, e dei meia-volta. Subi correndo, e ele não ficou mais longe.'),
  'door.6': L('nilo', 'Can I stay here with you until it gets light?', 'Posso ficar aqui com você até clarear?'),
  'door.end': L('nilo', 'I am off. The sign held. The brooms are in the canteen, if anybody asks.', 'Fui. A placa aguentou. As vassouras ficam no refeitório, se alguém perguntar.'),
  'door.endb': L('nilo', 'Thank you for the company. I am taking the lift from now on.', 'Obrigado pela companhia. De hoje em diante eu vou de elevador.'),

  // when somebody has to decide without you
  'wait.bia': L('bia', 'Hello? All right, I will decide, then.', 'Alô? Está bem, então eu decido.'),
  'wait.nilo': L('nilo', 'No answer? Then I will do what I think best.', 'Ninguém responde? Então vou fazer o que eu acho melhor.'),
  'wait.teo': L('teo', 'Are you there? I will… I will use my own judgement.', 'Você está aí? Eu vou… eu vou usar o bom senso.'),
  'wait.phone': L('phone', 'Hello? You are breathing. I can hear you breathing.', 'Alô? Você está respirando. Dá para ouvir.'),

  // small talk
  'talk.bia1': L('bia', 'It is lentil soup again. I think the cook has a contract with lentils.', 'Sopa de lentilha de novo. Acho que a cozinha tem contrato com a lentilha.'),
  'talk.bia2': L('bia', 'Eleven years here, and I still count the doors when I go past.', 'Onze anos aqui, e ainda conto as portas quando passo.'),
  'talk.nilo1': L('nilo', 'The generator is snoring in tune today.', 'O gerador hoje está roncando afinado.'),
  'talk.nilo2': L('nilo', 'I oiled every hinge. Now, if something creaks, it is not me.', 'Passei óleo em todas as dobradiças. Agora, se ranger, não sou eu.'),
  'talk.ines1': L('ines', 'Two more pages and I stop. I said that at midnight. And yesterday.', 'Mais duas páginas e eu paro. Falei isso à meia-noite. E ontem.'),
  'talk.ines2': L('ines', 'Whoever invented the form with nine copies has never met a printer.', 'Quem inventou o formulário de nove vias nunca conheceu uma impressora.'),
  'talk.teo1': L('teo', 'First week. They gave me a badge, a torch and a paper that says “do not run”.', 'Primeira semana. Me deram um crachá, uma lanterna e um papel que diz “não corra”.'),
  'talk.teo2': L('teo', 'SCP-999 learned to wave. Or I learned to wave from it.', 'O SCP-999 aprendeu a dar tchau. Ou eu aprendi com ele.'),

  // dawn, for whoever had an ordinary night
  'bye.bia': L('bia', 'I am off. Four in, four out. I love that sum.', 'Fui. Entraram quatro, saíram quatro. Adoro essa conta.'),
  'bye.nilo': L('nilo', 'I am off. Nothing broke that I can see.', 'Fui. Que eu tenha visto, nada quebrou.'),
  'bye.ines': L('ines', 'Is it morning already? I am going to look at the sun for one minute.', 'Já amanheceu? Vou olhar o sol um minuto.'),
  'bye.teo': L('teo', 'I did not run once! See you tonight.', 'Não corri nenhuma vez! Até a noite.'),
} satisfies Record<string, [Who, Text]>
export type Key = keyof typeof LINES

const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** One line of the report for each thing that happened, by thread: [you were careful, you were not]. */
export const REPORT: Record<string, [Text, Text]> = {
  voice: [tr('Somebody rang from the basement with Bia’s voice. I did not open.', 'Ligaram do porão com a voz da Bia. Eu não abri.'), tr('I opened the basement for Bia. Bia was in the canteen.', 'Abri o porão para a Bia. A Bia estava no refeitório.')],
  lamp: [tr('We changed the lamp in front of SCP-173 before it went out.', 'Trocamos a lâmpada da frente do SCP-173 antes de ela queimar.'), tr('The lamp in front of SCP-173 went out. Bia and I took turns blinking.', 'A lâmpada da frente do SCP-173 queimou. Bia e eu piscamos em turnos.')],
  hug: [tr('Dr. Ines went to the pen of SCP-999 and slept there.', 'A Dra. Inês foi até o cercado do SCP-999 e dormiu lá.'), tr('SCP-999 left its pen at night, which is not allowed, and fell asleep in the corridor. Dr. Ines wrote eleven pages about cheese.', 'O SCP-999 saiu do cercado de noite, o que não pode, e dormiu no corredor. A Dra. Inês escreveu onze páginas sobre queijo.')],
  box: [tr('A parcel came. It is sealed, in the laboratory, with a sign.', 'Chegou um pacote. Está lacrado, no laboratório, com uma placa.'), tr('A parcel came. I have two slots and I am in the canteen.', 'Chegou um pacote. Eu tenho dois buracos e estou no refeitório.')],
  door: [tr('Nilo put a sign on the door of SCP-087. There was knocking. It has stopped.', 'O Nilo pôs uma placa na porta do SCP-087. Bateram nela. Já pararam.'), tr('Nilo went down a staircase and came back up. He says the crying stayed just as close all the way.', 'O Nilo desceu uma escada e voltou. Ele diz que, na subida inteira, o choro continuou à mesma distância.')],
}
/** The same thread, when nobody at the front desk said a word. */
export const ALONE: Partial<Record<string, Text>> = {
  voice: tr('Somebody rang from the basement with Bia’s voice. I said nothing, and the door opened all the same.', 'Ligaram do porão com a voz da Bia. Eu não disse nada, e a porta abriu assim mesmo.'),
}
/** The note you leave: one of these goes at the bottom, and it is on the desk when you come back. */
export const NOTES: Text[] = [
  tr('There is coffee in the flask. It is strong.', 'Tem café na garrafa. Está forte.'),
  tr('If the telephone rings and it is me, ask what I had for dinner.', 'Se o telefone tocar e for eu, pergunte o que eu jantei.'),
  tr('Look after the four of them. They look after everything else.', 'Cuide dos quatro. Eles cuidam do resto.'),
]
