// Page styles stay loaded after the visitor leaves, so two pages that use the same short class name used to
// break each other. Every rule of a page's stylesheet is therefore tied to that page's root element.
// :where() adds no weight, so nothing else changes. Global sheets (base, monitor, page, menu, and the ones
// under src/ui) are left alone: their class names must be unique.
import type { AcceptedPlugin, Rule } from 'postcss'

/** Root class of each page's sheet. Without a line here: src/views/pages/scpNNN.css is .sp-NNN, src/views/read/rNNN.css
 *  is .rd-NNN, and a page on trial, src/views/prova/pvNNN.css or pvname.css, is .pv-NNN or .pv-name. */
const ROOTS: Record<string, string[]> = {
  archive: ['arq-page'], bench: ['bn'], cameras: ['cams-page'], compare: ['cmp'], create: ['mk'], credits: ['cred-page'], daily: ['day'], dispatch: ['dp'],
  factions: ['fx'], 'factions-a': ['fx'], 'factions-b': ['fx'], files: ['fl'], account: ['fl'], find: ['bo', 'ts', 'yr', 'mon'], 'find-board': ['fio'], first: ['fs'], cleaning: ['cln'], minute: ['mnt'], foundation: ['fnd-p'], mtf: ['mt'], owners: ['ow'], rooms: ['st'], walk: ['wlk'],
  scp173: ['p173'], watch: ['w2'], words: ['wd'], second: ['se'], seized: ['sz'], shift: ['sh'], site43: ['s43'], support: ['sup'], contact: ['ctt'], coverage: ['cov'], privacy: ['prv'], tapes: ['tp'], timeline: ['tl'], trails: ['trl'], known: ['knw'],
}
/** A state may sit on the page's root itself (.is-dark .lamp), so these rules get both readings. */
const STATE = /^\.(?:is|has|no)-[\w-]+/
/** Marks put on <html> or <body>, and things a page hangs outside its root. */
const OUTSIDE = /^(html|body|:root|\.calm\b|\.oh-|\.in-173|\.print-173|\.cur-on|\.micro-|\.is-chased|\.gate-open|\.rr-fx|\.fx-|\.mt-in\b)/

export function scope(): AcceptedPlugin {
  return {
    postcssPlugin: 'scpverse-scope',
    Once(sheet, { result }) {
      const name = (result.opts.from ?? '').replace(/\\/g, '/').split('?')[0].match(/src\/(?:styles|views)\/(?:.*\/)?([\w-]+)\.css$/)?.[1]
      const roots = name && (ROOTS[name] ?? (name.match(/^scp(\d+)/) ? [`sp-${name.match(/^scp(\d+)/)![1]}`] : name.match(/^r(\d+)/) ? [`rd-${name.match(/^r(\d+)/)![1]}`] : name.match(/^pv([a-z]+|\d+)/) ? [`pv-${name.match(/^pv([a-z]+|\d+)/)![1]}`] : null))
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
