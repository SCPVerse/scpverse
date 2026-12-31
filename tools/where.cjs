// npm run where 096   Every place outside src/scp/096 that speaks of SCP-096, with the line, grouped by file. Before remaking or moving an SCP:
// what the other rooms say of it has to stay true. ALL=1 also shows the short summaries, the stories and the pages of the other SCPs.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), n = process.argv[2]?.padStart(3, '0')
if (!/^\d{3,4}$/.test(n ?? '')) { console.log('Diga o número: npm run where 096'); process.exit(1) }
const RE = new RegExp(`(?<![\\d.#-])(?:'${n}'|"${n}"|SCP-${n}|scp/${n}|play/${n}|tape/${n}|(?:scp|emblem|reel|room)${n})(?!\\d)`), all = !!process.env.ALL
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]))
const out = []; let hidden = 0
for (const f of [...walk(path.join(root, 'src')), ...walk(path.join(root, 'tools')).filter((x) => !/[\\/](out|jobs)[\\/]/.test(x))]) {
  const r = path.relative(root, f).replace(/\\/g, '/')
  if (!/\.(ts|css|cjs|mjs|py|json|md)$/.test(r) || r.startsWith(`src/scp/${n}/`) || /src\/scp\/all-|src\/MAP\.md/.test(r)) continue
  const hits = fs.readFileSync(f, 'utf8').split(/\r?\n/).flatMap((l, i) => { const m = RE.exec(l); return m ? [[i + 1, l.slice(Math.max(0, m.index - 40), m.index + 100).trim()]] : [] })
  if (!hits.length) continue
  if (!all && /src\/data\/short\/|src\/tales\/|src\/scp\/\d/.test(r)) { hidden += hits.length; continue }
  out.push([r, hits])
}
for (const [r, hits] of out) { console.log(`${r}  (${hits.length})`); for (const [i, l] of hits.slice(0, 3)) console.log(`    ${i}: ${l}`); if (hits.length > 3) console.log(`    … e mais ${hits.length - 3}: ${hits.slice(3, 15).map((h) => h[0]).join(', ')}`) }
console.log(`${out.length} arquivos fora de src/scp/${n}${hidden ? `; mais ${hidden} linhas em outros SCPs, contos e resumos (ALL=1 mostra)` : ''}`)
// what was already written about it outside this repository: the project folder is the one with BRIEF.md
let up = root
while (!fs.existsSync(path.join(up, 'BRIEF.md')) && path.dirname(up) !== up) up = path.dirname(up)
const notes = ['pesquisa/dossies', 'rotina/folhas', 'rotina/conferencia', 'pesquisa/falas'].flatMap((d) => { try { return fs.readdirSync(path.join(up, d)).filter((f) => new RegExp(`^${n}(?!\\d)`).test(f)).map((f) => path.join(up, d, f)) } catch { return [] } })
if (notes.length) console.log(`Já escrito sobre ele:\n${notes.map((f) => '    ' + f.replace(/\\/g, '/')).join('\n')}`)
