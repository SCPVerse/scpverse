// A4. The locker room of the Mobile Task Forces (/mtf, /mtf/<id>): twenty lockers, and what is inside each one.
import { goPage } from '../../address'
import './mtf.css'
import { gsap } from 'gsap'
import type { View } from '../../router'
import { room, tr } from '../../ui/room'
import { esc, newTab } from '../../ui/scp-page'
import { reducedMotion } from '../../ui/calm'
import { cap } from '../../ui/captions'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { voice, type Line } from '../../audio/samples'
import { hrefOf } from '../../data/files'
import { FORCES, forceById, MTF_PAGE, WHERE, type Force } from '../../data/mtf'
import { emblem, item, jacket } from './art'
import { sides } from '../../ui/sides'

const T = {
  en: {
    h: 'Mobile Task Forces', lead: 'Something strange got out. Somebody has to go and get it.',
    what: 'A Mobile Task Force is a team that knows how to do one kind of job. One only goes into tunnels. Another only deals with songs. One of them is made of seabirds. Each has its own nickname and its own patch.',
    how: 'Open a locker.', seen: '{n} of 20 opened', none: 'All closed',
    play: 'Now you send them', playT: 'The telephone rings, somebody describes a problem, and you choose the team.', playGo: 'Answer the phone',
    call: 'Call them when', look: 'In the field', ours: 'This picture is ours.', from: 'As in', list: 'As in the wiki’s own list of teams.', radio: 'Listen to the radio', shelf: 'On the shelf', files: 'Files with this team in them', read: 'Open',
    all: 'All the lockers', prev: 'Locker on the left', next: 'Locker on the right', by: 'by', posted: 'published by',
    src: 'The teams, their names and what they do are from the', page: 'task force page of the SCP Wiki', src2: ', written by many authors.', made: 'Patches, lockers, objects and radio lines are SCPVerse creations.', click: '[radio click]',
  },
  'pt-BR': {
    h: 'Forças-tarefa móveis', lead: 'Uma coisa estranha escapou. Alguém tem que ir buscar.',
    what: 'Uma força-tarefa móvel é uma equipe que sabe fazer um tipo de trabalho. Tem uma que só entra em túnel. Tem outra que só cuida de música. Uma delas é formada por aves marinhas. Cada uma tem apelido e emblema próprios.',
    how: 'Abra um armário.', seen: '{n} de 20 abertos', none: 'Todos fechados',
    play: 'Agora é você quem manda a equipe', playT: 'O telefone toca, alguém descreve um problema e você escolhe quem vai.', playGo: 'Atender o telefone',
    call: 'Chame quando', look: 'Em campo', ours: 'Esta cena é imaginação nossa.', from: 'Como em', list: 'Como está na lista de equipes da wiki.', radio: 'Escutar o rádio', shelf: 'Na prateleira', files: 'Fichas em que esta equipe aparece', read: 'Abrir',
    all: 'Todos os armários', prev: 'Armário da esquerda', next: 'Armário da direita', by: 'de', posted: 'publicada por',
    src: 'As equipes, os nomes e o que cada uma faz são da', page: 'página de forças-tarefa da SCP Wiki', src2: ', escrita por muitos autores.', made: 'Emblemas, armários, objetos e falas de rádio são criação do SCPVerse.', click: '[clique de rádio]',
  },
}
type L = keyof typeof T
const css = (f: Force) => {
  const dark = lum(f.ink[2]) < 0.2
  return `--a:${f.ink[0]};--b:${f.ink[1]};--i:${f.ink[2]};--pg:${dark ? f.ink[2] : f.ink[1]}`
}
const lum = (h: string) => {
  const v = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16) / 255).map((x) => (x <= 0.04 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4))
  return v[0] * 0.2126 + v[1] * 0.7152 + v[2] * 0.0722
}
const VENTS = '<span class="lk-v" aria-hidden="true"><i></i><i></i><i></i></span>'
const clank = (pan = 0) => {
  hush({ f: 900, to: 2600, q: 0.8, dur: 0.12, vol: 0.12, pan })
  note({ f: 178, to: 120, type: 'square', dur: 0.09, vol: 0.05, pan })
  note({ f: 1240, type: 'triangle', dur: 0.35, vol: 0.02, at: 0.02, pan })
  hush({ f: 500, to: 240, q: 2, dur: 0.5, vol: 0.05, at: 0.08, pan })
}
/** The channel opens. What is said on it is a recorded voice, never a noise that imitates one. */
const squelch = () => {
  hush({ f: 1800, q: 0.7, dur: 0.16, vol: 0.09 })
  note({ f: 1050, type: 'square', dur: 0.05, vol: 0.03, at: 0.16 })
}
const roger = (at = 0) => hush({ f: 1800, q: 0.7, dur: 0.1, vol: 0.08, at })
/** This team was closed: the channel opens and nobody is on it. */
const NOBODY = 'o7'
const credits = (l: L) => {
  const t = T[l]
  return `<p class="mt-cr">${t.src} <a href="${MTF_PAGE}" target="_blank" rel="noopener noreferrer">${t.page}${newTab()}</a>${t.src2} <span class="nw">CC BY-SA 3.0</span>. ${t.made}</p>`
}

function hub(main: HTMLElement, l: L, end: (f: () => void) => void) {
  const t = T[l]
  const calm = reducedMotion()
  const open = new Set(getNote<string[]>('mtf.open', []))
  main.innerHTML = `<div class="mtf mt-hub">
    <header class="mt-h">${sides(l, 'mtf')}<div><h1>${t.h}</h1><p class="mt-lead">${t.lead}</p></div><div class="mt-w"><p>${t.what}</p><p class="mt-how"><b>${t.how}</b> <span>${open.size ? t.seen.replace('{n}', String(open.size)) : t.none}</span></p></div></header>
    <ul class="mt-wall">${FORCES.map((f, i) => `<li style="${css(f)}"><a class="lk${open.has(f.id) ? ' is-open' : ''}" href="/mtf/${f.id}" data-i="${i}"><span class="lk-in" aria-hidden="true">${jacket(f.id, f.ink)}</span><span class="lk-d">${VENTS}<span class="lk-m">${emblem(f.id)}</span><span class="lk-n"><b lang="en">${esc(f.nick)}</b><span>${f.code}</span></span><i class="lk-h" aria-hidden="true"></i></span><span class="lk-t">${esc(WHERE[f.id][l])}</span></a></li>`).join('')}</ul>
    <a class="mt-play" href="/dispatch"><span><b>${t.play}</b><span>${t.playT}</span></span><i>${t.playGo}</i></a>
    ${credits(l)}</div>`
  const wall = main.querySelector<HTMLElement>('.mt-wall')!
  let go = false
  wall.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('.lk')
    if (!a) return
    clank((a.getBoundingClientRect().left / innerWidth) * 1.6 - 0.7)
    const ev = e as MouseEvent
    if (calm || ev.ctrlKey || ev.metaKey || ev.shiftKey) return
    e.preventDefault()
    if (go) return
    go = true
    a.classList.add('is-go')
    gsap.to(a.querySelector('.lk-d'), { rotationY: -112, duration: 0.55, ease: 'power2.in', onComplete: () => { goPage(a.getAttribute('href')!) } })
  })
  let last: Element | null = null
  wall.addEventListener('pointerover', (e) => {
    const a = (e.target as HTMLElement).closest('.lk')
    if (!a || a === last || e.pointerType !== 'mouse') return
    last = a
    hush({ f: 1500, to: 2100, q: 3, dur: 0.07, vol: 0.022, pan: (a.getBoundingClientRect().left / innerWidth) * 1.6 - 0.7 })
  })
  if (!calm) gsap.from(wall.querySelectorAll('.lk'), { y: 26, opacity: 0, duration: 0.5, ease: 'power2.out', stagger: { each: 0.025, from: 'start' }, clearProps: 'transform,opacity' })
  // the cards of the wall can be walked with the arrows, like the wall itself
  wall.addEventListener('keydown', (e) => {
    const k = (e as KeyboardEvent).key
    const all = [...wall.querySelectorAll<HTMLElement>('.lk')]
    const at = all.indexOf(document.activeElement as HTMLElement)
    if (at < 0) return
    const cols = getComputedStyle(wall).gridTemplateColumns.split(' ').length
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[k]
    if (!d) return
    e.preventDefault()
    all[at + d]?.focus()
  })
  end(() => gsap.killTweensOf(wall.querySelectorAll('*')))
}

function locker(main: HTMLElement, l: L, f: Force, end: (f: () => void) => void) {
  const t = T[l]
  const calm = reducedMotion()
  const at = FORCES.indexOf(f)
  const prev = FORCES[(at + FORCES.length - 1) % FORCES.length]
  const next = FORCES[(at + 1) % FORCES.length]
  const open = getNote<string[]>('mtf.open', [])
  if (!open.includes(f.id)) setNote('mtf.open', [...open, f.id])
  const from = f.lookFrom === 'list' ? t.list : f.lookFrom ? `${t.from} <a href="${hrefOf(f.lookFrom)}">SCP-${f.lookFrom}</a>.` : t.ours
  const way = (x: Force, cls: string, label: string) => `<a class="${cls}" href="/mtf/${x.id}" style="${css(x)}"><span class="wy-m">${emblem(x.id)}</span><span><i>${label}</i><b lang="en">${esc(x.nick)}</b></span></a>`
  main.innerHTML = `<div class="mtf mt-one" style="${css(f)}">
    <div class="on-l"><div class="big"><div class="bg-in">
        <div class="bg-shelf" role="group" aria-label="${t.shelf}">${f.items.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="false" aria-label="${esc(x.name[l])}">${item(x.art)}</button>`).join('')}</div>
        <div class="bg-rail">${jacket(f.id, f.ink)}</div>
        <p class="bg-say" role="status"></p>
      </div><div class="bg-door" aria-hidden="true">${VENTS}<span class="bd-m">${emblem(f.id)}</span></div></div></div>
    <div class="on-r">
      <p class="on-c">${f.code}</p><h1 lang="en">${esc(f.nick)}</h1><p class="on-g">${esc(f.gloss[l])}</p>
      <dl class="on-d"><div><dt>${t.call}</dt><dd>${esc(f.does[l])}</dd></div><div><dt>${t.look}</dt><dd>${esc(f.look[l])} <small>${from}</small></dd></div></dl>
      <div class="on-a"><button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 9h8v12H8zM9 9V2M10.5 12h3M10.5 15h3" fill="none" stroke="currentColor" stroke-width="2"/></svg>${t.radio}</button><p role="status"></p></div>
    </div>
    <section class="on-f"><h2>${t.files}</h2><ul>${f.files.map((x) => `<li><a href="${hrefOf(x.id)}"><b>${x.id}</b><span class="ft-t" lang="en">${esc(x.title)}</span><span class="ft-w">${esc(x.what[l])}</span></a><p>${x.posted ? t.posted : t.by} ${esc(x.by)}. <a href="https://scp-wiki.wikidot.com/scp-${x.id}" target="_blank" rel="noopener noreferrer">SCP Wiki${newTab()}</a></p></li>`).join('')}</ul></section>
    <nav class="on-n" aria-label="${t.all}">${way(prev, 'wy-p', t.prev)}<a class="wy-all" href="/mtf">${t.all}</a>${way(next, 'wy-n', t.next)}</nav>
    <div class="on-e">${credits(l)}</div></div>`
  const say = main.querySelector<HTMLElement>('.bg-say')!
  const btns = [...main.querySelectorAll<HTMLButtonElement>('.bg-shelf button')]
  btns.forEach((b, i) => b.addEventListener('click', () => {
    const x = f.items[i]
    btns.forEach((o) => o.setAttribute('aria-pressed', String(o === b)))
    say.innerHTML = `<b>${esc(x.name[l])}</b> ${esc(x.use[l])}`
    note({ f: 300 + i * 90, to: 220, type: 'triangle', dur: 0.12, vol: 0.09 })
    hush({ f: 1400, dur: 0.06, vol: 0.05 })
    if (calm) return
    gsap.fromTo(b.firstElementChild, { y: -26, rotation: i ? 10 : -10 }, { y: 0, rotation: 0, duration: 0.7, ease: 'bounce.out' })
    gsap.fromTo(say, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 })
  }))
  const air = main.querySelector<HTMLElement>('.on-a p')!
  let type = 0
  let late = 0
  let call = 0
  let talk: Line | null = null
  const cut = () => {
    call++
    clearInterval(type)
    clearTimeout(late)
    talk?.stop()
    talk = null
  }
  main.querySelector('.on-a button')!.addEventListener('click', () => {
    cut()
    const me = call
    squelch()
    cap(tr(T.en.click, T['pt-BR'].click))
    const line = f.radio[l]
    const [a, z] = f.id === NOBODY ? ['', ''] : ['“', '”']
    let begun = false
    /** The words come out at the pace of the voice; with no recording, at a pace the eyes can follow. */
    const write = (ms: number) => {
      if (begun) return
      begun = true
      if (calm) return void (air.textContent = `${a}${line}${z}`)
      let n = 0
      type = window.setInterval(() => {
        n++
        air.textContent = `${a}${line.slice(0, n)}${n < line.length ? '' : z}`
        if (n >= line.length) clearInterval(type)
      }, ms)
    }
    air.textContent = ''
    if (f.id === NOBODY) {
      hush({ f: 2200, q: 0.5, dur: 1.9, vol: 0.03, at: 0.2, attack: 0.1 })
      roger(2.1)
      return write(32)
    }
    if (calm) write(0)
    late = window.setTimeout(() => write(32), 500)
    void voice(`mtf.${f.id}`, { through: 'radio' }).then((v) => {
      if (me !== call) return v.stop()
      clearTimeout(late)
      write(v.on ? Math.max(18, (v.seconds * 920) / line.length) : 32)
      if (!v.on) return roger(0.9)
      talk = v
      void v.done.then(() => me === call && roger(0.05))
    })
  })
  const door = main.querySelector<HTMLElement>('.bg-door')!
  if (calm) gsap.set(door, { rotationY: -118 })
  else {
    gsap.timeline()
      .fromTo(door, { rotationY: -18 }, { rotationY: -118, duration: 1.1, ease: 'power3.out' })
      .fromTo(main.querySelector('.jk'), { rotation: -7, transformOrigin: '50% 0%' }, { rotation: 0, duration: 1.8, ease: 'elastic.out(1, 0.35)' }, 0.1)
      .from(main.querySelectorAll('.on-r > *'), { opacity: 0, x: 24, duration: 0.5, stagger: 0.07, ease: 'power2.out', clearProps: 'transform,opacity' }, 0.15)
  }
  const key = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.altKey || e.metaKey || (e.target as HTMLElement).closest('input, textarea, select, [role="dialog"]')) return
    if (e.key === 'ArrowRight') goPage(`/mtf/${next.id}`)
    else if (e.key === 'ArrowLeft') goPage(`/mtf/${prev.id}`)
  }
  document.addEventListener('keydown', key)
  end(() => {
    cut()
    document.removeEventListener('keydown', key)
    gsap.killTweensOf(main.querySelectorAll('*'))
  })
}

export const mtfView = (id = ''): View => {
  const f = forceById(id)
  return room(`mt${f ? ' mt-in' : ''}`, f ? tr(`${f.nick}, ${f.code}`, `${f.nick}, ${f.code}`) : tr(T.en.h, T['pt-BR'].h), (main, L, end) => (f ? locker(main, L, f, end) : hub(main, L, end)))
}
