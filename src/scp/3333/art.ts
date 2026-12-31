// The drawings of SCP-3333: the hatch over the hatch, the ridge, the rooms side by side, the backpack, the lookout from outside,
// the door in the rain and the room under it all. No creature is ever drawn: only what the cameras had.
const svg = (cls: string, box: string, inner: string, fit = 'xMidYMid slice') => `<svg class="${cls}" viewBox="${box}" preserveAspectRatio="${fit}" aria-hidden="true" focusable="false">${inner}</svg>`
/** The same numbers every time, so that the page is the same in both languages. */
const dice = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }

/** Looking straight up: a ceiling with a hatch, and through the hatch the same ceiling. */
export function hatches(): string {
  let out = '', s = 1000, hole = 158
  for (let k = 0; k < 6; k++) {
    const dim = 1 - k * 0.13, c = (r: number, g: number, b: number) => `rgb(${Math.round(r * dim)} ${Math.round(g * dim)} ${Math.round(b * dim)})`
    let planks = ''
    for (let i = -9; i <= 9; i++) planks += `<path d="M${-s} ${(i * s) / 9}H${s}" stroke="${c(92, 62, 38)}" stroke-width="${s / 170}"/>`
    // the frame, and the depth of the opening, lit from one side
    const f = hole * 1.17, n = hole * 0.86
    out += `<rect x="${-s}" y="${-s}" width="${2 * s}" height="${2 * s}" fill="${c(154, 110, 70)}"/>${planks}<rect x="${-f}" y="${-f}" width="${2 * f}" height="${2 * f}" fill="${c(58, 108, 80)}"/><path d="M${-hole} ${-hole}H${hole}L${n} ${-n}H${-n}z" fill="${c(38, 25, 15)}"/><path d="M${-hole} ${-hole}L${-n} ${-n}V${n}L${-hole} ${hole}zM${hole} ${-hole}L${n} ${-n}V${n}L${hole} ${hole}z" fill="${c(70, 46, 28)}"/><path d="M${-hole} ${hole}H${hole}L${n} ${n}H${-n}z" fill="${c(112, 77, 48)}"/>`
    s = n; hole = n * 0.47
  }
  return svg('m-hatches', '-900 -163 1800 1180', out, 'xMidYMin slice')
}
/** The ladder from the hatch down to the width it has in the rest of the page. */
export function lean(): string {
  let r = ''
  for (const t of [0.12, 0.2, 0.31, 0.46, 0.68]) { const y = 300 * t, w = 34 + 326 * t; r += `<path d="M${360 - w} ${y}H${360 + w}" stroke="#5a3b25" stroke-width="${3 + 15 * t}"/><path d="M${360 - w} ${y - 1 - 5 * t}H${360 + w}" stroke="#a97b50" stroke-width="${1 + 2 * t}"/>` }
  return svg('m-lean', '0 0 720 300', `${r}<path d="M326 0L0 300H16L331 0zM394 0L720 300H704L389 0z" fill="#2f5a43"/><path d="M326 0L0 300H5L327.500 0zM394 0L720 300H715L392.500 0z" fill="#5d8a6c"/>`, 'none')
}

const ridge = (seed: number, base: number, high: number, fill: string) => {
  const d = dice(seed)
  let p = `M0 460V${base}`
  for (let i = 1; i <= 24; i++) p += `L${i * 60} ${(base - Math.sin(i / 2.7 + seed) * high - d() * high * 0.5).toFixed(0)}`
  return `<path d="${p}V460z" fill="${fill}"/>`
}
const MAN = (at: number, y: number) => `<path d="M${at} ${y}v-13M${at - 3.5} ${y - 16}h7l1 8h-9zM${at - 2} ${y}v-9M${at + 2} ${y}v-9" stroke="#15211d" stroke-width="3" fill="#15211d"/><circle cx="${at}" cy="${y - 20}" r="3.600" fill="#15211d"/>`
/** The same mountains as below, with nothing alive on them, and two people standing on the near ridge. */
export const ridges = (who: boolean) => svg('m-view', '0 0 1440 460', `${ridge(5, 210, 70, '#a9b7b4')}${ridge(12, 290, 46, '#80938e')}<path d="M0 460V350L180 318 330 352 470 300 560 268 640 262 740 300 900 356 1090 322 1250 352 1440 306V460z" fill="#4c625b"/>${who ? MAN(592, 266) + MAN(616, 264) : ''}`)

/** The copy of the landscape, far below and pale. */
export const far = () => svg('m-view is-far', '0 0 1440 460', `${ridge(5, 250, 60, '#c3ccc6')}${ridge(12, 330, 40, '#b7c2bb')}${ridge(7, 410, 26, '#abb8b0')}`)

/** One lookout seen a little from above: a room with windows and a walkway round it. */
const post = (x: number, y: number, s: number, ink: string) => `<g transform="translate(${x} ${y}) scale(${s})" stroke="${ink}" fill="none" stroke-width="${(1.5 / s).toFixed(2)}"><path d="M-70 24H70L84 40H-84z"/><path d="M-46 24V-14H46V24M-56 -14L-34 -34H34L56 -14zM-46 4H46M-23 -14V24M0 -14V24M23 -14V24"/></g>`
/** The 527th floor: rooms side by side, joined at their walkways, and nothing above or below. */
export function grid(): string {
  let g = ''
  for (let r = 0; r < 6; r++) { const s = 0.42 * 1.36 ** r, y = 46 + 62 * (1.36 ** r - 1) * 1.3, v = 26 + r * 9; for (let i = -9; i <= 9; i++) { const x = 720 + i * 168 * s; if (x > -120 && x < 1560) g += post(x, y, s, `rgb(${v} ${v + 12} ${v + 8})`) } }
  return svg('m-view', '0 0 1440 520', g)
}
/** The backpack, propped against the leg of a table, in the light of one lantern. */
export const pack = () => svg('m-view', '0 0 1440 460', `<defs><radialGradient id="r3333-l"><stop stop-color="#f4c04a" stop-opacity=".62"/><stop offset=".55" stop-color="#c98a22" stop-opacity=".2"/><stop offset="1" stop-color="#c98a22" stop-opacity="0"/></radialGradient></defs><ellipse cx="720" cy="300" rx="330" ry="210" fill="url(#r3333-l)"/>
  <path d="M560 176H900V192H560zM580 192H594V392H580zM866 192H880V392H866z" fill="#3b2919"/><path d="M560 176H900V180H560z" fill="#9b7038"/>
  <path d="M470 394H970" stroke="#4e3920" stroke-width="3"/><path d="M618 392C602 330 604 262 640 246C668 234 716 236 734 250C762 272 760 334 750 392z" fill="#4d5e44"/><path d="M636 252C640 218 724 216 732 252" fill="none" stroke="#2c3728" stroke-width="7"/><path d="M620 292C660 306 710 306 754 290L750 268C716 282 664 282 626 270z" fill="#65785a"/><path d="M642 326H722V382H640z" fill="#3c4b35"/><path d="M642 326H722V338H642z" fill="#65785a"/><path d="M664 296V322M704 296V322" stroke="#20281c" stroke-width="6"/>`)
/** The lookout from outside, on a clear day, with everything in its place. */
export const outside = () => svg('m-view', '0 0 1440 480', `${ridge(9, 330, 34, '#93a59b')}<path d="M0 480V404L300 380 620 396 760 386 1100 402 1440 376V480z" fill="#5d7365"/>
  <path d="M650 212L618 420M790 212L822 420M650 280L812 356M790 280L628 356M640 280H800M628 356H812" stroke="#3b2a1b" stroke-width="7" fill="none"/><path d="M590 206H850V218H590z" fill="#3b2a1b"/><path d="M596 206V180M640 206V180M800 206V180M844 206V180M592 180H848" stroke="#3b2a1b" stroke-width="4"/>
  <path d="M636 206V130H804V206z" fill="#2f5a43"/><path d="M644 140H676V172H644zM684 140H716V172H684zM724 140H756V172H724zM764 140H796V172H764z" fill="#f2cf74"/><path d="M612 132L672 92H768L828 132z" fill="#4b3222"/><path d="M718 92V62" stroke="#3b2a1b" stroke-width="4"/>`)
/** The door of glass, and a man leaning on it from the outside. */
export const door = () => svg('m-view', '0 0 1440 520', `<path d="M560 20H880V520H560z" fill="#24332c"/><path d="M584 44H856V520H584z" fill="#8b9a98"/>
  <path d="M640 520C636 430 634 372 650 322C658 298 684 288 700 280C704 272 704 266 702 258C686 246 680 224 684 200C690 172 742 166 754 196C762 220 756 246 740 260C740 268 742 276 748 282C770 288 786 302 792 322L812 232L806 204C806 192 814 190 818 200L822 188C826 180 832 184 830 194L834 190C840 188 842 194 838 202L832 236L822 372C818 398 806 402 800 396L804 520z" fill="#3a4744"/>
  <path d="M584 44H856V520H584zM584 140H856M584 410H856" fill="none" stroke="#2f5a43" stroke-width="16"/><circle cx="606" cy="440" r="9" fill="#c9b27a"/>`)
/** Under everything: the ceiling, the hatch with its padlock, the foot of the ladder and the chair of whoever is on watch. */
export const under = () => {
  let p = ''
  for (let i = 0; i < 9; i++) p += `<path d="M0 ${i * 17}H1440" stroke="#1b241f" stroke-width="2"/>`
  let r = ''
  for (let y = 190; y < 520; y += 66) r += `<path d="M604 ${y}H836" stroke="#5a3b25" stroke-width="13"/><path d="M604 ${y - 5}H836" stroke="#8b6540" stroke-width="3"/>`
  return svg('m-view', '0 0 1440 600', `<path d="M0 0H1440V150H0z" fill="#27332c"/>${p}<path d="M560 26H880L904 132H536z" fill="#2f5a43"/><path d="M576 38H864L882 120H558z" fill="#3d6d52"/><path d="M640 38L632 120M720 38V120M800 38L808 120" stroke="#2f5a43" stroke-width="4"/><path d="M842 104V94A13 13 0 0 1 868 94V104" fill="none" stroke="#cfc5a4" stroke-width="6"/><rect x="834" y="104" width="42" height="34" rx="4" fill="#d5a63c"/>
    ${r}<path d="M596 132H612V548H596zM828 132H844V548H828z" fill="#2f5a43"/><path d="M0 548H1440V600H0z" fill="#2c2118"/><path d="M0 548H1440" stroke="#5a4430" stroke-width="3"/>
    <path d="M884 418V548M950 474V548M884 476H950M884 430H892V476" stroke="#a97b50" stroke-width="9" fill="none" stroke-linejoin="round"/>`)
}
