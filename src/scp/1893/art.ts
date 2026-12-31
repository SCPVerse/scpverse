// SCP-1893: what is printed around the windows. Flat shapes, no faces. 600 by 700, and what matters sits between y 150 and 550,
// because a phone shows only that band.
const svg = (k: string, inside: string) => `<svg class="m-svg is-${k}" viewBox="0 0 600 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${inside}</svg>`
const drops = (n: number, w: number, h: number) => Array.from({ length: n }, (_, i) => {
  const a = (i * 73) % w, b = (i * 131) % h
  return `M${a} ${b}l-5 24M${a} ${b - h}l-5 24`
}).join('')

/** The bedroom: rain on the glass, two people under one blanket, the dog on the rug. */
export const bedroom = () => svg('bed', `
  <defs><clipPath id="m-pane"><path d="M326 150h222v222H326z"/></clipPath><linearGradient id="m-sky" x2="0" y2="1"><stop stop-color="#6d93c6"/><stop offset="1" stop-color="#36588c"/></linearGradient></defs>
  <path d="M0 0h600v700H0z" fill="#13254a"/><path d="M0 536h600v164H0z" fill="#0d1a37"/>
  <path d="M312 372L560 372 600 536H210z" fill="#1c3462"/><path d="M210 536h390v164H150z" fill="#152a52"/>
  <path d="M312 136h250v250H312z" fill="#0a1530"/><path d="M326 150h222v222H326z" fill="url(#m-sky)"/>
  <g clip-path="url(#m-pane)"><path d="M326 372v-62l40-30 34 26 30-48 44 40 30-20 44 34v60z" fill="#27457a"/><g transform="translate(326 150)"><path class="m-rain" d="${drops(26, 226, 222)}" stroke="#d5e5fb" stroke-width="2.6" stroke-linecap="round" opacity="0.8"/></g></g>
  <path d="M431 150h12v222h-12zM326 254h222v12H326zM300 380h274v16H300z" fill="#0a1530"/>
  <path d="M286 128c36 60 34 190 8 292h42c20-110 18-220-8-292zM588 128c-36 60-34 190-8 292h-42c-20-110-18-220 8-292z" fill="#274779"/>
  <path d="M34 356q0-22 22-22h24v222H34z" fill="#3a2b3c"/><path d="M58 472h400v66H58z" fill="#0b1733"/><path d="M62 438h392q10 0 10 10v42H62z" fill="#92aed4"/>
  <path d="M74 412q46-22 96 2l6 30H76z" fill="#dbe6f5"/><path d="M96 396q40-20 92 4l6 24q-60 10-98 0z" fill="#b9cce6"/>
  <circle cx="142" cy="396" r="27" fill="#101a33"/><circle cx="184" cy="410" r="26" fill="#4b3444"/>
  <path d="M176 446c26-46 74-58 114-40 34-18 82-10 104 18 34-4 62 6 72 24v52H170c-4-20 0-40 6-54z" fill="#4b75ad"/><path d="M290 406c-24 20-32 52-30 94M394 424c-14 16-20 46-16 76" fill="none" stroke="#365c92" stroke-width="7" stroke-linecap="round"/>
  <ellipse cx="478" cy="566" rx="112" ry="20" fill="#28477a"/>
  <path d="M396 562c0-34 36-50 76-44 38 4 66 16 66 44z" fill="#c98f55"/><path d="M396 562c-14-6-16-30 2-38 20-8 40 2 42 20 0 12-8 18-18 18z" fill="#dda567"/><path d="M414 524c14-4 26 8 24 30-14 0-24-14-24-30z" fill="#7d4f2c"/><circle cx="386" cy="548" r="5" fill="#2a1710"/><path d="M536 556c20 2 26-14 12-24" fill="none" stroke="#c98f55" stroke-width="9" stroke-linecap="round"/>`)

/** The kitchen light reaching the living room. Somebody is in the corner, and nothing points at him. */
export const kitchen = () => svg('kit', `
  <path d="M0 0h600v700H0z" fill="#101f40"/><path d="M0 520h600v180H0z" fill="#0b1631"/>
  <path d="M420 340L40 560V700h290L420 536z" fill="#ffdd85" opacity="0.4"/>
  <g><path d="M34 164h176v276H34z" fill="#2a1c22"/><path d="M46 176h152v74H46zM46 262h152v74H46zM46 348h152v80H46z" fill="#150f1b"/>
  <path d="M52 190h14v60H52zM84 200h18v50H84zM128 186h12v64h-12zM60 280h20v56H60zM112 272h14v64h-14zM160 284h16v52h-16zM54 366h16v62H54zM104 360h20v68h-20z" fill="#d9694f"/><path d="M68 182h14v68H68zM142 196h20v54h-20zM82 272h12v64H82zM128 288h28v48h-28zM72 372h28v56H72zM150 364h14v64h-14z" fill="#e9c06a"/><path d="M104 192h22v58h-22zM166 184h14v66h-14zM96 280h14v56H96zM126 376h20v52h-20zM168 372h20v56h-20z" fill="#5f8cc0"/></g>
  <path d="M262 214c0-22 14-36 32-36s32 14 32 36c0 14-5 25-12 32l2 14c34 8 48 26 50 60l4 210H214l4-210c2-34 16-52 50-60l4-14c-6-7-10-18-10-32z" fill="#0a1530"/>
  <path d="M24 450q0-30 30-30h196q30 0 30 30v40H24z" fill="#8c4a33"/><path d="M8 470q0-16 18-16t18 16v26h216v-26q0-16 18-16t18 16v80H8z" fill="#a95c3d"/><path d="M152 428v66" stroke="#6b3524" stroke-width="5"/><path d="M22 550h16v18H22zM262 550h16v18h-16z" fill="#2a1512"/>
  <path d="M412 150h152v402H412z" fill="#e9eef0"/><path d="M424 162h128v378H424z" fill="#fff0b0"/><path d="M424 246h128v9H424zM424 330h128v9H424zM424 414h128v9H424z" fill="#cda84c"/>
  <path d="M436 196h18v50h-18z" fill="#6fae78"/><path d="M462 210h30v36h-30z" fill="#fffdf2"/><path d="M506 184h20v62h-20z" fill="#d9694f"/><circle cx="450" cy="316" r="14" fill="#e2852f"/><circle cx="478" cy="316" r="14" fill="#e2852f"/><path d="M500 292h40v38h-40z" fill="#a9c7d8"/><path d="M438 372h52v42h-52z" fill="#fffdf2"/><path d="M506 388h28v26h-28z" fill="#6fae78"/><path d="M432 446h112v82H432z" fill="#f7dc87"/>
  <path d="M564 150l36-20v440l-36-18z" fill="#aebac4"/>`)

/** The hospital room. By night nobody sits by the bed, and somebody's shadow is under the door. */
export const ward = (night = false) => {
  const c = night ? { wall: '#1a2328', floor: '#10171b', win: '#2b3a42', bed: '#56666d', sheet: '#718188', line: '#0b1013', hair: '#8f999d', skin: '#74675f', gown: '#5f7078' } : { wall: '#6c7c83', floor: '#4d5b61', win: '#c3d0d3', bed: '#dfe6e6', sheet: '#aebcc0', line: '#35434a', hair: '#eef0ee', skin: '#c9a48c', gown: '#93b3b8' }
  return svg(night ? 'night' : 'ward', `
  <path d="M0 0h600v700H0z" fill="${c.wall}"/><path d="M0 536h600v164H0z" fill="${c.floor}"/>
  <path d="M60 156h184v170H60z" fill="${c.line}"/><path d="M70 166h164v150H70z" fill="${c.win}"/><path d="M70 186h164M70 208h164M70 230h164M70 252h164M70 274h164M70 296h164" stroke="${c.wall}" stroke-width="7"/>
  ${night ? '<path d="M440 170h124v366H440z" fill="#0b1013"/><path d="M448 178h108v350H448z" fill="#243138"/><circle cx="462" cy="366" r="6" fill="#8f999d"/><path d="M442 530h34v7h-34zM500 530h10v7h-10zM534 530h28v7h-28z" fill="#ffe9ad"/><path d="M442 537h34l-26 44h-60zM500 537h10l4 44h-24zM534 537h28l40 44h-46z" fill="#ffe9ad" opacity="0.16"/>' : ''}
  <path d="M78 336h7v210h-7z" fill="${c.line}"/><path d="M60 336h44" stroke="${c.line}" stroke-width="6"/><path d="M92 342h24v44q-12 12-24 0z" fill="${c.sheet}"/><path d="M104 388c0 60 30 40 60 66" fill="none" stroke="${c.sheet}" stroke-width="3"/>
  <path d="M112 380l22-8 22 128h-24z" fill="${c.line}"/><path d="M124 490h316v22H124z" fill="${c.line}"/><path d="M150 512h10v36h-10zM404 512h10v36h-10z" fill="${c.line}"/><path d="M438 420h12v96h-12z" fill="${c.line}"/>
  <path d="M136 384q30-14 50 6l40 72h214v30H164z" fill="${c.bed}"/><path d="M142 384q30-20 52 0l16 40-52 12z" fill="${c.sheet}"/>
  <circle cx="190" cy="398" r="26" fill="${c.skin}"/><path d="M162 400c-4-30 22-42 40-30 6 4 6 10 4 14-14-2-20 8-20 22 0 10-6 20-14 18-6-4-10-14-10-24z" fill="${c.hair}"/>
  <path d="M196 428c20-6 38 6 52 30l-34 26-30-26z" fill="${c.gown}"/><path d="M214 456c50-26 120-14 160 0 34 4 62 14 66 34H200z" fill="${c.bed}"/><path d="M262 456c16 8 26 20 28 34M330 450c10 10 16 26 14 40" fill="none" stroke="${c.sheet}" stroke-width="6" stroke-linecap="round"/>
  ${night ? '' : `<path d="M268 546V450c-4-60 6-104 44-112 34 0 50 30 52 76l8 132z" fill="#24455a"/><circle cx="296" cy="308" r="29" fill="#a87457"/><path d="M270 296c4-30 52-36 60 0 6 28 14 60 4 78-18 2-26-20-24-46-8-2-14-14-14-24-8 4-18 0-26-8z" fill="#2c1a18"/><path d="M318 356c-34 14-70 22-108 22" fill="none" stroke="#2d5670" stroke-width="22" stroke-linecap="round"/><circle cx="204" cy="376" r="10" fill="#a87457"/>`}
  <path d="M474 470h90v12h-90zM482 482h10v66h-10zM548 482h10v66h-10z" fill="${c.line}"/>${night ? '' : '<path d="M496 418h38v52h-38z" fill="#d6e4e6" opacity="0.75"/><path d="M534 428h14v28h-14" fill="none" stroke="#d6e4e6" stroke-width="5"/>'}`)
}

/** The corridor, with nobody in it. */
export const corridor = () => svg('hall', `
  <path d="M0 0h600v700H0z" fill="#4b5a61"/><path d="M0 0h600L380 210H220z" fill="#5b6b72"/><path d="M0 700h600L380 440H220z" fill="#2c383e"/><path d="M220 210h160v230H220z" fill="#1a2428"/>
  <path d="M0 0l220 210v230L0 700z" fill="#43525a"/><path d="M600 0L380 210v230l220 260z" fill="#38464d"/>
  <path d="M286 60h28l8 46h-44zM290 130h20l5 28h-30zM293 174h14l3 16h-20z" fill="#e9f1ee"/><path d="M200 700l70-260h60l70 260z" fill="#5f7078" opacity="0.5"/>
  <path d="M60 178l78 58v300l-78 94z" fill="#ffe9ad"/><path d="M60 630l78-94 130 60-60 104H60z" fill="#ffe9ad" opacity="0.34"/><path d="M60 178l78 58v300l-78 94z" fill="none" stroke="#24313a" stroke-width="10"/><path d="M60 178L6 150v540l54-60z" fill="#7a8a90"/>
  <path d="M178 262l24 14v216l-24 26zM470 212l58-54v408l-58-60zM404 262l28-24v244l-28-28z" fill="#2a363c"/>
  <path d="M440 446l64 10 14 60-70-8zM440 446l-6-72 12-6 12 80z" fill="#c26a3c"/><path d="M448 508v58M516 514v66M486 512v44" stroke="#1a2428" stroke-width="7"/>
  <path d="M250 270h100v170H250z" fill="#10181b"/>`)

/** What the empty window lets through: a man too broad for it. The tattoos are dark ink on the side of the brow, and his eyes stay in shadow. */
export const man = () => `<svg class="m-man" viewBox="0 0 640 280" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
  <path d="M0 0h640v280H0z" fill="#2f3d44"/><path d="M0 0h96v280H0z" fill="#ffe9ad"/><path d="M96 0h14v280H96zM560 0h10v280h-10z" fill="#141c20"/><path d="M110 0h150L200 280H110z" fill="#ffe9ad" opacity="0.18"/>
  <g class="m-him"><path d="M130 280c10-54 56-70 130-88h120c74 18 120 34 130 88z" fill="#10181c"/><path d="M130 280c10-54 56-70 130-88l14 10c-60 20-108 36-120 78z" fill="#6f6247"/>
    <path d="M274 160h92v40q-46 40-92 0z" fill="#5d4a3b"/><path d="M248 92c-14-4-18 10-14 26 3 12 10 20 18 18zM392 92c14-4 18 10 14 26-3 12-10 20-18 18z" fill="#6d5846"/>
    <path d="M246 84c0-52 30-80 74-80s74 28 74 80c0 34-6 60-20 80-14 18-32 28-54 28s-40-10-54-28c-14-20-20-46-20-80z" fill="#a98a6c"/><path d="M334 5c36 6 60 34 60 79 0 34-6 60-20 80-14 18-32 28-54 28 20-20 26-40 24-66l-10-24z" fill="#7a624d"/>
    <path d="M268 112q20-16 42 2-20 16-42-2zM330 114q22-18 42-2-22 18-42 2z" fill="#4a382b"/><path d="M314 108l-10 34q16 10 32 0l-10-34z" fill="#8c7058"/>
    <path d="M250 62c-2 28 26 32 42 12 12-16 13-34 6-54-4 22-13 36-26 38-8 2-16 2-22 4zM390 62c2 28-26 32-42 12-12-16-13-34-6-54 4 22 13 36 26 38 8 2 16 2 22 4z" fill="#1b3550"/><path d="M262 58l2 28M276 54l8 26M287 44l12 14M378 58l-2 28M364 54l-8 26M353 44l-12 14" stroke="#a98a6c" stroke-width="2.4"/></g></svg>`

/** A lesson at a table, and the door with its pane of ribbed glass. `late`: the light is off, and whoever is outside fills the pane. */
export const school = (late = false) => {
  const c = late ? { wall: '#0f1a17', low: '#0a1210', floor: '#070c0b', wood: '#1a2320', top: '#26332e', door: '#141d1a', pane: '#8d7a45', him: '#0b0f0d', paper: '#2f3b36', line: '#050908' } : { wall: '#5f7a69', low: '#3e5648', floor: '#2b3a31', wood: '#8a5f38', top: '#c08a50', door: '#6b4a2f', pane: '#f2dc9a', him: '#3d3a2c', paper: '#f3ecd6', line: '#1f2b24' }
  return svg(late ? 'late' : 'class', `
  <defs><clipPath id="m-g${late ? 2 : 1}"><path d="M352 178h166v212H352z"/></clipPath></defs>
  <path d="M0 0h600v700H0z" fill="${c.wall}"/><path d="M0 356h600v190H0z" fill="${c.low}"/><path d="M0 350h600v8H0zM0 540h600v160H0z" fill="${c.floor}"/>
  <path d="M32 156h248v150H32z" fill="${c.wood}"/><path d="M42 166h228v130H42z" fill="${late ? '#0d1613' : '#24443a'}"/>${late ? '' : '<path d="M64 200h96M64 226h150M64 252h70" stroke="#e6eee2" stroke-width="5" stroke-linecap="round" opacity=".7"/>'}
  <path d="M326 150h220v396H326z" fill="${c.line}"/><path d="M336 160h200v386H336z" fill="${c.door}"/><path d="M344 170h182v228H344z" fill="${c.line}"/><path d="M352 178h166v212H352z" fill="${c.pane}"/>
  <g clip-path="url(#m-g${late ? 2 : 1})">${late
    ? `<path d="M334 400V300c4-40 30-54 62-62 4-6 4-14 2-22-8-10-12-22-12-38 0-34 20-50 48-50s48 16 48 50c0 16-4 28-12 38-2 8-2 16 2 22 32 8 58 22 62 62v100z" fill="${c.him}"/>`
    : `<path d="M430 400v-62c2-22 16-30 36-36l2-10c-5-6-7-14-7-24 0-20 12-30 28-30s28 10 28 30c0 10-2 18-7 24l2 10c20 6 34 14 36 36v62z" fill="${c.him}" opacity=".82"/><path d="M414 400l-16-128q0-12 9-12t10 12l12 128z" fill="${c.him}" opacity=".82"/>`}
    <path d="M362 170v230M380 170v230M398 170v230M416 170v230M434 170v230M452 170v230M470 170v230M488 170v230M506 170v230" stroke="${late ? '#0b0f0d' : '#fff6d6'}" stroke-width="3" opacity=".28"/></g>
  <circle cx="354" cy="432" r="9" fill="${c.pane}"/>${late ? '<path d="M336 540h200v6H336z" fill="#c9a955"/><path d="M336 546h200l54 90H282z" fill="#c9a955" opacity=".14"/>' : ''}
  <path d="M60 470h26v150H60zM300 470h26v150h-26z" fill="${c.line}"/><path d="M34 452h320v22H34z" fill="${c.top}"/><path d="M34 474h320v8H34z" fill="${c.line}"/>
  <path d="M92 452l14-14h74l6 14zM190 452l4-14h74l14 14z" fill="${c.paper}"/><path d="M112 444h60M202 444h58" stroke="${c.line}" stroke-width="2" opacity=".5"/><path d="M286 450l34-20" stroke="${late ? '#4d5d55' : '#d9694f'}" stroke-width="5" stroke-linecap="round"/>
  <path d="M8 398h12v222H8zM8 498h52v12H8zM48 510h10v110H48zM392 420h12v200h-12zM354 510h50v12h-50zM354 522h10v98h-10z" fill="${c.wood}"/>`)
}

/** The opening: two horns cut out of the card. It rains inside both, and in the right one somebody stands under a lamp. */
export const horns = () => {
  const L = 'M560 304C470 322 340 316 262 262 196 216 166 150 150 66 96 150 82 268 142 356 216 462 410 490 556 420Q584 356 560 304Z', R = 'M880 304C970 322 1100 316 1178 262 1244 216 1274 150 1290 66 1344 150 1358 268 1298 356 1224 462 1030 490 884 420Q856 356 880 304Z'
  const edge = (d: string) => `<path d="${d}" fill="none" stroke="#6b4218" stroke-width="3" opacity=".55"/>`
  return `<svg class="m-horns" viewBox="60 40 1320 460" aria-hidden="true"><defs><clipPath id="m-horn"><path d="${L}"/><path d="${R}"/></clipPath><linearGradient id="m-dusk" x2="0" y2="1"><stop stop-color="#0b1631"/><stop offset=".6" stop-color="#1c3462"/><stop offset="1" stop-color="#36588c"/></linearGradient><radialGradient id="m-lamp"><stop stop-color="#ffe9ad" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9ad" stop-opacity="0"/></radialGradient></defs>
  <path d="${L}${R}" fill="#ffe9c0" opacity=".6" transform="translate(3 4)"/>
  <g clip-path="url(#m-horn)"><path d="M60 40h1320v460H60z" fill="url(#m-dusk)"/>
    <path d="M60 420l90-70 70 40 80-60 70 50 90-40 130 40v120H60zM860 400l90 20 80-50 90 40 90-60 170 70v90H860z" fill="#13254a"/>
    <path d="M300 352l64-40 64 40v90H300z" fill="#0a1530"/><path d="M340 370h48v36h-48z" fill="#ffdd85"/><path d="M362 370h4v36h-4zM340 386h48v4h-48z" fill="#0a1530"/>
    <circle cx="1094" cy="330" r="120" fill="url(#m-lamp)"/><path d="M1090 318h8v160h-8zM1076 306h36l-6 14h-24z" fill="#0a1530"/><path d="M1036 470v-62c0-18 10-26 24-30-6-6-8-12-8-20 0-14 8-22 20-22s20 8 20 22c0 8-2 14-8 20 14 4 24 12 24 30v62z" fill="#070d1f"/>
    <g><path class="m-rain" d="${rainy()}" stroke="#d5e5fb" stroke-width="2.6" stroke-linecap="round" opacity=".55"/></g>
    <path d="${L}${R}" fill="none" stroke="#040a1a" stroke-width="22" opacity=".55" transform="translate(4 6)"/></g>${edge(L)}${edge(R)}</svg>`
}
const rainy = () => Array.from({ length: 150 }, (_, i) => `M${60 + ((i * 197) % 1330)} ${-190 + ((i * 131) % 690)}l-6 26`).join('')
