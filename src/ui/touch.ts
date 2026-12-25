// P9: the plain rooms of the Site also make a sound. What the hand does (a sheet, a drawer, a stamp) and, very low,
// where you are. Pages that build their own sound are not listed here.
import { hasSfx, loop, sfx, type Layer } from '../audio/samples'

interface Place { on: RegExp; around?: [string, number]; enter?: string; press: [string, string, number?][] }
const PLACES: Place[] = [
  { on: /^\/(file|mine)(\/|$)/, around: ['escritorio', 0.05], enter: 'papel-grande', press: [['.star, .fav-b, [data-fav]', 'carimbo', 0.35], ['a[href^="#/"]', 'papel', 0.4], ['button', 'papel', 0.25]] },
  { on: /^\/(files|taste|first|trails)(\/|$)/, around: ['escritorio', 0.05], enter: 'gaveta', press: [['form button, .ix-t button', 'gaveta', 0.3], ['main a[href^="#/"]', 'papel', 0.4], ['main button', 'papel', 0.25]] },
  { on: /^\/(timeline|years)$/, around: ['relogio', 0.06], enter: 'livro', press: [['main a[href^="#/"]', 'papel', 0.4], ['main button', 'livro', 0.25]] },
  { on: /^\/(archive|seized|owners)$/, around: ['ventilacao', 0.05], enter: 'gaveta', press: [['main a, main button', 'gaveta', 0.25]] },
  { on: /^\/credits$/, enter: 'papel', press: [] },
]
let place: Place | undefined
let around: Layer | null = null

/** Called by the router's hash; the page itself needs to do nothing. */
export function bindTouch(): void {
  const go = () => {
    const p = location.hash.replace(/^#/, '') || '/'
    const next = PLACES.find((x) => x.on.test(p))
    if (next?.enter) sfx(next.enter, { vol: 0.35 })
    if (next === place) return
    around?.stop()
    around = next?.around ? loop(...next.around) : null
    place = next
  }
  addEventListener('hashchange', go)
  go()
}
/** The sound of what was pressed, when this place has one. */
export function touched(el: Element): boolean {
  const hit = place?.press.find(([s]) => el.closest(s))
  if (!hit || !hasSfx(hit[1])) return false
  sfx(hit[1], { vol: hit[2] ?? 0.4 })
  return true
}
