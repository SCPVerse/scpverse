import { createHmac } from 'node:crypto'
import { createApp } from '../src/app.ts'
import type { Env } from '../src/types.ts'
import { LocalD1 } from './d1.ts'

export const SITE = 'https://scpverse.test'
// made up for the tests, and only for them
export const KEYS = {
  SITE_SECRET: 'test-secret-test-secret-test', ADMIN_KEY: 'test-admin-key-test-admin-key', GOOGLE_CLIENT_ID: 'client-of-test', GOOGLE_CLIENT_SECRET: 'google-secret-of-test',
  STRIPE_WEBHOOK_SECRET: 'whsec_of-test-of-test-of-test', SUPPORT_LINK: 'https://buy.stripe.com/test1234', SUPPORT_LINK_MONTHLY: 'https://buy.stripe.com/test5678',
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

/** A notice as Stripe sends it: signed over the time and the exact body. */
export function stripe(w: ReturnType<typeof world>, type: string, object: Record<string, unknown>, o: { live?: boolean; secret?: string; at?: number; extra?: string } = {}) {
  const text = JSON.stringify({ id: 'evt_1', object: 'event', type, livemode: o.live ?? true, created: Math.floor(w.time / 1000), data: { object } }, null, 2)
  const t = Math.floor((o.at ?? w.time) / 1000)
  const v1 = createHmac('sha256', o.secret ?? KEYS.STRIPE_WEBHOOK_SECRET).update(`${t}.${text}`).digest('hex')
  return { text, headers: { Origin: null, 'CF-Connecting-IP': '192.0.2.1', 'Stripe-Signature': `t=${t},${o.extra ?? ''}v1=${v1},v0=${'0'.repeat(64)},secret=whsec_xxx` } }
}
export async function tell(w: ReturnType<typeof world>, ...a: Parameters<typeof stripe> extends [unknown, ...infer R] ? R : never) {
  const r = await w.visitor().raw('POST', '/api/stripe', stripe(w, ...a))
  return { status: r.status, body: await r.json() as any }
}
/** One payment of any value, through the link. */
export const paid = (n: string, o: Record<string, unknown> = {}) => ({ id: `cs_live_${n}`, object: 'checkout.session', mode: 'payment', payment_status: 'paid', payment_intent: `pi_${n}`, amount_total: 1000, currency: 'brl', client_reference_id: null, subscription: null, customer_details: { name: 'Fulano de Tal', email: 'fulano@example.com' }, ...o })
/** One month of a subscription. */
export const month = (sub: string, n: string, o: Record<string, unknown> = {}) => ({ id: `in_${n}`, object: 'invoice', amount_paid: 1000, currency: 'brl', customer_name: 'Fulano de Tal', parent: { type: 'subscription_details', subscription_details: { subscription: sub } }, ...o })
