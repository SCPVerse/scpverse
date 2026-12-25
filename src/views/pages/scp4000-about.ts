// How the site may speak of the folder 4000. The file forbids calling the place by any name and forbids describing it the
// same way twice, so nobody writes a title: they ask here and get a description that was not used yet. Two halves of
// different lengths turn against each other, so 11 × 13 = 143 descriptions go by before any of them comes back, and two
// asked for in a row never share a half. Light on purpose: src/data/scps.ts and the frame of the site can import it.
import type { Lang } from '../../i18n'

const A: Record<Lang, string[]> = {
  en: ['the woods', 'the far side of a chimney', 'a great many old trunks', 'the green behind the soot', 'the thicket', 'a leafy piece of night', 'the grove', 'a country of roots', 'the long shade', 'all that timber', 'the deep end of the garden'],
  'pt-BR': ['a mata', 'o outro lado de uma chaminé', 'uma porção de troncos velhos', 'o verde atrás da fuligem', 'o arvoredo', 'um pedaço de noite cheio de folhas', 'o bosque', 'uma terra de raízes', 'a sombra comprida', 'o mato fechado', 'o fundo do quintal de outra gente'],
}
const B: Record<Lang, string[]> = {
  en: ['where it is rude to use a word twice', 'with a path that only goes', 'you reach through the fireplace', 'where people wait for a good morning', 'whose map is new for each visit', 'where the signpost was left blank', 'with a well at both ends', 'where one walks slowly', 'smelling of smoke and moss', 'where both hands are needed', 'that never fitted on a chart', 'where it pays to look again', 'with somebody standing in the way'],
  'pt-BR': ['onde é falta de educação repetir uma palavra', 'com um caminho que só vai', 'que se alcança pela lareira', 'onde se espera um bom-dia', 'que troca de mapa a cada visita', 'onde a placa ficou em branco', 'que começa e acaba num poço', 'onde se anda devagar', 'com cheiro de fumaça e musgo', 'onde é preciso usar as duas mãos', 'que nunca coube num mapa', 'onde vale a pena olhar de novo', 'com alguém parado no meio da passagem'],
}
let at = Math.floor(Math.random() * 143)
/** A description of the place nobody has heard yet. */
export const about4000 = (L: Lang): string => {
  at++
  return `${A[L][at % 11]} ${B[L][at % 13]}`
}
export const big = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
/** Goes wherever the site expects a fixed text in two languages: it says something else each time it is read. */
export const ABOUT4000 = {
  get en() { return big(about4000('en')) },
  get 'pt-BR'() { return big(about4000('pt-BR')) },
}
const HOOKS = {
  en: ['Whoever you meet must be described, and never twice alike.', 'Walk in through a fireplace and keep your own name to yourself.', 'Say good morning. Say thank you. Never say who you are.', 'The path goes one way, and somebody is always standing on it.', 'You will run out of words before you run out of path.'],
  'pt-BR': ['Quem você encontrar precisa ser descrito, e nunca duas vezes igual.', 'Entre por uma lareira e guarde o seu nome para você.', 'Dê bom-dia. Agradeça. Nunca diga quem você é.', 'O caminho só vai, e sempre há alguém parado nele.', 'As suas palavras acabam antes do caminho.'],
}
let hk = Math.floor(Math.random() * 5)
export const HOOK4000 = {
  get en() { return HOOKS.en[hk++ % 5] },
  get 'pt-BR'() { return HOOKS['pt-BR'][hk++ % 5] },
}
