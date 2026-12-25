// U11: finding a file by number, title, author, class or theme, in Portuguese or English,
// with accents, plurals and small typos forgiven.
import { CARE, CLASSES, GROUPS, TAG, type FileRow } from './files'
import { SHORT } from './short'
import { scps } from './scps'

export const plain = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** What people type → the wiki's tag. Words are plain (no accents) and singular. */
const SAY: Record<string, string> = {
  bicho: 'animal', animal: 'animal', monstro: 'predatory', monster: 'predatory', casa: 'building', predio: 'building', house: 'building', lugar: 'location', place: 'location', escada: 'building', carro: 'vehicle', trem: 'vehicle', navio: 'vehicle', car: 'vehicle', ship: 'vehicle',
  mar: 'aquatic', agua: 'aquatic', oceano: 'aquatic', peixe: 'aquatic', sea: 'aquatic', ocean: 'aquatic', water: 'aquatic', espaco: 'extraterrestrial', alien: 'extraterrestrial', alienigena: 'extraterrestrial', space: 'extraterrestrial', planeta: 'extraterrestrial',
  tempo: 'temporal', time: 'temporal', memoria: 'memory-affecting', memory: 'memory-affecting', sonho: 'dream', dream: 'dream', sono: 'sleep', dormir: 'sleep', fantasma: 'ghost', ghost: 'ghost', deus: 'religious', religiao: 'religious', god: 'religious', religion: 'religious',
  fofo: 'heartwarming', bonito: 'heartwarming', cute: 'heartwarming', gentil: 'heartwarming', engracado: 'comedy', comedia: 'comedy', humor: 'comedy', funny: 'comedy', rir: 'comedy', triste: 'bittersweet', sad: 'bittersweet', chorar: 'bittersweet',
  terror: 'horror', horror: 'horror', medo: 'horror', scary: 'horror', assustador: 'horror', cachorro: 'canine', cao: 'canine', lobo: 'canine', dog: 'canine', wolf: 'canine', gato: 'feline', cat: 'feline', passaro: 'bird', ave: 'bird', bird: 'bird', inseto: 'insect', aranha: 'insect', insect: 'insect', spider: 'insect',
  planta: 'plant', arvore: 'plant', flor: 'plant', plant: 'plant', tree: 'plant', comida: 'food', food: 'food', brinquedo: 'toy', toy: 'toy', boneco: 'toy', jogo: 'game', game: 'game', musica: 'musical', music: 'musical', computador: 'computer', computer: 'computer', robo: 'autonomous', robot: 'autonomous', maquina: 'mechanical', machine: 'mechanical', internet: 'online',
  livro: 'document', book: 'document', filme: 'media', televisao: 'media', movie: 'media', arma: 'weapon', weapon: 'weapon', fogo: 'fire', fire: 'fire', luz: 'light', roupa: 'clothing', estatua: 'sculpture', statue: 'sculpture', crianca: 'child', child: 'child', portal: 'portal', porta: 'portal', door: 'portal', doenca: 'contagion', virus: 'contagion', disease: 'contagion', ideia: 'memetic', fim: 'k-class-scenario', apocalipse: 'k-class-scenario', solto: 'uncontained', pessoa: 'humanoid', person: 'humanoid', guerra: 'military', war: 'military', chuva: 'meteorological', clima: 'meteorological', weather: 'meteorological', esquecer: 'antimemetic', amor: 'romance', love: 'romance',
}
const CLS: Record<string, number> = Object.fromEntries([...CLASSES.map((c, i) => [plain(c), i]), ['seguro', 0], ['explicado', 7], ['pendente', 9]])
/** Shelves on the search page. Order is ours. */
export const THEMES: [string, string, string][] = [
  ['animal', 'Creatures', 'Bichos'], ['location', 'Places', 'Lugares'], ['comedy', 'Funny', 'Engraçadas'], ['heartwarming', 'Kind', 'Fofas'], ['horror', 'Scary', 'De dar medo'], ['aquatic', 'In the water', 'No mar'], ['extraterrestrial', 'From space', 'Do espaço'],
  ['temporal', 'Broken time', 'Tempo quebrado'], ['computer', 'Computers', 'Computadores'], ['toy', 'Toys', 'Brinquedos'], ['food', 'Food', 'Comida'], ['ghost', 'Ghosts', 'Fantasmas'], ['musical', 'Music', 'Música'], ['meta', 'They know you are reading', 'Sabem que você está lendo'],
]
const NO = new Set('de da do das dos o a os as um uma no na nos nas em com que the an of in on with and e scp sobre about ficha file fichas files'.split(' '))
const one = (w: string) => (w.length > 3 ? w.replace(/oes$/, 'ao').replace(/s$/, '') : w)

const hay = new Map<string, string>()
const text = (f: FileRow) => {
  let h = hay.get(f.id)
  if (h === undefined) {
    const own = scps.find((s) => s.id === f.id)
    const tags = f.tags.flatMap((t) => [...(TAG[t] ?? []), ...(CARE[t] ?? []), GROUPS[t] ?? '', t])
    h = plain([f.title, f.pt, ...f.authors, own?.name.en, own?.name['pt-BR'], own?.hook.en, own?.hook['pt-BR'], ...(SHORT[f.id] ?? []).slice(0, 2), ...tags].join(' '))
    hay.set(f.id, h)
  }
  return h
}

export interface Found { rows: FileRow[]; /** themes the words were read as */ tags: string[]; /** a nearby spelling, when nothing matched */ maybe?: string }

export function search(all: FileRow[], q: string, tag = '', cls = -2): Found {
  const words = plain(q).replace(/\bscp[- ]?/g, ' ').split(/[^a-z0-9]+/).filter((w) => w && !NO.has(w)).map(one)
  let rows = all
  if (cls > -2) rows = rows.filter((f) => f.cls === cls)
  if (tag) rows = rows.filter((f) => f.tags.includes(tag))
  // only signs or another alphabet: nothing here can match it
  if (!words.length && q.trim() && !/[a-z0-9]/.test(plain(q))) return { rows: [], tags: [] }
  if (!words.length) return { rows: [...rows].sort((a, b) => b.rating - a.rating), tags: [] }
  const tags = [...new Set(words.map((w) => SAY[w]).filter(Boolean))]
  const num = words.length === 1 && /^\d+$/.test(words[0]) ? words[0] : ''
  const score = (f: FileRow): number => {
    if (num) return f.id === num.padStart(3, '0') ? 9 : f.id.includes(num) ? 2 : 0
    const h = text(f)
    const t = plain(`${f.title} ${f.pt}`)
    let s = 0
    for (const w of words) {
      const start = new RegExp(w.length < 5 ? `\\b${w}s?\\b` : `\\b${w}`)
      if (start.test(t)) s += 5
      else if (CLS[w] !== undefined && f.cls === CLS[w]) s += 3
      else if (SAY[w] && f.tags.includes(SAY[w])) s += 2
      else if (start.test(h)) s += 1.5
      else return 0
    }
    return s
  }
  const hits = rows.map((f) => [score(f), f] as const).filter(([s]) => s > 0)
  hits.sort((a, b) => b[0] - a[0] || b[1].rating - a[1].rating)
  return { rows: hits.map(([, f]) => f), tags, maybe: hits.length || num || words.length > 8 ? undefined : near(all, words) }
}

/** Closest known word for each one that matched nothing. */
function near(all: FileRow[], words: string[]): string | undefined {
  const vocab = new Set<string>([...Object.keys(SAY), ...Object.keys(CLS)])
  for (const f of all) if (f.rating > 60) for (const w of plain(`${f.title} ${f.pt} ${f.authors.join(' ')}`).split(/[^a-z0-9]+/)) if (w.length > 3) vocab.add(w)
  let changed = false
  const out = words.map((w) => {
    if (w.length < 4 || vocab.has(w)) return w
    let best = w
    let d = w.length > 6 ? 3 : 2
    for (const v of vocab) {
      if (Math.abs(v.length - w.length) >= d) continue
      const x = dist(w, v, d)
      if (x < d) (d = x), (best = v)
    }
    if (best !== w) changed = true
    return best
  })
  return changed ? out.join(' ') : undefined
}
function dist(a: string, b: string, max: number): number {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const row = [i]
    let low = i
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
      low = Math.min(low, row[j])
    }
    if (low >= max) return max
    prev = row
  }
  return prev[b.length]
}
