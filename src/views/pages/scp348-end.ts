// The end of SCP-348: the table goes on, warm by now, and the woman with the survey opens her recipe notebook: the only
// recipe in it that she cannot make. The printed line "Recipe from" is left empty at the top, and the last thing she writes
// says why: nobody found out who writes in the bowl. The last gesture answers back. The bottom is white, the visitor writes
// on it, she has a cold coming on, and the soup that comes for her covers the words, because in the file the words go when
// the bowl fills again. Nothing written is kept. There is one bowl for the whole table: scp348.ts says where it is.
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import type { PageCtx } from '../../ui/scp-page'
import type { Lang } from '../../i18n'
import { pieces, say, type Two } from '../prova/pvfim-kit'
import { broth, flower, inside, words } from './scp348-paint'

const T = {
  h: ['Soup that makes itself', 'Sopa que se faz sozinha'] as Two,
  from: ['Recipe from:', 'Receita de:'] as Two,
  empty: ['(left blank)', '(em branco)'] as Two,
  tabs: [['Soups', 'Pasta', 'Sweets'], ['Sopas', 'Massas', 'Doces']],
  open: ['The survey sheet talks about school lunch. That is a cover story, the same one the children at school hear. I work for the Foundation, which keeps things that have no explanation, and I came to watch this bowl work. When a person with a small illness comes near, it fills with soup by itself. Here its number is SCP-348. It is the only recipe in my notebook that I cannot make.', 'A folha da pesquisa fala de merenda. É disfarce, o mesmo que as crianças ouvem na escola. Eu trabalho na Fundação, que guarda coisas sem explicação, e vim ver esta tigela funcionar. Quando uma pessoa com uma doença pequena chega perto, ela se enche de sopa sozinha. Aqui o número dela é SCP-348. É a única receita do meu caderno que eu não sei fazer.'] as Two,
  serves: ['Serves', 'Rende'] as Two,
  one: ['One full bowl.', 'Uma tigela cheia.'] as Two,
  need: ['Ingredients', 'Ingredientes'] as Two,
  list: [
    ['1 white ceramic bowl with light blue flowers, 20 centimetres across', '1 tigela de cerâmica branca com flores azul-claras, de 20 centímetros de largura'],
    ['1 cough, runny nose or scraped knee, with its owner', '1 tosse, nariz escorrendo ou joelho ralado, com o dono junto'],
    ['no pan, no stove', 'panela e fogão: não precisa'],
  ] as Two[],
  where: ['Where I got it', 'Onde consegui'] as Two,
  found: [
    ['There was a rumour about a child who got better far too quickly. The Foundation went to see. The child had found the bowl in the attic at home. Both parents worked full time, and on sick days the child had come to count on the soup.', 'Corria o boato de uma criança que sarava depressa demais. A Fundação foi ver. A criança tinha achado a tigela no sótão de casa. O pai e a mãe trabalhavam o dia inteiro, e nos dias de doença ela passou a contar com a sopa.'],
    ['Children who eat from it several times say that they are alone at the table and do not feel lonely.', 'Crianças que comem dela várias vezes contam que estão sozinhas à mesa e não se sentem sós.'],
  ] as Two[],
  how: ['Method', 'Modo de fazer'] as Two,
  steps: [
    ['Sit the person down near the bowl. The soup comes up on its own, and it is not always the same one.', 'Sente a pessoa perto da tigela. A sopa sobe sozinha, e nem sempre é a mesma.'],
    ['Let them eat. From 4 to 18 years old, they usually like it and go on to the end. Some say it is like their parents’ cooking.', 'Deixe comer. Quem tem de 4 a 18 anos costuma gostar e ir até o fim. Alguns dizem que parece a comida dos pais.'],
    ['Look at the bottom. Sometimes there is a short message, printed in the bowl like the rest of the pattern, in the language that person knows best.', 'Olhe o fundo. Às vezes tem um recado curto, impresso na louça como o resto do desenho, na língua que a pessoa conhece melhor.'],
    ['Read it soon. It goes away in a few hours, or when more soup comes.', 'Leia logo. O recado some em algumas horas, ou quando vem outra sopa.'],
  ] as Two[],
  says: ['What it says fits the story between that person and their father. A girl of 7, whose father had died, got words of affection. A boy of 6, who lives with his mother since the separation, got an apology. Not every child gets a message.', 'O que ele diz combina com a história entre aquela pessoa e o pai dela. Uma menina de 7 anos, que tinha perdido o pai, recebeu palavras de carinho. Um menino de 6, que mora com a mãe desde a separação, recebeu um pedido de desculpa. Nem toda criança recebe recado.'] as Two,
  old: ['For grown-ups', 'Para adultos'] as Two,
  grown: [
    ['It rarely works. After 18, people feel less like finishing. Most call it ordinary soup, and some say that something is missing. More than a hundred were tested and four got a message, worn and faded. The tests do not say why.', 'Quase nunca dá certo. Depois dos 18, a vontade de terminar diminui. A maioria diz que é uma sopa comum, e alguns, que falta alguma coisa. Mais de cem fizeram o teste, e quatro receberam recado, gasto e apagado. Os testes não dizem o motivo.'],
    ['A grandfather of 60, very ill, told us it was the best he had ever tasted. His pain seemed to let up. He died a week later, in peace.', 'Um avô de 60 anos, muito doente, contou que era a melhor que já tinha provado. A dor dele pareceu diminuir. Ele morreu uma semana depois, em paz.'],
  ] as Two[],
  why: ['Why there is no name at the top', 'Por que não pus o nome lá em cima'] as Two,
  doubt: [
    ['I do not know whose recipe this is. The messages may come from each person’s father. They may come from the bowl. After all those tests, the Foundation cannot tell.', 'Eu não sei de quem é a receita. Os recados podem vir do pai de cada um. Podem vir da tigela. Depois de tantos testes, a Fundação não sabe dizer.'],
    ['On the outside, in Chinese, it says “thinking of you”. It does not say who is.', 'Do lado de fora está gravado, em chinês, “pensando em você”. Não diz quem.'],
    ['It fills for whoever is unwell, with a father or without one.', 'Ela enche para quem estiver doente, com pai ou sem pai.'],
  ] as Two[],

  mine: ['My turn now', 'Agora é a minha vez'] as Two,
  back: ['The bottom is white now', 'Agora o fundo está branco'] as Two,
  ask: ['I washed the bowl. So far the messages have only come one way. If you would like to write something back, use your finger, there at the bottom. To anyone, or to the bowl. You can leave it blank too.', 'Lavei a tigela. Até hoje os recados só vieram de lá para cá. Se você quiser escrever alguma coisa de volta, use o dedo, ali no fundo. Para qualquer pessoa, ou para a tigela. Também pode deixar em branco.'] as Two,
  cold: ['Then push it over to me. I have a cold coming on, so it will fill.', 'Depois empurre para o meu lado. Estou ficando resfriada, então ela vai encher.'] as Two,
  push: ['Push the bowl', 'Empurrar a tigela'] as Two,
  wash: ['Wash the bowl', 'Lavar a tigela'] as Two,
  wipe: ['Wipe the bottom', 'Passar o pano no fundo'] as Two,
  type: ['Write with the keyboard', 'Escrever com o teclado'] as Two,
  few: ['A few words', 'Poucas palavras'] as Two,
  covered: ['The soup has covered what you wrote. When I finish, it will not be there any more. If it was read, I have no way of knowing.', 'A sopa cobriu o que você escreveu. Quando eu terminar, já não vai estar aí. Se foi lido, eu não tenho como saber.'] as Two,
  plain: ['It filled just the same. Thank you for the company.', 'Encheu do mesmo jeito. Obrigada pela companhia.'] as Two,
  clean: ['White again.', 'Branco outra vez.'] as Two,
  tap: ['Tap here to write', 'Toque aqui para escrever'] as Two,
  // the meal is still going on at the other end of the table
  yours: ['You still have the bowl', 'A tigela ainda está com você'] as Two,
  wait: ['It is at the other end of the table. When you finish, I will wash it and bring it over here.', 'Ela está na outra ponta da mesa. Quando você terminar, eu lavo e trago para cá.'] as Two,
  up: ['Back to the bowl', 'Voltar para a tigela'] as Two,
  bowl: ['The bowl seen from above, clean, with a white bottom', 'A tigela vista de cima, limpa, com o fundo branco'] as Two,
  full: ['The bowl seen from above, full of soup', 'A tigela vista de cima, cheia de sopa'] as Two,

  form: ['New lunch survey', 'Pesquisa da merenda nova'] as Two,
  keep: ['How to keep the bowl', 'Como guardar a tigela'] as Two,
  locker: ['In an ordinary locker, at Site-19. Whoever wants to run a test needs level 3 clearance or above, and has to hand in a list of who is going to eat.', 'Num armário comum, no Sítio-19. Quem quiser fazer um teste precisa ter acesso nível 3 ou mais e entregar a lista de quem vai comer.'] as Two,
  // the shared sentence for Safe speaks of being killed by the thing: too much for a bowl of soup
  safe: ['The Foundation knows how to keep it, and it stays kept. Safe measures that work, and here a locker is enough.', 'A Fundação sabe guardar, e ela fica guardada. Safe mede esse trabalho, e aqui basta um armário.'] as Two,
  ours: ['Her recipe notebook, her cold and writing back to the bowl are SCPVerse creations too: in the file, the bowl gets no answer. We left out of this part one heavier test; it is in the original article. What you write at the bottom is not stored or sent.', 'O caderno de receitas, o resfriado dela e escrever de volta para a tigela também são criação do SCPVerse: na ficha, a tigela não recebe resposta. Deixamos fora desta parte um teste mais pesado; ele está no artigo original. O que você escreve no fundo não é guardado nem enviado.'] as Two,
}

let band = ''
/** The strip printed along the top of each page: the flower of the bowl, over and over. */
const flowers = () => {
  if (band) return band
  const c = document.createElement('canvas')
  c.width = 208
  c.height = 104
  const g = c.getContext('2d')!
  g.fillStyle = '#8db7dc'
  g.fillRect(0, 49, 208, 5)
  g.fillStyle = '#fdf5df'
  g.beginPath()
  g.arc(104, 52, 50, 0, 7)
  g.fill()
  flower(g, 104, 52, 42, 0.3, 4)
  return (band = `url(${c.toDataURL()})`)
}

/** The far end of the table, for the page to say where the bowl is. */
export interface Far {
  el: HTMLElement
  /** The bowl is in the visitor's hands at the other end, or it is back here, washed. */
  away(on: boolean): void
  /** The visitor went back to the other end: she has finished her soup. Gives what is written at the bottom, if anything. */
  leave(): HTMLCanvasElement | null
  /** The pencil goes down: a finger on the bowl scrolls the page again. */
  drop(): void
  off(): void
}

/** The bowl from above. `drawn` and `typed` are what the visitor wrote, `k` how far the soup has come up. */
function table(el: HTMLElement, L: Lang, calm: boolean, back: () => void): Omit<Far, 'el'> {
  const $ = <E extends HTMLElement>(q: string) => el.querySelector<E>(q)!
  const N = 1000
  const cv = $<HTMLCanvasElement>('.cr-cv')
  const pad = $('.cr-pad')
  const go = $<HTMLButtonElement>('.cr-go')
  const wipe = $<HTMLButtonElement>('.cr-wipe')
  const type = $<HTMLButtonElement>('.cr-type')
  const field = $('.cr-few')
  const box = $<HTMLInputElement>('.cr-few input')
  const out = $('.cr-out')
  cv.width = cv.height = N
  const g = cv.getContext('2d')!
  const china = inside()
  const soup = broth('#dd8f35', '#f0b661', '#5c7c36', 34)
  const drawn = document.createElement('canvas')
  drawn.width = drawn.height = N
  const d = drawn.getContext('2d')!
  d.strokeStyle = d.fillStyle = '#3a74ad'
  d.lineCap = d.lineJoin = 'round'
  let typed: HTMLCanvasElement | null = null
  let marked = false
  let full = false
  let rising = false
  let gone = false
  let finger = false
  let pen = false
  let k = 0
  let raf = 0

  const disc = (r: number) => (g.beginPath(), g.arc(500, 500, r, 0, 7))
  const draw = () => {
    g.clearRect(0, 0, N, N)
    disc(490)
    g.fillStyle = '#f3eadb'
    g.fill()
    g.save()
    disc(474)
    g.clip()
    g.drawImage(china, 0, 0, N, N)
    // the wall goes up from a flat bottom; the sun comes in from the top left, so that side is in shade
    const wall = g.createRadialGradient(500, 500, 220, 500, 500, 474)
    wall.addColorStop(0, 'rgb(120 82 60 / 0)')
    wall.addColorStop(0.12, 'rgb(120 82 60 / 0.13)')
    wall.addColorStop(0.7, 'rgb(120 82 60 / 0.05)')
    wall.addColorStop(1, 'rgb(120 82 60 / 0.16)')
    g.fillStyle = wall
    g.fillRect(0, 0, N, N)
    const sun = g.createLinearGradient(170, 130, 840, 880)
    sun.addColorStop(0, 'rgb(96 58 52 / 0.42)')
    sun.addColorStop(0.42, 'rgb(150 96 60 / 0.04)')
    sun.addColorStop(1, 'rgb(255 226 160 / 0.32)')
    g.fillStyle = sun
    g.fillRect(0, 0, N, N)
    g.globalAlpha = Math.max(0, 1 - k * 1.5)
    if (typed) g.drawImage(typed, 230, 230, 540, 540)
    g.drawImage(drawn, 0, 0)
    g.globalAlpha = 1
    if (k > 0) {
      const r = 230 + 186 * Math.sqrt(k)
      g.globalAlpha = Math.min(1, k * 2.4)
      disc(r)
      g.save()
      g.clip()
      g.drawImage(soup, 500 - r, 500 - r, r * 2, r * 2)
      g.fillStyle = sun
      g.fillRect(0, 0, N, N)
      g.restore()
      g.lineWidth = 7
      g.strokeStyle = 'rgb(255 238 190 / 0.75)'
      g.stroke()
      g.globalAlpha = 1
    }
    g.restore()
    disc(481)
    g.lineWidth = 15
    g.strokeStyle = '#fffdf7'
    g.stroke()
    disc(490)
    g.lineWidth = 3
    g.strokeStyle = 'rgb(120 70 50 / 0.45)'
    g.stroke()
  }
  const head = $('#cr-b')
  const state = () => {
    head.textContent = say(gone ? T.yours : full && !rising ? T.mine : T.back, L)
    go.setAttribute('aria-disabled', String(rising))
    wipe.hidden = gone || full || !marked
    type.hidden = gone || full || !field.hidden
    field.classList.toggle('is-off', full)
    box.disabled = full || gone
    go.textContent = say(gone ? T.up : full && !rising ? T.wash : T.push, L)
    el.classList.toggle('is-full', full)
    el.classList.toggle('is-away', gone)
    el.classList.toggle('is-pen', pen)
    el.classList.toggle('is-marked', marked)
    cv.setAttribute('aria-label', say(full ? T.full : T.bowl, L))
  }
  const clear = () => {
    d.clearRect(0, 0, N, N)
    typed = null
    marked = false
    box.value = ''
  }
  const empty = () => {
    cancelAnimationFrame(raf)
    from = null
    full = rising = pen = false
    k = 0
    clear()
    out.textContent = ''
  }

  // 1:1, and only on the flat bottom. The mouse writes at once. A finger may only be passing by, on its way down the page:
  // it writes after a tap on the bottom, until the bowl leaves the screen. The style sheet says the same with touch-action.
  let from: [number, number] | null = null
  const where = (e: PointerEvent): [number, number] => {
    const r = cv.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * N - 500
    const y = ((e.clientY - r.top) / r.height) * N - 500
    const s = Math.min(1, 262 / (Math.hypot(x, y) || 1))
    return [500 + x * s, 500 + y * s]
  }
  pad.addEventListener('pointerdown', (e) => {
    if (full || e.button) return
    finger = e.pointerType !== 'mouse'
    if (finger) el.classList.add('is-finger')
    if (finger && !pen) return
    pad.setPointerCapture(e.pointerId)
    from = where(e)
    d.beginPath()
    d.arc(from[0], from[1], 10, 0, 7)
    d.fill()
    marked = true
    state()
    draw()
  })
  pad.addEventListener('pointermove', (e) => {
    if (!from) return
    for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const to = where(q)
      const far = Math.hypot(to[0] - from[0], to[1] - from[1])
      d.lineWidth = 22 - Math.min(8, far * 0.16)
      d.beginPath()
      d.moveTo(...from)
      d.lineTo(...to)
      d.stroke()
      from = to
    }
    draw()
  })
  const lift = () => void (from = null)
  pad.addEventListener('pointerup', lift)
  pad.addEventListener('pointercancel', lift)
  // no click comes from a finger that scrolled, nor from one that only stopped the page
  pad.addEventListener('click', () => {
    if (full || pen || !finger) return
    pen = true
    state()
  })
  pad.addEventListener('touchmove', (e) => pen && !full && e.preventDefault(), { passive: false })

  type.addEventListener('click', () => {
    field.hidden = false
    state()
    box.focus({ preventScroll: true })
  })
  box.addEventListener('input', () => {
    const lines = ['']
    for (const w of box.value.trim().split(/\s+/)) {
      if (lines.at(-1) && lines.at(-1)!.length + w.length > 11) lines.push(w)
      else lines[lines.length - 1] = `${lines.at(-1)} ${w}`.trim()
    }
    typed = box.value.trim() ? words(lines, false) : null
    marked = !!typed || marked
    state()
    draw()
  })
  wipe.addEventListener('click', () => {
    clear()
    out.textContent = say(T.clean, L)
    sfx('papel', { vol: 0.12 })
    state()
    draw()
    go.focus({ preventScroll: true })
  })
  go.addEventListener('click', () => {
    if (gone) return back()
    if (rising) return
    if (full) {
      empty()
      out.textContent = say(T.clean, L)
      hush({ f: 900, to: 1500, q: 1.2, dur: 0.7, vol: 0.03, attack: 0.1 })
      state()
      return draw()
    }
    from = null
    pen = false
    full = true
    rising = !calm
    // the soup covers the words first; only then does she speak
    const told = () => {
      rising = false
      out.textContent = say(marked ? T.covered : T.plain, L)
      state()
    }
    out.textContent = ''
    state()
    sfx('despeja', { vol: 0.14, rate: 0.8 })
    note({ f: 392, dur: 2.2, vol: 0.018, type: 'triangle', attack: 0.6 })
    if (calm) return (k = 1), told(), draw()
    const t0 = performance.now()
    const rise = (t: number) => {
      const p = Math.min(1, Math.max(0, (t - t0 - 250) / 3000))
      k = p * p * (3 - 2 * p)
      draw()
      if (p < 1) raf = requestAnimationFrame(rise)
      else told()
    }
    raf = requestAnimationFrame(rise)
  })
  state()
  draw()
  return {
    away(on) {
      if (on === gone) return
      gone = on
      empty()
      state()
      draw()
    },
    leave() {
      if (full) empty(), state(), draw()
      if (!marked) return null
      // as wide as the part of the bowl that the words are printed on, up there: 6.9 of its 10 centimetres
      const c = document.createElement('canvas')
      c.width = c.height = 676
      const q = c.getContext('2d')!
      if (typed) q.drawImage(typed, 68, 68, 540, 540)
      q.drawImage(drawn, -162, -162)
      return c
    },
    drop() {
      pen = false
      state()
    },
    off: () => cancelAnimationFrame(raf),
  }
}

export function farEnd({ root, L, reduced }: PageCtx, back: () => void): Far {
  const { old, bar, credit, ours, links } = pieces(root)
  const next = root.querySelector<HTMLElement>('.sp-next')!
  const p = (t: Two) => `<p>${say(t, L)}</p>`
  const f = (h: Two, body: string, cls = '') => `<div class="cr-f ${cls}"><h3>${say(h, L)}</h3>${body}</div>`
  const el = document.createElement('section')
  el.className = 'cr'
  el.setAttribute('aria-labelledby', 'cr-h')
  el.innerHTML = `
    <div class="cr-sun" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="cr-book">
      <div class="cr-tabs" aria-hidden="true">${T.tabs[L === 'en' ? 0 : 1].map((t) => `<span>${t}</span>`).join('')}</div>
      <div class="cr-pg is-l">
        <h2 id="cr-h">${say(T.h, L)}</h2>
        <p class="cr-from"><span>${say(T.from, L)}</span><i><span class="sr-only">${say(T.empty, L)}</span></i></p>
        <p class="cr-open">${say(T.open, L)}</p>
        ${f(T.serves, p(T.one), 'is-row')}
        ${f(T.need, `<ul>${T.list.map((t) => `<li>${say(t, L)}</li>`).join('')}</ul>`)}
        ${f(T.where, T.found.map(p).join(''))}
      </div>
      <div class="cr-wire" aria-hidden="true"></div>
      <div class="cr-pg is-r">
        ${f(T.how, `<ol>${T.steps.map((t) => `<li>${say(t, L)}</li>`).join('')}</ol>${p(T.says)}`)}
        ${f(T.old, T.grown.map(p).join(''))}
        <div class="cr-why"><h3>${say(T.why, L)}</h3>${T.doubt.map(p).join('')}</div>
      </div>
    </div>
    <div class="cr-back" role="group" aria-labelledby="cr-b">
      <div class="cr-bowl"><div class="cr-cloth" aria-hidden="true"></div><canvas class="cr-cv" role="img"></canvas><div class="cr-pad"><span aria-hidden="true">${say(T.tap, L)}</span></div><div class="cr-steam" aria-hidden="true"><i></i><i></i><i></i></div></div>
      <div class="cr-say">
        <h3 id="cr-b">${say(T.back, L)}</h3><div class="cr-ask">${p(T.ask)}${p(T.cold)}</div><p class="cr-wait">${say(T.wait, L)}</p>
        <div class="cr-few" hidden><label for="cr-few">${say(T.few, L)}</label><input id="cr-few" type="text" maxlength="32" autocomplete="off" spellcheck="false"></div>
        <div class="cr-do"><button type="button" class="cr-go"></button><button type="button" class="cr-type">${say(T.type, L)}</button><button type="button" class="cr-wipe" hidden>${say(T.wipe, L)}</button></div>
        <p class="cr-out" role="status"></p>
      </div>
    </div>
    <div class="cr-form"><p class="cr-no"><s>${say(T.form, L)}</s></p>
      <h3>${say(T.keep, L)}</h3>${p(T.locker)}
      <footer></footer>
    </div>`
  el.style.setProperty('--band', flowers())
  bar.querySelector('.acx-1t .acx-m')!.textContent = say(T.safe, L)
  const form = el.querySelector('.cr-form')!
  form.insertBefore(bar, form.lastElementChild)
  const mine = document.createElement('p')
  mine.textContent = say(T.ours, L)
  form.lastElementChild!.append(credit, ours, mine, ...links)
  old.replaceWith(el)
  // the same node, with its typing already bound to it: only the place changes
  el.append(next)
  return { el, ...table(el, L, reduced, back) }
}
