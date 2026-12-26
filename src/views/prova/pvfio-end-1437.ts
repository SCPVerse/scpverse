// The ending of SCP-1437. A hole with other worlds under it. The visitor throws the whole records in, and each time something from
// another world comes back at speed, as in the file. In the end comes a red string that is not the visitor's: on the other side
// somebody has the same board. The two strings can be tied.
import { put, tr } from '../../ui/room'
import { esc } from '../../ui/scp-page'
import { hush, note, tick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { BACK, PIT } from './pvfio-art-1437'
import { clock, fly, grab, hold, near, node, rig } from './pvfio-rig'
import { pin } from './pvfio-kit'
import type { Stage } from './pvfio-types'

const S = {
  start: tr('SCP-1437 has no bottom, only other worlds. Throw a record in and see what they send back.', 'O SCP-1437 não tem fundo, só outros mundos. Jogue um recibo e veja o que mandam de volta.'),
  rec: tr('Throw in the record of SCP-{a} and SCP-{b}', 'Jogar o recibo do SCP-{a} com o SCP-{b}'),
  wait: tr('It fell for a long time. Nobody heard it land.', 'Caiu por muito tempo. Ninguém ouviu chegar.'),
  back: [
    tr('A disc of gold, and a paper asking us for rain. In the file, too, gold came up with a request like this one.', 'Um disco de ouro e um papel pedindo chuva. Na ficha também veio ouro com um pedido assim.'),
    tr('A photo of a city that looks like New York, with towers of coral and something enormous flying behind them.', 'A foto de uma cidade que parece Nova York, com torres de coral e uma coisa enorme voando atrás.'),
    tr('Dirt and stones, a lot of them. Another team, in another world, is trying to fill the hole.', 'Terra e pedra, aos montes. Outra equipe, em outro mundo, está tentando tapar o buraco.'),
    tr('Out came a red string, and somebody is holding the other end.', 'Saiu um fio vermelho, e alguém segura a outra ponta.'),
  ],
  note: tr('Somebody tore a file off our board too. Is it over there?', 'Arrancaram uma ficha do nosso quadro também. Está aí?'),
  tie: tr('Tie the two strings', 'Amarrar os dois fios'),
  tieS: tr('Take your string to the one that came out of the hole.', 'Leve o seu fio até o que saiu do buraco.'),
  rain: tr('PLEASE, WE NEED RAIN', 'POR FAVOR, PRECISAMOS DE CHUVA'),
  last: tr('Two tugs came from the other side. In some world there is a board like this one, with a hole in the place of the same file, and somebody who followed the string to the end.', 'Vieram dois puxões do outro lado. Em algum mundo existe um quadro como este, com um buraco no lugar da mesma ficha, e alguém que seguiu o fio até o fim.'),
}
export function hole(g: Stage): void {
  const { L, box, c } = g
  const wait = clock(g)
  box.innerHTML = `<div class="ho"><div class="ho-p">${PIT}</div><div class="ho-o"></div><ul class="ho-r">${c.steps.map((s, i) => `<li style="--i:${i};--r:${[-5, 3, -2, 5][i]}deg"><button type="button" class="ho-c">${pin()}<b>${s.from}<br>${s.to}</b><span class="ho-x">${esc(s.a[L].split(/(?<=\.) /)[0])}</span><span class="sr-only">${put(S.rec[L], { a: s.from, b: s.to })}</span></button></li>`).join('')}</ul></div>`
  const q = <E extends HTMLElement>(s: string) => box.querySelector<E>(s)!
  const pit = q('.ho-p'), out = q('.ho-o')
  const wool = rig(g)
  let n = 0
  let busy = false
  const mid = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } }

  async function toss(b: HTMLElement): Promise<void> {
    if (busy) return
    busy = true
    const li = b.parentElement!
    const had = b === document.activeElement
    const a = mid(b), h = mid(pit)
    const from = b.style.translate || '0px 0px'
    b.style.translate = ''
    const [x, y] = from.split(' ').map(parseFloat)
    sfx('papel-grande', { vol: 0.5 })
    pit.classList.remove('is-near')
    li.classList.add('is-in')
    await fly(g, b, [{ transform: `translate(${x}px, ${y || 0}px)` }, { transform: `translate(${h.x - a.x + x}px, ${h.y - a.y + (y || 0)}px) rotate(80deg) scale(0.72)`, offset: 0.5 }, { transform: `translate(${h.x - a.x + x}px, ${h.y - a.y + (y || 0) + 14}px) rotate(320deg) scale(0)` }], 1000, 'ease-in')
    hold(g, b)
    li.remove()
    hush({ f: 500, to: 60, dur: 1.6, vol: 0.05 })
    g.say(S.wait[L])
    await wait(1500)
    const k = n++
    pit.classList.add('is-kick')
    note({ f: 70, to: 150, type: 'triangle', dur: 0.35, vol: 0.14 })
    await wait(180)
    if (k < 3) await comes(k)
    else return void rope()
    pit.classList.remove('is-kick')
    g.say(S.back[k][L])
    busy = false
    if (had || document.activeElement === box) q('.ho-c')?.focus({ preventScroll: true })
  }
  /** It leaves the hole small and fast, turns in the air and lands on the board. */
  async function comes(k: number): Promise<void> {
    const el = node(`<div class="ho-b is-${k}">${BACK[k]}${k ? '' : `<p>${S.rain[L]}</p>`}</div>`)
    out.append(el)
    const r = mid(el), h = mid(pit)
    const x = h.x - r.x, y = h.y - r.y
    const all = k === 2 ? [...el.children] : [el]
    await Promise.all(all.map((e, i) => {
      const p = mid(e)
      const X = k === 2 ? h.x - p.x : x, Y = k === 2 ? h.y - p.y : y
      return fly(g, e, [{ transform: `translate(${X}px, ${Y}px) scale(0) rotate(-300deg)` }, { transform: `translate(${X * 0.35}px, ${Y * 0.35 - 130}px) scale(1.25) rotate(-60deg)`, offset: 0.62 }, { transform: 'none' }], 760 + (i % 5) * 90, 'cubic-bezier(0.2, 0.7, 0.5, 1)')
    }))
    if (k === 0) { sfx('moeda', { vol: 0.5 }); sfx('metal', { vol: 0.3, at: 0.1 }) } else if (k === 1) sfx('papel', { vol: 0.5 })
    else { sfx('impacto', { vol: 0.4 }); hush({ f: 260, to: 90, dur: 0.5, vol: 0.08 }) }
  }
  async function rope(): Promise<void> {
    const t = node(`<div class="ho-n">${pin()}<p>${S.note[L]}</p></div>`)
    const other = node(`<i class="ho-e is-o" aria-hidden="true">${pin()}</i>`)
    const mine = node(`<button type="button" class="ho-e is-m">${pin('is-end')}<span class="sr-only">${S.tie[L]}</span></button>`)
    q('.ho').append(other, mine, t)
    const O = () => wool.at(other, 0.5, 0.7), M = () => wool.at(mine, 0.5, 0.7)
    const deep = () => { const p = wool.at(pit, 0.5, 0.52); return p }
    const his = wool.add(deep, O, 0.4)
    const yours = wool.add(() => ({ x: -20, y: box.clientHeight * 0.16 }), M, 0.5)
    void fly(g, other, [{ transform: `translate(${mid(pit).x - mid(other).x}px, ${mid(pit).y - mid(other).y}px) scale(0.2)` }, { transform: 'none' }], 620).then(() => wool.wake())
    void fly(g, t, [{ transform: `translate(${mid(pit).x - mid(t).x}px, ${mid(pit).y - mid(t).y}px) scale(0) rotate(-200deg)` }, { transform: 'none' }], 760)
    sfx('papel', { vol: 0.5 })
    wool.wake(1400)
    await wait(900)
    pit.classList.remove('is-kick')
    g.say(S.back[3][L])
    await wait(1500)
    g.say(`${S.back[3][L]} ${S.tieS[L]}`)
    mine.focus({ preventScroll: true })
    let tied = false
    const tie = async () => {
      if (tied) return
      tied = true
      const o = mid(other), m = mid(mine), had = (mine.style.translate || '0px 0px').split(' ').map(parseFloat)
      mine.style.translate = `${had[0] + o.x - m.x}px ${(had[1] || 0) + o.y - m.y}px`
      other.style.visibility = 'hidden'
      mine.classList.add('is-knot')
      mine.innerHTML = `<svg viewBox="0 0 60 50" aria-hidden="true"><g fill="none" stroke-linecap="round"><path d="M6 26c10-20 30-20 34-4s-16 20-20 8 14-20 34-6" stroke="#6d110c" stroke-width="9"/><path d="M6 26c10-20 30-20 34-4s-16 20-20 8 14-20 34-6" stroke="#b3261a" stroke-width="6.5"/><path d="M6 26c10-20 30-20 34-4s-16 20-20 8 14-20 34-6" stroke="#f08a7a" stroke-width="5" stroke-dasharray="2 5"/></g></svg>`
      his.b = yours.b = () => wool.at(mine, 0.5, 0.5)
      yours.want = 0.12
      tick(0.7)
      sfx('tecido', { vol: 0.4 })
      wool.wake(1200)
      await wait(1300)
      // two tugs from the other side
      for (let k = 0; k < 2; k++) {
        his.want = 0
        note({ f: 110, to: 82, type: 'triangle', dur: 0.24, vol: 0.13 })
        const d = mid(pit), p = mid(mine), l = Math.hypot(d.x - p.x, d.y - p.y) || 1
        void fly(g, mine, [{ transform: 'none' }, { transform: `translate(${((d.x - p.x) / l) * 26}px, ${((d.y - p.y) / l) * 26}px)`, offset: 0.3 }, { transform: 'none' }], 420)
        wool.wake(900)
        await wait(520)
        his.want = 0.3
        await wait(240)
      }
      g.say(S.last[L])
      g.done()
    }
    mine.addEventListener('click', () => void tie())
    grab(g, mine, {
      can: () => !tied,
      move: (dx, dy) => { mine.style.translate = `${dx}px ${dy}px`; wool.wake() },
      drop: () => { if (near(mine.getBoundingClientRect(), other.getBoundingClientRect(), 12)) void tie(); else { mine.style.translate = ''; wool.wake() } },
    })
  }
  box.querySelectorAll<HTMLElement>('.ho-c').forEach((b) => {
    grab(g, b, {
      can: () => !busy,
      move: (dx, dy) => { b.style.translate = `${dx}px ${dy}px`; pit.classList.toggle('is-near', near(b.getBoundingClientRect(), pit.getBoundingClientRect(), -30)) },
      drop: () => { if (pit.classList.contains('is-near')) void toss(b); else b.style.translate = '' },
    })
    b.addEventListener('click', () => void toss(b))
  })
  g.say(S.start[L])
  q('.ho-c').focus({ preventScroll: true })
}
