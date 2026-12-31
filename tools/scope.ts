// Page styles stay loaded after the visitor leaves, so two pages that use the same short class name used to
// break each other. Every rule of a page's stylesheet is therefore tied to that page's root element.
// :where() adds no weight, so nothing else changes. Global sheets (base, monitor, page, menu, and the ones
// under src/ui) are left alone: their class names must be unique.
import type { AcceptedPlugin, Rule } from 'postcss'

/** The first line of every sheet of a page says whose it is: `/* root: .sp-096 *\/`, or `/* root: everywhere *\/` for the few that dress
 *  something the site draws outside the page (a cover, a sticker). The build stops right here when the line is missing. */
export const HEAD = /^\s*\/\* root: ([^;*]+?)(?:; night: ([\w-]+))? \*\//
/** A state may sit on the page's root itself (.is-dark .lamp), so these rules get both readings. */
const STATE = /^\.(?:is|has|no)-[\w-]+/
/** Marks put on <html> or <body>, and things a page hangs outside its root. */
const OUTSIDE = /^(html|body|:root|\.calm\b|\.oh-|\.in-173|\.print-173|\.cur-on|\.micro-|\.is-chased|\.gate-open|\.rr-fx|\.fx-|\.mt-in\b)/

export function scope(): AcceptedPlugin {
  return {
    postcssPlugin: 'scpverse-scope',
    Once(sheet) {
      const said = HEAD.exec(sheet.source?.input.css ?? '')?.[1]
      const file = sheet.source?.input.file?.replace(/\\/g, '/') ?? ''
      if (!said && /\/src\/(scp|views|trials)\//.test(file)) throw new Error(`${file.replace(/^.*\/src\//, 'src/')}: the first line has to say where it holds, /* root: .sp-096 */ or /* root: everywhere */ (tools/scope.ts)`)
      const roots = said && said !== 'everywhere' ? said.split(' ').map((r) => r.slice(1)) : null
      if (!roots) return
      // every root is a child of #app, which tells it from an inner element with the same short name
      const at = '#app > '
      const inRoot = new RegExp(`\\.(${roots.join('|')})(?![\\w-])`)
      const pre = `:where(${roots.map((r) => `${at}.${r}`).join(', ')})`
      sheet.walkRules((r: Rule) => {
        if (r.parent?.type === 'atrule' && /keyframes$/.test((r.parent as unknown as { name: string }).name)) return
        r.selectors = r.selectors.flatMap((s) => (inRoot.test(s) ? [s.replace(inRoot, (m) => `${m}:where(#app > *)`)] : OUTSIDE.test(s) ? [s] : STATE.test(s) ? [`${pre} ${s}`, s.replace(STATE, (m) => `${m}${pre}`)] : [`${pre} ${s}`]))
      })
    },
  }
}
