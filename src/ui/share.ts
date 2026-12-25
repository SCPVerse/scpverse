// A14: a result as a picture, drawn here and never sent anywhere by the site. Phones get the
// system's share sheet; everything else downloads the file.
export interface Card {
  /** File name, without extension. */
  file: string
  title: string
  /** The one thing to read from across the room. */
  big: string
  rows?: [string, string][]
  /** A paragraph under the big line, instead of rows. */
  text?: string
  foot?: string
  /** paper, ink, accent */
  colors: [string, string, string]
  /** Draws the picture in a box of w × h, already translated. */
  art?: (c: CanvasRenderingContext2D, w: number, h: number) => void
}
const W = 1080
const H = 1350
const fam = "'Archivo', system-ui, sans-serif"

function wrap(c: CanvasRenderingContext2D, s: string, w: number): string[] {
  const out: string[] = []
  let line = ''
  for (const word of s.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && c.measureText(next).width > w) {
      out.push(line)
      line = word
    } else line = next
  }
  return line ? [...out, line] : out
}
/** Largest size that fits the text in the width and number of lines. */
function fit(c: CanvasRenderingContext2D, s: string, w: number, lines: number, from: number, weight = 800): [string[], number] {
  for (let px = from; px > 24; px -= 4) {
    c.font = `${weight} ${px}px ${fam}`
    const l = wrap(c, s, w)
    if (l.length <= lines && l.every((x) => c.measureText(x).width <= w)) return [l, px]
  }
  return [wrap(c, s, w).slice(0, lines), 24]
}

export function drawCard(o: Card): HTMLCanvasElement {
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const c = cv.getContext('2d')!
  const [paper, ink, accent] = o.colors
  c.fillStyle = paper
  c.fillRect(0, 0, W, H)
  const artH = o.art ? 500 : 0
  if (o.art) {
    c.save()
    c.beginPath()
    c.rect(0, 0, W, artH)
    c.clip()
    o.art(c, W, artH)
    c.restore()
  }
  c.textBaseline = 'top'
  c.fillStyle = ink
  let y = artH + 60
  let [l, px] = fit(c, o.title, W - 140, 2, 52, 700)
  for (const s of l) c.fillText(s, 70, y), (y += px * 1.15)
  y += 18
  ;[l, px] = fit(c, o.big, W - 140, o.art ? 2 : 4, o.art ? 128 : 168)
  c.fillStyle = accent
  for (const s of l) c.fillText(s, 70, y), (y += px * 1.02)
  y += 34
  c.fillStyle = ink
  for (const [k, v] of (o.rows ?? []).slice(0, 6)) {
    if (y > H - 170) break
    c.fillRect(70, y, W - 140, 2)
    c.font = `500 34px ${fam}`
    c.fillText(k, 70, y + 16, 480)
    c.font = `700 34px ${fam}`
    c.textAlign = 'right'
    c.fillText(v, W - 70, y + 16, 460)
    c.textAlign = 'left'
    y += 68
  }
  if (o.text) {
    if (o.rows?.length) y += 34
    let k = 40
    let t: string[] = []
    do {
      c.font = `500 ${k}px ${fam}`
      t = wrap(c, o.text, W - 140)
      k -= 2
    } while (k > 26 && y + t.length * k * 1.4 > H - 110)
    for (const x of t) c.fillText(x, 70, y), (y += (k + 2) * 1.36)
  }
  c.font = `600 28px ${fam}`
  c.fillText(o.foot ?? 'SCPVerse · SCP Wiki, CC BY-SA 3.0', 70, H - 74, W - 140)
  return cv
}

export async function shareCard(o: Card): Promise<void> {
  await document.fonts?.ready
  const blob = await new Promise<Blob | null>((r) => drawCard(o).toBlob(r, 'image/png'))
  if (!blob) return
  const file = new File([blob], `${o.file}.png`, { type: 'image/png' })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = file.name
  a.click()
  window.setTimeout(() => URL.revokeObjectURL(a.href), 20_000)
}
