// The server's half of a WebSocket (RFC 6455), by hand and only as much as this needs: short text messages, ping and close.
import { createHash } from 'node:crypto'
import type { Duplex } from 'node:stream'
import type { End } from './rooms.ts'

function frame(kind: number, body: Buffer): Buffer {
  const head = body.length < 126 ? Buffer.from([0x80 | kind, body.length]) : Buffer.from([0x80 | kind, 126, body.length >> 8, body.length & 255])
  return Buffer.concat([head, body])
}
const goodbye = (code: number, reason: string): Buffer => (code === 1005 ? Buffer.alloc(0) : Buffer.concat([Buffer.from([code >> 8, code & 255]), Buffer.from(reason)]))

/** Finishes the handshake and ties the browser's socket to the page's end of the pair. */
export function carryOver(socket: Duplex, key: string, end: End): void {
  socket.write(['HTTP/1.1 101 Switching Protocols', 'Upgrade: websocket', 'Connection: Upgrade', `Sec-WebSocket-Accept: ${createHash('sha1').update(`${key}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest('base64')}`, '', ''].join('\r\n'))
  let had = Buffer.alloc(0)
  const drop = (code: number) => { end.close(code); socket.end() }
  socket.on('data', (d: Buffer) => {
    had = Buffer.concat([had, d])
    for (;;) {
      if (had.length < 2) return
      const [kind, whole, masked] = [had[0] & 15, (had[0] & 0x80) > 0, (had[1] & 0x80) > 0]
      let [size, at] = [had[1] & 127, 2]
      // nothing of ours is this long, nor comes in pieces
      if (!masked || !whole || size === 127) return drop(1002)
      if (size === 126) {
        if (had.length < 4) return
        size = had.readUInt16BE(2)
        at = 4
      }
      if (had.length < at + 4 + size) return
      const mask = had.subarray(at, at + 4)
      const body = Buffer.from(had.subarray(at + 4, at + 4 + size).map((x, i) => x ^ mask[i % 4]))
      had = had.subarray(at + 4 + size)
      if (kind === 1 && end.open) end.send(body.toString())
      else if (kind === 9) socket.write(frame(10, body))
      else if (kind === 8) return drop(body.length >= 2 ? body.readUInt16BE(0) : 1005)
    }
  })
  socket.on('close', () => end.close(1006))
  socket.on('error', () => end.close(1006))
  end.onmessage = (text) => void socket.write(frame(1, Buffer.from(text)))
  end.onclose = (code, reason) => { if (code !== 1006 && socket.writable) socket.end(frame(8, goodbye(code, reason))) }
}
