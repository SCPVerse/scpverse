// /coverage: how much of the SCP Wiki is already here. One square is one thing that exists out there, always at the
// same size: the wall has 100 drawers across and 100 down, and the place of a drawer is its number. What exists comes
// from src/data/coverage.ts; what the site has is counted here, from the same data the rooms use.
import { goPage } from '../../address'
import { lightNow } from '../../ui/light'
import './coverage.css'
import { BRANCHES, CANONS, GONE, GROUPS, PLACES, READ_ON, TEAMS, WORKS } from '../../data/coverage'
import { FACTIONS } from '../../data/factions'
import { CLASSES, hrefOf, loadFiles, titleOf, toRead, type FileRow } from '../../data/files'
import { teams } from '../../data/dispatch'
import { FORCES } from '../../data/mtf'
import { setWorld, worlds } from '../../data/realities'
import { scps } from '../../data/scps'
import { hasShort } from '../../data/short-text'
import { sites } from '../../data/sites'
import { tick } from '../../audio/sound'
import type { Lang } from '../../i18n'
import type { View } from '../../router'
import { reducedMotion } from '../../ui/calm'
import { setHere } from '../../ui/here'
import { room, tr } from '../../ui/room'

type Level = 0 | 1 | 2
/** The drawers of the wall have one kind more: 3 is a page to read. 2, the darkest paint, is still a page with a game. */
type Drawer = Level | 3
interface Named { name: string; lv: Level; href?: string; world?: string }

/** Papers of other groups on the evidence table (DOCS in src/views/seized), which are also the works of that kind we show. */
const PAPERS = 9
const FACTION_OF: Record<string, string> = {
  mcd: 'Marshall, Carter, and Dark Ltd.', won: 'Doctor Wondertainment', cog: 'Church of the Broken God', sar: 'Sarkic Cults', awc: 'Are We Cool Yet?',
  cha: 'The Chaos Insurgency', goc: 'Global Occult Coalition (GOC)', ser: 'The Serpent’s Hand', cir: 'Herman Fuller’s Circus of the Disquieting', fac: 'The Factory',
}
/** Groups that speak in some room without having a door of their own. */
const HEARD = ['Wilson’s Wildlife Solutions', 'Unusual Incidents Unit (UIU)', 'Prometheus Labs, Inc.', 'Ambrose Restaurants', 'Anderson Robotics']
/** Files of the other branches that already have a room here, by the code of the branch. */
const TOLD: Record<string, number> = {}
const CANON_OF: Record<string, string> = { nightfall: 'NIGHTFALL', masquerade: 'Broken Masquerade', adastra: 'Ad Astra Per Aspera' }

/** "Protected Site-01" and "Site-1" are the same place. */
const spot = (n: string) => (/(?:NULL-Site|Site|Area)-\S+/.exec(n)?.[0] ?? n).replace(/-0+(?=\d)/, '-')

function places(): Named[] {
  const mine = new Map(sites.filter((s) => s.group === 'main').map((s) => [spot(s.name.en), s]))
  return PLACES.map((name) => {
    const s = mine.get(spot(name))
    return { name, lv: s ? 2 : 0, href: s?.plan }
  })
}
function forces(): Named[] {
  const key = (code: string, nick: string) => `${code} ${nick.replace(/[’']/g, '').toLowerCase()}`
  const own = new Map(FORCES.map((f) => [key(f.code, f.nick), f.id]))
  const sent = new Set(teams.map((t) => key(t.code, t.nick)))
  return TEAMS.map(([code, nick]) => {
    const id = own.get(key(code, nick))
    return { name: `${code}, ${nick}`, lv: id ? 2 : sent.has(key(code, nick)) ? 1 : 0, href: id && `/mtf/${id}` }
  })
}
function groups(): Named[] {
  const own = new Map(FACTIONS.map((f) => [FACTION_OF[f.id], f.id]))
  return GROUPS.map((name) => ({ name, lv: own.has(name) ? 2 : HEARD.includes(name) ? 1 : 0, href: own.has(name) ? `/factions/${own.get(name)}` : undefined }))
}
function canons(): Named[] {
  const own = new Map(worlds.filter((w) => CANON_OF[w.id]).map((w) => [CANON_OF[w.id], w.id]))
  return CANONS.map((name) => ({ name, lv: own.has(name) ? 2 : 0, href: own.has(name) ? '/' : undefined, world: own.get(name) }))
}

const T = {
  en: {
    h: 'How much of the wiki is already here', lead: 'The SCP Wiki is enormous. This wall shows what already has a place on the site and what is still to come.',
    unit: 'Each square is one work that exists on the wiki.',
    what: 'What', here: 'Here', wiki: 'On the wiki', pct: 'Share', go: 'See {n} further down',
    k2: 'has a page with a game or a scene', k3: 'has a page to read', k1: 'has a summary written here', k0: 'title and class only', kx: 'open slot on the wiki', kz: 'number withdrawn by the wiki',
    s2: 'It has a page with a game or a scene', s3: 'It has a page to read', s1: 'It has a summary written here', s0: 'For now, only its title and class', sx: 'Open slot on the wiki: this number is still waiting for a file',
    gone: { removed: 'The wiki staff took down the file that had this number', held: 'The wiki staff holds this number with a placeholder page', unlisted: 'The wiki staff hid this file while they check its licences', reserved: 'The wiki staff reserved this number after a vote' },
    find: 'Go to a number', huh: 'Type a number from 1 to 9999.', findB: 'Show', open: 'Open the file', openP: 'Go in', openR: 'Read the page', wall: 'Wall of drawers, one for each SCP number. Use the arrow keys to walk and Enter to open.',
    only: 'Point at a drawer to see what is in it.', touch: 'Touch a drawer to see what is in it.', fail: 'The list of files did not load. Reload the page to try again.', load: 'Opening the drawers',
    nSites: 'Sites and Areas', nTeams: 'Task forces', nGroups: 'Groups of interest', nCanons: 'Canons',
    pSites: 'On the globe of the operations room.', pTeams: 'Each one with a locker, a voice on the radio and the files it appears in.', pGroups: 'The dark ones have a door of their own. The light ones speak in some room.', pCanons: 'Other versions of the world. Choosing one changes the globe.',
    lus: 'The {n} Sites and Areas of the Lusophone Foundation are all here too.',
    wH: 'Other kinds of work', wP: 'The squares are the same size as the drawers of the wall. Nearly everything here is still to be done.',
    rows: { page: 'SCP files with a game or a scene', read: 'SCP files with a page to read', short: 'SCP files with a page or a summary', authors: 'Authors with a work presented here', tales: 'Tales', formats: 'Papers from the groups', jokes: 'Joke SCPs', portuguese: 'SCPs written in Portuguese', series: 'Series of tales', explained: 'Explained SCPs', proposals: 'SCP-001 proposals', tongues: 'SCPs from the other branches' },
    oH: 'SCPs in other languages', oP: 'The Foundation has branches that write in their own language, with their own numbers. Only the files born there are counted here, never the translations.', oB: '{n} files in {b} lists. None of them has a room on the site yet.', oE: '{n} already in English', oI: 'written in English by several branches', oN: 'numbered {h}', oL: 'Open the list of this branch',
    oS: 'Each total was counted on the branch’s own list, on {d}. The Russian site does not let programs in, so its list is the copy the Internet Archive kept on {r}. The English translations are the ones listed at SCP International. Every branch publishes under CC BY-SA 3.0.',
    src: 'Totals read on {d} from the lists of the SCP Wiki and of its Lusophone branch, and from the index at scp-data.tedivm.com. The wiki grows every day, and its own lists say they are not complete. What the site has is counted at the moment the page opens.',
  },
  'pt-BR': {
    h: 'Quanto da wiki já está aqui', lead: 'A SCP Wiki é enorme. Esta parede mostra o que já tem lugar no site e o que ainda falta chegar.',
    unit: 'Cada quadradinho é uma obra que existe na wiki.',
    what: 'O quê', here: 'Aqui', wiki: 'Na wiki', pct: 'Parte', go: 'Ver {n} mais abaixo',
    k2: 'tem página com jogo ou cena', k3: 'tem página para ler', k1: 'tem resumo escrito aqui', k0: 'só título e classe', kx: 'vaga aberta na wiki', kz: 'número retirado pela wiki',
    s2: 'Tem página com jogo ou cena', s3: 'Tem página para ler', s1: 'Tem um resumo escrito aqui', s0: 'Por enquanto, só o título e a classe', sx: 'Vaga aberta na wiki: este número ainda espera uma ficha',
    gone: { removed: 'A equipe da wiki tirou a ficha que tinha este número', held: 'A equipe da wiki guarda este número com uma página provisória', unlisted: 'A equipe da wiki escondeu esta ficha enquanto confere as licenças dela', reserved: 'A equipe da wiki reservou este número depois de uma votação' },
    find: 'Ir para um número', huh: 'Digite um número de 1 a 9999.', findB: 'Mostrar', open: 'Abrir a ficha', openP: 'Entrar', openR: 'Ler a página', wall: 'Parede de gavetas, uma para cada número de SCP. Use as setas para andar e Enter para abrir.',
    only: 'Aponte para uma gaveta para ver o que tem nela.', touch: 'Toque numa gaveta para ver o que tem nela.', fail: 'A lista de fichas não carregou. Recarregue a página para tentar de novo.', load: 'Abrindo as gavetas',
    nSites: 'Sítios e Áreas', nTeams: 'Forças-tarefa', nGroups: 'Grupos de interesse', nCanons: 'Cânones',
    pSites: 'No globo da sala de operações.', pTeams: 'Cada uma com armário, voz no rádio e as fichas em que aparece.', pGroups: 'Os escuros têm porta própria. Os claros falam em alguma sala.', pCanons: 'Outras versões do mundo. Escolher uma muda o globo.',
    lus: 'Os {n} Sítios e Áreas da Fundação Lusófona também estão todos aqui.',
    wH: 'Outros tipos de obra', wP: 'Os quadradinhos têm o tamanho das gavetas da parede. Quase tudo aqui ainda está por fazer.',
    rows: { page: 'Fichas SCP com jogo ou cena', read: 'Fichas SCP com página para ler', short: 'Fichas SCP com página ou resumo', authors: 'Autores com obra apresentada aqui', tales: 'Contos', formats: 'Papéis dos grupos', jokes: 'SCPs de piada', portuguese: 'SCPs escritos em português', series: 'Séries de contos', explained: 'SCPs explicados', proposals: 'Propostas do SCP-001', tongues: 'SCPs das outras filiais' },
    oH: 'SCPs de outros idiomas', oP: 'A Fundação tem filiais que escrevem na própria língua, com numeração própria. Aqui só entram as fichas que nasceram lá, sem contar as traduções.', oB: '{n} fichas em {b} listas. Nenhuma delas tem sala no site ainda.', oE: '{n} já em inglês', oI: 'escritas em inglês por várias filiais', oN: 'numeradas {h}', oL: 'Abrir a lista desta filial',
    oS: 'Cada total foi contado na lista da própria filial, em {d}. O site russo não deixa programas entrarem, então a lista dele é a cópia que o Internet Archive guardou em {r}. As traduções para o inglês são as listadas no SCP International. Todas as filiais publicam em CC BY-SA 3.0.',
    src: 'Totais lidos em {d} nas listas da SCP Wiki e da filial lusófona, e no índice de scp-data.tedivm.com. A wiki cresce todo dia, e as próprias listas avisam que não estão completas. O que o site tem é contado na hora em que a página abre.',
  },
}
// by kind of drawer: title only, summary, page with a game, page to read
const PALE = ['#bfcbc2', '#ef9a72', '#b8330f', '#1d6fa3']
const DARK = ['#3f5249', '#c98560', '#ea5426', '#58b0e0']
let INK = lightNow() === 'dark' ? DARK : PALE
let PAPER = lightNow() === 'dark' ? '#1d2420' : '#e7ece6'
const dim = () => lightNow() === 'dark'
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`)
const num = (n: number, L: Lang) => n.toLocaleString(L === 'en' ? 'en-US' : 'pt-BR')
const share = (a: number, b: number, L: Lang) => {
  const p = (a / b) * 100
  if (a && p < 0.05) return L === 'en' ? '&lt;0.1%' : '&lt;0,1%'
  return `${p.toLocaleString(L === 'en' ? 'en-US' : 'pt-BR', { maximumFractionDigits: p > 0 && p < 10 ? 1 : 0 })}%`
}
/** The kind of drawer the visitor lit; it survives a change of language. */
let lit = -1
const has = (l: Named[], lv: Level = 2) => l.filter((x) => x.lv >= lv).length

export function coverageView(): View {
  setHere(
    tr('See how much of the SCP Wiki the site already has. Point at a drawer to know which file it is, and open it.', 'Veja quanto da SCP Wiki o site já tem. Aponte para uma gaveta para saber de qual ficha ela é, e abra.'),
    tr('The buttons above the wall light up one kind of drawer at a time.', 'Os botões acima da parede acendem um tipo de gaveta por vez.'),
  )
  return room('cov', tr('What is already here', 'O que já tem no site'), (main, L, end) => {
    const t = T[L]
    const lists = { sites: places(), teams: forces(), groups: groups(), canons: canons() }
    const lus = sites.filter((s) => s.group === 'lus').length
    const list = (id: keyof typeof lists, h: string, p: string, extra = '') => {
      const l = lists[id]
      return `<section class="cov-l" id="cov-${id}" tabindex="-1"><h2>${h}</h2><p><b>${num(has(l), L)}</b> / ${num(l.length, L)}, ${share(has(l), l.length, L)}. ${p}${extra}</p>
        <ul>${l.map((x) => `<li class="cov-${x.lv}">${x.href ? `<a href="${x.href}"${x.world ? ` data-world="${x.world}"` : ''} lang="en">${esc(x.name)}</a>` : `<span lang="en">${esc(x.name)}</span>`}</li>`).join('')}</ul></section>`
    }
    const works: [keyof typeof WORKS, number][] = [['tales', 0], ['formats', PAPERS], ['jokes', 0], ['series', 0], ['explained', 0], ['proposals', 0]]
    const away = BRANCHES.filter((b) => b.code !== 'PT')
    const told = (l: typeof BRANCHES) => l.reduce((n, b) => n + (TOLD[b.code] ?? 0), 0)
    const sum = (l: typeof BRANCHES) => l.reduce((n, b) => n + b.total, 0)
    const long = (d: string) => new Date(`${d}T12:00`).toLocaleDateString(L === 'en' ? 'en-GB' : 'pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
    const row = (id: string, name: string, a: number, b: number, to = '', mid = 0) => `<tr><th scope="row">${to ? `<button type="button" data-to="${to}" aria-label="${name}. ${t.go.replace('{n}', '')}">${name}</button>` : name}</th>
      <td data-k="${id}">${num(a, L)}</td><td>${num(b, L)}</td><td class="cov-p"><b>${share(a, b, L)}</b><i aria-hidden="true"><s style="width:${((a + mid) / b) * 100}%"></s><u style="width:${(a / b) * 100}%"></u></i></td></tr>`

    main.innerHTML = `
      <div class="cov-top">
        <header><h1>${t.h}</h1><p>${t.lead}</p>
          <table class="cov-t"><thead><tr><th scope="col">${t.what}</th><th scope="col">${t.here}</th><th scope="col">${t.wiki}</th><th scope="col">${t.pct}</th></tr></thead>
          <tbody class="cov-files"></tbody><tbody>
            ${row('sites', t.nSites, has(lists.sites), lists.sites.length, 'sites')}
            ${row('teams', t.nTeams, has(lists.teams), lists.teams.length, 'teams', has(lists.teams, 1) - has(lists.teams))}
            ${row('groups', t.nGroups, has(lists.groups), lists.groups.length, 'groups', has(lists.groups, 1) - has(lists.groups))}
            ${row('canons', t.nCanons, has(lists.canons), lists.canons.length, 'canons')}
            ${row('tongues', t.rows.tongues, told(away), sum(away), 'tongues')}
            ${row('portuguese', t.rows.portuguese, TOLD.PT ?? 0, WORKS.portuguese, 'tongues')}
            ${works.map(([k, n]) => row(k, t.rows[k], n, WORKS[k], 'works')).join('')}
          </tbody></table>
        </header>
        <section class="cov-w" aria-label="${t.unit}">
          <p class="cov-u">${t.unit}</p>
          <div class="cov-k" role="group" aria-label="${t.what}">${([2, 3, 1, 0] as Drawer[]).map((k) => `<button type="button" class="cov-b" data-lv="${k}" aria-pressed="${k === lit}"><i style="background:${INK[k]}"></i><span><b data-n="${k}">…</b> ${[t.k0, t.k1, t.k2, t.k3][k]}</span></button>`).join('')}<span class="cov-b is-x"><i></i><span><b data-n="x">…</b> ${t.kx}</span></span><span class="cov-b is-z"><i></i><span><b data-n="z">…</b> ${t.kz}</span></span></div>
          <div class="cov-g"><ol aria-hidden="true">${Array.from({ length: 10 }, (_, i) => `<li>${i ? `${i}000` : '001'}</li>`).join('')}</ol>
            <div class="cov-c"><canvas tabindex="0" role="application" aria-label="${t.wall}" aria-describedby="cov-say"></canvas></div></div>
          <div class="cov-o" id="cov-say" role="status"><p>${t.load}…</p></div>
          <form class="cov-f"><label for="cov-in">${t.find}</label><input id="cov-in" inputmode="numeric" maxlength="8" autocomplete="off" placeholder="3008"><button type="submit">${t.findB}</button></form>
        </section>
      </div>
      ${list('sites', t.nSites, t.pSites, ` ${t.lus.replace('{n}', String(lus))}`)}
      ${list('teams', t.nTeams, t.pTeams)}
      ${list('groups', t.nGroups, t.pGroups)}
      ${list('canons', t.nCanons, t.pCanons)}
      <section class="cov-l" id="cov-tongues" tabindex="-1"><h2>${t.oH}</h2><p>${t.oP} ${told(BRANCHES) ? '' : t.oB.replace('{n}', num(sum(BRANCHES), L)).replace('{b}', String(BRANCHES.length))}</p>
        <div class="cov-tongues">${BRANCHES.map((b) => `<figure data-b="${b.code}"><figcaption><b>${b.name[L]}</b><span>${num(TOLD[b.code] ?? 0, L)} / ${num(b.total, L)}</span></figcaption>
          <p>${b.own ? `<a href="${b.list}" target="_blank" rel="noopener noreferrer" lang="${b.lang}" title="${t.oL}">${b.own}</a>` : `<a href="${b.list}" target="_blank" rel="noopener noreferrer">${new URL(b.list).host}</a>`}, ${t.oN.replace('{h}', b.how)}, ${b.code === 'INT' ? t.oI : t.oE.replace('{n}', num(b.english, L))}</p>
          <canvas role="img" aria-label="${b.name[L]}: ${num(TOLD[b.code] ?? 0, L)} / ${num(b.total, L)}"></canvas></figure>`).join('')}</div>
        <p class="cov-n">${t.oS.replace('{d}', long(READ_ON)).replace('{r}', long(BRANCHES.find((b) => b.code === 'RU')!.read))}</p></section>
      <section class="cov-l cov-works" id="cov-works" tabindex="-1"><h2>${t.wH}</h2><p>${t.wP}</p>
        <div class="cov-fields">${works.map(([k, n]) => `<figure data-w="${k}"><figcaption><b>${t.rows[k]}</b><span>${num(n, L)} / ${num(WORKS[k], L)}</span></figcaption><canvas role="img" aria-label="${t.rows[k]}: ${num(n, L)} / ${num(WORKS[k], L)}"></canvas></figure>`).join('')}</div></section>
      <p class="cov-src">${t.src.replace('{d}', long(READ_ON))}
        <a href="https://scp-wiki.wikidot.com/" target="_blank" rel="noopener noreferrer">SCP Wiki</a>, CC BY-SA 3.0.</p>`

    const $ = <E extends Element>(s: string) => main.querySelector<E>(s)!
    const wall = $<HTMLCanvasElement>('.cov-c canvas')
    const g = wall.getContext('2d')!
    const say = $<HTMLElement>('.cov-o')
    const byNum: (FileRow | undefined)[] = []
    // -1 is an open slot, -2 a number the wiki staff took out of use
    const lv = new Int8Array(10000).fill(-1)
    const gone = new Map(Object.entries(GONE).flatMap(([why, ids]) => ids.map((x) => [Number(x), why as keyof typeof GONE] as const)))
    for (const n of gone.keys()) lv[n] = -2
    let at = -1
    let only = lit
    let cell = 6
    let shelf = 5
    let shown = 1
    let raf = 0
    let dead = false
    const dpr = () => Math.min(3, window.devicePixelRatio || 1)
    const box = (n: number): [number, number] => [(n % 100) * cell, Math.floor(n / 100) * cell + Math.floor(n / 1000) * shelf]

    function draw() {
      const k = dpr()
      const gap = Math.max(1 / k, cell * 0.16)
      g.setTransform(k, 0, 0, k, 0, 0)
      g.clearRect(0, 0, wall.width, wall.height)
      for (let n = 1; n < 10000; n++) {
        const [x, y] = box(n)
        const l = lv[n]
        // the paint goes on from left to right, a little later on each shelf
        const wet = shown >= 1 || (n % 100) / 100 + Math.floor(n / 1000) * 0.06 + ((n * 7919) % 97) / 700 < shown * 1.75
        if (l === -2) { g.strokeStyle = '#48615a'; g.lineWidth = Math.max(1, cell * 0.16); const o = g.lineWidth / 2; g.strokeRect(x + o, y + o, cell - gap - o * 2, cell - gap - o * 2); continue }
        if (l < 0) { g.fillStyle = dim() ? '#2b352f' : '#d6ddd5'; g.fillRect(x + cell * 0.38, y + cell * 0.38, cell * 0.24, cell * 0.24); continue }
        g.globalAlpha = only >= 0 && only !== l ? 0.28 : 1
        g.fillStyle = wet ? INK[l] : dim() ? '#2d3932' : '#d3dbd3'
        g.fillRect(x, y, cell - gap, cell - gap)
      }
      g.globalAlpha = 1
      if (at > 0) {
        // the drawer pulled out of the wall
        const [x, y] = box(at)
        const s = Math.max(cell * 2.4, 15)
        const cx = Math.max(s / 2 + 2, Math.min(cell * 100 - s / 2 - 2, x + cell / 2))
        const cy = Math.max(s / 2 + 2, Math.min(wall.height / k - s / 2 - 4, y + cell / 2))
        g.fillStyle = 'rgb(20 48 42 / 0.35)'
        g.fillRect(cx - s / 2 - 1, cy - s / 2 + 2, s + 4, s + 3)
        g.fillStyle = '#fff'
        g.fillRect(cx - s / 2 - 2, cy - s / 2 - 2, s + 4, s + 4)
        g.fillStyle = lv[at] < 0 ? PAPER : INK[lv[at]]
        g.fillRect(cx - s / 2, cy - s / 2, s, s)
        g.fillStyle = lv[at] >= 2 || dim() ? '#fff' : '#14302a'
        g.fillRect(cx - s * 0.2, cy + s * 0.16, s * 0.4, Math.max(1.5, s * 0.1))
      }
    }
    function field(c: HTMLCanvasElement, total: number, mine: number) {
      const k = dpr()
      const cols = Math.max(1, Math.min(100, Math.floor(c.parentElement!.clientWidth / cell)))
      const rows = Math.ceil(total / cols)
      c.width = Math.round(cols * cell * k)
      c.height = Math.round(rows * cell * k)
      c.style.width = `${cols * cell}px`
      c.style.height = `${rows * cell}px`
      const q = c.getContext('2d')!
      q.scale(k, k)
      const gap = Math.max(1 / k, cell * 0.16)
      for (let i = 0; i < total; i++) {
        q.fillStyle = INK[i < mine ? 2 : 0]
        q.fillRect((i % cols) * cell, Math.floor(i / cols) * cell, cell - gap, cell - gap)
      }
    }
    function size() {
      const w = wall.parentElement!.clientWidth
      if (!w) return
      cell = w / 100
      shelf = Math.max(3, cell * 0.8)
      const h = cell * 100 + shelf * 9
      const k = dpr()
      wall.width = Math.round(w * k)
      wall.height = Math.round(h * k)
      wall.style.height = `${h}px`
      main.querySelector<HTMLElement>('.cov-g')!.style.setProperty('--cov-shelf', `${cell * 10 + shelf}px`)
      draw()
      for (const [k2, n] of works) field($<HTMLCanvasElement>(`[data-w="${k2}"] canvas`), WORKS[k2], n)
      for (const b of BRANCHES) field($<HTMLCanvasElement>(`[data-b="${b.code}"] canvas`), b.total, TOLD[b.code] ?? 0)
    }
    const id = (n: number) => String(n).padStart(3, '0')
    const coarse = matchMedia('(pointer: coarse)').matches
    function tell() {
      if (at < 0) { say.innerHTML = `<p>${coarse ? t.touch : t.only}</p>`; return }
      const f = byNum[at]
      const l = lv[at]
      say.innerHTML = f
        ? `<div><b>SCP-${f.id}</b> <span${L === 'en' || f.pt ? '' : ' lang="en"'}>${esc(titleOf(f, L))}</span><p>${f.cls >= 0 ? `${CLASSES[f.cls]}. ` : ''}${[t.s0, t.s1, t.s2, t.s3][l]}.</p></div><a href="${hrefOf(f.id)}">${l === 2 ? t.openP : l === 3 ? t.openR : t.open}</a>`
        : `<div><b>SCP-${id(at)}</b><p>${gone.has(at) ? t.gone[gone.get(at)!] : t.sx}.</p></div>`
    }
    function pick(n: number, sound = true) {
      if (n === at) return
      at = n
      if (sound && n > 0 && lv[n] > 0) tick()
      draw()
      tell()
    }
    const under = (e: PointerEvent) => {
      const r = wall.getBoundingClientRect()
      const x = Math.floor((e.clientX - r.left) / cell)
      const s = Math.floor((e.clientY - r.top) / (cell * 10 + shelf))
      const y = Math.floor((e.clientY - r.top - s * shelf) / cell)
      const n = Math.max(0, Math.min(99, y)) * 100 + Math.max(0, Math.min(99, x))
      if (!coarse || only >= 0 || lv[n] >= 2) return Math.max(1, n)
      // a finger covers dozens of drawers: it takes the nearest painted one, when there is one right beside it
      let best = Math.max(1, n)
      let far = 2.3
      for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) {
        const m = n + b * 100 + a
        if (m < 1 || m > 9999 || Math.abs((m % 100) - (n % 100)) > 2 || lv[m] < 1) continue
        const d = Math.hypot(a, b) - Math.min(2, lv[m]) * 0.4
        if (d < far) { far = d; best = m }
      }
      return best
    }
    let down = false
    wall.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || down) pick(under(e)) })
    wall.addEventListener('pointerdown', (e) => { down = true; if (e.pointerType !== 'mouse') pick(under(e)) })
    const up = () => (down = false)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    wall.addEventListener('click', (e) => {
      // with a finger, the first touch only shows; the button beside the name opens
      if ((e as PointerEvent).pointerType === 'touch') return
      pick(under(e as PointerEvent), false)
      if (at > 0 && byNum[at]) goPage(hrefOf(byNum[at]!.id))
    })
    wall.addEventListener('keydown', (e) => {
      const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -100, ArrowDown: 100 }[e.key]
      if (d) {
        e.preventDefault()
        let n = at < 0 ? 173 : at + d
        // with one kind lit, the arrows jump to the next drawer of that kind
        if (only >= 0 && Math.abs(d) === 1) while (n > 0 && n < 10000 && lv[n] !== only) n += d
        if (n > 0 && n < 10000) pick(n)
      } else if (e.key === 'Enter' && at > 0 && byNum[at]) goPage(hrefOf(byNum[at]!.id))
    })
    $<HTMLFormElement>('.cov-f').addEventListener('submit', (e) => {
      e.preventDefault()
      const n = Number(/\d+/.exec($<HTMLInputElement>('#cov-in').value)?.[0] ?? 0)
      if (n > 0 && n < 10000) { pick(n); if (coarse) say.scrollIntoView({ block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' }) }
      else say.innerHTML = `<p>${t.huh}</p>`
    })
    const ears = new AbortController()
    main.addEventListener('click', (e) => {
      const el = e.target as Element
      const b = el.closest<HTMLElement>('[data-lv]')
      if (b) {
        only = lit = only === Number(b.dataset.lv) ? -1 : Number(b.dataset.lv)
        main.querySelectorAll('[data-lv]').forEach((x) => x.setAttribute('aria-pressed', String(Number((x as HTMLElement).dataset.lv) === only)))
        draw()
      }
      const w = el.closest<HTMLElement>('[data-world]')
      if (w) setWorld(w.dataset.world as Parameters<typeof setWorld>[0])
      const to = el.closest<HTMLElement>('[data-to]')
      if (to) {
        const s = $<HTMLElement>(`#cov-${to.dataset.to}`)
        s.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
        s.focus({ preventScroll: true })
      }
    }, { signal: ears.signal })
    const ro = new ResizeObserver(size)
    ro.observe(wall.parentElement!)
    end(() => {
      dead = true
      ears.abort()
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    })

    loadFiles().then(({ rows }) => {
      if (dead) return
      const own = new Set(scps.filter((s) => s.route).map((s) => s.id))
      const seen = new Set<string>()
      const all = new Set<string>()
      const n = [0, 0, 0, 0]
      for (const f of rows) {
        const l: Drawer = own.has(f.id) ? 2 : toRead(f.id) ? 3 : hasShort(f.id) ? 1 : 0
        byNum[Number(f.id)] = f
        gone.delete(Number(f.id))
        lv[Number(f.id)] = l
        n[l]++
        for (const a of f.authors) { all.add(a); if (l) seen.add(a) }
      }
      $('.cov-files').innerHTML = row('page', t.rows.page, n[2], rows.length) + row('read', t.rows.read, n[3], rows.length) + row('short', t.rows.short, n[3] + n[2] + n[1], rows.length) + row('authors', t.rows.authors, seen.size, all.size)
      ;[0, 1, 2, 3].forEach((k) => ($(`[data-n="${k}"]`).textContent = num(n[k], L)))
      $('[data-n="x"]').textContent = num(9999 - rows.length - gone.size, L)
      $('[data-n="z"]').textContent = num(gone.size, L)
      tell()
      if (reducedMotion()) return draw()
      shown = 0
      const t0 = performance.now()
      const go = (now: number) => {
        shown = Math.min(1, (now - t0) / 1500)
        draw()
        if (shown < 1) raf = requestAnimationFrame(go)
      }
      raf = requestAnimationFrame(go)
    }).catch(() => { if (!dead) say.innerHTML = `<p>${t.fail}</p>` })
  })
}
