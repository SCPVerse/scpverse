// The folders of src/scp, one for each SCP: writes the seven lists the site reads them by (src/scp/all-*.ts), and stops the build when a
// folder is wrong or a list is old. `npm run lists` writes them; `npm run dev` and `npm run build` do it by themselves.
// Written to files, and not made up on the spot, because three readers need them: the browser, tools/pages.ts and tools/short.ts in Node.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'

const ROOT = resolve(import.meta.dirname ?? '.', '..')
const root = existsSync(join(ROOT, 'src/scp')) ? ROOT : process.cwd()
const KINDS = { data: 'Data', card: 'Card', archive: 'Archive', emblem: 'Emblem', stamp: 'Stamp', tape: 'Tape', short: 'Short' } as const
/** What a folder that was made or remade from the original file has to have. original.md is what says it was. */
const REMADE = ['data.ts', 'card.ts', 'NOTES.md', 'check.cjs']
/** The lists that read the folders. What is said about an SCP with a folder is said there, and never here. */
const OLD = ['src/data/rooms.ts', 'src/data/acs.ts', 'src/data/alias.ts', 'src/data/care.ts', 'src/data/clearance.ts', 'src/data/emblems.ts', 'src/data/emblems-loved.ts', 'src/data/emblems-loved-b.ts', 'src/data/stamps.ts', 'src/ui/play-things.ts', 'src/views/tapes/cassette.ts']

export const folders = (): string[] => readdirSync(join(root, 'src/scp'), { withFileTypes: true }).filter((d) => d.isDirectory() && /^\d{3,4}$/.test(d.name)).map((d) => d.name).sort((a, b) => +a - +b)
const list = (kind: keyof typeof KINDS): string => {
  const has = folders().filter((n) => existsSync(join(root, `src/scp/${n}/${kind}.ts`))), type = KINDS[kind]
  return `// Made by tools/folders.ts from the folders beside it. Do not edit: npm run lists\nimport type { ${type} } from './kinds'\n${has.map((n) => `import { ${kind} as s${n} } from './${n}/${kind}'\n`).join('')}\nexport const ${kind.toUpperCase()}: Record<string, ${type}> = {${has.length ? '\n' : ''}${has.map((n) => `  '${n}': s${n},\n`).join('')}}\n`
}
const file = (kind: string) => join(root, `src/scp/all-${kind}.ts`)
const now = (kind: string) => (existsSync(file(kind)) ? readFileSync(file(kind), 'utf8').replace(/\r\n/g, '\n') : '')

const text = (n: string, f: string) => readFileSync(join(root, `src/scp/${n}/${f}`), 'utf8')
/** What is wrong with the folders, in words. Empty: nothing. */
export function faults(): string[] {
  const out: string[] = []
  const old = [...OLD, ...readdirSync(join(root, 'src/data/short')).map((f) => `src/data/short/${f}`)].map((f) => [f, readFileSync(join(root, f), 'utf8')] as const)
  const shelf = readFileSync(join(root, 'src/data/tapes.ts'), 'utf8')
  for (const n of folders()) {
    const has = (f: string) => existsSync(join(root, `src/scp/${n}/${f}`))
    if (has('page.ts') === has('read.ts')) out.push(`src/scp/${n} needs one of the two: page.ts (a page with a game) or read.ts (a page to read)`)
    if (has('page.ts') && !(has('data.ts') && has('card.ts') && /\bscp: /.test(text(n, 'data.ts')) && /\broom: /.test(text(n, 'data.ts')))) out.push(`src/scp/${n} has a game, so it needs data.ts, with scp and room, and card.ts`)
    if (has('tape.ts') !== shelf.includes(`'${n}'`)) out.push(has('tape.ts') ? `src/scp/${n} has a tape.ts, and src/data/tapes.ts does not say where it stands on the shelf` : `src/data/tapes.ts has ${n}, and there is no src/scp/${n}/tape.ts`)
    // the blanks that tools/new.cjs leaves
    const blank = readdirSync(join(root, `src/scp/${n}`)).filter((f) => /\.(ts|md|cjs|css)$/.test(f) && text(n, f).includes('FALTA:'))
    if (blank.length) out.push(`src/scp/${n} still has FALTA: in ${blank.join(', ')}`)
    if (has('original.md')) for (const f of REMADE) if (!has(f)) out.push(`src/scp/${n} has an original.md, so it needs a ${f} too`)
    for (const [f, said] of old) if (new RegExp(`(?:^\\s*|[{,]\\s*)'${n}':`, 'm').test(said)) out.push(`SCP-${n} has a folder and ${f} still has a line of its own for it`)
  }
  return out
}
export const write = () => { for (const k of Object.keys(KINDS) as (keyof typeof KINDS)[]) if (now(k) !== list(k)) writeFileSync(file(k), list(k)) }

export const scpFolders = (): Plugin => ({
  name: 'scpverse-folders',
  buildStart() {
    const bad = faults(), stale = (Object.keys(KINDS) as (keyof typeof KINDS)[]).filter((k) => now(k) !== list(k))
    if (stale.length) bad.push(`src/scp/all-${stale.join('.ts, all-')}.ts: a folder changed after the list was made. npm run lists`)
    if (bad.length) this.error(bad.join('\n'))
  },
})

if (process.argv[1] && resolve(process.argv[1]) === resolve(import.meta.filename ?? '')) {
  write()
  const bad = faults()
  if (bad.length) { console.error(bad.join('\n')); process.exit(1) }
}
