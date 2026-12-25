// A2: the best-loved files born on each day of the year, small enough for the monitor to load.
// Reads public/data/files.json, writes public/data/today.json: { "12-24": [[id, title, pt, year], …] }
import { readFileSync, writeFileSync } from 'node:fs'
const d = JSON.parse(readFileSync('public/data/files.json', 'utf8'))
const by = {}
for (const [id, title, , , date, rating, , , , pt] of d.rows) {
  if (!title || !/^\d{4}-\d\d-\d\d/.test(date)) continue
  ;(by[date.slice(5, 10)] ??= []).push([id, title, pt || 0, Number(date.slice(0, 4)), rating])
}
for (const k in by) by[k] = by[k].sort((x, y) => y[4] - x[4]).slice(0, 3).map((r) => r.slice(0, 4))
writeFileSync('public/data/today.json', JSON.stringify(by))
console.log(Object.keys(by).length, 'days')
