// node tools/002/webp.mjs [part of a name]   Turns what tools/002 painted (rascunho/002/luz/*.png) into the pictures the page uses.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { OUT } from './galpao.mjs'
const { chromium } = createRequire(import.meta.url)(process.env.APPDATA + '/npm/node_modules/@playwright/cli/node_modules/playwright')
const here = path.dirname(fileURLToPath(import.meta.url)), TO = path.resolve(here, '../../src/views/pages/scp002-fotos'), only = process.argv[2]
const ROOM = ['vazia', 'antes', 'um', 'f-radio', 'f-books', 'hoje', 'perto-lamp', 'perto-rug', 'campo-com', 'campo-sem']
fs.mkdirSync(TO, { recursive: true })
const list = [...ROOM.map((n) => [n, n]), ...fs.readdirSync(OUT).filter((f) => /^g-(wide|tall)-.*\.png$/.test(f) && !/beltup/.test(f)).map((f) => [f.slice(0, -4), f.slice(2, -4)])].filter(([, n]) => !only || n.includes(only))
const b = await chromium.launch({ channel: 'chromium' }), p = await b.newPage(); let sum = 0
for (const [f, n] of list) {
  const png = path.join(OUT, f + '.png'); if (!fs.existsSync(png)) { console.log('falta', f); continue }
  const q = /campo/.test(n) ? 0.6 : /-(cage|bed|stand|walk|step|belt)/.test(n) ? 0.86 : /-b\d/.test(n) ? 0.74 : /-(d|w)\d/.test(n) ? 0.78 : 0.8
  const url = await p.evaluate(async ([s, q1]) => { const i = new Image(); i.src = s; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth; c.height = i.naturalHeight; c.getContext('2d').drawImage(i, 0, 0); return c.toDataURL('image/webp', q1) }, ['data:image/png;base64,' + fs.readFileSync(png).toString('base64'), q])
  const d = Buffer.from(url.split(',')[1], 'base64'); fs.writeFileSync(path.join(TO, n + '.webp'), d); sum += d.length
  if (process.env.V) console.log(n, Math.round(d.length / 1024))
}
await b.close()
const cuts = {}; for (const v of ['wide', 'tall']) { const f = path.join(OUT, `galpao-${v}.json`); if (fs.existsSync(f)) { const j = JSON.parse(fs.readFileSync(f)); cuts[v] = Object.fromEntries(Object.entries(j).filter(([, q]) => q.crop)) } }
fs.writeFileSync(path.resolve(TO, '../scp002-cuts.json'), JSON.stringify(cuts) + '\n')
console.log(list.length, 'imagens', Math.round(sum / 1024), 'KB')
