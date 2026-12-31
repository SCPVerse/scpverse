// Which pages this visitor asked to see with less of what the notice warns about (`less` in data/care.ts). The notice offers it, the page
// draws it and lets the visitor change it. It lasts as long as the yes of the notice does: who comes back goes straight in, and must not
// meet what they had asked not to see. It stays in this browser, like the answers to the notice.
const KEY = 'scpverse.less'
let here: string[] | null = null
const read = (): string[] => {
  if (here) return here
  try {
    const k: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(k) ? k.filter((i) => typeof i === 'string') : []
  } catch {
    return []
  }
}
export const lessOf = (id: string): boolean => read().includes(id)
export function setLess(id: string, on: boolean): void {
  const next = [...read().filter((i) => i !== id), ...(on ? [id] : [])]
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
    here = null
  } catch {
    // storage blocked: it lasts for this visit
    here = next
  }
}
