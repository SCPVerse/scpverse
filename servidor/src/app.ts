// The SCPVerse server: a small Worker in front of one D1 database. The site's own files never pass through here.
import { code, erase, me, takeAway, wall } from './account.ts'
import { accounts, connect, desk, donations, fix, mark, reports } from './admin.ts'
import { begin, finish, loginOpen, logout, logoutAll } from './auth.ts'
import { contact } from './contact.ts'
import { Fail, json, redirect } from './http.ts'
import { secretOk } from './limits.ts'
import { presence } from './presence.ts'
import { dropProgress, getProgress, putProgress } from './progress.ts'
import { board, notice, purge, supportOpen } from './support.ts'
import type { Ctx, Deps, Env, Handler } from './types.ts'
import { getVotes, vote } from './votes.ts'

/** What is open today, so the site only shows doors that work. */
const status: Handler = async (c) => json({ contact: secretOk(c), turnstile: c.env.TURNSTILE_SECRET_KEY ? (c.env.TURNSTILE_SITE_KEY ?? null) : null, login: loginOpen(c), support: supportOpen(c) })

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
  '/api/progress': { GET: getProgress, PUT: putProgress, DELETE: dropProgress },
  '/api/votes': { GET: getVotes, POST: vote },
  '/api/support': { GET: board },
  '/api/admin': { GET: desk },
  '/api/admin/reports': { GET: reports, POST: mark },
  '/api/admin/donations': { GET: donations, POST: fix },
  '/api/admin/accounts': { POST: accounts },
  '/api/admin/livepix': { POST: connect },
}
const NOTICE_ROUTE = /^\/api\/livepix\/aviso\/([0-9a-f]{40})$/

/** The Worker also answers http:// until "Always Use HTTPS" is on in the panel. The desk's key must never be typed there. */
const bare = (u: URL): boolean => u.protocol === 'http:' && !/^(localhost|.+\.localhost|127\.0\.0\.1|\[::1\])$/.test(u.hostname)

async function answer(c: Ctx): Promise<Response> {
  if (bare(c.url)) {
    if (c.req.method !== 'GET') throw new Fail(403, 'insecure')
    return new Response(null, { status: 308, headers: { Location: `https:${c.url.href.slice(5)}`, 'Cache-Control': 'no-store' } })
  }
  const path = c.url.pathname
  if (!path.startsWith('/api/')) {
    // a file that does not exist: people go to the front door, machines get the truth
    return c.req.method === 'GET' && (c.req.headers.get('Accept') ?? '').includes('text/html') ? redirect('/') : new Response('Not found', { status: 404 })
  }
  const paid = NOTICE_ROUTE.exec(path)
  const route = paid ? { GET: notice, POST: notice } : Object.hasOwn(ROUTES, path) ? ROUTES[path] : null
  if (!route) throw new Fail(404, 'not_found')
  const run = Object.hasOwn(route, c.req.method) ? (route as Partial<Record<string, Handler>>)[c.req.method] : undefined
  if (!run) return json({ error: 'method' }, 405, { Allow: Object.keys(route).join(', ') })
  return run(c, paid?.[1] ?? '')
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
        console.error('api', req.method, new URL(req.url).pathname.replace(/[0-9a-f]{40}/, '…'), e instanceof Error ? e.message : 'unknown')
        return json({ error: 'broken' }, 500)
      }
    },
    /** Once an hour: throws away what has expired. */
    async scheduled(_: unknown, env: Env): Promise<void> {
      await purge(ctx(new Request('https://scpverse.invalid/'), env))
    },
  }
}
