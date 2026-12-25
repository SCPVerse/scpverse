// Builds the site copies of the SCP Wiki art (rounds 9 and 10) from the untouched originals
// in arte-wiki/original/. Each copy is "modificado pelo SCPVerse": scripts, styles, ids and
// editor metadata are removed, and the two inks are turned into classes so the site can
// recolour them (ins-d = the dark ink, ins-l = the light fill). Run: node scripts/derive-insignias.mjs
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'

const SRC = 'arte-wiki/original/'
const OUT = 'src/insignias/'
mkdirSync(OUT, { recursive: true })

const DARK = /^#(010101|000000|000)$/i
const LIGHT = /^#(ffffff|fff)$/i

function inkClass(color) {
  if (DARK.test(color)) return 'ins-d'
  if (LIGHT.test(color)) return 'ins-l'
  if (color === 'none') return null
  throw new Error('unexpected colour ' + color)
}

function cleanIcon(svg) {
  const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1]
  if (!vb) throw new Error('no viewBox')
  const classes = {}
  for (const m of svg.matchAll(/\.(st\d+)\{fill:(#[0-9a-f]{3,6});?\}/gi)) classes[m[1]] = m[2]
  let body = svg
    .replace(/<\?xml[\s\S]*?\?>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<svg[\s\S]*?>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/class="(st\d+)"/g, (_, c) => (classes[c] ? `fill="${classes[c]}"` : ''))
    .replace(/\s(id|xml:space|enable-background)="[^"]*"/g, '')
    .replace(/fill="([^"]+)"/g, (_, c) => {
      const k = inkClass(c)
      return k ? `class="${k}"` : 'fill="none"'
    })
    .replace(/\s+/g, ' ')
    .replace(/> </g, '><')
    .trim()
  if (/<(script|style|image|foreignObject|use)\b|on[a-z]+=|href=/i.test(body)) throw new Error('unsafe markup left')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" class="ins" aria-hidden="true" focusable="false">${body}</svg>\n`
}

function cleanLogo(svg) {
  const paths = [...svg.matchAll(/<path\s[^>]*?\bd="(m 1[^"]+)"[^>]*\/>/g)].map((m) => m[1])
  if (paths.length !== 2) throw new Error('expected the two logo paths, got ' + paths.length)
  const tr = (svg.match(/id="layer1"\s+transform="([^"]+)"/) || [])[1]
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 298.13297 298.13812" class="ins ins-logo" aria-hidden="true" focusable="false"><g transform="${tr}"><path class="logo-ring" d="${paths[0]}"/><path class="logo-core" d="${paths[1]}"/></g></svg>\n`
}

// Only the pieces the interface recolours. The rest keep their own colours and have just the
// gallery copy (derive-arquivo.mjs).
const RECOLOURED = new Set(
  ['scp-logo', 'safe', 'euclid', 'keter', 'dark', 'vlam', 'keneq', 'ekhi', 'amida', 'notice', 'caution', 'warning', 'danger', 'critical', 'neutralized', 'thaumiel'].map((n) => n + '.svg'),
)

for (const f of readdirSync(SRC)) {
  if (!f.endsWith('.svg')) continue
  if (!RECOLOURED.has(f.replace(/-icon\.svg$/, '.svg'))) continue
  const svg = readFileSync(SRC + f, 'utf8')
  const out = f === 'scp-logo.svg' ? cleanLogo(svg) : cleanIcon(svg)
  writeFileSync(OUT + f.replace(/-icon\.svg$/, '.svg'), out)
  console.log(f.padEnd(22), svg.length, '->', out.length)
  // the tab icon before the app starts (the app then swaps it: amber, red during an alert)
  if (f === 'scp-logo.svg') writeFileSync('public/favicon.svg', out.replace('class="ins ins-logo" aria-hidden="true" focusable="false"', 'fill="#ffb547"'))
}
