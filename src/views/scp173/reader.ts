// What the bespoke pages share about recorded sound (173, 055, 2317, 426, 4666 and 999).
import { sfx, voice, type Line, type SfxOpt, type Through } from '../../audio/samples'

/** The recorded effects of one page. stop() cuts short the ones still playing or still to come, on leaving. */
export function sounds() {
  let last: (() => void)[] = []
  return {
    play(name: string, o: SfxOpt) {
      last = [...last.slice(-11), sfx(name, o)]
    },
    stop() {
      last.forEach((f) => f())
      last = []
    },
  }
}

interface How {
  through?: Through
  vol?: number
  pan?: number
  /** Milliseconds before the first line. */
  wait?: number
  /** Asked just before each line: true leaves it out. */
  skip?: (key: string) => boolean
  /** Milliseconds of silence where lines were left out. */
  hole?: number
  /** Called for each line that has no recording, or cannot be heard. */
  silent?: () => void
}
export interface Reader {
  /** Starts over with these lines. */
  read(keys: string[], how?: How): void
  /** Lets the line being spoken finish, then goes on with these. What was still waiting is dropped. */
  then(keys: string[], how?: How): void
  stop(): void
}

/**
 * Reads recorded lines one after another. A line with no recording takes no time and is passed over, so a page
 * without voices behaves as it always did.
 */
export function reader(): Reader {
  let run = 0
  let on = false
  let queue: string[] = []
  let how: How = {}
  let line: Line | null = null
  /** The voice still loading. Two must never load at once: the late one would cut the other. */
  let loading: Promise<unknown> = Promise.resolve()
  const pause = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms))
  const stop = () => {
    run++
    on = false
    queue = []
    line?.stop()
    line = null
  }
  const go = async () => {
    const me = ++run
    on = true
    if (how.wait) await pause(how.wait)
    await loading
    let hole = false
    while (me === run && queue.length) {
      const key = queue[0]
      if (how.skip?.(key)) {
        queue.shift()
        hole = true
        continue
      }
      if (hole && how.hole) {
        hole = false
        await pause(how.hole)
        continue // it may be too late for this one by now
      }
      queue.shift()
      const { through, vol, pan, silent } = how
      const p = voice(key, { through, vol, pan })
      loading = p
      const l = await p
      if (me !== run) return l.stop()
      if (!l.on) {
        silent?.()
        continue
      }
      line = l
      const t = performance.now()
      await l.done
      if (me !== run) return
      line = null
      // cut short: another voice (the radio) has the floor
      if (performance.now() - t < l.seconds * 1000 - 400) break
    }
    if (me === run) on = false
  }
  return {
    read(keys, h = {}) {
      stop()
      queue = [...keys]
      how = h
      void go()
    },
    then(keys, h = {}) {
      queue = [...keys]
      how = h
      if (!on) void go()
    },
    stop,
  }
}
