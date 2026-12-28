// The shelf of the projection room. One board for each wing of the Site a tape was brought up from (src/data/rooms.ts
// says which), in order of number, so a new tape finds its own place. Tapes nobody has filed yet wait in a crate.
// Nothing here knows about the machine: index.ts pulls the tapes, hand.ts holds them.
import { labelOf } from '../../data/label'
import { getLang, type Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { esc } from '../../ui/scp-page'
import { rooms, type Floor } from '../../data/rooms'
import { rnd, TX, type Reel } from './kit'

interface Wing { key: string; n: string; name: Text; floor?: Floor }
const WINGS: Wing[] = [
  { key: 'near', floor: 'near', n: '−3', name: TX('You may come close', 'Pode chegar perto') },
  { key: 'far', floor: 'far', n: '−4', name: TX('Keep your distance', 'Mantenha distância') },
  { key: 'keter', floor: 'keter', n: '−5', name: TX('Nobody comes down here alone', 'Ninguém desce aqui sozinho') },
  { key: 'crate', n: '?', name: TX('Came up today, not filed yet', 'Subiram hoje, sem prateleira ainda') },
]
const floorOf = (r: Reel) => rooms.find((m) => m.href === r.route)?.floor

/** Odete had the room before you. She stops tapes halfway and leaves the next hand a note. Ours, like the rest. */
export const PAD: { id: string; say: Text }[] = [
  { id: '173', say: TX('I stopped 173 halfway. It tells you to blink and I would not. You do it.', 'Parei a 173 no meio. Ela manda piscar e eu não quis. Pisca você.') },
  { id: '999', say: TX('999 is at the part with the toys. Good for the end of a shift.', 'A 999 ficou na parte dos brinquedos. Faz bem no fim do turno.') },
  { id: '3008', say: TX('I stopped 3008 in an aisle. I think it was the same aisle twice.', 'Parei a 3008 num corredor. Acho que era o mesmo corredor, duas vezes.') },
  { id: '4666', say: TX('I stopped 4666 on the photographs. I am going home before it snows.', 'Parei a 4666 nas fotos. Vou para casa antes que comece a nevar.') },
  { id: '914', say: TX('914 is stopped on the watches. I counted mine: still there.', 'A 914 ficou parada nos relógios. Conferi o meu: continua aqui.') },
  { id: '895', say: TX('I stopped 895 on the guard. He says the lid is closed.', 'Parei a 895 no guarda. Ele diz que a tampa está fechada.') },
]
export const PAD_END = TX('Everything is rewound. The mug is mine, the shelf is yours.', 'Está tudo rebobinado. A caneca é minha, a estante é sua.')

export const DOTS = '●● ●●●●● ●● ●'
const TICK = '<svg class="sp-v" viewBox="0 0 24 20" aria-hidden="true"><path d="M2 11l6 7L22 2"/></svg>'
/** The narrow side of a tape, as it stands on the shelf. */
export const spine = (r: Reel) => `<span class="vs" style="--c:${r.ink}"><span class="vs-l"><b${r.mute ? ' class="vs-d"' : ''}>${r.mute ? DOTS.replace(/ /g, '<br>') : r.id}</b><i></i>${TICK}</span></span>`

export interface Shelf {
  html: string
  /** The tapes in the order they stand. */
  order: Reel[]
}
export function shelfOf(reels: Reel[], L: Lang, nameOf: (id: string) => string, seen: string[], seenWord: string): Shelf {
  const order: Reel[] = []
  const html = WINGS.map((w) => {
    const on = reels.filter((r) => (w.floor ? floorOf(r) === w.floor : !WINGS.some((x) => x.floor && x.floor === floorOf(r)))).sort((a, b) => Number(a.id) - Number(b.id))
    if (!on.length) return ''
    order.push(...on)
    return `<div class="wng" data-w="${w.key}"><h3><b>${w.n}</b><span>${w.name[L]}</span></h3><ul aria-label="${w.name[L]}">${on
      .map((r) => {
        const k = Number(r.id)
        const old = seen.includes(r.id)
        return `<li class="${old ? 'is-seen' : ''}" style="--y:${(rnd(k + 3) * 3).toFixed(1)}px;--cut:${(4 + rnd(k) * 6).toFixed(1)}px;--rub:${(rnd(k + 9) * 70 + 10).toFixed(0)}%"><button type="button" tabindex="-1" data-id="${r.id}" aria-label="${labelOf(r.id, getLang())}${r.mute ? '' : `, ${esc(nameOf(r.id))}`}${old ? `, ${seenWord}` : ''}">${spine(r)}</button></li>`
      })
      .join('')}</ul></div>`
  }).join('')
  return { html, order }
}

/** Which tapes a few digits may mean: 87 and 087 are the same tape. */
const bare = (s: string) => s.replace(/^0+/, '')
export const matches = (q: string, id: string) => !!q && (id.startsWith(q) || (!!bare(q) && bare(id).startsWith(bare(q))))
export const same = (q: string, id: string) => !!q && (q === id || (!!bare(q) && bare(q) === bare(id)))

const pen = document.createElement('canvas').getContext('2d')!
/** A name written down the spine, broken between words, in as many lines as the spine is wide. `cut`: it did not fit. */
function lines(text: string, font: string, long: number, n: number): { html: string; cut: boolean } {
  pen.font = font
  let cut = false
  const fits = (s: string) => pen.measureText(s).width <= long
  const trim = (s: string) => {
    if (fits(s)) return s
    cut = true
    while (s.length > 1 && !fits(`${s}…`)) s = s.slice(0, -1).trimEnd()
    return `${s}…`
  }
  const out: string[] = []
  const words = text.split(' ')
  while (words.length) {
    let s = words.shift()!
    if (out.length === n - 1) s = [s, ...words.splice(0)].join(' ')
    else while (words.length && fits(`${s} ${words[0]}`)) s += ` ${words.shift()}`
    out.push(trim(s))
  }
  return { html: out.map(esc).join('<br>'), cut }
}

const GAP = 3
const ARTICLE = /^(an?|the|os?|as?|uma?) /i
const HAND = "'Segoe Print','Patrick Hand','Bradley Hand','Chalkboard SE','Fredoka',cursive"
const THIN = "'Sofia Sans Extra Condensed',sans-serif"
/**
 * Makes the tapes as large as the cabinet allows: wide and few to a board while there are twenty, narrow when there
 * are sixty. Only past that does the cabinet itself scroll. On a phone every board is one row that slides sideways.
 */
export function fit(shf: HTMLElement, wide: boolean, strip: boolean, nameOf: (id: string) => string, mute: (id: string) => boolean): void {
  const inner = shf.querySelector<HTMLElement>('.shf-in')!
  const wings = [...shf.querySelectorAll<HTMLElement>('.wng')]
  const counts = wings.map((w) => w.querySelectorAll('li').length)
  const board = wide ? 10 : 9
  let sw = 46
  let rh = 118
  let cols = 0
  let dense = false
  if (wide) {
    const min = matchMedia('(pointer: coarse)').matches ? 44 : 34
    /** The widest spines that stand at least 136 px tall, or else the tallest there are. */
    const pack = (W: number, H: number) => {
      rh = -Infinity
      cols = 0
      for (let c = Math.floor((W + GAP) / (50 + GAP)); ; c++) {
        const w = Math.floor((W - GAP * (c - 1)) / c)
        if (w < min && cols) break
        const tall = Math.floor(H / counts.reduce((n, x) => n + Math.ceil(x / c), 0)) - board
        if (tall > rh) (rh = tall), (cols = c), (sw = Math.min(50, w))
        if (rh >= 136) break
      }
      return rh
    }
    const W = inner.offsetWidth - 16
    const head = 28
    if (pack(W, inner.clientHeight - wings.length * head) < 116) {
      // a crowded shelf paints its signs on the end of the boards, as on a phone, and gives that height to the tapes
      dense = pack(W - 36, inner.clientHeight) >= 84
      // too many even so: the cabinet slides, with tapes of a size that can be read
      if (!dense) {
        rh = 116
        cols = Math.floor((W - 14 + GAP) / (Math.max(min, 37) + GAP))
        sw = Math.floor((W - 14 - GAP * (cols - 1)) / cols)
      }
    }
    rh = Math.min(188, rh)
  } else if (!strip) rh = Math.max(46, Math.min(170, Math.floor(inner.clientHeight / wings.length) - board - 8))
  const key = [sw, rh, cols, dense].join()
  if (shf.dataset.fit === key) return
  shf.dataset.fit = key
  for (const [k, v] of [['--sw', sw], ['--rh', rh], ['--bd', board]] as const) shf.style.setProperty(k, `${v}px`)
  shf.style.setProperty('--cols', String(cols || 1))
  shf.classList.toggle('is-dense', dense)
  const short = rh < 112
  shf.classList.toggle('is-short', short)
  shf.classList.toggle('is-tiny', rh < 80)
  // a full board needs no book end
  wings.forEach((w, i) => w.classList.toggle('is-full', wide && counts[i] % cols === 0))
  const lh = sw < 42 ? 14 : 16
  shf.style.setProperty('--lh', `${lh}px`)
  shf.querySelectorAll<HTMLElement>('[data-id]').forEach((b) => {
    if (mute(b.dataset.id!)) return
    const i = b.querySelector<HTMLElement>('.vs i')!
    const room = rh - 10 - 9 - sw * 0.4 - 12 - (b.parentElement!.classList.contains('is-seen') ? (short ? 8 : 20) : 4)
    const name = nameOf(b.dataset.id!)
    // written by hand when it fits; whoever had a long name to write used the narrow stamp
    // on the smallest phones only the numbers show; the screen tells the name of whichever is touched
    if (room < 30) return void (i.innerHTML = '')
    let x = lines(name, `600 15px ${HAND}`, room, Math.floor((sw - 6) / 18))
    const thin = x.cut
    if (thin) x = lines(name, `600 ${lh}px ${THIN}`, room, Math.floor((sw - 6) / lh))
    // still too long: labels do without their first "the"
    if (x.cut && ARTICLE.test(name)) x = lines(name.replace(ARTICLE, ''), `600 ${lh}px ${THIN}`, room, Math.floor((sw - 6) / lh))
    i.classList.toggle('vs-t', thin)
    i.innerHTML = x.html
  })
}

/** Brings a tape into view inside the cabinet. The page itself never moves. */
export function reveal(b: HTMLElement): void {
  for (let e = b.parentElement; e && !e.classList.contains('shf'); e = e.parentElement) {
    if (e.scrollWidth <= e.clientWidth && e.scrollHeight <= e.clientHeight) continue
    const o = e.getBoundingClientRect()
    const q = b.getBoundingClientRect()
    const nudge = (a: number, z: number, from: number, to: number, pad: number) => (a < from + pad ? a - from - pad : z > to - pad ? z - to + pad : 0)
    e.scrollLeft += nudge(q.left, q.right, o.left, o.right, Math.min(60, o.width / 5))
    if (getComputedStyle(e).overflowY === 'auto') e.scrollTop += nudge(q.top, q.bottom, o.top, o.bottom, 20)
  }
}

/** One stop for Tab, then the arrows: sideways along the board, up and down to the nearest tape of the next one. */
export function walkShelf(all: HTMLElement[], b: HTMLElement, key: string): HTMLElement | null {
  const i = all.indexOf(b)
  if (key === 'ArrowRight') return all[i + 1] ?? null
  if (key === 'ArrowLeft') return all[i - 1] ?? null
  if (key === 'Home') return all[0]
  if (key === 'End') return all[all.length - 1]
  if (key !== 'ArrowUp' && key !== 'ArrowDown') return null
  const q = b.getBoundingClientRect()
  const d = key === 'ArrowUp' ? -1 : 1
  let best: HTMLElement | null = null
  let far = Infinity
  for (const e of all) {
    const o = e.getBoundingClientRect()
    const dy = (o.top - q.top) * d
    if (dy < q.height / 2) continue
    const m = dy * 20 + Math.abs(o.left - q.left)
    if (m < far) (far = m), (best = e)
  }
  return best
}
