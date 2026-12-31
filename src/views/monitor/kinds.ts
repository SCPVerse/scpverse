// P13: the five other ways the monitor calls. Each one is its own object: a phone that has to be picked up, a picture that
// has to be tuned, a page that prints, a team that will not wait long and a Site that goes dark. All of them end at a real
// file, handed over by index.ts. Loaded with the first alert, so the first screen stays light.
import { type Text, FORCED, taleOf } from '../../data/alerts'
import { OPEN, READS, ASK, SEEN, type Order, ORDERS, ANY_ORDER } from '../../data/alerts-field'
import { TALE } from '../../data/alerts-tales'
import { keyOf } from './kind-desk'
export { baseOf, can, keyOf, type Running, type Sig } from './kind-desk'
export { call } from './kind-call'
export { cam } from './kind-cam'
export { fax } from './kind-fax'
export { team } from './kind-team'
export { silence } from './kind-silence'

export { ORDERS, TEAM } from '../../data/alerts-field'
export { LIGHT_AT, TALE } from '../../data/alerts-tales'

/** Every line that a voice could say, for pesquisa/falas/monitor.json. */
export function script(): { key: string; who: string; en: string; pt: string }[] {
  const out = new Map<string, { key: string; who: string; en: string; pt: string }>()
  const add = (who: string, t: Text) => void out.set(keyOf(who, t), { key: keyOf(who, t), who, en: t.en, pt: t['pt-BR'] })
  for (const w of ['a', 'b'] as const) {
    ;[...OPEN[w], ...READS].forEach((t) => add(w, t))
    Object.values(ASK).forEach((q) => [q.ask, ...q.back].forEach((t) => add(w, t)))
  }
  for (const v of Object.values(SEEN)) v.see.forEach((t) => add(v.who, t))
  const orders = (o: Order) => [o.say, ...o.opts.map((p) => p.res)].forEach((t) => add('r', t))
  Object.values(ORDERS).forEach(orders)
  ANY_ORDER.say.forEach((t) => add('r', t))
  ANY_ORDER.opts.forEach((p) => add('r', p.res))
  for (const t of Object.values(TALE))
    t.pages.forEach((p) => {
      for (const c of [0, 1, 2]) {
        const q = p([c, c, c, c, c])
        if (q.order) orders(q.order)
        if (q.kind === 'call') [...q.lines, q.bridge, ...(q.ask ? [q.ask, ...q.back!] : [])].forEach((l) => add(q.who!, l))
      }
    })
  return [...out.values()]
}
export { FORCED, taleOf }
