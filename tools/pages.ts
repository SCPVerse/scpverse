// U16 + A17, at build time only: one real page per room and per SCP, with its own title and picture (whoever makes a link
// preview does not run the site), and the service worker with this build's file list.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { Plugin } from 'vite'
import { placeName, rooms, slug } from '../src/data/rooms'
import { paperHtml, privacy, terms } from '../src/data/legal'
import { blockOf, shorts } from './short'

/** Set SITE_URL when publishing (https://example.com/): pictures in previews need a full address. */
const SITE = (process.env.SITE_URL ?? '').replace(/\/?$/, '/')
const up = (s: string) => s[0].toUpperCase() + s.slice(1)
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
    transformIndexHtml: (h) => h.replace('</head>', `  ${tags('SCPVerse: entre na Fundação SCP', 'Um lugar onde você entra nos SCPs, em vez de só ler sobre eles. Mais de 100 têm página própria, com jogo ou cena. Site de fã, de graça e sem anúncios.', pic('home'), '')}\n  </head>`),
    generateBundle(_, bundle) {
      // read without JavaScript: these two have to be real pages (Google asks for it, and so does whoever wants to print them)
      const papers = [['privacidade', privacy, 'pt-BR', 'privacy'], ['termos', terms, 'pt-BR', 'terms']] as const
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
      const core = ['/', 'favicon.svg', 'app.webmanifest', 'app-192.png', ...first, 'fonts/sofia-sans-latin.woff2', 'fonts/sofia-sans-extra-condensed-latin.woff2', 'fonts/martian-mono-latin.woff2', 'fonts/archivo-latin.woff2']
      const v = createHash('sha256').update(Object.keys(bundle).sort().join()).digest('hex').slice(0, 10)
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: readFileSync('tools/sw.js', 'utf8').replace('__VERSION__', v).replace('__CORE__', JSON.stringify(core)) })
    },
    // Every page gets the whole site under its own address (/scp/173 is scp/173.html), with its own title, line and picture.
    // An address that is not here (/scp/5000) opens index.html, and the site finds the page by itself.
    writeBundle(o) {
      const dir = o.dir ?? 'dist'
      const home = readFileSync(`${dir}/index.html`, 'utf8')
      const [from, to] = [home.indexOf('<title>'), home.indexOf('</title>')]
      if (from < 0 || !home.includes('<div id="app"></div>')) throw new Error('pages: index.html has another shape now')
      const bare = `${home.slice(0, from)}${home.slice(to + 8)}`.replace(/<meta (?:property="og:|name="twitter:|name="description")[^>]*>\s*|<link rel="canonical"[^>]*>\s*/g, '')
      const write = (path: string, title: string, line: string, p: string, inside = '', own = path) => {
        mkdirSync(dirname(`${dir}/${path}`), { recursive: true })
        writeFileSync(`${dir}/${path}.html`, bare.replace('</head>', () => `  <title>${esc(title)}</title>\n    <meta name="description" content="${esc(line)}" />\n    ${tags(title, line, p, own)}\n  </head>`).replace('<div id="app"></div>', () => `<div id="app">${inside}</div>`))
      }
      for (const r of rooms) if (r.href !== '/') write(r.href.slice(1), `${r.name['pt-BR']} · SCPVerse`, `${r.line['pt-BR']}.`, pic(slug(r.href)))
      // the game behind a cover: whoever copies its address sends the picture and the name of that SCP. For a search it is the page itself
      for (const r of rooms) {
        const n = /^\/scp\/(\d+)$/.exec(r.href)?.[1]
        if (n && !['2521', '055'].includes(n)) write(`play/${n}`, `${r.name['pt-BR']} · SCPVerse`, `${r.line['pt-BR']}.`, pic(slug(r.href)), '', `scp/${n}`)
      }
      // pages to read: the name and the line come from the file itself, which only the browser can run
      for (const f of readdirSync('src/views/read')) {
        const n = /^r(\d+)\.ts$/.exec(f)?.[1]
        if (!n || existsSync(`${dir}/scp/${n}.html`)) continue
        const s = readFileSync(`src/views/read/${f}`, 'utf8')
        const pt = (k: string) => new RegExp(`^ {2,4}${k}: x\\('(?:[^'\\\\]|\\\\.)*',\\s*'((?:[^'\\\\]|\\\\.)*)'`, 'm').exec(s)?.[1].replace(/\\(.)/g, '$1')
        const [name, hook] = [pt('name'), pt('hook')]
        if (!name || !hook) throw new Error(`pages: src/views/read/${f} has no name or hook that can be read here`)
        write(`scp/${n}`, `SCP-${n}, ${name} · SCPVerse`, hook, pic(`scp-${n}`))
      }
      const doors: [string, string][] = [['first', 'Nunca ouviu falar? Quatro frases curtas dizem o que é a Fundação SCP, e três portas mostram por onde começar.'], ['known', 'Jogo, vídeo ou filme: veja que SCPs você já conhece e o que o texto original conta de diferente.'], ['words', 'Keter, amnéstico, O5, cânone: o que cada palavra da Fundação SCP quer dizer, em uma frase cada.'], ['foundation', 'O que é a Fundação SCP, o que é uma ficha, o que as classes dizem e quem escreve tudo isso. Em uma página curta.'], ['rooms', 'Todas as salas do site: fichas, jogos, histórias e páginas de cada SCP.'], ['mtf', 'As Forças-Tarefa Móveis, uma a uma, com o brasão e a função de cada equipe.'], ['credits', 'Quem escreveu cada ficha, de onde vem cada som e o que é do SCPVerse.'], ['coverage', 'O que já tem página no site e o que ainda falta.'], ['support', 'O SCPVerse é de graça e continua de graça. Veja como ajudar a manter o site no ar, se você quiser.'], ['contact', 'Conte um problema, uma ideia ou um erro. Não precisa de conta.'], ['notice', 'O que tem de pesado no site e como ajustar antes de entrar.']]
      for (const [path, line] of doors) if (!existsSync(`${dir}/${path}.html`)) write(path, `${up(placeName(`/${path}`, 'pt-BR') ?? 'SCPVerse')} · SCPVerse`, line, pic(path))
      for (const [path, which] of [['privacy', privacy], ['terms', terms]] as const) write(path, `${which['pt-BR'].title} · SCPVerse`, which['pt-BR'].lead, pic('home'), `<noscript><main lang="en">${paperHtml(which.en, 'en')}</main></noscript>`)
      // B1: the other files, close to ten thousand, have no file of their own here. servidor/src/pages.ts writes their address, name
      // and line into this shell, a block of fifty at a time, and answers 404 to an address that is nobody's
      const CLS = ['Safe', 'Euclid', 'Keter', 'Thaumiel', 'Apollyon', 'Archon', 'Neutralized', 'Explained', 'Decommissioned', 'Pending', 'Esoteric']
      const text = shorts(), blocks: Record<string, Record<string, [string, string]>> = {}
      for (const [n, en, cls, , , , , , , ptName] of (JSON.parse(readFileSync('public/data/files.json', 'utf8')) as { rows: [string, string, number, unknown, unknown, unknown, unknown, unknown, unknown, string | 0][] }).rows) {
        const name = ptName || en
        ;(blocks[blockOf(n)] ??= {})[n] = [`${name ? `SCP-${n}, ${name}` : `SCP-${n}`} · SCPVerse`, text[n]?.[1] ?? `Ficha do SCP-${n}${CLS[cls] ? `, da classe ${CLS[cls]}` : ''}: quem escreveu, avisos de conteúdo, SCPs ligados e o caminho para o texto original.`]
      }
      mkdirSync(`${dir}/data/cards`, { recursive: true })
      for (const b in blocks) writeFileSync(`${dir}/data/cards/${b}.json`, JSON.stringify(blocks[b]))
      const all = [...readFileSync('src/main.ts', 'utf8').matchAll(/^ {4}'(\/[\w/-]*)(\*?)':/gm)]
      const exact = all.filter((m) => !m[2]).map((m) => m[1]), under = all.filter((m) => m[2]).map((m) => m[1])
      if (exact.length < 30 || !under.includes('/scp/')) throw new Error('pages: the list of routes in src/main.ts has another shape now')
      const html = bare.replace('</head>', () => `  <title>%TITLE%</title>\n    <meta name="description" content="%LINE%" />\n    ${tags('%TITLE%', '%LINE%', pic('home'), '%PATH%')}\n  </head>`)
      writeFileSync(`${dir}/data/cards/shell.json`, JSON.stringify({ exact, under, html }))
      // only the pages made here: what a search engine is asked to come and read
      if (SITE.length > 1) {
        const made = ['', ...rooms.filter((r) => r.href !== '/').map((r) => r.href.slice(1)), ...readdirSync('src/views/read').flatMap((f) => { const n = /^r(\d+)\.ts$/.exec(f)?.[1]; return n ? [`scp/${n}`] : [] }), ...doors.map(([p]) => p), 'privacy', 'terms', 'privacidade', 'termos']
        writeFileSync(`${dir}/sitemap.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[...new Set(made)].map((p) => `<url><loc>${SITE}${p}</loc></url>`).join('\n')}\n</urlset>\n`)
        writeFileSync(`${dir}/robots.txt`, `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${SITE}sitemap.xml\n`)
      }
    },
  }
}
