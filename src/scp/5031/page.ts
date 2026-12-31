// SCP-5031: a cell seen through a cloth. Look straight at what is inside and it is gone; its shadow stays.
// The visitor passes things through a hatch, day by day, with the letters of the man who decided to try.
// It starts as a test. It ends at a table, or with a form in the corridor.
import './style.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { bed, hush, note } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { purrFor } from '../529/sound'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { FLOOR, Theatre, type Pose, type Prop } from './shadow'
import { COURSE, DAYS, DIAL, DISH, DRAWN, FILE, ICON, NAME, OWN, x } from './things'

const T = {
  h1: x('Yet Another Murder Monster', 'Só Mais Um Monstro Assassino'),
  cloth: x('The cloth, with the shadow on it', 'O pano, com a sombra'), hatch: x('Hatch', 'Portinhola'), shelf: x('What you can pass through the hatch', 'O que dá para passar pela portinhola'),
  lift: x('Lift the cloth and look', 'Levantar o pano e olhar'), eyes: x('Look up', 'Levantar os olhos'), cord: x('Pull the lamp cord', 'Puxar a corda da lâmpada'),
  pass: x('Pass: ', 'Passar: '), next: x('Turn the page', 'Virar a página'), prev: x('The page before', 'Página anterior'), after: x('The page after', 'Página seguinte'),
  back: x('Roll it back', 'Rolar de volta'), says: x('On the floor, in blocks: {w}', 'No chão, em blocos: {w}'), tune: x('Radio dial', 'Botão do rádio'), sign: x('Stanley Huxtable', 'Stanley Huxtable'),
  taste: x('Taste it', 'Provar'), look1: x('An empty cell. Scratches on the iron, and the lamp swinging a little.', 'Uma cela vazia. Riscos no ferro, e a lâmpada balançando um pouco.'),
  look2: x('Empty again. Whatever it was holding fell on the floor.', 'Vazia de novo. O que ele estava segurando caiu no chão.'),
  look3: x('I stopped lifting the cloth. It is rude, and it does not show me anything.', 'Parei de levantar o pano. É falta de educação, e não me mostra nada.'),
  lit: x('So that is you. Nearly two metres of back, six hands, a blade where the legs should be. It is holding its head.', 'Então é você. Quase dois metros de costas, seis mãos, uma lâmina no lugar das pernas. Está segurando a cabeça.'),
  // 1
  in1: x('It went to the far corner when the radio came in. Now it is listening. Turn the dial.', 'Quando o rádio entrou, ele foi para o canto. Agora está escutando. Gire o botão.'),
  quiet: x('Listen. No, there is nothing to hear. That is the first quiet in ten years.', 'Escute. Não, não tem nada para ouvir. É o primeiro silêncio em dez anos.'),
  worse: x('It likes that one less. So do I.', 'Desse ele gosta menos. Eu também.'), some: x('Better. The hands came down.', 'Melhorou. As mãos desceram.'),
  // 2
  cut: x('In two. I had the other half roll all the way back to me.', 'Em dois pedaços. Uma das metades veio rolando até mim.'), flat: x('It cut that one open too, and stood looking at what it had done.', 'Essa ele também abriu. Depois ficou olhando para o que tinha feito.'),
  bowl1: x('The blade scratched it and it did not break. It is coming back this way!', 'A lâmina riscou e ela não quebrou. Está voltando para cá!'), bowl2: x('Twenty minutes now. It uses the blunt side of the tail. Somebody worked that out alone in there.', 'Já faz vinte minutos. Ele usa o lado sem corte do rabo. Descobriu isso sozinho lá dentro.'),
  bask: x('The orange one is back on the shelf. I think I know what will happen, and I hope I am wrong.', 'A laranja voltou para a prateleira. Acho que sei o que vai acontecer, e queria estar errado.'),
  soft: x('With its hands. It put the blade behind its back and used its hands, so as not to spoil the ball.', 'Com as mãos. Ele pôs a lâmina para trás e usou as mãos, para não estragar a bola.'),
  // 3
  alone: x('It ate a little, cut into neat squares, and left the rest. It looked at the hatch.', 'Comeu um pouco, cortado em quadradinhos, e deixou o resto. Olhou para a portinhola.'), better: x('It dropped the other one.', 'Largou a outra.'), roast: x('Cooked. It wants it cooked. Ten years, and nobody had turned on an oven.', 'Assado. Ele quer assado. Dez anos, e ninguém tinha ligado um forno.'), dish: x('And it pushed the plate back out. Clean.', 'E empurrou o prato de volta para fora. Limpo.'),
  // 4
  scat: x('It lined them up by colour, I think. It does not know what they are for.', 'Acho que separou por cor. Não sabe para que servem.'), rage: x('It has the word and it has the letters. It hit the wall. If I were in there I would hit it too: nobody told it that one is made of the other.', 'Ele tem a palavra e tem as letras. Bateu na parede. No lugar dele eu também bateria: ninguém contou que uma coisa se faz com a outra.'), nopic: x('It is looking at the wall, and at the floor, and at the wall.', 'Olha para a parede, para o chão, para a parede.'),
  spell: x('Twelve minutes. Youssef, it can learn to read.', 'Doze minutos. Youssef, ele consegue aprender a ler.'),
  // 5
  wrong: x('It pushed that back through the hatch. Politely.', 'Devolveu pela portinhola. Com educação.'), salted: x('Of course it was right. I tried the same chicken. No salt at all.', 'Claro que tinha razão. Provei do mesmo frango. Nenhum sal.'), hushy: x('Sorry. I leave it on all day without asking.', 'Desculpe. Eu deixo ligado o dia todo sem perguntar.'), catin: x('It has put its tail against the wall and is not moving at all. The cat will decide.', 'Encostou o rabo na parede e não se mexe. Quem decide é o gato.'), alone1: x('Then we leave it alone. We do nothing. That is what it asked for.', 'Então a gente deixa. Não faz nada. Foi o que ele pediu.'), alone2: x('It turned the lamp back on by itself.', 'Ele mesmo acendeu a lâmpada de novo.'),
  me: x('That is me. I looked at the shelf and I have nothing here with my name on it. Put a hand on the cloth.', 'Esse sou eu. Olhei para a prateleira e não tenho nada com o meu nome. Encoste a mão no pano.'), hands: x('I should have asked before. Ten years of tests, and it only had to be asked.', 'Eu devia ter perguntado antes. Dez anos de teste, e era só perguntar.'),
  // 6
  cook: x('It is chopping with its tail. I pretend not to see.', 'Está picando com o rabo. Eu finjo que não vi.'), burnt: x('{d}. Burnt underneath, raw on top. It is waiting behind the cloth to hear what you think.', '{d}. Queimado embaixo, cru em cima. Ele está atrás do pano, esperando a sua opinião.'), bland: x('{d}. Cooked just right, and it tastes of nothing. It is waiting.', '{d}. No ponto certo, e sem gosto de nada. Ele está esperando.'), good: x('{d}. I went back for more, and then I went back again.', '{d}. Eu repeti. Depois repeti de novo.'),
  kind: x('You were kind, and it believed you. The next one will come out the same.', 'Você foi gentil, e ele acreditou. O próximo vai sair igual.'), fair: x('It went straight back to the stove. It was not hurt. It was in a hurry.', 'Voltou direto para o fogão. Não ficou chateado. Ficou com pressa.'), confused: x('It looked at the plate for a long time. That was not what was wrong with it.', 'Ficou olhando para o prato um tempão. O problema não era esse.'), nuts: x('Its hands swelled up, all six. It is allergic to peanuts, and badly. Nobody had thought of asking. I have thrown them out.', 'As mãos incharam, as seis. Tem alergia a amendoim, e das graves. Ninguém tinha pensado em perguntar. Joguei fora.'), chef: x('It cooks better than I do. It juggles while the oven heats up.', 'Cozinha melhor do que eu. Faz malabarismo enquanto o forno esquenta.'),
  c1: x('MORE SALT', 'MAIS SAL'), c2: x('LESS FIRE', 'MENOS FOGO'), c3: x('GOOD', 'BOM'), answer: x('Answer in blocks: ', 'Responder em blocos: '),
  // 7
  salt: x('Salt.', 'Sal.'), saltP: x('It did not use the blocks.', 'Não usou os blocos.'), proud: x('Its first word is “salt”. I have told the whole site. Most of them had already heard me shouting.', 'A primeira palavra dele é “sal”. Já contei para o sítio inteiro. Quase todos tinham ouvido o meu grito.'),
  // 8
  eat: x('Eat', 'Comer'), take: x('Take the salt', 'Pegar o sal'), sit: x('You sit. The lamp is behind both of you, so there are two shadows on the cloth.', 'Você se senta. A lâmpada está atrás dos dois, então há duas sombras no pano.'), eyes1: x('The chair is empty and the napkin is still swinging. It is better to look at the plate.', 'A cadeira está vazia, e o guardanapo ainda balança. Melhor olhar para o prato.'),
  saltT: x('It slid the salt across to you. “Salt”, it says. It is offering.', 'Ele empurrou o saleiro até você. “Sal”, ele diz. Está oferecendo.'), sonata: x('Then it gets up, goes to the piano and plays something it wrote for six hands. The radio carries it to the cafeteria. Nobody there is talking.', 'Depois ele se levanta, vai até o piano e toca uma peça que escreveu para seis mãos. O rádio leva a música até o refeitório. Lá ninguém está conversando.'), listen: x('Listen to the end', 'Ouvir até o fim'),
  fileT: x('The file goes out tomorrow. Strike out what is no longer true.', 'A ficha sai amanhã. Risque o que não é mais verdade.'), strike: x('Strike out: ', 'Riscar: '), fileH: x('SCP-5031, under review', 'SCP-5031, em revisão'),
  endH: x('Dinner was at seven', 'O jantar foi às sete'), endP: x('Stress level: I did not measure it. There is pie left, on a plate with your name on it, and it is spelled right.', 'Nível de estresse: não medi. Sobrou torta, num prato com o seu nome, e está escrito certo.'),
  formT: x('Final test. Tick the box, sign, and it is over.', 'Teste final. Marque o quadradinho, assine, e acabou.'), formQ: x('Stress level', 'Nível de estresse'), formS: x('Sign the form', 'Assinar a ficha'), formH: x('Test concluded: 0%', 'Teste concluído: 0%'), formP: x('The plate came out through the hatch, still hot, and you ate standing in the corridor with the board under your arm. On the cloth there is a table, and it is laid for two.', 'O prato saiu pela portinhola, ainda quente, e você comeu em pé no corredor, com a prancheta debaixo do braço. No pano aparece uma mesa, e ela está posta para dois.'),
  goin: x('Go in with the chair', 'Entrar com a cadeira'), again: x('Back to the first page', 'Voltar à primeira página'),
  stuckS: x('Take something from the shelf and pass it through the hatch. Dragging works, and so does a tap.', 'Pegue alguma coisa da prateleira e passe pela portinhola. Dá para arrastar ou só tocar.'), stuckR: x('The radio is in, and its dial is on the shelf. Turn it and watch the shadow.', 'O rádio já entrou, e o botão dele está na prateleira. Gire e olhe a sombra.'), stuckC: x('The cord. On the left.', 'A corda. À esquerda.'), stuckN: x('I have written all I had for today. Turn the page.', 'Já escrevi tudo o que tinha para hoje. Vire a página.'),
}
const WORD = { chicken: x('CHICKEN', 'FRANGO'), salt: x('MORE SALT', 'MAIS SAL'), hush: x('SILENCE', 'SILÊNCIO'), cat: x('CAT', 'GATO'), alone: x('ALONE', 'SOZINHO'), me: x('STANLEY', 'STANLEY') }
const HERE = [
  x('Pass things from the shelf through the hatch, by dragging or with a tap, and watch its shadow. Turn the page when the day is over.', 'Passe as coisas da prateleira pela portinhola, arrastando ou com um toque, e observe a sombra. Vire a página quando o dia acabar.'),
  x('When it writes something with the blocks, pass what it asked for.', 'Quando ele escrever alguma coisa com os blocos, passe o que ele pediu.'),
  x('If you look straight at it, it is gone until you stop looking. There is no clock and no way to lose.', 'Se você olhar direto para ele, ele some até você parar de olhar. Não há relógio nem como perder.'),
]
const KEY = '5031.day'

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const cv = $<HTMLCanvasElement>('.sh-cv')
  const win = $('.sh-win')
  const shelfEl = $('.sh-shelf')
  const memo = $('.sh-notes')
  const nextB = $<HTMLButtonElement>('.sh-next')
  const th = new Theatre(cv)
  let far = Math.max(0, Math.min(8, getNote(KEY, 0)))
  let day = 0
  let run = 0
  let done = false
  let passing: (id: string) => void = () => {}
  let kept: string[] = []
  const nutsOut = () => getNote('5031.nuts', false)

  // ------------------------------------------------ the time of one day: whatever a day started stops with it
  const at = (ms: number, fn: () => void) => {
    const r = run
    return ctx.later(reduced ? Math.min(ms, 700 + ms * 0.4) : ms, () => r === run && fn())
  }
  const wait = (ms: number) => new Promise<void>((ok) => at(ms, ok))
  const say = (t: Text, sub = '') => {
    const p = document.createElement('p')
    p.textContent = t[L].replace('{d}', sub)
    memo.append(p)
    while (memo.children.length > 4) memo.children[1].remove()
    memo.classList.toggle('is-many', memo.children.length > 2)
    if (!reduced) gsap.from(p, { opacity: 0, y: 10, duration: 0.6 })
    hush({ f: 2600, q: 2, dur: 0.03, vol: 0.03 })
    sfx('caneta', { vol: 0.25 })
  }
  const finish = () => {
    if (done) return
    done = true
    if (day < 8) {
      nextB.hidden = false
      if (!reduced) gsap.fromTo(nextB, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' })
      far = Math.max(far, day + 1)
      setNote(KEY, far)
      arrows()
    }
    record('scp-5031', day + 1, 'days')
  }

  // ------------------------------------------------ the shelf
  const shelf = (ids: string[]) => {
    // the thing that was passed leaves with the focus on it: the next one takes it, or the empty shelf until there is one
    const was = shelfEl.contains(document.activeElement) ? [...shelfEl.children].indexOf(document.activeElement as Element) : -2
    if (shelfEl.className !== 'sh-shelf') (shelfEl.className = 'sh-shelf'), shelfEl.replaceChildren()
    kept = ids
    // what stays on the shelf stays where it is
    for (const b of [...shelfEl.children] as HTMLElement[]) if (!ids.includes(b.dataset.t!)) b.remove()
    const fresh: Element[] = []
    ids.forEach((id, i) => {
      if (shelfEl.querySelector(`[data-t="${id}"]`)) return
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'sh-thing'
      b.dataset.t = id
      b.setAttribute('aria-label', `${id.startsWith('=') ? '' : T.pass[L]}${name(id)}`)
      b.innerHTML = `<span class="sh-pic">${ICON[id.replace('=', '')]}</span><span class="sh-n">${esc(name(id))}</span>`
      shelfEl.insertBefore(b, shelfEl.children[i] ?? null)
      fresh.push(b)
    })
    if (was > -2 && !shelfEl.contains(document.activeElement)) (shelfEl.querySelectorAll<HTMLElement>('button:not(:disabled)')[Math.max(0, Math.min(was, ids.length - 1))] ?? shelfEl).focus({ preventScroll: true })
    if (!reduced && fresh.length) gsap.from(fresh, { y: 26, opacity: 0, duration: 0.45, stagger: 0.06, ease: 'power2.out', clearProps: 'all' })
  }
  const name = (id: string) => (id === '=bowling' || id === '=basketball' ? T.back[L] : NAME[id][L])
  const less = (id: string) => shelf(kept.filter((k) => k !== id))
  const more = (id: string) => !kept.includes(id) && shelf([...kept, id])
  const slot = () => {
    // the flap swings, and light comes out
    win.classList.remove('is-slot')
    void win.offsetWidth
    win.classList.add('is-slot')
    sfx('metal', { vol: 0.3, pan: 0.5 })
    hush({ f: 900, to: 300, q: 1.4, dur: 0.1, vol: 0.12, pan: 0.5 })
    note({ f: 160, to: 110, dur: 0.14, vol: 0.06, pan: 0.5 })
  }
  const give = (id: string, from?: DOMRect) => {
    const b = shelfEl.querySelector<HTMLElement>(`[data-t="${id}"]`)
    if (!b || b.classList.contains('is-off')) return
    help.ok()
    const pic = b.querySelector('.sh-pic')!
    const r = from ?? pic.getBoundingClientRect()
    const h = $('.sh-hatch').getBoundingClientRect()
    b.classList.add('is-off')
    const r0 = run
    const land = () => {
      if (r0 !== run) return
      b.classList.remove('is-off')
      slot()
      passing(id)
    }
    if (reduced || ['lamp', 'mute', 'hand', 'form', 'chair'].includes(id)) return void at(60, land)
    const f = pic.cloneNode(true) as HTMLElement
    f.className = 'sh-fly'
    f.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`
    root.append(f)
    gsap.to(f, { x: h.left + h.width / 2 - r.left - r.width / 2, y: h.top + h.height / 2 - r.top - r.height / 2, scale: 0.55, duration: 0.42, ease: 'power2.in', onComplete: () => (f.remove(), land()) })
  }
  let drag: { id: string; pid: number; x: number; y: number; el: HTMLElement | null; b: HTMLElement } | null = null
  let dragged = 0
  shelfEl.addEventListener('pointerdown', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.sh-thing')
    if (b && !b.classList.contains('is-off')) drag = { id: b.dataset.t!, pid: e.pointerId, x: e.clientX, y: e.clientY, el: null, b }
  })
  const move = (e: PointerEvent) => {
    if (!drag || drag.pid !== e.pointerId) return
    if (!drag.el && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9) {
      drag.el = drag.b.querySelector('.sh-pic')!.cloneNode(true) as HTMLElement
      drag.el.className = 'sh-fly'
      const r = drag.b.querySelector('.sh-pic')!.getBoundingClientRect()
      drag.el.style.width = `${r.width}px`
      drag.el.style.height = `${r.height}px`
      root.append(drag.el)
      drag.b.classList.add('is-up')
      win.classList.add('is-over')
    }
    if (drag.el) drag.el.style.left = `${e.clientX - drag.el.offsetWidth / 2}px`, drag.el.style.top = `${e.clientY - drag.el.offsetHeight / 2}px`
  }
  const up = (e: PointerEvent) => {
    if (!drag || drag.pid !== e.pointerId) return
    const d = drag
    drag = null
    win.classList.remove('is-over')
    d.b.classList.remove('is-up')
    if (!d.el) return
    dragged = performance.now()
    const r = d.el.getBoundingClientRect()
    d.el.remove()
    const w = win.getBoundingClientRect()
    if (e.type === 'pointerup' && e.clientX > w.left && e.clientX < w.right && e.clientY > w.top && e.clientY < w.bottom + 24) give(d.id, r)
  }
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)
  shelfEl.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.sh-thing')
    if (b && performance.now() - dragged > 250) give(b.dataset.t!)
    const w = (e.target as HTMLElement).closest<HTMLElement>('[data-w]')
    if (w) onWord(w.dataset.w!)
    const c = (e.target as HTMLElement).closest<HTMLElement>('[data-c]')
    if (c) onTable(c.dataset.c!)
  })

  // ------------------------------------------------ in the cell
  const enter = (k: Prop['k'], o: Partial<Prop> = {}): Prop => {
    const p: Prop = { k, x: 915, y: FLOOR, ...o }
    th.props.push(p)
    return p
  }
  const drop = (p: Prop | null | undefined) => p && (th.props = th.props.filter((q) => q !== p))
  const wipe = (tag: string) => (th.props = th.props.filter((q) => q.tag !== tag))
  const slide = (p: Prop, to: { x?: number; y?: number; a?: number; s?: number }, s: number) => new Promise<void>((ok) => {
    if (reduced) Object.assign(p, to), ok()
    else gsap.to(p, { ...to, duration: s, ease: 'power2.inOut', onComplete: ok })
  })
  const near = async (px: number, max = 4000) => {
    th.goal = px
    const t0 = performance.now()
    while (Math.abs(th.x - px) > 14 && performance.now() - t0 < max) await wait(60)
  }
  /** Hands on a point: `n` of them, the nearest side first. */
  const holdAt = (px: number, py: number, n = 2, gap = 26): Pose['hands'] => {
    const h: Pose['hands'] = [null, null, null, null, null, null]
    const order = px < th.x ? [0, 3, 1, 4, 2, 5] : [3, 0, 4, 1, 5, 2]
    for (let i = 0; i < n; i++) h[order[i]] = { x: px + (order[i] < 3 ? -gap : gap), y: py + ((i >> 1) - 0.5) * 16 }
    return h
  }
  const strike = async () => {
    th.hit = 0.55
    hush({ f: 1800, to: 500, q: 0.8, dur: 0.16, vol: 0.12 })
    await wait(240)
  }
  const thud = (v = 0.1) => (hush({ f: 200, to: 90, q: 0.9, dur: 0.16, vol: v }), note({ f: 80, to: 50, dur: 0.16, vol: v * 0.7 }))
  const narrow = () => win.clientWidth < 560

  /** It picks up the blocks one by one and puts a word together. The hand goes where the block goes. */
  const spell = async (w: string, slowly = false) => {
    wipe('b')
    const letters = [...w]
    const s = narrow() ? Math.min(1.28, 400 / (letters.length * 43)) : 1
    const step = 43 * s
    const x0 = 500 - ((letters.length - 1) * step) / 2
    const bs: { p: Prop; to: number }[] = []
    letters.forEach((c, i) => {
      if (c === ' ') return
      bs.push({ p: enter('block', { t: c, tag: 'b', s, x: x0 + ((i * 5 + 2) % letters.length) * step + 14, y: FLOOR - ((i * 7) % 3 === 0 ? 38 * s : 0), r: ((i * 37) % 9) * 0.11 - 0.45 }), to: x0 + i * step })
    })
    let cur: Prop | null = null
    th.pose = () => (cur ? { hands: holdAt(cur.x, cur.y - 24 * s, 2, 22 * s), look: { x: cur.x, y: cur.y }, lean: Math.max(-1, Math.min(1, (cur.x - th.x) / 260)) } : { hands: [null, null, null, null, null, null], look: { x: 500, y: 540 } })
    for (const { p, to } of bs) {
      cur = p
      th.goal = 500 + (to - 500) * 0.55
      const d = slowly ? 0.42 : 0.24
      await slide(p, { y: FLOOR - 74 }, d * 0.7)
      p.r = 0
      await slide(p, { x: to }, d)
      await slide(p, { y: FLOOR }, d * 0.6)
      p.r = 0
      sfx('passo-madeira', { vol: 0.2 })
      note({ f: 420 + (to % 90), dur: 0.05, vol: 0.05, type: 'triangle' })
      hush({ f: 1100, q: 2, dur: 0.03, vol: 0.08 })
      await wait(slowly ? 90 : 30)
    }
    cur = null
    th.pose = null
    $('.sh-word').textContent = T.says[L].replace('{w}', w)
    cap(x('wooden blocks on a floor', 'blocos de madeira no chão'))
  }

  // ------------------------------------------------ sound
  let stopAir = () => {}
  let stopSong = () => {}
  let cry = 0
  const wail = () => {
    if (th.mood === 'scream' && th.here && !document.hidden) {
      const k = 0.5 + th.speed * 0
      note({ f: 330, to: 250, type: 'sawtooth', dur: 1.3, vol: 0.012 * k, attack: 0.3 })
      note({ f: 342, to: 238, type: 'triangle', dur: 1.4, vol: 0.03 * k, attack: 0.3 })
      hush({ f: 620, to: 420, q: 3, dur: 1.3, vol: 0.05 * k, attack: 0.3 })
      if (cry++ % 5 === 0) cap(x('a long scream, muffled by iron', 'um grito comprido, abafado pelo ferro'))
    }
  }
  const wailing = window.setInterval(wail, 1900)
  const song = (id: string) => {
    stopSong()
    let i = 0
    const M: Record<string, () => void> = {
      forest: () => { if (Math.random() < 0.55) { const f = 1900 + Math.random() * 1500; for (let q = 0; q < 3; q++) note({ f, to: f * 1.3, dur: 0.07, vol: 0.016, at: q * 0.11, pan: Math.random() - 0.5 }) } if (i % 5 === 0) hush({ f: 900, q: 0.4, dur: 1.4, vol: 0.02, attack: 0.6 }) },
      sea: () => { if (i % 9 === 0) hush({ f: 420, to: 1100, q: 0.4, dur: 2.4, vol: 0.07, attack: 1.2 }) },
      cave: () => { if (i % 5 === 0) note({ f: 640 + (i % 3) * 120, to: 300, dur: 0.4, vol: 0.03 }) ; if (i % 8 === 0) note({ f: 62, dur: 2.4, vol: 0.05, attack: 0.8 }) },
      mozart: () => { const n = [523, 659, 784, 0, 494, 523, 587, 523, 880, 784, 1047, 784, 698, 659, 698, 659][i % 16]; if (n) note({ f: n, type: 'triangle', dur: 0.34, vol: 0.035 }); note({ f: [262, 392, 330, 392][i % 4], type: 'triangle', dur: 0.16, vol: 0.013 }) },
      enya: () => { if (i % 8 === 0) for (const f of [[196, 294, 392, 494], [175, 262, 349, 440], [220, 330, 440, 523]][(i / 8) % 3]) note({ f, type: 'triangle', dur: 2.6, vol: 0.02, attack: 0.9 }) },
      folds: () => { const c = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]][Math.floor(i / 4) % 4]; if (i % 2 === 0) c.forEach((f) => note({ f: f * 2, type: 'triangle', dur: 0.2, vol: 0.02 })); if (i % 4 === 0) note({ f: c[0] / 2, type: 'triangle', dur: 0.32, vol: 0.05 }); const n = [784, 0, 659, 784, 880, 784, 0, 659, 698, 0, 659, 587, 659, 0, 0, 0][i % 16]; if (n) note({ f: n, dur: 0.26, vol: 0.022 }) },
      tull: () => { const n = [587, 698, 784, 880, 784, 698, 1175, 1047][(i * 3) % 8]; note({ f: n, to: n * 1.04, dur: 0.12, vol: 0.03, type: 'square' }); hush({ f: 3000, q: 3, dur: 0.08, vol: 0.05 }) },
      kiss: () => { if (i % 2 === 0) note({ f: [82, 82, 98, 110][(i / 2) % 4], type: 'sawtooth', dur: 0.26, vol: 0.03 }); if (i % 4 === 2) hush({ f: 1600, q: 0.5, dur: 0.1, vol: 0.09 }) },
    }
    const t = window.setInterval(() => !document.hidden && (M[id]?.(), i++), 230)
    stopSong = () => (clearInterval(t), (stopSong = () => {}))
  }
  const sonata = () => {
    // six hands: two for the ground, two for the middle, two for the tune
    stopSong()
    let i = 0
    const B = [[131, 196], [147, 220], [110, 165], [175, 262], [131, 196], [98, 147], [110, 165], [98, 196]]
    const TUNE = [523, 0, 659, 587, 523, 0, 440, 0, 494, 523, 587, 0, 440, 0, 392, 0, 523, 0, 659, 784, 880, 0, 784, 659, 587, 659, 523, 0, 494, 587, 523, 0]
    const t = window.setInterval(() => {
      if (document.hidden) return
      const b = B[Math.floor(i / 4) % 8]
      if (i % 4 === 0) note({ f: b[0], type: 'triangle', dur: 1, vol: 0.05 }), note({ f: b[1], type: 'triangle', dur: 0.9, vol: 0.03, at: 0.02 })
      note({ f: b[i % 2] * 2 * (i % 4 === 3 ? 1.25 : 1), type: 'triangle', dur: 0.3, vol: 0.016 })
      const n = TUNE[i % 32]
      if (n) note({ f: n, type: 'triangle', dur: 0.7, vol: 0.036 }), note({ f: n * 2, dur: 0.5, vol: 0.01 })
      i++
    }, 300)
    stopSong = () => (clearInterval(t), (stopSong = () => {}))
  }

  // ------------------------------------------------ looking straight at it
  let looks = 0
  const peek = () => {
    if (win.classList.contains('is-up') || th.here === 0) return
    const table = root.classList.contains('is-table')
    win.classList.add('is-up')
    const held = th.pose
    th.here = 0
    stopWord()
    // there is only a scream to stop on the days when it screams
    cap(th.mood === 'scream' || th.mood === 'low' ? x('the scream stops', 'o grito para') : x('silence', 'silêncio'))
    note({ f: 240, to: 90, dur: 0.3, vol: 0.05 })
    if (table) enter('spoon', { x: th.x - 60, y: 380, vy: 0, vr: 5, tag: 'sp' })
    if (!reduced) draw()
    const t = table ? T.eyes1 : [T.look1, T.look2, T.look3][Math.min(2, looks++)]
    if (!table) say(t)
    else $('.sh-line').textContent = t[L]
    ctx.later(2400, () => {
      win.classList.remove('is-up')
      wipe('sp')
      const back = () => ((th.here = 1), (th.pose = held))
      if (reduced) back()
      else {
        if (!table) th.x = th.x > 500 ? 300 : 720
        gsap.fromTo(th, { here: 0.001 }, { here: 1, duration: 0.9, delay: 0.5, onComplete: back })
      }
    })
  }
  const stopWord = () => ($('.sh-word').textContent = '')

  // ------------------------------------------------ the days
  let onWord: (w: string) => void = () => {}
  let onTable: (c: string) => void = () => {}
  const lampTo = (v: number, s = 0.8) => (reduced ? ((th.light = v), win.style.setProperty('--lamp', String(v))) : void gsap.to(th, { light: v, duration: s, overwrite: 'auto', onUpdate: () => win.style.setProperty('--lamp', th.light.toFixed(3)) }))

  const D: (() => void)[] = [
    // 0 · the cord
    () => {
      win.classList.add('is-iron')
      lampTo(0, 0)
      th.mood = 'scream'
      shelf([])
      shelfEl.classList.add('is-empty')
      const cord = $<HTMLButtonElement>('.sh-cord')
      cord.hidden = false
      passing = () => {}
    },
    // 1 · something to listen to
    () => {
      th.mood = 'scream'
      shelf(['radio'])
      passing = async () => {
        less('radio')
        const p = enter('radio', { x: 900 })
        th.goal = 300
        void slide(p, { x: narrow() ? 640 : 740 }, 1)
        th.mood = 'low'
        await wait(900)
        say(T.in1)
        shelfEl.className = 'sh-shelf is-dial'
        shelfEl.innerHTML = `<div class="sh-radio"><div class="sh-scale" aria-hidden="true">${DIAL.map((_, i) => `<i style="left:${(i / 7) * 100}%"></i>`).join('')}<b class="sh-needle"></b></div><input type="range" min="0" max="7" step="1" value="0" aria-label="${T.tune[L]}"><output aria-hidden="true"></output></div>`
        const r = shelfEl.querySelector('input')!
        let calm = 0
        let said = 0
        const tune = (first = false) => {
          const [id, nm, k] = DIAL[+r.value]
          r.setAttribute('aria-valuetext', nm[L])
          shelfEl.querySelector('output')!.textContent = nm[L]
          shelfEl.querySelector<HTMLElement>('.sh-needle')!.style.left = `${(+r.value / 7) * 100}%`
          if (!first) hush({ f: 2400, to: 800, q: 0.6, dur: 0.25, vol: 0.1 })
          song(id)
          th.mood = k > 0.5 ? 'scream' : k > 0.3 ? 'low' : k > 0.1 ? 'calm' : 'happy'
          th.goal = k > 0.5 ? 270 : k > 0.3 ? 400 : k > 0.1 ? 540 : 580
          const sway = k <= 0.2
          th.pose = sway ? (t) => ({ hands: [null, null, null, null, null, null], look: { x: 740, y: 480 }, lean: Math.sin(t * (k < 0.1 ? 3.4 : 1.7)) * (k < 0.1 ? 0.34 : 0.2), tail: Math.sin(t * (k < 0.1 ? 3.4 : 1.7) + 1) * 0.3 }) : null
          const mine = ++calm
          at(2600, () => {
            if (mine !== calm) return
            if (sway) { if (!done) say(T.quiet), finish() } else if (said++ < 2) say(k > 0.5 ? T.worse : T.some)
          })
        }
        r.addEventListener('input', () => tune())
        tune(true)
      }
    },
    // 2 · something to play with
    () => {
      th.mood = 'low'
      shelf(['softball', 'basketball', 'bowling'])
      let rally = 0
      let ball: Prop | null = null
      const roll = async (id: 'bowling' | 'basketball', gentle: boolean) => {
        ball ??= enter(id, { roll: true })
        ball.vx = -520
        shelf(kept.filter((k) => !k.startsWith('=')))
        thud(0.05)
        const p = ball
        while (p.x > th.x + 74 && p.vx) await wait(40)
        if (gentle) {
          // the blade behind, the hands in front
          p.vx = 0
          let y = FLOOR
          let px = p.x
          th.mood = 'calm'
          th.pose = (t) => ({ hands: holdAt(px, y - 30, 4, 30), look: { x: px, y }, tail: -0.9, lean: Math.sin(t) * 0.05 })
          await wait(700)
          for (let i = 0; i < 4; i++) {
            px = th.x + (i % 2 ? -70 : 70)
            y = FLOOR - 190
            await slide(p, { x: px, y }, 0.42)
            note({ f: 180, to: 140, dur: 0.07, vol: 0.05 })
          }
          px = th.x + 92
          y = FLOOR
          await slide(p, { x: px, y }, 0.5)
          await wait(400)
          th.mood = 'happy'
          th.pose = null
          p.vx = 420
        } else {
          await strike()
          thud()
          p.vx = 560
        }
        while (p.x < 890 && p.vx) await wait(40)
        p.vx = 0
        p.x = Math.min(p.x, 905)
        more(`=${id}`)
      }
      passing = async (id) => {
        th.goal = 470
        if (id === 'softball') {
          less(id)
          const p = enter('softball', { roll: true, vx: -520 })
          while (p.x > th.x + 70) await wait(40)
          await strike()
          drop(p)
          enter('half', { x: p.x - 16, vx: -60, r: -0.2 })
          enter('half', { x: p.x + 16, vx: 330, r: 0.2 })
          say(T.cut)
        } else if (id === 'basketball' && rally < 3) {
          less(id)
          const p = enter('basketball', { roll: true, vx: -520 })
          while (p.x > th.x + 74) await wait(40)
          await strike()
          drop(p)
          enter('flat', { x: p.x, vx: 60 })
          hush({ f: 1400, to: 200, q: 0.5, dur: 0.9, vol: 0.1 })
          say(T.flat)
        } else if (id === 'basketball') {
          less(id)
          drop(ball)
          ball = null
          await roll('basketball', true)
          say(T.soft)
          finish()
        } else if (id === '=basketball') await roll('basketball', true)
        else {
          less(id)
          await roll('bowling', false)
          rally++
          if (rally === 1) say(T.bowl1), (th.mood = 'calm')
          if (rally === 3) {
            say(T.bowl2)
            at(2600, () => (say(T.bask), more('basketball')))
          }
        }
      }
    },
    // 3 · something to eat
    () => {
      th.mood = 'low'
      shelf(['pig', 'raw', 'roast'])
      let had = false
      let busy = false
      passing = async (id) => {
        less(id)
        const spotX = id === 'pig' ? 760 : id === 'raw' ? 660 : 560
        const p = enter(id as 'pig' | 'raw' | 'roast', { x: 910 })
        if (busy && id !== 'roast') return void slide(p, { x: spotX }, 0.9)
        busy = true
        await slide(p, { x: id === 'roast' ? 600 : spotX }, 0.9)
        th.pose = null
        if (id === 'roast' && had) say(T.better)
        await near(p.x - 100)
        const mine = p
        if (id === 'roast') {
          th.mood = 'calm'
          th.pose = (t) => ({ hands: [null, null, { x: th.x + 24, y: 300 + Math.sin(t * 7) * 60 }, { x: mine.x - 30, y: FLOOR - 30 }, { x: th.x + 34, y: 330 - Math.sin(t * 7) * 60 }, { x: mine.x + 30, y: FLOOR - 34 }], look: { x: mine.x, y: FLOOR }, tail: Math.max(0, Math.sin(t * 5)) * -0.7 })
          say(T.roast)
          for (let i = 0; i < 5; i++) await wait(620), hush({ f: 1700, q: 2, dur: 0.05, vol: 0.08 })
          p.k = 'bone'
          await wait(500)
          th.pose = null
          p.k = 'plate'
          th.mood = 'happy'
          await wait(300)
          await slide(p, { x: 930 }, 1.1)
          drop(p)
          slot()
          shelf([...kept, 'plate'])
          shelfEl.querySelector<HTMLButtonElement>('[data-t="plate"]')!.disabled = true
          say(T.dish)
          finish()
        } else {
          had = true
          await strike()
          th.pose = (t) => ({ hands: holdAt(mine.x - 20, FLOOR - 40 + Math.sin(t * 5) * 14, 2), look: { x: mine.x, y: FLOOR } })
          await wait(1900)
          if (busy && th.pose) th.pose = () => ({ hands: [null, null, null, null, null, null], look: { x: 960, y: 500 } })
          say(T.alone)
          busy = false
        }
      }
    },
    // 4 · letters
    () => {
      th.mood = 'calm'
      const w = WORD.chicken[L]
      shelf(['card', 'blocks', 'pic'])
      let card: Prop | null = null
      let blocks = false
      let pic = false
      let busy = false
      const think = async () => {
        if (busy) return
        if (pic && blocks) {
          busy = true
          await wait(1100)
          await spell(w, true)
          note({ f: 1320, dur: 0.7, vol: 0.05 })
          sfx('torradeira', { vol: 0.4 })
          await wait(900)
          say(T.spell)
          const p = enter('roast', { x: 910 })
          // on a phone the hatch covers the right of the cloth, so the plate goes further in
          const cx = narrow() ? 676 : 790
          await slide(p, { x: cx }, 0.8)
          await near(cx - 100)
          th.mood = 'happy'
          th.pose = (t) => ({ hands: [null, null, null, { x: cx - 30, y: FLOOR - 36 }, { x: th.x + 26, y: 310 + Math.sin(t * 7) * 50 }, { x: cx + 22, y: FLOOR - 36 }], look: { x: cx, y: FLOOR } })
          finish()
        } else if (card && blocks) {
          busy = true
          await wait(1000)
          th.pose = () => ({ hands: holdAt(card!.x + 60, 250, 2), look: { x: card!.x, y: 200 } })
          await near(card.x + 170, 2500)
          for (let i = 0; i < 2; i++) await strike(), thud(0.16), await wait(420)
          th.pose = null
          say(T.rage)
          busy = false
          void think2()
        }
      }
      const think2 = async () => pic && blocks && think()
      passing = async (id) => {
        less(id)
        if (id === 'blocks') {
          blocks = true
          const s = narrow() ? 1.28 : 1
          ;[...w].forEach((c, i) => enter('block', { t: c, tag: 'b', s, x: 900, y: FLOOR - 60, vx: -(230 + ((i * 53) % 7) * 62), vy: -150 - (i % 3) * 90, vr: 3 - (i % 4) * 2 }))
          for (let i = 0; i < 6; i++) hush({ f: 1200, q: 2, dur: 0.03, vol: 0.09, at: 0.2 + i * 0.09 })
          await wait(900)
          if (!busy && !(card && blocks) && !pic) say(T.scat)
          th.goal = 480
        } else {
          pic ||= id === 'pic'
          drop(card)
          card = enter(id === 'pic' ? 'pic' : 'card', { t: w, x: 300, y: 250, a: 0 })
          void slide(card, { a: 1 }, 0.6)
          if (!blocks) say(T.nopic)
        }
        void think()
      }
    },
    // 5 · it asks
    () => {
      th.mood = 'calm'
      const Q: [Text, string][] = [[WORD.salt, 'shaker'], [WORD.hush, 'mute'], [WORD.cat, 'cat'], [WORD.alone, 'lamp'], [WORD.me, 'hand']]
      let n = 0
      let ready = false
      const radio = enter('radio', { x: narrow() ? 246 : 190 })
      song('tull')
      const ask = async () => {
        await wait(700)
        await spell(Q[n][0][L])
        ready = true
        if (n === 4) say(T.me), shelf(['hand']), win.classList.add('is-touch')
      }
      shelf(['cat', 'shaker', 'crayons', 'basketball', 'mute', 'lamp'])
      void ask()
      passing = async (id) => {
        if (!ready) return
        if (id !== Q[n][1]) {
          help.miss()
          if (['mute', 'lamp'].includes(id)) return
          const k = ({ shaker: 'shaker', cat: 'cat', crayons: 'crayon', basketball: 'basketball' } as const)[id as 'cat']
          if (!k) return
          const p = enter(k, { x: 905 })
          await slide(p, { x: 800 }, 0.5)
          await near(700, 1600)
          await slide(p, { x: 930 }, 0.7)
          drop(p)
          slot()
          return say(T.wrong)
        }
        ready = false
        help.ok()
        n++
        if (id === 'shaker') {
          less(id)
          const p = enter('shaker', { x: 900, y: 420 })
          await slide(p, { x: 700 }, 0.8)
          let shakeIt = true
          th.goal = 600
          th.pose = () => ({ hands: holdAt(p.x, p.y - 14, 1), look: { x: p.x, y: 520 } })
          for (let i = 0; i < 6 && shakeIt; i++) (p.r = i % 2 ? 2.6 : 3.5), hush({ f: 5200, q: 2, dur: 0.05, vol: 0.05 }), await wait(170)
          shakeIt = false
          drop(p)
          th.pose = null
          say(T.salted)
        } else if (id === 'mute') {
          less(id)
          stopSong()
          radio.a = 0.55
          th.mood = 'happy'
          say(T.hushy)
        } else if (id === 'cat') {
          less(id)
          const c = enter('cat', { x: 900, vx: 0 })
          th.goal = 360
          th.pose = () => ({ hands: [null, null, null, null, null, null], look: { x: c.x, y: FLOOR }, tail: -1.1 })
          say(T.catin)
          c.vx = -120
          while (c.x > th.x + 130 && c.vx) (c.vx = -120), await wait(80)
          c.vx = 0
          await wait(900)
          th.pose = (t) => ({ hands: [null, null, null, { x: c.x - 4 + Math.sin(t * 1.7) * 24, y: FLOOR - 46 }, null, null], look: { x: c.x, y: FLOOR }, lean: 0.5, tail: -1.1 })
          purrFor(3.4, 0.5)
          cap(x('purring', 'ronronar'))
          await wait(2600)
          c.tag = 'cat'
        } else if (id === 'lamp') {
          shelf([])
          lampTo(0.04, 0.6)
          sfx('botao', { vol: 0.4 })
          say(T.alone1)
          await wait(6500)
          lampTo(1, 0.4)
          hush({ f: 1600, q: 2, dur: 0.05, vol: 0.12 })
          th.pose = null
          say(T.alone2)
        } else return touch(620, 260)
        await wait(1500)
        void ask()
      }
      touch = async (px, py) => {
        if (n < 4 || done) return
        n = 5
        win.classList.remove('is-touch')
        shelf([])
        const m = enter('yourhand', { x: px, y: py + 60, s: 1.15, on: true, a: 0 })
        void slide(m, { a: 1 }, 0.4)
        await wait(700)
        th.mood = 'happy'
        th.goal = px > 500 ? px - 130 : px + 130
        await wait(900)
        th.pose = () => {
          const l = th.x < px
          const h: Pose['hands'] = [null, null, null, null, null, null]
          ;[[-34, -50], [-40, -4], [-22, 40]].forEach(([a, b], i) => (h[l ? 3 + i : i] = { x: px + (l ? a : -a), y: py + b }))
          return { hands: h, look: { x: px, y: py }, lean: l ? 0.35 : -0.35 }
        }
        note({ f: 262, type: 'triangle', dur: 2.4, vol: 0.05, attack: 0.3 })
        note({ f: 392, type: 'triangle', dur: 2.2, vol: 0.035, attack: 0.4, at: 0.5 })
        note({ f: 523, type: 'triangle', dur: 2.2, vol: 0.03, attack: 0.4, at: 1 })
        await wait(2400)
        say(T.hands)
        finish()
      }
    },
    // 6 · it cooks
    () => {
      th.mood = 'calm'
      enter('counter', { x: 540, y: FLOOR, on: true })
      const pot = enter('pot', { x: 450, y: FLOOR - 96, on: true })
      const pan = enter('pan', { x: 610, y: FLOOR - 96, on: true })
      th.goal = 530
      let heat = true
      let salt = true
      let got: string[] = []
      let food = ''
      let served = 0
      const stock = () => shelf(['chicken', 'beef', 'rice', 'egg', 'cheese', 'chocolate', 'garlic', ...(nutsOut() ? [] : ['peanuts'])])
      const idle = () => (th.pose = (t) => ({ hands: [null, { x: 450, y: FLOOR - 160 + Math.sin(t * 2) * 5 }, null, { x: 690, y: FLOOR - 104 }, null, null], look: { x: 950, y: 500 } }))
      const cook = async () => {
        shelf([])
        say(T.cook)
        th.pose = (t) => ({ hands: [{ x: 380 + Math.sin(t * 5) * 16, y: FLOOR - 120 }, { x: 450 + Math.cos(t * 4) * 18, y: FLOOR - 172 }, { x: 500, y: FLOOR - 118 + Math.sin(t * 9) * 12 }, { x: 560, y: FLOOR - 128 }, { x: 610 + Math.sin(t * 7) * 14, y: FLOOR - 200 + Math.cos(t * 7) * 24 }, { x: 698, y: FLOOR - 104 + Math.sin(t * 6) * 8 }], look: { x: 530 + Math.sin(t * 1.3) * 130, y: FLOOR - 90 }, lean: Math.sin(t * 1.3) * 0.2 })
        for (let i = 0; i < 7; i++) {
          if (i % 2) void strike()
          hush({ f: 4200, q: 0.5, dur: 0.5, vol: 0.03 })
          pan.y = FLOOR - 96 - (i % 2 ? 10 : 0)
          pot.a = 1
          await wait(560)
        }
        pan.y = FLOOR - 96
        const key = [...got].sort().join('+')
        food = (DISH[key] ?? OWN)[L]
        const p = enter('food', { x: 610, y: FLOOR - 100, on: true })
        idle()
        await slide(p, { x: 780, y: FLOOR - 60 }, 0.5)
        await slide(p, { x: 930, y: FLOOR }, 0.6)
        drop(p)
        slot()
        served++
        say(heat ? T.burnt : salt ? T.bland : T.good, food)
        shelfEl.className = 'sh-shelf is-words'
        shelfEl.innerHTML = `<div class="sh-dish${heat ? ' is-burnt' : ''}" role="img" aria-label="${esc(food)}"><svg viewBox="-80 -70 160 84"><ellipse rx="76" ry="13" fill="#fffaf0"/><ellipse cy="-3" rx="52" ry="8" fill="#e6dcc8"/><path class="d1" d="M-48-6q4-38 48-38t48 38q-48 12-96 0z"/><path class="d2" d="M-30-16q8-18 30-18 18 0 26 10-28-2-56 8z"/>${heat ? '' : '<path d="M-6-46q8-14 20-10-2 14-20 10z" fill="#4f8a3c"/>'}<g stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"><path d="M-14-50q-6-7 0-13M22-52q-6-7 0-13"/></g></svg></div>${(['c1', 'c2', 'c3'] as const).map((k) => `<button type="button" class="sh-say" data-w="${k}" aria-label="${T.answer[L]}${T[k][L]}">${T[k][L].split(' ').map((q) => `<span>${[...q].map((c) => `<i>${c}</i>`).join('')}</span>`).join('')}</button>`).join('')}`
      }
      onWord = async (k) => {
        const flaw = heat ? 'c2' : salt ? 'c1' : 'c3'
        shelf([])
        got = []
        if (k === flaw && flaw !== 'c3') {
          if (heat) heat = false
          else salt = false
          say(T.fair)
        } else if (flaw === 'c3') {
          th.mood = 'happy'
          juggle()
          say(T.chef)
          note({ f: 523, dur: 0.3, vol: 0.05, type: 'triangle' })
          note({ f: 784, dur: 0.5, vol: 0.05, type: 'triangle', at: 0.16 })
          record('scp-5031', served, 'dishes', 'low')
          return finish()
        } else say(k === 'c3' ? T.kind : T.confused)
        await wait(1700)
        stock()
      }
      const juggle = () => {
        const bs = Array.from({ length: 6 }, (_, i) => enter('softball', { x: 500, y: 300, s: 0.72, r: i }))
        const from = performance.now()
        const place = (i: number) => {
          const u = ((performance.now() - from) / 1000 / 1.5 + i / 6) % 1
          return { x: th.x - 130 + 260 * u, y: 300 - Math.sin(u * Math.PI) * 190 }
        }
        th.pose = (t) => {
          bs.forEach((b, i) => Object.assign(b, place(i)))
          return { hands: [-150, -122, -94, 94, 122, 150].map((d, i) => ({ x: th.x + d, y: 320 + Math.sin(t * 8 + i * 2) * 20 })), look: { x: th.x, y: 90 } }
        }
      }
      passing = async (id) => {
        less(id)
        if (id === 'peanuts') {
          const p = enter('peanut', { x: 900, y: FLOOR - 98, on: true })
          await slide(p, { x: 700 }, 0.6)
          th.pose = (t) => ({ hands: [-90, -70, -50, 50, 70, 90].map((d, i) => ({ x: th.x + d + Math.sin(t * 16 + i) * 9, y: 300 + i * 9 })), look: { x: 700, y: 200 }, lean: Math.sin(t * 7) * 0.3 })
          for (let i = 0; i < 3; i++) hush({ f: 1500, to: 500, q: 0.6, dur: 0.18, vol: 0.12, at: 0.4 + i * 0.6 })
          cap(x('three sneezes', 'três espirros'))
          drop(p)
          setNote('5031.nuts', true)
          await wait(1900)
          idle()
          return say(T.nuts)
        }
        got.push(id)
        const p = enter('peanut', { x: 900, y: FLOOR - 98, on: true, s: 1.1 })
        await slide(p, { x: got.length === 1 ? 450 : 610 }, 0.6)
        drop(p)
        hush({ f: 3600, q: 0.6, dur: 0.5, vol: 0.05 })
        if (got.length === 2) void cook()
      }
      idle()
      stock()
    },
    // 7 · the word
    () => {
      th.mood = 'happy'
      shelf([])
      lampTo(0.72, 0)
      const p = enter('shaker', { x: 806, y: 400, on: true })
      th.x = th.goal = 690
      th.pose = () => ({ hands: [null, null, null, { x: p.x, y: p.y - 14 }, null, null], look: { x: 960, y: 420 }, lean: 0.25 })
      passing = () => {}
      const word = $('.sh-voice')
      const speak = async () => {
        word.textContent = T.salt[L]
        word.classList.add('is-on')
        const l = await voice('5031.sal', { through: 'dry', pan: 0.3 })
        if (!l.on) note({ f: 124, to: 98, type: 'sawtooth', dur: 0.5, vol: 0.02, attack: 0.08 }), hush({ f: 5200, q: 1, dur: 0.14, vol: 0.04 }), note({ f: 186, to: 150, type: 'triangle', dur: 0.5, vol: 0.06, attack: 0.1, at: 0.08 })
        cap(x('a low, careful voice', 'uma voz grave e cuidadosa'), 0.3)
      }
      at(5200, async () => {
        p.r = 3
        await wait(500)
        p.r = 0
        await wait(1300)
        void speak()
        await wait(2600)
        say(T.saltP)
        shelf(['shaker'])
        passing = async () => {
          less('shaker')
          word.classList.remove('is-on')
          const q = enter('shaker', { x: 915, y: 430, on: true })
          await slide(q, { x: 858, y: 400 }, 0.8)
          th.pose = () => ({ hands: [null, null, null, { x: p.x, y: p.y - 14 }, { x: q.x, y: q.y - 14 }, null], look: { x: q.x, y: 400 }, lean: 0.1 })
          await wait(1200)
          void speak()
          await wait(1800)
          say(T.proud)
          finish()
        }
      })
    },
    // 8 · dinner
    () => {
      th.mood = 'happy'
      enter('table', { x: 520, on: true })
      enter('candle', { x: 520, y: FLOOR - 118, on: true })
      enter('chair', { x: 760 })
      th.x = th.goal = 700
      th.pose = (t) => ({ hands: [{ x: 620, y: FLOOR - 122 }, null, null, { x: 780, y: FLOOR - 130 + Math.sin(t * 2) * 6 }, null, null], look: { x: 300 + Math.sin(t * 0.6) * 60, y: 380 } })
      shelf(['form', 'chair'])
      passing = (id) => (id === 'chair' ? table() : form())
    },
  ]
  let touch: (px: number, py: number) => void = () => {}

  // ------------------------------------------------ the two ends of the last day
  const form = () => {
    const w = $('.sh-sheet')
    w.hidden = false
    w.className = 'sh-sheet is-form'
    w.innerHTML = `<h2>${T.formT[L]}</h2><p class="sh-box"><label><input type="checkbox"> <span>${T.formQ[L]}: 0%</span></label></p><button type="button" data-a="sign">${T.formS[L]}</button>`
    shelf([])
    focusEnd(w.querySelector('h2')!)
    sfx('papel', { vol: 0.4 })
  }
  const signed = async () => {
    const w = $('.sh-sheet')
    enter('bowl', { x: 620, y: FLOOR - 118, on: true })
    enter('bowl', { x: 400, y: FLOOR - 118, on: true })
    th.pose = () => ({ hands: [{ x: 600, y: FLOOR - 128 }, null, null, null, null, null], look: { x: 380, y: 400 }, lean: -0.15 })
    w.className = 'sh-sheet is-form is-done'
    w.innerHTML = `<h2>${T.formH[L]}</h2><p>${T.formP[L]}</p><div class="sh-re"><button type="button" data-a="goin">${T.goin[L]}</button><button type="button" class="is-q" data-a="again">${T.again[L]}</button></div>`
    setNote('5031.end', 'form')
    lampTo(0.7, 3)
    focusEnd(w.querySelector('h2')!)
  }
  const table = () => {
    $('.sh-sheet').hidden = true
    root.classList.add('is-table')
    lampTo(1, 0.5)
    th.props = []
    enter('chair', { x: 300 })
    enter('chair', { x: 730 })
    enter('you', { x: 300, y: FLOOR - 40 })
    enter('table', { x: 515, on: true })
    enter('candle', { x: 515, y: FLOOR - 118, on: true })
    const my = enter('bowl', { x: 390, y: FLOOR - 118, on: true, s: 0.8 })
    const its = enter('bowl', { x: 640, y: FLOOR - 118, on: true, s: 0.8 })
    th.x = th.goal = 706
    th.mood = 'happy'
    const sitting = (t: number): Pose => ({ hands: [{ x: 610, y: FLOOR - 128 }, { x: 650 + Math.sin(t * 1.4) * 8, y: FLOOR - 170 - Math.max(0, Math.sin(t * 1.4)) * 90 }, null, { x: 780, y: FLOOR - 126 }, null, null], look: { x: 320, y: 400 }, lean: -0.12 })
    th.pose = sitting
    let c = 0
    let bites = 0
    let salt: Prop | null = null
    const line = (t: Text) => {
      const p = $('.sh-line')
      p.textContent = t[L]
      if (!reduced) gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: 0.7 })
    }
    const show = (extra = '') => {
      const d = COURSE[Math.min(2, c)]
      const held = shelfEl.contains(document.activeElement)
      shelfEl.className = 'sh-shelf is-meal'
      shelfEl.innerHTML = `<div class="sh-meal is-b${bites}">${`<svg viewBox="-190 -82 380 150" role="img" aria-label="${esc(d.name[L])}">${d.art}</svg>`}<p>${esc(d.name[L])}</p></div><div class="sh-acts"><button type="button" class="is-main" data-c="${extra || 'eat'}">${extra === 'salt' ? T.take[L] : extra === 'listen' ? T.listen[L] : T.eat[L]}</button><button type="button" data-c="eyes">${T.eyes[L]}</button></div>`
      if (held) shelfEl.querySelector<HTMLElement>('.is-main')!.focus({ preventScroll: true })
      const kinds = ['bowl', 'food', 'cake'] as const
      my.k = its.k = kinds[Math.min(2, c)]
      my.s = its.s = c ? 0.95 : 0.8
    }
    onTable = async (k) => {
      if (k === 'eyes') return peek()
      if (k === 'eat') {
        bites++
        sfx('copo', { vol: 0.2 })
        note({ f: 1500, dur: 0.12, vol: 0.02 })
        shelfEl.querySelector('.sh-meal')!.className = `sh-meal is-b${Math.min(3, bites)}`
        if (bites === 1) line(COURSE[c].eat)
        if (bites === 1 && c === 1) {
          salt = enter('shaker', { x: 610, y: FLOOR - 118, on: true })
          th.pose = () => ({ hands: [{ x: salt!.x + 26, y: FLOOR - 136 }, null, null, { x: 780, y: FLOOR - 126 }, null, null], look: { x: 330, y: 400 }, lean: -0.3 })
          const v0 = $('.sh-voice')
          await slide(salt, { x: 470 }, 1.4)
          v0.textContent = T.salt[L]
          v0.classList.add('is-on', 'is-l')
          void voice('5031.sal', {})
          line(T.saltT)
          return show('salt')
        }
        if (bites >= 3) {
          c++
          bites = 0
          if (c === 3) return play()
          await wait(400)
          show()
          sfx('copo', { vol: 0.4 })
          line(COURSE[c].name)
          shelfEl.querySelector<HTMLElement>('.is-main')?.focus({ preventScroll: true })
        }
        return
      }
      if (k === 'salt') {
        $('.sh-voice').classList.remove('is-on', 'is-l')
        drop(salt)
        hush({ f: 5200, q: 2, dur: 0.06, vol: 0.06 })
        th.pose = sitting
        show()
        shelfEl.querySelector<HTMLElement>('.is-main')?.focus({ preventScroll: true })
      }
      if (k === 'listen') review()
    }
    const play = async () => {
      c = 2
      line(T.sonata)
      show('listen')
      shelfEl.querySelector('.sh-meal')!.className = 'sh-meal is-b3'
      th.props = th.props.filter((q) => q.k !== 'candle')
      const pi = enter('piano', { x: 1010, a: 1 })
      void slide(pi, { x: narrow() ? 800 : 850 }, 1.6)
      drop(its)
      th.goal = narrow() ? 690 : 720
      await wait(1500)
      th.pose = (t) => ({ hands: [0, 1, 2, 3, 4, 5].map((i) => ({ x: pi.x - 88 + i * 32 + Math.sin(t * 2.3 + i * 1.7) * 12, y: FLOOR - 126 - Math.max(0, Math.sin(t * (4 + (i % 3)) + i * 2)) * 24 })), look: { x: pi.x, y: 420 }, lean: 0.2 + Math.sin(t * 1.6) * 0.12, tail: Math.sin(t * 3.2) * 0.16 })
      sonata()
      cap(x('a piano played by six hands', 'um piano tocado a seis mãos'))
      setNote('5031.end', 'table')
      record('scp-5031', 1, 'table')
    }
    show()
    line(T.sit)
    at(3600, () => bites === 0 && c === 0 && line(COURSE[0].name))
    $('.sh-line').hidden = false
    focusEnd($('.sh-line'))
  }
  const review = () => {
    const w = $('.sh-sheet')
    root.classList.add('is-review')
    w.hidden = false
    w.className = 'sh-sheet is-file'
    w.innerHTML = `<h2>${T.fileH[L]}</h2><p class="sh-ask">${T.fileT[L]}</p><ol>${FILE.map(([a, b], i) => `<li><button type="button" data-s="${i}" aria-label="${T.strike[L]}${esc(a[L])}"><s>${esc(a[L])}</s></button><em hidden>${esc(b[L])}</em></li>`).join('')}</ol><div class="sh-fin" hidden></div>`
    focusEnd(w.querySelector('h2')!)
    sfx('papel', { vol: 0.4 })
  }
  const strikeLine = (b: HTMLElement) => {
    if (b.classList.contains('is-cut')) return
    b.classList.add('is-cut')
    b.setAttribute('aria-disabled', 'true')
    const em = b.nextElementSibling as HTMLElement
    em.hidden = false
    $('.sh-word').textContent = em.textContent
    if (!reduced) gsap.fromTo(em, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(-10% -10% -10% 0)', duration: 0.9, delay: 0.25, ease: 'none' })
    hush({ f: 3400, to: 2200, q: 1.4, dur: 0.24, vol: 0.12 })
    sfx('caneta', { vol: 0.4 })
    if (main.querySelectorAll('.sh-sheet [data-s]:not(.is-cut)').length) return
    at(1500, () => {
      const f = $('.sh-fin')
      f.hidden = false
      f.innerHTML = `<h3>${T.endH[L]}</h3><p>${T.endP[L]}</p><p class="sh-by">S. Huxtable</p><div class="sh-re"><button type="button" data-a="again">${T.again[L]}</button></div>`
      if (!reduced) gsap.from(f, { opacity: 0, y: 14, duration: 0.9 })
      focusEnd(f.querySelector('h3')!)
      f.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' })
    })
  }

  // ------------------------------------------------ turning pages
  const arrows = () => {
    $<HTMLButtonElement>('.sh-p').disabled = day <= 0
    $<HTMLButtonElement>('.sh-f').disabled = day >= far
  }
  const open = (n: number, first = false) => {
    run++
    gsap.killTweensOf(th)
    th.props.forEach((p) => gsap.killTweensOf(p))
    stopSong()
    day = n
    done = false
    th.props = []
    th.pose = null
    th.here = 1
    th.hit = 0
    th.x = th.goal = 470
    th.mood = 'calm'
    root.classList.remove('is-table', 'is-review')
    win.classList.remove('is-iron', 'is-touch', 'is-up')
    $('.sh-voice').classList.remove('is-on', 'is-l')
    $('.sh-sheet').hidden = true
    $('.sh-line').hidden = true
    $<HTMLButtonElement>('.sh-cord').hidden = true
    nextB.hidden = true
    stopWord()
    shelfEl.replaceChildren()
    onWord = onTable = () => {}
    const d = DAYS[n]
    root.style.setProperty('--sh-pg', d.bg)
    win.style.setProperty('--l1', d.light[0])
    win.style.setProperty('--l2', d.light[1])
    root.dataset.day = String(n)
    $('.sh-date').textContent = d.date[L]
    memo.replaceChildren()
    const p = document.createElement('p')
    p.textContent = d.memo[L]
    memo.append(p)
    memo.classList.remove('is-many')
    if (!reduced && !first) gsap.fromTo('.sh-memo', { rotate: 3, y: 26, opacity: 0 }, { rotate: 0, y: 0, opacity: 1, duration: 0.6, ease: 'power2.out' })
    if (!first) sfx('papel-grande', { vol: 0.4 }), hush({ f: 2200, to: 900, q: 0.5, dur: 0.25, vol: 0.08 })
    lampTo(1, 0)
    $('.sh-pins').innerHTML = n >= 6 ? DRAWN.join('') : ''
    D[n]()
    arrows()
  }
  main.addEventListener('click', (e) => {
    const el = e.target as HTMLElement
    const a = el.closest<HTMLElement>('[data-a]')?.dataset.a
    const s = el.closest<HTMLElement>('[data-s]')
    if (s) strikeLine(s)
    if (a === 'next' || a === 'f') open(Math.min(8, day + 1)), $('.sh-date').focus({ preventScroll: true })
    if (a === 'p') open(Math.max(0, day - 1)), $('.sh-date').focus({ preventScroll: true })
    if (a === 'lift') peek()
    if (a === 'sign') void signed()
    if (a === 'goin') table()
    if (a === 'again') open(0), scrollTo(0, 0), focusEnd($('.sh-date'))
    if (a === 'cord') {
      const c = $<HTMLButtonElement>('.sh-cord')
      sfx('botao', { vol: 0.5 })
      hush({ f: 1600, q: 2, dur: 0.05, vol: 0.14 })
      if (!reduced) gsap.fromTo(c, { y: 26 }, { y: 0, duration: 0.6, ease: 'elastic.out(1,0.4)' })
      if (win.classList.contains('is-iron')) {
        win.classList.remove('is-iron')
        lampTo(1, 1.4)
        at(1700, () => (say(T.lit), finish()))
        at(900, () => {
          if (c === document.activeElement) $('.sh-date').focus({ preventScroll: true })
          c.hidden = true
        })
      }
    }
  })
  // a line can also be crossed with the pen held down
  main.addEventListener('pointermove', (e) => {
    if (e.buttons !== 1 || !root.classList.contains('is-review')) return
    const b = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>('[data-s]')
    if (b) strikeLine(b)
  })
  win.addEventListener('pointerdown', (e) => {
    if (!win.classList.contains('is-touch') || (e.target as HTMLElement).closest('button')) return
    const r = cv.getBoundingClientRect()
    touch(Math.max(330, Math.min(700, ((e.clientX - r.left) / r.width) * 1000)), Math.max(190, Math.min(400, ((e.clientY - r.top) / r.height) * 600)))
  })

  // ------------------------------------------------ the pen that writes down the screams
  const paper = $<HTMLCanvasElement>('.sh-pen canvas')
  const pg = paper.getContext('2d')!
  const ink: number[] = []
  let penT = 0
  const pen = (now: number) => {
    if (now - penT < 0.05 || !paper.offsetParent) return
    penT = now
    const k = win.classList.contains('is-iron') ? 1 : th.cry
    const loud = k > 0.5 ? 0.55 + 0.45 * Math.abs(Math.sin(now * 0.9)) : 1
    ink.push((Math.random() * 2 - 1) * (k * loud * 88 + 1.5))
    if (ink.length > 210) ink.shift()
    pg.clearRect(0, 0, 880, 208)
    pg.strokeStyle = '#d5422f'
    pg.lineWidth = 3.4
    pg.lineJoin = 'round'
    pg.beginPath()
    ink.forEach((v, i) => pg.lineTo(840 - (ink.length - 1 - i) * 4, 104 + v))
    pg.stroke()
  }

  // ------------------------------------------------ the frame
  const draw = () => th.draw(performance.now() / 1000)
  let raf = 0
  let prev = performance.now()
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(0.05, (now - prev) / 1000)
    prev = now
    if (scrollY > innerHeight) return
    th.step(dt, now / 1000)
    th.draw(now / 1000)
    pen(now / 1000)
  }
  let calmT = 0
  if (reduced) {
    // calm: the shadow changes place like slides, without anything moving on its own
    th.still = true
    const slideOn = () => {
      const now = performance.now() / 1000
      for (let i = 0; i < 40; i++) th.step(1 / 30, now)
      draw()
      for (let i = 0; i < 8; i++) pen(now + i)
      penT = 0
    }
    calmT = window.setInterval(slideOn, 420)
  } else raf = requestAnimationFrame(loop)

  const help = stuck(() => {
    if (day === 8) return
    const t = done ? T.stuckN : day === 0 ? T.stuckC : shelfEl.classList.contains('is-dial') ? T.stuckR : T.stuckS
    // said before: that line comes down again instead of piling up
    memo.querySelectorAll('p').forEach((p) => p.textContent === t[L] && p.remove())
    say(t)
  }, { after: 20, times: 6, when: () => scrollY < innerHeight * 0.6 && !root.classList.contains('is-table') && !(day === 7 && !kept.length) })

  void ctx.entered.then(() => {
    stopAir = bed((c, out, noise) => {
      const n = noise()
      const f = c.createBiquadFilter()
      const g = c.createGain()
      f.type = 'lowpass'
      f.frequency.value = 150
      g.gain.value = 0.045
      n.connect(f).connect(g).connect(out)
      n.start()
      return { nodes: [n] }
    })
  })
  open(far, true)
  ctx.onEnd(() => {
    run++
    cancelAnimationFrame(raf)
    clearInterval(wailing)
    clearInterval(calmT)
    help.stop()
    stopSong()
    stopAir()
    gsap.killTweensOf(th)
    th.props.forEach((p) => gsap.killTweensOf(p))
    root.querySelectorAll('.sh-fly').forEach((f) => f.remove())
    removeEventListener('pointermove', move)
    removeEventListener('pointerup', up)
    removeEventListener('pointercancel', up)
    root.classList.remove('is-table', 'is-review')
    root.style.removeProperty('--sh-pg')
  })
}

const BL = ['#d5422f', '#2f8f83', '#e8a63a', '#24508a']
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '5031',
    body: (L) => `<section class="sh" aria-labelledby="sh-h">
      <div class="sh-head"><h1 id="sh-h"><span class="sr-only">SCP-5031</span><span class="sh-blocks" aria-hidden="true">${[...'SCP-5031'].map((c, i) => `<b style="--c:${BL[i % 4]};--r:${[-3, 2, -1, 0, 3, -2, 2, -3][i]}deg">${c}</b>`).join('')}</span><small>${T.h1[L]}</small></h1></div>
      <div class="sh-win is-iron" role="group" aria-label="${T.cloth[L]}">
        <div class="sh-bare" aria-hidden="true"></div><div class="sh-light" aria-hidden="true"></div><canvas class="sh-cv" aria-hidden="true"></canvas>
        <p class="sh-voice" aria-live="polite"></p><div class="sh-iron" aria-hidden="true"><svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice"><g fill="none" stroke="#1a2a32" stroke-width="6"><path d="M0 200h1000M0 400h1000M333 0v600M667 0v600"/></g><g fill="#5f7a86">${Array.from({ length: 60 }, (_, i) => `<circle cx="${(i % 12) * 88 + 16}" cy="${[22, 178, 222, 378, 422][Math.floor(i / 12)]}" r="7"/>`).join('')}</g></svg></div>
        <i class="sh-frame" aria-hidden="true"></i><button type="button" class="sh-lift" data-a="lift">${T.lift[L]}</button>
        <button type="button" class="sh-cord" data-a="cord" aria-label="${T.cord[L]}"><i></i><span>${T.cord[L]}</span></button>
        <div class="sh-hatch" aria-hidden="true"><i></i></div>
      </div>
      <p class="sh-word sr-only" role="status"></p>
      <p class="sh-line" role="status" hidden></p>
      <div class="sh-side"><article class="sh-memo"><header><button type="button" class="sh-p" data-a="p" aria-label="${T.prev[L]}">‹</button><h2 class="sh-date" id="sh-d" tabindex="-1"></h2><button type="button" class="sh-f" data-a="f" aria-label="${T.after[L]}">›</button></header><div class="sh-notes" role="log" tabindex="0" aria-labelledby="sh-d"></div><p class="sh-by">S. Huxtable</p><button type="button" class="sh-next" data-a="next" hidden>${T.next[L]}</button></article><div class="sh-pen" aria-hidden="true"><canvas width="880" height="208"></canvas></div><div class="sh-pins" aria-hidden="true"></div></div>
      <div class="sh-shelf" role="group" tabindex="-1" aria-label="${T.shelf[L]}"></div>
      <div class="sh-sheet" hidden></div>
    </section>`,
    mount,
    file: {
      about: [
        x('Something that stops existing while anybody looks straight at it, or films it. Its shadow stays, and that is how we know the shape: a small head with no neck, elbows that split into three forearms each, a body almost two metres long and a blade shaped like a crescent instead of legs. It floats half a metre above the floor.', 'Uma coisa que deixa de existir enquanto alguém olha direto para ela, ou filma. A sombra continua lá, e é por ela que se conhece a forma: cabeça pequena e sem pescoço, cotovelos que se dividem em três antebraços cada um, um tronco de quase dois metros e uma lâmina em meia-lua no lugar das pernas. Flutua a meio metro do chão.'),
        x('For ten years it was a mindless killer in a sealed box. Then a new researcher tried music, balls, food and letters. It learned words, drawing, piano and, above all, cooking. In June 2019 it said its first word, “salt”. In November it served a three-course Thanksgiving dinner and played its own sonata.', 'Por dez anos foi um assassino irracional dentro de uma caixa lacrada. Então um pesquisador novo experimentou música, bolas, comida e letras. Ele aprendeu palavras, desenho, piano e, mais que tudo, a cozinhar. Em junho de 2019 disse a primeira palavra, “sal”. Em novembro serviu um jantar de Ação de Graças com três pratos e tocou uma sonata que ele mesmo compôs.'),
      ],
      contain: [
        x('The old rule: an airtight iron cell at Bio-Site 59, checked every two weeks, and nothing else. The article ends with new documentation waiting for approval.', 'A regra antiga: uma cela de ferro vedada no Bio-Sítio 59, revisada a cada duas semanas, e mais nada. O artigo termina com a documentação nova à espera de aprovação.'),
        x('Severe allergy to peanuts.', 'Alergia grave a amendoim.'),
      ],
    },
    ours: x('The wording of the letters, the visitor at the hatch, the hand on the cloth, the second chair and what is written over the file are SCPVerse creations. The article has the lamps arrive a month later than here, and it keeps the darker tests that this page only hints at.', 'O texto das cartas, a visita na portinhola, a mão no pano, a segunda cadeira e o que se escreve por cima da ficha são criação do SCPVerse. No artigo as lâmpadas chegam um mês depois, e estão lá os testes mais pesados, que esta página só sugere.'),
  })
}
