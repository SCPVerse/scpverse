// The ending of SCP-2295. The bear wakes beside somebody hurt and makes the organ that is missing out of what lies around: wool will
// do. Here lies the visitor's own red string, held by five pins. Pulling each pin gives the bear a length of it, and an ear grows
// on the hook. The researcher who lost his to the other bear (SCP-1048) wakes up with one of red wool.
import { put, tr } from '../../ui/room'
import { note, tick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { BEAR, EAR, MAN } from './pvfio-art-2295'
import { clock, fly, hold, rig } from './pvfio-rig'
import { pin } from './pvfio-kit'
import type { Stage } from './pvfio-types'

const S = {
  man: tr('The researcher who woke up without an ear', 'O pesquisador que acordou sem uma orelha'),
  start: tr('The bear woke up, because somebody near it is badly hurt. It sews with whatever lies around, and all there is here is your string. Pull out the pins for it.', 'O urso acordou, porque alguém perto dele está muito ferido. Ele costura com o que houver em volta, e aqui só tem o seu fio. Solte os alfinetes para ele.'),
  pull: tr('Pull out the pin of SCP-{id}', 'Soltar o alfinete do SCP-{id}'),
  row: [tr('It caught the end of the wool with a crochet hook. Four pins left.', 'Ele pegou a ponta da lã com uma agulha de crochê. Faltam quatro alfinetes.'), tr('It works fast, with its eyes on the man in the bed. Three left.', 'Ele trabalha depressa, de olho no homem da cama. Faltam três.'), tr('It is taking the shape of an ear. Two left.', 'Está ficando com jeito de orelha. Faltam dois.'), tr('Almost all the wool is gone from the board. One left.', 'Quase toda a lã já saiu do quadro. Falta um.'), tr('It is done.', 'Está pronta.')],
  gone: tr('The ear vanished from the hook.', 'A orelha sumiu da agulha.'),
  last: tr('He woke up and he can hear. What the bear makes works like the real thing, and in the tests nobody rejected it. It came with a get-well card from a grandmother to Tommy. Your string is gone.', 'Ele acordou e escuta. O que o urso faz funciona como o de verdade, e nos testes ninguém rejeitou. O urso veio com um cartão de melhoras, de uma avó para o Tommy. O seu fio acabou.'),
}
export function patch(g: Stage): void {
  const { L, box, c } = g
  const wait = clock(g)
  const ids = c.steps.map((s) => s.from)
  box.innerHTML = `<div class="pt"><figure class="pt-m">${pin()}${MAN}<span class="pt-e">${EAR}</span><figcaption>${S.man[L]}</figcaption></figure><div class="pt-b">${BEAR}<span class="pt-h">${EAR}</span></div>
    ${ids.map((id, i) => `<button type="button" class="pt-p" data-i="${i}"><span class="pt-c">${pin()}<b>${id}</b></span><span class="sr-only">${put(S.pull[L], { id })}</span></button>`).join('')}</div>`
  const q = <E extends HTMLElement>(s: string) => box.querySelector<E>(s)!
  const wool = rig(g)
  const pins = [...box.querySelectorAll<HTMLElement>('.pt-p')]
  const bear = q('.pt-b'), ear = q('.pt-h'), man = q('.pt-m')
  const hook = () => wool.at(bear, 0.6, 0.6)
  const spot = (i: number) => wool.at(pins[i].querySelector('.pf-pin')!, 0.5, 0.6)
  // it still goes the way the visitor led it; the last end is in the bear's hand
  const free = new Set<number>()
  const links = pins.map((_, i) => wool.add(() => spot(i), () => (i === pins.length - 1 ? hook() : spot(i + 1)), 0.25))
  let n = 0
  let busy = true
  const rows = (k: number) => ear.querySelectorAll('.ea-r').forEach((r) => r.classList.toggle('is-on', Number((r as SVGElement).dataset.r) < k))

  async function pull(i: number): Promise<void> {
    if (busy || free.has(i)) return
    busy = true
    const b = pins[i]
    const had = b === document.activeElement
    free.add(i)
    sfx('metal', { vol: 0.25, rate: 1.7 })
    tick(1.3)
    // the two lengths that met on this pin now run to the hook
    const from = spot(i)
    const start = performance.now()
    const run = () => { const k = g.calm ? 1 : Math.min(1, (performance.now() - start) / 620); const h = hook(); const e = 1 - (1 - k) ** 3; return { x: from.x + (h.x - from.x) * e, y: from.y + (h.y - from.y) * e } }
    const mine = links[i]
    mine.a = run
    if (i) links[i - 1].b = run
    void fly(g, b, [{ transform: 'none' }, { transform: 'translate(12px, 80vh) rotate(60deg)' }], 900, 'cubic-bezier(0.5, 0, 0.9, 0.5)').then(() => { b.style.visibility = 'hidden' })
    hold(g, b)
    b.setAttribute('disabled', '')
    wool.wake(1400)
    await wait(640)
    // a length with both ends on the hook is wound up
    wool.ropes = wool.ropes.filter((r) => !links.some((l, k) => l === r && free.has(k) && (k === pins.length - 1 || free.has(k + 1) || k === i)))
    links.forEach((l, k) => { if (!wool.ropes.includes(l) && !free.has(k)) wool.ropes.push(l) })
    // whatever is left of the string goes on ending in the bear's hand
    links.forEach((l, k) => { if (free.has(k)) return; const to = k + 1 < pins.length && !free.has(k + 1) ? k + 1 : -1; l.b = to < 0 ? hook : () => spot(to) })
    bear.classList.add('is-work')
    n++
    rows(n)
    for (let k = 0; k < 4; k++) note({ f: 620 + (k % 2) * 90, type: 'triangle', dur: 0.05, vol: 0.05, at: k * 0.11 })
    sfx('tecido', { vol: 0.3 })
    g.say(S.row[n - 1][L])
    await wait(620)
    bear.classList.remove('is-work')
    wool.wake()
    busy = false
    if (n === pins.length) return void give()
    if (had || document.activeElement === box) pins.find((_, k) => !free.has(k))?.focus({ preventScroll: true })
  }
  async function give(): Promise<void> {
    await wait(700)
    ear.classList.add('is-off')
    g.say(S.gone[L])
    note({ f: 880, type: 'triangle', dur: 0.5, vol: 0.04 })
    await wait(1100)
    man.classList.add('is-well')
    for (const [k, f] of [392, 494, 587].entries()) note({ f, type: 'triangle', dur: 0.9, vol: 0.05, at: k * 0.16 })
    await wait(1200)
    bear.classList.add('is-done')
    g.say(S.last[L])
    g.done()
  }
  pins.forEach((b, i) => b.addEventListener('click', () => void pull(i)))
  void (async () => {
    g.say(S.start[L])
    await wait(700)
    bear.classList.add('is-up')
    sfx('tecido', { vol: 0.35 })
    await wait(500)
    busy = false
    if (document.activeElement === document.body || !document.activeElement) pins[0].focus({ preventScroll: true })
  })()
}
