// SCP-1440: the game, and the hands that will be dealt. Three cards each. He turns his in the order they lie, you answer
// each one with whichever of yours you like; the higher number takes it, and two take the hand. Numbers run 1 to 12, and
// the same number never meets itself, so there is no draw to explain.
export type Suit = 'o' | 'c' | 'e' | 'p'
export interface Face { n: number; s: Suit }
const f = (t: string): Face => ({ n: parseInt(t), s: t.slice(-1) as Suit })
const row = (t: string) => t.split(' ').map(f)

export interface Deal {
  his: Face[]
  mine: Face[]
  /** He decides the second and the third while you play: always one point above. */
  steal?: boolean
}
const d = (his: string, mine: string, steal = false): Deal => ({ his: row(his), mine: row(mine), steal })

export const DEALS = {
  /** Sugar. One careless order in six loses it. */
  s1: d('4p 10o 6c', '7e 5o 11c'),
  /** Sugar, caught: everybody sees everything. */
  s2: d('6o 2p 9e', '8c 12o 4e'),
  /** The gloves: lost, whatever you do. */
  g: d('5c 0o 0p', '9o 7p 10e', true),
  /** The glass. */
  c1: d('6e 0c 0o', '8p 10c 9e', true),
  c2: d('7o 0p 0e', '11p 8e 10o', true),
  c3: d('7c 0o 0c', '9p 11e 10p', true),
  /** To lose on purpose: four orders of six, then two, then one. */
  l1: d('9c 11p 11o', '10o 7e 12p'),
  l2: d('5o 11e 10c', '9e 12c 8o'),
  l3: d('9p 3e 11c', '10p 12e 8c'),
  l4: d('8o 10e 4c', '12o 9c 7o'),
  /** The last one, for the glass. */
  end: d('11o 8p 2c', '10e 12p 7c'),
} satisfies Record<string, Deal>
export type DealKey = keyof typeof DEALS

/** The card he had up his sleeve. It was coming to you. */
export const HID: Face = { n: 12, s: 'c' }
export const beats = (his: Face, mine: Face) => mine.n > his.n

/** What he turns when he is stealing: enough for whatever you still hold, by a single point. */
export function stolen(left: Face[], used: Face[]): Face {
  const n = Math.min(12, Math.max(...left.map((c) => c.n)) + 1)
  const s = (['e', 'o', 'p', 'c'] as Suit[]).find((q) => ![...left, ...used].some((c) => c.n === n && c.s === q) && !(n === HID.n && q === HID.s)) ?? 'e'
  return { n, s }
}

/** Every order you could play, and whether it takes the hand. Tests use it, and nothing on the table does. */
export function orders(dl: Deal): { play: number[]; won: boolean }[] {
  const out: { play: number[]; won: boolean }[] = []
  for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    let me = 0
    const used: Face[] = [dl.his[0]]
    p.forEach((k, i) => {
      const his = dl.steal && i ? stolen(p.slice(i).map((q) => dl.mine[q]), used) : dl.his[i]
      used.push(his)
      if (beats(his, dl.mine[k])) me++
    })
    out.push({ play: p, won: me >= 2 })
  }
  return out
}
