// P26: the street, seen from the dispatch room's report: the team's van arrives, and either the place goes back to
// sleep or it does not. Animated in dispatch.css; in calm mode it opens on the last frame.
import type { Place } from '../../data/dispatch-asks'
const win = (x: number, y: number, w = 16, h = 20) => `<rect class="sc-w" x="${x}" y="${y}" width="${w}" height="${h}"/>`
const eyes = (x: number, y: number, s = 1) => `<g class="sc-e" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="-7" cy="0" rx="5" ry="7"/><ellipse cx="7" cy="0" rx="5" ry="7"/></g>`
const PLACES: Record<Place, string> = {
  house: `<path d="M286 62l54-34 54 34z" fill="#8e3a2b"/><path d="M296 62h88v62h-88z" fill="#d8c79c"/><path d="M332 92h18v32h-18z" fill="#5b4023"/>${win(306, 76)}${win(360, 76)}${eyes(368, 86, 0.8)}`,
  city: `<path d="M262 20h62v104h-62z" fill="#5d6e86"/><path d="M330 44h72v80h-72z" fill="#97a5b5"/>${[30, 58, 86].map((y) => win(272, y) + win(298, y)).join('')}${win(340, 56, 52, 24)}${win(340, 92, 20, 32)}${eyes(366, 68)}`,
  farm: `<path d="M330 58l34-26 34 26v66h-68z" fill="#a5402d"/><path d="M350 90h28v34h-28z" fill="#4a1d12"/>${win(355, 62, 18, 14)}${eyes(364, 104, 0.9)}<path d="M236 124v-24M246 124v-30M256 124v-22M266 124v-28M276 124v-24M286 124v-30M296 124v-22" stroke="#c9a53d" stroke-width="5" stroke-linecap="round"/>`,
  sea: `<path d="M270 104h140v40H270z" fill="#1e6472"/><path d="M270 104q12-9 24 0t24 0 24 0 24 0 24 0 24 0" fill="#1e6472"/><path d="M306 84h72l-14 24h-46z" fill="#e8dcc0"/><path d="M330 62h24v22h-24z" fill="#b8452f"/>${win(335, 67, 14, 10)}${eyes(390, 120, 0.9)}`,
  site: `<path d="M268 48h136v76H268z" fill="#a9aea4"/><path d="M268 40h136v10H268z" fill="#6c7268"/><path d="M314 82h44v42h-44z" fill="#4c5249"/>${win(278, 60, 24, 12)}${win(370, 60, 24, 12)}${eyes(336, 104)}`,
}
const HUE = ['#e2493c', '#2f7fb8', '#e0a52b', '#3f9a68', '#c65a9a', '#e9e2cd']
export function scene(place: Place, code: string, ok: boolean): string {
  const c = HUE[[...code].reduce((a, x) => a + x.charCodeAt(0), 0) % HUE.length]
  return `<svg class="sc ${ok ? 'is-ok' : 'is-no'}" viewBox="0 0 420 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><path d="M0 0h420v150H0z" fill="#1c2c48"/><circle cx="60" cy="34" r="15" fill="#f5eed3"/><circle cx="67" cy="29" r="13" fill="#1c2c48"/><path d="M0 112l50-26 44 20 60-32 66 36 50-20 150 26v34H0z" fill="#15213a"/><path d="M0 122h420v28H0z" fill="#38425a"/><g class="sc-p">${PLACES[place]}</g><path d="M0 136h420" stroke="#f0d77c" stroke-width="3" stroke-dasharray="22 16"/>
  <g class="sc-v"><path d="M0 78h72q22 0 28 24l12 4v26H0z" fill="${c}"/><path d="M74 86q14 2 18 18H74z" fill="#cfe6ee"/><path d="M8 88h56v22H8z" fill="#fffaf0"/><text x="36" y="105" text-anchor="middle" font-family="Sofia Sans, sans-serif" font-weight="800" font-size="${Math.min(17, 108 / code.length).toFixed(1)}" fill="#242a14">${code}</text><circle cx="24" cy="133" r="11" fill="#14161c"/><circle cx="88" cy="133" r="11" fill="#14161c"/><circle cx="24" cy="133" r="4" fill="#b9b9b0"/><circle cx="88" cy="133" r="4" fill="#b9b9b0"/><path class="sc-l" d="M110 108l70-12v34l-70-10z" fill="#ffe48a"/><g class="sc-x"><path d="M10 56h30v22H10z" fill="#b98a4a"/><path d="M10 64h30M25 56v22" stroke="#7c5526" stroke-width="3"/></g><g class="sc-s" fill="#d9dce2"><circle cx="100" cy="72" r="8"/><circle cx="110" cy="58" r="11"/><circle cx="102" cy="42" r="9"/></g></g></svg>`
}
