// SCP-1032: the cell. A silver alarm clock, a desk lamp, a cup, a loupe, and the woman who has stood beside it for years.
// Everything is lit by one lamp from the left; .is-dark on the page turns it all to the light of the corridor.
const many = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join('')

/** The case, around a dial 210 units in radius with its middle at 0,0. */
export const CASE = `<svg class="pc-case" viewBox="-260 -350 520 640" aria-hidden="true">
  <defs><linearGradient id="pc-sv" x1="0" y1="0" x2="1" y2="0.5"><stop offset="0" stop-color="#fff3dc"/><stop offset="0.2" stop-color="#e3e6e6"/><stop offset="0.52" stop-color="#9aa7b0"/><stop offset="0.8" stop-color="#59656f"/><stop offset="1" stop-color="#2f3841"/></linearGradient>
  <linearGradient id="pc-in" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#eef2f3"/><stop offset="0.5" stop-color="#8794a0"/><stop offset="1" stop-color="#39434d"/></linearGradient></defs>
  <ellipse cx="22" cy="274" rx="214" ry="15" fill="#1d0510" opacity="0.62"/>
  <path d="M-158 178L-190 268Q-192 278 -182 278H-166Q-160 278 -157 270L-116 202zM158 178L190 268Q192 278 182 278H166Q160 278 157 270L116 202z" fill="url(#pc-sv)"/>
  <path d="M-62 -272C-58 -338 58 -338 62 -272" fill="none" stroke="#59656f" stroke-width="13"/><path d="M-62 -274C-58 -340 58 -340 62 -274" fill="none" stroke="#dfe4e5" stroke-width="5"/>
  <path d="M-10 -246V-300H10V-246zM-19 -316h38v22h-38z" fill="#6b7883"/><path d="M-19 -316h38v6h-38z" fill="#dfe4e5"/>
  <g><path d="M-112 -226L-104 -250" stroke="#59656f" stroke-width="12"/><path d="M-196 -214C-214 -282 -128 -338 -60 -286Q-52 -279 -60 -273L-182 -205Q-193 -200 -196 -214z" fill="url(#pc-sv)"/><path d="M-182 -232C-184 -270 -140 -302 -98 -294" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" opacity="0.85"/></g>
  <g><path d="M112 -226L104 -250" stroke="#39434d" stroke-width="12"/><path d="M196 -214C214 -282 128 -338 60 -286Q52 -279 60 -273L182 -205Q193 -200 196 -214z" fill="url(#pc-sv)"/><path d="M92 -288C118 -298 146 -290 162 -272" fill="none" stroke="#f4f6f6" stroke-width="6" stroke-linecap="round" opacity="0.7"/></g>
  <circle r="246" fill="url(#pc-sv)"/><circle r="236" fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"/><circle r="222" fill="url(#pc-in)"/><circle r="212" fill="#cfd6d9"/>
  <path d="M-232 -46A236 236 0 0 1 -92 -216" fill="none" stroke="#fffdf5" stroke-width="8" stroke-linecap="round" opacity="0.8"/>
</svg>`
/** The glass in front of the dial. */
export const PANE = `<svg class="pc-pane" viewBox="-212 -212 424 424" aria-hidden="true"><path d="M-168 -96A194 194 0 0 1 -58 -186L-34 -168A168 168 0 0 0 -142 -78z" fill="#fff" opacity="0.3"/><path d="M172 74A188 188 0 0 1 118 146L110 138A176 176 0 0 0 160 70z" fill="#fff" opacity="0.2"/><circle r="209" fill="none" stroke="#27313b" stroke-opacity="0.55" stroke-width="7"/></svg>`

export const LAMP = `<svg viewBox="0 0 330 470" aria-hidden="true">
  <defs><linearGradient id="pc-en" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f9a80"/><stop offset="0.5" stop-color="#1f6552"/><stop offset="1" stop-color="#0e3a30"/></linearGradient></defs>
  <ellipse cx="124" cy="446" rx="104" ry="15" fill="#1d0510" opacity="0.6"/>
  <path d="M122 424C122 330 34 300 48 196C56 138 104 110 150 116" fill="none" stroke="#8a6426" stroke-width="13"/><path d="M118 424C118 332 30 300 44 196C52 138 102 106 150 112" fill="none" stroke="#e9c473" stroke-width="5"/>
  <path d="M34 432Q34 410 70 408H172Q208 410 208 432V442H34z" fill="url(#pc-en)"/><path d="M44 424Q48 415 72 414H168" fill="none" stroke="#7fd0b6" stroke-width="4" stroke-linecap="round" opacity="0.7"/>
  <g transform="rotate(-24 178 134)">
    <g class="pc-bulb"><path class="pc-lit" d="M150 156H206V170Q222 184 222 204A44 44 0 0 1 134 204Q134 184 150 170z" fill="#fff6d2"/><path class="pc-dim" d="M150 156H206V170Q222 184 222 204A44 44 0 0 1 134 204Q134 184 150 170z" fill="#a9b0b4"/><path class="pc-fil" d="M164 160V186L170 200L178 186L186 200L192 186V160" fill="none" stroke="#5d4a3a" stroke-width="3"/></g>
    <path d="M152 152h52v10h-52z" fill="#b88b3c"/>
    <path d="M150 74Q150 58 166 58H190Q206 58 206 74V84C262 96 294 130 302 172Q304 180 296 180H60Q52 180 54 172C62 130 94 96 150 84z" fill="url(#pc-en)"/><path d="M78 158C88 128 116 104 154 96" fill="none" stroke="#9be0c8" stroke-width="6" stroke-linecap="round" opacity="0.7"/><path class="pc-rim" d="M56 174H300L298 182H58z" fill="#fff0bf"/>
  </g>
</svg>`
export const CUP = `<svg viewBox="0 -70 130 160" aria-hidden="true"><g class="pc-steam" fill="none" stroke="#fff4e0" stroke-width="6" stroke-linecap="round"><path d="M44 2C32 -14 56 -26 44 -46"/><path d="M66 0C54 -18 78 -32 66 -58"/></g>
  <ellipse cx="60" cy="80" rx="58" ry="9" fill="#1d0510" opacity="0.55"/><ellipse cx="56" cy="74" rx="52" ry="9" fill="#d9cfbd"/><ellipse cx="56" cy="71" rx="52" ry="9" fill="#f5eee0"/>
  <path d="M94 24C124 18 124 56 88 54" fill="none" stroke="#d9cfbd" stroke-width="9"/><path d="M14 12H98C98 46 86 72 56 72S14 46 14 12z" fill="#f5eee0"/><path d="M74 72C92 62 98 40 98 12H82C82 40 80 60 60 72z" fill="#cdc2ae"/><path d="M15 26H97" stroke="#8f2438" stroke-width="4"/>
  <ellipse cx="56" cy="12" rx="42" ry="9" fill="#fffaf0"/><ellipse class="pc-cof" cx="56" cy="13" rx="36" ry="6.500" fill="#4a2413"/></svg>`

/** The handle of the loupe, pointing down from the middle of the lens; it turns around 0,0. */
export const GRIP = `<svg viewBox="-24 0 48 150" aria-hidden="true"><path d="M-9 0H9V22H-9z" fill="#b88b3c"/><path d="M-9 0H-3V22H-9z" fill="#f0cf86"/><path d="M-12 20H12L16 132Q16 146 0 146T-16 132z" fill="#241512"/><path d="M-9 26L-11 128" stroke="#8a5a44" stroke-width="4" stroke-linecap="round" opacity="0.8"/><path d="M-13 50H13M-14 58H14" stroke="#b88b3c" stroke-width="3"/></svg>`

/** The guard: about fifty, no weapon, reading glasses low on the nose. She stands behind her notebook. */
export const GUARD = `<svg viewBox="0 0 420 460" aria-hidden="true">
  <defs><linearGradient id="pc-cl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4d6f94"/><stop offset="0.4" stop-color="#2d4768"/><stop offset="1" stop-color="#16263c"/></linearGradient>
  <linearGradient id="pc-sk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e0a274"/><stop offset="0.55" stop-color="#bd7c52"/><stop offset="1" stop-color="#7c4b33"/></linearGradient></defs>
  <g class="pc-breath">
    <path d="M42 460C40 372 58 318 112 298L172 272H248L308 298C362 318 380 372 378 460z" fill="url(#pc-cl)"/>
    <path d="M112 300L158 280L150 300L92 326z" fill="#1c2f48"/><path d="M308 300L262 280L270 300L328 326z" fill="#101d30"/><path d="M100 318L142 298M320 318L278 298" stroke="#d8b25a" stroke-width="4"/>
    <path d="M176 232H244V278Q210 306 176 278z" fill="#a4683f"/><path d="M176 236Q210 266 244 236V250Q210 280 176 254z" fill="#6d4029" opacity="0.7"/>
    <path d="M170 268L210 312L176 342L148 284z" fill="#e6ecf0"/><path d="M250 268L210 312L244 342L272 284z" fill="#a9b7c4"/><path d="M210 312L198 330L204 460H218L224 330z" fill="#141c28"/>
    <path d="M106 372H172V384H106z" fill="#5f82a8"/><path d="M106 380H172V436Q139 450 106 436z" fill="#38567a" stroke="#1c2f48" stroke-width="2.5"/>
    <g class="pc-pk"><path d="M126 382V356C112 344 118 318 139 318S166 344 152 356V382z" fill="#c4cbce"/><path d="M130 332Q132 325 139 324" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M126 360H152V382H126z" fill="#a9823a"/></g><path class="pc-flap" d="M106 380H172V436Q139 450 106 436z" fill="#38567a"/><path d="M106 380H172V393H106z" fill="#486a90"/>
    <path d="M262 372h54v20h-54z" fill="#dfe5e8"/><path d="M268 379h30M268 385h20" stroke="#4a5a6c" stroke-width="3"/>
  </g>
  <g class="pc-head">
    <circle cx="214" cy="52" r="33" fill="#8f8a88"/><path d="M190 44Q206 26 232 32M192 58Q212 44 240 52" stroke="#c9c4bf" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M142 158C130 96 164 66 210 66S292 96 278 160L270 188H150z" fill="#77716f"/>
    <path d="M276 150Q294 146 290 170Q286 190 270 186z" fill="#8d5a3d"/>
    <path d="M150 138C150 92 270 92 270 138C272 184 254 238 210 242C168 238 148 184 150 138z" fill="url(#pc-sk)"/>
    <path d="M146 152C140 102 172 76 214 78C256 80 282 104 276 152C270 128 256 114 232 110C204 124 166 118 146 152z" fill="#a39d99"/><path d="M154 126C166 100 190 92 214 92M166 116Q190 104 222 104" stroke="#d9d4ce" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path class="pc-brow" d="M168 144Q180 137 194 143M222 143Q236 137 248 145" stroke="#6b625e" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M170 160Q182 151 195 161Q182 169 170 160zM222 161Q235 151 247 160Q235 169 222 161z" fill="#fff6e8"/>
    <g class="pc-eyes"><circle cx="183" cy="160" r="5" fill="#2a1a12"/><circle cx="235" cy="160" r="5" fill="#2a1a12"/></g>
    <g class="pc-lids"><path d="M168 161Q182 148 197 162L196 169Q182 172 169 166zM220 162Q235 148 249 161L248 166Q235 172 221 169z" fill="#b87850"/></g>
    <path d="M168 160Q182 149 196 160M221 160Q235 149 249 160" stroke="#4a2c1c" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M206 158Q202 180 199 190Q206 197 215 193" fill="none" stroke="#7c4a30" stroke-width="3.500" stroke-linecap="round"/>
    <path d="M160 180h38v8q0 13 -18 13t-20 -13zM214 180h40v8q-2 13 -21 13t-19 -13z" fill="#fff" fill-opacity="0.16" stroke="#d8b25a" stroke-width="3"/><path d="M198 183Q206 178 214 183M254 183L278 166" stroke="#d8b25a" stroke-width="3" fill="none"/>
    <path class="pc-mouth" d="M188 215Q206 221 229 213" fill="none" stroke="#6d2f24" stroke-width="4.500" stroke-linecap="round"/><path d="M178 202Q174 210 178 219M240 200Q246 210 241 218" stroke="#8d5637" stroke-width="2.500" fill="none" stroke-linecap="round"/>
  </g>
</svg>`

/** Her hand with the pencil; the tip is at 8,8. .is-wax: only the red one is left. */
export const HAND = `<svg viewBox="0 0 170 150" aria-hidden="true">
  <path d="M118 96L176 124V170H96z" fill="#2d4768"/><path d="M106 84L134 104L112 140L84 116z" fill="#e6ecf0"/>
  <path d="M60 62C70 46 96 48 110 62C128 80 128 104 112 116C94 126 70 118 60 100z" fill="#b87850"/>
  <g class="pc-pcl"><path d="M8 8L18 30L104 112L116 100L30 18z" fill="#e0a92e"/><path d="M18 30L104 112L108 108L22 26z" fill="#a87716"/><path d="M8 8L18 30L30 18z" fill="#f0d9ae"/><path class="pc-lead" d="M8 8L12 17L17 12z" fill="#2b2b30"/></g>
  <g class="pc-wx"><path d="M10 10L22 32L104 112L116 100L32 22z" fill="#f2ead8"/><path d="M34 44L104 112L108 108L38 40z" fill="#cdbf9f"/><path d="M8 8Q6 20 16 28L34 44L46 32L28 14Q18 6 8 8z" fill="#c8261b"/></g>
  <path d="M46 56C40 48 48 40 56 45L88 66C96 72 90 84 80 80L52 66z" fill="#cf9063"/><path d="M52 74C46 66 54 58 62 62L90 82C96 88 90 98 82 94L58 84z" fill="#c08259"/><path d="M62 92C56 84 64 77 71 81L92 96C97 102 91 110 84 107L66 100z" fill="#ad7049"/>
  <path d="M74 40C72 30 84 28 88 36L104 70C106 82 92 84 88 76z" fill="#cf9063"/><path d="M76 36Q80 32 85 37" stroke="#f3cfae" stroke-width="4" fill="none" stroke-linecap="round"/>
</svg>`
export const SW = `<svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="24" r="15" fill="#0e3a30"/><circle cx="22" cy="21" r="13" fill="#b88b3c"/><circle cx="22" cy="19" r="11" fill="#f0cf86"/><path d="M15 15Q19 10 26 12" stroke="#fff6d8" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`
/** The back wall: concrete blocks, and a camera that never stops looking. */
export const WALL = `<svg class="pc-blocks" viewBox="0 0 1440 700" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${many(9, (r) => many(10, (c) => `<path d="M${c * 160 - (r % 2) * 80 + 3} ${r * 78 + 3}h154v72h-154z" fill="#fff" opacity="${(0.018 + ((c * 7 + r * 5) % 4) * 0.011).toFixed(3)}"/>`))}</svg>`
export const CAM = `<svg viewBox="0 0 190 120" aria-hidden="true"><path d="M150 0V34" stroke="#1a2029" stroke-width="14"/><path d="M52 34H170Q180 34 180 44V84Q180 94 170 94H52z" fill="#39434f"/><path d="M52 34H170Q180 34 180 44V50H52z" fill="#62707d"/><path d="M52 40L18 34V96L52 88z" fill="#232b35"/><path d="M18 34L4 30V100L18 96z" fill="#11161d"/><ellipse cx="6" cy="65" rx="6" ry="31" fill="#4f7391"/><circle cx="160" cy="76" r="5" fill="#d23a2a"/></svg>`
