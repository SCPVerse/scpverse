// SCP-3740: the draughts of the castle. Two rules, carved on the edge of the board: a stone only moves and only takes
// forward, and whoever can take must take. Whoever is left without a stone, or without a move, has lost. He takes when
// he has to; otherwise he plays the stone that gives most away, which is what makes him so hard to lose to.
// No drawing and no words in here: the page and the checker (tools/check/jobs/r31-3740-board.cjs) use the same file.
export type Side = 'you' | 'he'
/** Square (a1 is the visitor's left corner) → whose stone. */
export type Board = Record<string, Side>
export interface Move { from: string; path: string[]; took: string[] }
export interface Table { you: string[]; he: string[] }

export const TABLES: Table[] = [
  { you: ['b4', 'c3'], he: ['b6', 'd6'] },
  { you: ['a1', 'e3'], he: ['c5', 'd6', 'e7'] },
  { you: ['a1', 'a3', 'a5'], he: ['c7', 'd6'] },
]
export const lay = (t: Table): Board => Object.fromEntries([...t.you.map((k) => [k, 'you'] as const), ...t.he.map((k) => [k, 'he'] as const)])
export const at = (k: string): [number, number] => [k.charCodeAt(0) - 97, Number(k[1]) - 1]
const key = (x: number, y: number) => String.fromCharCode(97 + x) + (y + 1)
const inside = (x: number, y: number) => x >= 0 && x < 8 && y >= 0 && y < 8

export function moves(b: Board, side: Side): Move[] {
  const d = side === 'you' ? 1 : -1
  const takes: Move[] = []
  const steps: Move[] = []
  for (const k of Object.keys(b).sort()) {
    if (b[k] !== side) continue
    const jump = (x: number, y: number, now: Board, path: string[], took: string[]) => {
      let more = false
      for (const s of [-1, 1]) {
        const over = key(x + s, y + d)
        const to = key(x + 2 * s, y + 2 * d)
        if (!inside(x + 2 * s, y + 2 * d) || !now[over] || now[over] === side || now[to]) continue
        more = true
        const next = { ...now }
        delete next[key(x, y)]
        delete next[over]
        next[to] = side
        jump(x + 2 * s, y + 2 * d, next, [...path, to], [...took, over])
      }
      if (!more && took.length) takes.push({ from: k, path, took })
    }
    const [x, y] = at(k)
    jump(x, y, b, [], [])
    for (const s of [-1, 1]) if (inside(x + s, y + d) && !b[key(x + s, y + d)]) steps.push({ from: k, path: [key(x + s, y + d)], took: [] })
  }
  return takes.length ? takes : steps
}
export function play(b: Board, m: Move): Board {
  const n = { ...b }
  const who = n[m.from]
  delete n[m.from]
  m.took.forEach((k) => delete n[k])
  n[m.path[m.path.length - 1]] = who
  return n
}
const most = (ms: Move[]) => ms.reduce((a, m) => Math.max(a, m.took.length), 0)
/** The one move he makes. Nothing is left to chance, so a table can be checked to the end. */
export function his(b: Board): Move | null {
  const ms = moves(b, 'he')
  if (!ms.length) return null
  const worth = (m: Move) => (m.took.length ? m.took.length * 100 : most(moves(play(b, m), 'you')) * 100) - at(m.from)[1]
  return ms.reduce((a, m) => (worth(m) > worth(a) ? m : a))
}
/** Who has lost, if it is `side`'s turn. */
export const over = (b: Board, side: Side): Side | null => (moves(b, side).length ? null : side)

/** Can the visitor still lose from here, on their own turn? The first move of the shortest way, and how many it takes. */
export function wayOut(b: Board): { m: Move; n: number } | null {
  let best: { m: Move; n: number } | null = null
  for (const m of moves(b, 'you')) {
    const a = play(b, m)
    const h = his(a)
    if (!h) continue
    const c = play(a, h)
    const rest = over(c, 'you') ? 0 : wayOut(c)?.n
    if (rest !== undefined && (!best || rest + 1 < best.n)) best = { m, n: rest + 1 }
  }
  return best
}
