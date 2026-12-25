// SCP-120: what a Puddlejumper wears and carries. Every item is drawn once, in a box of 100, for the shelf, the backpack
// and the place it ends up in.
import { CLOTHES, LIMIT, type Item } from './scp120-lines'

const p = (d: string, f: string, o = '') => `<path d="${d}" fill="${f}" ${o}/>`
const s = (d: string, c: string, w = 3, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`
const r = (x: number, y: number, w: number, h: number, f: string, q = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"/>`
const c = (x: number, y: number, q: number, f: string) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}"/>`

/** The ground is at y 92. */
export const ART: Record<Item, string> = {
  mail: p('M14 92Q8 60 24 40L34 34H68L78 40Q92 60 86 92z', '#7b8f5a') + p('M14 92Q8 60 24 40L34 34H46Q26 58 30 92z', '#96a971') + r(32, 26, 38, 11, '#5d6f41', 4) + s('M34 31Q22 22 26 12M66 31q10 -6 6 -18', '#e9dcc0', 3.4) + p('M36 56H72V80H36z', '#fbf5e6') + s('M37 57L54 70L71 57', '#b9a987', 2.6) + r(62, 73, 7, 5, '#d0533f'),
  radio: r(16, 40, 68, 52, '#39474f', 5) + r(16, 40, 68, 9, '#52646e', 5) + s('M74 40L84 8', '#20292e', 4) + c(84, 8, 3.6, '#20292e') + s('M28 40Q28 28 40 28H56Q66 28 66 40', '#20292e', 5) + c(36, 70, 14, '#1d262b') + s('M28 66H44M27 71H45M30 76H42', '#6b7f89', 2.4) + r(56, 56, 22, 10, '#f0d9a0', 1.5) + s('M66 57v8', '#c3412d', 2) + c(60, 79, 5, '#c9d3d6') + c(73, 79, 5, '#c9d3d6') + s('M60 79v-4M73 79l3 -3', '#39474f', 2),
  coats: p('M12 92V74Q12 66 20 66H80Q88 66 88 74V92z', '#c2492f') + p('M15 68V52Q15 44 23 44H77Q85 44 85 52V68z', '#37608a') + p('M19 46V34Q19 26 27 26H73Q81 26 81 34V46z', '#d98a2b') + s('M20 79H56M24 57H60M28 36H60', 'rgb(255 255 255 / 0.42)', 3) + s('M80 68Q90 74 86 84M78 46q8 5 5 14', '#f2e6cf', 5) + s('M38 24V93M66 24V93', '#2f2a26', 4),
  air: r(36, 26, 32, 66, '#dfe6e6', 13) + r(36, 26, 11, 66, '#f8fbfa', 9) + r(36, 48, 32, 12, '#2d8a86') + r(46, 14, 12, 14, '#7a868a', 2) + s('M40 14H64', '#30383b', 6) + c(74, 24, 8, '#f8fbfa') + s('M58 20H67M74 24l3 -4', '#30383b', 2.6) + `<circle cx="74" cy="24" r="8" fill="none" stroke="#30383b" stroke-width="2.6"/>` + r(32, 86, 40, 6, '#566266', 2),
  tools: r(10, 50, 80, 42, '#a83a2c', 4) + p('M10 54Q10 46 18 46H82Q90 46 90 54V62H10z', '#c9503d') + s('M34 46V34Q34 28 40 28H60Q66 28 66 34V46', '#2e3437', 6) + r(28, 57, 9, 12, '#e8d9b4', 1.5) + r(63, 57, 9, 12, '#e8d9b4', 1.5) + s('M18 82H82', '#7f271c', 3) + s('M74 44L84 24M84 24l-6 -5M84 24l6 1', '#8d989b', 5),
  water: p('M18 34Q18 26 26 26H58L68 16H78V28Q84 30 84 38V84Q84 92 76 92H26Q18 92 18 84z', '#4f9ec4') + p('M18 34Q18 26 26 26H34V92H26Q18 92 18 84z', '#83c1dc') + r(66, 10, 15, 9, '#e8f1ef', 2) + s('M34 26V18Q34 14 38 14H54', '#2d6f91', 6) + s('M34 42L72 80M72 42L34 80', '#3b85aa', 4) + p('M52 48Q42 62 52 68Q62 62 52 48z', '#eaf6f8'),
}
export const item = (k: Item, cls = '') => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true">${ART[k]}</svg>`

/** A yellow rubber boot from above, toe up. 60 by 124, the heel at the bottom. */
export const BOOT = `<svg viewBox="0 0 60 124" aria-hidden="true">
  <path d="M30 4C46 4 54 18 54 38C54 54 49 62 48 76C47 92 50 104 44 113Q30 122 16 113C10 104 13 92 12 76C11 62 6 54 6 38C6 18 14 4 30 4z" fill="#a9780c"/>
  <path d="M30 7C43 7 50 20 50 38C50 54 45 62 44 76C43 92 46 102 41 110Q30 117 19 110C14 102 17 92 16 76C15 62 10 54 10 38C10 20 17 7 30 7z" fill="#f7c52e"/>
  <path d="M30 11C39 11 44 21 44 33Q30 25 16 33C16 21 21 11 30 11z" fill="#ffdf6b"/>
  <path d="M15 40Q30 31 45 40M16 46Q30 38 44 46" fill="none" stroke="#c08c12" stroke-width="2.6" stroke-linecap="round"/>
  <ellipse cx="30" cy="92" rx="21" ry="25" fill="#c08c12"/><ellipse cx="30" cy="93" rx="18" ry="22" fill="#2c4a55"/><ellipse cx="30" cy="95" rx="14" ry="17" fill="#3d6270"/>
  <path d="M22 86Q30 80 38 86M20 98Q30 91 41 97" fill="none" stroke="#2c4a55" stroke-width="2.4" stroke-linecap="round"/></svg>`
/** A white canvas shoe under an orange trouser, same box. */
export const SHOE = `<svg viewBox="0 0 60 124" aria-hidden="true">
  <path d="M30 10C44 10 50 24 49 42C48 58 45 70 45 84Q44 104 30 106Q16 104 15 84C15 70 12 58 11 42C10 24 16 10 30 10z" fill="#8d8b86"/>
  <path d="M30 13C41 13 46 26 45 42C44 58 41 70 41 84Q40 100 30 102Q20 100 19 84C19 70 16 58 15 42C14 26 19 13 30 13z" fill="#f6f3ec"/>
  <path d="M17 34Q30 26 43 34" fill="none" stroke="#c9c5bb" stroke-width="2.4"/>
  <ellipse cx="30" cy="88" rx="22" ry="27" fill="#b4500f"/><ellipse cx="30" cy="90" rx="18.5" ry="23.500" fill="#ee7a22"/>
  <path d="M20 82Q30 75 40 82M19 96Q30 89 42 95" fill="none" stroke="#b4500f" stroke-width="2.4" stroke-linecap="round"/></svg>`
/** A paper cup from above, half full. */
export const cup = (x: number, y: number, k: number) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="3" cy="4" rx="15" ry="14" fill="rgb(40 34 44 / 0.28)"/>${c(0, 0, 14, '#fbf7ee')}${c(0, 0, 11, '#d9cdb8')}${c(0, 0.6, 10, '#5a3420')}<path d="M-6 -3Q-2 -8 4 -6" fill="none" stroke="#a9795a" stroke-width="2" stroke-linecap="round"/></g>`

/** The backpack as it stands beside the boots. What is in it looks out at the top. */
export const bag = (inside: Item[]) => {
  const n = inside.length
  return `<svg viewBox="0 0 120 120" aria-hidden="true">${s('M34 52Q34 22 60 22T86 52', '#21414b', 6)}${inside.map((k, i) => `<g transform="translate(${(n === 1 ? 36 : 14 + (i * 50) / (n - 1)).toFixed(1)} ${6 + (i % 2) * 6}) scale(0.46)">${ART[k]}</g>`).join('')}
  ${s('M24 58Q2 74 14 108M96 58Q118 74 106 108', '#21414b', 8)}${p('M20 112Q12 66 24 48H96Q108 66 100 112Q60 120 20 112z', '#2f6170')}${p('M20 112Q12 66 24 48H40Q28 74 34 115z', '#3f7a8b')}${p('M22 48Q60 40 98 48L100 62Q60 74 20 62z', '#21414b')}${r(36, 74, 48, 30, '#275260', 6)}${s('M36 84H84', '#163740', 3)}${r(52, 58, 16, 14, '#f7c52e', 3)}${r(57, 63, 6, 4, '#21414b', 1)}</svg>`
}

const ang = (kg: number) => ((-124 + (Math.min(64, kg) / 64) * 248) * Math.PI) / 180
const on = (kg: number, q: number) => `${(50 + Math.sin(ang(kg)) * q).toFixed(1)} ${(52 - Math.cos(ang(kg)) * q).toFixed(1)}`
/** A round spring dial. The needle is turned by CSS (--kg). */
export const DIAL = `<svg viewBox="0 0 100 100" aria-hidden="true">${c(50, 52, 47, '#4d5a5e')}${c(50, 52, 42.5, '#fbf7ee')}
  <path d="M${on(LIMIT, 36)}A36 36 0 0 1 ${on(64, 36)}" fill="none" stroke="#d3485c" stroke-width="9"/>
  ${Array.from({ length: 13 }, (_, i) => s(`M${on(i * 5, i % 2 ? 37 : 34)}L${on(i * 5, 41)}`, '#39474f', i % 2 ? 1.4 : 2.2)).join('')}
  ${s(`M${on(LIMIT, 29)}L${on(LIMIT, 42)}`, '#a3142b', 4)}<text x="50" y="84" text-anchor="middle" class="pd-kg">37,8</text></svg>`
export const needle = (kg: number) => (-124 + (Math.min(64, kg) / 64) * 248).toFixed(1)
export const weigh = (kgs: number[]) => kgs.reduce((a, b) => a + b, CLOTHES)
