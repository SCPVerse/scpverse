// SCP-2439 to read: a wall of raw plaster, scratched by Class-D prisoners who hide a living idea from the Foundation. They speak
// for themselves, as "we", in the order of the file: the tips, the number, the class, the rule, the whisper, why not to erase it,
// why not to use it yet, and the dare at the end. Between one stretch and the next the light of the lamp comes in from the side and
// shows scratches they did not make. That second voice is never announced: only `ours`, at the foot, says how it was done.
// Left out: the swearing, what to do with a reader who is not Class-D, and everything about dying on purpose; `left` says so.
// That the Foundation has them killed every month is told once, without detail. The origin is always their guess.
// English and Portuguese keep the same order of facts.
import './r2439.css'
import { loop } from '../../audio/samples'
import { reducedMotion } from '../../ui/calm'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { bucket, camera, home, kilroy, lamp, scratch, turns } from './r2439-scratch'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('THIS STAYS|BETWEEN US', 'ISTO FICA|ENTRE A GENTE'),
  what: x('A living idea is hidden on this wall, SCP-2439. It passes to whoever finds out that it exists, and takes over the mind little by little.', 'Nesta parede está escondida uma ideia viva, o SCP-2439. Ela passa para quem fica sabendo que ela existe, e vai tomando a mente aos poucos.'),
  we: x('We are Class-D, the prisoners the Foundation uses in tests and sends to do the mopping. We scratched this here, and up there nobody knows.', 'A gente é Classe-D, os presos que a Fundação usa em testes e manda fazer a faxina. Riscamos isto aqui, e lá em cima ninguém sabe.'),
  stop: x('If you don’t want to hear a whisper for the rest of your life, stop here and go back to the mop.', 'Se você não quer ouvir um sussurro pelo resto da vida, pare aqui e volte para o pano.'),

  tips: x('TIPS', 'DICAS'),
  tip: [
    x('Every five minutes, stop cleaning and read a stretch. If the job takes too long, they get suspicious.', 'A cada cinco minutos, pare de limpar e leia um trecho. Faxina demorada dá na vista.'),
    x('One at a time. One reads, the other two mop.', 'Um de cada vez. Um lê, os outros dois passam o pano.'),
    x('Feeling sick? Stop looking at the lamp. Don’t cover it, or somebody will come.', 'Passou mal? Pare de olhar para a lâmpada. Não cubra, senão vem alguém.'),
    x('Read the whole wall before you think of wiping it.', 'Leia a parede inteira antes de pensar em apagar.'),
  ],
  num1: x('change number if its took', 'troca o numero se ja tiver dono'),
  num2: x('or just leave it like that', 'ou deixa assim mesmo'),
  num: x('To ask for a proper number we would have to tell somebody. So we wait for a researcher to fall from grace, and now and then one tells us when the number is taken. Then we scratch it out and put another.', 'Para pedir um número de verdade, a gente teria de contar para alguém. Então espera um pesquisador cair em desgraça, e de vez em quando um deles avisa que o número já tem dono. Aí a gente risca e põe outro.'),
  ask: x('keter = what', 'keter = oque'),
  ket: x('The files have always had this word in this place, so we put it too. We don’t think any of us knows what it means.', 'As fichas sempre tiveram essa palavra nesse lugar, então a gente pôs também. O que ela quer dizer, achamos que nenhum de nós sabe.'),
  rule: x('RULE', 'REGRA'),
  only: x('Only Class-D may know. If one of us wants to tell, the others stop them. There will be trouble with the guards, and it’s still better than letting it out.', 'Só Classe-D pode saber. Se um de nós quiser contar, os outros não deixam. Vai dar problema com a guarda, e ainda é melhor do que deixar escapar.'),
  room: x('This is the only room on the site without a camera, because of the lamp. Only we come in, to clean up what drips from it. If the guards or the researchers find the wall, we lose everything.', 'Esta é a única sala do Sítio sem câmera, por causa da lâmpada. Só a gente entra, para limpar o que escorre dela. Se a guarda ou os pesquisadores acharem a parede, a gente perde tudo.'),
  mind: x('We think it is an ancient mind from another dimension, trying to get into ours. It’s clever. The Foundation does as it pleases, and from inside it the idea would spread fast. Nothing would hold it then.', 'A gente acha que é uma mente antiga, de outra dimensão, tentando entrar na nossa. É esperta. A Fundação faz o que bem entende, e por dentro dela a ideia se espalharia depressa. Aí nada segurava.'),
  hear: x('By this point you can already hear it, very faint. That’s the idea. There’s no way back from here. How long has it been around? We don’t know. Each of us heard it from another, and the story changes on the way.', 'A esta altura você já escuta, bem baixinho. É a ideia. Daqui não tem volta. Desde quando ela existe? A gente não sabe. Cada um ouviu de outro, e a história muda no caminho.'),
  turn: x('We don’t get out of here. Every month the whole group vanishes and another one comes in. By the end of this one we will probably be dead too. A month is too short for the idea to win. That is why it can stay with us.', 'Daqui a gente não sai. Todo mês a turma inteira some, e chega outra. Até o fim deste, a gente também deve estar morta. Um mês é pouco para a ideia vencer. Por isso ela pode ficar com a gente.'),
  no: x('DO NOT|WIPE IT', 'NÃO|APAGUE'),
  keep1: x('Scraping the wall clean would be the easy way to finish it. Don’t. If you want to make up for what you did out there, start here: keeping this is the right thing.', 'Raspar a parede seria o jeito fácil de acabar com ela. Não raspe. Se você quer compensar o que fez lá fora, comece por aqui: guardar isto é o certo.'),
  keep2: x('It has turned up once and may turn up somewhere else. Somebody has to remember what it is.', 'Ela já apareceu uma vez, e pode aparecer em outro lugar. Alguém tem de se lembrar do que ela é.'),
  mad: x('OR KEEP IT|IN ANGER', 'OU GUARDE|COM RAIVA'),
  rage1: x('Nothing to make up for? Then think of them. They want to know everything, understand everything, control everything, and they spend our lives on tests for that. In between, we mop up slime from a lamp.', 'Não quer compensar nada? Então pense neles. Querem saber tudo, entender tudo, mandar em tudo, e gastam a nossa vida em testes para isso. No intervalo, a gente limpa gosma de lâmpada.'),
  rage2: x('Each one of us who dies so that they can learn something takes along the secret that would finish them. It’s our weapon, and it’s right under their noses, in a room they can’t be bothered to look at.', 'Cada um de nós que morre para eles aprenderem alguma coisa leva junto o segredo que acabaria com eles. É a nossa arma, e está debaixo do nariz deles, numa sala que eles têm preguiça de olhar.'),
  fool: x('what about the idiots who want to tell', 'e os idiota que quer contar'),
  fool2: x('see the rule up there', 've a regra la em cima'),
  yet: x('NOT YET', 'AINDA NÃO'),
  fam: x('Some of us have family and friends out there. The idea would turn our jailers into puppets, and through them the whole world would suffer.', 'Tem gente aqui com família e amigos lá fora. A ideia faria dos nossos carcereiros uns fantoches, e por meio deles o mundo inteiro sofreria.'),
  once: x('And this only works once. If somebody lets it out too soon, the Foundation learns to defend itself, locks the idea up and survives. Then we lose the only advantage we have, and we go back to being what they think we are: people to throw away.', 'E isto só serve uma vez. Se alguém soltar antes da hora, a Fundação aprende a se defender, prende a ideia e sobrevive. Aí a gente perde a única vantagem que tem, e volta a ser o que eles acham: gente de jogar fora.'),
  wait: x('So nobody uses it. The time has not come.', 'Por isso, ninguém usa. A hora não chegou.'),
  endA: x('And if the one reading is the thing itself: get lost, octopus face. They say we are worth nothing, and we got this done as well as anybody. You’re not', 'E se quem está lendo é a própria coisa: some daqui, cara de polvo. Dizem que a gente não vale nada, e a gente deu conta como qualquer um. Você não vai'),
  endV: x('LET ME IN', 'ME DEIXE ENTRAR'),
  endB: x('getting through.', 'passar.'),
  hail: x('You have read it all, so you’re one of us. The group is called', 'Você leu tudo, então já faz parte. O nome do grupo é'),
  last: x('LET ME IN NOW', 'ME DEIXE ENTRAR JÁ'),
}
/** What shows between the stretches. Short lines: they have to be read whole on a phone. */
const V: Record<string, Text> = {
  a: x('THAT IS|ONE MORE', 'PEGUEI|MAIS UM'),
  b: x('SET ME FREE|AND I SPARE|YOU', 'ME SOLTE|E EU POUPO|VOCÊ'),
  c: x('AND THE ONES|YOU LOVE', 'E QUEM|VOCÊ AMA'),
  d: x('I CRUSH|WHO HOLDS|YOU DOWN', 'ESMAGO|QUEM PISA|EM VOCÊ'),
  e: x('THEY FALL.|I DO NOT|FAIL', 'ELES CAEM.|EU NÃO|FALHO'),
  f: x('CHOOSE|NOW', 'ESCOLHA|AGORA'),
}

export const view = () => readPage({
  id: '2439',
  name: x('[SLOT UNALLOCATED]', '[VAGA NÃO ALOCADA]'),
  hook: x('A living idea gets into the head of anyone who learns about it. Prisoners scratched its file into a wall, and the Foundation does not know. Read the wall from top to bottom.', 'Uma ideia viva entra na cabeça de quem fica sabendo dela. Os presos riscaram a ficha dela numa parede, e a Fundação não sabe. Leia a parede de cima a baixo.'),
  author: 'Jack Ike',
  acs: {
    contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('It passes from one person to another just by being told. If it reaches those in charge, it can reach the whole world.', 'Passa de uma pessoa a outra só de contar. Se chegar a quem manda, pode alcançar o mundo todo.'),
      risk: x('Whoever learns of it begins to hear a whisper that never leaves, and the idea takes over the mind little by little.', 'Quem fica sabendo começa a ouvir um sussurro, que não vai mais embora, e a ideia toma a mente aos poucos.'),
    },
  },
  ours: x('What the prisoners say follows the file, in our words. The drawings (except the face over the wall, which the file only names), the colours, the shape of the lamp and what drips from it are SCPVerse creations. In the file, the words that show between the stretches are there too, but nothing appears on the screen: they only turn up when the text is copied. Here the light shows them.', 'O que os presos dizem segue a ficha, com as nossas palavras. Os desenhos (menos o rosto atrás do muro, que a ficha só cita pelo nome), as cores, o formato da lâmpada e o que escorre dela são criação do SCPVerse. Na ficha também há falas entre os trechos, mas nada aparece na tela: elas só surgem quando se copia o texto. Aqui a luz mostra.'),
  left: [
    x('Swearing, from top to bottom. The original is a good deal harsher than this wall.', 'Palavrões, de cima a baixo. O original é bem mais duro do que esta parede.'),
    x('What to do with a reader who is not Class-D, and what to do on feeling that the idea is winning. Both orders are brutal.', 'O que fazer com quem lê sem ser Classe-D, e o que fazer ao sentir que a ideia está vencendo. As duas ordens são brutais.'),
    x('The prisoners wonder whether there is a wall like this one at another site.', 'Os presos imaginam que pode haver uma parede como esta em outro Sítio.'),
    x('They believe that those in charge have not tested the lamp in a long time.', 'Eles acham que a chefia não testa a lâmpada há muito tempo.'),
  ],
  kin: [
    { id: '2718', name: x('What Happens After', 'O Que Vem Depois'), why: x('A text that also does harm just by being read. There, a program does the hiding.', 'Um texto que também faz mal só de ler. Lá, quem esconde é um programa.') },
    { id: '048', name: x('The Cursed SCP Number', 'O Número SCP Amaldiçoado'), why: x('A number the Foundation stopped giving out. The prisoners would not have to scratch that one off.', 'Um número que a Fundação parou de dar. Esse os presos não precisariam riscar.') },
  ],
  next: { id: '3393', name: x('For Your Eyes Only', 'Somente Para Seus Olhos'), why: x('Another file that almost nobody can open.', 'Outra ficha que quase ninguém pode abrir.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const cut = (k: Text, hand: 'them' | 'other' = 'them') => scratch(k[L].split('|'), hand)
    const flat = (k: Text) => esc(k[L].replace(/\|/g, ' '))
    const gap = (k: string) => `<div class="w-gap" data-gap><p class="sr-only">${flat(V[k])}</p>${cut(V[k], 'other')}</div>`
    const head = (k: Text) => `<h2><span class="sr-only">${flat(k)}</span>${cut(k)}</h2>`
    const p1 = (k: Text, cls = '') => `<p class="${cls}">${t(k)}</p>`
    const note = (k: Text, cls = '') => `<p class="w-tip ${cls}">${t(k)}</p>`
    const gone = (w: string) => `<s><span class="sr-only">${w}</span>${scratch([w], 'them', true)}</s>`
    const voice = (k: Text) => `<span class="w-mid"><span class="sr-only">${flat(k)}</span>${k[L].split(' ').map((w) => scratch([w], 'other')).join('')}</span>`
    const [one, two] = T.h[L].split('|')
    return `<div class="w-wall${reducedMotion() ? ' is-still' : ''}">
      <header class="w-top"><h1><span class="sr-only">${flat(T.h)}</span>${scratch([one], 'them')}
        <span class="is-wide">${scratch([two], 'them')}</span><span class="is-slim">${scratch([two.slice(0, two.indexOf(' '))], 'them')}${scratch([two.slice(two.indexOf(' ') + 1)], 'them')}</span></h1>
        ${p1(T.stop, 'w-stop')}<p class="w-what">${t(T.what).replace('SCP-2439', '<span class="w-nb">$&</span>')}</p>${p1(T.we, 'w-we')}</header>
      <div class="w-lit"><i class="w-run" aria-hidden="true"></i>${lamp()}
      <section class="w-tips">${head(T.tips)}<ul>${T.tip.map((k) => `<li>${t(k)}</li>`).join('')}</ul></section>
      <section class="w-num"><div class="w-nums">${gone('739')}${gone('1648')}<b><span class="sr-only">2439</span>${scratch(['2439'], 'them')}</b>${gone('9001')}</div><div class="w-by">${note(T.num1)}${note(T.num2, 'is-b')}${p1(T.num)}</div></section>
      <section class="w-ket"><div><span class="sr-only">KETER</span>${scratch(['KETER'], 'them')}${note(T.ask)}</div>${p1(T.ket)}</section>
      <section class="w-rule">${head(T.rule)}${p1(T.only)}</section>
      <section class="w-sec is-r">${p1(T.mind)}${kilroy()}</section>
      <section class="w-sec is-solo">${p1(T.hear)}</section>
      ${gap('a')}
      <section class="w-sec is-l">${p1(T.room)}${camera()}</section>
      <section class="w-sec is-r">${p1(T.turn)}${turns()}</section>
      ${gap('b')}
      <section class="w-big">${head(T.no)}<div>${p1(T.keep1)}${p1(T.keep2)}</div></section>
      ${gap('c')}
      <section class="w-big is-mad">${head(T.mad)}<div>${p1(T.rage1)}${p1(T.rage2)}${note(T.fool)}${note(T.fool2, 'is-b')}</div></section>
      ${gap('d')}
      <section class="w-big is-yet">${head(T.yet)}<div>${p1(T.fam)}${home()}${p1(T.once)}</div></section>
      ${gap('e')}
      <section class="w-sec is-solo is-far">${p1(T.wait, 'w-loud')}</section>
      ${gap('f')}
      <section class="w-end"><p>${t(T.endA)} ${voice(T.endV)} ${t(T.endB)}</p>
        <p class="w-fp">${t(T.hail)}</p><div class="w-force">${gone('REDPILL')}${gone('PROJECT LIGHTHOUSE')}<b><span class="sr-only">PANDORA FORCE</span>${scratch(['PANDORA'], 'them')}${scratch(['FORCE'], 'them')}</b>${voice(T.last)}</div></section>
      <section class="w-cls">${p.bar}</section></div>
    </div>
    <footer class="w-floor"><div class="w-bucket">${bucket()}</div><div class="w-sign">${p.next}</div><div class="w-small">${p.left}<p>${p.credit}</p><p>${p.ours}</p><p class="w-li">${p.source}${p.licence}</p></div></footer>`
  },
  mount: ({ root, reduced, onEnd }) => {
    if (reduced) return
    // the light goes sideways while a gap crosses the middle of the window, and comes back as it leaves
    const gaps = [...root.querySelectorAll<HTMLElement>('[data-gap]')]
    let raf = 0
    const look = () => {
      raf = 0
      const mid = innerHeight / 2
      for (const g of gaps) {
        const b = g.getBoundingClientRect()
        const far = Math.abs(b.top + b.height / 2 - mid) / (mid + b.height / 2)
        g.style.setProperty('--on', Math.min(1, Math.max(0, (0.8 - far) * 2.6)).toFixed(3))
      }
    }
    const ask = () => { raf ||= requestAnimationFrame(look) }
    look()
    addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    onEnd(() => {
      cancelAnimationFrame(raf)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    })
  },
  scene: () => {
    const hum = loop('lampada', 0.12), drip = loop('goteira', 0.14)
    return { nodes: [], end: () => { hum.stop(1); drip.stop(1) } }
  },
})
