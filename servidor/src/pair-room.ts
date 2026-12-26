// One room for two, as a Durable Object: a thin shell around room.ts. It sleeps while nobody blinks (WebSocket hibernation) and
// forgets its memory when it does, so a copy of the room travels with each open socket, which costs nothing, and only
// comings and goings are written down. What is written is times and seats, and it goes when the room ends.
// The class extends nothing: that is only needed to call its methods from outside, and this way it also runs in the tests.
import { Room, type Mail, type Seat, type State } from './room.ts'

/** The little of Cloudflare's types used here. */
export interface Socket {
  send(text: string): void
  close(code?: number, reason?: string): void
  accept(): void
  serializeAttachment(v: unknown): void
  deserializeAttachment(): unknown
}
export interface RoomCtx {
  acceptWebSocket(ws: Socket): void
  getWebSockets(): Socket[]
  setWebSocketAutoResponse(pair: unknown): void
  getWebSocketAutoResponseTimestamp(ws: Socket): Date | null
  storage: {
    get<T>(key: string): Promise<T | undefined>
    put(key: string, v: unknown): Promise<void>
    deleteAll(): Promise<void>
    setAlarm(at: number): Promise<void>
    deleteAlarm(): Promise<void>
  }
}
declare const WebSocketPair: new () => { 0: Socket; 1: Socket }
declare const WebSocketRequestResponsePair: new (ask: string, answer: string) => unknown

/** Why the door closed, for the page (site/src/online-more.ts reads the same numbers). */
export const SHUT = { over: 4000, gone: 4004, lost: 4008, full: 4009, noise: 4029 }
/** The page says "ping" every 25 seconds, and Cloudflare answers without waking anybody. Four times without one: that
 *  telephone is gone, even if nobody was told, and the seat is free for whoever knocks. */
const SILENT = 100_000
/** What each socket carries: whose it is, and the room as it was after the last thing that happened. */
interface Tag { n: Seat; key: number; at: number; room: State }

export class PairRoom {
  ctx: RoomCtx
  now: () => number
  room: Room | null = null
  constructor(ctx: RoomCtx, _env?: unknown, now: unknown = null) {
    this.ctx = ctx
    this.now = typeof now === 'function' ? (now as () => number) : () => Date.now()
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'))
  }

  async fetch(req: Request): Promise<Response> {
    const now = this.now()
    let room = await this.load()
    if (new URL(req.url).pathname === '/open') {
      if (room && !room.over(now)) return new Response(null, { status: 409 })
      if (room) await this.end()
      this.room = new Room(now)
      await this.write()
      return new Response(null, { status: 204 })
    }
    if (room?.over(now)) {
      await this.end()
      room = null
    }
    if (!room) return this.refuse(SHUT.gone, 'gone')
    let me = room.join(now)
    if (!me && this.dropSilent(room, now)) me = room.join(now)
    if (!me) return this.refuse(SHUT.full, 'full')
    const { 0: client, 1: server } = new WebSocketPair()
    this.ctx.acceptWebSocket(server)
    server.serializeAttachment({ n: me.n, key: me.key, at: now, room: room.s } satisfies Tag)
    this.tell(me.mail)
    await this.write()
    return new Response(null, { status: 101, webSocket: client } as ResponseInit)
  }

  async webSocketMessage(ws: Socket, raw: unknown): Promise<void> {
    const [tag, now] = [tagOf(ws), this.now()]
    if (!tag) return
    const room = await this.load(ws)
    if (!room || room.over(now)) return this.end()
    const mail = room.hear(tag.n, tag.key, raw, now)
    if (!mail) {
      this.shut(ws, SHUT.noise, 'noise')
      this.tell(room.leave(tag.n, tag.key, now))
      return this.write()
    }
    ws.serializeAttachment({ ...tag, at: now, room: room.s } satisfies Tag)
    this.tell(mail)
    this.carry()
  }
  /** Whoever has no socket left has gone. Asked this way because a closing socket may no longer say whose it was. */
  async webSocketClose(ws: Socket): Promise<void> {
    const room = await this.load(ws)
    if (!room) return
    const here = this.ctx.getWebSockets().filter((s) => s !== ws).map((s) => tagOf(s)?.key)
    const left = room.s.people.flatMap((p, i) => (p && !here.includes(p.key) ? [{ n: (i + 1) as Seat, key: p.key }] : []))
    if (!left.length) return
    for (const p of left) this.tell(room.leave(p.n, p.key, this.now()))
    await this.write()
  }
  webSocketError(ws: Socket): Promise<void> {
    return this.webSocketClose(ws)
  }

  async alarm(): Promise<void> {
    const room = await this.load()
    if (!room || room.over(this.now())) await this.end()
    else await this.ctx.storage.setAlarm(room.ends())
  }

  /** After a sleep: the newest copy among the open sockets, or the written one when there is none. */
  private async load(ws?: Socket): Promise<Room | null> {
    if (this.room) return this.room
    const copies = [...this.ctx.getWebSockets(), ...(ws ? [ws] : [])].flatMap((s) => tagOf(s)?.room ?? [])
    const kept = await this.ctx.storage.get<State>('room')
    // nothing written: this room has ended, whatever a closing socket still remembers
    const newest = kept && copies.reduce((a, b) => (b.v > a.v ? b : a), kept)
    return (this.room = newest ? new Room(newest) : null)
  }
  private tell(mail: Mail[]): void {
    if (!mail.length) return
    const open = this.ctx.getWebSockets().map((ws) => ({ ws, tag: tagOf(ws) }))
    for (const { to, says } of mail) for (const { ws, tag } of open) if (tag?.n === to && tag.key === this.room?.s.people[to - 1]?.key) try { ws.send(JSON.stringify(says)) } catch { /* it is closing: its goodbye comes next */ }
  }
  /** Gives every open socket the room as it is now. */
  private carry(): void {
    for (const ws of this.ctx.getWebSockets()) {
      const tag = tagOf(ws)
      if (tag && this.room) ws.serializeAttachment({ ...tag, room: this.room.s } satisfies Tag)
    }
  }
  private async write(): Promise<void> {
    this.carry()
    await this.ctx.storage.put('room', this.room!.s)
    await this.ctx.storage.setAlarm(this.room!.ends())
  }
  /** Frees the seats of who has not given a sign for a while. */
  private dropSilent(room: Room, now: number): boolean {
    let any = false
    for (const ws of this.ctx.getWebSockets()) {
      const tag = tagOf(ws)
      if (!tag || now - Math.max(tag.at, this.ctx.getWebSocketAutoResponseTimestamp(ws)?.getTime() ?? 0) < SILENT) continue
      this.shut(ws, SHUT.lost, 'lost')
      this.tell(room.leave(tag.n, tag.key, now))
      any = true
    }
    return any
  }
  private shut(ws: Socket, code: number, why: string): void {
    // without its tag, whatever this socket still does means nothing here
    try { ws.serializeAttachment(null) } catch { /* already closed */ }
    try { ws.close(code, why) } catch { /* already closed */ }
  }
  private refuse(code: number, why: string): Response {
    const { 0: client, 1: server } = new WebSocketPair()
    server.accept()
    server.close(code, why)
    return new Response(null, { status: 101, webSocket: client } as ResponseInit)
  }
  private async end(): Promise<void> {
    this.room = null
    for (const ws of this.ctx.getWebSockets()) this.shut(ws, SHUT.over, 'over')
    await this.ctx.storage.deleteAlarm()
    await this.ctx.storage.deleteAll()
  }
}
/** null: no longer ours, or already too closed to say whose it was. */
function tagOf(ws: Socket): Tag | null {
  try { return ws.deserializeAttachment() as Tag | null } catch { return null }
}
