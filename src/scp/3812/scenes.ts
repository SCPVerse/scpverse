// SCP-3812 to read: what lies between the one above and the one below. Every scene ends in the colour of the ground (--g), and B's
// words go on under it. Sam is a full stop: round, and only bigger, until the text
// turns him into a star on 20 December 2016. No points before that scene, or the drawing gives the star away early.
const dice = (n: number) => () => { n = (n * 1664525 + 1013904223) % 4294967296; return n / 4294967296 }
const scene = (h: number, inner: string, cls = '', top = 0) => `<svg class="k-scene ${cls}" viewBox="0 ${top} 1440 ${h - top}" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">${inner}</svg>`
/** The full stop. deep: 0 is a disc, 1 is all points. */
const stop = (x: number, y: number, r: number, deep = 0, n = 14, cls = '') => {
  if (!deep) return `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="#fffdf4"/>`
  const rnd = dice(n * 31 + 7), pt = (a: number, q: number) => `${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`
  let d = ''
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 - Math.PI / 2; d += `${i ? 'L' : 'M'}${pt(a, r * (1 - deep * 0.42 * rnd()))}L${pt(a + Math.PI / n, r * (1 - deep * 0.72))}` }
  return `<path class="${cls}" d="${d}Z" fill="#fffdf4"/>`
}
const shade = (x: number, y: number, r: number) => `<ellipse cx="${x}" cy="${y}" rx="${r * 1.250}" ry="${r * 0.24}" fill="#000" opacity="0.34"/>`
const G = 'fill="var(--g)"'

/** An open grave at sunset, and the full stop that did not hold. */
export const grave = () => scene(330, `<path d="M906 236A104 104 0 0 1 1114 236Z" fill="#c9402b"/><path d="M0 236H1440V330H0Z" ${G}/>
  <path d="M430 238Q520 172 604 238Z" fill="#6a2a20"/><path d="M452 238Q520 192 582 238" fill="none" stroke="#a45038" stroke-width="5"/>
  <path d="M768 238V166Q768 128 808 128T848 166V238Z" fill="#4c3336"/><path d="M768 238V166Q768 128 808 128T848 166" fill="none" stroke="#7b5650" stroke-width="6"/><path d="M640 236H752V262Q696 276 640 262Z" fill="#2a1216"/>
  <path class="k-arc" d="M696 218C694 166 652 134 568 136" fill="none" stroke="#fffdf4" stroke-width="5" stroke-dasharray="1 15" stroke-linecap="round"/>${stop(526, 138, 24, 0, 0, 'k-hop')}`, '', 90)

/** 1997. Behind him there is a road of mild weather, and it is fading at the far end. */
export const desert = () => scene(400, `<path d="M0 250L150 214L330 246L520 196L700 240L880 206L1080 248L1260 212L1440 244V400H0Z" fill="#c26a3c"/><path d="M0 268H1440V400H0Z" fill="#a94f30"/>
  <path d="M0 330H1440V400H0Z" ${G}/><path d="M0 288C260 280 420 316 700 314S850 288 900 286L920 300C860 316 780 346 620 346S240 312 0 322Z" fill="#6e9a63"/><path d="M0 288C200 282 330 300 420 306L400 338C260 328 140 314 0 322Z" fill="#a94f30" opacity="0.55"/>
  <g stroke="#3f6b45" stroke-width="5" stroke-linecap="round">${[450, 508, 566, 628, 690, 746, 804, 856].map((x, i) => `<path d="M${x} ${330 - (i % 3) * 5 - i * 3}v-${17 + (i % 3) * 7}m-7 5l7 10l8 -13"/>`).join('')}</g>
  <g fill="#7d3226"><path d="M196 268V196q0-11 11-11t11 11v72ZM170 214q0-9 8-9t8 9v18h14v14h-18q-12 0-12-12Z"/><path d="M1266 270V178q0-12 13-12t13 12v92ZM1238 206q0-9 9-9t9 9v16h14v15h-19q-13 0-13-13Z"/></g>${shade(934, 294, 24)}${stop(934, 262, 24)}`)

/** The cell B typed, without the cell: a bed, a lamp hanging from nothing, and the mark of four walls on the floor. */
export const cell = () => scene(380, `<path d="M0 252H1440V380H0Z" ${G}/><path d="M488 344L586 270H866L962 344Z" fill="none" stroke="#7d6a94" stroke-width="7" stroke-dasharray="26 13"/>
  <path d="M722 60V150" stroke="#f0e2c0" stroke-width="4"/><path d="M690 176Q694 150 722 150T754 176Z" fill="#f0e2c0"/><path d="M712 178h20q-2 13-10 13t-10-13Z" fill="#ffd98a"/>
  <path d="M598 268H706V282H598ZM602 282v24M702 282v24" fill="#c9bfd0" stroke="#c9bfd0" stroke-width="6"/><path d="M600 252H700Q708 252 708 268H600Z" fill="#8d7fa3"/><path d="M604 240h24q6 0 6 13h-30Z" fill="#e7dfe6"/>
  <path d="M822 320h46v8h-46ZM828 328v24M862 328v24" fill="#a596ba" stroke="#a596ba" stroke-width="5"/>`)

/** Water, all the way down, and what the change forgot at the bottom. */
export const island = () => scene(660, `<path d="M0 96Q60 84 120 96T240 96T360 96T480 96T600 96T720 96T840 96T960 96T1080 96T1200 96T1320 96T1440 96V660H0Z" fill="#2a6a7a"/><path d="M0 226H1440V660H0Z" fill="#1f5567"/><path d="M0 372H1440V660H0Z" fill="#184454"/><path d="M0 566Q220 540 420 562T820 556T1180 568T1440 552V660H0Z" ${G}/>
  <g transform="translate(-72 0)"><g fill="#e9e0c6"><path d="M560 474H770V488H560Z"/></g><g fill="#a89a7c"><path d="M578 488h13v88h-13ZM652 488h13v84h-13ZM738 488h13v82h-13Z"/><path d="M738 438h13v36h-13Z"/></g>
  <path d="M748 452Q792 502 838 480" fill="none" stroke="#f3cf8d" stroke-width="5"/>
  <g transform="rotate(5 926 510)"><path d="M826 476H1048Q1032 540 992 552H872Q840 536 826 476Z" fill="#d9583c"/><path d="M826 476H1048L1044 492H832Z" fill="#f6ead0"/><path d="M890 430H964V476H890Z" fill="#f6ead0"/><path d="M902 442h22v18h-22ZM932 442h22v18h-22Z" fill="#184454"/><path d="M982 476V372" stroke="#f6ead0" stroke-width="7"/><path d="M982 380L1026 402L982 412Z" fill="#f3cf8d"/></g></g>
  <g fill="none" stroke="#6fa9ad" stroke-width="5" stroke-linecap="round"><path d="M470 566q-14-26 0-48t0-46M492 566q12-20 0-38M1100 566q-14-24 0-44t0-42"/></g>`)

/** A road over the plain, three days short. */
export const steppe = () => { const sky = dice(2004); return scene(420, `<g fill="#f4efd9">${Array.from({ length: 46 }, () => `<circle cx="${(604 + sky() * 250).toFixed(0)}" cy="${(24 + sky() * 330).toFixed(0)}" r="${(1.500 + sky() * 2.500).toFixed(1)}"/>`).join('')}</g>
  <path d="M0 236Q160 176 320 220T596 208L588 262L606 300L592 352H0ZM1440 226Q1300 186 1140 214T858 206L870 256L852 306L866 352H1440Z" fill="#7f9a5c"/><path d="M0 268Q240 246 400 262T594 258L606 300L592 352V420H0ZM1440 262Q1200 242 1040 262T868 256L852 306L866 352V420H1440Z" fill="#55744a"/><path d="M0 352H1440V420H0Z" ${G}/>
  <path d="M0 318Q300 284 602 290L604 312Q300 310 0 346ZM1440 316Q1160 284 855 290L853 312Q1160 308 1440 344Z" fill="#d9c08c"/>
  <g transform="translate(470 196)"><path d="M-46 0H46V40H-46Z" fill="#f1e9d6"/><path d="M-54 0Q0 -48 54 0Z" fill="#d9583c"/><path d="M-10 10H12V40H-10Z" fill="#8a3a2a"/></g>`) }

/** Sixteen times it was gone. */
export const erased = () => `<div class="k-gone" aria-hidden="true">${Array.from({ length: 16 }, (_, i) => `<i style="--o:${(0.05 + i * 0.022).toFixed(3)};--w:${88 + ((i * 7) % 12)}%"></i>`).join('')}</div>`

/** Each tower taller than the next one, and the last one taller than itself. */
export const tower = () => {
  const rnd = dice(64), box = (x: number, y: number, w: number, c: string) => { let s = `<path d="M${x} ${y}H${x + w}V660H${x}Z" fill="${c}"/>`; for (let v = y + 18; v < 640; v += 32) for (let u = x + 12; u < x + w - 18; u += 25) if (rnd() > 0.5) s += `<path d="M${u} ${v}h11v15h-11Z" fill="#f3d089" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`; return s }
  return scene(660, `${box(196, 470, 116, '#2f4a78')}${box(346, 396, 112, '#36538a')}${box(1096, 430, 120, '#2f4a78')}${box(962, 340, 110, '#36538a')}${box(486, 300, 112, '#3f5f99')}${box(848, 236, 100, '#3f5f99')}${box(628, 150, 184, '#4c6fae')}${box(664, 66, 112, '#5b80c0')}${box(694, 14, 52, '#6d92d0')}<path d="M716 -10h8v26h-8Z" fill="#6d92d0"/><path d="M0 626H1440V660H0Z" ${G}/>`)
}
const field = (c: string, y = 268) => `<path d="M0 ${y}H1440V400H0Z" fill="${c}"/><path d="M0 344H1440V400H0Z" ${G}/>`
const tufts = (c: string, n = 21) => `<g stroke="${c}" stroke-width="4" stroke-linecap="round">${Array.from({ length: n }, (_, i) => `<path d="M${30 + i * 69} ${290 + ((i * 37) % 44)}l-5-14m5 14v-18m0 18l6-13"/>`).join('')}</g>`

/** Solid ground, under the one who says there is ground. */
export const hole = () => scene(400, `${field('#5e7440')}${tufts('#94a862')}<ellipse cx="720" cy="300" rx="172" ry="25" fill="none" stroke="#7b9152" stroke-width="5" stroke-dasharray="3 14" stroke-linecap="round"/>${shade(720, 296, 32)}${stop(720, 258, 34)}`)

/** Three thousand of them, and a space with nobody hurt in it. */
export const rods = () => {
  const rnd = dice(3003); let s = '', dust = ''
  for (let i = 0; i < 230; i++) {
    const x = 6 + i * 6.220 + rnd() * 4, h = 60 + rnd() * 190, y = -40 + rnd() * 250, dx = (x - 720) / 190, lid = Math.abs(dx) < 1 ? 268 - Math.sqrt(1 - dx * dx) * 152 : 330
    const b = Math.min(lid - 5, y + h)
    if (b > y + 6) s += `M${x.toFixed(0)} ${y.toFixed(0)}V${b.toFixed(0)}`
    if (Math.abs(dx) < 1 && rnd() > 0.3) dust += `<circle cx="${(x + rnd() * 10).toFixed(0)}" cy="${(lid + 4 + rnd() * 16).toFixed(0)}" r="${(1.400 + rnd() * 2.400).toFixed(1)}"/>`
  }
  return scene(400, `${field('#4a6147')}<path d="${s}" stroke="#aebfc4" stroke-width="3.400" stroke-linecap="round"/><g fill="#dfe7e4">${dust}</g>${tufts('#7d9668')}${shade(720, 298, 34)}${stop(720, 256, 38)}`)
}

/** The point that swallows everything, and the one it did not swallow. */
export const point = () => scene(400, `${field('#3c4f45', 276)}<g fill="none" stroke-width="5"><ellipse cx="610" cy="206" rx="196" ry="62" stroke="#5d7f86" transform="rotate(-9 610 206)"/><ellipse cx="610" cy="206" rx="150" ry="42" stroke="#8fb2b2" transform="rotate(-9 610 206)"/><ellipse cx="610" cy="206" rx="106" ry="25" stroke="#e9dfbd" transform="rotate(-9 610 206)"/></g><circle cx="610" cy="206" r="54" fill="#050609"/><path d="M561 214Q610 236 659 198" fill="none" stroke="#e9dfbd" stroke-width="6"/>
  <path d="M672 226Q770 262 838 244" fill="none" stroke="#fffdf4" stroke-width="5" stroke-dasharray="1 15" stroke-linecap="round"/>${shade(890, 300, 40)}${stop(890, 246, 45)}`)

const waves = (y: number, c: string) => `<g stroke="${c}" stroke-width="5" stroke-linecap="round" fill="none">${Array.from({ length: 17 }, (_, i) => `<path d="M${20 + ((i * 251) % 1390)} ${y + ((i * 29) % 78)}h${30 + ((i * 17) % 60)}"/>`).join('')}</g>`
/** Over the South Pacific, with five empty kilometres round him. */
export const pacific = () => scene(480, `<path d="M0 300H1440V480H0Z" fill="#16456a"/>${waves(330, '#3a7699')}<ellipse cx="720" cy="356" rx="296" ry="48" fill="none" stroke="#cfe3e6" stroke-width="4" stroke-dasharray="15 13"/><ellipse cx="720" cy="356" rx="78" ry="12" fill="#6fa3bb" opacity="0.6"/>${stop(720, 176, 56)}<path d="M0 446H1440V480H0Z" ${G}/>
  <g fill="#d9583c"><path d="M352 338h52l-9 15h-36ZM374 338v-15h10v15Z"/><path d="M1040 338h52l-9 15h-36ZM1062 338v-15h10v15Z"/></g>`)

/** 20 December 2016. */
export const star = () => scene(820, `<path d="M0 0H1440V110Q1200 190 980 120T560 142T180 116T0 170Z" fill="#8f2f24"/><path d="M0 0H1440V60Q1240 128 1010 66T590 86T240 60T0 104Z" fill="#d9583c"/>
  <path d="M0 560Q360 560 520 640T720 700T920 640T1440 560V820H0Z" fill="#123a58"/><g fill="none" stroke="#4f86a3" stroke-width="6" stroke-linecap="round"><path d="M150 594Q420 600 560 678T860 690T1010 628M1310 598Q1080 612 950 690"/><path d="M60 660Q360 676 520 736M1390 668Q1120 690 930 744"/></g>
  <g class="k-spin">${stop(720, 400, 338, 0.98, 26)}</g><circle cx="720" cy="400" r="112" fill="#fffdf4"/><path d="M0 762Q360 744 720 770T1440 760V820H0Z" ${G}/>`, 'is-tall')

/** The same sea, and high up something small. */
export const calm = () => scene(560, `<g class="k-spin is-slow">${stop(720, 96, 34, 0.95, 18)}</g><path d="M0 380H1440V560H0Z" fill="#143a58"/>${waves(404, '#2f6484')}<ellipse cx="720" cy="452" rx="330" ry="46" fill="none" stroke="#9fc0cc" stroke-width="4" stroke-dasharray="15 13"/><path d="M0 530H1440V560H0Z" ${G}/>`)
