// Everything that is said in there and around it. Each SAY key is a recording: 4000.<key>. No line calls anybody by a name,
// and no line describes somebody in words that another line already used.
import type { Text } from '../../ui/scp-page'
import type { Who } from './scp4000-words'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Birth = 'first' | 'middle' | 'last'

/** The fire: a question, then a verse with its end missing. ok is the only word that rhymes. */
export const ASK = x('Among your brothers and sisters, which place is yours?', 'Entre os seus irmãos, que lugar é o seu?')
export const BIRTH: Record<Birth, Text> = {
  first: x('I came first', 'Nasci primeiro'),
  middle: x('Somewhere in the middle', 'Fiquei no meio'),
  last: x('Last, or there was only me', 'Por último, ou só tem eu'),
}
export const VERSE: Record<Birth, Record<'en' | 'pt-BR', { fire: [string, string]; me: string; ok: string; no: string[] }>> = {
  first: {
    en: { fire: ['Break a rule and pay the ', 'cost.'], me: 'I will mind them or be', ok: 'lost', no: ['late', 'gone', 'sorry'] },
    'pt-BR': { fire: ['Regra quebrada, a terra ', 'sente.'], me: 'Eu guardo todas e sigo em', ok: 'frente', no: ['paz', 'silêncio', 'grupo'] },
  },
  middle: {
    en: { fire: ['Who is that against the ', 'light?'], me: 'Only me, and I’m', ok: 'polite', no: ['friendly', 'cold', 'patient'] },
    'pt-BR': { fire: ['Quem bate aí, que eu não ', 'escuto?'], me: 'Só eu, e espero mais um', ok: 'minuto', no: ['pouco', 'instante', 'inverno'] },
  },
  last: {
    en: { fire: ['The path goes on and won’t turn ', 'back.'], me: 'Then I will keep to that one', ok: 'track', no: ['road', 'way', 'trail'] },
    'pt-BR': { fire: ['A trilha vai e não tem ', 'volta.'], me: 'Então eu ando e ela me', ok: 'solta', no: ['leva', 'guia', 'chama'] },
  },
}

const s = x
export const SAY = {
  'fire.ask': ASK,
  'fire.first': s('Break a rule and pay the cost.', 'Regra quebrada, a terra sente.'),
  'fire.middle': s('Who is that against the light?', 'Quem bate aí, que eu não escuto?'),
  'fire.last': s('The path goes on and won’t turn back.', 'A trilha vai e não tem volta.'),

  'a.hair': s('Good morning. They open next week, if nobody says so.', 'Bom dia. Eles abrem semana que vem, se não comentarem.'),
  'a.broom': s('Good morning. You noticed the broom. Hardly anyone does.', 'Bom dia. Você reparou na vassoura. Quase ninguém repara.'),
  'a.skirt': s('Good morning. That hem took me three winters.', 'Bom dia. Levei três invernos nesta barra.'),
  'a.again1': s('New words. Thank you for the trouble.', 'Palavras novas. Obrigada pelo trabalho.'),
  'a.again2': s('I had forgotten that about myself. I like it.', 'Dessa eu não me lembrava. Gostei.'),
  'a.pass': s('Keep to the right. I have done that side.', 'Vá pela direita, que ali já está limpo.'),
  'a.rep': s('That one has been somebody else’s. I can see the mark.', 'Essa já foi de outra pessoa. Dá para ver a marca.'),
  'a.false': s('That is not me. Look again, take your time.', 'Isso não sou eu. Olhe de novo, sem pressa.'),
  'a.ok': s('It’s gone. Begin again.', 'Passou. Comece outra vez.'),
  'a.hint': s('My hem is rather good, if you are short of words.', 'Olhe a barra da minha saia, se faltar assunto.'),

  'b.hat': s('Is it straight now? Be honest.', 'Está reto agora? Diga a verdade.'),
  'b.eyes': s('I see very well, but only forwards.', 'Enxergo bem, mas só para a frente.'),
  'b.vest': s('One button left in March. The others stayed.', 'Um botão fugiu em março. Os outros ficaram.'),
  'b.again1': s('How nice to hear something else.', 'Que bom ouvir outra coisa.'),
  'b.again2': s('Oh, so you can see that from there.', 'Ah, então dava para ver isso daí.'),
  'b.first': s('For manners like those, a coin. It is gold, you may bite it.', 'Por uma educação dessas, uma moeda. É ouro, pode morder.'),
  'b.middle': s('I am fond of you. I always was, I think. Stay.', 'Gosto de você. Desde sempre, eu acho. Fique.'),
  'b.last': s('Sit a while. The cushion is down, and I can whistle.', 'Sente um pouco. A almofada é de pena, e eu assobio.'),
  'b.took': s('There. Now the path can wait for you. It is good at waiting.', 'Isso. Agora a trilha espera. Ela sabe esperar.'),
  'b.back': s('You gave it back. That hardly ever happens.', 'Você devolveu. Isso quase não acontece.'),
  'b.pass': s('Put like that, I can hardly insist. Go on.', 'Com essa educação, nem dá para insistir. Pode ir.'),
  'b.rep': s('You have already said that to somebody else.', 'Isso você já disse para outra pessoa.'),
  'b.false': s('Where? On me? No.', 'Onde? Em mim? Não.'),
  'b.ok': s('I forget easily.', 'Eu esqueço fácil.'),
  'b.hint': s('You may mention the waistcoat.', 'Pode falar do colete.'),

  'c.ears': s('Good morning. I heard you from the bend. You tread with care.', 'Bom dia. Ouvi você desde a curva. Pisa com cuidado.'),
  'c.pipe': s('Never mind the smoke. I think better with it.', 'Não repare na fumaça. Penso melhor assim.'),
  'c.bed': s('They came up sweet this year. That was the rain.', 'Este ano vieram doces. Foi a chuva.'),
  'c.again1': s('Have we met? I may have had another face.', 'Já nos vimos? Talvez eu tivesse outra cara.'),
  'c.again2': s('You look hard for your words. I am looking for something else.', 'Você procura bem as palavras. Eu procuro outra coisa.'),
  'c.gift': s('Take a leaf with you. Both hands, if you please.', 'Leve uma folha. Com as duas mãos, por favor.'),
  'c.one': s('Both. It is a leaf, not small change.', 'As duas. Isto é uma folha, não é troco.'),
  'c.pass': s('Go gently. The path gets there.', 'Vá com calma. A trilha chega.'),
  'c.rep': s('Second-hand, and me in my good coat.', 'Palavra usada, e eu com a roupa boa.'),
  'c.false': s('It was a small lie. Still.', 'Foi uma mentira pequena. Ainda assim.'),
  'c.ok': s('Asking is already a good deal.', 'Pedir já é muito.'),
  'c.hint': s('What I grow is a fair subject too.', 'O que eu planto também serve de assunto.'),

  'd.nose': s('They smell things before I do.', 'Eles sentem o cheiro antes de mim.'),
  'd.cap': s('It is oak. Good for rain and for soup.', 'É de carvalho. Serve para chuva e para sopa.'),
  'd.tail': s('I did it to remember something. I forget what.', 'Fiz isso para lembrar uma coisa. Esqueci qual.'),
  'd.again1': s('Nobody had ever said that about me.', 'Nunca tinham dito isso de mim.'),
  'd.again2': s('Say it again. No, don’t. Once is the rule.', 'Fale de novo. Não, não fale. É uma vez só.'),
  'd.ask': s('Is that cabbage? Is it for me?', 'Isso é repolho? É para mim?'),
  'd.wait': s('I can wait. I have waited longer than this.', 'Eu espero. Já esperei mais do que isso.'),
  'd.pass': s('That was very good. Hold on, I will get the branch.', 'Estava ótimo. Espere aí, que eu levanto o galho.'),
  'd.rep': s('That word has been chewed already.', 'Essa palavra já veio mastigada.'),
  'd.false': s('That must be my cousin.', 'Deve ser um primo meu.'),
  'd.ok': s('All right. It happens when one is hungry.', 'Tudo bem. Com fome acontece.'),
  'd.hint': s('There is something odd about my tail. I am only saying.', 'Meu rabo tem uma coisa diferente. Só estou dizendo.'),

  'e.skull': s('Thank you. People usually run at that part.', 'Obrigado. Nessa parte costumam correr.'),
  'e.plume': s('There are a lot of them. I began on Tuesday.', 'São muitas. Comecei na terça.'),
  'e.nest': s('Keep your voice down. They hatch on Sunday.', 'Fale baixo. Eles nascem no domingo.'),
  'e.again1': s('This time you did not even shake.', 'Desta vez você nem tremeu.'),
  'e.again2': s('Keep that up and I shall be vain.', 'Continue assim e eu fico vaidoso.'),
  'e.pass': s('I will pull my paws in. Go by.', 'Eu encolho as patas. Passe.'),
  'e.rep': s('I heard that one from here, when you said it back there.', 'Essa eu ouvi daqui, quando você disse lá atrás.'),
  'e.false': s('I don’t have that. I would like to.', 'Não tenho isso. Queria ter.'),
  'e.rude': s('That is true. It did not need saying.', 'É verdade. Não precisava dizer.'),
  'e.title': s('A title sticks as well. Take it off me, please.', 'Título também gruda. Tire de mim, por favor.'),
  'e.ok': s('It has passed. It hardly hurt.', 'Já passou. Doeu pouco.'),
  'e.hint': s('I have lodgers up here. Have a look.', 'Tenho hóspedes aqui em cima. Repare.'),

  'f.ears': s('It is new. I woke up with it.', 'É nova. Acordei com ela.'),
  'f.pock': s('I have been through all four, and now I begin again.', 'Já olhei nos quatro, e agora começo de novo.'),
  'f.cup': s('It is for two. I know you can’t. I like to see it poured.', 'É para dois. Sei que você não pode. Gosto de ver servido.'),
  'f.again1': s('Another one. People must have told me a great many, before.', 'Mais uma. Já devem ter me dito muitas, antes.'),
  'f.again2': s('That will do very nicely. I will try to keep it.', 'Essa me serve bem. Vou tentar guardar.'),
  'f.ask': s('My name still tasted of blackberries. That was a while ago. How is yours these days?', 'O meu nome ainda tinha gosto de amora. Faz tempo. E o seu, como anda?'),
  'f.typed': s('Don’t finish it. Please. I hear far too well.', 'Não termine. Por favor. Eu escuto bem demais.'),
  'f.kept': s('Of course. Keep it safe. I did not manage to keep mine.', 'Claro. Guarde bem. Eu não soube guardar o meu.'),
  'f.war': s('We helped people from your side, in a war against a factory. Then they took our names.', 'Ajudamos gente do seu lado, numa guerra contra uma fábrica. Depois levaram os nossos nomes.'),
  'f.pass': s('The well is just there. Good night.', 'O poço é logo ali. Boa noite.'),
  'f.rep': s('That one is worn out. I know a worn word when I hear it.', 'Essa está gasta. Eu conheço palavra gasta.'),
  'f.false': s('Look at me properly. I am trying to do the same.', 'Olhe bem para mim. Eu também ando tentando.'),
  'f.ok': s('You apologise properly. That is rare where you come from.', 'Você pede desculpas direito. É raro do lado de lá.'),
  'f.hint': s('My pockets, for example. Look at the state of them.', 'Os meus bolsos, por exemplo. Veja como estão.'),
} satisfies Record<string, Text>
export type SayKey = keyof typeof SAY
/** On the second visit nobody repeats what they said about the same thing. */
export const has = (k: string): k is SayKey => k in SAY
/** The part a hint points at. */
export const HINT: Record<Who, string> = { a: 'skirt', b: 'vest', c: 'bed', d: 'tail', e: 'nest', f: 'pock' }

/** What the visitor says. Rotates: not even an apology comes out the same twice in a row. */
export const SORRY = [
  x('I’m sorry. I spoke without looking.', 'Desculpe. Falei sem olhar.'),
  x('Forgive me. I will look again.', 'Perdão. Vou olhar de novo.'),
  x('That was careless of me.', 'Foi descuido meu.'),
  x('I beg your pardon.', 'Peço que me perdoe.'),
  x('I didn’t mean it that way.', 'Não foi por mal.'),
]
export const NOTHANKS: Record<Birth, Text> = {
  first: x('Thank you. It isn’t for me to carry.', 'Agradeço a moeda. Não posso levar.'),
  middle: x('Thank you, that is kind. I must go on.', 'Agradeço o carinho. Preciso seguir.'),
  last: x('Thank you. I will stay on my feet.', 'Agradeço a almofada. Fico de pé.'),
}
export const TAKE: Record<Birth, Text> = {
  first: x('Take the coin', 'Pegar a moeda'),
  middle: x('Stay a little', 'Ficar um pouco'),
  last: x('Sit down', 'Sentar'),
}
export const GIVEBACK: Record<Birth, Text> = {
  first: x('Give it back, with thanks', 'Devolver e agradecer'),
  middle: x('Say thank you and go', 'Agradecer e ir'),
  last: x('Get up, with thanks', 'Levantar e agradecer'),
}
export const KEEP = [
  x('I would rather not say.', 'Prefiro não dizer.'),
  x('What a kind question. I can’t.', 'Que pergunta gentil. Não posso.'),
  x('I’m sorry, it is put away.', 'Desculpe, está guardado.'),
]

export const T = {
  place: x('Birth order', 'Lugar entre os irmãos'),
  ends: x('Words for the end of the verse', 'Palavras para o fim do verso'),
  toFire: x('Give the word to the fire', 'Entregue a palavra ao fogo'),
  noFit: x('It has to rhyme with the end of the fire’s line.', 'Precisa rimar com o fim do verso do fogo.'),
  chimney: x('The chimney opens, and a ladder comes down.', 'A chaminé se abre, e desce uma escada.'),
  climb: x('Climb the ladder', 'Subir pela escada'),
  walk: x('Hold to walk', 'Segure para andar'),
  step: x('Take a step', 'Dar um passo'),
  shut: x('Behind you there are only trees now.', 'Atrás de você já é só árvore.'),
  look: x('Touch what you notice', 'Toque no que você reparar'),
  leaves: x('Words you found', 'Palavras achadas'),
  dry: x('already used', 'já usada'),
  say: x('Say it', 'Dizer'),
  need: x('Say who it is, too', 'Diga também quem é'),
  need2: x('And one thing you noticed', 'E uma coisa que você reparou'),
  both: x('Hold with both hands', 'Segure com as duas mãos'),
  give: x('Hold out the cabbage leaf', 'Oferecer a folha de repolho'),
  cabbage: x('A cabbage leaf', 'Uma folha de repolho'),
  field: x('Your name', 'O seu nome'),
  gone: x('The fire took the letter in time.', 'O fogo apagou a letra a tempo.'),
  well: x('Climb down the well', 'Descer pelo poço'),
  fire: x('Come closer to the fire', 'Chegar perto do fogo'),
  over: x('That was the walk. Touch the fire to go again.', 'O passeio acabou. Toque no fogo para ir outra vez.'),
  hush: x('One by one they appear in the flames, each doing what you noticed. None of them is called anything.', 'Um por um, eles aparecem nas chamas, fazendo o que você reparou. Ninguém é chamado de nada.'),
}
/** For a screen reader, what a place to touch is. */
export const PART: Record<string, Text> = {
  who: x('Whoever is in the way', 'Quem está no caminho'), hair: x('The hair', 'O cabelo'), broom: x('What the hands are doing', 'O que as mãos fazem'), skirt: x('The clothes', 'A roupa'),
  hat: x('Above the head', 'Em cima da cabeça'), eyes: x('The eyes', 'Os olhos'), vest: x('The chest', 'O peito'), ears: x('The ears', 'As orelhas'), pipe: x('The mouth', 'A boca'), bed: x('Down by the feet', 'Perto dos pés'),
  nose: x('The nose', 'O nariz'), cap: x('On the head', 'Na cabeça'), tail: x('Behind', 'Atrás'), skull: x('The face', 'O rosto'), plume: x('The coat', 'A pelagem'), nest: x('Up high', 'No alto'), pock: x('The coat pockets', 'Os bolsos'), cup: x('What is on the table', 'O que está na mesa'),
}
export const HERE: Text[] = [
  x('Answer the fire, then walk. Whoever is in the way has to be described to their face, kindly and truly.', 'Responda ao fogo e ande. Quem estiver na passagem precisa ser descrito, com gentileza e sem mentira.'),
  x('Touch somebody to notice things: each one drops a leaf with a word. Put two or three leaves together and say them. A word that was used dries up.', 'Toque em alguém para reparar nas coisas: cada uma solta uma folha com uma palavra. Junte duas ou três folhas e diga. A palavra usada seca.'),
  x('Keyboard: Tab goes through everything, Enter picks a leaf, Space says it. The up arrow walks. For both hands, hold F and J together, or Space for a second.', 'Teclado: Tab passa por tudo, Enter pega a folha, Espaço diz. A seta para cima anda. Para as duas mãos, segure F e J juntos, ou Espaço por um segundo.'),
]
