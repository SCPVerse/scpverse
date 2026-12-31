// The road SCP-096 runs: towns, kilometres and hours.
import { type Lang } from '../i18n'

// ------------------------------------------------------------------ the route
/** One second in the room is a minute out there. Everything below is in minutes after 17:30. */
export const TOWNS = [
  { name: 'Alto da Cinza', at: 64, need: 24 },
  { name: 'Vau do Sino', at: 172, need: 56 },
  { name: 'Moinho Velho', at: 226, need: 30 },
] as const
/** Rain reaches the third town here, and the helicopters cannot land in it any more. */
export const RAIN = 96
export const WET = 10
export const ROAD = 118
/** The desk rings her if the visitor does not. */
export const AUTO = 130
/** The archive's print comes to the table, face down. */
export const ENV = 156
export const BAG = 262
export const POSTBY = 268
export const SLOW = 284
export const DOOR = 290
export const WHO = 'Ivone Prado'
export type Post = '' | 'bridge' | 'road' | 'door'
const KM = [[0, 0], [64, 205], [118, 410], [172, 640], [226, 885], [284, 1187], [290, 1190]]
export const FAR = 1190
export function kmAt(t: number): number {
  for (let i = 1; i < KM.length; i++) if (t <= KM[i][0]) return KM[i - 1][1] + ((KM[i][1] - KM[i - 1][1]) * (t - KM[i - 1][0])) / (KM[i][0] - KM[i - 1][0])
  return FAR
}
export function clock(t: number, L: Lang): string {
  const m = 17 * 60 + 30 + Math.floor(t)
  const mm = String(m % 60).padStart(2, '0')
  return L === 'en' ? `${Math.floor(m / 60)}:${mm}` : `${Math.floor(m / 60)}h${mm}`
}
