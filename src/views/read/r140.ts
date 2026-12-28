// SCP-140 to read: the book itself, lying closed and seen by the edges of its leaves. It starts at its old last line, and cannot stay there.
// Brown ink is what was printed; black ink is what grew. The ribbon marks "The end", and goes down with whoever reads.
// Left out on purpose, and never hinted at: how the historian died and his note, what the rituals were, how the people ended, the dig.
// Kept for the last lines: that it grew twice with no ink at all. The text stops there, without a full stop, and there is still paper.
import './r140.css'
import type { AcsEntry } from '../../ui/acs-bar'
import { readPage } from '../../ui/read-page'
import type { PageCtx, Text } from '../../ui/scp-page'
import { leaves, stain } from './r140-leaves'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  title: x('A Chronicle of the Daevas', 'Uma Crônica dos Daevas'),
  tag: x('Keep at least 15 metres from any ink or blood', 'Manter a pelo menos 15 metros de tinta ou sangue'),
  end: x('The end.', 'Fim.'),
  e1: x('The Chinese general won the last battle, and the empire ended on this line.', 'O general chinês venceu a última batalha, e o império acabou nesta linha.'),
  a1: x('That was how I ended, until ink touched me.', 'Era assim que eu terminava, até a tinta encostar em mim.'),
  a2: x('I am a history book. I tell of an empire in ancient Siberia that no historian knew. When I am given ink, it lasts longer in my pages, and new ruins of it turn up in the ground.', 'Sou um livro de história. Conto um império da Sibéria antiga que historiador nenhum conhecia. Quando ganho tinta, ele dura mais nas minhas páginas, e ruínas novas dele aparecem na terra.'),
  e2: x('The Chinese general won <b>one of the battles</b>, and the empire <b>drew back</b> on this line.', 'O general chinês venceu <b>uma das batalhas</b>, e o império <b>recuou</b> nesta linha.'),
  b1: x('The ones who escaped settled in another part of Siberia and slowly raised everything again. I did not have this chapter. It came with the ink, with names, dates and what each of them said.', 'Os que escaparam foram para outra parte da Sibéria e, aos poucos, ergueram tudo de novo. Eu não tinha este capítulo. Ele veio com a tinta, com nomes, datas e o que cada um disse.'),
  b2: x('They lived off war and enslaved people, and they killed in rituals. It is all in me, in more detail than is decent.', 'Viviam da guerra e de gente escravizada, e matavam em rituais. Está tudo em mim, com mais detalhe do que convém.'),
  e3: x('Genghis Khan crushed the empire early in his conquests.', 'Gengis Khan esmagou o império no começo das suas conquistas.'),
  c1: x('This is where I end today, more than a thousand years below the other one. I have far more leaves than fit between my covers, so there is still a way to go down.', 'Hoje é aqui que eu termino, mais de mil anos abaixo do outro fim. Tenho muito mais folhas do que cabem entre as minhas capas, por isso ainda falta descer.'),
  c2: x('Archaeologists go back to ground they had already dug through and find walls from the centuries I have just gained.', 'Arqueólogos voltam a um terreno que já tinham escavado por inteiro e acham paredes dos séculos que eu acabei de ganhar.'),
  c3: x('I was found in the office of a historian who had already died. His pens were empty. Every text within fifteen metres of me had gone blank, except some books about the region. Those now spoke of my empire.', 'Fui achado na sala de um historiador que já tinha morrido. As canetas dele estavam vazias. Todo texto a até quinze metros de mim tinha ficado em branco, menos alguns livros sobre a região. Esses agora falavam do meu império.'),
  c4: x('Now I live in a vault with a single desk. Whoever studies me reads ordinary copies. Other copies, printed along with me, are still out there. The author signed me, and the signature cannot be read.', 'Agora moro num cofre com uma única mesa. Quem me estuda lê cópias comuns. Outras, impressas junto comigo, continuam soltas por aí. O autor me assinou, e a assinatura não se consegue ler.'),
  c5: x('My readers grow uneasy, sometimes sick, and want to go on. One in fifteen notices a faint smell of dried blood.', 'Quem me lê fica inquieto, às vezes enjoado, e quer continuar. Um em cada quinze sente, bem fraco, cheiro de sangue seco.'),
  d1: x('The researchers fear the day this story reaches the present, because the empire would come with it. No ink gets into the vault. Even so, twice I have grown in here, shut, without a single drop, and the next line', 'Os pesquisadores temem o dia em que esta história chegar ao presente, porque o império viria junto. No cofre não entra tinta. Mesmo assim, duas vezes eu cresci aqui dentro, fechado, sem uma gota, e a próxima linha'),
}
const acs: Omit<AcsEntry, 'id'> = {
  contain: 'keter', origin: 'ours',
  why: {
    disrupt: x('Ink vanishes up to 15 metres from the book, but the new ruins turn up in distant countries.', 'A tinta some a até 15 metros do livro, mas as ruínas novas aparecem em países distantes.'),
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
  hook: x('A history book that grows when ink touches it. The empire it tells of lasts longer, and new ruins turn up in the ground.', 'Um livro de história que cresce quando encosta em tinta. O império que ele conta dura mais, e aparecem ruínas novas na terra.'),
  author: 'AssertiveRoland',
  acs,
  ours: x('The voice of the book, the ribbon, the closing lines and the brown of the old ink are SCPVerse creations.', 'A voz do livro, a fita, as frases de encerramento e o marrom da tinta velha são criação do SCPVerse.'),
  next: { id: '2747', name: x('As below, so above', 'Como Abaixo, Assim Acima'), why: x('I only gain pages. There, the whole story is gone, and what is left is people talking about it.', 'Eu só ganho páginas. Lá a história inteira sumiu, e restou a conversa sobre ela.') },
  mount,
  body: (L, p) => {
    const t = (k: keyof typeof T) => T[k][L]
    const open = (cls: string, html: string) => `<section class="l-open ${cls}"><div class="l-say">${html}</div></section>`
    return `
    <div class="l-book">
      <header class="l-cover"><h1>${t('title')}</h1><p class="l-tag"><b>SCP-140</b> ${t('tag')}</p></header>
      <div class="l-board"></div>
      <div class="l-block">
        <div class="l-tape" aria-hidden="true"></div>
        ${leaves(54, 0, 26, 11)}
        ${open('is-old', `<div class="l-end"><p class="l-fim">${t('end')}</p><p class="l-last">${t('e1')}</p></div><p>${t('a1')}</p><p>${t('a2')}</p>`)}
        <div class="l-spill">${leaves(300, 40, 40, 23)}${stain(77)}</div>
        ${open('is-new', `<p class="l-last">${t('e2')}</p><p>${t('b1')}</p>`)}
        ${leaves(150, 44, 44, 31)}
        ${open('is-new is-r', `<p>${t('b2')}</p>`)}
        ${leaves(190, 44, 44, 37)}
        ${open('is-new', `<div class="l-end"><p class="l-fim">${t('end')}</p><p class="l-last">${t('e3')}</p></div><p>${t('c1')}</p>`)}
        ${leaves(210, 44, 44, 41)}
        ${open('is-new is-r', `<p>${t('c2')}</p><p>${t('c3')}</p>`)}
        ${leaves(170, 44, 44, 43)}
        ${open('is-new', `<p>${t('c4')}</p><p>${t('c5')}</p>`)}
        ${leaves(230, 44, 44, 47)}
        ${open('is-new is-stop', `<p>${t('d1')}</p>`)}
        ${leaves(150, 44, 40, 53)}<div class="l-open is-blank"></div>${leaves(330, 40, 0, 61)}
      </div>
      <div class="l-board is-low"></div>
    </div>
    <footer class="l-desk">
      <div class="l-bar">${p.bar}</div>
      <div class="l-small"><p>${p.credit}</p><p>${p.ours}</p><p class="l-links">${p.source}${p.licence}</p></div>
      ${p.next}
    </footer>`
  },
})
