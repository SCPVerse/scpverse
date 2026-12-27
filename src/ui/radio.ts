// S36. The Foundation radio: one station that keeps playing while the visitor reads. The visitor's own browser does the
// talking (Web Speech) where a line has no recording; the hum, the hiss and the tones are ours. Without a voice, the captions carry the programme alone.
import { pageAt } from '../address'
import '../styles/radio.css'
import { gsap } from 'gsap'
import { getLang, onLang } from '../i18n'
import { bed, duck, hush, isMuted, isStarted, note, setMuted, startAudio, staticBurst } from '../audio/sound'
import { hush as quiet, voice as recorded } from '../audio/samples'
import { reducedMotion } from './calm'
import { esc } from './scp-page'
import { ABOUT, ABOUT_ANY, BULLETINS, DIGITS, NUMBERS } from '../data/radio'
import { hrefOf } from '../data/scps'
import { icons } from './icons'

const T = {
  en: { h: 'Foundation Radio', off: 'Turn the radio off', next: 'Next', min: 'Show only the voice', max: 'Show the radio', made: 'An SCPVerse creation', num: 'Numbers', open: 'Open SCP-{id}', hiss: 'Static', mute: 'The sound is off. You can read along.', dumb: 'This computer has no voice in English. Read along, or switch the site to Portuguese.' },
  'pt-BR': { h: 'Rádio da Fundação', off: 'Desligar o rádio', next: 'Próximo', min: 'Deixar só a voz', max: 'Mostrar o rádio', made: 'Criação do SCPVerse', num: 'Números', open: 'Abrir o SCP-{id}', hiss: 'Estática', mute: 'O som está desligado. Dá para acompanhar lendo.', dumb: 'Este aparelho não tem voz em português. Dá para acompanhar lendo.' },
}
let el: HTMLElement | null = null
let timer = 0
let turn = 0
/** Every item cancels what the one before it still had to say. */
let item = 0
let stopBed = () => {}
let offLang = () => {}
let pool: number[] = []
let told = ''
let anyway = 0
const speech = 'speechSynthesis' in window ? window.speechSynthesis : null
let release = () => {}
const openId = () => /^\/(?:scp|file)\/(\w+)/.exec(pageAt())?.[1] ?? ''
const has = () => isStarted() && !isMuted()

/** The recording when there is one; else the device's own voice; else time for the eyes to read. */
function say(text: string, key: string, then: () => void, rate = 0.94): void {
  const mine = item
  void recorded(`radio.${key}`, { through: 'pa' }).then((v) => {
    if (item !== mine) return v.stop()
    if (!v.on) return speak(text, then, rate)
    el?.classList.remove('is-mute')
    void v.done.then(() => item === mine && then())
  })
}
function speak(text: string, then: () => void, rate: number): void {
  const mine = item
  let up = () => {}
  let done = false
  const end = () => {
    if (done || item !== mine) return
    done = true
    up()
    clearTimeout(timer)
    then()
  }
  const read = 1400 + text.length * 72
  const L = getLang()
  const voice = speech?.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(L.slice(0, 2))).sort((a, b) => Number(b.lang === L) - Number(a.lang === L) || Number(b.localService) - Number(a.localService))[0]
  if (!speech || !voice || !has()) {
    if (has()) {
      el!.querySelector('.rd-m')!.textContent = T[L].dumb
      el!.classList.add('is-mute')
    }
    timer = window.setTimeout(end, read)
    return
  }
  el!.classList.remove('is-mute')
  const u = new SpeechSynthesisUtterance(text)
  u.voice = voice
  u.lang = voice.lang
  u.rate = rate
  u.pitch = 0.72
  u.volume = 0.85
  u.onend = end
  // footsteps, rooms and music step back while it talks
  up = duck()
  release = up
  u.onerror = () => {
    if (item !== mine) return
    clearTimeout(timer)
    timer = window.setTimeout(end, read)
  }
  speech.speak(u)
  // some browsers never report the end of a sentence
  timer = window.setTimeout(() => {
    if (item === mine) speech.cancel()
    end()
  }, read * 2.2 + 4000)
}

const silence = () => {
  speech?.cancel()
  release()
  quiet()
}

function show(html: string, tune: number): void {
  if (!el) return
  el.querySelector('.rd-c')!.innerHTML = html
  const n = el.querySelector<HTMLElement>('.rd-n')!
  if (reducedMotion()) gsap.set(n, { left: `${tune}%` })
  else gsap.to(n, { left: `${tune}%`, duration: 0.9, ease: 'elastic.out(1, 0.6)' })
}

const wait = (ms: number, f: () => void) => { clearTimeout(timer); timer = window.setTimeout(f, ms) }

function next(): void {
  if (!el) return
  item++
  silence()
  clearTimeout(timer)
  const L = getLang()
  const id = openId()
  turn++
  // three notes of its own open each item
  ;[523, 659, 440].forEach((f, i) => note({ f, dur: 0.34, vol: 0.05, at: i * 0.22 }))
  if (id && id !== told && turn > 1) {
    told = id
    const any = anyway % ABOUT_ANY.length
    if (!ABOUT[id]) anyway++
    const s = (ABOUT[id] ?? ABOUT_ANY[any])[L]
    show(`<p>${esc(s)}</p>`, 78)
    return wait(900, () => say(s, ABOUT[id] ? `f${id}` : `any${any}`, () => wait(3500, next)))
  }
  if (turn % 4 === 0) {
    const n = NUMBERS[Math.floor(Math.random() * NUMBERS.length)]
    const word = [...n].map((d) => DIGITS[L][Number(d)]).join(', ')
    show(`<p class="rd-d">${[n, n, n].join(' ')}</p><a href="${hrefOf(n)}">${T[L].open.replace('{id}', n)}</a>`, 34)
    let k = 0
    const again = () => { k++ < 3 ? say(`${word}.`, `n${n}`, () => wait(700, again), 0.8) : wait(4500, next) }
    return wait(900, again)
  }
  if (turn % 7 === 0) {
    show(`<p>${T[L].hiss}</p>`, 92)
    if (!reducedMotion()) staticBurst(0.8)
    hush({ f: 1500, to: 700, dur: 4.5, vol: 0.05 })
    return wait(5200, next)
  }
  if (!pool.length) pool = BULLETINS.map((_, i) => i).sort(() => Math.random() - 0.5)
  const at = pool.pop()!
  const s = BULLETINS[at][L]
  show(`<p>${esc(s)}</p>`, 12 + ((turn * 23) % 48))
  wait(900, () => say(s, `b${at}`, () => wait(3500, next)))
}

function frame(): void {
  const t = T[getLang()]
  el!.setAttribute('aria-label', t.h)
  el!.innerHTML = `<div class="rd-t"><b>${t.h}</b><button type="button" class="rd-x" data-r="next" aria-label="${t.next}" title="${t.next}">${icons.arrow}</button><button type="button" data-r="min" aria-label="${el!.classList.contains('is-min') ? t.max : t.min}" title="${el!.classList.contains('is-min') ? t.max : t.min}">${el!.classList.contains('is-min') ? '+' : '−'}</button><button type="button" data-r="off" aria-label="${t.off}" title="${t.off}">${icons.close}</button></div>
    <div class="rd-s" aria-hidden="true"><i class="rd-n"></i></div><div class="rd-c"></div>
    <div class="rd-f"><span>${t.made}</span><button type="button" data-r="next">${t.next}</button></div><p class="rd-m">${t.mute}</p>`
}

const onHash = () => {
  // a new file on the desk goes to the top of the programme
  const id = openId()
  if (id && id !== told) wait(6000, next)
}
const wake = () => {
  if (!el) return
  el.querySelector('.rd-m')!.textContent = T[getLang()].mute
  el.classList.toggle('is-mute', !has())
}

export function toggleRadio(): void {
  if (el) return stop()
  if (!isStarted()) startAudio(true)
  else if (isMuted()) setMuted(false)
  el = document.createElement('section')
  el.className = 'rd'
  // U18: on a phone it opens as a strip at the foot of the screen, out of the way of the page
  if (matchMedia('(max-width: 720px)').matches) el.classList.add('is-min')
  frame()
  document.body.append(el)
  if (!reducedMotion()) gsap.from(el, { y: -26, opacity: 0, duration: 0.4, ease: 'power3.out' })
  el.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-r]')
    if (!b) return
    if (b.dataset.r === 'off') stop()
    else if (b.dataset.r === 'next') next()
    else {
      const small = el!.classList.toggle('is-min')
      b.textContent = small ? '+' : '−'
      b.setAttribute('aria-label', T[getLang()][small ? 'max' : 'min'])
      b.title = T[getLang()][small ? 'max' : 'min']
    }
  })
  stopBed = bed((c, out, noise) => {
    const n = noise()
    const f = c.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 1900
    f.Q.value = 0.7
    const g = c.createGain()
    g.gain.value = 0.02
    n.connect(f).connect(g).connect(out)
    const hum = c.createOscillator()
    hum.frequency.value = 100
    const h = c.createGain()
    h.gain.value = 0.012
    hum.connect(h).connect(out)
    n.start()
    hum.start()
    return { nodes: [n, hum] }
  })
  speech?.getVoices()
  turn = 0
  told = ''
  offLang = onLang(() => { frame(); wake(); next() })
  window.addEventListener('scpverse:go', onHash)
  window.addEventListener('scpverse:mute', onMute)
  wake()
  next()
  window.dispatchEvent(new Event('scpverse:radio'))
}
const onMute = () => {
  wake()
  if (!has()) silence()
}

function stop(): void {
  item++
  clearTimeout(timer)
  silence()
  stopBed()
  offLang()
  window.removeEventListener('scpverse:go', onHash)
  window.removeEventListener('scpverse:mute', onMute)
  el?.remove()
  el = null
  window.dispatchEvent(new Event('scpverse:radio'))
  document.querySelector<HTMLElement>('.radio-b')?.focus({ preventScroll: true })
}
window.addEventListener('pagehide', () => speech?.cancel())
