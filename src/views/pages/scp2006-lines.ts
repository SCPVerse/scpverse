// SCP-2006: what it shouts, what it asks, and what may be answered. The article gives the gorilla suit with a helmet, the
// acting course, the bad film every month, and its good manners after a scare. The rest of the talk is ours.
import type { Text } from '../../ui/scp-page'
import type { Act } from './scp2006-cast'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** The colours of each poster: ground, second, third, ink. */
export const POSTER: Record<Act, { c: [string, string, string, string]; line: Text; long: number }> = {
  roman: { c: ['#ffd21f', '#e8402a', '#1f8f8a', '#2b1a12'], line: x('Tremble, human! I am the great Ro-Man!', 'Trema, humano! Eu sou o grande Ro-Man!'), long: 2.2 },
  crab: { c: ['#3fb8c4', '#ffd21f', '#e8402a', '#0f2a33'], line: x('I will pinch your city! One street at a time!', 'Vou beliscar a sua cidade! Uma rua de cada vez!'), long: 2.5 },
  salad: { c: ['#ff9a3d', '#2c6e35', '#ffe9a8', '#2b1a12'], line: x('This time the salad eats you!', 'Desta vez é a salada que come você!'), long: 1.9 },
  plates: { c: ['#5b4bb0', '#ffe25a', '#ff7a8a', '#ffffff'], line: x('Surrender, Earth! We brought our own plates!', 'Renda-se, Terra! Trouxemos os nossos próprios pratos!'), long: 2.7 },
  count: { c: ['#e84a5f', '#25232d', '#ffd21f', '#25232d'], line: x('I want to drink your… hold on… your orange juice!', 'Quero beber o seu… espera aí… o seu suco de laranja!'), long: 2.9 },
  own: { c: ['#ffd21f', '#e84a5f', '#3fb8c4', '#2b1a12'], line: x('I am everything! At once! And I am on wheels!', 'Eu sou tudo! Ao mesmo tempo! E tenho rodinhas!'), long: 2.8 },
}
export const SCREAM = { good: [x('Ha ha! It is only me, doc! I got you, right?', 'Ha ha! Sou só eu, doc! Peguei você, hein?'), x('You should see your face! Easy, easy. It was me the whole time.', 'Você tinha que ver a sua cara! Calma, calma. Era eu o tempo todo.'), x('Still got it! Breathe, doc, breathe.', 'Continuo bom nisso! Respira, doc, respira.')] }
/** What it makes of a bad performance. It cannot tell small differences in how people feel, so a weak scream still
 * counts, and it explains it to itself. It only notices when there is no scream at all, or when there is far too much. */
export const BAD = {
  early: x('Hey! I have not jumped yet! How did you know?', 'Ei! Eu ainda nem pulei! Como você sabia?'),
  none: x('…Doc? I jumped. You are supposed to do the thing.', '…Doc? Eu pulei. Agora é a sua parte.'),
  short: x('Ha! You lost your voice! It was so good that the scream got stuck!', 'Ha! Perdeu a voz! Foi tão bom que o grito entalou!'),
  late: x('You froze first! I love it when they freeze first!', 'Você congelou primeiro! Adoro quando congelam primeiro!'),
  long: x('Whoa, still going? That good? Which part was it? No, tell me, this is important.', 'Opa, ainda? Foi tão bom assim? Que parte foi? Não, me conta, isso é importante.'),
  same: x('The hands again! That one is a classic. Classics work!', 'As mãos de novo! Essa é clássica. Clássico funciona!'),
  still: x('You did not move a finger! You turned to stone. Like my stone!', 'Você não mexeu um dedo! Virou pedra. Que nem a minha pedra!'),
}
/** The ones it believes anyway. */
export const FOOLED = ['short', 'late', 'same', 'still']
/** Who does notice: the acting teacher, with a sheet of paper against the glass. */
export const TEACH: Record<string, Text> = {
  early: x('Too soon. It was still behind the rock.', 'Cedo demais. Ele ainda estava atrás da pedra.'),
  none: x('Scream. If nobody screams, it will go and look for another way.', 'Grite. Se ninguém gritar, ele vai procurar outro jeito.'),
  short: x('Too short. It cannot tell. I can.', 'Curto demais. Ele não percebe. Eu percebo.'),
  late: x('Late. Scream on the jump.', 'Atrasado. Grite na hora do pulo.'),
  long: x('Stop when its arms come down, or it asks which part worked.', 'Pare quando ele abaixar os braços, senão ele quer saber que parte funcionou.'),
  same: x('Same hands as last time. Try another way.', 'As mesmas mãos da outra vez. Faça de outro jeito.'),
  still: x('The hands! Move your hands.', 'As mãos! Mexa as mãos.'),
}
export const AGAIN = x('Wait, wait. Let me do it again. Look over there.', 'Espera, espera. Vou fazer de novo. Olha para lá.')

export interface Line { t: Text; /** The true one, the one that teaches it. */ real?: boolean; re: Text }
export interface Ask { q: Text; lines: Line[] }
export const ASKS: Record<string, Ask> = {
  night: { q: x('Doc, what do you do at night, when I am not there to scare you?', 'Doc, o que você faz de noite, quando eu não estou lá para assustar?'), lines: [
    { t: x('I check under the bed. For robots.', 'Olho debaixo da cama. Para ver se tem robô.'), re: x('Ha! And there is one? I mean, there could be one. I am writing that down.', 'Ha! E tem? Quer dizer, podia ter. Vou anotar.') },
    { t: x('I lie awake. I do the sums again.', 'Fico sem dormir. Refaço as contas.'), real: true, re: x('…Numbers? Numbers do that? Without any costume?', '…Números? Números fazem isso? Sem fantasia nenhuma?') },
    { t: x('I practise running down stairs.', 'Treino descer escada correndo.'), re: x('Smart. Monsters are terrible on stairs. I am, at least.', 'Esperto. Monstro é péssimo de escada. Eu, pelo menos, sou.') }] },
  phone: { q: x('Yesterday the phone rang and you sat down before you picked it up. What was in the phone?', 'Ontem o telefone tocou e você se sentou antes de atender. O que tinha no telefone?'), lines: [
    { t: x('A bat. A small one.', 'Um morcego. Pequeno.'), re: x('In the PHONE? Oh, that is good. That is so good.', 'No TELEFONE? Nossa, essa é boa. Essa é muito boa.') },
    { t: x('A wrong number. From Mars.', 'Era engano. De Marte.'), re: x('They always call at dinner time. I have seen it in four films.', 'Eles sempre ligam na hora do jantar. Vi isso em quatro filmes.') },
    { t: x('It was the hospital.', 'Era do hospital.'), real: true, re: x('Hospital. And you sat down first. So it starts before the voice.', 'Hospital. E você se sentou antes. Então começa antes da voz.') }] },
  whisper: { q: x('In the film everybody shouts. In the corridor, when the red light comes on, nobody shouts. They go quiet. Why?', 'No filme todo mundo grita. No corredor, quando acende a luz vermelha, ninguém grita. Ficam quietos. Por quê?'), lines: [
    { t: x('Because then it is real.', 'Porque aí é de verdade.'), real: true, re: x('Quiet is the real one. I had it backwards.', 'O de verdade é quieto. Eu estava fazendo ao contrário.') },
    { t: x('Sore throats. From screaming at your films.', 'Dor de garganta. De tanto gritar nos seus filmes.'), re: x('Oh no. Is it the crab? It is the crab. I will bring them honey.', 'Ah, não. Foi o caranguejo? Foi o caranguejo. Vou levar mel para eles.') },
    { t: x('It is the light of the soup machine.', 'É a luz da máquina de sopa.'), re: x('And everyone goes to look. Of course. Soup.', 'E todo mundo vai ver. Claro. Sopa.') }] },
  wallet: { q: x('You looked at the picture in your wallet and not at me. Is that one scarier?', 'Você olhou para a foto da carteira, e não para mim. Essa daí assusta mais?'), lines: [
    { t: x('That is my aunt. She bites.', 'É a minha tia. Ela morde.'), re: x('Can I meet her? For professional reasons.', 'Posso conhecer? Por motivos profissionais.') },
    { t: x('No. That is someone who is not here any more.', 'Não. É uma pessoa que não está mais aqui.'), real: true, re: x('Not here. So it is a picture of nothing being there. And it works every time you look.', 'Não está. Então é a foto de um lugar vazio. E funciona toda vez que você olha.') },
    { t: x('It is a coupon for a pizza.', 'É um cupom de pizza.'), re: x('A pizza! With the face of a man? Horrible. Wonderful.', 'Uma pizza! Com cara de gente? Que horror. Que maravilha.') }] },
  part: { q: x('Which part got you? Tell me the exact part and I will do only that part.', 'Que parte pegou você? Me diz a parte exata, que eu faço só ela.'), lines: [
    { t: x('The wheels. You could be ANYWHERE.', 'As rodinhas. Você pode estar em QUALQUER lugar.'), re: x('I knew the wheels were worth it!', 'Eu sabia que as rodinhas valiam a pena!') },
    { t: x('When you did not say anything, just for a second.', 'Quando você não falou nada, por um segundo.'), real: true, re: x('…', '…') },
    { t: x('All of it. Do not leave anything out.', 'Tudo. Não tire nada.'), re: x('A professional answer. Thank you, doc.', 'Resposta de profissional. Obrigado, doc.') }] },
}
export const HUSHED = x('You went quiet, doc. That is new. Do that again?', 'Você ficou quieto aí, doc. Isso é novo. Faz de novo?')

export interface Film { id: string; act: Act | null; can: Text; year: string; cards: Text[] }
export const FILMS: Film[] = [
  { id: 'salad', act: 'salad', can: x('The Salad That Walked', 'A Salada que Andava'), year: '1957', cards: [x('Professor! The lettuce has gone out!', 'Professor! A alface saiu de casa!'), x('It has learned to use the lift!', 'Ela aprendeu a usar o elevador!'), x('Quick, the vinegar!', 'Rápido, o vinagre!')] },
  { id: 'plates', act: 'plates', can: x('Plates from Beyond Space', 'Pratos do Além Espaço'), year: '1954', cards: [x('General, they are flying in a set of six!', 'General, eles voam em jogo de seis!'), x('One of them is chipped. They are furious.', 'Um deles lascou. Estão furiosos.'), x('Nobody move. Nobody wash anything.', 'Ninguém se mexe. Ninguém lava nada.')] },
  { id: 'count', act: 'count', can: x('The Vampire Who Rented Upstairs', 'O Vampiro do Andar de Cima'), year: '1961', cards: [x('He pays on time. That is how I knew.', 'Ele paga em dia. Foi aí que eu percebi.'), x('Your teeth, Count! They fell in the soup!', 'Os dentes, Conde! Caíram na sopa!'), x('The sun! Somebody painted the sun!', 'O sol! Alguém pintou o sol!')] },
  { id: 'news', act: null, can: x('(no label)', '(sem etiqueta)'), year: '1962', cards: [x('An empty street, in the middle of the day.', 'Uma rua vazia, no meio do dia.'), x('A siren. A door with a shoe in it, holding it open.', 'Uma sirene. Uma porta com um sapato segurando.'), x('Nobody in this film is acting.', 'Ninguém neste filme está atuando.')] },
]
/** What the acting teacher writes on the certificate, from what was actually done. */
export const NOTE = {
  up: x('Hands to the face: classic. It never fails.', 'Mãos no rosto: um clássico. Nunca falha.'), side: x('The raised arm would convince anybody.', 'O braço na frente convence qualquer um.'), down: x('Nice stumble. You did not look for the chair first.', 'Belo tropeço. E sem procurar a cadeira antes.'),
  clean: x('It believed every scream. So did I.', 'Ele acreditou em todos os gritos. Eu também.'), some: x('It believed all of them. I would not have believed one or two.', 'Ele acreditou em todos. Em um ou dois eu não acreditaria.'), rough: x('It believes anybody, for now. We train for the day it learns to tell.', 'Por enquanto ele acredita em qualquer um. A gente treina para o dia em que ele souber ver a diferença.'),
  none: x('And you never once told it the truth. That was the hard part.', 'E em nenhum momento você contou a verdade para ele. Essa era a parte difícil.'), one: x('One line in your script was true. It wrote that line down. We are changing the subject every day until it forgets.', 'Uma fala do seu roteiro era verdade. Ele anotou essa fala. Estamos mudando de assunto todo dia, até ele esquecer.'),
}
