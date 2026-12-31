// The picture behind SCP-2317: one drawing, seen from further and further away.
// Units: the door is 20 high and stands at y = 0; the ceiling of the cavern is at y = 200.
import { rnd } from '../../views/tapes/kit'
export const VIEW: [number, number, number, number][] = [
  [-140, -34, 60, 45],
  [-154, -44, 90, 67.5],
  [-150, -120, 260, 195],
  [-76, -62, 152, 114],
  [-1250, -130, 2500, 1875],
  [-560, 380, 1120, 840],
]
const RX = 62
const RY = 13
/** The seven pillars; the last one, G, is the one whose chain holds. */
export const PILLARS = [0, 1, 2, 3, 4, 5, 6].map((i) => {
  const a = Math.PI + 0.24 + (i / 7) * Math.PI * 2
  return { x: Math.cos(a) * RX, y: Math.sin(a) * RY, g: i === 4 }
})
// under the ground they spread, or the drawing could not show them
const under = [-620, -430, -240, -60, 330, 520, 170]
const top = (x: number) => 1140 - Math.sqrt(960 ** 2 - x ** 2)
const branch = (x: number, y: number, a: number, l: number, w: number, d: number, k: number): string => {
  if (!d) return ''
  const nx = x + Math.cos(a) * l
  const ny = y + Math.sin(a) * l
  const c = (rnd(k) - 0.5) * 0.5
  return `<path d="M${x.toFixed(0)} ${y.toFixed(0)}Q${((x + nx) / 2 + c * l).toFixed(0)} ${((y + ny) / 2).toFixed(0)} ${nx.toFixed(0)} ${ny.toFixed(0)}" stroke-width="${w.toFixed(1)}"/>${branch(nx, ny, a - 0.42 + c * 0.4, l * 0.78, w * 0.68, d - 1, k * 2 + 1)}${branch(nx, ny, a + 0.46 + c * 0.4, l * 0.7, w * 0.62, d - 1, k * 2 + 2)}`
}
const scales = () => {
  let o = ''
  for (let r = 0; r < 15; r++) {
    const y = 1000 + r * 62
    const half = 270 + Math.min(1, r / 5) * 330 + r * 14
    const n = Math.round(half / 34)
    for (let i = -n; i <= n; i++) {
      const x = i * 62 + (r % 2 ? 31 : 0)
      if (Math.abs(x) > half - 20) continue
      o += `M${x - 31} ${y}q0 58 31 58t31-58`
    }
  }
  return `<path d="${o}" fill="none" stroke="#8d1717" stroke-width="5" opacity="0.6"/>`
}
const chain = (x: number, y0: number, x1: number, y1: number) => {
  const n = Math.max(2, Math.round(Math.hypot(x1 - x, y1 - y0) / 26))
  const a = (Math.atan2(y1 - y0, x1 - x) * 180) / Math.PI
  return Array.from({ length: n }, (_, i) => {
    const k = (i + 0.5) / n
    const px = x + (x1 - x) * k
    const py = y0 + (y1 - y0) * k + (y1 < y0 + 210 ? 0 : 0)
    return `<ellipse cx="${px.toFixed(0)}" cy="${py.toFixed(0)}" rx="19" ry="${i % 2 ? 4 : 10}" transform="rotate(${a.toFixed(0)} ${px.toFixed(0)} ${py.toFixed(0)})"/>`
  }).join('')
}
const person = (x: number, y: number, c: string, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="2" cy=".4" rx="4" ry="1" fill="#000" opacity=".25"/><path d="M-2.700-8.600h5.400l.6 5h-1.200L2 0H-.0l-.2-3-.3 3h-2l-.3-3.600h-.9z" fill="${c}"/><circle cy="-10.400" r="1.700" fill="#7d4a30"/></g>`
export const art = () => `<svg class="d-svg" viewBox="${VIEW[0].join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
<defs><linearGradient id="d-sky" x2="0" y2="1"><stop stop-color="#d8b9a0"/><stop offset="1" stop-color="#fbf4e8"/></linearGradient><linearGradient id="d-earth" x2="0" y2="1"><stop stop-color="#cdbfae"/><stop offset=".06" stop-color="#5c2b24"/><stop offset="1" stop-color="#22090b"/></linearGradient>
<radialGradient id="d-cave" cy=".62"><stop stop-color="#7c1413"/><stop offset=".62" stop-color="#3a080b"/><stop offset="1" stop-color="#150305"/></radialGradient><linearGradient id="d-mar" x2="1"><stop stop-color="#fffdf8"/><stop offset=".55" stop-color="#ddd3c6"/><stop offset="1" stop-color="#9f9285"/></linearGradient><linearGradient id="d-body" x2="0" y2="1"><stop stop-color="#5d0e10"/><stop offset="1" stop-color="#1c0406"/></linearGradient></defs>
<path d="M-3000-2000h6000V0h-6000z" fill="url(#d-sky)"/><circle cx="58" cy="-96" r="9" fill="#fffdf4"/><path d="M-3000 0h6000v4000h-6000z" fill="url(#d-earth)"/>
<g class="d-cave"><circle cy="1140" r="960" fill="url(#d-cave)" stroke="#cbbfb0" stroke-width="20"/><g class="d-it"><g fill="none" stroke="#2a0709" stroke-linecap="round">${branch(-95, 720, -2.1, 190, 46, 5, 3)}${branch(95, 720, -1.02, 190, 46, 5, 40)}</g>
<path d="M-190 960C-430 990-640 1120-680 1420-720 1720-700 1880-600 1880H600c100 0 120-160 80-460C640 1120 430 990 190 960z" fill="url(#d-body)"/>${scales()}
<path d="M-168 800C-172 670-86 616 0 616s172 54 168 184c-2 74-22 128-44 168-20 34-52 20-66 46-20 34-38 6-58 6s-38 28-58-6c-14-26-46-12-66-46-22-40-42-94-44-168z" fill="#4a0b0d"/><path d="M-104 962q20 60 30 128 20-58 34-68 14 44 40 118 26-74 40-118 14 10 34 68 10-68 30-128-104 44-208 0z" fill="#0d0203"/><path d="M-92 958l14 46 14-42 16 58 16-54 16 66 16-70 16 70 16-66 16 54 16-58 14 42 14-46q-92 34-184 0z" fill="#e8dcc8"/>
<g class="d-eyes"><path d="M-116 800q44-30 88 6M116 800q-44-30-88 6" stroke="#c4342b" stroke-width="7" fill="none" stroke-linecap="round"/><g class="d-open"><ellipse cx="-72" cy="800" rx="46" ry="27" fill="#ffd27a"/><ellipse cx="72" cy="800" rx="46" ry="27" fill="#ffd27a"/><ellipse cx="-72" cy="800" rx="8" ry="25" fill="#1a0203"/><ellipse cx="72" cy="800" rx="8" ry="25" fill="#1a0203"/></g></g></g>
<g fill="none" stroke="#b9a999" stroke-width="8">${under.map((x, i) => (i === 6 ? `<g class="d-last">${chain(x, top(x) + 40, 330, 1050)}</g>` : `<g opacity=".72">${chain(x, top(x) + 40, x + (i % 2 ? 24 : -20), top(x) + 120 + rnd(i) * 170)}</g>`)).join('')}</g></g>
${PILLARS.map((p, i) => `<path d="M${p.x - 5} 0h10L${under[i] + 17} ${top(under[i]) + 46}h-34z" fill="url(#d-mar)" class="d-un" opacity=".9"/>`).join('')}
<path class="d-salt" d="M-3000-26h6000v46h-6000z" fill="#f7f0e4"/><path class="d-salt" d="M-150-18l30 5-18 8M-40-20l22 8-6 12M90-19l-14 7 26 9M20 8l30 5-12 6M-90 6l-26 6 14 7M120 4l24 6" stroke="#d9cbb7" stroke-width=".7" fill="none"/><ellipse class="d-salt" rx="13" ry="3" fill="#8f2f24"/>
<g class="d-pil">${[...PILLARS].sort((a, b) => a.y - b.y).map((p) => `<g transform="translate(${p.x} ${p.y})"><ellipse cx="14" cy="1" rx="19" ry="1.800" fill="#a58f78" opacity=".5"/><path d="M-5-44H5V0H-5z" fill="url(#d-mar)"/><path d="M-7-47H7v4H-7zM-7-1H7v3H-7z" fill="#e9e0d3"/><path d="M-3.600-38c3 3 5-2 7 1M-3.600-31c3 3 5-2 7 1M-3.600-24c3 3 5-2 7 1M-3.600-17c3 3 5-2 7 1M-3.600-10c3 3 5-2 7 1" stroke="#96887a" stroke-width=".7" fill="none"/></g>`).join('')}</g>
<g class="d-rite">${person(-20, 7, '#23262b')}${person(21, 5, '#23262b')}${person(-4, 11, '#f3ece0', 1.05)}${person(8, 0, '#d9641e')}</g>
<g class="d-room"><path d="M-400-300h600v400h-600z" fill="#aeb1ac"/><path d="M-400 0h600v100h-600z" fill="#7e827d"/><path d="M-400-26h600M-400-52h600M-164-300V0M-138-300v248M-92-300V0M-66-300v248" stroke="#989c96" stroke-width=".6"/><path d="M-400-1.600h600V0h-600z" fill="#d7a62a"/></g>
<g><path d="M-117.400-21.600h14.800V0h-14.800z" fill="#4a2a19"/><path d="M-115.600-20h11.200V0h-11.200z" fill="#7a4a2b"/><path d="M-114-18.400h3.400v7h-3.400zM-109.400-18.400h3.400v7h-3.400zM-114-9.800h3.400v8h-3.400zM-109.400-9.800h3.400v8h-3.400z" fill="#66391f"/><circle cx="-105.800" cy="-10.300" r=".7" fill="#d9b45a"/></g>
<g class="d-gu">${person(-126, 3, '#23262b', 1.4)}${person(-94, 3, '#23262b', 1.4)}<path d="M-130.500-13.500h9v4h-9zM-98.500-13.500h9v4h-9z" fill="#3b4046"/></g></svg>`
