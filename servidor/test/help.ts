import { createApp } from '../src/app.ts'
import type { Env } from '../src/types.ts'
import { LocalD1 } from './d1.ts'

export const SITE = 'https://scpverse.test'
// made up for the tests, and only for them
export const KEYS = {
  SITE_SECRET: 'test-secret-test-secret-test', ADMIN_KEY: 'test-admin-key-test-admin-key', GOOGLE_CLIENT_ID: 'client-of-test', GOOGLE_CLIENT_SECRET: 'google-secret-of-test',
  LIVEPIX_CLIENT_ID: 'livepix-client-of-test', LIVEPIX_CLIENT_SECRET: 'livepix-secret-of-test',
}
const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString('base64url')

export interface Call { url: string; method: string; body: string; headers: Headers }
/** A whole server with its own empty database, its own clock and an outside world made of `answers`. */
export function world(env: Partial<Env> = {}) {
  const db = new LocalD1()
  const w = {
    db,
    env: { DB: db, ...KEYS, ...env } as Env,
    time: Date.parse('2027-01-20T12:00:00Z'),
    calls: [] as Call[],
    answers: {} as Record<string, (c: Call) => Response | Promise<Response>>,
    /** What Google will say about whoever is signing in. */
    claims: {} as Record<string, unknown>,
    app: null as unknown as ReturnType<typeof createApp>,
    restart() {
      w.app = createApp({
        now: () => w.time,
        fetch: async (input, init) => {
          const r = new Request(input as string, { ...init, signal: undefined })
          const c = { url: r.url, method: r.method, body: await r.text(), headers: r.headers }
          w.calls.push(c)
          const key = Object.keys(w.answers).filter((k) => `${c.method} ${c.url}`.startsWith(k)).sort((a, b) => b.length - a.length)[0]
          if (!key) throw new TypeError(`no answer for ${c.method} ${c.url}`)
          return w.answers[key](c)
        },
      })
    },
    /** A visitor: keeps cookies as a browser does, and sends the headers a page of ours sends. */
    visitor(ip = '203.0.113.7') {
      const jar = new Map<string, string>()
      const v = {
        jar,
        async raw(method: string, path: string, init: { body?: unknown; headers?: Record<string, string | null>; text?: string; stream?: ReadableStream } = {}) {
          const h: Record<string, string | null> = { 'CF-Connecting-IP': ip, ...(method === 'GET' ? {} : { Origin: SITE, 'Content-Type': 'application/json' }), ...(jar.size ? { Cookie: [...jar].map(([k, x]) => `${k}=${x}`).join('; ') } : {}), ...init.headers }
          const headers = new Headers()
          for (const [k, x] of Object.entries(h)) if (x !== null) headers.set(k, x)
          const body = init.stream ?? init.text ?? (init.body === undefined ? undefined : JSON.stringify(init.body))
          const res = await w.app.fetch(new Request(path.startsWith('http') ? path : SITE + path, { method, headers, body, duplex: 'half' } as RequestInit), w.env)
          for (const c of res.headers.getSetCookie()) {
            const [pair] = c.split(';')
            const i = pair.indexOf('=')
            if (/Max-Age=0\b/.test(c)) jar.delete(pair.slice(0, i))
            else jar.set(pair.slice(0, i), pair.slice(i + 1))
          }
          return res
        },
        async ask(method: string, path: string, body?: unknown, headers?: Record<string, string | null>) {
          const res = await v.raw(method, path, { body, headers })
          return { status: res.status, body: (await res.json()) as any, headers: res.headers }
        },
        /** The whole trip to Google and back. */
        async signIn(sub: string, change: Record<string, unknown> = {}) {
          const go = await v.raw('GET', '/api/auth/google?age=ok')
          const to = new URL(go.headers.get('Location')!)
          w.answers['POST https://oauth2.googleapis.com/token'] = () =>
            Response.json({ access_token: 'x', id_token: ['h', b64({ iss: 'https://accounts.google.com', aud: KEYS.GOOGLE_CLIENT_ID, sub, exp: w.time / 1000 + 3600, nonce: to.searchParams.get('nonce'), ...change }), 's'].join('.') })
          return v.raw('GET', `/api/auth/google/callback?code=abc&state=${to.searchParams.get('state')}`)
        },
      }
      return v
    },
  }
  w.restart()
  return w
}
