// SCP-3108 to read: the page itself takes the darts. On one side Nathan, who made the gun, brags; on the other, with nobody
// speaking, the targets of the tests go by. Every target is whole above the line and worse below it, with the dart stuck in
// between, and from that line down the page has lost one more thing for good: the paper, then the bronze frame, the lettering, the
// drawing, the colour, the frame itself. Nathan does not see it. The sixth target is a person, and his side goes blank.
// The joke lettering stays to the end, on purpose: nothing is mended when it stops being funny.
// Left out: what the two people turned into, who they were, the insults, the brand (only the credit has the name of the work).
// That people were shot at, and that he did not know, is for the last third: not in the hook nor on the first screen.
import './r3108.css'
import { loop, sfx } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { dart, defs, gun, gunDown, marks, mini, suv, THING } from './r3108-things'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  car: x('My neighbour had a big car.', 'Meu vizinho tinha um carrão.'),
  small: x('One foam dart later, he had a tiny one.', 'Um dardo de espuma depois, tinha um carrinho.'),
  week: x('I laughed for a week.', 'Ri uma semana.'),
  me: x('Nathan, nice to meet you: I am the one who made the gun. It is a toy, and anything its dart hits gets worse. Worse in the opinion of whoever is holding it.', 'Nathan, muito prazer: fui eu que fiz a arma. É de brinquedo, e tudo o que o dardo dela acerta fica pior. Pior na opinião de quem está com ela na mão.'),
}
/** One row per dart: what was there, what came out, and what Nathan is saying meanwhile. */
const ROWS: { was: string; name: Text; now?: string; out?: Text; he?: Text }[] = [
  { was: 'sheet', name: x('A sheet of office paper.', 'Uma folha de escritório.'), now: 'roll', out: x('Single-ply toilet paper.', 'Papel higiênico de folha simples.'),
    he: x('The doctor questioning me wants to know why. I thought it would be funny. That was all.', 'O doutor que me interroga quer saber por quê. Achei que ia ser engraçado. Foi só por isso.') },
  { was: 'mug', name: x('A coffee mug.', 'Uma caneca de café.'), now: 'cup', out: x('A tea cup.', 'Uma xícara de chá.'),
    he: x('Steel shell, bronze trim. No plastic on anything I make. I take care.', 'Casca de aço, enfeite de bronze. Nas minhas coisas não entra plástico. Eu capricho.') },
  { was: 'can', name: x('A can of soda.', 'Uma lata de refrigerante.'), now: 'rival', out: x('A can from the rival brand. Mike, the guard, complained. So they had him shoot, and the first brand came back: worse depends on who is holding the gun.', 'Uma lata da marca rival. Mike, o guarda, reclamou. Então mandaram ele atirar, e voltou a primeira marca: o pior depende de quem segura a arma.'),
    he: x('I always had good taste. I even wrote on the dart, in red ink, a gamer’s complaint: make this weaker. It only works with that dart.', 'Bom gosto eu sempre tive. Até escrevi no dardo, em tinta vermelha, uma queixa de quem joga videogame: deixem isso mais fraco. Só funciona com aquele dardo.') },
  { was: 'rat', name: x('A rat.', 'Um rato.'), now: 'ant', out: x('An ant.', 'Uma formiga.'),
    he: x('Then I got bored of the gun and gave it to my brother for his birthday. I should have told him to be careful. You live and learn.', 'Depois enjoei da arma e dei ao meu irmão, de aniversário. Eu devia ter avisado para tomar cuidado. Vivendo e aprendendo.') },
  { was: 'dog', name: x('A golden retriever.', 'Uma cadela golden.'), now: 'cat', out: x('A yellow cat of 15.4 kilos, two or three times the usual weight. She still behaves like a dog.', 'Uma gata amarela de 15,4 quilos, umas duas ou três vezes o peso comum. Ela ainda age como cachorro.'),
    he: x('Now you have the gun, right? So tell me. Which one was the funniest?', 'Agora a arma está com vocês, né? Então conta. Qual foi a mais engraçada?') },
  { was: '', name: x('A person.', 'Uma pessoa.') },
]
const WALL = x('At the party, it seems, the dart hit a concrete wall. It turned into loose stones and came down. Three people were lightly hurt.', 'Na festa, ao que parece, o dardo pegou numa parede de concreto. A parede virou pedra solta e caiu. Três pessoas se machucaram de leve.')
const END = {
  two: x('Then another one. In a Foundation test, that one was shot 46 times in a row.', 'Depois, outra. Num teste da Fundação, atiraram nela 46 vezes seguidas.'),
  no: x('This page will not say what the two turned into.', 'Esta página não vai contar em que as duas se transformaram.'),
  ban: x('The ethics committee banned shooting at people.', 'O conselho de ética proibiu atirar em gente.'),
  he: [x('At people?', 'Em gente?'), x('I made a joke. It was only a joke.', 'Eu fiz uma piada. Era só uma piada.'), x('Leave me alone, please. I have nothing else to say.', 'Me deixem sozinho, por favor. Não falo mais nada.')],
  gun: x('The gun is in a vault at Site-64.', 'A arma está num cofre do Site-64.'),
  test: x('Gun and dart only meet for a test: one guard shoots, from a metre away at most, and another watches.', 'Arma e dardo só se juntam para teste: um guarda atira, a no máximo um metro, e outro vigia.'),
  dart: x('The dart is kept somewhere else.', 'O dardo fica em outro lugar.'),
}

export const view = () => {
  let hits = 0 // darts already in the page: a change of language does not take them out
  return readPage({
    id: '3108',
    name: x('The Gun That Makes Things Worse', 'A Arma que Piora as Coisas'),
    hook: x('A toy gun whose foam dart makes anything it hits worse, in the opinion of whoever is holding it. Read on, and the page takes the darts.', 'Uma arma de brinquedo com um dardo de espuma que piora tudo o que acerta, na opinião de quem está com ela na mão. Vá lendo, e a página leva os dardos.'),
    author: 'Modern_Erasmus',
    acs: {
      contain: 'safe', origin: 'ours',
      why: {
        disrupt: x('Only what the dart hits, and any tool, or hand, that tries to take the gun apart.', 'Só o que o dardo acerta, e também a ferramenta, ou a mão, que tentar desmontar a arma.'),
        risk: x('Standing near it does nothing. Whoever takes the dart may stop being who they were.', 'Ficar ao lado não faz nada. Quem levar o dardo pode deixar de ser quem era.'),
      },
    },
    ours: x('The page that takes the darts, the two sides running together and most of what Nathan says are SCPVerse creations. In the file he does mention the neighbour’s car, the joke and the present to his brother.', 'A página que leva os dardos, os dois lados correndo juntos e quase tudo o que Nathan diz são criação do SCPVerse. Na ficha ele cita mesmo o carro do vizinho, a piada e o presente para o irmão.'),
    next: { id: '216', name: x('The Safe', 'O Cofre'), why: x('This one keeps things as they are. Which things depends on the number.', 'Este guarda as coisas como estão. Quais coisas, depende do número.') },
    body: (L, p) => {
      const t = (k: Text) => esc(k[L])
      const was = (i: number) => `<div class="n-was${ROWS[i].was ? '' : ' n-none'}"><p>${t(ROWS[i].name)}</p>${ROWS[i].was ? THING[ROWS[i].was]() : ''}</div>`
      const lost = (n: number) => Array.from({ length: n }, (_, i) => `w${i + 1}`).join(' ')
      const rows = ROWS.slice(0, 5).map((r, i) => `<section class="n-b ${lost(i + 1)}" data-n="${i + 1}"><div class="n-in">
          <p class="n-he">${t(r.he!)}</p>
          <div class="n-list">${dart()}<div class="n-now">${THING[r.now!]()}<p>${t(r.out!)}</p></div>${i === 3 ? `<div class="n-wall">${THING.wall()}<p>${t(WALL)}</p></div>` : ''}${was(i + 1)}</div>
        </div></section>`).join('')
      return `<div class="n-page">${defs()}
        <section class="n-b n-first" data-n="0"><div class="n-top"></div>
          <h1><span>${t(T.car)} ${suv()}</span> <span>${t(T.small)} ${mini()}</span> <span>${t(T.week)}</span></h1>
          <div class="n-in"><p class="n-he">${t(T.me)}</p>
            <div class="n-list"><div class="n-arm">${gunDown()}<p class="n-plate">SCP-3108</p></div>${was(0)}</div></div>
        </section>
        ${rows}
        <section class="n-b ${lost(6)}" data-n="6">
          <div class="n-in n-two"><div class="n-list">${dart()}<p>${t(END.two)}</p>${marks()}<p>${t(END.no)}</p><p>${t(END.ban)}</p></div></div>
          <div class="n-in n-quiet">${END.he.map((k) => `<p class="n-he">${t(k)}</p>`).join('')}</div>
          <div class="n-kept"><div>${gun()}<p>${t(END.gun)}</p></div><p>${t(END.test)}</p><div>${dart('n-lone')}<p>${t(END.dart)}</p></div></div>
          <div class="n-class">${p.bar}</div>
          <div class="n-foot"><p>${p.credit}</p><p>${p.ours}</p><p class="n-li">${p.source}${p.licence}</p>${p.next}</div>
        </section></div>`
    },
    mount: ({ root, reduced, onEnd }) => {
      if (reduced) return
      const bands = [...root.querySelectorAll<HTMLElement>('.n-b')]
      // each dart takes one thing from everything below it, so the bands wait whole until it lands
      const show = () => bands.forEach((b, i) => {
        for (let k = 1; k <= 6; k++) b.classList.toggle(`w${k}`, k <= Math.min(i, hits))
        b.classList.toggle('is-up', i > hits)
      })
      show()
      if (hits === 6) return
      const eye = new IntersectionObserver((seen) => {
        const n = Math.max(0, ...seen.filter((e) => e.isIntersecting).map((e) => +(e.target as HTMLElement).dataset.n!))
        if (n <= hits) return
        const one = n === hits + 1
        hits = n
        show()
        if (one) sfx('papel')
        if (hits === 6) eye.disconnect()
      }, { rootMargin: '99999px 0px -45% 0px' })
      bands.slice(1).forEach((b) => eye.observe(b))
      onEnd(() => eye.disconnect())
    },
    scene: () => {
      const room = loop('lampada', 0.05)
      return { nodes: [], end: () => room.stop(1) }
    },
  })
}
