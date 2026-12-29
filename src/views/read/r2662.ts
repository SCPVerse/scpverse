// SCP-2662 to read: a sheet folded in three, which he prints himself for the cult of the month, asking it politely to leave.
// The folds give the order: the cover, the three columns inside, then a sheet stapled to it with the three visits he has had,
// by the hour each one came in, and the back. Every drawing is his, and hides his face. What he says is what he says in the
// file's three logs, told in other words. Left out on purpose, and never hinted at: what the rituals are.
// Kept for the last panel: that they stopped when he told them to, what he makes of it, and what he will do if he is not let go.
// His two hundred years are said of his power only.
import './r2662.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { busyTall, busyWide, door, hand, mug, plate, shower, staple, visit } from './r2662-doodle'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('Welcome.', 'Bem-vindos.'), x('You may go home now.', 'Agora podem ir embora.')],
  what: x('I am SCP-2662. I am four metres tall, I have some twenty tentacles on my back, and I would like to read the paper in peace.', 'Eu sou o SCP-2662. Tenho quatro metros de altura, uns vinte tentáculos nas costas e queria ler o jornal em paz.'),
  why: x('Every month at least one new cult turns up that takes me for a god and tries to break into my room. That is why there are guards at the door, and why I made this leaflet.', 'Todo mês aparece pelo menos uma seita nova que me trata como deus e tenta invadir o meu quarto. Por isso há guardas na porta, e por isso eu fiz este folheto.'),
  to: x('Cult of the month:', 'Seita do mês:'),
  fill: x('(your name here)', '(o nome de vocês aqui)'),
  sign: x('QUIET', 'SOSSEGO'),
  who: x('Who I am', 'Quem eu sou'),
  p1: [
    x('Up there, that is me on a normal day. I can do as many as ten things at once.', 'Aí em cima sou eu num dia comum. Consigo fazer até dez coisas ao mesmo tempo.'),
    x('I live at the SCP Foundation, in an ordinary room, only bigger. I weigh two hundred kilos. I am not a prisoner: I stay because I want to, and if I want to leave I only have to ask.', 'Moro na Fundação SCP, num quarto comum, só que maior. Peso duzentos quilos. Não estou preso: fico porque quero e, se quiser sair, é só pedir.'),
  ],
  think: x('What you think I want', 'O que vocês acham que eu quero'),
  p2: [
    x('I never called you. The cults spring up by themselves, and it upsets me.', 'Eu nunca chamei vocês. As seitas brotam sozinhas, e isso me deixa mal.'),
    x('They hardly ever know of one another, and even so each one seems to learn from the mistakes of the one before.', 'Uma quase nunca conhece a outra, e mesmo assim cada uma parece aprender com os erros da anterior.'),
    x('If you need to hear it: your lord is satisfied. Go home.', 'Se precisam ouvir isto: o seu senhor está satisfeito. Vão para casa.'),
  ],
  want: x('What I do want', 'O que eu quero mesmo'),
  list: [
    x('A newspaper a day. I choose which.', 'Um jornal por dia. Eu escolho qual.'),
    x('My computer, and up to 50 dollars of games a month.', 'Meu computador e até 50 dólares de jogos por mês.'),
    x('A shower without an audience.', 'Banho sem plateia.'),
    x('That you find another god.', 'Que vocês procurem outro deus.'),
  ],
  door: x('Who is at the door', 'Quem está na porta'),
  p4: [
    x('A team that is all mine, Tau-9. Its nickname is “Belligerent Bodyguards”. It stops you coming in, and keeps track of every cult that springs up.', 'Uma equipe só minha, a Tau-9. O apelido dela é “Guarda-Costas Briguentos”. Ela impede que vocês entrem e acompanha cada seita que nasce.'),
    x('It used to be allowed to hold you back only without killing. That part of the rule has been crossed out. Go home.', 'Antes, ela só podia segurar vocês sem matar. Essa parte da regra foi riscada. Vão para casa.'),
    x('The guards are examined twice a year. Whoever spends six months or more near me may begin to feel what I want, and be unable not to do it. It only happens to about 5 people in 100. Among those who work here, 2.', 'Os guardas passam por exame duas vezes por ano. Quem fica seis meses ou mais perto de mim pode começar a sentir o que eu quero e não conseguir deixar de fazer. Só acontece com umas 5 pessoas em cada 100. Entre quem trabalha aqui, 2.'),
  ],
  cls: x('How the Foundation files me', 'Como a Fundação me classifica'),
  moved: x('After the visit of 2014, they changed my class.', 'Depois da visita de 2014, mudaram a minha classe.'),
  came: x('Some who have been here', 'Alguns que já vieram'),
  visits: [
    { k: 'bath', h: x('10:50 pm', '22h50'), y: '2003', n: x('The cult: “Towards Hymn”', 'A seita: “Rumo ao Hino”'), t: [
      x('I was in the shower, about to go to bed. They blew up the floor of my room and climbed out of the hole. They scribbled on the wall, sang, and cornered me in the shower.', 'Eu estava no banho, antes de dormir. Explodiram o chão do meu quarto e saíram pelo buraco. Rabiscaram a parede, cantaram e me encurralaram no box.'),
      x('I told them it was neither clean nor called for. I asked them to stop. I had only just washed.', 'Avisei que aquilo não era higiênico nem necessário. Pedi que parassem. Eu tinha acabado de tomar banho.'),
    ] },
    { k: 'table', h: x('8:22 am', '8h22'), y: '2005', n: x('“The Betrothed”', '“Os Prometidos”'), t: [
      x('Breakfast and the paper. In came the guards from the door, with a researcher. I asked whether they needed anything. She put an offering on top of my food. I said that their lord was pleased, that I had eaten enough, and that they could all go home.', 'Café e jornal. Entraram os guardas da porta com uma pesquisadora. Perguntei se precisavam de alguma coisa. Ela pôs uma oferenda em cima da minha comida. Eu disse que o senhor deles tinha gostado, que eu estava satisfeito e que podiam ir para casa.'),
      x('I went back to my paper, and they ruined the paper. I asked whether she could not go and read a Bible, because she needed it.', 'Voltei para o jornal, e estragaram o jornal. Perguntei se ela não podia ir ler uma Bíblia, que estava precisando.'),
      x('Later I learned that none of them was from the Foundation. The real guards and the real researcher were never found.', 'Depois soube que nenhum deles era da Fundação. Os guardas e a pesquisadora de verdade nunca foram achados.'),
    ] },
    { k: 'bed', h: x('4:07 am', '4h07'), y: '2014', n: x('These gave no name', 'Esses não deram nome'), t: [
      x('I was asleep. My whole team was called away on a mission. Against orders, it left four behind. Two of the four were yours, and they locked up the other two.', 'Eu dormia. Chamaram a minha equipe inteira para uma missão fora daqui. Contra a ordem, ela deixou quatro. Dois dos quatro eram de vocês, e trancaram os outros dois.'),
      x('A lorry came, full of people, and they walked into my room with my own team’s weapons. I asked whether it was moving day. Mine was not until the week after.', 'Veio um caminhão cheio de gente, e entraram no meu quarto com as armas da minha própria equipe. Perguntei se era dia de mudança. A minha era só na semana seguinte.'),
      x('Far away, the team found out that there was no mission, and turned back.', 'Longe dali, a equipe descobriu que não havia missão nenhuma e deu meia-volta.'),
    ] },
  ] as { k: 'bath' | 'table' | 'bed'; h: Text; y: string; n: Text; t: Text[] }[],
  rest: x('The rest of what they did I would rather not tell.', 'O resto do que fizeram eu prefiro não contar.'),
  back: x('One more thing', 'Mais uma coisa'),
  p5: [
    x('That night in 2014 I called the guards, and nobody answered. I asked your people to find another god. Buddhism, I am told, is in fashion.', 'Naquela noite de 2014 chamei a guarda, e ninguém respondeu. Pedi que procurassem outro deus. Ouvi dizer que o budismo está na moda.'),
    x('Then I ordered them to stop, in the name of their lord. Those who were in the middle of the ritual stopped, and stared at me. About five minutes later they started again.', 'Então mandei parar, em nome do senhor deles. Quem estava no meio do ritual parou e ficou olhando para mim. Uns cinco minutos depois, recomeçaram.'),
    x('I know what it was. My power is growing, right when it should. I can give you orders now, more or less. I am only some two hundred years old. I am not ready to have a cult.', 'Eu sei o que foi. O meu poder está amadurecendo, e na hora certa. Já consigo mandar em vocês, mais ou menos. Só tenho uns duzentos anos. Ainda não estou pronto para ter uma seita.'),
    x('One of the two guards promised me sacred chambers, and that he and his family would serve me for ever. He said that I am caged here, and that with them I could go wherever I liked. I found that funny: I leave when I like, I only have to ask. He asked whether I truly believed they would let me.', 'Um dos dois guardas me prometeu aposentos sagrados, e que ele e a família me serviriam para sempre. Disse que aqui me prendem, e que com eles eu iria aonde quisesse. Achei graça: saio quando quiser, é só pedir. Ele perguntou se eu acreditava mesmo que iam deixar.'),
  ],
  strong: x('If they say no, I wait to grow strong, and I let myself out.', 'Se não deixarem, eu espero ficar forte e saio sozinho.'),
  p6: [
    x('Then I went to the bathroom, sat down in the shower and turned on the water. If you got in, that is where I am. I will come out when you have gone.', 'Depois fui para o banheiro, sentei no box e liguei o chuveiro. Se vocês entraram, é lá que eu estou. Saio quando forem embora.'),
  ],
  adult: x('The original is for adults only: it has sexual scenes, heavy violence and cruelty to animals.', 'O original é só para adultos: tem cenas sexuais, violência pesada e crueldade com animais.'),
}

/** The kind of lettering every home printer has seen: bent, shaded, with a shadow. */
const wordart = (L: 'en' | 'pt-BR') => {
  const s = [L === 'en' ? 100 : 80, L === 'en' ? 45 : 41]
  const line = (id: string, size: number, t: string) => ['e-w0', 'e-w1', 'e-w2'].map((c) => `<text class="${c}" font-size="${size}"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(t)}</textPath></text>`).join('')
  return `<svg class="e-art" viewBox="0 0 540 226" aria-hidden="true"><defs><linearGradient id="e2662g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6fe0"/><stop offset="1" stop-color="#0d2f86"/></linearGradient><path id="e2662a" d="M8 142Q270 40 532 142"/><path id="e2662b" d="M8 178Q270 238 532 178"/></defs>${line('e2662a', s[0], T.h[0][L])}${line('e2662b', s[1], T.h[1][L])}</svg>`
}

export const view = () => readPage({
  id: '2662',
  name: x('A God Who Would Rather Be Left Alone', 'O Deus que Quer Sossego'),
  hook: x('A four-metre monster whom at least one new cult tries to worship every month. This page is the leaflet he prints to send them home.', 'Um monstro de quatro metros que pelo menos uma seita nova tenta adorar todo mês. Esta página é o folheto que ele imprime para mandar todo mundo para casa.'),
  author: 'SoullessSingularity',
  acs: {
    contain: 'keter', struck: 'euclid', origin: 'ours',
    why: {
      disrupt: x('Every month at least one new group springs up outside. Some have got into my room, one of them with help from my own guards.', 'Todo mês nasce lá fora pelo menos um grupo novo. Alguns já entraram no meu quarto, um deles com ajuda dos meus próprios guardas.'),
      risk: x('The Foundation counts me as low risk. But whoever lives beside me for six months may end up doing what I want, and whoever breaks in may bring weapons.', 'A Fundação me considera de baixo risco. Mas quem convive comigo por seis meses pode acabar fazendo o que eu quero, e quem invade pode trazer arma.'),
    },
  },
  ours: x('The leaflet, the stapled sheet, the printer, the drawings, his way of writing and the title of this page are SCPVerse creations. His room, his paper, the games, the guards, the three visits with their hours, and what he said in them are in the file. What the cults do in there is far worse than what he tells here, and we left it out.', 'O folheto, a folha grampeada, a impressora, os desenhos, o jeito de escrever dele, o título desta página e os nomes “Rumo ao Hino” e “Os Prometidos” em português são criação do SCPVerse. O quarto, o jornal, os jogos, os guardas, as três visitas com as horas e o que ele disse nelas estão na ficha. O que as seitas fazem lá dentro é bem pior do que ele conta aqui, e nós deixamos de fora.'),
  left: [
    x('The three visits minute by minute, with what the cults do. Adults only.', 'As três visitas minuto a minuto, com o que as seitas fazem. Só para adultos.'),
    x('What became of the false researcher.', 'O que aconteceu com a falsa pesquisadora.'),
    x('Whoever lives beside him for long may also lose touch with reality when under stress.', 'Quem convive muito com ele também pode perder o pé da realidade quando está sob tensão.'),
  ],
  kin: [
    { id: '1425', name: x('Star Signals', 'Sinais das Estrelas'), why: x('Another cult that had its own people inside the Foundation.', 'Outra seita que tinha gente sua dentro da Fundação.') },
    { id: '3740', name: x('God is Dumb', 'Deus é Bobo'), why: x('Another god who lives with the Foundation. That one believes anything.', 'Outro deus que mora com a Fundação. Aquele acredita em tudo.') },
  ],
  next: { id: '343', name: x('“God”', '“Deus”'), why: x('Try him. He says he is one, and he likes visitors.', 'Tentem com este. Ele diz que é um, e gosta de visita.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    return `
    <div class="e-table" aria-hidden="true"></div>
    <section class="e-cover">${mug()}<i class="e-copy" aria-hidden="true"></i><i class="e-copy is-2" aria-hidden="true"></i>
      <div class="e-sheet e-front"><h1><span class="sr-only">${T.h.map(t).join(' ')}</span>${wordart(L)}</h1><p class="e-what">${t(T.what)}</p>${door()}<p>${t(T.why)}</p><p class="e-to">${t(T.to)} <span>${t(T.fill)}</span></p></div></section>
    <section class="e-sheet e-in">${busyWide(t(T.sign))}${busyTall(t(T.sign))}
      <div class="e-p"><h2>${t(T.who)}</h2>${ps(T.p1)}</div>
      <div class="e-p"><h2>${t(T.think)}</h2>${ps(T.p2)}</div>
      <div class="e-p"><h2>${t(T.want)}</h2><ul>${T.list.map((q) => `<li>${t(q)}</li>`).join('')}</ul></div></section>
    <section class="e-sheet e-came">${staple()}<h2>${t(T.came)}</h2>
      ${T.visits.map((v) => `<article class="is-${v.k}"><h3><b class="e-h${L === 'en' ? ' is-long' : ''}">${t(v.h)}</b> <span>${v.y}</span> <em>${t(v.n)}</em></h3><div>${ps(v.t)}</div>${visit[v.k]()}</article>`).join('')}
      <p class="e-rest">${t(T.rest)}</p></section>
    <div class="e-back"><section class="e-sheet e-out2">
      <div class="e-p"><h2>${t(T.door)}</h2>${ps(T.p4)}<h3>${t(T.cls)}</h3><p>${t(T.moved)}</p>${p.bar}</div>
      <div class="e-p is-end"><h2>${t(T.back)}</h2>${ps(T.p5)}<p class="e-strong">${t(T.strong)}</p>${ps(T.p6)}${shower()}</div></section>
      <div class="e-card">${plate()}${p.next}${hand()}</div></div>
    <footer class="e-news"><div>${p.left}</div><div><p>${p.credit}</p><p>${p.ours}</p></div><div><p class="e-adult">${t(T.adult)}</p><p class="e-li">${p.source}${p.licence}</p></div></footer>`
  },
})
