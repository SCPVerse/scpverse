// SCP-2718 to read: the program that hides the file, with the story in its comments, left by Andrews for whoever is drawn next.
// The line numbers in the margin are the list itself: they change places, and the empty place is the file's (r2718-margin.ts).
// What Andrews confesses is kept for the last third: nothing before it, and nothing outside it, may give it away. The P.S. is
// set inside that empty place, opened to the full width of the page, so no number ever passes over it.
// Left out on purpose: what Roger describes, every death but his own, the orders, the image, and what became of him. The file
// proves nothing, so it is always "he says". Neither language may say whether Andrews is a man or a woman.
import './r2718.css'
import { loop } from '../../audio/samples'
import { reducedMotion } from '../../ui/calm'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { margin, run } from './r2718-margin'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: x('To whoever is drawn next', 'Para a próxima pessoa sorteada'),
  what: x('SCP-2718 is a text that nobody can delete. Whoever reads it may be overcome by dread. So a program hides it among the other files of the SCP Foundation, which keeps what science cannot explain. If you come across it, you close the screen and take a drug to forget.', 'O SCP-2718 é um texto que ninguém consegue apagar. Quem lê pode ser tomado pelo pavor. Por isso um programa o esconde entre as outras fichas da Fundação SCP, que guarda o que a ciência não explica. Quem o encontra fecha a tela e toma um remédio para esquecer.'),
  me: [
    x('Hi. I am Andrews, I write code, and this time the draw landed on me. If you are reading this, it has landed on you. Congratulations.', 'Oi. Meu nome é Andrews, eu programo, e desta vez o sorteio caiu em mim. Se você está lendo isto, caiu em você. Meus parabéns.'),
    x('This page is the program that does the hiding. The pale lines are orders for the computer. It skips the ones that start with two slashes, so that is where I talk to you. You can read just those.', 'Esta página é o programa que esconde a ficha. As linhas claras são ordens para o computador. As que começam com duas barras ele pula, e é nelas que eu falo com você. Pode ler só essas.'),
  ],
  go: x('Skip to the end of the page', 'Ir para o fim da página'),
  warn: x('The next part is about the fear of dying. If you are grieving, it may be better to stop here.', 'O próximo trecho fala do medo de morrer. Se você está de luto, pode ser melhor parar aqui.'),
  read: x('I read it.', 'Eu li.'),
  ps: [
    x('The warning in the file said to close it. I went past it and read to the end.', 'O aviso da ficha mandava fechar. Eu passei por ele e li até o fim.'),
    x('Roger sat on the council that runs the Foundation. He died alone on an island, and eighteen years later they brought him back. At first he said he remembered nothing. Months afterwards he told Miriam, who sat on the same council, something else. He says he felt all of it, for eighteen years.', 'Roger era do conselho que manda na Fundação. Morreu sozinho numa ilha, e dezoito anos depois ele foi trazido de volta. No começo, dizia que não lembrava de nada. Meses mais tarde, contou outra coisa a Miriam, que era do mesmo conselho. Ele diz que sentiu tudo, por dezoito anos.'),
    x('When the council heard Roger, it took them minutes to lose their calm. The head of the council told everyone but Roger to forget. Miriam dictated what he had said, and that is the file. She demanded that it be permanent, and a technician tied the text to the system itself.', 'Quando o conselho ouviu Roger, perdeu a calma em poucos minutos. A chefe mandou todos esquecerem, menos Roger. Miriam ditou o que ele tinha contado, e é isso que está na ficha. Ela exigiu que fosse permanente, e um técnico prendeu o texto ao próprio sistema.'),
    x('The file does not prove that Roger is telling the truth. It may only be a fear that passes from one person to the next. Miriam wondered, while she was dictating, whether believing it is how you catch it.', 'A ficha não prova que Roger diz a verdade. Pode ser só um medo que passa de uma pessoa para outra. Enquanto ditava, Miriam se perguntou se o que contamina é acreditar.'),
    x('I cannot tell whether I believed him or only caught the fear. The pill is next to the keyboard. Two hours ago I did not want to forget.', 'Não sei se acreditei nele ou se só peguei o medo. O comprimido está ao lado do teclado. Duas horas atrás, eu não queria esquecer.'),
    x('Make it slower than I did, if you can.', 'Se der, deixe mais lento do que eu deixei.'),
    x('Andrews', 'Andrews'),
  ],
  last: x('start again', 'comece outra vez'),
  end: x('The program is still running', 'O programa continua rodando'),
  skipped: x('In the part you skipped, Andrews owns up to having read the file. The fear of dying stayed, and so did the pill, next to the keyboard.', 'Na parte que você pulou, Andrews confessa que leu a ficha. Ficou com medo de morrer, e o comprimido para esquecer está ao lado do teclado.'),
  endP: x('The file still exists and still has no number. The hiding place holds until the next leak. Then another person who can code is drawn.', 'A ficha ainda existe e ainda não tem número. O esconderijo dura até o próximo vazamento. Aí sorteiam outra pessoa que saiba programar.'),
  no: x('error: this text is permanent', 'erro: este texto é permanente'),
}
/** One stretch of the program: the orders (level of indent, words, '-' struck out, '!' an error) and the comments under them. */
type Line = [0 | 1, Text, ('-' | '!')?]
const RUN: { m: string; code: Line[]; say: Text[]; soda?: true }[] = [
  { m: 'one', code: [[0, x('list = every file we have', 'lista = todas as fichas')]], say: [
    x('Every strange thing the Foundation keeps has a file with a number, and the list puts them in order. On ours the number is blank. The empty place in the margin belongs to it.', 'Cada coisa estranha que a Fundação guarda tem uma ficha com número, e a lista põe todas em ordem. Na nossa, o número está em branco. O lugar vazio na margem é o dela.'),
  ] },
  { m: 'one', code: [[0, x('repeat forever:', 'repita para sempre:')], [1, x('draw another file', 'sorteie outra ficha')], [1, x('swap the two numbers', 'troque o número das duas')]], say: [
    x('The program draws another file and swaps its number with ours. During a swap both of them drop off the list. Ours shows up for an instant, and then the next swap begins. The other file did nothing wrong and vanishes too.', 'O programa sorteia outra ficha e troca o número dela pelo da nossa. Durante a troca, as duas somem da lista. A nossa aparece por um instante, e logo começa a troca seguinte. A outra não fez nada e some junto.'),
  ] },
  { m: 'one', code: [[0, x('delete the file', 'apague a ficha')], [0, T.no, '!']], say: [
    x('Yes, I tried that first. The system will not do it. The file opens with a warning, and that is the only part anybody can change. All that is left is to hide it.', 'Sim, foi a primeira coisa que tentei. O sistema recusa. A ficha abre com um aviso, e ele é a única parte que dá para mudar. Só resta esconder.'),
  ] },
  { m: 'shuffle', code: [[0, x('slow method, the first', 'primeiro método lento'), '-'], [0, x('slow method, the second', 'segundo método lento'), '-'], [0, x('shuffle the whole list', 'embaralhe a lista toda')], [0, x('not in order? shuffle again', 'não ficou em ordem? embaralhe de novo')]], say: [
    x('It has to be slow, because the file stays off the list for as long as a swap lasts. Two methods are already crossed out up there. The one in use throws everything in the air and checks whether, by luck, it came down in order. If it did not, up it goes again. In a normal job a program like this gets people fired, and here it is the best one we have.', 'O programa precisa ser lento, porque a ficha fica fora da lista enquanto dura a troca. Dois métodos já estão riscados aí em cima. O que está em uso joga tudo para o alto e olha se, por sorte, caiu em ordem. Se não caiu, joga de novo. Num emprego comum, um programa assim dava demissão, e aqui é o melhor que temos.'),
  ] },
  { m: 'slow', soda: true, code: [[0, x('wait twice as long', 'espere o dobro do tempo')]], say: [
    x('This line is mine. I made everything twice as slow. It fixes nothing, but it buys time.', 'Esta linha é minha. Deixei tudo duas vezes mais lento. Não conserta nada, mas ganha tempo.'),
    x('Every time the file leaks, they draw somebody who can code and give them two hours. You improve the hiding place, then you take a drug that wipes out years of memory. Going by the old comments, you are probably the fourth person to do this, or the fifth.', 'Toda vez que a ficha vaza, sorteiam uma pessoa que saiba programar e dão a ela duas horas. Ela melhora o esconderijo e depois toma um remédio que apaga anos de memória. Pelos comentários antigos, você deve ser a quarta pessoa a passar por isto, ou a quinta.'),
    x('I would like to know which years. The room has no window, it is the middle of the night, my soda is warm, and I have a few minutes left.', 'Eu queria saber quais anos. A sala não tem janela, é madrugada, o refrigerante esquentou e me restam poucos minutos.'),
  ] },
  { m: 'slow', code: [[0, x('if the file is on your screen:', 'se a ficha aparecer na sua tela:')], [1, x('close it', 'feche')], [1, x('ask for the drug', 'peça o remédio')]], say: [
    x('It can happen on any computer that opens the list. You will see a text with no number that starts with a warning. Read no further, not even out of curiosity.', 'Pode acontecer em qualquer computador que abra a lista. Você vai ver um texto sem número que começa com um aviso. Não leia mais nada, nem por curiosidade.'),
  ] },
]
/** The bottle by the keyboard: what is left in it is the time that is left. */
const bottle = (full: number) => {
  const y = 330 - 214 * full
  const body = 'M58 14h34v40c0 26 34 34 34 82v176q0 18-18 18H42q-18 0-18-18V136c0-48 34-56 34-82z'
  const id = `n-b${Math.round(full * 100)}`
  return `<svg class="n-bot" viewBox="0 0 150 350" aria-hidden="true"><defs><clipPath id="${id}"><path d="${body}"/></clipPath></defs>
    <path d="${body}" fill="#0d2a31"/><g clip-path="url(#${id})"><path d="M0 ${y}H150V350H0z" fill="#d3e04a"/><path d="M0 ${y}H150v7H0z" fill="#f0f7a0"/><path d="M98 ${y}H150V350H98z" fill="#a9b830"/><path d="M24 176H126V236H24z" fill="#f4ead2"/><path d="M98 176H126V236H98z" fill="#cfc4a8"/><path d="M36 212l20-22 14 14 18-20 24 28z" fill="#1d5560"/></g>
    <path d="M40 150v14M40 250v52" stroke="#fbffd8" stroke-width="7" stroke-linecap="round" opacity="0.7"/><path d="${body}" fill="none" stroke="#7fa6a6" stroke-width="5"/><path d="M52 22h46" stroke="#7fa6a6" stroke-width="7" stroke-linecap="round"/></svg>`
}

export const view = () => readPage({
  id: '2718',
  name: x('What Happens After', 'O Que Vem Depois'),
  hook: x('A text that cannot be deleted, and the program that hides it. Read the notes left in the program for the next person.', 'Um texto que não dá para apagar e o programa que o esconde. Leia os recados deixados no programa para a próxima pessoa.'),
  author: 'Michael Atreus',
  acs: {
    contain: { name: x('system error', 'erro de sistema'), none: true, say: x('Where the class should be, the file shows an error. The place for the number is blank too.', 'No lugar da classe, a ficha mostra um erro. O lugar do número também está em branco.') },
    origin: 'ours',
    why: {
      disrupt: x('It reaches whoever opens the file and goes past the warning, on any computer that can open the list.', 'Alcança quem abrir a ficha e passar do aviso, em qualquer computador com acesso à lista.'),
      risk: x('Being near it does nothing. Whoever reads it may be overcome by the fear of dying, and has to forget what they read.', 'Estar perto não faz nada. Quem lê pode ser tomado pelo medo de morrer e tem de esquecer o que leu.'),
    },
  },
  ours: x('The night, the words of the comments, the orders to the computer, the numbers in the margin, the bottle and the pill are SCPVerse creations. In the file, Andrews leaves a note; here the note became the whole program. The file is much heavier than this page, and we left out its hardest parts.', 'A madrugada, o texto dos comentários, as ordens para o computador, os números da margem, a garrafa e o comprimido são criação do SCPVerse. Na ficha, Andrews deixa uma nota; aqui a nota virou o programa inteiro. A ficha é muito mais pesada do que esta página, e deixamos de fora as partes mais duras.'),
  next: { id: '048', name: x('The Cursed SCP Number', 'O Número SCP Amaldiçoado'), why: x('Another number that gave trouble. The Foundation took 048 off the list.', 'Outro número que deu trabalho. A Fundação tirou o 048 da lista.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const say = (a: Text[]) => a.map((q) => `<p class="n-c">${t(q)}</p>`).join('')
    const code = (a: Line[]) => `<div class="n-code">${a.map(([lv, w, k]) => { const g = k === '-' ? 's' : k === '!' ? 'strong' : 'span'; return `<p${lv ? ' class="is-in"' : ''}><${g}>${t(w)}</${g}></p>` }).join('')}</div>`
    return `
    <div class="n-run">
      <div class="n-side">${margin(reducedMotion())}</div>
      <div class="n-text">
        <header data-m="one"><h1>${t(T.h)}</h1><p class="n-what">${t(T.what)}</p>${say(T.me)}</header>
        ${RUN.map((s) => `<section data-m="${s.m}"${s.soda ? ' class="has-soda"' : ''}>${code(s.code)}<div class="n-say">${say(s.say)}</div>${s.soda ? bottle(0.3) : ''}</section>`).join('')}
        <section class="n-warn" data-m="order"><p>${t(T.warn)}</p><button type="button" class="n-go">${t(T.go)}</button></section>
      </div>
    </div>
    <section class="n-gap">
      <div class="n-big" aria-hidden="true">2717</div>
      <div class="n-in"><h2><small>P.S.</small> ${t(T.read)}</h2>${T.ps.map((q) => `<p>${t(q)}</p>`).join('')}<div class="n-desk">${bottle(0.04)}<svg class="n-pill" viewBox="0 0 120 60" aria-hidden="true"><ellipse cx="60" cy="49" rx="54" ry="8" fill="#020c10"/><g transform="rotate(-14 60 30)"><rect x="14" y="13" width="92" height="34" rx="17" fill="#f4ead2"/><path d="M60 13h29a17 17 0 0 1 0 34H60z" fill="#c9bd9e"/><path d="M30 21h52" stroke="#fffaf0" stroke-width="5" stroke-linecap="round"/></g></svg></div></div>
      <div class="n-big is-low" aria-hidden="true">2719</div>
    </section>
    <section class="n-end"><div class="n-code"><p><span>${t(T.last)}</span></p></div><h2 class="n-stop" tabindex="-1">${t(T.end)}</h2><p class="n-skip" hidden>${t(T.skipped)}</p><p>${t(T.endP)}</p>
      <div class="n-cls">${p.bar}</div>
      <div class="n-foot"><div class="n-nx">${p.next}</div><div class="n-small"><p>${p.credit}</p><p>${p.ours}</p><p class="n-li">${p.source}${p.licence}</p></div></div></section>`
  },
  mount: (ctx) => {
    const { root, reduced } = ctx
    root.querySelector('.n-go')!.addEventListener('click', () => {
      const stop = root.querySelector<HTMLElement>('.n-stop')!
      root.querySelector<HTMLElement>('.n-skip')!.hidden = false
      // always at once: a smooth ride would show everything the reader has just asked not to see
      stop.scrollIntoView({ block: 'start', behavior: 'instant' })
      stop.focus({ preventScroll: true })
    })
    if (!reduced) run(ctx)
  },
  scene: () => {
    const air = loop('ventilacao', 0.1)
    return { nodes: [], end: () => air.stop(1) }
  },
})
