// The first day at work (/first; P2, chosen by the owner on 27/12/2026). The intern hands over a badge, shows three things in
// boxes, and the first job comes: SCP-173's cell has to be cleaned, and the way to do it is written in the file. At the end,
// three doors, each one a reading trail, and the globe. Everything can be skipped, and it stops where the visitor stopped.
// What the files say: SCP-504, 999, 426 and 173. The intern, the job and his lines are ours.
import '../styles/firstday.css'
import { gsap } from 'gsap'
import { goPage } from '../address'
import { loop, sfx, type Layer } from '../audio/samples'
import { hush, note, playUi, scrape } from '../audio/sound'
import { cardNow } from '../data/person'
import { TRAILS } from '../data/trails'
import { applyI18n, getLang, onLang, type Lang } from '../i18n'
import type { View } from '../router'
import { getMine, getNote, setNote } from '../store'
import { reducedMotion } from '../ui/calm'
import { cardSvg } from '../ui/card'
import { classIcon } from '../ui/acs-bar'
import { icons } from '../ui/icons'
import { logoSvg } from '../ui/insignia'
import { internFace, internHead, standing, type Face } from '../ui/intern'
import { emblem, plate, type Plate } from '../ui/place-signs'
import { tr as x } from '../ui/room'
import type { Text } from '../ui/scp-page'
import { bindTopbar, topbar } from '../ui/topbar'

const T = {
  title: x('First day', 'Primeiro dia'),
  skip: x('Go straight to the globe', 'Ir direto ao globo'), back: x('Go back a little', 'Voltar um pouco'),
  desk: x('This is your badge.', 'Este é o seu crachá.'),
  deskP: x('It says Visitor. I can write your name, if you like. I started last week and mine still says Intern.', 'Está escrito Visitante. Posso escrever o seu nome, se quiser. Eu entrei semana passada e no meu ainda está escrito Estagiário.'),
  crept: x('It was not that close when you started reading.', 'Ela não estava tão perto quando você começou a ler.'),
  name: x('Name on the badge', 'Nome no crachá'),
  take: x('Take the badge', 'Pegar o crachá'), badge: x('Your badge: visitor', 'O seu crachá: visitante'),
  sign: x('DAYS WITHOUT AN INCIDENT', 'DIAS SEM INCIDENTE'),
  box: x('Here we keep strange things in boxes.', 'Aqui guardamos coisas estranhas em caixas.'),
  boxP: x('Each one has a number and a file. The file says what it is and how to keep it. You can come closer.', 'Cada uma tem um número e uma ficha. A ficha diz o que ela é e como guardar. Pode chegar perto.'),
  on: x('Next room', 'Próxima sala'),
  job: x('SCP-173’s cell needs cleaning. How many people go in?', 'A cela do SCP-173 precisa de limpeza. Quantas pessoas entram?'),
  jobP: x('Today you decide. Read the file first. My first time, I didn’t.', 'Hoje quem decide é você. Leia a ficha antes. Na minha primeira vez, eu não li.'),
  n: [x('One', 'Uma'), x('Two', 'Duas'), x('Three', 'Três')],
  file: { org: x('SCP Foundation', 'Fundação SCP'), c: x('Class: Euclid', 'Classe: Euclid'), k: x('How to keep it', 'Como guardar'), kp: x('Locked cell. Never fewer than three people inside. Two never take their eyes off it.', 'Cela trancada. Nunca menos de três pessoas lá dentro. Duas não tiram os olhos dela.'), w: x('What it is', 'O que é'), wp: x('A statue made of concrete and rebar. It is alive. It moves when nobody is looking.', 'Uma estátua de concreto e vergalhão. Está viva. Ela anda quando ninguém olha.') },
  cls: x('Euclid means we don’t fully understand it yet. To know how dangerous it is, read the rest.', 'Euclid quer dizer que ainda não entendemos direito. Para saber do perigo, leia o resto.'),
  one: x('He blinked.', 'Ele piscou.'), oneP: x('For a moment nobody was looking, and it walked. He got out in time. The floor is still dirty.', 'Por um instante ninguém olhou, e ela andou. Ele saiu a tempo. O chão continua sujo.'),
  two: x('Two went in, and both stood watching.', 'Entraram dois, e os dois ficaram olhando.'), twoP: x('Nobody was left to clean. They have been there for a while.', 'Não sobrou ninguém para limpar. Eles estão lá faz um tempo.'),
  ok: x('Three went in. Three came out.', 'Três entraram. Três saíram.'), okP: x('Two watched it and one cleaned. It was all in the file. We have more than nine thousand of them.', 'Dois olharam para ela e um limpou. Estava tudo na ficha. Temos mais de nove mil delas.'),
  again: x('Read the file again', 'Ler a ficha de novo'), more: x('Which one should I read next?', 'Qual eu leio agora?'),
  doors: x('That depends. What do you want to feel?', 'Depende. O que você quer sentir?'), doorsP: x('Behind each door there are five files, in a good order to start.', 'Atrás de cada porta tem cinco fichas, numa ordem que ajuda.'),
  end: x('They changed your badge.', 'Trocaram o seu crachá.'),
  endP: x('Now it says level 1. The name is still Visitor, and mine is still Intern. The first signal of your trail, “{t}”, comes in on the globe, up on the roof.', 'Agora diz nível 1. O nome continua Visitante, e o meu continua Estagiário. O primeiro sinal da sua trilha, “{t}”, chega pelo globo, lá no telhado.'),
  endN: x('Now it says level 1, {n}. Mine still says Intern. The first signal of your trail, “{t}”, comes in on the globe, up on the roof.', 'Agora diz nível 1, {n}. O meu continua Estagiário. O primeiro sinal da sua trilha, “{t}”, chega pelo globo, lá no telhado.'),
  up: x('Go up to the globe', 'Subir para o globo'), map: x('See the trail on the map', 'Ver a trilha no mapa'), what: x('What the Foundation is', 'O que é a Fundação'),
  by: x('SCP-173 (by Moto42), SCP-426 (by Flah), SCP-504 (by BlastYoBoots) and SCP-999 (by ProfSnider) come from the SCP Wiki, CC BY-SA 3.0. So do the emblem, by Dr_Grom and anqxyr, and the class icons, by Woedenaz. The intern, the job and the other drawings are ours.', 'SCP-173 (de Moto42), SCP-426 (de Flah), SCP-504 (de BlastYoBoots) e SCP-999 (de ProfSnider) vêm da SCP Wiki, CC BY-SA 3.0. De lá também são o emblema, de Dr_Grom e anqxyr, e os ícones das classes, de Woedenaz. O Estagiário, a tarefa e os outros desenhos são nossos.'),
}
type Thing = '504' | '999' | '426'
const THINGS: Record<Thing, { cls: Plate; name: Text; say: Text; then?: Text }> = {
  '504': { cls: 'safe', name: x('A tomato', 'Um tomate'), say: x('This tomato hates bad jokes. Please don’t tell it one.', 'Este tomate odeia piada ruim. Por favor, não conte nenhuma.') },
  '999': { cls: 'safe', name: x('An orange blob', 'Uma gosma laranja'), say: x('This one makes everybody happy. But never give it soda.', 'Este aqui deixa todo mundo feliz. Mas nunca dê refrigerante para ele.') },
  '426': { cls: 'euclid', name: x('A toaster', 'Uma torradeira'), say: x('And I am a toaster.', 'E eu sou uma torradeira.'), then: x('Sorry. That always happens.', 'Desculpe. Isso sempre acontece.') },
}
const DOORS: { id: string; sign: Text; go: Text; c: string; art: string }[] = [
  { id: 'laugh', sign: x('To laugh', 'Para rir'), go: x('I want to laugh', 'Quero rir'), c: '#f0b53a', art: '<path d="M-34-2q34 44 68 0z"/><circle cx="-22" cy="-24" r="7"/><circle cx="22" cy="-24" r="7"/>' },
  { id: 'classics', sign: x('To be scared', 'Para se assustar'), go: x('I want to be scared', 'Quero me assustar'), c: '#b3311d', art: '<path d="M-42 0q42-38 84 0-42 38-84 0z" fill="#fff3da"/><circle r="14"/>' },
  { id: 'cry', sign: x('To cry a little', 'Para chorar'), go: x('I want to cry a little', 'Quero chorar um pouco'), c: '#2f7285', art: '<path d="M0-40q28 36 28 54a28 28 0 0 1-56 0q0-18 28-54z" fill="#fff3da"/>' },
]
const K = 'stroke="#17110d" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"'
const word = (tx: number, y: number, s: string, size: number, fill: string, more = '') => `<text x="${tx}" y="${y}" text-anchor="middle" font-family="Archivo, sans-serif" font-weight="800" font-size="${size}" fill="${fill}" ${more}>${s}</text>`
const crate = (cx: number, y: number, w: number, h: number, c = '#c98d4e') => `<path d="M${cx} ${y}h${w}v${h}h${-w}z" fill="${c}"/><path d="M${cx} ${y}h${w}v9h${-w}zM${cx} ${y + h - 9}h${w}v9h${-w}zM${cx} ${y}h9v${h}h-9zM${cx + w - 9} ${y}h9v${h}h-9z" fill="#0002"/>`
const OBJ: Record<Thing, string> = {
  '504': `<g ${K}><circle cy="-40" r="42" fill="#d8361f"/><path d="M0-78q-8-14 6-24M0-78q-26-12-36 6 20 4 36-6 22 16 38 4-16-16-38-4z" fill="#4d8a3a"/></g><path d="M-22-56q4-14 18-18" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".7"/>`,
  '999': `<g ${K}><path d="M-74 0q-12-66 38-84 38-14 74 4 46 26 36 80z" fill="#f58a1f"/><path d="M-70-24q-26-16-26-36M72-24q26-16 24-38" fill="none" stroke-width="20"/><path d="M-70-24q-26-16-26-36M72-24q26-16 24-38" fill="none" stroke="#f58a1f" stroke-width="10"/></g><circle cx="-18" cy="-48" r="7" fill="#17110d"/><circle cx="20" cy="-48" r="7" fill="#17110d"/><path d="M-10-30q12 14 24 0" fill="none" stroke="#17110d" stroke-width="5" stroke-linecap="round"/>`,
  '426': `<g ${K}><g class="fd-toast"><path d="M-30-74q-8-34 30-34t30 34v30h-60z" fill="#e9b469"/></g><path d="M-62 0v-52q0-26 28-26h68q28 0 28 26V0z" fill="#c22f1d"/><path d="M62-50h16v18H62" fill="#fff3da"/><path d="M-50 0v8M50 0v8" stroke-width="10"/></g><path d="M-46-20h70" stroke="#fff3da" stroke-width="5" stroke-linecap="round"/>`,
}
const statue = '<g transform="translate(-58 -150)"><path d="M30 146 26 62q0-14 14-16l4-30 16-10 18 4 6 32q14 4 12 20l-6 84H64l-3-20-3 20z" fill="#a0947a" stroke="#17110d" stroke-width="5" stroke-linejoin="round"/><path d="M78 10l6 32q14 4 12 20l-6 84H76l4-84z" fill="#857a62"/><circle cx="53" cy="24" r="5" fill="#17110d"/><circle cx="69" cy="24" r="5" fill="#17110d"/></g>'
const SUIT = '#ee7a2d'

type Step = 'desk' | 'boxes' | 'job' | 'doors' | 'end'
const STEPS: Step[] = ['desk', 'boxes', 'job', 'doors', 'end']
type Out = 0 | 1 | 2 | 3
/** C5: what each room sounds like when nobody says anything. Recordings the site already had. */
const AIR: Record<Step, [string, number] | null> = { desk: ['escritorio', 0.12], boxes: ['ventilacao', 0.1], job: ['lampada', 0.1], doors: null, end: ['vento', 0.14] }
const esc = (s: string) => s.replace(/[&<>"']/g, (k) => `&#${k.charCodeAt(0)};`)
const tidy = (s: string) => s.replace(/\s+/g, ' ').trimStart().slice(0, 18)

export function firstDayView(): View {
  const root = document.createElement('div')
  root.className = 'fd'
  const told = getNote('first.step', 0)
  // whoever finished it comes back to the gatehouse; the others, to where they stopped
  const kept = (history.state as { fd?: number } | null)?.fd
  let at = typeof kept === 'number' && STEPS[kept] ? kept : told > 0 && told < 4 ? Math.min(3, told) : 0
  let out: Out = 0
  let met = new Set<Thing>()
  let near: Thing | null = null
  let busy = false
  /** C1: how many times the statue has moved while the file was being read. It stops at three, still far from the door. */
  let crept = 0
  let on: 'file' | 'scene' | null = null
  let looked = 0
  let ticks = 0
  let watch = 0
  let air: Layer | null = null
  let airOf: Step | null = null
  let alive = false
  let timers: number[] = []
  let tl: gsap.core.Timeline | null = null
  let offTop = () => {}
  const $ = <E extends Element = HTMLElement>(q: string) => root.querySelector(q) as E
  /** On a tall screen only the part of the room that matters is asked for. */
  const TALL: Record<Step, string> = { desk: '236 130 590 470', boxes: '296 220 612 380', job: '276 36 670 564', doors: '316 130 568 470', end: '304 130 520 470' }
  const crop = () => {
    const b = $('.fd-s')?.getBoundingClientRect()
    if (b?.height) $('.fd-art').setAttribute('viewBox', b.width / b.height < 1.5 ? TALL[STEPS[at]] : '0 0 1200 600')
  }
  const size = new ResizeObserver(crop)
  const later = (ms: number, fn: () => void) => void timers.push(window.setTimeout(fn, ms))
  const called = () => cardNow(getLang()).name ?? getNote('first.name', '').trim()
  const calmNow = () => { timers.forEach(clearTimeout); timers = []; tl?.kill(); tl = null; busy = false }
  const trail = () => TRAILS.find((t) => t.id === getNote<{ id?: string }>('trail.now', {}).id) ?? TRAILS.find((t) => t.id === 'classics')!

  const pass = (L: Lang) => cardSvg({ ...cardNow(L), name: null, call: called() || undefined, level: 0, rank: x('Visitor', 'Visitante')[L], sector: null, sectorName: null }, L, 'x="608" y="330" width="164" height="247" aria-hidden="true"')
  const small = (L: Lang) => cardSvg({ ...cardNow(L), name: null, call: called() || undefined, level: 0, rank: x('Visitor', 'Visitante')[L] }, L)
  const stX = () => 842 - crept * 30
  const scene: Record<Step, (L: Lang) => string> = {
    desk: (L) => `<path d="M-1500-2000h4200v2600h-4200z" fill="#1f4f60"/><path d="M-1500 0h4200v64h-4200z" fill="#173b48"/>
      <path d="M70 130h230v190H70z" fill="#e98f76"/><circle cx="232" cy="182" r="26" fill="#ffe0a8"/><path d="M70 262l72-60 48 40 44-34 66 56v56H70z" fill="#b8674e"/><path d="M70 130h230v190H70z" fill="none" stroke="#173b48" stroke-width="10"/><path d="M185 130v190" stroke="#173b48" stroke-width="7"/>
      ${emblem(762, 172, 196, '#8fb4bd', 0.5)}<path d="M880 140h250v156H880z" fill="#fff3da"/>${word(1005, 178, T.sign[L], L === 'en' ? 16 : 19, '#24140f')}<g data-poke="zero">${word(1005, 274, '0', 88, '#b3271a')}<path d="M880 140h250v156H880z" fill="none" pointer-events="all"/></g>
      ${standing(500, 640, 480, { give: true }, 'fd-he')}
      <path d="M-1500 506h4200v94h-4200z" fill="#8a5a3a"/><path d="M-1500 506h4200v14h-4200z" fill="#a87048"/>
      <g class="fd-card" data-do="take" style="cursor:pointer">${pass(L)}</g>`,
    boxes: (L) => `<path d="M-1500-2000h4200v2600h-4200z" fill="#3f5f63"/><path d="M-1500 470h4200v130h-4200z" fill="#2b4347"/><path d="M-1500 150h4200v14h-4200zM-1500 300h4200v14h-4200z" fill="#26393d"/>
      ${[[40, 78, 96, 72], [150, 58, 80, 92, '#b57b40'], [330, 86, 110, 64], [470, 66, 70, 84, '#b57b40'], [640, 90, 96, 60], [770, 60, 84, 90], [930, 84, 100, 66, '#b57b40'], [1070, 60, 90, 90], [60, 230, 84, 70, '#b57b40'], [250, 214, 100, 86], [930, 220, 90, 80]].map((c) => crate(...(c as [number, number, number, number, string?]))).join('')}
      <g class="fd-walk" data-poke="run">${crate(1056, 214, 92, 70)}${emblem(1102, 249, 44, '#5b3518')}<path d="M1080 284v16M1124 284v16" stroke="#17110d" stroke-width="7" stroke-linecap="round"/></g>
      ${standing(210, 600, 420, { face: near === '426' ? 'oh' : 'calm' }, 'fd-he')}
      ${(['504', '999', '426'] as Thing[]).map((k, i) => `<g class="fd-th${near === k ? ' is-near' : ''}" data-th="${k}" role="button" tabindex="0" aria-label="SCP-${k}. ${THINGS[k].name[L]}" transform="translate(${400 + i * 200} 0)"><path d="M-86 316h172v154H-86z" fill="#bfe0dd" opacity=".28"/><g transform="translate(0 466)"><g class="fd-ob">${OBJ[k]}</g></g><path d="M-86 316h172v154H-86z" fill="none" stroke="#dff1ee" stroke-width="6"/><path d="M-96 470h192v74H-96z" fill="#fff3da"/>${plate(THINGS[k].cls, -66, 507, 23)}${word(28, 517, `SCP-${k}`, 27, '#24140f')}</g>`).join('')}`,
    job: () => {
      const inside = out === 2
      const clean = out === 3
      const folk = (i: number, px: number, py: number, h: number, face: Face, look = 0) => standing(px, py, h, { suit: SUIT, face, look }, `fd-w fd-w${i}`)
      return `<path d="M-1500-2000h4200v2600h-4200z" fill="#5b6a68"/><path d="M-1500 520h4200v80h-4200z" fill="#414d4c"/>
      <path d="M500 96h420v424H500z" fill="#d9ceb6"/><path d="M500 480h420v40H500z" fill="#a89b80"/><path d="M640 96h110l120 384H540z" fill="#fff3c4" opacity=".55"/><path d="M660 96h70l-10 18h-50z" fill="#f0b53a"/>
      <g class="fd-dirt" ${clean ? 'opacity="0"' : ''} fill="#6b5138"><ellipse cx="640" cy="500" rx="54" ry="10"/><ellipse cx="800" cy="506" rx="40" ry="8"/><ellipse cx="722" cy="512" rx="26" ry="6"/></g>
      ${clean ? '<path d="M620 486l5 12 12 5-12 5-5 12-5-12-12-5 12-5zM812 478l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fff"/>' : ''}
      <g class="fd-st" transform="translate(${out === 1 ? 578 : stX()} 504) scale(1.18)">${statue}</g>
      ${inside ? folk(1, 610 - crept * 22, 512, 190, 'worry', 52) + folk(2, 690 - crept * 26, 512, 190, 'worry', 52) : ''}
      <path class="fd-dark" d="M500 96h420v424H500z" fill="#0b0f12" opacity="0"/>
      <path d="M484 80h452v18H484zM484 80h18v440h-18zM918 80h18v440h-18z" fill="#24333c"/>${plate('euclid', 526, 60, 21, '#24333c')}${word(622, 72, 'SCP-173', 32, '#fff3da')}${emblem(1060, 236, 190, '#24333c', 0.5)}
      <path d="M476 300h34v220h-34z" fill="#b3271a"/><circle cx="484" cy="410" r="5" fill="#ffd27a"/>
      ${folk(3, 440, 566, 200, out === 1 ? 'oh' : clean ? 'glad' : 'calm')}${!inside ? folk(2, 385, 572, 200, clean ? 'glad' : 'calm') + folk(1, 330, 578, 200, out === 1 ? 'worry' : clean ? 'glad' : 'calm') : ''}
      ${standing(170, 640, 420, { face: out === 1 ? 'worry' : out === 3 ? 'glad' : 'calm', look: crept > 1 && !out ? 60 : 0 }, 'fd-he')}`
    },
    doors: (L) => `<path d="M-1500-2000h4200v2600h-4200z" fill="#3a2a24"/><path d="M-1500 500h4200v100h-4200z" fill="#5a3b2b"/><path d="M-1500 112h4200v8h-4200z" fill="#2a1d18"/>
      ${standing(190, 640, 420, {}, 'fd-he')}${DOORS.map((d, i) => `<g class="fd-door" data-door="${d.id}" transform="translate(${336 + i * 184} 170)"><path d="M-10-12h180v344H-10z" fill="#1a110d"/><path class="fd-in" d="M0 0h160v332H0z" fill="#ffe2a0"/><g class="fd-leaf"><path d="M0 0h160v332H0z" fill="${d.c}"/><path d="M126 0h34v332h-34z" fill="#0002"/><g transform="translate(76 106)" fill="#17110d">${d.art}</g><circle cx="140" cy="182" r="8" fill="#fff3da"/><path d="M10 214h120v66H10z" fill="#fff3da"/>${d.sign[L].split(' ').reduce<string[]>((l, w) => (l.length && (l[l.length - 1] + w).length < 9 ? [...l.slice(0, -1), `${l[l.length - 1]} ${w}`] : [...l, w]), []).slice(0, 2).map((w, j, l) => word(70, (l.length > 1 ? 241 : 255) + j * 28, w, 21, '#24140f')).join('')}</g></g>`).join('')}`,
    end: (L) => `<path d="M-1500-2000h4200v2600h-4200z" fill="#e98f76"/><circle cx="1010" cy="210" r="56" fill="#ffe0a8"/><path d="M-1500 540V390l210-140 170 120 230-170 220 190 190-120 220 130 260 70 190-150 130 90 200-190 190 170 170-130 320 190 190-130 240 120 260-170 290 200 300-120v360h-4200z" fill="#b8674e"/><path d="M-1500 540h4200v60h-4200z" fill="#8b8076"/><path d="M-1500 532h4200v12h-4200z" fill="#fff7ea"/>
      <g transform="translate(985 400)"><path d="M-90 140h180l24 40h-228z" fill="#6f655c"/><circle r="142" fill="#ffe6c2"/><path d="M0-142a142 142 0 0 1 0 284q88-132 0-284z" fill="#e2bd94"/><path d="M-96-62q16-30 56-38 40-4 54 14-6 16-22 20 4 14-10 24-14 4-18 18 6 14 20 20-6 8-18 2-20-8-28-30-16-12-34-30zM-8-4q22-6 40 10 24 6 22 24-14 16-18 34-14 18-24 42-12-4-10-26-4-22-14-40-8-22 4-44z" fill="#a3271a"/><g class="fd-ping"><circle cx="-40" cy="-46" r="11" fill="#ffc81e" stroke="#17110d" stroke-width="4"/></g></g>
      ${standing(430, 640, 440, { face: 'glad' }, 'fd-he')}<g class="fd-new">${cardSvg({ ...cardNow(L), name: null, call: called() || undefined }, L, 'x="560" y="170" width="236" height="355" aria-hidden="true"')}</g>`,
  }

  const btn = (act: string, label: string, main = true) => `<button type="button" class="fd-b${main ? '' : ' is-l'}" data-do="${act}">${label}</button>`
  const paper = (L: Lang) => `<div class="fd-pp"><p class="fd-org">${logoSvg()}${T.file.org[L]}</p><b>SCP-173</b><button type="button" class="fd-cl" data-do="cls" aria-expanded="false">${classIcon('euclid')}<span>${T.file.c[L]}</span></button><p class="fd-clp" hidden>${T.cls[L]}</p><p><b>${T.file.k[L]}</b> ${T.file.kp[L]}</p><p><b>${T.file.w[L]}</b> ${T.file.wp[L]}</p></div>`
  /** What he is saying: the line, the rest, and what there is to do about it. */
  const talk = (L: Lang): { h: string; p: string; face: Face; acts: string; more?: string } => {
    const s = STEPS[at]
    if (s === 'desk') return { h: T.desk[L], p: T.deskP[L], face: 'calm', acts: `${cardNow(L).name ? '' : `<label class="fd-nm"><span>${T.name[L]}</span><input type="text" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="${x('Visitor', 'Visitante')[L]}" value="${esc(called())}"></label>`}${btn('take', T.take[L])}` }
    if (s === 'boxes') {
      const o = near && THINGS[near]
      return { h: o ? o.say[L] : T.box[L], p: o ? '' : T.boxP[L], face: near === '426' ? 'oh' : 'calm', acts: btn('on', T.on[L], met.size > 0) }
    }
    if (s === 'job') {
      if (out === 3) return { h: T.ok[L], p: T.okP[L], face: 'glad', acts: btn('on', T.more[L]) }
      if (out) return { h: (out === 1 ? T.one : T.two)[L], p: (out === 1 ? T.oneP : T.twoP)[L], face: 'worry', acts: btn('again', T.again[L]) }
      return { h: T.job[L], p: (crept > 1 ? T.crept : T.jobP)[L], face: 'calm', acts: T.n.map((n, i) => btn(`send${i + 1}`, n[L])).join(''), more: paper(L) }
    }
    if (s === 'doors') return { h: T.doors[L], p: T.doorsP[L], face: 'calm', acts: DOORS.map((d) => btn(`door-${d.id}`, d.go[L])).join('') }
    return { h: T.end[L], p: (called() ? T.endN : T.endP)[L].replace('{t}', trail().name[L]).replace('{n}', () => esc(called())), face: 'glad', acts: btn('up', `${T.up[L]}${icons.arrow}`), more: `<p class="fd-ln"><a href="/trails/${trail().id}">${T.map[L]}</a><a href="/foundation">${T.what[L]}</a></p><p class="fd-by">${T.by[L]}</p>` }
  }
  const say = (moved: boolean) => {
    const L = getLang()
    const s = talk(L)
    const held = root.contains(document.activeElement) && document.activeElement?.closest('.fd-th')
    $('.fd-talk').innerHTML = `${internFace(s.face)}<div class="fd-say" role="status"><h1 tabindex="-1">${s.h.replace(/SCP-\d+/, '<span class="fd-nb">$&</span>')}</h1>${s.p ? `<p>${s.p}</p>` : ''}</div>${s.more && STEPS[at] === 'job' ? s.more : ''}<div class="fd-acts">${s.acts}${at > 0 && at < 3 && !(at === 2 && out) ? `<button type="button" class="fd-bk" data-do="back" aria-label="${T.back[L]}" title="${T.back[L]}">${icons.back}</button>` : ''}</div>${s.more && STEPS[at] === 'end' ? `<div class="fd-end">${s.more}</div>` : ''}`
    root.dataset.step = STEPS[at]
    if (moved && !held) $(STEPS[at] === 'boxes' ? '.fd-th' : '.fd-say h1').focus({ preventScroll: true })
    if (near === '426' && STEPS[at] === 'boxes') later(reducedMotion() ? 0 : 1700, () => $('.fd-say').insertAdjacentHTML('beforeend', `<p>${THINGS['426'].then![getLang()]}</p>`))
  }
  const draw = (moved: boolean) => {
    if (!alive) return
    $('.fd-art').innerHTML = scene[STEPS[at]](getLang())
    if (airOf !== STEPS[at]) {
      airOf = STEPS[at]
      air?.stop(0.8)
      const a = AIR[airOf]
      air = a && loop(a[0], a[1])
    }
    $('.fd-me').toggleAttribute('hidden', at === 0 || at === 4)
    $('.fd-skip').toggleAttribute('hidden', at === 4)
    say(moved)
    crop()
    if (STEPS[at] === 'end' && moved) {
      if (!reducedMotion()) gsap.fromTo($('.fd-new'), { opacity: 0, scale: 1.5, transformOrigin: '678px 350px' }, { opacity: 1, scale: 1, duration: 0.34, ease: 'power3.in' })
      sfx('carimbo', { vol: 0.5, at: 0.26 })
    }
  }
  /** Each room is a step in the browser's own way back. */
  const go = (n: number, walked = false) => {
    if (!walked && n !== at) history.pushState({ fd: n }, '')
    calmNow()
    at = n
    out = 0
    crept = 0
    on = null
    looked = Date.now()
    near = null
    if (told < 4 || n === 4) setNote('first.step', Math.max(getNote('first.step', 0), n))
    const show = () => { draw(true); window.scrollTo(0, 0) }
    if (reducedMotion()) return show()
    busy = true
    // one room slides away, the next one comes in
    tl = gsap.timeline().to($('.fd-art'), { xPercent: -6, opacity: 0, duration: 0.2, ease: 'power2.in' }).add(() => { busy = false; show() }).fromTo($('.fd-art'), { xPercent: 6, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.4, ease: 'power2.out', clearProps: 'transform,opacity' })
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
    root.querySelectorAll<HTMLButtonElement>('.fd-acts button').forEach((b) => (b.disabled = true))
    tl = gsap.timeline()
    // the nearest one goes first
    ;[3, 2, 1].slice(0, n).forEach((w, i) => tl!.to($(`.fd-w${w}`), { x: n === 3 ? [112 - crept * 8, 236 - crept * 8, 380 - crept * 26][i] : 150 + i * 92 - crept * 14, y: -40, duration: 0.9, ease: 'power1.inOut' }, i * 0.22))
    if (n === 1) tl.to($('.fd-dark'), { opacity: 0.94, duration: 0.7, ease: 'sine.inOut' }, '+=0.7').to($('.fd-w3'), { opacity: 0.05, duration: 0.7, ease: 'sine.inOut' }, '<').add(() => scrape(0.35), '+=0.1').to({}, { duration: 1 })
    else if (n === 3) tl.to(root.querySelectorAll('.fd-w3 .in-look, .fd-w2 .in-look'), { attr: { transform: 'translate(52 0)' }, duration: 0.2 }).add(() => [0, 0.46, 0.92, 1.38].forEach((t) => sfx('vassoura', { vol: 0.3, at: t }))).to($('.fd-w1'), { x: 458 - crept * 26, duration: 0.46, ease: 'sine.inOut', yoyo: true, repeat: 3 }, '<').to($('.fd-dirt'), { opacity: 0, duration: 1.5, ease: 'none' }, '<')
    else tl.to({}, { duration: 1.1 })
    tl.add(land)
  }
  const act = (d: string) => {
    if (busy) return
    if (d === 'take') { sfx('trinco', { vol: 0.35 }); return at === 0 ? go(1) : undefined }
    if (d === 'on') { steps(3, 0.26); return go(at + 1) }
    if (d === 'back') { playUi('back'); return go(at - 1) }
    if (d === 'again') { sfx('papel', { vol: 0.35 }); out = 0; crept = 0; looked = Date.now(); return draw(true) }
    if (d.startsWith('send')) return send(Number(d.at(-1)) as Out)
    if (d === 'cls') {
      const b = $('.fd-cl')
      const p = $('.fd-clp')
      p.hidden = !p.hidden
      b.setAttribute('aria-expanded', String(!p.hidden))
      return void sfx('papel', { vol: 0.35 })
    }
    if (d.startsWith('door-')) {
      const id = d.slice(5)
      const stops = TRAILS.find((t) => t.id === id)!.steps.map((s) => s.id)
      setNote('trail.now', { id, to: stops[0], stops, wait: 1 })
      sfx('porta-madeira', { vol: 0.4 })
      if (reducedMotion()) return go(4)
      busy = true
      tl = gsap.timeline().to($(`[data-door="${id}"] .fd-leaf`), { scaleX: 0.16, transformOrigin: '0 0', duration: 0.6, ease: 'power2.inOut' }).add(() => go(4), '+=0.15')
      return
    }
    if (d === 'up') { playUi('open'); goPage('/') }
  }
  const touch = (k: Thing) => {
    if (busy) return
    timers.forEach(clearTimeout)
    near = k
    met.add(k)
    root.querySelectorAll('.fd-th').forEach((g) => g.classList.toggle('is-near', (g as HTMLElement).dataset.th === k))
    if (k === '426') sfx('torradeira', { vol: 0.35 })
    else if (k === '999') [523, 659, 784].forEach((f, i) => note({ f, to: f * 1.12, dur: 0.16, vol: 0.05, at: i * 0.09, type: 'sine' }))
    else note({ f: 196, to: 150, dur: 0.3, vol: 0.08, type: 'triangle' })
    say(false)
  }
  const click = (e: Event) => {
    const el = e.target as HTMLElement
    const th = el.closest<HTMLElement>('[data-th]')?.dataset.th as Thing | undefined
    if (th) return touch(th)
    const door = el.closest<HTMLElement>('[data-door]')?.dataset.door
    if (door) return act(`door-${door}`)
    const d = el.closest<HTMLElement>('[data-do]')?.dataset.do
    if (d) return act(d)
    if (el.closest('.fd-s')) looked = Date.now()
    poke(el)
  }
  /** Things that answer to a touch and matter to nobody. The statue is not one of them. */
  const poke = (el: Element) => {
    if (el.closest('.fd-he')) {
      const h = $('.fd-he > g > g:last-child')
      const was = h.innerHTML
      if (h.classList.contains('is-oh')) return
      h.classList.add('is-oh')
      h.innerHTML = internHead('oh').replace(/^<g[^>]*>/, '').replace(/<\/g>$/, '')
      return later(1100, () => { if (h.isConnected) { h.innerHTML = was; h.classList.remove('is-oh') } })
    }
    const k = el.closest<HTMLElement>('[data-poke]')
    if (k?.dataset.poke === 'zero') {
      const n = k.querySelector('text')!
      n.textContent = '1'
      later(1300, () => { n.textContent = '0' })
    } else if (k?.dataset.poke === 'run') k.getAnimations().forEach((a) => { a.playbackRate = 7; later(1600, () => { a.playbackRate = 1 }) })
  }
  /** C1: while the eyes are on the file, nobody is looking at it. It goes a step closer, and stops short. A touch on the
   *  room, or the mouse over it, counts as looking. */
  const creep = () => {
    if (!alive || STEPS[at] !== 'job' || out || busy || crept > 2) return
    ticks++
    if (on === 'scene' || Date.now() - looked < 4000 || (on !== 'file' && ticks % 2)) return
    crept++
    $('.fd-st').setAttribute('transform', `translate(${stX()} 504) scale(1.18)`)
    if (crept !== 2) return
    root.querySelectorAll('.fd-he .in-look, .fd-talk .in-look').forEach((g) => g.setAttribute('transform', 'translate(60 0)'))
    const p = $('.fd-say p')
    p.style.minHeight = `${p.offsetHeight}px`
    p.textContent = T.crept[getLang()]
  }
  const over = (e: Event) => {
    const el = e.target as Element
    if (e.type === 'pointerover' && (e as PointerEvent).pointerType !== 'mouse') { if (el.closest('.fd-s')) looked = Date.now(); return }
    on = el.closest('.fd-pp') ? 'file' : el.closest('.fd-s') && e.type === 'pointerover' ? 'scene' : null
  }
  const typed = (e: Event) => {
    const f = e.target as HTMLInputElement
    if (!f.matches('.fd-nm input')) return
    setNote('first.name', tidy(f.value).trim())
    $('.fd-card').innerHTML = pass(getLang())
    $('.fd-me').innerHTML = small(getLang())
  }
  const key = (e: KeyboardEvent) => {
    const th = (e.target as HTMLElement).closest<HTMLElement>('[data-th]')?.dataset.th as Thing | undefined
    if (th && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); touch(th) }
    if (e.key === 'Enter' && (e.target as HTMLElement).matches('.fd-nm input')) { e.preventDefault(); act('take') }
  }
  const frame = () => {
    const L = getLang()
    offTop()
    root.innerHTML = `${topbar('none')}<main id="main" tabindex="-1"><div class="fd-s"><svg class="fd-art" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax meet"></svg><span class="fd-me" role="img" aria-label="${T.badge[L]}" hidden>${small(L)}</span><a class="fd-skip" href="/">${T.skip[L]}</a></div><div class="fd-talk"></div></main>`
    applyI18n(root)
    offTop = bindTopbar(root)
    size.disconnect()
    size.observe($('.fd-s'))
  }
  const walk = (e: PopStateEvent) => {
    const n = (e.state as { fd?: number } | null)?.fd
    if (typeof n === 'number' && STEPS[n] && n !== at) go(n, true)
  }
  let offLang = () => {}
  return {
    el: root,
    title: () => `${T.title[getLang()]} · SCPVerse`,
    mount() {
      alive = true
      // whoever already knows the site keeps the globe as it was
      if (!getNote<{ wait?: number } | null>('trail.now', null) && getNote('first.step', 0) < 4 && !Object.keys(getMine().seen).length) setNote('trail.now', { wait: 1 })
      history.replaceState({ fd: at }, '')
      window.addEventListener('popstate', walk)
      frame()
      draw(false)
      root.addEventListener('click', click)
      root.addEventListener('keydown', key)
      root.addEventListener('pointerover', over)
      root.addEventListener('focusin', over)
      root.addEventListener('input', typed)
      watch = window.setInterval(creep, 2100)
      offLang = onLang(() => { calmNow(); frame(); draw(false) })
    },
    unmount() {
      alive = false
      window.clearInterval(watch)
      air?.stop(0.7)
      window.removeEventListener('popstate', walk)
      calmNow()
      size.disconnect()
      offLang()
      offTop()
    },
  }
}
