// Y11: which group would take you? The corridor asks, and the light over a door goes out when the answer is not theirs. The
// last light is the answer, and the visitor goes in by that door. The Foundation is the eleventh: when all ten go dark, the only
// way left is the door the visitor came in by. The questions are ours; what sets each group apart comes from src/data/factions.ts.
import { gsap } from 'gsap'
import type { Lang } from '../../i18n'
import { goPage } from '../../address'
import { tr as x } from '../../ui/room'
import { esc, type Text } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { hush, note } from '../../audio/sound'
import { FACTIONS, factionById } from '../../data/factions'
import { door } from './doors'

/** A question with its answers, or the id of the door the answer leads to. */
type Step = string | { q: Text; a: [Text, Step][] }
const TREE: Step = { q: x('Something impossible turns up at your door. What is it to you?', 'Uma coisa impossível aparece na sua porta. O que ela é para você?'), a: [
  [x('Something to deal with', 'Uma coisa a resolver'), { q: x('Would you take money for it?', 'Você aceitaria dinheiro por ela?'), a: [
    [x('Of course', 'Claro'), { q: x('Who gets it?', 'Quem fica com ela?'), a: [
      [x('Children', 'As crianças'), 'won'],
      [x('Whoever pays', 'Quem pagar'), { q: x('Would you rather sell it or make it?', 'Você prefere vender ou fabricar?'), a: [[x('Sell it', 'Vender'), 'mcd'], [x('Make it', 'Fabricar'), 'fac']] }],
    ] }],
    [x('Never', 'Nunca'), { q: x('Then what do you do with it?', 'Então o que você faz com ela?'), a: [
      [x('Destroy it before it hurts someone', 'Destruo antes que machuque alguém'), 'goc'],
      [x('Use it as a weapon', 'Uso como arma'), 'cha'],
      [x('Lock it up and write everything down', 'Tranco e anoto tudo'), 'scp'],
    ] }],
  ] }],
  [x('A wonder to live with', 'Uma maravilha para ter por perto'), { q: x('Do you want a god?', 'Você quer um deus?'), a: [
    [x('Yes', 'Quero'), { q: x('What would you put right first?', 'O que você consertaria primeiro?'), a: [[x('A broken machine', 'Uma máquina quebrada'), 'cog'], [x('My own body', 'O meu próprio corpo'), 'sar']] }],
    [x('No', 'Não'), { q: x('What does the wonder need?', 'Do que a maravilha precisa?'), a: [
      [x('To be free', 'De liberdade'), 'ser'],
      [x('An audience', 'De plateia'), { q: x('Where do people see it?', 'Onde as pessoas vão ver?'), a: [[x('On a wall, where nobody can look away', 'Numa parede, onde ninguém consiga desviar o olho'), 'awc'], [x('In a tent, for one night', 'Numa tenda, por uma noite'), 'cir']] }],
    ] }],
  ] }],
] }
const T = {
  ask: x('Which group would take you?', 'Que grupo aceitaria você?'),
  back: x('One question back', 'Voltar uma pergunta'), out: x('Back to the ten doors', 'Voltar às dez portas'), again: x('Ask me again', 'Perguntar de novo'),
  last: x('One light is still on.', 'Uma luz continua acesa.'), none: x('All ten went dark. Turn round: this is the door you came in by.', 'As dez se apagaram. Olhe para trás: esta é a porta por onde você entrou.'),
  go: x('Go in', 'Entrar'), scp: x('SCP Foundation', 'Fundação SCP'), scpP: x('To keep impossible things locked up and out of sight, study them, and write everything down. The rest of the world goes on without knowing.', 'Guardar o impossível trancado e fora da vista, estudar e anotar tudo. O resto do mundo segue sem saber.'),
}
const all = (s: Step): string[] => (typeof s === 'string' ? [s] : s.a.flatMap(([, n]) => all(n)))
const at = (way: number[]): Step => way.reduce<Step>((s, i) => (typeof s === 'string' ? s : s.a[i][1]), TREE)
export const askLabel = (L: Lang) => T.ask[L]

/** `way`: the answers so far. It outlives a change of language. null while nobody asked. */
export interface Asked { way: number[] | null }
export function ask(box: HTMLElement, L: Lang, st: Asked, ring: Record<string, () => void>, swing: (at: HTMLElement, done: () => void) => void, close: () => void, end: (f: () => void) => void): () => void {
  let gone = false
  let go = false
  end(() => { gone = true; gsap.killTweensOf(box.querySelectorAll('*')) })
  const paint = (focus: boolean) => {
    const step = at(st.way!)
    const lit = all(step)
    const was = new Set([...box.querySelectorAll<HTMLElement>('.fq-w li:not(.is-out)')].map((e) => e.dataset.id!))
    const nav = `<p class="fq-n">${st.way!.length ? `<button type="button" data-back>${typeof step === 'string' ? T.again[L] : T.back[L]}</button>` : ''}<button type="button" data-out>${T.out[L]}</button></p>`
    if (!box.firstElementChild) box.innerHTML = `<div class="fq-q"></div><ul class="fq-w" aria-hidden="true">${FACTIONS.map((g) => `<li data-id="${g.id}"><i></i>${door(g.id)}</li>`).join('')}</ul>`
    const q = box.querySelector<HTMLElement>('.fq-q')!
    if (typeof step === 'string') {
      const g = factionById(step)
      q.innerHTML = `<div class="fq-r"><a class="fq-d" href="${g ? `/factions/${step}` : '/foundation'}" aria-hidden="true" tabindex="-1">${door(step)}</a><div><p class="fq-k">${(g ? T.last : T.none)[L]}</p><h2 tabindex="-1">${esc((g ? g.name : T.scp)[L])}</h2><p class="fq-p">${esc((g ? g.want : T.scpP)[L])}</p><a class="fq-go" href="${g ? `/factions/${step}` : '/foundation'}">${T.go[L]}</a>${nav}</div></div>`
      ring[step]()
    } else q.innerHTML = `<h2 tabindex="-1">${step.q[L]}</h2><div class="fq-a">${step.a.map(([w], i) => `<button type="button" data-a="${i}">${w[L]}</button>`).join('')}</div>${nav}`
    let k = 0
    box.querySelectorAll<HTMLElement>('.fq-w li').forEach((li) => {
      const on = lit.includes(li.dataset.id!)
      // one switch after another, down the corridor
      li.style.transitionDelay = !on && was.has(li.dataset.id!) && !reducedMotion() ? `${k * 70}ms` : ''
      if (!on && was.has(li.dataset.id!)) hush({ f: 1500 - k * 90, q: 3, dur: 0.05, vol: 0.12, at: k++ * 0.07 })
      li.classList.toggle('is-out', !on)
    })
    if (focus) {
      q.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true })
      box.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior })
    }
  }
  box.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('button, a')
    if (!b || go) return
    if (b.dataset.a) st.way!.push(+b.dataset.a)
    else if (b.dataset.back !== undefined) typeof at(st.way!) === 'string' ? st.way = [] : st.way!.pop()
    else if (b.dataset.out !== undefined) {
      st.way = null
      box.innerHTML = ''
      return close()
    } else {
      const ev = e as MouseEvent
      if (ev.ctrlKey || ev.metaKey || ev.shiftKey || reducedMotion()) return
      e.preventDefault()
      go = true
      hush({ f: 420, to: 160, q: 1, dur: 0.4, vol: 0.12 })
      swing(box.querySelector<HTMLElement>('.fq-d')!, () => { if (!gone) goPage(b.getAttribute('href')!) })
      return
    }
    note({ f: 330, to: 250, type: 'triangle', dur: 0.12, vol: 0.06 })
    paint(true)
  })
  if (st.way) paint(false)
  return () => { st.way = []; paint(true) }
}
