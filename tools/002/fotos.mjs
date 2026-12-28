// node tools/002/fotos.mjs <photo names> [--q 0.3] [--spp 64]   The photographs of the room, one lighting, one camera.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { trace } from './trace.mjs'
import { BASE, CAM, LAMP_A, NEW, room } from './room.mjs'
import { clean, develop, keep, png } from './post.mjs'

const OUT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../rascunho/002/luz'), arg = process.argv.slice(2), opt = (k, d) => { const i = arg.indexOf('--' + k); return i < 0 ? d : +arg.splice(i, 2)[1] }
const q = opt('q', 1), spp = opt('spp', 200)
export const LOOK = { exposure: 1.75, wb: [1.02, 1, 0.94], glow: 0.28, grain: 0.05, vig: 0.3, sat: 0.92 }
const upTo = (n) => [...BASE, ...NEW.slice(0, n)]
const SETS = { /* three men had already gone in: a chair and the curtains are there */ vazia: ['curtain', 'chair'], antes: BASE, um: upTo(2), 'f-lampB': upTo(3), 'f-tv': upTo(4), 'f-radio': upTo(5), 'f-bean': upTo(6), 'f-books': upTo(7), 'f-toys': upTo(8), hoje: upTo(9) }
/** What the lens sees: the same two things from a hand away, and what they are made of. */
const CLOSE = { 'perto-lamp': { at: [-1.36, 1.0, 3.16], to: [LAMP_A[0] + 0.004, 0.735, LAMP_A[1]], fov: 17, lens: 0.007, focus: 0.62 }, 'perto-rug': { at: [-0.31, 0.3, 1.4], to: [-0.27, 0.012, 1.7], fov: 24, lens: 0.0045, focus: 0.42 } }
for (const n of arg.length ? arg : Object.keys(SETS)) {
  console.log(n)
  if (CLOSE[n]) { const im = await trace(room(SETS.um, { close: true, fine: true }), CLOSE[n], { w: Math.round(860 * q), h: Math.round(860 * q), spp, bounces: 6, clamp: 8 }); keep(path.join(OUT, n + '.luz'), im); png(path.join(OUT, n + '.png'), develop(clean(im, { steps: 3, sl: 5 }), { ...LOOK, exposure: n === 'perto-lamp' ? 3.4 : 2.7, wb: n === 'perto-lamp' ? [0.88, 1, 1.35] : [0.94, 1, 1.12], sat: 0.8, glow: 0.05, grain: 0.035 })); continue }
  const im = await trace(room(SETS[n]), CAM, { w: Math.round(1040 * q), h: Math.round(1144 * q), spp, bounces: 7, clamp: 9 })
  keep(path.join(OUT, n + '.luz'), im); png(path.join(OUT, n + '.png'), develop(clean(im), LOOK))
}
