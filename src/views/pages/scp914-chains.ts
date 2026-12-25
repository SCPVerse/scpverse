// SCP-914, second and third time through: an output goes back in the intake (J7). The experiment log does it too, with
// a bouncy ball that ends up in orbit. The twelve chains here are ours; the ones from the log are in scp914-more.ts.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { svgOf } from '../../data/insignias'
import { ITEMS, type Out } from './scp914-items'
import { AGAIN, MORE_STEPS } from './scp914-more'

export interface Api {
  L: Lang
  root: HTMLElement
  machine: HTMLElement
  reduced: boolean
  say(t: string): void
  /** A listener that goes away with the thing. */
  on<K extends keyof DocumentEventMap>(t: EventTarget, k: K, fn: (e: DocumentEventMap[K]) => void): void
  off(fn: () => void): void
  note(o: { f: number; to?: number; type?: OscillatorType; dur?: number; vol?: number; at?: number; attack?: number }): void
  shake(): void
  /** What only this visitor's browser knows. */
  visits: number
  tune: number[]
}
export interface Step extends Out {
  /** item.first.second(.third): where it came from is its name. */
  id: string
  act?: (box: HTMLElement, api: Api) => void
}
const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const press = (label: string, cls = 'o-link') => `<button type="button" class="${cls}" data-do>${label}</button>`
const tell = (en: string, pt: string, more?: (a: Api, b: HTMLElement) => void) => (box: HTMLElement, a: Api) =>
  a.on(box.querySelector('[data-do]')!, 'click', () => {
    a.say(tr(en, pt)[a.L])
    more?.(a, box)
  })
const svg = (vb: string, body: string, w = 96) => `<svg viewBox="${vb}" width="${w}" aria-hidden="true" focusable="false">${body}</svg>`
const cls = (c: 'safe' | 'euclid' | 'keter') => `<span class="o-seal is-${c}">${svgOf(c)}</span>`

const LIST: Step[] = [
  // ---- the file
  {
    id: 'file.1.3', name: tr('Ink that writes by itself', 'Tinta que escreve sozinha'),
    say: tr('The ink went back to the paper and wrote what it wanted. It is a complaint about the booth.', 'A tinta voltou para o papel e escreveu o que quis. É uma reclamação sobre a cabine.'),
    html: () => `<span class="c9-paper">${svg('0 0 80 70', '<path class="c9-ink" d="M4 12c6-9 8 8 13 0s8 7 13-1 9 9 15 0 9 6 14-1M4 30c7-8 9 7 15 0s9 8 14 0 8 7 13-1 10 8 20 0M4 48c5-8 9 8 14 0s8 7 13-1 9 9 15 0M4 64c6-7 9 6 15 0s7 5 11 0" fill="none" stroke="#16130f" stroke-width="2.4" stroke-linecap="round"/>', 92)}</span>`,
  },
  {
    id: 'file.1.3.4', name: tr('A file about you', 'Uma ficha sobre você'),
    say: tr('It has the time you opened this page. The numbers come from this browser and go nowhere.', 'Ela tem a hora em que você abriu esta página. Os números saem deste navegador e não vão para lugar nenhum.'),
    html: (L) => `<span class="c9-you"><b>${L === 'en' ? 'VISITOR' : 'VISITANTE'}</b><span>${L === 'en' ? 'Class: pending' : 'Classe: pendente'}</span><span data-n></span><span data-h></span></span>`,
    act: (box, a) => {
      box.querySelector('[data-n]')!.textContent = a.L === 'en' ? `Files opened: ${a.visits}` : `Fichas abertas: ${a.visits}`
      box.querySelector('[data-h]')!.textContent = `${a.L === 'en' ? 'Seen at' : 'Hora'}: ${new Date(performance.timeOrigin).toLocaleTimeString(a.L, { hour: '2-digit', minute: '2-digit' })}`
    },
  },
  {
    id: 'file.2.2', name: tr('A get-well card', 'Um cartão de melhoras'),
    say: tr('Same paper, same orange. Everybody who was in a bad mood signed it.', 'Mesmo papel, mesmo laranja. Quem estava de mau humor assinou.'),
    html: (L) => `<span class="c9-card">${L === 'en' ? 'Get well soon' : 'Melhoras'}</span>`,
  },
  {
    id: 'file.2.2.3', name: tr('A card that hugs', 'Um cartão que abraça'),
    say: tr('Open your arms. It is small and it holds tight.', 'Abra os braços. Ele é pequeno e aperta forte.'),
    html: (L) => `<button type="button" class="c9-hug" data-do><i></i><span>${L === 'en' ? 'Hug' : 'Abraçar'}</span><i></i></button>`,
    act: (box, a) => tell('It let go only when you were better.', 'Ele só soltou quando você melhorou.', () => {
      const b = box.querySelector('[data-do]')!
      b.classList.add('is-on')
      const t = window.setTimeout(() => b.classList.remove('is-on'), 1500)
      a.off(() => clearTimeout(t))
      ;[392, 494, 587].forEach((f, i) => a.note({ f, dur: 0.9, vol: 0.05, at: i * 0.12, type: 'triangle' }))
    })(box, a),
  },
  // ---- the button
  {
    id: 'button.2.3', name: tr('A sunset switch', 'Um interruptor de pôr do sol'),
    say: tr('The light in this room now ends slowly, like a late afternoon.', 'Agora a luz desta sala acaba devagar, como um fim de tarde.'),
    html: (L) => `<button type="button" class="c9-dusk" data-do aria-pressed="false" aria-label="${L === 'en' ? 'Sunset in this room' : 'Pôr do sol nesta sala'}"><i></i></button>`,
    act: (box, a) => {
      const b = box.querySelector<HTMLElement>('[data-do]')!
      a.on(b, 'click', () => {
        b.setAttribute('aria-pressed', String(a.root.classList.toggle('is-dusk')))
        a.note({ f: 220, to: 146, dur: 2.4, vol: 0.06, attack: 0.4, type: 'triangle' })
      })
      a.off(() => a.root.classList.remove('is-dusk'))
    },
  },
  {
    id: 'button.2.3.4', name: tr('The switch of the Sun', 'O interruptor do Sol'),
    say: tr('It is on. No other switch in the world needs so badly to stay as it is.', 'Está ligado. Nenhum outro interruptor do mundo precisa tanto ficar como está.'),
    html: (L) => `<button type="button" class="c9-sun" data-do aria-label="${L === 'en' ? 'Turn off the Sun' : 'Desligar o Sol'}">${svg('0 0 60 60', `<circle cx="30" cy="30" r="12" fill="#ffc861"/>${Array.from({ length: 12 }, (_, i) => `<path d="M30 6v8" stroke="#ffc861" stroke-width="3" transform="rotate(${i * 30} 30 30)"/>`).join('')}`, 74)}<i></i></button>`,
    act: tell('You thought better of it. It would be eight minutes before anybody noticed.', 'Você pensou melhor. Levaria oito minutos para alguém perceber.', (a) => a.note({ f: 90, to: 70, dur: 1.6, vol: 0.12, attack: 0.2 })),
  },
  {
    id: 'button.4.1', name: tr('The button and its legs', 'O botão e as pernas dele'),
    say: tr('Without the legs it stays put. Now it can be pressed.', 'Sem as pernas, ele fica quieto. Agora dá para apertar.'),
    html: (L) => `<span class="c9-legs">${press(L === 'en' ? 'Open file' : 'Abrir ficha', 'o-btn')}${svg('0 0 90 34', '<path d="M8 4l10 14-6 12h10M34 4l-8 13 10 13h9M62 4l9 14-8 12h11" fill="none" stroke="#ff8f7d" stroke-width="5" stroke-linejoin="round"/>', 90)}</span>`,
    act: tell('Pressed. It seems relieved.', 'Apertado. Ele parece aliviado.', (a) => a.note({ f: 700, to: 320, type: 'square', dur: 0.04, vol: 0.05 })),
  },
  {
    id: 'button.4.1.4', name: tr('A button that presses you', 'Um botão que aperta você'),
    say: tr('It has a label facing the other way. Go on, try.', 'O rótulo dele está virado para o outro lado. Pode tentar.'),
    html: (L) => press(L === 'en' ? 'YOU' : 'VOCÊ', 'c9-you2'),
    act: tell('You felt a click. Somewhere, something opened.', 'Você sentiu um clique. Em algum lugar, alguma coisa abriu.', (a) => {
      a.shake()
      a.note({ f: 160, to: 60, dur: 0.3, vol: 0.2 })
    }),
  },
  // ---- the seal
  {
    id: 'seal.4.2', name: tr('A coin with three sides', 'Uma moeda de três lados'),
    say: tr('Heads, tails and the other one. Toss it.', 'Cara, coroa e a outra. Jogue.'),
    html: (L) => `<button type="button" class="c9-coin" data-do aria-label="${L === 'en' ? 'Toss the coin' : 'Jogar a moeda'}">${cls('euclid')}</button>`,
    act: (box, a) => {
      const b = box.querySelector<HTMLElement>('[data-do]')!
      let k = 1
      a.on(b, 'click', () => {
        k = (k + 1 + Math.floor(Math.random() * 2)) % 3
        const c = (['safe', 'euclid', 'keter'] as const)[k]
        b.innerHTML = cls(c)
        b.classList.remove('is-up')
        void b.offsetWidth
        b.classList.add('is-up')
        a.note({ f: 2600, dur: 0.9, vol: 0.05 })
        a.say(`${a.L === 'en' ? 'It came up' : 'Deu'} ${c[0].toUpperCase()}${c.slice(1)}.`)
      })
    },
  },
  {
    id: 'seal.4.2.3', name: tr('A compass for danger', 'Uma bússola de perigo'),
    say: tr('The needle points at the most dangerous thing nearby. Move around and watch it.', 'A agulha aponta para o que há de mais perigoso por perto. Mexa-se e olhe para ela.'),
    html: () => `<span class="c9-comp">${svg('0 0 100 100', '<circle cx="50" cy="50" r="46" fill="#eef2ef" stroke="#8f4f2a" stroke-width="7"/><path d="M50 10v7M50 83v7M10 50h7M83 50h7" stroke="#22110a" stroke-width="3"/><g data-needle><path d="M50 14l8 36H42z" fill="#c5281c"/><path d="M50 86l8-36H42z" fill="#22110a"/></g><circle cx="50" cy="50" r="4" fill="#d58550"/>', 104)}</span>`,
    act: (box, a) => {
      const n = box.querySelector<SVGGElement>('[data-needle]')!
      const aim = (e: { clientX: number; clientY: number }) => {
        const r = box.getBoundingClientRect()
        n.setAttribute('transform', `rotate(${(Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI + 90} 50 50)`)
      }
      a.on(document, 'pointermove', aim)
      a.on(document, 'pointerdown', aim)
      // with the keyboard, "nearby" is whatever the Tab key is on
      a.on(document, 'focusin', (e) => {
        const r = (e.target as HTMLElement).getBoundingClientRect()
        aim({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })
      })
    },
  },
  {
    id: 'seal.1.2', name: tr('A deck of cards', 'Um baralho'),
    say: tr('Red and black in two piles: out came a deck. The jokers are missing.', 'Vermelho e preto em dois montes: saiu um baralho. Faltam os curingas.'),
    html: () => `<span class="c9-deck">${['♠', '♥', '♣', '♦'].map((c, i) => `<i class="${i % 2 ? 'r' : ''}" style="rotate:${-24 + i * 16}deg">${c}\uFE0E</i>`).join('')}</span>`,
  },
  {
    id: 'seal.1.2.4', name: tr('A house of cards that does not fall', 'Um castelo de cartas que não cai'),
    say: tr('Four floors, no glue. Blow on it.', 'Quatro andares, sem cola. Pode soprar.'),
    html: (L) => `<button type="button" class="c9-house" data-do aria-label="${L === 'en' ? 'Blow on the house of cards' : 'Soprar o castelo de cartas'}">${svg('0 0 120 112', [0, 1, 2, 3].map((r) => Array.from({ length: 4 - r }, (_, i) => {
      const X = 14 + r * 13 + i * 26
      const Y = 108 - r * 27
      return `<path d="M${X} ${Y}l7-24M${X + 14} ${Y}l-7-24" stroke="${(i + r) % 2 ? '#ff7a63' : '#f4efe3'}" stroke-width="3.4"/>${i < 3 - r ? `<path d="M${X + 7} ${Y - 25.5}h26" stroke="#f0a56a" stroke-width="3.4"/>` : ''}`
    }).join('')).join(''), 112)}</button>`,
    act: (box, a) => tell('It leaned, waited for you to finish and went back to its place.', 'Ele se inclinou, esperou você acabar e voltou para o lugar.', () => {
      const b = box.querySelector('[data-do]')!
      b.classList.remove('is-on')
      void (b as HTMLElement).offsetWidth
      b.classList.add('is-on')
    })(box, a),
  },
  // ---- the pointer
  {
    id: 'cursor.2.3', name: tr('A glove', 'Uma luva'),
    say: tr('It fits you perfectly. It has six fingers.', 'Serve em você direitinho. Tem seis dedos.'),
    html: () => svg('0 0 100 110', '<path d="M22 104V62L6 44c-5-6 3-13 9-8l13 12V14c0-8 11-8 11 0v26V8c0-8 11-8 11 0v32V10c0-8 11-8 11 0v32V16c0-8 11-8 11 0v30V26c0-8 11-8 11 0v44c0 8-3 14-6 20v14z" fill="#f4efe3" stroke="#22110a" stroke-width="3" stroke-linejoin="round"/><path d="M22 92h55" stroke="#b86d3e" stroke-width="5"/>', 88),
  },
  {
    id: 'cursor.2.3.4', name: tr('A handshake', 'Um aperto de mão'),
    say: tr('Only the handshake came out. It hangs in the air until somebody takes it.', 'Só o aperto saiu. Ele fica no ar até alguém pegar.'),
    html: (L) => `<button type="button" class="c9-shake" data-do>${svg('0 0 150 74', '<g fill="none" stroke="#f0a56a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="6 5"><path d="M4 20h30l16-7 14 5M4 56h26l22 11c5 2 9-3 6-7M58 62c6 2 10-3 7-8M66 57c6 1 9-4 6-9M146 20h-30L92 10 64 20c-7 4-3 13 5 11l15-5 26 20c5 4 1 11-5 8L88 42M146 56h-28l-10-4M96 57c4 5-2 10-7 6L78 54"/></g>', 124)}<span>${L === 'en' ? 'Accept' : 'Aceitar'}</span></button>`,
    act: tell('The grip was warm and let go at the right moment.', 'O aperto era morno e soltou na hora certa.', (a) => a.note({ f: 196, to: 247, dur: 0.7, vol: 0.06, type: 'triangle', attack: 0.1 })),
  },
  {
    id: 'cursor.0.4', name: tr('Snow', 'Neve'),
    say: tr('The white pixels remembered how to fall. They do not melt.', 'Os pixels brancos lembraram como se cai. Não derretem.'),
    html: () => `<span class="c9-snow">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 97}%;top:${(i * 53) % 96}%;--t:${3 + ((i * 7) % 5)}s;--d:-${(i * 13) % 7}s"></i>`).join('')}</span>`,
  },
  {
    id: 'cursor.0.4.2', name: tr('A snow globe with a room in it', 'Um globo de neve com uma sala dentro'),
    say: tr('Inside there is a copper machine and somebody standing in front of it.', 'Dentro há uma máquina de cobre e alguém parado diante dela.'),
    html: (L) => `<button type="button" class="c9-globe" data-do>${svg('0 0 110 116', '<circle cx="55" cy="50" r="46" fill="#24524a" stroke="#d6ece2" stroke-width="3"/><path d="M22 76h66v-26H22z" fill="#c07a49"/><circle cx="55" cy="62" r="10" fill="#f0a56a"/><path d="M14 72q41 18 82 0-10 24-41 24T14 72z" fill="#f4efe3"/><path d="M50 78v-12h8v12z" fill="#22110a"/><circle cx="54" cy="61" r="4.4" fill="#22110a"/><path class="arm" d="M57 68l9-8" stroke="#22110a" stroke-width="3" stroke-linecap="round"/><g fill="#fff"><circle cx="30" cy="30" r="2"/><circle cx="48" cy="20" r="2"/><circle cx="70" cy="28" r="2"/><circle cx="84" cy="42" r="2"/><circle cx="40" cy="42" r="2"/></g><path d="M20 98h70l8 16H12z" fill="#8f4f2a"/>', 82)}<span>${L === 'en' ? 'Wave' : 'Acenar'}</span></button>`,
    act: (box, a) => tell('The person in there waved at exactly the same moment.', 'A pessoa lá dentro acenou exatamente na mesma hora.', () => {
      const b = box.querySelector<HTMLElement>('[data-do]')!
      b.classList.remove('is-on')
      void b.offsetWidth
      b.classList.add('is-on')
    })(box, a),
  },
  // ---- the sound
  {
    id: 'sound.4.3', name: tr('Bottled silence', 'Silêncio engarrafado'),
    say: tr('Four seconds became four minutes, with a cork.', 'Quatro segundos viraram quatro minutos, com rolha.'),
    html: () => svg('0 0 60 110', '<path d="M22 14h16v22c12 6 18 14 18 26v36c0 6-3 9-9 9H13c-6 0-9-3-9-9V62c0-12 6-20 18-26z" fill="#0a1a17" stroke="#b4cbc2" stroke-width="3"/><path d="M21 3h18v13H21z" fill="#c9995e"/><path d="M12 66v28" stroke="#b4cbc2" stroke-width="3" stroke-linecap="round"/>', 62),
  },
  {
    id: 'sound.4.3.4', name: tr('A bell that takes the sound away', 'Um sino que leva o som embora'),
    say: tr('Whoever heard this bell heard nothing else until the next day. Keep the cork.', 'Quem ouviu este sino não ouviu mais nada até o dia seguinte. Guarde a rolha.'),
    html: (L) => `<button type="button" class="c9-bell" data-do aria-label="${L === 'en' ? 'Ring the bell' : 'Tocar o sino'}">${svg('0 0 90 100', '<path d="M45 8c22 0 26 20 27 42 1 14 6 20 12 26H6c6-6 11-12 12-26C19 28 23 8 45 8z" fill="#050d0b" stroke="#d58550" stroke-width="4"/><circle cx="45" cy="84" r="8" fill="#d58550"/><path d="M45 2v8" stroke="#d58550" stroke-width="6"/>', 84)}</button>`,
    act: (box, a) => tell('You saw it swing. That was all.', 'Você viu o sino balançar. Foi só isso.', () => {
      const b = box.querySelector<HTMLElement>('[data-do]')!
      b.classList.remove('is-on')
      void b.offsetWidth
      b.classList.add('is-on')
    })(box, a),
  },
  {
    id: 'sound.3.2', name: tr('A wind-up bird', 'Um passarinho de corda'),
    say: tr('Another thing that sings when you wind it. All brass.', 'Outra coisa que canta quando se dá corda. É toda de latão.'),
    html: (L) => `<button type="button" class="c9-bird" data-do aria-label="${L === 'en' ? 'Wind the bird' : 'Dar corda no passarinho'}">${svg('0 0 110 90', '<path d="M18 40c4-22 36-30 52-10l26-8-14 24c2 22-18 32-36 30S16 62 18 40z" fill="#d58550" stroke="#7b4122" stroke-width="3"/><path d="M18 38L2 44l16 7z" fill="#cfd6d1"/><circle cx="33" cy="35" r="4" fill="#22110a"/><path d="M48 44c12-6 26 0 28 12-12 6-24 2-28-12z" fill="#a35c31"/><path d="M42 76l-3 12M54 76l3 12" stroke="#7b4122" stroke-width="4"/><path d="M58 18V6M50 6h16" stroke="#cfd6d1" stroke-width="5"/>', 100)}</button>`,
    act: tell('Four notes and a click, always the same.', 'Quatro notas e um estalo, sempre iguais.', (a) => [2093, 2637, 2349, 3136].forEach((f, i) => a.note({ f, to: f * 1.12, dur: 0.12, vol: 0.05, at: i * 0.17 }))),
  },
  {
    id: 'sound.3.2.4', name: tr('A song that is yours', 'Uma canção que é sua'),
    say: tr('It plays the tests you ran, one note for each. With another list it would be another song.', 'Ela toca os testes que você fez, uma nota para cada um. Com outra lista, seria outra música.'),
    html: (L) => `<span class="c9-song">${svg('0 0 120 60', '<path d="M4 14h112M4 24h112M4 34h112M4 44h112M4 54h112" stroke="#b4cbc2" stroke-width="1.4"/><g data-notes></g>', 132)}${press(L === 'en' ? 'Play' : 'Tocar')}</span>`,
    act: (box, a) => {
      const S = [293.66, 349.23, 392, 440, 523.25, 587.33, 698.46, 783.99, 880]
      const t = a.tune.slice(-16)
      box.querySelector('[data-notes]')!.innerHTML = t.map((n, i) => `<ellipse cx="${10 + i * 6.8}" cy="${54 - (n % 9) * 4.8}" rx="3.4" ry="2.6" fill="#f0a56a"/>`).join('')
      a.on(box.querySelector('[data-do]')!, 'click', () => t.forEach((n, i) => {
        a.note({ f: S[n % 9], dur: 1.1, vol: 0.06, at: i * 0.27, type: 'triangle' })
        a.note({ f: S[n % 9] * 2, dur: 0.5, vol: 0.014, at: i * 0.27 })
      }))
    },
  },
  // ---- the title
  {
    id: 'word.1.3', name: tr('A tuning fork, 149 cycles', 'Um diapasão de 149 ciclos'),
    say: tr('149 CPS: one hundred and forty-nine cycles per second. Now you can hear it.', '149 CPS: cento e quarenta e nove ciclos por segundo. Agora dá para ouvir.'),
    html: (L) => `<button type="button" class="c9-fork" data-do aria-label="${L === 'en' ? 'Strike the tuning fork' : 'Bater o diapasão'}">${svg('0 0 60 110', '<path d="M18 4v44c0 16 24 16 24 0V4M30 60v46" fill="none" stroke="#cfd6d1" stroke-width="8" stroke-linecap="round"/>', 62)}</button>`,
    act: tell('A low, even note. Five seconds, and it does not waver.', 'Uma nota grave e lisa. Cinco segundos, e ela não treme.', (a) => a.note({ f: 149, dur: 5, vol: 0.16, attack: 0.02 })),
  },
  {
    id: 'word.1.3.4', name: tr('The note that moves the machine', 'A nota que balança a máquina'),
    say: tr('The gears are listening. Keep this far away from them.', 'As engrenagens estão escutando. Guarde isto longe delas.'),
    html: (L) => `<button type="button" class="c9-fork is-bad" data-do aria-label="${L === 'en' ? 'Strike it' : 'Bater'}">${svg('0 0 90 110', '<path d="M33 4v44c0 16 24 16 24 0V4M45 60v46" fill="none" stroke="#ff7a63" stroke-width="8" stroke-linecap="round"/><path d="M20 10q-10 16 0 32M8 4q-14 22 0 46M70 10q10 16 0 32M82 4q14 22 0 46" fill="none" stroke="#ff7a63" stroke-width="3"/>', 90)}</button>`,
    act: tell('Eight million pieces answered. Do not strike it twice.', 'Oito milhões de peças responderam. Não bata duas vezes.', (a) => {
      a.note({ f: 74.5, dur: 2.6, vol: 0.22, attack: 0.05 })
      a.note({ f: 149, dur: 2.2, vol: 0.14, attack: 0.1 })
      a.shake()
    }),
  },
  {
    id: 'word.2.2', name: tr('SCP-916', 'SCP-916'),
    say: tr('The machine understood that it was supposed to keep counting.', 'A máquina entendeu que era para continuar contando.'),
    html: () => '<span class="o-word">SCP-916</span>',
  },
  {
    id: 'word.2.2.4', name: tr('The whole list', 'A lista inteira'),
    say: tr('Every number on one sheet, the ones nobody has used yet included. One of them is underlined.', 'Todos os números numa folha só, até os que ninguém usou ainda. Um deles está sublinhado.'),
    html: () => `<span class="c9-list"><span>${Array.from({ length: 40 }, (_, i) => (i === 23 ? '<u>SCP-10214</u>' : `SCP-${917 + i * 409}`)).join('<br>')}</span></span>`,
  },
  ...MORE_STEPS,
]
export const STEPS: Record<string, Step> = Object.fromEntries(LIST.map((s) => [s.id, s]))
export const STEP_IDS = LIST.map((s) => s.id)
/** Each chain as its three names, from the first result to the last. */
export const CHAINS: string[][] = STEP_IDS.filter((i) => i.split('.').length === 4).map((i) => {
  const p = i.split('.')
  return [p.slice(0, 2).join('.'), p.slice(0, 3).join('.'), i]
})
export const TOTAL = ITEMS.reduce((n, i) => n + i.out.length, 0) + LIST.length
export const outOf = (id: string): Out | Step | undefined => {
  if (AGAIN[id]) return AGAIN[id]
  const p = id.split('.')
  return p.length === 2 ? ITEMS.find((i) => i.id === p[0])?.out[Number(p[1])] : STEPS[id]
}
/** The setting that still does something to this output, if there is one. */
export const nextOf = (id: string): number | null => {
  const n = STEP_IDS.find((s) => s.startsWith(`${id}.`) && s.split('.').length === id.split('.').length + 1)
  return n ? Number(n.split('.').pop()) : null
}

/** What the guard pencils in about a step nobody has taken yet, by setting. */
export const CLUES: Text[] = [
  tr('it can still be broken', 'ainda dá para quebrar'),
  tr('it can still be taken apart', 'ainda dá para desmontar'),
  tr('it can still be traded for something alike', 'ainda dá para trocar por algo parecido'),
  tr('it can still be improved', 'ainda dá para melhorar'),
  tr('somebody will take this too far', 'dá para exagerar'),
]
/** Nothing new came out: it goes on the list, never on the shelf. keep: what came out is still the same thing. */
export const DULL: { name: Text; say: Text; keep: boolean; html: (inner: string) => string }[] = [
  { keep: false, name: tr('Dust', 'Pó'), say: tr('Fine dust. The machine had already done what it could with this.', 'Pó fino. A máquina já tinha feito o que dava com isto.'), html: () => '<span class="c9-dust"></span>' },
  { keep: false, name: tr('The same parts, in a row', 'As mesmas partes, em fila'), say: tr('The same parts, lined up by size. There is nothing left to take apart.', 'As mesmas partes, em fila por tamanho. Não sobrou nada para desmontar.'), html: () => `<span class="c9-row">${[42, 34, 27, 20, 14, 9].map((h) => `<i style="height:${h}px"></i>`).join('')}</span>` },
  { keep: true, name: tr('The same thing, turned round', 'A mesma coisa, virada'), say: tr('The same thing, facing the other way. The machine found nothing to trade it for.', 'A mesma coisa, virada para o outro lado. A máquina não achou com o que trocar.'), html: (h) => `<span class="c9-flip" inert>${h}</span>` },
  { keep: true, name: tr('The same thing, polished', 'A mesma coisa, polida'), say: tr('The same thing, polished. It was good already.', 'A mesma coisa, polida. Já estava boa.'), html: (h) => `<span class="c9-shine" inert>${h}</span>` },
  { keep: false, name: tr('Nothing', 'Nada'), say: tr('The booth opened empty. Something left before you looked.', 'A cabine abriu vazia. Alguma coisa saiu antes de você olhar.'), html: () => '<span class="c9-gone"></span>' },
]
/** The test list goes in last. One ending for each setting. */
export const ENDS: Text[] = [
  tr('Out came strips of paper. Each one says “repeat”.', 'Saíram tiras de papel. Cada uma diz “repetir”.'),
  tr('Out came the questions in one pile and the answers in another. One question is left over.', 'Saíram as perguntas num monte e as respostas em outro. Sobrou uma pergunta.'),
  tr('Out came another full list, in your handwriting. The tests are not the ones you ran.', 'Saiu outra lista completa, com a sua letra. Os testes não são os que você fez.'),
  tr('Out came the same list, with one more test already filled in. It is this one.', 'Saiu a mesma lista, com mais um teste já preenchido. É este.'),
  tr('Out came a chair, facing the machine. It is exactly your height.', 'Saiu uma cadeira, virada para a máquina. Tem a sua altura exata.'),
]
