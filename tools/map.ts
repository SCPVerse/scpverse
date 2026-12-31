// npm run map   Writes src/MAP.md: every address of the site and the folder it opens, and what each file outside src/scp is for, taken from the
// first line of the file itself. `npm run lists`, `npm run dev` and `npm run build` write it too, so it is as old as the last of these at most.
// Read it before searching. Without src/trials (the public copy leaves it out) that part is empty.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = resolve(import.meta.dirname ?? '.', '..'), src = join(root, 'src')
const read = (f: string) => readFileSync(join(src, f), 'utf8').replace(/\r\n/g, '\n')
/** The first sentence a file says about itself. */
const says = (f: string): string => {
  const lines = read(f).split('\n'), at = lines.findIndex((l) => /^\s*(\/\/|\/\*)/.test(l))
  if (at < 0 || at > 14) return ''
  let s = ''
  for (const l of lines.slice(at, at + 4)) { if (!/^\s*(\/\/|\/?\*)/.test(l)) break; s += ' ' + l.replace(/^\s*(\/\/|\/\*\*?|\*)\s?/, '').replace(/\*\/.*$/, '').trim() }
  s = s.trim().replace(/\|/g, '/')
  const end = s.search(/[.:;](?= [A-Z`(]|$)/)
  s = end > 24 ? s.slice(0, end) : s
  return s.length > 130 ? `${s.slice(0, 127).replace(/\s+\S*$/, '')}…` : s
}
const table = (dir: string) => readdirSync(join(src, dir)).filter((f) => f.endsWith('.ts') && !f.startsWith('all-')).map((f) => `- \`${f}\` ${says(join(dir, f))}`.trimEnd()).join('\n')

export function map(): string {
  const main = read('main.ts'), rows = [...main.matchAll(/^ {4}'(\/[\w/-]*\*?)': .*?import\('\.\/(views\/[\w-]+)'\)/gm)]
  const by = new Map<string, string[]>()
  for (const [, at, dir] of rows) by.set(dir, [...(by.get(dir) ?? []), at])
  const views = readdirSync(join(src, 'views')).filter((d) => existsSync(join(src, 'views', d, 'index.ts')))
  const dirs = views.map((d) => {
    const more = readdirSync(join(src, 'views', d)).filter((f) => f.endsWith('.ts') && f !== 'index.ts')
    return `### views/${d} · ${(by.get(`views/${d}`) ?? ['no address of its own']).map((a) => (a.startsWith('/') ? `\`${a}\`` : a)).join(', ')}\n${says(`views/${d}/index.ts`)}\n${more.map((f) => `- \`${f}\` ${says(`views/${d}/${f}`)}`.trimEnd()).join('\n')}`.trimEnd()
  })
  const scps = readdirSync(join(src, 'scp')).filter((d) => /^\d+$/.test(d)), games = scps.filter((n) => existsSync(join(src, 'scp', n, 'page.ts')))
  return `<!-- Written by tools/map.ts. Do not edit: npm run map -->
# Where everything is

An SCP lives whole in \`src/scp/<number>/\` (rules in \`src/scp/README.md\`): ${games.length} with a game (\`page.ts\`, cover at \`/scp/N\`, game at \`/play/N\`) and ${scps.length - games.length} to read (\`read.ts\`, at \`/scp/N\`). \`npm run where 096\` lists every place outside its folder that speaks of it.

## Rooms
${dirs.join('\n\n')}

## src
${table('.')}

## src/ui: pieces used by many pages
${table('ui')}

## src/data: lists and rules
${table('data')}
- \`short/\` short summaries of files with no page here, one array for each batch

## src/audio
${table('audio')}

## src/trials: only while developing, at \`/prova/<folder>\`
${(existsSync(join(src, 'trials')) ? readdirSync(join(src, 'trials')) : []).map((d) => `- \`${d}/\` ${says(`trials/${d}/index.ts`)}`.trimEnd()).join('\n')}
`
}
export const writeMap = () => { const f = join(src, 'MAP.md'), now = existsSync(f) ? readFileSync(f, 'utf8').replace(/\r\n/g, '\n') : ''; const m = map(); if (m !== now) writeFileSync(f, m) }
if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename ?? '')) writeMap()
