// M2: teaching without a manual. Each page tells the settings panel what a person does there, in
// plain words, and may ask to be told when somebody seems stuck, so that something inside the page
// (a guard, a note, the computer itself) can speak up. Nothing here draws anything.
import type { Lang } from '../i18n'

type Text = Record<Lang, string>
let lines: Text[] = []
/** First line: what you do here. The others: controls and rules, for whoever asks. Call it in view(). */
export const setHere = (...t: Text[]) => void (lines = t)
export const getHere = () => lines

export interface Stuck {
  /** The visitor tried something that did not work. Two in a row count as being stuck. */
  miss(): void
  /** Something worked: the count of misses starts again. */
  ok(): void
  stop(): void
}
/**
 * Calls say(0), then say(1)… when nobody has done anything for a while, or after two misses.
 * `when` says if the page is waiting for the visitor at all. ?stuck=2 shortens the wait, for tests.
 */
export function stuck(say: (n: number) => void, o: { after?: number; times?: number; when?: () => boolean } = {}): Stuck {
  const after = Number(new URLSearchParams(location.search).get('stuck')) || (o.after ?? 20)
  const times = o.times ?? 1
  let idle = 0
  let bad = 0
  let said = 0
  const fire = () => {
    idle = bad = 0
    if (said < times) say(said++)
    if (said >= times) stop()
  }
  const touch = () => (idle = 0)
  const EV = ['pointerdown', 'keydown', 'input', 'wheel', 'touchstart'] as const
  const id = window.setInterval(() => {
    if (document.hidden || document.querySelector('.gate:not([hidden]), dialog[open], .mn-p:not([hidden])') || o.when?.() === false) return void (idle = 0)
    if (++idle >= after) fire()
  }, 1000)
  EV.forEach((e) => window.addEventListener(e, touch, { passive: true }))
  function stop() {
    clearInterval(id)
    EV.forEach((e) => window.removeEventListener(e, touch))
  }
  return {
    miss: () => void (++bad >= 2 && said < times && fire()),
    ok: () => void (bad = 0),
    stop,
  }
}

/** The end of a round, drawn by the page itself, takes the focus so a screen reader hears it. */
let end: { el: HTMLElement; at: number } | null = null
/** Where the last round ended on this page, for what the others chose (ui/together.ts). */
export const lastEnd = () => (end?.el.isConnected ? end : null)
export function focusEnd(el: HTMLElement): void {
  end = { el, at: Date.now() }
  el.tabIndex = -1
  window.setTimeout(() => el.isConnected && el.focus({ preventScroll: true }), 60)
}
