// B1: an address with no file of its own. The build of the site leaves the shell of a page and the name and line of every file of the
// index under /data/cards/ (tools/pages.ts of the site); here they become /scp/5000 with its own title, preview and address, for
// whoever reads the page without running it. An address that is nobody's gets the same site, which says so, and the status 404.
// B2: the plain address is in English. /pt/<any address of the site> is the same page with its title, line and picture in Portuguese,
// made here from data/cards/pt.json, also for the pages that have a file of their own in English.
import { redirect } from './http.ts'
import type { Ctx } from './types.ts'

type Lang = 'en' | 'pt-BR'
interface Shell { exact: string[]; under: string[]; html: string; home: Record<Lang, [string, string]>; pic: Record<Lang, string> }
/** Number of a file: title and line in English, title and line in Portuguese. */
type Cards = Record<string, [string, string, string, string]>
/** Address of a page made in the build: title, line and picture in Portuguese, and the address it answers for. */
type Made = Record<string, [string, string, string, string]>
/** The word in front of the address (src/i18n/doors.ts of the site has the same). */
const PT = 'pt/'
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

async function data<T>(c: Ctx, path: string): Promise<{ body: T; headers: Headers } | null> {
  const r = await c.env.ASSETS!.fetch(new Request(`${c.url.origin}/data/cards/${path}.json`))
  if (!r.ok || !(r.headers.get('Content-Type') ?? '').includes('json')) return null
  return { body: (await r.json()) as T, headers: r.headers }
}
/** The same four of _headers, in case the file they came with did not bring them. */
const SAFE = [['X-Content-Type-Options', 'nosniff'], ['X-Frame-Options', 'DENY'], ['Referrer-Policy', 'strict-origin-when-cross-origin'], ['Content-Security-Policy', "object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"]]
/** The safety headers of the site come with every file it serves (_headers): the page made here keeps them. */
function page(c: Ctx, from: Headers, html: string, status: number): Response {
  const headers = new Headers(from)
  for (const [k, v] of SAFE) if (!headers.has(k)) headers.set(k, v)
  for (const h of ['ETag', 'Content-Length', 'Content-Encoding', 'Last-Modified', 'Accept-Ranges']) headers.delete(h)
  headers.set('Content-Type', 'text/html; charset=utf-8')
  headers.set('Cache-Control', 'public, max-age=0, must-revalidate')
  return new Response(c.req.method === 'HEAD' ? null : html, { status, headers })
}

export async function lostPage(c: Ctx): Promise<Response> {
  let path = c.url.pathname.replace(/\/+$/, '') || '/'
  const pt = path === '/pt' || path.startsWith('/pt/')
  if (pt) path = path.slice(3) || '/'
  const no = () => new Response('Not found', { status: 404 })
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') return no()
  // a lost picture, sound or piece of code gets the truth
  if (/\.\w{1,8}$/.test(path) || path.startsWith('/assets/')) return no()
  if (!c.env.ASSETS) return redirect('/')
  const shell = await data<Shell>(c, 'shell')
  // a site built before this: the front door opens every address, as it did
  if (!shell?.body.home) return c.env.ASSETS.fetch(new Request(`${c.url.origin}/`, { headers: { Accept: 'text/html' } }))
  const { exact, under, html, home, pic } = shell.body
  // the two papers written in Portuguese live at an address of their own
  if (pt && /^\/(privacidade|termos)$/.test(path)) return new Response(null, { status: 301, headers: { Location: `${path}/` } })
  const L: Lang = pt ? 'pt-BR' : 'en', door = pt ? PT : ''
  const fill = (title: string, line: string, at: string, status: number, picture = pic[L]) => {
    // the stories of the wiki that can be read here whole: the original comes first for a search (tools/pages.ts of the site does it in English)
    const story = /^tale\/antimemetics\/([\w-]+)$/.exec(at)?.[1]
    const text = story ? html.replace(/<link rel="(?:canonical|alternate)"[^>]*>\s*/g, '').replace('</head>', () => `<link rel="canonical" href="https://scp-wiki.wikidot.com/${story}" />\n  </head>`) : html
    const say: Record<string, string> = { TITLE: title, LINE: line, PATH: at, AT: door + at, PIC: picture, HERE: pt ? 'pt_BR' : 'en_US', THERE: pt ? 'en_US' : 'pt_BR' }
    return page(c, shell.headers, text.replace(/%(TITLE|LINE|PATH|AT|PIC|HERE|THERE)%/g, (_, k: string) => esc(say[k])).replace(/<html lang="[^"]*"/, () => `<html lang="${L}"`), status)
  }
  const all = pt ? (await data<Made>(c, 'pt'))?.body : undefined, made = all && Object.hasOwn(all, path.slice(1)) ? all[path.slice(1)] : undefined
  if (made) return fill(made[0], made[1], made[3], 200, made[2])
  const m = /^\/(scp|file|play)\/(?:scp-?)?0*(\d{1,4})$/i.exec(path)
  if (m) {
    const n = m[2].padStart(3, '0'), kind = m[1].toLowerCase()
    const card = (await data<Cards>(c, String(Math.floor(Number(n) / 50))))?.body[n]
    if (!card) return fill('SCPVerse', home[L][1], path.slice(1), 404)
    // one address for each file: /scp/55, /scp/SCP-055 and a /play of a file with no game all lead to it
    if (kind !== 'file' && path !== `/scp/${n}`) return new Response(null, { status: 301, headers: { Location: `/${door}scp/${n}${c.url.search}` } })
    return fill(card[pt ? 2 : 0], card[pt ? 3 : 1], `scp/${n}`, 200)
  }
  try { path = decodeURI(path) } catch { /* a loose % in the address: as it came */ }
  const known = exact.includes(path) || under.some((u) => path.startsWith(u) && path.length > u.length && !/^\/(scp|file)\//.test(u))
  return fill(known ? home[L][0] : 'SCPVerse', home[L][1], known ? path.slice(1) : '', known ? 200 : 404)
}
