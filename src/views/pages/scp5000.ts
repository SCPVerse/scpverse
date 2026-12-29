// SCP-5000: seven files shaken out of a dead man's armour. They go back by what the armour went through. Two that belong
// together join by themselves and give back what lay between. The question stays open, as it does in the article.
import './scp5000.css'
import { gsap } from 'gsap'
import { tr } from '../../ui/room'
import { esc, scpPage } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { getNote, setNote } from '../../store'
import { hush, loop, sfx, voice } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { staticBurst, tick } from '../../audio/sound'
import type { View } from '../../router'
import { print } from './scp5000-art'
import { inside } from './scp5000-end'
import { BETWEEN, CLASH, RADIO, TAPES, type Scene } from './scp5000-tapes'

const START = [4, 1, 6, 3, 0, 5, 2]
/** What is heard around him in each file. */
const AROUND: Record<Scene, [string, number]> = { desert: ['vento', 0.18], woods: ['noite', 0.1], site: ['ventilacao', 0.14], road: ['vento', 0.24], fire: ['fogo', 0.2], shop: ['fogo', 0.1], hole: ['lampada', 0.12] }
const T = {
  en: {
    q: 'Why?', lead: 'This armour appeared out of nowhere, with a dead man inside. The same man works for us today, alive, and remembers none of this. Seven files survived in its memory, out of order.', before: 'Move earlier', after: 'Move later', strip: 'The files, as they lie now', lost: 'date lost', n: 'file {n} of 7', story: 'What lay between them', on: 'See how it ends', item: 'File: {p}', pos: '{a} of 7', first: 'Earlier', last2: 'Later', how: 'Enter plays the file. Space picks the picture up, the arrows move it, Space sets it down, Escape puts it back.', up: '{p} is in your hand. Place {a} of {b}. The arrows move it, Space sets it down, Escape puts it back.', over: 'Place {a} of {b}.', down: '{p} set down at place {a} of {b}.', home: '{p} is back where it was.', whole: 'The memory is whole. Listen to the end.',
    endT: 'He went down with the briefcase.', end: ['One more line was written on the way. It says he understood. It does not say what.', 'On 12 April 2020 the armour lit up the room where our SCP-579 is kept. The fall had killed the man inside. Here, nothing he wrote about has ever happened.'], three: 'Readers keep coming back to three things.', facts: ['People were quitting until they saw those files. Afterwards nobody quit, and soldiers stood still for the knife.', 'The man in the shop saw them too. To him it felt like something letting go of him.', 'A captured soldier said that once you know you were never supposed to feel pain, there is nothing left to fear.'], none: 'None of them settles it. The file does not either.', ask: 'Why do you think they did it?', ph: 'I think that…', keep: 'Leave it in the armour', kept: 'It is in the armour. Only this browser can read it.', last: 'You left this here before:', again: 'Shake the files loose',
  },
  'pt-BR': {
    q: 'Por quê?', lead: 'Esta armadura apareceu do nada, com um homem morto dentro. O mesmo homem trabalha aqui hoje, vivo, e não se lembra de nada disto. Sete arquivos sobraram na memória dela, fora de ordem.', before: 'Pôr mais cedo', after: 'Pôr mais tarde', strip: 'Os arquivos, do jeito que estão agora', lost: 'data perdida', n: 'arquivo {n} de 7', story: 'O que havia entre eles', on: 'Ver como termina', item: 'Arquivo: {p}', pos: '{a} de 7', first: 'Antes', last2: 'Depois', how: 'Enter toca o arquivo. Espaço pega a imagem, as setas movem, Espaço solta, Esc devolve.', up: '{p} está na sua mão. Lugar {a} de {b}. As setas movem, Espaço solta, Esc devolve.', over: 'Lugar {a} de {b}.', down: '{p} ficou no lugar {a} de {b}.', home: '{p} voltou para onde estava.', whole: 'A memória está inteira. Ouça até o fim.',
    endT: 'Ele desceu com a maleta.', end: ['Mais uma linha foi escrita no caminho. Ela diz que ele entendeu. Não diz o quê.', 'Em 12 de abril de 2020, a armadura iluminou a sala onde fica o nosso SCP-579. A queda tinha matado o homem lá dentro. Aqui, nada do que ele contou aconteceu.'], three: 'Quem lê sempre volta a três coisas.', facts: ['As pessoas pediam demissão até verem aqueles arquivos. Depois, ninguém mais pediu, e os soldados nem se mexiam diante da faca.', 'O homem da loja também viu. Para ele, foi como se alguma coisa o soltasse.', 'Um soldado preso disse que, quando você descobre que nunca devia ter sentido dor, não sobra nada para temer.'], none: 'Nenhuma delas resolve. A ficha também não.', ask: 'Por que você acha que eles fizeram isso?', ph: 'Acho que…', keep: 'Deixar na armadura', kept: 'Está na armadura. Só este navegador consegue ler.', last: 'Você já tinha deixado isto aqui:', again: 'Embaralhar os arquivos',
  },
}
const FILE = {
  about: [
    tr('A broken suit of armour, built by the Foundation to keep people from noticing whoever wears it. It cannot do that any more. It only stores files.', 'Uma armadura quebrada, feita pela Fundação para ninguém perceber quem a veste. Ela já não consegue. Só guarda arquivos.'),
    tr('It appeared in a flash inside the chamber of SCP-579, with the body of Pietro Wilson. Pietro Wilson still works at the Foundation and knows nothing about it.', 'Apareceu num clarão dentro da sala do SCP-579, com o corpo de Pietro Wilson. Pietro Wilson ainda trabalha na Fundação e não sabe de nada.'),
    tr('The files tell of a world in which the Foundation decided to end mankind.', 'Os arquivos contam de um mundo em que a Fundação decidiu acabar com a humanidade.'),
  ],
  contain: [
    tr('It is kept switched off in an ordinary storage unit at Site-22.', 'Fica desligada num depósito comum do Sítio-22.'),
    tr('Everything that was in its memory is on a protected server, with copies on request.', 'Tudo o que havia na memória está num servidor protegido, com cópia para quem pedir.'),
  ],
}

export function view(): View {
  setHere(tr('Put seven files back in order by what changes in them: the lights on the chest, the beard, the bandage, the briefcase, the ash.', 'Ponha sete arquivos em ordem pelo que muda neles: as luzes no peito, a barba, a faixa na cabeça, a maleta, a cinza.'), tr('Touch a picture to hear it, and drag it along the row. On a phone, hold it for a moment first, or use the two buttons. On the keyboard: Space picks it up, the arrows move it, Space sets it down. Joined pictures move together.', 'Toque numa imagem para ouvir e arraste pela fila. No celular, segure um instante antes de arrastar, ou use os dois botões. No teclado: Espaço pega, as setas movem, Espaço solta. Imagens unidas andam juntas.'))
  let runs: number[][] = START.map((n) => [n])
  let cur = START[0]
  /** The passages already given back, in the order in which they were earned. */
  let told: number[] = []
  let ended = false
  /** The filter in the block under the game (scp5000-end.ts). */
  const filter = { off: false }

  return scpPage({
    id: '5000',
    file: FILE,
    ours: tr('The seven pictures, the wording of the recordings, the lights on the chest and the beard are ours. What happens in them comes from the file.', 'As sete imagens, as palavras das gravações, as luzes no peito e a barba são nossas. O que acontece nelas vem da ficha.'),
    warn: tr('The original is much harsher: mass killing, dead children and suicide.', 'O original é bem mais duro: mortes em massa, crianças mortas e suicídio.'),
    body: (L) => `<div class="ro"><header><h1>SCP-5000 <span>${T[L].q}</span></h1><p class="ro-lead">${T[L].lead}</p></header><section class="ro-view"><div class="ro-stage"></div><section class="ro-story" tabindex="0" aria-label="${T[L].story}"><div class="ro-told" role="log"></div><p class="ro-lead">${T[L].lead}</p></section></section><section class="ro-road" aria-label="${T[L].strip}"><div class="ro-ends"><span aria-hidden="true">${T[L].first}</span><div class="ro-move"><button type="button" data-go="-1">${T[L].before}</button><button type="button" data-go="1">${T[L].after}</button></div><span aria-hidden="true">${T[L].last2}</span></div><div class="ro-strip"><div class="ro-track"></div></div><p id="ro-how" class="sr-only">${T[L].how}</p><p class="sr-only" role="status" data-live></p></section></div>`,
    mount: (ctx) => {
    const { main, L, reduced: calm, onEnd: end, later } = ctx
    inside(ctx, filter)
    const t = T[L]
    const box = main.querySelector<HTMLElement>('.ro')!
    const stage = main.querySelector<HTMLElement>('.ro-stage')!
    const tale = main.querySelector<HTMLElement>('.ro-told')!
    const go = [...main.querySelectorAll<HTMLButtonElement>('[data-go]')]
    const strip = main.querySelector<HTMLElement>('.ro-strip')!
    const track = main.querySelector<HTMLElement>('.ro-track')!
    const live = main.querySelector<HTMLElement>('[data-live]')!
    const tell = (s: string, a = 0, b = runs.length) => { live.textContent = s.replace('{p}', TAPES[cur].place[L]).replace('{a}', String(a)).replace('{b}', String(b)) }
    const runOf = (n: number) => runs.findIndex((r) => r.includes(n))
    const joined = (n: number) => runs[runOf(n)].length > 1

    let air = loop(...AROUND[TAPES[cur].scene])
    let airOf = TAPES[cur].scene
    const around = () => {
      const s = TAPES[cur].scene
      if (s === airOf) return
      airOf = s
      air.stop(1)
      air = loop(...AROUND[s])
    }
    end(() => { air.stop(); hush() })

    /** The first thing that does not fit around the picture in hand. */
    const clash = () => {
      const flat = runs.flat()
      const i = flat.indexOf(cur)
      for (const [a, b] of [[flat[i - 1], cur], [cur, flat[i + 1]]]) {
        if (a === undefined || b === undefined || b === a + 1) continue
        const p = TAPES[a], q = TAPES[b]
        return p.box && !q.box ? CLASH.box : q.head && q.head < p.head ? CLASH.head : q.ash < p.ash ? CLASH.ash : q.beard < p.beard ? CLASH.beard : q.cells > p.cells ? CLASH.cells : CLASH.gap
      }
      return null
    }
    const help = stuck(() => { const c = clash(), h = stage.querySelector('.ro-hint'); if (c && h) h.textContent = c[L] }, { after: 25, times: 6, when: () => !ended && !carry && runs.length > 1 })
    end(() => help.stop())

    // ---- the row. Each picture is one button for as long as the page lives: it is moved, never drawn again.
    const pics = TAPES.map((p, n) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.dataset.n = String(n)
      b.setAttribute('aria-describedby', 'ro-how')
      b.innerHTML = print(p, '', '', true)
      return b
    })
    const holders = new Map<number, HTMLElement>()
    const elOf = (i: number) => holders.get(runs[i][0])!
    const drawRoad = (glide = !calm) => {
      const had = document.activeElement
      const was = new Map(glide ? pics.filter((b) => b.isConnected).map((b) => [b, b.getBoundingClientRect().left]) : [])
      const flat = runs.flat()
      runs.forEach((r) => {
        let e = holders.get(r[0])
        if (!e) {
          e = document.createElement('div')
          e.className = 'ro-run'
          holders.set(r[0], e)
        }
        if ([...e.children].some((c, i) => c !== pics[r[i]]) || e.childElementCount !== r.length) e.replaceChildren(...r.map((n) => pics[n]))
        e.style.setProperty('--k', String(r.length))
        e.classList.toggle('is-cur', r.includes(cur))
        e.classList.toggle('is-one', r.length > 1)
      })
      const want = runs.map((r) => holders.get(r[0])!)
      if (want.length !== track.childElementCount || want.some((e, i) => track.children[i] !== e)) track.replaceChildren(...want)
      flat.forEach((n, i) => {
        pics[n].setAttribute('aria-pressed', String(n === cur))
        pics[n].setAttribute('aria-label', `${t.item.replace('{p}', TAPES[n].place[L])}, ${t.pos.replace('{a}', String(i + 1))}`)
      })
      if (had instanceof HTMLElement && had !== document.activeElement && track.contains(had)) had.focus({ preventScroll: true })
      for (const [b, x] of was) {
        const d = x - b.getBoundingClientRect().left
        if (Math.abs(d) > 1) gsap.fromTo(b, { x: d }, { x: 0, duration: 0.34, ease: 'power2.out', clearProps: 'transform' })
      }
    }
    end(() => gsap.killTweensOf(pics))
    /** Brings the picture in hand to where it can be seen, without moving the page. */
    const reveal = () => {
      const e = pics[cur], a = e.getBoundingClientRect(), b = strip.getBoundingClientRect()
      const d = a.left < b.left + 20 ? a.left - b.left - 40 : a.right > b.right - 20 ? a.right - b.right + 40 : 0
      if (d) strip.scrollBy({ left: d, behavior: calm ? 'instant' : 'smooth' })
    }

    let shown = -1
    const show = () => {
      const p = TAPES[cur], i = runOf(cur)
      if (shown !== cur) {
        stage.innerHTML = `<div class="ro-print">${print(p, esc(p.see[L]))}</div><div class="ro-tape"><div aria-live="polite"><h2>${p.place[L]}</h2><p class="ro-km"></p><blockquote>${esc(p.say[L])}</blockquote></div>${p.scene === 'woods' ? '<p class="ro-air" role="status" hidden></p>' : ''}<p class="ro-hint" role="status"></p></div>`
        const r = stage.querySelector<SVGGElement>('.so-radio')
        if (r) for (const [k, v] of Object.entries({ role: 'button', tabindex: '0', 'aria-label': RADIO.hear[L] })) r.setAttribute(k, v)
        turned = false
        shown = cur
        around()
      }
      stage.querySelector('.ro-hint')!.textContent = ''
      stage.querySelector('.ro-km')!.textContent = joined(cur) ? t.n.replace('{n}', String(cur + 1)) : t.lost
      go[0].disabled = !i
      go[1].disabled = i === runs.length - 1
    }
    /** The set on the ground speaks, and then he turns it over. */
    let turned = false
    const radio = async () => {
      const at = stage.querySelector<HTMLElement>('.ro-air')
      if (!at) return
      help.ok()
      if (turned) return
      turned = true
      at.hidden = false
      at.textContent = RADIO.say[L]
      cap(tr('a radio, and a man reading numbers', 'um rádio, e um homem lendo números'))
      staticBurst(0.5)
      const said = await voice('5000.radio', { through: 'radio' })
      if (!said.on) [0.9, 2, 3.4].forEach((s) => later(s * 1000, () => at.isConnected && staticBurst(0.35)))
      later(said.on ? said.seconds * 1000 + 300 : 6500, () => {
        const r = stage.querySelector<SVGGElement>('.so-radio')
        if (!r || !at.isConnected) return
        staticBurst(0.12)
        const over = () => { r.querySelector<SVGGElement>('.so-r-front')!.style.display = 'none'; r.querySelector<SVGGElement>('.so-r-back')!.style.display = ''; sfx('metal', { vol: 0.2, rate: 0.8 }) }
        if (calm) over()
        else gsap.timeline().to(r, { scaleX: 0.04, transformOrigin: '50% 50%', duration: 0.28, ease: 'power2.in' }).add(over).to(r, { scaleX: 1, duration: 0.34, ease: 'power2.out' })
        at.textContent = RADIO.back[L]
      })
    }
    /** The file being listened to: what lay between two others waits for it. */
    let file = Promise.resolve()
    const pick = (n: number, speak = true) => {
      cur = n
      show()
      drawRoad(false)
      reveal()
      box.classList.remove('is-told')
      if (!speak) return
      sfx('fita-entra', { vol: 0.4 })
      file = voice(`5000.r${n}`, { through: 'tape' }).then((v) => v.done)
    }
    // ---- two that belong together join where they lie, and nothing else stops. What lay between them is told at the side,
    // one passage after the other, while the hands go on.
    const wait = (ms: number) => new Promise<void>((r) => later(ms, () => r()))
    const entry = (p: number, fresh = false) => {
      const e = document.createElement('article')
      if (fresh) e.className = 'is-fresh'
      e.innerHTML = `<h3>${TAPES[p].place[L]} → ${TAPES[p + 1].place[L]}</h3><p>${esc(BETWEEN[p][L])}</p>`
      tale.prepend(e)
      box.classList.add('has-told')
    }
    const queue: number[] = []
    let telling = false
    let gone = false
    let touched = 0
    end(() => { gone = true })
    const tell2 = async () => {
      if (telling) return
      telling = true
      while (queue.length) {
        const p = queue[0]
        entry(p, true)
        box.classList.add('is-told')
        main.querySelector('.ro-story')!.scrollTop = 0
        await file
        if (gone) return
        const v = await voice(`5000.p${p}`, { through: 'tape' })
        if (gone) return v.stop()
        // with no voice the next one waits only for as long as it takes to see that this one has arrived
        await (v.on ? v.done : wait(queue.length > 1 ? 5200 : 900))
        if (gone) return
        queue.shift()
      }
      telling = false
      if (runs.length === 1 && !ended) void close()
    }
    /** The row is whole. The last passage gets its time, and only then does the picture change, slowly. */
    let closing = false
    const close = async () => {
      if (closing) return
      closing = true
      const h = stage.querySelector('.ro-hint')
      if (h) h.innerHTML = `${t.whole} <button type="button" data-on>${t.on}</button>`
      const long = BETWEEN[told[told.length - 1]][L].length * 60
      touched = performance.now()
      for (await wait(long); !gone && !ended && (performance.now() - touched < 6000 || carry); ) await wait(1500)
      if (gone || ended || runs.length > 1) return
      if (!calm) await gsap.to(stage, { opacity: 0, duration: 1.4, ease: 'sine.inOut' })
      if (gone || ended) return
      finish()
      if (!calm) gsap.fromTo(stage, { opacity: 0 }, { opacity: 1, duration: 1.8, ease: 'sine.inOut' })
    }
    end(() => gsap.killTweensOf(stage))
    const settle = () => {
      let n = 0
      for (let i = 0; i < runs.length - 1; i++) {
        const a = runs[i], b = runs[i + 1], p = a[a.length - 1]
        if (b[0] !== p + 1) continue
        runs.splice(i--, 2, [...a, ...b])
        told.push(p)
        queue.push(p)
        // a short light where the two edges meet
        const seam = [pics[p], pics[p + 1]]
        seam[0].classList.add('is-seam-r')
        seam[1].classList.add('is-seam-l')
        later(900, () => { seam[0].classList.remove('is-seam-r'); seam[1].classList.remove('is-seam-l') })
        sfx('trinco', { vol: 0.5, at: n++ * 0.16 })
      }
      if (!n) return false
      help.ok()
      drawRoad(!calm)
      void tell2()
      return true
    }
    end(() => gsap.killTweensOf('.ro-pic'))
    /** Sets the run in hand down at place `to` among the others. */
    const moveTo = (to: number, focus?: string, glide = !calm) => {
      const from = runOf(cur)
      to = Math.max(0, Math.min(runs.length - 1, to))
      if (from === to || ended) { show(); return drawRoad(glide) }
      const [r] = runs.splice(from, 1)
      runs.splice(to, 0, r)
      sfx('fita-entra', { vol: 0.35 })
      // first it lands, and then, if it belongs there, it joins
      drawRoad(glide)
      const fits = settle()
      show()
      reveal()
      if (!fits) {
        help.miss()
        box.classList.remove('is-told')
      }
      if (focus) (go.find((b) => b.matches(focus) && !b.disabled) ?? go.find((b) => !b.disabled) ?? pics[cur]).focus({ preventScroll: true })
    }
    const finish = () => {
      ended = true
      cur = 6
      shown = -1
      const old = getNote('5000.why', '')
      hush()
      box.className = 'ro is-end has-told'
      // at the end they are read from the first to the last
      queue.length = 0
      tale.replaceChildren()
      for (let p = 5; p >= 0; p--) entry(p)
      drawRoad()
      around()
      stage.innerHTML = `<div class="ro-print">${print(TAPES[6], esc(TAPES[6].see[L]))}</div><div class="ro-last"><h2>${t.endT}</h2>${t.end.map((p) => `<p>${p}</p>`).join('')}<p class="ro-three">${t.three}</p><ul>${t.facts.map((f) => `<li>${f}</li>`).join('')}</ul><p>${t.none}</p><form><label for="ro-why">${t.ask}</label>${old ? `<p class="ro-old">${t.last} <q>${esc(old)}</q></p>` : ''}<textarea id="ro-why" rows="3" maxlength="600" placeholder="${t.ph}"></textarea><div class="ro-move"><button type="submit">${t.keep}</button><button type="button" data-again>${t.again}</button></div><p class="ro-kept" role="status"></p></form></div>`
      sfx('impacto', { vol: 0.3, rate: 0.7 })
      stage.querySelector('form')!.addEventListener('submit', (e) => {
        e.preventDefault()
        const v = stage.querySelector('textarea')!.value.trim()
        if (!v) return stage.querySelector('textarea')!.focus()
        setNote('5000.why', v)
        sfx('papel', { vol: 0.5 })
        stage.querySelector('.ro-kept')!.textContent = t.kept
      })
      focusEnd(stage.querySelector<HTMLElement>('.ro-last')!)
    }

    // ---- hands. A picture is lifted out of the row and follows the hand from the very point where it was taken; an
    // empty frame in the row shows where it would land, and the others have already made room for it.
    interface Slot { l: number; w: number }
    interface Carry { i: number; to: number; slots: Slot[]; el: HTMLElement; ghost: HTMLElement | null; id: number; x0: number; y0: number; x: number; y: number; left: number; scroll: number }
    let carry: Carry | null = null
    let landing = false
    let land: (() => void) | null = null
    let pend: { n: number; x: number; y: number; id: number; timer: number } | null = null
    let dragged = false
    const GAP = () => parseFloat(getComputedStyle(track).columnGap) || 0
    const leftOf = (c: Carry) => (c.to > c.i ? c.slots[c.to].l + c.slots[c.to].w - c.slots[c.i].w : c.slots[c.to].l)
    const parting = () => {
      const c = carry!
      const gap = c.slots[c.i].w + GAP()
      runs.forEach((_, j) => {
        const d = j === c.i ? leftOf(c) - c.slots[c.i].l : j > c.i && j <= c.to ? -gap : j < c.i && j >= c.to ? gap : 0
        elOf(j).style.transform = d ? `translateX(${d}px)` : ''
      })
    }
    const place = (to: number) => {
      const c = carry!
      if (to === c.to) return
      c.to = to
      parting()
      tick(1.2)
      tell(t.over, to + 1)
    }
    const follow = () => {
      const c = carry!
      const dx = c.x - c.x0, dy = c.y - c.y0
      c.ghost!.style.transform = `translate(${dx}px, ${dy}px)`
      const r = strip.getBoundingClientRect()
      const me = c.slots[c.i]
      // far from the row it has no place there: the frame goes back to where it came from
      if (c.y < r.top - 170 || c.y > r.bottom + 170) return place(c.i)
      const l = me.l + dx + strip.scrollLeft - c.scroll
      const e = l + me.w
      let to = c.i
      // the edge that arrives first asks for room, a third of the way into its neighbour. Measured on the row as it was
      // when the picture was lifted, so a neighbour that is moving never changes the answer.
      for (let j = c.i + 1; j < c.slots.length; j++) if (e > c.slots[j].l + c.slots[j].w * 0.34) to = j
      for (let j = c.i - 1; j >= 0; j--) if (l < c.slots[j].l + c.slots[j].w * 0.66) to = j
      place(to)
    }
    let raf = 0
    const roll = () => {
      raf = 0
      const c = carry
      if (!c?.ghost) return
      raf = requestAnimationFrame(roll)
      const r = strip.getBoundingClientRect()
      if (c.y < r.top - 170 || c.y > r.bottom + 170) return
      const edge = Math.min(72, r.width * 0.18)
      const k = c.x < r.left + edge ? -(r.left + edge - c.x) / edge : c.x > r.right - edge ? (c.x - r.right + edge) / edge : 0
      if (!k) return
      const was = strip.scrollLeft
      strip.scrollLeft += Math.sign(k) * Math.ceil(Math.min(1, Math.abs(k)) * 11)
      if (strip.scrollLeft !== was) follow()
    }
    const lift = (n: number, hand?: { x0: number; y0: number; x: number; y: number; id: number }) => {
      cur = n
      gsap.killTweensOf(pics)
      gsap.set(pics, { clearProps: 'transform' })
      drawRoad(false)
      const i = runOf(n)
      const el = elOf(i)
      const base = strip.getBoundingClientRect().left - strip.scrollLeft
      const slots = runs.map((_, j) => { const q = elOf(j).getBoundingClientRect(); return { l: q.left - base, w: q.width } })
      const r = el.getBoundingClientRect()
      let ghost: HTMLElement | null = null
      if (hand) {
        ghost = document.createElement('div')
        ghost.className = 'ro-ghost'
        ghost.setAttribute('aria-hidden', 'true')
        ghost.innerHTML = `<div>${runs[i].map((m) => `<span>${print(TAPES[m], '', 'is-g', true)}</span>`).join('')}</div>`
        ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${pics[n].offsetHeight}px`
        // it grows around the finger, so the point that was taken stays under it
        ;(ghost.firstElementChild as HTMLElement).style.transformOrigin = `${hand.x0 - r.left}px ${hand.y0 - r.top}px`
        box.append(ghost)
        void ghost.offsetWidth
        ghost.classList.add('is-up')
      }
      carry = { i, to: i, slots, el, ghost, id: hand?.id ?? -1, x0: hand?.x0 ?? 0, y0: hand?.y0 ?? 0, x: hand?.x ?? 0, y: hand?.y ?? 0, left: r.left, scroll: strip.scrollLeft }
      box.classList.add(hand ? 'is-carry' : 'is-keys')
      el.classList.add('is-out')
      sfx('fita-sai', { vol: 0.35 })
      tell(t.up, i + 1)
      if (hand) {
        follow()
        raf = requestAnimationFrame(roll)
      }
    }
    /** Lets go. With `back` it returns to where it was. Nothing can be lost: it always lands in the row. */
    const drop = (back = false) => {
      const c = carry
      if (!c || landing) return
      cancelAnimationFrame(raf)
      if (back) place(c.i)
      const to = c.to
      const done = () => {
        if (c.ghost) gsap.killTweensOf(c.ghost)
        landing = false
        land = null
        carry = null
        c.ghost?.remove()
        c.el.classList.remove('is-out')
        box.classList.remove('is-carry', 'is-keys')
        // the row takes its new order in the same frame in which the pushes are taken away: nothing is seen to move
        track.classList.add('is-still')
        for (const e of holders.values()) e.style.transform = ''
        tell(to === c.i ? t.home : t.down, to + 1)
        moveTo(to, undefined, false)
        void track.offsetWidth
        track.classList.remove('is-still')
        if (!ended) pics[cur].focus({ preventScroll: true })
      }
      if (!c.ghost) return done()
      landing = true
      land = done
      const base = strip.getBoundingClientRect()
      const x = base.left - strip.scrollLeft + leftOf(c) - c.left
      const y = c.el.getBoundingClientRect().top - parseFloat(c.ghost.style.top)
      c.ghost.classList.remove('is-up')
      gsap.to(c.ghost, { x, y, duration: calm ? 0.01 : Math.min(0.42, 0.2 + Math.hypot(x - (c.x - c.x0), y - (c.y - c.y0)) / 1800), ease: 'power3.out', onComplete: done })
    }
    end(() => { cancelAnimationFrame(raf); if (pend) clearTimeout(pend.timer); if (carry?.ghost) gsap.killTweensOf(carry.ghost) })

    const forget = () => { if (pend) clearTimeout(pend.timer); pend = null }
    const begin = (e: { clientX: number; clientY: number }) => {
      const p = pend!
      forget()
      lift(p.n, { x0: p.x, y0: p.y, x: e.clientX, y: e.clientY, id: p.id })
      strip.setPointerCapture(p.id)
    }
    strip.addEventListener('pointerdown', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-n]')
      if (!b || e.button || ended || !e.isPrimary) return
      // one is still gliding to its place: it lands now, the hand does not wait for it
      if (landing) land?.()
      if (carry) return
      const at = { clientX: e.clientX, clientY: e.clientY }
      // a finger that rests lifts the picture; a finger that slides away is only looking along the row
      const timer = e.pointerType === 'touch' ? window.setTimeout(() => { if (pend) { navigator.vibrate?.(10); begin(at) } }, 210) : 0
      pend = { n: +b.dataset.n!, x: e.clientX, y: e.clientY, id: e.pointerId, timer }
    })
    const move = (e: PointerEvent) => {
      if (pend && e.pointerId === pend.id) {
        const d = Math.hypot(e.clientX - pend.x, e.clientY - pend.y)
        // the single picture in hand goes sideways at once; the others, and a joined run that may fill the whole row, need the rest first
        if (e.pointerType === 'touch' && d > 9 && (pend.n !== cur || joined(cur))) return forget()
        if (e.pointerType === 'touch' ? d > 7 && Math.abs(e.clientX - pend.x) > Math.abs(e.clientY - pend.y) : d > 4) begin(e)
        return
      }
      if (!carry?.ghost || landing || e.pointerId !== carry.id) return
      carry.x = e.clientX
      carry.y = e.clientY
      follow()
    }
    const up = (e: PointerEvent) => {
      if (pend?.id === e.pointerId) forget()
      if (!carry?.ghost || e.pointerId !== carry.id) return
      dragged = true
      window.setTimeout(() => (dragged = false), 80)
      drop(e.type === 'pointercancel')
    }
    const away = () => { forget(); if (carry?.ghost) drop(true) }
    const esc2 = (e: KeyboardEvent) => { if (e.key === 'Escape' && carry && !landing) { e.preventDefault(); e.stopPropagation(); drop(true) } }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    window.addEventListener('blur', away)
    window.addEventListener('keydown', esc2, true)
    // while a picture is in the hand neither the row nor the page may scroll under it
    strip.addEventListener('touchmove', (e) => { if (carry && e.cancelable) e.preventDefault() }, { passive: false })
    strip.addEventListener('contextmenu', (e) => { if (pend || carry) e.preventDefault() })
    strip.addEventListener('dragstart', (e) => e.preventDefault())
    end(() => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); window.removeEventListener('blur', away); window.removeEventListener('keydown', esc2, true) })

    box.addEventListener('click', (e) => {
      const el = e.target as HTMLElement
      const b = el.closest<HTMLElement>('[data-n]')
      if (b && !dragged && !carry && !ended) {
        pick(+b.dataset.n!)
        pics[cur].focus({ preventScroll: true })
      }
      if (el.closest('.so-radio')) void radio()
      const g = el.closest<HTMLElement>('[data-go]')
      if (g && !carry && !ended) moveTo(runOf(cur) + Number(g.dataset.go), `[data-go="${g.dataset.go}"]`)
      if (el.closest('[data-on]')) finish()
      if (el.closest('[data-again]')) {
        runs = START.map((n) => [n])
        ended = false
        told = []
        closing = telling = false
        shown = -1
        tale.replaceChildren()
        gsap.killTweensOf(stage)
        stage.style.opacity = ''
        box.className = 'ro'
        pick(START[0], false)
        window.scrollTo(0, 0)
      }
    })
    let spaced = false
    stage.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && (e.target as Element).closest('.so-radio')) { e.preventDefault(); void radio() }
    })
    strip.addEventListener('keydown', (e) => {
      const b = (e.target as HTMLElement).closest<HTMLElement>('[data-n]')
      if (landing) land?.()
      if (!b || ended || carry?.ghost) return
      const d = e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0
      if (e.key === ' ' || (e.key === 'Enter' && carry)) {
        e.preventDefault()
        if (e.repeat) return
        spaced = e.key === ' '
        if (carry) return drop()
        if (+b.dataset.n! !== cur) pick(+b.dataset.n!, false)
        lift(cur)
      } else if (d) {
        e.preventDefault()
        if (carry) {
          place(Math.max(0, Math.min(runs.length - 1, carry.to + d)))
          const c = carry, s = strip.getBoundingClientRect(), x = s.left - strip.scrollLeft + leftOf(c)
          const off = x < s.left + 16 ? x - s.left - 60 : x + c.slots[c.i].w > s.right - 16 ? x + c.slots[c.i].w - s.right + 60 : 0
          if (off) strip.scrollBy({ left: off, behavior: calm ? 'instant' : 'smooth' })
          return
        }
        const flat = runs.flat()
        const n = flat[flat.indexOf(+b.dataset.n!) + d]
        if (n === undefined) return
        pick(n, false)
        pics[n].focus({ preventScroll: true })
      }
    })
    // Space also makes a click when it is let go, in some browsers on whatever has the focus by then: the picture has
    // already answered
    const after = (e: KeyboardEvent) => { if (e.key === ' ' && (spaced || strip.contains(e.target as Node))) { e.preventDefault(); spaced = false } }
    window.addEventListener('keyup', after, true)
    end(() => window.removeEventListener('keyup', after, true))
    strip.addEventListener('focusout', (e) => { if (carry && !carry.ghost && !strip.contains(e.relatedTarget as Node | null)) drop(true) })

    const busy = () => { touched = performance.now() }
    for (const k of ['pointerdown', 'keydown', 'wheel'] as const) box.addEventListener(k, busy, { passive: true })
    if (ended) finish()
    else {
      for (const p of told) entry(p)
      pick(cur, false)
      if (runs.length === 1) void close()
    }
    },
  })
}
