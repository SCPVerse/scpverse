// SCP-4991 to read: the page is the cover story of the file, the cheerful goodbye of a game that never existed. People who found an old post
// on their own accounts ask about it, one post at a time, and the notice answers on a paper ribbon. The ribbons come later and shorter,
// until one unrolls with nothing written on it. The page never says that the excuse failed. The confetti is confetti.ts.
// Size of a post: how many people reacted to it in the file, from 2.1 million down to 3. Nobody is told that either.
// Left out on purpose (part 7 and 9 of folhas/4991.md): the names of real people and of the networks, facts 39 and the cuts of 40 to 42.
import './style.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { confetti } from './confetti'
import { ASKS, LAST, LAST_A, NONE, OPEN, TRUE } from './text'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const view = () => readPage({
  id: '4991',
  name: x('So this is how the world ends', 'Então é assim que o mundo acaba'),
  hook: x('Did your account post by itself in April 2016? Relax. It was only a game.', 'A sua conta postou sozinha em abril de 2016? Calma. Era só um jogo.'),
  author: 'fishingenthusiast & Westrin',
  acs: {
    clear: 4, contain: 'neutralized', origin: 'ours',
    why: {
      disrupt: x('The big social networks, for two days.', 'As grandes redes sociais, por dois dias.'),
      risk: x('The account posted by itself, and whoever tried to write only got errors.', 'A conta postava sozinha, e quem tentava escrever só via erros.'),
    },
  },
  ours: x('The goodbye notice, the people who ask, their questions, the answers and the confetti are SCPVerse creations. The posts are from the file, told in our words, and some come from accounts of real people in the file, whose names we left out.', 'O aviso de despedida, as pessoas que perguntam, as perguntas, as respostas e o confete são criação do SCPVerse. Os posts são da ficha, contados com as nossas palavras, e alguns saem, na ficha, de contas de gente real, com os nomes de fora.'),
  left: [
    x('A college of magic, warning its students not to try magic with insects for now, and closing the passages to the fairies.', 'Uma faculdade de magia, que avisa os alunos para não tentar magia com insetos por enquanto e fecha as passagens para as fadas.'),
    x('More of the conversation about Kolt Moor: jokes about God, and someone who thinks the plan would do more harm than good to villages around the Middle East.', 'Mais da conversa sobre Kolt Moor: piadas sobre Deus, e alguém que acha que o plano faria mais mal do que bem às aldeias da região do Oriente Médio.'),
    x('A famous singer who says that it all ends in tears anyway.', 'Um cantor famoso que diz que, de qualquer jeito, tudo acaba em lágrimas.'),
    x('A line at the top of the file, with no owner: you will be turned into nests for them.', 'Uma frase no alto da ficha, sem dono: vocês vão servir de ninho para eles.'),
  ],
  kin: [
    { id: '2747', name: x('As below, so above', 'Como Abaixo, Assim Acima'), why: x('There too, all that is left is what people said about it.', 'Lá também só sobra o que as pessoas disseram.') },
    { id: '1425', name: x('Star Signals', 'Sinais das Estrelas'), why: x('There, whole weeks were wiped from memory and from the records.', 'Lá, semanas inteiras foram apagadas da memória e dos registros.') },
  ],
  next: { id: '5000', name: x('Why?', 'Por Quê?'), why: x('There the Foundation turns its back on the world too, and does not say why.', 'Lá a Fundação também vira as costas para o mundo, sem dizer por quê.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L]).replace(/\b\d[.,]?\d* (?:million|milhões|mil)\b(?: de dólares)?|SCP-\d+|O5-1|\b(?:April|July) \d+|\d+ de abril/g, (m) => `<span class="c-nb">${m}</span>`)
    // from 3 people to 2.1 million, on a scale the eye can follow
    const size = (n = 100) => (Math.log10(n) / Math.log10(2100000)).toFixed(3)
    const asks = ASKS.map((a, i) => `<section class="c-x ${a.c ?? ''}" style="--i:${i};--w:${(i / (ASKS.length - 1)).toFixed(3)};--n:${size(a.n)}" data-f="${a.f}">
      <p class="c-a tx">${t(a.a)}</p>
      ${a.p ? `<p class="c-p tx">${t(a.p)}</p>` : ''}
      ${a.c === 'is-birds' ? '<div class="c-gap" aria-hidden="true"></div>' : ''}
      ${a.p2 ? `${a.p2[0] ? `<p class="c-a tx">${t(a.p2[0])}</p>` : ''}<p class="c-p tx is-2">${t(a.p2[1])}</p>` : ''}
      <p class="c-q tx">${t(a.q)}</p>
      <p class="c-r tx is-c${i % 5}"><span>${a.r ? t(a.r) : `<em class="sr-only">${L === 'en' ? '(a ribbon with nothing written on it)' : '(uma fita sem nada escrito)'}</em>`}</span></p>
    </section>`).join('')
    const title = L === 'en' ? ['Thanks', 'for playing!'] : ['Obrigado', 'por jogar!']
    let k = 0
    // the last post goes on inside its own quotes: the key stayed down. One element per letter, so they can come one by one
    const stuck = [...'y'.repeat(36), '”'].map((ch, i) => `<i style="--k:${Math.max(0, i - 3)}">${ch}</i>`).join('')
    const letters = (s: string) => `<span class="c-w">${[...s].map((ch) => (ch === ' ' ? '</span> <span class="c-w">' : `<i class="is-c${k++ % 5}">${ch}</i>`)).join('')}</span>`
    return `<canvas class="c-conf" aria-hidden="true"></canvas>
    <div class="c-party">
      <header class="c-open">
        <h1 class="tx" aria-label="${title.join(' ')}"><span aria-hidden="true">${title.map(letters).join('<br>')}</span></h1>
        <p class="c-lead tx">${t(OPEN)}</p>
      </header>
      <div class="c-asks">${asks}</div>
    </div>
    <section class="c-true"><div class="c-col">
      <h2 class="tx">${t(NONE)}</h2>
      ${TRUE.map(([f, k]) => `<p class="tx" data-f="${f}">${t(k)}</p>`).join('')}
      <div class="c-bar tx">${p.bar}</div>
    </div></section>
    <section class="c-last" data-f="44 45">
      <p class="c-a tx">${t(LAST_A)}</p>
      <p class="c-p tx">${t(LAST).slice(0, -1)}<span class="c-y" aria-hidden="true">${stuck}</span><span class="sr-only">${L === 'en' ? ' (the letter y, 36 times in a row)”' : ' (a letra y, 36 vezes seguidas)”'}</span></p>
    </section>
    <footer class="c-foot"><div class="c-two"><div class="tx">${p.left}</div><div class="tx">${p.next.replace('<b>', `<span class="c-then">${L === 'en' ? 'Next file to read' : 'Próxima ficha para ler'}</span><b>`)}<p>${p.credit}</p><p>${p.ours}</p><p class="c-links">${p.licence}${p.source}</p></div></div></footer>`
  },
  mount({ main, reduced, onEnd }) {
    onEnd(confetti(main.querySelector('.c-conf')!, main, reduced))
    const wait = main.querySelectorAll<HTMLElement>('.c-r, .c-y')
    if (reduced) return wait.forEach((e) => e.classList.add('is-on'))
    const io = new IntersectionObserver((all) => all.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('is-on')
      io.unobserve(e.target)
    }), { rootMargin: '0px 0px -8% 0px' })
    wait.forEach((e) => io.observe(e))
    onEnd(() => io.disconnect())
  },
})
