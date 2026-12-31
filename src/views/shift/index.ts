// P26. The night shift (/shift): about five minutes at the front desk, from ten at night to six in the morning. The
// building is open in front of you, dark where nobody is talking; the telephone rings, somebody asks, you answer, and
// what you said comes back before dawn. Three of the five stories each night (lines.ts), chosen by a seed. You
// begin with the note of the last night and end by leaving yours.
import { work } from '../../ui/together'
import './shift.css'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { whenEntered } from '../../ui/gate'
import { record } from '../../ui/game'
import { focusEnd, setHere } from '../../ui/here'
import { shareCard } from '../../ui/share'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { bed, hush, note, scrape, scratchSound, tick } from '../../audio/sound'
import { hasSfx, sfx, voice, type Line } from '../../audio/samples'
import { eye, PERSON, PHONE, ROOM, ROOMS, type Room } from './art'
import { ALONE, LINES, NOTES, REPORT, type Key } from './lines'

type Body = 'bia' | 'nilo' | 'ines' | 'teo' | 'blob'
type Thread = 'voice' | 'lamp' | 'hug' | 'box' | 'door'
const T = {
  en: { h: 'The night shift', byday: 'Take the day shift', rooms: { lab: 'Laboratory', caf: 'Canteen', pen: 'SCP-999’s pen', base: 'Basement', hall: 'Corridor', gate: 'Front desk, you' }, go: 'Sit down at the desk', pick: 'Answer the phone', left: 'Left on the desk', first: 'The chair is still warm. Good luck, and be kind to the telephone.', you: 'You', phone: 'On the phone', names: { bia: 'Bia, guard', nilo: 'Nilo, maintenance', ines: 'Dr. Ines', teo: 'Téo, trainee' }, blink: 'Blink', watch: 'Blink when Bia’s eye is wide open.', her: 'Bia', me: 'You', dark: 'Nobody there.', eyes: 'Somebody is standing there. It is not Bia.', soup: 'Bia is here, with her soup.', what: 'What do you leave written for the next shift?', report: 'Report of the night', again: 'Work tomorrow night too', keep: 'Take the report', six: 'Six in the morning.', sign: 'The front desk', made: 'The people and the night are an SCPVerse creation. SCP-173, SCP-087, SCP-426 and SCP-999 follow their files.' },
  'pt-BR': { h: 'Plantão da noite', byday: 'Pegar o turno do dia', rooms: { lab: 'Laboratório', caf: 'Refeitório', pen: 'Cercado do SCP-999', base: 'Porão', hall: 'Corredor', gate: 'Portaria, você' }, go: 'Sentar na portaria', pick: 'Atender o telefone', left: 'Deixado em cima da mesa', first: 'A cadeira ainda está quente. Boa sorte, e trate bem o telefone.', you: 'Você', phone: 'No telefone', names: { bia: 'Bia, guarda', nilo: 'Nilo, manutenção', ines: 'Dra. Inês', teo: 'Téo, em treinamento' }, blink: 'Piscar', watch: 'Pisque quando o olho da Bia estiver bem aberto.', her: 'Bia', me: 'Você', dark: 'Não tem ninguém.', eyes: 'Tem alguém parado ali. Não é a Bia.', soup: 'A Bia está aqui, com a sopa dela.', what: 'O que você deixa escrito para o próximo turno?', report: 'Relatório da noite', again: 'Pegar o turno de amanhã também', keep: 'Levar o relatório', six: 'Seis da manhã.', sign: 'A portaria', made: 'As pessoas e a noite são criação do SCPVerse. SCP-173, SCP-087, SCP-426 e SCP-999 seguem as fichas.' },
}
const HERE = [
  tr('You have the front desk from ten at night to six in the morning. Answer when people call and choose what to say.', 'A portaria é sua das dez da noite às seis da manhã. Atenda quando chamarem e escolha o que dizer.'),
  tr('Touch any room to light it with the camera. What people tell you is not always what is there.', 'Toque em qualquer cômodo para acender a câmera dele. O que dizem nem sempre é o que está lá.'),
  tr('What you decide comes back later the same night. There is no losing.', 'O que você decide volta mais tarde na mesma noite. Não dá para perder.'),
  tr('If you take long to answer, whoever called decides alone. In calm mode they wait.', 'Se você demora a responder, quem ligou decide por conta própria. No modo calmo, a pessoa espera.'),
  tr('Keys 1, 2 and 3 choose an answer. The space bar picks up the phone, and blinks when you are watching SCP-173.', 'As teclas 1, 2 e 3 escolhem uma resposta. A barra de espaço atende o telefone, e pisca quando você vigia o SCP-173.'),
  tr('The night takes about five minutes and changes each time. While this panel is open, it stops.', 'A noite dura uns cinco minutos e muda a cada vez. Com este painel aberto, ela para.'),
]
const busy = () => document.hidden || !!document.querySelector('.mn-p:not([hidden]), dialog[open]')
const mulberry = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0
  let x = Math.imul(a ^ (a >>> 15), 1 | a)
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296
}
/** Minutes of the night at which each part begins. */
const PART = [0, 45, 95, 150, 205, 255, 345, 400, 440, 480]
const hhmm = (m: number) => `${String((22 + Math.floor(m / 60)) % 24).padStart(2, '0')}:${String(Math.floor(m) % 60).padStart(2, '0')}`

export function shiftView(): View {
  setHere(...HERE)
  return room('sh', tr(T.en.h, T['pt-BR'].h), (main, L, leave) => {
    let ends: (() => void)[] = []
    const end = (f: () => void) => void ends.push(f)
    const clean = () => {
      ends.forEach((f) => f())
      ends = []
    }
    leave(clean)
    const build = () => {
      const t = T[L]
      const calm = reducedMotion()
      const q = new URLSearchParams(location.search)
      /** Tests run the night faster. */
      const speed = import.meta.env.DEV ? Number(q.get('fast')) || 1 : 1
      main.innerHTML = `<header class="hd"><h1>${t.h}</h1><i class="moon" aria-hidden="true"></i><p class="ck" aria-hidden="true">22:00</p></header>
        <div class="bd">${ROOMS.map((x) => `<button type="button" class="r r-${x}" data-r="${x}">${ROOM[x]}<b>${t.rooms[x]}</b></button>`).join('')}</div>
        <section class="dk"><button type="button" class="ph" aria-label="${t.pick}" disabled>${PHONE}</button><div class="tx"><p class="nm"></p><p class="sl" aria-live="polite"></p><div class="re"></div></div></section><p class="fine">${t.made}</p>`
      const $ = <E extends Element = HTMLElement>(s: string) => main.querySelector<E>(s)!
      const tile = (x: Room) => $(`.r-${x}`)
      const phone = $<HTMLButtonElement>('.ph')
      const name = $('.nm')
      const line = $('.sl')
      const re = $('.re')

      // ---- time: everything waits on the night's own clock, which stops with the settings panel
      let alive = true
      let entered = false
      let now = 0
      let shown = 0
      let aim = 0
      let waits: { at: number; go: () => void }[] = []
      let raf = 0
      let last = performance.now()
      let talk: Line | null = null
      const wait = (sec: number) => new Promise<void>((go) => void waits.push({ at: now + sec, go }))
      const frame = (n: number) => {
        raf = requestAnimationFrame(frame)
        const dt = Math.min(0.2, (n - last) / 1000) * speed
        last = n
        if (busy() || !entered) return
        now += dt
        if (shown < aim) {
          shown = Math.min(aim, shown + dt * (aim - shown > 30 ? 40 : 1.3))
          const m = Math.floor(shown)
          const c = hhmm(m)
          if ($('.ck').textContent !== c) $('.ck').textContent = c
          main.style.setProperty('--k', (shown / 480).toFixed(3))
        }
        const due = waits.filter((w) => w.at <= now)
        if (!due.length) return
        waits = waits.filter((w) => w.at > now)
        due.forEach((w) => w.go())
      }
      end(() => {
        alive = false
        waits = []
        cancelAnimationFrame(raf)
        talk?.stop()
        hum?.()
      })

      // ---- people
      const at: Record<Body, Room | null> = { bia: null, nilo: null, ines: null, teo: null, blob: null }
      const el = {} as Record<Body, HTMLElement>
      for (const w of Object.keys(at) as Body[]) {
        el[w] = document.createElement('i')
        el[w].className = `p p-${w}`
        el[w].innerHTML = PERSON[w]
      }
      const seen: Partial<Record<Room, number>> = {}
      const light = () => ROOMS.forEach((x) => tile(x).classList.toggle('is-lit', x === 'gate' || (seen[x] ?? 0) > now))
      const lit = (x: Room, sec: number) => {
        seen[x] = Math.max(seen[x] ?? 0, now + sec)
        light()
        void wait(sec + 0.1).then(() => alive && light())
      }
      const put = (w: Body, x: Room, left: number) => {
        at[w] = x
        el[w].style.left = `${left}%`
        tile(x).append(el[w])
      }
      /** Walks out of one room and into another. */
      const go = async (w: Body, x: Room, left: number) => {
        const e = el[w]
        const from = at[w]
        if (from === x) {
          lit(x, 5)
          e.style.left = `${left}%`
          return
        }
        const right = from ? ROOMS.indexOf(x) % 3 >= ROOMS.indexOf(from) % 3 : true
        if (from && !calm) {
          lit(from, 1.6)
          e.classList.add('is-walk')
          e.style.left = right ? '104%' : '-22%'
          if (hasSfx('passo-concreto')) for (let i = 0; i < 4; i++) sfx('passo-concreto', { vol: 0.25, at: i * 0.34 })
          await wait(1.4)
        }
        lit(x, 5)
        e.style.transition = 'none'
        put(w, x, right ? -22 : 104)
        void e.offsetWidth
        e.style.transition = ''
        e.style.left = `${left}%`
        await wait(calm ? 0.2 : 1.3)
        e.classList.remove('is-walk')
      }
      const world = (c: string, on = true) => main.classList.toggle(`w-${c}`, on)

      // ---- speech
      let bubble: HTMLElement | null = null
      /** Says a line where the person is, or on the telephone, and waits for it to end. */
      const say = async (key: Key, far = false) => {
        if (!alive) return
        const [who, text] = LINES[key]
        const s = text[L]
        const e = who === 'phone' || who === 'you' ? null : el[who]
        const place = e && at[who as Body]
        const onPhone = far || !e || who === 'phone'
        bubble?.remove()
        bubble = null
        main.querySelectorAll('.is-talk').forEach((x) => x.classList.remove('is-talk'))
        let sec = 1.8 + s.length / 12.5
        if (place) lit(place, sec + 1.5)
        if (place && e) {
          e.classList.add('is-talk')
          bubble = document.createElement('span')
          bubble.className = 'bu'
          bubble.setAttribute('aria-hidden', 'true')
          tile(place).append(bubble)
        }
        name.textContent = who === 'you' ? t.you : who === 'phone' ? t.phone : t.names[who]
        line.textContent = s
        line.classList.toggle('is-you', who === 'you')
        talk?.stop()
        talk = null
        if (who !== 'you') {
          const l = await voice(`shift.${key}`, { through: onPhone ? 'phone' : 'dry' })
          if (!alive) return l.stop()
          if (l.on) {
            talk = l
            sec = l.seconds + 0.5
          }
        }
        await wait(sec)
        e?.classList.remove('is-talk')
        bubble?.remove()
        bubble = null
      }
      /** The telephone rings until you pick it up. */
      const ring = async (key: Key) => {
        phone.disabled = false
        main.classList.add('is-ring')
        name.textContent = ''
        line.textContent = ''
        re.innerHTML = `<button type="button" data-up>${t.pick}</button>`
        let up = false
        await new Promise<void>((done) => {
          answer = () => {
            up = true
            done()
          }
          const bell = () => {
            if (up || !alive) return
            cap(tr('telephone', 'telefone'))
            if (hasSfx('telefone')) sfx('telefone', { vol: 0.6 })
            else for (let k = 0; k < 7; k++) note({ f: k % 2 ? 1180 : 940, type: 'triangle', dur: 0.07, vol: 0.05, at: k * 0.06 })
            void wait(2.6).then(bell)
          }
          bell()
          if (!calm) void wait(14).then(() => up || answer?.())
        })
        answer = null
        phone.disabled = true
        main.classList.remove('is-ring')
        re.innerHTML = ''
        if (hasSfx('telefone-tira')) sfx('telefone-tira')
        else tick(0.6)
        await say(key, true)
      }
      let answer: (() => void) | null = null
      let choose: ((i: number) => void) | null = null
      /** Your turn to speak. After a while, whoever asked decides alone (the last answer). */
      const ask = async (keys: Key[], alone: Key) => {
        if (!alive) return 0
        // in any order: the careful answer is not always the same key
        re.innerHTML = keys.map((k, i) => [Math.random(), `<button type="button" data-a="${i}">${esc(LINES[k][1][L])}</button>`] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]).join('')
        const i = await new Promise<number>((done) => {
          choose = done
          if (!calm) void wait(26).then(() => done(-1))
        })
        choose = null
        re.innerHTML = ''
        if (i < 0) {
          await say(alone, alone === 'wait.phone')
          if (alone === 'wait.phone') mute = true
          return keys.length - 1
        }
        await say(keys[i])
        return i
      }
      const pause = (key: Key) => wait(0.6).then(() => say(key))

      // ---- the five stories: the first half asks, the second half answers for it
      const bad = new Set<Thread>()
      /** Nobody at the desk answered the voice from the basement. */
      let mute = false
      const first: Record<Thread, () => Promise<void>> = {
        voice: async () => {
          world('off')
          if (at.nilo === 'base') void go('nilo', 'hall', 66)
          await go('bia', 'caf', 26)
          await wait(2)
          await ring('voice.1')
          let i = await ask(['voice.ask', 'voice.no', 'voice.open'], 'wait.phone')
          if (i === 0) {
            await say('voice.2')
            i = (await ask(['voice.no', 'voice.open'], 'wait.phone')) + 1
          }
          if (i === 1) await say('voice.3')
          else {
            bad.add('voice')
            if (hasSfx('trinco')) sfx('trinco')
            else note({ f: 120, to: 60, dur: 0.2, vol: 0.1, type: 'square' })
            world('open')
            lit('base', 6)
            await say('voice.4')
            await wait(1)
            world('off', false)
            await say('voice.5')
          }
        },
        lamp: async () => {
          world('flick')
          await go('nilo', 'hall', 44)
          await ring('lamp.1')
          if ((await ask(['lamp.now', 'lamp.later'], 'wait.nilo')) === 0) {
            await go('bia', 'hall', 22)
            await say('lamp.2')
            await wait(1.4)
            world('flick', false)
            note({ f: 1400, to: 1900, dur: 0.08, vol: 0.05 })
            await say('lamp.3')
          } else {
            bad.add('lamp')
            await say('lamp.4')
            void go('nilo', 'base', 52)
          }
        },
        hug: async () => {
          await go('teo', 'pen', 24)
          await ring('hug.1')
          if ((await ask(['hug.yes', 'hug.no'], 'wait.teo')) === 0) {
            await go('ines', 'pen', 72)
            await say('hug.2')
          } else {
            bad.add('hug')
            void go('blob', 'hall', 40)
            await go('teo', 'hall', 14)
            await say('hug.3')
            void go('blob', 'pen', 48)
            await go('teo', 'pen', 20)
          }
        },
        box: async () => {
          await go('teo', 'gate', 6)
          world('box')
          await say('box.1')
          if ((await ask(['box.no', 'box.yes'], 'wait.teo')) === 0) {
            world('box', false)
            await go('teo', 'lab', 16)
            if (at.ines !== 'lab') {
              world('sleep', false)
              await go('ines', 'lab', 44)
            }
            world('seal')
            await say('box.3')
          } else {
            bad.add('box')
            world('box', false)
            await go('teo', 'caf', 66)
            world('toast')
            note({ f: 900, to: 1500, dur: 0.12, vol: 0.06 })
            await say('box.2')
          }
        },
        door: async () => {
          await go('nilo', 'hall', 54)
          await ring('door.1')
          if ((await ask(['door.no', 'door.yes'], 'wait.nilo')) === 0) {
            world('sign')
            await say('door.2')
          } else {
            bad.add('door')
            world('stairs')
            await go('nilo', 'hall', 70)
            await say('door.3')
            el.nilo.classList.add('is-gone')
          }
        },
      }
      const second: Record<Thread, () => Promise<void>> = {
        voice: async () => {
          if (!bad.has('voice')) {
            await go('bia', 'hall', 30)
            return pause('voice.6')
          }
          await ring('voice.7')
          lit('hall', 5)
        },
        lamp: async () => {
          await go('bia', 'hall', 24)
          world('cut')
          note({ f: 90, to: 40, dur: 0.5, vol: 0.1, type: 'triangle' })
          cap(tr('the generator stops', 'o gerador para'))
          if (!bad.has('lamp')) {
            await say('lamp.5')
            await wait(1.5)
            return void world('cut', false)
          }
          world('173')
          await say('lamp.6')
          await watch()
          world('cut', false)
          world('173', false)
          world('flick', false)
          if (!el.nilo.classList.contains('is-gone')) await go('nilo', 'hall', 56)
          await say('lamp.7')
        },
        hug: async () => {
          if (!bad.has('hug')) {
            if (at.ines !== 'pen') await go('ines', 'pen', 72)
            world('sleep')
            await go('teo', 'pen', 6)
            return pause('hug.4')
          }
          await ring('hug.5')
        },
        box: async () => {
          if (!bad.has('box')) {
            await go('nilo', 'lab', 20)
            return pause('box.5')
          }
          await go('bia', 'caf', 34)
          await pause('box.4')
        },
        door: async () => {
          if (!bad.has('door')) {
            await go('teo', 'hall', 58)
            ;[0, 0.8, 1.6].forEach((x) => note({ f: 85, to: 55, dur: 0.1, vol: 0.12, at: x }))
            cap(tr('knocking on wood', 'batidas na madeira'))
            await wait(1.8)
            return say('door.4')
          }
          el.nilo.classList.remove('is-gone')
          lit('hall', 5)
          await say('door.5')
          world('stairs', false)
          await go('nilo', 'gate', 4)
          await say('door.6')
        },
      }

      /** SCP-173 with the door open: you and Bia take turns blinking. Both eyes shut at once and it is closer. */
      const watch = async () => {
        if (!alive) return
        $('.tx').insertAdjacentHTML('beforeend', `<div class="wa"><p>${t.watch}</p><div><span class="ey ey-b">${eye('#4a2c1a', '#a56c46')}<b>${t.her}</b></span><span class="ey ey-m">${eye('#2f6b5c', '#d9b08c')}<b>${t.me}</b></span><button type="button" class="bl">${t.blink}</button></div></div>`)
        main.classList.add('is-watch')
        lit('hall', 60)
        const w = $('.wa')
        const hers = $('.ey-b')
        const mine = $('.ey-m')
        let shut = 0
        let dry = now
        let near = 0
        let done = false
        const both = () => {
          if (!hers.classList.contains('is-shut') || !mine.classList.contains('is-shut') || near >= 3) return
          main.style.setProperty('--near', String(++near))
          scrape(0.6)
          cap(tr('stone dragging', 'pedra arrastando'))
        }
        const blink = async () => {
          if (now < shut) return
          shut = now + 0.5
          dry = now
          mine.classList.add('is-shut')
          tick(0.7)
          both()
          await wait(0.35)
          mine.classList.remove('is-shut')
        }
        answer = () => void blink()
        w.querySelector('.bl')!.addEventListener('click', () => void blink())
        w.querySelector<HTMLElement>('.bl')!.focus({ preventScroll: true })
        const sting = async () => {
          while (!done && alive) {
            mine.style.setProperty('--dry', String(Math.min(1, (now - dry) / 4.5)))
            if (now - dry > 4.5) await blink()
            await wait(0.1)
          }
        }
        void sting()
        for (let i = 0; i < 5; i++) {
          await wait(2)
          hers.classList.add('is-low')
          await wait(calm ? 1.2 : 0.8)
          hers.classList.replace('is-low', 'is-shut')
          both()
          await wait(0.6)
          hers.classList.remove('is-shut')
        }
        done = true
        answer = null
        main.classList.remove('is-watch')
        main.style.removeProperty('--near')
        w.remove()
        if (hasSfx('porta-metal')) sfx('porta-metal')
        else note({ f: 110, to: 45, dur: 0.3, vol: 0.14, type: 'square' })
      }

      // ---- one night
      let hum: (() => void) | null = null
      const night = async () => {
        const r = mulberry(Number(q.get('seed')) || Math.floor(Math.random() * 1e9))
        const mix = <V>(a: V[]): V[] => a.map((v) => [r(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1])
        const was = getNote<string[]>('shift.told', [])
        const all: Thread[] = ['voice', 'lamp', 'hug', 'box', 'door']
        const asked = import.meta.env.DEV ? (q.get('only')?.split(',') as Thread[] | undefined) : undefined
        const [a, b, c] = asked ?? [...mix(all.filter((x) => !was.includes(x))), ...mix(all.filter((x) => was.includes(x)))].slice(0, 3)
        const talks = mix((Object.keys(LINES) as Key[]).filter((k) => k.startsWith('talk.')))
        /** Small talk, from somebody who is around. */
        const chat = async () => {
          const k = talks.shift()
          if (!k) return
          const w = LINES[k][0] as Body
          if (el[w].classList.contains('is-gone') || (w === 'ines' && main.classList.contains('w-sleep'))) return
          await say(k)
          await wait(1)
        }
        const part = (i: number) => void (aim = PART[i])
        put('ines', 'lab', 44)
        put('blob', 'pen', 48)
        put('teo', 'pen', 20)
        put('nilo', 'base', 46)
        re.innerHTML = ''
        await go('bia', 'gate', 6)
        await say('hi.1')
        await say('hi.2')
        void go('bia', 'caf', 26)
        part(1)
        await chat()
        part(2)
        await first[a]()
        await chat()
        part(3)
        await wait(5)
        await first[b]()
        await chat()
        part(4)
        await second[a]()
        await wait(2.5)
        await chat()
        part(5)
        await wait(5)
        await first[c]()
        await chat()
        part(6)
        await second[b]()
        await wait(2.5)
        await chat()
        part(7)
        await wait(4)
        await second[c]()
        await wait(2.5)
        await chat()
        part(8)
        await wait(5)
        // dawn: they come past the desk on the way out, one at a time
        part(9)
        const mineOf: Record<Thread, Body> = { voice: 'bia', lamp: 'nilo', hug: 'ines', box: 'teo', door: 'nilo' }
        world('dawn')
        world('sleep', false)
        for (const w of ['teo', 'bia', 'ines', 'nilo'] as const) if (at[w] === 'gate') el[w].style.left = '24%'
        for (const w of ['teo', 'bia', 'ines', 'nilo'] as const) {
          if (!alive) return
          const own = ([a, b, c] as Thread[]).filter((x) => mineOf[x] === w).pop()
          if (at[w] !== 'gate') await go(w, 'gate', 8)
          await say(own ? (`${own}.end${bad.has(own) ? 'b' : ''}` as Key) : (`bye.${w}` as Key))
          el[w].style.left = '-30%'
          el[w].classList.add('is-walk')
          await wait(1.3)
          el[w].remove()
        }
        if (!alive) return
        setNote('shift.told', [a, b, c])
        setNote('shift.last', 1)
        setNote('shift.nights', getNote('shift.nights', 0) + 1)
        record('shift', getNote('shift.nights', 1))
        work('shift')
        finish([a, b, c])
      }
      const finish = (told: Thread[]) => {
        main.classList.add('is-end')
        const lines = told.map((x) => (bad.has(x) && mute && ALONE[x] ? ALONE[x]! : REPORT[x][bad.has(x) ? 1 : 0])[L])
        name.textContent = ''
        line.textContent = ''
        re.innerHTML = `<section class="pa" aria-labelledby="pa"><h2 id="pa">${t.report}</h2><p>${t.six}</p><ul>${lines.map((x) => `<li>${esc(x)}</li>`).join('')}</ul><div class="wh"><p>${t.what}</p>${NOTES.map((x, i) => `<button type="button" data-n="${i}">${esc(x[L])}</button>`).join('')}</div></section>`
        const pa = re.querySelector<HTMLElement>('.pa')!
        focusEnd(pa)
        pa.scrollIntoView({ block: 'nearest', behavior: calm ? 'instant' : 'smooth' })
        pa.querySelectorAll<HTMLElement>('[data-n]').forEach((b) => b.addEventListener('click', () => {
          const i = Number(b.dataset.n)
          setNote('shift.note', i + 1)
          if (hasSfx('caneta')) sfx('caneta')
          else scratchSound()
          pa.querySelector('.wh')!.outerHTML = `<p class="mine">${esc(NOTES[i][L])}</p><p class="sg">${t.sign}</p><div class="do"><button type="button" data-again>${t.again}</button><button type="button" data-keep>${t.keep}</button></div>`
          pa.querySelector<HTMLElement>('[data-again]')!.focus({ preventScroll: true })
          pa.querySelector('[data-again]')!.addEventListener('click', reset)
          pa.querySelector('[data-keep]')!.addEventListener('click', () => void shareCard({ file: 'scpverse-night-shift', title: t.h, big: t.six, text: [...lines, NOTES[i][L]].join(' '), colors: ['#fff3a8', '#1c2a55', '#c02a1f'], art }))
        }))
      }
      /** The building at dawn, for the card. */
      const art = (c: CanvasRenderingContext2D, w: number, h: number) => {
        const g = c.createLinearGradient(0, 0, 0, h)
        g.addColorStop(0, '#5ca0ce')
        g.addColorStop(1, '#ffc07a')
        c.fillStyle = g
        c.fillRect(0, 0, w, h)
        c.fillStyle = '#fff1c4'
        c.beginPath()
        c.arc(w * 0.76, h * 0.36, 60, 0, 7)
        c.fill()
        c.fillStyle = '#1c2a55'
        c.fillRect(w * 0.12, h * 0.28, w * 0.58, h)
        ;['#7fb7b0', '#e0a064', '#e98a5d', '#5d6475', '#cfd4c0', '#38538c'].forEach((x, i) => {
          c.fillStyle = x
          c.fillRect(w * (0.145 + (i % 3) * 0.183), h * (0.34 + Math.floor(i / 3) * 0.32), w * 0.165, h * 0.27)
        })
      }
      /** The same desk the next evening, with your own note on it. */
      const reset = () => {
        clean()
        main.className = ''
        main.removeAttribute('style')
        build()
        scrollTo({ top: 0, behavior: 'instant' })
        main.querySelector<HTMLElement>('[data-go]')!.focus({ preventScroll: true })
      }

      // ---- hands
      const onClick = (e: Event) => {
        const b = (e.target as HTMLElement).closest<HTMLElement>('button')
        if (!b) return
        if (b.dataset.a) choose?.(Number(b.dataset.a))
        else if (b.dataset.up !== undefined || b === phone) answer?.()
        else if (b.dataset.r) {
          const x = b.dataset.r as Room
          if (x === 'gate' || !entered) return
          hush({ f: 3200, type: 'highpass', dur: 0.14, vol: 0.05 })
          if (hasSfx('monitor')) sfx('monitor', { vol: 0.4 })
          lit(x, 7)
          const who = (Object.keys(at) as Body[]).filter((w) => at[w] === x && !el[w].classList.contains('is-gone'))
          const sr = x === 'base' && main.classList.contains('w-off') ? t.eyes : x === 'caf' && who.includes('bia') ? t.soup : who.length ? '' : t.dark
          b.dataset.see = x === 'base' && main.classList.contains('w-off') ? '1' : ''
          b.querySelector('.sr-only')?.remove()
          if (sr) b.insertAdjacentHTML('beforeend', `<span class="sr-only" role="status">${sr}</span>`)
        } else if (b.dataset.go !== undefined) start()
      }
      main.addEventListener('click', onClick)
      end(() => main.removeEventListener('click', onClick))
      const onKey = (e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('.mn-p:not([hidden]), dialog[open]')) return
        const n = Number(e.key)
        const pick = choose && n >= 1 ? re.querySelectorAll<HTMLElement>('[data-a]')[n - 1] : null
        if (pick) choose!(Number(pick.dataset.a))
        else if (e.code === 'Space' && answer && !(e.target as HTMLElement).closest?.('button, a, input')) {
          e.preventDefault()
          if (!e.repeat) answer()
        }
      }
      addEventListener('keydown', onKey)
      end(() => removeEventListener('keydown', onKey))

      // ---- before ten: the note of whoever was here last, which was you
      const start = () => {
        main.classList.add('is-on')
        light()
        hum = bed((c, o, noise) => {
          const n = noise()
          const f = c.createBiquadFilter()
          const g = c.createGain()
          f.type = 'lowpass'
          f.frequency.value = 260
          g.gain.value = 0.05
          n.connect(f).connect(g).connect(o)
          n.start()
          return { nodes: [n] }
        })
        line.tabIndex = -1
        line.focus({ preventScroll: true })
        scrollTo({ top: 0, behavior: calm ? 'instant' : 'smooth' })
        void night()
      }
      const old = getNote('shift.note', 0)
      name.textContent = t.left
      line.textContent = old ? NOTES[old - 1][L] : t.first
      re.innerHTML = `<button type="button" data-go>${t.go}</button><a class="is-day" href="/shift/day">${t.byday}</a>`
      light()
      raf = requestAnimationFrame(frame)
      void whenEntered().then(() => (entered = true))
    }
    build()
  })
}
