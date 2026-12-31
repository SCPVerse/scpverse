// The cell of SCP-173 needs cleaning (/cleaning, a room of O Sítio since 28/12/2026; before, it was a step of the first day). The way
// to do it is written in the file, and how many people go in is up to whoever is here. While they read, nobody looks at it.
// What the file says: SCP-173. The job and the people who do it are ours.
import './cleaning.css'
import { gsap } from 'gsap'
import { loop, sfx, type Layer } from '../../audio/samples'
import { hush, note, scrape } from '../../audio/sound'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { classIcon } from '../../ui/acs-bar'
import { reducedMotion } from '../../ui/calm'
import { setHere } from '../../ui/here'
import { icons } from '../../ui/icons'
import { logoSvg } from '../../ui/insignia'
import { standing, type Face } from '../../ui/intern'
import { emblem, plate } from '../../ui/place-signs'
import { room, tr as x } from '../../ui/room'
import { statue } from '../../ui/things'

const T = {
  title: x('Cell cleaning', 'Limpeza da cela'),
  crept: x('It was not that close when you started reading.', 'Ela não estava tão perto quando você começou a ler.'),
  job: x('SCP-173’s cell needs cleaning. How many people go in?', 'A cela do SCP-173 precisa de limpeza. Quantas pessoas entram?'),
  jobP: x('The answer is in the file.', 'A resposta está na ficha.'),
  n: [x('One', 'Uma'), x('Two', 'Duas'), x('Three', 'Três')],
  file: { org: x('SCP Foundation', 'Fundação SCP'), c: x('Class: Euclid', 'Classe: Euclid'), k: x('How to keep it', 'Como guardar'), kp: x('Locked cell. Never fewer than three people inside. Two never take their eyes off it.', 'Cela trancada. Nunca menos de três pessoas lá dentro. Duas não tiram os olhos dela.'), w: x('What it is', 'O que é'), wp: x('A statue made of concrete and rebar. It is alive. It moves when nobody is looking.', 'Uma estátua de concreto e vergalhão. Está viva. Ela anda quando ninguém olha.') },
  cls: x('Euclid means nobody fully understands it yet. To know how dangerous it is, read the rest.', 'Euclid quer dizer que ninguém entende direito ainda. Para saber do perigo, leia o resto.'),
  one: x('Whoever went in blinked.', 'Quem entrou piscou.'), oneP: x('For a moment nobody was looking, and it walked. They got out in time. The floor is still dirty.', 'Por um instante ninguém olhou, e ela andou. Deu tempo de sair. O chão continua sujo.'),
  two: x('Two went in, and both stood watching.', 'Entraram duas, e as duas ficaram olhando.'), twoP: x('Nobody was left to clean. They have been there for a while.', 'Não sobrou ninguém para limpar. Elas estão lá faz um tempo.'),
  ok: x('Three went in. Three came out.', 'Três entraram. Três saíram.'), okP: x('Two watched it and one cleaned. It was all in the file.', 'Duas olharam para ela e uma limpou. Estava tudo na ficha.'),
  again: x('Read the file again', 'Ler a ficha de novo'), near: x('See SCP-173 up close', 'Ver o SCP-173 de perto'), site: x('Back to the Site', 'Voltar ao Sítio'),
  here: x('Read the file and choose how many people go in to clean.', 'Leia a ficha e escolha quantas pessoas entram para limpar.'),
  by: x('SCP-173 (by Moto42) comes from the SCP Wiki, CC BY-SA 3.0. So do the emblem, by Dr_Grom and anqxyr, and the class icon, by Woedenaz. The job and the drawings are ours.', 'O SCP-173 (de Moto42) vem da SCP Wiki, CC BY-SA 3.0. O emblema, de Dr_Grom e anqxyr, e o ícone da classe, de Woedenaz, também. A tarefa e os desenhos são nossos.'),
}
const word = (tx: number, y: number, s: string, size: number, fill: string, more = '') => `<text x="${tx}" y="${y}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="${size}" fill="${fill}" ${more}>${s}</text>`
const SUIT = '#ee7a2d'
/** On a tall screen only the part of the room that matters is asked for. */
const TALL = '258 36 700 564'
type Out = 0 | 1 | 2 | 3

const paper = (L: Lang) => `<div class="cln-pp"><p class="cln-org">${logoSvg()}${T.file.org[L]}</p><b>SCP-173</b><button type="button" class="cln-cl" data-do="cls" aria-expanded="false">${classIcon('euclid')}<span>${T.file.c[L]}</span></button><p class="cln-clp" hidden>${T.cls[L]}</p><p><b>${T.file.k[L]}</b> ${T.file.kp[L]}</p><p><b>${T.file.w[L]}</b> ${T.file.wp[L]}</p></div>`

export const cleaningView = (): View => room('cln', T.title, (main, L, end) => {
  setHere(T.here)
  let out: Out = 0
  let busy = false
  /** C1: how many times the statue has moved while the file was being read. It stops at three, still far from the door. */
  let crept = 0
  let on: 'file' | 'scene' | null = null
  let looked = Date.now()
  let ticks = 0
  let alive = true
  let tl: gsap.core.Timeline | null = null
  const air: Layer | null = loop('lampada', 0.1)
  main.innerHTML = '<div class="cln-s"><svg class="cln-art" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax meet" aria-hidden="true"></svg></div><div class="cln-talk"></div>'
  const $ = <E extends Element = HTMLElement>(q: string) => main.querySelector(q) as E
  const crop = () => {
    const b = $('.cln-s').getBoundingClientRect()
    if (b.height) $('.cln-art').setAttribute('viewBox', b.width / b.height < 1.5 ? TALL : '0 0 1200 600')
  }
  const size = new ResizeObserver(crop)
  size.observe($('.cln-s'))
  const stX = () => 842 - crept * 30
  const scene = () => {
    const inside = out === 2
    const clean = out === 3
    const folk = (i: number, px: number, py: number, h: number, face: Face, look = 0) => standing(px, py, h, { suit: SUIT, face, look }, `cln-w cln-w${i}`)
    return `<path d="M-1500-2000h4200v2600h-4200z" fill="#5b6a68"/><path d="M-1500 520h4200v80h-4200z" fill="#414d4c"/>
    <path d="M500 96h420v424H500z" fill="#d9ceb6"/><path d="M500 480h420v40H500z" fill="#a89b80"/><path d="M640 96h110l120 384H540z" fill="#fff3c4" opacity=".55"/><path d="M660 96h70l-10 18h-50z" fill="#f0b53a"/>
    <g class="cln-dirt" ${clean ? 'opacity="0"' : ''} fill="#6b5138"><ellipse cx="640" cy="500" rx="54" ry="10"/><ellipse cx="800" cy="506" rx="40" ry="8"/><ellipse cx="722" cy="512" rx="26" ry="6"/></g>
    ${clean ? '<path d="M620 486l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM812 478l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff"/>' : ''}
    <g class="cln-st" transform="translate(${out === 1 ? 578 : stX()} 504) scale(1.18)">${statue}</g>
    ${inside ? folk(1, 610 - crept * 22, 512, 190, 'worry', 52) + folk(2, 690 - crept * 26, 512, 190, 'worry', 52) : ''}
    <path class="cln-dark" d="M500 96h420v424H500z" fill="#0b0f12" opacity="0"/>
    <path d="M484 80h452v18H484zM484 80h18v440h-18zM918 80h18v440h-18z" fill="#24333c"/>${plate('euclid', 526, 60, 21, '#24333c')}${word(622, 72, 'SCP-173', 32, '#fff3da')}${emblem(1060, 236, 190, '#24333c', 0.5)}
    <path d="M476 300h34v220h-34z" fill="#b3271a"/><circle cx="484" cy="410" r="5" fill="#ffd27a"/>
    ${folk(3, 440, 566, 200, out === 1 ? 'oh' : clean ? 'glad' : 'calm')}${!inside ? folk(2, 385, 572, 200, clean ? 'glad' : 'calm') + folk(1, 330, 578, 200, out === 1 ? 'worry' : clean ? 'glad' : 'calm') : ''}`
  }
  const btn = (act: string, label: string) => `<button type="button" class="cln-b" data-do="${act}">${label}</button>`
  const draw = (moved: boolean) => {
    if (!alive) return
    $('.cln-art').innerHTML = scene()
    const [h, p] = out === 3 ? [T.ok, T.okP] : out === 1 ? [T.one, T.oneP] : out ? [T.two, T.twoP] : [T.job, crept > 1 ? T.crept : T.jobP]
    const acts = out === 3 ? `<a class="cln-b" href="/scp/173">${T.near[L]}${icons.arrow}</a><a class="cln-b is-l" href="/rooms">${T.site[L]}</a>` : out ? btn('again', T.again[L]) : T.n.map((n, i) => btn(`send${i + 1}`, n[L])).join('')
    $('.cln-talk').innerHTML = `<div class="cln-say" role="status"><h1 tabindex="-1">${h[L].replace(/SCP-\d+/, '<span class="cln-nb">$&</span>')}</h1><p>${p[L]}</p></div>${out ? '' : paper(L)}<div class="cln-acts">${acts}</div>${out === 3 ? `<p class="cln-by">${T.by[L]}</p>` : ''}`
    if (moved) $('.cln-say h1').focus({ preventScroll: true })
    crop()
  }
  const steps = (n: number, gap = 0.3) => { for (let i = 0; i < n; i++) sfx('passo-concreto', { vol: 0.22, at: i * gap, rate: 0.96 + (i % 3) * 0.04 }) }
  /** The lamp goes down slowly: nothing here jumps out at anybody. */
  const send = (n: Out) => {
    if (busy) return
    const land = () => { busy = false; out = n; draw(true); if (n === 3) [0, 4, 7].forEach((k, i) => note({ f: 392 * 2 ** (k / 12), dur: 0.4, vol: 0.07, at: i * 0.1, type: 'triangle' })); else hush({ f: 170, to: 110, q: 2, dur: 0.5, vol: 0.12 }) }
    sfx('porta-pesada', { vol: 0.3 })
    steps(n * 2 + 1)
    if (reducedMotion()) return land()
    busy = true
    main.querySelectorAll<HTMLButtonElement>('.cln-acts button').forEach((b) => (b.disabled = true))
    tl = gsap.timeline()
    // the nearest one goes first
    ;[3, 2, 1].slice(0, n).forEach((w, i) => tl!.to($(`.cln-w${w}`), { x: n === 3 ? [112 - crept * 8, 236 - crept * 8, 380 - crept * 26][i] : 150 + i * 92 - crept * 14, y: -40, duration: 0.9, ease: 'power1.inOut' }, i * 0.22))
    if (n === 1) tl.to($('.cln-dark'), { opacity: 0.94, duration: 0.7, ease: 'sine.inOut' }, '+=0.7').to($('.cln-w3'), { opacity: 0.05, duration: 0.7, ease: 'sine.inOut' }, '<').add(() => scrape(0.35), '+=0.1').to({}, { duration: 1 })
    else if (n === 3) tl.to(main.querySelectorAll('.cln-w3 .in-look, .cln-w2 .in-look'), { attr: { transform: 'translate(52 0)' }, duration: 0.2 }).add(() => [0, 0.46, 0.92, 1.38].forEach((t) => sfx('vassoura', { vol: 0.3, at: t }))).to($('.cln-w1'), { x: 458 - crept * 26, duration: 0.46, ease: 'sine.inOut', yoyo: true, repeat: 3 }, '<').to($('.cln-dirt'), { opacity: 0, duration: 1.5, ease: 'none' }, '<')
    else tl.to({}, { duration: 1.1 })
    tl.add(land)
  }
  const click = (e: Event) => {
    const el = e.target as HTMLElement
    const d = el.closest<HTMLElement>('[data-do]')?.dataset.do
    if (el.closest('.cln-s')) looked = Date.now()
    if (!d || busy) return
    if (d.startsWith('send')) return send(Number(d.at(-1)) as Out)
    sfx('papel', { vol: 0.35 })
    if (d === 'again') { out = 0; crept = 0; looked = Date.now(); return draw(true) }
    const p = $('.cln-clp')
    p.hidden = !p.hidden
    $('.cln-cl').setAttribute('aria-expanded', String(!p.hidden))
  }
  /** C1: while the eyes are on the file, nobody is looking at it. It goes a step closer, and stops short. A touch on the
   *  room, or the mouse over it, counts as looking. */
  const creep = () => {
    if (!alive || out || busy || crept > 2) return
    ticks++
    if (on === 'scene' || Date.now() - looked < 4000 || (on !== 'file' && ticks % 2)) return
    crept++
    $('.cln-st').setAttribute('transform', `translate(${stX()} 504) scale(1.18)`)
    if (crept !== 2) return
    const p = $('.cln-say p')
    p.style.minHeight = `${p.offsetHeight}px`
    p.textContent = T.crept[L]
  }
  const over = (e: Event) => {
    const el = e.target as Element
    if (e.type === 'pointerover' && (e as PointerEvent).pointerType !== 'mouse') { if (el.closest('.cln-s')) looked = Date.now(); return }
    on = el.closest('.cln-pp') ? 'file' : el.closest('.cln-s') && e.type === 'pointerover' ? 'scene' : null
  }
  draw(false)
  main.addEventListener('click', click)
  main.addEventListener('pointerover', over)
  main.addEventListener('focusin', over)
  const watch = window.setInterval(creep, 2100)
  end(() => {
    alive = false
    window.clearInterval(watch)
    tl?.kill()
    air?.stop(0.7)
    size.disconnect()
    main.removeEventListener('click', click)
    main.removeEventListener('pointerover', over)
    main.removeEventListener('focusin', over)
  })
})
