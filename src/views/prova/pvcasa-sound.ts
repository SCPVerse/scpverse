// The house you filled: sounds. Only what the site already has. Each guest is heard once, as it comes through the door.
import { hush, note, scrape } from '../../audio/sound'
import { loop, sfx, type Layer } from '../../audio/samples'
import type { Id } from './pvcasa-rules'

const run = (f: number[], step: number, o: { dur?: number; vol?: number; type?: OscillatorType } = {}) => f.forEach((x, i) => note({ f: x, at: i * step, dur: o.dur ?? 0.16, vol: o.vol ?? 0.06, type: o.type ?? 'sine' }))
const HELLO: Record<Id, () => void> = {
  '999': () => [0, 1, 2, 3].forEach((i) => note({ f: 190 + i * 60, to: 330 + i * 80, at: i * 0.13, dur: 0.14, vol: 0.07 })),
  '2006': () => { note({ f: 90, to: 160, dur: 0.5, vol: 0.09, type: 'sawtooth' }); sfx('tecido', { at: 0.3, vol: 0.4 }) },
  '1370': () => { sfx('metal', { vol: 0.5 }); run([160, 160, 120], 0.14, { type: 'square', vol: 0.025 }) },
  '5031': () => { sfx('copo', { vol: 0.4 }); sfx('despeja', { at: 0.4, vol: 0.4 }) },
  '426': () => sfx('torradeira', { vol: 0.6 }),
  '871': () => sfx('copo', { vol: 0.5 }),
  '131': () => run([880, 1180, 990, 1320, 1040], 0.09, { vol: 0.035 }),
  '529': () => { for (let i = 0; i < 9; i++) hush({ f: 180, q: 2, at: i * 0.09, dur: 0.07, vol: 0.06 }) },
  '066': () => run([262, 294, 330, 349, 392], 0.2, { type: 'triangle', vol: 0.06 }),
  '173': () => scrape(0.4, -0.5, 0),
  '650': () => hush({ f: 700, to: 200, q: 0.6, dur: 0.6, vol: 0.03 }),
  '096': () => sfx('passo-madeira', { vol: 0.5 }),
}
export const hello = (id: Id) => { sfx('porta-madeira', { vol: 0.35 }); window.setTimeout(HELLO[id], 420) }
export const stone = (pan: number) => scrape(0.35, pan, pan)
export const bell = (k: number) => note({ f: [262, 247, 220, 262][k], dur: 1.1, vol: 0.06, type: 'triangle' })

let air: Layer | null = null
export const nightAir = () => { air ??= loop('noite', 0.22) }
export const dayAir = (dead: boolean, quiet = false) => {
  hushAir()
  if (quiet) return
  if (dead) note({ f: 147, to: 131, dur: 1.8, vol: 0.07, type: 'triangle' })
  else run([392, 494, 587], 0.16, { dur: 0.6, vol: 0.05, type: 'triangle' })
}
export const hushAir = () => { air?.stop(1.2); air = null }
