// A5. A corridor with ten doors (/factions) and the ten worlds behind them (/factions/<id>).
import { goPage } from '../../address'
import './factions.css'
import './factions-a.css'
import './factions-b.css'
import { gsap } from 'gsap'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc, newTab } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { FACTIONS, factionById, GOI_PAGE, type Faction } from '../../data/factions'
import { door } from './doors'
import { ownersArt, seizedArt } from './hall'
import { ask, askLabel, type Asked } from './ask'
import type { End, L, World } from './kit'
import { cog, mcd, sar, won, awc } from './halls-a'
import { cha, cir, fac, goc, ser } from './halls-b'
import { sides } from '../../ui/sides'

const WORLDS: Record<string, World> = { mcd, won, cog, sar, awc, cha, goc, ser, cir, fac }
const T = {
  en: {
    h: 'Ten doors', lead: 'The Foundation is not alone. Other people also find impossible things. Some sell them, some pray to them, some blow them up.',
    how: 'Each of these is called a Group of Interest. Open a door and see who lives behind it.', seen: 'You have opened {n} of 10.',
    back: 'Back to the corridor', left: 'Door on the left', right: 'Door on the right', hear: 'Hear them too', owners: 'One object, ten owners', seized: 'Seized papers', ownersP: 'Everybody wants the umbrella.', seizedP: 'What we took from their pockets.',
    src: 'The groups are from the', goi: 'Groups of Interest page', hub: 'page of the group', and: 'and the', src2: ' of the SCP Wiki, written by many authors', hubBy: ' (this one by {b})', lic: 'CC BY-SA 3.0', made: 'The doors, the rooms, the drawings and the games are SCPVerse creations.',
  },
  'pt-BR': {
    h: 'Dez portas', lead: 'A Fundação não está sozinha. Outras pessoas também acham coisas impossíveis. Umas vendem, outras rezam para elas, outras explodem tudo.',
    how: 'Cada uma dessas turmas é chamada de grupo de interesse. Abra uma porta e veja quem mora atrás.', seen: 'Você já abriu {n} de 10.',
    back: 'Voltar ao corredor', left: 'Porta da esquerda', right: 'Porta da direita', hear: 'Escute esta turma também em', owners: 'Um objeto, dez donos', seized: 'Documentos apreendidos', ownersP: 'Todo mundo quer o guarda-chuva.', seizedP: 'O que tiramos dos bolsos deles.',
    src: 'Os grupos são da', goi: 'página de Grupos de Interesse', hub: 'página do grupo', and: 'e da', src2: ' da SCP Wiki, escritas por muitos autores', hubBy: ' (esta de {b})', lic: 'CC BY-SA 3.0', made: 'As portas, as salas, os desenhos e os jogos são criação do SCPVerse.',
  },
}
const out = (url: string, s: string) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${s}${newTab()}</a>`

/** What each door sounds like. */
const RING: Record<string, () => void> = {
  scp: () => { note({ f: 66, to: 40, type: 'square', dur: 0.35, vol: 0.06 }); hush({ f: 500, to: 140, q: 1, dur: 0.7, vol: 0.14, at: 0.12 }); note({ f: 880, type: 'sine', dur: 0.5, vol: 0.05, at: 0.7 }) },
  mcd: () => [523, 659, 784].forEach((f, i) => note({ f, type: 'sine', dur: 1.1, vol: 0.06, at: i * 0.09 })),
  won: () => [440, 660, 550, 880].forEach((f, i) => note({ f, to: f * 1.12, type: 'triangle', dur: 0.14, vol: 0.09, at: i * 0.09 })),
  cog: () => { [98, 147, 196].forEach((f) => note({ f, type: 'sawtooth', dur: 1.3, vol: 0.022, attack: 0.1 })); for (let i = 0; i < 5; i++) note({ f: 900, type: 'square', dur: 0.03, vol: 0.02, at: i * 0.11 }) },
  sar: () => { hush({ f: 260, to: 90, q: 3, dur: 0.6, vol: 0.2 }); note({ f: 74, to: 52, type: 'sine', dur: 0.7, vol: 0.14 }) },
  awc: () => { hush({ f: 2600, q: 1, dur: 0.35, vol: 0.07 }); note({ f: 120, to: 60, type: 'sine', dur: 0.3, vol: 0.14, at: 0.35 }) },
  cha: () => { hush({ f: 320, q: 0.6, dur: 0.35, vol: 0.25 }); note({ f: 92, to: 44, type: 'square', dur: 0.3, vol: 0.06 }) },
  goc: () => { [880, 880].forEach((f, i) => note({ f, type: 'square', dur: 0.08, vol: 0.025, at: i * 0.15 })); hush({ f: 900, to: 300, q: 1, dur: 0.6, vol: 0.09, at: 0.3 }) },
  ser: () => { hush({ f: 600, to: 200, q: 2, dur: 0.7, vol: 0.1 }); note({ f: 180, to: 150, type: 'triangle', dur: 0.25, vol: 0.08 }) },
  cir: () => [392, 523, 494, 523, 659].forEach((f, i) => note({ f, type: 'square', dur: 0.13, vol: 0.025, at: i * 0.11 })),
  fac: () => { for (let i = 0; i < 9; i++) hush({ f: 1300 - i * 60, q: 2, dur: 0.05, vol: 0.09, at: i * 0.06 }); note({ f: 220, type: 'sawtooth', dur: 0.5, vol: 0.03, at: 0.5 }) },
}

/** Opens the leaf the way that door opens. */
function swing(at: HTMLElement, done: () => void) {
  const q = (s: string) => at.querySelectorAll(s)
  const tl = gsap.timeline({ onComplete: done, defaults: { duration: 0.55, ease: 'power2.inOut' } })
  const way = at.querySelector('.dr')!.className.match(/dr-(\w+)/)![1]
  const leaf = q('.dr-l')
  const [a, b] = [q('.dr-l1'), q('.dr-l2')]
  if (way === 'pair') tl.to(a, { rotationY: -108 }, 0).to(b, { rotationY: 108 }, 0)
  else if (way === 'part') tl.to(a, { scaleX: 0.25, skewY: -4, ease: 'power3.out' }, 0).to(b, { scaleX: 0.25, skewY: 4, ease: 'power3.out' }, 0)
  else if (way === 'bite') tl.to(a, { yPercent: -34, scaleY: 0.5, ease: 'back.in(1.6)' }, 0).to(b, { yPercent: 26, scaleY: 0.4, ease: 'back.in(1.6)' }, 0)
  else if (way === 'slide') tl.to(leaf, { xPercent: 82 })
  else if (way === 'roll') tl.to(leaf, { yPercent: -74, ease: 'steps(9)' })
  else if (way === 'fall') tl.to(leaf, { rotation: 4, duration: 0.16 }).to(leaf, { rotationX: 88, transformOrigin: '50% 99%', ease: 'power3.in', duration: 0.42 })
  else if (way === 'kick') tl.to(leaf, { rotationY: -124, duration: 0.24, ease: 'power4.out' }).fromTo(at, { x: -5 }, { x: 0, duration: 0.4, ease: 'elastic.out(1, 0.2)' }, 0)
  else if (way === 'spring') tl.to(q('.dr-t'), { rotationY: 720, duration: 0.5 }).to(leaf, { rotationY: -116, ease: 'back.out(1.6)' }, 0.25)
  else tl.to(leaf, { rotationY: way === 'turn' ? 84 : -108, transformOrigin: way === 'turn' ? '50% 50%' : '0% 50%' })
  return tl
}

function hub(main: HTMLElement, l: L, end: End, st: Asked) {
  const t = T[l]
  const calm = reducedMotion()
  const open = new Set(getNote<string[]>('fac.open', []))
  main.innerHTML = `<div class="fac fh">
    <header class="fh-h">${sides(l, 'factions')}<h1>${t.h}</h1><div><p class="fh-lead">${t.lead}</p><p>${t.how}${open.size ? ` <span>${t.seen.replace('{n}', String(open.size))}</span>` : ''}</p><button type="button" class="fh-ask">${askLabel(l)}</button></div></header>
    <section class="fq"></section>
    <ul class="fh-w">${FACTIONS.map((g) => `<li><a class="fd${open.has(g.id) ? ' is-seen' : ''}" href="/factions/${g.id}" data-id="${g.id}"><span class="fd-s"><b>${esc(g.name[l])}</b><span>${esc(g.sign[l])}</span></span>${door(g.id)}</a></li>`).join('')}</ul>
    <div class="fh-t">${([['owners', t.ownersP, ownersArt], ['seized', t.seizedP, seizedArt]] as const).map(([k, p, art]) => `<a class="fh-o" href="/${k}"><span class="fd-s"><b>${t[k]}</b><span>${p}</span></span>${art}</a>`).join('')}</div>
    <p class="fx-c">${t.src} ${out(GOI_PAGE, t.goi)}${t.src2.replace('escritas', 'escrita')}. <span class="nw">${t.lic}</span>. ${t.made}</p></div>`
  let go = false
  let gone = false
  const wall = main.querySelector<HTMLElement>('.fh-w')!
  const fh = main.querySelector<HTMLElement>('.fh')!
  const begin = ask(main.querySelector<HTMLElement>('.fq')!, l, st, RING, swing, () => { fh.classList.remove('is-ask'); main.querySelector<HTMLElement>('.fh-ask')!.focus() }, end)
  fh.classList.toggle('is-ask', !!st.way)
  main.querySelector('.fh-ask')!.addEventListener('click', () => { fh.classList.add('is-ask'); begin() })
  wall.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('.fd')
    if (!a) return
    const ev = e as MouseEvent
    if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return
    RING[a.dataset.id!]()
    if (calm) return
    e.preventDefault()
    if (go) return
    go = true
    a.classList.add('is-go')
    const box = a.querySelector<HTMLElement>('.dr')!
    const r = box.getBoundingClientRect()
    main.querySelector<HTMLElement>('.fh')!.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height * 0.6 - main.getBoundingClientRect().top}px`
    swing(a, () => gsap.to(main.querySelector('.fh'), { scale: 3.4, opacity: 0, duration: 0.42, ease: 'power2.in', onComplete: () => { if (!gone) goPage(a.getAttribute('href')!) } }))
  })
  if (!calm) gsap.from(wall.querySelectorAll('.fd'), { opacity: 0, y: 24, duration: 0.5, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' })
  end(() => {
    // killing the tweens runs their onComplete: whoever has left must not be sent through the door
    gone = true
    gsap.killTweensOf(main.querySelectorAll('*'))
  })
}

function world(main: HTMLElement, l: L, g: Faction, end: End) {
  const t = T[l]
  const at = FACTIONS.indexOf(g)
  const near = [FACTIONS[(at + 9) % 10], FACTIONS[(at + 1) % 10]]
  const seen = getNote<string[]>('fac.open', [])
  if (!seen.includes(g.id)) setNote('fac.open', [...seen, g.id])
  main.innerHTML = `<div class="fac fw"><a class="fw-b" href="/factions"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3"/></svg>${t.back}</a>
    <div class="fw-r"></div>
    <nav class="fw-n" aria-label="${t.h}"><div class="fw-near">${near.map((x, i) => `<a class="fd fd-${i ? 'r' : 'l'}" href="/factions/${x.id}">${door(x.id)}<span class="fd-s"><i>${i ? t.right : t.left}</i><b>${esc(x.name[l])}</b></span></a>`).join('')}</div>
    <div class="fw-m">${g.more.length ? `<p>${t.hear} ${g.more.map((m) => `<a href="/${m}">${t[m]}</a>`).join(', ')}.</p>` : ''}<a class="fw-all" href="/factions">${t.back}</a></div></nav>
    <p class="fx-c">${t.src} ${out(GOI_PAGE, t.goi)} ${t.and} ${out(`https://scp-wiki.wikidot.com/${g.hub}`, t.hub)}${g.hubBy ? t.hubBy.replace('{b}', esc(g.hubBy)) : ''}${t.src2}. <span class="nw">${t.lic}</span>. ${t.made}</p></div>`
  WORLDS[g.id](main.querySelector('.fw-r')!, g, l, end)
  if (!reducedMotion()) gsap.fromTo(main.querySelector('.fw-r'), { opacity: 0, scale: 0.965, transformOrigin: '50% 220px' }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out', clearProps: 'transform,opacity' })
  end(() => gsap.killTweensOf(main.querySelectorAll('*')))
}

export const factionsView = (id = ''): View => {
  const st: Asked = { way: null }
  const g = factionById(id)
  return room(g ? `fx fx-${g.id}` : 'fx fx-hub', g ? g.name : tr(T.en.h, T['pt-BR'].h), (main, L, end) => (g ? world(main, L, g, end) : hub(main, L, end, st)))
}
