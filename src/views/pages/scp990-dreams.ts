// SCP-990: eleven dreams, one a night. Each is a place with its own dream logic: something in it does what it would never
// do awake, and he is already sitting there. The places and the things he says in them are ours; the man, the suit, the
// changing name, "I'm not the bad guy" and the wake-up call come from the file.
import { gsap } from 'gsap'
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { getMine } from '../../store'
import { live } from '../../data/scps'
import { hush, note } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { A, alarm, B, bust, c, chair, clock, DOTA, DOTP, DOTS, floor, g, him, hot, I, l, LINES, P, p, r, words } from './scp990-art'

export const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export interface Api {
  svg: SVGSVGElement
  L: Lang
  slow: 0 | 1
  /** The clock on the visitor's wall. */
  time: string
  /** The date after this one, as a calendar page would print it. */
  next: Date
  say(line: Line): void
  /** The dream has been through what it had to go through. */
  done(did?: string): void
  isDone(): boolean
  act(id: string, fn: (el: SVGGElement) => void): void
  move(fn: (x: number, y: number) => void): void
  keys(fn: (dx: number, dy: number) => void): void
  drag(id: string, fn: (dx: number, dy: number, x: number, y: number) => void): void
  later(ms: number, fn: () => void): void
  every(fn: (t: number, dt: number) => void): void
}
export interface Line { k: string; t: Text }
export interface Dream {
  id: string
  pal: [string, string, string, string]
  place: Text
  /** Where the alarm clock turns up: x, y, size. */
  bell: [number, number, number]
  art(L: Lang, time: string): string
  first: Line
  hint: Line
  /** Said after the visitor did what the dream was for. */
  turn: Line
  /** Said when he is spoken to, in order. */
  talk: Line[]
  run(a: Api): void
  /** The notebook page, written by the visitor on waking. {did} is what they did. */
  note: Text
}
const $ = (a: Api, q: string) => a.svg.querySelector<SVGGElement>(q)!
const $$ = (a: Api, q: string) => [...a.svg.querySelectorAll<SVGGElement>(q)]
const ln = (k: string, en: string, pt: string): Line => ({ k, t: x(en, pt) })
const rnd = (n: number) => Math.floor(Math.random() * n)

// ------------------------------------------------------------------ 1
const phone: Dream = {
  id: 'phone', pal: ['#fbe7cf', '#1b1440', '#ff5a3c', '#8c7bd8'], place: x('A corridor that was my phone', 'Um corredor que era o meu celular'), bell: [1010, 560, 1.1],
  art: (L, time) => {
    const ids = [...Object.keys(getMine().seen), ...live.map((s) => s.id)].filter((v, i, a) => v !== '990' && a.indexOf(v) === i)
    return `${r(-1000, -900, 3600, 2600, B)}<g class="fr-all">${Array.from({ length: 8 }, (_, i) => `<g class="fr"><rect x="-640" y="-760" width="1280" height="1520" rx="150" fill="${i % 2 ? B : A}" stroke="${I}" stroke-width="54"/><rect x="-640" y="-760" width="1280" height="1520" rx="150" fill="${i % 2 ? DOTS : LINES}" opacity=".16"/>${[-440, -200, 40].map((y, j) => [-1, 1].map((k) => { const n = ids[(i * 6 + j * 2 + (k + 1) / 2) % ids.length]; return `<rect x="${k * 505 - 82}" y="${y}" width="164" height="164" rx="40" fill="${(i + j) % 3 ? P : I}" stroke="${I}" stroke-width="8"/>${words(k * 505, y + 98, n.length > 3 ? 48 : 58, n, (i + j) % 3 ? I : P, 'text-anchor="middle" font-weight="800"')}` }).join('')).join('')}</g>`).join('')}</g>
    ${p('M620 652H980L1130 740H2600V1900H-1000V740H470Z', I)}${p('M768 740L784 652H816L832 740Z', A)}
    ${hot('walk', L === 'en' ? 'Walk to the end of the corridor' : 'Andar até o fim do corredor', `<rect x="640" y="200" width="320" height="454" fill="transparent"/><g class="wall">${l('M690 60V214M910 60V214', 7)}<rect x="640" y="206" width="320" height="126" rx="26" fill="${I}" stroke="${P}" stroke-width="7"/>${clock(800, 300, 268, 84, time, P)}</g>`)}
    <g class="who" transform="translate(800 655) scale(.5)">${him()}</g>
    <g class="msg" opacity="0"><rect x="452" y="66" width="696" height="104" rx="30" fill="${P}" stroke="${I}" stroke-width="8"/>${c(512, 118, 27, A)}${words(560, 112, 30, L === 'en' ? 'The man in the suit' : 'O homem de terno', I, 'font-weight="800"')}${words(560, 148, 30, L === 'en' ? 'is typing a long message' : 'está digitando uma mensagem longa', I)}</g>`
  },
  first: ln('phone.first', 'You can walk if you want to. People usually try.', 'Pode andar, se quiser. As pessoas costumam tentar.'),
  hint: ln('phone.hint', 'Touch the end of the corridor. Walk to me.', 'Toque no fim do corredor. Venha andando até mim.'),
  turn: ln('phone.turn', 'See? You stopped walking, and here I am. It works like that out there as well.', 'Viu? Você parou de andar, e aqui estou eu. Lá fora também funciona assim.'),
  talk: [ln('phone.t1', 'These doors are only what you opened today. You brought them in with you.', 'Essas portas são só o que você andou abrindo. Foi você quem trouxe.')],
  run(a) {
    const fr = $$(a, '.fr')
    const s = { off: 0, who: 0.5 }
    let steps = 0
    let still = 0
    const put = () => {
      fr.forEach((f, i) => {
        const z = (((i - s.off) % 8) + 8) % 8
        const k = 2.1 * 0.62 ** z
        f.setAttribute('transform', `translate(800 ${430 - z * 4}) scale(${k.toFixed(4)})`)
        f.dataset.z = String(z)
      })
      ;[...fr].sort((m, n) => +n.dataset.z! - +m.dataset.z!).reverse().forEach((f, i, all) => i && all[i - 1].nextSibling !== f && f.parentNode!.append(f))
    }
    put()
    const walk = () => {
      if (a.isDone()) return
      steps++
      still = 0
      gsap.to(s, { off: `+=1`, duration: 0.95 * a.slow, ease: 'power1.inOut', onUpdate: put, onComplete: put })
      sfx('passo-metal', { vol: 0.35 })
      note({ f: 170 + steps * 12, dur: 0.12, vol: 0.05, type: 'triangle' })
      if (steps === 3) gsap.fromTo('.msg', { attr: { opacity: 1 }, y: -260 }, { y: 0, duration: 0.6 * a.slow, ease: 'back.out(1.6)' })
    }
    a.act('walk', walk)
    a.svg.addEventListener('wheel', (e) => { e.preventDefault(); if (!gsap.isTweening(s)) walk() }, { passive: false })
    a.every((_, dt) => {
      still += dt
      if (steps >= 2 && still > 2.4 && !a.isDone()) {
        gsap.to(s, { off: '-=2', duration: 1.6 * a.slow, ease: 'power2.out', onUpdate: put })
        gsap.to('.who', { attr: { transform: 'translate(760 722) scale(1.22)' }, duration: 1.1 * a.slow, ease: 'power3.in' })
        gsap.to('.msg', { y: -260, duration: 0.5 * a.slow, delay: 0.6 })
        gsap.to($$(a, '.wall'), { opacity: 0, duration: 0.6 * a.slow, delay: 0.3 })
        note({ f: 90, to: 210, dur: 1.1, vol: 0.06, attack: 0.5 })
        a.done(String(steps))
      }
    })
  },
  note: x('A corridor that was my phone. The doors had numbers of files on them. I walked and walked and he stayed the same size. When I gave up, he was right in front of me.', 'Um corredor que era o meu celular. Nas portas, números de fichas. Eu andava, andava, e ele continuava do mesmo tamanho. Quando desisti, ele estava na minha frente.'),
}

// ------------------------------------------------------------------ 2
const desk = (k: number) => g(0, 0, `${r(-150, -112, 300, 18, I)}${r(-138, -96, 90, 96, I)}${r(-130, -86, 74, 24, B)}${r(-130, -54, 74, 24, B)}${l('M130 -96V0', 9)}${k ? `${p('M-60 -112L-46 -162H40L54 -112Z', I)}${r(-34, -190, 62, 34, P, `stroke="${I}" stroke-width="5"`)}` : `${l('M-100 -112V-170L-60 -196', 7)}${p('M-84 -214L-30 -196L-46 -164Z', A, `stroke="${I}" stroke-width="5"`)}`}`)
const fish = (f: string) => `${p('M-52 0L-14 -28L34 0L-14 28Z', f, `stroke="${I}" stroke-width="5" stroke-linejoin="round"`)}${p('M34 0L66 -24V24Z', f, `stroke="${I}" stroke-width="5" stroke-linejoin="round"`)}${l('M-14 -28L-4 0L-14 28', 3)}${c(-28, -4, 4, I)}`
const office: Dream = {
  id: 'office', pal: ['#e2f4ea', '#0b2b3d', '#ff6f4e', '#57b7ac'], place: x('An office at the bottom of the sea', 'Um escritório no fundo do mar'), bell: [560, 330, 1],
  art: (L) => `${r(-1000, -900, 3600, 2600, P)}${[-120, 60, 230, 400, 560].map((y, i) => `<path class="wv" d="M-1200 ${y}q60 -26 120 0${'t120 0'.repeat(32)}V1900H-1200Z" fill="${B}" opacity="${0.3 + i * 0.14}"/>`).join('')}
    ${p('M120 -900H330L760 700H180ZM980 -900H1100L1420 700H1090Z', P, 'opacity=".22"')}
    ${r(-1000, 330, 3600, 10, I, 'opacity=".25"')}${g(1180, 210, `${r(-150, -52, 300, 88, P, `stroke="${I}" stroke-width="7"`)}<text class="sign" x="0" y="6" text-anchor="middle" font-size="37" font-weight="800" fill="${I}">${L === 'en' ? 'DO NOT RUN' : 'NÃO CORRA'}</text>`, 1, 'class="dm-hot" data-act="sign" role="button" tabindex="0" aria-label="' + (L === 'en' ? 'Read the sign again' : 'Ler a placa de novo') + '"')}
    ${floor(690)}${[[-260, 0.8], [120, 0.9], [1430, 0.95], [1800, 0.8]].map(([dx, k], i) => g(dx, 700, desk(i % 2), k)).join('')}
    <g class="fishes">${[[250, 190, 1], [620, 120, 0.7], [1330, 420, 1.1], [900, 210, 0.6], [30, 420, 0.8]].map(([fx, fy, k], i) => `<g class="fs" transform="translate(${fx} ${fy}) scale(${k})"><g>${fish(i % 2 ? A : P)}</g></g>`).join('')}</g>
    ${g(560, 694, desk(0), 1.28)}
    ${hot('phone', L === 'en' ? 'Answer the telephone' : 'Atender o telefone', g(585, 552, `${c(0, -40, 90, 'transparent')}<g class="ph">${p('M-62 0L-46 -52H46L62 0Z', A, `stroke="${I}" stroke-width="7" stroke-linejoin="round"`)}${c(0, -24, 17, P, `stroke="${I}" stroke-width="5"`)}<path class="hs" d="M-72 -62Q-72 -88 -44 -88H44Q72 -88 72 -62L46 -58L36 -68H-36L-46 -58Z" fill="${I}"/></g>`))}
    ${g(960, 692, him({ tieUp: true }), 1.18, 'class="who"')}
    <g class="papers">${[[430, 420, -12], [820, 330, 9], [1090, 520, -20], [690, 210, 24], [330, 160, 12], [250, 330, 30]].map(([a, b, t]) => `<g transform="translate(${a} ${b}) rotate(${t})"><g class="pp">${r(-34, -44, 68, 88, P, `stroke="${I}" stroke-width="5"`)}${l('M-20 -22H18M-20 -4H20M-20 14H8', 4)}</g></g>`).join('')}</g><g class="bub"></g>`,
  first: ln('office.first', 'Sit down. Breathe normally, you were managing until you noticed.', 'Sente. Respire normalmente, você estava conseguindo até reparar.'),
  hint: ln('office.hint', 'The telephone is ringing. It is for you, on the desk.', 'O telefone está tocando. É para você, em cima da mesa.'),
  turn: ln('office.turn', 'That was you, calling from tomorrow. The line is bad this far down.', 'Era você, ligando de amanhã. A linha é ruim aqui no fundo.'),
  talk: [ln('office.t1', 'Read the sign twice. Nothing in here can say the same thing twice.', 'Leia a placa duas vezes. Aqui dentro nada consegue dizer a mesma coisa duas vezes.')],
  run(a) {
    if (a.slow) {
      $$(a, '.wv').forEach((e, i) => gsap.to(e, { x: 240, duration: 9 + i * 3, repeat: -1, ease: 'none' }))
      $$(a, '.pp').forEach((e, i) => gsap.to(e, { y: 26, rotation: i % 2 ? 12 : -12, duration: 3 + i * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
      $$(a, '.fs > g').forEach((e, i) => { gsap.fromTo(e, { x: 900 }, { x: -1700, duration: 26 + i * 7, repeat: -1, ease: 'none' }).progress(0.3 + i * 0.13); gsap.to(e, { y: 14, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }) })
    }
    const bubble = (bx: number, by: number, q: number, t = '') => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      e.innerHTML = `${c(0, 0, q, P, `stroke="${I}" stroke-width="5" fill-opacity=".85"`)}${l(`M${-q * 0.5} ${-q * 0.3}Q${-q * 0.3} ${-q * 0.6} 0 ${-q * 0.62}`, 4)}${t ? words(0, q * 0.2, q * 0.56, t, I, 'text-anchor="middle" font-weight="800"') : ''}`
      $(a, '.bub').append(e)
      gsap.set(e, { x: bx, y: by })
      gsap.to(e, { y: by - 760, duration: a.slow ? 5 + Math.random() * 2 : 0.01, ease: 'power1.in', onComplete: () => e.remove() })
      gsap.to(e, { x: `+=${30 - Math.random() * 60}`, duration: 0.9, yoyo: true, repeat: 6, ease: 'sine.inOut' })
    }
    let n = 0
    const signs = a.L === 'en' ? ['DO NOT RUN', 'DO NOT RUST', 'DO NOT WAKE', 'DO NOT DRY', 'YOU MAY RUN'] : ['NÃO CORRA', 'NÃO SEQUE', 'NÃO ACORDE', 'NÃO MOLHE', 'PODE CORRER']
    const turn = () => ($(a, '.sign').textContent = signs[++n % signs.length])
    $(a, '[data-act="sign"]').addEventListener('pointerleave', turn)
    a.act('sign', () => { turn(); note({ f: 520, dur: 0.2, vol: 0.03 }) })
    let t = 1.5
    a.every((now, dt) => {
      if (a.isDone()) return
      if ((t += dt) > 3) {
        t = 0
        sfx('telefone', { vol: 0.3, rate: 0.7 })
        for (let i = 0; i < 8; i++) note({ f: i % 2 ? 392 : 330, dur: 0.12, vol: 0.035, at: i * 0.13, type: 'triangle' })
        if (a.slow) gsap.fromTo('.hs', { y: 0 }, { y: -12, duration: 0.09, yoyo: true, repeat: 13 })
        for (let i = 0; i < 3; i++) a.later(i * 260, () => bubble(585 + rnd(50) - 25, 470, 10 + rnd(12)))
      }
      void now
    })
    a.act('phone', () => {
      if (a.isDone()) return
      gsap.killTweensOf('.hs')
      gsap.to('.hs', { y: -210, x: 60, rotation: -36, duration: 2.6 * a.slow, ease: 'power2.out' })
      ;(a.L === 'en' ? ['hello', 'it', 'is', 'me'] : ['alô', 'sou', 'eu', 'aqui']).forEach((w, i) => a.later(i * 520 * a.slow, () => { bubble(560 + i * 40, 440, 50 + i * 4, w); note({ f: 220 + i * 60, to: 330 + i * 60, dur: 0.3, vol: 0.05 }) }))
      sfx('telefone-tira')
      void voice('990.office.call', { through: 'phone' })
      a.later(1500 * a.slow, () => a.done())
    })
  },
  note: x('An office at the bottom of the sea. My phone rang on the desk. When I answered, my own voice came out in bubbles. His tie was floating.', 'Um escritório no fundo do mar. O telefone tocou na mesa. Quando atendi, saiu a minha própria voz, em bolhas. A gravata dele flutuava.'),
}

// ------------------------------------------------------------------ 3
const table: Dream = {
  id: 'table', pal: ['#fae6c4', '#2b0f2e', '#d92a3f', '#e9a23b'], place: x('A dinner table with no end', 'Uma mesa de jantar sem fim'), bell: [800, 520, 1.15],
  art: (L) => `${r(-1000, -900, 3600, 2600, B)}${Array.from({ length: 19 }, (_, i) => r(-1000 + i * 190, -900, 95, 1240, DOTA, 'opacity=".55"')).join('')}${r(-1000, 330, 3600, 26, I)}${r(-1000, 356, 3600, 1600, I)}
    <g class="lamps">${[-1, 1].map((k) => `${l(`M${800 + k * 300} -900V96`, 7)}${p(`M${800 + k * 300 - 90} 160L${800 + k * 300 - 40} 90H${800 + k * 300 + 40}L${800 + k * 300 + 90} 160Z`, A, `stroke="${I}" stroke-width="7"`)}`).join('')}</g>
    ${[-1, 1].map((k) => [0, 1, 2].map((i) => g(800 + k * (160 + i * 170), 420 + i * 118, `${r(-26, -150, 52, 160, B, `stroke="${I}" stroke-width="6"`)}${l('M-14 -130V-20M14 -130V-20', 5)}`, 0.62 + i * 0.36)).join('')).join('')}
    <g class="who" transform="translate(800 372) scale(.36)">${bust()}</g>
    ${hot('cloth', L === 'en' ? 'Pull the tablecloth' : 'Puxar a toalha', `<path d="M712 362H888L1520 1900H80Z" fill="${P}" stroke="${I}" stroke-width="7"/><g class="chk"></g>`)}
    <g class="dishes" style="pointer-events:none"></g>${r(-1000, 742, 3600, 1200, I)}`,
  first: ln('table.first', 'You are late, so they laid a longer table.', 'Você se atrasou, então puseram uma mesa mais comprida.'),
  hint: ln('table.hint', 'I cannot hear you from there. Pull the tablecloth.', 'Daí eu não escuto você. Puxe a toalha.'),
  turn: ln('table.turn', 'That is better. Everybody walks towards what is coming. You are the first who made it come over here.', 'Assim é melhor. Todo mundo anda até o que vem depois. Você foi a primeira pessoa a puxar para perto.'),
  talk: [ln('table.t1', 'Do not eat the soup. It has a tide.', 'Não tome a sopa. Ela tem maré.')],
  run(a) {
    const s = { t: 0 }
    const box = $(a, '.dishes')
    const chk = $(a, '.chk')
    const kinds = [
      `${p('M-60 0A60 20 0 0 0 60 0A60 20 0 0 0 -60 0Z', P, `stroke="${I}" stroke-width="7"`)}${p('M-40 -2A40 12 0 0 0 40 -2A40 12 0 0 0 -40 -2Z', B)}${p('M-12 -10H16L10 0H-8ZM2 -12V-44L22 -18Z', I)}`,
      `${r(-9, -96, 18, 96, P, `stroke="${I}" stroke-width="6"`)}<path class="fl" d="M0 -138Q18 -112 0 -98Q-18 -112 0 -138Z" fill="${A}"/>${p('M-34 0Q0 16 34 0L24 -10H-24Z', I)}`,
      `${p('M-60 0A60 20 0 0 0 60 0A60 20 0 0 0 -60 0Z', P, `stroke="${I}" stroke-width="7"`)}${c(0, -26, 32, A, `stroke="${I}" stroke-width="7"`)}${l('M0 -58Q8 -74 22 -72', 6)}`,
      `${p('M-30 -80H30L22 -34Q0 -20 -22 -34ZM-5 -30H5V-6H-5Z', B, `stroke="${I}" stroke-width="6"`)}${p('M-30 0Q0 12 30 0L20 -8H-20Z', I)}`,
    ]
    const items = Array.from({ length: 10 }, (_, i) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      e.innerHTML = kinds[(i * 3) % 4]
      box.append(e)
      return { e, z: i / 5, k: i % 2 ? 1 : -1 }
    })
    // the cloth runs from 0 (his end) to 1 (yours)
    const at = (z: number) => 362 + (742 - 362) * z ** 1.7
    const wide = (z: number) => 88 + (at(z) - 362) * 0.411
    const put = () => {
      let rows = ''
      for (let i = 0; i < 9; i++) {
        const z = ((i + s.t * 4.5) % 9) / 9
        const y = at(z)
        const y2 = at(Math.min(1, z + 0.055))
        rows += p(`M${800 - wide(z)} ${y}H${800 + wide(z)}L${800 + wide(z + 0.055)} ${y2}H${800 - wide(z + 0.055)}Z`, A, 'opacity=".85"')
      }
      chk.innerHTML = rows
      items.forEach((o) => {
        const z = (o.z + s.t * 0.5) % 2 / 2
        o.e.setAttribute('transform', `translate(${800 + o.k * wide(z) * 0.52} ${at(z)}) scale(${0.18 + z ** 1.5 * 0.95})`)
        o.e.style.opacity = z > 0.93 ? '0' : '1'
      })
      const k = 0.36 + Math.min(1, s.t / 4) ** 1.4 * 1.3
      $(a, '.who').setAttribute('transform', `translate(800 ${372 + Math.min(1, s.t / 4) ** 1.4 * 170}) scale(${k})`)
      // near the end he is on this side of the cloth
      if (s.t > 3 && box.nextSibling !== $(a, '.who')) box.after($(a, '.who'))
    }
    put()
    if (a.slow) gsap.to($$(a, '.fl'), { scaleY: 1.18, transformOrigin: '50% 100%', duration: 0.5, yoyo: true, repeat: -1, stagger: 0.14 })
    let to = 0
    const pull = (n: number) => {
      if (a.isDone()) return
      to = Math.min(4, to + n)
      gsap.to(s, { t: to, duration: 0.7 * a.slow, ease: 'power2.out', onUpdate: put, overwrite: true, onComplete: put })
      sfx('tecido', { vol: 0.5 })
      hush({ f: 900, to: 400, q: 0.8, dur: 0.4, vol: 0.09, attack: 0.1 })
      if (to >= 4) a.done()
    }
    a.act('cloth', () => pull(1))
    a.drag('cloth', (_, dy) => dy > 0 && pull(dy / 130))
  },
  note: x('A dinner table so long that he was a dot at the other end. I pulled the tablecloth, and the plates, the candles and the man in the suit slid all the way to me.', 'Uma mesa tão comprida que ele era um pontinho do outro lado. Puxei a toalha, e os pratos, as velas e o homem de terno vieram deslizando até mim.'),
}

// ------------------------------------------------------------------ 4
const lift: Dream = {
  id: 'lift', pal: ['#f4ead2', '#1f1a17', '#c8202f', '#c39a4b'], place: x('A lift with years instead of floors', 'Um elevador com anos no lugar dos andares'), bell: [800, 330, 1.1],
  art: (L) => {
    const btn = (id: string, y: number, t: string, say: string) => hot(id, say, `${r(1062, y - 44, 168, 88, 'transparent')}<rect class="bt" x="1070" y="${y - 38}" width="152" height="76" rx="38" fill="${P}" stroke="${I}" stroke-width="7"/>${words(1146, y + 11, t.length > 5 ? 28 : 33, t, I, 'text-anchor="middle" font-weight="800"')}`)
    const E = L === 'en'
    const room = g(800, 690, chair, 0.9)
    return `${r(-1000, -900, 3600, 2600, B)}${Array.from({ length: 12 }, (_, i) => r(-1000 + i * 320, -900, 14, 1590, I, 'opacity=".35"')).join('')}${r(-1000, -900, 3600, 1590, DOTP, 'opacity=".16"')}
    <svg x="560" y="130" width="440" height="560" viewBox="560 130 440 560" class="view"><g class="v" data-v="old">${r(560, 130, 440, 560, P)}${c(890, 250, 60, A)}${r(560, 470, 440, 220, B)}${r(590, 270, 130, 210, I)}${r(740, 330, 110, 150, I)}${[610, 650, 690].map((q) => r(q, 300, 18, 24, P)).join('')}${p('M600 610L640 560H790L850 600H940L960 640H600Z', A, `stroke="${I}" stroke-width="7"`)}${c(670, 642, 28, I)}${c(890, 642, 28, I)}${l('M920 590L960 560', 7)}</g>
      <g class="v" data-v="then" style="display:none">${r(560, 130, 440, 560, I)}${r(600, 240, 360, 250, B)}${r(640, 270, 280, 190, P)}${words(780, 350, 40, E ? 'NO SIGNAL' : 'SEM SINAL', I, 'text-anchor="middle" font-weight="800"')}${r(640, 380, 280, 80, DOTS)}${p('M560 560H1000V690H560Z', A)}${r(830, 510, 60, 50, P)}</g>
      <g class="v" data-v="yest" style="display:none">${r(560, 130, 440, 560, B)}${r(560, 600, 440, 90, I)}${p('M590 610V480Q620 440 680 450H960V610Z', P, `stroke="${I}" stroke-width="7"`)}${p('M690 480Q760 450 960 470V560H690Z', A)}${c(660, 490, 26, P, `stroke="${I}" stroke-width="6"`)}${r(820, 200, 110, 130, I)}${r(832, 212, 86, 106, DOTA)}</g>
      <g class="v" data-v="tom" style="display:none">${r(560, 130, 440, 560, B)}${r(640, 230, 280, 400, P, `stroke="${I}" stroke-width="10"`)}${r(692, 296, 176, 268, B, `stroke="${I}" stroke-width="8"`)}${r(724, 340, 112, 180, P, `stroke="${I}" stroke-width="6"`)}${r(748, 376, 64, 112, B, `stroke="${I}" stroke-width="4"`)}${r(560, 630, 440, 60, I)}${room}</g></svg>
    <g class="dl">${r(560, 130, 220, 560, A, `stroke="${I}" stroke-width="8"`)}${r(590, 170, 160, 480, LINES, 'opacity=".25"')}</g><g class="dr">${r(780, 130, 220, 560, A, `stroke="${I}" stroke-width="8"`)}${r(810, 170, 160, 480, LINES, 'opacity=".25"')}</g>
    ${l('M548 700V118H1012V700', 26)}${p('M676 112A104 104 0 0 1 884 112Z', P, `stroke="${I}" stroke-width="10"`)}<g class="needle" transform="rotate(-70 780 108)">${l('M780 108V26', 8, A)}</g>${c(780, 108, 13, I)}
    ${floor(690)}${r(1050, 170, 192, 440, I)}${btn('old', 236, '1962', E ? 'Press 1962' : 'Apertar 1962')}${btn('then', 336, '1989', E ? 'Press 1989' : 'Apertar 1989')}${btn('yest', 436, E ? 'yesterday' : 'ontem', E ? 'Press yesterday' : 'Apertar ontem')}${btn('tom', 536, E ? 'tomorrow' : 'amanhã', E ? 'Press tomorrow' : 'Apertar amanhã')}
    <g class="who" transform="translate(460 692) scale(-1.1 1.1)">${him()}</g>`
  },
  first: ln('lift.first', 'Which floor? I have been here since before there were buttons.', 'Que andar? Eu estou aqui desde antes dos botões.'),
  hint: ln('lift.hint', 'The last button is the one you came for. Tomorrow, please.', 'O último botão é o que você veio apertar. Amanhã, por favor.'),
  turn: ln('lift.turn', 'Tomorrow is the same lift with an empty chair in it. That is why I came up tonight.', 'Amanhã é este mesmo elevador com a cadeira vazia. Por isso eu subi hoje.'),
  talk: [ln('lift.t1', 'I bought this suit in the first one. It still fits, which worries me.', 'Comprei este terno no primeiro andar. Ainda serve, e isso me preocupa.')],
  run(a) {
    let busy = false
    // a button pressed while the lift is moving is answered as soon as it stops
    let next: [string, number] | null = null
    const go = (id: string, turn: number) => {
      if (busy) return void (next = [id, turn])
      busy = true
      const d = 0.55 * a.slow
      sfx('botao')
      note({ f: 660, dur: 0.2, vol: 0.05 })
      gsap.timeline({ onComplete: () => { busy = false; const n = next; next = null; if (n && !a.isDone()) go(...n) } })
        .to('.dl', { x: 0, duration: d }).to('.dr', { x: 0, duration: d }, '<')
        .to('.needle', { attr: { transform: `rotate(${turn} 780 108)` }, duration: 1.2 * a.slow, ease: 'power1.inOut' })
        .to('.who', { y: a.slow ? 5 : 0, duration: 0.12, yoyo: true, repeat: 5 }, '<')
        .add(() => { $$(a, '.v').forEach((v) => (v.style.display = v.dataset.v === id ? '' : 'none')); sfx('elevador-sino'); [784, 988].forEach((f, i) => note({ f, dur: 1, vol: 0.05, at: i * 0.16 })) })
        .to('.dl', { x: -198, duration: d * 1.3, ease: 'power2.inOut' }).to('.dr', { x: 198, duration: d * 1.3, ease: 'power2.inOut' }, '<')
        .add(() => { if (id === 'tom' && !a.isDone()) a.done() })
      $$(a, '.bt').forEach((b) => b.setAttribute('fill', b.parentElement!.dataset.act === id ? A : P))
      hush({ f: 220, to: 150, q: 1, dur: 1.4, vol: 0.12, attack: 0.3, at: 0.5 })
    }
    a.act('old', () => go('old', -70)); a.act('then', () => go('then', -24)); a.act('yest', () => go('yest', 24)); a.act('tom', () => go('tom', 70))
  },
  note: x('A lift with years on the buttons. He worked in it. I pressed tomorrow, and the doors opened on the same lift, with the chair empty.', 'Um elevador com anos nos botões. Ele trabalhava lá. Apertei amanhã, e a porta abriu no mesmo elevador, com a cadeira vazia.'),
}

// ------------------------------------------------------------------ 5
const HATS = ['M-46 -8H46L40 -18H28L22 -54Q0 -64 -22 -54L-28 -18H-40Z', 'M-34 -8H34Q36 -46 0 -48Q-36 -46 -34 -8ZM34 -12L62 -6L34 -4Z', 'M-40 -8H40L30 -20H24V-74H-24V-20H-30Z', 'M-30 -8Q-40 -50 0 -52Q40 -50 30 -8ZM0 -52L6 -66L-8 -64Z']
const coat = (k: number) => `${l('M0 -96V-70', 6)}${p('M-14 -78L-66 -52L-74 80H74L66 -52L14 -78Q0 -62 -14 -78Z', k % 2 ? B : P, `stroke="${I}" stroke-width="6"`)}${p('M-14 -78L0 -20L14 -78Q0 -62 -14 -78Z', I)}<g class="hat"><g transform="translate(0 -92)">${p(HATS[k % 4], k % 3 ? A : I, `stroke="${I}" stroke-width="5"`)}</g></g>`
const stage: Dream = {
  id: 'stage', pal: ['#fbeed0', '#1c0b20', '#f3bf2f', '#a3304c'], place: x('A theatre full of coats', 'Um teatro cheio de casacos'), bell: [800, 610, 1.1],
  art: () => `${r(-1000, -900, 3600, 2600, B)}${r(-1000, -900, 3600, 1090, LINES, 'opacity=".3"')}
    ${[-1, 0, 1, 2].map((k) => `${p(`M${200 + k * 420} 190A130 130 0 0 1 ${460 + k * 420} 190Z`, A, `stroke="${I}" stroke-width="8"`)}`).join('')}${r(-1000, 190, 3600, 34, I)}
    <g class="rows">${[0, 1, 2].map((row) => `<g>${Array.from({ length: 13 }, (_, i) => { const k = 0.72 + row * 0.2; const sx = 800 + (i - 6 + (row % 2) * 0.5) * 190 * k; const sy = 350 + row * 150; return `<g class="seat" data-r="${row}" data-x="${sx.toFixed(0)}" data-y="${sy}" transform="translate(${sx.toFixed(0)} ${sy}) scale(${k.toFixed(2)})">${coat(i * 3 + row * 5)}</g>` }).join('')}<path d="M-1000 ${384 + row * 150}H2600V${470 + row * 150}H-1000Z" fill="${I}"/>${Array.from({ length: 15 }, (_, i) => `<rect x="${800 + (i - 7.4) * 190 * (0.72 + row * 0.2)}" y="${372 + row * 150}" width="${120 * (0.72 + row * 0.2)}" height="60" rx="20" fill="${A}" opacity=".35"/>`).join('')}</g>`).join('')}</g>
    ${p('M-1000 -900H330Q250 -300 60 100Q-60 420 -90 730H-1000ZM2600 -900H1270Q1350 -300 1540 100Q1660 420 1690 730H2600Z', A, 'opacity="0"')}
    <mask id="dm-spot"><rect x="-1000" y="-900" width="3600" height="2800" fill="#fff"/><g class="hole"><circle r="210" fill="#777"/><circle r="172" fill="#000"/></g></mask><rect x="-1000" y="-900" width="3600" height="2800" fill="${I}" opacity=".93" mask="url(#dm-spot)" style="pointer-events:none"/>
    ${p('M-1000 734Q800 690 2600 734V1900H-1000Z', I)}${Array.from({ length: 9 }, (_, i) => p(`M${150 + i * 162} 744A26 26 0 0 1 ${202 + i * 162} 744Z`, A)).join('')}`,
  first: ln('stage.first', 'You are on. Everybody came. Find me with the light.', 'É a sua vez. Veio todo mundo. Ache a minha cadeira com a luz.'),
  hint: ln('stage.hint', 'Move the light over the seats. Mine is the only coat with a face.', 'Passe a luz pelas cadeiras. O meu é o único casaco com rosto.'),
  turn: ln('stage.turn', 'There you are. They always clap before the play. Afterwards nobody has hands.', 'Achou. Eles sempre batem palmas antes da peça. Depois ninguém tem mãos.'),
  talk: [ln('stage.t1', 'You know the lines. You wrote them tomorrow.', 'Você sabe o texto. Foi você quem escreveu, amanhã.')],
  run(a) {
    const seats = $$(a, '.seat').filter((s) => +s.dataset.x! > 440 && +s.dataset.x! < 1160 && Math.hypot(+s.dataset.x! - 800, +s.dataset.y! - 340) > 230)
    const mine = seats[rnd(seats.length)]
    const [mx, my] = [+mine.dataset.x!, +mine.dataset.y!]
    const k = 0.72 + +mine.dataset.r! * 0.2
    mine.innerHTML = `<g class="who" transform="translate(0 78) scale(.86)">${bust()}</g>`
    const pos = { x: 800, y: 60 }
    const to = { x: 800, y: 300 }
    const hole = $(a, '.hole')
    let on = 0
    a.move((q, y) => ((to.x = q), (to.y = Math.min(700, y))))
    a.keys((dx, dy) => ((to.x += dx * 60), (to.y = Math.max(60, Math.min(690, to.y + dy * 60)))))
    // speaking to him from the keyboard also points the light
    mine.addEventListener('focusin', () => ((to.x = mx), (to.y = my - 60)))
    a.every((t, dt) => {
      const e = a.slow ? 1 - Math.exp(-dt * 7) : 1
      pos.x += (to.x - pos.x) * e
      pos.y += (to.y - pos.y) * e
      hole.setAttribute('transform', `translate(${pos.x.toFixed(1)} ${(pos.y + Math.sin(t * 1.7) * 5 * a.slow).toFixed(1)})`)
      const near = Math.hypot(pos.x - mx, pos.y - (my - 40)) < 96 + 20 * k
      on = near ? on + dt : 0
      if (on > 0.8 && !a.isDone()) {
        a.done()
        $$(a, '.hat').forEach((h, i) => gsap.to(h, { y: -46, duration: 0.36 * a.slow, delay: (i % 11) * 0.05, yoyo: true, repeat: 3, ease: 'power2.out' }))
        for (let i = 0; i < 46; i++) hush({ f: 1500 + Math.random() * 1600, q: 1.6, dur: 0.04, vol: 0.035, at: Math.random() * 2.6, pan: Math.random() * 1.6 - 0.8 })
      }
    })
  },
  note: x('I was on a stage. The seats were full of coats and hats with nobody inside. I moved the light along the rows until one of the coats had a face.', 'Eu estava num palco. As cadeiras estavam cheias de casacos e chapéus sem ninguém dentro. Passei a luz pelas filas até que um dos casacos tinha rosto.'),
}

// ------------------------------------------------------------------ 6
const roof: Dream = {
  id: 'roof', pal: ['#f6f1e2', '#16213d', '#ea5a2d', '#90b6cb'], place: x('A roof where it was snowing calendars', 'Um telhado onde nevava calendário'), bell: [520, 420, 1.05],
  art: () => `${r(-1000, -900, 3600, 2600, B)}${c(980, 210, 210, P)}${p('M980 0A210 210 0 0 1 980 420A250 250 0 0 0 980 0Z', DOTS, 'opacity=".5"')}${[[1060, 160, 26], [1020, 290, 40], [900, 230, 18]].map(([q, y, k]) => c(q, y, k, B, 'opacity=".55"')).join('')}
    ${[[-900, 420, 380], [-480, 520, 300], [-140, 380, 260], [150, 500, 260], [430, 560, 240], [1240, 470, 300], [1580, 360, 260], [1880, 500, 420]].map(([q, y, w], i) => `${p(`M${q} 1200V${y}L${q + w / 2} ${y - 90}L${q + w} ${y}V1200Z`, I, 'opacity=".8"')}${[0, 1, 2].map((n) => r(q + 40 + (n % 2) * 90, y + 40 + n * 66, 34, 42, (i + n) % 3 ? I : A)).join('')}`).join('')}
    <g class="back"></g>
    ${p('M-1000 1900V800L620 630H1010L2600 830V1900Z', I)}${p('M-1000 800L620 630H1010L2600 830L2600 850L1010 654H620L-1000 822Z', P)}
    ${r(1090, 470, 100, 210, A, `stroke="${I}" stroke-width="8"`)}${r(1078, 448, 124, 30, P, `stroke="${I}" stroke-width="7"`)}${[0, 1, 2, 3].map((i) => l(`M1096 ${520 + i * 40}H1184`, 5)).join('')}
    <g class="who" transform="translate(820 640) scale(1.12)">${him()}${l('M-88 -172L-72 -470', 8)}${p('M-262 -430Q-240 -590 -66 -596Q110 -588 128 -430Q96 -462 60 -432Q24 -466 -8 -432Q-40 -468 -72 -434Q-108 -468 -140 -432Q-176 -464 -202 -432Q-232 -460 -262 -430Z', A, `stroke="${I}" stroke-width="7" stroke-linejoin="round"`)}${l('M-66 -596V-622M-66 -596Q-150 -540 -140 -432M-66 -596Q20 -540 -8 -432', 5)}</g><clipPath id="dm-rf"><rect x="-1000" y="-900" width="3600" height="1632"/></clipPath><g clip-path="url(#dm-rf)"><g class="front"></g></g>`,
  first: ln('roof.first', 'It has been coming down since supper. Mind the leap years.', 'Está caindo desde a janta. Cuidado com os anos bissextos.'),
  hint: ln('roof.hint', 'Catch a page, before it melts.', 'Pegue uma folha, antes que derreta.'),
  turn: ln('roof.turn', 'All of them the same day. You see why I needed the umbrella.', 'Todas do mesmo dia. Agora você entende o guarda-chuva.'),
  talk: [ln('roof.t1', 'Yesterday does not fall. Yesterday is what the roof is made of.', 'Ontem não cai. Ontem é do que o telhado é feito.')],
  run(a) {
    const E = a.L === 'en'
    const mon = a.next.toLocaleDateString(a.L, { month: 'short' }).replace('.', '').toUpperCase()
    let got = 0
    const make = (i: number, start: boolean) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      const hotOne = i % 3 !== 0
      const face = `${r(-52, -62, 104, 124, 'transparent')}<g class="pg">${r(-40, -50, 80, 100, P, `stroke="${I}" stroke-width="6"`)}${r(-40, -50, 80, 28, A)}<text class="m" x="0" y="-28" text-anchor="middle" font-size="22" font-weight="800" fill="${P}">${hotOne ? '?' : ''}</text><text class="n" x="0" y="34" text-anchor="middle" font-size="54" font-weight="800" fill="${I}">${1 + rnd(28)}</text></g>`
      e.innerHTML = hotOne ? hot(`page${i}`, E ? 'Catch a falling page' : 'Pegar uma folha que cai', face) : face
      $(a, hotOne ? '.front' : '.back').append(e)
      const k = hotOne ? 1 : 0.55
      const sx = hotOne ? 400 + ((i * 263) % 800) : -300 + rnd(2200)
      gsap.set(e, { x: sx, y: -200, scale: k, rotation: rnd(40) - 20 })
      const fall = gsap.to(e, { y: 900, duration: (hotOne ? 9 : 14) + rnd(5), ease: 'none', repeat: -1 })
      fall.progress(start ? 0.08 + ((i * 37) % 80) / 100 : 0)
      const sway = gsap.to(e, { x: `+=${80 + rnd(60)}`, rotation: `+=${40 - rnd(80)}`, duration: 2.2 + Math.random(), yoyo: true, repeat: -1, ease: 'sine.inOut' })
      if (!a.slow) { fall.pause(); sway.pause() }
      const b = e.querySelector<SVGGElement>('.dm-hot')
      const grab = () => {
        if (b!.dataset.got) return
        b!.dataset.got = '1'
        fall.kill()
        sway.kill()
        e.querySelector('.m')!.textContent = mon
        e.querySelector('.n')!.textContent = String(a.next.getDate())
        b!.setAttribute('aria-label', a.next.toLocaleDateString(a.L, { day: 'numeric', month: 'long' }))
        gsap.to(e, { x: 470 + (got % 5) * 88, y: 96, rotation: rnd(12) - 6, scale: 1, duration: 0.7 * a.slow, ease: 'back.out(1.4)' })
        sfx('papel', { vol: 0.5 })
        note({ f: 440 + got * 90, dur: 0.7, vol: 0.05, type: 'triangle' })
        if (++got === 3) a.done(String(got))
      }
      if (b) a.act(`page${i}`, grab)
    }
    for (let i = 0; i < 21; i++) make(i, true)
  },
  note: x('A roof, and it was snowing calendar pages. Whichever one I caught, it was tomorrow’s. He had brought an umbrella.', 'Um telhado, e nevava folha de calendário. Qualquer uma que eu pegasse era a de amanhã. Ele tinha levado guarda-chuva.'),
}

// ------------------------------------------------------------------ 7
const lampHand = `${c(0, 0, 96, P, 'opacity=".28"')}${c(0, 0, 54, P, 'opacity=".5"')}<path d="M-16 -8Q-20 -34 0 -46Q20 -34 16 -8Z" fill="${A}" stroke="${I}" stroke-width="5"/>${r(-13, -8, 26, 74, P, `stroke="${I}" stroke-width="6"`)}${p('M-36 72Q-42 44 -20 42L22 40Q38 44 34 58L40 200H-30Z', P, `stroke="${I}" stroke-width="6" stroke-linejoin="round"`)}${l('M-18 56H28M-16 72H28M-12 88H26', 4)}${p('M-34 130H44L60 400H-50Z', I)}`
const barber: Dream = {
  id: 'barber', pal: ['#fbeddc', '#1d262c', '#e8604c', '#54a596'], place: x('A mirror that was running late', 'Um espelho atrasado'), bell: [1000, 560, 1.05],
  art: (L) => `${r(-1000, -900, 3600, 2600, B)}${Array.from({ length: 17 }, (_, i) => Array.from({ length: 9 }, (_, j) => r(-960 + i * 210, -880 + j * 176, 196, 162, j % 2 ^ i % 2 ? DOTP : P, `opacity="${j % 2 ^ i % 2 ? 0.25 : 0.1}"`)).join('')).join('')}
    <rect x="440" y="60" width="720" height="560" rx="280" fill="${I}"/><clipPath id="dm-gl"><rect x="462" y="82" width="676" height="516" rx="258"/></clipPath>
    <g clip-path="url(#dm-gl)">${r(440, 60, 720, 560, P)}${r(440, 60, 720, 560, DOTA, 'opacity=".16"')}${r(440, 500, 720, 140, B)}${r(600, 150, 130, 190, B, `stroke="${I}" stroke-width="7"`)}${l('M665 150V340M600 245H730', 6)}<g class="who" transform="translate(860 600) scale(1.06)">${him()}</g><g class="late">${lampHand}</g>${p('M520 60L700 620H620L440 60ZM760 60L880 620H850L730 60Z', P, 'opacity=".3"')}</g>
    ${floor(690)}${r(-1000, 640, 3600, 56, P, `stroke="${I}" stroke-width="8"`)}${[[470, A], [540, P], [1090, A], [1150, B], [250, B], [1330, P]].map(([q, f]) => `${r(+q - 18, 556, 36, 84, String(f), `stroke="${I}" stroke-width="6"`)}${r(+q - 9, 534, 18, 24, I)}`).join('')}
    ${g(1420, 700, chair, 1.1)}<g class="hand" style="pointer-events:none">${lampHand}</g><rect class="dm-hot" data-act="glass" role="button" tabindex="0" aria-label="${L === 'en' ? 'Hold the candle still in front of the mirror' : 'Parar a vela na frente do espelho'}" x="440" y="60" width="720" height="560" fill="transparent"/>`,
  first: ln('barber.first', 'Move your hand. No, wait for the mirror, it is a little behind.', 'Mexa a mão. Espere o espelho, ele está um pouco atrasado.'),
  hint: ln('barber.hint', 'Now stop. Keep the candle still, and watch what your hand does.', 'Agora pare. Segure a vela quieta e veja o que a sua mão faz.'),
  turn: ln('barber.turn', 'It caught up. Now it is ahead of you, and I do not think it is coming back.', 'Ele alcançou você. Agora está na frente, e acho que não volta mais.'),
  talk: [ln('barber.t1', 'I am only in there. Look at the chair on your side, if you like.', 'Eu só estou do lado de lá. Olhe a cadeira do seu lado, se quiser.')],
  run(a) {
    const trail: [number, number, number][] = [[0, 640, 420]]
    const at = { x: 640, y: 420 }
    let to = { x: 640, y: 420 }
    let moved = 0
    let still = 0
    let ahead = 0
    const go = (q: number, y: number) => {
      const d = Math.hypot(q - to.x, y - to.y)
      if (d < 3) return
      moved += d
      still = 0
      to = { x: q, y: Math.min(560, y) }
    }
    a.move(go)
    a.keys((dx, dy) => go(to.x + dx * 60, to.y + dy * 50))
    a.act('glass', () => ((moved = Math.max(moved, 500)), (still = Math.max(still, 1))))
    a.every((t, dt) => {
      const e = a.slow ? 1 - Math.exp(-dt * 12) : 1
      at.x += (to.x - at.x) * e
      at.y += (to.y - at.y) * e
      still += dt
      $(a, '.hand').setAttribute('transform', `translate(${at.x.toFixed(1)} ${at.y.toFixed(1)})`)
      trail.push([t, at.x, at.y])
      while (trail.length > 2 && trail[1][0] < t - 1.5) trail.shift()
      let [, q, y] = trail[0]
      if (moved > 400 && still > 2.6 && !ahead) {
        ahead = t
        $(a, '.hand').style.opacity = '0.85'
        if (!a.isDone()) a.done()
        ;[523, 494, 440].forEach((f, i) => note({ f, dur: 1.2, vol: 0.04, at: i * 0.3, type: 'triangle' }))
      }
      if (ahead) {
        // your hand is still; the other one waves, and then points at the clock before there is a clock
        const u = Math.min(1, (t - ahead) / 1.4)
        q += Math.sin((t - ahead) * 5.2) * 74 * u * (a.slow || 0.2)
        y -= 70 * u
      }
      $(a, '.late').setAttribute('transform', `translate(${q.toFixed(1)} ${(y - 20).toFixed(1)}) scale(.78)`)
    })
  },
  note: x('A barber’s mirror that was running late. My hand moved and the hand in the glass moved after it. I stopped, and the other one did not. He was only on the inside.', 'O espelho de uma barbearia, atrasado. Eu mexia a mão, e a mão do vidro mexia depois. Eu parei, e a outra não. Ele só existia lá dentro.'),
}

// ------------------------------------------------------------------ 8
const cabinet = (id: string, L: Lang, n: number) => `${r(-70, -330, 140, 336, B, `stroke="${I}" stroke-width="8"`)}${[0, 1, 2].map((i) => `${i === n ? '' : `${r(-56, -314 + i * 104, 112, 90, P, `stroke="${I}" stroke-width="6"`)}${r(-18, -276 + i * 104, 36, 12, I)}`}`).join('')}${hot(id, L === 'en' ? 'Open a drawer' : 'Abrir uma gaveta', `${r(-80, -324 + n * 104, 160, 110, 'transparent')}<g class="dw">${p(`M-56 ${-314 + n * 104}H56V${-224 + n * 104}H-56Z`, A, `stroke="${I}" stroke-width="6"`)}${r(-20, -278 + n * 104, 40, 14, I)}</g>`)}`
const field: Dream = {
  id: 'field', pal: ['#fdeab4', '#2c200f', '#dc4a1f', '#e8b132'], place: x('A field where filing cabinets grew', 'Um campo onde nasciam arquivos de aço'), bell: [800, 170, 1.2],
  art: (L) => {
    const row = (y: number, k: number, f: string, seed: number) => `<g class="wh"><path d="${Array.from({ length: 74 }, (_, i) => { const q = -1000 + i * 50 + ((i * seed) % 23); const h = (86 + ((i * 31) % 50)) * k; return `M${q} ${y + 60}Q${q + 6} ${y - h * 0.4} ${q + 16} ${y - h}` }).join('')}" stroke="${I}" stroke-width="${5 * k}" fill="none"/>${Array.from({ length: 74 }, (_, i) => { const q = -984 + i * 50 + ((i * seed) % 23); const h = (86 + ((i * 31) % 50)) * k; return `<ellipse cx="${q}" cy="${y - h}" rx="${8 * k}" ry="${24 * k}" transform="rotate(14 ${q} ${y - h})" fill="${f}" stroke="${I}" stroke-width="${3.4 * k}"/>` }).join('')}</g>`
    return `${r(-1000, -900, 3600, 2600, P)}${c(560, 210, 130, A)}${c(560, 210, 176, DOTA, 'opacity=".5"')}${p('M-1000 470Q-200 400 500 452Q1200 500 2600 420V1900H-1000Z', B)}${p('M-1000 470Q-200 400 500 452Q1200 500 2600 420V640H-1000Z', DOTP, 'opacity=".3"')}
    ${[[250, 520, 0.5], [1380, 500, 0.45], [1010, 488, 0.32], [40, 560, 0.7]].map(([q, y, k]) => g(q, y, `${r(-70, -330, 140, 336, I)}${[0, 1, 2].map((i) => r(-56, -314 + i * 104, 112, 90, B)).join('')}`, k)).join('')}${row(560, 0.7, P, 7)}
    ${g(470, 668, cabinet('d1', L, 0), 0.94)}${g(1130, 672, cabinet('d2', L, 1), 1)}${g(660, 640, cabinet('d3', L, 1), 0.72)}${g(1290, 660, cabinet('d4', L, 0), 0.9)}${g(330, 690, cabinet('d5', L, 1), 1.04)}
    <g class="who" transform="translate(880 706) scale(1.06)">${him()}</g><g class="out"></g>${floor(712)}${row(730, 1.05, B, 11)}`
  },
  first: ln('field.first', 'It was a good year. Three drawers to the acre.', 'Foi um ano bom. Três gavetas por metro.'),
  hint: ln('field.hint', 'The red drawers are ripe. Open a few.', 'As gavetas vermelhas estão maduras. Abra algumas.'),
  turn: ln('field.turn', 'That is everything they ever filed about me. It flies away every night, and every morning they type it again.', 'Isso é tudo o que já arquivaram sobre mim. Toda noite voa, e toda manhã eles batem à máquina de novo.'),
  talk: [ln('field.t1', 'Your folder is under the one on the left. I did not read it. I only watered it.', 'A sua pasta está embaixo do arquivo da esquerda. Eu não li. Só reguei.')],
  run(a) {
    if (a.slow) $$(a, '.wh').forEach((e, i) => gsap.to(e, { skewX: 4, transformOrigin: '50% 100%', duration: 2.4 + i, yoyo: true, repeat: -1, ease: 'sine.inOut' }))
    const bird = `<g class="bd">${p('M0 0L-46 -26L-20 0L-46 22Z', P, `stroke="${I}" stroke-width="5" stroke-linejoin="round"`)}${p('M0 0L-14 -34L22 -6L60 -4L22 8Z', P, `stroke="${I}" stroke-width="5" stroke-linejoin="round"`)}${l('M-6 -14H12M-4 -6H20', 3)}</g>`
    const things: ((q: number, y: number) => void)[] = [
      (q, y) => Array.from({ length: 9 }, (_, i) => out(bird, q, y, { x: q + 300 - rnd(600), y: -500 - rnd(200), duration: 3 + Math.random() * 1.6, delay: i * 0.13, ease: 'power1.in' })),
      (q, y) => out(`${c(0, 0, 66, P, `stroke="${I}" stroke-width="7"`)}${words(0, 24, 62, 'Zz', I, 'text-anchor="middle" font-weight="800"')}`, q, y, { y: y - 420, x: q + 60, duration: 4, ease: 'power1.out', opacity: 0 }),
      (q, y) => Array.from({ length: 6 }, (_, i) => out(`${p('M-90 0Q-60 -46 -30 0T30 0T90 0V26H-90Z', i % 2 ? B : P, `stroke="${I}" stroke-width="5"`)}`, q, y, { x: q + (i % 2 ? 1 : -1) * (120 + i * 40), y: y + 60 + i * 14, duration: 1.8, delay: i * 0.12, ease: 'power2.out' })),
      (q, y) => out(g(0, 0, chair, 0.5), q, y + 60, { y: y - 260, rotation: 340, duration: 3.4, ease: 'power1.out' }),
    ]
    const out = (s: string, q: number, y: number, v: gsap.TweenVars) => {
      const e = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      e.innerHTML = s
      $(a, '.out').append(e)
      gsap.set(e, { x: q, y })
      if (a.slow) gsap.fromTo(e, { scale: 0.2 }, { scale: 1, duration: 0.5 })
      gsap.to(e, a.slow ? v : { ...v, duration: 0.01, delay: 0 })
      const w = e.querySelector('.bd')
      if (w && a.slow) gsap.to(w, { scaleY: 0.4, duration: 0.16, yoyo: true, repeat: 40 })
    }
    let n = 0
    const at: Record<string, [number, number]> = { d1: [470, 420], d2: [1130, 450], d3: [660, 480], d4: [1290, 420], d5: [330, 450] }
    for (const id of Object.keys(at)) a.act(id, (el) => {
      if (el.dataset.open) return
      el.dataset.open = '1'
      gsap.to(el.querySelector('.dw'), { y: 16, scaleX: 1.12, scaleY: 1.16, transformOrigin: '50% 0%', duration: 0.4 * a.slow, ease: 'back.out(2)' })
      sfx('gaveta')
      hush({ f: 420, to: 260, q: 1.4, dur: 0.3, vol: 0.2 })
      things[n % things.length](...at[id])
      if (++n === 3) a.later(1500 * a.slow, () => a.done(String(n)))
    })
  },
  note: x('A wheat field with filing cabinets growing in it. I opened the red drawers. Paper birds came out of one, and out of another a bit of sea.', 'Um campo de trigo com arquivos de aço nascendo no meio. Abri as gavetas vermelhas. De uma saíram pássaros de papel, de outra um pedaço de mar.'),
}

// ------------------------------------------------------------------ 9
const station: Dream = {
  id: 'station', pal: ['#efe8d3', '#13212c', '#e09a16', '#7198a2'], place: x('A station where I turned the clock', 'Uma estação onde eu girava o relógio'), bell: [800, 560, 1.05],
  art: (L) => `${r(-1000, -900, 3600, 2600, B, 'class="sky"')}<g class="orb" transform="rotate(-40 800 640)">${c(800, -60, 74, P)}${c(800, 1340, 60, A)}</g>
    ${p('M-1000 330H2600V356H-1000Z', I)}${[-700, -260, 180, 1420, 1860, 2300].map((q) => `${r(q - 13, 340, 26, 350, I)}${l(`M${q - 90} 352Q${q} 370 ${q} 460M${q + 90} 352Q${q} 370 ${q} 460`, 9)}`).join('')}${p('M-1000 330L-900 250H2500L2600 330Z', A, `stroke="${I}" stroke-width="8"`)}${p('M-1000 330L-900 250H2500L2600 330Z', LINES, 'opacity=".25"')}
    <g class="train">${[0, 1, 2, 3, 4, 5].map((i) => g(i * 330, 0, `${r(0, 470, 310, 210, i % 2 ? A : P, `stroke="${I}" stroke-width="9"`)}${[0, 1, 2].map((j) => `${r(18 + j * 96, 492, 82, 74, i % 2 ? P : B, `stroke="${I}" stroke-width="6"`)}${r(44 + j * 96, 586, 30, 11, I)}${r(18 + j * 96, 578, 82, 74, 'none', `stroke="${I}" stroke-width="6"`)}`).join('')}${c(60, 690, 24, I)}${c(250, 690, 24, I)}`)).join('')}</g>
    ${floor(690)}${r(-1000, 690, 3600, 14, A)}
    ${l('M800 -900V60', 14)}${c(800, 270, 226, I)}${c(800, 270, 200, P)}${Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 800 270)">${r(792, 84, 16, i % 3 ? 22 : 40, I)}</g>`).join('')}<g class="hr">${l('M800 270V170', 18)}</g>
    ${hot('hand', L === 'en' ? 'Turn the hand of the clock' : 'Girar o ponteiro do relógio', `<circle cx="800" cy="270" r="200" fill="transparent"/><g class="mn">${l('M800 300V104', 12, A)}${c(800, 112, 24, A, `stroke="${I}" stroke-width="7"`)}</g>`)}${c(800, 270, 15, I, 'style="pointer-events:none"')}
    <g class="who" transform="translate(1096 694) scale(1.04)">${him()}</g>`,
  first: ln('station.first', 'Mine is the next one. It has been the next one for a while.', 'O meu é o próximo. Faz um bom tempo que é o próximo.'),
  hint: ln('station.hint', 'If you are in a hurry, turn the hand. Everybody here does it when the guard is asleep.', 'Se está com pressa, gire o ponteiro. Aqui todo mundo faz isso quando o guarda dorme.'),
  turn: ln('station.turn', 'A whole day, and you never let go of the clock. It never let go of you either.', 'Um dia inteiro, e você não largou o relógio. Ele também não largou você.'),
  talk: [ln('station.t1', 'The carriages are full of forms. Somebody has to travel.', 'Os vagões vão cheios de formulários. Alguém precisa viajar.')],
  run(a) {
    const s = { m: 0 } // minutes gone by
    let last = 0
    const night = '#22364f'
    const put = () => {
      $(a, '.mn').setAttribute('transform', `rotate(${s.m * 6} 800 270)`)
      $(a, '.hr').setAttribute('transform', `rotate(${s.m / 2 + 60} 800 270)`)
      const turn = (s.m / 60 / 12) * 360 - 40
      $(a, '.orb').setAttribute('transform', `rotate(${turn} 800 640)`)
      const k = (1 - Math.cos(((turn + 40) * Math.PI) / 180)) / 2
      $(a, '.sky').setAttribute('fill', gsap.utils.interpolate(a.svg.style.getPropertyValue('--b'), night, k))
      $(a, '.train').setAttribute('transform', `translate(${((s.m * 26) % 4400) - 1600 - 600} 0)`)
      const h = Math.floor(s.m / 60)
      if (h !== last) {
        // he is never where he was an hour ago
        last = h
        // to one side of the clock or the other, never with his head in it
        const [q, k] = [[1096, 1.04], [504, 1.04], [1140, 0.94], [456, 0.94]][((h % 4) + 4) % 4]
        $(a, '.who').setAttribute('transform', `translate(${q} 694) scale(${q > 800 ? k : -k} ${k})`)
        note({ f: 392, to: 390, dur: 1.6, vol: 0.05, type: 'triangle' })
        sfx('sino-grande', { vol: 0.25 })
      }
      if (s.m >= 150 && !a.isDone()) a.done(String(h))
    }
    put()
    let to = 0
    const add = (m: number) => {
      to = Math.max(0, to + m)
      gsap.to(s, { m: to, duration: (Math.abs(m) > 9 ? 1.1 : 0.15) * a.slow, ease: 'power2.out', onUpdate: put, onComplete: put, overwrite: true })
    }
    let dragged = false
    a.drag('hand', (dx, dy, q, y) => {
      const [u, v] = [q - 800, y - 270]
      const d = (Math.atan2(v, u) - Math.atan2(v - dy, u - dx)) * (180 / Math.PI)
      const t = ((d + 540) % 360) - 180
      if (Math.abs(t) > 90) return
      dragged = true
      add(t / 3)
      if (Math.random() < 0.2) hush({ f: 2600, q: 4, dur: 0.03, vol: 0.05 })
    })
    a.act('hand', () => { if (!dragged) add(45); dragged = false })
  },
  note: x('A station with one big clock. I turned the hand, and the sun and the moon went round with it, and the trains passed full of forms. Every hour he was sitting in another place.', 'Uma estação com um relógio enorme. Eu girava o ponteiro, e o sol e a lua giravam junto, e os trens passavam cheios de formulário. A cada hora ele estava sentado em outro lugar.'),
}

// ------------------------------------------------------------------ 10
const house: Dream = {
  id: 'house', pal: ['#f8e6d6', '#2f1b30', '#4a6cc3', '#eba39b'], place: x('A doll’s house with this room inside it', 'Uma casinha com este quarto dentro'), bell: [1060, 470, 1],
  art: (L) => {
    // the model on the table holds the whole room again, thirteen times smaller, hung from the same point
    const roomArt = `${r(-1000, -900, 3600, 1590, B)}${Array.from({ length: 24 }, (_, i) => `<path d="M${-980 + i * 150} -900V690" stroke="${P}" stroke-width="34" opacity=".45"/>`).join('')}${floor(690)}${p('M-1000 690H2600V712H-1000Z', P)}${r(140, 180, 190, 260, I)}${r(156, 196, 158, 228, A)}${c(270, 260, 34, P)}${r(1290, 160, 220, 170, P, `stroke="${I}" stroke-width="10"`)}${p('M1300 320L1380 220L1430 280L1460 250L1500 320Z', A)}${p('M520 560H1080V590H1050V720H1026V590H574V720H550V590H520Z', I)}<g class="who" transform="translate(1160 694) scale(1.02)">${him()}</g>`
    const shell = `${p('M620 330L800 214L980 330Z', A, `stroke="${I}" stroke-width="9" stroke-linejoin="round"`)}${p('M620 330L800 214L980 330Z', LINES, 'opacity=".3"')}${r(640, 330, 320, 230, P, `stroke="${I}" stroke-width="9"`)}${r(888, 214, 34, 70, P, `stroke="${I}" stroke-width="7"`)}`
    const nest = (d: number): string => (d ? `<g><g>${roomArt}${shell}<svg x="652" y="342" width="296" height="206" viewBox="312 -10 1076 749" preserveAspectRatio="xMidYMid slice">${nest(d - 1)}</svg></g></g>` : r(-1000, -900, 3600, 2600, B))
    return `<g class="zoom">${nest(4)}</g>${hot('in', L === 'en' ? 'Look inside the little house' : 'Olhar dentro da casinha', `<rect x="610" y="200" width="380" height="370" fill="transparent"/>`)}<g class="you" style="display:none"></g>`
  },
  first: ln('house.first', 'They left the model on the table. Go on, look inside.', 'Deixaram a maquete em cima da mesa. Pode olhar dentro.'),
  hint: ln('house.hint', 'Touch the little house.', 'Toque na casinha.'),
  turn: ln('house.turn', 'You can go on, it does not end. Somebody bigger is looking in through your window right now, and wondering the same.', 'Pode continuar, não acaba. Alguém maior está olhando pela sua janela agora, com a mesma dúvida.'),
  talk: [ln('house.t1', 'The one in there says the same thing I do, a little sooner.', 'O que está lá dentro diz a mesma coisa que eu, um pouco antes.')],
  run(a) {
    const z = $(a, '.zoom')
    // the inner view box (312,-10,1076,749) shown at (652,342,296,206) slice: one step in is this scale and shift
    const k = 1076 / 296
    const s = { t: 0 }
    const put = () => {
      const q = k ** s.t
      // fixed point of x → (x - 652) * k + 312
      const fx = (652 * k - 312) / (k - 1)
      const fy = (342 * k + 10) / (k - 1)
      z.setAttribute('transform', `translate(${(fx * (1 - q)).toFixed(2)} ${(fy * (1 - q)).toFixed(2)}) scale(${q.toFixed(4)})`)
    }
    let n = 0
    a.act('in', () => {
      if (gsap.isTweening(s)) return
      n++
      hush({ f: 300, to: 1400, q: 0.7, dur: 1.5, vol: 0.08, attack: 0.6 })
      note({ f: 262 * 2 ** (n / 12), to: 262 * 2 ** ((n + 5) / 12), dur: 1.6, vol: 0.05, type: 'triangle', attack: 0.3 })
      gsap.fromTo(s, { t: 0 }, { t: 1, duration: 1.9 * a.slow, ease: 'power2.inOut', onUpdate: put, onComplete: () => {
        s.t = 0
        put()
        if (n === 3) a.done(String(n))
      } })
    })
  },
  note: x('A room with a doll’s house on the table, and inside it the same room, and the same table. I went in three times. He was sitting there every time, a little more tired.', 'Um quarto com uma casinha em cima da mesa, e dentro dela o mesmo quarto e a mesma mesa. Entrei três vezes. Ele estava sentado lá em todas, um pouco mais cansado.'),
}

// ------------------------------------------------------------------ 11
const exam: Dream = {
  id: 'exam', pal: ['#f3f0dd', '#17301f', '#e4573d', '#8bb089'], place: x('An exam about me', 'Uma prova sobre mim'), bell: [1090, 540, 1],
  art: (L) => `${r(-1000, -900, 3600, 2600, B)}${r(-1000, -900, 3600, 1590, DOTP, 'opacity=".2"')}${r(396, 40, 808, 280, P)}${r(412, 56, 776, 248, I)}${r(412, 56, 776, 248, DOTP, 'opacity=".05"')}<g class="q" font-weight="700" fill="${P}" font-size="42" text-anchor="middle"></g>
    ${r(110, 80, 250, 290, P, `stroke="${I}" stroke-width="9"`)}${words(235, 200, 54, '7 × 8 =', I, 'text-anchor="middle" font-weight="800"')}${words(235, 286, L === 'en' ? 46 : 54, L === 'en' ? 'Tuesday' : 'terça', A, 'text-anchor="middle" font-weight="800"')}
    ${r(1330, 80, 280, 200, A, `stroke="${I}" stroke-width="9"`)}${p('M1350 260Q1400 120 1470 190T1590 130V260Z', P)}
    ${floor(690)}<g class="who" transform="translate(1152 692) scale(1.02)">${him()}</g>
    <g class="ans">${[0, 1, 2].map((i) => hot(`a${i}`, '', `<g transform="translate(${470 + i * 176} 560)">${r(-86, -92, 172, 190, 'transparent')}<g class="sh">${r(-74, -80, 148, 150, P, `stroke="${I}" stroke-width="8"`)}<text class="at" x="0" y="18" text-anchor="middle" font-size="52" font-weight="800" fill="${I}"></text></g>${p('M-88 78H88V98H-88Z', I)}${l('M-70 98V140M70 98V140', 9)}</g>`)).join('')}</g>`,
  first: ln('exam.first', 'You have all night, and it is about you. Most people fail.', 'Você tem a noite toda, e a matéria é você. A maioria reprova.'),
  hint: ln('exam.hint', 'Pick a sheet. There is one right answer, and I move it.', 'Escolha uma folha. A resposta certa é uma só, e eu troco ela de lugar.'),
  turn: ln('exam.turn', 'You passed. The ink always runs. What counts is that you put a number down.', 'Passou. A tinta sempre escorre. O que vale é você ter escrito um número.'),
  talk: [ln('exam.t1', 'I marked these before you sat down. It saves time.', 'Corrigi estas antes de você sentar. Poupa tempo.')],
  run(a) {
    const E = a.L === 'en'
    const seen = Object.entries(getMine().seen).filter(([k]) => k !== '990')
    const top = seen.sort((m, n) => n[1].n - m[1].n)[0]
    const count = seen.length
    // the questions are true: this browser knows the answers
    const Q: [string[], string[], number][] = [
      [E ? ['How many files have you', 'opened, before this one?'] : ['Quantas fichas você já', 'abriu, antes desta?'], count ? [String(count - 1), String(count), String(count + 1)] : ['0', '1', '7'], count ? 1 : 0],
      top ? [E ? ['Which one do you keep', 'going back to?'] : ['A qual delas você', 'sempre volta?'], [live.find((s) => s.id !== top[0])!.id, live.filter((s) => s.id !== top[0])[4]!.id, top[0]], 2] : [E ? ['What is the number', 'of this dream?'] : ['Qual é o número', 'deste sonho?'], ['989', '990', '991'], 1],
      [E ? ['What time is it', 'out there?'] : ['Que horas são', 'lá fora?'], [a.time, E ? 'late' : 'tarde', '25:61'], 0],
    ]
    let i = 0
    let busy = false
    const ask = () => {
      const [q, ans] = Q[i]
      $(a, '.q').innerHTML = q.map((w, k) => `<text x="800" y="${165 + k * 62}">${[...w].map((ch) => `<tspan>${ch === ' ' ? '&#160;' : ch}</tspan>`).join('')}</text>`).join('')
      $$(a, '.ans .dm-hot').forEach((b, k) => { b.querySelector('.at')!.textContent = ans[k]; b.setAttribute('aria-label', ans[k]); b.querySelector('.at')!.setAttribute('font-size', ans[k].length > 4 ? '38' : '52') })
      if (a.slow) gsap.fromTo('.q text', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12 })
      busy = false
    }
    ask()
    ;[0, 1, 2].forEach((n) => a.act(`a${n}`, (el) => {
      if (busy || a.isDone()) return
      busy = true
      const ok = n === Q[i][2]
      sfx('caneta')
      note({ f: ok ? 660 : 440, dur: 0.5, vol: 0.06, type: 'triangle' })
      const mark = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      mark.innerHTML = l(ok ? 'M-40 -10L-10 26L54 -56' : 'M-46 -50L46 40M46 -50L-46 40', 16, A)
      el.querySelector('.sh')!.append(mark)
      // the board loses its letters, whatever you wrote
      if (a.slow) gsap.to($$(a, '.q text'), { y: 260, opacity: 0, rotation: () => rnd(16) - 8, transformOrigin: '50% 50%', duration: 1.1, delay: 0.5, stagger: 0.16, ease: 'power2.in' })
      a.later(1900, () => {
        mark.remove()
        if (++i < Q.length) ask()
        else {
          $(a, '.q').innerHTML = words(800, 205, 66, E ? 'Go home early' : 'Pode sair mais cedo', P, 'text-anchor="middle"')
          a.done(String(count))
        }
      })
    }))
  },
  note: x('An exam, and every question was about me. The letters slid off the board while I was answering. He had marked it already.', 'Uma prova, e todas as perguntas eram sobre mim. As letras escorriam do quadro enquanto eu respondia. Ele já tinha corrigido.'),
}

export const DREAMS: Dream[] = [phone, table, office, stage, field, lift, roof, barber, house, station, exam]
export const bell = (d: Dream) => g(d.bell[0], d.bell[1], alarm, d.bell[2])
void DOTS
