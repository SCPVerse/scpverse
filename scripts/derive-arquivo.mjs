// Round 10 (I7): the gallery copies of the SCP Wiki art, shown with <img> on the
// "Arquivo de Insígnias" page. Each file in arte-wiki/original/ becomes public/arquivo/<id>.svg
// with only safety cleaning: comments, editor metadata, scripts, event attributes and empty
// text go; anything pointing outside the file stops the build. Animated files also get a
// still copy (<id>-still.svg) for calm mode. Run: node scripts/derive-arquivo.mjs
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs'

const SRC = 'arte-wiki/original/'
const OUT = 'public/arquivo/'
mkdirSync(OUT, { recursive: true })

export const idOf = (f) => f.replace(/-icon\.svg$/, '').replace(/\.(svg|png)$/, '').toLowerCase()

function sanitize(svg, f) {
  let s = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<script[^>]*\/>/gi, '')
    .replace(/<metadata[^>]*\/>/gi, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/<sodipodi:namedview[^>]*\/>/gi, '')
    .replace(/<sodipodi:namedview[\s\S]*?<\/sodipodi:namedview>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '')
    .replace(/<text\b[^>]*>(?:\s|<tspan[^>]*>\s*<\/tspan>)*<\/text>/gi, '')
  const bad = [
    [/(?:\s|:)href\s*=\s*["'](?!#)/i, 'external href'],
    [/url\(\s*['"]?(?!#)/i, 'external url()'],
    [/@import|<image\b|<iframe|<embed|<object|<script|javascript:/i, 'unsafe element'],
  ].find(([re]) => re.test(s))
  if (bad) throw new Error(`${f}: ${bad[1]}`)
  return s
}

// The rest frame of each animated file (its own keyframes, held still). A file without an entry
// here stops the build, so a new animated file cannot ship a broken still copy.
const STILL = {
  are_we_cool_yet_logo_animatedsvg: '#BG *, #LOGO { animation: none !important; transform: translate(0px, 0px) !important; } #LOGO { opacity: 1 !important; }',
}

const animated = (s) => /@keyframes|<animate|animation-name|animation:/i.test(s)

for (const f of readdirSync(SRC)) {
  // three of the Sites were drawn as pictures: made smaller, with nothing inside but the picture. Needs ffmpeg
  if (f.endsWith('.png')) {
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', SRC + f, '-map_metadata', '-1', '-vf', "scale='min(320,iw)':-1:flags=lanczos", '-c:v', 'libwebp', '-quality', '88', `${OUT}${idOf(f)}.webp`])
    console.log(idOf(f).padEnd(40), 'made smaller')
  }
  if (!f.endsWith('.svg')) continue
  const src = readFileSync(SRC + f, 'utf8')
  const out = sanitize(src, f)
  const id = idOf(f)
  writeFileSync(OUT + id + '.svg', out)
  let note = out === src ? 'unchanged' : 'cleaned'
  if (animated(out)) {
    if (!STILL[id]) throw new Error(`${f}: animated, but no rest frame in STILL`)
    writeFileSync(OUT + id + '-still.svg', out.replace(/<\/style>/i, STILL[id] + '</style>'))
    note += ' + still'
  }
  console.log(id.padEnd(40), note)
}
