// The door Cloudflare opens. It exports one thing only: whatever else came out of this file, Cloudflare would take for
// another part of the program to be run, and could refuse to publish.
import { createApp } from './app.ts'

export default createApp({ fetch: (...a) => fetch(...a), now: () => Date.now() })
