// The site's own code (store.ts, transfer.ts, online.ts), running here as if in a browser and talking to the real server.
import { existsSync } from 'node:fs'
import { registerHooks } from 'node:module'
import { SITE, type world } from './help.ts'

/** site/src in the project; src at the root of the public repository. */
export const SRC = ['../../site/src/', '../../src/'].map((p) => new URL(p, import.meta.url)).find((u) => existsSync(new URL('online.ts', u)))!

// the site writes imports without the ending; and each browser needs its own copy of every file, told apart by ?b=
registerHooks({
  resolve(what, c, next) {
    const mine = /\?b=\d+$/.exec(c.parentURL ?? '')?.[0]
    if (!mine || !what.startsWith('.')) return next(what, c)
    return { url: new URL(what + '.ts', c.parentURL).href + mine, format: 'module-typescript', shortCircuit: true }
  },
  load(url, c, next) {
    const r = next(url, c)
    if (!/\/online\.ts\?b=/.test(url)) return r
    const was = String(typeof r.source === 'string' ? r.source : Buffer.from(r.source as Uint8Array))
    const on = was.replace('const API = null as string | null', "const API = '/api' as string | null")
    if (on === was) throw new Error('online.ts no longer has the switch where the test looks for it')
    return { ...r, source: on }
  },
})

type Visitor = ReturnType<ReturnType<typeof world>['visitor']>
let n = 0
export interface Browser {
  store: typeof import('../../site/src/store.ts')
  online: typeof import('../../site/src/online.ts')
  transfer: typeof import('../../site/src/data/transfer.ts')
  disk: Map<string, string>
  /** What setTimeout was asked for, to be run by hand. */
  timers: { run: () => unknown; ms: number }[]
  /** Everything a page does happens inside this. One browser at a time. */
  use<T>(run: () => T): T
}
/** Opens the site in a window. The same `disk` twice is two windows, or the same one opened again. */
export async function browse(v: Visitor | null, disk = new Map<string, string>()): Promise<Browser> {
  const tag = `?b=${++n}`
  const timers: Browser['timers'] = []
  const win = Object.assign(new EventTarget(), { setTimeout: (run: () => unknown, ms: number) => timers.push({ run, ms }) })
  const g = globalThis as Record<string, unknown>
  const enter = () => {
    const set = (k: string, value: unknown) => Object.defineProperty(g, k, { value, configurable: true, writable: true })
    set('window', win)
    set('clearTimeout', () => {})
    set('localStorage', { getItem: (k: string) => disk.get(k) ?? null, setItem: (k: string, x: string) => void disk.set(k, String(x)), removeItem: (k: string) => void disk.delete(k) })
    set('fetch', async (path: string, init: RequestInit) => {
      if (!v) throw new TypeError('offline')
      const h = init.headers as Record<string, string> | undefined
      return v.raw(init.method!, path, { text: init.body as string | undefined, headers: { ...(h ?? { 'Content-Type': null }), ...(init.method === 'GET' ? {} : { Origin: SITE }) } })
    })
  }
  enter()
  const load = (p: string) => import(new URL(p, SRC).href + tag)
  const [store, online, transfer] = [await load('store.ts'), await load('online.ts'), await load('data/transfer.ts')]
  return { store, online, transfer, disk, timers, use: (run) => { enter(); return run() } }
}
