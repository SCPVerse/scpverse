// SCP-216 to read: a plate of iron with one opening for each number, in the order of the numbers, never of the days. There is
// colour and light only inside what is open, and each inside has its own size and depth. The safe itself talks, like a discreet
// doorman: it says what is in there and never whose it is, and it confirms no theory. After the last number the order is broken
// once, on purpose: they went back to 332. Under it all, on the bottom of the safe, "3/4".
// Left out: what each of the 67 held, how it was cleaned, the attack, the gun, the list of symptoms. Never a body or its outline.
// The other three safes and the 67 filled again stay for the end: not in the hook or the first screen.
import './r216.css'
import { loop } from '../../audio/samples'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { apple, book, camera, finder, fur, ice, sawdust, seeds } from './r216-things'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  any: x('Go ahead, get the number wrong. I open all the same.', 'Pode errar o número. Eu abro do mesmo jeito.'),
  me: x('I am an iron safe with seven dials. Each number they have tried opened onto a different place, and what you leave in one stays there until you dial it again.', 'Sou um cofre de ferro com sete discos. Cada número que já tentaram abriu um lugar diferente, e o que você deixa num deles fica ali até você repetir o número.'),
  dust: x('In this one, sawdust.', 'Neste, serragem.'),
  turn: x('Turn the dials to another number', 'Girar os discos para outro número'),
  empty: x('empty', 'vazio'),
  lab: x('From 1 to 206. I live in a laboratory where few people may enter. They open my numbers little by little and write everything down.', 'Do 1 ao 206. Moro num laboratório em que pouca gente pode entrar. Abrem meus números aos poucos e anotam tudo.'),
  her: x('From 332 to 398, a woman who had been reported missing. She was dead. They emptied all 67.', 'Do 332 ao 398, uma mulher dada como desaparecida. Estava morta. Esvaziaram os 67.'),
  fur: x('A wolverine, a wild animal of thirty kilos. It was alive, and the room was not ready. Now there is only fur.', 'Um carcaju, bicho selvagem de trinta quilos. Estava vivo, e a sala não estava preparada. Hoje só tem pelo.'),
  ice: x('An ice cream bar. Out there it began to melt in two minutes. They put it back, and three hours later it had not melted any further.', 'Um sorvete. Lá fora começou a derreter em dois minutos. Puseram de volta, e três horas depois ele não tinha derretido mais nada.'),
  gps: x('It was empty. They put in a device that tells you where you are. With the door shut, it could not say.', 'Estava vazio. Puseram um aparelho que diz onde a gente está. De porta fechada, ele não soube dizer.'),
  apple: x('An apple, long past its day.', 'Uma maçã que passou do ponto faz tempo.'),
  s22: x('Twenty-two apple seeds.', 'Vinte e duas sementes de maçã.'),
  s9: x('Nine.', 'Nove.'),
  cam: x('They left a camera running here. It came back broken inside, and in the video no time goes by between closing and opening. Whoever watched it fell ill. Now nothing that records comes in without an order from the O5 Council, the people at the top.', 'Deixaram aqui uma câmera ligada. Voltou quebrada por dentro, e no vídeo não passa tempo nenhum entre fechar e abrir. Quem assistiu passou mal. Agora, nada que grave entra sem ordem do Conselho O5, que manda em todos.'),
  s51: x('Fifty-one more.', 'Mais cinquenta e uma.'),
  book: x('A notebook and a pencil: 350 grams. I got only 88 grams heavier, a quarter of that.', 'Um caderno e um lápis: 350 gramas. Eu só fiquei 88 gramas mais pesado, um quarto disso.'),
  next: x('The number beside it: empty.', 'O número ao lado: vazio.'),
  s78: x('And seventy-eight. Whose are they? I would rather not say.', 'E setenta e oito. De quem são? Prefiro não dizer.'),
  again: x('One day they went back to 332.', 'Um dia voltaram ao 332.'),
  him: x('The 67 were taken again, by another person, a man, in the same order. Each one had been cleaned first, and the team did not do it.', 'Os 67 estavam ocupados de novo, por outra pessoa, um homem, na mesma ordem. Cada lugar tinha sido limpo antes, e não foi a equipe.'),
  under: x('This is engraved on the bottom of me.', 'Isto está gravado embaixo de mim.'),
  four: x('They think there are four safes like me, sharing the same insides and the weight. I do not discuss that.', 'Acham que somos quatro cofres, dividindo os mesmos lugares e o peso. Disso eu não falo.'),
}
const ORDER = ['0000000', '0000332', '0000398', '0000409', '0000456', '0000501', '1111111', '1846563', '2960104', '5500000', '6162384', '6692724', '6692725', '8585821']
/** Seven brass dials. Each one still shows, for a moment, how far it had to turn from the number before. */
const dials = (n: string, from = ORDER[Math.max(0, ORDER.indexOf(n) - 1)]) =>
  `<p class="c-num"><span class="sr-only">${n}</span><span class="c-dials" aria-hidden="true">${[...n].map((d, i) => `<i style="--t:${(+from[i] - +d) * 36}deg"><b>${d}</b></i>`).join('')}</span></p>`

export const view = () => readPage({
  id: '216',
  name: x('The Safe', 'O Cofre'),
  hook: x('An iron safe with no wrong number: each combination opens onto a different place. Go down the plate and look inside.', 'Um cofre de ferro que não tem número errado: cada combinação abre um lugar diferente. Desça pela chapa e olhe dentro.'),
  author: 'psh',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('Only what is inside the safe, although the inside seems to be shared with three others.', 'Só o que está dentro do cofre, embora o interior pareça ser dividido com outros três.'),
      risk: x('Shut, it does nothing. The danger is opening a number without knowing what was left there.', 'Fechado, ele não faz nada. O perigo é abrir um número sem saber o que deixaram ali.'),
    },
  },
  ours: x('The voice of the safe, its discreet manner and the colour of each inside are SCPVerse creations: in the file it does not speak. We left out what the 67 compartments held, an attack and a weapon.', 'A voz do cofre, o jeito discreto dele e a cor de cada interior são criação do SCPVerse: na ficha ele não fala. Deixamos de fora o que havia nos 67 compartimentos, um ataque e uma arma.'),
  next: { id: '261', name: x('Pan-dimensional Vending Machine', 'Máquina de Vendas Pandimensional'), why: x('It takes any number too.', 'Também aceita qualquer número.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const hole = (c: string, n: string, words: Text, thing: string) => `<section class="c-hole ${c}">${dials(n)}<div class="c-in"><p>${t(words)}</p>${thing}</div></section>`
    const many = (c: string) => `<div class="c-many ${c}" aria-hidden="true">${'<i></i>'.repeat(67)}</div>`
    return `<div class="c-iron">
      <section class="c-first">
        <p class="c-any">${t(T.any)}</p>
        <div class="c-lock"><button type="button" class="c-turn" aria-label="${t(T.turn)}">${dials('0000000').replace(/^<p class="c-num">|<\/p>$/g, '')}</button><h1><span>SCP-216</span> ${L === 'en' ? 'The Safe' : 'O Cofre'}</h1></div>
        <div class="c-in"><p>${t(T.me)} <b>${t(T.dust)}</b></p>${sawdust()}</div>
      </section>
      <section class="c-none"><p class="c-void">${t(T.empty)}</p><p>${t(T.lab)}</p></section>
      <section class="c-67">${dials('0000332')}${many('is-open')}<p class="c-say">${t(T.her)}</p></section>
      ${hole('h-fur', '0000409', T.fur, fur())}
      ${hole('h-ice', '0000456', T.ice, ice())}
      ${hole('h-gps', '0000501', T.gps, finder('?'))}
      ${hole('h-apple', '1111111', T.apple, apple())}
      ${hole('h-22', '1846563', T.s22, seeds(22, 22))}
      ${hole('h-9', '2960104', T.s9, seeds(9, 9))}
      ${hole('h-cam', '5500000', T.cam, camera())}
      ${hole('h-51', '6162384', T.s51, seeds(51, 51))}
      <div class="c-pair">${hole('h-book', '6692724', T.book, book())}${hole('h-next', '6692725', T.next, '')}</div>
      ${hole('h-78', '8585821', T.s78, seeds(78, 78))}
      <section class="c-67 is-back"><p class="c-say">${t(T.again)}</p>${dials('0000332', '8585821')}${many('is-taken')}<p class="c-say">${t(T.him)}</p></section>
      <section class="c-under"><p>${t(T.under)}</p><p class="c-34">3/4</p><p>${t(T.four)}</p></section>
      <div class="c-class">${p.bar}</div>
      <footer class="c-foot"><p>${p.credit}</p><p>${p.ours}</p><p class="c-li">${p.source}${p.licence}</p>${p.next}</footer>
    </div>`
  },
  mount: ({ root, reduced, onEnd }) => {
    // the large dials ask to be turned: they go to the next number of the list that opened onto something
    root.querySelector('.c-turn')!.addEventListener('click', () => {
      const next = root.querySelector<HTMLElement>('.c-67')!
      scrollTo({ top: next.getBoundingClientRect().top + scrollY - 90, behavior: reduced ? 'instant' : 'smooth' })
    })
    if (reduced) return
    // what is further down is still shut: the dials turn from the number before, and the iron slides off the opening
    const eye = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return
      e.target.classList.remove('is-shut')
      eye.unobserve(e.target)
    }), { rootMargin: '0px 0px -18% 0px' })
    root.querySelectorAll<HTMLElement>('.c-hole, .c-67').forEach((h) => {
      if (h.getBoundingClientRect().top < innerHeight * 0.8) return
      h.classList.add('is-shut')
      eye.observe(h)
    })
    onEnd(() => eye.disconnect())
  },
  scene: () => {
    const air = loop('ventilacao', 0.1)
    return { nodes: [], end: () => air.stop(1) }
  },
})
