// The red string, the investigation: its words, which investigation comes today, where each card hangs, and the small drawings.
import { dayKey, dayNumber, hash } from '../../data/cases-day'
import { tr } from '../../ui/room'
import { getNote, setNote } from '../../store'
import { BLANK, CASSY, SCREEN } from './pvfio-cases-a'
import { HOLE, PATCH } from './pvfio-cases-b'
import type { Case } from './pvfio-types'

/** In the order of the days. */
export const CASES: Case[] = [CASSY, SCREEN, PATCH, BLANK, HOLE]

/** Where the visitor stopped. `on`: the two halves of this step are already together. `turn` changes when the cards are hung again. */
export interface Play { id: string; at: number; miss: string[]; turn: number; on: boolean; go: boolean; end: boolean; day: string }
const fresh = (id: string, go = false): Play => ({ id, at: 0, miss: [], turn: 0, on: false, go, end: false, day: today() })
export const today = () => dayKey(new Date())
const ofToday = () => CASES[dayNumber(today()) % CASES.length].id

// fio.day and fio.loose belong to the board of #/board
const KEY = 'fio.case'
export function begin(): Play {
  // ?fio=2 opens one investigation by its place in the list, for tests
  const asked = new URLSearchParams(location.search).get('fio')
  const p = getNote<Play | null>(KEY, null)
  const c = CASES.find((k) => k.id === p?.id)
  const sound = p && c && Array.isArray(p.miss) && c.steps[p.at] && p.miss.every((id) => id === 'gap' || id in c.steps[p.at].no)
  if (asked && /^\d+$/.test(asked) && c?.id !== CASES[Number(asked) % CASES.length].id) return fresh(CASES[Number(asked) % CASES.length].id)
  // an unfinished one waits for as long as it takes; a finished one gives way to that of the new day
  if (sound && (asked || !p.end || p.day === today())) return p
  return fresh(ofToday() === p?.id && p.end ? after(p.id) : ofToday())
}
/** What a visitor gets who has nothing half done: that of today, or the one after it when today's has just been finished. */
export const nextOf = (id?: string) => (ofToday() === id ? after(id) : ofToday())
export const after = (id: string) => CASES[(CASES.findIndex((c) => c.id === id) + 1) % CASES.length].id
/** Another investigation: the next in the list, so that all of them come before any comes back. */
export const another = (p: Play): Play => fresh(after(p.id))
export const keep = (p: Play) => setNote(KEY, p)

/** Six places on the board. The empty place never moves; the cards are dealt again at each record. '' is bare cork. */
export function deal(c: Case, p: Play): string[] {
  const s = c.steps[p.at]
  const gap = hash(`fio/${c.id}`) % 6
  const key = (id: string) => hash(`${c.id}/${p.at}/${p.turn}/${id}`)
  const ids = [...Object.keys(s.no), ...(s.to === c.id ? [] : [s.to])].sort((a, b) => key(a) - key(b))
  const out = Array.from({ length: 6 }, (_, i) => (i === gap ? 'gap' : ids.shift() ?? ''))
  return out
}

/** For the button that explains the page. */
export const HERE = [
  tr('A file was torn off this board. Read the half of the record that was left, and take the string to the card that finishes the story.', 'Arrancaram uma ficha deste quadro. Leia a metade do recibo que sobrou e leve o fio até a carta que completa a história.'),
  tr('Drag the end of the string to a card, or tap a card once to see the string go there and again to pin it.', 'Arraste a ponta do fio até uma carta, ou toque numa carta para o fio ir até ela, e de novo para prender.'),
  tr('A card that does not fit falls off and tells you why. At the second wrong pull, the string comes loose from the pin before.', 'A carta que não combina cai e conta por quê. No segundo puxão errado, o fio se solta do alfinete anterior.'),
  tr('On the keyboard: the arrows go from card to card, and Enter pins the string.', 'No teclado: as setas passam de carta em carta, e Enter prende o fio.'),
  tr('Every record was checked on the SCP Wiki. The theft and the torn papers are SCPVerse’s own.', 'Cada recibo foi conferido na SCP Wiki. O roubo e os papéis rasgados são do SCPVerse.'),
]

export const T = {
  en: {
    h: 'The red string', load: 'Taking the cards out of the drawer…', fail: 'The drawer is stuck. Reload the page to try again.',
    open: 'Last night somebody tore a file off this board, and ripped in half the records that led to it.', how: 'Read the half that was left. Then take the string to the card that finishes the story.', start: 'Take the string',
    on: 'Record pinned to SCP-{id}', starts: 'The string starts here:', here: 'Pin the string here', gap: 'The empty place', fell: 'SCP-{id} fell off the board', lost: 'There was a file here',
    next: 'Follow the string to SCP-{id}', last: 'Follow the string to the empty place', joined: 'The two halves are together.',
    loose: 'That was the second wrong pull, and it took one pin more with it: the string has come loose from SCP-{id}.', shook: 'That was the second wrong pull, and the whole board shook. The cards go back up in other places.', back: 'Hang them up again',
    hold: 'Drag the end of the string to a card, or tap a card.', past: 'Already on the string', road: 'The records, whole', roadP: 'This is how the string got here.', from: 'Read it at the source', close: 'Fold the papers', read: 'Open the file of SCP-{id}', other: 'Follow another string',
    ours: 'The theft of the file, the torn records and what the wrong cards would have done are SCPVerse creations.', by: 'The files are by their authors on the SCP Wiki, under CC BY-SA 3.0:', none: 'author unknown', log: 'The two test logs, for SCP-682 and for SCP-914, are by Dr Gears and by everybody who added to them.',
  },
  'pt-BR': {
    h: 'O fio vermelho', load: 'Tirando as cartas da gaveta…', fail: 'A gaveta emperrou. Recarregue a página para tentar de novo.',
    open: 'Na noite passada arrancaram uma ficha deste quadro e rasgaram ao meio os recibos que levavam até ela.', how: 'Leia a metade que sobrou. Depois leve o fio até a carta que completa a história.', start: 'Pegar o fio',
    on: 'Recibo preso ao SCP-{id}', starts: 'O fio começa aqui:', here: 'Prender o fio aqui', gap: 'O lugar vazio', fell: 'SCP-{id} caiu do quadro', lost: 'Aqui havia uma ficha',
    next: 'Seguir o fio até o SCP-{id}', last: 'Seguir o fio até o lugar vazio', joined: 'As duas metades se juntaram.',
    loose: 'Foi o segundo puxão errado, e ele arrancou mais um alfinete: o fio se soltou do SCP-{id}.', shook: 'Foi o segundo puxão errado, e o quadro inteiro balançou. As cartas voltam para outros lugares.', back: 'Pendurar tudo de novo',
    hold: 'Arraste a ponta do fio até uma carta, ou toque numa carta.', past: 'Já estão no fio', road: 'Os recibos inteiros', roadP: 'Foi assim que o fio chegou até aqui.', from: 'Ler na fonte', close: 'Dobrar os papéis', read: 'Abrir a ficha do SCP-{id}', other: 'Seguir outro fio',
    ours: 'O roubo da ficha, os recibos rasgados e o que as cartas erradas teriam feito são criação do SCPVerse.', by: 'As fichas são dos autores delas na SCP Wiki, em CC BY-SA 3.0:', none: 'autor desconhecido', log: 'Os dois registros de testes, o do SCP-682 e o do SCP-914, são de Dr Gears e de todos que escreveram neles.',
  },
}

/** A pushpin seen from a little above, with the needle. */
export const pin = (cls = '') => `<svg class="pf-pin ${cls}" viewBox="0 0 34 44" aria-hidden="true"><path d="M17 27l1.3 15" stroke="#5b5148" stroke-width="2.2" stroke-linecap="round"/><path d="M17.6 41.5l9-6" stroke="rgb(50 22 4 / .35)" stroke-width="3" stroke-linecap="round"/><ellipse cx="17" cy="25" rx="13" ry="5.5" fill="#7d130c"/><ellipse cx="17" cy="23.2" rx="13" ry="5.5" fill="#c4261b"/><path d="M10 22c1.5-4 1.5-7 0-11h14c-1.5 4-1.5 7 0 11-3 2.2-11 2.2-14 0z" fill="#b01f15"/><path d="M12 21c1-3.5 1-6.5.3-9.5h4V22.5c-1.8 0-3.2-.4-4.3-1.5z" fill="#e2594a" opacity=".7"/><ellipse cx="17" cy="10" rx="10.5" ry="6.5" fill="#d32a1e"/><ellipse cx="17" cy="8.6" rx="9.5" ry="5.3" fill="#e8513f"/><ellipse cx="13.5" cy="6.8" rx="3.6" ry="1.7" fill="#ffc7ba"/></svg>`

/** The edge of a rip, once: the half above and the half below are cut with the same line, so they close exactly. */
const DEEP = 15
export function rip(seed: string): { up: string; down: string; rim: string } {
  let n = hash(seed) % 2147483646 || 1
  const r = () => (n = (n * 16807) % 2147483647) / 2147483647
  const pts: [number, number][] = []
  let y = r() * DEEP
  for (let i = 0; i <= 100; i += 1.6 + r() * 3.4) {
    y = Math.max(1, Math.min(DEEP - 1, y + (r() - 0.5) * 9))
    pts.push([Math.min(100, i), y])
  }
  pts.push([100, y])
  const back = [...pts].reverse()
  const low = (add: number) => back.map(([a, b]) => `${a.toFixed(1)}% calc(100% - ${(DEEP - b + add).toFixed(1)}px)`).join(', ')
  return {
    up: `polygon(0 0, 100% 0, ${low(0)})`,
    // the white fibre that shows where the yellow came off
    rim: `polygon(0 0, 100% 0, ${low(4.5)})`,
    down: `polygon(${pts.map(([a, b]) => `${a.toFixed(1)}% ${b.toFixed(1)}px`).join(', ')}, 100% 100%, 0 100%)`,
  }
}

let bark = ''
/** Cork, drawn once and repeated: crumbs of several browns pressed together, a few dark ones, and old pin holes. */
export function cork(): string {
  if (bark) return bark
  const S = 460
  const c = document.createElement('canvas')
  c.width = c.height = S
  const g = c.getContext('2d')!
  let s = 83
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647
  g.fillStyle = '#bd8347'
  g.fillRect(0, 0, S, S)
  const chip = (x: number, y: number, w: number, k: number) => {
    const turn = r() * 6.28
    const pts = Array.from({ length: 6 }, (_, i) => [Math.cos(turn + i * 1.05) * w * (0.7 + r() * 0.5), Math.sin(turn + i * 1.05) * w * k * (0.7 + r() * 0.5)])
    for (const dx of [0, S, -S]) for (const dy of [0, S, -S]) {
      g.beginPath()
      pts.forEach(([a, b], i) => (i ? g.lineTo(x + dx + a, y + dy + b) : g.moveTo(x + dx + a, y + dy + b)))
      g.fill()
    }
  }
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = ['#c98f52', '#b0763b', '#d5a266', '#a66c34', '#c18749', '#9a602c'][Math.floor(r() * 6)]
    g.globalAlpha = 0.3 + r() * 0.35
    chip(r() * S, r() * S, 2 + r() ** 3 * 13, 0.55 + r() * 0.4)
  }
  for (let i = 0; i < 60; i++) {
    g.fillStyle = '#6e411b'
    g.globalAlpha = 0.3 + r() * 0.3
    chip(r() * S, r() * S, 1 + r() * 2.6, 0.7)
  }
  g.globalAlpha = 0.5
  g.fillStyle = '#4b2a10'
  for (let i = 0; i < 13; i++) {
    g.beginPath()
    g.arc(r() * S, r() * S, 1.3, 0, 7)
    g.fill()
  }
  return (bark = c.toDataURL('image/webp', 0.82))
}

/** The match is as tall as the screen that is left: the phone's own row of rooms covers the foot of it. */
export function fit(main: HTMLElement, box: HTMLElement): void {
  const el = document.querySelector<HTMLElement>('.tabs')
  const bar = el && getComputedStyle(el).position === 'fixed' ? el.offsetHeight : 0
  box.style.setProperty('--room', `${innerHeight - (main.getBoundingClientRect().top + scrollY) - bar}px`)
}
