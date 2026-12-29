// SCP-4205 to read: Wade, at home at night, talking to his father from window to window. The page is the dark wall of the house and
// only the panes have light. The two eyes stay at one place of the screen and are seen only through glass; the words are always
// beside them, so the page is read out of the corner of the eye. Between the windows of the house come the ones of the dead,
// because they are the report he cannot finish. The pane of the front door has no eyes: he says so once, in passing, and nothing
// explains it before the end. Kept for the end, in another voice and in daylight: that he died, the 37, the lead, and Fargo.
// Two sources that disagree: what Wade says is what he believes, and the final file wins (r4205 never says the exception as fact).
// Cut: the case with a child, the order to kill who survives, the window he wants to jump from, the insults. No broken letters here.
import './r4205.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { birds, blind, cake, car, day, inks, pane, phone, shards, water, wipers } from './r4205-glass'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('In the Eyes of the Beholder', 'Nos olhos de quem vê'),
  livingA: [
    x('Dad, there are two amber eyes in the glass of the living room window.', 'Pai, tem dois olhos cor de âmbar no vidro da sala.'),
    x('It’s me, Wade. At work the eyes have a number, SCP-4205. It is the first file the Foundation ever gave me, and I wanted it to be the best one they have.', 'Sou eu, o Wade. No serviço os olhos têm um número, SCP-4205. É a primeira ficha que a Fundação me deu, e eu queria que fosse a melhor de todas.'),
    x('I had spent three months reading everybody else’s. Some are frightening. One is about a jar that makes insects speak Spanish.', 'Passei três meses lendo as dos outros. Algumas dão medo. Uma é de um pote que faz inseto falar espanhol.'),
  ],
  livingB: [
    x('Other people looked and died on the spot. I looked, and I am still here.', 'Outras pessoas olharam e morreram na hora. Eu olhei e estou aqui.'),
    x('My lamp broke. I have been in front of the computer they lent me for seven hours, with only the light of the screen. At night I write to you, as if we were talking.', 'Minha luminária quebrou. Estou há sete horas na frente do computador que me emprestaram, só com a luz da tela. De noite eu escrevo para você, como se a gente conversasse.'),
  ],
  f99A: [
    x('It was 11 December 1992. I was in the observation room, and they appeared in the reinforced glass that looks into interrogation room F99. The camera recorded them too.', 'Foi em 11 de dezembro de 1992. Eu estava na sala de observação, e eles apareceram no vidro reforçado que dá para a sala de interrogatório F99. A câmera também gravou.'),
    x('I went back over two years of tapes and found six cases before mine. They all died. Why not me?', 'Revi dois anos de gravações e achei seis casos antes do meu. Todos morreram. Por que eu não?'),
  ],
  f99B: [
    x('My boss, Dr. Mark Forsyth, turned my file down. It was sloppy, and I had made up a “threat level”. By mistake, a piece of this diary had been left at the start of it. He wrote that I had shown I have potential, and that now I must live up to it.', 'Meu chefe, o Dr. Mark Forsyth, recusou a ficha. Estava malfeita, e o “nível de ameaça” eu tinha inventado. Por engano, um pedaço deste diário ficou no começo dela. Ele escreveu que eu já mostrei que tenho potencial, e que agora faça jus a ele.'),
    x('I wrote another one in anger and nearly sent it. Mark helped me for years at university. Letting him down is what scares me most. I studied chemistry, Dad. No class covered eyes that glow in glass and kill.', 'Escrevi outra com raiva e quase mandei. O Mark me ajudou durante anos na faculdade. Decepcionar o Mark é o que mais me assusta. Eu estudei química, pai. Nenhuma aula tratou de olhos que brilham no vidro e matam.'),
  ],
  genaA: [
    x('The first was a man called Gena, an envoy of another group, the Global Occult Coalition. On 5 January 1990 he was waiting in a room at Site-19, one of the Foundation’s bases. The eyes watched him from this one-way mirror for about eight minutes before he noticed. When he looked, he died.', 'O primeiro foi um homem chamado Gena, enviado de outro grupo, a Coalizão Oculta Global. Em 5 de janeiro de 1990 ele esperava numa sala do Site-19, uma das bases da Fundação. Os olhos ficaram uns oito minutos neste espelho falso, olhando para ele, até ele notar. Quando olhou, morreu.'),
  ],
  genaB: [
    x('His death opened a crisis between the two groups.', 'A morte dele abriu uma crise entre os dois grupos.'),
    x('The bodies of the dead are unharmed. The brain looks as if it had taken an electric shock. I think the eyes only come to people who are alone, so I wrote that every room must always have two people in it.', 'O corpo dos mortos fica intacto. O cérebro parece ter levado um choque elétrico. Eu acho que os olhos só vêm para quem está só, então escrevi que toda sala precisa ter sempre duas pessoas.'),
  ],
  lornaA: [
    x('Lorna Michaels was learning to cook at Site-11. On 18 March 1990 she stayed late, without permission, to bake a birthday cake for her three-year-old daughter.', 'Lorna Michaels aprendia a cozinhar no Site-11. Em 18 de março de 1990 ela ficou até mais tarde, sem licença, para assar o bolo de aniversário da filha de três anos.'),
  ],
  lornaB: [
    x('On her way out she looked for the right key on the ring, raised her eyes and saw.', 'Na saída, procurou a chave certa no molho, levantou a cabeça e viu.'),
    x('Mark will tell me to take the cake out of the report. The cake stays. I am a person, and this matters to me.', 'O Mark vai mandar tirar o bolo do relatório. O bolo fica. Eu sou gente, e para mim isso importa.'),
  ],
  marcusA: [
    x('Marcus was a janitor at Site-19. On 11 June 1990 he went down to the car park on his break and took a nap in his own car, a blue and white 1985 Dodge Charger. The man had taste.', 'Marcus era zelador do Site-19. Em 11 de junho de 1990 ele desceu para o estacionamento no intervalo e tirou um cochilo no carro dele, um Dodge Charger 1985 azul e branco. Tinha bom gosto, o homem.'),
  ],
  marcusB: [
    x('He woke up twenty minutes later, and the eyes were in the windshield. His wife was waiting at home.', 'Acordou vinte minutos depois, e os olhos estavam no para-brisa. A mulher dele esperava em casa.'),
    x('All of them had a family, Dad. And who am I?', 'Todos eles tinham família, pai. E eu, quem sou?'),
  ],
  theoA: [
    x('Adham Saidov, 11 June 1991. Pete Turei, 8 October 1992. And others. I sit down to tell what happened to them and I can’t. Where their stories should be there are only notes to myself: later, Wade. It is already later, Wade.', 'Adham Saidov, 11 de junho de 1991. Pete Turei, 8 de outubro de 1992. E outros. Eu me sento para contar o que houve com eles e não consigo. No lugar da história só tem recado para mim mesmo: depois, Wade. Já é depois, Wade.'),
  ],
  theoB: [
    x('The last name is Dr. Theodore Quale. Theo.', 'O último nome é o do Dr. Theodore Quale. O Theo.'),
    x('On 9 December he was inspecting SCP-965, a face that lives in a window, and said that it has eyes now. He did not die.', 'Em 9 de dezembro ele inspecionava a SCP-965, um rosto que mora numa janela, e disse que agora ela tem olhos. Ele não morreu.'),
    x('Dad, there is someone else. I am not alone.', 'Pai, tem mais alguém. Eu não estou só.'),
  ],
  bedA: [
    x('Last night I turned over in bed and they were in the bedroom window. I could not move.', 'Ontem, de madrugada, eu me virei na cama e eles estavam na janela do quarto. Eu não conseguia me mexer.'),
    x('It used to happen when I was little: I would wake up stiff with fear. And you teased me with the voice of the witch from The Wizard of Oz. You are not here any more. I miss you.', 'Isso me acontecia quando eu era pequeno: eu acordava duro de medo. E você ainda me provocava com a voz da bruxa do Mágico de Oz. Você não está mais aqui. Que saudade, pai.'),
  ],
  bedB: [
    x('Then I got up and tried to touch the eyes. A shiver ran all over my body, like balloons rubbed together. There is nothing in front of the glass, and nothing behind it. The eyes are inside. I don’t even know if they are eyes.', 'Depois eu me levantei e tentei tocar nos olhos. Deu um arrepio no corpo todo, como balão esfregado em balão. Na frente do vidro não tem nada, e atrás também não. Os olhos estão dentro. Nem sei se são olhos.'),
    x('I have told nobody. They would take me off the case, and this is my chance to show everyone what I can do. I am going to call Mum, and I will have to lie. I hate lying to her.', 'Não contei a ninguém. Iam me tirar do caso, e esta é a minha chance de mostrar a todos do que eu sou capaz. Vou ligar para a mãe e vou ter de mentir. Detesto mentir para ela.'),
  ],
  kitA: [
    x('I thought only you read this. The Foundation was reading it the whole time.', 'Eu achava que só você lia isto. A Fundação leu tudo, o tempo todo.'),
    x('It was three hours of hearing from Mark that I should never have graduated. He took me off SCP-4205 and sent me home. They are watching me, and I am not allowed out.', 'Foram três horas ouvindo do Mark que eu nunca devia ter me formado. Ele me tirou da SCP-4205 e me mandou para casa. Estão me vigiando, e eu não posso sair.'),
    x('Before that I found Theo. We spoke only a little. He seemed fine. I wish we had talked more: I have admired him since university.', 'Antes disso eu achei o Theo. A gente falou pouco. Ele parecia bem. Eu queria ter conversado mais: admiro o Theo desde a faculdade.'),
  ],
  kitB: [
    x('Now the eyes are here all the time. Bedroom, kitchen, living room. I swear I saw them even in my glass of water.', 'Agora os olhos estão aqui o tempo todo. Quarto, cozinha, sala. Juro que vi os dois até no copo d’água.'),
    x('They are like a tear: my sight wants to look, and my head won’t let it. I wrote that they cannot be contained, that they have no weak point, and that they must have made a mistake with me.', 'Parecem um rasgo: a vista quer olhar, e a cabeça não deixa. Escrevi que é impossível conter isso, que não tem ponto fraco, e que os olhos devem ter se enganado comigo.'),
  ],
  door: x('Just not in the front door. They don’t like that glass.', 'Só na porta da frente não. Daquele vidro eles não gostam.'),
  shardA: [
    x('If I am stuck in here with it, I may as well run tests.', 'Já que estou preso aqui com isso, vou fazendo testes.'),
    x('Flashlight: nothing. Broom handle on the glass: the shiver of static gets stronger for a few seconds. Talking: it took a while, but the thing answered. It forbade me to tell you what it said.', 'Lanterna: nada. Cabo de vassoura no vidro: o arrepio de estática aumenta por uns segundos. Conversa: demorou, mas a coisa respondeu. Ela me proibiu de contar o que disse.'),
    x('Playing ball: the window broke, and the eyes are in every shard. Touching again: no. I won’t. I won’t.', 'Jogar bola: a janela quebrou, e os olhos ficaram nos cacos. Tocar de novo: não. Eu não vou. Não vou.'),
  ],
  shardB: [
    x('I can feel it coming closer. It says that it owns me.', 'Eu sinto que ela chega mais perto. Diz que é minha dona.'),
    x('It tried to convince me that the eyes are you, Dad. I know it lies.', 'Tentou me convencer de que os olhos são você, pai. Eu sei que ela mente.'),
    x('I forgot to eat. It has only been a day, I swear.', 'Esqueci de comer. Só passou um dia, eu juro.'),
  ],
  phoneA: [
    x('I tried to call Mum and could not remember the number. I stood there with the dial tone in my ear.', 'Fui ligar para a mãe e não lembrei o número. Fiquei ali com o sinal no ouvido.'),
    x('Do you know our number, Dad? Tell me. Please.', 'Você sabe o número lá de casa, pai? Me diz. Por favor.'),
  ],
  phoneB: [
    x('Writing helps me remember. There is a person I need to find. The name starts with The. The…', 'Escrever me ajuda a lembrar. Tem uma pessoa que eu preciso achar. O nome começa com The. The…'),
    x('He must give a good hug. Why did I never tell him? Why did I never tell myself?', 'O abraço dele deve ser bom. Por que eu nunca contei a ele? Por que nunca contei nem a mim?'),
    x('Shall we go for a hike one of these days, Th…? I know a good place, close by.', 'Vamos fazer uma trilha qualquer dia, Th…? Eu conheço um lugar bom, pertinho.'),
  ],
  theo: x('Theo. It’s Theo.', 'Theo. É Theo.'),
  bye: x('Give me a hug, Theo. That is all I want. I want to leave the house and I can’t. Let me out, please. Goodbye.', 'Me dá um abraço, Theo. É só o que eu quero. Eu quero sair de casa e não consigo. Me deixa sair, por favor. Adeus.'),
  cribA: [x('The first thing I remember in my life: I open my eyes in the crib and the house smells of bread. You had made bread.', 'A primeira coisa de que eu me lembro na vida: abro os olhos no berço, e a casa cheira a pão. Você tinha feito pão.')],
  cribB: [x('The smell is still with me. The taste is gone. I don’t remember biting it.', 'O cheiro ainda está comigo. O gosto foi embora. Não me lembro de morder.')],
  sky: [
    x('The thing has a shape too. Do you remember the park? You always said it was named after me.', 'A coisa também tem uma forma. Você se lembra do parque? Você sempre dizia que ele tinha o meu nome.'),
    x('We used to watch the birds, hundreds of them, a black liquid in the blue. Outside the glass, the eyes are like that.', 'A gente ficava vendo os pássaros, centenas deles, um líquido preto no azul. Fora do vidro, os olhos são assim.'),
    x('I still have to finish the file.', 'Eu ainda preciso terminar a ficha.'),
  ],
  bird: x('What bird was that, Dad?', 'Que pássaro era aquele, pai?'),
  // from here on it is another voice: the final file
  date: x('11 December 1998', '11 de dezembro de 1998'),
  sign: x('Six years to the day after Wade saw the eyes, Dr. Malcolm Young signs the final file.', 'Seis anos exatos depois do dia em que Wade viu os olhos, o Dr. Malcolm Young assina a ficha final.'),
  dead: [
    x('Wade Dalitz, junior researcher, died.', 'Wade Dalitz, pesquisador júnior, morreu.'),
    x('Whoever looks straight at the eyes suffers brain death within half a second, and there is no coming back. There are 37 cases on video, and not one survivor.', 'Quem olha direto para os olhos sofre morte cerebral em até meio segundo, e não há volta. São 37 casos gravados em vídeo e nenhum sobrevivente.'),
    x('Thirteen files, his drafts and what he wrote to his father, appeared one after another on a victim’s computer. It happened in the two and a half hours between the sighting and the moment the machine was examined. The Foundation has tried to delete them and cannot.', 'Treze arquivos, com os rascunhos dele e o que ele escrevia ao pai, surgiram um atrás do outro no computador de uma vítima. Foi nas duas horas e meia entre a visão e o exame da máquina. A Fundação já tentou apagar e não consegue.'),
    x('It is not known whether everyone who looks goes through the same. Seen frame by frame, the recordings show places where the victim used to go.', 'Não se sabe se todos os que olham passam pelo mesmo. Vistas quadro a quadro, as gravações mostram lugares aonde a vítima costumava ir.'),
  ],
  leadH: x('The glass in his front door', 'O vidro da porta dele'),
  lead: [
    x('It was coated with a glaze that was 34% lead oxide. Lead seems to drive the eyes away.', 'Tinha uma camada com 34% de óxido de chumbo. O chumbo parece afastar os olhos.'),
    x('All the glass in the affected bases was changed for glass with lead. In the fifteen months that followed, deaths fell by 84%.', 'Todo o vidro das bases afetadas foi trocado por vidro com chumbo. Nos quinze meses seguintes, as mortes caíram 84%.'),
    x('Staff who wear glasses are advised to switch to contact lenses or have eye surgery.', 'Quem usa óculos ali é aconselhado a passar para lentes de contato ou operar a vista.'),
    x('The eyes are still loose. They have appeared in five materials, even in a shield made against dangers of this kind. A team was created just for them: Xi-6, “St. Elmo’s Fire”.', 'Os olhos continuam soltos. Já apareceram em cinco materiais, até num escudo feito contra perigos desse tipo. Uma equipe foi criada só para eles: a Xi-6, “Fogo de Santelmo”.'),
  ],
  fargo: [
    x('There is no Dr. Theodore Quale at the Foundation.', 'Não existe Dr. Theodore Quale na Fundação.'),
    x('There is one in the city of Fargo. He went to university with Wade. So far, the Foundation has not thought it necessary to talk to him.', 'Existe um na cidade de Fargo. Foi colega de faculdade do Wade. Até agora, a Fundação não achou necessário falar com ele.'),
  ],
}

export const view = () => readPage({
  id: '4205',
  name: x('In the Eyes of the Beholder', 'Nos olhos de quem vê'),
  hook: x('Two amber eyes appear in window glass, and whoever looks straight at them dies. Read what Wade, who was writing their file, tells his father, from window to window.', 'Dois olhos cor de âmbar aparecem no vidro das janelas, e quem olha direto para eles morre. Leia o que Wade, que escrevia a ficha deles, conta ao pai, de janela em janela.'),
  author: 'Woedenaz',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('They can appear in a window, a windshield or any see-through material between two closed spaces.', 'Podem surgir numa janela, num para-brisa ou em qualquer material transparente entre dois espaços fechados.'),
      risk: x('Looking straight at the eyes kills within half a second.', 'Olhar direto para os olhos mata em até meio segundo.'),
    },
  },
  ours: x('Wade’s words, the order of the windows, what each window shows, the eyes that follow the reader and the shape of the flock are SCPVerse creations, made from the drafts and the diary in the file.', 'As falas de Wade, a ordem das janelas, o que se vê em cada uma, os olhos que acompanham quem lê e a forma do bando são criação do SCPVerse, a partir dos rascunhos e do diário que estão na ficha.'),
  left: [
    x('The thirteen files one by one, with the text falling apart until it can no longer be read.', 'Os treze arquivos, um por um, com o texto se desfazendo até não dar mais para ler.'),
    x('One more case on the list of the dead, with a child, and harsher passages of the diary. We left them out because they are too heavy.', 'Mais um caso na lista dos mortos, com uma criança, e trechos mais duros do diário. Deixamos de fora por serem pesados demais.'),
    x('The device Wade wanted to ask Dr. Scranton for, and which might not even have been ready.', 'O aparelho que Wade queria pedir ao Dr. Scranton, e que talvez nem estivesse pronto.'),
    x('A video of the eyes, the longest recording known.', 'Um vídeo dos olhos, a gravação mais longa que se conhece.'),
  ],
  kin: [
    { id: '965', name: x('The Face in the Window', 'O Rosto na Janela'), why: x('The one Theo said has eyes now.', 'É a que Theo disse que agora tem olhos.') },
    { id: '3001', name: x('Red Reality', 'Realidade Vermelha'), why: x('Where Dr. Scranton, whose device Wade wanted, was lost.', 'Onde se perdeu o Dr. Scranton, o do aparelho que Wade queria.') },
  ],
  next: { id: '096', name: x('The “Shy Guy”', 'O “Cara Tímido”'), why: x('With him, too, seeing is what kills.', 'Com ele, ver também é o que mata.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]), ps = (k: Text[]) => k.map((q) => `<p>${t(q)}</p>`).join('')
    const room = (c: string, a: string, glass: string, b: string) => `<section class="w-room is-${c}"><div class="w-a">${a}</div><div class="w-m">${glass}</div><div class="w-b">${b}</div></section>`
    return `<div class="w-house">${inks}
      <h1>${t(T.h)}</h1>
      ${room('living', ps(T.livingA), pane('living', '<i class="w-bar"></i><i class="w-cur"></i><i class="w-cur is-r"></i>'), ps(T.livingB))}
      ${room('f99', ps(T.f99A), pane('f99'), ps(T.f99B))}
      ${room('gena', ps(T.genaA), pane('mirror'), ps(T.genaB))}
      ${room('lorna', ps(T.lornaA), pane('school', '<i class="w-leaf"></i>') + cake, ps(T.lornaB))}
      ${room('marcus', ps(T.marcusA), `<div class="w-auto">${car}${pane('store')}${wipers}</div>`, ps(T.marcusB))}
      ${room('theo', `<div class="w-blinds">${blind}${blind}</div>${ps(T.theoA)}`, pane('store', '<i class="w-cross"></i>'), ps(T.theoB))}
      ${room('bed', ps(T.bedA), pane('bed', '<i class="w-bar"></i>') + '<i class="w-quilt"></i>', ps(T.bedB))}
      ${room('kitchen', ps(T.kitA), pane('kitchen', '<i class="w-cross"></i>') + water, ps(T.kitB))}
      <section class="w-room is-front"><div class="w-door">${pane('door', '', false)}<i class="w-slot"></i><i class="w-knob"></i></div><p>${t(T.door)}</p></section>
      ${room('shards', ps(T.shardA), shards, ps(T.shardB))}
      ${room('phone', `${ps(T.phoneA)}${phone}`, pane('hall', '<i class="w-bar"></i>'), `${ps(T.phoneB)}<p class="w-name">${t(T.theo)}</p><p>${t(T.bye)}</p>`)}
      ${room('crib', ps(T.cribA), pane('crib', '<i class="w-rail"></i>'), ps(T.cribB))}
      <section class="w-sky"><div class="w-say">${ps(T.sky)}</div>${birds(false)}${birds(true)}<p class="w-bird">${t(T.bird)}</p></section>
      <section class="w-after">
        <header><h2>${t(T.date)}</h2><p>${t(T.sign)}</p></header>
        <div class="w-dead">${ps(T.dead)}</div>
        <div class="w-door is-day">${day}<i class="w-slot"></i><i class="w-knob"></i></div>
        <div class="w-lead"><h2>${t(T.leadH)}</h2>${ps(T.lead)}</div>
        <div class="w-fargo">${ps(T.fargo)}</div>
        <div class="w-cls">${p.bar}</div>
        <footer>${p.left}<div>${p.next}<p>${p.credit}</p><p>${p.ours}</p><p class="w-li">${p.source}${p.licence}</p></div></footer>
      </section></div>`
  },
  mount: ({ root, reduced }) => {
    // standing still: the eyes belong to each window and nothing slides behind the glass
    root.classList.toggle('is-still', reduced)
  },
  scene: () => {
    const out = loop('noite', 0.1)
    return { nodes: [], end: () => out.stop(1.2) }
  },
})
