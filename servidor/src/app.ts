// The SCPVerse server: a small Worker in front of one D1 database. The site's own files never pass through here.
import { code, erase, eraseForgotten, me, takeAway, wall } from './account.ts'
import { accounts, desk, donations, fix, mark, numbers, reports } from './admin.ts'
import { begin, finish, loginOpen, logout, logoutAll } from './auth.ts'
import { pickName, pickSector } from './badge.ts'
import { inBeta } from './beta.ts'
import { contact } from './contact.ts'
import { Fail, json, redirect } from './http.ts'
import { secretOk } from './limits.ts'
import { enterPair, openPair, pairOpen } from './pair.ts'
import { presence } from './presence.ts'
import { dropProgress, getProgress, putProgress } from './progress.ts'
import { addToSector, getSectors } from './sectors.ts'
import { endSession, sessions } from './sessions.ts'
import { getSlips, leaveSlip } from './slips.ts'
import { board, notice, purge, supportOpen } from './support.ts'
import type { Ctx, Deps, Env, Handler } from './types.ts'
import { getVigil, keepVigil } from './vigil.ts'
import { getVotes, vote } from './votes.ts'

/** What is open today, so the site only shows doors that work. */
const status: Handler = async (c) => json({ contact: secretOk(c), turnstile: c.env.TURNSTILE_SECRET_KEY ? (c.env.TURNSTILE_SITE_KEY ?? null) : null, login: loginOpen(c), support: supportOpen(c), beta: inBeta(c.now()), pair: pairOpen(c) })

export const ROUTES: Record<string, Partial<Record<string, Handler>>> = {
  '/api/status': { GET: status },
  '/api/contact': { POST: contact },
  '/api/presence': { POST: presence },
  '/api/auth/google': { GET: begin },
  '/api/auth/google/callback': { GET: finish },
  '/api/auth/logout': { POST: logout },
  '/api/auth/logout-all': { POST: logoutAll },
  '/api/me': { GET: me, DELETE: erase },
  '/api/me/data': { GET: takeAway },
  '/api/me/code': { POST: code },
  '/api/me/wall': { POST: wall },
  '/api/me/codename': { POST: pickName },
  '/api/me/sector': { POST: pickSector },
  '/api/me/sessions': { GET: sessions, POST: endSession },
  '/api/progress': { GET: getProgress, PUT: putProgress, DELETE: dropProgress },
  '/api/votes': { GET: getVotes, POST: vote },
  '/api/vigil': { GET: getVigil, POST: keepVigil },
  '/api/slips': { GET: getSlips, POST: leaveSlip },
  '/api/sectors': { GET: getSectors, POST: addToSector },
  '/api/pair': { POST: openPair },
  '/api/support': { GET: board },
  '/api/stripe': { POST: notice },
  '/api/admin': { GET: desk },
  '/api/admin/numbers': { GET: numbers },
  '/api/admin/reports': { GET: reports, POST: mark },
  '/api/admin/donations': { GET: donations, POST: fix },
  '/api/admin/accounts': { POST: accounts },
}

/** The Worker also answers http:// until "Always Use HTTPS" is on in the panel. The desk's key must never be typed there. */
const bare = (u: URL): boolean => u.protocol === 'http:' && !/^(localhost|.+\.localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)

async function answer(c: Ctx): Promise<Response> {
  if (bare(c.url)) {
    if (c.req.method !== 'GET') throw new Fail(403, 'insecure')
    return new Response(null, { status: 308, headers: { Location: `https:${c.url.href.slice(5)}`, 'Cache-Control': 'no-store' } })
  }
  const path = c.url.pathname
  if (!path.startsWith('/api/')) {
    // an address with no file of its own is still a page of the site (/scp/5000): the front door opens it. A lost file gets the truth
    if (c.req.method !== 'GET' || !(c.req.headers.get('Accept') ?? '').includes('text/html')) return new Response('Not found', { status: 404 })
    return c.env.ASSETS ? c.env.ASSETS.fetch(new Request(`${c.url.origin}/`, { headers: { Accept: 'text/html' } })) : redirect('/')
  }
  // the only address with a name inside it: the way into a room for two
  const code = /^\/api\/pair\/([^/]+)$/.exec(path)?.[1]
  if (code) return c.req.method === 'GET' ? enterPair(c, code) : json({ error: 'method' }, 405, { Allow: 'GET' })
  const route = Object.hasOwn(ROUTES, path) ? ROUTES[path] : null
  if (!route) throw new Fail(404, 'not_found')
  const run = Object.hasOwn(route, c.req.method) ? (route as Partial<Record<string, Handler>>)[c.req.method] : undefined
  if (!run) return json({ error: 'method' }, 405, { Allow: Object.keys(route).join(', ') })
  return run(c)
}

export function createApp(deps: Deps) {
  const memo: Ctx['memo'] = new Map()
  const ctx = (req: Request, env: Env): Ctx => ({ ...deps, req, env, db: env.DB, url: new URL(req.url), memo })
  return {
    async fetch(req: Request, env: Env): Promise<Response> {
      try {
        return await answer(ctx(req, env))
      } catch (e) {
        if (e instanceof Fail) return json({ error: e.code, ...e.extra }, e.status, e.status === 429 && typeof e.extra.seconds === 'number' ? { 'Retry-After': String(e.extra.seconds) } : {})
        // the log says what broke, never what the person sent
        console.error('api', req.method, new URL(req.url).pathname, e instanceof Error ? e.message : 'unknown')
        return json({ error: 'broken' }, 500)
      }
    },
    /** Once an hour: throws away what has expired. */
    async scheduled(_: unknown, env: Env): Promise<void> {
      const c = ctx(new Request('https://scpverse.invalid/'), env)
      await purge(c)
      await eraseForgotten(c)
    },
  }
}
