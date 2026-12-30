// SCP-076 to read: a slab of the stone of the cube, and one straight cut that leaves the open door and comes down. It is a black
// with no shine because that is the black of his blades. It goes by the animals, through the steel and through the water, and
// only people interrupt it: there the stone is smooth. Never a body, never the outline of one. The last stretch comes towards
// whoever is reading and stops a finger short of the edge. Nobody tells this and nobody introduces themselves.
// Then the stone tells where the cube came from, and the papers (r076-file.ts) tell what the letter at the end wants kept.
// Left out: how each death happened in detail, the tattoos. That he worked for the Foundation waits for the papers, Area-25 for
// the end of them, and the water that kills the staff for the last rule: not in the hook, the class or the first screen.
import './r076.css'
import { loop } from '../../audio/samples'
import { reducedMotion } from '../../ui/calm'
import { esc, newTab, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { icons } from '../../ui/icons'
import { holdRing, INK, papers } from './r076-file'
import { carving, dents, dog, dust, gull, inside, open, relief, shut, specks } from './r076-stone'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  dog: x('The dog saw him first. The man went past without a look, because he was after people.', 'O cachorro viu primeiro. O homem passou por ele sem olhar, porque procurava gente.'),
  what: x('This man, Able, had just walked out of a stone cube three metres wide, where he had been dead. He heads for the nearest person and kills everyone he meets. He only stops when somebody kills him. Then he comes back to life inside the cube.', 'Esse homem, Abel, tinha acabado de sair de um cubo de pedra de três metros, onde estava morto. Ele vai até a pessoa mais próxima e mata quem encontra. Só para quando o matam. Depois volta a viver dentro do cubo.'),
  gull: x('The gull was right in his way. The man did not even scare it off.', 'A gaivota estava bem no caminho. O homem nem a espantou.'),
  steel: x('The door was reinforced steel. It held for four minutes.', 'A porta era de aço reforçado. Aguentou quatro minutos.'),
  run: x('Each mark is one metre. There are 64, and the man covered them all in under three seconds.', 'Cada marca vale um metro. São 64, e o homem venceu todas em menos de três segundos.'),
  one: x('There was a person here. The stone is smooth.', 'Aqui havia uma pessoa. A pedra está lisa.'),
  shot: x('Shots that would drop anyone else on the spot take minutes to bring this man down. Other bullets he knocks out of the air with a steel bar from a building site. He can be hurt, but he keeps coming.', 'Tiro que mataria qualquer um na hora leva minutos para derrubar esse homem. Outras balas ele rebate no ar, com uma barra de ferro de obra. Ele se fere, mas não para.'),
  blade: x('The man opens a small hole in the air and pulls a black blade out of it. Nobody knows where the hole leads, or how he makes it. Light falls on the blade and does not come back. Once it leaves his hand, it vanishes.', 'O homem abre um buraco pequeno no ar e puxa dele uma lâmina preta. Ninguém sabe aonde o buraco vai dar, nem como ele o abre. A luz bate na lâmina e não volta. Fora da mão dele, ela some.'),
  three: x('Three people here.', 'Aqui, três pessoas.'),
  sea: x('Without air, the man lasted more than an hour before he died.', 'Sem ar, o homem durou mais de uma hora antes de morrer.'),
  many: x('More people were here, side by side.', 'Aqui havia mais gente, lado a lado.'),
  you: x('The nearest person is now you.', 'A pessoa mais próxima agora é você.'),
  dust: x('This time he was killed before he got there. The dead man turned to dust. Able has been killed in many ways: gunfire, lack of air, fire, a lift part weighing more than thirteen tonnes. He came back from all of them.', 'Desta vez o mataram antes. Morto, o homem virou pó. Já mataram Abel de vários jeitos: tiro, falta de ar, fogo, uma peça de elevador de mais de treze toneladas. Ele voltou de todos.'),
  lock: x('Far away, the cube slams shut and locks itself. The lock is half a metre wide, with twenty smaller ones around it, and the keys were never found. If someone closes that door by hand, it stays unlocked.', 'Longe dali, o cubo bate a porta e se tranca sozinho. A fechadura tem meio metro, com vinte menores em volta, e as chaves nunca foram achadas. Se alguém fechar essa porta com a mão, ela fica destrancada.'),
  cold: x('Inside the cube it is about 180 degrees Celsius below zero, and nothing changes that. In the middle, chains from the corners hold a stone coffin more than two metres tall.', 'Dentro do cubo faz uns 180 graus abaixo de zero, e nada muda isso. No meio, correntes que vêm dos cantos prendem um caixão de pedra de mais de dois metros.'),
  wait: x('Able forms again in the coffin. It takes from six hours to twenty-five years. He looks like a lean man in his late twenties, 1.96 metres tall, with black hair and grey eyes. Every so often he wakes up, as alive as anyone.', 'Abel se refaz no caixão. Leva de seis horas a vinte e cinco anos. Parece um homem magro de quase trinta anos, com 1,96 metro, cabelo preto e olhos cinza. De vez em quando acorda, vivo como qualquer pessoa.'),
  from: x('Where it came from', 'De onde veio'),
  f1: x('The cube is about ten thousand years old. It is carved inside and out, and the patterns belong to no known people.', 'O cubo tem uns dez mil anos. É gravado por dentro e por fora, e os desenhos não são de nenhum povo conhecido.'),
  f2: x('English archaeologists found it in Mongolia in the 1800s. On the voyage home, the whole expedition was killed. The file does not say who did it.', 'Arqueólogos ingleses o acharam na Mongólia, nos anos 1800. Na viagem de volta, mataram a expedição inteira. A ficha não diz quem foi.'),
  f3: x('A society whose name is blacked out took the cube off the ship and put it on show in its most private room. That society later became part of the Global Occult Coalition.', 'Uma sociedade de nome apagado tirou o cubo do navio e o pôs em exposição na sala mais reservada dela. Mais tarde, essa sociedade entrou na Coalizão Oculta Global.'),
  f4: x('Years later Able woke up and escaped. Nobody knows why he woke. That was when the keys were lost. The hunt for him took more than three years. By the time he was killed, the Foundation had the cube, and that is where he came back to life.', 'Anos depois, Abel acordou e fugiu. Ninguém sabe por que acordou. Foi aí que as chaves se perderam. A caçada levou mais de três anos. Quando o mataram, a Fundação já estava com o cubo, e foi lá que ele voltou a viver.'),
  f5: x('For the next three years he was locked up, and they killed him every time he woke. Even so he got out now and then, often because other groups attacked the place. How many Foundation staff died, the file has blacked out.', 'Nos três anos seguintes ele ficou preso, e o matavam sempre que acordava. Mesmo assim, às vezes escapava, muitas delas porque outros grupos atacavam o lugar. Quantos funcionários da Fundação morreram, a ficha apagou.'),
  deep: x('Today the cube sits in a room full of seawater, cut into the rock 200 metres below sea level. The only way down is a lift shaft, with a reinforced door every 50 metres. When nobody is using it, the shaft is full of seawater too.', 'Hoje o cubo fica numa sala cheia de água do mar, cavada na rocha, 200 metros abaixo do nível do mar. Só se desce por um poço de elevador, com uma porta reforçada a cada 50 metros. Quando ninguém usa, o poço também fica cheio de água do mar.'),
  hall: x('The only way to that room is a corridor 150 metres long, built to stop Able, which gives a shock of 20,000 volts. At least three armed people watch the entrance, day and night.', 'O único caminho até a sala é um corredor de 150 metros, feito para deter Abel, que dá choque de 20 mil volts. Pelo menos três pessoas armadas vigiam a entrada, dia e noite.'),
  ninety: x('If Able gets out of there, 90 minutes start to run. If nobody in command calls it off by then, the sea is let into the whole building, and everyone who works there dies.', 'Se Abel sair dali, começam a correr 90 minutos. Se até lá nenhum chefe mandar parar, soltam o mar no prédio inteiro, e todos os que trabalham ali morrem.'),
  letTo: x('To Director Maria Jones, who looks after the files', 'À diretora Maria Jones, que cuida dos arquivos'),
  letter: [
    x('I object to the change in this file. They say it is for security. You know as well as I do that the people at the top want to hide the biggest mistake they ever made.', 'Sou contra a mudança desta ficha. Dizem que é por segurança. A senhora sabe tão bem quanto eu que a chefia quer esconder o maior erro que já cometeu.'),
    x('Omega-7 existed. Those people died because of a mistake made at the top. Whoever stands guard down there deserves to know what he is and what he did. What we did, too.', 'A Ômega-7 existiu. Aquelas pessoas morreram por erro de quem manda. Quem monta guarda lá embaixo merece saber o que ele é e o que ele fez. E o que nós fizemos.'),
  ],
  docs: x('The Omega-7 papers come from “Mobile Task Force Omega 7 Incident Log”, by DrClef.', 'Os papéis da Ômega-7 vêm de “Mobile Task Force Omega 7 Incident Log”, de DrClef.'),
  docsA: x('Read the original papers', 'Ler os papéis originais (em inglês)'),
}

export const view = () => readPage({
  id: '076',
  name: x('Able', 'Abel'),
  hook: x('A man comes back to life inside a stone cube every time he dies, and goes straight for the nearest person. Follow the black cut down the stone.', 'Um homem volta à vida dentro de um cubo de pedra toda vez que morre, e vai direto até a pessoa mais próxima. Siga o risco preto pela pedra.'),
  author: 'Kain Pathos Crow, rewritten by DrClef',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('As far as he can walk. One escape took more than three years of searching.', 'Até onde ele conseguir andar. Uma fuga já custou mais de três anos de busca.'),
      risk: x('He goes to the nearest person and tries to kill everyone he finds.', 'Ele vai até a pessoa mais próxima e tenta matar todas as que encontra.'),
    },
  },
  ours: x('The dog, the gull, the cut in the stone, the smooth places, the way the carvings and the ring are drawn, the empty stone after the explosion and the order of the scenes are SCPVerse creations. The papers and the letter are our short versions of the ones in the file. The original gives the details of the deaths.', 'O cachorro, a gaivota, o risco na pedra, os lugares lisos, o traço das gravuras e do anel, a pedra vazia depois da explosão e a ordem das cenas são criação do SCPVerse. Os papéis e a carta são versões curtas dos que estão na ficha. O original dá os detalhes das mortes.'),
  left: [
    x('The tattoos that cover his body.', 'As tatuagens que cobrem o corpo dele.'),
    x('He only fights with blades. He has no use for guns, and does not understand what they are for.', 'Ele só luta com lâminas. Não quer armas de fogo nem entende para que servem.'),
    x('Asked to translate Sumerian texts, he only took the ones about battles and heroes.', 'Quando pediram que traduzisse textos sumérios, ele só aceitou os de batalhas e heróis.'),
    x('A plan to introduce him to SCP-682, put off with no date.', 'Um plano de apresentá-lo ao SCP-682, adiado sem data.'),
    x('After a flood, the place stays sealed for at least 24 hours before anyone goes for the cube.', 'Depois da inundação, tudo fica fechado por pelo menos 24 horas antes de alguém ir buscar o cubo.'),
  ],
  kin: [
    { id: '073', name: x('“Cain”', '“Caim”'), why: x('His symbol alone was enough to make Able kill.', 'Só o símbolo dele já fez Abel matar gente.') },
    { id: '105', name: x('“Iris”', '“Iris”'), why: x('She beat Able in a contest and joined his group.', 'Venceu Abel numa prova e entrou no grupo dele.') },
    { id: '354', name: x('The Red Pool', 'A Poça Vermelha'), why: x('Omega-7 was called there three times, and Able enjoyed one of the fights.', 'A Ômega-7 foi chamada três vezes para lá, e Abel gostou de uma das lutas.') },
  ],
  next: { id: '682', name: x('Hard-to-Destroy Reptile', 'Réptil Difícil de Destruir'), why: x('They have tried to kill this one in every way too.', 'Esse também já tentaram matar de todo jeito.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const say = (k: Text, c = '') => `<p class="s-say ${c}"><span>${t(k)}</span></p>`
    const none = (n: number) => Array.from({ length: n }, () => '<i class="s-no" aria-hidden="true"></i>').join('')
    return `<div class="s-slab" style='--carve:${carving()};--speck:${specks()}'>
      <div class="s-way">
        <i class="s-cut${reducedMotion() ? ' is-whole' : ''}" aria-hidden="true"></i>
        <section class="s-door"><div class="s-face">${open()}<h1><span>SCP-076</span> ${L === 'en' ? 'Able' : 'Abel'}</h1></div>${say(T.dog, 's-first')}${say(T.what, 's-what')}<div class="s-dog">${dog()}</div></section>
        <section class="s-gull">${gull()}${say(T.gull)}</section>
        <section class="s-steel"><i class="s-lip" aria-hidden="true"></i>${say(T.steel)}</section>
        <section class="s-run"><i class="s-marks" aria-hidden="true"></i>${say(T.run)}</section>
        <section class="s-one">${none(1)}${say(T.one)}</section>
        <section class="s-shot">${dents()}${say(T.shot)}</section>
        <section class="s-blade"><i class="s-hole" aria-hidden="true"></i>${say(T.blade)}</section>
        <section class="s-three">${none(3)}${say(T.three)}</section>
        <section class="s-sea">${say(T.sea)}</section>
        <section class="s-many">${none(9)}${say(T.many)}</section>
      </div>
      <section class="s-you"><div class="s-hold"><i class="s-wide" aria-hidden="true"></i>${say(T.you)}</div></section>
      <section class="s-end">${dust()}${say(T.dust)}</section>
      <section class="s-lock">${shut()}<div>${say(T.lock)}</div></section>
      <section class="s-cold"><div>${say(T.cold)}${say(T.wait)}</div>${inside()}</section>
      <section class="s-from"><h2>${t(T.from)}</h2>${say(T.f1)}${say(T.f2)}${relief('ship')}${relief('show')}${say(T.f3)}${relief('keys')}${say(T.f4)}${say(T.f5)}</section>
      ${papers(L)}
    </div>
    <div class="s-deep" style='--speck:${specks()}'>
      <section class="s-90"><p>${t(T.deep)}</p><p>${t(T.hall)}</p><p class="s-big">${t(T.ninety)}</p></section>
      <section class="s-letter"><p><b>${t(T.letTo)}</b></p>${T.letter.map((q) => `<p>${t(q)}</p>`).join('')}<p>Dr. ${INK} ${INK}</p></section>
      <section class="s-class">${p.bar}</section>
      <footer class="s-foot"><div><p>${p.credit}</p><p>${t(T.docs)}</p><p>${p.ours}</p><p class="s-li">${p.source}<a class="rp-a" href="https://scp-wiki.wikidot.com/scp-076-2" target="_blank" rel="noopener noreferrer">${t(T.docsA)}${newTab()}${icons.external}</a>${p.licence}</p></div><div class="s-side">${p.next}${p.left}</div></footer>
    </div>`
  },
  mount: ({ root, reduced, onEnd }) => {
    onEnd(holdRing(root, reduced))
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
