// U16 + A17, at build time only: one small real page per room and per SCP (link previews need a real
// address, crawlers never see what comes after #), and the service worker with this build's file list.
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import type { Plugin } from 'vite'
import { rooms, slug } from '../src/data/rooms'
import { paperHtml, privacy, terms } from '../src/data/legal'

/** Set SITE_URL when publishing (https://example.com/): pictures in previews need a full address. */
const SITE = (process.env.SITE_URL ?? '').replace(/\/?$/, '/')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
const tags = (title: string, line: string, pic: string, url: string) =>
  [`<meta property="og:type" content="website" />`, `<meta property="og:site_name" content="SCPVerse" />`, `<meta property="og:title" content="${esc(title)}" />`, `<meta property="og:description" content="${esc(line)}" />`,
    `<meta property="og:locale" content="pt_BR" />`, `<meta property="og:locale:alternate" content="en_US" />`, ...(SITE.length > 1 ? [`<meta property="og:url" content="${SITE}${url}" />`, `<link rel="canonical" href="${SITE}${url}" />`] : []),
    ...(pic ? [`<meta property="og:image" content="${SITE.length > 1 ? SITE : '/'}${pic}" />`, `<meta property="og:image:width" content="1200" />`, `<meta property="og:image:height" content="630" />`, `<meta name="twitter:card" content="summary_large_image" />`] : [])].join('\n    ')
const pic = (s: string) => (existsSync(`public/og/${s}.jpg`) ? `og/${s}.jpg` : existsSync('public/og/home.jpg') ? 'og/home.jpg' : '')

export function pages(): Plugin {
  return {
    name: 'scpverse-pages',
    apply: 'build',
    transformIndexHtml: (h) => h.replace('</head>', `  ${tags('SCPVerse', 'Um portal de fã do universo SCP: fichas, jogos e histórias. Cada SCP tem um mundo próprio.', pic('home'), '')}\n  </head>`),
    generateBundle(_, bundle) {
      for (const r of rooms) {
        const path = r.href.slice(2)
        if (!path) continue
        const up = '../'.repeat(path.split('/').length)
        const title = `${r.name['pt-BR']} · SCPVerse`
        this.emitFile({ type: 'asset', fileName: `${path}/index.html`, source: `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(r.line['pt-BR'])}." />
    ${tags(title, `${r.line['pt-BR']}.`, pic(slug(r.href)), `${path}/`)}
    <script>location.replace('${up}' + location.search + '${r.href}')</script>
    <noscript><meta http-equiv="refresh" content="0;url=${up}${r.href}" /></noscript>
  </head>
  <body><p><a href="${up}${r.href}">${esc(title)}</a></p></body>
</html>
` })
      }
      // read without JavaScript: these two have to be real pages (Google asks for it, and so does whoever wants to print them)
      const papers = [['privacidade', privacy, 'pt-BR', 'privacy'], ['termos', terms, 'pt-BR', 'terms'], ['privacy', privacy, 'en', 'privacidade'], ['terms', terms, 'en', 'termos']] as const
      for (const [path, which, L, other] of papers) this.emitFile({ type: 'asset', fileName: `${path}/index.html`, source: `<!doctype html>
<html lang="${L}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${which[L].title} · SCPVerse</title>
    <meta name="description" content="${esc(which[L].lead)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <style>body{margin:0;background:#2f6b57;color:#1c2a24;font:18px/1.55 system-ui,sans-serif}main{max-width:760px;margin:0 auto;padding:clamp(20px,5vw,56px);background:#fbf8ec}h1{font-size:2.6rem;line-height:1.05}h2{margin-top:2.2em;line-height:1.2}a{color:#155a8a;font-weight:600;overflow-wrap:anywhere}nav a{display:inline-block;padding:10px 18px 10px 0}.tb{overflow-x:auto}table{border-collapse:collapse;min-width:560px}th{text-align:left}th,td{padding:10px 14px 10px 0;border-bottom:1px solid #cfd3bf;vertical-align:top}</style>
  </head>
  <body><main><nav><a href="/">SCPVerse</a><a href="/${other}/" hreflang="${L === 'en' ? 'pt-BR' : 'en'}">${L === 'en' ? 'Em português' : 'In English'}</a><a href="/${which === privacy ? (L === 'en' ? 'terms' : 'termos') : L === 'en' ? 'privacy' : 'privacidade'}/">${(which === privacy ? terms : privacy)[L].title}</a></nav>${paperHtml(which[L], L)}</main></body>
</html>
` })
      // an address typed without the # (scpverse.com/credits) goes to its place; one that leads nowhere finds the lost page
      this.emitFile({ type: 'asset', fileName: '404.html', source: `<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>SCPVerse</title>
    <script>location.replace('/' + location.search + '#' + location.pathname.replace(/\\/$/, ''))</script>
  </head>
  <body><p><a href="/">SCPVerse</a></p></body>
</html>
` })
      const entry = Object.values(bundle).find((f) => f.type === 'chunk' && f.isEntry)
      // the home page is a file of its own: kept from the first visit, so the site opens without internet
      const at = (f: string) => { const c = bundle[f]; return c?.type === 'chunk' ? c : undefined }
      const home = Object.values(bundle).find((f) => f.type === 'chunk' && f.moduleIds.some((m) => m.replace(/\\/g, '/').endsWith('src/views/monitor.ts')))
      const seen = new Set<string>()
      // a piece made only of styles is dropped at the end of the build: naming it here would stop the whole install
      const onlyCss = (f: string) => !!at(f)?.moduleIds.length && at(f)!.moduleIds.every((m) => /\.css(\?|$)/.test(m))
      const need = (f?: string) => { if (!f || seen.has(f)) return; if (!onlyCss(f)) seen.add(f); at(f)?.viteMetadata?.importedCss?.forEach((c) => seen.add(c)); at(f)?.imports.forEach(need) }
      need(entry?.fileName)
      need(home?.fileName)
      const first = [...seen]
      const core = ['./', 'favicon.svg', 'app.webmanifest', 'app-192.png', ...first, 'fonts/sofia-sans-latin.woff2', 'fonts/sofia-sans-extra-condensed-latin.woff2', 'fonts/martian-mono-latin.woff2', 'fonts/archivo-latin.woff2']
      const v = createHash('sha256').update(Object.keys(bundle).sort().join()).digest('hex').slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync('tools/sw.js', 'utf8').replace('__VERSION__', v).replace('__CORE__', JSON.stringify(core)) })
    },
  }
}
