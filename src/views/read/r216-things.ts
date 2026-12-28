// What SCP-216 has inside, drawn: only things, never the shape of a person. The seeds are counted, one by one.
const dice = (seed: number) => () => {
  seed = (seed * 1664525 + 1013904223) >>> 0
  return seed / 4294967296
}
const f = (n: number) => n.toFixed(1)
const svg = (c: string, w: number, h: number, inside: string) => `<svg class="${c}" viewBox="0 0 ${w} ${h}" aria-hidden="true">${inside}</svg>`

export function sawdust(): string {
  const r = dice(7), tone = ['#6d451c', '#8f6230', '#c59352', '#4e3012']
  let s = ''
  for (let i = 0; i < 460; i++) {
    const x = 300 + (r() + r() + r() - 1.5) * 200, y = 92 - r() * 64 * Math.max(0, 1 - Math.abs(x - 300) / 230) + r() * 5, a = r() * 6.28, l = 2 + r() * 7
    s += `<path d="M${f(x)} ${f(y)}q${f(Math.cos(a) * l)} ${f(Math.sin(a) * l - 2)} ${f(Math.cos(a) * l * 1.6)} ${f(Math.sin(a) * l)}" stroke="${tone[i % 4]}"/>`
  }
  return svg('c-dust', 600, 100, `<g fill="none" stroke-width="2.6" stroke-linecap="round">${s}</g>`)
}
/** Exactly n apple seeds, lying where they fell. */
export function seeds(n: number, seed: number): string {
  const r = dice(seed), cols = Math.ceil(Math.sqrt(n * 4)), rows = Math.ceil(n / cols), w = cols * 34 + 24, h = rows * 34 + 24
  let s = ''
  for (let i = 0; i < n; i++) {
    const x = 29 + (i % cols) * 34 + (r() - 0.5) * 12, y = 29 + Math.floor(i / cols) * 34 + (r() - 0.5) * 12
    s += `<g class="sd" transform="translate(${f(x)} ${f(y)}) rotate(${Math.round(r() * 360)})"><path d="M0 -12C6 -6 7 3 5 8C3 12 -3 12 -5 8C-7 3 -6 -6 0 -12Z" fill="#4a2413"/><path d="M-2 -4C-4 0 -4 4 -3 7" fill="none" stroke="#a4683f" stroke-width="1.8" stroke-linecap="round"/></g>`
  }
  return svg('c-seeds', w, h, s)
}
export function fur(): string {
  const r = dice(409)
  let s = '', claw = ''
  for (const [x, y, n] of [[110, 180, 60], [330, 188, 90], [470, 176, 34]]) for (let i = 0; i < n; i++) {
    const a = -Math.PI * r(), l = 16 + r() * 34, X = x + (r() - 0.5) * 60
    s += `<path d="M${f(X)} ${y}q${f(Math.cos(a) * l * 0.2)} ${f(Math.sin(a) * l * 0.7)} ${f(Math.cos(a) * l)} ${f(Math.sin(a) * l * 0.6)}" stroke="${['#2b1a0f', '#4b2d17', '#d9b277'][i % 3]}"/>`
  }
  for (const [x, y] of [[60, 20], [400, 44]]) for (let i = 0; i < 4; i++) claw += `<path d="M${x + i * 20} ${y + i * 4}q-8 40 -30 78"/>`
  return svg('c-fur', 540, 200, `<g fill="none" stroke="#5b3412" stroke-width="5" stroke-linecap="round">${claw}</g><g fill="none" stroke-width="2.4" stroke-linecap="round">${s}</g>`)
}
export const ice = () => svg('c-ice', 220, 150, `<ellipse cx="112" cy="136" rx="98" ry="9" fill="#5b93b0"/><path d="M30 128C24 126 26 118 34 119L38 34C38 26 44 22 52 22H172C181 22 186 27 186 35L189 118C199 118 202 128 192 130Z" fill="#4a2716"/><path d="M38 34C38 26 44 22 52 22H172C181 22 186 27 186 35L186.500 48C168 58 150 42 128 50C104 58 84 42 62 51C52 55 44 52 37 49Z" fill="#6d3d24"/><path d="M150 22H172C181 22 186 27 186 35L187 70C176 72 168 62 164 50C160 40 152 36 150 22Z" fill="#fff8ea"/><path d="M52 34H120" stroke="#a87350" stroke-width="5" stroke-linecap="round"/>`)
export const finder = (say: string) => svg('c-gps', 130, 190, `<rect x="96" y="0" width="13" height="50" rx="6" fill="#20242a"/><rect x="14" y="30" width="102" height="156" rx="15" fill="#2b3138"/><rect x="26" y="44" width="78" height="70" rx="4" fill="#c9dcae"/><text x="65" y="92" text-anchor="middle" font-size="38" font-weight="800" font-family="Archivo, sans-serif" fill="#1d2a16">${say}</text><g fill="#7c8791"><circle cx="40" cy="138" r="9"/><circle cx="65" cy="138" r="9"/><circle cx="90" cy="138" r="9"/><circle cx="40" cy="164" r="9"/><circle cx="65" cy="164" r="9"/><circle cx="90" cy="164" r="9"/></g>`)
export const apple = () => svg('c-apple', 180, 150, `<ellipse cx="92" cy="140" rx="76" ry="8" fill="#5f6b24"/><path d="M90 50C70 34 30 40 26 78C24 112 50 142 74 138C84 136 92 140 104 139C136 138 158 108 152 78C146 44 108 38 90 50Z" fill="#5a3a1f"/><path d="M90 50C70 34 30 40 26 78C25 96 32 112 42 123C40 98 58 92 60 74C62 58 80 62 90 50Z" fill="#7b5228"/><path d="M58 104q12 -12 24 0t24 -2M66 118q10 -8 20 0M112 74q12 6 24 -2" fill="none" stroke="#33200f" stroke-width="3.500" stroke-linecap="round"/><path d="M90 52C88 38 94 24 106 16" fill="none" stroke="#2c1c0e" stroke-width="6" stroke-linecap="round"/><g fill="#cfd8b0"><circle cx="112" cy="104" r="10"/><circle cx="127" cy="96" r="6"/><circle cx="122" cy="114" r="5"/></g>`)
export const camera = () => svg('c-cam', 260, 150, `<ellipse cx="128" cy="142" rx="112" ry="7" fill="#4c3a74"/><rect x="66" y="36" width="140" height="104" rx="13" fill="#23212b"/><path d="M206 58L250 40V132L206 116Z" fill="#35323f"/><rect x="20" y="54" width="54" height="68" rx="8" fill="#35323f"/><circle cx="44" cy="88" r="27" fill="#15141a"/><circle cx="44" cy="88" r="16" fill="#574b84"/><path d="M36 74L48 90L42 96L54 104" fill="none" stroke="#e9e2ff" stroke-width="2"/><rect x="92" y="14" width="86" height="15" rx="7" fill="#35323f"/><circle cx="188" cy="54" r="6" fill="#e2454b"/><path d="M96 70h60M96 84h60M96 98h60" stroke="#484454" stroke-width="5"/>`)
export const book = () => svg('c-book', 250, 120, `<ellipse cx="126" cy="112" rx="116" ry="7" fill="#7d6a3b"/><path d="M34 106L62 38H206L190 106Z" fill="#efe7d3"/><path d="M28 98L58 28H206L186 98Z" fill="#2f5f74"/><path d="M28 98H186V108H34C26 108 24 102 28 98Z" fill="#234857"/><path d="M50 98L78 28" stroke="#1b3844" stroke-width="5"/><path d="M96 46H176L172 62H90Z" fill="#efe7d3"/><path d="M92 86L214 60L220 69L98 95L84 96Z" fill="#e0a52e"/><path d="M92 86L98 95L84 96Z" fill="#f2d9b0"/><path d="M214 60L224 58L230 67L220 69Z" fill="#c55a5a"/>`)
