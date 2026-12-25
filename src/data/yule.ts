// SCP-4666's window, from the article: twelve nights, 21–22 December to 1–2 January.
// A night runs from noon to noon on the visitor's own clock, so the small hours still belong to it.
// ?date=2026-12-27T22:00 previews any moment.
const PREVIEW = new URLSearchParams(location.search).get('date')
export const yuleNow = (): Date => (PREVIEW && !Number.isNaN(Date.parse(PREVIEW)) ? new Date(PREVIEW.length === 10 ? `${PREVIEW}T12:00` : PREVIEW) : new Date())

const noonOf21 = (year: number) => new Date(year, 11, 21, 12)

/** 1 to 12, or 0 outside the window. */
export function yuleNight(now = yuleNow()): number {
  // in January the window belongs to the December before
  const start = noonOf21(now.getMonth() < 6 ? now.getFullYear() - 1 : now.getFullYear())
  // count calendar noons, not milliseconds, so a clock change cannot shift a night
  for (let n = 1; n <= 12; n++) {
    const a = new Date(start.getFullYear(), 11, 20 + n, 12)
    const b = new Date(start.getFullYear(), 11, 21 + n, 12)
    if (now >= a && now < b) return n
  }
  return 0
}

/** Whole days until the next first night. */
export function daysToYule(now = yuleNow()): number {
  let start = noonOf21(now.getFullYear())
  if (now >= start) start = noonOf21(now.getFullYear() + 1)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  return Math.round((start.getTime() - today.getTime()) / 864e5)
}
