// Everything that is written or said in the chapter of SCP-2952. In the file the travellers speak and write only Welsh:
// their lines here are translations, and the little sheet by the plate stays as it came.
import type { Lang } from '../../i18n'
export type Text = Record<Lang, string>
const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** N Nando, V the voice of the train, G the lady who knits, P the one with the pie, F paper of ours. */
export type Who = 'N' | 'V' | 'G' | 'P' | 'F'
export const NAME: Record<Who, Text> = {
  N: x('Nando', 'Nando'), V: x('Voice of the train, in Welsh', 'Voz do trem, em galês'), G: x('Lady with the knitting, in Welsh', 'Senhora do tricô, em galês'),
  P: x('Passenger with a pie, in Welsh', 'Passageiro da torta, em galês'), F: x('Form 12, dog sector', 'Formulário 12, setor do cachorro'),
}
/** What he writes on cardboard. A bar is a new line. */
export const SIGN = {
  how: x('CALL HIM! / HAND ON THE FLOOR, PULL IT TOWARDS YOU', 'CHAMA! / BOTA A MÃO NO CHÃO E PUXA PRA VOCÊ'),
  hi: x('HI! I’M NANDO. / THAT FACE WAS MY JOB FOR 4 YEARS', 'OI! SOU O NANDO. / CUIDEI DESSA CARA POR 4 ANOS'),
  name: x('HE KNOWS HIS NAME. / I THINK. TRY AGAIN', 'ELE SABE O PRÓPRIO NOME. / EU ACHO. DE NOVO!'),
  look: x('WATCH THIS', 'OLHA SÓ'),
  both: x('I SCRATCH HERE, HE SHUTS HIS EYES THERE', 'EU COÇO AQUI, ELE FECHA O OLHO AÍ'),
  plate: x('PLATE GOES BESIDE HIM. / DON’T ASK WHY', 'O PRATINHO VAI DO LADO DELE. / NÃO ME PERGUNTA'),
  sleep: x('BEDTIME: / SLOW HAND, FROM THE EAR DOWN', 'PRA DORMIR: / MÃO DEVAGAR, DA ORELHA PRA BAIXO'),
  welsh: x('THAT’S WELSH. / NOBODY HERE READS IT', 'ISSO É GALÊS. / NINGUÉM AQUI LÊ'),
  box: x('TRY HIS THINGS. / ALL OF THEM', 'TENTA COM AS COISAS DELE. / TODAS'),
  same: x('SAME WITH ME. / ALWAYS THE SAME SPOT', 'COMIGO TAMBÉM. / SEMPRE NO MESMO LUGAR'),
  ball: x('HE GAVE IT BACK? / MINE HE ATE', 'ELE DEVOLVEU? / A MINHA ELE COMEU'),
  bacon: x('BACON? / HE EATS IT ASLEEP', 'TOUCINHO? / COME ATÉ DORMINDO'),
  slipper: x('MY SLIPPER!!! / LOST 2 YEARS AGO', 'MEU CHINELO!!! / SUMIU HÁ 2 ANOS'),
  sing: x('TRY SINGING', 'TENTA CANTAR'),
  draw: x('WASN’T ME. / I DRAW WORSE', 'NÃO FUI EU. / EU DESENHO PIOR'),
  boss: x('THE DIRECTOR? / IT’S COMPLICATED', 'O DIRETOR? / É COMPLICADO'),
  early: x('LEAVING EARLY TODAY', 'HOJE EU SAIO MAIS CEDO'),
  front: x('GONE BACK TO THE FRONT', 'VOLTEI PRA PONTA DA FRENTE'),
} satisfies Record<string, Text>
export type SignKey = keyof typeof SIGN

export const SAY = {
  f1: { w: 'F', t: x('First day. Get the animal to take one step past the yellow tape. One is enough.', 'Primeiro dia. Faça o animal dar um passo além da faixa amarela. Um basta.') },
  n1: { w: 'N', t: x('Hey, boy.', 'Oi, garoto.') },
  n2: { w: 'N', t: x('Two years without seeing that face. Come here.', 'Dois anos sem ver essa cara. Vem cá.') },
  n3: { w: 'N', t: x('Come on, Grady. It’s me.', 'Vem, Grady. Sou eu.') },
  n4: { w: 'N', t: x('It’s all right. You don’t have to.', 'Tudo bem. Não precisa.') },
  n5: { w: 'N', t: x('Did you hear that?', 'Você ouviu isso?') },
  v1: { w: 'V', t: x('Three Portlands. End of the line for travellers from the east.', 'Três Portlands. Fim da linha para quem vem do leste.') },
  v2: { w: 'V', t: x('Mind the gap between the dog and the platform.', 'Cuidado com o vão entre o cachorro e a plataforma.') },
  p1: { w: 'P', t: x('It was a blackberry pie. I don’t wish to discuss it.', 'A torta era de amora. Não quero falar sobre isso.') },
  v3: { w: 'V', t: x('Doors closing. Passengers thank you for not moving the dog.', 'Portas fechando. Os passageiros agradecem a quem não mexe no cachorro.') },
  n6: { w: 'N', t: x('Four years looking after him here. Every week I wrote “stubborn” on that form.', 'Quatro anos cuidando dele aqui. Toda semana eu escrevia “teimoso” naquele formulário.') },
  n7: { w: 'N', t: x('He couldn’t come out. He was full of people.', 'Ele não podia sair. Estava cheio de gente.') },
  v4: { w: 'V', t: x('Attention. Unplanned stop near New Delhi. There are two stones in the dog.', 'Atenção. Parada fora do horário perto de Nova Délhi. Há duas pedras no cachorro.') },
  n8: { w: 'N', t: x('Kidney stones. He’s hurting.', 'Pedra no rim. Ele está com dor.') },
  n9: { w: 'N', t: x('Slow hand. Like at bedtime.', 'Mão devagar. Igual na hora de dormir.') },
  g1: { w: 'G', t: x('He runs late, but he’s so soft.', 'Atrasa, mas é tão macio.') },
  g2: { w: 'G', t: x('They banned mice from the train. Mice! And nobody bans stones.', 'Proibiram camundongo no trem. Camundongo! E pedra, ninguém proíbe.') },
  g3: { w: 'G', t: x('There. He’s breathing better.', 'Pronto. Está respirando melhor.') },
  v5: { w: 'V', t: x('The line will close for one week while the dog is treated. All change, please.', 'A linha vai fechar por uma semana, para o cachorro se tratar. Pedimos que todos desçam.') },
  g4: { w: 'G', t: x('Get well, my dear.', 'Melhoras, meu bem.') },
  v6: { w: 'V', t: x('There is an umbrella on the back seat.', 'Tem um guarda-chuva no último banco.') },
  v7: { w: 'V', t: x('Good night, Grady.', 'Boa noite, Grady.') },
  n10: { w: 'N', t: x('That was the last one. There’s nobody left inside.', 'Era o último. Não tem mais ninguém lá dentro.') },
  n11: { w: 'N', t: x('No need to call him for me. He knows I’m here. But if you want to…', 'Por mim, não chama, não. Ele já sabe que eu estou aqui. Agora, se você quiser…') },
  n12: { w: 'N', t: x('That tape was never glued down properly, you know.', 'Essa faixa nunca colou direito, sabia?') },
  n13: { w: 'N', t: x('Hi. Hi. Hi.', 'Oi. Oi. Oi.') },
  n14: { w: 'N', t: x('There. Everybody’s past the tape.', 'Pronto. Todo mundo passou da faixa.') },
  g5: { w: 'G', t: x('Oh, so you can see us now. Good morning.', 'Ah, agora vocês enxergam a gente. Bom dia.') },
} satisfies Record<string, { w: Who; t: Text }>
export type SayKey = keyof typeof SAY

export const CAP = {
  whine: x('Grady whines', 'Grady geme'), nails: x('claws on concrete', 'unhas no concreto'), thump: x('a tail hits the camera', 'um rabo bate na câmera'), jolt: x('something small falls, inside him', 'uma coisa pequena cai, dentro dele'),
  wings: x('wings', 'asas'), gate: x('the garage door goes up', 'o portão da garagem sobe'), bell: x('a tiny bell', 'um sininho'), sigh: x('Grady lets his breath go', 'Grady solta o ar'), groan: x('Grady moans low', 'Grady geme baixo'), snore: x('Grady snores', 'Grady ronca'), train: x('a train, very small and very far', 'um trem, bem pequeno e bem longe'),
}
export const UI = {
  title: x('Here, boy', 'Aqui, garoto'),
  pic: x('A garage. The front half of a corgi comes out of a round hole in the back wall. A yellow tape crosses the floor.', 'Uma garagem. A metade da frente de um corgi sai de um buraco redondo na parede dos fundos. Uma faixa amarela atravessa o chão.'),
  call: x('Call Grady: drag down, or hold the down arrow', 'Chamar o Grady: arraste para baixo ou segure a seta para baixo'),
  pet: x('Stroke Grady: drag slowly, or hold the down arrow', 'Fazer carinho no Grady: arraste devagar ou segure a seta para baixo'),
  comb: x('Draw his hair aside: drag down, or hold the down arrow', 'Afastar o pelo: arraste para baixo ou segure a seta para baixo'),
  tv: x('Television: what Nando wrote', 'Televisão: o que o Nando escreveu'), boss: x('Box of earth with a badge', 'Caixa de terra com um crachá'),
  plate: x('Plate of honey and nuts: put it beside Grady', 'Pratinho de mel e nozes: pôr ao lado do Grady'), sheet: x('Read the little sheet by the plate', 'Ler o papelzinho do prato'),
  ball: x('Ball', 'Bolinha'), bacon: x('Bacon', 'Toucinho'), slipper: x('Slipper', 'Chinelo'), offer: x('{x}: put it on the floor', '{x}: pôr no chão'),
  paper: x('Open the paper the bird left', 'Abrir o papel que o passarinho deixou'), glow: x('Look at the light under his hair', 'Olhar a luz debaixo do pelo'), tape: x('Yellow tape: drag up, or press Enter', 'Faixa amarela: arraste para cima ou aperte Enter'),
  leave: x('Fold it', 'Dobrar'), next: x('Go on', 'Seguir'), back: x('Back to the garage', 'Voltar para a garagem'),
  five: x('5 m', '5 m'),
  later: x('The afternoon goes by. It is 17:35.', 'A tarde passa. São 17:35.'),
  day2: x('End of the second day. The animal:', 'Fim do segundo dia. O animal:'), stub: x('is stubborn', 'é teimoso'), again: x('I’ll try again tomorrow', 'amanhã eu tento de novo'),
  stubSub: x('close the case and go home', 'encerra o caso e vai embora'), againSub: x('leave it blank', 'deixa em branco'),
}
/** The two sides of the sheet, as they came. The first line is what Welsh stations say when a train is late. */
export const SHEET = { front: ['Mae’n ddrwg gennym am yr oedi.', '21 Rhagfyr, 10:35'], back: ['Peidiwch â symud y ci.'] }

export const END = {
  head: x('Form 12, dog sector', 'Formulário 12, setor do cachorro'),
  ask: x('One step past the tape', 'Um passo além da faixa'),
  step: { a: x('He came.', 'Veio.'), p: x('He walked a metre and a half. Thirty thousand kilometres stayed where they were. The next Wednesday he went back to his place by himself, four minutes before the first train.', 'Andou um metro e meio. Os outros trinta mil quilômetros ficaram onde estavam. Na quarta-feira seguinte voltou sozinho para o lugar, quatro minutos antes do primeiro trem.') },
  tape: { a: x('The tape came.', 'Quem andou foi a faixa.'), p: x('He is still where he was found, five metres and not an inch more. Nando slept on the garage floor. Over “stubborn” somebody wrote: on duty.', 'Ele continua onde foi achado, cinco metros e nem um palmo a mais. Nando dormiu no chão da garagem. Em cima de “teimoso” alguém escreveu: em serviço.') },
  sheet: x('The translation of the little sheet arrived today: “Please don’t move the dog.”', 'Chegou hoje a tradução do papelzinho do prato: “Por favor, não mexam no cachorro.”'),
  boss: x('This morning the box of earth had a crumpled suit in it. The director would rather nobody asked.', 'Hoje cedo havia um terno amassado na caixa de terra. O diretor pede que ninguém pergunte.'),
  ticket: x('Courtesy pass, for life', 'Passagem de cortesia, vitalícia'),
  jan: x('Come back in January', 'Voltar em janeiro'), first: x('Go back to the first day', 'Voltar ao primeiro dia'), other: x('Sit by the tape again', 'Sentar outra vez perto da faixa'),
}
export const MOLE = {
  a: x('You closed the case without answering the note. You woke to a lovely smell of earth.', 'Você encerrou o caso sem responder ao bilhete. Acordou com um cheiro muito bom de terra.'),
  dig: x('The hands are excellent for digging.', 'As mãos são ótimas para cavar.'),
  note: x('Somebody left you a drawing.', 'Deixaram um desenho para você.'),
  sorry: x('Leave honey and say sorry', 'Deixar mel e pedir desculpa'),
  after: x('The next day you had thumbs. The form was blank again.', 'No outro dia você tinha polegares. O formulário estava em branco outra vez.'),
  label: x('Earth, all around. Drag to dig, or hold the down arrow.', 'Terra por todos os lados. Arraste para cavar ou segure a seta para baixo.'),
}
