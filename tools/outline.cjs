// npm run outline 1313 [src/views/night/room.ts …]   The index of large files: what is inside, line by line, so that only the part that matters is
// read. Give the number of an SCP (its files over 400 lines) or a file. A page is often one long function whose parts share the same state:
// this lists the sections and the functions inside it. MIN=1 also shows the short ones.
const fs = require('fs'), path = require('path'), ts = require('typescript')
const root = path.join(__dirname, '..'), min = +process.env.MIN || 6, asked = process.argv.slice(2)
if (!asked.length) { console.log('Diga o número de um SCP ou um arquivo: npm run outline 1313'); process.exit(1) }
const files = asked.flatMap((a) => {
  const dir = path.join(root, 'src/scp', a.padStart(3, '0'))
  if (!fs.existsSync(dir)) return fs.existsSync(path.join(root, a)) ? [a] : (console.log(`não existe: ${a}`), [])
  const all = fs.readdirSync(dir).filter((f) => f.endsWith('.ts')).map((f) => [`src/scp/${path.basename(dir)}/${f}`, fs.readFileSync(path.join(dir, f), 'utf8').split('\n').length]).sort((x, y) => y[1] - x[1])
  const big = all.filter(([, n]) => n > 400)
  return (big.length ? big : all.slice(0, 1)).map(([f]) => f)
})
for (const file of files) {
  const text = fs.readFileSync(path.join(root, file), 'utf8'), sf = ts.createSourceFile(file, text, 99, true), lines = text.split(/\r?\n/)
  const at = (p) => sf.getLineAndCharacterOfPosition(p).line + 1, rows = []
  lines.forEach((l, i) => { const m = /^(\s*)\/\/ ?-{4,}\s*(.+?)\s*-*$/.exec(l); if (m) rows.push([i + 1, 0, m[1].length / 2, `—— ${m[2]}`]) })
  /** A function, whatever way it is written: function a() {}, const a = () => {}, const a = useful(() => {}), a() {} in a class. */
  const long = (n) => at(n.getEnd()) - at(n.getStart()) + 1
  const row = (n, name, depth) => long(n) >= min && rows.push([at(n.getStart()), at(n.getEnd()), depth, name])
  const walk = (list, depth) => list.forEach((s) => {
    const inside = (body) => body && long(s) > 60 && walk(ts.isBlock(body) ? body.statements : [], depth + 1)
    if (ts.isFunctionDeclaration(s)) { row(s, `${s.name?.text ?? 'default'}()`, depth); inside(s.body) }
    else if (ts.isClassDeclaration(s)) { row(s, `class ${s.name?.text}`, depth); s.members.forEach((m) => m.body && row(m, `${m.name?.getText() ?? 'constructor'}()`, depth + 1)) }
    else if (ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s)) row(s, `type ${s.name.text}`, depth)
    else if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) {
      let v = d.initializer
      while (v && (ts.isAsExpression(v) || ts.isParenthesizedExpression(v))) v = v.expression
      const fn = v && (ts.isArrowFunction(v) || ts.isFunctionExpression(v))
      row(s, `${d.name.getText().replace(/\s+/g, ' ').slice(0, 50)}${fn ? '()' : ''}`, depth)
      if (fn) inside(v.body)
    }
    else if (ts.isExpressionStatement(s) || ts.isReturnStatement(s)) row(s, lines[at(s.getStart()) - 1].trim().slice(0, 70), depth)
  })
  walk(sf.statements, 0)
  console.log(`\n${file} · ${lines.length} linhas`)
  for (const [a, b, d, name] of rows.sort((x, y) => x[0] - y[0] || y[1] - x[1])) console.log(`${(b ? `${a}-${b}` : `${a}`).padStart(10)}  ${'  '.repeat(d)}${name}`)
}
