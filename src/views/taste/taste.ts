// S30, J18: the taste test (/taste). Twenty pairs, seven drawn each time; every taste shows up
// three or four times in a draw, so the score is a share and not luck.
import { gsap } from 'gsap'
import { put, room, tr } from '../../ui/room'
import { reducedMotion } from '../../ui/calm'
import { esc, type Text } from '../../ui/scp-page'
import { cover, INKS } from '../../ui/cover'
import { shareCard } from '../../ui/share'
import { getNote, setNote } from '../../store'
import { setHere } from '../../ui/here'
import { note } from '../../audio/sound'
import { live } from '../../data/scps'
import { hookOf, hrefOf, loadFiles, nameOf } from '../../data/files'
import { sceneOf, wall } from './art'
import type { View } from '../../router'

export type Cat = 'body' | 'space' | 'humour' | 'mystery'
const CATS: Record<Cat, { name: Text; big: Text; say: Text; ink: number }> = {
  body: { name: tr('Body', 'Corpo'), ink: 2, big: tr('You go for what has teeth.', 'Você vai atrás do que tem dentes.'), say: tr('Things that breathe near you, touch you or want to wear your shape.', 'Coisas que respiram perto de você, encostam em você ou querem a sua forma.') },
  space: { name: tr('Space', 'Espaço'), ink: 3, big: tr('You would have gone down the stairs.', 'Você teria descido a escada.'), say: tr('Places that are bigger than they should be, and no way back.', 'Lugares maiores do que deveriam ser, e nenhum caminho de volta.') },
  humour: { name: tr('Humour', 'Humor'), ink: 1, big: tr('You laughed in the wrong place.', 'Você riu na hora errada.'), say: tr('The absurd told with a straight face, by people with a form to fill in.', 'O absurdo contado a sério, por gente que tem um formulário para preencher.') },
  mystery: { name: tr('Mystery', 'Mistério'), ink: 0, big: tr('You read the footnotes.', 'Você lê as notas de rodapé.'), say: tr('Files where what is missing matters more than what is there.', 'Fichas em que o que falta importa mais do que o que está lá.') },
}
/** Which files speak to which taste. Ours. Every file with a page here is in one of the lists. */
export const OF: Record<Cat, string[]> = {
  body: ['096', '682', '049', '106', '173', '4666', '1048'],
  space: ['087', '3008', '3001', '1730', '093'],
  humour: ['999', '426', '294', '1171', '2662', '529'],
  mystery: ['055', '2521', '2317', '079', '914', '895', '1981', '3125'],
}
type Side = [Cat, string, Text]
/** The first seven are the old fixed test, in its order: answers saved back then still read right. */
export const PAIRS: [Side, Side][] = [
  [['body', '096', tr('It is only dangerous if you see its face. A photo counts.', 'Só é perigoso se você vir o rosto. Foto conta.')], ['space', '087', tr('A staircase that nobody has reached the end of.', 'Uma escada que ninguém terminou de descer.')]],
  [['humour', '294', tr('A coffee machine that will serve you anything, as long as it is liquid.', 'Uma máquina de café que serve qualquer coisa, desde que seja líquida.')], ['mystery', '055', tr('A file nobody remembers having read.', 'Uma ficha que ninguém se lembra de ter lido.')]],
  [['space', '3008', tr('A furniture shop where the exit moves and the staff come out at night.', 'Uma loja de móveis em que a saída muda de lugar e os funcionários aparecem à noite.')], ['humour', '1171', tr('A window with a neighbour who cannot stand humans.', 'Uma janela com um vizinho que não suporta humanos.')]],
  [['mystery', '2521', tr('A page with no words at all, and a reason for it.', 'Uma página sem nenhuma palavra, e com um motivo.')], ['body', '106', tr('An old man who comes through the wall.', 'Um velho que sai de dentro da parede.')]],
  [['body', '1048', tr('A teddy bear that builds other bears. Do not ask out of what.', 'Um ursinho que constrói outros ursos. Não pergunte com quê.')], ['humour', '426', tr('A toaster you can only talk about as if it were you.', 'Uma torradeira de que só se fala como se fosse você.')]],
  [['mystery', '2317', tr('A door in a field, and seven seals. Six are broken.', 'Uma porta num campo e sete selos. Seis estão quebrados.')], ['space', '3001', tr('A man falls into a place where there is nothing at all.', 'Um homem cai num lugar onde não há absolutamente nada.')]],
  [['humour', '999', tr('A two-metre jelly that wants a hug.', 'Uma gelatina de dois metros que quer um abraço.')], ['mystery', '079', tr('An old computer that insults you and then forgets why.', 'Um computador velho que xinga você e depois esquece o motivo.')]],
  // body or space
  [['body', '173', tr('A statue that only moves when nobody is looking.', 'Uma estátua que só se mexe quando ninguém está olhando.')], ['space', '1730', tr('A whole building that turned up in the wrong desert.', 'Um prédio inteiro que apareceu no deserto errado.')]],
  [['body', '682', tr('A reptile that hates everything alive and has survived every attempt to kill it.', 'Um réptil que odeia tudo que é vivo e sobreviveu a todas as tentativas de matá-lo.')], ['space', '093', tr('A mirror you can walk into, and a world on the other side.', 'Um espelho em que dá para entrar, e um mundo do outro lado.')]],
  // body or humour
  [['body', '049', tr('A doctor who says you are ill. He has brought the cure.', 'Um médico que diz que você está doente. Ele trouxe a cura.')], ['humour', '529', tr('Half a cat. The front half, and in an excellent mood.', 'Meio gato. A metade da frente, e de ótimo humor.')]],
  [['body', '4666', tr('Footsteps on the roof, in the middle of the snow.', 'Passos no telhado, no meio da neve.')], ['humour', '2662', tr('A four-metre monster who only wants his worshippers to go home.', 'Um monstro de quatro metros que só queria que os adoradores fossem embora.')]],
  [['body', '106', tr('A rust stain on the wall, the size of a person.', 'Uma mancha de ferrugem na parede, do tamanho de uma pessoa.')], ['humour', '294', tr('Somebody asked a machine for a cup of Joe. There was a Joe.', 'Alguém pediu um café coado do João. Existia um João.')]],
  // body or mystery
  [['mystery', '914', tr('A machine with five settings. Put your watch in and turn the key.', 'Uma máquina com cinco ajustes. Ponha o seu relógio e gire a chave.')], ['body', '173', tr('Stone scraping behind a locked door.', 'Pedra raspando atrás de uma porta trancada.')]],
  [['body', '049', tr('A black robe that turned out to be part of whoever wears it.', 'Um manto preto que, na verdade, faz parte do corpo de quem usa.')], ['mystery', '3125', tr('An idea that finds you when you find it.', 'Uma ideia que acha você quando você a acha.')]],
  // space or humour
  [['space', '087', tr('Thirteen steps, a landing, thirteen more. Someone is crying further down.', 'Treze degraus, um patamar, mais treze. Alguém chora lá embaixo.')], ['humour', '999', tr('An orange slime that only eats sweets and looks for whoever is sad.', 'Uma gosma laranja que só come doces e procura quem está triste.')]],
  [['humour', '426', tr('I am a toaster. Give it two months and so are you.', 'Eu sou uma torradeira. Em dois meses, você também.')], ['space', '3001', tr('A man alone in the dark, with a voice recorder for company.', 'Um homem sozinho no escuro, com um gravador de voz por companhia.')]],
  // space or mystery
  [['space', '3008', tr('Sofas, lamps and shelves as far as you can walk.', 'Sofás, luminárias e estantes até onde dá para andar.')], ['mystery', '1981', tr('A president’s speech on tape. Every time you play it, it is another one.', 'O discurso de um presidente numa fita. A cada vez que toca, é outro.')]],
  [['mystery', '055', tr('Something is in the cell. The guard cannot tell you what.', 'Há alguma coisa na cela. O guarda não sabe dizer o quê.')], ['space', '1730', tr('Corridors that change places, inside a building that was never built here.', 'Corredores que mudam de lugar, num prédio que aqui nunca foi construído.')]],
  [['space', '093', tr('A stone disc in your hand, a mirror in front of you, and one step.', 'Um disco de pedra na mão, um espelho na frente e um passo.')], ['mystery', '079', tr('A computer from 1978 that remembers one name.', 'Um computador de 1978 que se lembra de um nome só.')]],
  // humour or mystery
  [['humour', '529', tr('A cat that ends in the middle and would like some cheese.', 'Uma gata que acaba no meio e aceitaria um queijo.')], ['mystery', '2521', tr('It takes whoever writes about it. Drawings are fine.', 'Leva quem escreve sobre ele. Desenho pode.')]],
]
const key = (i: number) => PAIRS[i].map((s) => s[0]).sort().join()
/** One pair of each match-up and a seventh of any kind; no file twice. */
export function drawPairs(last: number[] = [], rnd = Math.random): number[] {
  const mix = <X,>(a: X[]) => a.map((v) => [rnd(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1])
  const kinds = [...new Set(PAIRS.map((_, i) => key(i)))]
  let out: number[] = []
  for (let t = 0; t < 400; t++) {
    const used = new Set<string>()
    out = []
    const take = (from: number[]) => {
      const i = from.find((k) => !out.includes(k) && PAIRS[k].every((s) => !used.has(s[1])))
      if (i === undefined) return
      out.push(i)
      PAIRS[i].forEach((s) => used.add(s[1]))
    }
    // pairs from the last time go to the end of the line
    const all = mix(PAIRS.map((_, i) => i)).sort((a, b) => Number(last.includes(a)) - Number(last.includes(b)))
    for (const k of mix(kinds)) take(all.filter((i) => key(i) === k))
    take(all)
    if (out.length === 7) return mix(out)
  }
  return [0, 1, 2, 3, 4, 5, 6]
}

const TS = {
  en: { t: 'Interview room', q: 'Interview: which one would you open?', n: '{n} of 7', rec: 'Start with these three', picked: 'You chose this one yourself.', same: 'Same taste as what you chose most: {c}.', second: 'Your second taste was {c}.', again: 'Take it again, with other scenes', save: 'Save as picture', card: 'What I open first in the SCP files', note: 'From now on, the “next file” at the end of each page follows this.', got: '{c}: chosen {n} of {m} times' },
  'pt-BR': { t: 'Sala de entrevista', q: 'Entrevista: qual você abriria?', n: '{n} de 7', rec: 'Comece por estas três', picked: 'Foi você quem escolheu esta.', same: 'Do gosto que você mais escolheu: {c}.', second: 'Seu segundo gosto foi {c}.', again: 'Fazer de novo, com outras cenas', save: 'Salvar como imagem', card: 'O que eu abro primeiro nas fichas SCP', note: 'A partir de agora, a “próxima ficha” no fim de cada página segue este resultado.', got: '{c}: escolhido {n} de {m} vezes' },
}
export function tasteView(): View {
  let picks = getNote<number[]>('taste.picks', [])
  let deck = getNote<number[]>('taste.deck', [])
  if (deck.length !== 7 || deck.some((i) => !PAIRS[i])) {
    // answers from before there was a deck belong to the seven old pairs
    deck = picks.length ? [0, 1, 2, 3, 4, 5, 6] : drawPairs()
    setNote('taste.deck', deck)
  }
  setHere(tr('Choose, seven times, the scene you would open. At the end you get three files to begin with, and the signals on the globe start to lean your way.', 'Escolha, sete vezes, a cena que você abriria. No fim você recebe três fichas para começar, e os sinais do globo passam a seguir o seu gosto.'))
  return room('ts', tr('Interview room', 'Sala de entrevista'), (main, L, end) => {
    const s = TS[L]
    let timer = 0
    end(() => clearTimeout(timer))
    const ask = () => {
      const i = picks.length
      if (i >= 7) return void result()
      const pair = PAIRS[deck[i]]
      // the second time a file comes up it is another moment of it
      const before = PAIRS.slice(0, deck[i])
      main.innerHTML = `${wall()}<div class="ts-q"><h1>${s.q}</h1><p role="status">${put(s.n, { n: i + 1 })}</p></div><div class="ts-w">${pair.map(([, id, x], k) => `<button type="button" data-k="${k}"><span class="ts-p">${sceneOf(id, before.some((p) => p.some((v) => v[1] === id)))}</span><span class="ts-x">${x[L]}</span></button>`).join('')}</div>`
      const bs = [...main.querySelectorAll('button')]
      if (!reducedMotion()) gsap.from(bs.map((b) => b.firstElementChild!), { y: 40, duration: 0.5, stagger: 0.07, ease: 'expo.out' })
      if (i) bs[0].focus({ preventScroll: true })
      bs.forEach((b, k) =>
        b.addEventListener('click', () => {
          if (bs.some((x) => x.classList.contains('is-picked'))) return
          b.classList.add('is-picked')
          bs[1 - k].classList.add('is-lost')
          note({ f: 330 + i * 55, dur: 0.3, vol: 0.06, type: 'triangle' })
          timer = window.setTimeout(() => {
            picks = [...picks, k]
            setNote('taste.picks', picks)
            ask()
          }, reducedMotion() ? 150 : 420)
        }),
      )
    }
    const result = async () => {
      const seen = { body: 0, space: 0, humour: 0, mystery: 0 } as Record<Cat, number>
      const won = { ...seen }
      const late = { ...seen }
      deck.forEach((d, i) => PAIRS[d].forEach(([c], k) => {
        seen[c]++
        if (picks[i] !== k) return
        won[c]++
        late[c] = i + 1
      }))
      const share = (c: Cat) => won[c] / (seen[c] || 1)
      // a draw goes to the taste chosen last
      const order = (Object.keys(CATS) as Cat[]).sort((a, b) => share(b) - share(a) || late[b] - late[a])
      const [a, b] = order
      // the lists start at a different file for each set of answers, so no file is stuck at the end
      const seed = deck.reduce((n, d, i) => n + d * (i + 1) + picks[i] * 3, 0)
      const turn = (l: string[]) => l.map((_, i) => l[(i + seed) % l.length])
      setNote('taste.order', order.flatMap((c) => turn(OF[c].filter((id) => live.some((x) => x.id === id)))))
      const mine = deck.map((d, i) => PAIRS[d][picks[i]]).filter((x) => x[0] === a)
      const first = mine[seed % mine.length][1]
      const second = turn(OF[a]).find((id) => id !== first)!
      const third = turn(OF[b])[0]
      const d = await loadFiles().catch(() => null)
      if (!main.isConnected || picks.length < 7) return
      const recs: [string, string][] = [[first, s.picked], [second, put(s.same, { c: CATS[a].name[L].toLowerCase() })], [third, put(s.second, { c: CATS[b].name[L].toLowerCase() })]]
      main.innerHTML = `<div class="ts-r"><h1 tabindex="-1">${CATS[a].big[L]}</h1><p>${CATS[a].say[L]}</p>
        <ul class="ts-b">${order.map((c) => `<li><span aria-hidden="true">${CATS[c].name[L]}</span><i style="--w:${INKS[CATS[c].ink][0]};width:${Math.round(share(c) * 100)}%"></i><b aria-hidden="true">${won[c]}/${seen[c]}</b><span class="sr-only">${put(s.got, { c: CATS[c].name[L], n: won[c], m: seen[c] })}</span></li>`).join('')}</ul>
        <p>${s.note}</p><h2 class="sr-only">${s.rec}</h2>
        <div class="ts-3">${recs.map(([id, why]) => {
          const f = d?.byId.get(id)
          return `<a href="${hrefOf(id)}"><span class="cv">${f ? cover(f) : ''}</span><b>${f ? esc(nameOf(f, L)) : `SCP-${id}`}</b><span>${esc(hookOf(id, L))} ${why}</span></a>`
        }).join('')}</div><button type="button" class="again">${s.again}</button> <button type="button" class="again ts-save">${s.save}</button></div>`
      main.querySelector<HTMLElement>('h1')!.focus({ preventScroll: true })
      if (!reducedMotion()) gsap.from(main.querySelectorAll('.ts-3 .cv'), { y: 60, rotate: 3, duration: 0.7, stagger: 0.09, ease: 'expo.out' })
      const [paper, ink] = INKS[CATS[a].ink]
      main.querySelector('.ts-save')!.addEventListener('click', () =>
        void shareCard({ file: 'scpverse-taste', title: s.card, big: CATS[a].name[L], text: `${CATS[a].big[L]} ${CATS[a].say[L]}`, rows: order.map((c) => [CATS[c].name[L], `${won[c]}/${seen[c]}`]), colors: [paper, ink, ink] }))
      main.querySelector('.again')!.addEventListener('click', () => {
        picks = []
        deck = drawPairs(deck)
        setNote('taste.picks', picks)
        setNote('taste.deck', deck)
        window.scrollTo(0, 0)
        ask()
      })
    }
    ask()
  })
}
