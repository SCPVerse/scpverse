// SCP-348: a white bowl on a table, and a survey sheet that pretends to be about school food. Mark where it hurts and the
// bowl fills. Eat it slowly, answer what you want to, and see whether anything is written at the bottom.
import './scp348.css'
import { gsap } from 'gsap'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { hush, note } from '../../audio/sound'
import { loop, sfx, voice, type Layer } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { flatBowl, makeBowl, type Bowl } from './scp348-bowl'
import { AGES, DADS, HERE, noteOf, SAY, SPOTS, T, TASTES, x, type Age, type Dad, type Say, type Spot } from './scp348-lines'

const SIPS = 9
/** After how many spoonfuls each line of the sheet is read out. */
const ASK: Record<number, 'age' | 'taste' | 'dad'> = { 2: 'age', 5: 'taste', 8: 'dad' }
type State = 'hurt' | 'fill' | 'eat' | 'ask' | 'read' | 'side' | 'end' | 'stopped'

function mount(ctx: PageCtx) {
  const { root, main, L, reduced } = ctx
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.so')
  const cv = $<HTMLCanvasElement>('.so-cv')
  const sayEl = $('.so-say')
  const sheet = $('.so-sheet')
  const form = $('.so-form')
  const sipB = $<HTMLButtonElement>('.so-sip')
  let st: State = 'hurt'
  let run = 0
  let eaten = 0
  let last = 0
  let hurried = 0
  let ail: (typeof SPOTS)[number] | null = null
  // what was marked lives here and nowhere else
  const mine: { age: Age | null; taste: string | null; dad: Dad | null } = { age: null, taste: null, dad: null }
  const young = () => mine.age === 'young'
  const own = () => mine.dad === 'none'
  const words = () => noteOf(mine.dad ?? 'blank', mine.age ?? 'blank')

  /** A timeout of this meal only. */
  const at = (ms: number, fn: () => void) => {
    const r = run
    ctx.later(ms, () => r === run && fn())
  }
  let spoken = 0
  /** Says a line; resolves when it was heard or read. */
  const say = (k: Say): Promise<void> => {
    const t = SAY[k][L]
    const me = ++spoken
    sayEl.textContent = t
    if (!reduced) gsap.fromTo(sayEl, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' })
    return new Promise((ok) => {
      const r = run
      const go = () => r === run && ok()
      void voice(`348.${k}`).then((v) => {
        if (me !== spoken) v.stop()
        if (v.on) void v.done.then(go)
        else ctx.later(900 + t.length * 45, go)
      })
    })
  }
  const go = (s: State) => {
    st = s
    root.dataset.st = s
    sipB.hidden = s !== 'eat'
    bowl.mode(s === 'eat' ? 'eat' : s === 'read' || s === 'side' ? 'look' : 'wait')
    size()
  }

  // ------------------------------------------------ the sheet
  const ringSvg = `<svg class="so-ring" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M14 9C34 1 78 1 93 13C104 26 74 38 44 37C14 36-4 27 5 16C11 8 32 4 58 5"/></svg>`
  const opt = (id: string, t: Text) => `<button type="button" class="so-op" data-v="${id}"><span>${esc(t[L])}</span>${ringSvg}</button>`
  const line = (q: Text, v: string | null) => `<p class="so-done"><span>${esc(q[L])}</span><b>${esc(v ?? T.empty[L])}</b></p>`
  const nameIn = (list: [string, Text][], v: string | null) => list.find(([k]) => k === v)?.[1][L] ?? null
  const filled = () => `${ail ? line(T.hurts, ail.name[L]) : ''}${mine.age ? line(T.ageQ, nameIn(AGES, mine.age)) : ''}${mine.taste ? line(T.tasteQ, nameIn(TASTES, mine.taste)) : ''}`
  const paper = (html: string, cls = '') => {
    form.className = 'so-form'
    form.innerHTML = html
    sheet.className = `so-sheet ${cls}${html.includes('so-stop') ? ' has-stop' : ''}`
    if (!reduced && form.children.length) gsap.from([...form.children].slice(-2), { opacity: 0, duration: 0.45 })
    size()
  }
  const figure = () => {
    paper(`<p class="so-note">${T.note[L]}</p><h3>${T.hurts[L]}</h3>
      <div class="so-fig"><svg viewBox="0 0 200 270" aria-hidden="true"><g class="so-body"><path d="M100 6C70 6 54 27 54 53C54 80 73 98 100 98C127 98 146 80 146 53C146 27 130 6 100 6z"/><path d="M57 43C68 29 78 45 88 30C96 41 107 41 114 29C122 43 134 33 143 43"/><path d="M80 57v5M120 57v5M99 63q-6 9 3 10M88 83q12 6 24 0"/><path d="M90 98v13q-24 2-34 14L26 178M110 98v13q24 2 34 14L174 178"/><path d="M26 178q-9 6-6 15t13 2q5-7 1-13L68 140M174 178q9 6 6 15t-13 2q-5-7-1-13L132 140"/><path d="M68 139l-3 60q35 7 70 0l-3-60M65 199l4 54M97 203l-2 50M103 203l2 50M135 199l-4 54M69 253q-13 1-14 9h38q3-4 2-9M131 253q13 1 14 9h-38q-3-4-2-9"/></g><path class="so-x" d=""/></svg>
        ${SPOTS.map((s) => `<button type="button" class="so-spot" data-k="${s.k}" style="left:${s.x / 2}%;top:${s.y / 2.7}%" aria-label="${s.part[L]}: ${s.name[L]}"></button>`).join('')}<output class="so-part" aria-hidden="true"></output></div>
      <button type="button" class="so-none">${T.nothing[L]}</button>`, 'is-fig')
  }
  const mark = (px: number, py: number, k?: Spot) => {
    if (st !== 'hurt') return
    // the nearest place to where the pencil touched
    const s = k ? SPOTS.find((q) => q.k === k)! : SPOTS.reduce((a, b) => (Math.hypot(b.x - px, b.y - py) < Math.hypot(a.x - px, a.y - py) ? b : a))
    if (!k && Math.hypot(s.x - px, s.y - py) > 58) return
    const X = k ? s.x : px
    const Y = k ? s.y : py
    form.querySelector('.so-x')!.setAttribute('d', `M${X - 9} ${Y - 8}L${X + 9} ${Y + 9}M${X + 10} ${Y - 9}L${X - 8} ${Y + 8}`)
    form.querySelector('.so-part')!.textContent = s.name[L]
    sfx('caneta', { vol: 0.5 })
    ail = s
    help.ok()
    void serve()
  }
  form.addEventListener('pointerover', (e) => {
    const k = (e.target as HTMLElement).closest<HTMLElement>('.so-spot')?.dataset.k
    if (k && st === 'hurt') form.querySelector('.so-part')!.textContent = SPOTS.find((s) => s.k === k)!.part[L]
  })
  form.addEventListener('focusin', (e) => {
    const k = (e.target as HTMLElement).closest<HTMLElement>('.so-spot')?.dataset.k
    if (k && st === 'hurt') form.querySelector('.so-part')!.textContent = SPOTS.find((s) => s.k === k)!.part[L]
  })

  // ------------------------------------------------ the bowl
  const sipped = () => {
    if (st !== 'eat') return
    const now = performance.now()
    eaten++
    help.ok()
    hush({ f: 1500, to: 700, q: 1.6, dur: 0.24, vol: 0.05, attack: 0.05 })
    note({ f: 240, to: 170, dur: 0.12, vol: 0.02, at: 0.22 })
    cap(x('a sip', 'um gole'))
    bowl.left(1 - eaten / SIPS)
    bowl.warm(eaten / SIPS)
    root.style.setProperty('--so-w', `${Math.round((eaten / SIPS) * 100)}%`)
    air?.set(0.07 * (1 - eaten / SIPS) + 0.02, 2)
    const fast = now - last < 1500
    last = now
    if (eaten >= SIPS) return void bottom()
    if (ASK[eaten]) return void ask(ASK[eaten])
    if (fast && hurried++ % 4 === 1) void say('slow')
  }
  const dipped = () => {
    const f = 2100 + Math.random() * 500
    note({ f, dur: 0.16, vol: 0.016, attack: 0.002 })
    note({ f: f * 2.7, dur: 0.07, vol: 0.007, attack: 0.002 })
    hush({ f: 700, to: 1200, q: 2, dur: 0.12, vol: 0.03, at: 0.03 })
  }
  let since = 0
  const moved = () => {
    // looked at for long enough
    const now = performance.now()
    if (st === 'read' && ready && words()) {
      if (bowl.lit() < 0.8) since = 0
      else if (!since) since = now
    } else if (st === 'side') {
      const seen = bowl.tilt < -0.42 && Math.abs(bowl.turn) < 0.62
      if (!seen) since = 0
      else if (!since) since = now
    }
  }
  const hands = { eat: sipped, dip: dipped, move: moved }
  let bowl: Bowl
  try {
    if (new URLSearchParams(location.search).has('flat')) throw new Error('flat')
    bowl = makeBowl(cv, reduced, hands)
  } catch {
    cv.hidden = true
    $('.so-flat').hidden = false
    bowl = flatBowl($('.so-flat'), reduced, hands)
  }

  // ------------------------------------------------ the meal
  const serve = async () => {
    const r = run
    go('fill')
    const s = ail!
    await say(s.k)
    if (r !== run) return
    paper(filled(), 'is-idle')
    sfx('despeja', { vol: 0.16, rate: 0.8 })
    for (let i = 0; i < 5; i++) hush({ f: 420 + i * 60, to: 620 + i * 60, q: 1.4, dur: 0.9, vol: 0.022, at: i * 0.7, attack: 0.4 })
    cap(x('soup rising in the bowl', 'sopa subindo na tigela'))
    await bowl.fill(s.soup)
    if (r !== run) return
    await say(s.soup)
    if (r !== run) return
    void say('eat')
    last = 0
    go('eat')
  }
  const ask = (q: 'age' | 'taste' | 'dad') => {
    go('ask')
    const o = q === 'age' ? AGES : q === 'taste' ? TASTES : DADS
    const h = { age: T.ageQ, taste: T.tasteQ, dad: T.dadQ }[q]
    at(reduced ? 0 : 500, () => {
      void say(q)
      paper(`${filled()}<h3 id="so-q">${h[L]}</h3><div class="so-ops is-${q}" role="group" aria-labelledby="so-q" data-q="${q}">${o.map(([k, t]) => opt(k, t)).join('')}</div><button type="button" class="so-blank" data-v="blank">${T.blank[L]}</button>`, `is-ask is-q-${q}`)
      sfx('papel', { vol: 0.25 })
      form.querySelector<HTMLElement>('.so-op')?.focus({ preventScroll: true })
    })
  }
  const answer = (b: HTMLElement) => {
    if (st !== 'ask' || form.classList.contains('is-shut')) return
    form.classList.add('is-shut')
    b.classList.add('is-on')
    const v = b.dataset.v!
    if (v !== 'blank') sfx('caneta', { vol: 0.5 })
    const r = run
    const o = young() ? 'young' : 'old'
    let k: Say = 'blank'
    if (mine.age === null) (mine.age = v as Age), (k = v === 'blank' ? 'blank' : (`age-${v}` as Say))
    else if (mine.taste === null) (mine.taste = v), (k = v === 'blank' ? 'blank' : (`${v}-${o}` as Say))
    else (mine.dad = v as Dad), (k = 'thanks')
    at(v === 'blank' ? 250 : 900, () => {
      if (r !== run) return
      // the last answer is not copied into the list: she turns the sheet over
      const leave = mine.age === 'old' || mine.age === 'blank'
      paper(`${mine.dad ? '' : filled()}${leave ? `<button type="button" class="so-stop">${T.stop[L]}</button>` : ''}`, 'is-idle')
      void say(k)
      last = performance.now()
      go('eat')
      sipB.focus({ preventScroll: true })
    })
  }

  // ------------------------------------------------ the bottom
  let ready = false
  let counted = false
  const bottom = async () => {
    const r = run
    go('read')
    ready = false
    since = 0
    paper('', 'is-off')
    sayEl.textContent = ''
    // for a moment there is nothing, and the clock is the only one talking; then not even that
    clock?.set(0, 2)
    air?.set(0, 2)
    record('scp-348', 1, 'soup')
    const w = words()
    const old = !young()
    bowl.pose(w && old ? 0 : 0.5, 0.14, 1.6)
    await new Promise<void>((ok) => at(reduced ? 700 : 2600, ok))
    if (r !== run) return
    if (w) {
      bowl.write(w[L].split('|'), old)
      note({ f: 392, dur: 2.6, vol: 0.022, type: 'triangle', attack: 0.7 })
      await new Promise<void>((ok) => at(reduced ? 500 : 2400, ok))
      if (r !== run) return
      tools(old ? 'tilt' : '')
      ready = true
      const said = say(old ? 'worn' : 'shown')
      if (!old) since = performance.now()
      await said
      moved()
      await until(() => since > 0 && performance.now() - since > 1800)
      if (r !== run) return
      $('.so-sr').textContent = `${T.says[L]}${w[L].replace('|', ' ')}`
      if (old) {
        await say('yours')
        if (r === run && !counted) (counted = true), await say('five')
      }
    } else {
      $('.so-sr').textContent = T.white[L]
      await say(mine.dad === 'better' ? 'clean' : young() ? 'none-young' : 'none-old')
    }
    if (r !== run) return
    await new Promise<void>((ok) => at(1400, ok))
    if (r !== run) return
    clock?.set(0.1, 3)
    since = 0
    go('side')
    tools('turn')
    await say('turn')
    moved()
    await until(() => since > 0 && performance.now() - since > 700)
    if (r !== run) return
    help.ok()
    await say(own() ? 'side-own' : 'side')
    if (r !== run) return
    at(900, () => end(false))
  }
  const until = (ok: () => boolean) => new Promise<void>((done) => {
    const r = run
    const id = window.setInterval(() => {
      if (r !== run) return clearInterval(id)
      if (ok()) clearInterval(id), done()
    }, 120)
    ctx.onEnd(() => clearInterval(id))
  })
  const tools = (t: '' | 'tilt' | 'turn') => {
    paper(`<p>${T.hold[L]}</p>${t ? `<button type="button" class="so-tool" data-t="${t}">${T[t][L]}</button>` : ''}`, 'is-tool')
  }
  const end = (half: boolean) => {
    go(half ? 'stopped' : 'end')
    if (!half) bowl.pose(0.55, 0.1, 2)
    const w = words()
    const who = mine.age === 'young' ? T.young : mine.age === 'old' ? T.old : T.some
    paper(`<h2 class="so-log">${T.log[L]}</h2><dl><dt>${T.who[L]}</dt><dd>${esc(`${who[L]}, ${ail!.name[L]}`)}</dd><dt>${T.bg[L]}</dt><dd class="is-hand">${T.bgP[L]}</dd><dt>${T.notes[L]}</dt><dd class="is-hand">${(half ? T.nStop : w ? T.nMsg : T.nNone)[L]}</dd></dl>${half ? '' : `<p class="so-open">${T.open[L]}</p>`}
      <button type="button" class="so-more" data-a="${half ? 'back' : 'again'}">${half ? T.back[L] : T.again[L]}</button>`, 'is-end')
    sfx('papel', { vol: 0.3 })
    focusEnd(form.querySelector<HTMLElement>('.so-log')!)
  }
  const again = () => {
    run++
    eaten = hurried = 0
    Object.assign(mine, { age: null, taste: null, dad: null })
    ail = null
    root.style.setProperty('--so-w', '0%')
    $('.so-sr').textContent = ''
    bowl.warm(0)
    bowl.pose(0, -0.3, 1.2)
    air?.set(0.09, 3)
    clock?.set(0.1, 3)
    go('hurt')
    figure()
    void say('again')
    form.querySelector<HTMLElement>('.so-spot')?.focus({ preventScroll: true })
  }

  // ------------------------------------------------ hands
  form.addEventListener('click', (e) => {
    const el = e.target as HTMLElement
    const spot = el.closest<HTMLElement>('.so-spot')
    const fig = el.closest<HTMLElement>('.so-fig')
    if (fig) {
      const r = fig.getBoundingClientRect()
      if (e.detail === 0 && spot) mark(0, 0, spot.dataset.k as Spot)
      else mark(((e.clientX - r.left) / r.width) * 200, ((e.clientY - r.top) / r.height) * 270)
    } else if (el.closest('.so-none')) void say('nothing')
    else if (el.closest('.so-stop')) {
      if (st !== 'eat') return
      void say('stop')
      sfx('cadeira', { vol: 0.2 })
      end(true)
    } else if (el.closest('.so-tool')) {
      const t = el.closest<HTMLElement>('.so-tool')!.dataset.t
      if (t === 'tilt') bowl.pose(0.8, 0.12)
      else bowl.pose(-0.72, 0, 1.8)
    } else if (el.closest('.so-more')) {
      if (st === 'end') again()
      else {
        paper(`${mine.dad ? '' : filled()}<button type="button" class="so-stop">${T.stop[L]}</button>`, 'is-idle')
        void say('eat')
        go('eat')
      }
    } else {
      const o = el.closest<HTMLElement>('.so-op, .so-blank')
      if (o) answer(o)
    }
  })
  sipB.addEventListener('click', () => bowl.spoonful())
  const key = (e: KeyboardEvent) => {
    if ((st !== 'read' && st !== 'side') || scrollY > innerHeight * 0.5) return
    const d = { ArrowUp: [-0.22, 0], ArrowDown: [0.22, 0], ArrowLeft: [0, -0.35], ArrowRight: [0, 0.35] }[e.key]
    if (!d) return
    e.preventDefault()
    bowl.pose(Math.max(-1.1, Math.min(0.95, bowl.tilt + d[0])), bowl.turn + d[1], 0.25)
  }
  addEventListener('keydown', key)

  // ------------------------------------------------ where things go
  const size = () => {
    const b = stage.getBoundingClientRect()
    if (!b.width) return
    const small = b.width < 1180
    const s = sheet.getBoundingClientRect()
    const y0 = small ? sayEl.getBoundingClientRect().bottom - b.top + 6 : 96
    const y1 = small ? (sheet.matches('.is-off, .is-idle:not(.has-stop)') ? b.height - 14 : s.top - b.top - 6) : b.height - 40
    const t = small ? 0 : sayEl.getBoundingClientRect().right - b.left
    const w = small ? b.width : s.left - b.left - t
    const look = st === 'read' || st === 'side' || st === 'end'
    // the bowl is 20 across; with the spoon in front it needs about as much in height
    const sc = Math.min((w * (small ? 0.84 : look ? 0.87 : 0.94)) / 20, (y1 - y0) / (look ? 27 : st === 'eat' ? 23 : 19), 27)
    bowl.place(b.width, b.height, t + w / 2, (y0 + y1) / 2 + (look ? 5 : small && st !== 'eat' ? 0.4 : -1.2) * sc, Math.max(6, sc))
  }
  const ro = new ResizeObserver(size)
  ro.observe(stage)
  ro.observe(sheet)
  ro.observe(sayEl)

  let air: Layer | null = null
  let clock: Layer | null = null
  void ctx.entered.then(() => {
    air = loop('chuva', 0.09)
    clock = loop('relogio', 0.1)
    if (st === 'hurt') void say('hello')
  })
  const help = stuck((n) => {
    if (st === 'hurt') void say('small')
    else if (st === 'eat') void say('eat')
    else if (st === 'read' && ready && !young()) void say('worn')
    else if (st === 'side') void say('turn')
    else if (n > 9) help.stop()
  }, { after: 16, times: 12, when: () => ['hurt', 'eat', 'read', 'side'].includes(st) && scrollY < innerHeight * 0.5 })

  go('hurt')
  bowl.warm(0)
  figure()
  sayEl.textContent = SAY.hello[L]
  ctx.onEnd(() => {
    run++
    spoken++
    ro.disconnect()
    help.stop()
    air?.stop()
    clock?.stop()
    removeEventListener('keydown', key)
    bowl.drop()
    delete root.dataset.st
    root.style.removeProperty('--so-w')
  })
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '348',
    body: (L) => `<section class="so" aria-labelledby="so-h">
      <div class="so-win" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <canvas class="so-cv" role="img" aria-label="${T.bowl[L]}"></canvas><div class="so-flat" hidden></div>
      <div class="so-top"><h1 id="so-h">SCP-348<small>${T.name[L]}</small></h1><p class="so-say" role="status"></p></div>
      <button type="button" class="so-sip" hidden>${T.sip[L]}</button>
      <p class="so-sr sr-only" role="status"></p>
      <div class="so-sheet" role="group" aria-label="${T.sheet[L]}"><p class="so-title">${T.title[L]}</p><div class="so-form"></div></div>
    </section>`,
    mount,
    file: {
      about: [
        x('A white ceramic bowl with light blue flowers, about 20 cm across and 9 cm high. On the side, in Chinese, it says “thinking of you”. When somebody with a small illness or injury is near, it fills with soup by itself. The soup is never quite the same.', 'Uma tigela de cerâmica branca com flores azul-claras, de uns 20 cm de largura e 9 cm de altura. Do lado está escrito, em chinês, “pensando em você”. Perto de alguém com uma doença ou um machucado pequeno, ela se enche de sopa sozinha. A sopa varia.'),
        x('It was found in an attic by a child whose parents were always working, and who got used to getting better with it. Children who eat from it several times say that they were alone at the table and did not feel lonely.', 'Quem a achou, num sótão, foi uma criança com os pais sempre no trabalho, que se acostumou a melhorar com ela. Crianças que comem ali várias vezes contam que estavam sozinhas à mesa e não se sentiram sós.'),
        x('Sometimes, when the soup is gone, a short message comes up at the bottom, in the language the person knows best. What it says fits what there is, or was, between that person and their father. A few hours later, or with the next soup, it is gone. Nobody knows if it comes from the father or from the bowl.', 'Às vezes, quando a sopa acaba, aparece no fundo um recado curto, na língua que a pessoa conhece melhor. O que ele diz combina com o que existe, ou existiu, entre ela e o pai. Some depois de algumas horas, ou com a próxima sopa. Ninguém sabe se vem do pai ou da tigela.'),
        x('For adults it is mostly soup, and some feel that something is missing. Out of more than a hundred, four got a message, faded and worn. One man, who had killed his father, could not eat: the bowl filled with salt water and stayed like that for three hours. Another, aged 60 and near the end of his life, said that it was the best he had ever had, and that the pain had let up.', 'Para adultos costuma ser só sopa, e alguns acham que falta alguma coisa. De mais de cem, quatro receberam um recado, apagado e gasto. Um homem, que tinha matado o pai, não conseguiu comer: a tigela se encheu de água salgada e ficou assim por três horas. Outro, de 60 anos e no fim da vida, disse que era a melhor que já tinha provado, e que a dor deu uma trégua.'),
      ],
      contain: [
        x('An ordinary locker at Site-19 is enough. A test needs approval from level 3 or above and a list of who will be taking part.', 'Um armário comum no Sítio-19 basta. Um teste precisa de aprovação de nível 3 ou acima e de uma lista de quem vai participar.'),
        x('The tests with children were presented as surveys about new food at public schools.', 'Os testes com crianças foram apresentados como pesquisas sobre comida nova em escolas públicas.'),
      ],
    },
    ours: x('The table, the woman with the survey, the kinds of soup and the words at the bottom are SCPVerse creations; the article has its own messages. For somebody who never had a father, we let the bowl speak for itself. What you mark here is not stored or sent anywhere.', 'A mesa, a mulher da pesquisa, os tipos de sopa e as palavras do fundo são criação do SCPVerse; o artigo tem os recados dele. Para quem não teve pai, deixamos a tigela falar por ela mesma. O que você marca aqui não é guardado nem enviado para lugar nenhum.'),
  })
}
