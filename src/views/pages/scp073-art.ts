// SCP-073, drawn. The man is a set of joints: 0,0 is the far edge of the steel table in front of him, 470 units to the
// top of his head. The room is painted for the size of the window, in one-point perspective behind him.
// His face follows the file: well tanned, black hair, blue eyes, about thirty. What is on his forehead stays under his hair.
const SK = '#b57a4e'
const SKL = '#cf9566'
const SKD = '#8d5733'
const SKDD = '#6d3f24'
const HA = '#15161c'
const HAL = '#3a4356'
const NV = '#2a4468'
const NVL = '#3f5f8a'
const NVD = '#172a45'
const BZ = '#d8b070'
const BZL = '#f7e3b4'
const BZD = '#96703a'
const BZDD = '#5e4422'

export const DEFS = `<defs>
  <linearGradient id="qn-face" x1="0" y1="0" x2="1" y2=".35"><stop offset="0" stop-color="${SKL}"/><stop offset=".5" stop-color="${SK}"/><stop offset="1" stop-color="#97603a"/></linearGradient>
  <linearGradient id="qn-coat" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="${NVL}"/><stop offset=".4" stop-color="${NV}"/><stop offset="1" stop-color="${NVD}"/></linearGradient>
  <linearGradient id="qn-slv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${NVL}"/><stop offset=".55" stop-color="${NV}"/><stop offset="1" stop-color="${NVD}"/></linearGradient>
  <linearGradient id="qn-bz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${BZD}"/><stop offset=".22" stop-color="${BZL}"/><stop offset=".52" stop-color="${BZ}"/><stop offset="1" stop-color="${BZD}"/></linearGradient>
  <linearGradient id="qn-hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${HAL}"/><stop offset=".45" stop-color="${HA}"/><stop offset="1" stop-color="#0b0c10"/></linearGradient>
</defs>`

/** Behind the table: body, neck, head. */
export const BODY = `<g data-j="body">
  <path d="M-46 -268C-70 -256 -104 -250 -122 -226C-134 -204 -128 -150 -116 -110L-88 40H88L104 -112C116 -156 124 -200 112 -228C96 -252 62 -258 42 -268Z" fill="url(#qn-coat)"/>
  <path d="M-4 -238C0 -150 -2 -60 0 40" fill="none" stroke="${NVD}" stroke-width="3"/><path d="M-8 -238C-4 -150 -6 -60 -4 40" fill="none" stroke="#8fa3bd" stroke-width="1.600" stroke-dasharray="3 3"/>
  <path d="M-116 -110C-100 -96 -86 -60 -84 -10M104 -112C90 -96 80 -60 80 -10M-70 -232C-62 -214 -58 -196 -60 -180M62 -232C54 -214 52 -200 54 -184" fill="none" stroke="${NVD}" stroke-opacity=".6" stroke-width="3" stroke-linecap="round"/>
  <path d="M26 -196H74V-160Q50 -152 26 -160Z" fill="${NV}" stroke="${NVD}" stroke-width="2.400"/><path d="M26 -184H74" stroke="${NVD}" stroke-width="2"/>
  <rect x="31" y="-207" width="38" height="12" rx="1.500" fill="#e8eef3"/><path d="M36 -201H64" stroke="#5a6b80" stroke-width="3"/>
  <g data-j="neck"><path d="M-30 -330C-28 -300 -32 -282 -46 -268C-26 -236 20 -234 42 -266C32 -282 30 -304 32 -336Z" fill="${SKD}"/><path d="M-30 -312C-14 -292 12 -292 32 -314V-298C14 -274 -12 -274 -32 -294Z" fill="${SKDD}" opacity=".75"/></g>
  <path d="M-52 -274C-46 -252 -22 -236 -2 -232C18 -234 40 -250 48 -274L58 -258C52 -236 26 -218 0 -214C-28 -218 -56 -236 -62 -258Z" fill="${NVL}"/><path d="M-62 -258C-56 -236 -28 -218 0 -214C26 -218 52 -236 58 -258" fill="none" stroke="${NVD}" stroke-width="2.600"/>
  <path d="M-2 -232L0 -214" stroke="${NVD}" stroke-width="3"/>
</g>`

const eye = (cx: number, w: number, far: boolean) => {
  const a = cx - w / 2
  const b = cx + w / 2
  const y = -366
  const top = `M${a} ${y + 1}C${a + w * 0.2} ${y - 8} ${b - w * 0.28} ${y - 9} ${b} ${y}`
  const id = far ? 'qn-ef' : 'qn-en'
  return `<g data-j="${far ? 'open-f' : 'open-n'}"><clipPath id="${id}"><path d="${top}C${b - w * 0.24} ${y + 6} ${a + w * 0.26} ${y + 7} ${a} ${y + 1}Z"/></clipPath>
    <g clip-path="url(#${id})"><rect x="${a - 2}" y="${y - 12}" width="${w + 4}" height="22" fill="#f2ece2"/><g data-j="${far ? 'iris-f' : 'iris-n'}"><ellipse cx="${cx}" cy="${y - 1}" rx="${far ? 5.200 : 6.400}" ry="6.800" fill="#3c86c4"/><ellipse cx="${cx}" cy="${y - 1}" rx="${far ? 5.200 : 6.400}" ry="6.800" fill="none" stroke="#1d4a78" stroke-width="1.500"/><circle cx="${cx}" cy="${y - 1}" r="3" fill="#0d141c"/><circle cx="${cx - 2}" cy="${y - 3.500}" r="1.700" fill="#fff"/></g><path d="M${a - 2} ${y - 10}H${b + 2}V${y - 4}Q${cx} ${y - 9} ${a - 2} ${y - 2}Z" fill="#5b3a26" opacity=".35"/></g>
    <path d="${top}" fill="none" stroke="#1a100c" stroke-width="3.600" stroke-linecap="round"/><path d="M${a + 2} ${y - 9}Q${cx} ${y - 15} ${b - 1} ${y - 8}" fill="none" stroke="${SKDD}" stroke-width="1.800" stroke-linecap="round" opacity=".7"/></g>
  <g data-j="${far ? 'shut-f' : 'shut-n'}"><path d="M${a} ${y}Q${cx} ${y + 7} ${b} ${y}" fill="none" stroke="#1a100c" stroke-width="3.400" stroke-linecap="round"/><path d="M${a + 1} ${y - 7}Q${cx} ${y - 11} ${b - 1} ${y - 6}" fill="none" stroke="${SKDD}" stroke-width="1.800" stroke-linecap="round" opacity=".6"/></g>`
}

export const HEAD = `<g data-j="head">
  <path d="M40 -420C62 -404 62 -372 53 -350C48 -340 40 -338 34 -342L28 -400Z" fill="${HA}"/>
  <path d="M34 -376C44 -388 57 -380 55 -364C53 -350 44 -338 35 -342Z" fill="${SK}"/><path d="M40 -370C46 -376 51 -370 49 -362C47 -356 43 -352 40 -352" fill="none" stroke="${SKD}" stroke-width="2.600" stroke-linecap="round"/>
  <path d="M-45 -412C-51 -398 -51 -386 -49 -378C-48 -372 -47 -368 -48 -362C-51 -354 -52 -348 -49 -340C-47 -328 -42 -316 -33 -307C-26 -300 -12 -298 -2 -302C14 -308 30 -322 36 -340C42 -360 44 -390 38 -412C20 -436 -28 -436 -45 -412Z" fill="url(#qn-face)"/>
  <path d="M36 -340C30 -322 14 -308 -2 -302C-10 -299 -20 -299 -28 -303C-10 -310 14 -322 24 -346C30 -360 32 -384 30 -404L40 -404C44 -384 42 -360 36 -340Z" fill="${SKD}" opacity=".5"/>
  <path d="M-49 -340C-47 -328 -42 -316 -33 -307C-26 -300 -12 -298 -2 -302C14 -308 30 -322 36 -340C30 -334 22 -330 14 -329C4 -335 -6 -334 -15 -337C-24 -335 -32 -336 -37 -332C-42 -334 -46 -337 -49 -340Z" fill="#2a1a16" opacity=".17"/>
  <path d="M-46 -366C-40 -374 -28 -376 -18 -370M-6 -372C4 -378 18 -378 28 -368" fill="none" stroke="${SKDD}" stroke-opacity=".28" stroke-width="7" stroke-linecap="round"/>
  ${eye(-32, 18, true)}${eye(10, 25, false)}
  <g data-j="brow"><path d="M-46 -380C-40 -386 -30 -387 -22 -382L-22 -378C-30 -381 -39 -381 -46 -376ZM-6 -382C4 -390 20 -390 29 -380C20 -384 6 -384 -6 -377Z" fill="${HA}"/></g>
  <path d="M-20 -374C-23 -362 -28 -352 -31 -345C-33 -340 -29 -336 -23 -337" fill="none" stroke="${SKDD}" stroke-opacity=".8" stroke-width="2.800" stroke-linecap="round" stroke-linejoin="round"/><path d="M-16 -372C-15 -360 -13 -350 -9 -343C-7 -338 -11 -335 -15 -336" fill="none" stroke="${SKD}" stroke-opacity=".55" stroke-width="2.600" stroke-linecap="round"/><path d="M-27 -350C-24 -362 -21 -370 -19 -376" stroke="#e6b083" stroke-opacity=".7" stroke-width="3" stroke-linecap="round" fill="none"/>
  <g data-j="calm"><path d="M-33 -321C-26 -321.500 -21 -320 -16 -320.500C-10 -320 -3 -320.500 5 -322" fill="none" stroke="#5f2e20" stroke-width="3" stroke-linecap="round"/><path d="M-27 -314C-20 -311 -10 -311 -4 -313" fill="none" stroke="${SKD}" stroke-width="2.800" stroke-linecap="round" opacity=".8"/></g>
  <g data-j="smile"><path d="M-35 -323C-26 -318 -8 -316 7 -323" fill="none" stroke="#5f2e20" stroke-width="3" stroke-linecap="round"/><path d="M7 -323l3 -3M-35 -323l-2 -2M-26 -312C-19 -309 -10 -309 -4 -311" fill="none" stroke="${SKD}" stroke-width="2.600" stroke-linecap="round" opacity=".8"/></g>
  <g data-j="talk"><path d="M-31 -322C-22 -326 -8 -326 3 -321C-2 -312 -22 -310 -31 -322Z" fill="#4c2018"/><path d="M-26 -322C-18 -324.500 -8 -324.500 -1 -321.500C-8 -319.500 -19 -319.500 -26 -322Z" fill="#efe6da"/></g>
  <path d="M-46 -400C-40 -408 -20 -412 -4 -408C4 -404 8 -398 8 -392C-6 -398 -28 -398 -44 -388Z" fill="${SKDD}" opacity=".5"/>
  <path d="M-47 -384C-60 -404 -58 -432 -36 -446C-14 -462 26 -460 46 -440C62 -424 64 -396 56 -372C52 -376 46 -378 42 -374C40 -388 34 -402 26 -412C16 -404 4 -400 -4 -400C-8 -392 -16 -385 -25 -382C-23 -388 -23 -392 -25 -396C-30 -390 -36 -386 -40 -385C-40 -390 -41 -393 -43 -395C-46 -392 -47 -388 -47 -384Z" fill="url(#qn-hair)"/>
  <path d="M-34 -434C-20 -444 0 -448 16 -444M-22 -424C-10 -434 12 -436 28 -428M-30 -412C-22 -418 -14 -420 -6 -420M40 -424C48 -412 52 -398 50 -386" fill="none" stroke="#5f6d88" stroke-opacity=".6" stroke-width="2.600" stroke-linecap="round"/>
</g>`

/** One finger seen from the back: three plates, light on the left of each. */
const finger = (px: number, py: number, len: number, w: number, a: number) => {
  const p = [0.42, 0.32, 0.26]
  let y = 0
  let s = ''
  p.forEach((k, i) => {
    const l = len * k
    const ww = w * (1 - i * 0.1)
    s += `<rect x="${(-ww / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${ww.toFixed(1)}" height="${(l + 1.4).toFixed(1)}" rx="${(ww * (i === 2 ? 0.5 : 0.32)).toFixed(1)}" fill="url(#qn-bz)" stroke="${BZDD}" stroke-width="1.300"/>`
    y += l
  })
  return `<g transform="translate(${px} ${py}) rotate(${a})">${s}</g>`
}
const HANDS = (s: string) => `
  <g data-j="flat${s}">${finger(-15, 30, 40, 10, 10)}${finger(-5, 34, 45, 10.500, 3)}${finger(6, 34, 43, 10.500, -3)}${finger(16, 29, 36, 9.500, -10)}${finger(s === 'l' ? 19 : -19, 8, 33, 11, s === 'l' ? -42 : 42)}
    <path d="M-15 -4C-22 8 -22 26 -20 34C-8 41 10 41 21 33C22 22 21 6 15 -4Z" fill="url(#qn-bz)" stroke="${BZDD}" stroke-width="1.600"/><path d="M-12 30L-9 8M-3 34L-2 8M7 34L5 8M15 29L11 8" stroke="${BZD}" stroke-width="2" stroke-linecap="round"/></g>
  <g data-j="open${s}">${finger(-16, 30, 43, 10.500, 16)}${finger(-5, 35, 49, 11, 5)}${finger(7, 35, 47, 11, -5)}${finger(18, 28, 38, 10, -17)}
    <path d="M-15 -4C-24 8 -25 28 -22 35C-8 44 12 44 23 34C25 22 22 6 15 -4Z" fill="${BZ}" stroke="${BZDD}" stroke-width="1.600"/><path d="M-13 6C-16 18 -15 26 -12 32C-2 36 8 36 16 29C17 20 15 10 12 4C4 10 -6 10 -13 6Z" fill="${BZL}" opacity=".55"/><path d="M-16 24C-6 18 8 18 20 22M-12 34C-4 26 -3 14 -8 6" fill="none" stroke="${BZD}" stroke-width="2.200" stroke-linecap="round"/>${finger(s === 'l' ? 19 : -19, 10, 34, 12, s === 'l' ? -62 : 62)}</g>
  <g data-j="grip${s}">${finger(-14, 22, 30, 11, 0)}${finger(-3, 25, 33, 11, 0)}${finger(8, 24, 32, 11, 0)}${finger(18, 19, 27, 10, 0)}<path d="M-15 -4C-22 6 -22 20 -20 27C-8 33 12 33 23 25C24 16 21 4 15 -4Z" fill="url(#qn-bz)" stroke="${BZDD}" stroke-width="1.600"/></g>`

const arm = (s: 'l' | 'r') => `<g data-j="u${s}">
  <g data-j="f${s}"><g data-j="s${s}">
    <circle r="22" fill="${BZD}" stroke="${BZDD}" stroke-width="1.600"/>
    <path d="M-22 -4C-27 26 -23 70 -15 118C-8 124 8 124 15 118C23 72 27 28 22 -4C10 -12 -10 -12 -22 -4Z" fill="url(#qn-bz)" stroke="${BZDD}" stroke-width="1.800"/>
    <path d="M-8 6C-10 40 -7 80 -4 114M10 4C13 40 9 80 6 114" fill="none" stroke="${BZD}" stroke-width="2.200" stroke-linecap="round"/><path d="M-24 30C-10 38 10 38 24 30M-19 86C-8 92 8 92 19 86" fill="none" stroke="${BZDD}" stroke-opacity=".65" stroke-width="1.800"/>
    <path d="M-15 20C-16 44 -14 70 -11 100" fill="none" stroke="#fff6dc" stroke-width="3" stroke-linecap="round" opacity=".85"/><circle cx="15" cy="14" r="2.400" fill="${BZDD}"/><circle cx="12" cy="100" r="2" fill="${BZDD}"/>
    <g data-j="h${s}"><rect x="-17" y="-8" width="34" height="11" rx="4" fill="${BZ}" stroke="${BZDD}" stroke-width="1.600"/>${HANDS(s)}</g>
  </g></g>
  <path d="M-29 -10C-36 40 -31 96 -25 138C-10 146 12 146 26 136C31 92 34 40 27 -14C18 -36 -18 -36 -29 -10Z" fill="url(#qn-slv)"/>
  <path d="M-20 20C-10 30 6 32 18 26M-24 74C-12 84 8 86 24 76" fill="none" stroke="${NVD}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>
  <path d="M-29 118C-12 128 14 128 30 116L29 138C14 150 -12 151 -28 140Z" fill="${NVL}" stroke="${NVD}" stroke-width="2"/>
</g>`
/** In front of the table: both arms, sleeves rolled to the elbow. */
export const ARMS = `<g data-j="armr">${arm('r')}</g><g data-j="arml">${arm('l')}</g>`
/** Drawn over the paper he holds. */
export const THUMB = `<g data-j="thumb">${finger(0, 0, 36, 13, 0)}</g>`
export const SHOULDER = { l: [-100, -212], r: [96, -214], up: 132, low: 118 } as const

// ------------------------------------------------------------------ the archive behind him
const mixc = (a: string, b: string, k: number) => {
  const q = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16)
  return `#${[0, 1, 2].map((i) => Math.round(q(a, i) + (q(b, i) - q(a, i)) * k).toString(16).padStart(2, '0')).join('')}`
}
const rnd = (i: number) => {
  const v = Math.sin(i * 91.7 + 13.1) * 43758.5453
  return v - Math.floor(v)
}
const FOG = '#dfeaf2'
export interface Place { W: number; H: number; /** vanishing point */ vx: number; vy: number; /** far edge of the table: its height on the screen and its ends */ ty: number; t0: number; t1: number; /** size of the man */ s: number; cx: number }
const f1 = (v: number) => v.toFixed(1)

/** Two walls of shelves that run away from us. The left one is still full of cardboard; the right one has been read. */
export function archive({ W, H, vx, vy, s }: Place): string {
  const tall = W < 760 || W / H < 0.9
  const wall = tall ? 330 * s : 470 * s
  const up = tall ? 520 * s : 560 * s
  const down = tall ? 420 * s : 470 * s
  let o = ''
  // near enough for both walls to run off the sides of the window
  const near = Math.min(0.62, wall / (Math.max(vx, W - vx) + 12))
  const far = 5.2
  const px = (side: number, z: number) => vx + (side * wall) / z
  const py = (v: number, z: number) => vy + v / z
  // floor, ceiling, and the light at the end
  o += `<rect width="${W}" height="${H}" fill="#6f8496"/>`
  o += `<path d="M${f1(px(-1, near))} ${f1(py(down, near))}L${f1(px(-1, far))} ${f1(py(down, far))}H${f1(px(1, far))}L${f1(px(1, near))} ${f1(py(down, near))}Z" fill="#8fa2b1"/>`
  o += `<path d="M${f1(px(-1, near))} ${f1(py(-up, near))}L${f1(px(-1, far))} ${f1(py(-up, far))}H${f1(px(1, far))}L${f1(px(1, near))} ${f1(py(-up, near))}Z" fill="#54697c"/>`
  for (let z = near; z < far; z *= 1.42) {
    const z2 = z * 1.2
    o += `<path d="M${f1(vx - (wall * 0.3) / z)} ${f1(py(-up, z))}L${f1(vx - (wall * 0.3) / z2)} ${f1(py(-up, z2))}H${f1(vx + (wall * 0.3) / z2)}L${f1(vx + (wall * 0.3) / z)} ${f1(py(-up, z))}Z" fill="#f4fbff"/>`
  }
  o += `<path d="M${f1(px(-1, far))} ${f1(py(-up, far))}H${f1(px(1, far))}V${f1(py(down, far))}H${f1(px(-1, far))}Z" fill="#f3f9fd"/>`
  // shelves
  const rows = 5
  const bays: number[] = []
  for (let z = near; z < far; z *= 1.235) bays.push(z)
  bays.push(far)
  const lv = (j: number) => -up * 0.86 + ((up * 0.86 + down * 0.94) * j) / rows
  for (const side of [-1, 1]) {
    o += `<path d="M${f1(px(side, near))} ${f1(py(-up * 0.9, near))}L${f1(px(side, far))} ${f1(py(-up * 0.9, far))}V${f1(py(down, far))}L${f1(px(side, near))} ${f1(py(down, near))}Z" fill="${side < 0 ? '#31465a' : '#3b5266'}"/>`
    for (let b = bays.length - 2; b >= 0; b--) {
      const z0 = bays[b]
      const z1 = bays[b + 1]
      const fog = Math.min(0.8, Math.max(0, (z0 - 0.8) / 4.6))
      const quad = (a0: number, a1: number, v0: number, v1: number, c: string, extra = '') => {
        // positions along a bay are in depth, so they shrink the right way
        const q0 = 1 / (1 / z0 + (1 / z1 - 1 / z0) * a0)
        const q1 = 1 / (1 / z0 + (1 / z1 - 1 / z0) * a1)
        return `<path d="M${f1(px(side, q0))} ${f1(py(v0, q0))}L${f1(px(side, q1))} ${f1(py(v0, q1))}V${f1(py(v1, q1))}L${f1(px(side, q0))} ${f1(py(v1, q0))}Z" fill="${mixc(c, FOG, fog)}"${extra}/>`
      }
      for (let j = 0; j < rows; j++) {
        const v0 = lv(j)
        const v1 = lv(j + 1)
        const hh = v1 - v0
        const seed = b * 17 + j * 5 + (side > 0 ? 400 : 0)
        const full = side < 0 ? rnd(seed) > 0.07 : rnd(seed) > 0.93
        if (full) {
          for (let k = 0; k < 2; k++) {
            const top = v0 + hh * (0.2 + rnd(seed + k * 3) * 0.1)
            const base = ['#a67f55', '#b38c60', '#967148', '#bd9a70'][Math.floor(rnd(seed + k * 7 + 2) * 4)]
            const a = 0.05 + k * 0.47
            o += quad(a, a + 0.42, top, v1 - hh * 0.06, base) + quad(a, a + 0.42, top, top + hh * 0.16, mixc(base, '#5a4028', 0.35))
            if (rnd(seed + k) > 0.25) o += quad(a + 0.11, a + 0.31, top + hh * 0.3, top + hh * 0.46, '#f1e7d0')
          }
        } else if (side > 0) o += quad(0.36, 0.6, v1 - hh * 0.03, v1 + hh * 0.05, '#e9f1f6')
        o += quad(0, 1, v1 - hh * 0.06, v1, '#8ea3b4')
      }
      o += quad(0, 0.035, -up * 0.88, down, '#a9bccb')
    }
  }
  // the air between us and the end of the corridor
  o += `<radialGradient id="qn-air"><stop offset="0" stop-color="#f6fbff" stop-opacity=".95"/><stop offset=".4" stop-color="#e4eef5" stop-opacity=".5"/><stop offset="1" stop-color="#dfeaf2" stop-opacity="0"/></radialGradient><ellipse cx="${f1(vx)}" cy="${f1(vy)}" rx="${f1(wall * 1.05)}" ry="${f1(up * 0.8)}" fill="url(#qn-air)"/>`
  o += `<linearGradient id="qn-sh" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#14273a" stop-opacity=".84"/><stop offset=".55" stop-color="#14273a" stop-opacity=".56"/><stop offset="1" stop-color="#14273a" stop-opacity="0"/></linearGradient><rect width="${f1(tall ? W * 0.66 : W * 0.6)}" height="${H}" fill="url(#qn-sh)"/>`
  return o
}

/** The long steel table, from him to us, with what it reflects. */
export function table({ H, ty, t0, t1, cx, s }: Place): string {
  const n0 = t0 - (H - ty) * 1.5
  const n1 = t1 + (H - ty) * 1.5
  let o = `<linearGradient id="qn-st" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f1f7fb"/><stop offset=".12" stop-color="#c3d1dc"/><stop offset=".6" stop-color="#93a8b8"/><stop offset="1" stop-color="#768c9e"/></linearGradient>
    <linearGradient id="qn-rf" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${NVD}" stop-opacity=".55"/><stop offset="1" stop-color="${NVD}" stop-opacity="0"/></linearGradient><clipPath id="qn-tc"><path d="M${f1(t0)} ${f1(ty)}H${f1(t1)}L${f1(n1)} ${H}H${f1(n0)}Z"/></clipPath>`
  o += `<path d="M${f1(t0)} ${f1(ty)}H${f1(t1)}L${f1(n1)} ${H}H${f1(n0)}Z" fill="url(#qn-st)"/><g clip-path="url(#qn-tc)">`
  // brushed: every stroke runs to the same far point
  const fx = (t0 + t1) / 2
  for (let i = 0; i < 46; i++) {
    const a = t0 + ((t1 - t0) * (i + rnd(i) * 0.9)) / 46
    const b = n0 + ((n1 - n0) * (a - t0)) / (t1 - t0)
    o += `<path d="M${f1(a)} ${f1(ty)}L${f1(b)} ${H}" stroke="${i % 3 ? '#ffffff' : '#5d7487'}" stroke-opacity="${(0.05 + rnd(i + 50) * 0.13).toFixed(2)}" stroke-width="${(0.8 + rnd(i + 9) * 2.4).toFixed(1)}"/>`
  }
  o += `<path d="M${f1(cx - 96 * s)} ${f1(ty)}H${f1(cx + 92 * s)}L${f1(cx + 116 * s)} ${f1(ty + 190 * s)}H${f1(cx - 124 * s)}Z" fill="url(#qn-rf)" class="qn-rfx"/>`
  o += `<path d="M${f1(fx - 60)} ${f1(ty)}L${f1(fx - 330)} ${H}H${f1(fx - 180)}L${f1(fx - 10)} ${f1(ty)}Z" fill="#fff" opacity=".12"/></g>`
  return `${o}<path d="M${f1(t0 - 3)} ${f1(ty - 4)}H${f1(t1 + 3)}V${f1(ty + 2)}H${f1(t0 - 4)}Z" fill="#fbfeff"/>`
}

// ------------------------------------------------------------------ the three boxes, 200 by 150, seen a little from above
const lid = (c: string, d: string, l: string, body: string) => `<svg viewBox="0 0 200 160" aria-hidden="true"><ellipse cx="102" cy="151" rx="92" ry="8" fill="#12253a" opacity=".28"/><path d="M14 46L30 22H172L188 46Z" fill="${l}"/><path d="M14 46H188V150H14Z" fill="${c}"/><path d="M150 46H188V150H150Z" fill="${d}" opacity=".35"/>${body}</svg>`
export const BOXES: Record<'tin' | 'crate' | 'card', string> = {
  tin: lid('#a9bac7', '#4d6274', '#d9e5ed', `<path d="M8 44H194V62H8Z" fill="#c9d7e1"/><path d="M8 62H194" stroke="#5f7587" stroke-width="3"/><path d="M78 92H122V118H78Z" fill="#fdfefe"/><path d="M84 101H116M84 109H106" stroke="#5f7587" stroke-width="3"/><path d="M24 70V142M176 70V142" stroke="#e9f2f8" stroke-width="4" opacity=".8"/><circle cx="24" cy="53" r="3.500" fill="#5f7587"/><circle cx="178" cy="53" r="3.500" fill="#5f7587"/>`),
  crate: lid('#2f7fc0', '#143f66', '#1c4f7e', `<path d="M8 40H194V58H8Z" fill="#4a9ad8"/><path d="M74 72H128V88Q128 94 122 94H80Q74 94 74 88Z" fill="#123a5c"/><path d="M28 106H174M28 120H174M28 134H174" stroke="#1f669f" stroke-width="5" stroke-linecap="round"/><path d="M24 64V142M178 64V142" stroke="#6bb3e8" stroke-width="4" opacity=".7"/>`),
  card: lid('#b78f62', '#6d4c2c', '#d0ab7e', `<path d="M14 46H188V60H14Z" fill="#a47c50"/><path d="M90 22H112L116 78H86Z" fill="#e4cfa6" opacity=".9"/><path d="M36 88H88V122H36Z" fill="#f4ead3"/><path d="M42 98H80M42 108H70" stroke="#8b6a45" stroke-width="3.500"/><path d="M152 128V96M146 102L152 94L158 102M170 128V96M164 102L170 94L176 102" fill="none" stroke="#7a5734" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`),
}
/** His own arms full, on the way out: 0,0 is the table edge again. */
export const LOAD = `<g data-j="load-crate" visibility="hidden"><g transform="translate(-104 -98)"><path d="M0 0L12 -16H178L190 0Z" fill="#1c4f7e"/><path d="M-4 0H194V14H-4Z" fill="#4a9ad8"/><path d="M2 14H188V104H2Z" fill="#2f7fc0"/><path d="M18 62H172M18 76H172M18 90H172" stroke="#1f669f" stroke-width="5" stroke-linecap="round"/><path d="M68 26H122V42Q122 48 116 48H74Q68 48 68 42Z" fill="#123a5c"/></g></g><g data-j="load-tin" visibility="hidden"><g transform="translate(-88 -176)"><path d="M0 0L10 -13H152L160 0Z" fill="#d9e5ed"/><path d="M-3 0H163V13H-3Z" fill="#c9d7e1"/><path d="M2 13H158V64H2Z" fill="#a9bac7"/><path d="M62 24H98V46H62Z" fill="#fdfefe"/></g></g>`
