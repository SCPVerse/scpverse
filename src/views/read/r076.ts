// SCP-076 to read: a slab of the stone of the cube, and one straight cut that leaves the open door and comes down. It is a black
// with no shine because that is the black of his blades. It goes by the animals, through the steel and through the water, and
// only people interrupt it: there the stone is smooth. Never a body, never the outline of one. The last stretch comes towards
// whoever is reading and stops a finger short of the edge. Nobody tells this and nobody introduces themselves.
// Left out: how each death happened, the weapons, his looks and tattoos, and everything in the addendum we did not read.
// The water that kills the staff and the site that was blown up stay for the end: not in the hook, the class or the first screen.
import './r076.css'
import { loop } from '../../audio/samples'
import { reducedMotion } from '../../ui/calm'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { carving, dog, dust, gull, open, shut, specks } from './r076-stone'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  dog: x('The dog saw him first. The man went past without a look, because he was after people.', 'O cachorro viu primeiro. O homem passou por ele sem olhar, porque procurava gente.'),
  what: x('This man, Abel, had just walked out of a stone cube three metres wide, where he had been dead. He heads for the nearest person and kills everyone he meets. He only stops when somebody kills him. Then he comes back to life inside the cube.', 'Esse homem, Abel, tinha acabado de sair de um cubo de pedra de três metros, onde estava morto. Ele vai até a pessoa mais próxima e mata quem encontra. Só para quando o matam. Depois volta a viver dentro do cubo.'),
  gull: x('The gull was right in his way. The man did not even scare it off.', 'A gaivota estava bem no caminho. O homem nem a espantou.'),
  steel: x('The door was reinforced steel. It held for four minutes.', 'A porta era de aço reforçado. Aguentou quatro minutos.'),
  run: x('Each mark is one metre. There are 64, and the man covered them all in under three seconds.', 'Cada marca vale um metro. São 64, e o homem venceu todas em menos de três segundos.'),
  one: x('There was a person here. The stone is smooth.', 'Aqui havia uma pessoa. A pedra está lisa.'),
  blade: x('The man pulls black blades out of thin air. Light falls on them and does not come back.', 'O homem puxa do ar umas lâminas pretas. A luz bate nelas e não volta.'),
  three: x('Three people here.', 'Aqui, três.'),
  sea: x('Without air, the man lasted more than an hour.', 'Sem ar, o homem durou mais de uma hora.'),
  many: x('More smooth places, side by side.', 'Mais lugares lisos, lado a lado.'),
  you: x('The nearest person is now you.', 'A pessoa mais próxima agora é você.'),
  dust: x('This time he was killed before he got there. The dead man turned to dust. They have killed Abel in many ways, and he came back from all of them.', 'Desta vez o mataram antes. Morto, o homem virou pó. Já mataram Abel de vários jeitos, e ele voltou de todos.'),
  lock: x('Far away, the cube slams shut and locks itself. The lock is half a metre wide, with twenty smaller ones around it, and the keys are lost. If someone closes that door by hand, it stays unlocked.', 'Longe dali, o cubo bate a porta e se tranca sozinho. A fechadura tem meio metro, com vinte menores em volta, e as chaves se perderam. Se alguém fechar essa porta com a mão, ela fica destrancada.'),
  wait: x('Abel forms again in there. It takes from six hours to twenty-five years.', 'Lá dentro Abel se refaz. Leva de seis horas a vinte e cinco anos.'),
  deep: x('Today the cube sits in a room full of seawater, 200 metres below sea level. At least three armed people watch the only corridor, day and night.', 'Hoje o cubo fica numa sala cheia de água do mar, 200 metros abaixo da superfície. Pelo menos três pessoas armadas vigiam o único corredor, dia e noite.'),
  ninety: x('If Abel gets out of there, 90 minutes start to run. If nobody in command calls it off by then, the sea is let into the whole building, with everyone still inside.', 'Se Abel sair dali, começam a correr 90 minutos. Se até lá nenhum chefe mandar parar, soltam o mar no prédio inteiro, com todo mundo lá dentro.'),
  before: x('The building before this one was blown up to stop him, and all who worked there died. The cube was left whole.', 'O prédio de antes foi explodido para segurar esse homem, e quem trabalhava lá morreu. O cubo ficou inteiro.'),
  letter: x('To whoever keeps the records: Omega-Seven existed. Those people died because of a mistake made at the top, and now you want to take it out of the file. Whoever stands guard down there deserves to know what he is and what he did. What we did, too.', 'A quem cuida dos arquivos: o grupo Ômega-7 existiu. Aquelas pessoas morreram por erro de quem manda, e agora vocês querem tirar isso da ficha. Quem monta guarda lá embaixo merece saber o que ele é e o que ele fez. E o que nós fizemos.'),
}

export const view = () => readPage({
  id: '076',
  name: x('Abel', 'Abel'),
  hook: x('A man comes back to life inside a stone cube every time he dies, and goes straight for the nearest person. Follow the black cut down the stone.', 'Um homem volta à vida dentro de um cubo de pedra toda vez que morre, e vai direto até a pessoa mais próxima. Siga o risco preto pela pedra.'),
  author: 'Kain Pathos Crow, rewritten by DrClef',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('As far as he can walk. One escape took more than three years of searching.', 'Até onde ele conseguir andar. Uma fuga já custou mais de três anos de busca.'),
      risk: x('He goes to the nearest person and tries to kill everyone he finds.', 'Ele vai até a pessoa mais próxima e tenta matar todas as que encontra.'),
    },
  },
  ours: x('The dog, the gull, the cut in the stone, the smooth places, the carved patterns and the order of the scenes are SCPVerse creations. The letter is our short version of the one that opens the file. The original describes the deaths, and we left them out.', 'O cachorro, a gaivota, o risco na pedra, os lugares lisos, os desenhos gravados e a ordem das cenas são criação do SCPVerse. A carta é a nossa versão curta da que abre a ficha. O original descreve as mortes, e nós deixamos isso de fora.'),
  next: { id: '682', name: x('Hard-to-Destroy Reptile', 'Réptil Difícil de Destruir'), why: x('They have tried to kill this one in every way too.', 'Esse também já tentaram matar de todo jeito.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const say = (k: Text, c = '') => `<p class="s-say ${c}"><span>${t(k)}</span></p>`
    const none = (n: number) => Array.from({ length: n }, () => '<i class="s-no" aria-hidden="true"></i>').join('')
    return `<div class="s-slab" style='--carve:${carving()};--speck:${specks()}'>
      <div class="s-way">
        <i class="s-cut${reducedMotion() ? ' is-whole' : ''}" aria-hidden="true"></i>
        <section class="s-door"><div class="s-face">${open()}<h1><span>SCP-076</span> Abel</h1></div>${say(T.dog, 's-first')}${say(T.what, 's-what')}<div class="s-dog">${dog()}</div></section>
        <section class="s-gull">${gull()}${say(T.gull)}</section>
        <section class="s-steel"><i class="s-lip" aria-hidden="true"></i>${say(T.steel)}</section>
        <section class="s-run"><i class="s-marks" aria-hidden="true"></i>${say(T.run)}</section>
        <section class="s-one">${none(1)}${say(T.one)}</section>
        <section class="s-blade">${say(T.blade)}</section>
        <section class="s-three">${none(3)}${say(T.three)}</section>
        <section class="s-sea">${say(T.sea)}</section>
        <section class="s-many">${none(9)}<p class="sr-only">${t(T.many)}</p></section>
      </div>
      <section class="s-you"><div class="s-hold"><i class="s-wide" aria-hidden="true"></i>${say(T.you)}</div></section>
      <section class="s-end">${dust()}${say(T.dust)}</section>
      <section class="s-lock">${shut()}<div>${say(T.lock)}${say(T.wait)}</div></section>
    </div>
    <div class="s-deep" style='--speck:${specks()}'>
      <section class="s-90"><p>${t(T.deep)}</p><p class="s-big">${t(T.ninety)}</p><p>${t(T.before)}</p></section>
      <section class="s-letter"><p>${t(T.letter)}</p></section>
      <section class="s-class">${p.bar}</section>
      <footer class="s-foot"><div><p>${p.credit}</p><p>${p.ours}</p><p class="s-li">${p.source}${p.licence}</p></div>${p.next}</footer>
    </div>`
  },
  mount: ({ root, reduced, onEnd }) => {
    if (reduced) return
    // the tip of the cut keeps a little ahead of the reading, always down, and never goes back
    const way = root.querySelector<HTMLElement>('.s-way')!, cutEl = root.querySelector<HTMLElement>('.s-cut')!
    const you = root.querySelector<HTMLElement>('.s-you')!, wide = root.querySelector<HTMLElement>('.s-wide')!, lip = root.querySelector<HTMLElement>('.s-lip')!
    let raf = 0, far = 0, at = 0
    const step = () => {
      raf = 0
      const top = cutEl.getBoundingClientRect().top, full = way.getBoundingClientRect().bottom - top, end = full + you.offsetHeight
      far = Math.max(far, Math.min(end, innerHeight * 0.74 - top))
      if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) far = end
      at += (far - at) * 0.24
      if (far - at < 1) at = far
      cutEl.classList.toggle('is-whole', at >= full - 1)
      cutEl.style.height = `${Math.min(at, full)}px`
      // the last stretch is only born when the tip gets to it, and takes the tip from there
      wide.style.setProperty('--h', `${Math.max(0, at - full)}px`)
      // the steel only opens where the cut has already been
      lip.style.setProperty('--h', `${Math.max(0, top + at - lip.getBoundingClientRect().top - 20)}px`)
      const y = you.getBoundingClientRect(), k = Math.min(1, Math.max(0, (innerHeight * 0.45 - y.top) / (y.height - innerHeight * 0.72)))
      wide.style.setProperty('--k', Math.max(k, +wide.style.getPropertyValue('--k') || 0).toFixed(3))
      if (at < far) raf = requestAnimationFrame(step)
    }
    const ask = () => { raf ||= requestAnimationFrame(step) }
    step()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    onEnd(() => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    })
  },
  scene: () => {
    const air = loop('ventilacao', 0.1), sea = loop('mar', 0.08)
    return { nodes: [], end: () => { air.stop(1); sea.stop(1) } }
  },
})
