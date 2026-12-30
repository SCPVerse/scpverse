import { goPage, pageAt, playing } from './address'
import './styles/base.css'
import './styles/monitor.css'
import './styles/roof.css'
import './styles/lamp.css'
import './styles/page.css'
import './styles/menu.css'
import { createRouter, type View } from './router'
import { showGate, whenEntered } from './ui/gate'
import { bindSession } from './session'
import { interceptLinks } from './ui/channel'
import { bindMenu } from './ui/menu'
import { bindBeta } from './ui/beta'
import { bindSign } from './ui/sign'
import { bindTogether } from './ui/together'
import { placeSlips } from './ui/slips'
import { placeTrail } from './ui/trail-next'
import { placeEnvelope } from './ui/envelope'
import { bindGloss } from './ui/gloss'
import { bindApp } from './ui/app'
import { bindMicro } from './ui/micro'
import { bindTouch } from './ui/touch'
import { bindDrag } from './ui/drag'
import { bindCursor } from './ui/cursor'
import { bindTrace } from './ui/trace'
import { bindDelivery } from './views/pages/scp1296-stray'
import { getLang, onLang, t } from './i18n'
import { onCalm } from './ui/calm'
import { setFavicon } from './ui/insignia'

import { getNote, setNote, tab } from './store'
import { READS } from './data/reads'
import { rooms } from './data/rooms'
import './ui/front.css'
import { asks } from './ui/care-ask'
import type { Front } from './ui/front'
import type { GameView } from './ui/scp-page'
const params = new URLSearchParams(location.search)
const outlet = document.getElementById('app')!

let review = ['fim', 'cap', 'level', 'near', 'year'].some((k) => params.has(k))
// addresses that moved: old links still arrive
const moved = () => {
  if (pageAt() === '/games') return goPage('/rooms', true)
  // a number without its zeros, or written as the wiki does, is the same file: /scp/55, /scp/SCP-055
  const n = /^\/scp\/(?:scp-?)?0*(\d{1,4})\/?$/i.exec(pageAt())?.[1].padStart(3, '0')
  if (n && pageAt() !== `/scp/${n}`) return goPage(`/scp/${n}`, true)
  // links kept from before the covers: the end and the chapters are inside the game
  if (n && review && !playing() && covers[`/play/${n}`]) return ((review = false), goPage(`/play/${n}`, true))
  // only a page with a game has a /play
  if (n && playing() && !covers[`/play/${n}`]) goPage(`/scp/${n}`, true)
}

// every file src/views/pages/scpNNN.ts is the page of SCP-NNN; it loads on demand, with its own styles
const own = Object.fromEntries(
  Object.entries(import.meta.glob<{ view: () => View }>(['./views/pages/scp*.ts', '!./views/pages/scp*-*.ts'])).flatMap(([f, get]) => {
    const n = /scp(\d+)\.ts$/.exec(f)?.[1]
    return n ? [[`/scp/${n}`, () => get().then((m) => m.view())]] : []
  }),
)

// every file src/views/read/rNNN.ts is a page to read (src/ui/read-page.ts)
const read = Object.fromEntries(Object.entries(READS).map(([n, get]) => [`/scp/${n}`, () => get().then((m) => m.view())]))

// /prova/NNN: a page waiting for the owner's yes. Only while developing: the published site has no trials in it.
const trial = Object.fromEntries(
  Object.entries(import.meta.env.DEV ? import.meta.glob<{ view: () => View }>('./views/prova/pv*.ts') : {}).flatMap(([f, get]) => {
    const n = /pv(\w+)\.ts$/.exec(f)?.[1]
    return n ? [[`/prova/${n}`, () => get().then((m) => m.view())]] : []
  }),
)

// the versions that gave way, kept beside the new ones for as long as the owner may want to compare them
if (import.meta.env.DEV) {
  trial['/prova/orientacao-antiga'] = () => import('./views/first').then((m) => m.firstView())
  trial['/prova/mesa-antiga'] = () => import('./views/daily').then((m) => m.dailyView())
  trial['/prova/fio-antigo'] = () => import('./views/find-board').then((m) => m.boardView())
  trial['/prova/fim-antigo-173'] = () => import('./views/scp173').then((m) => m.scp173View())
  trial['/prova/fim-antigo-087'] = own['/scp/087']
  trial['/prova/fim-antigo-2295'] = own['/scp/2295']
  trial['/prova/prefere-antigo'] = () => import('./views/compare-prefer').then((m) => m.preferView())
}

// these three have an end of their own, wrapped around the page: the owner's yes came on 26/12/2026
Object.assign(own, {
  '/scp/173': () => import('./views/prova/pvfimestatua').then((m) => m.view()),
  '/scp/087': () => import('./views/prova/pvfimescada').then((m) => m.view()),
  '/scp/2295': () => import('./views/prova/pvfimurso').then((m) => m.view()),
})
// 28/12/2026: a page with a game opens at its cover (src/ui/front.ts), and the game is one step further, at /play/NNN.
/** SCP-2521 has no words and nobody remembers SCP-055: their first screen is the page itself. */
const PLAIN = ['2521', '055']
const fronts = import.meta.glob<{ front: Front }>('./views/front/f*.ts')
const covers = Object.fromEntries(Object.entries(own).flatMap(([at, game]) => {
  const n = at.slice(5)
  return PLAIN.includes(n) ? [[at, game]] : [
    // the styles have to arrive in this order: the common cover (above, with the site), the game, and then what this cover wears
    [at, async () => { const [v, m] = await Promise.all([game(), import('./ui/front')]); return m.frontView(n, v as GameView, (await fronts[`./views/front/f${n}.ts`]?.())?.front ?? {}) }],
    [`/play/${n}`, async () => { const [v, m] = await Promise.all([game(), import('./ui/front')]); return m.inGame(n, v) }],
  ]
}))
moved()
window.addEventListener('scpverse:go', moved)
const tapeOf = (id: string) => import('./views/tapes').then((m) => m.tapeView(id))

const router = createRouter(
  outlet,
  {
    // the pages to read come first, so a page with a game under the same number takes its place
    ...read,
    ...covers,
    ...trial,
    // the globe and its lists are heavy: whoever arrives by a direct link does not download them
    '/': () => import('./views/monitor').then((m) => m.monitorView({ alertNow: params.has('alert') })),
    '/watch': () => import('./views/watch').then((m) => m.watchView('')),
    '/watch/*': (code: string) => import('./views/watch').then((m) => m.watchView(code)),
    '/credits': () => import('./views/credits').then((m) => m.creditsView()),
    '/support': () => Promise.all([import('./views/support'), import('./data/support').then((m) => m.readWall())]).then(([m]) => m.supportView()),
    '/coverage': () => import('./views/coverage').then((m) => m.coverageView()),
    '/privacy': () => import('./views/privacy').then((m) => m.privacyView()),
    '/terms': () => import('./views/privacy').then((m) => m.termsView()),
    '/notice': () => Promise.all([import('./views/notice'), import('./data/support').then((m) => m.readWall(false))]).then(([m]) => m.noticeView()),
    '/contact': () => Promise.all([import('./views/contact'), import('./data/support').then((m) => m.readWall(false))]).then(([m]) => m.contactView()),
    '/archive': () => import('./views/archive').then((m) => m.archiveView()),
    '/night': () => import('./views/prova/pvarquivo').then((m) => m.view()),
    '/depot': () => import('./views/prova/pvachados').then((m) => m.view()),
    '/tale/bees': () => import('./views/prova/pvbees').then((m) => m.view()),
    // bespoke pages load on demand, each with its own styles
    '/cameras': () => import('./views/cameras').then((m) => m.camerasView()),
    '/file/*': (n) => import('./views/files').then((m) => m.fileView(n)),
    '/scp/*': (n) => import('./views/files').then((m) => m.fileView(n)),
    '/files': () => import('./views/files').then((m) => m.indexView()),
    '/mine': () => import('./views/files').then((m) => m.mineView()),
    '/first': () => import('./views/minute').then((m) => m.minuteView()),
    '/cleaning': () => import('./views/cleaning').then((m) => m.cleaningView()),
    '/clock-out': () => import('./views/shift-end').then((m) => m.shiftEndView()),
    '/tapes': () => import('./views/tapes').then((m) => m.shelfView()),
    '/tape/*': tapeOf,
    '/known': () => import('./views/known').then((m) => m.knownView()),
    '/words': () => import('./views/words').then((m) => m.wordsView()),
    '/foundation': () => import('./views/foundation').then((m) => m.foundationView()),
    '/taste': () => import('./views/find').then((m) => m.tasteView()),
    '/board': () => import('./views/prova/pvfio2').then((m) => m.view()),
    '/years': () => import('./views/find').then((m) => m.yearsView()),
    '/rooms': () => import('./views/rooms').then((m) => m.roomsView()),
    '/rooms/*': (f) => import('./views/walk').then((m) => m.walkView(f)),
    '/bench': () => import('./views/bench').then((m) => m.benchView()),
    '/site/43': () => import('./views/site43').then((m) => m.site43View()),
    '/dispatch': () => import('./views/dispatch').then((m) => m.dispatchView()),
    '/owners': () => import('./views/owners').then((m) => m.ownersView()),
    '/seized': () => import('./views/seized').then((m) => m.seizedView()),
    '/second': () => import('./views/second').then((m) => m.secondView()),
    '/second/*': (n: string) => import('./views/second').then((m) => m.secondView(n)),
    '/daily': () => import('./views/prova/pvcaso').then((m) => m.view()),
    '/shift': () => import('./views/shift').then((m) => m.shiftView()),
    '/create': () => import('./views/create').then((m) => m.createView()),
    '/trails': () => import('./views/trails').then((m) => m.trailsView()),
    '/trails/*': (id) => import('./views/trails').then((m) => m.trailsView(id)),
    '/timeline': () => import('./views/timeline').then((m) => m.timelineView()),
    '/compare': () => import('./views/prova/pvcasa').then((m) => m.view()),
    '/compare/*': (ab) => import('./views/compare').then((m) => m.compareView(ab)),
    '/mtf': () => import('./views/mtf').then((m) => m.mtfView()),
    '/mtf/*': (id) => import('./views/mtf').then((m) => m.mtfView(id)),
    '/factions': () => import('./views/factions').then((m) => m.factionsView()),
    '/factions/*': (id) => import('./views/factions').then((m) => m.factionsView(id)),
  },
  '/',
  () => import('./views/lost').then((m) => m.lostView()),
  // S35: where the visitor stopped. `half`: past the first screen and not at the end, so there is something to go back to
  (p, y) => {
    if (/^\/(scp|file|play)\//.test(p)) setNote('last', { p, y, half: y > innerHeight * 0.4 && (y + innerHeight) / document.documentElement.scrollHeight < 0.85 })
    const been = getNote<Record<string, number>>('been', {})
    setNote('been', { ...been, [p]: (been[p] ?? 0) + 1 })
  },
  // a page with a heavy theme asks first (src/ui/care.ts): its cover, its game and its tape
  (p) => {
    const id = /^\/(?:scp|play|tape)\/(\d+)$/.exec(p)?.[1]
    return id && asks(id) ? () => import('./ui/care').then((m) => m.careView(id, () => {
      // on a small screen the button is down the page: the file behind it still opens at the top
      window.scrollTo(0, 0)
      router.remount()
    })) : undefined
  },
)

// Each page says what it is, as the file made at build does (tools/pages.ts): a search reads the page after the site has run.
const setMeta = () => {
  const at = pageAt().replace(/^\/play\//, '/scp/')
  const line = at === '/' ? '' : (router.line() ?? rooms.find((r) => r.href === at)?.line[getLang()].concat('.'))
  document.querySelector('meta[name="description"]')?.setAttribute('content', line || t().meta.description)
  router.refreshTitle()
}
window.addEventListener('scpverse:page', setMeta)
// /words#keter opens at the word, also from inside the same page
const toSpot = () => {
  const id = location.hash.slice(1)
  if (id && !id.startsWith('/')) window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' }))
}
window.addEventListener('scpverse:page', toSpot)
window.addEventListener('scpverse:go', toSpot)
onLang(setMeta)

onCalm(() => router.remount())

interceptLinks()
bindMenu()
bindBeta()
bindDrag()
bindGloss()
bindApp()
bindMicro()
bindTouch()
bindCursor()
bindTrace()
bindDelivery()
router.start()
setMeta()
showGate(params.get('gate') === 'off', params.get('gate') === 'on')
bindSession(whenEntered())
bindSign()
bindTogether()
window.addEventListener('scpverse:page', () => { void placeSlips(); void placeTrail(); void placeEnvelope() })
onLang(() => window.setTimeout(() => { document.querySelector('.slp')?.remove(); void placeSlips(); void placeTrail(); void placeEnvelope() }))
// SCP-096 keeps coming after a reload; the module only loads when it is needed
if (tab.get('scpverse.096')) void import('./ui/chase').then((m) => m.resumeChase())

// I3: the tab icon is the Foundation logo (amber; red while an alert is on).
setFavicon(false)
