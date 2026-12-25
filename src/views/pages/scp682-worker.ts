import { body, type Spec } from './scp682-body'

const w = self as unknown as { onmessage: (e: MessageEvent<Spec & { n: number }>) => void; postMessage(m: unknown, t: Transferable[]): void }
w.onmessage = (e) => {
  const s = body(e.data)
  w.postMessage({ n: e.data.n, s }, Object.values(s).map((a) => (a as Float32Array).buffer as ArrayBuffer))
}
