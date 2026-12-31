// SCP-3125: the two drawings of its page that are cut out of paper, and not painted in the street.
import { INK } from './art'

/** Twelve strokes for twelve hours, the first four thicker. */
export const hoursArt = `<svg class="cl-hours" viewBox="0 0 620 104" role="img" aria-label="@"><g stroke="${INK}" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => `<path d="M${26 + i * 51} ${i < 4 ? 10 : 30 + (i % 3) * 6}l${[4, -5, 7, -3, 5, -6][i % 6]} ${i < 4 ? 84 : 54 - (i % 3) * 5}" stroke-width="${i < 4 ? 15 : 4}"/>`).join('')}</g></svg>`

/** 1.2 units to the metre, all of it: a room of 15 by 3, 210 metres of ground, a vault of a thousand times that volume and a 12 metre container. */
const M = 1.2, TOP = 96, ROOM = TOP + 14, DEEP = ROOM + 210 * M
const layer = (y: number, h: number, c: string, d: number) => `<path d="M0 ${y}${Array.from({ length: 8 }, (_, i) => `q${40} ${(i % 2 ? -1 : 1) * d} 80 ${((i * 7) % 5) - 2}`).join('')}V${y + h}H0z" fill="${c}"/>`
const stones = Array.from({ length: 46 }, (_, i) => { const x = (i * 137.5) % 636, y = TOP + 26 + ((i * 61.8) % 320); return Math.abs(x - 320) < 92 && y > DEEP - 16 ? '' : `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${3 + (i % 4) * 2}" ry="${2 + (i % 3)}" fill="${i % 2 ? '#fff' : '#140e22'}" opacity=".13"/>` }).join('')
export const deepArt = `<svg class="cl-deep" viewBox="0 0 640 450" role="img" aria-label="@">
<defs><linearGradient id="e5-sky" x2="0" y2="1"><stop stop-color="#5d7196"/><stop offset=".6" stop-color="#c9a49d"/><stop offset="1" stop-color="#f4c48d"/></linearGradient><radialGradient id="e5-glow"><stop stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<path d="M0 0h640v110H0z" fill="url(#e5-sky)"/>
${[[34, 30], [92, 40], [150, 26], [468, 34], [520, 44], [592, 30]].map(([x, h]) => `<path d="M${x} ${TOP + 4}v-${h}M${x} ${TOP - h * 0.45}l9 -${h * 0.42}M${x} ${TOP - h * 0.3}l-9 -${h * 0.4}M${x + 4} ${TOP - h * 0.66}l7 -4" stroke="#4a3a4c" stroke-width="2.4" stroke-linecap="round" fill="none"/>`).join('')}
<path d="M274 ${TOP + 2}V72h70v-12h34v${TOP - 58}z" fill="#8d7f92"/><path d="M344 60h34v${TOP - 58}h-34z" fill="#76687f"/>${[0, 1, 2, 3].map((i) => `<path d="M${282 + i * 15} 79h8v8h-8z" fill="${i === 2 ? '#ffce6a' : '#5c5a78'}"/>`).join('')}
${layer(TOP, 60, '#6d4a47', 5)}${layer(TOP + 44, 100, '#574050', 9)}${layer(TOP + 128, 110, '#443652', 8)}${layer(TOP + 222, 180, '#332b48', 10)}${stones}
<ellipse cx="320" cy="${DEEP + 34}" rx="150" ry="92" fill="url(#e5-glow)"/><ellipse cx="320" cy="${ROOM + 2}" rx="34" ry="14" fill="url(#e5-glow)"/>
<path d="M311 ${ROOM}h18v3.600h-18z" fill="#fff"/>
<path d="M260 ${DEEP}h120v66h-120z" fill="#f7f9f9"/><path d="M260 ${DEEP + 58}h120v8h-120z" fill="#cfd5dd"/><path d="M380 ${DEEP + 48}h30v14h-30z" fill="#dfe4ea"/><path d="M352 ${DEEP + 54.900}h14.400v3.100h-14.400z" fill="#c1543a"/>
<path d="M430 ${ROOM + 4}h22M430 ${DEEP}h22M441 ${ROOM + 4}V${DEEP}" stroke="#f3dcb8" stroke-width="2" fill="none"/><text x="458" y="${(ROOM + DEEP) / 2 + 10}" font-family="Archivo" font-weight="800" font-size="30" fill="#f7efe2">210 m</text>
<path d="M334 ${ROOM + 2}H430M380 ${DEEP}H430" stroke="#f3dcb8" stroke-width="1.200" stroke-dasharray="2 6" fill="none"/></svg>`

/** The way into the longer story: a door of the Division left open, with somebody's light on. */
export const doorArt = `<svg viewBox="0 0 300 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false"><defs><linearGradient id="e5-in" x2="0" y2="1"><stop stop-color="#ffe9b4"/><stop offset="1" stop-color="#ffc873"/></linearGradient><linearGradient id="e5-leaf" x2="1"><stop stop-color="#7f8aa8"/><stop offset="1" stop-color="#4f5a80"/></linearGradient><linearGradient id="e5-lit" x1=".4" x2="0" y2="1"><stop stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></linearGradient></defs>
<path d="M0 0h300v338H0z" fill="#30345f"/><path d="M0 238h300v6H0z" fill="#3d426f"/><path d="M0 244h300v94H0z" fill="#292d55"/><path d="M0 330h300v10H0z" fill="#1c2045"/><path d="M0 340h300v80H0z" fill="#1f2349"/>
<path d="M96 338h112L148 420H-60z" fill="url(#e5-lit)"/>
<path d="M88 62h128v278H88z" fill="#1a1d40"/><path d="M96 70h112v270H96z" fill="url(#e5-in)"/>
<path d="M96 70h112v18H96z" fill="#e9a95c" opacity=".35"/><path d="M112 128h56v84h-56z" fill="#fff6dc"/><path d="M119 140h42M119 151h36M119 162h42M119 173h28M119 184h38" stroke="#b78a55" stroke-width="3"/><path d="M106 268h66v8h-66z" fill="#8a5a3c"/><path d="M112 276h7v64h-7zM158 276h7v64h-7z" fill="#74482f"/><path d="M120 258h34v10h-34z" fill="#f7efe2"/><path d="M123 252h30v6h-30z" fill="#dfd3c0"/>
<path d="M208 70l56 -22v324l-56 -32z" fill="url(#e5-leaf)"/><path d="M208 70l5 -2v275l-5 -3z" fill="#a9b2cb"/><path d="M224 108l28 -8v92l-28 0z" fill="#3b446b"/><path d="M224 226h28v84l-28 -10z" fill="#46507a"/><path d="M219 208h12v5h-12z" fill="#e8d6a4"/><path d="M216 200h5v20h-5z" fill="#c9b27c"/>
<path d="M40 128h34v26H40z" fill="#f7efe2"/><text x="57" y="148" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="20" fill="#23284f">41</text></svg>`
