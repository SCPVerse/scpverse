// The nights of SCP-1425: the stars of the background, the star of each night with the ones around it, the five windows and the
// lines of sight from each window to the star. A star here is a point of light: no cross, no rays, no pentagram.
const rnd = (s: number) => () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646 }

/** The whole sky, one tile of 900 by 900, as a CSS url. */
export function sky(): string {
  const r = rnd(1425), out: string[] = []
  for (let i = 0; i < 210; i++) {
    const b = r()
    out.push(`<circle cx='${(r() * 890 + 5).toFixed(0)}' cy='${(r() * 890 + 5).toFixed(0)}' r='${(0.6 + b * b * 1.7).toFixed(1)}' fill='${r() < 0.3 ? '#ffe9c4' : '#dfe9ff'}' opacity='${(0.3 + r() * 0.55).toFixed(2)}'/>`)
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='900' height='900'>${out.join('')}</svg>`).replace(/'/g, '%27')}")`
}

/** Each window is somebody's: a garage, two leaves with a flower pot, a tall arch, a porthole, an attic. The last one is the frame that takes over. */
const PANE = [
  '<path class="g" d="M6 34H114V102H6Z"/><path d="M6 34H114V102H6ZM42 34V102M78 34V102M6 56H114M2 108H118"/>',
  '<path class="g" d="M28 14H92V94H28Z"/><path d="M28 14H92V94H28ZM60 14V94M28 48H92M28 14L8 24V104L28 94M92 14L112 24V104L92 94"/><path d="M48 94L51 108H69L72 94M60 94C60 84 52 84 52 76M60 94C60 82 70 84 70 72"/>',
  '<path class="g" d="M36 112V44A24 30 0 0 1 84 44V112Z"/><path d="M36 112V44A24 30 0 0 1 84 44V112ZM60 14V112M36 50H84M18 112H102M22 112V84H98V112M35 112V84M48 112V84M72 112V84M85 112V84"/>',
  '<circle class="g" cx="60" cy="60" r="40"/><circle cx="60" cy="60" r="40"/><circle cx="60" cy="60" r="51"/><path d="M60 20V100M20 60H100"/>',
  '<path class="g" d="M34 100V62L60 38L86 62V100Z"/><path d="M34 100V62L60 38L86 62V100ZM60 38V100M34 74H86M4 70L60 14L116 70M84 38V18H98V52"/>',
]
const ALIKE = '<path class="g" d="M30 12H90V108H30Z"/><path d="M30 12H90V108H30Z"/><path d="M30 60H90"/>'
const LIGHT = ['#ff9d7e', '#ffd36b', '#dcb6ff', '#8fd3ff', '#fff0cf']
/** How far down each window sits, in px, night by night: scattered at first, and the first three end on one line. */
const DOWN = [
  [0, 120, 30, 170, 70], [40, 150, 0, 90, 180], [110, 10, 140, 60, 0], [30, 100, 0, 150, 60], [60, 0, 90, 20, 140],
  [50, 10, 70, 130, 30], [30, 0, 40, 70, 120], [10, 0, 14, 130, 60], [0, 0, 0, 90, 150], [0, 0, 0, 140, 70],
]
/** Where the star of the night is, in % of the width. */
const STAR = [70, 24, 52, 82, 38, 64, 30, 47, 30, 0]
const TOP = 330

/** The stars around the one of the night: the first is a bow, as the wish says, and every other night has another group. The calendar draws the same ones. */
function around(i: number) {
  const r = rnd(97 + i * 31)
  const near = i ? Array.from({ length: 6 }, (_, k) => [40 + k * 48 + r() * 26, 30 + r() * 150]) : [[52, 34], [104, 22], [150, 46], [176, 98], [166, 152], [124, 190], [72, 196]]
  return { r, near, mid: i ? near[3] : [184, 104] }
}

export function night(i: number, wish: string[], day: string, book: string): string {
  const sx = STAR[i], sy = i ? 120 : 150, none = i === 9
  const { r, near, mid } = around(i)
  const group = `<svg class="n-group" viewBox="0 0 340 230" style="left:calc(${sx}% + ${40 - sx * 0.8 - mid[0]}px);top:${sy - mid[1]}px" aria-hidden="true"><path d="M${near.map((a) => a.map((v) => v.toFixed(0)).join(' ')).join('L')}"/>${near.map(([a, b]) => `<circle cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="${(1.6 + r() * 1.6).toFixed(1)}"/>`).join('')}</svg>`
  const star = none ? '' : `${group}<i class="n-star" style="left:calc(${sx}% + ${40 - sx * 0.8}px);top:${sy}px;--z:${(1 + i * 0.16).toFixed(2)}" aria-hidden="true"></i>
    <svg class="n-look" viewBox="0 0 100 ${TOP + 200}" preserveAspectRatio="none" aria-hidden="true">${DOWN[i].map((d, k) => i > 5 && k > 2 ? '' : `<path d="M${sx} ${sy}L${k * 20 + 4} ${TOP + d + 6}" stroke="${k < 3 && i > 6 ? '#7be0ac' : LIGHT[k]}"/>`).join('')}</svg>`
  return `<section class="n-night is-${i + 1}">${star}${day}${book}<ol>${wish.map((w, k) => {
    const same = k < 3 && i > 6
    return `<li class="v${k}${k < 3 && i > 5 ? ' is-font' : ''}${same ? ' is-same' : ''}" style="--w:${k < 3 && i > 4 ? (i > 6 ? '#7be0ac' : `color-mix(in oklab, ${LIGHT[k]}, #7be0ac ${i === 5 ? 40 : 72}%)`) : LIGHT[k]};--d:${DOWN[i][k]}px;--in:${Math.round([0, 34, 12, 46, 22][k] * (k < 3 ? Math.max(0, 1 - i / 7) : 1))}px;--k:${k}"><svg class="n-win" viewBox="0 0 120 120" aria-hidden="true">${same ? ALIKE : PANE[k]}</svg><p>${w}</p></li>`
  }).join('')}</ol></section>`
}

/** The star of night i as it was over the windows, small enough for a day of the calendar. */
const small = (i: number) => {
  const { near, mid } = around(i)
  return `<svg viewBox="-10 0 360 230" aria-hidden="true"><path d="M${near.map((a) => a.map((v) => v.toFixed(0)).join(' ')).join('L')}"/>${near.map(([a, b]) => `<circle cx="${a.toFixed(0)}" cy="${b.toFixed(0)}" r="4"/>`).join('')}<circle class="h" cx="${mid[0].toFixed(0)}" cy="${mid[1].toFixed(0)}" r="38"/><circle cx="${mid[0].toFixed(0)}" cy="${mid[1].toFixed(0)}" r="13"/></svg>`
}

/** A calendar on the wall. The week before and the week after are whole; the three in between were rubbed out, and what was written there
    can still be read. say[d] is what the record has for day d + 1. The nights of the windows are days 8 to 12 and 15 to 19, each with its star. */
export function month(days: string[], word: string, say: string[], blank: string): string {
  const r = rnd(512)
  const cell = () => `<i style="--a:${(20 + r() * 60).toFixed(0)}%;--b:${(24 + r() * 52).toFixed(0)}%;--r:${(3 + r() * 5).toFixed(1)}px"></i>`
  const week = () => `<div class="n-week" aria-hidden="true">${Array.from({ length: 7 }, cell).join('')}</div>`
  const list = Array.from({ length: 21 }, (_, d) => {
    const k = d > 6 && d < 12 ? d - 7 : d > 13 && d < 18 ? d - 9 : -1
    const star = k >= 0 ? small(k) : d < 7 && !say[d] ? cell() : ''
    if (!say[d] && d < 20) return `<li class="is-none" aria-hidden="true"><b>${d + 1}</b>${star}</li>`
    return `<li class="${say[d] ? 'is-told' : 'is-blank'}"><p class="n-dn"><span class="n-dw">${word} </span><b>${d + 1}</b><span class="n-dw">, ${days[d % 7]}</span></p>${star}${say[d] ? `<p>${say[d]}</p>` : `<p class="sr-only">${blank}</p>`}</li>`
  }).join('')
  return `<div class="n-heads" aria-hidden="true">${days.map((d) => `<span>${d}</span>`).join('')}</div>${week()}<ol class="n-days">${list}</ol>${week()}`
}
