// What can be held in the mind about SCP-055: only what it is not. A sentence is read one clause at a time, because
// "it is not round, it is square" says one thing that stays and one thing that goes.
import type { Lang } from '../../i18n'

const END = '(?=$|[\\s,;:.!?])'
const W = (w: string) => new RegExp(`(?:^|\\s)(?:${w})${END}`, 'i')
/** Verbs that say what it is, does or has. They only count when nothing denies them first. */
const VERB = {
  en: W("(?:it|that|this|he|she|they|there)['’](?:s|re)|is|are|was|were|be|has|have|had|looks?|seems?|can|could|does|did|will|would|makes?|weighs?|smells?|sounds?|glows?|moves?|floats?|flies|talks?|speaks?|eats?|lives?|knows?|likes?|wants?|feels?|contains?|kills?"),
  'pt-BR': W('é|eh|está|esta|tá|são|era|foi|ser|seja|tem|têm|tinha|parece|parecia|fica|pode|consegue|faz|serve|cabe|pesa|cheira|brilha|flutua|voa|anda|mexe|fala|come|mora|vive|sabe|gosta|quer|mata|contém|lembra|some|aparece'),
}
const NO = {
  en: W("not|never|cannot|nobody|nothing|none|neither|nor|no|ain['’]?t|(?:is|are|was|were|do|does|did|has|have|had|ca|could|wo|would|should)n['’]?t"),
  'pt-BR': W('n[ãa]o|nunca|jamais|nem|ningu[ée]m|nada|nenhum|nenhuma'),
}
/** A "not" that says what it is after all: not only, nothing but, não passa de. */
const TRICK = {
  en: W('only|just|merely|nothing but|other than|anything but|not without'),
  'pt-BR': W('só|so|somente|apenas|senão|senao|a não ser|não passa de|nao passa de|não deixa de|nao deixa de|não é sem|nao é sem'),
}
/** Two of these in one clause and it is a yes again. */
const HARD = { en: /\b(?:not|never|cannot)\b|n['’]t\b/gi, 'pt-BR': /(?:^|\s)(?:n[ãa]o|nunca|jamais)(?=$|[\s,;:.!?])/gi }
const WITHOUT = W('sem|without')
const THAT = W('que|which|that|who|onde|where')
const TAG = /^(?:n[ãa]o [ée]|n[ée]|certo|isn['’]?t it|is it not|right)$/i
const BUT = /^(?:mas|por[ée]m|e sim|sim|but|yet|rather|yes)(?=\s|$)/i
const CUT = /[,;:.!?\n]+|\s[-–—]\s|(?<!nothing)\s+(?=(?:mas|por[ée]m|e sim|but|yet)\s)|\s+(?:e|and)\s+(?=(?:ele|ela|isso|é|está|tem|parece|faz|n[ãa]o|nunca|it|it['’]s|is|isn['’]t|has|looks|can|not|never)\s)/i

const at = (re: RegExp, t: string) => t.search(re)
function denies(t: string, L: Lang, before: boolean) {
  // people write in the other language too, but the Portuguese "no" (in the) denies nothing
  const langs: Lang[] = L === 'en' || !/[ãõçéêáíóú]|(?:^|\s)(?:ele|ela|isso|uma?|o|a|de|no|na)(?=\s|$)/i.test(t) ? [L, L === 'en' ? 'pt-BR' : 'en'] : [L]
  for (const l of langs) {
    if (TRICK[l].test(t) && NO[l].test(t)) return false
    const n = at(NO[l], t)
    if (n < 0) continue
    const v = at(VERB[l], t)
    const q = at(THAT, t)
    // "it has no lid": the "no" comes right after the verb. "A box that is not open" is still a box.
    if (q >= 0 && q < n) return false
    if (v >= 0 && v < n && /\s/.test(t.slice(v, n).trim())) return false
    // the emphatic one at the end: "não é não"
    return (t.replace(/(\S)\s+n[ãa]o$/i, '$1').match(HARD[l]) ?? []).length < 2
  }
  if (WITHOUT.test(t) && at(WITHOUT, t) === 0) return true
  // "not round, blue or soft": a list goes on with what came before it
  return before && !BUT.test(t) && langs.every((l) => !VERB[l].test(t))
}

/** What stays of a sentence. The same text when all of it stays, '' when none does. */
export function strain(text: string, L: Lang): string {
  const all = text.split(CUT).map((c) => c.trim()).filter(Boolean)
  const keep: string[] = []
  let last = false
  all.forEach((c, i) => {
    if (i && TAG.test(c)) return
    last = denies(c, L, last)
    if (last) keep.push(c.replace(BUT, '').trim())
  })
  return keep.length === all.length ? text.trim() : keep.join(', ')
}
