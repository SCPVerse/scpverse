// SCP-6001 to read: the night David Caspian comes home from the gentler world, he cleans his clothes with a sticky roller, so
// that his bosses see no proof of it, and writes beside each thing where it came from. One white strip, one roll getting thinner
// as the page goes down his jeans, and a last turn that holds only the hair of the goodbye. He tells nobody: that is in the file.
// Kept for the end: why she brought him, the vote, the invitation to stay. Never said: what became of the other David, and that
// the statue, the lizard and the armchair are any number we know.
import './r6001.css'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { crumbs, earth, empty, few, fur, grass, leaf, loose, salt, strays, tuft } from './r6001-stuck'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('Cat', 'Pelo'), x('hair', 'de gata')],
  what: x('SCP-6001 is an invisible dot in Tokyo that joins our world to another one, almost the same but kinder. Nothing comes out of it to attack. The trouble is that the people over there find us violent, and do not know whether they should talk to us. For now, each side only watches the other.', 'O SCP-6001 é um ponto invisível, em Tóquio, que liga o nosso mundo a outro quase igual, só que mais gentil. Nada sai dele para atacar. O problema é que o pessoal de lá nos acha violentos e não sabe se deve falar com a gente. Por enquanto, cada lado só observa o outro.'),
  me: [
    x('I am David Caspian. I work for the SCP Foundation, which studies the impossible and nearly always ends up locking it away. I went to look at that dot every week. Yesterday they brought me over without asking, and I spent a day there.', 'Sou David Caspian. Trabalho na Fundação SCP, que estuda o impossível e quase sempre acaba trancando o que encontra. Toda semana eu ia olhar esse ponto. Ontem me levaram para o outro lado sem pedir, e passei um dia lá.'),
    x('I am not going to tell my bosses. But my clothes are full of proof. I am going over them with a sticky roller and writing down where each thing came from.', 'Não vou contar aos meus chefes. Só que a minha roupa está cheia de provas. Estou passando o rolo adesivo e anotando de onde veio cada uma.'),
  ],
  file: x('The file on the dot was written over there. In it, the strange place is ours.', 'A ficha do ponto foi escrita do lado de lá. Nela, o lugar estranho é o nosso.'),
  last: [
    x('She gave me the result of the vote. Thirteen groups over there had to say if they would talk to our world. It was no, by 7 to 6.', 'Ela me contou o resultado da votação. Treze grupos de lá tinham de dizer se falariam com o nosso mundo. Deu não, por 7 a 6.'),
    x('She said I could stay. I could not. I thanked her for the day, and she let me use one cat saying. Just the one.', 'Ela disse que eu podia ficar. Eu não podia. Agradeci pelo dia, e ela me deixou usar uma frase de gato. Uma só.'),
    x('I asked if I could stroke her head. She grumbled, and let me. Then I was back in our Tokyo.', 'Pedi para fazer um carinho na cabeça dela. Ela resmungou e deixou. Aí eu já estava na nossa Tóquio.'),
  ],
  keep: x('This hair was on my hand. This piece of the strip I am keeping.', 'Este pelo estava na minha mão. Este pedaço da tira eu vou guardar.'),
}
interface Turn { art: string; k: string; at: Text; t: Text[]; note?: Text }
const TURNS: Turn[] = [
  { k: 'leaf', art: leaf(), at: x('Rooftop, Tokyo', 'Telhado, Tóquio'), t: [
    x('A piece of ivy. Over there you could park a car on one leaf.', 'Um pedaço de hera. Lá, cada folha dá para estacionar um carro.'),
    x('I was on the roof, watching the dot. I turned round and there was a cat in a violet blazer and gold glasses. She knew my name. Hers is Primrose, and she is a doctor. They had come for a sample of our world, and it was me.', 'Eu estava no telhado, olhando o ponto. Quando me virei, havia uma gata de blazer violeta e óculos dourados. Ela sabia o meu nome. O dela é Primrose, e ela é doutora. Tinham vindo buscar uma amostra do nosso mundo, e era eu.')] },
  { k: 'none', art: empty(), at: x('Café, Paris', 'Café, Paris'), t: [
    x('Nothing. The armchair that took me there leaves no fluff.', 'Nada. A poltrona que me levou até lá não solta fiapo.'),
    x('It can take anyone anywhere. Instead of locking it up, they asked what it wanted. It wanted to go on being an armchair.', 'Ela leva qualquer um a qualquer lugar. Em vez de trancar, perguntaram o que ela queria. Quis continuar poltrona.')] },
  { k: 'tuft', art: tuft(), at: x('Museum, Guinea-Bissau', 'Museu, Guiné-Bissau'), t: [
    x('From my shoulder. Primrose jumped up there when she saw me freeze in front of a statue. On our side that statue is a nightmare.', 'Do meu ombro. A Primrose pulou ali quando me viu travar diante de uma estátua. Do nosso lado, essa estátua é um pesadelo.'),
    x('Over there they found out that the statue wanted to be seen, and gave it an audience. Every midnight it takes a new shape.', 'Lá descobriram que a estátua queria ser vista e deram uma plateia a ela. Toda meia-noite ela muda de forma.')] },
  { k: 'earth', art: earth(), at: x('Australia', 'Austrália'), t: [
    x('Earth. A twenty-metre lizard came towards me and I fell over backwards.', 'Terra. Um lagarto de vinte metros veio na minha direção, e eu caí para trás.'),
    x('Its kind used to kill every messenger. One day they stopped. Asked why, the lizards said that people had stopped being disgusting.', 'A espécie dele matava todo mensageiro. Um dia parou. Quando perguntaram por quê, os lagartos disseram que as pessoas tinham deixado de ser nojentas.')],
    note: x('“Curiosity killed the cat”: I have been forbidden to say this one. Only cats may.', '“A curiosidade matou o gato”: fui proibido de dizer esta. Só gatos podem.') },
  { k: 'crumbs', art: crumbs(), at: x('Museums, Nashville', 'Museus, Nashville'), t: [
    x('Pizza. I wiped my hand on my jeans.', 'Pizza. Limpei a mão na calça.'),
    x('By then I was jealous. It is like visiting the brother who did well.', 'Nessa hora eu já estava com inveja. É como visitar o irmão que deu certo.')] },
  { k: 'salt', art: salt(), at: x('Lookout over the sea, Peru', 'Mirante sobre o mar, Peru'), t: [
    x('Salt, I think. At nightfall the sea lit up from below. It is a city of octopuses. They do not talk to anybody, and nobody there minds.', 'Sal, acho. Quando escureceu, o mar acendeu por baixo. É uma cidade de polvos. Eles não falam com ninguém, e lá está tudo bem.')] },
  { k: 'grass', art: grass(), at: x('A hill, before dawn', 'Um morro, antes de amanhecer'), t: [
    x('Damp grass. I asked again why she had brought me.', 'Grama úmida. Perguntei de novo por que ela tinha me trazido.'),
    x('She used to have a best friend, over there. He was called David Caspian too. He was the other me. Something happened to him, and she wanted one more day.', 'Ela tinha um melhor amigo, do lado de lá. Também se chamava David Caspian. Era o outro eu. Aconteceu alguma coisa com ele, e ela queria mais um dia.')] },
]

export const view = () => readPage({
  id: '6001',
  name: x('Avalon', 'Avalon'),
  hook: x('A dot in Tokyo leads to a kinder world, and David Caspian spent a day there. This page is the strip from the sticky roller he used to clean his clothes.', 'Um ponto em Tóquio dá para um mundo mais gentil, e David Caspian passou um dia lá. Esta página é a tira do rolo adesivo com que ele limpou a roupa.'),
  author: 'T Rutherford',
  acs: {
    contain: { name: x('None', 'Nenhuma'), none: true, say: x('Over there they do not use our classes. The file only says that the dot calls for no precautions.', 'Do lado de lá não usam as nossas classes. A ficha só diz que o ponto não pede nenhuma precaução.') },
    origin: 'ours',
    why: {
      disrupt: x('As far as anybody knows, one person has crossed. If the two worlds ever start to talk, everybody will notice.', 'Até onde se sabe, uma pessoa atravessou. Se um dia os dois mundos conversarem, todo mundo vai sentir.'),
      risk: x('I watched the dot every week and never got a scratch.', 'Olhei o ponto toda semana e nunca levei um arranhão.'),
    },
  },
  ours: x('The night of the cleaning, the roller, the notes, the ivy and the salt on his clothes are SCPVerse creations. The places, the armchair, the statue, the lizards, the vote and the goodbye are in the file, and so is his decision to tell his bosses nothing.', 'A noite da limpeza, o rolo, as anotações, a hera e o sal na roupa são criação do SCPVerse. Os lugares, a poltrona, a estátua, os lagartos, a votação e a despedida estão na ficha, assim como a decisão de não contar nada aos chefes.'),
  next: { id: '507', name: x('Reluctant Dimension Hopper', 'Saltador de Dimensões Relutante'), why: x('He gets taken to other worlds without being asked, too. Nobody there shows him round.', 'Ele também vai parar em outros mundos sem pedir. E lá ninguém mostra o lugar para ele.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    return `
    <div class="k-jeans" aria-hidden="true"><i class="k-seam"></i>${loose(5)}${loose(83)}</div>
    <div class="k-run">
      <div class="k-strip">
        <header class="k-turn is-top"><h1>${T.h.map((w) => `<span>${t(w)}</span>`).join(' ')}<canvas aria-hidden="true"></canvas></h1><p class="k-what">${t(T.what)}</p><div class="k-me">${ps(T.me)}</div></header>
        <section class="k-turn is-file"><p>${t(T.file)}</p>${p.bar}</section>
        ${TURNS.map((q) => `<section class="k-turn is-${q.k}"><div class="k-bit">${q.art}</div><div class="k-say"><svg class="k-to" viewBox="0 0 60 40" aria-hidden="true"><path d="M56 12C38 4 18 10 6 30M5 14 5 31 21 27"/></svg><h2>${t(q.at)}</h2>${ps(q.t)}${q.note ? `<p class="k-note">${t(q.note)}</p>` : ''}</div></section>`).join('')}
        <section class="k-turn is-last"><div class="k-dawn" aria-hidden="true"></div><div class="k-say"><h2>${L === 'en' ? 'The rooftop again, sunrise' : 'O telhado de novo, sol nascendo'}</h2>${ps(T.last)}</div><div class="k-bit">${few()}</div><p class="k-keep">${t(T.keep)}</p></section>
        ${strays()}
      </div>
      <div class="k-roll" aria-hidden="true"><i class="k-arm"></i><b><i></i></b></div>
    </div>
    <footer class="k-belt"><div class="k-patch">${p.next}</div><div class="k-foot"><p>${p.credit}</p><p>${p.ours}</p><p class="k-li">${p.source}${p.licence}</p></div></footer>`
  },
  mount: ({ root, reduced, onEnd }) => {
    const h1 = root.querySelector<HTMLElement>('h1')!
    const canvas = h1.querySelector('canvas')!
    const run = root.querySelector<HTMLElement>('.k-run')!
    const roll = root.querySelector<HTMLElement>('.k-roll')!
    let alive = true
    let was = 0
    const draw = () => {
      if (!alive || h1.offsetWidth === was) return
      was = h1.offsetWidth
      fur(h1, canvas)
      root.classList.add('has-fur')
    }
    void document.fonts.load("900 100px 'Sofia Sans'").then(draw)
    const seen = new ResizeObserver(draw)
    seen.observe(h1)
    // the roll goes down the leg with the reader, and there is less of it each time
    let raf = 0
    const turn = () => {
      raf = 0
      const r = run.getBoundingClientRect()
      const gone = Math.min(1, Math.max(0, (innerHeight - r.top) / r.height))
      roll.style.setProperty('--gone', gone.toFixed(3))
      roll.style.setProperty('--y', `${Math.round(innerHeight - r.top)}px`)
    }
    const ask = () => { raf ||= requestAnimationFrame(turn) }
    if (!reduced) {
      root.classList.add('is-rolling')
      addEventListener('scroll', ask, { passive: true })
      addEventListener('resize', ask)
      turn()
    }
    onEnd(() => { alive = false; seen.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', ask); removeEventListener('resize', ask) })
  },
})
