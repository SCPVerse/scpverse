// Names drawn by lot. The words read the same in English and in Portuguese, with no accents.
import { draw } from './crypto.ts'

const WORDS = ['ALFA', 'ATLAS', 'AURORA', 'BRAVO', 'COBRA', 'DELTA', 'ECHO', 'GAMMA', 'IOTA', 'KAPPA', 'KILO', 'LAMBDA', 'LIMA', 'LUNAR', 'NOVA', 'OMEGA', 'ORION', 'POLAR', 'PULSAR', 'QUASAR', 'RADAR', 'SIGMA', 'SOLAR', 'SONAR', 'TANGO', 'THETA', 'TITAN', 'UMBRA', 'VEGA', 'VESPER', 'ZETA', 'ZULU']
const LETTERS = 'ACDEFHJKMNPRTUVXY'
const word = () => WORDS[draw(WORDS.length)]

/** "Vega-4172": what other people see. */
export const newCodename = (): string => {
  const w = word()
  return `${w[0]}${w.slice(1).toLowerCase()}-${1000 + draw(9000)}`
}
/** "VEGA-27-K4": letters, digits and dashes only, because Stripe drops anything else without a word, and no O, I, 0 or 1 in the end part. */
export const newCode = (): string => `${word()}-${2 + draw(8)}${2 + draw(8)}-${LETTERS[draw(LETTERS.length)]}${2 + draw(8)}`

const FIND = new RegExp(`(${WORDS.join('|')})([2-9]{2})([${LETTERS}][2-9])`, 'g')
/** Finds codes in what a person typed or a link carried: accents, case, spaces and dashes do not matter. */
export const codesIn = (message: string): string[] =>
  [...message.normalize('NFD').toUpperCase().replace(/[^A-Z0-9]/g, '').matchAll(FIND)].slice(0, 5).map((m) => `${m[1]}-${m[2]}-${m[3]}`)

/** The code of a room for two, said over the telephone or typed: eight letters with no vowels, so it never spells a word. */
const SPOKEN = 'CDFHJKMNPRTVXY'
export const newRoom = (): string => Array.from({ length: 8 }, () => SPOKEN[draw(SPOKEN.length)]).join('')
export const isRoom = (s: string): boolean => s.length === 8 && [...s].every((l) => SPOKEN.includes(l))
