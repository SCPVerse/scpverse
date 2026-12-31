// What the fire says on /scp/4000. Nothing back there may be described twice in the same words, so every description stands
// between [ ] and is used once: once on the page, and once in all three ways of telling. tools/check/jobs/4000-pagina-lib.cjs proves it.
// The twelve in WAYS are told in three ways, with the same facts in each (the facts are the line above them). What is in SAID never
// changes, so it describes nothing from there: it says "here", "someone", and the names of people from outside, which may be repeated.
export type T2 = { en: string; 'pt-BR': string }
const x = (en: string, pt: string): T2 => ({ en, 'pt-BR': pt })

export const WAYS = {
  // outside your space, full of trees; in and out, with manners; no names; no description twice
  lede: [
    x('Trees grow on [my side of the smoke], outside your space. You can come in, and you can go home again, if you have manners. But nothing here may be called by a name, and nothing may be described twice alike.', 'Crescem árvores do [meu lado da fumaça], fora do espaço de vocês. Dá para entrar, e dá para voltar para casa, com modos. Só que nada daqui pode ser chamado por um nome, e nada se descreve duas vezes igual.'),
    x('[The green I speak from] is thick with trunks and lies outside the space you know. People walk in, and walk out again, as long as they are polite. No name may be used for any of it, and no description a second time.', '[O verde de onde eu falo] é cheio de troncos e fica fora do espaço que você conhece. As pessoas entram, e saem de novo, desde que sejam educadas. Nada do que há aqui pode receber nome, e nenhuma descrição pode ser usada uma segunda vez.'),
    x('[The rooted dark] at my back has bark on every side, and it is no part of your space. Visitors may come in, and those with good manners may leave. What is here goes without a name, and each time you speak of it you must find a new description.', '[A noite com raízes] às minhas costas tem casca de árvore por todo lado e não faz parte do espaço de vocês. Visitas podem entrar, e as que têm modos podem ir embora. O que há aqui fica sem nome, e a cada vez que se fala é preciso achar uma descrição nova.'),
  ],
  // an old brick well, falling to pieces, fixed in the forest floor; you come out of its mouth
  well: [
    x('You climb out of [a tumbledown well of old brick], fixed in the ground, with trees standing round it.', 'Você sai de dentro de [um poço velho de tijolos, caindo aos pedaços], preso no chão, com árvores em volta.'),
    x('You put your head out of [a crumbling brick throat]: [the mouth of a well long past its best], set in the ground under the trees.', 'Você põe a cabeça para fora de [uma garganta de tijolo gasto]: [a boca de um poço antigo], fincado no chão debaixo das árvores.'),
    x('The way up ends in [a ruined round of bricks]: [the top of an ancient well], set fast in the earth among the trunks.', 'A subida acaba numa [roda de tijolos em ruínas]: [o alto de um poço de outros tempos], firme na terra, entre os troncos.'),
  ],
  // the only safe way, dirt; whoever left it was out of contact at once; forwards only, and turning back does the same
  path: [
    x('Keep to [the line that shoes made]. It is dirt, and the only safe ground. People have stepped off it, and your side lost contact with them at once. It goes one way: turn back, and the same thing happens.', 'Fique [na linha que os sapatos fizeram]. É de terra, e é o único chão seguro. Já houve quem pisasse fora, e vocês perderam o contato na hora. Ela só vai num sentido: dar meia-volta dá no mesmo.'),
    x('[The worn strip] of dirt is the only thing to trust. Those who strayed from it dropped out of contact that instant. Follow it forwards, never backwards: trying to go back cuts you off too.', '[A tira gasta] de terra é a única coisa em que se pode confiar. Quem se afastou dela ficou sem contato no mesmo instante. Anda-se para a frente, nunca para trás: tentar voltar também corta o contato.'),
    x('Only [the scratch of trodden earth] will carry you safely. Contact with whoever left it was gone on the spot. It runs in a single direction, and anyone who tries to walk back is lost in the same way.', 'Só [o risco de chão batido] leva você em segurança. O contato com quem saiu dele acabou ali mesmo. Ele corre numa direção só, e quem tenta refazer os passos se perde do mesmo jeito.'),
  ],
  // at least one expedition a year gets in and back; another route each expedition; parts that should cross do not; both ends are one place; to leave, walk it all
  map: [
    x('Once a year, or more often, your side must get an expedition in and home. Each one brings back a very different map of [the long way round], and bends that ought to cross do not. Only the ends stay put, and they are one spot. To leave, you walk it all, and arrive where you started.', 'Uma vez por ano, ou mais, vocês têm de mandar uma expedição que entre e volte. Cada uma leva para casa um mapa bem diferente [da volta comprida], e curvas que deviam se cruzar não se cruzam. Só as pontas não mudam, e são o mesmo ponto. Para ir embora, anda-se tudo, até chegar aonde se começou.'),
    x('Your bosses want an expedition every year, if not more, to get in and make it home. [The ground that lets you by] takes a very different course every time. Stretches that should meet never meet. One thing holds: it ends where it begins. You get out by going the whole length, back to your first step.', 'Quem manda em vocês quer uma expedição todo ano, pelo menos, que venha e volte. [O chão que deixa passar] toma um rumo bem diferente em cada uma. Trechos que deviam se encontrar não se encontram. Uma coisa não muda: ele acaba onde começa. Só sai quem anda o comprimento inteiro, de volta ao primeiro passo.'),
    x('By order of your side, one expedition at the very least has to make it in and back each year. No two of them have recorded [the dirt that goes on ahead] even nearly alike. Pieces that must surely cut across each other do not. Its start and its finish are always the same place. To get home, do all of it, until you stand where you began.', 'Por ordem de vocês, uma expedição no mínimo precisa vir e conseguir sair daqui a cada ano. Cada uma registrou [a terra que vai na frente] de um jeito, e nenhum se parece com o outro. Pedaços dela que com certeza se cortariam não se cortam. O começo e o fim são sempre o mesmo lugar. Volta para casa quem faz tudo, até pisar de novo onde começou.'),
  ],
  // they change shape unobserved; not by choice; they often complain; hard to tell the new from the changed
  change: [
    x('[The locals] change shape when they are not being watched. They do not choose to, and they often complain. So your researchers find it hard to tell: is this somebody new, or somebody they have already met?', '[Quem vive aqui atrás] muda de forma quando não está sendo visto. Não escolhe, e muitas vezes reclama. Por isso os pesquisadores de vocês têm dificuldade de saber: é alguém novo, ou alguém que eles já conheciam?'),
    x('[The faces that will not keep] alter once all eyes are off them. It is out of their hands, and they often grumble about it. That makes it hard for your researchers to tell a newcomer from someone already met.', '[Os rostos que não param quietos] se transformam longe dos olhos dos outros. Isso não depende deles, e eles resmungam com frequência. Fica difícil para os pesquisadores de vocês distinguir quem é novo de quem eles já viram.'),
    x('Stop looking at [the company I keep], and it takes another shape. It has no say in the matter, and often tells you how little it likes it. Your researchers struggle to know who is new here and who has only changed.', 'Pare de olhar para [a companhia que eu tenho], e ela troca de forma. Ela não manda nisso, e volta e meia conta que não gosta. Os pesquisadores de vocês penam para saber quem é novo aqui e quem só mudou.'),
  ],
  // sits on a throne of bones; he said it several times, always in the same words
  throne: [
    x('Several times, in exactly the same words, he describes [someone seated on a throne of bones].', 'Várias vezes, com exatamente as mesmas palavras, ele descreve [alguém sentado num trono de ossos].'),
    x('He speaks several times of [a sitter whose high throne is all skeleton], and never changes the phrase.', 'Ele fala várias vezes de [quem se senta num trono feito de esqueletos], e nunca troca a frase.'),
    x('He has one expression for [whoever it is, up on a seat of bone fit for a king], and he uses it again and again.', 'Ele tem uma expressão só para [aquela figura no alto de um assento de osso digno de rei], e a usa de novo e de novo.'),
  ],
  // a lion, with feathers, whose head is the bare skull of a ram; she had given it a name
  lion: [
    x('She had given a name to [a lion in feathers, with a ram’s skull for a head].', 'Ela tinha dado nome a [um leão de penas, com uma caveira de carneiro no lugar da cabeça].'),
    x('What she had put a name to was [a plumed lion that carries the bare skull of a ram on its neck].', 'Ela tinha batizado [um leão emplumado que leva no pescoço o crânio nu de um carneiro].'),
    x('She had found something to call [the big cat with a lion’s body, a bird’s plumage and the head bones of a ram].', 'Ela tinha arranjado um nome para [o bicho de corpo de leão, plumagem de pássaro e cabeça de carneiro só no osso].'),
  ],
  // often in the way; they think; quick to take offence; you must talk to pass; the price depends on whom you offend
  stand: [
    x('[Whoever is standing up ahead] is often right where you need to pass, and to get by you have to talk. They think, and they are quick to take offence. The price depends on whom you offend: a scolding, blows, or a change in your body, in the idea of you, or in your name.', '[Quem estiver de pé ali na frente] costuma estar bem onde você precisa passar, e para seguir é preciso conversar. Pensa, e se ofende fácil. O preço depende de quem você ofendeu: uma bronca, uma agressão, ou uma mudança no seu corpo, na ideia que você é ou no seu nome.'),
    x('Your way is often blocked by [a thinking somebody with very thin skin], and only a conversation gets you past. The one you offend sets the price. It may be sharp words, or a beating, or your body, your name or the very idea of you may be altered.', 'Muitas vezes a passagem está fechada por [um alguém que pensa e se melindra à toa], e só uma conversa faz você passar. Quem você ofender escolhe o preço. Podem ser palavras duras, ou uma surra, ou uma alteração no seu corpo, no seu nome ou na própria ideia de você.'),
    x('[The clever and easily wounded] often plant themselves in front of visitors, and you go on by speaking with them. Each of them punishes rudeness differently: one tells you off, another strikes you, another alters your flesh, the notion of you, or what you are called.', '[Os espertos que se magoam por pouco] muitas vezes se plantam na frente das visitas, e só se segue falando com eles. Cada um castiga a grosseria de um jeito: um dá um sermão, outro bate, outro altera a sua carne, a noção de quem você é ou como você se chama.'),
  ],
  // his first time, a morning; a head like a rabbit’s; smoke; the other one speaks first
  smoke: [
    x('It is morning, and his first time in. [A head like a rabbit’s, wrapped in smoke], speaks first.', 'É de manhã, na primeira ida dele. [Uma cabeça como a de um coelho, no meio da fumaça], fala primeiro.'),
    x('His first visit, one morning. A greeting comes to him through smoke, from [a gentleman who is rabbit from the neck up].', 'A primeira visita dele, numa manhã. Um cumprimento chega por entre a fumaça, vindo de [um cavalheiro que é coelho do pescoço para cima].'),
    x('Trip number one, in the morning. Out of the smoke he is greeted by [somebody with whiskers, long ears and a rabbit’s face].', 'Viagem número um, de manhã. De dentro da fumaça, quem o cumprimenta é [uma pessoa de bigodes, orelhas compridas e cara de coelho].'),
  ],
  // fourth time, afternoon; over a hill; tending cabbages; they have met before
  patch: [
    x('His fourth time in, one afternoon. Over a hill he finds [the one minding the cabbages]. The two have met before.', 'A quarta ida dele, numa tarde. Depois de um morro, ele encontra [quem cuida dos repolhos]. Os dois já se conhecem.'),
    x('Trip number four, in the afternoon. Past the top of a hill, [an acquaintance of his is busy in a cabbage bed].', 'Viagem número quatro, à tarde. Passado o alto de um morro, [um conhecido dele trabalha num canteiro de repolhos].'),
    x('It is the fourth visit, after midday. He crests a hill, and there is [a familiar pair of ears, bent over rows of cabbage].', 'É a quarta visita, depois do meio-dia. Ele chega ao alto de um morro, e lá está [um par de orelhas conhecido, curvado sobre as fileiras de repolho].'),
  ],
  // the leaf later feeds someone like a field mouse, who helps him along
  mouse: [
    x('Later the leaf goes to [a hungry little snout, much like a field mouse], who helps him along in return.', 'Mais tarde a folha vai para [um focinho com fome, parecido com um camundongo do campo], que em troca lhe dá uma ajuda.'),
    x('Further on, the leaf feeds [a very small person who could pass for a country mouse], and earns him some help with his journey.', 'Mais adiante, a folha alimenta [uma pessoa bem pequena que passaria por um rato da roça], e rende a ele uma ajuda na viagem.'),
    x('That leaf ends up between the teeth of [someone with all the looks of a mouse from the meadows], who then gives him a hand.', 'Aquela folha vai parar nos dentes de [alguém com jeito de ratinho do mato], que depois o ajuda a seguir.'),
  ],
  // ninth time; small and white, thatched; an opening like a rabbit’s head in the door; he knocks
  house: [
    x('His ninth time in. He comes to [a little white house under a straw roof], with [an opening that traces a rabbit’s ears and cheeks] cut in the door. He knocks.', 'A nona ida dele. Ele chega a [uma casinha branca debaixo de um telhado de palha], com [um recorte que desenha orelhas e bochechas de coelho] na porta. Ele bate.'),
    x('Trip number nine. He knocks at [the door with a small gap shaped like a rabbit peeping out], in the front of [a tiny milk-coloured dwelling, thatched with straw].', 'Viagem número nove. Ele bate [na porta que tem um vão pequeno, com o contorno de um coelho espiando], na frente de [uma morada miúda, cor de leite, coberta de palha].'),
    x('On the ninth visit he stops at [a cottage, white and small, wearing a hat of thatch]. In its door is [a hole the shape of a rabbit’s head]. He knocks.', 'Na nona visita ele para diante de [um chalé branco e pequeno, com um chapéu de palha por cima]. Na porta há [um buraco com a forma da cabeça de um coelho]. Ele bate.'),
  ],
} satisfies Record<string, T2[]>
export type Way = keyof typeof WAYS

export const SAID = {
  no: x('Do not give me a name.', 'Não me dê nome.'),
  man: x('Give nothing behind me a name, either. A man did, in an empty house, in 1954. Seven minutes later he began to sink into the floorboards.', 'Nem a mim, nem a nada que esteja atrás de mim. Um homem deu, numa casa vazia, em 1954. Sete minutos depois, começou a afundar no assoalho.'),
  blank: x('Your own file obeys: where the number should be, it says that the number is restricted.', 'A própria ficha de vocês obedece: no lugar do número, diz que ele é restrito.'),
  callH: x('To reach me, burn something you love.', 'Para chegar até mim, queime uma coisa que você ama.'),
  call: [
    x('Light a wood fire in a fireplace, indoors.', 'Acenda um fogo de lenha numa lareira, dentro de casa.'),
    x('Throw in powdered bone: fox, lion and whale.', 'Jogue pó de osso: de raposa, de leão e de baleia.'),
    x('Give me something that burns easily and is dear to you.', 'Dê a mim uma coisa que queime fácil e que lhe seja querida.'),
    x('Let the smoke carry off three black feathers. Your file leaves out some of the steps.', 'Solte três penas pretas, e deixe a fumaça levar. A ficha de vocês deixa alguns passos de fora.'),
  ],
  askH: x('Then I may speak to you.', 'Aí pode ser que eu fale com você.'),
  ask: x('There is one right answer for the eldest child, another for the middle one, and another for the youngest or only child.', 'Há uma resposta certa para o filho mais velho, outra para o do meio e outra para o caçula ou filho único.'),
  right: x('Answer well: the fireplace grows, a ladder comes down, and I do not burn you.', 'Acertou: a lareira cresce, uma escada desce, e eu não queimo você.'),
  wrong: x('Answer badly: say sorry at once, and never try again.', 'Errou: peça desculpas na hora e nunca mais tente.'),
  hush: x('Anyone else in the room must not answer me or come near.', 'Quem mais estiver na sala não pode me responder nem chegar perto.'),
  walkH: x('Forward. Only ever forward.', 'Para a frente. Só para a frente.'),
  againH: x('My whole story has other words, too.', 'A minha história toda também tem outras palavras.'),
  again: x('I keep the facts, and change my descriptions from the top to the end.', 'Eu guardo os fatos e troco as minhas descrições, do começo ao fim.'),
  againB: x('Tell it another way', 'Conte de outro jeito'),
  told: x('There. Whatever I have described, and whatever I still will, is in other words now.', 'Pronto. O que eu já descrevi, e o que ainda vou descrever, está com outras palavras.'),
  lastH: x('After these, I have no words left.', 'Depois destas, minhas palavras acabaram.'),
  last: x('This is my third way of telling it. For me to start over, you must forget the first.', 'Este é o meu terceiro jeito de contar. Para eu começar de novo, você precisa esquecer o primeiro.'),
  lastB: x('Forget, and start over', 'Esquecer e começar de novo'),
  muchH: x('These people said too much.', 'Estes falaram demais.'),
  harm: x('A name does harm, and so does one description used over and over. Heads ache. People see and hear what is not there, and lose memories. Some have grown feathers, or sacs of pollen. The paper a name is written on grows living parts. Plants sprout in the room where it was said. People have been carried in here without any fire, and some of us have turned up out there.', 'Um nome faz mal, e uma descrição repetida também. A cabeça dói. As pessoas veem e ouvem o que não existe, e perdem lembranças. Em algumas já nasceram penas, ou bolsas de pólen. O papel onde o nome foi escrito cria partes vivas. Brotam plantas na sala onde ele foi dito. Já veio gente parar aqui sem fogo nenhum, e alguns de nós já apareceram aí fora.'),
  kin: x('Whoever lets a name out repairs the damage at once. If they cannot, it falls to their next of kin. If they have none, their own name is struck from every document, and the others who share it are made to forget it and given a new one.', 'Quem solta um nome conserta o estrago na hora. Se não puder, a tarefa passa para o parente mais próximo. Se não houver parente, o nome da pessoa é apagado de todos os documentos, e os outros que têm o mesmo nome são levados a esquecê-lo e ganham um novo.'),
  c54: x('9 June 1954. An empty house in the Connecticut countryside.', '9 de junho de 1954. Uma casa vazia no interior de Connecticut.'),
  t54: [
    ['13:40', x('Agent Garret Bradley finds all this and gives it a temporary name.', 'O agente Garret Bradley descobre tudo isto e dá um nome provisório.')],
    ['13:45', x('Agent Moira Denotti comes in. She was never found.', 'A agente Moira Denotti entra. Nunca foi encontrada.')],
    ['13:47', x('Bradley begins to sink into the wooden floor, slowly. The agents near him run outside.', 'Bradley começa a afundar no chão de madeira, devagar. Os agentes que estão perto correm para fora.')],
    ['13:48', x('Out there, they cannot move any more.', 'Lá fora, eles não conseguem mais se mexer.')],
    ['', x('They stretch until they are as tall as the chimney.', 'Eles esticam até a altura da chaminé.')],
    ['', x('Smoke comes from their faces. Only Timothy Woods is spared: he did not know about the name.', 'Sai fumaça do rosto deles. Só Timothy Woods escapa: ele não sabia do nome.')],
    ['13:51', x('Woods tells one of your bases, Site-08, by radio, and keeps using one phrase for what is in here. That is the second mistake.', 'Woods conta tudo pelo rádio a uma das bases de vocês, o Site-08, e repete uma mesma expressão para falar do que há aqui dentro. É o segundo erro.')],
    ['13:55', x('He says he sees his name in the trees. He dies soon after.', 'Ele diz que vê o próprio nome nas árvores. Morre pouco depois.')],
    ['14:24', x('The people who heard him at Site-08 had headaches. Now bone grows out of their faces, like branches. They say it does not hurt.', 'Quem o ouviu no Site-08 tinha dor de cabeça. Agora crescem ossos do rosto dessas pessoas, como galhos. Elas dizem que não dói.')],
  ] as [string, T2][],
  d55: x('December 1955', 'Dezembro de 1955'),
  p55: [
    x('The first man to finish his expedition and come home. He is shut away for 72 hours. Nothing happens, so he is allowed to write down what he saw. He writes about what he walked on. When they come back to look, he is gone.', 'O primeiro homem a completar a expedição e voltar para casa. Fica isolado por 72 horas. Nada acontece, e deixam que ele escreva o que viu. Ele escreve sobre aquilo em que pisou. Quando voltam para ver, ele sumiu.'),
    x('There was soil in the pencil, in the paper, and in harvey mansfield.', 'Havia terra no lápis, no papel e em harvey mansfield.'),
    x('His name is Desk Desk. The desk he was writing at is called harvey mansfield.', 'O homem se chama Desk Desk. Desk é mesa. A mesa em que ele escrevia se chama harvey mansfield.'),
  ],
  d58: x('August 1958', 'Agosto de 1958'),
  p58: [
    x('An agent comes home from his trip.', 'Um agente volta da viagem.'),
    x('Minutes later he feels very sick. Within hours, most of his bones have left his body.', 'Minutos depois, ele passa muito mal. Em algumas horas, a maior parte dos ossos saiu do corpo dele.'),
    x('For days, all over Site-08, people hear a woman laughing.', 'Por dias, no Site-08 inteiro, as pessoas ouvem uma mulher rir.'),
  ],
  d66: x('March 1966', 'Março de 1966'),
  p66: [
    x('A college student goes from hospital to hospital around Portland, Oregon. She says that flesh has covered her head. No sign of it can be seen.', 'Uma estudante vai de hospital em hospital na região de Portland, no Oregon. Diz que a cabeça dela ficou coberta de carne. Não se vê sinal nenhum disso.'),
    x('She has a book that tells how to call me. Held by your people, she agrees to talk if they take the flesh off. She talks: the book came from someone she knew in a place called the Wanderer’s Library. The file says that she never got that help.', 'Ela tem um livro que ensina a me chamar. Presa por vocês, aceita falar se tirarem a carne. Ela fala: o livro veio de alguém que ela conhecia num lugar chamado Biblioteca do Andarilho. A ficha diz que essa ajuda nunca foi dada.'),
    x('She was the first outsider known to set this off. She died in custody. In 2012, more than twenty years after her death, someone from in here was photographed in mid-air, and looked a little like her when young.', 'Foi a primeira pessoa de fora, que se saiba, a causar isso. Morreu ainda presa. Em 2012, mais de vinte anos depois da morte dela, fotografaram no ar alguém daqui de dentro, um pouco parecido com ela quando jovem.'),
  ],
  d92: x('October 1992', 'Outubro de 1992'),
  p92: [
    x('Years earlier, on his trip, this agent had slept several nights in a house. Now he tells two colleagues his stories, and says several times whose it was.', 'Anos antes, na viagem dele, este agente tinha dormido várias noites numa casa. Agora ele conta suas histórias a dois colegas, e diz várias vezes quem era o dono.'),
    x('Some time later, a large brick building stands inside Site-08, straight through the walls. His face covers its whole floor.', 'Algum tempo depois, há um prédio grande de tijolos dentro do Site-08, atravessado nas paredes. O rosto dele cobre o chão inteiro do prédio.'),
    x('The file says that the two colleagues did not have names. Dr. Storum, an old hand, left a note on that line: something about it is off.', 'A ficha diz que os dois colegas não tinham nome. Dr. Storum, funcionário antigo, deixou uma nota nessa frase: há alguma coisa errada nela.'),
  ],
  manH: x('So, your manners.', 'Então, os seus modos.'),
  greet: x('Say good morning. Be kind. Say please, and thank you. Tell no lies, and speak ill of no one who can hear you.', 'Dê bom-dia. Seja gentil. Diga por favor e obrigado. Não minta, e não fale mal de quem está ouvindo.'),
  name: x('Never say your own name, and never accept a new one. If someone calls you by one, carry on as if they had not spoken.', 'Nunca diga o seu nome, e nunca aceite um novo. Se chamarem você por algum, siga como se não tivessem dito nada.'),
  bow: x('Asked what you may not tell? Refuse, say a short sorry, and bow.', 'Perguntaram o que você não pode contar? Recuse, peça desculpas em poucas palavras e faça uma reverência.'),
  ugly: x('Needs help, and looks dangerous? Do whatever it takes.', 'Precisa de ajuda, e parece perigoso? Faça o que for preciso.'),
  sweet: x('Needs help, and looks lovely, or harmless? Stay away.', 'Precisa de ajuda, e parece bonito, ou inofensivo? Não chegue perto.'),
  fed: x('Hungry? Always feed them.', 'Está com fome? Dê comida sempre.'),
  gift: x('Take a present with both hands, and never throw it away. If hands cannot hold it, politely say no.', 'Receba um presente com as duas mãos, e nunca jogue fora. Se não dá para pegar com a mão, recuse com educação.'),
  food: x('Eat only what you brought. Food you are offered may be taken, and given to someone else.', 'Coma só o que você trouxe. A comida que oferecerem pode ser aceita, e dada a outro.'),
  gun: x('Bring no guns.', 'Não traga arma de fogo.'),
  roof: x('Sleep under someone’s roof only if you have not been invited.', 'Durma debaixo do teto de alguém só se não tiver sido convidado.'),
  sibs: [
    x('The eldest accepts nothing valuable.', 'O mais velho não aceita nada de valor.'),
    x('The middle one returns no affection. Whoever claims to love them is lying.', 'O do meio não retribui carinho. Quem diz que o ama está mentindo.'),
    x('The youngest takes no comforts: no music, no soft bed.', 'O caçula não se dá conforto: nem música, nem cama macia.'),
  ],
  ghost: x('And if a figure without a body tells you it is not from here, forget these rules and do what it says.', 'E, se um vulto sem corpo disser que não é daqui, esqueça estas regras e faça o que ele mandar.'),
  talkH: x('Three conversations were wiped from your papers.', 'Três conversas foram apagadas dos papéis de vocês.'),
  order: x('It was done under an order your chiefs signed in 1954. Since 1970 it only stands if every chief agrees, once every ten years. No memo of theirs about it has reached the lower ranks.', 'Foi por uma ordem que os chefes de vocês assinaram em 1954. Desde 1970, ela só continua valendo se todos os chefes concordarem, a cada dez anos. Nenhum comunicado deles sobre isso chegou aos níveis de baixo.'),
  door: x('Ask for the three, and the file says no. Then it opens, with the password of Dr. Eugene Japers, who did the interviews. It says hello to him.', 'Quem pede as três ouve um não. Depois o arquivo abre, com a senha do Dr. Eugene Japers, que fez as entrevistas. E dá um olá para ele.'),
  jap: x('Dr. Japers', 'Dr. Japers'),
  lie: x('The sour taste was a lie. Later, your people told him off for it.', 'O gosto azedo era mentira. Depois, vocês lhe deram uma bronca por isso.'),
  leave: x('That first lie was believed. So this time he has permission to lie.', 'Aquela primeira mentira colou. Por isso, desta vez, ele tem licença para mentir.'),
  minute: x('Exactly one minute goes by. The door opens.', 'Passa um minuto exato. A porta se abre.'),
  stove: x('The stove is lit now, so I can hear them.', 'O fogão agora está aceso, e por isso eu ouço os dois.'),
  wind: x('A strong wind blows through. For half a minute, neither of them speaks.', 'Um vento forte passa ali dentro. Por meio minuto, nenhum dos dois fala.'),
  rose: x('One of the two got up. The record calls him Dr. Japers.', 'Um dos dois se levantou. O registro o chama de Dr. Japers.'),
  back: x('He went back to you, and soon after he was missing.', 'Ele voltou para vocês, e logo depois sumiu.'),
  fur: x('He had shed fur on his gear. They tested it, and found nothing wrong with the fur.', 'Ele tinha soltado pelo no equipamento. Examinaram, e não acharam nada de errado no pelo.'),
  leftH: x('Your file says more: what to do with a dream, and that trying out names is forbidden.', 'A ficha de vocês diz mais: o que fazer com um sonho, e que é proibido testar nomes.'),
  k860: x('SCP-860: the student’s book describes something very much like it.', 'SCP-860: o livro da estudante descreve uma coisa muito parecida.'),
  k2521: x('SCP-2521: it minds what is written about it, too.', 'SCP-2521: ele também se importa com o que escrevem sobre ele.'),
}

/** Who says it: h, whoever lives there, never with a name; j, Dr. Japers; s, what happens, on the side of h (sh), of j (sj) or of neither (s); v, the fire. */
export type Line = ['h' | 'j' | 's' | 'sh' | 'sj' | 'v', T2]
export const TALK: Record<'t05' | 't08' | 'door13' | 't13' | 'cold', Line[]> = {
  t05: [
    ['h', x('Good morning, stranger. A new face, how nice. How is your name?', 'Bom dia, forasteiro. Um rosto novo, que bom. Como vai o seu nome?')],
    ['j', x('How is it? I’m sorry, I can’t tell you that.', 'Como vai? Sinto muito, isso eu não posso contar.')],
    ['h', x('I only asked how it is. Mine has smelt of raspberries lately. It’s hard to say these days, but one tries.', 'Só perguntei como ele vai. O meu anda com cheiro de framboesa. Está difícil dizer, mas a gente se esforça.')],
    ['j', x('Ah, forgive me. Mine has tasted rather sour lately.', 'Ah, me perdoe. O meu anda com um gosto meio azedo.')],
    ['h', x('No, forgive me. I was prying. Will you come in for tea?', 'Não, eu é que peço desculpas. Fui indiscreto. Aceita um chá?')],
    ['j', x('Another day, perhaps.', 'Outro dia, quem sabe.')],
    ['h', x('Until then, stranger whose name tastes sour.', 'Até lá, forasteiro do nome azedo.')],
  ],
  t08: [
    ['h', x('We’ve met, haven’t we? How did you get here? Forgive me. I’m something of a scholar.', 'Já nos vimos, não foi? Como você chegou aqui? Desculpe. Sou uma espécie de estudioso.')],
    ['j', x('May I ask first? Why has your name become so hard to describe?', 'Posso perguntar primeiro? Por que ficou tão difícil descrever o seu nome?')],
    ['h', x('Because of how long we’ve been apart, my name and I. It was a good name, a proud one, I’m fairly sure. By now it has probably gone bad, if it still exists. Now you, fellow scholar.', 'Pelo tempo que estamos separados, meu nome e eu. Era um bom nome, um nome orgulhoso, tenho quase certeza. A esta altura já deve ter se estragado, se é que ainda existe. Agora você, colega estudioso.')],
    ['j', x('I came in by [that dignified old hole in the ground].', 'Entrei por [aquele buraco velho e distinto].')],
    ['h', x('Oh, my. I thought all the old allies had died out. Did a grandfather of yours have a lover out here?', 'Ora essa. Eu achava que todos os velhos aliados tinham morrido. Algum avô seu teve um amor por aqui?')],
    ['j', x('I’m very sorry. I can’t answer that.', 'Sinto muitíssimo. Isso eu não posso responder.')],
    ['sj', x('He bows.', 'Ele faz uma reverência.')],
    ['h', x('You needn’t be so afraid. Take this. And may you find the one you’re looking for.', 'Você não precisa ter tanto medo. Leve isto. E que você ache quem está procurando.')],
    ['s', x('It is a cabbage leaf. Dr. Japers takes it with both hands.', 'É uma folha de repolho. O Dr. Japers a recebe com as duas mãos.')],
  ],
  door13: [
    ['j', x('Hello? Is anyone home?', 'Olá? Tem alguém em casa?')],
    ['h', x('Yes, one minute.', 'Sim, um minuto.')],
  ],
  t13: [
    ['h', x('We meet again! Come in, come in.', 'Nos encontramos de novo! Entre, entre.')],
    ['j', x('You have a lovely home. Would you like some help?', 'Sua casa é adorável. Quer ajuda?')],
    ['h', x('No, no no no. You just sit at the table while I see to the tea.', 'Não, não não não. É só se sentar à mesa enquanto eu cuido do chá.')],
    ['j', x('Most kind, but my stomach won’t take it.', 'É muita gentileza, mas meu estômago não aceita.')],
    ['v', SAID.stove],
    ['h', x('Did your family never tell you about the trouble that drove us here?', 'A sua família nunca contou da confusão que nos trouxe para cá?')],
    ['j', x('Was there a war?', 'Houve uma guerra?')],
    ['h', x('Isn’t there always? When I was young, and looked very different, I lived on your side. I was born there. If I dare to dream, one day I’ll go back.', 'E não há sempre? Quando eu era jovem, e tinha outra forma, morava do seu lado. Nasci lá. Se me atrevo a sonhar, um dia eu volto.')],
    ['j', x('Why don’t you?', 'E por que não volta?')],
    ['h', x('I can’t. Not unless I know I’d be welcomed.', 'Não posso. Só se eu souber que vão me receber bem.')],
    ['sh', x('One cup is poured. Then, a sip.', 'Uma xícara é servida. Depois, um gole.')],
    ['j', x('Please, go on. I’m a fellow scholar, remember?', 'Por favor, continue. Sou um colega estudioso, lembra?')],
    ['h', x('As you wish, fellow scholar. I’ll talk until the tea is cold.', 'Como quiser, colega estudioso. Vou falar até o chá esfriar.')],
    ['h', x('We were betrayed. We had fought side by side, in the war against a certain factory. All we did was help. And they destroyed us. They took so many of our lives, and all of our names. Some of us got away to here. Not many. Still, I don’t hate them.', 'Fomos traídos. Tínhamos lutado lado a lado, na guerra contra uma certa fábrica. Só fizemos ajudar. E eles nos destruíram. Levaram tantas das nossas vidas, e todos os nossos nomes. Alguns de nós fugiram para cá. Não muitos. Mesmo assim, não os odeio.')],
    ['j', x('I’m glad of that.', 'Fico feliz com isso.')],
    ['h', x('Many of you hid us, fought for us, even died for us. I courted a man myself, once. He came to visit a time or two, and then never again. I still ask myself, every so often: did some cruel neighbour get him? Or had he simply seen enough of me?', 'Muitos de vocês nos esconderam, lutaram por nós, até morreram por nós. Eu mesmo já namorei um homem. Ele veio me visitar uma ou duas vezes, e depois nunca mais. De vez em quando ainda me pergunto: algum vizinho cruel o pegou? Ou ele só não quis mais me ver?')],
  ],
  cold: [
    ['sh', x('A grunt, across the table from Dr. Japers. A hand goes to the head, as if it hurt.', 'Um grunhido, do outro lado da mesa, em frente ao Dr. Japers. A mão vai à cabeça, como se doesse.')],
    ['j', x('The tea has gone cold. It’s time I left.', 'O chá esfriou. Está na hora de eu ir.')],
    ['h', x('What? You’re leaving? Then I… I should leave too.', 'O quê? Você vai embora? Então eu… eu também devia ir.')],
    ['v', SAID.rose],
    ['j', x('No, no no no. I’ll be going alone, thank you. I’m terribly sorry, but I’m long overdue at home.', 'Não, não não não. Vou sozinho, obrigado. Sinto muitíssimo, mas já passou muito da hora de eu voltar para casa.')],
    ['h', x('What is… I don’t… Please, don’t go. Something isn’t…', 'O que é… Eu não… Por favor, não vá. Tem alguma coisa…')],
    ['j', x('It can’t be helped.', 'Não tem jeito.')],
    ['h', x('Stop! What have you done? I don’t know who… What happened to my name? I can’t…', 'Pare! O que você fez? Eu não sei quem… O que aconteceu com o meu nome? Eu não…')],
    ['sj', x('He hurries out.', 'Ele sai depressa.')],
    ['sh', x('Someone is left whimpering, looking at his own hands.', 'Alguém fica gemendo baixinho, olhando para as próprias mãos.')],
    ['j', x('Hm. It does taste rather sour.', 'Hm. Tem mesmo um gosto meio azedo.')],
  ],
}

export const FRONT = {
  down: x('Scroll down, and let the fire talk', 'Role para baixo e deixe o fogo falar'),
  h: x('Wipe your feet, and put your name away.', 'Limpe os pés e guarde o seu nome.'),
  p: x('Somebody will turn up before long. Start with good morning.', 'Logo vai aparecer alguém. Comece com um bom-dia.'),
  play: x('All the way round, politely.', 'A volta inteira, com educação.'),
  tape: x('Somebody walking, seen from behind.', 'Alguém de costas, andando.'),
  ours: x(
    'On this page, the fire that tells the story is an SCPVerse creation: the file only says that the fire may speak, not whose voice it is. That it heard the tea because the stove was lit is ours too, and so are the drawings, the questions to burn and the three ways of telling. The conversations are in our words, and shorter. In the game, the verses, the words, the things you find there and the ending are SCPVerse creations, and some things differ from the file.',
    'Nesta página, o fogo que conta a história é criação do SCPVerse: a ficha só diz que o fogo pode falar, e não de quem é a voz. Também são nossos os desenhos, as perguntas para queimar, os três jeitos de contar e a ideia de que ele ouviu o chá porque o fogão estava aceso. As conversas estão com as nossas palavras, e mais curtas. No jogo, os versos, as palavras, as coisas que você encontra ali e o fim são criação do SCPVerse, e algumas coisas são diferentes da ficha.',
  ),
}
