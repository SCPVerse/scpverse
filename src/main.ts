import { goPage, pageAt } from './address'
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
import { bindGloss } from './ui/gloss'
import { bindApp } from './ui/app'
import { bindMicro } from './ui/micro'
import { bindTouch } from './ui/touch'
import { bindDrag } from './ui/drag'
import { bindCursor } from './ui/cursor'
import { bindTrace } from './ui/trace'
import { bindDelivery } from './views/pages/scp1296-stray'
import { onLang, t } from './i18n'
import { onCalm } from './ui/calm'
import { setFavicon } from './ui/insignia'

import { getNote, setNote, tab } from './store'
import { READS } from './data/reads'
const params = new URLSearchParams(location.search)
const outlet = document.getElementById('app')!

// addresses that moved: old links still arrive
const moved = () => {
  if (pageAt() === '/games') return goPage('/rooms', true)
  // a number without its zeros, or written as the wiki does, is the same file: /scp/55, /scp/SCP-055
  const n = /^\/scp\/(?:scp-?)?0*(\d{1,4})\/?$/i.exec(pageAt())?.[1].padStart(3, '0')
  if (n && pageAt() !== `/scp/${n}`) goPage(`/scp/${n}`, true)
}
moved()
window.addEventListener('scpverse:go', moved)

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
  trial['/prova/mesa-antiga'] = () => import('./views/daily').then((m) => m.dailyView())
  trial['/prova/fio-antigo'] = () => import('./views/find-board').then((m) => m.boardView())
  trial['/prova/fim-antigo-173'] = () => import('./views/scp173').then((m) => m.scp173View())
  trial['/prova/fim-antigo-087'] = own['/scp/087']
  trial['/prova/fim-antigo-2295'] = own['/scp/2295']
  trial['/prova/prefere-antigo'] = () => import('./views/compare-prefer').then((m) => m.preferView())
}

const router = createRouter(
  outlet,
  {
    // the pages to read come first, so a page with a game under the same number takes its place
    ...read,
    ...own,
    ...trial,
    // the globe and its lists are heavy: whoever arrives by a direct link does not download them
    '/': () => import('./views/monitor').then((m) => m.monitorView({ alertNow: params.has('alert') })),
    '/watch': () => import('./views/watch').then((m) => m.watchView('')),
    '/watch/*': (code: string) => import('./views/watch').then((m) => m.watchView(code)),
    // these three have an end of their own, wrapped around the page: the owner's yes came on 26/12/2026
    '/scp/173': () => import('./views/prova/pvfimestatua').then((m) => m.view()),
    '/scp/087': () => import('./views/prova/pvfimescada').then((m) => m.view()),
    '/scp/2295': () => import('./views/prova/pvfimurso').then((m) => m.view()),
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
    '/first': () => import('./views/first').then((m) => m.firstView()),
    '/tapes': () => import('./views/tapes').then((m) => m.shelfView()),
    '/tape/*': (id: string) => import('./views/tapes').then((m) => m.tapeView(id)),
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
  // S35: where the visitor stopped
  (p, y) => {
    if (/^\/(scp|file)\//.test(p)) setNote('last', { p, y })
    const been = getNote<Record<string, number>>('been', {})
    setNote('been', { ...been, [p]: (been[p] ?? 0) + 1 })
  },
)

const setMeta = () => {
  document.querySelector('meta[name="description"]')?.setAttribute('content', t().meta.description)
  router.refreshTitle()
}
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
showGate(params.get('gate') === 'off')
bindSession(whenEntered())
bindSign()
bindTogether()
window.addEventListener('scpverse:page', () => void placeSlips())
onLang(() => window.setTimeout(() => { document.querySelector('.slp')?.remove(); void placeSlips() }))
// SCP-096 keeps coming after a reload; the module only loads when it is needed
if (tab.get('scpverse.096')) void import('./ui/chase').then((m) => m.resumeChase())

// I3: the tab icon is the Foundation logo (amber; red while an alert is on).
setFavicon(false)
