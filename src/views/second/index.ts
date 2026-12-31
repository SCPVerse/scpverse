// P27. The second account (/second/173): a recorder on the table, a witness behind it, and the official file beside
// them. The witness talks; you stop the tape at the moment that does not match, and point at the line of the file it
// breaks. The witness answers for it. With the three found you say who you believe, and the file is typed again.
import { goPage } from '../../address'
import './second.css'
import { gsap } from 'gsap'
import type { View } from '../../router'
import { put, room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { whenEntered } from '../../ui/gate'
import { record } from '../../ui/game'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { shareCard } from '../../ui/share'
import { cap } from '../../ui/captions'
import { ACCOUNTS, believed } from '../../data/second'
import { scpById } from '../../data/scps'
import { getNote, setNote } from '../../store'
import { bed, hush, note, scratchSound, stampSound, telexTick } from '../../audio/sound'
import { hasSfx, sfx, voice, type Line } from '../../audio/samples'
import { RECORDER, WITNESS } from './art'
import { TAPE } from './lines'

const T = {
  en: { h: 'The second account', slip: 'Listen with the file beside you. When the story does not match it, stop the tape.', go: 'Play the tape', stop: 'Stop here', on: 'Carry on', back: 'Rewind and listen again', file: 'What the file says', src: 'Summary of the SCP Wiki file', made: 'This account is an SCPVerse creation. It is not on the wiki.', ask: 'Which line of the file does this break?', near: 'Something is off right here, but it is another line.', none: 'Nothing. Carry on.', part: 'Sentence {n}', cut: 'marked', out: 'The tape is over, and there is still something in it that does not match.', q: 'So who do you believe?', a: 'The file', b: 'The witness', st: 'Believed', full: 'Open the file', pick: 'Other tapes', then: 'What came of it', where: 'The file on this table was typed again. A note about it stays on the page of SCP-{id}, near the bottom.', see: 'Go to the cell', next: 'Listen to the tape on SCP-{id}', done: 'closed', look: 'Listen again with this line in mind.', wipe: 'Rub out the marks and listen again', by: 'The archive', all: 'The folder is tied up', allL: 'In each of the four you chose whom to believe. A note about it stays on their pages.', side: ['The file was believed.', 'The witness was believed.'], again: 'Untie it and hear them all again', againL: 'The papers come back clean, with nobody believed yet.', keep: 'Take the cover with you' },
  'pt-BR': { h: 'O segundo relato', slip: 'Ouça com a ficha do lado. Quando a história não bater com ela, pare a fita.', go: 'Tocar a fita', stop: 'Parar aqui', on: 'Continuar', back: 'Voltar a fita e ouvir de novo', file: 'O que a ficha diz', src: 'Resumo da ficha na SCP Wiki', made: 'Este relato é criação do SCPVerse. Ele não está na wiki.', ask: 'Com qual linha da ficha isso não bate?', near: 'Tem mesmo algo errado aqui, mas é com outra linha.', none: 'Nada. Pode continuar.', part: 'Frase {n}', cut: 'marcada', out: 'A fita acabou, e ainda tem coisa nela que não bate.', q: 'E aí, em quem você acredita?', a: 'Na ficha', b: 'Na testemunha', st: 'Acreditado', full: 'Abrir a ficha', pick: 'Outras fitas', then: 'O que aconteceu depois', where: 'A ficha desta mesa foi datilografada de novo. Na página do SCP-{id}, lá embaixo, ficou uma nota sobre isso.', see: 'Ir até a cela', next: 'Ouvir a fita sobre o SCP-{id}', done: 'encerrada', look: 'Ouça de novo pensando nesta linha.', wipe: 'Apagar as marcas e ouvir de novo', by: 'O arquivo', all: 'A pasta está amarrada', allL: 'Em cada um dos quatro você escolheu em quem acreditar. Nas páginas deles ficou uma nota sobre isso.', side: ['Acreditaram na ficha.', 'Acreditaram na testemunha.'], again: 'Desamarrar e ouvir todo mundo de novo', againL: 'As folhas voltam limpas, e você decide de novo em quem acreditar.', keep: 'Levar a capa da pasta' },
}
const HERE = [
  tr('Play the tape and stop it when the witness says something that does not match the file.', 'Toque a fita e pare quando a testemunha disser algo que não bate com a ficha.'),
  tr('With the tape stopped, touch the line of the file that does not match. Three sentences do not match.', 'Com a fita parada, toque na linha da ficha que não bateu. Três frases não batem.'),
  tr('Space plays and stops. The left arrow goes back one sentence, and so do the pieces of tape under the recorder.', 'Espaço toca e para. A seta para a esquerda volta uma frase, e os pedaços de fita embaixo do gravador também.'),
  tr('Stopping in the wrong place costs nothing. Every word is written on the screen, with or without sound.', 'Parar no lugar errado não custa nada. Cada palavra aparece escrita, com ou sem som.'),
  tr('In the end you say who you believe, and the file changes. You can change your mind later.', 'No fim você diz em quem acredita, e a ficha muda. Dá para mudar de ideia depois.'),
]

export function secondView(id = '173'): View {
  const acc = ACCOUNTS.find((a) => a.id === id) ?? ACCOUNTS[0]
  const tape = TAPE[acc.id]
  const lines = tape.lines
  const need = lines.filter((x) => x.ans).length
  const scp = scpById(acc.id)
  setHere(...HERE)
  return room(`se se-${acc.id}`, tr(`SCP-${acc.id}, the second account`, `SCP-${acc.id}, o segundo relato`), (main, L, end) => {
    const t = T[L]
    const calm = reducedMotion()
    const small = matchMedia('(max-width: 900px)')
    const told = () => believed(acc.id)
    const factText = (i: number) => {
      const v = told()
      return v && tape.fix[v][0] === i ? tape.fix[v][1][L] : acc.facts[i][L]
    }
    const tabs = () => ACCOUNTS.map((a) => `<a href="/second/${a.id}" ${a === acc ? 'aria-current="page"' : ''}>${a.id}${believed(a.id) ? `<i aria-hidden="true"></i><span class="sr-only">, ${t.done}</span>` : ''}</a>`).join('')
    main.innerHTML = `<section class="tb" aria-label="${t.h}"><header><h1>${t.h}</h1><nav aria-label="${t.pick}">${tabs()}</nav></header>
        <div class="tb-p">${WITNESS[acc.id]}<p class="tb-w">${esc(acc.who[L])}</p></div>
        <div class="tb-t"><div class="tb-r">${RECORDER}<button type="button" class="key"><b></b></button></div>
          <ol class="cut">${lines.map((x, i) => `<li style="flex:${x.t[L].length}"><button type="button" data-n="${i}" disabled><span class="sr-only">${put(t.part, { n: i + 1 })}</span></button></li>`).join('')}</ol>
          <p class="say" aria-live="polite"></p><p class="ask" role="status"></p><button type="button" class="nah" hidden>${t.none}</button></div></section>
      <section class="pg" aria-labelledby="pg-h"><h2 id="pg-h">SCP-${acc.id}</h2><p class="pg-n">${esc(scp.name[L])}</p><h3>${t.file}</h3><ol>${acc.facts.map((_, i) => `<li><button type="button" data-f="${i}" disabled><span>${esc(factText(i))}</span></button><p class="pg-y" hidden></p></li>`).join('')}</ol><p class="pg-s">${t.src}. <a href="${scp.route}">${t.full}</a><br>${t.made}</p></section>
      <div class="se-o"></div>`
    const had = ACCOUNTS.filter((a) => believed(a.id)).length
    if (had) record('second', had)
    const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector<E>(q)!
    const box = $('.tb')
    const say = $('.say')
    const ask = $('.ask')
    const key = $<HTMLButtonElement>('.key')
    const nah = $<HTMLButtonElement>('.nah')
    const mouth = $<SVGElement>('.wt')
    const out = $('.se-o')
    const page = $('.pg')
    const cuts = [...main.querySelectorAll<HTMLButtonElement>('[data-n]')]
    const facts = [...main.querySelectorAll<HTMLButtonElement>('[data-f]')]
    /** Sentences already marked, kept between visits. */
    const found = new Set<number>(getNote<number[]>(`second.${acc.id}.cut`, []).filter((i) => lines[i]?.ans))

    // ---- the tape: which sentence, how far into it, and whether it runs
    let mode: 'new' | 'play' | 'stop' | 'answer' | 'end' | 'choose' | 'told' = 'new'
    let at = 0
    let t0 = 0
    let len = 1
    let far = -1
    let words: HTMLElement[] = []
    let talk: Line | null = null
    let turn = 0
    let entered = false
    let after: (() => void) | null = null
    let hiss: (() => void) | null = null
    const quiet = () => {
      turn++
      talk?.stop()
      talk = null
    }
    const run = (on: boolean) => {
      box.classList.toggle('is-run', on)
      if (!on) {
        hiss?.()
        hiss = null
        mouth.style.setProperty('--m', '0')
      } else if (!hiss && entered)
        hiss = bed((c, o, noise) => {
          const n = noise()
          const f = c.createBiquadFilter()
          const v = c.createGain()
          f.type = 'bandpass'
          f.frequency.value = 4600
          v.gain.value = 0.03
          n.connect(f).connect(v).connect(o)
          n.start()
          return { nodes: [n] }
        })
    }
    const click = () => (hasSfx('botao') ? sfx('botao') : hush({ f: 900, q: 2, dur: 0.05, vol: 0.5 }))
    /** Puts words on the screen and lights them at the pace of the voice, or of a reader. */
    const speak = (text: string, voiceKey: string, then: () => void) => {
      quiet()
      after = then
      say.innerHTML = text.split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ')
      words = [...say.querySelectorAll('span')]
      t0 = performance.now()
      len = 0.9 + text.length / 14
      const mine = turn
      if (entered)
        void voice(voiceKey, { through: 'tape' }).then((l) => {
          if (mine !== turn || !main.isConnected) return l.stop()
          if (!l.on) return
          talk = l
          t0 = performance.now()
          len = l.seconds + 0.5
        })
      run(true)
    }
    const label = () => {
      const run = mode === 'play'
      key.querySelector('b')!.textContent = mode === 'new' ? t.go : run ? t.stop : mode === 'end' ? t.back : t.on
      key.classList.toggle('is-stop', run)
      key.hidden = mode === 'answer' || mode === 'choose' || mode === 'told'
      nah.hidden = mode !== 'stop' || found.has(at)
      box.dataset.mode = page.dataset.mode = mode
      main.classList.toggle('is-stopped', mode === 'stop')
      const point = mode === 'stop' && !found.has(at)
      facts.forEach((f) => (f.disabled = !point))
      cuts.forEach((c, i) => {
        c.disabled = i > far || mode === 'answer' || mode === 'new'
        c.parentElement!.className = `${found.has(i) ? 'is-cut ' : ''}${i === at && mode !== 'new' ? 'is-at ' : ''}${i <= far ? 'is-far' : ''}`
        if (found.has(i) && !c.dataset.cut) {
          c.dataset.cut = '1'
          c.insertAdjacentHTML('beforeend', `<span class="sr-only">, ${t.cut}</span>`)
        }
      })
    }
    const play = (i: number) => {
      if (i >= lines.length) return over()
      at = i
      far = Math.max(far, i)
      mode = 'play'
      ask.textContent = ''
      main.querySelectorAll('.pg li').forEach((l) => l.classList.remove('is-ask'))
      speak(lines[i].t[L], `second.${acc.id}.${i + 1}`, () => play(i + 1))
      label()
    }
    const stop = () => {
      // the hand is slower than the ear: half a second into the next sentence still means the one before
      const x = lines[at - 1]
      if (at > 0 && x.ans && !found.has(at - 1) && !lines[at].ans && performance.now() - t0 < 900) at--
      quiet()
      after = null
      mode = 'stop'
      run(false)
      say.textContent = lines[at].t[L]
      click()
      note({ f: 180, to: 62, dur: 0.22, vol: 0.07 })
      ask.textContent = found.has(at) ? lines[at].say[L] : t.ask
      label()
      if (!found.has(at) && !small.matches) facts[0].focus({ preventScroll: true })
    }
    /** The end of the reel, with something still in it. */
    const over = () => {
      quiet()
      after = null
      run(false)
      hush({ f: 1500, to: 300, dur: 0.4, vol: 0.14 })
      cap(tr('the tape runs out', 'a fita acaba'))
      if (found.size >= need) return choose()
      mode = 'end'
      say.textContent = lines[lines.length - 1].t[L]
      ask.textContent = t.out
      label()
    }
    const mark = (i: number, fresh: boolean) => {
      const f = lines[i].f!
      const li = facts[f].parentElement!
      li.classList.add('is-off')
      const y = li.querySelector<HTMLElement>('.pg-y')!
      y.hidden = false
      y.textContent = `“${lines[i].t[L]}”`
      if (fresh && !calm) gsap.from(y, { opacity: 0, x: -14, duration: 0.5 })
    }
    const point = (f: number) => {
      const x = lines[at]
      if (!x.ans) {
        ask.textContent = x.say[L]
        help.miss()
        note({ f: 392, dur: 0.09, vol: 0.04 })
        return
      }
      if (x.f !== f) {
        ask.textContent = t.near
        help.miss()
        note({ f: 330, dur: 0.09, vol: 0.04 })
        return
      }
      found.add(at)
      help.ok()
      setNote(`second.${acc.id}.cut`, [...found])
      if (hasSfx('caneta')) sfx('caneta')
      else scratchSound()
      mark(at, true)
      mode = 'answer'
      ask.textContent = x.say[L]
      label()
      const i = at
      window.setTimeout(() => {
        if (!main.isConnected || mode !== 'answer') return
        speak(x.ans![L], `second.${acc.id}.${i + 1}r`, () => play(i + 1))
        if (small.matches) box.scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' })
      }, calm ? 1200 : 1900)
    }
    /** The three are marked: whose word goes into the file. */
    const choose = () => {
      quiet()
      after = null
      mode = 'choose'
      run(false)
      label()
      say.textContent = acc.end[L]
      if (entered) void voice(`second.${acc.id}.end`).then((l) => (mode === 'choose' && main.isConnected ? undefined : l.stop()))
      ask.innerHTML = `<b>${t.q}</b><span role="group" aria-label="${t.q}"><button type="button" data-v="a">${t.a}</button><button type="button" data-v="b">${t.b}</button></span>`
      if (small.matches) box.scrollIntoView({ block: 'start', behavior: calm ? 'instant' : 'smooth' })
      ask.querySelector('button')!.focus({ preventScroll: true })
    }
    /** The line that changes: the old one is struck, the new one is typed under it. */
    const retype = (v: 'a' | 'b', fresh: boolean) => {
      facts.forEach((f, i) => {
        f.querySelector('span')!.textContent = acc.facts[i][L]
        f.parentElement!.classList.remove('is-new')
      })
      const [i, text] = tape.fix[v]
      const li = facts[i].parentElement!
      const el = facts[i].querySelector('span')!
      li.classList.add('is-new')
      el.innerHTML = `<s>${esc(acc.facts[i][L])}</s> <ins></ins>`
      const ins = el.querySelector('ins')!
      if (!fresh || calm) return void (ins.textContent = text[L])
      ins.innerHTML = `<span class="sr-only">${esc(text[L])}</span><span aria-hidden="true"></span>`
      const s = ins.lastElementChild!
      let k = 0
      const id = window.setInterval(() => {
        s.textContent = text[L].slice(0, (k += 2))
        telexTick()
        if (k >= text[L].length) clearInterval(id)
      }, 55)
      end(() => clearInterval(id))
      li.scrollIntoView({ block: 'center', behavior: 'smooth' })
    }
    const wipe = (who: string[]) =>
      who.forEach((x) => {
        setNote(`second.${x}.cut`, [])
        setNote(`second.${x}.who`, '')
      })
    const settle = (v: 'a' | 'b', fresh: boolean) => {
      mode = 'told'
      label()
      say.textContent = acc.end[L]
      ask.innerHTML = `<b>${t.st}: ${v === 'a' ? t.a : t.b}</b>`
      retype(v, fresh)
      page.querySelector('.stp')?.remove()
      if (v === 'a') page.insertAdjacentHTML('beforeend', `<span class="stp">${t.st}</span>`)
      box.querySelector('.stp')?.remove()
      if (v === 'b') $('.tb-p').insertAdjacentHTML('beforeend', `<span class="stp">${t.st}</span>`)
      const go = ACCOUNTS.find((a) => !believed(a.id))
      out.innerHTML = `<div class="se-r"><h2>${t.then}</h2><p>${esc(acc.after[v][L])}</p><p class="se-rw">${put(t.where, { id: acc.id })}</p><div>${go ? `<a href="/second/${go.id}">${put(t.next, { id: go.id })}</a>` : ''}<a href="${scp.route}">${t.see}</a><button type="button" data-wipe>${t.wipe}</button></div></div>`
      out.querySelector('[data-wipe]')!.addEventListener('click', () => {
        wipe([acc.id])
        redo()
      })
      if (go) return
      out.insertAdjacentHTML('beforeend', `<section class="se-z" aria-labelledby="se-z"><svg viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 22C120 8 220 32 300 20S480 10 600 24"/></svg><h2 id="se-z">${t.all}</h2><p>${t.allL}</p><ul>${ACCOUNTS.map((a) => `<li><b>SCP-${a.id}</b> <span>${t.side[believed(a.id) === 'a' ? 0 : 1]}</span></li>`).join('')}</ul><p class="se-zl">${t.againL}</p><div><button type="button" data-all>${t.again}</button><button type="button" data-save>${t.keep}</button></div></section>`)
      out.querySelector('[data-all]')!.addEventListener('click', () => {
        wipe(ACCOUNTS.map((a) => a.id))
        if (acc === ACCOUNTS[0]) redo()
        else goPage(`/second/${ACCOUNTS[0].id}`)
      })
      out.querySelector('[data-save]')!.addEventListener('click', () => void shareCard({ file: 'scpverse-segundo-relato', title: t.h, big: t.all, colors: ['#2338c4', '#ffffff', '#ffe97a'], rows: ACCOUNTS.map((a) => [`SCP-${a.id}`, t.side[believed(a.id) === 'a' ? 0 : 1]]), art: folder }))
    }
    /** Four pairs of papers; the one you believed lies on top. */
    const folder = (c: CanvasRenderingContext2D, w: number, h: number) => {
      c.fillStyle = '#121d6b'
      c.fillRect(0, 0, w, h)
      ACCOUNTS.forEach((a, i) => {
        const x = w * (0.14 + i * 0.24)
        const paper = (col: string, dx: number, dy: number, r: number) => {
          c.save()
          c.translate(x + dx, h * 0.52 + dy)
          c.rotate(r)
          c.fillStyle = col
          c.fillRect(-88, -130, 176, 260)
          c.fillStyle = 'rgb(18 29 107 / 0.45)'
          for (let k = 0; k < 7; k++) c.fillRect(-66, -92 + k * 30, 132 - ((k * 37) % 60), 7)
          c.restore()
        }
        const file = believed(a.id) === 'a'
        paper(file ? '#ffe97a' : '#f4f4f0', 26, -26, 0.14)
        paper(file ? '#f4f4f0' : '#ffe97a', -10, 14, -0.07)
        c.strokeStyle = '#ff3b48'
        c.lineWidth = 7
        c.beginPath()
        c.moveTo(x - 60, h * 0.42)
        c.quadraticCurveTo(x, h * 0.62, x + 70, h * 0.4)
        c.stroke()
      })
    }
    const redo = () => {
      found.clear()
      quiet()
      after = null
      out.innerHTML = ''
      main.querySelectorAll('.stp').forEach((e) => e.remove())
      cuts.forEach((c) => {
        delete c.dataset.cut
        c.lastElementChild!.previousElementSibling && c.lastElementChild!.remove()
      })
      facts.forEach((f, i) => {
        f.querySelector('span')!.textContent = acc.facts[i][L]
        f.parentElement!.className = ''
        f.parentElement!.querySelector<HTMLElement>('.pg-y')!.hidden = true
      })
      main.querySelector('header nav')!.innerHTML = tabs()
      scrollTo({ top: 0, behavior: 'instant' })
      open()
      key.focus({ preventScroll: true })
    }
    /** The table as you find it. */
    const open = () => {
      at = 0
      far = found.size ? lines.length - 1 : -1
      mode = 'new'
      run(false)
      say.textContent = ''
      ask.textContent = t.slip
      label()
    }

    const help = stuck(() => {
      const x = lines.find((l, i) => l.ans && !found.has(i))
      if (!x) return
      const li = facts[x.f!].parentElement!
      main.querySelectorAll('.pg li').forEach((l) => l.classList.remove('is-ask'))
      li.dataset.ask = t.look
      li.classList.add('is-ask')
      if (mode === 'stop' || mode === 'end') ask.textContent += ` ${t.look} “${acc.facts[x.f!][L]}”`
      scratchSound()
    }, { after: 25, times: 5, when: () => mode === 'stop' || mode === 'end' })
    end(help.stop)

    const press = () => {
      if (mode === 'play') return stop()
      click()
      if (mode === 'new') play(0)
      else if (mode === 'stop') play(at + 1)
      else if (mode === 'end') {
        for (let k = 0; k < 9; k++) hush({ f: 1700 + k * 160, q: 3, dur: 0.07, vol: 0.12, at: k * 0.07 })
        play(0)
      }
    }
    key.addEventListener('click', press)
    nah.addEventListener('click', () => {
      press()
      key.focus({ preventScroll: true })
    })
    cuts.forEach((c, i) => c.addEventListener('click', () => {
      if (mode === 'choose' || mode === 'told') return
      hush({ f: 2400, to: 1500, q: 3, dur: 0.2, vol: 0.14 })
      play(i)
    }))
    facts.forEach((f, i) => f.addEventListener('click', () => mode === 'stop' && point(i)))
    ask.addEventListener('click', (e) => {
      const v = (e.target as HTMLElement).closest<HTMLElement>('[data-v]')?.dataset.v as 'a' | 'b' | undefined
      if (!v) return
      quiet()
      setNote(`second.${acc.id}.who`, v)
      record('second', ACCOUNTS.filter((a) => believed(a.id)).length)
      main.querySelector('header nav')!.innerHTML = tabs()
      settle(v, true)
      if (hasSfx('carimbo')) sfx('carimbo')
      else stampSound()
      if (!calm) {
        gsap.from(main.querySelector('.stp'), { scale: 1.7, opacity: 0, duration: 0.22, ease: 'power3.in' })
        gsap.from(out.querySelector('.se-r'), { opacity: 0, y: 24, duration: 0.6, delay: 0.6 })
      }
      focusEnd(out.querySelector<HTMLElement>('.se-r')!)
      window.setTimeout(() => out.isConnected && out.querySelector('.se-r')!.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }), calm ? 2500 : 5000 + tape.fix[v][1][L].length * 27)
    })
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.mn-p:not([hidden]), dialog[open]')) return
      const el = e.target as HTMLElement
      if (e.code === 'Space' && !el.closest?.('button, a, input') && !key.hidden) {
        e.preventDefault()
        if (!e.repeat) press()
      } else if (e.key === 'ArrowLeft' && (mode === 'play' || mode === 'stop' || mode === 'end')) play(Math.max(0, mode === 'end' ? lines.length - 1 : at - 1))
    }
    addEventListener('keydown', onKey)
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!after) return
      const k = (performance.now() - t0) / 1000 / len
      const n = Math.ceil(Math.min(1, k * 1.08) * words.length)
      words.forEach((w, i) => w.classList.toggle('on', i < n))
      const live = k < 0.93
      if (!calm) mouth.style.setProperty('--m', live ? String(Math.abs(Math.sin(performance.now() / 78)) * (0.45 + Math.abs(Math.sin(performance.now() / 310)) * 0.55)) : '0')
      if (k >= 1 && !document.hidden && !document.querySelector('.mn-p:not([hidden])')) {
        const f = after
        after = null
        f()
      }
    }
    raf = requestAnimationFrame(tick)
    end(() => {
      cancelAnimationFrame(raf)
      removeEventListener('keydown', onKey)
      after = null
      quiet()
      run(false)
    })
    void whenEntered().then(() => (entered = true))
    found.forEach((i) => mark(i, false))
    const v = told()
    if (v) {
      lines.forEach((x, i) => x.ans && (found.add(i), mark(i, false)))
      far = lines.length - 1
      settle(v, false)
    } else open()
  })
}
