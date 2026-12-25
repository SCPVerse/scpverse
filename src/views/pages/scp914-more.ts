// SCP-914 (P21): four things from outside the site, out of the experiment log, and what the lab asks for.
// The watch that turns into a bird, the ball that gets bouncier until it leaves the planet and the chess game played
// on 1:1 are tests of the log, in our words. The badge and the lab's orders are ours.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import type { Item, Out } from './scp914-items'
import type { Api, Step } from './scp914-chains'

const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
type Live = Out & { act?: (box: HTMLElement, api: Api) => void }
const svg = (vb: string, body: string, w: number, extra = '') => `<svg viewBox="${vb}" width="${w}" aria-hidden="true" focusable="false"${extra}>${body}</svg>`
const go = (label: string, cls = 'o-link') => `<button type="button" class="${cls}" data-do>${label}</button>`
const bits = (list: [number, number, number, string][]) => `<span class="o-bits">${list.map(([x, y, r, h]) => `<span style="left:${x}%;top:${y}%;transform:rotate(${r}deg)">${h}</span>`).join('')}</span>`

// ---- the badge
const FACE = (eyes = true, hair = 'M14 20c0-14 24-14 24 0-4-6-20-6-24 0z') => `<rect width="52" height="46" fill="#a9c4bb"/><path d="M4 46c2-13 13-15 22-15s20 2 22 15z" fill="#24524a"/><ellipse cx="26" cy="20" rx="11" ry="13" fill="#c98f6b"/><path d="${hair}" fill="#2b1a12"/>${eyes ? '<g data-eyes><circle cx="21.500" cy="20" r="1.700" fill="#16130f"/><circle cx="30.500" cy="20" r="1.700" fill="#16130f"/></g>' : ''}`
const pass = (L: Lang, level: string, o: { face?: string; big?: boolean; c?: string } = {}) =>
  `<span class="m9-pass" style="--lv:${o.c ?? '#d58550'}"><i></i>${svg('0 0 52 46', o.face ?? FACE(), 58)}<b>${level}</b><span>${L === 'en' ? 'Site-19' : 'Sítio-19'}</span></span>`
const lv = (L: Lang, n: number) => (L === 'en' ? `LEVEL ${n}` : `NÍVEL ${n}`)

// ---- the watch
const watchSvg = (h: number, m: number, w = 78, extra = '') => svg('0 0 80 100', `<circle cx="40" cy="12" r="8" fill="none" stroke="#e9c15c" stroke-width="4"/><path d="M36 18h8v8h-8z" fill="#c4973a"/><circle cx="40" cy="60" r="35" fill="#e9c15c" stroke="#8a6420" stroke-width="3"/><circle cx="40" cy="60" r="28" fill="#fbf6e6"/>${Array.from({ length: 12 }, (_, i) => `<path d="M40 35v${i % 3 ? 3 : 6}" stroke="#2a1a05" stroke-width="${i % 3 ? 1.4 : 2.4}" transform="rotate(${i * 30} 40 60)"/>`).join('')}<path data-h d="M40 62V45" stroke="#2a1a05" stroke-width="4" stroke-linecap="round" transform="rotate(${h * 30 + m / 2} 40 60)"/><path data-m d="M40 63V38" stroke="#2a1a05" stroke-width="2.400" stroke-linecap="round" transform="rotate(${m * 6} 40 60)"/>${extra}<circle cx="40" cy="60" r="2.600" fill="#9a2f17"/>`, w)
const TRAIN = svg('0 0 150 74', '<path d="M6 60h90M100 60h44" stroke="#7b4122" stroke-width="4"/><path d="M8 22h34v34H8z" fill="#c07a49"/><path d="M4 16h42v8H4z" fill="#8f4f2a"/><path d="M15 28h18v13H15z" fill="#0d1f1c"/><path d="M42 34h50v22H42z" fill="#e9c15c"/><path d="M76 16h11v18H76z" fill="#c4973a"/><path d="M73 11h17v6H73z" fill="#8a6420"/><path d="M92 38l12 18H92z" fill="#8f4f2a"/><path d="M106 40h38v16h-38z" fill="#c07a49"/><g fill="#cfd6d1" stroke="#22110a" stroke-width="2"><circle cx="20" cy="60" r="10"/><circle cx="50" cy="62" r="8"/><circle cx="70" cy="62" r="8"/><circle cx="89" cy="62" r="8"/><circle cx="117" cy="62" r="7"/><circle cx="135" cy="62" r="7"/></g><path d="M56 34v-9M50 25h12" stroke="#cfd6d1" stroke-width="4"/>', 128, ' class="m9-train"')

// ---- the ball
const ballCss = (c: string, r = 46) => `<i class="m9-ball" style="--b:${c};width:${r}px;height:${r}px"></i>`
const tag = (t: string) => `<span class="m9-tag">${t}</span>`

// ---- chess: it opens with the king's pawn, then the queen goes out on the diagonal. That much is in the log.
const START = 'rnbqkbnrpppppppp................................PPPPPPPPRNBQKBNR'
const sq = (s: string) => 'abcdefgh'.indexOf(s[0]) + (8 - Number(s[1])) * 8
const MINE = ['e2e4', 'd1h5', 'f1c4', 'h5f7']
/** What the visitor may answer with, at each turn. */
const REPLIES: [string, Text][][] = [
  [['e7e5', tr('Pawn to e5', 'Peão para e5')]],
  [['b8c6', tr('Knight to c6', 'Cavalo para c6')], ['d7d6', tr('Pawn to d6', 'Peão para d6')]],
  [['g8f6', tr('Knight to f6', 'Cavalo para f6')], ['g7g6', tr('Pawn to g6', 'Peão para g6')], ['a7a6', tr('Pawn to a6', 'Peão para a6')]],
]
const replies = () => getNote<string[]>('914.chess', [])
const boardAt = (turn: number, answered: boolean) => {
  const b = [...START]
  const r = replies()
  const mv = (m: string) => {
    b[sq(m.slice(2))] = b[sq(m)]
    b[sq(m)] = '.'
  }
  for (let i = 0; i <= turn; i++) {
    mv(MINE[i])
    const a = r[i] ?? REPLIES[i]?.[0][0]
    if (a && (i < turn || (answered && r[i]))) mv(a)
  }
  return b
}
/** Our own pieces, each in a box of 20: the ones in the fonts change colour from phone to phone. */
const GLYPH: Record<string, string> = {
  p: 'M10 4a3 3 0 0 1 1.900 5.300L13 14h1.500v3h-9v-3H7l1.100-4.700A3 3 0 0 1 10 4z',
  r: 'M5 3h2.300v2h1.600V3h2.200v2h1.600V3H15v4.500l-1.700 1.300.5 5.200H15v3H5v-3h1.200l.5-5.200L5 7.500z',
  n: 'M7 17h8.500C16 9 13.500 4 8.500 3.500L8 5.300 4 9.500l1.300 2 3-.8C8.500 12.500 6.500 14 6 17z',
  b: 'M10 2l1.200 1.800C13.800 6 14 9 12 11l1 3h1.700v3H5.300v-3H7l1-3C6 9 6.200 6 8.800 3.800z',
  q: 'M3 5l3 3.500L7.500 3 10 7.500 12.500 3 14 8.500 17 5l-2 9h.5v3h-11v-3H5z',
  k: 'M9 1.500h2v1.700h1.700v1.900H11v1.700c3.500-1.300 6 .2 5.500 3-.3 1.700-1.500 2.700-1.800 4.200h.6v3H4.700v-3h.6C5 12.500 3.800 11.500 3.500 9.800 3 7 5.500 5.500 9 6.800V5.100H7.300V3.200H9z',
}
const drawBoard = (b: string[], last = '', w = 168) =>
  svg('-3 -3 166 166', `<rect x="-3" y="-3" width="166" height="166" fill="#7b4122"/>${b.map((p, i) => {
    const x = (i % 8) * 20
    const y = Math.floor(i / 8) * 20
    const hot = last && (i === sq(last) || i === sq(last.slice(2)))
    const white = p !== '.' && p === p.toUpperCase()
    return `<rect x="${x}" y="${y}" width="20" height="20" fill="${hot ? '#f0a56a' : (i + Math.floor(i / 8)) % 2 ? '#a9764f' : '#ecd9b8'}"/>${p === '.' ? '' : `<path transform="translate(${x} ${y})" d="${GLYPH[p.toLowerCase()]}" fill="${white ? '#fffaf0' : '#1d120c'}" stroke="#1d120c" stroke-width="${white ? 1 : 0.4}" stroke-linejoin="round"/>`}`
  }).join('')}`, w)
const folded = () => replies()[2] === 'g7g6'
/** One turn: its move, and yours if you want one. It goes back in to be answered. */
const turnHtml = (n: number) => () => drawBoard(boardAt(n, true), replies()[n] ?? MINE[n])
/** The booth is small for a game: the board is repeated under the machine, next to the answers. */
const turnAct = (n: number) => (box: HTMLElement, a: Api) => {
  const ask = a.root.querySelector<HTMLElement>('.g9-ask')!
  const paint = () => {
    const mine = replies()[n]
    ask.innerHTML = `${turnHtml(n)()}<span>${REPLIES[n].map(([m, t]) => `<button type="button" data-move="${m}" aria-pressed="${m === mine}">${t[a.L]}</button>`).join('')}</span>`
  }
  paint()
  a.off(() => (ask.innerHTML = ''))
  a.on(ask, 'click', (e) => {
    const m = (e.target as HTMLElement).closest<HTMLElement>('[data-move]')?.dataset.move
    if (!m) return
    setNote('914.chess', [...replies().slice(0, n), m])
    paint()
    ask.querySelector<HTMLElement>(`[data-move="${m}"]`)?.focus({ preventScroll: true })
    const old = box.querySelector('svg')!
    const fresh = document.createElement('template')
    fresh.innerHTML = turnHtml(n)()
    old.replaceWith(fresh.content)
    a.note({ f: 320, to: 180, dur: 0.07, vol: 0.14, type: 'triangle' })
    a.say(tr('Your move is made. Put the board back in, on 1:1.', 'Você jogou. Ponha o tabuleiro de volta, em 1:1.')[a.L])
  })
}

export const MORE: (Item & { out: Live[] })[] = [
  {
    id: 'badge', name: tr('Your visitor badge', 'O seu crachá de visitante'),
    html: (L) => pass(L, lv(L, 0)),
    out: [
      { name: tr('Shredded plastic', 'Plástico picado'), say: tr('Shredded plastic. The cord came out whole, still in the shape of a neck.', 'Plástico picado. O cordão saiu inteiro, ainda no formato de um pescoço.'), html: () => bits(Array.from({ length: 16 }, (_, i) => [(i * 37) % 88, 20 + ((i * 53) % 62), i * 47, `<i style="display:block;width:${8 + (i % 4) * 4}px;height:7px;background:${['#f4efe3', '#d58550', '#a9c4bb', '#24524a'][i % 4]}"></i>`])) },
      { name: tr('Photo, plastic and cord', 'Foto, plástico e cordão'), say: tr('Three piles: the photo, the plastic and the cord. The photo looks relieved.', 'Três montes: a foto, o plástico e o cordão. A foto parece aliviada.'), html: () => bits([[0, 8, -8, svg('0 0 52 46', FACE(), 56)], [52, 22, 6, '<i style="display:block;width:40px;height:56px;border:3px solid #f4efe3"></i>'], [30, 74, 0, '<i style="display:block;width:70px;height:18px;border:4px solid #d58550;border-radius:50%"></i>']]) },
      { name: tr('Somebody else’s badge', 'O crachá de outra pessoa'), say: tr('Same level, another face. That person was here yesterday and never handed it back.', 'Mesmo nível, outro rosto. Essa pessoa esteve aqui ontem e não devolveu.'), html: (L) => pass(L, lv(L, 0), { face: FACE(true, 'M12 34V18c0-18 28-18 28 0v16l-5 2V17c-6-5-12-5-18 0v19z') }) },
      { name: tr('A level 1 badge', 'Um crachá de nível 1'), say: tr('It went up one level. Nobody signed for it.', 'Subiu um nível. Ninguém assinou.'), html: (L) => pass(L, lv(L, 1), { c: '#7fd6a4' }) },
      {
        name: tr('A badge that keeps an eye on you', 'Um crachá que fica de olho'), say: tr('It is your photograph, and it is checking whether you look like it.', 'É a sua foto, e ela está conferindo se você parece com ela.'), html: (L) => pass(L, lv(L, 0), { c: '#ff7a63' }),
        act: (box, a) => a.on(document, 'pointermove', (e) => {
          const r = box.getBoundingClientRect()
          const k = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2)
          box.querySelector('[data-eyes]')?.setAttribute('transform', `translate(${(Math.cos(k) * 2.4).toFixed(1)} ${(Math.sin(k) * 2.4).toFixed(1)})`)
        }),
      },
    ],
  },
  {
    id: 'watch', name: tr('A pocket watch', 'Um relógio de bolso'),
    html: () => watchSvg(10, 9),
    out: [
      { name: tr('Filings and a spring', 'Limalha e uma mola'), say: tr('Gold filings and one long spring, still trying to unwind.', 'Limalha dourada e uma mola comprida, ainda tentando se soltar.'), html: () => `${bits([...Array.from({ length: 18 }, (_, i) => [(i * 41) % 92, 56 + ((i * 29) % 36), i * 30, '<i style="display:block;width:9px;height:4px;background:#e9c15c"></i>'] as [number, number, number, string]), [28, 0, 0, svg('0 0 60 60', '<path d="M30 30c4-6 10 0 6 6s-16 4-16-6 14-18 24-10 10 26-6 32-34-6-32-26" fill="none" stroke="#cfd6d1" stroke-width="3"/>', 62)]])}` },
      { name: tr('The watch, taken apart', 'O relógio desmontado'), say: tr('Every part laid out in order, none broken. The file describes the same result.', 'Todas as peças em ordem, nenhuma quebrada. A ficha descreve o mesmo resultado.'), html: () => svg('0 0 140 100', `<circle cx="28" cy="30" r="22" fill="none" stroke="#e9c15c" stroke-width="5"/><circle cx="78" cy="30" r="19" fill="#fbf6e6"/>${[[118, 20, 12], [118, 50, 9], [20, 76, 11], [48, 76, 8], [70, 78, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#d58550" stroke-width="5" stroke-dasharray="3.4 2.4"/><circle cx="${x}" cy="${y}" r="${r * 0.5}" fill="none" stroke="#e9c15c" stroke-width="2"/>`).join('')}<path d="M92 66v28M104 74v20" stroke="#cfd6d1" stroke-width="4" stroke-linecap="round"/><circle cx="124" cy="84" r="7" fill="none" stroke="#e9c15c" stroke-width="4"/>`, 140) },
      {
        name: tr('Another watch', 'Outro relógio'), say: tr('Another watch, of the same age. It runs twelve minutes fast and will not be corrected.', 'Outro relógio, da mesma idade. Está doze minutos adiantado e não aceita correção.'), html: () => watchSvg(3, 0, 92),
        act: (box, a) => {
          const set = () => {
            const t = new Date(Date.now() + 12 * 60000)
            box.querySelector('[data-h]')?.setAttribute('transform', `rotate(${(t.getHours() % 12) * 30 + t.getMinutes() / 2} 40 60)`)
            box.querySelector('[data-m]')?.setAttribute('transform', `rotate(${t.getMinutes() * 6 + t.getSeconds() / 10} 40 60)`)
          }
          set()
          const t = window.setInterval(() => (set(), a.note({ f: 2400, to: 1500, dur: 0.02, vol: 0.02, type: 'square' })), 1000)
          a.off(() => clearInterval(t))
        },
      },
      {
        name: tr('A clockwork robin', 'Um tordo de relojoaria'), say: tr('A small bird, all gears. Press its tail and it calls like a robin. The first test in the log came out like this. The second, an identical watch, did not.', 'Um passarinho de engrenagens. Aperte o rabo e ele canta como um tordo. O primeiro teste do registro saiu assim. O segundo, igualzinho, não.'),
        html: (L) => `<button type="button" class="m9-robin" data-do aria-label="${L === 'en' ? 'Press its tail' : 'Apertar o rabo'}">${svg('0 0 120 96', '<path class="tail" d="M88 40l30-16-6 20z" fill="#c4973a" stroke="#8a6420" stroke-width="2"/><path d="M16 38c2-20 28-28 44-12 10 10 20 12 32 12-2 26-20 40-42 38S14 60 16 38z" fill="#e9c15c" stroke="#8a6420" stroke-width="3"/><path d="M20 46c2 18 16 28 32 26 0-16-12-28-32-26z" fill="#c5532c"/><path class="beak" d="M17 34L2 38l15 6z" fill="#cfd6d1"/><circle cx="32" cy="32" r="4" fill="#22110a"/><g fill="none" stroke="#8a6420" stroke-width="3"><circle cx="66" cy="50" r="11" stroke-dasharray="4 2.900"/><circle cx="82" cy="46" r="6" stroke-dasharray="3 2.300"/></g><path d="M44 76l-3 14M56 74l4 14" stroke="#8a6420" stroke-width="3.500"/>', 116)}</button>`,
        act: (box, a) => {
          const b = box.querySelector<HTMLElement>('[data-do]')!
          a.on(b, 'click', () => {
            b.classList.remove('is-on')
            void b.offsetWidth
            b.classList.add('is-on')
            // a robin: short whistled phrases that never repeat exactly
            let at = 0
            for (let i = 0; i < 9; i++) {
              const f = 2300 + Math.random() * 1700
              a.note({ f, to: f * (Math.random() < 0.5 ? 1.22 : 0.8), dur: 0.09 + Math.random() * 0.08, vol: 0.05, at, type: 'sine' })
              at += 0.09 + Math.random() * 0.13
            }
          })
        },
      },
      { name: tr('A watch with one hand', 'Um relógio de um ponteiro só'), say: tr('It does not tell the time. It points at the hour when you are going to leave this room, and it has just moved.', 'Ele não mostra as horas. Aponta para a hora em que você vai sair desta sala, e acabou de se mexer.'), html: () => `<span class="m9-one">${watchSvg(7, 0, 92).replace(/<path data-m[^>]*>/, '')}</span>` },
    ],
  },
  {
    id: 'ball', name: tr('A bouncy ball', 'Uma bola pula-pula'),
    html: () => ballCss('#ff5a3c', 52),
    out: [
      { name: tr('Rubber shavings', 'Raspas de borracha'), say: tr('Rubber shavings. Some of them are still hopping.', 'Raspas de borracha. Algumas ainda estão pulando.'), html: () => `<span class="m9-hop">${Array.from({ length: 14 }, (_, i) => `<i style="left:${(i * 31) % 94}%;--d:-${(i * 17) % 10 / 10}s"></i>`).join('')}</span>` },
      { name: tr('Rubber, dye and label', 'Borracha, corante e etiqueta'), say: tr('Grey rubber, a spoonful of red and the label. The bounce was in none of the piles.', 'Borracha cinza, uma colher de vermelho e a etiqueta. O pulo não estava em nenhum dos montes.'), html: (L) => bits([[0, 26, 0, ballCss('#8d9899', 46)], [46, 60, 0, '<i style="display:block;width:44px;height:16px;border-radius:50%;background:#ff5a3c"></i>'], [50, 6, 6, tag(L === 'en' ? 'Bouncy Ball' : 'Pula-Pula')]]) },
      { name: tr('A marble', 'Uma bola de gude'), say: tr('Another ball, the same size. This one stays where you put it.', 'Outra bola, do mesmo tamanho. Esta fica onde você põe.'), html: () => '<i class="m9-ball is-glass" style="--b:#3aa08c;width:58px;height:58px"></i>' },
      { name: tr('An Extra Bouncy Ball', 'Uma bola Extra Pula-Pula'), say: tr('The label changed by itself: now it says “Extra”. It bounces like any other in the shop.', 'A etiqueta mudou sozinha: agora diz “Extra”. Pula como qualquer outra da loja.'), html: (L) => `<span class="m9-bb">${ballCss('#ffb21e')}${tag(L === 'en' ? 'EXTRA Bouncy Ball' : 'EXTRA Pula-Pula')}</span>` },
      { name: tr('A ball that stays still', 'Uma bola parada'), say: tr('It does not bounce. It is standing still with all its strength.', 'Ela não pula. Está parada com toda a força.'), html: () => `<span class="m9-stay">${ballCss('#6d4bb8', 60)}</span>` },
    ],
  },
  {
    id: 'chess', name: tr('A chessboard, ready to play', 'Um tabuleiro de xadrez, montado'),
    html: () => drawBoard([...START], '', 96),
    out: [
      { name: tr('Sawdust in two colours', 'Serragem de duas cores'), say: tr('Light sawdust and dark sawdust. It did not mix them.', 'Serragem clara e serragem escura. Ela não misturou.'), html: () => svg('0 0 130 60', '<path d="M4 56q28-52 56 0z" fill="#ecd9b8"/><path d="M70 56q28-52 56 0z" fill="#7b4122"/>', 130) },
      { name: tr('Thirty-two pieces and a board', 'Trinta e duas peças e um tabuleiro'), say: tr('The pieces in a row by height, and the board unglued into sixty-four squares.', 'As peças em fila por altura, e o tabuleiro descolado em sessenta e quatro casas.'), html: () => svg('0 0 150 84', `${Array.from({ length: 22 }, (_, i) => `<rect x="${2 + (i % 11) * 13.4}" y="${54 + Math.floor(i / 11) * 14}" width="11" height="11" fill="${i % 2 ? '#a9764f' : '#ecd9b8'}"/>`).join('')}${['k', 'q', 'b', 'n', 'r', 'p', 'p', 'p'].map((p, i) => `<path transform="translate(${1 + i * 18.4} ${14 + i * 1.4}) scale(${(1.55 - i * 0.07).toFixed(2)})" d="${GLYPH[p]}" fill="${i % 2 ? '#d58550' : '#fffaf0'}"/>`).join('')}`, 150) },
      { name: tr('The board, with one move made', 'O tabuleiro, com um lance feito'), say: tr('It moved the king’s pawn two squares. It is your turn: answer, and put the board back in on 1:1.', 'Ela andou duas casas com o peão do rei. É a sua vez: responda e ponha o tabuleiro de volta, em 1:1.'), html: turnHtml(0), act: turnAct(0) },
      { name: tr('A board that tidies itself', 'Um tabuleiro que se arruma'), say: tr('Every piece goes back to its square when nobody is looking. Useful after losing.', 'Cada peça volta para a casa dela quando ninguém está olhando. Útil para quem perdeu.'), html: () => `<span class="c9-shine">${drawBoard([...START])}</span>` },
      { name: tr('The end of a game', 'O fim de uma partida'), say: tr('One king on an empty board. The machine did not say whose it is.', 'Um rei só, num tabuleiro vazio. A máquina não disse de quem ele é.'), html: () => drawBoard([...'.'.repeat(64)].map((_, i) => (i === 28 ? 'K' : '.'))) },
    ],
  },
]

/** Loose on the page: a ball that keeps almost everything of each bounce, until somebody catches it. */
function loose(a: Api, from: DOMRect, c: string, byKey: boolean, caught: () => void) {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'm9-loose'
  b.setAttribute('aria-label', a.L === 'en' ? 'Catch the ball' : 'Pegar a bola')
  b.innerHTML = ballCss(c, 40)
  a.root.append(b)
  // it lives at the end of the page, far from the machine for whoever moves with the Tab key
  if (byKey) b.focus({ preventScroll: true })
  const p = { x: from.left + from.width / 2 - 24, y: from.top + from.height / 2 - 24, vx: 7.5, vy: -9 }
  let raf = 0
  let last = performance.now()
  const step = (now: number) => {
    const k = Math.min(3, (now - last) / 16.7)
    last = now
    p.vy += 0.34 * k
    p.x += p.vx * k
    p.y += p.vy * k
    const [W, H] = [innerWidth - 48, innerHeight - 48]
    let hit = 0
    if (p.x < 0 || p.x > W) {
      p.x = Math.max(0, Math.min(W, p.x))
      p.vx *= -0.998
      hit = Math.abs(p.vx)
    }
    if (p.y > H || p.y < 0) {
      p.y = Math.max(0, Math.min(H, p.y))
      hit = Math.abs(p.vy)
      p.vy *= -0.998
    }
    if (hit > 1) a.note({ f: 210 + hit * 14, to: 120, dur: 0.09, vol: Math.min(0.16, hit * 0.012), type: 'triangle' })
    b.style.transform = `translate(${p.x}px, ${p.y}px)`
    raf = requestAnimationFrame(step)
  }
  raf = requestAnimationFrame(step)
  const stop = () => {
    cancelAnimationFrame(raf)
    b.remove()
  }
  b.addEventListener('pointerdown', () => (stop(), caught()))
  b.addEventListener('click', () => b.isConnected && (stop(), caught()))
  a.off(stop)
}
const gone = () => getNote('914.mars', false)
/** The hole it left on its way out, at the top of the page. It stays, on every visit. */
export function hole(root: HTMLElement, L: Lang) {
  if (!gone() || root.querySelector('.m9-hole')) return
  const i = document.createElement('div')
  i.className = 'm9-hole'
  i.setAttribute('role', 'img')
  i.setAttribute('aria-label', L === 'en' ? 'A hole in the ceiling. Through it, Mars and something very small going round it.' : 'Um buraco no teto. Por ele se vê Marte, e uma coisa bem pequena dando voltas.')
  i.innerHTML = svg('0 0 120 90', `<path d="M8 40L24 12l18 5L62 4l20 11 26 3 6 26-12 18-20 8-18 14-22-10-24 2z" fill="#04080c" stroke="#7b4122" stroke-width="3"/><g fill="#fff">${Array.from({ length: 16 }, (_, k) => `<circle cx="${22 + ((k * 37) % 78)}" cy="${20 + ((k * 23) % 46)}" r="${k % 4 ? 0.8 : 1.5}"/>`).join('')}</g><circle cx="62" cy="42" r="8" fill="#c1572f"/><path d="M56 39q6 4 12 0" stroke="#e79a6a" stroke-width="1.600" fill="none"/><g class="orb"><circle cx="62" cy="24" r="2.200" fill="#ff5a3c"/></g>`, 120)
  root.querySelector('.g9')?.append(i)
}

export const MORE_STEPS: Step[] = [
  {
    id: 'badge.3.3', name: tr('A level 4 badge', 'Um crachá de nível 4'),
    say: tr('It skipped two levels. The guard stood up without knowing why.', 'Pulou dois níveis. O guarda ficou em pé sem saber por quê.'),
    html: (L) => pass(L, lv(L, 4), { c: '#ffc861' }),
  },
  {
    id: 'badge.3.3.4', name: tr('A level 6 badge', 'Um crachá de nível 6'),
    say: tr('There is no level 6. Three doors opened somewhere anyway.', 'O nível 6 não existe. Três portas se abriram em algum lugar, mesmo assim.'),
    html: (L) => `<span class="c9-legs">${pass(L, lv(L, 6), { c: '#ff7a63' })}${go(L === 'en' ? 'Show it' : 'Mostrar')}</span>`,
    act: (box, a) => a.on(box.querySelector('[data-do]')!, 'click', () => {
      a.shake()
      ;[196, 294, 392].forEach((f, i) => a.note({ f, dur: 0.7, vol: 0.07, at: i * 0.3, type: 'triangle' }))
      a.say(tr('The machine gave one turn on its own, like somebody taking off a hat.', 'A máquina deu uma volta sozinha, como quem tira o chapéu.')[a.L])
    }),
  },
  {
    id: 'watch.3.2', name: tr('A clockwork train', 'Um trenzinho de corda'),
    say: tr('The same gears, another job. The log has a train too.', 'As mesmas engrenagens em outro emprego. No registro também saiu um trem.'),
    html: (L) => `<span class="c9-legs">${TRAIN}${go(L === 'en' ? 'Let it go' : 'Soltar')}</span>`,
    act: (box, a) => a.on(box.querySelector('[data-do]')!, 'click', () => {
      const t = box.querySelector<SVGElement>('.m9-train')!
      if (!a.reduced) t.animate([{ transform: 'none' }, { transform: 'translateX(260px)' }, { transform: 'translateX(-260px)' }, { transform: 'none' }], { duration: 3200, easing: 'linear' })
      for (let i = 0; i < 14; i++) a.note({ f: i % 2 ? 520 : 410, to: 260, dur: 0.05, vol: 0.05, at: i * 0.22, type: 'square' })
      a.say(tr('It went out through one wall of the booth and came in through the other.', 'Saiu por uma parede da cabine e entrou pela outra.')[a.L])
    }),
  },
  {
    id: 'watch.3.2.4', name: tr('A train that is on time', 'Um trem que chega na hora'),
    say: tr('It has a timetable. The next departure is now.', 'Ele tem uma tabela de horários. A próxima partida é agora.'),
    html: (L) => `<span class="c9-legs">${TRAIN}${go(L === 'en' ? 'All aboard' : 'Partida')}</span>`,
    act: (box, a) => a.on(box.querySelector('[data-do]')!, 'click', () => {
      a.say(tr('It crossed the page and was not late.', 'Atravessou a página e não atrasou.')[a.L])
      ;[0, 0.28].forEach((at) => [622, 740].forEach((f) => a.note({ f, dur: 0.24, vol: 0.05, at, type: 'triangle' })))
      if (a.reduced) return
      const w = document.createElement('span')
      w.className = 'm9-express'
      w.setAttribute('aria-hidden', 'true')
      w.innerHTML = TRAIN
      a.root.append(w)
      a.off(() => w.remove())
      w.animate([{ transform: 'translateX(-240px)' }, { transform: `translateX(${innerWidth + 60}px)` }], { duration: 5200, easing: 'linear' }).onfinish = () => w.remove()
      for (let i = 0; i < 24; i++) a.note({ f: i % 2 ? 520 : 410, to: 260, dur: 0.05, vol: 0.05, at: 0.6 + i * 0.18, type: 'square' })
    }),
  },
  {
    id: 'ball.3.3', name: tr('A Super-Duper Bouncy Ball', 'Uma bola Super-Hiper Pula-Pula'),
    say: tr('Smaller, another colour, and a label no factory ever printed. It loses almost nothing on each bounce.', 'Menor, de outra cor, com uma etiqueta que fábrica nenhuma imprimiu. Quase não perde força a cada pulo.'),
    html: (L) => `<span class="c9-legs"><span class="m9-bb is-super">${ballCss('#35c46a', 38)}${tag(L === 'en' ? 'SUPER-DUPER Bouncy Ball' : 'SUPER-HIPER Pula-Pula')}</span>${go(L === 'en' ? 'Drop it' : 'Soltar')}</span>`,
    act: (box, a) => {
      const b = box.querySelector<HTMLButtonElement>('[data-do]')!
      const ball = box.querySelector<HTMLElement>('.m9-ball')!
      a.on(b, 'click', (e) => {
        if (a.reduced) return a.say(tr('It has been bouncing at the same height for a whole minute.', 'Faz um minuto que ela pula na mesma altura.')[a.L])
        if (b.disabled) return
        b.disabled = true
        ball.style.visibility = 'hidden'
        a.say(tr('It is not going to stop. Catch it.', 'Ela não vai parar. Pegue.')[a.L])
        const byKey = !e.detail
        loose(a, ball.getBoundingClientRect(), '#35c46a', byKey, () => {
          b.disabled = false
          if (byKey) b.focus({ preventScroll: true })
          ball.style.visibility = ''
          a.note({ f: 420, to: 300, dur: 0.12, vol: 0.12, type: 'triangle' })
          a.say(tr('Got it. It is still shaking in your hand.', 'Pegou. Ela ainda está tremendo na sua mão.')[a.L])
        })
      })
    },
  },
  {
    id: 'ball.3.3.4', name: tr('A ball that looks the same', 'Uma bola que parece igual'),
    say: tr('No difference at all, until somebody drops it. In the log, somebody did.', 'Nenhuma diferença, até alguém soltar. No registro, alguém soltou.'),
    html: (L) => (gone() ? `<span class="c9-legs">${tag(L === 'en' ? 'Not here any more' : 'Não está mais aqui')}<b class="m9-mars">${L === 'en' ? 'Thought to be orbiting Mars' : 'Deve estar em volta de Marte'}</b></span>` : `<span class="c9-legs"><span class="m9-bb is-super">${ballCss('#35c46a', 38)}${tag(L === 'en' ? 'SUPER-DUPER Bouncy Ball' : 'SUPER-HIPER Pula-Pula')}</span>${go(L === 'en' ? 'Clear the room and drop it' : 'Esvaziar a sala e soltar')}</span>`),
    act: (box, a) => {
      const b = box.querySelector<HTMLButtonElement>('[data-do]')
      if (!b) return
      const away = () => {
        setNote('914.mars', true)
        hole(a.root, a.L)
        a.say(tr('It touched the floor once. There is a hole in the ceiling, and the lab is now asking an observatory for help.', 'Ela encostou no chão uma vez. Há um buraco no teto, e o laboratório está pedindo ajuda a um observatório.')[a.L])
      }
      a.on(b, 'click', () => {
        if (b.getAttribute('aria-disabled')) return
        b.setAttribute('aria-disabled', 'true')
        const ball = box.querySelector<HTMLElement>('.m9-ball')!
        const r = ball.getBoundingClientRect()
        box.querySelector<HTMLElement>('.m9-bb')!.style.visibility = 'hidden'
        a.note({ f: 180, to: 60, dur: 0.5, vol: 0.3, at: a.reduced ? 0 : 0.42 })
        if (a.reduced) return away()
        const f = document.createElement('span')
        f.className = 'm9-loose is-fast'
        f.setAttribute('aria-hidden', 'true')
        f.innerHTML = ballCss('#35c46a', 40)
        a.root.append(f)
        a.off(() => f.remove())
        const x = r.left - 5
        f.animate([
          { transform: `translate(${x}px, ${r.top}px)`, easing: 'cubic-bezier(0.5, 0, 1, 0.7)' },
          { transform: `translate(${x}px, ${innerHeight - 44}px)`, offset: 0.62, easing: 'cubic-bezier(0, 0.4, 0.6, 1)' },
          { transform: `translate(${innerWidth * 0.62}px, -120px) scale(0.7)` },
        ], { duration: 680 }).onfinish = () => {
          f.remove()
          a.shake()
          a.note({ f: 2400, to: 5200, dur: 0.8, vol: 0.05 })
          away()
          scrollTo({ top: 0, behavior: 'smooth' })
        }
      })
    },
  },
  { id: 'chess.2.2', name: tr('The board, with the queen out', 'O tabuleiro, com a dama na rua'), say: tr('The white queen went out on the diagonal. In the log it does exactly this. Your turn.', 'A dama branca saiu pela diagonal. No registro ela faz exatamente isto. Sua vez.'), html: turnHtml(1), act: turnAct(1) },
  { id: 'chess.2.2.2', name: tr('The board, with a bishop pointing', 'O tabuleiro, com um bispo apontado'), say: tr('Queen and bishop are looking at the same square, the one next to your king. Your turn.', 'A dama e o bispo olham para a mesma casa, do lado do seu rei. Sua vez.'), html: turnHtml(2), act: turnAct(2) },
  {
    id: 'chess.2.2.2.2', name: tr('The end of the game', 'O fim do jogo'),
    say: tr('The game is over. What came out is on the board.', 'A partida acabou. O que saiu está no tabuleiro.'),
    html: () => (folded() ? svg('0 0 150 80', '<path d="M6 20h138v46H6z" fill="#a9764f"/><path d="M6 20h138v8H6z" fill="#ecd9b8"/><path d="M68 40h14v10H68z" fill="#e9c15c"/><path d="M6 66h138v6H6z" fill="#7b4122"/>', 150) : drawBoard(boardAt(3, false), MINE[3])),
    act: (_box, a) => {
      if (!folded()) {
        const ask = a.root.querySelector<HTMLElement>('.g9-ask')!
        ask.innerHTML = drawBoard(boardAt(3, false), MINE[3])
        a.off(() => (ask.innerHTML = ''))
      }
      a.say((folded()
      ? tr('It came out folded, with the pieces put away. In a move like yours there was no mate. It gave up before you did.', 'Saiu dobrado, com as peças guardadas. Com um lance como o seu, não havia mate. Ela desistiu antes de você.')
      : tr('Checkmate in four. The researcher in the log said it was probably not sentient, and that this did not explain why it was winning.', 'Xeque-mate em quatro lances. O pesquisador do registro disse que a máquina provavelmente não pensa, e que isso não explicava por que ela estava ganhando.'))[a.L])
    },
  },
]
/** The log's first four tests: four equal watches on Fine came out as four different things. Refine another watch and
 *  the answer changes; the robin comes first and stays the one that counts. */
export const AGAIN: Record<string, Live> = {
  'watch.3+1': {
    name: tr('A tiny grandfather clock', 'Um relógio de pêndulo em miniatura'),
    say: tr('Same watch, same setting, and this time a grandfather clock the size of a hand. It is on time. The setting decides how far the machine goes. What comes out, nobody decides.', 'O mesmo relógio, o mesmo ajuste, e desta vez um relógio de pêndulo do tamanho de uma mão. Está certo. O ajuste decide até onde a máquina vai. O que sai, ninguém decide.'),
    html: () => svg('0 0 70 140', '<path d="M8 34C8 8 62 8 62 34z" fill="#8f4f2a"/><path d="M8 34h54v34H8z" fill="#a35c31"/><path d="M14 68h42v54H14z" fill="#8f4f2a"/><path d="M6 122h58v14H6z" fill="#a35c31"/><path d="M21 74h28v42H21z" fill="#0d1f1c"/><g class="m9-pend"><path d="M35 72v32" stroke="#e9c15c" stroke-width="2"/><circle cx="35" cy="106" r="6" fill="#e9c15c"/></g><circle cx="35" cy="42" r="19" fill="#fbf6e6" stroke="#c4973a" stroke-width="3"/><path data-h d="M35 43V32" stroke="#2a1a05" stroke-width="3" stroke-linecap="round"/><path data-m d="M35 44V28" stroke="#2a1a05" stroke-width="1.800" stroke-linecap="round"/><circle cx="35" cy="42" r="1.800" fill="#9a2f17"/>', 78),
    act: (box, a) => {
      const set = () => {
        const t = new Date()
        box.querySelector('[data-h]')?.setAttribute('transform', `rotate(${(t.getHours() % 12) * 30 + t.getMinutes() / 2} 35 42)`)
        box.querySelector('[data-m]')?.setAttribute('transform', `rotate(${t.getMinutes() * 6} 35 42)`)
      }
      set()
      let k = 0
      const t = window.setInterval(() => (set(), a.note({ f: k++ % 2 ? 900 : 1150, to: 500, dur: 0.03, vol: 0.03, type: 'triangle' })), 1000)
      a.off(() => clearInterval(t))
    },
  },
  'watch.3+2': {
    name: tr('A small metal piano', 'Um piano pequeno de metal'),
    say: tr('A sculpture of a piano, with the metal of the watch. It does not play. The log has one of these too: four identical watches on Fine, four different things.', 'A escultura de um piano, com o metal do relógio. Não toca. No registro também saiu um: quatro relógios iguais em Fine, quatro coisas diferentes.'),
    html: () => svg('0 0 130 104', '<path d="M22 46L34 6c26 2 34 14 52 16 14 2 24 10 24 24z" fill="#c4973a" stroke="#8a6420" stroke-width="2.500"/><path d="M12 46h104v16H12z" fill="#e9c15c" stroke="#8a6420" stroke-width="2.500"/><path d="M12 62h46v6H12z" fill="#fbf6e6"/><path d="M17 62v4M22 62v4M31 62v4M36 62v4M41 62v4M50 62v4" stroke="#2a1a05" stroke-width="2.600"/><path d="M20 68v28M64 62v34M106 62v34" stroke="#8a6420" stroke-width="5"/><path d="M96 46L84 24" stroke="#8a6420" stroke-width="2.500"/>', 124),
  },
}
/** The game starts again when a fresh board goes in. */
export const newGame = () => setNote('914.chess', [])
/** Put back without answering: it moves for you, with the first piece it finds. */
export const answerFor = (id: string) => {
  const m = /^chess((?:\.2)+)$/.exec(id)
  const n = m ? m[1].length / 2 - 1 : -1
  if (n >= 0 && n < 3 && !replies()[n]) setNote('914.chess', [...replies().slice(0, n), REPLIES[n][0][0]])
}

// ---- what happened to whatever was alive, setting by setting: the file and document 109-B:117, told by the guard
export const LIVING: Text[] = [
  tr('A chimp went in on Rough. It did not come back alive. Take your hand out.', 'Em Rough entrou um chimpanzé. Não voltou vivo. Tire a mão daí.'),
  tr('On Coarse the doctor’s watch came back in pieces, all of them in order. Now think of your hand.', 'Em Coarse o relógio do doutor voltou em peças, todas em ordem. Agora pense na sua mão.'),
  tr('On 1:1 a white mouse went in and a brown mouse came out. Then a man went in, and a different man came out, scared. Nobody got the first one back.', 'Em 1:1 entrou um rato branco e saiu um rato marrom. Depois entrou um homem e saiu outro homem, assustado. O primeiro ninguém teve de volta.'),
  tr('A chimp went in on Fine. What came out is blacked out in the file, and I did not ask.', 'Em Fine entrou um chimpanzé. O que saiu está riscado na ficha, e eu não perguntei.'),
  tr('A man went in on Very Fine. What came out killed eight guards and the two doctors. That is why I read the list.', 'Em Very Fine entrou um homem. O que saiu matou oito guardas e os dois doutores. É por isso que eu leio a lista.'),
]

// ---- the lab: one order at a time, and the last one has no answer
export interface Order { t: Text; /** What is good enough. */ ok: string[]; /** Where the guard sends you when you are stuck. */ path: string; yes: Text; no: Text[] }
export const ORDERS: Order[] = [
  {
    t: tr('From the lab: we need something that sings and does not eat. The parrot is on leave.', 'Do laboratório: precisamos de uma coisa que cante e não coma. O papagaio está de licença.'),
    ok: ['watch.3', 'sound.3', 'sound.3.2', 'sound.3.2.4'], path: 'watch.3',
    yes: tr('It sang twice on the way there. The lab says thank you, and asks for one more thing.', 'Cantou duas vezes no caminho. O laboratório agradece, e pede mais uma coisa.'),
    no: [tr('It came back with a note: “It does not sing. We waited.”', 'Voltou com um bilhete: “Não canta. A gente esperou.”'), tr('It came back: “Very nice. Still quiet.”', 'Voltou: “Muito bonito. Continua calado.”')],
  },
  {
    t: tr('From the lab: we need to know which way the danger is. Something with a needle. Start with a seal, and do not stop at the first result.', 'Do laboratório: precisamos saber para que lado está o perigo. Algo com agulha. Comecem por um selo, e não parem no primeiro resultado.'),
    ok: ['seal.4.2.3'], path: 'seal.4.2.3',
    yes: tr('The needle pointed at the lab as soon as it left this room. They are pleased. They are also worried.', 'A agulha apontou para o laboratório assim que saiu desta sala. Eles gostaram. Também se preocuparam.'),
    no: [tr('It came back: “There is no needle on this.”', 'Voltou: “Isto não tem agulha.”'), tr('It came back: “Close. Put it in again, on another setting.”', 'Voltou: “Está perto. Ponha de novo, em outro ajuste.”')],
  },
  {
    t: tr('From the lab: we need back the thing that went in first today. Exactly as it was before it went in.', 'Do laboratório: precisamos de volta a primeira coisa que entrou hoje. Exatamente como era antes de entrar.'),
    ok: [], path: '',
    yes: tr('The answer came fast: “We know. We ask everybody. The machine has five settings, and none of them is backwards.”', 'A resposta veio rápido: “A gente sabe. Pedimos isso a todo mundo. A máquina tem cinco ajustes, e nenhum deles é para trás.”'),
    no: [tr('It came back: “This is better. We did not ask for better.”', 'Voltou: “Isto está melhor. Não pedimos melhor.”'), tr('It came back: “Same weight, same colour. It does not remember the drawer it lived in.”', 'Voltou: “Mesmo peso, mesma cor. Mas não se lembra da gaveta onde morava.”'), tr('It came back: “This one is identical. It is not the one we had.”', 'Voltou: “Este é igual. Mas é outro.”')],
  },
]
