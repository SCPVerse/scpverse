// The visit to SCP-049 as plain data: what he says next, how many fingers he has opened, and why.
// No drawing and no clock in here, so any moment can be kept and gone back to (tools/check/jobs/k049-logic.cjs plays it).
import type { Key } from './pv049-lines'

/** What troubles him right now. Each has one answer that settles him; the lavender settles all while it lasts.
 * 'glove' is the last one: only the little finger is still closed, and the hand is on its way. */
export type Cue = 'hands' | 'near' | 'breath' | 'still' | 'glove'
export type End = 'page' | 'early' | 'well' | 'ill' | 'guards'
export type Node = 'door' | 'hello' | 'bag' | 'eat' | 'ask1' | 'sleep' | 'ask2' | 'care' | 'ask3' | 'journal' | 'signs' | 'truth' | 'mem' | 'well'
export interface Move { k: 'say' | 'do'; id: string }
export interface S {
  at: Node
  /** The turn this is, and so its place in the list of moments. */
  turn: number
  /** Fingers of his hand that are open, and what opened each one. */
  f: number
  why: { k: string; at: number }[]
  cue: Cue | null
  missed: boolean
  lav: number
  far: boolean
  held: boolean
  bag: number
  facts: string[]
  spec: string
  ate: string
  sleep: string
  truth: string
  solved: number
  shown: number
  subj: number
  asked: boolean
  /** He has already asked if you feel well. */
  greeted: boolean
  taught: string[]
  // ---- what the last move brought
  say: Key[]
  body: string
  hint: Key | null
  /** What has just been done, for the picture. */
  did: string
  end: End | null
}
export const begin = (): S => ({
  at: 'door', turn: 0, f: 0, why: [], cue: null, missed: false, lav: 3, far: false, held: false, bag: 0, facts: [], spec: '', ate: '', sleep: '', truth: '',
  solved: 0, shown: 0, subj: 0, asked: false, greeted: false, taught: [], say: ['h.goal'], body: 'calm', hint: null, did: '', end: null,
})

const SUBJ = ['sub.goat', 'sub.rod', 'sub.town']
const FACT: Record<string, string> = { 'q.what': 'name', 'q.black': 'black', 'q.see': 'see', 'q.me': 'day' }
const NEXT: Partial<Record<Node, Node>> = { hello: 'bag', eat: 'ask1', ask1: 'sleep', sleep: 'ask2', ask2: 'care', care: 'ask3', ask3: 'journal', truth: 'mem', mem: 'well' }

/** What can be said now. */
export function replies(s: S): string[] {
  if (s.end) return []
  if (s.cue === 'glove') return ['on.glove']
  if (s.cue) return ['on', SUBJ[s.subj % 3]]
  const left = ['q.what', 'q.black', 'q.see', 'q.me'].filter((q) => !s.facts.includes(FACT[q]))
  switch (s.at) {
    case 'hello': return ['spec.med', 'spec.write', 'spec.cook']
    case 'eat': return ['eat.none']
    case 'ask1': return left.filter((q) => q !== 'q.me')
    case 'ask2': case 'ask3': return left.slice(0, 3)
    case 'sleep': return ['sleep.good', 'sleep.bad', 'sleep.you']
    case 'care': return ['care.some', 'care.none', 'care.you']
    case 'truth': return ['truth.soft', 'truth.hard', 'truth.quiet']
    case 'mem': return s.sleep === 'you' ? ['mem.tell', 'sleep.bad'] : ['mem.yes', `mem.no.${s.sleep}`, 'mem.dodge']
    case 'well': return ['well.yes', 'well.odd', ...(s.solved === 3 && !s.asked ? ['well.page'] : [])]
    default: return []
  }
}
/** What can be touched now, and which of them the moment is about. */
export function things(s: S): { id: string; now: boolean }[] {
  if (s.end) return []
  if (s.at === 'door') return [{ id: 'seat', now: true }]
  if (s.at === 'signs' && !s.cue) return []
  const now = (id: string) => (s.cue ? RIGHT[s.cue].includes(id) : false)
  const out: { id: string; now: boolean }[] = []
  if (!s.cue && s.at === 'bag') out.push({ id: 'bag', now: true })
  if (!s.cue && s.at === 'journal' && !s.far) out.push({ id: 'book', now: true })
  if (!s.cue && s.at === 'eat') out.push(...['cheese', 'pork', 'cracker'].map((id) => ({ id, now: true })))
  out.push({ id: 'hands', now: now('hands') })
  out.push(s.far ? { id: 'closer', now: s.at === 'journal' && !s.cue } : { id: 'chair', now: now('chair') })
  if (s.lav) out.push({ id: 'lav', now: now('lav') })
  out.push({ id: s.held ? 'press' : 'button', now: now('button') }, { id: 'door', now: now('door') })
  return out
}
const RIGHT: Record<Cue, string[]> = { hands: ['hands'], near: ['chair'], breath: ['lav', 'chair'], still: [], glove: ['button', 'door'] }

/** One choice in one place. Either it lies on the table and you touch it there... */
export function onTable(s: S): string[] {
  if (s.end || s.cue) return []
  switch (s.at) {
    case 'door': return ['seat']
    case 'bag': return ['bag']
    case 'eat': return ['cheese', 'pork', 'cracker', 'none']
    case 'journal': return [s.far ? 'closer' : 'book']
    default: return []
  }
}
/** ...or it is in front of you: what you can do about what troubles him, then what you can say. */
export function atHand(s: S): Move[] {
  if (s.end || onTable(s).length) return []
  const can = things(s).map((t) => t.id)
  const acts = !s.cue ? [] : (s.cue === 'glove' ? ['button', 'press', 'door', 'lav'] : ['hands', 'chair', 'lav', ...(s.f >= 3 ? ['button', 'press'] : [])]).filter((id) => can.includes(id))
  return [...acts.map((id): Move => ({ k: 'do', id })), ...replies(s).map((id): Move => ({ k: 'say', id }))]
}
/** Everything else that is within reach stays silent, and answers if you touch it. */
export const quiet = (s: S): string[] => {
  const shown = [...onTable(s), ...atHand(s).map((m) => m.id)]
  return s.at === 'door' || s.at === 'signs' ? [] : things(s).map((t) => t.id).filter((id) => !shown.includes(id))
}

/** The words with which he comes to a point of the conversation. */
function opens(s: S): Key[] {
  switch (s.at) {
    case 'journal': return [s.far ? 'journal.far' : 'journal']
    case 'signs': return ['book.open']
    case 'truth': return ['book.stay']
    case 'mem': return [s.sleep === 'good' ? 'mem.good' : s.sleep === 'bad' ? 'mem.bad' : 'mem.you']
    case 'hello': case 'bag': case 'ask1': case 'ask2': case 'ask3': case 'sleep': case 'care': return [s.at]
    case 'well': return [(s.greeted ? 'well.again' : `well.${s.spec}`) as Key]
    default: return []
  }
}

export function play(old: S, m: Move): S {
  const s: S = { ...old, why: [...old.why], facts: [...old.facts], taught: [...old.taught], greeted: old.greeted || old.say.some((k) => /^well\.(med|write|cook)$/.test(k)), turn: old.turn + 1, say: [], hint: null, did: m.id, body: 'calm' }
  const loosen = (cue: Cue, ...keys: string[]) => {
    for (const k of keys) {
      // the last finger never goes in the same breath as the one before it: there is always one turn to answer
      if (s.f >= 4 && old.f < 4) break
      s.f++
      s.why.push({ k, at: old.turn })
    }
    s.missed = false
    if (s.f >= 5) return finish('ill')
    s.cue = s.f === 4 ? 'glove' : cue
    s.body = s.cue
    if (s.cue === 'near') s.far = false // he has closed the distance himself
    if (!s.taught.includes(s.cue)) {
      s.taught.push(s.cue)
      s.hint = `h.${s.cue}` as Key
    }
  }
  const ease = (n = 1) => {
    if (s.f) s.body = 'ease'
    s.f = Math.max(0, s.f - n)
    s.why.length = s.f
    s.cue = null
    s.missed = false
  }
  const finish = (e: End) => {
    s.end = e
    s.cue = null
    if (e === 'ill') s.say.push('end.ill')
  }
  const say = (...k: string[]) => void s.say.push(...(k as Key[]))
  /** Goes on to the next point, unless something troubles him first. */
  const on = (to?: Node) => {
    if (s.end) return
    if (to) s.at = to
    if (!s.cue) say(...opens(s))
  }

  // ---- the things that end it, whatever is going on
  if (m.id === 'door') {
    say(old.f >= 4 ? 'end.run' : 'end.early')
    finish('early')
    return s
  }
  if (m.id === 'press') {
    say('g.in', old.f >= 3 ? 'end.guards' : 'end.guards0')
    finish('guards')
    return s
  }

  if (m.id === 'none') m = { k: 'say', id: 'eat.none' } // your empty plate

  // ---- your hands, the chair, the lavender, the button
  if (['hands', 'chair', 'closer', 'lav', 'button'].includes(m.id)) {
    const cue = old.cue
    const miss = () => {
      say(`not.${cue}`)
      s.body = cue!
      if (!old.missed) return void (s.missed = true)
      loosen(cue!, cue === 'glove' ? 'glove' : 'other')
    }
    if (m.id === 'closer') s.far = false
    if (m.id === 'chair') s.far = true
    if (m.id === 'lav') {
      s.lav--
      say(cue ? 'do.lav' : 'do.lav0')
      ease()
      on()
    } else if (m.id === 'button') {
      s.held = true
      if (old.f >= 3) {
        say('g.hands', 'do.button')
        ease(2)
        on()
      } else {
        say('do.button0')
        loosen('still', 'button')
      }
    } else if (m.id === 'closer') {
      say('do.closer')
      if (cue) miss()
      else on()
    } else if (!cue) {
      if (m.id === 'chair') say('do.chair0')
      else if (s.shown++ < 1) say('do.hands0')
      else {
        say('do.hands1')
        loosen('still', 'again')
      }
      on()
    } else if (RIGHT[cue].includes(m.id) || (cue === 'glove' && m.id === 'chair' && !old.missed)) {
      say(`do.${m.id}`)
      ease()
      if (!s.taught.includes('good')) {
        s.taught.push('good')
        s.hint = 'h.good'
      }
      on()
    } else miss()
    return s
  }

  // ---- something troubles him, and you speak
  if (old.cue) {
    if (m.id.startsWith('sub.')) {
      if (old.cue === 'still') {
        s.subj++
        say(m.id)
        ease()
        on()
      } else {
        say(`not.${old.cue}`)
        s.body = old.cue
        if (old.missed) loosen(old.cue, old.cue === 'glove' ? 'glove' : 'other')
        else s.missed = true
      }
    } else {
      if (old.cue !== 'glove') say(`on.${old.cue}`)
      s.cue = null
      // the first time is only a warning: somebody has just explained the sign
      if (old.cue === 'glove' || old.hint !== `h.${old.cue}`) loosen(old.cue, old.cue)
      // he goes on talking, with one more finger loose
      if (s.cue !== 'glove' && !s.end) {
        s.cue = null
        s.body = old.cue
        on()
      }
    }
    return s
  }

  // ---- the conversation
  const next = NEXT[old.at]
  switch (m.id) {
    case 'seat':
      on('hello')
      break
    case 'spec.med': case 'spec.write': case 'spec.cook':
      s.spec = m.id.slice(5)
      say(m.id)
      on(next)
      break
    case 'book':
      on('signs')
      s.body = 'read'
      s.hint = 'h.book'
      break
    case 'bag':
      s.bag++
      say(`bag.${s.bag}`)
      if (s.bag === 4) s.at = 'eat'
      break
    case 'cheese': case 'pork': case 'cracker': case 'eat.none':
      s.ate = m.id.replace('eat.', '')
      say(`eat.${s.ate}`, 'look.hands')
      loosen('hands', ...(s.ate === 'none' ? ['meal', 'none'] : ['meal']))
      on(next)
      break
    case 'q.what': case 'q.black': case 'q.see': case 'q.me':
      s.facts.push(FACT[m.id])
      say(m.id)
      if (m.id === 'q.what') loosen('still', 'what')
      if (m.id === 'q.see') loosen('near', 'see')
      if (m.id === 'q.me') loosen('hands', 'me')
      on(next)
      break
    case 'sleep.good': case 'sleep.bad': case 'sleep.you':
      if (old.at === 'mem') {
        say('mem.told')
        on(next)
        break
      }
      s.sleep = m.id.slice(6)
      say(m.id)
      if (s.sleep === 'bad') loosen('near', 'sleep')
      on(next)
      break
    case 'care.some': case 'care.none': case 'care.you':
      say(m.id)
      if (m.id === 'care.none') loosen('breath', 'care')
      if (m.id === 'care.you') loosen('near', 'you')
      on(next)
      break
    case 'solve':
      s.solved++
      s.say = old.say
      if (s.solved === 3) {
        s.say = []
        s.facts.push('yet')
        on('truth')
      }
      break
    case 'shut':
      say('book.shut')
      on('mem')
      break
    case 'truth.soft': case 'truth.hard': case 'truth.quiet':
      s.truth = m.id.slice(6)
      say(m.id)
      if (s.truth === 'hard') loosen('breath', 'hard', 'hard')
      if (s.truth === 'quiet') ease()
      on(next)
      break
    case 'mem.tell':
      say('mem.told')
      on(next)
      break
    case 'mem.no.good': case 'mem.no.bad':
      say('mem.right')
      ease()
      on(next)
      break
    case 'mem.yes': case 'mem.dodge':
      say('mem.wrong')
      loosen('still', 'agree')
      on(next)
      break
    case 'well.odd':
      say('well.odd')
      loosen('near', 'odd')
      break
    case 'well.yes':
      if (s.f <= 2) {
        say('end.well')
        finish('well')
      } else {
        say('look.long')
        loosen('hands', 'look')
      }
      break
    case 'well.page':
      if (s.f <= 2 && s.truth !== 'hard') {
        say('end.page')
        finish('page')
      } else {
        s.asked = true
        say('page.no')
        loosen('breath', 'page')
      }
      break
  }
  return s
}
