// SCP-423: what he answers and how he gets into a story somebody has just written. No page in here, only words.
// He understands very little: he looks for a few subjects in what was written, and otherwise says so. In a review he
// only claims what was counted or quoted from the text. Nothing in this file keeps or sends anything.
import type { Lang } from '../../i18n'
import { x } from './scp423-lines'
import type { Text } from '../../ui/scp-page'

export const plain = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
const words = (s: string): string[] => s.match(/\p{L}+(?:[’'-]\p{L}+)*/gu) ?? []
const seed = (s: string) => [...s].reduce((a, c) => (a * 31 + c.codePointAt(0)!) >>> 0, 7)
const say = (t: Text, L: Lang, o: Record<string, string | number> = {}) => t[L].replace(/\{(\w+)\}/g, (_, k: string) => String(o[k]))
const set = (s: string) => new Set(s.split(' '))

const STOP = {
  'pt-BR': set('a o as os um uma uns umas de do da dos das no na nos nas em num numa ao aos pelo pela por para pra com sem sobre entre ate desde e ou mas que se quando como onde porque pois ja nao sim nem tambem so mais menos muito muita muitos muitas tudo todo toda todos todas nada ninguem alguem algo cada outro outra outros outras mesmo mesma isso isto aquilo esse essa este esta aquele aquela eu tu ele ela nos eles elas voce voces me te lhe meu minha meus minhas seu sua seus suas dele dela foi era eram ser sou somos sao estava estavam esta estao estar tinha tinham tem ter tenho havia ha vai vou foram ia fui fez faz fazer disse depois antes entao agora hoje ontem ainda sempre nunca aqui ali la dia vez quem qual quais'),
  en: set('a an the of to in on at by for from with without about into over under and or but that if when as where because so not no yes nor too also only more less very much many all every each everything nothing nobody somebody something other others another same this these those i you he she it we they me him her us them my your his its our their mine yours was were be is am are been being had have has do did does done will would could should can went go goes said then than now today yesterday still always never here there day time who what which one once out up down back just really'),
}
/** Words that come before a noun, and so are not the thing itself. */
const FRONT = {
  'pt-BR': set('velho velha grande pequeno pequena bom boa mau ma primeiro primeira segundo segunda terceiro terceira ultimo ultima novo nova antigo antiga unico unica pobre belo bela lindo linda enorme melhor pior maior menor proprio propria tal mesmo mesma outro outra certo certa'),
  en: set('old big small little good bad first second third last new young poor great best worst biggest smallest only whole own next red blue green black white grey brown yellow long short tall dark cold warm hot quiet empty full same other certain strange tiny huge'),
}
const RUDE = /(?:\b|_)(?:caralh|porra|merda|put[ao]s?\b|foda|fode|buceta|cu\b|viad|bosta|estupr|fuck|shit|cunt|bitch|dick\b|cock\b|puss|rape|nigg|fag|slut|whore)/
const HURT = /\b(?:quero|vou|queria|penso em|pensei em|pensando em|vontade de) (?:morrer|me matar|me cortar)|suicid|acabar com a minha vida|nao quero mais viver|kill myself|want to die|end my life|hurt myself|dont want to live|don.t want to live/
export const grave = (s: string) => HURT.test(plain(s))
const FREDS = /\b(?:fred|fredd[iy]e?|freddo|fredo|frederic\w*)\b/
export const isFred = (s: string) => FREDS.test(plain(s))

/** A few common words tell which of the two languages it is in; if they cannot, it is the page's. */
export function langOf(s: string, L: Lang): Lang {
  const w = words(plain(s))
  const n = (l: Lang) => w.filter((q) => STOP[l].has(q) && !STOP[l === 'en' ? 'pt-BR' : 'en'].has(q)).length
  const [p, e] = [n('pt-BR'), n('en')]
  return p === e ? L : p > e ? 'pt-BR' : 'en'
}
const good = (w: string, l: Lang) => [...w].length > 2 && !STOP[l].has(plain(w)) && !RUDE.test(plain(w))

// ------------------------------------------------ the journal
/** The word he takes a liking to: a thing if there is one, or the longest that does not look like a verb. */
function taste(s: string, l: Lang): string | null {
  const it = thing(s, l)?.split(' ').pop()
  if (it && [...it].length > 3) return it
  const w = words(s).filter((q) => [...q].length > 3 && [...q].length < 19 && good(q, l)).sort((a, b) => [...b].length - [...a].length)
  return w.find((q) => l === 'en' || !/(?:[aei]r|ou|iu|eu|ava|ando|endo|indo|gosta|gosto|quero|acho|embora)$/.test(plain(q))) ?? null
}
const HELP: Text = x('I am going to be serious for a line. I am only somebody at the back of the page, and this deserves a person. In the US and Canada you can call or text 988 at any hour. Anywhere else, tell somebody near you today.', 'Vou falar sério por uma linha. Eu sou só alguém no fundo da página, e isso merece uma pessoa. No Brasil, o CVV atende no 188 a qualquer hora, de graça. Em outro lugar, conte hoje para alguém perto de você.')
/** Tried in order, over the text without accents and in small letters. */
const TALK: [RegExp, ...Text[]][] = [
  [/boa noite|good ?night|\btchau\b|\bbye\b|ate (?:logo|amanha|mais)|see you/, x('Already? The lamp is still on.', 'Já? A luminária ainda está acesa.')],
  [/obrigad|valeu|\bthank/, x('Not at all. Bring me another one and we are even.', 'Imagina. Traga mais uma e estamos quites.')],
  [/\b(?:uma ia|robo|bot|chatgpt|programa|codigo)\b|inteligencia artificial|\b(?:an ai|robot|chatbot|code)\b|artificial intelligence/, x('I am a man of paper with a small supply of answers. You will hear me repeat myself.', 'Eu sou um sujeito de papel com um estoque pequeno de respostas. Você ainda vai me ver repetir alguma.')],
  [/computador|celular|internet|\bsite\b|\btela\b|computer|\bphone\b|website|\bscreen\b/, x('Not into a file. I need paper, or something that behaves like paper.', 'Em arquivo eu não entro. Eu preciso de papel, ou de alguma coisa que se comporte como papel.')],
  [/\bpreso|prisao|fugir|escapar|liberdade|\bsair\b|\blivre|trapped|prison|escape|freedom|get out|locked/, x('I have a shelf, a cover and people who bring me books. I only complain when the books stop.', 'Eu tenho estante, capa e gente que me traz livro. Só reclamo quando o livro acaba.')],
  [/morr|morte|matar|\bdie\b|dead|death|\bkill/, x('Nobody knows what would happen, and I am in no hurry to find out. When things get serious I remember an appointment.', 'Ninguém sabe o que aconteceria, e eu não tenho pressa de descobrir. Quando a coisa fica séria, eu lembro de um compromisso.')],
  [/heroi|protagonista|\bhero\b|main character|protagonist/, x('No, thank you. The hero misses half of the party.', 'Não, obrigado. O herói perde metade da festa.')],
  [/desenho|figura|imagem|ilustra|\bfoto|drawing|picture|\bimage|illustrat|photo/, x('Drawings do not listen to me. I can change the words around them, and then nothing matches.', 'Desenho não me obedece. Eu mexo nas palavras em volta, e aí nada combina.')],
  [/\bscp\b|\bsitio\b|fundacao|foundation|monstro|monster/, x('They keep most of those files away from me. I ask every time.', 'A maioria dessas fichas eles não me deixam ler. Eu peço toda vez.')],
  [/de onde|onde (?:acha|encontra)|nasceu|origem|texas|where.*(?:from|find|born)/, x('In a second-hand bookshop, inside a book that was fine without me. Before that I am not sure. I read a lot.', 'De um sebo, de dentro de um livro que estava bem sem mim. Antes disso eu não sei direito. Eu li muita coisa.')],
  [/bonit|aparencia|como voce e\b|sua cara|handsome|look like|good.looking/, x('Average height, middle years, a face you forget. If you write it down, put “handsome”. It makes no difference to the plot.', 'Altura média, meia-idade, um rosto que a gente esquece. Se for anotar, ponha “bonito”. Não atrapalha a história.')],
  [/quantos anos|\bidade\b|how old|your age/, x('It depends on the page. In a school I am a pupil.', 'Depende da página. Numa escola eu sou aluno.')],
  [/quem (?:e|eh) (?:voce|vc)|o que (?:voce|vc) e\b|who are you|what are you/, x('I live in whatever is written down. In a story I find a small job and watch.', 'Eu moro no que está escrito. Numa história eu arranjo um emprego pequeno e fico assistindo.')],
  [/(?:seu|teu) nome|como (?:voce |vc )?se chama|your name/, x('Fred. Or something close to it, if the story has other plans.', 'Fred. Ou alguma coisa parecida, se a história tiver outros planos.')],
  [/tudo bem|como (?:voce |vc )?(?:vai|esta)|how are you/, x('Well read, thank you.', 'Bem lido, obrigado.')],
  [/triste|sozinh|chorar|chorei|solidao|\bsad\b|lonely|\bcry/, x('I am sorry. I do not know how to fix that from here. If you put it in a story, I can at least sit in it with you.', 'Sinto muito. Daqui eu não sei consertar isso. Se você puser numa história, eu pelo menos me sento lá com você.')],
  [/com medo|assustad|terror|scared|afraid|horror/, x('In the frightening ones I stand near the door. So far it has worked.', 'Nas que dão medo eu fico perto da porta. Até hoje funcionou.')],
  [/te amo|gosto de voce|\bamigo|i love you|like you|friend/, x('Careful, I am only a minor character. But I did underline that.', 'Cuidado, eu sou só um figurante. Mas essa eu sublinhei.')],
  [/idiota|\bburro|\bfeio|\bchato|te odeio|\bsuck|stupid|\bboring|\bugly|hate you/, x('I have had worse reviews, and from people who had read the book.', 'Já recebi crítica pior, e de gente que tinha lido o livro.')],
  [/piada|engracad|\bjoke|funny/, x('What did one book say to the other? Nothing. They were both closed.', 'O que um livro disse para o outro? Nada. Estavam os dois fechados.')],
  [/poema|poesia|\brima|\bverso|poem|poetry|rhyme/, x('Poems are tight. I once left one with a comma in my shoe.', 'Poema é apertado. Já saí de um com uma vírgula no sapato.')],
  [/gosta de ler|\blivro|\bler\b|\bbooks?\b|\bread\b/, x('Anything with a crowd in it. Markets, weddings, railway stations.', 'Qualquer coisa com bastante gente. Feira, casamento, estação de trem.')],
  [/historia|\bconto\b|\bstory|\bstories|\btale/, x('Tell me on a whole sheet. In here I have no room to stand back and watch.', 'Conte numa folha inteira. Aqui dentro eu não tenho espaço para ficar no fundo olhando.')],
  [/ajuda|como (?:funciona|jog)|que eu faco|\bhelp\b|what do i do|how does/, x('Give me a paper, bring me close to it, and then see if you can find me.', 'Me dê um papel, me leve para perto dele e depois veja se você me acha.')],
  [/^\W*(?:oi+|ola|opa|e ai|hello|hi+|hey|bom dia|boa tarde|good (?:morning|afternoon))\b/, x('Hello again. I am still here, on this same line.', 'Oi de novo. Continuo aqui, nesta mesma linha.')],
]
/** When no subject was found, he says so and keeps one of the words. */
const LOST: Text[] = [
  x('“{w}”. I know the word. In a story I would know what to do with it.', '“{w}”. Eu conheço a palavra. Numa história eu saberia o que fazer com ela.'),
  x('I follow loose talk badly. I am better with a beginning, a middle and an end. But I liked “{w}”.', 'Conversa solta eu acompanho mal. Sou melhor com começo, meio e fim. Mas gostei de “{w}”.'),
  x('I have put “{w}” in the corner of the page. I might use it.', 'Guardei “{w}” no canto da página. Pode ser que eu use.'),
  x('I did not get all of that. I got “{w}”, and I am holding on to it.', 'Não entendi tudo. Entendi “{w}”, e estou segurando firme.'),
]
const BLANK: Text[] = [
  x('I did not follow that one. Try me with a story.', 'Essa eu não acompanhei. Me experimente com uma história.'),
  x('I read it twice and I am still at the door. Put it another way?', 'Li duas vezes e ainda estou na porta. Fala de outro jeito?'),
]
const ASKED: Text = x('Good question. I only have answers for the ones I expected, and I did not expect that one.', 'Boa pergunta. Eu só tenho resposta para as que eu esperava, e essa eu não esperava.')
const LONG: Text = x('This is nearly a story already. Take the blank sheet, I want to walk around in it.', 'Isso já é quase uma história. Pegue a folha em branco, que eu quero andar por ela.')

/** An answer, and the word he kept, if he kept one. `n` counts the answers so far, so that he does not say the same twice in a row. */
export function reply(s: string, L: Lang, n: number): { t: string; word: string | null } {
  const p = plain(s)
  if (HURT.test(p)) return { t: HELP[L], word: null }
  const hit = TALK.find(([r]) => r.test(p))
  if (hit) return { t: hit[1][L], word: null }
  const word = taste(s, langOf(s, L))
  if (words(s).length > 24) return { t: LONG[L], word }
  if (/\?\s*$/.test(s)) return { t: ASKED[L], word }
  return word ? { t: say(LOST[n % LOST.length], L, { w: word }), word } : { t: BLANK[n % BLANK.length][L], word }
}
/** A name out of whatever was written on the line: “my name is Ana”, “Ana”. */
export function nameOf(s: string): string | null {
  const t = s.trim().replace(/^(?:oi|ol[áa]|hi|hello|hey)[,!.\s]+/iu, '').replace(/^(?:(?:eu )?me chamo|(?:o )?meu nome (?:é|e)|(?:eu )?sou(?: [oa])?|my name(?:['’]s| is)|i(?:['’]m| am)|it(?:['’]s| is)|call me)\s+/iu, '')
  const w = words(t)
  // more than three words is a sentence, and not a name
  if (!w.length || w.length > 3 || /[?]/.test(s) || RUDE.test(plain(t)) || /^(?:oi+|ola|hi+|hello|hey)$|prefiro|nao|rather|not?\b|ninguem|nobody|segredo|secret/.test(plain(t))) return null
  const one: string = w[0]!
  if ([...one].length > 18 || STOP.en.has(plain(one)) || STOP['pt-BR'].has(plain(one))) return null
  return one[0].toLocaleUpperCase() + one.slice(1)
}

// ------------------------------------------------ a story of theirs
export interface Sent { t: string; /** Starts a paragraph. */ p: boolean }
export function sentences(s: string): Sent[] {
  const out: Sent[] = []
  for (const para of s.replace(/\r/g, '').split(/\n+/)) {
    const m: string[] = para.trim().match(/.+?(?:[.!?…]+["”’»)\]]*(?=\s|$)|$)/gsu) ?? []
    m.map((q) => q.trim()).filter((q) => /[\p{L}\p{N}]/u.test(q)).forEach((q, i) => out.push({ t: q, p: i === 0 && out.length > 0 }))
  }
  return out
}
/** Enough words for somebody to stand among them. */
export const fits = (s: string) => words(s).length >= 8

/** Something of theirs to look at, with the article they gave it: “o farol”, “the goat”. */
function thing(t: string, l: Lang): string | null {
  const w = t.match(/\p{L}+(?:[’'-]\p{L}+)*|[^\s\p{L}]+/gu) ?? []
  const open: Record<string, string> = l === 'en' ? { the: 'the', a: 'the', an: 'the', my: 'the', his: 'the', her: 'the' }
    : { o: 'o', a: 'a', os: 'os', as: 'as', um: 'o', uma: 'a', do: 'o', da: 'a', dos: 'os', das: 'as', no: 'o', na: 'a', nos: 'os', nas: 'as', ao: 'o', num: 'o', numa: 'a', pelo: 'o', pela: 'a' }
  for (let i = 0; i < w.length - 1; i++) {
    const art = open[w[i].toLowerCase()]
    if (!art) continue
    const noun = [w[i + 1]]
    const head = plain(noun[0])
    if (!/^\p{L}/u.test(noun[0]) || !good(noun[0], l)) continue
    // "a correr", "o viu": not a thing at all
    if (l === 'pt-BR' && /^(?:a|o|as|os|nos)$/i.test(w[i]) && /(?:[aei]r|ou|iu|eu|ava|ando|endo|indo)$/.test(head)) continue
    const after = w[i + 2]
    const front = FRONT[l].has(head) || (l === 'en' && /(?:ed|y|ful|ous|ish|ing|less|ic|al)$/.test(head))
    if (front) {
      if (!after || !/^\p{L}/u.test(after) || !good(after, l)) { if (FRONT[l].has(head)) continue } else noun.push(after)
    }
    return `${art} ${noun.join(' ')}`
  }
  return null
}
/** A name that is not only a capital at the start of a sentence. */
function person(all: Sent[], l: Lang, till: number): { name: string; at: number } | null {
  const low = new Set(all.flatMap((s) => words(s.t)).filter((w) => w === w.toLocaleLowerCase()).map(plain))
  for (let i = 0; i <= till; i++) {
    const w = words(all[i].t)
    for (let k = 1; k < w.length; k++) if (/^\p{Lu}\p{Ll}{2,}$/u.test(w[k]) && good(w[k], l) && !low.has(plain(w[k])) && !new RegExp(`[.!?“"]\\s*${w[k]}`, 'u').test(all[i].t)) return { name: w[k], at: i }
  }
  return null
}
const PAST = { en: /\b(?:was|were|had|did|went|said|came|saw|took|got|\w{3,}ed)\b/g, 'pt-BR': /\b(?:foi|foram|era|eram|tinha|havia|estava|disse|viu|fez|veio|\w{2,}(?:ou|ava|avam|aram|eram|iram|iu|eu))\b/g }
const NOW = { en: /\b(?:is|are|am|has|does|goes|says|comes|wants|\w{3,}s)\b/g, 'pt-BR': /\b(?:e|sao|esta|estao|tem|vai|vao|diz|faz|quer|vem|pode)\b/g }
type Two = [past: Text, now: Text]
const AT: Two[] = [
  [x('A man called Fred stopped to look at {it} and got in nobody’s way.', 'Um homem chamado Fred parou para olhar {it} e não atrapalhou ninguém.'), x('A man called Fred stops to look at {it} and gets in nobody’s way.', 'Um homem chamado Fred para, olha {it} e não atrapalha ninguém.')],
  [x('Somebody called Fred also saw {it}, and kept it to himself.', 'Alguém chamado Fred também viu {it}, mas guardou para si.'), x('Somebody called Fred also sees {it}, and keeps it to himself.', 'Alguém chamado Fred também vê {it}, mas guarda para si.')],
  [x('From a good distance, a man called Fred was watching {it} as well.', 'De uma boa distância, um homem chamado Fred também observava {it}.'), x('From a good distance, a man called Fred is watching {it} as well.', 'De uma boa distância, um homem chamado Fred também observa {it}.')],
]
const TO: Two[] = [
  [x('A man called Fred, who was passing, nodded to {it} and went on his way.', 'Um homem chamado Fred, que ia passando, acenou para {it} e seguiu caminho.'), x('A man called Fred, who is passing, nods to {it} and goes on his way.', 'Um homem chamado Fred, que vai passando, acena para {it} e segue caminho.')],
]
const ANY: Two[] = [
  [x('Not far away, a man called Fred was watching all this and said nothing.', 'Ali perto, um homem chamado Fred assistia a tudo e não dizia nada.'), x('Not far away, a man called Fred is watching all this and says nothing.', 'Ali perto, um homem chamado Fred assiste a tudo e não diz nada.')],
  [x('Nobody noticed a man called Fred, who was enjoying himself.', 'Ninguém reparou num homem chamado Fred, que estava gostando muito.'), x('Nobody notices a man called Fred, who is enjoying himself.', 'Ninguém repara num homem chamado Fred, que está gostando muito.')],
]
/** They wrote the part for him. He takes a smaller one. */
const SHY: Two = [x('Further back, a woman called Frederica had the best view of all.', 'Mais atrás, uma mulher chamada Frederica tinha a melhor vista de todas.'), x('Further back, a woman called Frederica has the best view of all.', 'Mais atrás, uma mulher chamada Frederica tem a melhor vista de todas.')]

export interface Way { at: number; line: string; shy: boolean }
/** Where he goes in, and the sentence he brings: in the language of the story, and in its tense as far as that can be told. */
export function enter(all: Sent[], L: Lang, visit: number): Way {
  const text = all.map((s) => s.t).join(' ')
  const l = langOf(text, L)
  const p = plain(text)
  const now = (p.match(NOW[l])?.length ?? 0) > (p.match(PAST[l])?.length ?? 0) ? 1 : 0
  const shy = isFred(text)
  const till = Math.max(0, all.length - 2)
  const pick = (a: Two[]) => a[(seed(text) + visit) % a.length][now]
  const mid = Math.min(all.length, Math.max(1, Math.floor(all.length / 2)))
  if (shy) return { at: mid, line: SHY[now][l], shy }
  const who = person(all, l, till)
  const things = all.slice(0, till + 1).map((s, i) => ({ it: thing(s.t, l), i })).filter((q): q is { it: string; i: number } => !!q.it)
  if (who && (visit % 2 === 0 || !things.length)) return { at: who.at + 1, line: say(pick(TO), l, { it: who.name }), shy }
  if (!things.length) return { at: mid, line: pick(ANY)[l], shy }
  const t = things[(visit + (things.length >> 1)) % things.length]
  return { at: t.i + 1, line: say(pick(AT), l, { it: t.it }), shy }
}

/** Up to `n` words of theirs exactly as they stand, from the start or from the end. */
const cut = (t: string, n: number, end = false) => {
  const w = t.replace(/[“”"«»]/g, '').replace(/[\s.!?…,;:]+$/u, '').split(/\s+/)
  if (w.length <= n + 2) return w.join(' ')
  return end ? `…${w.slice(-n).join(' ')}` : `${w.slice(0, n).join(' ').replace(/[,;:]$/u, '')}…`
}
const RV = {
  shy: x('That was me in it, was it? Thank you. I would rather let things happen, so I took a smaller part.', 'Aquele ali era eu? Obrigado. Eu prefiro deixar as coisas acontecerem, então peguei um papel menor.'),
  spot: x('I am back. I was standing next to “{q}”. You can see a lot from there.', 'Voltei. Fiquei parado ao lado de “{q}”. Dali se vê bastante coisa.'),
  spot0: x('I am back. I found a good spot, right in the middle.', 'Voltei. Achei um bom lugar, bem no meio.'),
  talk: x('People speak in yours. I like that: while they talk, nobody looks at me.', 'Na sua tem gente falando. Eu gosto: enquanto falam, ninguém repara em mim.'),
  twice: x('You wrote “{w}” {n} times. I counted, because I tripped over all of them.', 'Você escreveu “{w}” {n} vezes. Eu contei, porque tropecei em todas.'),
  long: x('One of your sentences has {n} words. I crossed it in one breath.', 'Uma das suas frases tem {n} palavras. Atravessei num fôlego só.'),
  short: x('Your sentences are short. I could hop from one to the next without getting my feet wet.', 'Suas frases são curtas. Dá para pular de uma para outra sem molhar o pé.'),
  word: x('No word of yours is longer than “{w}”. I walked under it.', 'Nenhuma palavra sua é mais comprida que “{w}”. Passei por baixo dela.'),
  ask: x('There is a question in it. I looked for the answer on the back of the sheet too.', 'Tem uma pergunta nela. Procurei a resposta até no verso da folha.'),
  few: x('If I may complain: it ended early. I had only just found somewhere to sit.', 'Se eu puder reclamar: acabou cedo. Eu tinha acabado de achar onde sentar.'),
  name: x('If I may complain: I did not find any name but mine. Give somebody a name, they stand up straighter.', 'Se eu puder reclamar: não achei nenhum nome além do meu. Dê nome a alguém, que a pessoa até endireita as costas.'),
  room: x('If I may complain: there was room for more people at the back.', 'Se eu puder reclamar: cabia mais gente no fundo.'),
  end: x('It ends in “{q}”. I stayed there a little before I left.', 'Ela termina em “{q}”. Fiquei ali um pouco antes de sair.'),
  more: x('Will you write another one? I do not understand everything I read, but I read everything.', 'Escreve outra? Eu não entendo tudo o que leio, mas leio tudo.'),
}
/** His opinion, line by line. Every number and every quoted word can be checked against the sheet. */
export function review(all: Sent[], way: Way, L: Lang): string[] {
  const text = all.map((s) => s.t).join(' ')
  if (HURT.test(plain(text))) return [HELP[L]]
  const l = langOf(text, L)
  const w = words(text)
  const clean = (q: string) => (RUDE.test(plain(q)) ? null : q.replace(/["“”«»]/g, '').trim() || null)
  const count = new Map<string, number>()
  for (const q of w) if ([...q].length > 3 && good(q, l)) count.set(q.toLocaleLowerCase(), (count.get(q.toLocaleLowerCase()) ?? 0) + 1)
  const top = [...count].sort((a, b) => b[1] - a[1])[0]
  // a name keeps its capital
  const as = top && (w.includes(top[0]) ? top[0] : w.find((q) => q.toLocaleLowerCase() === top[0])!)
  const lens = all.map((s) => words(s.t).length)
  const most = Math.max(...lens)
  const big = [...w].sort((a, b) => [...b].length - [...a].length)[0]
  const near = clean(cut(all[Math.min(all.length, way.at) - 1].t, 5))
  const seen: string[] = []
  if (/[“”«»]|"|^\s*[—–-]\s/mu.test(text)) seen.push(RV.talk[L])
  if (top && top[1] > 2) seen.push(say(RV.twice, L, { w: as, n: top[1] }))
  if (most > 27) seen.push(say(RV.long, L, { n: most }))
  if (text.includes('?')) seen.push(RV.ask[L])
  if (all.length > 2 && most < 9) seen.push(RV.short[L])
  if (big && [...big].length > 7 && [...big].length < 24 && good(big, l)) seen.push(say(RV.word, L, { w: big }))
  const last = clean(cut(all[all.length - 1].t, 4, true))
  const own = isFred(text) || person(all, l, all.length - 1)
  return [
    way.shy ? RV.shy[L] : near ? say(RV.spot, L, { q: near }) : RV.spot0[L],
    ...seen.slice(0, 2),
    all.length < 3 ? RV.few[L] : own ? RV.room[L] : RV.name[L],
    ...(last && all.length > 2 ? [say(RV.end, L, { q: last })] : []),
    RV.more[L],
  ]
}
