// A call to the visitor: the fax.
import { gsap } from 'gsap'
import { x, type Text } from '../../data/alerts'
import { SENDERS, LATER, PS } from '../../data/alerts-field'
import { TALE, type Chapter } from '../../data/alerts-tales'
import { className } from '../../data/scps'
import type { Sighting } from '../../data/sightings'
import { yuleNow } from '../../data/yule'
import { hush, telexTick } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'
import { icons } from '../../ui/icons'
import { dither, sceneOf } from './cam'
import { any, desk, L, type Running, type Sig, T } from './kind-desk'

// ================================================================== 4. the fax
export function fax(s: Sig): Running {
  const d = desk(s)
  const page = s.tale?.page
  const news = (s.scp as Partial<Sighting>).news
  /** A file we have no sentence for yet: its name is enough, once. */
  const bare = !news && s.scp.hook.en === s.scp.name.en
  s.host.innerHTML = '<div class="fax"><div class="fax-w"><div class="fax-p"></div></div><div class="fax-m"><span class="fax-led" aria-hidden="true"></span><div class="fax-do"></div></div></div>'
  const $ = (c: string) => s.host.querySelector<HTMLElement>(c)!
  const paper = $('.fax-p')
  const win = $('.fax-w')
  const act = $('.fax-do')
  const box = $('.fax')
  s.log(T.faxLog)
  s.say(T.faxLog)
  const day = new Date(yuleNow().getTime() + (page?.day ?? 0) * 86_400_000)
  const from = page?.from ?? (s.past ? x('Field office', 'Escritório de campo') : any(SENDERS))
  const time = `${String(day.getHours()).padStart(2, '0')}:${String(day.getMinutes()).padStart(2, '0')}`
  type Row = { t: Text | (() => string); c: string } | { pic: true }
  const rows: Row[] = [
    { t: () => (news ? (L() === 'en' ? 'FROM THE WIKI' : 'DA WIKI') : `${L() === 'en' ? 'FROM' : 'DE'}: ${from[L()].toUpperCase()}`), c: 'fax-h' },
    { t: () => `${L() === 'en' ? 'TO: OPERATIONS ROOM' : 'PARA: SALA DE OPERAÇÕES'}`, c: 'fax-h' },
    { t: () => `${day.toLocaleDateString(L())}  ${time}`, c: page?.day ? 'fax-h fax-odd' : 'fax-h' },
  ]
  if (news) rows.push({ t: news.kind, c: 'fax-b' }, { t: s.scp.hook, c: 'fax-b' }, { t: T.wiki, c: 'fax-s' })
  else if (page) for (const t of page.lines) rows.push({ t, c: page.lines.length > 2 && t.en.length < 9 ? 'fax-big' : 'fax-b' })
  else if (s.past) {
    const when = new Date(s.past.when)
    const p = s.past
    rows.push(
      { t: () => (L() === 'en' ? `ABOUT YOUR ORDER OF ${when.toLocaleDateString('en')}, ${when.toTimeString().slice(0, 5)}` : `SOBRE A SUA ORDEM DE ${when.toLocaleDateString('pt-BR')}, ${when.toTimeString().slice(0, 5)}`), c: 'fax-b' },
      { t: p.label, c: 'fax-s' },
      { t: any(LATER[p.tone === 'star' ? 'log' : p.tone]), c: 'fax-b' },
    )
  } else rows.push({ pic: true }, ...(bare ? [] : [{ t: s.scp.hook, c: 'fax-b' }]), { t: any(PS), c: 'fax-s' })
  if (page) rows.push({ t: page.bridge, c: 'fax-s' }, ...(bare ? [] : [{ t: s.scp.hook, c: 'fax-b' }]))
  rows.push({ t: () => (news ? news.title[L()] : `REF. SCP-${s.scp.id}`), c: 'fax-big' })
  if (!news) rows.push({ t: () => `${s.scp.name[L()]}. ${className(s.scp)}`, c: 'fax-s' })
  if (s.scp.why) rows.push({ t: s.scp.why, c: 'fax-why' })
  if (s.tale) rows.push({ t: () => `${T.ours[L()]} ${TALE[s.tale!.id].name[L()]}`, c: 'fax-why' })

  let fast = s.reduced
  const hurry = () => {
    fast = true
    paper.querySelectorAll<HTMLElement>('p').forEach((p) => (p.dataset.now = '1'))
  }
  act.append(d.btn('sig-by fax-pull', T.pull, hurry))
  paper.addEventListener('click', hurry)
  const down = () => (win.scrollTop = win.scrollHeight)
  void (async () => {
    if (!s.reduced) await d.wait(500)
    for (const r of rows) {
      if (!d.on()) return
      if ('pic' in r) {
        const c = dither(await sceneOf(s.scp.id), 152, 104)
        if (!d.on()) return
        c.className = 'fax-pic'
        c.setAttribute('aria-hidden', 'true')
        const w = document.createElement('div')
        w.className = 'fax-pw'
        w.append(c)
        paper.append(w)
        for (let h = 0; h <= 208; h += 5) {
          w.style.height = `${h}px`
          down()
          if (fast) continue
          if (h % 15 === 0) hush({ f: 1500 + (h % 45) * 24, q: 6, dur: 0.05, vol: 0.02 })
          await d.wait(44)
          if (!d.on()) return
        }
        w.style.height = '208px'
        continue
      }
      const p = d.el('p', r.c)
      if (fast) p.dataset.now = '1'
      paper.append(p)
      const t: Text = typeof r.t === 'function' ? { en: r.t(), 'pt-BR': r.t() } : r.t
      let n = 0
      if (fast) d.set(p, r.t)
      else {
        await d.type(p, t, 17, () => { if (n++ % 2 === 0) telexTick(); down() })
        d.set(p, r.t)
        hush({ f: 700, to: 320, q: 2, dur: 0.12, vol: 0.03 })
        await d.wait(150)
      }
      down()
    }
    if (!d.on()) return
    box.classList.add('is-out')
    if (!hasSfx('papel')) hush({ f: 2600, to: 900, dur: 0.3, vol: 0.05 })
    sfx('papel')
    s.reveal()
    s.say({ en: paper.innerText.slice(0, 700), 'pt-BR': paper.innerText.slice(0, 700) })
    if (page?.ask) return reply(page)
    finish()
  })()
  /** The back of the page: two lines to choose from, and the machine eats the answer. */
  function reply(p: Chapter) {
    act.replaceChildren(d.el('p', 'fax-q', p.ask!), ...p.you!.map((t, i) => d.btn('fax-key', t, async () => {
      s.decide('log', { en: `Fax. You wrote: “${t.en}”`, 'pt-BR': `Fax. Você escreveu: “${t['pt-BR']}”` }, true)
      sfx('caneta')
      act.replaceChildren()
      const mine = d.el('p', 'fax-hand', t)
      paper.append(mine)
      down()
      s.say(p.back![i])
      await d.wait(900)
      const b = d.el('p', 'fax-s')
      paper.append(b)
      await d.type(b, p.back![i], 17, () => (telexTick(), down()))
      down()
      if (d.on()) finish(true)
    })))
    ;(act.querySelector('button') as HTMLElement).focus({ preventScroll: true })
  }
  function finish(focus = !!act.contains(document.activeElement)) {
    const wiki = news && !s.scp.route!.startsWith('/')
    act.replaceChildren(d.btn('sig-go', wiki ? T.tearW : T.tear, () => {
      if (!hasSfx('papel-grande')) hush({ f: 3200, to: 700, q: 0.7, dur: 0.45, vol: 0.12 })
      sfx('papel-grande')
      if (s.reduced) return s.open()
      box.classList.add('is-torn')
      gsap.to(win, { y: -46, rotation: 3.5, duration: 0.5, ease: 'back.out(2)', onComplete: () => void (d.on() && s.open()) })
      if (wiki) gsap.to(win, { y: 0, rotation: 0, duration: 0.4, delay: 1.2 })
    }, icons.arrow), d.btn('sig-by', T.tray, () => s.leave(true)))
    if (s.scp.why) act.append(d.btn('sig-by', T.no, () => s.refuse()))
    // the machine got taller: keep the end of the page in sight
    s.later(30, down)
    if (focus) (act.querySelector('button') as HTMLElement).focus({ preventScroll: true })
  }
  return d.running()
}
