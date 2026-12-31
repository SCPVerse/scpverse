// The page of /scp/4000, told by the voice in the fire (the file says that the fire may speak). Its rule is the page's: nothing in
// there is described twice in the same words. So twelve pieces of it are told in three ways, with the same facts. Who comes back
// finds the next way; who asks for it gets it at once. Under the eyes of who is reading, nothing changes by itself.
import { getLang, type Lang } from '../../i18n'
import { getNote, setNote } from '../../store'
import { cameFrom } from '../../ui/history'
import { esc } from '../../ui/scp-page'
import { changing, children, cottage, desk, eaves, empty, fire, garden, gust, haze, kitchen, ladder, leaf, lovely, mouth, pack, photo, sheet, standing, strip, table, terrible, THINGS, trunks } from './end-art'
import { asking, burning } from './end-ask'
import { roads } from './end-road'
import { SAID, TALK, WAYS, type Line, type T2, type Way } from './end-text'

const TOLD = 'told.4000'
/** Which of the three ways. It is kept in this entry of the history, so the other language, the calm switch, a reload and the
 *  browser's Back tell it as it was; so does whoever returns from the game or the tape. Any other arrival is a new visit. */
function wayNow(): number {
  const kept = (history.state as { t4000?: number } | null)?.t4000
  if (typeof kept === 'number') return kept
  const last = getNote(TOLD, -1), v = last >= 0 && ['/play/4000', '/tape/4000'].includes(cameFrom()) ? last : (last + 1) % 3
  keep(v)
  return v
}
const keep = (v: number) => {
  setNote(TOLD, v)
  history.replaceState({ ...history.state, t4000: v }, '')
}

export function told(L: Lang): string {
  const s = (t: T2) => esc(t[L]).replace(/\[(.+?)\]/g, '<span data-d>$1</span>').replace(/Site-08/g, '<span class="tf-nb">Site-08</span>')
  const p = (t: T2, cls = '') => `<p${cls && ` class="${cls}"`}>${s(t)}</p>`
  const way = (k: Way, cls = '') => `<div class="tf-w ${cls}" data-w="${k}">${WAYS[k].map((t) => p(t)).join('')}</div>`
  const line = ([who, t]: Line) => `<li class="tf-${who}">${who === 'j' ? `<b>${s(SAID.jap)}</b>` : ''}<p>${who === 'h' || who === 'j' ? `“${s(t)}”` : s(t)}</p></li>`
  const talk = (k: keyof typeof TALK) => `<ul class="tf-talk">${TALK[k].map(line).join('')}</ul>`
  return `<div class="tf" data-v="${wayNow()}">
    ${asking(L)}
    <section class="tf-a" aria-labelledby="tf-1">
      <div class="tf-say"><h2 id="tf-1">${s(SAID.no)}</h2>${p(SAID.man, 'tf-big')}${way('lede')}${p(SAID.blank)}</div>
      ${fire()}
    </section>
    <section class="tf-call" aria-labelledby="tf-2">
      <h2 id="tf-2">${s(SAID.callH)}</h2>
      <ol>${SAID.call.map((t, i) => `<li>${THINGS[i]()}${p(t)}</li>`).join('')}</ol>
      <div class="tf-ask">${children()}<div><h3>${s(SAID.askH)}</h3>${p(SAID.ask)}${p(SAID.right)}${p(SAID.wrong)}${p(SAID.hush)}</div>${ladder()}</div>
    </section>
    <section class="tf-up">${mouth()}${way('well')}</section>
    <section class="tf-on" aria-labelledby="tf-3">
      ${trunks(3)}${strip([[50, 0], [50, 3], [66, 24], [26, 48], [60, 72], [30, 100]])}
      <h2 id="tf-3">${s(SAID.walkH)}</h2>
      ${way('path', 'tf-1')}${way('map', 'tf-2')}
      <div class="tf-kind">${changing()}${way('change')}</div>
      <div class="tf-again"><div><h3 data-s="ask told">${s(SAID.againH)}</h3><h3 data-s="last">${s(SAID.lastH)}</h3></div><div><p data-s="ask">${s(SAID.again)}</p><p data-s="told">${s(SAID.told)}</p><p data-s="last">${s(SAID.last)}</p></div><button type="button" data-a="b"></button><i class="sr-only" role="status"></i></div>
      ${eaves(8, '#eadfc6', '#c9b88f')}
    </section>
    <section class="tf-much" aria-labelledby="tf-4">
      <h2 id="tf-4">${s(SAID.muchH)}</h2>
      <div class="tf-harm">${p(SAID.harm)}<div>${sheet()}${p(SAID.kin)}</div></div>
      <div class="tf-54"><h3>${s(SAID.c54)}</h3>${empty()}
        <ol>${SAID.t54.map(([h, t], i) => `<li${i === 2 ? ' class="tf-sink"' : i === 4 ? ' class="tf-tall"' : i === 7 ? ' class="tf-tree" data-n="Timothy Woods"' : ''}>${h ? `<b>${h}</b>` : ''}${i === 2 ? p(t).replace('Bradley', '<span>Bradley</span>') : p(t)}</li>`).join('')}</ol></div>
      <div class="tf-55"><div class="tf-dk" data-n="harvey mansfield">${desk()}</div><div><h3>Desk Desk <small>${s(SAID.d55)}</small></h3>${SAID.p55.map((t) => p(t)).join('')}</div></div>
      <div class="tf-58"><h3>Ethan <span>Mercy</span> <span>Mercy</span> <span>Mercy</span> <span>Mercy</span> <small>${s(SAID.d58)}</small></h3><div>${p(SAID.p58[0])}${way('throne')}${p(SAID.p58[1])}${p(SAID.p58[2])}</div></div>
      <div class="tf-66"><div><h3>Vanessa Hayforth <small>${s(SAID.d66)}</small></h3>${p(SAID.p66[0])}${way('lion')}${p(SAID.p66[1])}</div><div>${photo()}${p(SAID.p66[2])}</div></div>
      <div class="tf-92"><h3><span>Michael</span> <span>Ashley</span> <span>Vincent</span> <small>${s(SAID.d92)}</small></h3><div>${SAID.p92.map((t) => p(t)).join('')}</div></div>
    </section>
    <section class="tf-man" aria-labelledby="tf-5">
      ${trunks(21, 1900, ['#2a4a37', '#355941'], 0.2)}${strip([[30, 0], [50, 16], [50, 30], [78, 52], [24, 76], [50, 100]])}
      <h2 id="tf-5">${s(SAID.manH)}</h2>
      <div class="tf-kind">${standing()}${way('stand')}</div>
      <div class="tf-r1">${p(SAID.greet, 'tf-big')}${p(SAID.name)}${p(SAID.bow)}</div>
      <div class="tf-r2"><div>${terrible()}${p(SAID.ugly)}</div><div>${lovely()}${p(SAID.sweet)}</div>${p(SAID.fed, 'tf-big')}</div>
      <ul class="tf-r3">${[SAID.gift, SAID.food, SAID.gun, SAID.roof].map((t) => `<li>${s(t)}</li>`).join('')}</ul>
      <div class="tf-r4">${children()}<ul>${SAID.sibs.map((t) => `<li>${s(t)}</li>`).join('')}</ul></div>
      ${p(SAID.ghost, 'tf-ghost')}
    </section>
    <section class="tf-three" aria-labelledby="tf-6">
      ${strip([[50, 0], [56, 40], [84, 100]])}
      <h2 id="tf-6">${s(SAID.talkH)}</h2><div>${p(SAID.order)}${p(SAID.door)}</div>
    </section>
    <section class="tf-05">${strip([[84, 0], [88, 30], [12, 70], [20, 100]])}<h3>2005</h3>${way('smoke')}${talk('t05')}${p(SAID.lie, 'tf-after')}${haze()}</section>
    <section class="tf-08">${strip([[20, 0], [10, 30], [90, 62], [74, 100]], '#cdbd86', '#b8a66c')}<h3>2008</h3>${way('patch')}${talk('t08')}<div class="tf-lf">${leaf()}${way('mouse')}</div>${garden()}</section>
    <section class="tf-13">${strip([[74, 0], [82, 30], [50, 80]], undefined, undefined, '.tf-house')}<h3>2013</h3>${p(SAID.leave)}${way('house')}${cottage()}</section>
    <section class="tf-in">
      ${talk('door13')}${p(SAID.minute, 'tf-min')}${kitchen()}
      <div class="tf-tea"><div class="tf-mid">${table()}</div>${talk('t13')}</div>
      <div class="tf-wind">${gust()}${p(SAID.wind)}</div>
      <div class="tf-tea is-cold"><div class="tf-mid">${table()}</div>${talk('cold')}</div>
    </section>
    <section class="tf-z">
      ${strip([[50, 0], [50, 14], [42, 34], [50, 56]], undefined, undefined, '.tf-out')}
      <div class="tf-fur">${p(SAID.back, 'tf-big')}${pack()}${p(SAID.fur, 'tf-big')}</div>
      <div class="tf-out">${mouth('tf-ring2')}</div>
      <div class="tf-left">${p(SAID.leftH)}<ul><li><a href="/scp/860">${s(SAID.k860)}</a></li><li><a href="/scp/2521">${s(SAID.k2521)}</a></li></ul></div>
    </section>
  </div>`
}

export function listen(page: HTMLElement, reduced: boolean): () => void {
  const tf = page.querySelector<HTMLElement>('.tf')!, L = getLang()
  const now = () => Number(tf.dataset.v)
  const ask = tf.querySelector<HTMLElement>('.tf-again')!, b = ask.querySelector('button')!
  const label = (told = false) => {
    const last = now() === 2
    ask.dataset.s = last ? 'last' : told ? 'told' : 'ask'
    b.textContent = (last ? SAID.lastB : SAID.againB)[L]
  }
  label()
  // the paper turns: what is in sight goes edge on, and comes round with the other words written on it
  let busy = false, wait = 0
  const turn = () => {
    if (busy) return
    busy = true
    const seen = [...tf.querySelectorAll<HTMLElement>('.tf-w, .tf-who, .tf-again')].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight })
    const flat = { transform: 'none', opacity: 1 }, edge = reduced ? { transform: 'none', opacity: 0 } : { transform: 'perspective(900px) rotateX(88deg)', opacity: 0.3 }
    seen.forEach((e) => e.animate([flat, edge], { duration: 340, easing: 'ease-in', fill: 'forwards' }))
    wait = window.setTimeout(() => {
      const v = (now() + 1) % 3
      tf.dataset.v = String(v)
      keep(v)
      label(true)
      ask.querySelector('i')!.textContent = SAID.told[L]
      seen.forEach((e) => { const back = e.animate([edge, flat], { duration: 480, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' }); e.getAnimations().forEach((a) => a !== back && a.cancel()) })
      busy = false
    }, 350)
  }
  b.addEventListener('click', turn)
  // the cup gives off less and less steam, down to the wind
  const tea = tf.querySelector<HTMLElement>('.tf-tea')!
  let raf = 0
  const cool = () => { raf = 0; const r = tea.getBoundingClientRect(); tea.style.setProperty('--hot', String(Math.max(0, Math.min(1, 1 - (innerHeight * 0.5 - r.top) / r.height)).toFixed(3))) }
  const roll = () => { raf ||= requestAnimationFrame(cool) }
  cool()
  const stop = roads(tf), cold = burning(tf, reduced)
  addEventListener('scroll', roll, { passive: true })
  return () => { stop(); cold(); clearTimeout(wait); cancelAnimationFrame(raf); removeEventListener('scroll', roll) }
}
