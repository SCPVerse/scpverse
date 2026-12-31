// A call to the visitor: the team in the field.
import { gsap } from 'gsap'
import { type Text, x } from '../../data/alerts'
import { ORDERS, type Order, TEAM, ANY_ORDER, type Opt } from '../../data/alerts-field'
import { hush, note, tick, playUi, stampSound } from '../../audio/sound'
import { voice, hush as quiet } from '../../audio/samples'
import { any, baseOf, desk, keyOf, L, type Running, type Sig, T } from './kind-desk'

// ================================================================== 5. the team
export function team(s: Sig, rule: Text | null): Running {
  const d = desk(s)
  const page = s.tale?.page
  const own = page?.order ?? ORDERS[s.scp.id]
  const o: Order = own ?? { team: any(Object.keys(TEAM)), say: any(ANY_ORDER.say), opts: ANY_ORDER.opts, alone: 0 }
  const tm = TEAM[o.team]
  const base = baseOf(s.at)
  s.host.innerHTML = '<div class="team"><i class="team-f" aria-hidden="true"></i><header><b class="team-c"></b><span class="team-n"></span></header><p class="team-say"></p><div class="team-o"></div></div>'
  const $ = (c: string) => s.host.querySelector<HTMLElement>(c)!
  const box = $('.team')
  const opts = $('.team-o')
  box.style.setProperty('--tm', tm.ink[0])
  box.style.setProperty('--tk', tm.ink[1])
  $('.team-c').textContent = tm.code
  d.set($('.team-n'), () => `“${tm.nick}” ${T.radio[L()]}`)
  s.log({ en: `${tm.code}: ${T.team.en.toLowerCase()}`, 'pt-BR': `${tm.code}: ${T.team['pt-BR'].toLowerCase()}` })
  s.live.ring(s.at, { far: 9 })
  // squelch: the radio opens
  hush({ f: 1800, q: 0.8, dur: 0.16, vol: 0.05 })
  note({ f: 1240, dur: 0.07, vol: 0.02, at: 0.18 })
  let sent = false
  void (async () => {
    s.say(o.say)
    const v = await voice(keyOf('r', o.say), { through: 'radio' })
    if (!d.on()) return v.stop()
    if (v.on) (d.set($('.team-say'), o.say), await v.done)
    else await d.type($('.team-say'), o.say, 20)
    if (!own && !page) opts.before(d.el('p', 'team-h', s.scp.hook))
    if (!d.on()) return
    opts.append(...o.opts.map((p, i) => d.btn('team-key', p.do, () => void send(i as 0 | 1 | 2, false))))
    s.say({ en: o.opts.map((p) => p.do.en).join('. '), 'pt-BR': o.opts.map((p) => p.do['pt-BR']).join('. ') })
    if (s.reduced) return // calm: they wait as long as it takes
    const secs = 26
    box.classList.add('is-hot')
    const fuse = gsap.fromTo($('.team-f'), { scaleX: 1 }, { scaleX: 0, duration: secs, ease: 'none', onComplete: () => void (!sent && send(o.alone, true)) })
    // reading, tabbing or pointing at the options buys time
    const hold = () => fuse.timeScale(0.35)
    const go = () => fuse.timeScale(1)
    box.addEventListener('pointerenter', hold)
    box.addEventListener('pointerleave', go)
    box.addEventListener('focusin', hold)
    box.addEventListener('focusout', go)
    for (const at of [20, 22, 24, 25]) s.later(at * 1000, () => !sent && fuse.progress() > 0.7 && tick(0.7))
    d.end(() => fuse.kill())
    box.addEventListener('team-sent', () => fuse.kill())
  })()
  d.end(() => quiet())

  async function send(i: 0 | 1 | 2, alone: boolean) {
    if (sent) return
    sent = true
    const had = box.contains(document.activeElement)
    box.dispatchEvent(new Event('team-sent'))
    const p: Opt = o.opts[i]
    playUi('press')
    hush({ f: 1800, q: 0.8, dur: 0.12, vol: 0.05 })
    const label = alone ? { en: `${tm.code} decided: ${p.do.en.toLowerCase()}`, 'pt-BR': `${tm.code} decidiu: ${p.do['pt-BR'].toLowerCase()}` } : { en: `Your order to ${tm.code}: “${p.do.en}”`, 'pt-BR': `Sua ordem para a ${tm.code}: “${p.do['pt-BR']}”` }
    s.log(label)
    box.classList.remove('is-hot')
    box.classList.add('is-gone')
    opts.replaceChildren()
    box.querySelector('.team-h')?.remove()
    d.set($('.team-say'), alone ? T.alone : p.do)
    if (had) d.focus(Object.assign($('.team-say'), { tabIndex: -1 }))
    // it happens on the globe first, and only then on the radio
    await new Promise<void>((ok) => {
      const here: [number, number] = [base.lat, base.lon]
      const ms = s.reduced ? 1200 : 2600
      if (p.tone === 'log') s.live.trip(s.at, here, { ms, tone: 'log', big: true, done: ok })
      else s.live.trip(here, s.at, { ms, tone: p.tone, big: true, done: ok })
    })
    if (!d.on()) return
    s.decide(p.tone, label, !!page)
    s.live.ring(s.at, { tone: p.tone, far: p.tone === 'lost' ? 18 : 8 })
    note({ f: p.tone === 'lost' ? 196 : 392, to: p.tone === 'lost' ? 147 : 523, dur: 0.5, vol: 0.04, attack: 0.05 })
    box.classList.remove('is-gone')
    box.classList.add('is-back')
    s.say(p.res)
    const v = await voice(keyOf('r', p.res), { through: 'radio' })
    if (!d.on()) return v.stop()
    const line = $('.team-say')
    if (v.on) d.set(line, p.res)
    else await d.type(line, p.res, 18)
    if (!d.on()) return
    s.reveal()
    const m = d.match(page?.bridge ?? x('The file on this one is', 'A ficha disso é'))
    if (rule && !page) m.querySelector('.sig-id')!.after(d.el('p', 'sig-hook', () => `${T.rule[L()]} ${rule[L()]}`))
    const row = d.acts(T.done)
    opts.replaceChildren(m, row)
    stampSound()
    if (had) d.focus(row.querySelector('button'))
  }
  return d.running()
}
