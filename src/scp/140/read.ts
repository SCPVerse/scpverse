// SCP-140 to read: the book itself, lying closed and seen by the edges of its leaves. It starts at its old last line, and cannot stay there.
// Brown ink is what was printed; black ink is what grew. The ribbon marks "The end", and goes down with whoever reads.
// Three leaves look like no other: the historian's room, where everything is blank but his note; the signature, drawn twice and the same;
// and the dig, one line to a leaf, with a corner of the book torn off.
// Left out on purpose, and never hinted at: how the historian died, that no blood of his was in the room, cannibalism, the word genocide,
// the idea of a separate species. The book never asks for ink, and does not say where the first ink came from.
// Kept for the last lines: that it grew twice with no ink at all. The text stops there, without a full stop, and there is still paper.
import './style.css'
import type { AcsEntry } from '../../ui/acs-bar'
import { readPage } from '../../ui/read-page'
import type { PageCtx, Text } from '../../ui/scp-page'
import { leaves, sign, stain, tear } from './leaves'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  title: x('A Chronicle of the Daevas', 'Uma Crônica dos Daevas'),
  tag: x('Keep at least 15 metres from any ink or blood', 'Manter a pelo menos 15 metros de tinta ou sangue'),
  end: x('The end.', 'Fim.'),
  // the first end, in the old ink
  e1: x('The Chinese general Qin Kai won the last battle, and the empire ended on this line.', 'O general chinês Qin Kai venceu a última batalha, e o império acabou nesta linha.'),
  a1: x('It was more than two hundred years before Christ, and almost nothing was left of the Daevites. That was how I ended, until ink touched me.', 'Foi mais de duzentos anos antes de Cristo, e dos daevitas não sobrou quase nada. Era assim que eu terminava, até a tinta encostar em mim.'),
  a2: x('I am a modern history book with a plain black cover. I tell of the Daevites, an ancient people from the south of central Siberia. When I am given ink, their empire lasts longer in my pages, and new traces of it turn up in the ground.', 'Sou um livro de história moderno, de capa preta comum. Conto a história dos daevitas, um povo antigo do centro-sul da Sibéria. Quando ganho tinta, o império deles dura mais nas minhas páginas, e sinais novos dele aparecem na terra.'),
  // what the ink did
  e2: x('The Chinese general Qin Kai won <b>one of the battles</b>, and the empire <b>drew back</b> on this line.', 'O general chinês Qin Kai venceu <b>uma das batalhas</b>, e o império <b>recuou</b> nesta linha.'),
  b1: x('The ones who escaped came together, moved to another part of central Siberia and slowly raised the empire again. They kept advancing, in their culture and in what they could build. I did not have this chapter. It came with the ink.', 'Os que escaparam se juntaram, foram para outra parte da Sibéria central e, aos poucos, ergueram o império de novo. Continuaram avançando, na cultura e na técnica. Eu não tinha este capítulo. Ele veio com a tinta.'),
  b2: x('The first end is known from the journal of a historian, kept on his computer at home. I still stopped there the first time he read me.', 'O primeiro fim se conhece pelo diário de um historiador, guardado no computador da casa dele. Eu ainda parava ali quando ele me leu pela primeira vez.'),
  r1: x('Any liquid that can be used to write makes me grow.', 'Qualquer líquido que sirva para escrever me faz crescer.'),
  r2: x('Human blood does it most. A little or a lot, the number of new pages does not follow the amount of liquid.', 'Sangue humano é o que mais faz efeito. Pouco ou muito, o número de páginas novas não acompanha a quantidade de líquido.'),
  r3: x('What comes in is mostly later history, with people and objects I did not have before. A final defeat turns into a stumble.', 'O que mais entra é história mais recente, com gente e objetos que eu não tinha. Uma derrota final vira um tropeço.'),
  r4: x('Several containment breaches came later, and some of them are in that same journal. That is where so many pages came from.', 'Depois houve várias falhas de contenção, e algumas estão nesse mesmo diário. Foi delas que vieram tantas páginas.'),
  // the people
  p1: x('The centuries go by, and the Daevites hardly change.', 'Os séculos passam, e os daevitas quase não mudam.'),
  p2: x('In all of them there is war, conquest, the worship of ancestors, human sacrifice, and cities ruling over great numbers of enslaved people. There are also rituals of magic, and it seems that they worked.', 'Em todos há guerra, conquista, culto aos antepassados, sacrifício humano e cidades que mandam em muita gente escravizada. Há também rituais de magia, e ao que parece eles funcionavam.'),
  p3: x('If I am telling the truth, this people made objects and creatures that the Foundation would have to lock away one by one.', 'Se eu digo a verdade, esse povo fez objetos e criaturas que a Fundação teria de trancar um por um.'),
  q1: x('The Daevites were ruled by the daeva, a nobility that governed in the name of religion and worked magic.', 'Quem mandava nos daevitas eram os daeva, uma nobreza que governava em nome da religião e fazia magia.'),
  q2: x('Their names come back century after century. The researchers thought the names were handed down. Then came new evidence, and the events of a certain day whose date is blacked out. Now it seems they were the same people, living far longer than anyone should.', 'Os nomes deles voltam século após século. Os pesquisadores achavam que eram nomes herdados. Depois vieram provas novas e o que aconteceu num certo dia, de data apagada. Hoje parece que eram as mesmas pessoas, vivendo muito além do normal.'),
  // the room
  s1: x('I was found in the office of the historian who kept that journal, at a university. He had already died.', 'Fui achado na sala do historiador do diário, numa universidade. Ele já tinha morrido.'),
  s2: x('Every text within fifteen metres of me was blank, except several books on the history of the region. Those now spoke of the Daevites.', 'Todo texto a até quinze metros de mim estava em branco, menos vários livros sobre a história da região. Esses agora falavam dos daevitas.'),
  s3: x('Pens, printers and ink cartridges were all empty.', 'Canetas, impressoras e cartuchos de tinta estavam todos vazios.'),
  n1: x('His colleagues say they found a note beside me, in his handwriting, in faded ink.', 'Os colegas dele contam que acharam um bilhete ao meu lado, com a letra dele, em tinta desbotada.'),
  n2: x('I have to know. I’m sorry.', 'Eu preciso saber. Me desculpem.'),
  // who made me
  m1: x('I was published in the 20th century, but I tell everything as if I had been there.', 'Fui publicado no século 20, mas conto tudo como quem esteve lá.'),
  m2: x('I read more like a biography than a history book: everyday life, the words people said, the day they were born.', 'Pareço mais uma biografia do que um livro de história: tenho a vida de todo dia, as frases das pessoas, o dia em que nasceram.'),
  m3: x('The author signed me inside the cover, and the name cannot be read. A wealthy person paid for the printing. The Foundation calls that person SCP-140-A, and the signature on the contract matches mine.', 'O autor me assinou por dentro da capa, e não se consegue ler o nome. Uma pessoa rica pagou a impressão. A Fundação a chama de SCP-140-A, e a assinatura dela no contrato é igual à minha.'),
  g1: x('Inside my cover', 'Dentro da minha capa'),
  g2: x('On the printer’s contract', 'No contrato da gráfica'),
  m4: x('SCP-140-A is also one of the people described in my pages. Of all those people, I record the death of only some.', 'A SCP-140-A também é uma das pessoas descritas nas minhas páginas. De toda essa gente, só de alguns eu registro a morte.'),
  m5: x('More than forty copies from that printing were left without ink. It seems the rest of that printing drained it out of them.', 'Mais de quarenta cópias daquela impressão ficaram sem tinta. Ao que parece, as cópias restantes dessa impressão a sugaram.'),
  m6: x('The search for the author still goes on.', 'O autor é procurado até hoje.'),
  // the end of today
  e3: x('Genghis Khan crushed the empire early in his conquests.', 'Gengis Khan esmagou o império no começo das suas conquistas.'),
  c0: x('This is where I end today, more than a thousand years below the other one. I do not say for certain what became of several cities, or of many important people.', 'Hoje é aqui que eu termino, mais de mil anos abaixo do outro fim. Não digo ao certo o que houve com várias cidades, nem com muita gente importante.'),
  c1: x('I have far more leaves than fit between my covers, so there is still a way to go down.', 'Tenho muito mais folhas do que cabem entre as minhas capas, por isso ainda falta descer.'),
  // the ground
  t1: x('In the ground, archaeologists find objects and traces from the centuries I have gained.', 'Na terra, os arqueólogos acham objetos e sinais dos séculos que eu ganhei.'),
  t2: x('Some turned up in places that had already been dug through completely.', 'Alguns apareceram em lugares que já tinham sido escavados por inteiro.'),
  t3: x('There are ruins in Siberia, in northern Iran and in Mongolia. Signs of contact and of war go from the Carpathians to northern Pakistan and China.', 'Há ruínas na Sibéria, no norte do Irã e na Mongólia. Sinais de contato e de guerra vão dos Cárpatos ao norte do Paquistão e à China.'),
  // the dig, one line to a leaf
  d1: x('At one dig, a great many people were killed or hurt.', 'Numa escavação, muita gente morreu ou se feriu.'),
  d2: x('Two of the anomalous things there were given numbers. SCP-140-1 was neutralized. SCP-140-2 is still at large. The file does not say what they are.', 'Duas das coisas anômalas dali ganharam número. A SCP-140-1 foi neutralizada. A SCP-140-2 continua solta. A ficha não diz o que elas são.'),
  d3: x('A missile hit the place and destroyed everything else that was not normal there.', 'Um míssil acertou o lugar e destruiu tudo o mais que não era normal ali.'),
  d4: x('Since that day, archaeologists who dig for the Daevites go with an armed team.', 'Desde aquele dia, os arqueólogos que procuram os daevitas vão com uma equipe armada.'),
  d5: x('Whether SCP-140-A, or people working for them, had a part in it is still being investigated.', 'Ainda se investiga se a SCP-140-A, ou gente dela, teve parte nisso.'),
  // the vault
  v1: x('Now I live in a sealed vault at Site-76, with a single desk.', 'Agora moro num cofre lacrado do Sítio-76, com uma única mesa.'),
  v2: x('Whoever studies me reads copies made without the author’s signature. Those do not grow.', 'Quem me estuda lê cópias preparadas sem a assinatura do autor. Essas não crescem.'),
  v3: x('I am the only one they keep, to study me and as an early warning: what appears in me shows what may appear in the world. The other copies from my printing are to be found and destroyed. Some already were. Others are still out there.', 'Só eu fico guardado, para estudo e como alarme: o que aparece em mim mostra o que pode aparecer no mundo. As outras cópias da minha impressão têm de ser achadas e destruídas. Algumas já foram. Outras continuam soltas por aí.'),
  w1: x('My readers grow suspicious and uneasy, sometimes sick. Even so, almost all of them find me fascinating and want to go on. One in fifteen notices a faint smell of dried blood.', 'Quem me lê fica desconfiado e inquieto, às vezes enjoado. Mesmo assim, quase todos me acham fascinante e querem continuar. Um em cada quinze sente, bem fraco, cheiro de sangue seco.'),
  w2: x('Those who become obsessed are given a drug that makes them forget and, if needed, false memories. They are moved to another project and watched, in case it comes back.', 'Quem fica obcecado toma um remédio para esquecer e, se for preciso, ganha lembranças falsas. Muda de projeto e continua vigiado, para ver se recai.'),
  // the fear, and the line that does not stop
  f1: x('The researchers have marked a year, blacked out in the file.', 'Os pesquisadores marcaram um ano, que está apagado na ficha.'),
  f2: x('If this empire rises again in history after that year, as an enemy, the threat is grave. It reaches today, and maybe even the past. Even their best forecast is a war across the whole world, with a great many dead, society turned upside down and the end of the Foundation’s secrecy.', 'Se este império renascer na história depois daquele ano, como inimigo, a ameaça é grave. Ela chega até hoje, e talvez até o passado. Mesmo a melhor previsão deles é uma guerra no mundo todo, com muitos mortos, a sociedade virada do avesso e o fim do segredo da Fundação.'),
  z1: x('No ink gets into the vault. Even so, twice I have grown in here, shut, without a single drop, and the next line', 'No cofre não entra tinta. Mesmo assim, duas vezes eu cresci aqui dentro, fechado, sem uma gota, e a próxima linha'),
}
const acs: Omit<AcsEntry, 'id'> = {
  contain: 'keter', origin: 'ours',
  why: {
    disrupt: x('Ink vanishes up to 15 metres from the book, but the new objects and traces turn up in distant countries.', 'A tinta some a até 15 metros do livro, mas os objetos e sinais novos aparecem em países distantes.'),
    risk: x('Readers tend to feel uneasy, sometimes sick, and still want to go on. Some may become obsessed.', 'Quem lê costuma ficar inquieto, às vezes enjoado, e mesmo assim quer continuar. Alguns podem ficar obcecados.'),
  },
}

/** The ribbon lies at the first end until the reader goes past it. It never goes back up: the book does not either. */
function mount({ root, reduced, onEnd }: PageCtx): void {
  const book = root.querySelector<HTMLElement>('.l-block')!, tape = root.querySelector<HTMLElement>('.l-tape')!
  const [one, two] = [...root.querySelectorAll<HTMLElement>('.l-end')]
  let deep = 0
  const lay = () => {
    const top = book.getBoundingClientRect().top, low = (e: HTMLElement) => e.getBoundingClientRect().bottom - top + 30
    // it lets go when the first end nears the top of the screen, and runs until it is beside the reader's eyes
    const past = innerHeight * 0.36 - one.getBoundingClientRect().bottom
    if (past > 0) deep = Math.max(deep, Math.min(low(one) + past * 1.7, innerHeight * 0.62 - top))
    tape.style.height = `${Math.round(reduced ? low(two) : Math.min(low(two), Math.max(low(one), deep)))}px`
  }
  const seen = new ResizeObserver(lay)
  seen.observe(book)
  addEventListener('scroll', lay, { passive: true })
  onEnd(() => { seen.disconnect(); removeEventListener('scroll', lay) })
}

export const view = () => readPage({
  id: '140',
  name: x('An Incomplete Chronicle', 'Um Registro Incompleto'),
  hook: x('A history book that grows when ink touches it. The empire it tells of lasts longer, and new traces of it turn up in the ground.', 'Um livro de história que cresce quando encosta em tinta. O império que ele conta dura mais, e aparecem sinais novos dele na terra.'),
  author: 'AssertiveRoland',
  acs,
  ours: x('The voice of the book, the ribbon, the closing lines, the brown of the old ink and the drawings of the signature, the handwriting and the torn leaf are SCPVerse creations.', 'A voz do livro, a fita, as frases de encerramento, o marrom da tinta velha e os desenhos da assinatura, da letra do bilhete e da folha rasgada são criação do SCPVerse.'),
  left: [
    x('In approved research, contact with the original may not go past nine hours. An armed guard outside the vault may kill whoever tries to steal it.', 'Em pesquisa aprovada, o contato com o original não pode passar de nove horas. Um guarda armado, do lado de fora do cofre, pode matar quem tentar roubar o livro.'),
    x('The witnesses in the historian’s office had their memory erased, and the changed books were taken away.', 'As testemunhas da sala do historiador tiveram a memória apagada, e os livros mudados foram levados.'),
    x('After the dig, an agent was commended and treated for trauma, and a doctor was honoured for courage after death.', 'Depois da escavação, um agente foi elogiado e tratado do trauma, e alguém com título de doutor foi homenageado pela coragem, depois de morto.'),
  ],
  kin: [{ id: '6140', name: x('The True Empire', 'O Verdadeiro Império'), why: x('Other authors go on with the story of this same empire.', 'Outros autores continuam a história deste mesmo império.') }],
  next: { id: '2747', name: x('As below, so above', 'Como Abaixo, Assim Acima'), why: x('I only gain pages. There, the whole story is gone, and what is left is people talking about it.', 'Eu só ganho páginas. Lá a história inteira sumiu, e restou a conversa sobre ela.') },
  mount,
  body: (L, p) => {
    // a number with hyphens stays whole at the end of a line
    const t = (k: keyof typeof T) => T[k][L].replace(/SCP-140-\w/g, '<span class="l-nb">$&</span>')
    const open = (cls: string, html: string, art = '') => `<section class="l-open ${cls}">${art}<div class="l-say">${html}</div></section>`
    const ps = (...k: (keyof typeof T)[]) => k.map((q) => `<p>${t(q)}</p>`).join('')
    const lead = (k: keyof typeof T) => `<p class="l-lead">${t(k)}</p>`
    return `
    <div class="l-book">
      <header class="l-cover"><h1>${t('title')}</h1><p class="l-tag"><b>SCP-140</b> ${t('tag')}</p></header>
      <div class="l-board"></div>
      <div class="l-block">
        <div class="l-tape" aria-hidden="true"></div>
        ${leaves(54, 0, 26, 11)}
        ${open('is-old', `<div class="l-end"><p class="l-fim">${t('end')}</p><p class="l-last">${t('e1')}</p></div>${ps('a1')}<p class="l-what">${t('a2')}</p>`)}
        <div class="l-spill">${leaves(300, 40, 40, 23)}${stain(77)}</div>
        ${open('is-new', `<p class="l-last">${t('e2')}</p>${ps('b1', 'b2', 'r4')}`)}
        ${leaves(120, 44, 44, 31)}
        ${open('is-new is-r', `${lead('r1')}${ps('r2', 'r3')}`)}
        ${leaves(140, 44, 44, 37)}
        ${open('is-new', `${lead('p1')}${ps('p2', 'p3')}`)}
        ${leaves(110, 44, 44, 29)}
        ${open('is-new is-room', `${ps('s1')}<div class="l-dry" aria-hidden="true">${'<i></i>'.repeat(10)}</div>${ps('s2', 's3')}`)}
        ${leaves(100, 44, 44, 67)}
        ${open('is-new is-note', `${ps('n1')}<p class="l-hand">${t('n2').replace(/\. /, '.</span> <span>').replace(/^/, '<span>')}</span></p>`)}
        ${leaves(130, 44, 44, 71)}
        ${open('is-new is-r', ps('q1', 'q2'))}
        ${leaves(150, 44, 44, 59)}
        ${open('is-new', `<div class="l-end"><p class="l-fim">${t('end')}</p><p class="l-last">${t('e3')}</p></div>${ps('c0', 'c1')}`)}
        ${leaves(210, 44, 44, 41)}
        ${open('is-new is-made', `${lead('m1')}${ps('m2', 'm3')}<div class="l-same"><figure class="l-flap">${sign()}<figcaption>${t('g1')}</figcaption></figure><figure class="l-deal">${sign()}<figcaption>${t('g2')}</figcaption></figure></div>`)}
        ${leaves(120, 44, 44, 73)}
        ${open('is-new is-r', ps('m4', 'm5', 'm6'))}
        ${leaves(190, 44, 44, 79)}
        ${open('is-new', `${lead('t1')}${ps('t2', 't3')}`)}
        ${leaves(130, 44, 30, 83)}
        ${(['d1', 'd2', 'd3', 'd4', 'd5'] as const).map((k, i) => open(`is-new is-dig${k === 'd3' ? ' is-torn' : ''}`, ps(k), k === 'd3' ? tear(101) : '') + leaves([64, 78, 86, 62, 170][i], 30, i < 4 ? 30 : 44, 89 + i * 8)).join('')}
        ${open('is-new', `${lead('v1')}${ps('v2', 'v3')}`)}
        ${leaves(150, 44, 44, 43)}
        ${open('is-new is-r', ps('w1', 'w2'))}
        ${leaves(230, 44, 44, 47)}
        ${open('is-new', `${lead('f1')}${ps('f2')}`)}
        ${leaves(240, 44, 44, 97)}
        ${open('is-new is-stop', ps('z1'))}
        ${leaves(150, 44, 40, 53)}<div class="l-open is-blank"></div>${leaves(330, 40, 0, 61)}
      </div>
      <div class="l-board is-low"></div>
    </div>
    <footer class="l-desk">
      <div class="l-bar">${p.bar}</div>
      <div class="l-small"><p>${p.credit}</p><p>${p.ours}</p><p class="l-links">${p.source}${p.licence}</p></div>
      ${p.left}
      ${p.next}
    </footer>`
  },
})
