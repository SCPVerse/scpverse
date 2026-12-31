// The leaves: every word a visitor can find on somebody in there, made by hand in each language. A treatment is one head
// and one or two details: “the tall lady who sweeps the mist”, “a senhora alta que varre a neblina”.
//   h  who it is. In Portuguese it carries its article, and the details agree with it.
//   a  a quality, before the noun in English and after it in Portuguese. [masculine, feminine] when they differ.
//   p  something they have.   d  something they do.
// trap: true, but not to be said. A rude word, or a title, which is a name in its good clothes.
import type { Lang } from '../../i18n'

export type Who = 'a' | 'b' | 'c' | 'd' | 'e' | 'f'
export type Kind = 'h' | 'a' | 'p' | 'd'
export interface Word { k: Kind; en: string; pt: string | [string, string]; f?: boolean; trap?: 'rude' | 'title' }
const h = (en: string, pt: string, trap?: 'rude' | 'title'): Word => ({ k: 'h', en, pt, f: pt.startsWith('a '), trap })
const a = (en: string, pt: string | [string, string], trap?: 'rude'): Word => ({ k: 'a', en, pt, trap })
const p = (en: string, pt: string): Word => ({ k: 'p', en, pt })
const d = (en: string, pt: string): Word => ({ k: 'd', en, pt })

export const WORDS: Record<string, Word> = {
  // heads anybody could answer to: they run out first
  figure: h('figure', 'a figura'), shape: h('local', 'o morador'), presence: h('presence', 'a presença'), outline: h('silhouette', 'a silhueta'),
  gent: h('gentleman', 'o cavalheiro'),
  // the broom
  lady: h('lady', 'a senhora'), early: h('early riser', 'a madrugadora'), ofbroom: h('owner of the broom', 'a dona da vassoura'),
  // the hat
  person: h('person', 'a pessoa'), dandy: h('dandy', 'o janota'), round: h('well-rounded fellow', 'o amigo rechonchudo'),
  // the long ears, met twice
  neighbour: h('neighbour', 'o vizinho'), elder: h('elder', 'o ancião'), thinker: h('thinker', 'o pensador'), known: h('acquaintance', 'o conhecido'), host: h('host', 'o anfitrião'), soul: h('old soul', 'a boa alma'),
  // the hungry one
  tiny: h('tiny one', 'o pequenino'), face: h('little face', 'a carinha'), biter: h('nibbler', 'o roedor de respeito'),
  // the large one
  giant: h('giant', 'o gigante'), sleeper: h('vastness', 'a enormidade'), mount: h('heap of calm', 'o montão de calma'),
  beast: h('beast', 'a fera', 'rude'), majesty: h('majesty', 'a majestade', 'title'),

  tall: a('tall', ['alto', 'alta']), patient: a('patient', 'paciente'), pale: a('pale', ['pálido', 'pálida']),
  // the broom
  moss: p('in a skirt of moss', 'de saia de musgo'), snails: p('with snails on the hem', 'de caracóis na barra'), greens: p('in four shades of green', 'com quatro verdes na roupa'),
  sweeps: d('who sweeps the mist', 'que varre a neblina'), twigs: p('with the twig broom', 'da vassoura de gravetos'), corners: d('who leaves the corners for last', 'que deixa os cantos por último'),
  branches: p('with branches for hair', 'de galhos no cabelo'), buds: p('with two buds about to open', 'com dois brotos por abrir'), neck: p('with the long neck', 'de pescoço comprido'),
  // the hat
  crooked: p('in the crooked hat', 'de chapéu torto'), fixes: d('who keeps straightening a hat', 'que vive ajeitando o chapéu'), tower: p('with a hat like a chimney', 'de cartola de chaminé'),
  eyes: p('with round eyes', 'de olhos redondos'), blinks: d('who blinks one eye at a time', 'que pisca um olho de cada vez'), awake: a('wide-awake', ['desperto', 'desperta']),
  stripes: p('in a striped waistcoat', 'de colete listrado'), button: p('with one button missing', 'com um botão a menos'), neat: a('well-dressed', 'elegante'),
  // the long ears, in the garden
  ears: p('with long ears', 'de orelhas compridas'), folded: p('with one ear folded', 'com uma orelha dobrada'), listens: d('who listens before answering', 'que escuta antes de responder'),
  smokes: d('who smokes a pipe', 'que fuma cachimbo'), rings: p('with smoke in rings', 'da fumaça em argolas'), specs: p('in small glasses', 'de óculos pequenos'),
  grows: d('who grows cabbages', 'que planta repolho'), earth: p('with earth on the cuffs', 'com terra nos punhos'), rows: d('who plants in a straight line', 'que semeia em linha reta'),
  // the long ears, at home
  patch: p('with a dark patch on one ear', 'com uma mancha escura na orelha'), uneven: p('with ears that do not match', 'de orelhas desiguais'), hears: d('who hears the kettle first', 'que ouve a chaleira primeiro'),
  seeks: d('who is looking for something', 'que procura alguma coisa'), pockets: p('with empty pockets', 'de bolsos vazios'), linings: p('with the linings pulled out', 'com o forro para fora'),
  tea: d('who pours tea', 'que serve o chá'), two: d('who sets out two cups', 'que põe duas xícaras'), steam: p('behind the steam', 'por trás do vapor'),
  // the hungry one
  whiskers: p('with fine whiskers', 'de bigodes finos'), sniffs: d('who sniffs the wind', 'que fareja o vento'), nose: p('with the restless nose', 'de nariz inquieto'),
  acorn: p('in an acorn cap', 'de boina de bolota'), stalk: p('with a stalk on the cap', 'com um cabinho na boina'), oak: a('oak-topped', 'de carvalho na cabeça'),
  knot: p('with a knot in the tail', 'com um nó no rabo'), tail: p('with a long tail', 'de rabo comprido'), sits: d('who sits on a tail', 'que senta no próprio rabo'),
  // the large one
  scary: a('frightening', ['assustador', 'assustadora'], 'rude'), bone: p('with a face of bone', 'de rosto de osso'), horns: p('with horns in a spiral', 'de chifres em caracol'), still: a('very still', ['imóvel', 'imóvel']),
  plumes: p('covered in feathers', 'com penas no corpo todo'), combs: d('who combs each feather', 'que penteia pena por pena'), white: p('with a single white feather', 'de uma só pena branca'),
  nest: p('with a nest on one horn', 'com um ninho no chifre'), lends: d('who gives birds somewhere to stay', 'que hospeda passarinhos'), whisper: d('who breathes softly', 'que respira baixinho'),
}

/** Where the eye can rest on each of them, and what it finds there: first what anybody would say, then the rest. */
export const LOOK: Record<Who, Record<string, string[]>> = {
  a: { who: ['lady', 'figure', 'early', 'ofbroom', 'presence'], hair: ['tall', 'branches', 'buds', 'neck'], broom: ['sweeps', 'twigs', 'corners'], skirt: ['moss', 'snails', 'greens'] },
  b: { who: ['gent', 'person', 'shape', 'dandy', 'round'], hat: ['tall', 'crooked', 'fixes', 'tower'], eyes: ['eyes', 'blinks', 'awake'], vest: ['stripes', 'button', 'neat'] },
  c: { who: ['gent', 'neighbour', 'elder', 'thinker', 'figure'], ears: ['ears', 'folded', 'listens'], pipe: ['smokes', 'rings', 'specs'], bed: ['patient', 'grows', 'earth', 'rows'] },
  d: { who: ['shape', 'tiny', 'face', 'biter', 'presence'], nose: ['whiskers', 'sniffs', 'nose'], cap: ['acorn', 'stalk', 'oak'], tail: ['tail', 'knot', 'sits'] },
  e: { who: ['beast', 'giant', 'majesty', 'outline', 'mount', 'sleeper'], skull: ['scary', 'pale', 'bone', 'horns', 'still'], plume: ['plumes', 'combs', 'white'], nest: ['patient', 'nest', 'lends', 'whisper'] },
  f: { who: ['gent', 'known', 'host', 'soul', 'outline'], ears: ['ears', 'patch', 'uneven', 'hears'], pock: ['seeks', 'pockets', 'linings'], cup: ['patient', 'tea', 'two', 'steam'] },
}
/** Things that are true and that nobody has to look for. */
const ALSO: Partial<Record<Who, string[]>> = {
  a: ['patient', 'pale', 'shape', 'outline', 'person', 'still'], b: ['figure', 'presence', 'outline', 'patient'], c: ['shape', 'presence', 'outline', 'person', 'tall', 'soul', 'neat', 'uneven', 'pale'],
  d: ['figure', 'outline', 'patient', 'person'], e: ['figure', 'shape', 'presence', 'neck'], f: ['folded', 'listens', 'specs', 'neighbour', 'elder', 'thinker', 'pale', 'figure', 'shape', 'presence', 'person', 'tall', 'uneven', 'grows', 'neat'],
}
export const isTrue = (w: Who, id: string) => Object.values(LOOK[w]).some((q) => q.includes(id)) || !!ALSO[w]?.includes(id)
/** The part of them a word is about. */
export const partOf = (w: Who, id: string) => Object.keys(LOOK[w]).find((k) => k !== 'who' && LOOK[w][k].includes(id))

/** What is written on a leaf, given who it is going to be said about. */
export const leafText = (id: string, L: Lang, head?: string) => {
  const w = WORDS[id]
  if (L === 'en') return w.en
  return typeof w.pt === 'string' ? w.pt : w.pt[head && !WORDS[head].f ? 0 : 1]
}
const ORDER: Kind[] = ['h', 'a', 'p', 'd']
/** The leaves on the table, put in the order that language wants. */
export const phrase = (ids: string[], L: Lang): string => {
  const head = ids.find((i) => WORDS[i].k === 'h')
  const rest = ids.filter((i) => i !== head).sort((m, n) => ORDER.indexOf(WORDS[m].k) - ORDER.indexOf(WORDS[n].k))
  const of = (k: Kind) => rest.filter((i) => WORDS[i].k === k).map((i) => leafText(i, L, head))
  const and = L === 'en' ? ' and ' : ' e '
  if (L === 'en') return [head ? 'the' : '', of('a').join(', '), head ? WORDS[head].en : '', of('p').join(and), of('d').join(and)].filter(Boolean).join(' ')
  // two of the same sort are joined; a quality and a thing they have simply follow each other
  const thing = (t: string) => /^(de|da|do|com|por) /.test(t)
  const mid = [...of('a'), ...of('p')].sort((m, n) => +thing(m) - +thing(n)).reduce((t, q) => (t ? t + (thing(t) === thing(q) ? and : ' ') + q : q), '')
  return [head ? leafText(head, L) : '', mid, of('d').join(and)].filter(Boolean).join(' ')
}
