// B1: an address with no file of its own. The build of the site leaves the shell of a page and the name and line of every file of the
// index under /data/cards/ (tools/pages.ts of the site); here they become /scp/5000 with its own title, preview and address, for
// whoever reads the page without running it. An address that is nobody's gets the same site, which says so, and the status 404.
import { redirect } from './http.ts'
import type { Ctx } from './types.ts'

interface Shell { exact: string[]; under: string[]; html: string }
type Cards = Record<string, [string, string]>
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
  const no = () => new Response('Not found', { status: 404 })
  if (c.req.method !== 'GET' && c.req.method !== 'HEAD') return no()
  // a lost picture, sound or piece of code gets the truth
  if (/\.\w{1,8}$/.test(path) || path.startsWith('/assets/')) return no()
  if (!c.env.ASSETS) return redirect('/')
  const shell = await data<Shell>(c, 'shell')
  // a site built before this: the front door opens every address, as it did
  if (!shell) return c.env.ASSETS.fetch(new Request(`${c.url.origin}/`, { headers: { Accept: 'text/html' } }))
  const { exact, under, html } = shell.body
  const fill = (title: string, line: string, at: string, status: number) => page(c, shell.headers, html.replace(/%(TITLE|LINE|PATH)%/g, (_, k: string) => esc(k === 'TITLE' ? title : k === 'LINE' ? line : at)), status)
  const [HOME, WHAT] = ['SCPVerse: entre na Fundação SCP', 'Um lugar onde você entra nos SCPs, em vez de só ler sobre eles. Site de fã, de graça e sem anúncios.']
  const m = /^\/(scp|file|play)\/(?:scp-?)?0*(\d{1,4})$/i.exec(path)
  if (m) {
    const n = m[2].padStart(3, '0'), kind = m[1].toLowerCase()
    const card = (await data<Cards>(c, String(Math.floor(Number(n) / 50))))?.body[n]
    if (!card) return fill('SCPVerse', WHAT, path.slice(1), 404)
    // one address for each file: /scp/55, /scp/SCP-055 and a /play of a file with no game all lead to it
    if (kind !== 'file' && path !== `/scp/${n}`) return new Response(null, { status: 301, headers: { Location: `/scp/${n}${c.url.search}` } })
    return fill(card[0], card[1], `scp/${n}`, 200)
  }
  try { path = decodeURI(path) } catch { /* a loose % in the address: as it came */ }
  const known = exact.includes(path) || under.some((u) => path.startsWith(u) && path.length > u.length && !/^\/(scp|file)\//.test(u))
  return fill(known ? HOME : 'SCPVerse', WHAT, known ? path.slice(1) : '', known ? 200 : 404)
}
