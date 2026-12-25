// Taste variations the owner can swap from the address bar.
//   ?v=b            every item that has a "b" uses it
//   ?v-light=c      one item only (the key is the item's name below)
// Without a parameter each item uses its default. The full list lives in
// projetos/scpverse/MELHORIAS.md, table "Status".
const params = new URLSearchParams(location.search)

export function variant<T extends string>(key: string, options: readonly T[], fallback: T): T {
  const one = params.get(`v-${key}`)
  if (one && (options as readonly string[]).includes(one)) return one as T
  const all = params.get('v')
  if (all && (options as readonly string[]).includes(all)) return all as T
  return fallback
}
