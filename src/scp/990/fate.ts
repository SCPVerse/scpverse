// SCP-990: what he says is coming. Each line is about something the visitor may do on this site, and the page checks it
// against what this browser remembers. When it does not happen, he says so. Nothing is counted.
import type { Lang } from '../../i18n'
import type { Text } from '../../ui/scp-page'
import { getMine, getNote, setNote } from '../../store'
import { scps } from '../../data/scps'
import { yuleNow } from '../../data/yule'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
export interface Base { seen: Record<string, number>; been: Record<string, number>; fav: number }
/** One page of the notebook. */
export interface Night { d: string; at: number; id: string; name: string; fate: string | null; did: string; base: Base; came?: { at: number; id?: string } }
const KEY = '990.nights'
export const nights = () => getNote<Night[]>(KEY, [])
export const keep = (n: Night) => setNote(KEY, [...nights().filter((o) => o.d !== n.d), n].slice(-40))
export const tear = () => setNote(KEY, [])

export const day = (t = yuleNow()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`
export const snapshot = (): Base => ({ seen: Object.fromEntries(Object.entries(getMine().seen).map(([k, v]) => [k, v.n])), been: { ...getNote<Record<string, number>>('been', {}) }, fav: getMine().fav.length })

type Hit = { at: number; id?: string } | null
const opened = (n: Night, ids: string[]): Hit => {
  const s = getMine().seen
  const id = ids.find((i) => (s[i]?.n ?? 0) > (n.base.seen[i] ?? 0) && s[i].at >= n.at)
  return id ? { at: s[id].at, id } : null
}
const been = (n: Night, start: string): Hit => {
  const b = getNote<Record<string, number>>('been', {})
  return Object.keys(b).some((k) => k.startsWith(start) && b[k] > (n.base.been[k] ?? 0)) ? { at: Date.now() } : null
}
const has = (id: string) => scps.some((s) => s.id === id && s.route)
export interface Fate { id: string; say: Text; came: Text; ok?: () => boolean; check: (n: Night) => Hit }
const files = (id: string, ids: string[], say: Text, came: Text): Fate => ({ id, say, came, ok: () => ids.some(has), check: (n) => opened(n, ids) })
export const FATES: Fate[] = [
  files('door', ['087', '2317', '173'], x('Tomorrow you open a file with a door in it. For a moment you stand on the outside, and you like it there.', 'Amanhã você abre uma ficha que tem uma porta. Por um instante você fica do lado de fora, e gosta.'), x('You opened SCP-{id}. There is a door in it.', 'Você abriu a ficha do SCP-{id}. Ela tem uma porta.')),
  files('drink', ['294'], x('Tomorrow a machine asks what you would like to drink. Think about it before you answer.', 'Amanhã uma máquina pergunta o que você quer beber. Pense antes de responder.'), x('You went to SCP-{id}, the machine that serves anything.', 'Você foi até o SCP-{id}, a máquina que serve de tudo.')),
  files('hug', ['999'], x('Tomorrow something orange is very glad to see you.', 'Amanhã uma coisa cor de laranja fica muito feliz de ver você.'), x('You went to see SCP-{id}. It is orange, and it was glad.', 'Você foi ver o SCP-{id}. Ele é cor de laranja e ficou feliz.')),
  files('glass', ['079', '682', '049'], x('Tomorrow somebody who is locked up asks you a question. You answer it.', 'Amanhã alguém que está preso faz uma pergunta. Você responde.'), x('You opened SCP-{id}. It is locked up, and it asks.', 'Você abriu a ficha do SCP-{id}. Está preso, e pergunta.')),
  files('six', ['096', '106', '426', '4666', '2006'], x('Tomorrow a number that ends in six opens for you.', 'Amanhã um número que termina em seis se abre para você.'), x('You opened SCP-{id}. It ends in six.', 'Você abriu a ficha do SCP-{id}. Termina em seis.')),
  files('shop', ['3008', '895', '1171'], x('Tomorrow you look at something through a pane of glass, or down an aisle with no end. One of the two.', 'Amanhã você olha para alguma coisa por um vidro, ou por um corredor de loja que não acaba. Um dos dois.'), x('You opened SCP-{id}. It was one of the two.', 'Você abriu a ficha do SCP-{id}. Era um dos dois.')),
  {
    id: 'again', say: x('Tomorrow you go back to a place you already know. You will say it has changed. It was you.', 'Amanhã você volta a um lugar que já conhece. Vai dizer que ele mudou. Quem mudou foi você.'), came: x('You opened SCP-{id} again.', 'Você abriu de novo a ficha do SCP-{id}.'),
    ok: () => Object.keys(getMine().seen).some((k) => k !== '990' && has(k)),
    check: (n) => opened(n, Object.keys(n.base.seen).filter((k) => k !== '990')),
  },
  {
    id: 'three', say: x('Tomorrow there are three doors in one day. At the third you do not knock.', 'Amanhã são três portas num dia só. Na terceira você não bate.'), came: x('You opened three different files on the same day. SCP-{id} was one of them.', 'Você abriu três fichas diferentes no mesmo dia. A do SCP-{id} foi uma delas.'),
    check: (n) => {
      const by: Record<string, [string, number][]> = {}
      for (const [k, v] of Object.entries(getMine().seen)) if (k !== '990' && v.at >= n.at) (by[day(new Date(v.at))] ??= []).push([k, v.at])
      const hit = Object.values(by).find((a) => a.length >= 3)?.sort((a, b) => a[1] - b[1])[2]
      return hit ? { at: hit[1], id: hit[0] } : null
    },
  },
  { id: 'keep', say: x('Tomorrow you keep something that does not fit in a drawer.', 'Amanhã você guarda uma coisa que não cabe em gaveta.'), came: x('You kept a file in your folder.', 'Você guardou uma ficha na sua pasta.'), check: (n) => (getMine().fav.length > n.base.fav ? { at: Date.now() } : null) },
  { id: 'film', say: x('Tomorrow they show a film, and yours is the only seat taken.', 'Amanhã passam um filme, e só a sua cadeira está ocupada.'), came: x('You went to see the recovered tapes.', 'Você foi ver as fitas recuperadas.'), check: (n) => been(n, '/tape') },
  { id: 'house', say: x('Tomorrow you see the whole house at once, with the front wall taken off.', 'Amanhã você vê a casa inteira de uma vez, sem a parede da frente.'), came: x('You looked at the Site with all its floors open.', 'Você olhou o Sítio com todos os andares abertos.'), check: (n) => been(n, '/rooms') },
  { id: 'night', say: x('Tomorrow someone goes home and leaves you a night to look after.', 'Amanhã alguém vai para casa e deixa uma noite por sua conta.'), came: x('You took the night shift.', 'Você pegou o turno da noite.'), check: (n) => been(n, '/shift') },
]
export const fateOf = (id: string | null) => FATES.find((f) => f.id === id)

/** Looks at every page of the notebook and writes down what has come true since. */
export function check(): void {
  const a = nights()
  let any = false
  for (const n of a) {
    if (n.came || !n.fate) continue
    const h = fateOf(n.fate)?.check(n)
    if (h) (n.came = h), (any = true)
  }
  if (any) setNote(KEY, a)
}
/** The next one: never the same as the last few, never something he knows cannot happen. */
export function draw(seed: number): Fate {
  const used = nights().map((n) => n.fate)
  const can = FATES.filter((f) => f.ok?.() !== false)
  const last = (f: Fate) => used.lastIndexOf(f.id)
  const old = Math.min(...can.map(last))
  const pool = can.filter((f) => last(f) === old)
  return pool[seed % pool.length]
}
const date = (t: number, L: Lang) => new Date(t).toLocaleDateString(L, { day: 'numeric', month: 'long' })
/** What the margin of a page says about its prophecy. */
export function margin(n: Night, L: Lang): string {
  const f = fateOf(n.fate)
  if (!f) return ''
  if (n.came) {
    const next = new Date(`${n.d}T12:00`)
    next.setDate(next.getDate() + 1)
    const when = day(new Date(n.came.at))
    const what = f.came[L].replace('{id}', n.came.id ?? '')
    const tail = when === day(next) ? x('The next day, as he said.', 'No dia seguinte, como ele disse.') : when === n.d ? x('It was still the same day. He got the day wrong.', 'Ainda era o mesmo dia. No dia ele errou.') : x('Not on the day he said.', 'Não foi no dia que ele disse.')
    return `${date(n.came.at, L)}. ${what} ${tail[L]}`
  }
  const days = Math.round((new Date(`${day()}T12:00`).getTime() - new Date(`${n.d}T12:00`).getTime()) / 864e5)
  return days > 1 ? x('It did not happen. He said tomorrow.', 'Não aconteceu. Ele disse amanhã.')[L] : ''
}
