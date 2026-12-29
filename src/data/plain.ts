// What the two searches share: files (search.ts) and the rooms of the site (places.ts).
export const plain = (x: string) => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
export const NO = new Set('de da do das dos o a os as um uma no na nos nas em com que the an of in on with and e scp sobre about ficha file fichas files qual quais quem como para eu meu what which who how is are it to for my me'.split(' '))
export const one = (w: string) => (w.length > 3 && w !== 'caos' ? w.replace(/oes$/, 'ao').replace(/s$/, '') : w)
