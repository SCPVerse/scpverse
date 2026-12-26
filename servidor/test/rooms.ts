// A stand-in for Durable Objects: the real PairRoom running here, with sockets, storage and an alarm made of nothing. Where it
// matters it behaves as Cloudflare does: one thing at a time, memory that can be lost at any moment, attachments that are
// copies, "ping" answered without waking anybody, and a socket that is out of the list once it has closed.
import { PairRoom, type RoomCtx, type Socket } from '../src/pair-room.ts'
import type { Rooms } from '../src/types.ts'

interface Home { room: LocalRoom | null; run(what: () => unknown): void }
/** One of the two ends of a WebSocketPair. The page's end says what it hears through `onmessage` and `onclose`. */
export class End implements Socket {
  peer!: End
  home: Home | null = null
  tag: unknown = null
  open = true
  ponged: Date | null = null
  waiting: string[] = []
  ended: { code: number; reason: string } | null = null
  #hear: ((text: string) => void) | null = null
  #shut: ((code: number, reason: string) => void) | null = null
  set onmessage(f: (text: string) => void) { this.#hear = f; this.waiting.splice(0).forEach(f) }
  set onclose(f: (code: number, reason: string) => void) { this.#shut = f; if (this.ended) f(this.ended.code, this.ended.reason) }
  accept(): void {}
  serializeAttachment(v: unknown): void {
    const copy = structuredClone(v)
    if (JSON.stringify(copy).length > 16_384) throw new Error('attachment too big')
    this.tag = copy
  }
  deserializeAttachment(): unknown { return structuredClone(this.tag) }
  send(text: string): void {
    if (!this.open) throw new TypeError("Can't call WebSocket send() after close().")
    this.peer.arrive(text)
  }
  arrive(text: string): void {
    const room = this.home?.room
    if (room) {
      if (text === 'ping') { this.ponged = new Date(room.now()); return this.peer.arrive('pong') }
      return this.home!.run(() => room.object().webSocketMessage(this, text))
    }
    if (this.#hear) this.#hear(text)
    else this.waiting.push(text)
  }
  close(code = 1005, reason = ''): void {
    if (!this.open) return
    this.open = this.peer.open = false
    this.peer.ending(code, reason)
    this.ending(code, reason)
  }
  ending(code: number, reason: string): void {
    this.ended = { code, reason }
    const room = this.home?.room
    if (room) {
      room.sockets.delete(this)
      return this.home!.run(() => room.object().webSocketClose(this))
    }
    this.#shut?.(code, reason)
  }
}

class LocalRoom implements Home {
  room = this
  now: () => number
  sockets = new Set<End>()
  kept = new Map<string, unknown>()
  alarm: number | null = null
  /** Rows written, as Cloudflare counts them. */
  writes = 0
  alive: PairRoom | null = null
  busy: Promise<unknown> = Promise.resolve()
  constructor(now: () => number) { this.now = now }
  object(): PairRoom {
    const ctx: RoomCtx = {
      acceptWebSocket: (ws) => { (ws as End).home = this; this.sockets.add(ws as End) },
      getWebSockets: () => [...this.sockets],
      setWebSocketAutoResponse() {},
      getWebSocketAutoResponseTimestamp: (ws) => (ws as End).ponged,
      storage: {
        get: async <T>(k: string) => structuredClone(this.kept.get(k)) as T | undefined,
        put: async (k, v) => { this.writes++; this.kept.set(k, structuredClone(v)) },
        deleteAll: async () => this.kept.clear(),
        setAlarm: async (at) => { this.writes++; this.alarm = at },
        deleteAlarm: async () => { this.alarm = null },
      },
    }
    return (this.alive ??= new PairRoom(ctx, {}, this.now))
  }
  run(what: () => unknown): Promise<unknown> { return (this.busy = this.busy.then(what)) }
}

/** What stands behind the name PAIR in `env`. */
export class LocalRooms implements Rooms {
  now: () => number
  rooms = new Map<string, LocalRoom>()
  constructor(now: () => number) {
    this.now = now
    const g = globalThis as Record<string, unknown>
    g.WebSocketPair = class { 0 = new End(); 1 = new End(); constructor() { this[0].peer = this[1]; this[1].peer = this[0] } }
    g.WebSocketRequestResponsePair = class {}
    // Node refuses to make an answer with the number 101, and Cloudflare's carries the socket in it
    if (!('scpv' in Response)) g.Response = class extends Response {
      static scpv = true
      constructor(body?: BodyInit | null, init?: ResponseInit & { webSocket?: End }) {
        super(body, init?.status === 101 ? {} : init)
        if (init?.status === 101) Object.defineProperties(this, { status: { value: 101 }, webSocket: { value: init.webSocket } })
      }
    }
  }
  idFromName(name: string): unknown { return name }
  get(id: unknown) {
    const room = this.rooms.get(id as string) ?? new LocalRoom(this.now)
    this.rooms.set(id as string, room)
    return { fetch: (req: Request) => room.run(() => room.object().fetch(req)) as Promise<Response> }
  }
  /** Everything has been said and heard. */
  async quiet(): Promise<void> {
    for (let i = 0; i < 5; i++) await Promise.all([...this.rooms.values()].map((r) => r.busy))
  }
  /** The objects lose their memory; the sockets stay open. */
  sleep(): void { for (const r of this.rooms.values()) r.alive = null }
  /** Rings every alarm whose time has come. */
  async ring(): Promise<void> {
    for (const r of this.rooms.values()) if (r.alarm !== null && r.alarm <= this.now()) {
      r.alarm = null
      await r.run(() => r.object().alarm())
    }
    await this.quiet()
  }
}
