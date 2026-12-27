// The little of Cloudflare's types that this server uses, written by hand so nothing has to be installed.
export type Value = string | number | null
export interface Result<T> { success: boolean; results: T[]; meta: { changes: number } }
export interface Statement {
  bind(...values: Value[]): Statement
  first<T>(): Promise<T | null>
  run(): Promise<Result<unknown>>
  all<T>(): Promise<Result<T>>
}
export interface Database {
  prepare(sql: string): Statement
  /** One transaction: everything happens or nothing does. */
  batch(list: Statement[]): Promise<Result<unknown>[]>
}

/** One Durable Object per name. */
export interface Rooms { idFromName(name: string): unknown; get(id: unknown): { fetch(req: Request): Promise<Response> } }

/** Everything the owner sets in the Cloudflare panel. A part whose keys are missing stays closed. */
export interface Env {
  DB: Database
  /** The files of the site. Only asked for a page: the rest never comes through here. */
  ASSETS?: { fetch(r: Request): Promise<Response> }
  /** The rooms where two people watch SCP-173 together (pair-room.ts). Without it that part stays closed. */
  PAIR?: Rooms
  /** Mixes the visitor's address before anything is counted. */
  SITE_SECRET?: string
  ADMIN_KEY?: string
  GOOGLE_CLIENT_ID?: string
  GOOGLE_CLIENT_SECRET?: string
  GOOGLE_SCOPE?: string
  TURNSTILE_SITE_KEY?: string
  TURNSTILE_SECRET_KEY?: string
  /** What Stripe signs its notices with (whsec_…). It moves no money. */
  STRIPE_WEBHOOK_SECRET?: string
  /** Payment links made in the Stripe panel: any amount once, and a fixed one every month. */
  SUPPORT_LINK?: string
  SUPPORT_LINK_MONTHLY?: string
  /** 'AAAA-MM-DD', the day support opened: the first month earns the First Door. */
  SUPPORT_OPENED?: string
}

/** What the outside world is, so the tests can bring their own. */
export interface Deps { fetch: typeof fetch; now: () => number }
export interface Ctx extends Deps {
  req: Request
  url: URL
  env: Env
  db: Database
  /** Lives as long as this copy of the Worker: short-lived answers. */
  memo: Map<string, { v: unknown; until: number }>
}
export type Handler = (c: Ctx) => Promise<Response>

export const MIN = 60_000
export const HOUR = 60 * MIN
export const DAY = 24 * HOUR
