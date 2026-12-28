// node tools/002/junta.mjs out.png a.luz b.luz ...  several developed side by side, to look at them together
import { clean, develop, load, png } from './post.mjs'
const [out, ...f] = process.argv.slice(2), look = JSON.parse(process.env.LOOK || '{"exposure":1.5,"wb":[1.02,1,0.94],"glow":0.28,"grain":0.05,"vig":0.3,"sat":1.04}')
const im = f.map((q) => { const l = load(q); return develop(process.env.RAW ? l : clean(l), look) }), W = im.reduce((a, b) => a + b.w + 8, 0), H = Math.max(...im.map((q) => q.h)), p = new Uint8Array(W * H * 3).fill(40); let x = 0
for (const q of im) { for (let y = 0; y < q.h; y++) p.set(q.p.subarray(y * q.w * 3, (y + 1) * q.w * 3), (y * W + x) * 3); x += q.w + 8 }
png(out, { w: W, h: H, p, ch: 3 })
