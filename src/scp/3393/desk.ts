// The drawings of SCP-3393. Nothing here has a word in it, except the number on the pass.
const pic = (cls: string, box: string, d: string) => `<svg class="b-i is-${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${d}</svg>`
const P = 'fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'

/** The marks: a door that opened, a microscope out of its place, a gap among the files. */
export const door = () => pic('door', '0 0 120 110', `<path ${P} d="M22 101 23 12 84 11 85 102M8 102 114 101M23 13 60 24 61 109 23 101M52 64l3 1"/><path ${P} stroke-dasharray="2 8" d="M66 108c12-1 20-4 26-9"/>`)
export const moved = () => pic('moved', '0 0 160 110', `<g ${P}><g stroke-dasharray="2 7"><path d="M10 100h42M18 100c-2-9 3-14 12-14M26 34l12-7 14 26-12 7zM48 48c12 12 10 32-6 40M16 84h26"/></g><path d="M100 100h48M108 100c-2-9 3-14 14-14M116 34l13-7 14 27-13 7zM139 49c14 12 12 34-6 42M104 82h30M121 25l9-5"/><path d="M66 66h22M81 58l8 8-8 8"/></g>`)
export const shelf = () => pic('shelf', '0 0 130 110', `<path ${P} d="M6 100 124 99M12 99 13 22 30 21 31 99M31 30 48 29 49 99M84 99 83 24 101 23 102 99M102 34 118 33 119 98M17 36h9M36 43h8M88 38h8M106 47h8"/><path ${P} stroke-dasharray="2 8" d="M54 98 54 26 77 25 78 98"/>`)

/** The pass of whoever is reading: the level is there, the face and the name are coming off. */
export const pass = () => `<svg class="b-pass" viewBox="0 0 300 372" aria-hidden="true" focusable="false">
  <path d="M112 0 142 74h16L188 0z" fill="#1b46ad"/><path d="M112 0 142 74h8L128 0z" fill="#5f8df0"/><rect x="132" y="62" width="36" height="34" rx="7" fill="#8c999e"/><rect x="138" y="67" width="24" height="9" rx="4" fill="#dfe6e6"/>
  <rect x="22" y="92" width="264" height="276" rx="20" fill="#0e5a3c" opacity=".28"/><rect x="14" y="84" width="264" height="276" rx="20" fill="#fff"/><path d="M14 146v-42q0-20 20-20h224q20 0 20 20v42z" fill="#1b46ad"/><rect x="118" y="98" width="56" height="12" rx="6" fill="#0f2c73"/>
  <rect x="36" y="168" width="104" height="124" rx="8" fill="#dbe7ff"/>
  <path d="M88 188c18 0 27 13 26 30-1 15-9 27-19 30 0 8 4 11 15 14 14 4 20 13 21 30H45c1-17 7-26 21-30 11-3 15-6 15-14-10-3-18-15-19-30-1-17 8-30 26-30z" fill="none" stroke="#1b46ad" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 9 14 9 5 11"/>
  <text x="208" y="262" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="850" font-size="118" fill="#1b46ad">4</text>
  <g fill="#1b46ad"><path d="M36 314h22v9H36zM64 314h9v9h-9z"/><path d="M84 316h13v6H84z" opacity=".55"/><path d="M110 317h6v4h-6zM128 318h4v3h-4z" opacity=".35"/><path d="M36 335h12v7H36z" opacity=".7"/><path d="M58 337h7v4h-7z" opacity=".4"/></g></svg>`

/** Two people in white coats, seen from above. They stand outside a door that has shut. */
const one = (y: number, hair: string) => `<g transform="translate(0 ${y})"><ellipse cx="25" cy="27" rx="15" ry="24" fill="#0e5a3c" opacity=".35"/><ellipse cx="21" cy="24" rx="15" ry="24" fill="#fff"/><path d="M21 6v36" stroke="#b9cfd8" stroke-width="2.5"/><circle cx="21" cy="24" r="11.5" fill="${hair}"/></g>`
export const pair = () => `<svg class="b-pair" viewBox="0 0 42 106" aria-hidden="true" focusable="false">${one(0, '#6b3a1f')}${one(54, '#22303a')}</svg>`
