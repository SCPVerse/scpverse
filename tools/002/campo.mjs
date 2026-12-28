// node tools/002/campo.mjs [--q 1] [--spp 200]   The two photographs taken in Portugal: with the guards, and without.
import path from 'node:path'
import { trace } from './trace.mjs'
import { FIELD, field } from './field.mjs'
import { clean, develop, keep, png } from './post.mjs'
import { OUT } from './galpao.mjs'
const arg = process.argv.slice(2), opt = (k, d) => { const i = arg.indexOf('--' + k); return i < 0 ? d : +arg.splice(i, 2)[1] }, q = opt('q', 1), spp = opt('spp', 160)
for (const n of arg.length ? arg : ['com', 'sem']) { const im = await trace(field({ guards: n === 'com' }), FIELD, { w: Math.round(1040 * q), h: Math.round(1144 * q), spp, bounces: 4, clamp: 9 }); keep(path.join(OUT, `campo-${n}.luz`), im); png(path.join(OUT, `campo-${n}.png`), develop(clean(im), { exposure: 0.62, gray: [1.0, 0.965, 0.885], grain: 0.085, vig: 0.55, glow: 0.12, lift: 0.07, liftc: [0.9, 0.82, 0.68] })) }
