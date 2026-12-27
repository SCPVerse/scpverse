// SCP-2662 to read: a sheet folded in three, which he prints himself for the cult of the month, asking it politely to leave.
// The folds give the order: the cover, the three columns inside, the back. Every drawing is his, and hides his face.
// Left out on purpose, and never hinted at: what the rituals are. The leaflet only says that he would rather not tell the rest.
// Kept for the last panel: that once they all stopped when he told them to.
import './r2662.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { busyTall, busyWide, door, hand, mug, plate, shower } from './r2662-doodle'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('Welcome.', 'Bem-vindos.'), x('You may go home now.', 'Agora podem ir embora.')],
  what: x('I am SCP-2662. I am four metres tall, I have some twenty tentacles on my back, and I would like to read the paper in peace.', 'Eu sou o SCP-2662. Tenho quatro metros de altura, uns vinte tentáculos nas costas e queria ler o jornal em paz.'),
  why: x('Every month a new cult turns up that takes me for a god and tries to break into my room. That is why there are guards at the door, and why I made this leaflet.', 'Todo mês aparece uma seita nova que me trata como deus e tenta invadir o meu quarto. Por isso há guardas na porta, e por isso eu fiz este folheto.'),
  to: x('Cult of the month:', 'Seita do mês:'),
  fill: x('(your name here)', '(o nome de vocês aqui)'),
  sign: x('QUIET', 'SOSSEGO'),
  who: x('Who I am', 'Quem eu sou'),
  p1: [
    x('Up there, that is me on a normal day. I can do as many as ten things at once.', 'Aí em cima sou eu num dia comum. Consigo fazer até dez coisas ao mesmo tempo.'),
    x('I live with the SCP Foundation. It keeps out of public sight whatever would have people running down the street. That would be me.', 'Moro com a Fundação SCP. Ela esconde do público aquilo que faria as pessoas saírem correndo pela rua. É o meu caso.'),
    x('I am not a prisoner. I stay because I want to, and if I want to leave I only have to ask. One of your people told me they would never let me. I have not asked yet.', 'Não estou preso. Fico porque quero e, se quiser sair, é só pedir. Um de vocês me disse que nunca vão deixar. Ainda não pedi.'),
  ],
  think: x('What you think I want', 'O que vocês acham que eu quero'),
  p2: [
    x('Singing. Scribbles on the wall. Offerings on top of my breakfast. One group came up through the floor just as I was having a shower. The rest I would rather not tell.', 'Cantoria. Rabisco na parede. Oferenda em cima do meu café da manhã. Um grupo entrou pelo chão bem na hora do meu banho. O resto eu prefiro não contar.'),
    x('I never called anybody. The cults spring up by themselves, and it upsets me. They hardly ever know of one another, and even so each one avoids the mistakes of the one before. I do not know how you do it.', 'Eu nunca chamei. As seitas brotam sozinhas, e isso me deixa mal. Uma quase nunca conhece a outra, e mesmo assim cada uma evita os erros da anterior. Não sei como vocês conseguem.'),
    x('If you need to hear it: your lord is satisfied. Go home.', 'Se precisam ouvir isto: o seu senhor está satisfeito. Vão para casa.'),
  ],
  want: x('What I do want', 'O que eu quero mesmo'),
  list: [
    x('A newspaper a day. I choose which.', 'Um jornal por dia. Eu escolho qual.'),
    x('My computer, and up to 50 dollars of games a month.', 'Meu computador e até 50 dólares de jogos por mês.'),
    x('A shower without an audience.', 'Banho sem plateia.'),
    x('That you find another god. There are plenty, and some of them even want the job.', 'Que vocês procurem outro deus. Há vários, e alguns até querem o cargo.'),
  ],
  door: x('Who is at the door', 'Quem está na porta'),
  p4: [
    x('Guards. The whole team exists because of me, and its work is to stop you coming in.', 'Guardas. A equipe inteira existe por minha causa, e o trabalho dela é impedir que vocês entrem.'),
    x('They are examined twice a year, and there is a reason. Whoever spends six months or more near me may begin to feel what I want, and be unable not to do it. It happens to about 5 people in 100. I do not do it on purpose.', 'Eles passam por exame duas vezes por ano, e há um motivo. Quem fica seis meses ou mais perto de mim pode começar a sentir o que eu quero e não conseguir deixar de fazer. Acontece com umas 5 pessoas em cada 100. Não é de propósito.'),
  ],
  cls: x('How the Foundation files me', 'Como a Fundação me classifica'),
  back: x('One more thing', 'Mais uma coisa'),
  p5: [
    x('The other day I told a group to stop. For a moment, every one of them did.', 'Outro dia mandei um grupo parar. Por um instante, todos pararam.'),
    x('That had never happened. I have been thinking about it.', 'Isso nunca tinha acontecido. Estou pensando no assunto.'),
    x('If you got in anyway, I am in the bathroom, sitting in the shower. I will come out when you have gone.', 'Se vocês entraram mesmo assim, estou no banheiro, sentado no box. Saio quando vocês forem embora.'),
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
  hook: x('A four-metre monster whom a new cult tries to worship every month. This page is the leaflet he prints to send them home.', 'Um monstro de quatro metros que uma seita nova tenta adorar todo mês. Esta página é o folheto que ele imprime para mandar todo mundo para casa.'),
  author: 'SoullessSingularity',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('New groups form outside, with no warning, and more than one has already got inside the building.', 'Os grupos nascem lá fora, sem aviso, e mais de um já chegou a entrar no prédio.'),
      risk: x('I attack nobody. The danger is in who comes looking for me, and in living beside me for too long.', 'Eu não ataco. O perigo está em quem vem atrás de mim e em conviver comigo por tempo demais.'),
    },
  },
  ours: x('The leaflet, the printer, the drawings, his way of writing and the title of this page are SCPVerse creations. His room, his paper, the games, the guards and the invasions are in the file. What the cults do in there is far worse than what he tells here, and we left it out.', 'O folheto, a impressora, os desenhos, o jeito de escrever dele e o título desta página são criação do SCPVerse. O quarto, o jornal, os jogos, os guardas e as invasões estão na ficha. O que as seitas fazem lá dentro é bem pior do que ele conta aqui, e nós deixamos de fora.'),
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
    <div class="e-back"><section class="e-sheet e-out2">
      <div class="e-p"><h2>${t(T.door)}</h2>${ps(T.p4)}<h3>${t(T.cls)}</h3>${p.bar}</div>
      <div class="e-p is-end"><h2>${t(T.back)}</h2>${ps(T.p5)}${shower()}</div></section>
      <div class="e-card">${plate()}${p.next}${hand()}</div></div>
    <footer class="e-news"><p>${p.credit}</p><p>${p.ours}</p><div><p class="e-adult">${t(T.adult)}</p><p class="e-li">${p.source}${p.licence}</p></div></footer>`
  },
})
