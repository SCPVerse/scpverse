// SCP-504: the tapes, what each splice does to a tomato, and what is said in the booth. Every joke here is ours.
// A pun does not survive translation, so the two languages have different tapes and a table each, judged by hand.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

/** What the tomato does. fly: with a speed in km/h. no: nobody was trying to be funny. lost: it cannot decide. */
export type Kind = 'fly' | 'no' | 'twitch' | 'lost' | 'good' | 'best'
type Cell = [Kind, string, number?]
export interface Tapes { a: string[]; b: string[]; /** order in which the pieces turn up */ first: [number[], number[]]; cell: Cell[][] }

export const TAPES: Record<Lang, Tapes> = {
  'pt-BR': {
    a: [
      'Por que o padeiro pediu demissão?',
      'Por que o ímã de geladeira terminou o namoro?',
      'Por que o fantasma foi demitido?',
      'Por que o tomate não quis sair da lata?',
      'Por que o caranguejo, que morava com a mãe, dois irmãos e um primo de Santos, e que nunca na vida tinha pegado um ônibus, resolveu numa terça-feira atravessar a cidade, debaixo de chuva, para comprar um sofá?',
      'Por que o gato derrubou o copo da mesa?',
    ],
    b: ['Porque tinha outros sonhos.', 'Porque a relação esfriou.', 'Porque quase nunca aparecia.', 'Porque estava pelado.', 'Porque cansou de deixar tudo de lado.', 'Porque o copo estava na mesa.'],
    first: [[0, 1, 2, 5, 4, 3], [0, 1, 3, 5, 4, 2]],
    cell: [
      [
        ['fly', 'Sonho. De padaria. Ele passou a noite pensando nessa.', 238],
        ['fly', 'Forno, padeiro, esfriou. Eu entendi. O tomate também.', 174],
        ['no', 'O RH chama isso de justa causa.'],
        ['lost', 'No horário de trabalho? O tomate ficou com a mesma dúvida.'],
        ['no', 'Você andou lendo a minha carta de demissão?'],
        ['twitch', 'Tremeu. Tem gente que pede demissão por menos.'],
      ],
      [
        ['no', 'Foi exatamente o que me disseram em março.'],
        ['fly', 'Geladeira. Esfriou. Meu Deus.', 264],
        ['no', 'Esse eu já namorei.'],
        ['lost', 'Estou tentando imaginar um ímã vestido. Ele também.'],
        ['twitch', 'Quase foi. Acho que ficou com pena do ímã.'],
        ['good', 'Já terminaram comigo por causa de uma toalha molhada!'],
      ],
      [
        ['lost', 'Fantasma sonha? Ele foi e voltou com essa pergunta.'],
        ['fly', 'Fantasma, frio, esfriou. Entendi, infelizmente.', 181],
        ['twitch', 'Essa passou raspando. Ele ainda está pensando.'],
        ['good', 'O lençol! Ele foi trabalhar sem o lençol!'],
        ['lost', 'Quem cansou, o fantasma ou o chefe dele? O tomate foi perguntar.'],
        ['good', 'É o jogo do copo! O serviço dele era mexer o copo!'],
      ],
      [
        ['fly', 'Falou de tomate na frente do tomate. Ele levou para o lado pessoal.', 189],
        ['fly', 'É a família dele dentro dessa lata. Mais respeito.', 176],
        ['lost', 'Dentro da lata ninguém aparece mesmo. Ele achou que fazia sentido, depois desistiu.'],
        ['fly', 'Tomate pelado. Com ele ouvindo!', 312],
        ['lost', 'Lata redonda não tem lado. Acho que foi aí que ele travou.'],
        ['lost', 'Que copo? Que mesa? Ele voltou para conferir.'],
      ],
      [
        ['fly', 'A cidade inteira, na chuva, para chegar em sonho.', 341],
        ['fly', 'Eu envelheci ouvindo essa.', 352],
        ['fly', 'Quem não aparecia era o fim da piada.', 336],
        ['fly', 'No ônibus! Eu ri. Ele não.', 298],
        ['fly', 'De lado. O caranguejo. Tudo isso para o caranguejo andar de lado.', 618],
        ['fly', 'Era um sofá. De onde saiu esse copo?', 407],
      ],
      [
        ['twitch', 'Deu uma tremida. O gato tinha planos, e ele respeita.'],
        ['fly', 'Café frio, relação fria. Foi devagar, mas foi.', 164],
        ['lost', 'Quem não aparecia, o gato ou o copo? Ele saiu para procurar.'],
        ['twitch', 'Gato está sempre pelado. Ele quase riu.'],
        ['good', 'Cansou! Eu moro com esse gato!'],
        ['best', 'Porque estava na mesa! É isso! O gato inteiro é isso!'],
      ],
    ],
  },
  en: {
    a: [
      'Why did the pier break up with the lighthouse?',
      'Why did the tomato stop coming to work?',
      'Why did the ghost lose its job?',
      'Why did the revolving door go to therapy?',
      'Why did the snail, who lived with its mother, two brothers and a cousin from Cleveland, and who had never once in its life taken a bus, decide one Tuesday to cross the whole city, in the rain, to buy a sofa?',
      'Why did the cat push the glass off the table?',
    ],
    b: ['Because it was seeing other ships.', 'Because it got canned.', 'Because its sheet was in the wash.', 'Because it kept going round and round and never got anywhere.', 'Because it was finally coming out of its shell.', 'Because the glass was on the table.'],
    first: [[0, 1, 2, 5, 4, 3], [0, 1, 2, 5, 4, 3]],
    cell: [
      [
        ['fly', 'Seeing other ships. He told me that one in the lift this morning.', 287],
        ['lost', 'Who got canned, the pier or the lighthouse? It went to ask.'],
        ['twitch', 'It shivered. People have left for less.'],
        ['twitch', 'Well, a lighthouse does go round. That was nearly something.'],
        ['no', 'Then I am happy for the lighthouse. Really.'],
        ['good', 'Somebody left me over a wet towel once!'],
      ],
      [
        ['lost', 'What ships? It works in salads.'],
        ['fly', 'Canned. In front of a tomato. That man has no manners.', 312],
        ['lost', 'A tomato with a sheet. It turned back to check.'],
        ['no', 'Have you been reading my résumé?'],
        ['fly', 'Tomatoes do not have a shell. It would like that on record.', 171],
        ['twitch', 'It twitched. I have called in sick with worse.'],
      ],
      [
        ['fly', 'Ghost ships. I got it. So did the tomato, unfortunately.', 203],
        ['no', 'It lost its job because it lost its job. That is just a fact.'],
        ['good', 'The sheet! It turned up to work naked!'],
        ['no', 'I have had that same meeting with my boss.'],
        ['twitch', 'Oh, that one is a little sad. Even the tomato thought so.'],
        ['good', 'Moving the glass was the whole job!'],
      ],
      [
        ['lost', 'A door, seeing ships. It went, it thought about it, it came back.'],
        ['no', 'Fair enough. I went to therapy for that too.'],
        ['lost', 'Does a door have a sheet? It was not sure either.'],
        ['fly', 'Round and round. The door. Yes. We got there.', 196],
        ['no', 'Good for the door. Honestly. Good for the door.'],
        ['lost', 'What glass? What table? It went back to look.'],
      ],
      [
        ['fly', 'A whole city in the rain, and we end up at the harbour.', 361],
        ['fly', 'I got older during that one.', 338],
        ['fly', 'So it slept on the sofa! I laughed. The tomato did not.', 297],
        ['fly', 'Never got anywhere. No, it did not.', 372],
        ['fly', 'Its shell. The snail. All of that for a snail and its shell.', 634],
        ['fly', 'It was a sofa. Where did the glass come from?', 411],
      ],
      [
        ['lost', 'The cat was watching the harbour? It is confused. So am I.'],
        ['good', 'Fired at nine, glass on the floor by five past!'],
        ['lost', 'It stopped halfway to work out the laundry.'],
        ['fly', 'I think that was about the glass rolling. It took its time, but it went.', 166],
        ['good', 'Good for the cat! I live with that cat!'],
        ['best', 'Because it was there! That is it! That is the whole cat!'],
      ],
    ],
  },
}

/** Everything else that is said. Keys are the voice keys, after "504." */
export const SAY = {
  hello: x('Everything you see is behind glass, and the glass is thick. Pick a tomato. Once it is off the vine, it can take a joke badly.', 'Está tudo do outro lado do vidro, e o vidro é grosso. Puxe um tomate. Depois que sai do pé, ele não perdoa piada ruim.'),
  edit: x('Now the tape. Choose a beginning and an end, and splice them.', 'Agora a fita. Escolha um começo e um fim, e emende.'),
  gap: x('Try leaving some silence before the end. It makes a bad one worse.', 'Experimente deixar um silêncio antes do fim. Piada ruim piora.'),
  tape: x('More tape came in. He has been writing.', 'Chegou mais fita. Ele andou escrevendo.'),
  pick: x('Pull one of the red ones. The vine keeps them calm.', 'Puxe um dos vermelhos. No pé eles são calmos.'),
  green: x('That one is still green. It did not get any of it.', 'Esse ainda está verde. Não entendeu nada.'),
  late: x('That was a good one. The pause killed it.', 'Essa era boa. A pausa matou.'),
  pause: x('With a pause like that, even the tomato knew it was meant to be a joke.', 'Com essa pausa toda, até o tomate percebeu que era para ser piada.'),
  heard: x('It had already heard that one.', 'Essa ele já tinha ouvido.'),
  four: x('Four pieces, one opinion.', 'Quatro pedaços, uma opinião só.'),
  boom: x('That was the sound barrier. Over a snail.', 'Isso foi a barreira do som. Por causa de um caranguejo.'),
  broke: x('There goes the recorder. There is another one in the cupboard.', 'Lá se foi o gravador. Tem outro no armário.'),
  burst: x('It burst. It actually burst out laughing.', 'Estourou. Ele estourou de rir.'),
  vine: x('See? Still on the vine, they put up with anything.', 'Viu? Enquanto estão no pé, eles aguentam qualquer coisa.'),
  duck: x('No, wait, the speaker is on the...', 'Não, espera, o alto-falante fica no...'),
  glass: x('It goes for wherever the sound comes from. I am taping over that button.', 'Ele vai para onde sai o som. Vou passar uma fita nesse botão.'),
  what: x('What box?', 'Que caixa?'),
  // the voice you hear when you open the intercom, the kitchen, and a man at lunch
  you: x('Hello, everyone! Is it all vine in there?', 'Alô, pessoal! Tudo maduro por aí?'),
  cook: x('Kitchen here. Thank you for the box of tomatoes you left on the counter. It all went into the salad.', 'Aqui é da cozinha. Obrigada pela caixa de tomates que vocês deixaram no balcão. Já foi tudo para a salada.'),
  man: x('Have you heard the one about the duck who', 'Sabe aquela do pato que'),
} satisfies Record<string, Text>
export type Say = keyof typeof SAY
export const WHO: Partial<Record<Say, Text>> = {
  you: x('You, on the intercom', 'Você, no interfone'),
  cook: x('The kitchen, on the phone', 'A cozinha, no telefone'),
}

export const T = {
  name: x('Critical Tomatoes', 'Tomates Críticos'),
  room: x('A soundproof room behind thick glass: a tomato plant on the left, a marked stand in the middle, a tape recorder on the right.', 'Uma sala à prova de som atrás de um vidro grosso: um pé de tomate à esquerda, um suporte marcado no meio, um gravador à direita.'),
  vine: x('Tomatoes on the vine', 'Tomates no pé'),
  red: x('Ripe tomato', 'Tomate maduro'), raw: x('Green tomato', 'Tomate verde'),
  a: x('How it begins', 'Como começa'), b: x('How it ends', 'Como acaba'),
  prev: x('Previous piece of tape', 'Fita anterior'), next: x('Next piece of tape', 'Próxima fita'),
  gap: x('silence', 'silêncio'), none: x('none', 'nenhum'),
  go: x('Splice and play', 'Emendar e tocar'), cut: x('Cut it in four', 'Cortar em quatro'), com: x('Talk to the room', 'Falar com a sala'),
  // what happened, for whoever does not see it
  still: x('The tomato does not move.', 'O tomate não se mexe.'),
  shook: x('The tomato shivers and stays where it is.', 'O tomate treme e fica onde está.'),
  flew: x('The tomato hits the recorder at ', 'O tomate acerta o gravador a '),
  lost: x('The tomato goes, stops, comes back, goes again and drops onto the recorder.', 'O tomate vai, para, volta, vai de novo e cai em cima do gravador.'),
  burst: x('The tomato bursts where it stands.', 'O tomate estoura no lugar.'),
  glass: x('The tomato hits the other side of the glass, right on the intercom speaker.', 'O tomate acerta o outro lado do vidro, bem no alto-falante do interfone.'),
  end: x('What you did to that wall', 'O que você fez com essa parede'),
  ha: x('burst laughing', 'estourou de rir'), dunno: x('could not decide', 'não se decidiu'),
  cafe: x('In the cafeteria, he bent down at that very moment to pick up his napkin. The notice board is being replaced.', 'No refeitório, ele se abaixou bem na hora para pegar o guardanapo. O quadro de avisos vai ser trocado.'),
  again: x('Bring in another plant', 'Trazer outro pé'),
}
export const HERE = [
  x('Pull a tomato off the plant, splice the beginning of one joke to the end of another and play it. The worse the joke, the faster the tomato.', 'Puxe um tomate do pé, emende o começo de uma piada no fim de outra e toque. Quanto pior a piada, mais rápido o tomate.'),
  x('Tap or drag a tomato to pick it. Swipe the tapes, or use the arrows beside them, to change them. The white tape between the two is silence.', 'Toque ou arraste um tomate para puxar. Passe as fitas com o dedo, ou use as setas ao lado delas, para trocar. A fita branca entre as duas é silêncio.'),
  x('A joke the tomato likes leaves it in place, and you can use it again. There are six ripe ones.', 'Se o tomate gosta da piada, ele fica onde está e serve de novo. São seis maduros.'),
]
