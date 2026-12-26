// The door Cloudflare opens. It exports the server and the rooms for two (a Durable Object, named in wrangler.jsonc), and
// nothing else: whatever else came out of this file, Cloudflare would take for another part of the program to be run.
import { createApp } from './app.ts'

export { PairRoom } from './pair-room.ts'
export default createApp({ fetch: (...a) => fetch(...a), now: () => Date.now() })
