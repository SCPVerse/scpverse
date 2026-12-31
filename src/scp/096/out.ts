// The way out of the cube, in one shot: the times of it, what is written over it and what is heard. The picture is in
// scene.ts and the page keeps the clock. In the report the sensors go wrong first, then the wall swells from
// inside, tears, and he bends the steel aside. Nothing here jumps out at anybody: it gets louder a little at a time.
import { cap } from '../../ui/captions'
import { hush, note } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'
import type { Text } from '../../ui/scp-page'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
/** Seconds: he stops walking; three blows; the wall gives way. */
export const STOP = 2.4
export const HITS = [6.2, 7.6, 8.8]
export const BREAK = 9.9
/** From a standstill inside the cube to the speed of the hunt, which takes over at this minute without a cut. */
export const TAKE = 1.5
const SPEED = 40
const FROM = 5.2
const PUSH = SPEED ** 2 / (2 * (FROM + TAKE * SPEED))
export const END = BREAK + SPEED / PUSH
/** Where he is on the line, e seconds into the shot. He runs towards -z. */
export const placeAt = (e: number) => FROM - (e > BREAK ? (PUSH * (Math.min(e, END) - BREAK) ** 2) / 2 : 0)
export const paceAt = (e: number) => (e > BREAK ? PUSH * (Math.min(e, END) - BREAK) : 0)
/** Calm mode: the same story in still pictures, one every few seconds. */
export const STILLS = [0.6, 5, 9.4, BREAK + 0.75, BREAK + 2.3]
export const STILL_FOR = 3
/** What the clock on the wall says. In the file there is a minute or two between the look and the run. */
export const minuteAt = (e: number) => (e < STOP ? -2.5 : e < HITS[0] ? -2 : e < BREAK ? -1 : 0)

export const SAY: [number, Text][] = [
  [0, x('All day long, he walks by the east wall.', 'O dia todo, ele anda junto da parede leste.')],
  [STOP, x('He stopped.', 'Ele parou.')],
  [STOP + 1.7, x('Somebody, somewhere, has seen his face.', 'Alguém, em algum lugar, viu o rosto dele.')],
  [BREAK + 1.2, x('Nothing has ever stopped him on the way.', 'Nada jamais parou ele no caminho.')],
]
const CAPS = {
  cry: x('somebody crying, inside the cube', 'alguém chorando, dentro do cubo'),
  scream: x('the crying turns into a scream', 'o choro vira grito'),
  hit: x('a heavy blow on steel', 'pancada forte no aço'),
  open: x('steel tearing', 'aço se rasgando'),
  slow: x('slow steps, at the door', 'passos lentos, na porta'),
  low: x('somebody sobbing, very low', 'alguém soluçando, bem baixo'),
  board: x('a floorboard creaks', 'uma tábua do chão range'),
}
/** One sob, heard through steel: two voices a little apart and the breath after them. k: 0 the first … 1 the scream. */
const sob = (k: number, open = false) => {
  const f = 250 + k * 210
  const vol = (0.008 + k * 0.022) * (open ? 1.3 : 1)
  const dur = 0.55 + k * 0.6
  for (const [d, pan] of [[1, -0.12], [1.013, 0.12]]) note({ f: f * d, to: f * d * (0.7 + k * 0.12), dur, vol, type: 'triangle', attack: 0.09 + k * 0.05, pan })
  note({ f: f * 2.02, to: f * 1.5, dur: dur * 0.8, vol: vol * 0.3, attack: 0.12 })
  hush({ f: open ? 1500 : 620, to: 380, q: 0.9, dur: 0.34, vol: 0.012 + k * 0.016, at: dur * 0.85, attack: 0.08 })
}
/** Everything between two moments of the shot. */
export function hear(a: number, b: number): void {
  const at = (t: number) => t > a && t <= b
  for (let i = 0, t = STOP + 0.7; t < BREAK; i++, t += 1.05 - i * 0.055) if (at(t)) sob(Math.min(1, (t - STOP) / (BREAK - STOP)))
  if (at(STOP + 0.7)) cap(CAPS.cry)
  if (at(HITS[0] - 0.8)) cap(CAPS.scream)
  HITS.forEach((h, i) => {
    if (!at(h)) return
    cap(CAPS.hit)
    if (hasSfx('porta-pesada')) sfx('porta-pesada', { vol: 0.22 + i * 0.09, rate: 0.72 - i * 0.05 })
    note({ f: 74 - i * 6, to: 38, dur: 0.9, vol: 0.05 + i * 0.022, attack: 0.012 })
    hush({ f: 420, to: 120, q: 0.6, dur: 0.5, vol: 0.05 + i * 0.02, attack: 0.012 })
  })
  if (at(BREAK)) {
    cap(CAPS.open)
    if (hasSfx('metal')) sfx('metal', { vol: 0.4, rate: 0.55 })
    if (hasSfx('impacto')) sfx('impacto', { vol: 0.32, rate: 0.8, at: 0.06 })
    hush({ f: 2300, to: 500, q: 2.2, dur: 0.9, vol: 0.07, attack: 0.05 })
    sob(1, true)
  }
  // his own steps, until the hunt has them
  for (let t = BREAK + 0.75, g = 0.42; t < END; t += g, g = Math.max(0.24, g - 0.035)) if (at(t)) {
    if (hasSfx('passo-neve')) sfx('passo-neve', { vol: 0.34, rate: 0.85 })
    else hush({ f: 260, to: 80, type: 'lowpass', dur: 0.12, vol: 0.12 })
  }
  if (at(BREAK + 1.5)) sob(0.7, true)
}
/** His coming through a door (door.ts), in seconds: he is inside, and the picture has gone dark. */
export const INSIDE = 10.8
export const DARK = 12.2
/** Calm mode: the one picture there is. */
export const HELD = 8.3
/** The same for that door: he walks now, and it is all low. */
export function hearDoor(a: number, b: number): void {
  const at = (t: number) => t > a && t <= b
  for (const [i, t] of [1.15, 1.95, 2.7, 4.6, 5.1, 6.8, 7.6, 9.4, INSIDE - 0.1].entries()) if (at(t)) {
    const board = i > 6
    if (hasSfx('passo-madeira')) sfx('passo-madeira', { vol: board ? 0.4 : 0.24, rate: 0.7, pan: board ? 0 : -0.3 })
    else hush({ f: 190, to: 60, type: 'lowpass', dur: 0.2, vol: 0.14 })
    if (board) note({ f: 168, to: 131, dur: 0.5, vol: 0.008, type: 'triangle', attack: 0.1 })
    if (!i) cap(CAPS.slow)
    if (i === 7) cap(CAPS.board)
  }
  for (const t of [5.7, 8.2]) if (at(t)) {
    sob(0.05)
    if (t < 6) cap(CAPS.low)
  }
}
