// Four questions thrown into the fire: the first thing on the page of /scp/4000, for whoever never heard of it. Every fact in the
// answers is told again further down, so who throws nothing loses nothing. The rule of the file holds here too: a question thrown
// again is answered in other words, with the same facts (the numbers over each are those of rotina/folhas/4000-fim.md).
// What stands between [ ] describes something from there, and is written nowhere else on the page, in the game or on the tape.
import { getLang, type Lang } from '../../i18n'
import { sfx } from '../../audio/samples'
import { getNote, setNote } from '../../store'
import { esc } from '../../ui/scp-page'
import { ball, front, hearth, siblings } from './end-fire'
import type { T2 } from './end-text'

const x = (en: string, pt: string): T2 => ({ en, 'pt-BR': pt })
const H = x('Burn a question, and I will answer.', 'Queime uma pergunta, e eu respondo.')
// 3
const P = x('Burn the same one again, and I will use other words. Here, repeating a description does harm.', 'Queime a mesma de novo, e eu uso outras palavras. Aqui, repetir uma descrição faz mal.')
export const ASKED: { q: T2; a: T2[] }[] = [
  // 2 outside your space, full of trees; 9 in by a lit fireplace, out by the mouth of a brick well that is falling to pieces
  { q: x('What is this place?', 'Que lugar é este?'), a: [
    x('[Trees and more trees], somewhere outside the space you live in. The way in is a lit fireplace, and you come out among them, climbing [a brick well that is coming apart].', '[Árvores e mais árvores], em algum lugar fora do espaço onde você vive. Entra-se por uma lareira acesa e sai-se no meio delas, subindo por [um poço de tijolos que está se desmanchando].'),
    x('Somewhere that is no part of your space, [with a trunk wherever you look]. A burning fireplace is the front door, and you arrive by the mouth of [a broken-down shaft of brick].', 'Um lugar que não faz parte do espaço de vocês, [com um tronco para onde quer que se olhe]. A porta da frente é uma lareira com fogo, e a chegada é pela boca de [um buraco de tijolo já bem estragado].'),
    x('[All that grows behind the embers]. There are trees all round, and none of it lies in your space. People enter by a fireplace, with the fire lit, and climb up into it from [a well whose bricks are giving way].', '[Tudo o que cresce atrás das brasas]. Há árvores por toda a volta, e nada disso fica no espaço de vocês. As pessoas entram por uma lareira, com o fogo aceso, e sobem até aqui por [um poço com os tijolos se soltando].'),
  ] },
  // 17 heads ache, people see what is not there; 20 plants sprout in the room; 2 and 3 it is only described, in new words each time
  { q: x('Why does it have no name?', 'Por que não tem nome?'), a: [
    x('Because names do damage here. Say one, and heads can ache, people can see what does not exist, and plants can sprout in the room. So your people only describe it, with new words every time.', 'Porque nome, aqui, faz estrago. Dizer um pode dar dor de cabeça, fazer ver o que não existe e fazer brotar planta dentro da sala. Por isso vocês só descrevem, com palavras novas a cada vez.'),
    x('A name can hurt people. It has brought on headaches and visions, and made green things grow indoors. Describing it is allowed, as long as no description is used twice.', 'Um nome pode machucar as pessoas. Já causou dor na cabeça e visões, e já fez nascer verde entre quatro paredes. Descrever pode, desde que nenhuma descrição se repita.'),
    x('It is safer this way. When names were used, heads throbbed, eyes saw things that were not real, and leaves came up inside rooms. That is why you will only hear it described, and differently each time.', 'É mais seguro assim. Quando usaram nomes, houve cabeça latejando, olhos vendo coisas que não eram reais e folhas crescendo dentro de casa. Por isso você só vai ouvir descrições, cada vez uma diferente.'),
  ] },
  // 15 they think, they are often quick to take offence, they often stand in the way, you must talk to go on; 14 they change shape unobserved, and say they cannot help it
  { q: x('Who lives there?', 'Quem mora aí?'), a: [
    x('[Clever neighbours, often easily hurt]. They change shape when they are not being looked at, and they say they cannot help it. One of them is often standing right in your way, and you have to talk to go on.', '[Vizinhos inteligentes, e muitos se ofendem fácil]. Mudam de forma quando não estão sendo olhados, e dizem que não conseguem evitar. Muitas vezes um deles fica bem na sua frente, e você precisa conversar para passar.'),
    x('[All sorts, with quick minds and, often, quick tempers]. Look away, and one of them may take a new form, which they say they never choose. They often block the way, and only a conversation gets you any further.', '[Gente de todo tipo, de cabeça rápida e, muitas vezes, pavio curto]. Desvie o olhar, e um deles pode ganhar outro corpo, o que eles dizem não escolher. É comum fecharem a passagem, e só conversando você segue.'),
    x('[Beings who think, and who are often touchy]. Their looks change behind your back, and they say they have no control over it. Again and again you will find one in front of you, and the way past is to speak with them.', '[Seres que pensam, e que muitas vezes se melindram]. A aparência deles muda pelas suas costas, e eles dizem não ter controle sobre isso. Volta e meia você dá de cara com um, e o jeito de ir adiante é falar com ele.'),
  ] },
  // 13 yes: walk all of it, to where you began; 10 one safe strip of dirt, and who left it was out of contact at once; 11 forwards only, turning back does the same
  { q: x('Can you come back?', 'Dá para voltar?'), a: [
    x('Yes. Follow [the only strip of bare dirt] forwards, all the way, and it brings you to where you came in. Step off it, or turn round, and your people lose contact with you at once.', 'Dá. Siga [a única faixa de terra batida] para a frente, até o fim, e ela leva você ao ponto por onde entrou. Se pisar fora dela, ou der meia-volta, o seu pessoal perde o contato com você na hora.'),
    x('You can, by going on and never back. [One thin line of trodden ground] is safe, and it finishes at the spot where you set out. Those who left it fell silent that very second, and so does anyone who tries to go back the way they came.', 'Dá, indo sempre em frente, nunca para trás. [Uma linha fina de chão pisado] é segura, e termina no ponto de partida. Quem saiu dela parou de responder no mesmo segundo, e com quem tenta voltar por onde veio acontece igual.'),
    x('Yes, the long way. Walk [the single safe piece of ground] until you have done it all, because its last step is also its first. Leave it, or turn back halfway, and from that moment you are out of reach.', 'Dá, pela volta inteira. Ande [pelo único pedaço de chão seguro] até completar tudo, porque o último passo dele é também o primeiro. Fora dele, ou dando meia-volta, você fica sem contato a partir daquele momento.'),
  ] },
]

const COUNT = 'fire.4000'
/** Which question and which of its answers is over the flames. In this entry of the history, as the way of telling is: the other language, the calm switch and a reload keep it. */
const shown = (): [number, number] | null => (history.state as { q4000?: [number, number] } | null)?.q4000 ?? null
/** How many times each was thrown, visits before this one too, so that no answer comes twice in a row. */
function next(q: number): number {
  const all = getNote<number[]>(COUNT, [0, 0, 0, 0]).slice(), v = (all[q] ?? 0) % ASKED[q].a.length
  all[q] = v + 1
  setNote(COUNT, all)
  history.replaceState({ ...history.state, q4000: [q, v] }, '')
  return v
}
const plain = (t: string) => t.replace(/[[\]]/g, '')
const words = (t: string) => plain(t).split(' ').map((w, i) => `<span style="--i:${i}">${esc(w)}</span>`).join(' ')
const said = (L: Lang, [q, v]: [number, number]) => `<b>${esc(ASKED[q].q[L])}</b><p>${words(ASKED[q].a[v][L])}</p>`

export function asking(L: Lang): string {
  const s = shown()
  return `<section class="tf-q" aria-labelledby="tf-0" data-s="${s ? 'still' : 'idle'}">
      <div class="tq-h"><h2 id="tf-0">${esc(H[L])}</h2><p>${esc(P[L])}</p></div>
      <div class="tq-floor"></div>
      <div class="tq-fire">${hearth()}<div class="tq-say" aria-hidden="true">${s ? said(L, s) : ''}</div>${front()}<p class="sr-only" role="status" aria-atomic="true"></p></div>
      ${siblings()}
      <div class="tq-papers">${ASKED.map(({ q }, i) => `<button type="button" class="tq-p" data-q="${i}"><span>${esc(q[L])}</span></button>`).join('')}</div>
    </section>`
}

export function burning(tf: HTMLElement, reduced: boolean): () => void {
  const sec = tf.querySelector<HTMLElement>('.tf-q')!, say = sec.querySelector<HTMLElement>('.tq-say')!, aloud = sec.querySelector<HTMLElement>('[role="status"]')!, fire = sec.querySelector<HTMLElement>('.tq-fire')!
  let timers: number[] = []
  const later = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms)) }
  const speak = (at: [number, number]) => {
    const L = getLang()
    say.classList.remove('is-out')
    say.innerHTML = said(L, at)
    aloud.textContent = `${ASKED[at[0]].q[L]} ${plain(ASKED[at[0]].a[at[1]][L])}`
    sec.dataset.s = reduced ? 'still' : 'talk'
  }
  /** Small burnt bits, let go by the fire where the paper fell. */
  const sparks = (X: number, Y: number) => {
    for (let i = 0; i < 14; i++) {
      const e = document.createElement('i')
      e.className = 'tq-bit'
      e.style.cssText = `left:${X}px;top:${Y}px;background:${['#ffdf9a', '#f2a23a', '#d9582b', '#1a0d08'][i % 4]}`
      sec.append(e)
      const side = (Math.random() - 0.5) * 260, up = 130 + Math.random() * 230, spin = Math.random() * 500
      e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${side * 0.7}px, ${-up * 0.7}px) rotate(${spin}deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${side}px, ${-up}px) rotate(${spin * 1.5}deg) scale(0.2)`, opacity: 0 }], { duration: 900 + Math.random() * 900, easing: 'cubic-bezier(0.15, 0.7, 0.4, 1)', fill: 'forwards' }).finished.then(() => e.remove(), () => {})
    }
  }
  const fly = (b: HTMLElement) => {
    const s = sec.getBoundingClientRect(), a = b.getBoundingClientRect(), f = fire.getBoundingClientRect(), hw = a.width / 2, hh = a.height / 2
    const X = f.left + f.width * 0.5 - (a.left + hw), Y = f.top + f.height * 0.79 - (a.top + hh), top = Math.min(Y - f.height * 0.2, -40)
    const el = document.createElement('div')
    el.className = 'tq-fly'
    el.setAttribute('aria-hidden', 'true')
    el.style.cssText = `left:${a.left - s.left}px;top:${a.top - s.top}px;width:${a.width}px;height:${a.height}px`
    el.innerHTML = `<div><div><span>${b.textContent}</span>${ball()}</div></div>`
    sec.append(el)
    const up = el.firstElementChild as HTMLElement, turn = up.firstElementChild as HTMLElement, sheet = turn.querySelector('span')!, crumpled = turn.querySelector('svg')!
    const T = 760, small = Math.min(1, 118 / a.width), way = X < 0 ? -1 : 1
    // the hand: it draws back, closes on the paper, and throws
    el.animate([{ transform: 'none' }, { transform: `translateX(${-way * 10}px)`, offset: 0.26 }, { transform: `translateX(${X}px)` }], { duration: T, fill: 'forwards' })
    up.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'translateY(14px)', offset: 0.26, easing: 'cubic-bezier(0.2, 0.7, 0.5, 1)' }, { transform: `translateY(${top}px)`, offset: 0.7, easing: 'cubic-bezier(0.5, 0, 0.9, 0.6)' }, { transform: `translateY(${Y}px)` }], { duration: T, fill: 'forwards' })
    turn.animate([{ transform: 'none' }, { transform: `rotate(${-way * 14}deg) scale(1)`, offset: 0.26 }, { transform: `rotate(${way * 250}deg) scale(0.8)` }], { duration: T, fill: 'forwards' })
    sheet.animate([{ transform: 'none', opacity: 1, clipPath: 'polygon(0 2%, 50% 0, 99% 1%, 100% 50%, 98% 100%, 50% 98%, 1% 99%, 0 50%)' }, { transform: `scale(${small * 0.95}, ${small * 1.2})`, opacity: 1, offset: 0.3, clipPath: 'polygon(12% 14%, 46% 0, 88% 10%, 100% 52%, 84% 92%, 52% 100%, 14% 86%, 0 44%)' }, { transform: `scale(${small * 0.8})`, opacity: 0, offset: 0.36, clipPath: 'polygon(12% 14%, 46% 0, 88% 10%, 100% 52%, 84% 92%, 52% 100%, 14% 86%, 0 44%)' }, { transform: `scale(${small * 0.8})`, opacity: 0, clipPath: 'polygon(12% 14%, 46% 0, 88% 10%, 100% 52%, 84% 92%, 52% 100%, 14% 86%, 0 44%)' }], { duration: T, fill: 'forwards' })
    crumpled.animate([{ opacity: 0, transform: 'scale(1.3)' }, { opacity: 0, transform: 'scale(1.3)', offset: 0.24 }, { opacity: 1, transform: 'scale(1.06)', offset: 0.33 }, { opacity: 1, transform: 'none' }], { duration: T, fill: 'forwards' })
    // the next sheet of the same pile
    b.classList.add('is-gone')
    later(T + 260, () => b.classList.remove('is-gone'))
    later(T, () => {
      sfx('papel', { vol: 0.35, rate: 0.8 })
      el.remove()
      // from here it is behind the logs, among the flames
      const lit = document.createElement('div')
      lit.className = 'tq-burn'
      lit.setAttribute('aria-hidden', 'true')
      lit.innerHTML = ball()
      fire.insertBefore(lit, say)
      requestAnimationFrame(() => lit.classList.add('is-lit'))
      sec.dataset.s = 'flare'
      sparks(a.left - s.left + hw + X, a.top - s.top + hh + Y)
      const r = way * 250
      lit.animate([{ transform: `rotate(${r}deg) scale(0.8)` }, { transform: `translateY(4px) rotate(${r + 16}deg) scale(0.72)`, offset: 0.45, easing: 'ease-in' }, { transform: `translateY(18px) rotate(${r + 60}deg) scale(0)` }], { duration: 760, fill: 'forwards' }).finished.then(() => lit.remove(), () => {})
    })
    return T
  }
  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('.tq-p')
    if (!b || b.classList.contains('is-gone')) return
    // on a small screen the answer must not come where it is not seen
    const top = say.getBoundingClientRect().top - 16
    if (top < 0) scrollBy({ top, behavior: reduced ? 'instant' : 'smooth' })
    const at: [number, number] = [Number(b.dataset.q), next(Number(b.dataset.q))]
    timers.forEach(clearTimeout)
    timers = []
    sec.querySelectorAll('.tq-p.is-gone').forEach((p) => p.classList.remove('is-gone'))
    sec.querySelectorAll('.tq-fly, .tq-burn, .tq-bit').forEach((p) => p.remove())
    if (reduced) return speak(at)
    say.classList.add('is-out')
    sfx('papel', { vol: 0.5 })
    later(fly(b) + 520, () => speak(at))
  }
  sec.addEventListener('click', onClick)
  return () => { timers.forEach(clearTimeout); sec.removeEventListener('click', onClick) }
}
