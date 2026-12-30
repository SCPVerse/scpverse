// Part 5, the empty place: six people say what they saw, and then Dr. Scott, who was "we" in the title, tells the rest.
import { whale } from './r1730-art'
import { box, html, line, log, nm, say, x, type Bit } from './r1730-kit'

const asks = x('The interviewer', 'Quem entrevista')
const chief = x('Director Vesterland, from our side', 'Diretor Vesterland, do nosso lado')
const t = log
const num = (cut: string, up: string, w: ReturnType<typeof x>, a: ReturnType<typeof x>, b: ReturnType<typeof x>): Bit => (L) => `<div class="m-two"><span class="m-num" aria-hidden="true"><i><b class="is-cut">${cut}</b>${a[L]}</i><i><b>${up}</b>${b[L]}</i></span><p>${html(w, L)}</p></div>`
/** One of the two pairs: this world in part 1, the other one here. */
export const pair = (mine: boolean): Bit => {
  const [a, b] = [x('cancelled', 'cancelado'), x('built', 'construído')]
  return mine ? num('19', '13', x('In my world, the one they cancelled was Site-19.', 'No meu mundo, quem foi cancelado foi o Sítio-19.'), a, b)
    : num('13', '19', x('Here, Site-13 was planned for the snow near Nome, in Alaska. It was dropped in favour of Site-19, which was bigger, and never finished.', 'Aqui, o Sítio-13 foi planejado para a neve, perto de Nome, no Alasca. Desistiram dele em favor do Sítio-19, que era maior, e a obra nunca foi terminada.'), a, b)
}
const tag = (cls: string, ...b: Bit[]): Bit => box(`m-who ${cls}`, ...b)
export const five: Bit[] = [
  box('m-tags',
    tag('is-1', say(nm('Ross'), x('“It was the end of the line. They brought in whatever they found, studied it and destroyed it.”', '“Era o fim da linha. Traziam o que achavam, estudavam e destruíam.”'), x('“Some of the cells were as big as a stadium. I counted twenty, and there were more. One of the things in there looked at me the way I might look at an ant. It was like a god, and they kept them in boxes.”', '“Algumas celas eram do tamanho de um estádio. Contei vinte, e havia mais. Uma daquelas coisas olhou para mim como eu olharia para uma formiga. Era como um deus, e eles os guardavam em caixas.”'))),
    tag('is-2', say(nm('Ohalo'), x('“We were supposed to die in there. This isn’t real.”', '“Era para a gente ter morrido lá. Isto não é real.”')), line('m-aside', x('He says nothing else.', 'Não diz mais nada.'))),
    tag('is-3', say(nm('Irantu'), x('“During the escape I was terminated. The mission succeeded, and I am satisfied with the result. I would like to speak to Captain Hollis.”', '“Durante a fuga, fui eliminado. A missão deu certo, e estou satisfeito com o resultado. Gostaria de falar com a capitã Hollis.”')),
      say(asks, x('“Captain Hollis died in there.”', '“A capitã Hollis morreu lá dentro.”')), box('m-say is-blank', line('m-who-b', nm('Irantu')), line('m-calm', x('He says nothing for a while.', 'Ele fica calado por um tempo.'))),
      say(nm('Irantu'), x('“Regrettable. The captain held firm when we were almost certain to fail.”', '“Lamentável. A capitã se manteve firme quando era quase certo que íamos falhar.”'))),
    tag('is-4', say(nm('Houston'), x('“It never hurt. I can walk. But now and then something brushes against my legs, the part that isn’t there. Something furry. And sort of wet.”', '“Nunca doeu. Eu ando. Mas de vez em quando alguma coisa roça as minhas pernas, na parte que não existe. Uma coisa peluda. E meio molhada.”'))),
    tag('is-5', say(nm('Munru'), x('“The captain was separated from us. I don’t know when.”', '“A capitã se separou de nós. Não sei em que momento.”')),
      say(asks, x('“Your camera was working. We know you talked to her.”', '“A sua câmera estava funcionando. Sabemos que vocês conversaram.”')),
      say(nm('Munru'), x('“Damn. I am not good at this.”', '“Droga. Não sou bom nisso.”'), x('“She had more experience than I have. I trusted that she knew what she was doing.”', '“Ela tinha mais experiência do que eu. Confiei que sabia o que estava fazendo.”')),
      line('m-aside', x('They press him. He goes on defending her to the end.', 'Insistem. Ele a defende até o fim.'))),
    tag('is-6', line('m-aside', x('Onru had gone after Hollis. The two of them ended up in the silent room again.', 'Onru tinha ido atrás de Hollis. As duas foram parar outra vez na sala do silêncio.')),
      say(nm('Onru'), x('“It showed us visions. Worlds on fire. Then it showed Hollis something that I did not see.”', '“Aquilo nos mostrou visões. Mundos queimados. Depois mostrou a Hollis uma coisa que eu não vi.”'), x('“Behind it there was an ocean and a blue sky. Our sky. It turned towards the ocean and sank into it.”', '“Atrás daquilo havia um oceano e um céu azul. O nosso céu. Ele se virou para o oceano e afundou.”'), x('“Hollis ran to the machine. She said she knew how to turn it on, and that she had to bury what she had seen in the dark.”', '“Hollis correu até a máquina. Disse que sabia ligá-la e que precisava enterrar no escuro o que tinha visto.”')),
      say(asks, x('“Did she say anything else?”', '“Ela disse mais alguma coisa?”')),
      say(nm('Onru'), x('“No. She laughed. And wept.”', '“Não. Ela riu. E chorou.”')))),

  box('m-scott',
    say(chief, x('“You seem a little out of place, Dr. Scott.”', '“O senhor parece um pouco fora de lugar, Dr. Scott.”')),
    t(x('Only a little.', 'Só um pouco.'), x('My name is Mohammad Scott. You heard me on the radio. The model that was on this table is the Site-13 your world never built.', 'Meu nome é Mohammad Scott. Vocês me ouviram no rádio. A maquete que estava nesta mesa é o Sítio-13 que o mundo de vocês nunca construiu.')),
    pair(true),
    t(
      x('In 1964 a gigantic sea creature washed up dead on a beach in Asia. There was no way to take a thing that size across the United States without being seen. So they built in Alaska instead, among the snow and the ice.', 'Em 1964, um bicho marinho gigantesco apareceu morto numa praia da Ásia. Não havia como atravessar os Estados Unidos com uma coisa daquele tamanho às escondidas. Então construíram no Alasca, no meio da neve e do gelo.'),
      x('I joined in 1976. It was a very different Foundation.', 'Eu entrei em 1976. Era outra Fundação.'),
      x('In 1994 a man used an anomaly to get a bomb into a tower in Chicago. The tower came down, and thousands of people died. The government blamed us, and in the end it cut off our money.', 'Em 1994, um homem usou uma anomalia para entrar com uma bomba numa torre de Chicago. A torre caiu, e milhares de pessoas morreram. O governo pôs a culpa em nós e acabou cortando o nosso dinheiro.'),
      x('The Global Occult Coalition offered to pay, as long as it gave the orders. Our council refused. A few years later, a creature we called the dream whale came floating down the coast of California. In a day it would be over San Francisco, and we could not even afford to deal with that.', 'A Coalizão Oculta Global se ofereceu para pagar, desde que mandasse. O nosso conselho recusou. Anos depois, uma criatura que a gente chamava de baleia dos sonhos veio flutuando pela costa da Califórnia. Em um dia estaria em cima de São Francisco, e não havia verba nem para isso.')),
    whale,
    t(x('Then an email came. The council had been dissolved, and we belonged to the Coalition. Before sunrise they had the whale.', 'Aí chegou um e-mail. O conselho tinha acabado, e agora quem mandava era a Coalizão. Antes de o sol nascer, a baleia estava presa.')),
    say(chief, x('“Did nobody resist?”', '“E ninguém resistiu?”')),
    line('m-key', x('Why would we? Suddenly we had money.', 'Por que resistiríamos? De repente tínhamos dinheiro.')),
    t(
      x('Later you began to hear things. So-and-so is in trouble, they’re sending him to Site-13. In 2003 they sent me. It was always cold.', 'Depois vieram os boatos. Fulano está encrencado, vai para o Sítio-13. Em 2003 mandaram a mim. Lá era sempre frio.'),
      x('The director was Cairns, and the staff loved him. He had a coin in his right eye that kept him from getting old. One day a doctor who was his friend, Cynthia Light, was found dead. He was blamed and locked up. A lot of people say he was framed. Elliott Emerson took his place.', 'O diretor era Cairns, e todos gostavam dele. Tinha no olho direito uma moeda que não o deixava envelhecer. Um dia acharam morta uma médica amiga dele, Cynthia Light. Puseram a culpa nele e o prenderam. Muita gente diz que foi armação. Elliott Emerson ficou no lugar.'),
      x('They had built the furnace to get rid of the sea creature. Then they started using it for everything.', 'Tinham feito a fornalha para dar fim ao bicho do mar. Depois passaram a usá-la para tudo.'),
      x('The tests began with animals and moved on to people. The head of the ethics committee objected. They shot him in front of the others.', 'Os testes começaram com bichos e passaram para gente. O chefe do comitê de ética reclamou. Mataram-no na frente dos outros.'),
      x('In 2010 we locked up God. The one in the Bible. And that was only the first.', 'Em 2010 prendemos Deus. O da Bíblia. E ele foi só o primeiro.')),
    line('m-key', x('What were we supposed to do? I thought the work I did was good. I kept my head down and carried on.', 'O que a gente ia fazer? Eu achava que o meu trabalho era bom. Baixei a cabeça e continuei.')),

    say(chief, x('“What happened to Site-13?”', '“O que aconteceu com o Sítio-13?”')),
    line('m-key is-name', x('Vera Hadley.', 'Vera Hadley.')),
    t(
      x('She and Emerson had been together once. She was against everything he had us do, and in three months she lost her post.', 'Ela e Emerson tinham sido um casal. Ela era contra tudo o que ele nos mandava fazer, e em três meses perdeu o cargo.'),
      x('One night, after a protest, the guards humiliated her and beat her, in the middle of the corridor. I helped to carry her to the doctors. She got well, but she was never the same again.', 'Uma noite, depois de um protesto, os guardas a humilharam e bateram nela, no meio do corredor. Ajudei a levá-la ao médico. Ela sarou, mas nunca mais foi a mesma.'),
      x('The night before it happened, she wrote to me. I paid no attention.', 'Na véspera, ela me escreveu. Não dei atenção.'),
      x('When that creature attacked us, Emerson came and begged me to switch on the Thresher. It had started out as a joke, one I may have taken too seriously, and it had never been tested. I said no. Even if it worked, we would only be making a problem for another world.', 'Quando a criatura nos atacou, Emerson veio implorar que eu ligasse a Thresher. Ela tinha começado como uma piada, que talvez eu tenha levado a sério demais, e nunca fora testada. Eu disse não. Mesmo que funcionasse, só estaríamos criando um problema para outro mundo.'),
      x('He told me that facing the head of the Coalition would be worse than dying. He pointed a gun at me. I ran to fetch my team. We had not even left the laboratory when it happened.', 'Ele me disse que encarar o chefe da Coalizão seria pior do que morrer. Apontou uma arma para mim. Corri para buscar a minha equipe. Nem tínhamos saído do laboratório quando aconteceu.')),
    line('m-aside', x('The file does not say who switched it on.', 'A ficha não diz quem ligou.')),
    t(x('We may have spent a thousand years between one world and the next. When we woke up we were still in Site-13, and the cells were open.', 'Talvez tenhamos passado mil anos entre um mundo e outro. Quando acordamos, ainda estávamos no Sítio-13, e as celas estavam abertas.')),
    say(chief, x('“Do you know where Site-13 has gone?”', '“O senhor sabe para onde foi o Sítio-13?”')),
    t(x('There is no way to tell. It may be a world like this one. It may not.', 'Não há como saber. Pode ser um mundo como este. Pode não ser.'), x('You knew somebody who was left inside.', 'O senhor conhecia alguém que ficou lá dentro.')),
    say(chief, x('“I did.”', '“Conhecia.”')),
    t(x('So did I. There were other survivors, not many.', 'Eu também. Havia outros sobreviventes, poucos.'), x('I have taken the model off the table. This is where it stood.', 'Tirei a maquete da mesa. Ela ficava aqui.')),
    line('m-key is-last', x('I think Emerson did those things only because the head of the Coalition demanded it. I hope he has found some peace. He was a great doctor, and he was my friend.', 'Acho que Emerson só fez aquilo porque o chefe da Coalizão exigia. Espero que ele tenha achado alguma paz. Era um grande médico, e era meu amigo.'))),
]
