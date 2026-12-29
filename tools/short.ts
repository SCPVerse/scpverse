// R13: the short summaries of src/data/short*.ts, one language at a time. They are written and kept in both languages, side by
// side, and nobody reads both: half of the heaviest file of the site was never used by whoever downloaded it.
//   import { TEXT } from 'virtual:short/en'   →   { '1514': ['hook', 'rule'], … }      (see src/data/short-text.ts)
import { readdirSync, readFileSync } from 'node:fs'
import ts from 'typescript'
import type { Plugin } from 'vite'

const DIR = 'src/data'
const LANGS = ['en', 'pt-BR']
type Row = [string, string, string, string]
const files = () => readdirSync(DIR).filter((f) => /^short(-\d+)?\.ts$/.test(f))

/** Reads the files as they are: plain data, joined by short.ts. */
export function shorts(): Record<string, Row> {
  const done = new Map<string, Record<string, unknown>>()
  const read = (name: string): Record<string, unknown> => {
    let out = done.get(name)
    if (out) return out
    done.set(name, (out = {}))
    const js = ts.transpileModule(readFileSync(`${DIR}/${name}.ts`, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
    new Function('exports', 'require', js)(out, (p: string) => read(p.replace(/^\.\//, '')))
    return out
  }
  const all = read('short').SHORT as Record<string, Row> | undefined
  if (!all || Object.keys(all).length < 1000) throw new Error('short: src/data/short.ts has another shape now')
  return all
}
export const short = (): Plugin => ({
  name: 'scpverse-short',
  resolveId: (id) => (id.startsWith('virtual:short/') ? `\0${id}` : undefined),
  load(id) {
    const i = LANGS.findIndex((l) => id === `\0virtual:short/${l}`)
    if (i < 0) return
    for (const f of files()) this.addWatchFile(`${process.cwd().replace(/\\/g, '/')}/${DIR}/${f}`)
    // a string that is parsed when it arrives opens faster on a phone than the same thing written as code
    return `export const TEXT = JSON.parse(${JSON.stringify(JSON.stringify(Object.fromEntries(Object.entries(shorts()).map(([n, r]) => [n, r[i + 2] ? [r[i], r[i + 2]] : [r[i]]]))))})`
  },
})
