/** One field of every folder that has it, by number: pick(CARD, 'acs') is { '096': … }. For the lists of src/data. */
export const pick = <T, K extends keyof T>(from: Record<string, T>, k: K): Record<string, NonNullable<T[K]>> =>
  Object.fromEntries(Object.entries(from).flatMap(([n, d]) => (d[k] == null ? [] : [[n, d[k] as NonNullable<T[K]>]])))
