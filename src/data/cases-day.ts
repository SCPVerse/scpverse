// What the case desk and the red string share: today's date, a draw that is the same for everybody, and dates in words.
import type { Lang } from '../i18n'

const pad = (n: number) => String(n).padStart(2, '0')
export const dayKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const dayMove = (k: string, by: number) => {
  const d = new Date(`${k}T12:00`)
  d.setDate(d.getDate() + by)
  return dayKey(d)
}
export const dayNumber = (k: string) => Math.round(Date.parse(`${k}T12:00Z`) / 864e5)
export const dayText = (k: string, L: Lang) => new Intl.DateTimeFormat(L, { day: 'numeric', month: 'long' }).format(new Date(`${k}T12:00`))
export const hash = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  h ^= h >>> 15
  h = Math.imul(h, 2246822507)
  return (h ^ (h >>> 13)) >>> 0
}
/** Plain text to the clipboard, also where the page is not served over https. */
export async function copyText(s: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(s)
    return true
  } catch {
    const t = document.createElement('textarea')
    t.value = s
    t.style.cssText = 'position:fixed;top:0;opacity:0'
    document.body.append(t)
    t.select()
    const ok = document.execCommand('copy')
    t.remove()
    return ok
  }
}
