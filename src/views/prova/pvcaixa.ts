// The sealed box (#/prova/caixa, beside #/bench and #/prova/bancada). The owner found the second bench a good idea and no fun:
// the strip at the top said what to do and the result came as text. Here the visitor chooses. Anything on the bench can be
// tried on the box, whoever is inside answers with a crayon drawing, and what went through the slit is what SCP-1048 builds the
// other bear with. A tool that does not open the box is never wasted. Nothing is written in the browser.
// Words in pvcaixa-words.ts, drawings in pvcaixa-art.ts. Tests: ?usa=063,109 starts with things already given.
import './pvcaixa.css'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { focusEnd, setHere } from '../../ui/here'
import { hush, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { hrefOf } from '../../data/files'
import { scpById } from '../../data/scps'
import { OBJECTS } from '../bench/objects'
import { bench, paper, TOOL } from './pvcaixa-art'
import { DOES, DRAWN, FEED, HERE, NAME, PART, SAY, T, TOOLS, type Tool } from './pvcaixa-words'

/** The key only finds the lock after two things went in and the drawing of the flower came out. */
const ENOUGH = 2
interface Box { used: string[]; tried: Partial<Record<Tool, number>>; end: '' | 'open' | 'sent'; line: Tool | '' }
const fresh = (): Box => ({ used: (new URLSearchParams(location.search).get('usa') ?? '').split(',').filter((k) => (FEED as readonly string[]).includes(k)), tried: {}, end: '', line: '' })
let s: Box | null = null

const knock = (n = 2, vol = 0.09) => { for (let i = 0; i < n; i++) note({ f: 92, to: 60, type: 'triangle', dur: 0.14, vol, at: i * 0.19 }) }
const SOUND: Record<Tool, () => void> = {
  '063': () => { for (let i = 0; i < 5; i++) hush({ f: 5200, dur: 0.09, vol: 0.05, at: i * 0.11 }) },
  '109': () => hush({ f: 900, to: 420, dur: 1.1, vol: 0.09 }),
  '426': () => { note({ f: 1500, type: 'square', dur: 0.04, vol: 0.03 }); hush({ f: 2400, dur: 0.08, vol: 0.09, at: 0.05 }) },
  '500': () => { note({ f: 1250, dur: 0.05, vol: 0.05 }); note({ f: 980, dur: 0.05, vol: 0.04, at: 0.11 }); note({ f: 1100, dur: 0.05, vol: 0.03, at: 0.2 }) },
  '005': () => { for (let i = 0; i < 3; i++) note({ f: 2100 + i * 160, type: 'square', dur: 0.025, vol: 0.02, at: i * 0.1 }) },
}

export const view = (): View => {
  setHere(...HERE)
  return room('pv-caixa', tr(T.en.h, T['pt-BR'].h), (main, L, end) => {
    const t = T[L]
    const b = (s ??= fresh())
    const list = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} ${t.and} ${a.at(-1)}`)
    const parts = () => list(b.used.map((k) => PART[k][L]))
    const knows = () => b.used.length >= ENOUGH
    main.innerHTML = `<div class="cx"><section class="cx-st"><h1>${t.h}</h1><div class="cx-in"></div><ol class="cx-d" aria-label="${t.papers}"></ol><div class="cx-fly" aria-hidden="true"></div></section>
      <div class="cx-say" tabindex="-1" aria-live="polite"></div><div class="cx-t" role="group" aria-label="${t.tools}"></div></div>`
    const $ = <E extends HTMLElement = HTMLElement>(x: string) => main.querySelector<E>(x)!
    const clocks = new Set<number>()
    const later = (f: () => void, ms: number) => { const id = window.setTimeout(() => { clocks.delete(id); f() }, reducedMotion() ? 0 : ms); clocks.add(id) }
    end(() => clocks.forEach(clearTimeout))
    let busy = false

    const scene = () => { $('.cx-in').innerHTML = bench(b) }
    /** The papers that came out so far; `last` is the one that is still sliding. */
    const papers = (last = '') => {
      const ids = [...b.used, ...(knows() ? ['clue'] : [])]
      // the drawing of the flower comes right after the second gift and keeps its place
      if (knows()) { ids.splice(ids.indexOf('clue'), 1); ids.splice(ENOUGH, 0, 'clue') }
      if (b.end) ids.push(b.end)
      $('.cx-d').innerHTML = ids.map((id, i) => `<li class="is-${i}${id === 'clue' ? ' is-clue' : ''}${id === last || (last === 'two' && i >= ENOUGH - 1) ? ' is-new' : ''}" style="--w:${last === 'two' && id === 'clue' ? 1 : 0}"><span class="sr-only">${DRAWN[id]?.[L] ?? ''}</span>${paper(id)}</li>`).join('')
    }
    const tools = () => {
      $('.cx-t').innerHTML = b.end
        ? `<a class="cx-b is-main" href="${hrefOf('1048')}">${t.read}</a><button type="button" class="cx-b" data-again>${t.again}</button><p class="cx-by">${t.ours} ${t.by} ${by()}</p>`
        : `${TOOLS.map((k) => `<button type="button" class="cx-k${b.used.includes(k) ? ' is-used' : ''}${k === '005' && knows() ? ' is-now' : ''}" data-use="${k}"><svg viewBox="0 0 100 76" aria-hidden="true">${TOOL[k]}</svg><b>${NAME[k][L]}</b><small>${k === '426' ? '' : `SCP-${k}: `}${DOES[k][L]}</small></button>`).join('')}${knows() ? `<button type="button" class="cx-b" data-shut>${t.shut}</button>` : ''}`
    }
    const by = () => [...TOOLS, '1048'].map((k) => { const a = OBJECTS.find((o) => o.id === k)?.src?.author ?? (() => { try { return scpById(k).author } catch { return '' } })(); return `SCP-${k}: ${esc(!a || /unknown/i.test(a) ? t.none : a)}` }).join('. ') + '.'
    const say = (...x: string[]) => { $('.cx-say').innerHTML = x.filter(Boolean).map((p, i) => `<p${i ? ' class="is-more"' : ''}>${esc(p)}</p>`).join('') }
    const words = () => {
      if (b.end === 'open') return say(t.open.replace('{x}', parts()), t.open2)
      if (b.end === 'sent') return say(t.sent.replace('{x}', parts()), t.sent2)
      if (!b.line) return say(t.hi, knows() ? t.now : '')
      const n = b.tried[b.line] ?? 1
      say(SAY[b.line][n > 1 ? 1 : 0][L], b.line !== '005' && n === 1 && b.used.length === ENOUGH ? t.now : '')
    }
    const shake = () => { const g = $('.cx-box'); g.classList.remove('is-knock'); void g.getBoundingClientRect(); g.classList.add('is-knock') }
    const all = (last = '') => { main.querySelector('.cx')!.className = `cx${b.end ? ' is-end' : ''}`; scene(); papers(last); tools(); words() }

    /** The tool flies from the bench to the box; what it does shows when it gets there. */
    function use(k: Tool, from: Element): void {
      if (busy || b.end) return
      if (k === '005' && knows()) return finish('open', from)
      busy = true
      b.tried[k] = (b.tried[k] ?? 0) + 1
      b.line = k
      const first = k !== '005' && !b.used.includes(k)
      if (first) b.used.push(k)
      fly(k, from, () => {
        busy = false
        SOUND[k]()
        all(first ? (b.used.length === ENOUGH ? 'two' : k) : '')
        later(() => { shake(); knock(k === '500' && !first ? 3 : 2) }, 500)
        if (first) later(() => sfx('papel', { vol: 0.5 }), 900)
        $(`[data-use="${k}"]`).focus({ preventScroll: true })
        // on a phone the table may be above the window
        const top = $('.cx-st').getBoundingClientRect().top
        if (top < 0) scrollBy({ top: top - 8, behavior: reducedMotion() ? 'instant' : 'smooth' })
      })
    }
    function fly(k: Tool, from: Element, then: () => void): void {
      const el = $('.cx-fly')
      if (reducedMotion()) return then()
      const a = from.querySelector('svg')!.getBoundingClientRect(), z = $('.cx-st').getBoundingClientRect(), box = $('.cx-box').getBoundingClientRect()
      el.innerHTML = `<svg viewBox="0 0 100 76">${TOOL[k]}</svg>`
      const w = Math.max(90, a.width * 1.3)
      el.style.width = `${w}px`
      const at = (x: number, y: number, r: number) => `translate(${x - z.left - w / 2}px, ${y - z.top - w * 0.38}px) rotate(${r}deg)`
      const mid = box.left + box.width / 2, spot = k === '063' ? [box.left + box.width * 0.24, box.top + box.height * 0.7] : [mid, box.top + box.height * (k === '005' ? 0.62 : 0.26)]
      const wag = k === '109' ? [100, 112, 96] : k === '063' ? [-14, 14, -14] : k === '005' ? [0, 24, -24] : [0, -7, 0]
      const go = el.animate([
        { transform: at(a.left + a.width / 2, a.top + a.height / 2, 0), opacity: 1 },
        { transform: at(spot[0], spot[1], wag[0]), offset: 0.4, opacity: 1 },
        { transform: at(spot[0] + 12, spot[1] - 5, wag[1]), offset: 0.62 },
        { transform: at(spot[0] - 8, spot[1] + 5, wag[2]), offset: 0.86, opacity: 1 },
        { transform: at(spot[0], spot[1], wag[0]), opacity: 0 },
      ], { duration: 1000, easing: 'ease-in-out' })
      later(() => SOUND[k](), 420)
      go.finished.then(() => { el.innerHTML = ''; if (main.isConnected) then() }, () => {})
      end(() => go.cancel())
    }
    function finish(how: 'open' | 'sent', from: Element): void {
      if (busy) return
      busy = true
      const go = () => {
        busy = false
        b.end = how
        all(how)
        if (how === 'open') { sfx('gaveta', { vol: 0.6 }); note({ f: 392, type: 'triangle', dur: 0.4, vol: 0.05, at: 0.5 }); note({ f: 370, type: 'triangle', dur: 0.8, vol: 0.05, at: 0.9 }) }
        else { sfx('papel-grande', { vol: 0.5 }); knock(3, 0.06) }
        focusEnd($('.cx-say'))
        scrollTo({ top: 0, behavior: reducedMotion() ? 'instant' : 'smooth' })
      }
      if (how === 'open') fly('005', from, go)
      else go()
    }
    main.addEventListener('click', (e) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-use], [data-shut], [data-again]')
      if (!el) return
      if (el.dataset.use) use(el.dataset.use as Tool, el)
      else if ('shut' in el.dataset) finish('sent', el)
      else { Object.assign(b, fresh(), { used: [] }); all(); $('.cx-say').focus({ preventScroll: true }); scrollTo({ top: 0 }) }
    })
    // somebody in there is in a hurry
    const beat = window.setInterval(() => { if (!b.end && !busy && !document.hidden && !reducedMotion()) { shake(); knock(2 + (Math.random() < 0.3 ? 1 : 0), 0.05) } }, 5200)
    end(() => clearInterval(beat))
    all()
  })
}
