// G2: everybody's eyes on SCP-173, added up. The seconds are real: the page tells the server once a minute how long the cell
// was on this screen, and says nothing about whose screen. When nobody looked for a while, it says when.
import { getLang, onLang } from '../../i18n'
import { online } from '../../online'
import { keepVigil, vigil, type Vigil } from '../../online-more'
import { work } from '../../ui/together'

const T = {
  en: { h: 'Somebody has to be looking', all: 'Everybody who has been on this page has watched it for', now: '{n} people are watching right now.', since: 'Nobody has let it out of sight since {t}.', gap: 'Nobody was looking from {a} to {b}. When the light came back, it was not in the same place.', you: 'You have been watching for {t}.', first: 'The count starts with you.', two: 'Watch it with a friend', twoP: 'One blinks while the other looks. There is no chat, only the sign “I am going to blink”.' },
  'pt-BR': { h: 'Alguém precisa estar olhando', all: 'Quem já passou por esta página vigiou por', now: '{n} pessoas estão vigiando agora.', since: 'Ninguém tira os olhos dele desde {t}.', gap: 'Ninguém olhou de {a} até {b}. Quando a luz voltou, ele não estava no mesmo lugar.', you: 'Você está vigiando há {t}.', first: 'A conta começa com você.', two: 'Vigiar com um amigo', twoP: 'Um pisca enquanto o outro olha. Não tem conversa, só o sinal “vou piscar”.' },
}
const span = (s: number, en: boolean): string => {
  const parts: [number, string, string][] = [[Math.floor(s / 86_400), en ? 'day' : 'dia', en ? 'days' : 'dias'], [Math.floor(s / 3600) % 24, en ? 'hour' : 'hora', en ? 'hours' : 'horas'], [Math.floor(s / 60) % 60, en ? 'minute' : 'minuto', en ? 'minutes' : 'minutos'], [Math.floor(s) % 60, en ? 'second' : 'segundo', en ? 'seconds' : 'segundos']]
  const use = parts.filter(([n]) => n > 0).slice(0, 2)
  return (use.length ? use : [parts[3]]).map(([n, a, b]) => `${n} ${n === 1 ? a : b}`).join(en ? ' and ' : ' e ')
}
export function mountVigil(root: HTMLElement): () => void {
  if (!online()) return () => {}
  const cell = root.querySelector<HTMLElement>('.cell')!
  const el = document.createElement('section')
  el.className = 'vig'
  el.hidden = true
  root.querySelector('.file')!.before(el)
  let v: Vigil | null = null
  let seen = true
  let part = 0 // seconds since the last time the server was told
  let mine = 0
  let gone = false
  const clock = (iso: string) => new Date(iso).toLocaleTimeString(getLang(), { hour: '2-digit', minute: '2-digit' })
  const draw = () => {
    if (!v || gone) return
    const L = getLang()
    const t = T[L]
    const en = L === 'en'
    const g = v.gap && Date.now() - Date.parse(v.gap.to) < 86_400_000 ? t.gap.replace('{a}', clock(v.gap.from)).replace('{b}', clock(v.gap.to)) : ''
    el.hidden = false
    el.innerHTML = `<h2 class="h173">${t.h}</h2>${v.seconds ? `<p class="vig-a">${t.all}</p><p class="vig-n">${span(v.seconds, en)}</p>` : `<p class="vig-a">${t.first}</p>`}
      <p>${[v.watching ? t.now.replace('{n}', v.watching.toLocaleString(L)) : '', v.since ? t.since.replace('{t}', clock(v.since)) : ''].filter(Boolean).join(' ')}</p>${g ? `<p class="vig-g">${g}</p>` : ''}<p class="vig-y">${mine > 4 ? t.you.replace('{t}', span(mine, en)) : ''}</p>
      <div class="vig-t"><a class="btn-173" href="#/watch">${t.two}</a><p>${t.twoP}</p></div>`
  }
  const eye = new IntersectionObserver((e) => { seen = e[e.length - 1].isIntersecting }, { threshold: 0.35 })
  eye.observe(cell)
  const tick = window.setInterval(async () => {
    if (!seen || document.hidden) return
    mine++
    if (++part < 60) return
    part = 0
    const r = await keepVigil(60)
    if (r.ok) {
      v = r.data
      draw()
      if (mine % 300 < 60) work('vigil')
    }
  }, 1000)
  void vigil().then((r) => { v = r; draw() })
  const off = onLang(draw)
  return () => { gone = true; eye.disconnect(); clearInterval(tick); off() }
}
