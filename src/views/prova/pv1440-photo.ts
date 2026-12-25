// SCP-1440: the photographs clipped to the last sheet, taken from far away by somebody who did not want to be near.
import type { EndKey, Thing } from './pv1440-words'

const r = (n: number) => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5; return v - Math.floor(v) }
const rainy = (n: number, o = 0.5) => `<g stroke="#e6edf5" stroke-width="1.5" stroke-linecap="round" opacity="${o}">${Array.from({ length: n }, (_, i) => { const x = r(i) * 420 - 10, y = r(i + 99) * 270 - 10, l = 12 + r(i + 50) * 20; return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}l${(-l * 0.2).toFixed(0)} ${l.toFixed(0)}"/>` }).join('')}</g>`
const road = (sky: string, land: string, way: string, wet: string) => `<path fill="${sky}" d="M0 0h400v260H0z"/><path fill="${land}" d="M0 116Q80 96 170 112T400 100V260H0z"/><path fill="${way}" d="M206 110h16Q250 170 380 260H60Q190 180 206 110z"/><path fill="${wet}" d="M212 132q10 20 30 34-22-4-34-16zM190 186q30 4 76 40-50-8-86-24z"/><g stroke="#3b3a4d" stroke-width="3" fill="none"><path d="M64 128V58M52 66h24M330 122V40M314 50h32"/><path stroke-width="1.2" d="M64 66Q200 96 330 50M64 70Q200 102 330 54"/></g>`
/** Him, from behind, with whatever he won. */
function him(own: (Thing | 'gloves')[]) {
  const has = (t: Thing | 'gloves') => own.includes(t), c = has('coat') ? '#3a55a0' : '#6d423f', h = has('gloves') ? '#f0b32c' : '#d6a37b'
  return `<g transform="translate(214 128)" stroke="#2b1a2c" stroke-width="2" stroke-linejoin="round">
    <ellipse cx="2" cy="77" rx="28" ry="5" fill="#2b1a2c" stroke="none" opacity=".4"/>
    <path fill="#3a2b3c" d="M-11 40L-13 74h9L-1 46 6 74h9L10 40z"/>
    <path fill="${c}" d="M-16 2Q0-8 16 2L20 48Q0 56-20 48z"/>${has('coat') ? '<path fill="#eef0d8" stroke="none" d="M-18.4 28h37l.7 6h-38.4z"/>' : ''}
    <path fill="#b99a64" d="M-28 12q-9 18 4 25 15 3 14-12-2-14-11-16z"/><path fill="none" stroke-width="3" d="M-18 10L8 2"/>
    <circle cx="0" cy="-10" r="10" fill="#e9e1d6"/><path fill="#d6a37b" d="M-5-17q5-5 10 0l-1 5h-8z"/>
    ${has('brolly') ? `<path fill="none" stroke-width="6" stroke="${c}" d="M15 8L25-6"/><circle cx="26" cy="-9" r="5" fill="${h}"/><path fill="none" stroke-width="3" d="M26-4V-50"/><path fill="#7a5cc0" d="M-34-36Q-28-76 24-78 78-74 86-34 74-42 64-34 54-43 44-35 33-44 22-36 11-44 0-36-10-44-18-36-27-42-34-36z"/><path fill="none" stroke-width="1.4" d="M24-78Q0-60 0-36M24-78Q24-58 22-36M24-78Q46-60 44-35"/>` : `<path fill="none" stroke-width="7" stroke="${c}" d="M16 8Q24 24 18 34"/><circle cx="17" cy="37" r="5" fill="${h}"/>`}
    ${has('flask') ? `<g transform="translate(${has('brolly') ? '-22 34' : '18 46'})"><path fill="#d8482f" d="M-5-8H5V12H-5z"/><path fill="#dfe3e8" d="M-4-15h8v7h-8z"/><path fill="none" stroke="#fff" stroke-width="2" opacity=".8" d="M0-19q-5-5 0-10t0-10"/></g>` : ''}
  </g>`
}
export function photo(e: EndKey, own: (Thing | 'gloves')[], alt: string): string {
  let d = ''
  if (e === 'lose') d = road('#7f8fae', '#53684f', '#8d8291', '#b3bccf') + him(own) + rainy(90, 0.7)
  else if (e === 'win') d = road('#f5c3a2', '#6f8a62', '#b79a8e', '#f8d9b8') + `<circle cx="306" cy="92" r="24" fill="#ffe9b0"/><g transform="translate(212 132)" stroke="#2b1a2c" stroke-width="2" stroke-linejoin="round"><ellipse cx="-16" cy="66" rx="40" ry="4" fill="#2b1a2c" stroke="none" opacity=".3"/><path fill="#33406b" d="M-9 34L-13 64h8L0 42 7 64h8L9 34z"/><path fill="#dfe9f2" d="M-13 2Q0-6 13 2L15 38Q0 44-15 38z"/><path fill="none" stroke="#dfe9f2" stroke-width="7" d="M-14 8Q-22 22-17 32M14 8Q22 18 18 30"/><circle cx="-16" cy="34" r="4" fill="#9c5f42"/><circle cx="17" cy="32" r="4" fill="#9c5f42"/><circle cx="0" cy="-10" r="9" fill="#3a2430"/><path fill="#fff" d="M20 30h8l-1.500 11h-5z"/><path fill="none" stroke="#fff" stroke-width="1.6" d="M34 26l5-3M35 34h6M24 24v-6"/></g>`
  else {
    // the front of the station, at night
    const fall = e === 'roof'
    d = `<path fill="#262d63" d="M0 0h400v260H0z"/><path fill="#1a1d45" d="M0 188h400v72H0z"/><path fill="#39427f" d="M34 62h332v128H34z"/><path fill="${fall ? '#2b3060' : '#ffd98a'}" d="M54 92h84v98H54zM158 92h84v98h-84zM262 92h84v98h-84z"/><path fill="#1a1d45" d="M94 92h4v98h-4zM198 92h4v98h-4zM302 92h4v98h-4zM54 138h292v3H54z"/>${fall ? '<path fill="#8a92b8" stroke="#141636" stroke-width="3" d="M22 128L196 206l-7 15L14 146z"/><path fill="none" stroke="#141636" stroke-width="7" d="M56 146l-12 74M150 188l10 40"/><g fill="#6d75a0" stroke="#141636" stroke-width="2"><path d="M66 214l18-9 13 12-20 8zM118 226l16-6 8 10-18 5zM196 226l12-9 14 9-13 8z"/></g><g fill="#cfd4e8" opacity=".25"><ellipse cx="90" cy="206" rx="92" ry="24"/></g>' : '<path fill="#8a92b8" stroke="#141636" stroke-width="3" d="M20 66l360-16v14L20 82z"/><g fill="#ffd98a" opacity=".35"><path d="M60 196h70l10 44H44zM164 196h70l12 44h-92zM268 196h70l16 44h-92z"/></g>'}<g transform="translate(${fall ? 150 : 112} ${fall ? 44 : 36}) scale(.96)">${him(own)}</g>${rainy(80, 0.45)}`
  }
  return `<svg viewBox="0 0 400 260" role="img" aria-label="${alt.replace(/"/g, '&quot;')}">${d}</svg>`
}
