// The time of a small scene: waits that end all at once when the scene is taken away. Used by the calls of the Site
// (src/views/rooms/calls.ts) and by what happens in its corridors (src/views/walk/events.ts).
export const GONE = Symbol('gone')

export class Time {
  dead = false
  protected ends = new Set<() => void>()
  protected guard() { if (this.dead) throw GONE }
  wait(ms: number): Promise<void> {
    this.guard()
    return new Promise((ok, no) => {
      const end = () => { clearTimeout(id); this.ends.delete(end); no(GONE) }
      const id = window.setTimeout(() => { this.ends.delete(end); ok() }, ms)
      this.ends.add(end)
    })
  }
  /** Calls f every frame until it says true. Time does not run while the tab is hidden. */
  frames(f: (dt: number) => boolean | void): Promise<void> {
    this.guard()
    return new Promise((ok, no) => {
      let raf = 0
      let then = performance.now()
      const end = () => { cancelAnimationFrame(raf); this.ends.delete(end); no(GONE) }
      const go = (now: number) => {
        const dt = Math.min(0.05, (now - then) / 1000)
        then = now
        if (f(dt)) { this.ends.delete(end); return ok() }
        raf = requestAnimationFrame(go)
      }
      raf = requestAnimationFrame(go)
      this.ends.add(end)
    })
  }
  /** Goes on by itself while the scene does something else. */
  also(p: Promise<unknown>) { p.catch((e) => { if (e !== GONE) console.error(e) }) }
  stop() {
    if (this.dead) return
    this.dead = true
    ;[...this.ends].forEach((f) => f())
    this.ends.clear()
  }
}
