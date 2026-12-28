// Letters painted on a canvas do not change when a font arrives late, so the pages that paint them wait for it, 1.2 s at most.
// Only where Windows' own letters are missing: with Segoe Print or Palatino Linotype at hand, nothing is downloaded.
const HAND = "20px 'Patrick Hand'", SERIF = "20px 'EB Garamond'"
const BY: [RegExp, string[]][] = [
  [/^\/scp\/(073|458|1025|1193|1983|507)$|^\/(night|bench)$/, [HAND]],
  [/^\/scp\/(701|2264)$/, [SERIF]],
  [/^\/tapes?(\/|$)/, [HAND, SERIF, `italic ${SERIF}`, `700 ${SERIF}`]],
]
const windows = () => /Windows/.test(navigator.userAgent)

export function letters(path: string): Promise<unknown> {
  const need = windows() ? [] : BY.filter(([re]) => re.test(path)).flatMap(([, f]) => f)
  if (!need.length || !document.fonts) return Promise.resolve()
  return Promise.race([Promise.allSettled(need.map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 1200))])
}
