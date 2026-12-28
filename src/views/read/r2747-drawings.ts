// What each reader swears was drawn at the top of the page: four pictures with nothing in common but the same flat black.
// The mountain, the book, the emblem and the core are holes of the very colour of the slab where the page used to be.
const VOID = '#09090b'
const wrap = (vb: string, cls: string, s: string) => `<svg class="z-d ${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${s}</svg>`

/** Felt pen: the river that never gets nearer to the mountain. */
export const river = () => wrap('0 0 520 400', 'is-river', `<rect width="520" height="400" fill="#f6b89a"/><circle cx="96" cy="84" r="34" fill="#fbe3a2"/>
<path d="M0 238C90 214 150 230 236 216S420 226 520 206V400H0Z" fill="#7fa668"/>
<path d="M286 212C250 236 372 244 330 270S120 286 150 326 60 372 40 400H330C330 366 420 340 402 306S420 262 376 248 330 226 300 212Z" fill="#3f86b5"/>
<path d="M236 334q26 9 52-1M196 366q30 10 64-2M330 300q20 7 40-2M318 262q14 5 26-1" fill="none" stroke="#cfe6ee" stroke-width="5" stroke-linecap="round"/>
<path d="M150 226C196 178 214 126 232 66 238 84 252 100 270 104 290 108 312 98 322 60 338 128 372 182 424 214 340 226 240 228 150 226Z" fill="${VOID}"/>
<path d="M196 330q34 22 72 0l-9 21q-27 8-54 0Z" fill="#8a3f22"/><path d="M230 330v-26" stroke="#20303c" stroke-width="7" stroke-linecap="round"/><circle cx="230" cy="296" r="8" fill="#20303c"/><rect x="242" y="317" width="14" height="13" fill="#f7d23e"/>`)

/** Graph paper: six blocks of a person each, and the book they never put together. */
export const party = () => {
  const who = ['#d8413c', '#3a7fd0', '#e08a1f', '#7b4bb3', '#1f9a78', '#d1569c']
  const man = (x: number, y: number, c: string) => `<g transform="translate(${x} ${y})"><path d="M12 0h24v24H12Z" fill="#e9b98d"/><path d="M12 0h24v8H12ZM0 24h48v12h-8v12H8V36H0Z" fill="${c}"/><path d="M12 48h8v16h-8ZM28 48h8v16h-8Z" fill="#30323c"/></g>`
  const AT: [number, number][] = [[60, 60], [140, 140], [60, 220], [140, 300], [240, 300], [400, 300]]
  let grid = ''
  for (let i = 0; i <= 26; i++) grid += `M${i * 20} 0V400`
  for (let i = 0; i <= 20; i++) grid += `M0 ${i * 20}H520`
  return wrap('0 0 520 400', 'is-party', `<rect width="520" height="400" fill="#cfe9dc"/><path d="${grid}" stroke="#9fcdb8" stroke-width="1.5" fill="none"/>
${who.map((c, i) => man(...AT[i], c)).join('')}
<path d="M260 60h20V40h200v220H260Z" fill="${VOID}"/><path d="M292 40v200M280 240h200M300 250h180" stroke="#cfe9dc" stroke-width="4" fill="none"/>
<path d="M260 84l-26 8 26 12ZM260 148l-32 10 32 14ZM260 214l-24 8 24 12ZM480 70l28 8-28 14ZM480 132l24 10-24 10ZM480 188l32 8-32 14ZM330 40l8-26 12 26ZM392 40l10-32 12 32ZM446 40l10-24 10 24Z" fill="${VOID}"/>`)
}

/** Cut paper: seven hands around seven sides. */
export const emblem = () => {
  const pt = (k: number, r: number) => { const a = (k / 7) * Math.PI * 2 - Math.PI / 2; return [260 + Math.cos(a) * r, 206 + Math.sin(a) * r] }
  const skin = ['#5b3420', '#e8b48c', '#a9683f', '#f2cfae', '#7c4a2c', '#cf9366', '#3f2417']
  const hand = (k: number) => `<g transform="translate(260 206) rotate(${((k + 0.5) * 360) / 7}) translate(0 -132)"><path d="M-17 -130V-34Q-24 -28 -30 -12T-22 -8L-16 -18V10Q-12 18 -8 10V-14L-7 18Q-3 26 1 18V-14L3 15Q7 22 11 14L10 -16 13 4Q18 9 20 2V-36L17 -48V-130Z" fill="${skin[k]}"/></g>`
  return wrap('0 0 520 412', 'is-emblem', `<rect width="520" height="412" fill="#f2c230"/>${skin.map((_, k) => hand(k)).join('')}<path d="M${skin.map((_, k) => pt(k, 98).map((n) => n.toFixed(1)).join(' ')).join('L')}Z" fill="${VOID}"/>`)
}

/** Coloured pencil: six realms, one under the other, and the seventh threshold. */
export const earth = () => {
  const c = ['#6f8f3c', '#b9793a', '#d99b2b', '#c9553f', '#b377b8', '#f3e6a0']
  const cut = (r: number, k: number) => `<path d="M${260 - r} 20A${r} ${r} 0 0 0 ${260 + r} 20Z" fill="${c[k]}"/>`
  return wrap('0 -56 520 356', 'is-earth', `<rect y="-56" width="520" height="356" fill="#bfd9ea"/><g>${[256, 220, 185, 150, 116, 84].map(cut).join('')}</g>
<path d="M206 20A54 54 0 0 0 314 20Z" fill="${VOID}"/><path d="M40 60l9 6M66 128l10 4M120 190l8 8M236 262l12 2M330 246l10-4M420 172l8-8M466 78l8-5" stroke="#3d4f1f" stroke-width="6" stroke-linecap="round"/>
<path d="M196 -34v52M324 -14v32" stroke="#6b3d22" stroke-width="9" stroke-linecap="round"/><path d="M196 4h128v10H196Z" fill="#8a5230"/><path d="M200 -10h34q8 0 8 8v6h-42Z" fill="#fff"/><circle cx="222" cy="-16" r="13" fill="#d99a72"/><path d="M236 4q4 -30 44 -26 40 4 42 26Z" fill="#c23a4b"/>`)
}

/** Stars given, out of five: yellow inside an ink line, so they can be read on a light page. */
export const stars = (n: number, says: string) => `<span class="z-stars" role="img" aria-label="${says}">${[0, 1, 2, 3, 4].map((k) => `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.3l-5.3-5 7.200-.9Z" fill="${k < n ? '#ffc81f' : 'none'}" stroke="#261b45" stroke-width="1.7" stroke-linejoin="round"/></svg>`).join('')}</span>`
