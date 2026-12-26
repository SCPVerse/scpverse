// The ending of SCP-055. The string arrives at a pin and nobody can say what hangs from it. Whatever the visitor writes about what it
// is fades from the paper. What it is not stays: the three things the file itself says it is not. Those three papers are what
// holds the string, and the name comes back. Take them down and the whole board forgets again.
import { tr } from '../../ui/room'
import { hush, note, tick } from '../../audio/sound'
import { sfx } from '../../audio/samples'
import { clock, fly, hold, node, rig } from './pvfio-rig'
import { pin } from './pvfio-kit'
import type { Stage, Text } from './pvfio-types'

const S = {
  start: tr('The string ends here. A file hung from this pin. Look at it.', 'O fio termina aqui. Havia uma ficha neste alfinete. Olhe para ela.'),
  look: tr('Look at the pin', 'Olhar para o alfinete'),
  seen: tr('You looked for two whole minutes. You saw it very well. What was it?', 'Você olhou por dois minutos inteiros. Viu muito bem. O que era?'),
  is: tr('Write what it is', 'Escrever o que é'),
  not: tr('Write what it is not', 'Escrever o que não é'),
  again: tr('Look again', 'Olhar de novo'),
  start2: tr('It is ', 'É '),
  tries: [tr('a kind of', 'uma espécie de'), tr('almost as big as', 'quase do tamanho de'), tr('just like the one my', 'igualzinho àquele da minha')],
  lost: [
    tr('You had started so well. The ink is gone, and so is the rest of the sentence.', 'Você tinha começado tão bem. A tinta sumiu, e o resto da frase também.'),
    tr('Gone again. You were writing about something. About what?', 'Sumiu de novo. Você estava escrevendo sobre alguma coisa. Sobre o quê?'),
    tr('It does not stay in the head, and it does not stay on paper. Perhaps it can be reached from the other side.', 'Não fica na cabeça e não fica no papel. Talvez dê para chegar nela pelo outro lado.'),
  ],
  nots: [tr('It is not round.', 'Não é redondo.'), tr('It is not invisible.', 'Não é invisível.'), tr('It is not impossible to describe.', 'Não é impossível de descrever.')],
  stay: [
    tr('This one stayed. The string has something to hold on to.', 'Este ficou. O fio tem onde se segurar.'),
    tr('This one stayed too. There is something here, then. One more.', 'Este também ficou. Então existe alguma coisa aqui. Mais um.'),
  ],
  last: tr('SCP-055. Nobody remembers what it is, only what it is not. That is how the Foundation finds out, again and again, that it is there.', 'SCP-055. Ninguém lembra o que ele é, só o que ele não é. É assim que a Fundação descobre, de novo e de novo, que ele existe.'),
  off: tr('Take the papers down', 'Tirar os papéis'),
  empty: tr('There is a pin on the board. It is holding nothing.', 'Há um alfinete no quadro. Ele não segura nada.'),
  back: tr('Put the papers back', 'Pôr os papéis de volta'),
}
export function blank(g: Stage): void {
  const { L, box } = g
  const wait = clock(g)
  box.innerHTML = `<div class="nt"><h2 class="nt-h" aria-hidden="true"></h2><i class="nt-p"></i><button type="button" class="nt-b" data-look>${pin('is-old')}<span class="pf-b">${S.look[L]}</span></button><i class="nt-in"></i>
    <div class="nt-k" hidden><button type="button" class="pf-b" data-is>${S.is[L]}</button><button type="button" class="pf-b" data-not>${S.not[L]}</button></div></div><i class="nt-lid" aria-hidden="true"></i>`
  const q = <E extends HTMLElement>(s: string) => box.querySelector<E>(s)!
  const nt = q('.nt'), keys = q('.nt-k'), name = q('.nt-h'), look = q<HTMLButtonElement>('[data-look]')
  const wool = rig(g)
  const old = q('.nt-b .pf-pin')
  // the string comes from the edge where the last card was
  const line = wool.add(() => ({ x: -20, y: box.clientHeight * 0.2 }), () => wool.at(old, 0.5, 0.62), 0.4)
  const slips: HTMLElement[] = []
  let tries = 0
  let busy = false
  let over = false

  /** The eyes close, and when they open two minutes are missing. */
  look.addEventListener('click', async () => {
    if (busy || over) return
    busy = true
    q('.nt-lid').classList.add('is-shut')
    hush({ f: 300, to: 90, dur: 0.9, vol: 0.05 })
    await wait(1000)
    look.classList.add('is-seen')
    look.setAttribute('aria-label', S.again[L])
    keys.hidden = false
    q('.nt-lid').classList.remove('is-shut')
    g.say(S.seen[L])
    await wait(500)
    busy = false
    q('[data-is]').focus({ preventScroll: true })
  })
  const slip = (cls: string) => { const s = node(`<div class="nt-s ${cls}">${pin()}<p></p></div>`); nt.append(s); return s }
  const type = async (p: Element, s: string) => {
    p.innerHTML = [...s].map((c) => `<span>${c === ' ' ? ' ' : c}</span>`).join('')
    const l = [...p.children] as HTMLElement[]
    if (g.calm) return
    l.forEach((c) => (c.style.opacity = '0'))
    for (const c of l) { c.style.opacity = '1'; if (Math.random() < 0.4) sfx('caneta', { vol: 0.12, rate: 1.1 }); await wait(34) }
  }
  q('[data-is]').addEventListener('click', async () => {
    if (busy || over) return
    busy = true
    const k = Math.min(tries++, 2)
    const s = slip('is-new')
    await type(s.querySelector('p')!, `${S.start2[L]}${S.tries[k][L]}`)
    await wait(420)
    const l = [...s.querySelectorAll<HTMLElement>('p span')].sort(() => Math.random() - 0.5)
    s.classList.add('is-gone')
    for (const c of l) { c.style.opacity = '0'; await wait(38) }
    if (g.calm) s.querySelector('p')!.textContent = ''
    g.say(S.lost[k][L])
    await wait(500)
    sfx('papel', { vol: 0.3 })
    await fly(g, s, [{ transform: 'none' }, { transform: 'translate(30px, 70vh) rotate(38deg)' }], 900, 'ease-in')
    s.remove()
    if (tries > 1) q('[data-not]').classList.add('is-main')
    busy = false
  })
  q('[data-not]').addEventListener('click', async () => {
    if (busy || over) return
    busy = true
    const n = slips.length
    const s = slip(`is-new is-n${n}`)
    await type(s.querySelector('p')!, S.nots[n][L])
    s.classList.remove('is-new')
    slips.push(s)
    sfx('caneta', { vol: 0.35 })
    tick(0.8)
    note({ f: 294 + n * 73, type: 'triangle', dur: 0.6, vol: 0.05 })
    tie()
    name.textContent = ['SCP', 'SCP-0', 'SCP-055'][n]
    name.className = `nt-h is-${n}`
    wool.wake(1400)
    if (n < 2) { g.say(S.stay[n][L]); await wait(300); busy = false; return }
    over = true
    hold(g, keys)
    keys.hidden = true
    look.disabled = true
    await wait(500)
    const b = node(`<button type="button" class="pf-b nt-off">${S.off[L]}</button>`)
    nt.append(b)
    let on = true
    b.addEventListener('click', () => {
      on = !on
      nt.classList.toggle('is-void', !on)
      wool.ropes.forEach((r, i) => { if (i) r.want = on ? 0.3 : 1.8 })
      line.want = on ? 0.4 : 1.5
      sfx('papel', { vol: 0.5 })
      if (!on) hush({ f: 240, to: 70, dur: 0.7, vol: 0.05 })
      b.textContent = (on ? S.off : S.back)[L]
      g.say((on ? S.last : S.empty)[L])
      wool.wake()
    })
    g.say(S.last[L])
    g.done()
  })
  /** From the pin to each paper: what is known is the space between them. */
  const tie = () => { const s = slips.at(-1)!, p = s.querySelector('.pf-pin')!; wool.add(() => (nt.classList.contains('is-void') ? wool.at(old, 0.5, 0.62) : wool.at(p, 0.5, 0.62)), () => wool.at(old, 0.5, 0.62), 0.3) }
  g.say((S.start as Text)[L])
  look.focus({ preventScroll: true })
}
