// The house you filled: where everybody stands. One group per resident lives in the drawing for the whole game and is moved by
// CSS, so that nobody jumps about without reason, except SCP-650, who does nothing else.
import { reducedMotion } from '../../ui/calm'
import { FLOOR, figure, H, houseSvg, W } from './pvcasa-house'
import { caseOf, homeSpot, loose, morning, unseen, YOU, type Case, type Id, type Room, type Spot } from './pvcasa-rules'

const SIZE: Partial<Record<Id, number>> = { '871': 0.8, '131': 0.9, '5031': 0.94 }
/** How high each one reaches, for the mark over whoever is being told about. */
const TALL: Record<Id, number> = { '999': 84, '2006': 146, '1370': 106, '5031': 168, '426': 58, '871': 34, '131': 52, '529': 76, '066': 62, '173': 152, '650': 152, '096': 176 }
export interface Stage {
  /** Lights and people for the hours of filling the house. */
  fill(ids: Id[], next: Room | null): void
  /** Brings somebody in from a place on the screen. */
  enter(id: Id, from: DOMRect | null): void
  night(ids: Id[], eye: Room, away: number): void
  sleep(ids: Id[], eye: Room): void
  dawn(ids: Id[], c: Case): void
  mark(id: Id | null): void
  /** The visitor in somebody's hand: moves by screen pixels, or back to its place with null. */
  carry(d: { x: number; y: number } | null): void
  ring(room: Room | null): void
  /** The outline of the room under the pointer or in focus. */
  hot(room: Room | null): void
}

export function stage(box: HTMLElement): Stage {
  box.innerHTML = houseSvg()
  const svg = box.querySelector<SVGSVGElement>('svg')!
  const folk = svg.querySelector<SVGGElement>('.folk')!
  const back = svg.querySelector<SVGGElement>('.folk-back')!
  const me = svg.querySelector<SVGGElement>('.you')!
  const on = new Map<Id, { el: SVGGElement; spot: string; pose?: string }>()
  let mine: { r: Room; x: number } | null = null
  const css = (s: Spot, id?: Id) => `translate(${s.x}px, ${FLOOR[s.r] - 8 - (s.up ?? -4)}px) scale(${(s.flip ? -1 : 1) * ((id && SIZE[id]) || 1)}, ${(id && SIZE[id]) || 1})`
  const put = (id: Id, s: Spot, jump = false) => {
    let f = on.get(id)
    if (!f) {
      const el = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      el.setAttribute('class', `fg fg-${id}`)
      el.innerHTML = '<g class="in"></g>'
      ;(id === '5031' ? back : folk).append(el)
      on.set(id, (f = { el, spot: '', pose: '?' }))
      jump = true
    }
    const pose = s.pose === 'left' ? undefined : s.pose
    if (f.pose !== pose) {
      f.el.firstElementChild!.innerHTML = figure(id, pose)
      f.pose = pose
      f.el.dataset.pose = pose ?? ''
    }
    const to = css(s.pose === 'left' ? { ...s, flip: true } : s, id)
    if (f.spot === to) return
    f.spot = to
    f.el.classList.toggle('is-jump', jump || id === '650')
    f.el.style.transform = to
  }
  const only = (ids: Id[]) => { for (const [id, f] of on) if (!ids.includes(id)) f.el.remove(), on.delete(id) }
  // whoever stands at the back is drawn first
  const order = (list: Id[]) => { for (const id of list) { const f = on.get(id); if (f) folk.append(f.el) } }
  const cls = (name: string, list: string[]) => {
    for (const c of [...svg.classList]) if (c.startsWith(name)) svg.classList.remove(c)
    svg.classList.add(...list.map((x) => name + x))
  }
  const self = (r: Room | null, dx = 0) => {
    mine = r ? { r, x: YOU[r] + dx } : null
    me.style.display = r ? '' : 'none'
    if (r) me.style.transform = css({ r, x: YOU[r] + dx })
  }
  const pods = (ids: Id[], c: Case): Spot => (c.has('096') ? { r: c.eye, x: YOU[c.eye] - 50 } : c.pods === 'kitchen' ? { r: 'kitchen', x: 520 } : { r: 'hall', x: ids.includes('173') ? 200 : 226 })
  const clear = () => { cls('has-', []); cls('lit-', []); cls('ring-', []); svg.classList.remove('is-asleep', 'is-night', 'is-dawn', 'is-gone'); api.mark(null) }

  const api: Stage = {
    fill(ids, next) {
      clear()
      only(ids)
      ids.forEach((id) => put(id, homeSpot(id)))
      cls('lit-', ['mine', ...ids.map((id) => homeSpot(id).r)])
      cls('full-', ids.map((id) => homeSpot(id).r))
      cls('ring-', next ? [next] : [])
      order(['173', '650', '096', '2006', '999', '1370', '066', '529', '131', '871', '426'])
      self('mine')
    },
    enter(id, from) {
      const f = on.get(id)
      if (!f) return
      if (from && !reducedMotion() && id !== '5031') {
        const b = svg.getBoundingClientRect(), k = W / b.width, s = SIZE[id] ?? 1
        const z = Math.min(2.4, (from.height * k) / (TALL[id] + 16))
        f.el.classList.add('is-jump')
        const to = f.el.style.transform
        f.el.style.transform = `translate(${(from.left + from.width / 2 - b.left) * k}px, ${(from.bottom - b.top) * k - 8}px) scale(${Math.max(s, z)})`
        f.el.getBoundingClientRect()
        f.el.classList.remove('is-jump')
        f.el.style.transform = to
      }
      f.el.classList.add('is-new')
      window.setTimeout(() => f.el.classList.remove('is-new'), 1500)
    },
    night(ids, eye, away) {
      clear()
      const c = caseOf(ids, eye)
      svg.classList.add('is-night')
      cls('lit-', [eye])
      cls('full-', ids.map((id) => homeSpot(id).r))
      if (unseen(c)) svg.classList.add('has-fire')
      for (const id of ids) {
        const h = homeSpot(id)
        if (id === '173') put(id, { r: 'hall', x: c.pods ? 118 : [118, 300, 474][Math.min(2, away)] }, eye !== 'hall')
        else if (id === '650') put(id, loose(c) ? { r: eye, x: YOU[eye] - 46, pose: 'loom' } : h)
        else if (id === '5031') put(id, unseen(c) ? h : { ...h, pose: 'gone' })
        else if (id === '131') put(id, pods(ids, c))
        else put(id, h)
      }
      self(eye)
    },
    sleep(ids, eye) {
      const c = caseOf(ids, eye)
      svg.classList.toggle('is-asleep', eye === 'mine')
      if (eye === 'mine') self(null)
      if (c.dead && c.has('173')) put('173', { r: 'hall', x: 474 }, true)
    },
    dawn(ids, c) {
      clear()
      svg.classList.add('is-dawn')
      svg.classList.toggle('is-gone', c.dead)
      cls('lit-', ['mine', 'next', 'hall', 'living', 'kitchen'])
      cls('full-', ids.map((id) => homeSpot(id).r))
      const show: string[] = []
      for (const id of ids) {
        const m = morning(id, c)
        put(id, m.at!, true)
        show.push(...(m.show ?? []))
      }
      cls('has-', show)
      self(c.dead ? null : c.eye)
    },
    mark(id) {
      svg.querySelector('.tag')?.remove()
      for (const [k, f] of on) f.el.classList.toggle('is-sel', k === id)
      const f = id && on.get(id)
      if (!f) return
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'g')
      const m = /translate\((-?[\d.]+)px, (-?[\d.]+)px\)/.exec(f.el.style.transform)
      if (!m) return
      const low = f.pose === 'down' || f.pose === 'flat' || f.pose === 'huddle' || f.pose === 'ball' ? 84 : f.pose === 'sat' ? 120 : TALL[id!] * (SIZE[id!] ?? 1)
      t.setAttribute('class', 'tag')
      t.setAttribute('transform', `translate(${m[1]} ${Math.max(+m[2] - low - 12, 26)})`)
      t.innerHTML = '<path d="M0 0l-13-19h26z" fill="#ffd25e" stroke="#1d1636" stroke-width="3" stroke-linejoin="round"/>'
      svg.append(t)
    },
    carry(d) {
      me.classList.toggle('is-held', !!d)
      if (!mine) return
      const k = W / svg.getBoundingClientRect().width
      me.style.transform = d ? `translate(${mine.x + d.x * k}px, ${FLOOR[mine.r] - 4 + d.y * k}px)` : css({ r: mine.r, x: mine.x })
    },
    ring(room) { cls('ring-', room ? [room] : []) },
    hot(room) { cls('hot-', room ? [room] : []) },
  }
  return api
}
export const RATIO = `${W} / ${H}`
