// The glasses of SCP-4205: what is on the other side of each pane, the frame, and the two eyes. Everything is drawn here; amber is
// only ever the eyes. The eyes of a pane are one drawing held at a fixed place of the screen and cut by the pane (r4205.css), so
// they go out behind the wall and are waiting in the next window. The front door has none, and nothing here may point at it.

/** Colours shared by every pair of eyes, once per page. */
export const inks = `<svg class="w-inks" width="0" height="0" aria-hidden="true"><defs>
  <radialGradient id="w4205a"><stop offset="0" stop-color="#e8a840"/><stop offset=".5" stop-color="#c47a1e"/><stop offset=".82" stop-color="#7d430f"/><stop offset="1" stop-color="#4c2608" stop-opacity=".2"/></radialGradient>
  <radialGradient id="w4205h"><stop offset="0" stop-color="#e99a34" stop-opacity=".26"/><stop offset="1" stop-color="#e99a34" stop-opacity="0"/></radialGradient></defs></svg>`
const one = (x: number, f: number) => `<g transform="translate(${x} 60) scale(${f} 1)"><ellipse rx="70" ry="50" fill="url(#w4205h)"/><path d="M-42 7Q-22-19 8-20 32-19 45 1 24 19-4 19-28 19-42 7z" fill="url(#w4205a)"/><circle cx="2" cy="-1" r="8.500" fill="#1a0d06"/><path d="M-45 5Q-23-24 8-25 34-24 48 0 30-14 8-14-20-13-45 5z" fill="#0c1220" opacity=".55"/></g>`
export const eyes = `<svg class="w-e" viewBox="0 0 320 120" aria-hidden="true">${one(76, 1)}${one(244, -1)}</svg>`
/** Small ones, for a shard or a glass of water. */
const small = (x: number, y: number, k: number, r: number) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k}) translate(-160 -60)">${one(76, 1)}${one(244, -1)}</g>`

const draw = (w: number, h: number, s: string) => `<svg class="w-v" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`
const r = (x: number, y: number, w: number, h: number, f: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`
const l = (d: string, c: string, w: number, more = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`
const f = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`

/** The night sky, in flat bands, the way it looks from inside a dark room. */
const night = (w: number, h: number) => r(0, 0, w, h, '#0e1f42') + r(0, h * 0.34, w, h, '#142a54') + r(0, h * 0.58, w, h, '#1c3767')
const tree = (x: number, y: number, k: number, c: string) => `<g transform="translate(${x} ${y}) scale(${k})">${l('M0 0C-4-90 6-150-6-220M-3-110C-40-150-60-190-64-250M-2-150C30-190 60-200 78-262M-6-220C-20-260-14-290-26-330M-6-220C14-250 16-280 34-310M-50-196C-80-210-96-230-112-268M44-204C70-206 92-220 112-226M-64-250C-70-276-60-290-66-312M78-262C82-286 98-296 100-318', c, 9)}${l('M-26-330l-16-26M-26-330l8-30M34-310l20-26M-112-268l-22-12M-112-268l-4-30M112-226l24-14M100-318l16-14M-66-312l-14-18', c, 4)}</g>`
const home = (x: number, y: number, w: number, c: string, lit = false) => f(`M${x} ${y}v-${w * 0.5}l${w * 0.5}-${w * 0.36} ${w * 0.5} ${w * 0.36}v${w * 0.5}z`, c) + (lit ? r(x + w * 0.22, y - w * 0.4, w * 0.16, w * 0.2, '#8fa9cf') : '')

const V = {
  living: draw(560, 640, night(560, 640) + '<circle cx="424" cy="104" r="34" fill="#dfe8f6"/><circle cx="410" cy="96" r="7" fill="#c3d0e6"/><circle cx="434" cy="116" r="10" fill="#c3d0e6"/>' + home(-30, 520, 210, '#0c1a35') + home(330, 520, 260, '#0c1a35', true) + r(0, 516, 560, 130, '#0a1529') + l('M20 516v-44M70 516v-44M120 516v-44M170 516v-44M220 516v-44M270 516v-44M-10 486H300', '#22406f', 8) + tree(270, 560, 1.28, '#081226')),
  f99: draw(460, 620, r(0, 0, 460, 620, '#26384f') + f('M0 0h460L340 130H120z', '#1c2b40') + r(120, 130, 220, 250, '#30455f') + f('M0 620L120 380h220l120 240z', '#1a2739') + f('M196 0h68l70 420H126z', 'rgb(214 228 245 / .1)') + r(206, 0, 48, 16, '#dfe9f6') + f('M112 420h236l30 34H82z', '#7388a3') + r(98, 454, 14, 130, '#0f1a2a') + r(348, 454, 14, 130, '#0f1a2a') + l('M188 420v-86h84v86M188 362h84', '#0f1a2a', 11) + Array.from({ length: 23 }, (_, i) => l(`M${i * 46 - 560} 620L${i * 46} 0M${i * 46 - 560} 0L${i * 46} 620`, '#93a8c2', 1.2, 'opacity=".5"')).join('')),
  mirror: draw(460, 620, r(0, 0, 460, 620, '#33475a') + r(0, 430, 460, 190, '#1f2d3b') + r(0, 422, 460, 10, '#526a80') + '<circle cx="360" cy="86" r="42" fill="#c9d5df"/><circle cx="360" cy="86" r="34" fill="#e9eff3"/>' + l('M360 86V62M360 86l16 12', '#1f2d3b', 5) + f('M112 500v-150q0-22 22-22h120q22 0 22 22v150z', '#18232f') + f('M92 440h204v62H92z', '#22313f') + l('M108 500v76M280 500v76', '#101820', 12) + f('M352 520l-14-62h74l-14 62z', '#18232f') + l('M374 458c-4-60-40-70-50-110M376 458c0-70 10-90 6-140M378 458c6-50 40-60 48-100', '#4f7a72', 9) + f('M0 0h150L0 330zM230 0h70L20 620h-20v-90z', 'rgb(226 238 248 / .07)')),
  school: draw(500, 640, night(500, 640) + r(0, 470, 500, 170, '#101c33') + f('M150 640l70-170h70l80 170z', '#1b2c4a') + l('M410 480V170q0-26-30-26h-34', '#0a1428', 9) + f('M326 144h52l-10 16h-34z', '#dbe6f5') + f('M330 160h44l50 310H270z', 'rgb(219 230 245 / .1)') + home(20, 472, 120, '#0a1428') + tree(60, 500, 0.8, '#081226')),
  store: draw(400, 560, r(0, 0, 400, 560, '#0f1c2c') + f('M0 0h400v560z', '#13243a') + f('M40 0h70L0 190V70z', 'rgb(200 220 240 / .08)') + f('M250 0h90L0 560H-60z', 'rgb(200 220 240 / .05)')),
  bed: draw(480, 640, night(480, 640) + tree(120, 640, 1.6, '#0a1630') + tree(430, 660, 1.2, '#0c1a38') + f('M0 0h120q-26 200-10 640H0zM480 0h-90q30 260 14 640h76z', 'rgb(150 160 205 / .22)')),
  kitchen: draw(520, 560, night(520, 560) + home(60, 470, 190, '#0c1a35') + r(0, 466, 520, 100, '#0a1529') + tree(410, 520, 1.1, '#081226') + l('M0 128Q260 170 520 112', '#0a1429', 4)),
  door: draw(300, 380, night(300, 380) + '<circle cx="70" cy="66" r="2.500" fill="#e8eef8"/><circle cx="140" cy="34" r="2" fill="#e8eef8"/><circle cx="214" cy="88" r="3" fill="#e8eef8"/><circle cx="250" cy="40" r="2" fill="#e8eef8"/><circle cx="110" cy="124" r="2" fill="#e8eef8"/><circle cx="184" cy="150" r="2" fill="#e8eef8"/>' + home(150, 320, 130, '#0c1a35', true) + r(0, 316, 300, 70, '#0a1529')),
  hall: draw(300, 640, night(300, 640) + '<circle cx="214" cy="120" r="26" fill="#dfe8f6"/>' + home(-60, 560, 200, '#0c1a35') + r(0, 556, 300, 90, '#0a1529') + l('M0 210Q150 250 300 190M0 232Q150 272 300 212', '#0a1429', 4)),
  crib: draw(520, 420, r(0, 0, 520, 420, '#39507c') + r(0, 160, 520, 260, '#5a6f9b') + r(0, 270, 520, 150, '#8792b4') + f('M0 340q120-40 260-16t260-14v110H0z', '#33436a')),
}
export type Pane = keyof typeof V
/** What is seen through the glass, the eyes on it, and the bars that pass in front. */
export const pane = (v: Pane, bars = '', seen = true) => `<div class="w-g g-${v}"><div class="w-in">${V[v]}${seen ? eyes : ''}</div>${bars}</div>`

/** The cake that stays in the report: whole, on the table by the door. */
export const cake = `<svg class="w-cake" viewBox="0 0 240 230" aria-hidden="true"><ellipse cx="120" cy="204" rx="112" ry="15" fill="#c8d3e2"/><path d="M40 112h160v78q-80 22-160 0z" fill="#e9dce4"/><path d="M40 112q80 26 160 0v22q-14 20-26 2-14 24-28 3-14 24-28 1-14 22-28-1-12 18-26-1-12 12-24-4z" fill="#c9839f"/><ellipse cx="120" cy="112" rx="80" ry="17" fill="#dfa0b7"/>
  <path d="M84 106V58M120 110V52M156 106V58" stroke="#f4f7fb" stroke-width="9"/><path d="M84 92l-4 5M84 78l-4 5M120 96l-4 5M120 80l-4 5M156 92l-4 5M156 78l-4 5" stroke="#6f9bd0" stroke-width="4"/><path d="M84 58v-9M120 52v-9M156 58v-9" stroke="#26303f" stroke-width="2.500"/></svg>`

/** The car seen from the front. The windshield itself is a pane laid over the opening. */
export const car = `<svg class="w-car" viewBox="0 0 760 620" aria-hidden="true"><path d="M150 60Q380 22 610 60l78 250H72z" fill="#dfe7f0"/><path d="M168 78Q380 44 592 78l62 224H106z" fill="#0b1220"/><path d="M40 306q340-44 680 0l24 150v90H16v-90z" fill="#2c62a8"/><path d="M188 296q190-20 384 0l34 160H154z" fill="#e6edf5"/><path d="M300 292h160l12 164H288z" fill="#d2dce8"/><path d="M16 456h728v44H16z" fill="#16202f"/><path d="M52 462h118v32H52zM590 462h118v32H590z" fill="#aebfd4"/><path d="M111 462v32M649 462v32" stroke="#16202f" stroke-width="5"/><path d="M200 470h360M200 484h360" stroke="#4a5c74" stroke-width="4"/><path d="M4 500h752v44q-376 26-752 0z" fill="#8c9db3"/><path d="M4 514h752" stroke="#dfe7f0" stroke-width="6"/><path d="M50 548h110v50H50zM600 548h110v50H600z" fill="#0a0e16"/><path d="M14 268h64v34H26zM682 268h64l-12 34h-52z" fill="#2c62a8"/></svg>`
export const wipers = `<svg class="w-wip" viewBox="0 0 548 258" aria-hidden="true"><path d="M150 256Q180 226 336 214M330 256Q360 232 500 206" fill="none" stroke="#05080f" stroke-width="7" stroke-linecap="round"/><path d="M190 0h70l-60 258h-96zM300 0h26l-50 258h-34z" fill="rgb(214 228 245 / .07)"/><path d="M96 258q10-54 74-54t74 54z" fill="#060a13"/></svg>`

/** A window with its blind down: two people he never managed to write about. */
export const blind = `<svg class="w-blind" viewBox="0 0 150 190" aria-hidden="true"><path d="M4 4h142v182H4z" fill="#0b1520"/>${Array.from({ length: 13 }, (_, i) => `<path d="M14 ${16 + i * 12.4}h122v9H14z" fill="${i % 2 ? '#5c7177' : '#667c82'}"/>`).join('')}<path d="M44 12v164M106 12v164" stroke="#33454b" stroke-width="2"/><path d="M4 4h142v182H4z" fill="none" stroke="#8ea3a6" stroke-width="8"/><path d="M130 176v12" stroke="#cdd9da" stroke-width="3"/></svg>`

/** The glass of water by the sink. */
export const water = `<svg class="w-water" viewBox="0 0 130 180" aria-hidden="true"><path d="M20 60h90l-10 108q-35 12-70 0z" fill="#3b6a8c" opacity=".75"/><ellipse cx="65" cy="60" rx="45" ry="9" fill="#77a5c2" opacity=".8"/>${small(65, 112, 0.25, 0)}<path d="M12 10l14 158q39 14 78 0l14-158" fill="none" stroke="#d6e6f2" stroke-width="5" stroke-linejoin="round"/><ellipse cx="65" cy="10" rx="53" ry="8" fill="none" stroke="#d6e6f2" stroke-width="4"/><path d="M28 36l8 96" stroke="#eef6fc" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`

/** The window the ball went through: the hole is empty, and each piece on the floor keeps the eyes. */
const bits: [string, number, number, number, number][] = [
  ['M22 610L96 520 206 548 176 640 70 662z', 116, 594, 0.44, -8], ['M226 566L318 530 350 616 262 650z', 288, 594, 0.32, 12], ['M372 640L430 540 500 590 476 672z', 440, 612, 0.32, -24],
  ['M196 672L300 664 336 730 216 742z', 264, 704, 0.33, 5], ['M60 690L150 678 172 744 88 752z', 118, 717, 0.27, 14], ['M372 694L470 692 440 752 380 750z', 418, 720, 0.24, -5], ['M330 500l44 8-14 44-38-16z', 346, 525, 0.13, 20],
]
export const shards = `<svg class="w-shards" viewBox="0 0 520 780" aria-hidden="true"><path d="M30 10h460v470H30z" fill="#0d1d3e"/><path d="M30 300h460v180H30z" fill="#152b55"/><path d="M30 430h460v50H30z" fill="#0a1529"/>
  <path d="M30 10h460v470H30zM190 92l-68 70 26 62-52 66 82 40 14 86 72-46 70 62 30-92 74-20-40-76 48-62-86-30-10-82-72 42z" fill="#5f7ca8" fill-rule="evenodd" opacity=".5"/><g stroke="#c3d5ec" stroke-width="2" opacity=".7"><path d="M190 92L150 10M122 162L30 130M148 224L30 236M96 290L30 330M178 330L100 480M192 416L186 480M264 370L300 480M334 432L350 480M364 340L490 400M438 320L490 330M398 244L490 236M446 182L490 150M360 152L410 10M350 70L340 10M278 112L262 10" fill="none"/></g>
  <path d="M30 10h460v470H30z" fill="none" stroke="#d5dde6" stroke-width="20"/><path d="M10 486h500v20H10z" fill="#eef2f6"/>
  <defs>${bits.map(([d], i) => `<clipPath id="w4205s${i}"><path d="${d}"/></clipPath>`).join('')}</defs>
  ${bits.map(([d, x, y, k, a], i) => `<path d="${d}" fill="#17305e"/><g clip-path="url(#w4205s${i})">${small(x, y, k, a)}</g><path d="${d}" fill="none" stroke="#c3d5ec" stroke-width="3" stroke-linejoin="round"/>`).join('')}
  <circle cx="494" cy="742" r="24" fill="#c8d0d8"/><path d="M474 730q20 10 14 34M514 730q-18 8-14 34" fill="none" stroke="#8c3b46" stroke-width="3"/></svg>`

/** The telephone, off the hook. */
export const phone = `<svg class="w-phone" viewBox="0 0 220 420" aria-hidden="true"><rect x="40" y="10" width="140" height="210" rx="16" fill="#c9cfd8"/><rect x="40" y="10" width="34" height="210" rx="14" fill="#a9b1bd"/><rect x="92" y="34" width="70" height="26" rx="4" fill="#4b5768"/>${Array.from({ length: 12 }, (_, i) => `<rect x="${92 + (i % 3) * 25}" y="${80 + Math.floor(i / 3) * 30}" width="19" height="22" rx="4" fill="#f2f5f8"/>`).join('')}<path d="M57 214c-30 40 30 40 4 76s34 34 14 64" fill="none" stroke="#a9b1bd" stroke-width="7" stroke-linecap="round" stroke-dasharray="2 10"/><path d="M57 214c-30 40 30 40 4 76s34 34 14 64" fill="none" stroke="#7d8796" stroke-width="3"/><g transform="rotate(14 88 376)"><path d="M58 336q30-22 60 0l-4 22q-10 6-20 0-4 30 0 40 10-6 20 0l4 22q-30 20-60 0-16-42 0-84z" fill="#dde2e9"/><path d="M58 336q-16 42 0 84 8 6 14 8-14-48 0-100-8 3-14 8z" fill="#a9b1bd"/></g></svg>`

/** Hundreds of birds, and two places where they crowd. Always the same ones: no chance, no movement. */
export const birds = (tall: boolean): string => {
  const [w, h] = tall ? [390, 420] : [1440, 620]
  let s = 7
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, g = () => (rnd() + rnd() + rnd()) / 1.5 - 1
  const far: string[] = [], near: string[] = [], n = tall ? 520 : 1150
  for (let i = 0; i < n; i++) {
    const side = i % 2 ? 1 : -1, kind = i % 10
    let x: number, y: number
    if (kind < 7) {
      // an eye: a leaf of birds, thick in the middle, drawn out to a point
      const u = g(), v = g() * (1 - Math.abs(u) ** 1.5)
      x = side * 0.235 + u * 0.215 ; y = v * 0.27 - Math.cos(u * 2) * 0.05 * side * 0.4
    } else {
      // the ribbon that joins them and trails off
      const u = rnd() * 2 - 1
      x = u * 0.49; y = Math.sin(u * 5.2) * 0.17 + g() * 0.09
    }
    const X = w * (0.5 + x), Y = h * (0.5 + y), k = (tall ? 2.1 : 3.6) + rnd() * (tall ? 2.2 : 4.4), a = g() * 1.2
    const c = Math.cos(a) * k, d = Math.sin(a) * k
    ;(k > (tall ? 3.3 : 6) ? near : far).push(`M${(X - c).toFixed(1)} ${(Y - d).toFixed(1)}q${(c * 0.7 + d * 0.5).toFixed(1)} ${(d * 0.7 - c * 0.5).toFixed(1)} ${c.toFixed(1)} ${d.toFixed(1)} ${(c * 0.4 + d * 0.5).toFixed(1)} ${(d * 0.4 - c * 0.5).toFixed(1)} ${c.toFixed(1)} ${d.toFixed(1)}`)
  }
  return `<svg class="w-birds ${tall ? 'is-tall' : 'is-wide'}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${far.join('')}" fill="none" stroke="#101a2c" stroke-width="${tall ? 1.5 : 2.2}" stroke-linecap="round"/><path d="${near.join('')}" fill="none" stroke="#070c16" stroke-width="${tall ? 2.2 : 3.4}" stroke-linecap="round"/></svg>`
}

/** The street by day, through the pane of the front door. */
export const day = `<div class="w-g g-door"><div class="w-in">${draw(300, 380, r(0, 0, 300, 380, '#a9d2ec') + r(0, 170, 300, 210, '#cbe5f3') + home(150, 320, 130, '#8fa3b0') + f('M170 320v-66h26v66z', '#5f7482') + r(0, 316, 300, 70, '#8fb08a') + l('M40 380V190M40 250l-26-40M40 226l24-42', '#5b6a63', 8) + '<circle cx="40" cy="170" r="46" fill="#7da37b"/>' + f('M20 0h50L-10 200V70zM130 0h24L0 380h-26z', 'rgb(255 255 255 / .35)'))}</div></div>`
