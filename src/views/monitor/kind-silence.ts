// A call to the visitor: nobody answers.
import { x, type Text } from '../../data/alerts'
import { QUIET } from '../../data/alerts-field'
import { duck, note } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { cap } from '../../ui/captions'
import { animate, any, desk, type Running, type Sig, siteIn, T } from './kind-desk'

// ================================================================== 6. silence
export function silence(s: Sig): Running {
  const d = desk(s)
  const site = s.site!
  const page = s.tale?.page
  s.host.innerHTML = '<div class="sil"><p class="sil-t"></p><canvas class="sil-w" width="1200" height="120" aria-hidden="true"></canvas><p class="sil-a"></p><div class="sil-o"></div></div>'
  const $ = (c: string) => s.host.querySelector<HTMLElement>(c)!
  const box = $('.sil')
  const first = siteIn(any(QUIET.first), site)
  d.set($('.sil-t'), first)
  s.log(first)
  s.say(first)
  s.globe.setDark(site.id)
  const loud = duck()
  let lit = false
  const wake = () => {
    if (lit) return
    lit = true
    loud()
    s.globe.setDark(null)
  }
  d.end(wake)
  // the generator winding down, and then only the room
  note({ f: 110, to: 38, dur: 1.8, vol: 0.05, attack: 0.1 })
  cap(x('The hum stops', 'O zumbido para'))

  // the line: flat, until something is on it
  const cv = $('.sil-w') as HTMLCanvasElement
  const g = cv.getContext('2d')!
  const bumps: { at: number; k: number; n: number }[] = []
  let now = 0
  animate(d, (t) => {
    now = t
    g.clearRect(0, 0, 1200, 120)
    g.strokeStyle = lit ? '#ffb547' : '#d9cfbd'
    g.lineWidth = 2.5
    g.beginPath()
    for (let i = 0; i <= 300; i++) {
      const u = t - (300 - i) / 75
      let y = lit ? Math.sin(u * 22) * 7 : s.reduced ? 0 : Math.sin(u * 40) * 0.7
      for (const b of bumps) {
        const e = u - b.at
        if (e > 0 && e < b.n * 0.32) y += Math.sin(e * 90) * b.k * Math.max(0, 1 - ((e % 0.32) / 0.26)) * 46
      }
      g.lineTo(i * 4, 60 - y)
    }
    g.stroke()
  }, s.reduced)

  const heard = page?.lines ?? QUIET.echo.map((o) => any(o))
  let n = 0
  let busy = false
  const o = $('.sil-o')
  const label = d.el('span', '', T.ping1)
  const ping = d.btn('sil-ping', T.ping1, () => void send())
  ping.replaceChildren(label)
  o.append(ping, d.btn('sig-by', T.drop, () => (s.log(siteIn(T.itself, site)), s.leave(true))))
  s.later(90_000, () => !n && (s.log(siteIn(T.itself, site)), s.leave(false)))
  async function send() {
    if (busy) return
    busy = true
    ping.setAttribute('aria-disabled', 'true')
    d.set(label, T.waitP)
    s.live.ring(s.at, { far: 26 + n * 10, ms: 2200 })
    note({ f: 880, dur: 1.2, vol: 0.035, attack: 0.005 })
    note({ f: 880, dur: 0.9, vol: 0.012, at: 0.5 })
    const a = $('.sil-a')
    a.textContent = ''
    await d.wait(1500 + Math.random() * 500)
    if (!d.on()) return
    if (n) {
      bumps.push({ at: now, k: 0.25 + n * 0.25, n: n === 2 ? 3 : 1 })
      for (let i = 0; i < (n === 2 ? 3 : 1); i++) (sfx('batida-porta', { vol: 0.3, at: i * 0.32 }), note({ f: 82, to: 52, dur: 0.16, vol: 0.09, at: i * 0.32 }))
      cap(n === 2 ? x('Three knocks', 'Três batidas') : x('The line opens', 'A linha abre'))
    }
    s.say(heard[n])
    await d.type(a, heard[n], 24)
    n++
    if (n >= heard.length) return void answer()
    busy = false
    ping.removeAttribute('aria-disabled')
    d.set(label, T.ping)
  }
  async function answer() {
    const had = o.contains(document.activeElement)
    if (had) d.focus(Object.assign($('.sil-a'), { tabIndex: -1 }))
    o.replaceChildren()
    await d.wait(1400)
    if (!d.on()) return
    bumps.push({ at: now, k: 0.9, n: 6 })
    if (!page) d.set($('.sil-t'), QUIET.answer)
    const cut = (t?: Text) => (t && !t.en.includes(s.scp.name.en) ? { en: t.en.replace(/^SIGNAL: /, ''), 'pt-BR': t['pt-BR'].replace(/^SINAL: /, '') } : null)
    const what = (!page && cut(s.scp.signal)) || s.scp.hook
    const up = (w: string) => w.charAt(0).toUpperCase() + w.slice(1)
    if (!page) await d.type($('.sil-a'), { en: `${up(what.en)}${/[.!?]$/.test(what.en) ? '' : '.'}`, 'pt-BR': `${up(what['pt-BR'])}${/[.!?]$/.test(what['pt-BR']) ? '' : '.'}` }, 24)
    await d.wait(900)
    if (!d.on()) return
    wake()
    box.classList.add('is-lit')
    const back = siteIn(any(QUIET.back), site)
    s.log(back)
    s.live.ring(s.at, { tone: 'in', far: 12 })
    note({ f: 38, to: 110, dur: 1.2, vol: 0.05, attack: 0.3 })
    s.reveal()
    const row = d.acts(T.fine)
    o.append(d.match(page?.bridge ?? T.matched), row)
    s.say({ en: `${back.en} ${T.matched.en} SCP-${s.scp.id}`, 'pt-BR': `${back['pt-BR']} ${T.matched['pt-BR']} SCP-${s.scp.id}` })
    if (had) d.focus(row.querySelector('button'))
  }
  return d.running()
}
