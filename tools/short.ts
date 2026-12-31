// R13: the short summaries of src/data/short/, one language at a time. They are written and kept in both languages, side by
// side, and nobody reads both. They are served as data, in blocks: whoever opens one file downloads the summaries of the fifty
// numbers around it, and only the search, the index and the games of the index ask for all of them (see src/data/short-text.ts).
//   /data/short/en/30.json   →   { '1514': ['hook', 'rule'], … }
import { readFileSync } from 'node:fs'
import { posix } from 'node:path'
import ts from 'typescript'
import type { Plugin } from 'vite'

const DIR = 'src/data'
const LANGS = ['en', 'pt-BR']
type Row = [string, string, string, string]

/** Reads the files as they are: plain data, joined by short.ts. The ones of the folders of src/scp come by all-short.ts. */
export function shorts(): Record<string, Row> {
  const done = new Map<string, Record<string, unknown>>()
  const read = (name: string): Record<string, unknown> => {
    let out = done.get(name)
    if (out) return out
    done.set(name, (out = {}))
    const js = ts.transpileModule(readFileSync(`${name}.ts`, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText
    new Function('exports', 'require', js)(out, (p: string) => read(posix.join(posix.dirname(name), p)))
    return out
  }
  const all = read(`${DIR}/short/index`).SHORT as Record<string, Row> | undefined
  if (!all || Object.keys(all).length < 1000) throw new Error('short: src/data/short/index.ts has another shape now')
  return all
}
/** Fifty numbers to a file: an ordinary file of the index asks for one, about ten thousand letters, and not for all of them. */
export const blockOf = (id: string) => String(Math.floor(Number(id) / 50))
const cut = (r: Row, i: number): string[] => (r[i + 2] ? [r[i], r[i + 2]] : [r[i]])
/** Every file under data/short/: <language>/<block>.json, <language>/all.json and ids.json. */
export function shortFiles(): Map<string, string> {
  const out = new Map<string, string>()
  const all = Object.entries(shorts())
  out.set('ids.json', JSON.stringify(all.map(([n]) => n)))
  LANGS.forEach((l, i) => {
    const blocks: Record<string, Record<string, string[]>> = {}
    for (const [n, r] of all) (blocks[blockOf(n)] ??= {})[n] = cut(r, i)
    for (const b in blocks) out.set(`${l}/${b}.json`, JSON.stringify(blocks[b]))
    out.set(`${l}/all.json`, JSON.stringify(Object.fromEntries(all.map(([n, r]) => [n, cut(r, i)]))))
  })
  return out
}
export const short = (): Plugin => {
  let made: Map<string, string> | null = null
  return {
    name: 'scpverse-short',
    // only for a test server switched on before the blocks existed (short-text.ts); the built site has none of this
    resolveId: (id) => (id.startsWith('virtual:short/') ? `\0${id}` : undefined),
    load(id) {
      const l = LANGS.findIndex((x) => id === `\0virtual:short/${x}`)
      return l < 0 ? undefined : `export const TEXT = JSON.parse(${JSON.stringify(shortFiles().get(`${LANGS[l]}/all.json`))})`
    },
    generateBundle() {
      for (const [f, source] of shortFiles()) this.emitFile({ type: 'asset', fileName: `data/short/${f}`, source })
    },
    configureServer(server) {
      server.watcher.on('change', (f) => /[\\/](?:all-)?short(?:[\\/][\w-]+)?\.ts$/.test(f) && (made = null))
      server.middlewares.use('/data/short', (req, res) => {
        const text = (made ??= shortFiles()).get((req.url ?? '').split('?')[0].slice(1))
        res.statusCode = text ? 200 : 404
        res.setHeader('Content-Type', 'application/json')
        res.end(text ?? '{}')
      })
    },
  }
}
