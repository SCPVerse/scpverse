// The end of SCP-003: the person who checks whoever goes in, and one thing to say for each finger they look between. The hand
// is a hand left clean in the dust. The reason for looking for lice stays untold until somebody has played.
import type { PageCtx, Text } from '../../ui/scp-page'
import { esc } from '../../ui/scp-page'
import { on as along, seed, sheet, type Pt } from './scp003-hand'
import { dust, type Print } from './scp003-art'
import { DOOR } from './scp003-lines'

const TONE: [string, string] = ['#c4bab3', '#d9d1ca']
let tile = ''
/** Dust, small enough to repeat. */
const powder = () => {
  if (tile) return tile
  const [c, g] = sheet(260, 260)
  const r = seed(5)
  g.fillStyle = TONE[0]; g.fillRect(0, 0, 260, 260)
  for (let i = 0; i < 5200; i++) { g.globalAlpha = 0.12 + r() * 0.4; g.fillStyle = ['#d9d1ca', '#a79b94', '#efe9e3', '#8d817a'][i % 4]; g.fillRect(r() * 260, r() * 260, 0.6 + r() * 1.3, 0.6 + r() * 1.2) }
  return (tile = `url(${c.toDataURL()})`)
}
/** Which fact goes with which finger, from the thumb. */
const AT = [0, 1, 2, 3, 4]

export function doorEnd({ root, L, reduced }: PageCtx, kept: Print | null) {
  const old = root.querySelector<HTMLElement>('.sp-file')!
  const [credit, ours, warn] = old.querySelectorAll<HTMLElement>('footer p')
  const links = [...old.querySelectorAll<HTMLElement>('.spf-a')]
  const bar = old.querySelector<HTMLElement>('.acx')
  const say = (t: Text) => esc(t[L])
  const el = document.createElement('section')
  el.className = 'po'
  el.setAttribute('aria-labelledby', 'po-h')
  el.innerHTML = `
    <header><h2 id="po-h">${say(DOOR.h)}</h2><p>${say(DOOR.open)}</p></header>
    <div class="po-five">
      <canvas class="po-cv" aria-hidden="true"></canvas>
      <ol>${AT.map((i) => `<li class="is-f${i}"><h3>${say(DOOR.f[i].h)}</h3><p>${say(DOOR.f[i].p)}</p></li>`).join('')}</ol>
    </div>
    <div class="po-why"><h3>${say(DOOR.why)}</h3><p>${say(DOOR.later)}</p><button type="button">${say(DOOR.go)}</button></div>
    <div class="po-bar"><h3>${say(DOOR.bar)}</h3></div>
    <footer class="po-foot"></footer>`
  el.style.setProperty('--dust', powder())
  if (bar) el.querySelector('.po-bar')!.append(bar)
  el.querySelector('.po-foot')!.append(credit, ours, ...(warn ? [warn] : []), ...links)
  old.replaceWith(el)
  root.querySelector<HTMLElement>('.sp-next')?.style.setProperty('--dust', powder())

  const cv = el.querySelector<HTMLCanvasElement>('.po-cv')!
  let pr: Print = kept ?? { fly: 0, path: [] }
  const paint = () => {
    const w = cv.clientWidth, h = cv.clientHeight
    if (!w || !h) return
    const d = Math.min(devicePixelRatio || 1, 2)
    cv.width = w * d; cv.height = h * d
    const g = cv.getContext('2d')!
    g.scale(d, d)
    // the table under the dust, then the dust over it
    const k = Math.min(h / 262, w / 205)
    const x = w / 2 + 6 * k, y = h * 0.54
    g.fillStyle = '#33252a'; g.fillRect(0, 0, w, h)
    dust(g, w, h, x, y, k, 0, { fly: pr.fly, path: [] }, TONE, Math.max(w, h) * 0.62)
    // the picture ends in dust, not in a frame
    g.globalCompositeOperation = 'destination-in'
    g.save(); g.translate(x - 6 * k, y - 8 * k); g.scale(1, 1.36)
    const f = g.createRadialGradient(0, 0, 76 * k, 0, 0, 100 * k)
    f.addColorStop(0, '#000'); f.addColorStop(1, 'rgb(0 0 0 / 0)')
    g.fillStyle = f; g.fillRect(-w, -h, w * 2, h * 2); g.restore()
    const v = g.createLinearGradient(0, y + 46 * k, 0, y + 78 * k)
    v.addColorStop(0, '#000'); v.addColorStop(1, 'rgb(0 0 0 / 0)')
    g.fillStyle = v; g.fillRect(0, 0, w, h)
    g.globalCompositeOperation = 'source-over'
    // the numbers, written beside each finger with a fingertip
    g.font = `600 ${Math.max(19, 13 * k)}px Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'
    AT.forEach((i) => { const [a, b, an] = along(i, 1); const p: Pt = [x + (a + Math.cos(an) * 19) * k, y + (b + Math.sin(an) * 19) * k]; g.fillStyle = 'rgb(255 252 246 / 0.7)'; g.fillText(String(i + 1), p[0] + 1.2, p[1] + 1.6); g.fillStyle = '#33252a'; g.fillText(String(i + 1), ...p) })
  }
  const ro = new ResizeObserver(paint)
  ro.observe(cv)
  void document.fonts?.load('600 20px Fredoka').then(paint)

  // the reason is told only to whoever has been in there; until then it is not even in the page
  const why = el.querySelector<HTMLElement>('.po-why')!
  const open = () => { why.classList.add('is-clean'); why.querySelector('button')?.remove(); why.querySelector('p')!.textContent = DOOR.under[L] }
  why.querySelector('button')!.addEventListener('click', () => { scrollTo({ top: 0, behavior: reduced ? 'instant' : 'smooth' }); root.querySelector<HTMLElement>('.mb-hand')?.focus({ preventScroll: true }) })
  if (kept) open()
  return { reveal: (p: Print) => { pr = p; paint(); open() }, off: () => ro.disconnect() }
}
