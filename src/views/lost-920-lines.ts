// What Mr. Lost says, in both languages. The same words are in pesquisa/falas/920.json, key 920.<name>.
import type { Text } from '../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export type Dir = 'left' | 'right' | 'up' | 'down'
export const LINES = {
  // he turns up
  first: x('Hi. Did you come for this one too?', 'Oi. Você também veio atrás deste aqui?'),
  leaf: x('Hi again. There are woods over that way. It wasn’t there.', 'Oi de novo. Para aquele lado tem uma mata. Lá não era.'),
  snow: x('It snowed on the way. Did you get here without snow?', 'Nevou no caminho. Você chegou sem pegar neve?'),
  badge: x('You again! Did you find it?', 'Você de novo! Achou?'),
  weed: x('I came by the beach. The sand ran out and I kept going.', 'Vim pela praia. A areia acabou e eu continuei.'),
  day: x('Good to see you. I left the other day and I think I am still leaving.', 'Que bom ver você. Eu fui embora outro dia e acho que ainda estou indo.'),
  wake: x('Huh? Is this it?', 'Hã? Já é aqui?'),
  site207: x('I know this one! They built it around me. Then the staff couldn’t find it.', 'Este eu conheço! Construíram em volta de mim. Depois a equipe não achou mais.'),
  // the address was almost right
  fixed: x('Somebody wrote on my paper. Does this one mean anything to you?', 'Escreveram no meu papel. Este aqui diz alguma coisa para você?'),
  // he asks
  ask1: x('Which way would you say it is?', 'Para que lado você acha que fica?'),
  ask2: x('And from here, which way?', 'E daqui, para que lado?'),
  ask3: x('Once more. I’ll pay attention.', 'Mais uma vez. Agora eu presto atenção.'),
  // he goes
  left: x('Left. Got it. Left. Thank you, really.', 'Esquerda. Entendi. Esquerda. Obrigado mesmo.'),
  right: x('Right. Got it. Right. Thank you, really.', 'Direita. Entendi. Direita. Obrigado mesmo.'),
  up: x('Up. Got it. Up. Thank you, really.', 'Para cima. Entendi. Para cima. Obrigado mesmo.'),
  down: x('Down. Got it. Down. Thank you, really.', 'Para baixo. Entendi. Para baixo. Obrigado mesmo.'),
  same: x('That way again. You explain it well. It’s my legs.', 'De novo para lá. Você explica bem. São as minhas pernas.'),
  heart: x('This time I know it by heart.', 'Desta vez eu decorei.'),
  going: x('I’m going, I’m going!', 'Estou indo, estou indo!'),
  // he comes back
  back: x('I’m back. Or I’ve arrived? It looks like here.', 'Voltei. Ou cheguei? Parece com aqui.'),
  low: x('I went all the way up. The top comes out down here.', 'Subi até o fim. O fim sai aqui embaixo.'),
  high: x('I kept going down and came out up here.', 'Fui descendo e saí aqui em cima.'),
  peek: x('I can see you from here! Where are the stairs?', 'Daqui eu vejo você! Onde fica a escada?'),
  // on another page, the first time
  name: x('Hi, I’m Mr. Lost. It’s written on my leg. Do you know which way it is?', 'Oi, sou o Sr. Perdido. Está escrito na minha perna. Sabe para que lado é?'),
  // at the address on his paper (lost-near.ts)
  near1: x('You found it! This is the address on my paper.', 'Você achou! É o endereço do meu papel.'),
  near2: x('But every sign says the same. Turn one for me?', 'Só que todas as placas dizem o mesmo. Vira uma para mim?'),
  nearGo1: x('That way. It’s just round the corner!', 'Por ali. É logo ali!'),
  nearGo2: x('This one looks more sure of itself.', 'Esta parece ter mais certeza.'),
  nearGo3: x('This time I can feel it.', 'Desta vez eu estou sentindo.'),
  nearAsk: x('It wasn’t there. Turn another?', 'Lá não era. Vira outra?'),
  nearDown: x('Now it points down. Then it’s here!', 'Agora ela aponta para baixo. Então é aqui!'),
  nearSit: x('I’ll wait for the staff. They must be nearly here.', 'Vou esperar a equipe. Eles já devem estar chegando.'),
  nearUp: x('Oh. It changed again.', 'Ué. Mudou de novo.'),
  // the visitor says nothing
  point: x('You can just point. That way, or that way.', 'Pode só apontar. Para lá, ou para lá.'),
  stroll: x('No hurry. I’ll have a look around.', 'Sem pressa. Vou dar uma volta.'),
  round: x('I went all the way round. I’ll wait here, if this is here.', 'Dei a volta toda. Vou esperar aqui, se aqui for aqui.'),
  // the visitor wants to talk
  chat1: x('Mr. Lost. It says so on my leg, so it must be right.', 'Sr. Perdido. Está escrito na minha perna, então deve estar certo.'),
  chat2: x('They built a Site around me once. Nice people. They couldn’t find the Site.', 'Uma vez construíram um Sítio em volta de mim. Gente boa. Não achavam mais o Sítio.'),
  chat3: x('I crossed a desert without meaning to. And a sea. The sea took longer.', 'Atravessei um deserto sem querer. E um mar. O mar demorou mais.'),
  chat4: x('Some people follow me by satellite. I wave.', 'Tem um pessoal que me acompanha por satélite. Eu aceno.'),
  chat5: x('Careful. People who stop to chat end up coming along, and then we are two.', 'Cuidado. Quem para e conversa acaba vindo junto, e aí somos dois.'),
  // the visitor goes along
  join: x('Of course. I like the company.', 'Claro. Eu gosto de companhia.'),
  there1: x('Nice place. Not this one either.', 'Bonito. Também não é aqui.'),
  there2: x('This one has a door. We’re getting closer.', 'Este tem porta. Estamos chegando perto.'),
  there3: x('Were you looking for this? I wasn’t.', 'Era isto que você procurava? Eu, não.'),
} satisfies Record<string, Text>
export type LineId = keyof typeof LINES
/** What is written on his paper. The two addresses made of these words have a page of their own (lost-near.ts). */
export const PAPER = x('It’s just round the corner. You can’t miss it.', 'É logo ali. Não tem erro.')
export const isNear = (page: string) => /^\/(logo-ali|(just-)?round-the-corner)$/i.test(page)

export const UI = {
  who: x('A man in a green hoodie', 'Um homem de moletom verde'),
  man: x('The man in the green hoodie. Enter to talk, arrow keys to point the way.', 'O homem de moletom verde. Enter conversa, as setas do teclado apontam um lado.'),
  left: x('Point left', 'Apontar para a esquerda'),
  right: x('Point right', 'Apontar para a direita'),
  up: x('Point up', 'Apontar para cima'),
  down: x('Point down', 'Apontar para baixo'),
  join: x('Go along with him', 'Ir junto com ele'),
  note: x('Pick up the paper he dropped', 'Pegar o papel que ele deixou cair'),
  noteOff: x('Put the paper down', 'Largar o papel'),
  near: x('near here', 'perto daqui'),
  mine: x('Mr. Lost, a Little Mister ® by Dr. Wondertainment', 'Sr. Perdido, um Pequeno Senhor ® do Dr. Wondertainment'),
  sign: x('A sign reads “Site-207, this way”. It has three arrows, each to a different side. There is a lunch box on the floor.', 'Uma placa diz “Site-207, por aqui”. Ela tem três setas, cada uma para um lado. No chão há uma marmita.'),
  this: x('this way', 'por aqui'),
  site: x('SITE-207', 'SITE-207'),
  gone: x('He has gone.', 'Ele foi embora.'),
}
/** The credit, under the stage. */
export const CREDIT = {
  en: ['The man is SCP-920, from “Mr. Lost” by Salman Corbette, SCP Wiki, under CC BY-SA 3.0. Meeting him here, the paper and what he says are an SCPVerse creation.', 'His file'],
  'pt-BR': ['O homem é o SCP-920, de “Mr. Lost”, de Salman Corbette, da SCP Wiki, sob CC BY-SA 3.0. O encontro nesta página, o papel e as falas são criação do SCPVerse.', 'A ficha dele'],
}
