// A10: reading trails. /trails is a printed hiking map with one route per trail; /trails/<id> walks one of them.
// Every count here comes from data/trails.ts. A trail without a spot on the map gets a computed one, below the others.
import '../styles/trails.css'
import { minsOf, TRAILS, trailMins, type Trail } from '../data/trails'
import { TALES, taleMins, type Tale } from '../data/tales'
import { CARE, caresOf, CLASSES, hookOf, hrefOf, loadFiles, nameOf, titleOf, word, type Files, wikiOf } from '../data/files'
import { scps } from '../data/scps'
import { getNote, setNote } from '../store'
import { sfx } from '../audio/samples'
import { hush, note, playUi } from '../audio/sound'
import type { Lang } from '../i18n'
import type { View } from '../router'
import { reducedMotion } from '../ui/calm'
import { cover } from '../ui/cover'
import { icons } from '../ui/icons'
import { put, room, tr } from '../ui/room'
import { esc } from '../ui/scp-page'
import { drawLand, through, type Hill, type Land } from '../ui/trails-land'

const T = {
  en: {
    h: 'Reading trails', lead: 'Each route is a few files in a set order. Pick one by how you want to feel at the end.', you: 'You are here',
    n: 'About {m} minutes', prog: '{n} of {k} read', done: 'Walked', go: 'Walk the trail “{t}”',
    how: 'How to walk', how1: 'Start at the first waymark. Each file prepares you for the next one, so the order matters.', how2: 'Read the file on our page or on the wiki, come back and mark it as read. Your place on the trail is kept in this browser.', how3: 'The reasons and the order are ours, and we wrote them after reading the articles. Times assume 200 words a minute; test logs on other pages are left out.',
    back: 'Back to the map', sum: 'There are {k} files here, about {m} minutes in all.', start: 'Start of the trail', step: 'Stop {n}',
    mins: '{m} min', drawn: 'Only drawings', care: 'Before you read: {x}.', calm: 'Nothing here needs a warning.', cls: 'Class {c}.', noCls: 'No class given.',
    own: 'Read it on our page', wiki: 'Read it on the wiki', pt: '', tab: ' (opens in a new tab)', mark: 'Mark as read', marked: 'I read it',
    left: ['You are at the viewpoint.', '1 file to go before the viewpoint.', '{n} files to go before the viewpoint.'], fog: 'The view is behind the fog. It clears a little with every file you read.',
    next: 'Another trail: {t}', again: 'Walk it again', by: 'Articles by {a}. Text on this page by SCPVerse, under CC BY-SA 3.0.', stamp: 'Trail walked',
    load: 'Unfolding the map…', err: 'The list of files did not load. Check your connection and open this page again.', none: 'There is no trail with this name. These are the ones we have.',
    hut: 'Long stories', hutP: 'Trails have huts, for whoever wants to stop for longer. This one keeps five stories that are not files: they have characters, a beginning and an end. The thicker the book, the longer it takes.',
    hutBy: 'By {a}', hutO: 'In English:', hutM: 'About {m} minutes.', hutB: 'Read first', hutN: 'Nothing. You can start here.', hutC: 'What is heavy in it', hutU: 'Read on the wiki', hutR: 'The stories are on the SCP Wiki, under CC BY-SA 3.0: {a}. The drawing and the reasons to read are an SCPVerse creation. All five are among the ones readers recommend to each other.',
  },
  'pt-BR': {
    h: 'Trilhas de leitura', lead: 'Cada percurso tem algumas fichas, numa certa ordem. Escolha pelo jeito que você quer estar no final.', you: 'Você está aqui',
    n: 'Uns {m} minutos', prog: '{n} de {k} lidas', done: 'Percorrida', go: 'Fazer a trilha “{t}”',
    how: 'Como andar por aqui', how1: 'Comece pela primeira marca. Cada ficha prepara para a seguinte, então a ordem faz diferença.', how2: 'Leia na nossa página ou na wiki, volte e marque como lida. O ponto onde você parou fica guardado neste navegador.', how3: 'Os motivos e a ordem são nossos, escritos depois de ler os artigos. O tempo conta 200 palavras por minuto e deixa de fora os registros que ficam em outras páginas.',
    back: 'Voltar ao mapa', sum: 'São {k} fichas, uns {m} minutos no total.', start: 'Começo da trilha', step: 'Parada {n}',
    mins: '{m} min', drawn: 'Só desenhos', care: 'Antes de ler: {x}.', calm: 'Nada aqui pede aviso.', cls: 'Classe {c}.', noCls: 'Sem classe definida.',
    own: 'Ler na nossa página', wiki: 'Ler na wiki, em inglês', pt: 'Ler em português', tab: ' (abre em outra aba)', mark: 'Marcar como lida', marked: 'Já li',
    left: ['Você chegou ao mirante.', 'Falta 1 ficha para o mirante.', 'Faltam {n} fichas para o mirante.'], fog: 'A vista está atrás da neblina. Ela abre um pouco a cada ficha lida.',
    next: 'Outra trilha: {t}', again: 'Fazer de novo', by: 'Artigos de {a}. Texto desta página: SCPVerse, sob CC BY-SA 3.0.', stamp: 'Trilha feita',
    load: 'Abrindo o mapa…', err: 'A lista de fichas não carregou. Confira a conexão e abra esta página de novo.', none: 'Não existe trilha com esse nome. Estas são as que temos.',
    hut: 'Histórias longas', hutP: 'Toda trilha tem um abrigo, para quem quer parar por mais tempo. Este guarda cinco histórias que não são fichas: têm personagens, começo e fim. Quanto mais grosso o livro, mais tempo ele pede.',
    hutBy: 'De {a}', hutO: 'No original:', hutM: 'Uns {m} minutos.', hutB: 'Leia antes', hutN: 'Nada. Dá para começar por aqui.', hutC: 'O que tem de pesado', hutU: 'Ler na wiki, em inglês', hutR: 'As histórias estão na SCP Wiki, sob CC BY-SA 3.0: {a}. O desenho e os motivos para ler são criação do SCPVerse. As cinco estão entre as que os leitores indicam uns aos outros.',
  },
}
/** What each trail is about, cut in the plate that marks its way. Whatever has no fill of its own is a hole: the colour of the trail. */
const CREAM = '#fff6e0'
const SIGN: Record<string, string> = {
  laugh: `<path fill="${CREAM}" d="M-11-1h22a11 11 0 0 1-22 0z"/><path fill="none" stroke="${CREAM}" stroke-width="2.8" stroke-linecap="round" d="M-9.5-6q3-5 6 0M3.5-6q3-5 6 0"/>`,
  awake: `<path fill="${CREAM}" d="M-14 0Q0-17 14 0 0 17-14 0z"/><circle r="5.8"/><circle cx="1.8" cy="-1.8" r="1.8" fill="${CREAM}"/>`,
  cry: `<path fill="${CREAM}" d="M0-13.5C5.5-5 9.5-.5 9.5 4a9.5 9.5 0 0 1-19 0C-9.5-.5-5.5-5 0-13.5z"/><path fill="none" stroke-width="2.4" stroke-linecap="round" stroke="currentColor" d="M-4.8 4.5a5 5 0 0 0 4 4.5"/>`,
  places: `<path fill="${CREAM}" d="M-11 13V-13H11V13H7V-9H-7V13z"/><path fill="${CREAM}" d="M-4.5 13V-6h9V13H2V-3H-2V13z"/>`,
  classics: `<path fill="${CREAM}" d="M-9.5-13h13l6 6v20h-19z"/><path d="M-5.5-5h8v2.8h-8zM-5.5.5h11v2.8h-11zM-5.5 6h11v2.8h-11z"/>`,
  format: `<path fill="${CREAM}" d="M-11-13H8V-2L3.5-6-1 0-6-4-11 0z"/><path fill="${CREAM}" d="M-8 5-3 1 2 5 6.5-1 11 3V13H-8z"/>`,
  friends: `<path fill="${CREAM}" d="M-14-12H4V0H-6l-5 5V0h-3z"/><path fill="${CREAM}" d="M7-6h7V7H12v5L7 7H-3V3H7z"/>`,
  small: `<circle r="12.5" fill="${CREAM}"/><circle r="8.8" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="-2.8" cy="-2.8" r="1.7"/><circle cx="2.8" cy="-2.8" r="1.7"/><circle cx="-2.8" cy="2.8" r="1.7"/><circle cx="2.8" cy="2.8" r="1.7"/>`,
}
export const blaze = (t: Trail, cls = 'tr-bz') => `<svg class="${cls}" viewBox="-18 -18 36 36" aria-hidden="true" fill="${t.color}" color="${t.color}"><rect x="-18" y="-18" width="36" height="36" rx="7"/>${SIGN[t.id]}</svg>`

const PAPER: Pick<Land, 'tints' | 'line' | 'water'> = {
  tints: [[196, 219, 178], [213, 227, 183], [230, 231, 190], [238, 223, 178], [233, 204, 158], [226, 190, 152], [246, 238, 226]],
  line: [140, 92, 52],
  water: [150, 199, 212],
}
/** Two drawings of the same map: wide, and tall for narrow screens. */
type Spot = { at: [number, number]; via: [number, number][]; up: boolean }
interface Sheet { w: number; h: number; from: [number, number]; spots: Record<string, Spot>; extra: Hill[] }
const WIDE0: Sheet = {
  w: 1600, h: 900, from: [800, 812],
  spots: {
    awake: { at: [270, 262], via: [[660, 800], [560, 690], [585, 540], [500, 430], [390, 400], [330, 330]], up: true },
    laugh: { at: [330, 640], via: [[680, 830], [570, 795], [470, 815], [390, 740]], up: true },
    cry: { at: [800, 560], via: [[770, 770], [842, 700], [795, 630]], up: true },
    format: { at: [820, 282], via: [[900, 760], [995, 680], [985, 560], [1015, 440], [980, 375], [895, 335]], up: true },
    places: { at: [1340, 262], via: [[950, 795], [1085, 740], [1062, 610], [1108, 510], [1100, 410], [1240, 370]], up: true },
    classics: { at: [1290, 650], via: [[930, 836], [1060, 815], [1160, 840], [1235, 760]], up: true },
  },
  extra: [[60, 470, 130, 0.5], [1560, 480, 120, 0.55], [560, 130, 110, 0.35], [1080, 110, 120, 0.4], [800, 812, 110, 0.12], [640, 610, 90, -0.42], [1130, 620, 80, -0.36]],
}
const TALL0: Sheet = {
  w: 720, h: 1780, from: [360, 108],
  spots: {
    classics: { at: [186, 210], via: [[290, 112], [240, 150]], up: false },
    laugh: { at: [534, 250], via: [[430, 112], [500, 150], [490, 200]], up: false },
    cry: { at: [186, 730], via: [[338, 170], [366, 280], [345, 420], [372, 560], [310, 660], [240, 670]], up: false },
    awake: { at: [534, 780], via: [[384, 180], [396, 330], [366, 470], [398, 620], [440, 700], [510, 700]], up: false },
    format: { at: [186, 1250], via: [[352, 190], [348, 460], [350, 760], [372, 900], [346, 1060], [320, 1180], [240, 1190]], up: false },
    places: { at: [534, 1300], via: [[370, 200], [378, 480], [382, 780], [396, 940], [372, 1100], [420, 1220], [500, 1220]], up: false },
  },
  extra: [[360, 100, 80, 0.1], [30, 640, 110, -0.4], [700, 640, 100, 0.3], [690, 1190, 90, -0.4], [20, 1150, 100, 0.3], [360, 1640, 150, 0.4]],
}
/** Trails with no spot of their own go in rows of two at the bottom, and the sheet grows to hold them.
 *  Their lines leave the trailhead together and run down the middle, between the signs. */
function grow(s: Sheet, next: number, row: number, tail: number): Sheet {
  const wide = s.w > s.h
  const [fx, fy] = s.from
  const side = wide ? 370 : 174
  const spots = { ...s.spots }
  let h = s.h
  TRAILS.filter((t) => !spots[t.id]).forEach((t, i) => {
    const k = i % 2 ? 1 : -1
    const y = next + (i >> 1) * row + (wide || k < 0 ? 0 : 50)
    const via: [number, number][] = [[fx + k * 20, fy + 78]]
    for (let v = fy + 380, n = i; v < y - 200; v += 290, n++) via.push([fx + k * 7 + (n % 2 ? 6 : -6), v])
    via.push([fx + k * side * 0.32, y - (wide ? 15 : 70)], [fx + k * side * 0.7, y - (wide ? 40 : 60)])
    spots[t.id] = { at: [fx + k * side, y], via, up: false }
    h = Math.max(h, y + tail)
  })
  return { ...s, h, spots }
}
const WIDE = grow(WIDE0, 940, 370, 370)
const TALL = grow(TALL0, 1770, 540, 540)
/** Signs are shorter when there is room for their text. */
const MID = grow({ ...TALL0, h: 1590 }, 1770, 520, 320)
/** One step up the scale for each file read. */
const SCALE = [392, 440, 494, 587, 659, 784, 880, 988]
const readOf = (t: Trail) => {
  const got = getNote<string[]>(`trail.${t.id}`, [])
  return t.steps.filter((s) => got.includes(s.id)).map((s) => s.id)
}

/** The book that lies open in the hut: the redraw of another language keeps it. */
let reading = TALES[0].id
const book = (t: Tale, i: number, L: Lang) => {
  const s = T[L]
  const ext = (u: string, text: string, q = '') => `<a class="tr-b${q}" href="${u}" target="_blank" rel="noopener noreferrer">${text}<span class="sr-only">${s.tab}</span>${icons.external}</a>`
  const pt = L === 'pt-BR' ? t.pt : undefined
  // a page of paper is thin: the height grows with the square root of the minutes, so the short ones can still be read and touched
  return `<li style="--c:${t.cloth[0]};--on:${t.cloth[1]};--h:${Math.round(44 + Math.sqrt(taleMins(t)) * 7.4)}px;--i:${i};--w:${[100, 93, 97, 88, 91][i % 5]}%">
    <h3><button type="button" class="tr-sb" data-tale="${t.id}" aria-expanded="false" aria-controls="tale-${t.id}"><b${pt ? '' : ' lang="en"'}>${pt?.title ?? t.title}</b><span>${t.mood[L]}</span></button></h3>
    <div class="tr-pg" id="tale-${t.id}" hidden><p class="tr-pw">${t.why[L]}</p>
      <p class="tr-pa">${put(s.hutBy, { a: t.author })}${pt ? `. ${s.hutO} <span lang="en">${t.title}</span>` : ''}</p>
      <dl><dt>${put(s.hutM, { m: taleMins(t) })}</dt><dd>${t.parts[L]}</dd><dt>${s.hutB}</dt><dd>${t.before ? `<a href="${hrefOf(t.before.id)}">SCP-${t.before.id}</a>, ${t.before.why[L]}.` : s.hutN}</dd><dt>${s.hutC}</dt><dd>${t.mind[L][0].toUpperCase()}${t.mind[L].slice(1)}.</dd></dl>
      <p class="tr-go">${pt ? ext(pt.url, s.pt) : ''}${ext(t.url, s.hutU, pt ? ' is-l' : '')}</p></div></li>`
}
const hut = (L: Lang) => `<section class="tr-hut" aria-labelledby="tr-hut"><svg class="tr-rf" viewBox="0 -16 1600 166" preserveAspectRatio="none" aria-hidden="true"><path d="M0 150V128L800 10l800 118v22z" fill="#4a2f1d"/><path d="M0 128 800 10l800 118v-24L800-14 0 104z" fill="#7b3a26"/></svg>
  <div class="tr-hi"><div class="tr-hw"><h2 id="tr-hut">${T[L].hut}</h2><p>${T[L].hutP}</p></div><ol class="tr-bs">${TALES.map((t, i) => book(t, i, L)).join('')}</ol>
  <p class="tr-hb">${put(T[L].hutR, { a: TALES.map((t) => `${t.title}, ${L === 'en' ? 'by' : 'de'} ${t.author}`).join('; ') })}</p></div></section>`

export function trailsView(id = ''): View {
  const t = TRAILS.find((x) => x.id === id)
  if (t) return oneTrail(t)
  return room('trl', tr('Reading trails', 'Trilhas de leitura'), (main, L, end) => {
    const s = T[L]
    const pips = (x: Trail) => {
      const n = readOf(x).length
      return `<span class="tr-pp" aria-hidden="true">${x.steps.map((_, i) => `<i${i < n ? ' class="is-on"' : ''}></i>`).join('')}</span><span class="${n ? 'tr-pn' : 'sr-only'}">${n === x.steps.length ? s.done : put(s.prog, { n, k: x.steps.length })}</span>`
    }
    main.innerHTML = `<div class="tr-top"><h1>${s.h}</h1><p>${id ? s.none : s.lead}</p></div>
      <nav class="tr-map" aria-label="${s.h}"><canvas aria-hidden="true"></canvas><svg class="tr-ways" aria-hidden="true"></svg>
        <p class="tr-you">${s.you}</p>
        ${TRAILS.map((x) => `<a class="tr-sg" data-id="${x.id}" href="/trails/${x.id}" style="--c:${x.color}">
          <span class="tr-sn">${blaze(x)}<b>${x.name[L]}</b></span><span class="tr-sl">${x.line[L]}</span><span class="tr-sm">${put(s.n, { m: trailMins(x) })}</span><span class="tr-sp">${pips(x)}</span></a>`).join('')}</nav>
      <section class="tr-how"><h2>${s.how}</h2><p>${s.how1}</p><p>${s.how2}</p><p>${s.how3}</p></section>${hut(L)}`
    const spines = [...main.querySelectorAll<HTMLButtonElement>('.tr-sb')]
    const openBook = (k: string) => {
      reading = k
      spines.forEach((b) => {
        const on = b.dataset.tale === k
        b.setAttribute('aria-expanded', String(on))
        b.closest('li')!.classList.toggle('is-on', on)
        document.getElementById(b.getAttribute('aria-controls')!)!.hidden = !on
      })
    }
    openBook(reading)
    spines.forEach((b) => b.addEventListener('click', () => {
      const again = b.getAttribute('aria-expanded') === 'true'
      // on a narrow screen the page lies under its book and can be closed; beside the pile one of them is always open
      openBook(again && innerWidth < 900 ? '' : b.dataset.tale!)
      sfx('papel')
      if (again || reducedMotion()) return
      document.getElementById(b.getAttribute('aria-controls')!)!.animate([{ opacity: 0, transform: 'translateX(-14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.3,1)' })
    }))
    const map = main.querySelector<HTMLElement>('.tr-map')!
    const cv = map.querySelector('canvas')!
    const svg = map.querySelector<SVGSVGElement>('.tr-ways')!
    const signs = [...map.querySelectorAll<HTMLElement>('.tr-sg')]
    let sheet: Sheet | null = null
    let first = true
    const draw = () => {
      const m = innerWidth >= 1080 ? WIDE : innerWidth < 480 ? TALL : MID
      if (m === sheet) return
      sheet = m
      map.style.aspectRatio = `${m.w} / ${m.h}`
      const spots = Object.values(m.spots)
      drawLand(cv, m.w, m.h, m === WIDE ? 1.2 : 1.4, { ...PAPER, seed: 41, hills: [...spots.map((x): Hill => [x.at[0], x.at[1], m === WIDE ? 165 : 130, 0.85]), ...m.extra], ink: 0.62, shade: 1 })
      svg.setAttribute('viewBox', `0 0 ${m.w} ${m.h}`)
      svg.innerHTML = TRAILS.map((x) => {
        const p = m.spots[x.id]
        const n = readOf(x).length
        const d = through([m.from, ...p.via, p.at])
        return `<g data-w="${x.id}" stroke="${x.color}"><path class="tr-c" d="${d}"/><path class="tr-d" d="${d}"/><path class="tr-l" pathLength="100" d="${d}" stroke-dasharray="${(n / x.steps.length) * 100} 200"${n ? '' : ' style="display:none"'}/>
          <g transform="translate(${p.at})" stroke="none"><circle r="17" fill="#fff"/><circle r="11" fill="${x.color}"/></g></g>`
      }).join('') + `<g transform="translate(${m.from})"><circle r="21" fill="#17251c"/><circle r="8" fill="#fff"/></g>`
      signs.forEach((e) => {
        const p = m.spots[e.dataset.id!]
        e.style.left = `${(p.at[0] / m.w) * 100}%`
        e.style.top = `${(p.at[1] / m.h) * 100}%`
        e.classList.toggle('is-up', p.up)
      })
      const you = map.querySelector<HTMLElement>('.tr-you')!
      you.style.left = `${(m.from[0] / m.w) * 100}%`
      you.style.top = `${(m.from[1] / m.h) * 100}%`
      if (first && !reducedMotion()) {
        // the ink of each route runs out from the trailhead
        svg.querySelectorAll<SVGPathElement>('.tr-c').forEach((c, i) => {
          const g = c.parentElement as unknown as SVGGElement
          const l = c.getTotalLength()
          const mask = `trm${i}`
          g.insertAdjacentHTML('beforebegin', `<mask id="${mask}" maskUnits="userSpaceOnUse" x="0" y="0" width="${m.w}" height="${m.h}"><path d="${c.getAttribute('d')}" fill="none" stroke="#fff" stroke-width="44" stroke-linecap="round" stroke-dasharray="${l + 40}"/></mask>`)
          g.setAttribute('mask', `url(#${mask})`)
          const a = svg.querySelector(`#${mask} path`)!.animate([{ strokeDashoffset: l + 40 }, { strokeDashoffset: 0 }], { duration: 1100 + l * 0.7, delay: 250 + i * 90, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' })
          a.onfinish = () => {
            g.removeAttribute('mask')
            svg.querySelector(`#${mask}`)?.remove()
          }
        })
        signs.forEach((e, i) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: 700 + i * 110, fill: 'backwards' }))
      }
      first = false
    }
    const hot = (e: Event) => {
      const a = (e.target as Element).closest?.<HTMLElement>('.tr-sg')
      const on = e.type === 'pointerover' || e.type === 'focusin'
      svg.classList.toggle('is-hot', !!a && on)
      svg.querySelectorAll<SVGGElement>('[data-w]').forEach((g) => g.classList.toggle('is-on', !!a && on && g.dataset.w === a.dataset.id))
    }
    for (const k of ['pointerover', 'pointerout', 'focusin', 'focusout']) map.addEventListener(k, hot)
    draw()
    addEventListener('resize', draw)
    end(() => removeEventListener('resize', draw))
  })
}

/** The view from the top. The fog goes a little with each file. */
function lookout(t: Trail): string {
  const [sky, sun, far, near] = t.view
  const ridge = (y: number, a: number, s: number) => {
    let d = `M-10 420V${y}`
    for (let i = 0; i <= 12; i++) d += `L${i * 85} ${(y + Math.sin(i * 1.7 + s) * a + Math.sin(i * 0.63 + s * 2) * a * 1.2).toFixed(0)}`
    return `${d}V420z`
  }
  const k = t.id.length
  return `<svg class="tr-vw" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 0h1000v400H0z" fill="${sky}"/>
    <circle class="tr-su" cx="${640 + k * 8}" cy="150" r="58" fill="${sun}"/>
    <path d="${ridge(205, 26, k)}" fill="${far}" opacity=".45"/><path d="${ridge(250, 30, k + 2)}" fill="${far}" opacity=".8"/><path d="${ridge(300, 22, k + 5)}" fill="${far}"/>
    <path d="M-10 420V318q120-34 250-16t230 44 300 6 240 20v60z" fill="${near}"/>
    <g fill="${near}"><path d="M232 303v-74h7v74z"/><path d="M212 232h62l12 11-12 11h-62z"/><circle cx="330" cy="256" r="12"/><path d="M314 312q-4-42 16-42t18 24l24 6 4 28-9 1-5-20-22-1v6z"/><path d="M118 306l26-88 26 88zM70 312l20-66 20 66z"/></g></svg>`
}

function oneTrail(t: Trail): View {
  let data: Files | null = null
  let failed = false
  return room('trl', t.name, (main, L, end) => {
    const s = T[L]
    let alive = true
    end(() => { alive = false })
    const show = () => alive && (failed ? (main.innerHTML = `<p class="tr-ld" role="alert">${s.err}</p>`) : data && walk(main, L, t, data, end))
    if (data || failed) return void show()
    main.innerHTML = `<p class="tr-ld" role="status">${s.load}</p>`
    loadFiles().then((d) => { data = d }, () => { failed = true }).then(show)
  })
}

function walk(main: HTMLElement, L: Lang, t: Trail, d: Files, end: (f: () => void) => void): void {
  const s = T[L]
  const i0 = TRAILS.indexOf(t)
  const count = t.steps.length
  const other = TRAILS[(i0 + 1) % TRAILS.length]
  const authors = [...new Set(t.steps.flatMap((x) => d.byId.get(x.id)?.authors ?? []))]
  const stop = (x: Trail['steps'][number], n: number) => {
    const f = d.byId.get(x.id)!
    const own = scps.find((o) => o.id === x.id && o.route)
    const care = caresOf(f).map((c) => word(CARE, c, L))
    if (x.mind) care.push(x.mind[L])
    const ext = (u: string, text: string, q = '') => `<a class="tr-b${q}" href="${u}" target="_blank" rel="noopener noreferrer">${text}<span class="sr-only">${s.tab}</span>${icons.external}</a>`
    const pt = L === 'pt-BR' && f.pt ? `https://scp-pt-br.wikidot.com/scp-${x.id}` : ''
    const title = titleOf(f, L)
    return `<li class="tr-st" data-id="${x.id}"><span class="tr-wm">${blaze(t)}</span>
      <a class="tr-cv" href="${hrefOf(x.id)}" tabindex="-1" aria-hidden="true">${cover(f)}</a>
      <div class="tr-tx"><p class="tr-no">${put(s.step, { n: n + 1 })}, SCP-${x.id}</p><h2${title === f.title && L === 'pt-BR' ? ' lang="en"' : ''}>${esc(title)}</h2>
        ${hookOf(x.id, L) ? `<p class="tr-hk">${esc(hookOf(x.id, L))}</p>` : ''}
        <p>${x.why[L]}</p>
        <p class="tr-in"><b>${x.words ? put(s.mins, { m: minsOf(x) }) : s.drawn}</b> ${x.hush ? '' : `${f.cls >= 0 ? put(s.cls, { c: CLASSES[f.cls] }) : s.noCls} `}${care.length ? put(s.care, { x: care.join(', ') }) : s.calm}</p>
        <p class="tr-go">${own ? `<a class="tr-b" href="${own.route}">${s.own}${icons.arrow}</a>` : ''}${pt ? ext(pt, s.pt, own ? ' is-l' : '') : ''}${ext(wikiOf(f), s.wiki, own || pt ? ' is-l' : '')}</p>
        <button type="button" class="tr-ck" data-ck="${x.id}"><i aria-hidden="true"></i><span></span></button></div></li>`
  }
  main.innerHTML = `<article class="tr-one" style="--c:${t.color}"><canvas aria-hidden="true"></canvas>
    <header class="tr-hd"><a class="tr-bk" href="/trails">${icons.back}${s.back}</a><div class="tr-ct">${blaze(t)}<div><h1>${t.name[L]}</h1><p class="tr-le">${t.lead[L]}</p><p class="tr-su2">${put(s.sum, { k: t.steps.length, m: trailMins(t) })}</p></div></div></header>
    <div class="tr-body"><ol>${t.steps.map(stop).join('')}</ol><svg class="tr-path" aria-hidden="true"><path class="tr-c"/><path class="tr-d"/><path class="tr-l"/></svg><svg class="tr-over" aria-hidden="true"><g class="tr-me"><path d="M0 0-13-25a14.5 14.5 0 1 1 26 0z"/><circle cy="-32" r="6" fill="#fff"/></g></svg>
      </div>
    <section class="tr-end" style="background:${t.view[0]}">${lookout(t)}<div class="tr-fog" aria-hidden="true"></div>
      <div class="tr-et"><p class="tr-lf" role="status"></p><div class="tr-fin" hidden><h2 tabindex="-1">${t.end.h[L]}</h2><p>${t.end.p[L]}</p></div>
        <p class="tr-go"><a class="tr-b" href="/trails/${other.id}">${put(s.next, { t: other.name[L] })}${icons.arrow}</a><button type="button" class="tr-b is-l" data-again hidden>${s.again}</button></p></div>
      <p class="tr-stp" hidden>${blaze(t)}<b>${s.stamp}</b></p></section>
    <p class="tr-by">${put(s.by, { a: esc(authors.join(', ')) })}</p></article>`

  const art = main.querySelector<HTMLElement>('.tr-one')!
  const body = main.querySelector<HTMLElement>('.tr-body')!
  const svg = body.querySelector<SVGSVGElement>('.tr-path')!
  const [casing, dash, line] = [...svg.querySelectorAll<SVGPathElement>(':scope > path')]
  const over = body.querySelector<SVGSVGElement>('.tr-over')!
  const me = over.querySelector<SVGGElement>('.tr-me')!
  const stops = [...body.querySelectorAll<HTMLElement>('.tr-st')]
  const marks = stops.map((e) => e.querySelector<HTMLElement>('.tr-wm')!)
  let at: number[] = []
  let total = 1
  let pos = 0
  let raf = 0
  end(() => cancelAnimationFrame(raf))
  const place = (l: number) => {
    pos = l
    line.style.strokeDasharray = `${l} ${total + 60}`
    const p = casing.getPointAtLength(l)
    // at a stop the pin stands on top of the sign, never over its drawing
    const near = Math.min(...marks.map((_, i) => Math.abs((at[i] ?? 0) - l)))
    me.setAttribute('transform', `translate(${p.x} ${p.y - Math.max(0, 1 - near / 60) * (svg.clientWidth < 860 ? 24 : 32)})`)
  }
  /** You stand after the last file of an unbroken run; files read out of order still get their tick. */
  const run = () => {
    const got = readOf(t)
    let n = 0
    while (n < count && got.includes(t.steps[n].id)) n++
    return n
  }
  const target = () => (run() >= count ? total : at[run()] ?? 0)
  const layout = () => {
    const b = body.getBoundingClientRect()
    const w = b.width
    const h = body.offsetHeight
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`)
    over.setAttribute('viewBox', `0 0 ${w} ${h}`)
    const pts = marks.map((m): [number, number] => {
      const r = m.getBoundingClientRect()
      return [r.left - b.left + r.width / 2, r.top - b.top + r.height / 2]
    })
    const small = w < 860
    const all: [number, number][] = small ? [[pts[0][0], -44]] : [[w / 2, -66], [w / 2 + (pts[0][0] - w / 2) * 0.85, 24]]
    pts.forEach((p, i) => {
      const q = all[all.length - 1]
      const gap = p[1] - q[1]
      if (small) {
        if (i) all.push([p[0] - 9, q[1] + gap * 0.3], [p[0] + 8, q[1] + gap * 0.68])
      } else if (i) all.push([q[0] + (p[0] - q[0]) * 0.1, q[1] + gap * 0.42], [q[0] + (p[0] - q[0]) * 0.9, q[1] + gap * 0.58])
      all.push(p)
    })
    const z = all[all.length - 1]
    all.push(small ? [z[0] + 6, (z[1] + h) / 2] : [w / 2 + (z[0] - w / 2) * 0.85, h - 34], [small ? z[0] : w / 2, h + 30])
    const D = through(all)
    ;[casing, dash, line].forEach((p) => p.setAttribute('d', D))
    total = casing.getTotalLength()
    // where along the line each waymark sits (y only goes down, so a search works)
    at = pts.map(([, y]) => {
      let a = 0
      let c = total
      for (let i = 0; i < 22; i++) {
        const m = (a + c) / 2
        if (casing.getPointAtLength(m).y < y) a = m
        else c = m
      }
      return a
    })
    place(target())
  }
  let landed = ''
  const ground = () => {
    const W = art.clientWidth
    const H = art.scrollHeight
    const res = Math.min(1, Math.sqrt(3.6e6 / (W * H)))
    const key = `${W}x${H}`
    if (key === landed) return
    landed = key
    const hills: Hill[] = []
    for (let y = 200, i = i0; y < H; y += 420, i++) hills.push([W * (i % 2 ? 0.12 : 0.9), y, 230, 0.7], [W * (i % 2 ? 0.75 : 0.2), y + 190, 150, -0.25])
    drawLand(art.querySelector('canvas')!, W, H, res, { tints: [[216, 229, 201], [225, 233, 205], [234, 235, 209], [240, 232, 207], [240, 224, 199]], line: [146, 104, 66], seed: 90 + i0, hills, ink: 0.34, shade: 0.5 })
  }
  const paint = (just = '') => {
    const got = readOf(t)
    const left = count - got.length
    stops.forEach((e) => {
      const on = got.includes(e.dataset.id!)
      e.classList.toggle('is-read', on)
      const b = e.querySelector<HTMLButtonElement>('.tr-ck')!
      b.setAttribute('aria-pressed', String(on))
      b.setAttribute('aria-label', `${s.mark}: ${nameOf(d.byId.get(e.dataset.id!)!, L)}`)
      b.querySelector('span')!.textContent = on ? s.marked : s.mark
    })
    art.style.setProperty('--fog', String(left / count))
    main.querySelector('.tr-lf')!.textContent = `${put(s.left[Math.min(2, left)], { n: left })}${left ? ` ${s.fog}` : ''}`
    const fin = main.querySelector<HTMLElement>('.tr-fin')!
    const stamp = main.querySelector<HTMLElement>('.tr-stp')!
    fin.hidden = stamp.hidden = left > 0
    main.querySelector<HTMLElement>('[data-again]')!.hidden = left > 0
    art.classList.toggle('is-done', !left)
    if (!left && just && !reducedMotion()) stamp.animate([{ opacity: 0, scale: 1.7 }, { opacity: 1, scale: 1, offset: 0.7 }, { opacity: 1, scale: 1 }], { duration: 620, delay: 1500, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'backwards' })
  }
  const stroll = () => {
    cancelAnimationFrame(raf)
    const a = pos
    const b = target()
    if (reducedMotion()) return place(b)
    const t0 = performance.now()
    const ms = Math.min(1900, 500 + Math.abs(b - a) * 1.3)
    let foot = 0
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / ms)
      place(a + (b - a) * (k < 0.5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2))
      if (now - t0 > foot * 230 && k < 0.95) {
        foot++
        hush({ f: foot % 2 ? 900 : 760, to: 420, q: 1.2, dur: 0.09, vol: 0.05 })
      }
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
  }
  const ears = new AbortController()
  end(() => ears.abort()) // <main> outlives a change of language
  main.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-ck],[data-again]')
    if (!b) return
    if (b.dataset.ck) {
      const got = readOf(t)
      const on = got.includes(b.dataset.ck)
      setNote(`trail.${t.id}`, on ? got.filter((x) => x !== b.dataset.ck) : [...got, b.dataset.ck])
      paint(on ? '' : b.dataset.ck)
      if (on) playUi('click')
      else {
        const n = readOf(t).length
        note({ f: SCALE[Math.min(n, SCALE.length) - 1], dur: 0.5, vol: 0.09, type: 'triangle' })
        if (n === count) [784, 988, 1175].forEach((f, i) => note({ f, at: 1.5 + i * 0.16, dur: 1.2, vol: 0.07, type: 'triangle' }))
      }
      stroll()
    } else {
      setNote(`trail.${t.id}`, [])
      paint()
      place(target())
      scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
      main.querySelector<HTMLElement>('.tr-ck')!.focus({ preventScroll: true })
    }
  }, { signal: ears.signal })
  paint()
  layout()
  let slow = 0
  const ro = new ResizeObserver(() => {
    layout()
    clearTimeout(slow)
    slow = window.setTimeout(ground, landed ? 250 : 0)
  })
  ro.observe(body)
  end(() => {
    ro.disconnect()
    clearTimeout(slow)
  })
}
