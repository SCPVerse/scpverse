// S4: "What would you do?" Three rules from the file, one made-up situation, four ways out and a
// clock. The clock is the cell's own fluorescent tube, going out from the ends to the middle.
// A situation comes back until everyone gets out of it. Then the three rules, each with what it did for you, go on
// the entry sheet for the cell. Nothing is counted and nothing is kept.
// Keyboard: 1 to 4 answer. Calm mode and reduced motion have no clock.
import { gsap } from 'gsap'
import { fill, t } from '../../i18n'
import { variant } from '../../variants'
import { reducedMotion } from '../../ui/calm'
import { chime, playUi, scrape, stampSound, tick } from '../../audio/sound'

/** a the tube goes out as time passes · b only the number */
const CLOCK = variant('clock', ['a', 'b'] as const, 'a')
const SECONDS = 20

type Phase = 'idle' | 'ask' | 'done' | 'end'

export const drillMarkup = () => `
  <section class="drill drill-${CLOCK}" aria-labelledby="drill-h">
    <div class="drill-in">
      <header class="drill-top"><p class="drill-tag" data-i18n="scp173.drill.label"></p></header>
      <div class="drill-tube" aria-hidden="true"><i></i></div>
      <h2 id="drill-h" class="h173" data-i18n="scp173.drill.heading"></h2>
      <div class="drill-body"></div>
      <p class="drill-ours" data-i18n="scp173.drill.ours"></p>
    </div>
  </section>`

export function mountDrill(root: HTMLElement) {
  const el = root.querySelector('.drill') as HTMLElement
  const body = el.querySelector('.drill-body') as HTMLElement
  const tube = el.querySelector('.drill-tube i') as HTMLElement
  const d = () => t().scp173.drill
  const still = reducedMotion()
  const total = d().cases.length

  let phase: Phase = 'idle'
  let n = -1
  let picked = -1 // -1 after time ran out
  let left = SECONDS
  const solved = new Set<number>()
  let raf = 0
  let last = 0

  const light = (k: number) => {
    tube.style.transform = `scaleX(${k.toFixed(4)})`
    el.style.setProperty('--dark', CLOCK === 'a' ? ((1 - k) * 0.75).toFixed(3) : '0')
  }
  /** The next situation somebody has not walked out of yet, after this one. It may be this one again. */
  const next = () => {
    for (let i = 1; i <= total; i++) if (!solved.has((n + i + total) % total)) return (n + i + total) % total
    return -1
  }
  /** C9: the plan right above teaches the rules. Here only the one that decided the case comes back. */
  const ruleOf = (i: number) => `<p class="drill-rule"><b>${i}</b><span>${d().rules[i - 1]}</span></p>`

  const render = () => {
    const s = d()
    el.dataset.phase = phase
    if (phase === 'idle') {
      body.innerHTML = `<p class="drill-lead">${still ? s.introCalm : fill(s.intro, { s: SECONDS })}</p>
        <button type="button" class="btn-173 drill-go">${s.start}</button>`
      return
    }
    if (phase === 'end') {
      const rows = s.rules.map((r, i) => {
        const c = s.cases.find((k) => k.rule === i + 1)!
        return `<li><b>${r}</b><span>${c.options.find((o) => 'ok' in o)!.r}</span></li>`
      })
      body.innerHTML = `<article class="report drill-sheet" aria-labelledby="ds-t">
          <header class="rep-h"><span>${t().scp173.repOrg}</span></header>
          <h3 class="rep-title drill-out" id="ds-t" tabindex="-1">${s.sheet.replace('SCP-173', '<span>SCP-173</span>')}</h3>
          <p class="rep-stamp" aria-hidden="true">${s.stamp}</p>
          <ol class="ds-rules">${rows.join('')}</ol>
          <p class="rep-sum">${s.sheetFoot}</p>
        </article>
        <button type="button" class="btn-173 drill-go">${s.over}</button>`
      return
    }
    const c = s.cases[n]
    if (phase === 'ask') {
      body.innerHTML = `<div class="drill-q"><p class="drill-case" tabindex="-1">${c.text}</p>
        ${still ? '' : `<p class="drill-clock" aria-hidden="true"><b>${Math.ceil(left)}</b> ${s.seconds}</p>`}</div>
        <ol class="drill-opts">${c.options.map((o, i) => `<li><button type="button" class="drill-o" data-i="${i}"><b aria-hidden="true">${i + 1}</b><span>${o.a}</span></button></li>`).join('')}</ol>`
      return
    }
    const o = picked < 0 ? null : c.options[picked]
    const ok = !!o && 'ok' in o
    const best = c.options.find((x) => 'ok' in x)!
    el.dataset.ok = String(ok)
    body.innerHTML = `<div class="drill-res"><h3 class="drill-out" tabindex="-1">${ok ? s.right : o ? s.wrong : s.timeout}</h3>
        <p class="drill-why">${o ? o.r : s.timeoutBody}</p>
        ${ok ? '' : `<p class="drill-best">${fill(s.best, { a: best.a })}</p>`}</div>
      ${ruleOf(c.rule)}
      <button type="button" class="btn-173 drill-go">${next() < 0 ? s.sign : next() === n ? s.same : s.again}</button>`
  }

  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const finish = (i: number) => {
    stop()
    phase = 'done'
    picked = i
    const o = i < 0 ? null : d().cases[n].options[i]
    const ok = !!o && 'ok' in o
    if (ok) solved.add(n)
    render()
    gsap.killTweensOf(el)
    if (ok) {
      light(1)
      chime()
    } else if (still) light(1)
    else {
      // the tube fails once, she moves in the dark, and it comes back
      light(0)
      gsap.fromTo(el, { '--dark': 0.96 }, { '--dark': 0, duration: 0.9, delay: 0.7, ease: 'power2.out' })
      gsap.fromTo(tube, { scaleX: 0 }, { scaleX: 1, duration: 0.7, delay: 0.7, ease: 'power2.out' })
      scrape(0.8, -0.6, 0.4)
    }
    show()
  }
  const show = () => {
    body.querySelector<HTMLElement>('.drill-out')!.focus({ preventScroll: true })
    // on a phone the answer list is taller than the result: bring the result back into view
    const r = el.getBoundingClientRect()
    if (r.top < -80) window.scrollBy({ top: r.top - 40, behavior: still ? 'auto' : 'smooth' })
  }
  const loop = (now: number) => {
    // time only passes while the person can see it: a hidden tab or a stall counts as one short step
    left -= Math.min(0.1, (now - last) / 1000)
    last = now
    if (left <= 0) return finish(-1)
    light(left / SECONDS)
    const b = body.querySelector('.drill-clock b')
    const s = String(Math.ceil(left))
    if (b && b.textContent !== s) {
      b.textContent = s
      if (left <= 5) tick(0.6)
    }
    raf = requestAnimationFrame(loop)
  }
  const start = () => {
    gsap.killTweensOf([el, tube])
    if (phase === 'end') {
      solved.clear()
      n = -1
    } else if (next() < 0) {
      phase = 'end'
      delete el.dataset.ok
      light(1)
      render()
      stampSound()
      return show()
    }
    n = next()
    picked = -1
    left = SECONDS
    phase = 'ask'
    delete el.dataset.ok
    light(1)
    render()
    playUi('open')
    body.querySelector<HTMLElement>('.drill-case')!.focus({ preventScroll: true })
    if (!still) {
      last = performance.now()
      raf = requestAnimationFrame(loop)
    }
  }

  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b) return
    if (b.matches('.drill-go')) start()
    else if (b.matches('.drill-o') && phase === 'ask') finish(Number(b.dataset.i))
  }
  const onKey = (e: KeyboardEvent) => {
    if (phase !== 'ask' || e.ctrlKey || e.metaKey || e.altKey || !el.contains(document.activeElement)) return
    const i = '1234'.indexOf(e.key)
    if (i >= 0 && e.key.length === 1) finish(i)
  }
  el.addEventListener('click', onClick)
  window.addEventListener('keydown', onKey)
  render()
  light(1)

  return {
    refresh() {
      const f = document.activeElement
      const had = f && body.contains(f)
      render()
      if (had) body.querySelector<HTMLElement>('.drill-case, .drill-out, .drill-go')?.focus({ preventScroll: true })
    },
    destroy() {
      stop()
      gsap.killTweensOf([el, tube])
      el.removeEventListener('click', onClick)
      window.removeEventListener('keydown', onKey)
    },
  }
}
