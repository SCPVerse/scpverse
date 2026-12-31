// What every kind of call to the visitor shares: the desk it lands on, the words, who is asked.
import { getLang } from '../../i18n'
import { type TaleId, type Text, type Tone, type Kind, x } from '../../data/alerts'
import { SEEN, ORDERS } from '../../data/alerts-field'
import { TALE, type Chapter } from '../../data/alerts-tales'
import type { Case } from '../../data/alerts'
import type { Pick } from '../../data/profile'
import { className, sealOf } from '../../data/scps'
import type { Sighting } from '../../data/sightings'
import { sites, type Site } from '../../data/sites'
import { sealSvg } from '../../ui/insignia'
import { icons } from '../../ui/icons'
import type { GlobeCtl } from './globe'
import { apart, type Live } from './globe-live'
import { hasScene } from './cam'

/** What index.ts lends to a kind. */
export interface Sig {
  scp: Pick
  host: HTMLElement
  reduced: boolean
  globe: GlobeCtl
  live: Live
  at: [number, number]
  /** silence: the Site that went dark */
  site: Site | null
  tale: { id: TaleId; n: number; page: Chapter } | null
  /** fax: an older decision with news */
  past: Case | null
  /** Runs once, unless the alert ends first. */
  later(ms: number, fn: () => void): void
  say(t: Text): void
  log(t: Text): void
  /** The file is known: its mark appears on the globe. */
  reveal(): void
  open(): void
  /** Ends the alert. `by`: the visitor pressed something (focus goes back to the room). */
  leave(by: boolean): void
  refuse(): void
  /** Leaves a mark on the globe, and news for later. */
  decide(tone: Tone, label: Text, told?: boolean): void
}
export interface Running { stop(): void; lang(): void }

/** Can this kind show this file? `told`: we have a sentence of our own about it. */
export function can(k: Kind, p: Pick, told: boolean): boolean {
  if ((p as Partial<Sighting>).news) return k === 'found' || k === 'fax'
  if (k === 'cam') return hasScene(p.id)
  if (k === 'call') return !!SEEN[p.id] || told
  if (k === 'team') return !!ORDERS[p.id] || told
  return true
}
/** The nearest of the main Sites that is not on top of the place. */
export const baseOf = (at: [number, number]): Site =>
  sites.filter((s) => s.group === 'main').map((s) => ({ s, d: apart([s.lat, s.lon], at) })).filter((o) => o.d > 18).sort((a, b) => a.d - b.d)[0].s

// ------------------------------------------------------------------ words shared by all
export const T = {
  open: x('Open the file', 'Abrir a ficha'), no: x('Not for me', 'Não é para mim'), ours: x('An SCPVerse story:', 'História do SCPVerse:'),
  answer: x('Pick up', 'Atender'), ignore: x('Let it ring', 'Deixar tocar'), hang: x('Hang up', 'Desligar'), line: x('Field line', 'Linha de campo'), ringing: x('The phone is ringing', 'O telefone está tocando'),
  missed: x('Field line: nobody picked up. They left a number', 'Linha de campo: ninguém atendeu. Deixaram um número'), took: x('Field line: call answered', 'Linha de campo: ligação atendida'), fits: x('What you heard matches', 'O que você ouviu bate com'),
  cam: x('Camera with no owner', 'Câmera sem dono'), tune: x('Turn it until the picture stops rolling', 'Gire até a imagem parar de correr'), camOff: x('Close the picture', 'Fechar a imagem'), found: x('Picture held. This is', 'Imagem firme. Isto é'),
  camLost: x('Camera with no owner: the picture is gone', 'Câmera sem dono: a imagem caiu'), camLog: x('A camera we did not install is sending us a picture', 'Uma câmera que não instalamos está mandando imagem'),
  pull: x('Pull the page', 'Puxar a folha'), tear: x('Tear it off and open the file', 'Rasgar e abrir a ficha'), tearW: x('Tear it off and see it on the wiki', 'Rasgar e ver na wiki'), tray: x('Leave it in the tray', 'Deixar na bandeja'),
  faxLog: x('The fax is printing', 'O fax está imprimindo'), team: x('A team is waiting for an order', 'Uma equipe espera uma ordem'), radio: x('on the radio', 'no rádio'), alone: x('No order came. They decided by themselves:', 'A ordem não chegou. Decidiram por conta própria:'),
  moving: x('On the way', 'A caminho'), done: x('Good work', 'Bom trabalho'), rule: x('The file orders:', 'A ficha manda:'), ping: x('Call again', 'Chamar de novo'), ping1: x('Call them', 'Chamar'), drop: x('Leave it', 'Deixar para lá'), fine: x('Thank them', 'Agradecer'),
  waitP: x('Calling', 'Chamando'), matched: x('What answered matches', 'O que respondeu bate com'), itself: x('{site} came back by itself', '{site} voltou sozinho'), wiki: x('This one is real: it happened on the SCP Wiki', 'Este é real: aconteceu na SCP Wiki'),
}
export const L = () => getLang()
export const siteIn = (t: Text, s: Site): Text => ({ en: t.en.replace('{site}', s.name.en), 'pt-BR': t['pt-BR'].replace('{site}', s.name['pt-BR']) })
export const any = <V,>(a: V[]): V => a[Math.floor(Math.random() * a.length)]
/** Voice keys come from the words, so a rewritten line goes silent instead of saying something else. */
export const keyOf = (who: string, t: Text) => {
  let h = 5381
  for (const c of t.en) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0
  return `monitor.${who}.${h.toString(36)}`
}

/** Text that follows the language, and dies with the alert. */
export function desk(s: Sig) {
  const words = new Map<HTMLElement, () => string>()
  const ends: (() => void)[] = []
  let gone = false
  const set = (el: HTMLElement, t: Text | (() => string)) => {
    const f = typeof t === 'function' ? t : () => t[L()]
    words.set(el, f)
    el.textContent = f()
    return el
  }
  const el = (tag: string, cls: string, t?: Text | (() => string)) => {
    const e = document.createElement(tag)
    e.className = cls
    return t ? set(e, t) : e
  }
  const btn = (cls: string, t: Text, fn: () => void, icon = '') => {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = cls
    b.append(el('span', '', t))
    if (icon) b.insertAdjacentHTML('beforeend', icon)
    b.addEventListener('click', fn)
    return b
  }
  /** Letter by letter; a screen reader gets the line whole through say(). */
  const type = (e: HTMLElement, t: Text, ms = 22, each?: () => void) =>
    new Promise<void>((ok) => {
      if (s.reduced) return void (set(e, t), ok())
      let i = 0
      e.textContent = ''
      const step = () => {
        if (gone) return
        const w = t[L()]
        if (e.dataset.now) i = w.length
        i = Math.min(w.length, i + 1)
        e.textContent = w.slice(0, i)
        if (w[i - 1] !== ' ') each?.()
        if (i < w.length) s.later(ms, step)
        else (set(e, t), ok())
      }
      step()
    })
  const wait = (ms: number) => new Promise<void>((ok) => s.later(ms, ok))
  const focus = (e: HTMLElement | null) => e?.focus({ preventScroll: true })
  const name = (): string => ((s.scp as Partial<Sighting>).news ? '' : s.scp.name[L()])
  /** Who it was: the end of every kind, dressed by each one's own styles. */
  const match = (label: Text, more: { hook?: boolean } = {}) => {
    const box = el('div', `sig-m seal-${sealOf(s.scp)}`)
    const seal = el('span', 'sig-seal')
    seal.innerHTML = sealSvg(sealOf(s.scp))
    seal.setAttribute('aria-hidden', 'true')
    const id = el('p', 'sig-id')
    id.append(el('b', '', () => `SCP-${s.scp.id}`), el('span', '', () => `${name()}. ${className(s.scp)}`))
    box.append(seal, el('p', 'sig-l', label), id)
    if (more.hook) box.append(el('p', 'sig-hook', s.scp.hook))
    if (s.scp.why) box.append(el('p', 'sig-why', s.scp.why))
    if (s.tale) box.append(el('p', 'sig-ours', () => `${T.ours[L()]} ${TALE[s.tale!.id].name[L()]}`))
    return box
  }
  const acts = (leave: Text, by: () => void = () => s.leave(true), open: Text = T.open) => {
    const row = el('div', 'sig-acts')
    row.append(btn('sig-go', open, () => s.open(), icons.arrow), btn('sig-by', leave, by))
    if (s.scp.why) row.append(btn('sig-by', T.no, () => s.refuse()))
    return row
  }
  return {
    set, el, btn, type, wait, focus, match, acts,
    on: () => !gone,
    end: (fn: () => void) => void ends.push(fn),
    running: (): Running => ({
      stop() {
        gone = true
        ends.forEach((f) => f())
      },
      lang: () => words.forEach((f, e) => (e.textContent = f())),
    }),
  }
}
export const animate = (d: ReturnType<typeof desk>, fn: (t: number) => void, still: boolean) => {
  let raf = 0
  const t0 = performance.now()
  const go = (now: number) => {
    fn((now - t0) / 1000)
    raf = requestAnimationFrame(go)
  }
  if (still) {
    // calm mode: four pictures a second are enough to follow, and nothing flickers
    const id = window.setInterval(() => fn((performance.now() - t0) / 1000), 250)
    fn(0)
    d.end(() => clearInterval(id))
  } else raf = requestAnimationFrame(go)
  d.end(() => cancelAnimationFrame(raf))
}
