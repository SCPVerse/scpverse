// SCP-426 cannot be spoken of in the third person. Whatever the visitor writes about it, the sheet has it in the first.
// The words of the visitor are changed as they are typed; nothing is kept.
import type { Lang } from '../../i18n'

const THING = 'torradeira|coisa|máquina|maquina|geringonça'
const THINGM = 'aparelho|objeto|eletrodoméstico|troço|treco|negócio|scp-426|scp 426'
/** Verbs that do not follow the rule. The others do: queima, queimo; torrou, torrei; acendeu, acendi. */
const PT: Record<string, string> = {
  é: 'sou', era: 'era', foi: 'fui', será: 'serei', está: 'estou', tá: 'tô', estava: 'estava', esteve: 'estive', tem: 'tenho', tinha: 'tinha', teve: 'tive', faz: 'faço', fez: 'fiz', pode: 'posso', vai: 'vou', quer: 'quero', diz: 'digo', disse: 'disse', sabe: 'sei', vem: 'venho', veio: 'vim', põe: 'ponho', dá: 'dou', deu: 'dei', parece: 'pareço', aquece: 'aqueço', reluz: 'reluzo', cospe: 'cuspo', serve: 'sirvo', sai: 'saio', cai: 'caio', caiu: 'caí', saiu: 'saí', fica: 'fico', ficou: 'fiquei', permanece: 'permaneço', funciona: 'funciono', precisa: 'preciso', consegue: 'consigo', gosta: 'gosto', brilha: 'brilho', torra: 'torro', queima: 'queimo', queimou: 'queimei', torrou: 'torrei', esquenta: 'esquento', odeia: 'odeio', assobia: 'assobio', veste: 'visto',
}
const EN: Record<string, string> = { is: 'am', isn: 'am', "isn't": 'am not', "it's": "I'm", has: 'have', "hasn't": "haven't", does: 'do', "doesn't": "don't", was: 'was', goes: 'go', says: 'say', "'s": "'m" }

const KEEP = {
  en: new Set([...Object.values(EN), 'always', 'sometimes', 'just', 'also', 'never', 'really', 'only', 'still', 'then', 'probably', 'this', 'its', 'was', 'perhaps']),
  'pt-BR': new Set([...Object.values(PT), 'nunca', 'sempre', 'quase', 'também', 'ainda', 'provavelmente', 'ontem', 'hoje', 'agora', 'toda', 'mesma', 'sozinha', 'velha', 'nova', 'bonita', 'antiga', 'grande', 'pequena', 'elétrica', 'cromada', 'quente', 'para', 'como', 'sobre']),
}
/** The first word becomes “I” form when it is a verb said of the toaster. */
const verb = (w: string, L: Lang): string => {
  const k = w.toLowerCase()
  if (KEEP[L].has(k)) return w
  if (L === 'en') {
    if (EN[k]) return EN[k]
    if (/(ches|shes|sses|xes|zes)$/.test(k)) return k.slice(0, -2)
    if (/[^aeiou]ies$/.test(k)) return `${k.slice(0, -3)}y`
    return /[a-z]{2,}s$/.test(k) && !/(ss|us|is|as)$/.test(k) ? k.slice(0, -1) : w
  }
  if (PT[k]) return PT[k]
  if (/^.{2,}gou$/.test(k)) return `${k.slice(0, -2)}uei`
  if (/^.{2,}cou$/.test(k)) return `${k.slice(0, -3)}quei`
  if (/^.{2,}ou$/.test(k)) return `${k.slice(0, -2)}ei`
  if (/^.{2,}[ei]u$/.test(k)) return `${k.slice(0, -2)}i`
  if (/^.{2,}ce$/.test(k)) return `${k.slice(0, -2)}ço`
  if (/^.{3,}rá$/.test(k)) return `${k.slice(0, -1)}ei`
  if (/(ava|ia|sse)$/.test(k)) return w
  if (/^.{3,}[ae]$/.test(k)) return `${k.slice(0, -1)}o`
  return w
}
/** Small words that may stand between the toaster and its verb. */
const MID = { en: "(?:(?:just|also|always|never|really|only|still|then|probably) )*", 'pt-BR': '(?:(?:não|nunca|sempre|também|só|já|ainda|quase|provavelmente|hoje|agora|ontem|se|me|nem) )*' }

/** Rewrites what is complete so far. `end` also takes the last word, which may still be growing. */
export function mine(text: string, L: Lang, end = false): string {
  const stop = end ? '(?=[\\s,.!?;:]|$)' : '(?=[\\s,.!?;:])'
  const B = '(^|[\\s,.!?;:“"(])'
  let s = text
  const re = (src: string, f: (...m: string[]) => string) => { s = s.replace(new RegExp(src, 'giu'), (...m) => f(...(m as string[]))) }
  if (L === 'en') {
    const it = '(?:(?:the|this|that) (?:\\w+ )?(?:toaster|thing|machine|object|appliance|device|scp-426)|it|she|he|scp-426|this|that)'
    re(`${B}(?:it's|it’s)${stop}`, (_, a) => `${a}I'm`)
    re(`${B}(?:its|the toaster's|the toaster’s)${stop}`, (_, a) => `${a}my`)
    re(`${B}(?:of|with|about|in|on|to|at|from|near|inside) (?:it|the toaster|this toaster)(?=[\\s,.!?;:]${end ? '|$' : ''})`, (m) => m.replace(/(it|the toaster|this toaster)$/i, 'me'))
    re(`${B}(?:the|a) (\\w+) (?:of|from) (?:it|the toaster|this toaster)${stop}`, (_, a, n) => `${a}my ${n}`)
    re(`${B}(${it}) (${MID.en})([a-z’']+)${stop}`, (_, a, _i, mid, v) => `${a}I ${mid}${verb(v, L)}`)
      re(`${B}(?:the|this|that) (?:toaster|scp-426)${stop}`, (_, a) => `${a}I`)
    re(`${B}I (${MID.en})([a-z’']+)${stop}`, (_, a, mid, v) => `${a}I ${mid}${verb(v, L)}`)
    s = s.replace(/^i(?=\s)/, 'I').replace(/^my /, 'My ')
  } else {
    const it = `(?:(?:a|essa|esta|aquela|minha|sua) (?:${THING})|(?:o|esse|este|aquele|um|seu|meu) (?:${THINGM})|ela|ele|isso|isto|aquilo|scp-426)`
    // “my screw”, as the man in the experiment said
    re(`${B}(o|a|os|as) (\\p{L}+) (?:dela|dele|d(?:a|essa|esta) (?:${THING})|d(?:o|esse|este) (?:${THINGM}))${stop}`, (_, a, art, n) => `${a}${{ o: 'meu', a: 'minha', os: 'meus', as: 'minhas' }[art.toLowerCase()]} ${n}`)
    re(`${B}(?:d(?:a|essa|esta|aquela) (?:${THING})|d(?:o|esse|este|aquele) (?:${THINGM})|dela|dele|disso)${stop}`, (_, a) => `${a}de mim`)
    re(`${B}(?:n(?:a|essa|esta) (?:${THING})|n(?:o|esse|este) (?:${THINGM})|nela|nele|nisso)${stop}`, (_, a) => `${a}em mim`)
    re(`${B}com (?:a|essa|esta) (?:${THING})${stop}`, (_, a) => `${a}comigo`)
    re(`${B}(${it}) (${MID['pt-BR']})(\\p{L}+)${stop}`, (_, a, _i, mid, v) => `${a}eu ${mid.replace(/\bse /gi, 'me ')}${verb(v, L)}`)
    re(`${B}(?:a|essa|esta|aquela) (?:${THING})${stop}`, (_, a) => `${a}eu`)
    // the subject has already turned when the verb arrives
    re(`${B}eu (${MID['pt-BR']})(\\p{L}+)${stop}`, (_, a, mid, v) => `${a}eu ${mid.replace(/\bse /gi, 'me ')}${verb(v, L)}`)
    if (/(^|\s)eu\s/i.test(s)) re(`${B}e (\\p{L}+)${stop}`, (m, a, v) => (PT[v.toLowerCase()] && !KEEP[L].has(v.toLowerCase()) ? `${a}e ${PT[v.toLowerCase()]}` : m))
    s = s.replace(/^eu(?=[\s,.!?]|$)/, 'Eu')
  }
  return s
}
/** Lines nobody could tell were about the toaster are brought home when they are filed. */
export function filed(text: string, L: Lang): string {
  let s = mine(text.trim(), L, true)
  if (!s) return ''
  if (!/^(meus?|minhas?|my)\s/i.test(s) && !(L === 'en' ? /\b(I|I'm|me)\b/ : /(^|[^\p{L}])(eu|mim|comigo|sou|estou|tenho)(?![\p{L}])/iu).test(s)) {
    const [w] = s.split(/\s/)
    const v = verb(w, L)
    const known = !!(L === 'en' ? EN : PT)[w.toLowerCase()] || (L === 'en' ? /[a-z]{2,}s$/ : /ou$/).test(w)
    s = known && v !== w ? `${L === 'en' ? 'I' : 'Eu'} ${v}${s.slice(w.length)}` : L === 'en' ? `About me: ${s}` : `Sobre mim: ${s}`
  }
  s = s[0].toUpperCase() + s.slice(1)
  return /[.!?…]$/.test(s) ? s : `${s}.`
}
