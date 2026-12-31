// Cut paper, in the flat strong colours of a children's programme of 1999. The file only says that Miss J is a stylised woman,
// flat, standing in a place that has depth: so she is a paper doll in a room where everything else has sides, and the afternoon
// light gives her a long shadow. Dress, hair and colours are ours, and so is the room.
const K = '#3a1636'
/** One doll in a box of 240 by 400. `link`: arms out to the sides, ending where the next doll begins. `hold`: hands together. */
function doll(link = false, hold = false): string {
  const arm = (d: string, w: number) => `<path d="${d}" stroke-width="${w}"/>`
  const arms = link ? ['M100 196Q52 226 0 226H-1', 'M140 196Q188 226 240 226H241'] : hold ? ['M98 196 66 262 118 262', 'M142 196 174 262 122 262'] : ['M98 196 58 246 96 282', 'M142 196 190 172 204 112']
  const limbs = (c: string, w: number) => `<g fill="none" stroke="${c}" stroke-linecap="${link ? 'butt' : 'round'}" stroke-linejoin="round">${arms.map((a) => arm(a, w)).join('')}</g>`
  const body = `<path d="M94 340V384H112V340M128 340V384H146V340"/><path d="M74 396Q74 380 94 380H113V396ZM166 396Q166 380 146 380H127V396Z"/><path d="M96 178H144L160 240 200 350H40L80 240Z"/>`
  const hair = 'M62 108Q48 26 120 22 192 26 178 108 180 146 206 150 184 178 154 158H86Q56 178 34 150 60 146 62 108Z'
  return `<g class="b-w" fill="#fffdf4" stroke="#fffdf4" stroke-width="16" stroke-linejoin="round">${body}<path class="b-head" d="${hair}"/></g>${limbs('#fffdf4', 36)}
    <g stroke="${K}" stroke-width="3" stroke-linejoin="round">${limbs(K, 23)}${limbs('#b9713f', 17)}
    <path d="M94 340V384H112V340M128 340V384H146V340" fill="#b9713f"/><path d="M74 396Q74 380 94 380H113V396ZM166 396Q166 380 146 380H127V396Z" fill="#e5362b"/>
    <path d="M96 178H144L160 240 200 350H40L80 240Z" fill="#7a35b4"/><path d="M51 320 68 300 86 320 104 300 121 320 138 300 155 320 172 300 189 320 194 334H46Z" fill="#ffc726"/><path d="M80 240H160" stroke-width="9"/>
    <g class="b-head"><path d="${hair}" fill="#4a1d3f"/><path d="M108 140H132V182L120 194 108 182Z" fill="#a5602f"/><path d="M76 96Q76 58 120 58T164 96Q164 156 120 158 76 156 76 96Z" fill="#c98049"/><path d="M74 98Q82 48 138 52 162 56 166 98 146 88 134 66 112 92 74 98Z" fill="#4a1d3f"/>
      <path d="M61 134 71 152H51ZM179 134 189 152H169Z" fill="#17a06a"/><g fill="#fffdf4" stroke="#2559cf" stroke-width="5"><circle cx="100" cy="106" r="14"/><circle cx="140" cy="106" r="14"/></g><path d="M114 104H126" stroke="#2559cf" stroke-width="5"/>
      <g class="b-eyes" fill="${K}" stroke="none"><circle cx="102" cy="107" r="5.500"/><circle cx="142" cy="107" r="5.500"/></g><path class="b-smile" d="M104 131Q120 146 138 131" fill="none" stroke-width="4" stroke-linecap="round"/><path class="b-laugh" d="M102 129H140Q138 149 121 149T102 129Z" fill="#fffdf4"/></g>
    <circle cx="120" cy="212" r="17" fill="#ffc726"/>${hold ? limbs(K, 23) + limbs('#b9713f', 17) : ''}</g><path d="M115 203H127V215Q127 222 120 222 115 222 113 218" fill="none" stroke="${K}" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/>`
}
/** She stands on the desk, with the sun behind her. */
export const alone = (): string => `<svg class="b-doll" viewBox="-20 0 330 520" aria-hidden="true"><g class="b-sh" transform="matrix(1 0 -.62 -.3 246 518)">${doll()}</g>${doll()}<path d="M84 408Q84 392 100 392H140Q156 392 156 408Z" fill="#17a06a" stroke="${K}" stroke-width="3"/></svg>`
/** Hands together, only down to the waist: the rest is behind the edge of the screen. */
export const clasp = (): string => `<svg class="b-doll is-half" viewBox="10 8 220 292" aria-hidden="true">${doll(false, true)}</svg>`
/** One sheet of paper, folded and cut: every doll is the same one. */
export const chain = (n: number, cls: string): string => {
  const all = (head = false) => Array.from({ length: n }, (_, i) => `<g transform="translate(${i * 240} 0)"${head ? ' class="b-one"' : ''}>${doll(true)}</g>`).join('')
  return `<svg class="b-chain ${cls}" viewBox="0 6 ${n * 240} 500" aria-hidden="true"><g class="b-sh" transform="matrix(1 0 -.5 -.27 198 503)">${all()}</g>${all(true)}</svg>`
}
const cut = (cls: string, inner: string) => `<svg class="${cls}" viewBox="0 0 160 120" aria-hidden="true"><g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${inner}</g></svg>`
export const ICON: Record<'cat' | 'train' | 'law' | 'abc' | 'door' | 'atom' | 'ship' | 'food' | 'map' | 'ball' | 'cube', () => string> = {
  cat: () => cut('b-ic', `<path d="M112 98Q150 100 146 62 142 44 130 54" fill="none" stroke-width="15"/><path d="M112 98Q150 100 146 62 142 44 130 54" fill="none" stroke="#ff8a1f" stroke-width="9"/><path d="M42 110Q36 62 78 58 120 60 118 110Z" fill="#ff8a1f"/><path d="M36 14 56 28H88L108 14 110 56Q104 78 72 78T34 56Z" fill="#ff8a1f"/><path d="M72 28V42M60 28V37M84 28V37M118 84H104M117 96H102" stroke-width="5"/><circle cx="57" cy="51" r="4.500" fill="${K}"/><circle cx="88" cy="51" r="4.500" fill="${K}"/><path d="M68 58H77L72.500 63Z" fill="#e5362b"/><path d="M60 67Q67 72 72.500 64 78 72 85 67M28 54 44 58M28 68 44 65M117 54 101 58M117 68 101 65" fill="none"/>`),
  train: () => cut('b-ic', `<path d="M4 110H156" stroke-width="5"/><path d="M96 20H146V88H96Z" fill="#2559cf"/><path d="M88 10H154V22H88Z" fill="#ffc726"/><path d="M108 34H134V56H108Z" fill="#fff3b8"/><path d="M26 46H96V88H26Z" fill="#e5362b"/><path d="M38 46V24H32V14H60V24H54V46Z" fill="#7a35b4"/><path d="M66 46Q66 32 76 32T86 46Z" fill="#ffc726"/><path d="M26 74 6 100H34Z" fill="#17a06a"/><g fill="#ffc726"><circle cx="48" cy="94" r="14"/><circle cx="82" cy="94" r="14"/><circle cx="124" cy="90" r="18"/></g><path d="M48 94H124" stroke-width="6"/>`),
  law: () => cut('b-ic', `<path d="M74 22H86V96H74Z" fill="#ffc726"/><path d="M48 96H112V110H48Z" fill="#7a35b4"/><path d="M24 30Q80 12 136 30" fill="none" stroke-width="9"/><path d="M24 32 6 74M24 32 42 74M136 32 118 74M136 32 154 74" fill="none"/><path d="M2 74H46Q42 94 24 94T2 74ZM114 74H158Q154 94 136 94T114 74Z" fill="#17a06a"/><circle cx="80" cy="18" r="9" fill="#e5362b"/>`),
  abc: () => cut('b-ic', `<path d="M10 104 42 14H58L90 104H70L64 86H36L30 104ZM42 68H58L50 42Z" fill="#e5362b"/><path d="M100 16H116V60H100V32L92 38V24Z" fill="#2559cf"/><circle cx="138" cy="38" r="16" fill="#ffc726"/><path d="M98 104 122 68 146 104Z" fill="#17a06a"/>`),
  door: () => cut('b-ic', `<path d="M46 8H114V112H46Z" fill="#fff4d9"/><path d="M54 16H106V112H54Z" fill="#17a06a"/><path d="M64 28H96V56H64Z" fill="#7fd0ab"/><circle cx="96" cy="70" r="5" fill="#ffc726"/><path d="M34 112H126" stroke-width="5"/>`),
  atom: () => cut('b-ic', `<g fill="none" stroke-width="8"><ellipse cx="80" cy="60" rx="66" ry="21"/><ellipse cx="80" cy="60" rx="66" ry="21" transform="rotate(60 80 60)"/><ellipse cx="80" cy="60" rx="66" ry="21" transform="rotate(120 80 60)"/></g><g fill="none" stroke="#ffc726" stroke-width="3.500"><ellipse cx="80" cy="60" rx="66" ry="21"/><ellipse cx="80" cy="60" rx="66" ry="21" transform="rotate(60 80 60)"/><ellipse cx="80" cy="60" rx="66" ry="21" transform="rotate(120 80 60)"/></g><circle cx="73" cy="55" r="10" fill="#e5362b"/><circle cx="88" cy="58" r="10" fill="#2559cf"/><circle cx="79" cy="69" r="10" fill="#e5362b"/>`),
  ship: () => cut('b-ic', `<path d="M56 40H112V66H56Z" fill="#fff4d9"/><path d="M72 14H86V40H72ZM94 20H106V40H94Z" fill="#e5362b"/><path d="M8 64H150L128 100H32Z" fill="#7a35b4"/><path d="M4 102Q18 90 32 102T60 102 88 102 116 102 144 102 158 98V114H4Z" fill="#7fc4f5"/><g fill="#ffc726"><circle cx="46" cy="80" r="6"/><circle cx="74" cy="80" r="6"/><circle cx="102" cy="80" r="6"/></g>`),
  food: () => cut('b-ic', `<path d="M18 96 80 20 142 96Z" fill="#fff4d9"/><path d="M14 92H146V108H14Z" fill="#fff4d9"/><path d="M12 84Q24 74 36 84T60 84 84 84 108 84 132 84 148 82V94H12Z" fill="#17a06a"/><path d="M22 76H138L134 84H26Z" fill="#e5362b"/>`),
  map: () => cut('b-ic', `<path d="M8 18 54 8 106 18 152 8V102L106 112 54 102 8 112Z" fill="#fff4d9"/><path d="M54 8V102M106 18V112" fill="none"/><path d="M62 20Q84 14 96 28 78 36 84 50 104 64 98 84 90 98 74 96 86 84 84 72 66 56 68 42 72 34 62 20Z" fill="#17a06a"/><path d="M22 86 34 74M34 86 22 74" stroke="#e5362b" stroke-width="5"/><path d="M38 72Q54 58 70 52" fill="none" stroke="#e5362b" stroke-width="4" stroke-dasharray="7 7"/>`),
  ball: () => cut('b-ic', `<circle cx="80" cy="60" r="48" fill="#ffc726"/><path d="M80 12Q108 36 80 60 112 60 124 40A48 48 0 0 0 80 12Z" fill="#e5362b"/><path d="M80 60Q90 92 64 105A48 48 0 0 0 118 90Q108 66 80 60Z" fill="#2559cf"/><path d="M80 60Q50 62 33 50A48 48 0 0 0 46 94Q72 86 80 60Z" fill="#17a06a"/>`),
  cube: () => cut('b-ic', `<path d="M46 110 34 62 58 14 102 8 126 46 112 110Z" fill="#ffc726"/><path d="M58 14 80 58 34 62Z" fill="#7a35b4"/><path d="M102 8 80 58 58 14Z" fill="#ff8a1f"/><path d="M80 58 112 110H72Z" fill="#17a06a"/><path d="M80 34 96 74 78 78Z" fill="#fff4d9"/><path d="M42 48 62 44 60 56 46 58Z" fill="#fff4d9"/><path d="M96 40 116 34 114 50 98 52Z" fill="#fff4d9"/><g fill="${K}"><circle cx="55" cy="51" r="4"/><circle cx="104" cy="44" r="5"/></g><path d="M66 92 100 86" stroke-width="6"/>`),
}
const RAYS = Array.from({ length: 8 }, (_, i) => `<path d="M20 5V9" transform="rotate(${i * 45} 20 20)"/>`).join('')
export const sun = (): string => `<svg viewBox="0 0 40 40" aria-hidden="true"><g stroke="#e5362b" stroke-width="3.500" stroke-linecap="round">${RAYS}</g><circle cx="20" cy="20" r="8" fill="#ffc726" stroke="#e5362b" stroke-width="2.500"/></svg>`
/** A toy block. It has a front, a top and a side, and she has only a front. */
export const block = (w: string, c: string): string => `<svg class="b-block" viewBox="-4 -4 208 208" aria-hidden="true"><path d="M0 200 200 200 260 176 60 176Z" fill="#862f28" opacity=".32"/><g stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M0 48H150V198H0Z" fill="${c}"/><path d="M0 48 46 2H196L150 48Z" fill="#fffdf4"/><path d="M150 48 196 2V152L150 198Z" fill="${K}"/></g><text x="75" y="${w.length > 1 ? 158 : 164}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${w.length > 1 ? 104 : 122}" fill="#fffdf4">${w}</text></svg>`
/** The classroom inside the game, with every line running to one point behind the board. */
export const room = (): string => {
  const vx = 720, vy = 330, top = 610
  const rows = [610, 634, 666, 708, 764, 838, 936]
  const at = (k: number, y: number) => vx + ((k * 94 - vx + 250) * (y - vy)) / (top - vy)
  let tiles = ''
  for (let i = 0; i < rows.length - 1; i++) for (let k = -6; k < 16; k++) if ((i + k) % 2 === 0) tiles += `M${at(k, rows[i]).toFixed(0)} ${rows[i]}H${at(k + 1, rows[i]).toFixed(0)}L${at(k + 1, rows[i + 1]).toFixed(0)} ${rows[i + 1]}H${at(k, rows[i + 1]).toFixed(0)}Z`
  // a window on the left wall, in the same perspective, and its light on the floor
  const wy = (x: number, y: number) => (vy + ((y - vy) * (vx - x)) / (vx - 250)).toFixed(0)
  const pane = (x0: number, x1: number, y0: number, y1: number) => `M${x0} ${wy(x0, y0)}L${x1} ${wy(x1, y0)}V${wy(x1, y1)}L${x0} ${wy(x0, y1)}Z`
  return `<svg class="b-room" viewBox="0 0 1440 936" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0H1440V936H0Z" fill="#ffd787"/><path d="M0 0H250V610L0 759Z" fill="#f9b95f"/><path d="M1440 0H1190V610L1440 759Z" fill="#f3a04f"/>
    <path d="M0 759 250 610H1190L1440 759V936H0Z" fill="#c9502f"/><clipPath id="b-floor"><path d="M0 759 250 610H1190L1440 759V936H0Z"/></clipPath><path d="${tiles}" fill="#e97a3f" clip-path="url(#b-floor)"/><path d="M0 759 250 610H1190L1440 759M250 0V610M1190 0V610" fill="none" stroke="#a83f28" stroke-width="5"/>
    <path d="${pane(28, 150, 226, 470)}" fill="#fff6cf"/><path d="${pane(28, 150, 226, 470)}M92 ${wy(92, 226)}V${wy(92, 470)}M28 ${wy(28, 348)}L150 ${wy(150, 348)}" fill="none" stroke="${K}" stroke-width="7"/>
    <path d="M250 690 520 640 800 700 430 776ZM400 792 830 706 1130 770 640 886Z" fill="#ffe9a0" opacity=".5"/></svg>`
}
/** The same cover from Xenia's side: the monitor under its cloth, and the speakers nobody turned on. */
export const covered = (): string => `<svg class="b-mon" viewBox="0 0 330 216" aria-hidden="true"><g stroke="${K}" stroke-width="4" stroke-linejoin="round"><path d="M4 200H326" stroke-width="6"/><path d="M110 176H214V200H110Z" fill="#b9ad93"/><path d="M58 176 70 34Q72 16 92 16H232Q252 16 254 34L266 176Q250 166 236 178T206 178 176 178 146 178 116 178 86 176 58 176Z" fill="#c9925a"/><path d="M92 40Q100 96 84 160M232 40Q226 110 242 162M160 30Q168 90 158 150" fill="none" stroke-opacity=".5"/><path d="M74 30H250" stroke="#ffd65c" stroke-width="7"/>
  <path d="M10 118H46V200H10ZM280 118H316V200H280Z" fill="#e6dcc4"/><g fill="#6d5f52"><circle cx="28" cy="140" r="9"/><circle cx="28" cy="170" r="13"/><circle cx="298" cy="140" r="9"/><circle cx="298" cy="170" r="13"/></g></g></svg>`
/** What she saw when nobody was there: the dust cover of the monitor, from the inside, with the daylight coming through the cloth. */
export const cover = (): string => {
  const w = Array.from({ length: 26 }, (_, i) => `M${8 + i * 12} 6V226`).join(''), h = Array.from({ length: 18 }, (_, i) => `M6 ${12 + i * 12}H314`).join('')
  return `<svg class="b-cover" viewBox="0 0 320 232" aria-hidden="true"><defs><radialGradient id="b-day" cx=".72" cy=".3" r=".8"><stop offset="0" stop-color="#ffdf9a"/><stop offset=".55" stop-color="#b9854f"/><stop offset="1" stop-color="#6d3f3a"/></radialGradient></defs><rect x="4" y="4" width="312" height="224" rx="22" fill="url(#b-day)"/><g stroke="#4a1d3f" stroke-opacity=".34" stroke-width="3">${`<path d="${w}"/><path d="${h}"/>`}</g><path d="M4 170Q90 150 130 228M210 4Q226 90 316 110" fill="none" stroke="#4a1d3f" stroke-opacity=".5" stroke-width="5"/><rect x="4" y="4" width="312" height="224" rx="22" fill="none" stroke="${K}" stroke-width="8"/></svg>`
}
