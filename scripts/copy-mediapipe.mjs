// Copies the MediaPipe WASM runtime from node_modules into public/ (item 35), so the site
// serves it itself. The 15 MB files stay out of git; this runs before dev and build.
import { copyFileSync, mkdirSync } from 'node:fs'
const from = 'node_modules/@mediapipe/tasks-vision/wasm/'
const to = 'public/mediapipe/'
mkdirSync(to, { recursive: true })
for (const f of ['vision_wasm_internal.js', 'vision_wasm_internal.wasm']) copyFileSync(from + f, to + f)
copyFileSync('node_modules/@mediapipe/tasks-vision/LICENSE', to + 'LICENSE.txt')
