// R3: how long each page to read takes, counted from its own words when the site is built, so a new page says its time by itself.
//   import { WORDS_IN } from 'virtual:minutes'   →   { '585': 515, … } words of the Portuguese text
// The count is of every sentence written x('en', 'pt') in the folder of a page to read; about a fifth of them (credits, labels of a
// drawing, what the settings panel says) is never read on the way, measured on the 27 pages of 28/12/2026 with a browser.
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import ts from 'typescript'
import type { Plugin } from 'vite'

const DIR = 'src/scp'
/** What the folder of a page to read also has and nobody reads on the way: its drawing in the Site, its tape, its lists. */
const NOT = /^(room|tape|cover|front.*|data|card|marks|short)\.ts$/
const ID = 'virtual:minutes'
const SEEN = 0.8
const text = (n?: ts.Node): string => (!n ? '' : ts.isStringLiteralLike(n) ? n.text : ts.isTemplateExpression(n) ? [n.head.text, ...n.templateSpans.map((s) => s.literal.text)].join(' ') : '')
const count = (s: string) => (s.replace(/<[^>]*>/g, ' ').match(/[\p{L}\d]+/gu) ?? []).length

export function wordsIn(): Record<string, number> {
  const out: Record<string, number> = {}
  for (const at of readdirSync(DIR).filter((n) => existsSync(`${DIR}/${n}/read.ts`)).flatMap((n) => readdirSync(`${DIR}/${n}`).filter((f) => f.endsWith('.ts') && !NOT.test(f)).map((f) => [n, f]))) {
    const [id, f] = at
    let n = 0
    const walk = (k: ts.Node) => {
      if (ts.isCallExpression(k) && ts.isIdentifier(k.expression) && k.expression.text.length < 4 && k.arguments.length === 2 && text(k.arguments[0])) n += count(text(k.arguments[1]))
      ts.forEachChild(k, walk)
    }
    walk(ts.createSourceFile(f, readFileSync(`${DIR}/${id}/${f}`, 'utf8'), ts.ScriptTarget.Latest))
    out[id] = (out[id] ?? 0) + n
  }
  for (const id in out) out[id] = Math.round(out[id] * SEEN)
  return out
}
export const minutes = (): Plugin => ({
  name: 'scpverse-minutes',
  resolveId: (id) => (id === ID ? `\0${ID}` : undefined),
  load: (id) => (id === `\0${ID}` ? `export const WORDS_IN = ${JSON.stringify(wordsIn())}` : undefined),
})
