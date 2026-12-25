// What people say in the corridor when something happens there (walk-events.ts). ../pesquisa/falas/walk.json is made
// from this list: change a line here and there together. The facts are each file's; the people are ours.
export type Say = [who: string, en: string, pt: string]
export const LINES: Record<string, Say> = {
  // 018: 200% of each bounce; loose, everybody goes into another room and shuts the door; kept in a padded box
  '018.loose': ['Teo', 'Catch that ball! Every time it hits the floor it goes twice as high!', 'Segura essa bola! Cada vez que ela bate no chão, sobe o dobro!'],
  '018.high': ['Teo', 'Too late, let it go! Get behind a door!', 'Agora já era, larga! Entra numa porta!'],
  '018.held': ['Teo', 'You have it? Do not let go. The box is here with me.', 'Pegou? Não solta. A caixa está aqui comigo.'],
  '018.box': ['Teo', 'Padding on all six sides. Thank you. I had only opened it to look.', 'Espuma dos seis lados. Obrigado. Eu só tinha aberto para olhar.'],
  '018.gone': ['Teo', 'It took the lift. It must be on minus three by now. I will tell Nilo to duck.', 'Pegou o elevador. Já deve estar no menos três. Vou avisar o Nilo para se abaixar.'],
  // 085: no voice, she writes; crosses between sheets that touch; takes the style of the picture; no paper leaves her room
  '085.lost': ['Inês', 'That is Cassy! Somebody carried a sheet out of her room. She only crosses when paper touches paper.', 'É a Cassy! Alguém saiu da sala dela com uma folha. Ela só atravessa quando papel encosta em papel.'],
  '085.home': ['Inês', 'White pad, page one. No paper leaves her room, that is the rule. The walk stays between us.', 'Bloco branco, página um. Nenhum papel sai da sala dela, essa é a regra. O passeio fica entre a gente.'],
  // Eta-10, "See No Evil": what hurts just by being looked at
  'eta.face': ['Eta-10', 'Eta-10 coming through. Face to the wall, please. What we are carrying hurts whoever looks at it.', 'Eta-10 passando. Rosto na parede, por favor. O que a gente leva machuca quem olha.'],
  'eta.thanks': ['Eta-10', 'All clear. Thank you for not looking.', 'Liberado. Obrigado por não olhar.'],
  'eta.bag': ['Eta-10', 'You looked. Breathe. The bag stays on until the shape is gone from your eyes.', 'Você olhou. Respira. O saco fica na cabeça até o desenho sair dos seus olhos.'],
  'eta.off': ['Nei', 'Better? They keep a drawer full of those bags.', 'Melhorou? Eles têm uma gaveta cheia desses sacos.'],
  // 2295: active within two metres of somebody with a failing organ; sews a new one from cloth nearby, or from itself
  '2295.ill': ['Lia', 'Just let me sit for a minute. It is my heart again.', 'Só me deixa sentar um minuto. É o coração, de novo.'],
  '2295.nilo': ['Nilo', 'The bear came to her by itself. It needs cloth. Any cloth.', 'O urso veio sozinho até ela. Ele precisa de pano. Qualquer pano.'],
  '2295.new': ['Lia', 'Did I sleep? It is beating. It feels brand new.', 'Eu dormi? Está batendo. Parece novinho.'],
  '2295.coat': ['Nilo', 'Your coat, was it not? She will be warm for the rest of her life.', 'Era o seu casaco, não era? Ela vai andar quentinha pelo resto da vida.'],
  '2295.self': ['Nilo', 'It used a piece of itself. It always does, when nobody has any cloth. I am leaving some scraps here.', 'Usou um pedaço dele mesmo. Sempre faz isso quando ninguém tem pano. Vou deixar uns retalhos aqui.'],
  // 895: within fifty metres cameras show what is not there; whoever is in the room sees nothing; three people were lost
  '895.who': ['Bia', 'There is a camera on in your corridor. Who is that beside you?', 'Tem uma câmera ligada aí no seu corredor. Quem é essa pessoa do seu lado?'],
  '895.nobody': ['Bia', 'Nobody? Then it is the coffin in 895. Up to fifty metres away, every camera makes things up. Pull the plug.', 'Ninguém? Então é o caixão do 895. Até cinquenta metros dele, toda câmera inventa coisa. Tira da tomada.'],
  '895.off': ['Bia', 'Thank you. We lost three people before we learned: near 895 nobody looks through a screen.', 'Obrigada. A gente perdeu três pessoas até aprender: perto do 895, ninguém olha por tela.'],
  // 055: what it is slips from memory and from paper; what it is not stays; no guard at its door
  '055.what': ['Rosa', 'What were you writing there?', 'O que você estava escrevendo aí?'],
  '055.round': ['Rosa', 'It is not round. What is not round? Oh. Right. Good thing you wrote it down.', 'Não é redondo. O que não é redondo? Ah. Isso. Ainda bem que você anotou.'],
}
export const UI = {
  en: { catch: 'Catch the ball', hide: 'Get behind a door', carry: 'Put it in Teo’s box', sheet: 'Hold your sheet against hers', poster: 'Touch the poster with the sheet', give: 'Give the sheet to Inês', wall: 'Face the wall', peek: 'Look back', coat: 'Give the bear your coat', around: 'Look around you', plug: 'Pull the plug', is: 'Write down what it is', isnt: 'Write down what it is not', nobody: 'Nobody.', c1: 'Hi! Are you going that way? Take me.', c2: 'I like walking!', c3: 'Look, I am a poster!', c4: 'Thank you for the walk.', c5: 'Not the lift. I am not allowed.', card: 'Here you faced the wall. Thank you. Eta-10', scraps: 'Scraps for the bear', dont: 'Do not switch on', door: 'The door next to this one', l1: 'It is', l2: 'I saw it. It looks like', not: 'It is not round.', me: 'My handwriting. I have been here before.', t018: 'SCP-018 is a red ball in a box beside Teo', tCassy: 'Cassy waves from a white pad beside Inês' },
  'pt-BR': { catch: 'Pegar a bola', hide: 'Entrar numa porta', carry: 'Guardar na caixa do Teo', sheet: 'Encostar a sua folha na dela', poster: 'Encostar a folha no cartaz', give: 'Entregar a folha para a Inês', wall: 'Virar para a parede', peek: 'Olhar para trás', coat: 'Dar o seu casaco para o urso', around: 'Olhar em volta', plug: 'Tirar da tomada', is: 'Anotar o que é', isnt: 'Anotar o que não é', nobody: 'Ninguém.', c1: 'Oi! Você vai para lá? Me leva.', c2: 'Eu adoro andar!', c3: 'Olha, virei cartaz!', c4: 'Obrigada pelo passeio.', c5: 'No elevador, não. Eu não posso.', card: 'Aqui você virou para a parede. Obrigado. Eta-10', scraps: 'Retalhos para o urso', dont: 'Não ligar', door: 'A porta aqui do lado', l1: 'É', l2: 'Eu vi. Parece', not: 'Não é redondo.', me: 'A letra é minha. Eu já estive aqui.', t018: 'O SCP-018 é uma bola vermelha numa caixa ao lado do Teo', tCassy: 'A Cassy acena de um bloco branco ao lado da Inês' },
}
