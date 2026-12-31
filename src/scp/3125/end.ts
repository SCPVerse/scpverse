// The page of SCP-3125, for whoever never plays. The visitor goes through the glass of the cover and stays in the street (walk.ts paints it, and
// `data-at` says how it looks at each part). The words are always inside a white room, the only clean place. First only the file anybody may read, which
// stops, and a keypad with one line about its door. The code is in the line at the top of that file. While the rest is read, the lights of the houses go
// out and boughs, wires and kerbs turn into one thing, and no word says so. What has not been opened is not in the page at all: nothing before the code
// tells what it opens, and nothing before the second note is opened says that it has an answer. What was opened stays open for that visitor (note
// `3125.open`: 1 the file, 2 the second note too).
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { deepArt, doorArt, hoursArt } from './cuts'
import { END_FILE, FILE, x } from './lines'

const W = {
  open: x('Outside this room, this text would kill anyone who understood all of it.', 'Do lado de fora desta sala, este texto mataria quem o entendesse inteiro.'),
  openP: [
    x('The file out there has no description, and that is on purpose. This is the description.', 'A ficha lá de fora não tem descrição, e é de propósito. A descrição é esta.'),
    x('Only in here is it safe to look at the idea itself, to write it down, or to admit that it exists.', 'Só aqui dentro é seguro olhar para a própria ideia, anotar o que se viu ou admitir que ela existe.'),
  ],
  front: x('The file that anyone at the Foundation can read', 'A ficha que qualquer um da Fundação pode ler'),
  clue: x('Five Five Five Five Five', 'Cinco Cinco Cinco Cinco Cinco'),
  keys: x('Keypad', 'Teclado'), shown: x('Display', 'Visor'), clear: x('Clear', 'Apagar'), go: x('Go', 'Entrar'),
  short: x('Too short', 'Curto demais'), no: x('Denied', 'Recusado'), yes: x('Open', 'Aberta'),
  skip: x('Open without the code', 'Abrir sem o código'),
  door: x('The rest of the file is behind this door. It takes five digits.', 'O resto da ficha está atrás desta porta. Ela pede cinco dígitos.'),
  more: x('Open the note', 'Abrir a nota'),
  code: x('The line at the top of that file was the code: five, five times. Multiply those fives together and you get 3125.', 'A linha do alto daquela ficha era o código: cinco, cinco vezes. Multiplique esses cincos uns pelos outros e dá 3125.'),
  was: x('It is kept inside this room.', 'Ela fica guardada dentro desta sala.'),
  is: x('It is everywhere, except inside this room.', 'Ela está em toda parte, menos dentro desta sala.'),
  isP: [
    x('The code opens a second file, and in that one the containment is the other way round. SCP-3125 is in all of reality, except in places that were cleaned of it. This room is the only place in the world known to be clean. That is why the text is here.', 'O código abre uma segunda ficha, e nela a contenção é ao contrário. O SCP-3125 está na realidade inteira, menos nos lugares que foram limpos dele. Esta sala é o único lugar do mundo que se sabe limpo. Por isso o texto está aqui.'),
    x('The first file is a front, and it is a rule to keep it. It gives the measurements of the room and orders senior people of the Antimemetics Division to visit it regularly. It does not even warn that something is missing.', 'A primeira ficha é uma fachada, e mantê-la é regra. Ela dá as medidas da sala e manda gente experiente da Divisão de Antimemética ir lá com frequência. Nem avisa que falta alguma coisa.'),
  ],
  what: x('What it is', 'O que ela é'),
  whatP: [
    x('A huge, aggressive tangle of ideas, born outside our reality and now partly inside it. It is made to survive where ideas fight each other, a place far more violent than the human head. Our minds never met anything like it, and have no defence.', 'Um emaranhado enorme e agressivo de ideias, nascido fora da nossa realidade e que já entrou em parte nela. É feito para sobreviver onde as ideias brigam entre si, um lugar muito mais violento que a cabeça humana. A nossa mente nunca encontrou nada assim e não tem defesa.'),
    x('Someone it takes over can no longer have ordinary ideas. The body goes on only to serve it and spread it. Nothing changes on the outside, and even so that person is no longer recognised as human.', 'Quem é tomado por ela não consegue mais ter ideias comuns. O corpo passa a servir só para obedecer a ela e espalhá-la. Por fora nada muda, e mesmo assim a pessoa deixa de ser reconhecida como gente.'),
  ],
  see: x('It looks back', 'Ela olha de volta'),
  seeP: [
    x('Whoever puts the whole picture of it together in their head, and sees its true shape, starts to be seen by it. Then it attacks and kills them. How it does that is not clear. Part of it seems to be physical.', 'Quem monta na cabeça a imagem inteira dela, e vê a forma verdadeira, passa a ser visto por ela. Então ela ataca e mata. Como faz isso não está claro. Uma parte parece ser física.'),
    x('It also attacks those whose ideas are like that person’s: always the whole research group, and often the close family.', 'Ela ataca também quem tem ideias parecidas com as dessa pessoa: sempre o grupo de pesquisa inteiro e, muitas vezes, a família próxima.'),
    x('With that, everything that was known about it is erased from the world, and all that was known about the attack too. It is what the saliva of a mosquito does: it numbs the skin, and the bite goes unnoticed.', 'Com isso, tudo o que se sabia dela some do mundo, e tudo o que se sabia do ataque também. É o que faz a saliva do mosquito: adormece a pele, e a picada passa despercebida.'),
    x('Foundation staff who find it may still escape, by quickly taking a drug to forget it. There are proven ways to stop ideas that spread like this. None of them works here, because it defends itself.', 'Quem trabalha na Fundação e a descobre ainda pode escapar, se tomar depressa um remédio para esquecer. Existem jeitos comprovados de parar ideias que se espalham assim. Nenhum serve aqui, porque ela se defende.'),
  ],
  come: x('It has not all arrived yet', 'Ela ainda não chegou inteira'),
  comeP: [
    x('When it does, it will need twelve hours at most, perhaps only four, to replace every human thought, because people pass ideas to each other all the time.', 'Quando chegar, vai levar no máximo doze horas, talvez só quatro, para trocar todo pensamento humano, porque as pessoas passam ideias umas às outras o tempo todo.'),
    x('Humanity, culture, society, family: those ideas will no longer exist. The Foundation calls it an MK-class end of the world.', 'Humanidade, cultura, sociedade, família: essas ideias vão deixar de existir. A Fundação chama isso de fim do mundo classe MK.'),
  ],
  hours: x('Twelve strokes for twelve hours. The first four are thicker.', 'Doze riscos para doze horas. Os quatro primeiros são mais grossos.'),
  mach: x('The machine that kills its builders', 'A máquina que mata quem a constrói'),
  machP: x('One machine could beat it, the irreality amplifier. Dr. Bartholomew Hughes, now dead, proposed it. But whoever built it would have to understand what it was for, and understanding that kills. With only what there is in this room, no way to stop it is known.', 'Uma máquina poderia vencê-la, o amplificador de irrealidade. Quem a propôs foi o Dr. Bartholomew Hughes, que já morreu. Mas quem a construísse teria de entender para que ela serve, e entender isso mata. Só com o que há nesta sala, não se conhece jeito de pará-la.'),
  heap: x('What the visitors left', 'O que os visitantes deixaram'),
  heapP: x('It is not clear how this room came to be built, or how its rules began. Visit after visit, Foundation researchers brought things from outside in the hope that they would help, and left them here: copies of the database, studies, news archives. Much of it is no use. Together, the rest says this.', 'Não está claro como esta sala foi construída, nem como as regras dela começaram. Visita após visita, pesquisadores da Fundação trouxeram coisas de fora, na esperança de servirem, e as deixaram aqui: cópias do banco de dados, pesquisas, arquivos de notícias. Muita coisa não serve. Junto, o resto diz isto.'),
  n: [
    ['400+', '400+', x('In mid-2008, more than 400 groups in the world were doing research likely to find it. They were governments, armies, companies, universities and amateurs.', 'Em meados de 2008, mais de 400 grupos no mundo faziam pesquisas que podiam achá-la. Eram governos, exércitos, empresas, universidades e amadores.')],
    ['0', '0', x('Except for the Foundation’s Antimemetics Division, none of them exists today. Almost nobody in the world has noticed. The conclusion of those who came here: all of them found it and were consumed by it, and anyone who does this research well ends the same way.', 'Fora a Divisão de Antimemética da Fundação, nenhum deles existe hoje. Quase ninguém no mundo percebeu. A conclusão de quem veio aqui: todos a encontraram e foram devorados por ela, e quem faz bem essa pesquisa acaba do mesmo jeito.')],
    ['4,000+', '4.000+', x('The Division lasted because of its training and its drugs for forgetting. In 2012 it had well over 4,000 people.', 'A Divisão durou por causa do treino e dos remédios de esquecer. Em 2012, tinha bem mais de 4.000 pessoas.')],
    ['125', '125', x('In September 2015 there were 125. At that pace it would be down to zero before the end of the year.', 'Em setembro de 2015, eram 125. Nesse passo, chegaria a zero antes do fim do ano.')],
    ['1', '1', x('It had sites on every continent. One is left, Site 41, where this room is. Its headquarters were at Site 167, and nobody in the Division remembers that place.', 'Ela tinha bases em todos os continentes. Sobrou uma, o Sítio 41, onde fica esta sala. A sede era no Sítio 167, e ninguém da Divisão se lembra desse lugar.')],
  ] as [string, string, Text][],
  deep: x('Another room, 210 metres down', 'Outra sala, 210 metros abaixo'),
  deepP: x('The plans of Site 41 show a second room made like this one, 210 metres under the ground. It has more than a thousand times the volume, and a way in that would fit a lorry container. When it was built and what for are missing from the records, probably erased on purpose. It is sealed, and there is no telling since when. Whatever it was made for, it can also be a shelter.', 'As plantas do Sítio 41 mostram uma segunda sala feita como esta, 210 metros abaixo do chão. Ela tem mais de mil vezes o volume, e uma entrada em que cabe um contêiner de caminhão. Quando foi feita e para quê não consta nos registros, provavelmente apagado de propósito. Está selada, não se sabe desde quando. Seja para o que for, ela também serve de abrigo.'),
  deepA: x('A cut through the ground, drawn to scale. This room is a tiny white strip near the top. The other one, 210 metres below, is huge, and a lorry container in it looks like a crumb.', 'Um corte do chão, desenhado em escala. Esta sala é uma tirinha branca perto do alto. A outra, 210 metros abaixo, é enorme, e um contêiner de caminhão dentro dela parece uma migalha.'),
  deepC: x('Drawn to scale: this room, the other one, and a lorry container inside it.', 'Em escala: esta sala, a outra e, dentro dela, um contêiner de caminhão.'),
  m: [
    x('The room below was built to make Hughes’s machine. While that went on, the rest of us fought a war without knowing we were in it, to buy time. We have been losing, as slowly as people can lose.', 'A sala de baixo foi feita para construir a máquina de Hughes. Enquanto isso, o resto de nós lutou uma guerra sem saber que estava nela, para ganhar tempo. Viemos perdendo, tão devagar quanto gente consegue perder.'),
    x('That time is over. Nobody down there has broken the seal, and that is a very bad sign. We have no more people to put in its way.', 'Esse tempo acabou. Ninguém lá embaixo abriu o selo, e isso é um péssimo sinal. Não temos mais gente para pôr no caminho dela.'),
    x('వ is here, ready or not.', 'వ chegou, estejamos prontos ou não.'),
    x('I am going down to use the machine. I think I can get the information out of this room, and I think I can get there alive.', 'Vou descer e usar a máquina. Acho que consigo tirar a informação desta sala, e acho que consigo chegar lá viva.'),
    x('This was the plan. It got muddled as it was retold, but I know it was mine because I know myself.', 'Este era o plano. Ele se embaralhou ao ser recontado, mas sei que era meu porque me conheço.'),
    x('The rule is that I leave you instructions in case it fails. But I can’t picture who you would be, alive and reading this. If it fails there is no machine, Hughes is missing and I am dead.', 'A regra é que eu deixe instruções para você, caso dê errado. Mas não consigo imaginar quem você seria, vivo e lendo isto. Se deu errado, não há máquina, Hughes sumiu e eu morri.'),
    x('Are you awake? Did you follow any of this?', 'Você está consciente? Entendeu alguma coisa disto?'),
    x('You would be living in a world soaked in SCP-3125. That is what losing means.', 'Você estaria vivendo num mundo encharcado do SCP-3125. É isso que é perder.'),
    x('I can’t help someone who doesn’t exist.', 'Não posso ajudar quem não existe.'),
  ],
  mHead: x('A note, added later', 'Uma nota, posta depois'),
  mSign: [x('Marion Wheeler, chief of Antimemetics', 'Marion Wheeler, chefe da Antimemética'), x('30 November 2015', '30 de novembro de 2015')],
  sign: x('Once, in place of the name of the thing, the note has this sign: వ. The file does not explain it.', 'Uma vez, no lugar do nome da coisa, a nota traz este sinal: వ. A ficha não o explica.'),
  a: [
    x('I found your body.', 'Achei o seu corpo.'),
    x('I don’t mind admitting that it threw me badly. I used to know a Marion. It was for a short while, a long time ago, and she did not give up as easily as you.', 'Não me importo de admitir que isso me deixou muito desnorteado. Conheci uma Marion. Foi por pouco tempo, há muito tempo, e ela não se dava por vencida tão fácil quanto você.'),
    x('I am afraid you missed something. By what I can see here, this was never the only site of the Division. The others must still be standing, like this one, only most people who walk past cannot see them.', 'Receio que você deixou passar uma coisa. Pelo que vejo aqui, esta nunca foi a única base da Divisão. As outras devem continuar de pé, como esta, só que a maioria de quem passa não consegue ver.'),
    x('I think your plan is older than you know. You were not free to keep the details, so you set it going more than once. There is another vault like the one below, at Site 167.', 'Acho que o seu plano é mais antigo do que você sabe. Como você não podia guardar os detalhes, pôs o plano em prática mais de uma vez. Existe outro cofre como o de baixo, no Sítio 167.'),
    x('It is probably in ruins, and it is a very long way on foot. Still, I think it is better than half a chance.', 'Deve estar em ruínas, e é muito longe a pé. Mesmo assim, acho que é mais do que meia chance.'),
    x('The world has turned into something of a horror show, and I could die on this errand too. Either way, I trust whoever comes after me and reads this to try the same.', 'O mundo virou uma espécie de show de horrores, e eu também posso morrer nesta empreitada. De todo jeito, confio que quem vier depois de mim e ler isto vai tentar o mesmo.'),
    x('Still existing, despite everything,', 'Ainda existindo, apesar de tudo,'),
  ],
  aSign: [x('Adam Wheeler, interloper', 'Adam Wheeler, intruso'), x('4 May 2017', '4 de maio de 2017')],
  over: x('The file ends there, without saying whether he arrived.', 'A ficha acaba aí, sem dizer se ele chegou.'),
  left: x('What the original has besides', 'O que o original tem a mais'),
  leftP: [
    x('Four files with their numbers blacked out, which would be the first tremors of it.', 'Quatro fichas de número apagado, que seriam os primeiros tremores dela.'),
    x('The attachments it mentions and never shows, such as the drawing of the machine.', 'Os anexos que ela cita e nunca mostra, como o desenho da máquina.'),
  ],
  tale: x('This file is the middle of a story', 'Esta ficha é o meio de uma história'),
  taleP: [
    x('It is called There Is No Antimemetics Division, by the same author, and it follows the people who fight this thing without being able to remember it.', 'Ela se chama There Is No Antimemetics Division, é do mesmo autor e acompanha a gente que luta contra esta coisa sem conseguir se lembrar dela.'),
    x('What you read here gives away what happens to Marion. The story starts long before that, and it is worth reading from the beginning.', 'O que você leu aqui já entrega o que acontece com a Marion. A história começa muito antes disso, e vale ler do começo.'),
  ],
  taleGo: x('Read it from the beginning', 'Ler do começo'),
  taleIn: x('All sixteen tales, whole, here on the site.', 'Os dezesseis contos inteiros, aqui no site, em inglês.'),
  kin: x('Linked to this one', 'Ligados a este'),
  kinP: [
    ['055', x('By the same author, with CptBellman. Another secret that slips out of the head, and Dr. Hughes is in that file too.', 'Do mesmo autor, com CptBellman. Outro segredo que escapa da cabeça, e o Dr. Hughes também está naquela ficha.')],
    ['033', x('A number that was missing. The top line of the original page leads to it, without saying why.', 'Um número que faltava. A linha do alto da página original leva até ela, sem dizer por quê.')],
    ['2256', x('By the same author. Enormous animals that slip out of the memory of whoever saw them.', 'Do mesmo autor. Bichos enormes que escapam da memória de quem os viu.')],
  ] as [string, Text][],
}

/** Every key is an input: a real button for the hand, the keyboard and the screen reader. */
const key = (k: string, name = k, cls = '') => `<input type="button" value="${k}" data-k="${k}" aria-label="${name}"${cls ? ` class="${cls}"` : ''}>`

const p = (L: Lang, t: Text | Text[]) => (Array.isArray(t) ? t : [t]).map((v) => `<p>${v[L]}</p>`).join('')
const part = (L: Lang, cls: string, body: string, h?: Text) => `<section class="cl ${cls}">${h ? `<h2>${h[L]}</h2>` : ''}${body}</section>`
/** A clean room: how the street around it looks is in KEYS (walk.ts). */
const room = (k: string, cls: string, body: string) => `<div class="cl-room ${cls}" data-at="${k}">${body}</div>`
/** The sign of the note, drawn here so that no device shows it as a broken letter. The character stays in the text, out of sight. */
const SIGN = '<svg viewBox="85 22 345 390" aria-hidden="true" focusable="false"><path d="M178 80L252 157L368 36M252 157C332 158 392 208 392 292C392 345 362 373 318 373C282 373 264 350 242 318C222 288 204 273 176 273C146 273 123 295 123 323C123 352 146 373 175 373C205 373 222 352 236 325" fill="none" stroke="currentColor" stroke-width="50" stroke-linejoin="round"/></svg><span class="cl-lido">వ</span>'
const glyph = (L: Lang, t: string) => t.replace(/వ/g, `<span class="cl-sign" role="img" aria-label="${L === 'en' ? 'a sign' : 'um sinal'}">${SIGN}</span>`)
const eof = (L: Lang) => `<p class="cl-eof">${END_FILE[L]}</p>`
const opened = () => getNote('3125.open', 0)

/** The first thing behind the door. */
const threshold = (L: Lang) => part(L, 'cl-open', `<h2 tabindex="-1">${W.open[L]}</h2>${p(L, W.openP)}`)
/** The second note, the strokes that close over it, and what comes after them. */
const answered = (L: Lang) => `${room('white', 'is-sheet', `${part(L, 'cl-note is-m', `${W.m.map((t) => `<p>${glyph(L, t[L])}</p>`).join('')}<p class="cl-by">${W.mSign[0][L]}<br>${W.mSign[1][L]}</p>`)}${part(L, 'cl-aside', `<p>${glyph(L, W.sign[L])}</p>`)}`)}
  <div class="cl-shut" data-at="shut" aria-hidden="true"></div>
  ${room('again', 'is-sheet', `${part(L, 'cl-note is-a', `${W.a.map((t) => `<p>${t[L]}</p>`).join('')}<p class="cl-by">${W.aSign[0][L]}<br>${W.aSign[1][L]}</p>`)}${part(L, 'cl-over', `${eof(L)}${p(L, W.over)}`)}`)}`
const inside = (L: Lang, all: boolean) => `
  ${room('turn', 'is-on', part(L, 'cl-turn', `<p class="cl-was"><s>${W.was[L]}</s></p><h2>${W.is[L]}</h2><div class="cl-two">${p(L, W.isP)}</div>${p(L, W.code)}`))}
  ${room('see', '', part(L, 'cl-what', p(L, W.whatP), W.what) + part(L, 'cl-see', p(L, W.seeP), W.see))}
  ${room('come', '', part(L, 'cl-come', hoursArt.replace('@', W.hours[L]) + p(L, W.comeP), W.come) + part(L, 'cl-mach', p(L, W.machP), W.mach))}
  ${room('heap', '', part(L, 'cl-heap', p(L, W.heapP), W.heap))}
  ${W.n.map((n, i) => room(`n${i}`, 'is-n', part(L, 'cl-n', `<p class="cl-num">${n[L === 'en' ? 0 : 1]}</p>${p(L, n[2])}`))).join('')}
  ${room('deep', 'is-deep', part(L, 'cl-below', `<figure>${deepArt.replace('@', W.deepA[L])}<figcaption>${W.deepC[L]}</figcaption></figure><div>${p(L, W.deepP)}</div>`, W.deep))}
  <div class="cl-view" data-at="all" aria-hidden="true"></div>
  ${room('white', 'is-later', part(L, 'cl-later', `<h2 tabindex="-1">${W.mHead[L]}</h2>${all ? '' : `<button type="button" class="cl-more">${W.more[L]}</button>`}`))}
  <div class="cl-fold${all ? ' is-open' : ''}"><div>${all ? answered(L) : ''}</div></div>
  ${all ? '' : room('white', 'is-sheet cl-end2', part(L, 'cl-over', eof(L)))}
  ${room('again', 'is-last', `${part(L, 'cl-tale', `${doorArt}<div>${p(L, W.taleP)}</div><a href="/tale/antimemetics">${W.taleGo[L]}</a><small>${W.taleIn[L]}</small>`, W.tale)}${part(L, 'cl-left', `<ul>${W.leftP.map((t) => `<li>${t[L]}</li>`).join('')}</ul>`, W.left)}${part(L, 'cl-left', `<ul>${W.kinP.map(([n, t]) => `<li><a href="/scp/${n}">SCP-${n}</a> ${t[L]}</li>`).join('')}</ul>`, W.kin)}`)}`

export function cleanPlace(L: Lang): string {
  const o = opened()
  return `<div class="cls${o ? ' is-open is-still' : ''}">
    <canvas class="cl-street" aria-hidden="true"></canvas>
    <div class="cl-room is-first" data-at="street">
      ${part(L, 'cl-front', `<h2>${W.front[L]}</h2><div class="cl-card"><p class="cl-clue">${W.clue[L]}</p><p class="cl-no">SCP-3125 · Keter</p>${p(L, FILE)}${eof(L)}</div>`)}
      ${part(L, 'cl-code', `<p class="cl-door">${W.door[L]}</p><div class="cl-pad" role="group" aria-label="${W.keys[L]}"><p class="cl-out" role="status" aria-label="${W.shown[L]}"></p>${['7', '8', '9', '4', '5', '6', '1', '2', '3'].map((k) => key(k)).join('')}${key('CLR', W.clear[L], 'is-clr')}${key('0')}${key('GO', W.go[L], 'is-go')}</div><button type="button" class="cl-skip"${o ? ' hidden' : ''}>${W.skip[L]}</button>`)}
      <div class="cl-gate"><div class="cl-first">${o ? threshold(L) : ''}</div><i aria-hidden="true"></i><i aria-hidden="true"></i></div>
    </div>
    <div class="cl-rest">${o ? inside(L, o > 1) : ''}</div>
    <div class="cl-back" aria-hidden="true"></div>
  </div>`
}

/** The keypad, the door and the second note. */
export function doors(page: HTMLElement, L: Lang, calm: boolean): () => void {
  const at = <E extends HTMLElement>(q: string) => page.querySelector<E>(q)!, all = at('.cls'), pad = at('.cl-pad'), out = at('.cl-out'), skip = at('.cl-skip'), keys = [...pad.querySelectorAll('input')]
  let typed = '', byType = false, busy = opened() > 0, timers: number[] = []
  const later = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms)) }
  const show = (how: '' | 'no' | 'yes' | 'sign', html: string) => { out.dataset.how = how; out.innerHTML = html }
  const lock = () => keys.forEach((k) => (k.disabled = true))
  const digits = () => show('', [...typed].map((d) => `<b>${d}</b>`).join(''))
  if (busy) { show('yes', W.yes[L]); lock() }
  const enter = () => {
    if (busy) return
    busy = true; timers.forEach(clearTimeout); timers = []
    setNote('3125.open', 1); show('yes', W.yes[L])
    at('.cl-first').innerHTML = threshold(L); at('.cl-rest').innerHTML = inside(L, false)
    const h = at('.cl-first h2')
    later(calm ? 0 : 450, () => {
      all.classList.add('is-open'); h.focus({ preventScroll: true }); lock(); skip.hidden = true
      const y = h.getBoundingClientRect().top
      if (!calm || y > innerHeight - 120) at('.cl-gate').scrollIntoView({ behavior: calm ? 'instant' : 'smooth', block: 'start' })
    })
    later(calm ? 700 : 2600, () => all.classList.add('is-still'))
  }
  const press = (k: string) => {
    if (busy) return
    // what is still on the display from a refusal goes away with the next key
    if (out.dataset.how) { timers.forEach(clearTimeout); timers = []; digits() }
    if (k === 'CLR') { typed = ''; return digits() }
    if (k !== 'GO') { if (typed.length < 5) typed += k; return digits() }
    if (typed === '55555') return enter()
    if (typed.length < 5) return show('no', W.short[L])
    typed = ''
    const sign = `<span class="cl-sign" aria-hidden="true">${SIGN}</span>`
    if (calm) return show('no', `${W.no[L]} ${sign}`)
    show('no', W.no[L]); later(1100, () => { show('sign', sign); later(620, digits) })
  }
  const onKey = (e: KeyboardEvent) => {
    if (busy || e.altKey || e.ctrlKey || e.metaKey) return
    const el = document.activeElement as HTMLElement | null, mine = pad.contains(el)
    if (!mine) { // whoever types with nothing chosen, and the keypad in front of them, is typing on it
      if (el && el !== document.body && !/^(MAIN|DIV)$/.test(el.tagName)) return
      const r = pad.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight + 40) return
    }
    if (/^\d$/.test(e.key)) { byType = true; return press(e.key) }
    if (e.key === 'Backspace') { e.preventDefault(); if (out.dataset.how) typed = ''; else typed = typed.slice(0, -1); return digits() }
    if (e.key === 'Enter' && byType) { e.preventDefault(); byType = false; press('GO') }
  }
  const onClick = (e: Event) => {
    const el = e.target as HTMLElement, k = el.closest<HTMLElement>('[data-k]')
    if (k) { byType = false; return press(k.dataset.k!) }
    if (el.closest('.cl-skip')) return enter()
    const more = el.closest<HTMLButtonElement>('.cl-more'); if (!more) return
    setNote('3125.open', 2)
    const fold = at('.cl-fold'); fold.firstElementChild!.innerHTML = answered(L)
    at('.cl-later h2').focus({ preventScroll: true }); more.remove()
    const tail = page.querySelector('.cl-end2')
    if (calm) { tail?.remove(); return fold.classList.add('is-open') }
    tail?.classList.add('is-going'); requestAnimationFrame(() => requestAnimationFrame(() => fold.classList.add('is-open'))); later(1500, () => tail?.remove())
  }
  page.addEventListener('click', onClick); addEventListener('keydown', onKey)
  return () => { timers.forEach(clearTimeout); page.removeEventListener('click', onClick); removeEventListener('keydown', onKey) }
}
