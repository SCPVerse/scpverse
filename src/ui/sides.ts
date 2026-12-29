// R7: the task forces are the Foundation's own people, and the ten doors belong to everybody else. Two buttons at the top of both
// pages say so, and take whoever came to the wrong one to the other.
import './sides.css'
import type { Lang } from '../i18n'
import { tr as x } from './room'

const T = { l: x('Who do you want to meet?', 'Quem você quer conhecer?'), mtf: x('The Foundation’s teams', 'Equipes da Fundação'), factions: x('The other groups', 'Os outros grupos') }
const row = (label: string, all: (readonly [string, string, boolean])[], cls = '') => `<nav class="sd${cls}" aria-label="${label}">${all.map(([to, word, on]) => `<a href="/${to}"${on ? ' aria-current="page"' : ''}>${word}</a>`).join('')}</nav>`
export const sides = (L: Lang, at: 'mtf' | 'factions'): string =>
  row(T.l[L], (['mtf', 'factions'] as const).map((k) => [k, T[k][L], k === at] as const))
/** M1: everything somebody new may want to read, under "Start here" in the bar, with the same buttons on each of the pages. */
const START = { l: x('Start here', 'Comece aqui'), foundation: x('What the Foundation is', 'O que é a Fundação'), words: x('The words', 'As palavras'), known: x('Where do you know it from?', 'De onde você conhece?') }
export const start = (L: Lang, at: 'foundation' | 'words' | 'known'): string =>
  row(START.l[L], (['foundation', 'words', 'known'] as const).map((k) => [k, START[k][L], k === at] as const), ' sd-3')
