// SCP-895 (M12): one room, seen twice. Through the glass there is a closed oak coffin and nothing else, ever.
// The camera shows the same room and is wrong about it, more so the closer it gets. You pull the frame between
// the two, push the camera along its rail, sign for the last stretch, and the guard cuts the signal for you.
// The room is one three.js scene. The glass side never changes, so it is drawn once and kept; only the camera's
// picture is drawn again, at the pace of a cheap camera. In calm mode (or
// without WebGL) the camera half is written down instead. No faces, no gore, no sudden cuts: every change fades in.
import './style.css'
import { esc, scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { focusEnd, setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { onCalm, reducedMotion } from '../../ui/calm'
import { hush, note } from '../../audio/sound'
import { hush as shush, loop as around, sfx, voice } from '../../audio/samples'
import type { Lang } from '../../i18n'
import { build, type Dist, DISTS, type Room, TRUE, type Wrong } from './chamber'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const HERE = [
  x('Look at the same room through the glass and through the camera, and compare.', 'Olhe a mesma sala pelo vidro e pela câmera, e compare.'),
  x('Drag the frame in the middle, or use the two buttons. On a keyboard, the arrow keys move it.', 'Arraste a divisória do meio, ou use os dois botões. No teclado, as setas movem ela.'),
  x('The camera can move closer: 50, 10 and 5 metres. The closer it is, the worse the picture gets, and the longer it stays wrong.', 'A câmera pode chegar mais perto: 50, 10 e 5 metros. Quanto mais perto, pior a imagem, e por mais tempo.'),
  x('Past the red line on the rail it takes two signatures. At 5 metres the guard cuts the signal for you after a few seconds.', 'Depois da linha vermelha do trilho, só com duas assinaturas. A 5 metros, a guarda corta o sinal por você depois de alguns segundos.'),
]
const T = {
  en: {
    glass: 'Through the glass', cam: 'Through the camera', split: 'Frame between the glass and the camera', half: 'half and half', rail: 'Camera distance', by: 'The guard, over the intercom',
    room: 'A quiet room with rose-coloured walls, two candles and a carved oak coffin, closed.', said: 'The camera', none: 'No signal', on: 'The camera is on.', shot: 'Camera 1',
    hello: 'It is a closed coffin. The camera says otherwise. Pull the frame and see.', look: 'There is nothing here. Look with your eyes.',
    pull: 'You can pull it. The frame slides both ways.', push: 'The camera runs on the rail down there. I would leave it where it is.', wait: 'Past the red line it takes two level 3 signatures.', near: 'I have been in there many times. It is only a coffin.',
    slip: 'Camera past the red line', one: 'Level 3. The person who signed no longer works here.', two: 'Level 3. Sign here', go: 'Send the camera in', stay: 'Leave it here', slipSay: 'The first signature was already there when I started.',
    shift: 'My shift is four hours. They made it shorter because of this one.',
    cut: 'That is enough. I am cutting it.', after: 'I switched it off. You can look again.', log: 'The guard’s logbook', a: 'The camera showed', b: 'I saw', shut: 'A closed coffin.', again: 'Switch the camera back on', foot: 'Signal cut by me. The person watching goes for evaluation.', zoom: { 50: '12× zoom', 10: '2× zoom', 5: 'no zoom' },
  },
  'pt-BR': {
    glass: 'Pelo vidro', cam: 'Pela câmera', split: 'Divisória entre o vidro e a câmera', half: 'metade de cada', rail: 'Distância da câmera', by: 'Quem está de guarda, pelo interfone',
    room: 'Uma sala quieta, de paredes cor-de-rosa, com duas velas e um caixão de carvalho entalhado, fechado.', said: 'A câmera', none: 'Sem sinal', on: 'A câmera está ligada.', shot: 'Câmera 1',
    hello: 'É um caixão fechado. A câmera diz outra coisa. Puxe a divisória e veja.', look: 'Aqui não tem nada. Olhe com os olhos.',
    pull: 'Pode puxar. A divisória corre para os dois lados.', push: 'A câmera anda no trilho aí embaixo. Eu deixaria onde está.', wait: 'Depois da linha vermelha, só com duas assinaturas de nível 3.', near: 'Já entrei aí dentro muitas vezes. É só um caixão.',
    slip: 'Câmera depois da linha vermelha', one: 'Nível 3. Quem assinou não trabalha mais aqui.', two: 'Nível 3. Assine aqui', go: 'Mandar a câmera', stay: 'Deixar onde está', slipSay: 'A primeira assinatura já estava aí quando eu entrei.',
    shift: 'Meu turno é de quatro horas. Encurtaram por causa deste aqui.',
    cut: 'Já chega. Vou cortar.', after: 'Desliguei. Pode olhar de novo.', log: 'Caderno da guarda', a: 'A câmera mostrou', b: 'Eu vi', shut: 'Um caixão fechado.', again: 'Religar a câmera', foot: 'Sinal cortado por mim. Quem estava assistindo segue para avaliação.', zoom: { 50: 'zoom de 12×', 10: 'zoom de 2×', 5: 'sem zoom' },
  },
}
interface Beat {
  id: 'still' | 'clock' | 'shadows' | 'lid' | 'turn' | 'long' | 'dark'
  /** Where the camera has to be, and for how many seconds you have to have watched there. */
  at: Dist
  t: number
  /** What the camera shows, for calm mode and for whoever listens. */
  cam: Text
  /** What the guard answers. */
  say: Text
  /** What the guard says when you go back to the glass to check. */
  see?: Text
  /** Short, for the logbook. */
  log?: Text
}
const BEATS: Beat[] = [
  { id: 'still', at: 50, t: 0.4, cam: x('A closed coffin and two candles, in grey. The picture hisses a little.', 'Um caixão fechado e duas velas, em cinza. A imagem chia um pouco.'), say: x('There is nothing here. Look with your eyes.', 'Aqui não tem nada. Olhe com os olhos.') },
  { id: 'clock', at: 50, t: 5, cam: x('The clock on the picture went past 60 seconds and kept counting.', 'O relógio da imagem passou dos 60 segundos e continuou contando.'), say: x('My watch is fine. I have just looked at it.', 'O meu relógio está certo. Acabei de olhar.'), see: x('See? On this side a minute still has sixty seconds.', 'Viu? Deste lado, um minuto ainda tem sessenta segundos.'), log: x('A minute that did not end.', 'Um minuto que não acabava.') },
  { id: 'shadows', at: 10, t: 0.8, cam: x('There is a large shadow on the wall. It goes and comes back. Nothing in the room is casting it.', 'Tem uma sombra grande na parede. Ela some e volta. Nada na sala está fazendo essa sombra.'), say: x('The wall is clean. It is only wallpaper.', 'A parede está limpa. É só papel de parede.'), see: x('See? A clean wall. The camera is the only one who sees it.', 'Viu? Parede limpa. Só a câmera enxerga aquilo.'), log: x('A shadow on the wall.', 'Uma sombra na parede.') },
  { id: 'lid', at: 10, t: 6, cam: x('The lid is not quite shut.', 'A tampa não está bem fechada.'), say: x('It is shut. I am looking at it.', 'Está fechada. Estou olhando para ela.'), see: x('See? Shut. All the seals are whole.', 'Viu? Fechada. Os lacres estão todos inteiros.'), log: x('A lid not quite shut.', 'Uma tampa mal fechada.') },
  { id: 'turn', at: 5, t: 0.8, cam: x('The coffin is facing the other way.', 'O caixão está virado para o outro lado.'), say: x('It has not moved.', 'Ele não saiu do lugar.'), see: x('See? The same as before. Nobody has touched it.', 'Viu? Do mesmo jeito. Ninguém encostou nele.'), log: x('A coffin facing the other way.', 'Um caixão virado para o outro lado.') },
  { id: 'long', at: 5, t: 5, cam: x('The far wall is further away than before, and still going.', 'A parede do fundo está mais longe do que antes, e continua indo.'), say: x('Eight paces to the wall. It has always been eight.', 'São oito passos até a parede. Sempre foram oito.'), see: x('See? The wall is where it always was.', 'Viu? A parede está onde sempre esteve.'), log: x('A room with no end.', 'Uma sala sem fim.') },
  { id: 'dark', at: 5, t: 9, cam: x('The walls are running dark. The lid is open and there is only black inside.', 'As paredes escorrem, escuras. A tampa está aberta, e dentro só tem preto.'), say: x('It is dry. It is shut. That is enough.', 'Está seco. Está fechado. Já chega.'), see: x('See? Dry. You can breathe.', 'Viu? Seco. Pode respirar.'), log: x('Walls running dark.', 'Paredes escorrendo.') },
]
const CUT_AT = 14

// ------------------------------------------------------------------ the page
/** The camera's hiss, louder the more of it you see. */
let hiss: GainNode | null = null

const SCRIBBLE = ['M6 34c8-22 18-26 16-8-2 14-10 16-6 2 5-18 16-16 15-4-1 10 7 8 10 0 3-9 9-7 8 0s6 8 10 0c4-10 12-10 11-1s9 8 13-1c4-8 12-6 11 1s14 6 34-6', 'M8 30c10-26 24-24 16-4-6 14 6 14 14-2s14-14 10 0 10 12 16-2 14-10 11 0 14 8 20-2 16-4 28 0']
const scribble = (k: number) => `<svg viewBox="0 0 150 46" aria-hidden="true"><path d="${SCRIBBLE[k]}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`

function mount(ctx: PageCtx) {
  const { main, L } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const stage = $('.v')
  const grip = $('.v-g')
  const sayEl = $('.v-say')
  const words = $('.v-txt')
  const clock = $('.v-clk')
  const slip = $('.v-slip')
  const book = $('.v-log')
  let room: Room | null = null
  let gone = false
  let calm = reducedMotion()

  let cut = 0.7
  let goal = 0.7
  let aside = 0
  let dist: Dist = 50
  let signed = false
  let mode: 'run' | 'cut' | 'end' = 'run'
  let seen: Record<Dist, number> = { 50: 0, 10: 0, 5: 0 }
  let shown: Beat[] = []
  let touched = false
  let met = false
  const wrong: Wrong = { ...TRUE }
  const has = (id: Beat['id']) => shown.some((b) => b.id === id)

  /** Somebody is talking: nothing else goes wrong until the sentence is over. */
  let talking = 0
  const speak = (t: string, key: string) => {
    if (sayEl.textContent === t) return
    sayEl.textContent = t
    // the intercom clicks first
    sfx('botao', { vol: 0.14, rate: 1.2, pan: -0.4 })
    const id = ++talk
    talking = id
    void voice(`895.${key}`, { through: 'phone', vol: 0.75, pan: -0.25 }).then((v) => {
      if (gone) return v.stop()
      if (!v.on) return void (talking === id && (talking = 0))
      void v.done.then(() => talking === id && (talking = 0))
    })
  }
  let talk = 0
  /** Back at the glass after something went wrong on the picture: the guard says what is really there. */
  const checked = new Set<Beat>()
  const compare = () => {
    const b = shown[shown.length - 1]
    if (mode !== 'run' || goal < 0.8 || !b?.see || checked.has(b)) return
    checked.add(b)
    ctx.later(700, () => mode === 'run' && goal > 0.8 && speak(b.see![L], `${b.id}-see`))
  }

  // ---- the frame between the two
  const paintCut = () => {
    stage.style.setProperty('--cut', `${(cut * 100).toFixed(2)}%`)
    const n = Math.round(goal * 100)
    grip.setAttribute('aria-valuenow', String(n))
    grip.setAttribute('aria-valuetext', n > 85 ? s.glass : n < 15 ? s.cam : s.half)
    main.querySelectorAll<HTMLElement>('[data-cut]').forEach((b) => b.setAttribute('aria-pressed', String(Math.abs(goal - Number(b.dataset.cut)) < 0.12)))
    if (hiss) hiss.gain.setTargetAtTime(mode === 'run' ? (1 - cut) * (0.05 + wrong.noise * 0.05) : 0.0001, hiss.context.currentTime, 0.12)
  }
  const pull = (v: number, now = false) => {
    if (mode !== 'run') return
    // the round handle always stays on the glass
    const edge = Math.max(0.06, 38 / stage.clientWidth)
    goal = Math.max(edge, Math.min(1 - edge, v))
    if (now || calm) cut = goal
    if (!touched) {
      touched = true
      stage.classList.add('is-met')
    }
    if (goal < 0.6 && !met) {
      met = true
      $('.v-rail').classList.add('is-on')
    }
    paintCut()
    compare()
  }
  let from = 0
  grip.addEventListener('pointerdown', (e) => {
    if (mode !== 'run') return
    e.preventDefault()
    grip.focus({ preventScroll: true })
    grip.setPointerCapture(e.pointerId)
    const r = stage.getBoundingClientRect()
    from = e.clientX - r.left - cut * r.width
    stage.classList.add('is-drag')
    hush({ f: 480, to: 700, type: 'lowpass', dur: 0.25, vol: 0.16 })
  })
  grip.addEventListener('pointermove', (e) => {
    if (!grip.hasPointerCapture(e.pointerId)) return
    const r = stage.getBoundingClientRect()
    pull((e.clientX - r.left - from) / r.width, true)
  })
  const drop = () => stage.classList.remove('is-drag')
  grip.addEventListener('pointerup', drop)
  grip.addEventListener('pointercancel', drop)
  grip.addEventListener('keydown', (e) => {
    const d = { ArrowLeft: -0.08, ArrowDown: -0.08, ArrowRight: 0.08, ArrowUp: 0.08, Home: -1, End: 1 }[e.key]
    if (!d) return
    e.preventDefault()
    pull(goal + d)
  })

  // ---- the rail
  const paintRail = () => {
    main.querySelectorAll<HTMLElement>('[data-d]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.d) === dist)))
    $('.v-tag').innerHTML = `<b>${s.shot} · </b>${dist} m · ${s.zoom[dist]}`
  }
  const roll = (d: Dist) => {
    if (mode !== 'run' || d === dist) return
    if (d === 5 && !signed) return ask()
    dist = d
    slip.hidden = true
    paintRail()
    sfx('engrenagem', { vol: 0.16, rate: 0.8, pan: 0.3 })
    cap(x('a small motor on a rail', 'um motorzinho no trilho'), 0.3)
    if (goal > 0.6) pull(0.3)
    if (d === 5) {
      speak(s.near, 'near')
      // the paper is gone, and the button on it had the focus
      main.querySelector<HTMLElement>('[data-d="5"]')?.focus({ preventScroll: true })
    }
    help.ok()
  }
  // ---- the paper for the last stretch
  const ask = () => {
    if (!slip.hidden) return
    slip.innerHTML = `<h2>${s.slip}</h2><div class="v-sig"><span class="v-ink">${scribble(0)}</span><small>${s.one}</small></div>
      <button type="button" class="v-sig" data-sign><span class="v-ink"></span><small>${s.two}</small></button>
      <div class="v-slb"><button type="button" data-go disabled>${s.go}</button><button type="button" data-stay>${s.stay}</button></div>`
    slip.hidden = false
    speak(s.slipSay, 'slip')
    sfx('papel', { vol: 0.25 })
    slip.querySelector<HTMLElement>('[data-sign]')!.focus({ preventScroll: true })
  }
  const sign = (b: HTMLButtonElement) => {
    if (signed) return
    signed = true
    b.querySelector('.v-ink')!.innerHTML = scribble(1)
    b.classList.add('is-signed')
    sfx('caneta', { vol: 0.3 })
    cap(x('a pen on paper', 'uma caneta no papel'))
    const go = slip.querySelector<HTMLButtonElement>('[data-go]')!
    go.disabled = false
    go.focus({ preventScroll: true })
  }

  // ---- what the camera gets wrong
  const tellCam = () => {
    const b = shown[shown.length - 1]
    words.textContent = mode === 'cut' ? s.none : b ? `${s.said}: ${b.cam[L]}` : s.on
  }
  const beat = (b: Beat) => {
    shown.push(b)
    tellCam()
    ctx.later(calm ? 900 : 1700, () => mode === 'run' && shown[shown.length - 1] === b && speak(b.say[L], b.id === 'still' ? 'look' : b.id))
    if (b.id !== 'still') note({ f: b.at === 5 ? 62 : 82, dur: 2.6, vol: 0.05, attack: 0.9, pan: 0.3 })
  }
  let counted = 0
  /** Seconds each wrong thing has been on the picture. */
  const age: Partial<Record<Beat['id'], number>> = {}
  const stamp = () => {
    // 03:12:55 and on. Once the clock goes wrong it stops believing in minutes
    const n = 55 + Math.floor(counted)
    const odd = has('clock')
    const sec = odd ? n : n % 60
    const now = `03:${String(12 + (odd ? 0 : Math.floor(n / 60))).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
    if (now !== clock.textContent) clock.textContent = now
  }
  const logic = (dt: number) => {
    const away = document.hidden || !onScreen || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])')
    if (away || mode !== 'run') return
    if (cut > 0.66) return
    counted += dt * (has('clock') && Math.sin(counted * 0.9) > 0.55 ? 0.25 : 1)
    stamp()
    if (!slip.hidden) return
    seen[dist] += dt
    const due = BEATS.find((b) => !shown.includes(b) && (b.at > dist || (b.at === dist && b.t <= seen[dist])))
    // one at a time, with room to look at each
    if (due && !talking && (!shown.length || last > (due.at > dist ? 0.2 : 2.4))) {
      last = 0
      beat(due)
    }
    last += dt
    if (dist === 5 && seen[5] > CUT_AT && has('dark') && !talking) finish()
  }
  let last = 0
  const drift = (dt: number) => {
    if (mode === 'run') shown.forEach((b) => (age[b.id] = (age[b.id] ?? 0) + dt))
    // how long and how often follow the distance: a moment at 50 metres, most of the time at 10, always at 5
    const now = (id: Beat['id'], on: number, every: number) => dist === 5 || (age[id] ?? 0) % every < on
    const go = (k: keyof Wrong, to: number, sec: number) => {
      const d = to - wrong[k]
      wrong[k] = calm ? to : Math.abs(d) < 0.0005 ? to : wrong[k] + Math.sign(d) * Math.min(Math.abs(d), dt / sec)
    }
    // near things are only wrong while the camera is near them
    const near = (id: Beat['id'], d: Dist) => has(id) && dist <= d
    go('shadows', near('shadows', 10) && now('shadows', 9, 14) ? 1 : 0, 3.5)
    go('lid', near('dark', 5) ? 0.62 : near('lid', 10) && now('lid', 8, 12) ? 0.17 : 0, 9)
    go('turn', near('turn', 5) ? 1 : 0, 2.4)
    go('long', near('long', 5) ? 1 : 0, 6)
    go('drip', near('dark', 5) ? 1 : 0, 5)
    go('noise', dist === 5 ? 1 : dist === 10 ? 0.5 : has('clock') && now('clock', 1.6, 10) ? 0.6 : 0.12, 3)
  }

  // ---- the end: he cuts it, and the room is still there
  const finish = () => {
    if (mode !== 'run') return
    mode = 'cut'
    speak(s.cut, 'cut')
    sfx('alavanca', { vol: 0.3 })
    cap(x('a switch, and the hiss stops', 'um interruptor, e o chiado para'))
    stage.classList.add('is-cut')
    $('.v-rail').classList.remove('is-on')
    tellCam()
    paintCut()
    ctx.later(2300, () => {
      goal = 1
      if (calm) cut = 1
      paintCut()
    })
    ctx.later(calm ? 2900 : 4600, () => {
      mode = 'end'
      Object.assign(wrong, TRUE)
      stage.classList.add('is-end')
      speak(s.after, 'after')
      const rows = shown.filter((b) => b.log).map((b) => `<tr><td>${b.log![L]}</td><td>${s.shut}</td></tr>`).join('')
      book.innerHTML = `<h2>${s.log}</h2><table><thead><tr><th scope="col">${s.a}</th><th scope="col">${s.b}</th></tr></thead><tbody>${rows}</tbody></table><p>${s.foot}</p>`
      book.hidden = false
      main.classList.add('has-log')
      sfx('papel-grande', { vol: 0.2 })
      focusEnd(book)
    })
  }
  const again = () => {
    mode = 'run'
    signed = false
    dist = 50
    seen = { 50: 0, 10: 0, 5: 0 }
    shown = []
    checked.clear()
    counted = last = 0
    Object.keys(age).forEach((k) => delete age[k as Beat['id']])
    Object.assign(wrong, TRUE)
    book.hidden = true
    main.classList.remove('has-log')
    stage.classList.remove('is-cut', 'is-end')
    $('.v-rail').classList.add('is-on')
    sfx('alavanca', { vol: 0.25, rate: 1.1 })
    paintRail()
    stamp()
    tellCam()
    cut = 0.94
    pull(0.5)
    speak(s.look, 'look')
    grip.focus({ preventScroll: true })
  }

  main.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('button')
    if (!b) return
    if (b.dataset.cut) pull(Number(b.dataset.cut))
    else if (b.dataset.d) roll(Number(b.dataset.d) as Dist)
    else if (b.matches('[data-sign]')) sign(b)
    else if (b.matches('[data-go]')) roll(5)
    else if (b.matches('[data-stay]')) {
      slip.hidden = true
      signed = false
      speak(s.look, 'look')
      main.querySelector<HTMLElement>(`[data-d="${dist}"]`)?.focus({ preventScroll: true })
    } else if (b.matches('[data-again]')) again()
  })
  slip.addEventListener('keydown', (e) => e.key === 'Escape' && slip.querySelector<HTMLElement>('[data-stay]')?.click())

  // ---- somebody does not know what to do: he presses the intercom again
  const help = stuck((n) => {
    if (!touched) {
      stage.classList.remove('is-hint')
      void stage.offsetWidth
      stage.classList.add('is-hint')
      return speak(s.pull, 'pull')
    }
    if (n === 3) return speak(s.shift, 'shift')
    const k = !slip.hidden || dist === 10 ? 'wait' : dist === 50 && met ? 'push' : 'look'
    speak(s[k], k)
  }, { times: 4, after: 20, when: () => mode === 'run' && (!touched || cut > 0.66 || dist !== 5) })
  ctx.onEnd(help.stop)

  // ---- time
  // his side: air a hundred metres down, and two wicks. The hiss of the picture is in scene()
  const air = [around('ventilacao', 0.07, { rate: 0.7 }), around('fogo', 0.03, { rate: 0.9 })]
  ctx.onEnd(() => (shush(), air.forEach((l) => l.stop())))
  let onScreen = true
  const io = new IntersectionObserver((e) => (onScreen = e[e.length - 1].isIntersecting))
  io.observe(stage)
  const setCalm = () => {
    calm = reducedMotion()
    stage.classList.toggle('is-words', calm || !room)
  }
  ctx.onEnd(onCalm(setCalm))
  let raf = 0
  let prev = performance.now()
  const t0 = prev
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop)
    const dt = Math.min(0.1, (now - prev) / 1000)
    prev = now
    logic(dt)
    if (Math.abs(goal - cut) > 0.0005) {
      cut += (goal - cut) * (1 - Math.exp(-dt * (mode === 'run' ? 6 : 1.8)))
      if (Math.abs(goal - cut) < 0.001) cut = goal
      paintCut()
    }
    drift(dt)
    const over = mode === 'end' && innerWidth > 720 ? 1 : 0
    aside = calm ? over : aside + (over - aside) * (1 - Math.exp(-dt * 2.4))
    if (onScreen && room) room.frame({ t: (now - t0) / 1000, dt, cut, aside, wrong, dist, camera: !calm && mode === 'run', calm })
  }
  ctx.onEnd(() => {
    gone = true
    cancelAnimationFrame(raf)
    io.disconnect()
    room?.end()
  })
  paintCut()
  paintRail()
  stamp()
  tellCam()
  setCalm()
  raf = requestAnimationFrame(loop)
  // the words first, the room a moment later
  ctx.later(40, () => {
    if (gone) return
    const built = build($<HTMLCanvasElement>('.v canvas'))
    stage.classList.toggle('is-flat', !built)
    void Promise.resolve(built?.ready).then(() => {
      if (gone) return built?.end()
      room = built
      setCalm()
      stage.classList.add('is-in')
    })
  })
  void ctx.entered.then(() => ctx.later(500, () => speak(s.hello, 'hello')))
}

/** Without WebGL: the same quiet room, cut out of paper. */
const FLAT = '<svg class="v-flat" viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#b0485f" d="M0 0h800v290H0z"/><path fill="#ecd3b4" d="M0 290h800v70H0z"/><path fill="#c9a08c" d="M0 360h800v140H0z"/><path fill="#f3dfc6" d="M190 348h420v66H190z"/><path fill="#8b5325" d="M240 298l90 18h230l18-28v48l-18 28H330l-90-22z"/><path fill="#c8893f" d="M234 296l86-28h240l22 18-20 28H328z"/><path fill="#a96c2e" d="M288 294l44-15h214l14 9-12 13H336z"/><path fill="#e0b04c" d="M150 230h12v150h-12zM638 230h12v150h-12z"/><path fill="#fff3da" d="M149 190h14v40h-14zM637 190h14v40h-14z"/><path fill="#ffe7a8" d="M156 160q10 16 0 28-10-12 0-28zM644 160q10 16 0 28-10-12 0-28z"/></svg>'
const CARD = `<svg class="v-card" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#1a1e1d" d="M0 0h400v300H0z"/>${['#c9d1cd', '#aab3ae', '#8c9591', '#6f7774', '#535a58', '#383e3c'].map((c, i) => `<path fill="${c}" d="M${80 + i * 40} 90h40v90h-40z"/>`).join('')}<path d="M80 186h240v20H80z" fill="#262b2a"/><circle cx="200" cy="146" r="86" fill="none" stroke="#c9d1cd" stroke-width="2.5"/><path d="M200 50v192M104 146h192" stroke="#c9d1cd" stroke-width="1.5"/></svg>`

const body = (L: Lang) => {
  const s = T[L]
  return `<section class="v-all" aria-labelledby="v-h"><div class="v">
      <canvas role="img" aria-label="${esc(s.room)}"></canvas>${FLAT}<h1 id="v-h">SCP-895</h1>
      <div class="v-cam"><div class="v-osd" aria-hidden="true"><span class="v-tag"></span><span class="v-clk"></span></div><p class="v-txt" role="status"></p>${CARD}</div>
      <div class="v-g" role="slider" tabindex="0" aria-label="${s.split}" aria-valuemin="6" aria-valuemax="94" aria-valuenow="70"><i aria-hidden="true"><svg viewBox="0 0 40 24" width="40" height="24"><path d="M13 3L4 12l9 9M27 3l9 9-9 9" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></i></div>
      <div class="v-slip" role="group" aria-label="${s.slip}" hidden></div></div>
    <div class="v-desk"><div class="v-who"><i aria-hidden="true"></i><div><b>${s.by}</b><p class="v-say" role="status"></p></div></div>
      <div class="v-two"><button type="button" data-cut="0.94" aria-pressed="false">${s.glass}</button><button type="button" data-cut="0.06" aria-pressed="false">${s.cam}</button></div>
      <div class="v-rail" role="group" aria-label="${s.rail}">${DISTS.map((d) => `<button type="button" data-d="${d}" aria-pressed="${d === 50}"><span>${d} m</span></button>`).join('')}</div><button type="button" class="v-re" data-again>${s.again}</button></div>
    <section class="v-log" role="group" aria-label="${s.log}" hidden></section></section>`
}

export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '895',
    body,
    mount,
    scene: (c, out, noise) => {
      // the camera side: hiss, as loud as the part of it you see. The room itself is two recordings, in mount()
      const h = noise()
      const hp = c.createBiquadFilter()
      hiss = c.createGain()
      hp.type = 'bandpass'
      hp.frequency.value = 3400
      hp.Q.value = 0.5
      hiss.gain.value = 0.015
      h.connect(hp).connect(hiss).connect(out)
      const hum = c.createOscillator()
      const hg = c.createGain()
      hum.type = 'triangle'
      hum.frequency.value = 110
      hg.gain.value = 0.25
      hum.connect(hg).connect(hiss)
      h.start()
      hum.start()
      return { nodes: [h, hum] }
    },
    file: {
      about: [
        x('An ornate oak coffin, sealed. People who stand in the room with it are not affected at all.', 'Um caixão de carvalho todo entalhado, lacrado. Quem está na mesma sala que ele não sente nada de diferente.'),
        x('It was opened once, and it was empty. The people following on camera saw something else, and were heard screaming.', 'Uma vez ele foi aberto, e estava vazio. Quem acompanhava pela câmera viu outra coisa, e deu para ouvir os gritos.'),
        x('The trouble is filming it. Video and photographs taken from up to 50 metres away come out disturbed, and it gets worse the closer they are. From 5 metres or less, the footage is traumatic to watch.', 'O problema é filmar. Vídeos e fotos feitos a até 50 metros saem alterados, e quanto mais perto, pior. A 5 metros ou menos, assistir à gravação é traumático.'),
      ],
      contain: [
        x('It sits alone in an isolated cell, about 100 metres underground. The coffin has to stay closed.', 'Fica sozinho numa cela isolada, a uns 100 metros de profundidade. O caixão precisa continuar fechado.'),
        x('A red zone goes 10 metres around it. No camera or microphone enters it without permission from two people with level 3 clearance.', 'Uma zona vermelha cobre 10 metros em volta. Nenhuma câmera ou microfone entra nela sem a permissão de duas pessoas com nível 3.'),
      ],
    },
    ours: x('The rose room, the guard, the rail, the signatures and everything the camera shows here are SCPVerse creations. The article does not describe the footage this way.', 'A sala cor-de-rosa, a guarda, o trilho, as assinaturas e tudo o que a câmera mostra aqui são criação do SCPVerse. O artigo não descreve as gravações desse jeito.'),
  })
}
