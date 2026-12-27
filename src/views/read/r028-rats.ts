// The animals and the things in the chambers of SCP-028: drawn in code, the same line everywhere, no ids.
// The mole-rats are the characters: a potato with teeth. `side` walks to the right, `front` leans on the glass.
const LN = 'stroke="#6b2536" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
const NO = `fill="none" ${LN}`

export interface Rat { fat?: number; shut?: boolean; hue?: number; cls?: string }
const SKIN = [['#f4a893', '#fccdb9', '#df8273'], ['#efa08f', '#f8c3b2', '#d5766c'], ['#f8b7a0', '#ffd9c6', '#e6907c']]

/** Inner drawing of a rat seen from the side, 200 x 116, feet at y = 104. */
export const sideIn = ({ fat = 1, shut = false, hue = 0 }: Rat = {}) => {
  const [a, b, c] = SKIN[hue]
  const up = 30 - (fat - 1) * 42
  const dn = 92 + (fat - 1) * 14
  return `<path d="M26 76C14 78 8 88 2 84" ${NO} stroke-width="6"/><path d="M26 76C14 78 8 88 2 84" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
  <g class="t-leg is-b"><path d="M62 82 56 100 72 102 78 84Z" fill="${c}" ${LN}/></g><g class="t-leg"><path d="M136 78 134 99 149 102 150 80Z" fill="${c}" ${LN}/></g>
  <path d="M24 72C18 48 40 ${up} 78 ${up - 3}C106 ${up - 5} 120 36 140 33C160 30 178 42 184 56C188 66 182 77 168 80C152 84 136 86 120 90C96 ${dn + 5} 52 ${dn + 6} 36 ${dn - 4}C28 86 25 79 24 72Z" fill="${a}" ${LN}/>
  <path d="M40 84C62 ${dn + 1} 96 ${dn - 1} 118 85C132 80 150 80 164 76C146 74 128 72 110 78C88 84 60 84 40 84Z" fill="${b}"/>
  <path d="M46 46C44 54 45 62 49 68M60 ${up + 9}C57 ${up + 18} 58 ${up + 26} 62 ${up + 32}M96 ${up + 8}C101 ${up + 16} 101 ${up + 26} 97 ${up + 33}M116 40C122 48 122 60 117 68M126 40C131 47 131 56 128 62" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
  <g class="t-leg is-b"><path d="M46 84 38 101 54 104 64 88Z" fill="${a}" ${LN}/><path d="M40 101 39 105M47 102 47 106" ${NO} stroke-width="2"/></g><g class="t-leg"><path d="M116 84 114 101 130 104 132 82Z" fill="${a}" ${LN}/><path d="M117 101 117 105M124 102 124 106" ${NO} stroke-width="2"/></g>
  <path d="M136 43C131 45 131 53 136 55" ${NO}/>${shut ? `<path d="M152 53C155 56 160 56 163 53" ${NO}/>` : '<circle cx="157" cy="51" r="3.600" fill="#45131f"/><circle cx="158.200" cy="49.800" r="1.200" fill="#fff"/>'}
  <path d="M172 74C182 73 191 79 194 91C187 88 180 85 170 80Z" fill="#fff8df" ${LN} stroke-width="2.400"/><path d="M172 77C178 80 184 83 189 87" fill="none" stroke="#6b2536" stroke-width="1.600"/><path d="M166 80C170 87 176 92 184 95C182 88 176 82 172 79Z" fill="#fff3cd" ${LN} stroke-width="2.400"/>
  <path d="M178 46C188 47 192 56 188 64C182 66 177 62 176 56C175 51 176 48 178 46Z" fill="#e9857f" ${LN} stroke-width="2.600"/><path d="M185 53V56M186 60V61" ${NO}/>
  <path d="M170 60 158 65M170 64 160 71M172 68 164 77" fill="none" stroke="#6b2536" stroke-width="1.500" stroke-linecap="round"/>`
}
export const side = (r: Rat = {}) => `<svg class="t-r ${r.cls ?? ''}" viewBox="-2 4 202 106" aria-hidden="true">${sideIn(r)}</svg>`

/** Facing us, paws on the glass: 130 x 160. */
export const frontIn = ({ hue = 0, shut = false }: Rat = {}) => {
  const [a, b, c] = SKIN[hue]
  return `<path d="M65 12C92 12 102 32 101 52C112 70 118 96 112 122C108 146 90 154 65 154C40 154 22 146 18 122C12 96 18 70 29 52C28 32 38 12 65 12Z" fill="${a}" ${LN}/>
  <path d="M65 92C86 92 96 108 94 126C92 142 80 149 65 149C50 149 38 142 36 126C34 108 44 92 65 92Z" fill="${b}"/><path d="M46 118C58 123 72 123 84 118M48 130C58 134 72 134 82 130M54 20C60 17 70 17 76 20M50 27C60 23 70 23 80 27" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>
  <path d="M29 36C23 34 21 42 27 46M101 36C107 34 109 42 103 46" fill="${c}" ${LN}/>
  ${shut ? `<path d="M38 44C41 47 45 47 48 44M82 44C85 47 89 47 92 44" ${NO}/>` : '<circle cx="43" cy="43" r="4" fill="#45131f"/><circle cx="87" cy="43" r="4" fill="#45131f"/><circle cx="44.500" cy="41.500" r="1.400" fill="#fff"/><circle cx="88.500" cy="41.500" r="1.400" fill="#fff"/>'}
  <path d="M53 70C52 82 54 92 58 96C63 94 65 84 65 72ZM77 70C78 82 76 92 72 96C67 94 65 84 65 72Z" fill="#fff8df" ${LN} stroke-width="2.400"/>
  <path d="M65 46C78 46 86 54 85 63C84 72 76 75 65 74C54 75 46 72 45 63C44 54 52 46 65 46Z" fill="${b}" ${LN}/><path d="M65 50C72 50 77 54 76 59C75 64 70 65 65 65C60 65 55 64 54 59C53 54 58 50 65 50Z" fill="#e9857f" ${LN} stroke-width="2.600"/><path d="M61 56V60M69 56V60" ${NO}/>
  <path d="M42 64 26 60M42 69 27 71M88 64 104 60M88 69 103 71" fill="none" stroke="#6b2536" stroke-width="1.500" stroke-linecap="round"/>
  <g class="t-paw"><path d="M22 92C10 90 8 78 14 72L18 78 20 69 25 77 31 71C35 80 32 90 22 92Z" fill="${b}" ${LN}/><path d="M108 92C120 90 122 78 116 72L112 78 110 69 105 77 99 71C95 80 98 90 108 92Z" fill="${b}" ${LN}/></g>
  <path d="M36 152C28 152 26 158 32 159H52C56 154 48 150 36 152ZM94 152C102 152 104 158 98 159H78C74 154 82 150 94 152Z" fill="${c}" ${LN}/>`
}
export const front = (r: Rat = {}) => `<svg class="t-r is-front ${r.cls ?? ''}" viewBox="4 8 122 154" aria-hidden="true">${frontIn(r)}</svg>`

/** One who has just dug through: a ragged hole, earth on the head, and the heap it pushed out in front. */
export const fresh = (hue = 0) => `<svg viewBox="0 0 150 124" aria-hidden="true"><path d="M16 96 9 74 17 62 13 44 27 34 31 18 48 17 60 5 76 11 93 4 103 17 121 20 123 36 137 46 132 62 142 76 134 96Z" fill="#8a3638" stroke="#6b2536" stroke-width="3" stroke-linejoin="round"/><path d="M24 98 19 76 27 63 24 47 36 40 41 25 55 25 64 14 77 19 91 13 98 25 112 29 113 42 126 50 122 64 131 77 126 98Z" fill="#2b0d17"/>
  <svg width="150" height="104" viewBox="0 0 150 104"><g class="t-up"><g transform="translate(26 13) scale(.75)">${frontIn({ hue })}</g><path d="M58 24 63 13 73 17 80 10 88 16 91 25C80 20 68 20 58 24Z" fill="#c9613f" ${LN} stroke-width="2.400"/></g></svg>
  <path d="M4 112 14 98 27 101 36 89 49 96 62 86 76 95 90 85 101 95 116 89 124 101 138 98 147 113C110 124 40 124 4 112Z" fill="#c9613f" ${LN}/><path d="M30 108 37 104M64 102 72 105M98 104 106 101M82 112 89 111" stroke="#f0b48c" stroke-width="3" stroke-linecap="round"/>
  <g class="t-clod" fill="#d9794f" ${LN} stroke-width="2.400"><path d="M8 88 15 84 18 91 11 95ZM134 82 142 84 140 92 132 90ZM2 104 8 101 10 108 4 110ZM22 78 27 76 29 82 23 83Z"/></g></svg>`

/** A rat inside another drawing. */
const at = (x: number, y: number, s: number, inner: string, o: { flip?: boolean; r?: number; cls?: string } = {}) => `<g transform="translate(${x} ${y}) rotate(${o.r ?? 0}) scale(${o.flip ? -s : s} ${s})"><g class="${o.cls ?? ''}">${inner}</g></g>`
const art = (cls: string, w: number, h: number, inner: string, fit = 'xMidYMid meet') => `<svg class="t-art a-${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${fit}" aria-hidden="true">${inner}</svg>`

/** A fat old phone book, and the fat one asleep on top. */
export const book = () => {
  const rows = Array.from({ length: 9 }, (_, i) => `<path d="M72 ${146 + i * 8}C160 ${143 + i * 8} 250 ${149 + i * 8} 366 ${145 + i * 8}" fill="none" stroke="#c79a72" stroke-width="2"/>`).join('')
  const strip = (x: number, y: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 58 3 54 9 59 14 55 20 2 17 5 11Z" fill="#fff2d9" ${LN} stroke-width="2.400"/><path d="M8 6H22M28 7H34M9 12H26M32 13H40" stroke="#b98568" stroke-width="2"/></g>`
  return art('book', 420, 256, `<path d="M14 232C100 240 320 240 408 230" ${NO} stroke-width="4"/><path d="M58 138 370 134C382 134 388 142 388 150V214C388 224 382 230 370 230H58C36 230 26 210 26 184C26 158 36 138 58 138Z" fill="#f6c545" ${LN}/><path d="M66 146 376 142V220L66 222C54 212 50 200 50 184C50 168 55 154 66 146Z" fill="#fff2d9" ${LN}/>${rows}
  <path d="M26 184C26 158 36 138 58 138L66 146C55 154 50 168 50 184C50 200 54 212 66 222L58 230C36 230 26 210 26 184Z" fill="#e0a92c" ${LN}/>
  ${strip(300, 226, 9)}${strip(18, 214, -24)}${strip(352, 120, 34)}<g class="t-doze">${at(92, -8, 1.38, sideIn({ fat: 1.34, shut: true }))}</g>${at(312, 60, 0.7, sideIn({ hue: 2 }), { flip: true })}`)
}
/** The keys hang from a root, and somebody small has nearly got them. */
export const keys = () => art('keys', 220, 330, `<path d="M96 -40C100 -10 122 10 112 40C108 54 116 62 112 74M112 40C126 50 140 48 148 62M106 14C90 22 84 34 70 36" fill="none" stroke="#6b2536" stroke-width="11" stroke-linecap="round"/><path d="M96 -40C100 -10 122 10 112 40C108 54 116 62 112 74M112 40C126 50 140 48 148 62M106 14C90 22 84 34 70 36" fill="none" stroke="#c98a63" stroke-width="5" stroke-linecap="round"/>
  <g class="t-swing"><circle cx="112" cy="94" r="22" fill="none" stroke="#6b2536" stroke-width="10"/><circle cx="112" cy="94" r="22" fill="none" stroke="#dfe7e4" stroke-width="4"/>
  <g transform="translate(104 114) rotate(12)"><path d="M-14 0H14V26H7V74L0 82-7 74V66L-1 60-7 54V46L-1 40-7 34V26H-14Z" fill="#dfe7e4" ${LN}/><circle cx="0" cy="11" r="5" fill="#4a1c2c"/></g>
  <g transform="translate(124 112) rotate(-20)"><path d="M0-3C15-3 17 23 6 28V70L0 77-5 70V28C-17 23-15-3 0-3Z" fill="#f6c545" ${LN}/><circle cx="0" cy="10" r="5" fill="#4a1c2c"/></g></g>${at(50, 190, 0.86, frontIn({ hue: 2 }))}`)
/** One plain engine, cleaned and silver. Nobody lives in this one. */
export const engine = () => art('engine', 260, 220, `<path d="M34 188H226" ${NO} stroke-width="5"/><path d="M50 186 58 112H202L210 186Z" fill="#6fae9f" ${LN}/><path d="M72 112 52 48 100 34 120 112ZM188 112 208 48 160 34 140 112Z" fill="#8fc7b8" ${LN}/><path d="M57 62 104 48M62 77 108 63M66 92 112 78M203 62 156 48M198 77 152 63M194 92 148 78" ${NO}/><path d="M47 49 98 34 95 21 44 36ZM213 49 162 34 165 21 216 36Z" fill="#dfe7e4" ${LN}/><path d="M112 40H148V84H112Z" fill="#f6c545" ${LN}/><path d="M118 40V24H142V40" fill="#dfe7e4" ${LN}/><circle cx="130" cy="148" r="30" fill="#dfe7e4" ${LN}/><circle cx="130" cy="148" r="9" fill="#4a1c2c"/><path d="M130 118V138M130 158V178M100 148H120M140 148H160" ${NO}/><circle cx="188" cy="164" r="13" fill="#dfe7e4" ${LN}/><circle cx="188" cy="164" r="3" fill="#4a1c2c"/><path d="M134 118 194 152M130 178 186 177" ${NO}/>`)
/** A family tree made of roots, with whoever agreed to pose. */
export const family = () => {
  const R = 'M260 -30C262 10 250 26 260 60M260 40C200 40 120 44 98 80M260 40C330 40 400 44 424 80M260 66C262 100 180 128 176 168M260 90C264 128 340 130 346 168'
  const frame = (x: number, y: number, s: number, on: string) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="54" ry="64" fill="#f6c545" ${LN}/><ellipse rx="43" ry="53" fill="#8fc7b8" ${LN}/><g transform="translate(-39 -34) scale(.6)">${on}</g><path d="M-54 0A54 64 0 0 0 54 0L43 0A43 53 0 0 1 -43 0Z" fill="#f6c545" ${LN}/></g>`
  const hat = '<path d="M40 22 44 -22H86L90 22ZM22 20C40 30 90 30 108 20L106 28C90 37 40 37 24 28Z" fill="#4a1c2c" stroke="#4a1c2c" stroke-width="3" stroke-linejoin="round"/><path d="M41 12H89" stroke="#e0733f" stroke-width="7"/>'
  const bow = `<path d="M65 10 40-6 38 22ZM65 10 90-6 92 22Z" fill="#e0733f" ${LN}/><circle cx="65" cy="9" r="7" fill="#f6c545" ${LN}/>`
  const tash = '<path d="M65 73C56 66 44 72 36 82C48 86 60 84 65 77C70 84 82 86 94 82C86 72 74 66 65 73Z" fill="#4a1c2c"/>'
  const lens = `<circle cx="87" cy="43" r="13" fill="rgb(255 255 255 / .35)" ${LN}/><path d="M97 52C106 70 104 90 98 104" ${NO}/>`
  const cap = `<path d="M26 34C24 0 106 0 104 34C92 24 80 34 65 26C50 34 38 24 26 34Z" fill="#fff2d9" ${LN}/>`
  return art('family', 520, 250, `<path d="${R}" fill="none" stroke="#6b2536" stroke-width="15" stroke-linecap="round"/><path d="${R}" fill="none" stroke="#c98a63" stroke-width="8" stroke-linecap="round"/>${frame(260, 82, 1, frontIn() + hat)}${frame(76, 118, 0.84, frontIn({ hue: 1 }) + tash)}${frame(444, 118, 0.84, frontIn({ hue: 2 }) + cap)}${frame(168, 192, 0.8, frontIn({ hue: 2 }) + bow)}${frame(352, 192, 0.8, frontIn({ hue: 1 }) + lens)}`)
}
/** Ice on top, caves under it, and the one the report blacked out. */
export const ice = () => {
  const cave = (d: string) => `<path d="${d}" fill="#23486a" stroke="#133049" stroke-width="3" stroke-linejoin="round"/>`
  return art('ice', 1000, 360, `<path d="M0 104C80 92 120 70 200 74C280 78 300 50 390 52C470 54 500 84 580 78C660 72 720 48 800 60C880 70 940 94 1000 92V360H0Z" fill="#7db9cf"/><path d="M0 104C80 92 120 70 200 74C280 78 300 50 390 52C470 54 500 84 580 78C660 72 720 48 800 60C880 70 940 94 1000 92V152C900 170 830 138 740 150C640 164 560 176 470 150C380 126 280 172 190 160C110 150 60 170 0 160Z" fill="#eefaff"/><path d="M0 104C80 92 120 70 200 74C280 78 300 50 390 52C470 54 500 84 580 78C660 72 720 48 800 60C880 70 940 94 1000 92" fill="none" stroke="#2f6d8c" stroke-width="4"/>
  <path d="M60 128 130 122M270 104 360 96M620 112 700 104M850 116 930 122M420 200 520 208M40 214 120 206M860 196 960 204M300 330 420 336M640 334 720 330" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/>
  ${cave('M250 246C260 206 330 190 390 206C430 196 470 222 462 256C456 292 392 300 350 288C300 300 244 288 250 246Z')}${cave('M70 268C84 234 170 232 196 262C210 292 160 322 118 314C80 312 60 292 70 268Z')}${cave('M770 246C790 206 880 210 912 240C936 268 900 306 846 302C800 306 760 286 770 246Z')}
  <path d="M196 268C220 262 236 262 256 262M462 256C500 250 520 262 546 264M734 266C750 262 760 258 774 256M390 52C400 100 380 150 392 206" fill="none" stroke="#133049" stroke-width="18" stroke-linecap="round"/>
  <path d="M280 206 288 232 298 202ZM330 197 340 226 350 198ZM830 212 840 244 852 214ZM120 238 128 262 138 238Z" fill="#eefaff"/><path d="M300 292 308 262 318 291ZM420 290 428 268 436 284ZM880 300 888 276 896 294Z" fill="#7db9cf"/>
  <rect x="540" y="196" width="200" height="118" fill="#1a1016"/>${at(500, 0, 0.8, sideIn({ hue: 1 }), { cls: 't-shiver' })}<g transform="translate(500 0) scale(.8)"><path d="M124 34C134 50 134 66 124 84L138 86C146 68 146 50 138 33Z" fill="#e0733f" ${LN}/><path d="M126 80 118 110 134 112 138 84Z" fill="#e0733f" ${LN}/></g>${at(384, 232, 0.52, sideIn({ hue: 2 }), { flip: true })}`, 'xMidYMid slice')
}
/** Twelve niches. What stands in them is under a cloth; one of the cloths has a tail. */
export const niches = () => {
  const C = ['#e8dcc8', '#b9d8cd', '#f1c9b8', '#e6cf96']
  const S = ['M18 92C22 66 28 40 50 30C72 40 78 66 82 92L72 87 62 93 50 87 38 93 28 87Z', 'M16 92C20 74 20 58 26 52L74 50C80 58 80 74 84 92L72 88 60 93 48 88 36 93 26 88Z', 'M26 92C28 62 38 22 50 14C62 22 72 62 74 92L66 88 58 93 50 88 42 93 34 88Z', 'M12 92C16 78 26 70 36 68C40 44 60 44 64 68C76 70 84 78 88 92L76 88 64 93 50 88 38 93 24 88Z']
  const F = ['M50 32C46 52 40 70 38 88M52 34C58 52 62 72 63 88', 'M32 54C32 66 28 78 27 86M70 54C70 66 72 78 73 86', 'M50 16C48 44 44 66 42 88M52 20C56 44 58 66 59 88', 'M40 56C36 70 28 80 25 87M62 58C64 70 72 80 76 87']
  const pick = [0, 1, 2, 3, 2, 0, 3, 1, 1, 3, 0, 2]
  return `<div class="t-nic" aria-hidden="true">${pick.map((k, i) => `<svg viewBox="0 0 100 104"><path d="M6 98V50C6 20 26 6 50 6C74 6 94 20 94 50V98Z" fill="#331019" stroke="#8d3f3a" stroke-width="4"/><path d="M6 94H94" stroke="#c98a63" stroke-width="6"/>${i === 6 ? `<g transform="translate(-2 40) scale(.5)">${sideIn()}</g><path d="M22 92C22 62 34 44 52 46C66 48 68 66 66 92L56 88 46 93 34 88Z" fill="${C[1]}" ${LN}/><path d="M44 54C38 68 36 78 36 86" ${NO} stroke-width="2"/>` : `<path d="${S[k]}" fill="${C[(i * 3 + (i >> 2)) % 4]}" ${LN}/><path d="${F[k]}" ${NO} stroke-width="2"/>`}</svg>`).join('')}</div>`
}
/** The colony at home: a heap of sleepers, the fat one pushing, one walking backwards, the little one on top. */
const pile = () => `${at(330, 196, 1.06, sideIn({ shut: true, hue: 1 }), { cls: 't-doze' })}${at(640, 192, 1.1, sideIn({ shut: true, fat: 1.1 }), { flip: true, cls: 't-doze is-2' })}${at(396, 132, 1, sideIn({ shut: true, hue: 2 }), { r: -5, cls: 't-doze is-3' })}${at(560, 134, 0.94, sideIn({ shut: true, hue: 1 }), { flip: true, r: 6, cls: 't-doze' })}${at(286, 200, 1, sideIn({ shut: true, hue: 2 }), { cls: 't-doze is-2' })}${at(566, 202, 1, sideIn({ shut: true }), { flip: true, cls: 't-doze is-3' })}${at(424, 86, 0.64, sideIn({ hue: 2 }), { r: 2, cls: 't-top' })}`
export const heap = () => art('heap', 940, 330, `<path d="M0 312C200 322 700 324 940 310" ${NO} stroke-width="5"/>${pile()}${at(24, 146, 1.54, sideIn({ fat: 1.36 }), { cls: 't-push' })}${at(724, 210, 0.98, sideIn({ hue: 1 }), { cls: 't-back' })}`)
  + art('heap2', 520, 470, `<g transform="translate(-206 -84)">${pile()}</g><path d="M0 228C160 238 380 238 520 226M0 446C160 454 380 454 520 444" ${NO} stroke-width="4"/>${at(6, 292, 1.44, sideIn({ fat: 1.36 }), { cls: 't-push' })}${at(318, 350, 0.92, sideIn({ hue: 1 }), { cls: 't-back' })}`)
/** The idea that fell from the sky: a blue crack through the earth and a drawing on graph paper. */
export const bolt = () => art('bolt', 260, 300, `<path d="M150 -90 86 44 130 48 92 148 190 22 144 18 186 -90Z" fill="#8fe3ff" stroke="#133049" stroke-width="4" stroke-linejoin="round"/><g transform="rotate(-5 130 220)"><path d="M34 150H222V286H34Z" fill="#2c6d9e" ${LN}/><path d="M34 172H222M34 194H222M34 216H222M34 238H222M34 260H222M58 150V286M82 150V286M106 150V286M130 150V286M154 150V286M178 150V286M202 150V286" stroke="#5a97c4" stroke-width="1.500"/><circle cx="128" cy="218" r="42" fill="none" stroke="#fff" stroke-width="4"/><circle cx="128" cy="218" r="18" fill="none" stroke="#fff" stroke-width="4"/><path d="M128 176V160M128 260V276M86 218H54M170 218H204M99 188 86 175M157 188 170 175" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`)
/** One of them holds its breath, and the bubbles go round. */
export const breath = () => art('breath', 260, 230, `<g class="t-orb">${Array.from({ length: 9 }, (_, i) => { const a = (i / 9) * 6.283; return `<circle cx="${(130 + 104 * Math.cos(a)).toFixed(1)}" cy="${(112 + 92 * Math.sin(a)).toFixed(1)}" r="${5 + i}" fill="rgb(185 216 205 / .5)" stroke="#8fc7b8" stroke-width="3"/>` }).join('')}</g>${at(65, 34, 1, frontIn({ shut: true, hue: 1 }))}<path d="M88 100C74 104 74 116 84 118M172 100C186 104 186 116 176 118" ${NO}/>`)
/** The real room around the spot: concrete, one door, two guards outside, and nothing at all in the middle. */
export const cell = () => {
  const man = (x: number) => `<g transform="translate(${x} 0)"><path d="M-17 116C-17 98 17 98 17 116L20 178H-20Z" fill="#2f4a48" ${LN}/><path d="M-12 178V232H-1L0 184 1 232H12V178Z" fill="#23383a" ${LN}/><circle cy="82" r="13" fill="#d9a88c" ${LN}/><path d="M-15 80C-15 60 15 60 15 80Z" fill="#23383a" ${LN}/><path d="M-22 150 24 126" stroke="#17181a" stroke-width="8" stroke-linecap="round"/></g>`
  return art('cell', 560, 270, `<path d="M12 232H548" ${NO} stroke-width="4"/><path d="M130 64H430V232H130Z" fill="#a9b0a8" ${LN}/><path d="M112 40H448V64H112Z" fill="#c9cec6" ${LN}/><path d="M130 118H234M326 118H430M130 172H234M326 172H430M180 64V118M382 64V118M160 118V172M404 118V172M190 172V232M372 172V232" stroke="#7d867e" stroke-width="2.500"/><path d="M242 104H318V232H242Z" fill="#5f8a80" ${LN}/><path d="M242 104H318V232H242Z" fill="none"/><path d="M254 118H306V150H254Z" fill="#8fb5aa" ${LN}/><circle cx="306" cy="176" r="5" fill="#f6c545" ${LN}/>${man(80)}${man(484)}`)
}
/** The other side of the glass. Wide on purpose: a phone sees the middle, with the door, the chair and the tank. */
export const roomArt = (tank: string) => art('room', 1500, 620, `<rect width="1500" height="620" fill="#9fa8a3"/><path d="M0 470H1500V620H0Z" fill="#7b8582"/><path d="M0 156H1500M0 312H1500M200 0V156M620 0V156M1080 0V156M1400 0V156M60 156V312M900 156V312M1260 156V312M200 312V470M1120 312V470" stroke="#8a948f" stroke-width="4"/>
  <path d="M0 470H1500" stroke="#39403f" stroke-width="4"/>
  <ellipse cx="872" cy="548" rx="300" ry="46" fill="#ffcf94" opacity=".5"/><ellipse cx="882" cy="270" rx="340" ry="250" fill="#ffcf94" opacity=".2"/><ellipse cx="882" cy="270" rx="240" ry="250" fill="#ffcf94" opacity=".2"/>
  <g stroke="#2c3334" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M452 150H606V470H452Z" fill="#5d6d6b"/><path d="M466 164H592V470H466Z" fill="#6f817e"/><path d="M496 200H562V232H496Z" fill="#dfe7e4"/><path d="M518 200V232M540 200V232"/><path d="M478 392H508V424H478Z" fill="#5d6d6b"/><circle cx="493" cy="408" r="4" fill="#2c3334"/>
  <path d="M60 430H392V466H60ZM74 466V512M378 466V512M60 372V512M392 412V512" fill="#e9e6da"/><path d="M60 430C120 408 180 412 392 416V446H60Z" fill="#8fa9b5"/><path d="M70 404H150C162 404 162 430 150 430H70Z" fill="#fff"/>
  <path d="M1160 250H1420V266H1160Z" fill="#e9e6da"/><path d="M1190 250V190H1212V250M1212 250V178H1238V250M1238 250V198H1256V250" fill="#e0733f"/><path d="M1300 250V212H1346V250Z" fill="#fff"/><path d="M1346 222C1362 222 1362 240 1346 240" fill="none"/>
  <path d="M752 480H1012V498H752ZM772 498V572M992 498V572" fill="#c9cec6"/></g>
  <g transform="translate(766 62)">${tank}</g>
  <g stroke="#2c3334" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M612 470H716M622 470V592M706 470V592M622 530H706" fill="none"/><path d="M618 456C612 420 616 352 634 326C650 306 690 306 702 328C716 356 716 420 712 462Z" fill="#4f6f86"/><path d="M618 452C612 486 640 492 706 488C716 510 716 548 716 588H746C750 540 750 478 736 462C726 452 700 450 690 450Z" fill="#3b4447"/><path d="M714 588H760C764 600 760 604 752 604H714Z" fill="#23282a"/><path d="M646 306C632 268 636 214 680 212C706 212 712 230 710 246L723 265 711 269C712 284 706 295 690 296L689 316H648Z" fill="#d9a88c"/><path d="M642 290C620 240 632 196 682 198C706 200 718 214 713 230C698 224 684 230 680 242L676 256C669 250 660 257 664 267L658 288Z" fill="#7b7d78"/><path d="M698 247V250M699 283 708 281"/><path d="M658 340C690 336 716 350 740 344L770 332" fill="none" stroke-width="32"/><path d="M658 340C690 336 716 350 736 345" fill="none" stroke="#4f6f86" stroke-width="25"/><path d="M744 342 770 331" fill="none" stroke="#d9a88c" stroke-width="15"/></g>`, 'xMidYMid slice')
