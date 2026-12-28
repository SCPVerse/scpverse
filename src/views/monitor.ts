// Home: the Earth monitor (Sala de Operações).
import { goPage } from '../address'
import { reducedMotion } from '../ui/calm'
import { gsap } from 'gsap'
import { fill, getLang, onLang, t, applyI18n, type Lang } from '../i18n'
import { setWorld, world, worlds, type World } from '../data/realities'
import { relays, sites, LUS_PAGE, MAIN_PAGE, type Site } from '../data/sites'
import { CLASS_NAME, className, hrefOf, live, type ObjClass, type Scp, sealOf } from '../data/scps'
import { CHECKED, sightings, type Sighting } from '../data/sightings'
import { yuleNight, yuleNow } from '../data/yule'
import { getMine, getNote, setNote, tab } from '../store'
import { addCase, ARRIVED, CARGO, cases, counted, dealKind, dueCase, dueTale, FORCED, FREQ, freq, isLate, LATE, setFreq, taleOf, tellCase, turnPage, wait, x, type Case, type Kind, type TaleId, type Text, type Tone } from '../data/alerts'
import type { Pick } from '../data/profile'
import { galleryUrl, insignias } from '../data/insignias'
import { mountGlobe, SIGNAL, type GlobeCtl } from './globe'
import { mountGlobeFx } from './globe-fx'
import { lightNow, onLight } from '../ui/light'
import { rooms } from '../data/rooms'
import { apart, mountGlobeLive, type Live, type Mark } from './globe-live'
import type { Running, Sig } from './monitor-kinds'
import { internFace, person } from '../ui/intern'
import { backFrom, GLOBE } from '../ui/intern-globe'
import { icons } from '../ui/icons'
import { chime, diveSound, hush, note, playUi, setScene, siren, telexTick, tick } from '../audio/sound'
import { purrFor } from './pages/scp529-sound'
import { topbar, bindTopbar } from '../ui/topbar'
import { blinkTo } from '../ui/transition'
import { channelTo } from '../ui/channel'
import { variant } from '../variants'
import { MICRO, syncSeg } from '../ui/micro'
import { whenEntered } from '../ui/gate'
import { cap } from '../ui/captions'
import { alertBrand, sealSvg, stampIn } from '../ui/insignia'
import '../styles/find.css'
import { onSession, session } from '../session'
import type { View } from '../router'

const pad = (n: number, l = 2) => String(Math.floor(n)).padStart(l, '0')
const utc = (d = new Date()) => `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
const fmtLat = (v: number) => `${Math.abs(v).toFixed(2).padStart(5, '0')}° ${v >= 0 ? 'N' : 'S'}`
const fmtLon = (v: number) => `${Math.abs(v).toFixed(2).padStart(6, '0')}° ${v >= 0 ? 'E' : 'W'}`
const MTFS = ['Epsilon-11', 'Nu-7', 'Eta-10', 'Tau-5', 'Lambda-5', 'Beta-7']

// Taste variations, round 2 (see src/variants.ts and MELHORIAS.md).
const DIVE = variant('dive', ['a', 'b', 'c'] as const, 'a') // N1: a fall + dark landing · b fall + static · c the old blink
const LOCK = variant('lock', ['a', 'b', 'c'] as const, 'a') // 11: a corners · b corners + crosshair · c none
const TELEX = variant('telex', ['a', 'b', 'c'] as const, 'a') // 14: a typed in place · b paper tape · c the old wipe
const FRAME = variant('frame', ['a', 'b'] as const, 'a') // 15: a whole screen · b only the stage
const SIREN = variant('siren', ['a', 'b', 'c'] as const, 'b') // 15: a two-tone · b wail · c klaxon
// 13: each object class has its own alert. SCP-173 is Euclid; ?alertclass=safe|keter previews the others.
const CLASS_PREVIEW = new URLSearchParams(location.search).get('alertclass')
const PREVIEW = (['safe', 'euclid', 'keter'] as const).find((c) => c === CLASS_PREVIEW)
const FOUND: Record<ObjClass, string> = { safe: 'alert.foundSafe', euclid: 'alert.found', keter: 'alert.foundKeter' }
// S7: the line that sells the file. a the measured hook · b the older teaser
const HOOK = variant('hook', ['a', 'b'] as const, 'a')
// S23: the facility list. a two tabs, opening on the Lusophone one in Portuguese · b one long list
const FAC = variant('fac', ['a', 'b'] as const, 'a')
/** ?alert=4666 fires that file first (?alert=now keeps meaning SCP-173). */
const FIRST = new URLSearchParams(location.search).get('alert')
/** ?alert= names a file (or now, wiki, today), and not a kind of alert or a story. */
const NAMED = !!FIRST && !FORCED.kind && !FORCED.tale && !FORCED.later
/** Easy to walk into without knowing anything. */
const DOORS = ['173', '999', '914', '294', '087', '426', '3008', '2295', '1762', '330', '348', '662']
/** The files of ours in the last alerts, latest first, kept between visits: a short visit must not always meet the same ones. */
const lately = () => getNote<string[]>('mon.last', [])
const shown = (s: Scp) => {
  if (live.some((l) => l.id === s.id)) setNote('mon.last', [s.id, ...lately().filter((id) => id !== s.id)].slice(0, 30))
}
/** The order alerts come in: SCP-173 opens the show, except on SCP-4666's nights after dark. Whatever came lately goes to the
 *  end, the oldest first; and a newcomer is always met by one of the doors. */
function alertQueue(): Scp[] {
  const inWindow = (s: Scp) => s.id !== '4666' || !!yuleNight()
  // Without a profile yet (src/data/profile.ts), a newcomer meets the easy classics first.
  const isNew = !Object.keys(getMine().seen).length
  const last = lately()
  const pull = new Map(live.map((s) => [s.id, last.includes(s.id) ? last.indexOf(s.id) - 99 : s.id === '173' ? 3 : Math.random() + (isNew && DOORS.includes(s.id) ? 1 : 0)]))
  const q = live.filter(inWindow).sort((a, b) => pull.get(b.id)! - pull.get(a.id)!)
  const toFront = (id: string, at: number) => q.splice(at, 0, ...q.splice(q.findIndex((s) => s.id === id), 1))
  if (isNew && !DOORS.includes(q[0].id)) toFront(q.find((s) => DOORS.includes(s.id))!.id, 0)
  const h = new Date().getHours()
  if (yuleNight() && !last.includes('4666')) toFront('4666', isNew ? 3 : h >= 17 || h < 6 ? 0 : 1)
  // S33: every other signal is something real that happened on the wiki
  const news = [...sightings].sort(() => Math.random() - 0.5)
  if (FIRST === 'wiki') return [...news, ...q]
  for (let i = 1; news.length && i <= q.length; i += 2) q.splice(i, 0, news.pop()!)
  const first = live.find((s) => s.id === (FIRST === 'now' ? '173' : FIRST))
  return first ? [first, ...q.filter((s) => s !== first)] : q
}
/** M7: the note about the orientation is only for somebody who has not been anywhere yet. */
/** What the monitor says that is not in the dictionary (src/i18n): all of it belongs to this screen alone. */
const T = {
  often: x('Signals:', 'Sinais:'), rare: x('few', 'poucos'), normal: x('the usual', 'o normal'), busy: x('many', 'muitos'), none: x('none', 'nenhum'),
  oftenTip: x('How many signals reach the globe.', 'Quantos sinais chegam ao globo.'),
  send: x('Send a team', 'Mandar uma equipe'), jot: x('Just log it', 'Só registrar'), sent: x('{mtf} is on its way to SCP-{id}', '{mtf} a caminho do SCP-{id}'), there: x('{mtf} arrived. SCP-{id} is under watch', '{mtf} chegou. SCP-{id} sob vigilância'),
  you: x('You sent {mtf}', 'Você mandou a {mtf}'), jotted: x('You logged it and moved on', 'Você registrou e seguiu em frente'), open: x('Open {t}', 'Abrir {t}'), go: x('Show on the globe: {t}', 'Mostrar no globo: {t}'),
  star: x('The extra light', 'A luz que sobra'), fly: x('Firefly', 'Vaga-lume'), cat: x('The cat. Stroke it', 'O gato. Fazer carinho'), old: x('Open case', 'Caso aberto'), purr: x('Purring', 'Ronronar'), kind: { call: x('Phone call', 'Ligação'), cam: x('Camera', 'Câmera'), fax: x('Fax', 'Fax'), team: x('Task force', 'Força-tarefa'), silence: x('A Site went silent', 'Um Site em silêncio') },
  st: { call: x('Field line', 'Linha de campo'), cam: x('Unknown camera', 'Câmera desconhecida'), fax: x('Fax arriving', 'Fax chegando'), team: x('Team waiting', 'Equipe esperando'), silence: x('No answer', 'Sem resposta') },
}
const KNOB = '<svg class="mon-knob" viewBox="0 0 40 40" aria-hidden="true"><path class="kn-m" d="M8.7 31.3A16 16 0 0 1 5.5 13.3M13.3 5.5A16 16 0 0 1 26.7 5.5M34.5 13.3A16 16 0 0 1 31.3 31.3" /><circle class="kn-b" cx="20" cy="20" r="12"/><path class="kn-n" d="M20 18V9.5"/></svg>'
const CAT = '<svg viewBox="0 0 120 62" aria-hidden="true"><g class="ct-b"><path d="M14 58q-8-32 28-38 34-5 54 12 14 13 9 26z"/></g><path class="ct-t" d="M100 54q14 4 12-6-2-9-13-8" /><path class="ct-h" d="M12 58q-8-10-2-22l-2-14 11 7q8-3 16 0l10-8-1 15q7 12-3 22z"/><path class="ct-e" d="M16 44q3 3 7 0M31 44q3 3 7 0"/><path class="ct-o" d="M17 41a3 3 0 1 0 6 0 3 3 0 1 0-6 0M31 41a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/><path class="ct-n" d="M25.500 48.500h3.600l-1.800 2z"/><g class="ct-bowl"><path d="M-26 48h26l-4 11h-18z"/><path class="ct-fish" d="M-22 47q8-8 15-1l5-4v8l-5-3z"/></g><g class="ct-badge"><path d="M20 53h15v9h-15z"/><path class="ct-in" d="M22.500 55.500h4v4h-4zM28.500 56h4.500M28.500 59h4.500"/></g></svg>'
const isFirstDay = () => !getNote('first.step', 0) && !Object.keys(getMine().seen).length && Object.keys(getNote<Record<string, number>>('been', {})).filter((p) => p !== '/').length < 3
const TIP = variant('tip', ['a', 'b'] as const, 'a') // 3: a name, place and coordinates · b name only

function ringSvg(): string {
  let ticks = ''
  for (let i = 0; i < 360; i += 5) {
    const long = i % 30 === 0
    const a = (i * Math.PI) / 180
    const r2 = long ? 0.47 : 0.486
    const x1 = 0.5 + Math.sin(a) * 0.5
    const y1 = 0.5 - Math.cos(a) * 0.5
    const x2 = 0.5 + Math.sin(a) * r2
    const y2 = 0.5 - Math.cos(a) * r2
    ticks += `<line x1="${x1.toFixed(4)}" y1="${y1.toFixed(4)}" x2="${x2.toFixed(4)}" y2="${y2.toFixed(4)}" class="${long ? 'tk-l' : 'tk'}"/>`
    if (long) {
      const lx = 0.5 + Math.sin(a) * 0.452
      const ly = 0.5 - Math.cos(a) * 0.452
      ticks += `<text x="${lx.toFixed(4)}" y="${ly.toFixed(4)}" transform="rotate(${i} ${lx.toFixed(4)} ${ly.toFixed(4)})">${String(i).padStart(3, '0')}</text>`
    }
  }
  // On a dense screen the dial that turns is a picture of its own: the graphics card turns it, instead of 84 marks drawn again
  // sixty times a second. With one pixel per point the marks are drawn in place, where turning a picture would blur them.
  const own = devicePixelRatio >= 2
  return `${own ? `<svg class="ring" viewBox="0 0 1 1" aria-hidden="true" data-turn style="will-change: transform; overflow: hidden">${ticks}</svg>` : ''}<svg class="ring" viewBox="0 0 1 1" aria-hidden="true">
    ${own ? '' : `<g class="ring-rot" data-turn>${ticks}</g>`}
    <circle cx="0.5" cy="0.5" r="0.4985" class="ring-c"/>
    <circle cx="0.5" cy="0.5" r="0.436" class="ring-c2"/>
    <path d="M0.5 0.028 L0.491 0.008 L0.509 0.008 Z" class="ring-idx"/>
  </svg>`
}

/** H1: the sky over the Site and its hills. The colours are in roof.css. */
const SKY = `<div class="mon-sky" aria-hidden="true"><svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice"><g class="es"><path d="M0 441h.01M1050 255h.01M474 360h.01M1087 260h.01M985 305h.01M538 339h.01M1005 25h.01M984 224h.01M1328 387h.01M1329 330h.01M927 277h.01M1313 436h.01M1050 421h.01M807 244h.01M956 443h.01M1242 304h.01M913 247h.01M727 330h.01M1019 120h.01M1144 421h.01M159 393h.01M221 37h.01M658 284h.01M198 442h.01M1273 427h.01M1274 435h.01M1096 132h.01M109 0h.01M1067 234h.01M990 114h.01M538 429h.01M4 438h.01M917 442h.01M30 432h.01M270 464h.01M814 326h.01M75 369h.01M1009 342h.01M158 441h.01M188 330h.01M1271 413h.01M1429 458h.01M1101 201h.01M357 349h.01M506 298h.01" stroke="#fff1dc" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M1262 330a46 46 0 1 0 40 72 38 38 0 0 1-40-72z" fill="#ffe3b0"/></g><g class="cl"><path d="M330 470q14-38 58-30 26-34 70-8 50-4 52 38zM1130 330q14-38 58-30 26-34 70-8 50-4 52 38zM1010 120q10-26 40-20 18-22 48-4 34-2 36 24z"/></g><path class="m1" d="M0 640L210 440 330 540 470 400 700 640V900H0zM860 660L1100 430 1230 540 1330 450 1440 540V900H860z"/><path class="m2" d="M0 700Q260 590 560 690T1100 680 1440 650V900H0z"/></svg></div>`
const PED = '<div class="roof-ped" aria-hidden="true"><svg viewBox="0 0 600 80" preserveAspectRatio="none"><path d="M150 80Q170 18 300 18T450 80z" fill="var(--frame)"/><path d="M190 60h220v20H190z" fill="var(--wall)"/></svg></div>'
/** The rooms right under the roof. Their drawings are the ones of O Sítio and arrive after the globe. */
const UNDER = ['dispatch', 'cameras', 'shift', 'daily', 'bench']

export function monitorView(opts: { alertNow: boolean }): View {
  const reduced = reducedMotion()
  // P3: whoever came in by "my first day" meets the globe with one signal and one button; the rest arrives after it
  const door = getNote<{ id?: string; to?: string; wait?: number; stops?: string[]; day?: number }>('trail.now', {})
  const seenN = Object.keys(getMine().seen).length
  /** The next stop of the trail that was chosen, and the first files of somebody new: until the third, only files come in. */
  const stop = door.wait ? undefined : door.stops?.find((id) => !getMine().seen[id])
  const green = (getNote('first.step', 0) > 0 || !!door.wait || !!door.day) && seenN < 3
  let fresh = !!door.wait && !FIRST && !FORCED.kind && !FORCED.tale && !FORCED.later
  // C2: the intern comes up with whoever took the first day, while there is a trail to walk or until the third file
  const seenAll = Object.entries(getMine().seen)
  const lastId = seenAll.sort((a, b) => b[1].at - a[1].at)[0]?.[0]
  const bye = !green && !door.id && getNote('first.step', 0) > 0 && seenN < 6 && !getNote('first.bye', 0)
  // he is a visit, not a fixture: one line for the first signal, one for each file they come back from, one goodbye. Then he goes
  const topic = bye ? 'bye' : lastId ?? 'start'
  const told = getNote<string[]>('first.said', [])
  let guide = getNote('first.step', 0) > 0 && (green || bye || (!!door.id && !!door.day)) && !told.includes(topic)
  if (bye) setNote('first.bye', 1)
  const root = document.createElement('div')
  // an old visitor who takes the first day again gets the signal, and keeps the room
  const bare = fresh && !seenN
  root.className = `mon${bare ? ' is-first' : ''}${green ? ' is-green' : ''}`
  root.innerHTML = `
    ${SKY}${topbar('monitor')}
    <main class="mon-main" id="main" tabindex="-1">
      <section class="mon-stage" aria-labelledby="stage-h">
        <div class="mon-t"><h1 id="stage-h" data-i18n="monitor.heading"></h1><p class="mon-p" data-i18n="monitor.${fresh ? 'firstP' : 'roof'}"></p>${guide ? `<div class="mon-say">${internFace(bye ? 'glad' : 'calm')}<q class="mon-q"></q></div>` : ''}${stop ? `<a class="mon-day1" href="/scp/${stop}"><span data-i18n="monitor.stop"></span>&nbsp;<span class="mon-id">SCP-${stop}</span></a>` : door.day && door.stops ? `<a class="mon-day1 mon-out" href="/clock-out"></a>` : !fresh && isFirstDay() ? '<a class="mon-day1" href="/first" data-i18n="monitor.day1"></a>' : ''}</div>
        ${PED}
        <div class="stage" role="img" data-i18n-aria="monitor.globeLabel">
          <div class="ring-wrap" aria-hidden="true">${ringSvg()}</div>
          <i class="blip" aria-hidden="true" hidden>096</i>
          <div class="overlay" aria-hidden="true">
            <svg class="leader"><polyline points=""/></svg>
            <div class="ping"><i></i><i></i><i></i></div>
            <div class="lock lock-${LOCK}"><i></i><i></i><i></i><i></i><b class="lock-x"></b><b class="lock-y"></b><span class="lock-l" data-i18n="alert.locked"></span></div>
            <div class="site-tip" hidden></div>
            <div class="mon-look" hidden></div>
            <div class="tunnel"></div>
            ${FRAME === "b" ? "<div class=\"alarm-frame frame-b\"></div>" : ""}
          </div>
        </div>
        <div class="stage-ui">
          <div class="seg" role="group" data-i18n-aria="monitor.viewLabel">
            <button type="button" class="seg-b is-on" data-view="globe" aria-pressed="true">${icons.globe}<span data-i18n="monitor.viewGlobe"></span></button>
            <button type="button" class="seg-b" data-view="flat" aria-pressed="false">${icons.flat}<span data-i18n="monitor.viewFlat"></span></button>
          </div>
          <button type="button" class="ghost-b rot-b"></button>
          <button type="button" class="ghost-b often-b"></button>
          <p class="often-p" hidden></p>
          <button type="button" class="ghost-b wld-b" aria-expanded="false" aria-controls="wld"></button>
        </div>
                <div class="wld" id="wld" role="dialog" aria-modal="false" aria-labelledby="wld-h" tabindex="-1" hidden>
        </div>
        <div class="alert${TELEX === 'b' ? ' is-paper' : ''}" hidden>
          <div class="alert-h"><span class="alert-dot" aria-hidden="true"></span><span class="alert-found"></span><span class="alert-time"></span></div>
          <div class="alert-body">
            <img class="alert-pic" alt="" width="640" height="400" hidden />
            <span class="alert-seal" aria-hidden="true"></span>
            <p class="wiki-stamp"><span data-i18n="alert.wikiStamp"></span><small class="wiki-day"></small></p>
            ${HOOK === 'a' ? '<p class="alert-teaser is-lead"></p>' : ''}
            <p class="alert-item"></p>
            <p class="alert-class"></p>
            <p class="alert-at"></p>
            ${HOOK === 'b' ? '<p class="alert-teaser"></p>' : ''}
            <p class="alert-why" hidden></p>
            <div class="alert-actions">
              <button type="button" class="btn btn-alert alert-open"><span data-i18n="alert.open"></span>${icons.arrow}</button>
              <button type="button" class="ghost-b alert-send"></button>
              <button type="button" class="ghost-b alert-dismiss"></button>
              <button type="button" class="ghost-b alert-no" data-i18n="alert.notMine" hidden></button>
            </div>
          </div>
        </div>
        ${guide || bare ? `<div class="mon-new"><q class="mon-q"></q><svg viewBox="-40 0 700 700" aria-hidden="true">${person({ face: bare || bye ? 'glad' : 'calm' })}</svg></div>` : ''}
        <section class="sig" hidden></section>
        <button type="button" class="mon-cat" hidden>${CAT}</button>
        <button type="button" class="marker-hit" hidden><span class="marker-seal" aria-hidden="true"></span></button>
      </section>

      <div class="roof"><a class="roof-d" href="/rooms"><span data-i18n="monitor.down"></span>${icons.arrow}</a>
      <nav class="roof-r" data-i18n-aria="nav.rooms">${UNDER.map((k) => `<a href="/${k}" data-under="${k}"><span></span></a>`).join('')}</nav>
      <div class="roof-f">
      <section class="panel mon-log" aria-labelledby="log-h">
        <header class="panel-h"><h2 id="log-h" data-i18n="monitor.log"></h2><span class="panel-code" aria-hidden="true">LOG·01</span></header>
        <ol class="log" role="log" aria-live="off"></ol>
        <p class="panel-note" data-i18n="monitor.logNote"></p>
      </section>

      <aside class="mon-side">
        <section class="panel" aria-labelledby="sites-h">
          <header class="panel-h"><h2 id="sites-h"></h2><span class="panel-code fac-code" aria-hidden="true"></span></header>
          ${FAC === 'a' ? `<div class="seg fac-seg" role="group" data-i18n-aria="monitor.groupLabel">
            <button type="button" class="seg-b" data-group="main"><span data-i18n="monitor.groupMain"></span></button>
            <button type="button" class="seg-b" data-group="lus"><span data-i18n="monitor.groupLus"></span></button>
          </div>` : ''}
          <ul class="sites"></ul>
          <p class="panel-note sites-note"></p>
        </section>
        <section class="panel" aria-labelledby="stat-h">
          <header class="panel-h"><h2 id="stat-h" data-i18n="monitor.status"></h2><span class="panel-code" aria-hidden="true">SYS·00</span></header>
          <dl class="stats">
            <div><dt data-i18n="monitor.statSignals"></dt><dd class="st-signals">0000</dd></div>
            <div><dt data-i18n="monitor.statUptime"></dt><dd class="st-uptime">00:00:00</dd></div>
            <div><dt class="st-k"></dt><dd class="st-v"></dd></div>
            <div class="st-duty" hidden><dt></dt><dd></dd></div>
          </dl>
        </section>
      </aside>
      </div></div>
    </main>
    ${FRAME === "a" ? "<div class=\"alarm-frame frame-a\" aria-hidden=\"true\"></div>" : ""}
    <footer class="mon-foot">
      <span class="foot-coord"><span data-i18n="monitor.lat"></span> <b class="c-lat">00.00° N</b></span>
      <span class="foot-coord"><span data-i18n="monitor.lon"></span> <b class="c-lon">000.00° E</b></span>
      <span class="foot-state"><span class="led" aria-hidden="true"></span><span class="st-word" data-i18n="monitor.waiting"></span></span>
      <span class="foot-note" data-i18n="common.fanNote"></span>
      <a class="foot-link" href="/cameras" data-i18n="common.cameras"></a>
      <a class="foot-link" href="/archive" data-i18n="common.archive"></a>
      <a class="foot-link" href="/credits" data-i18n="common.credits"></a>
    </footer>
    <div class="sr-only announce" aria-live="polite"></div>
  `
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector(s) as T
  /** How many people have the site open now. The server only says it from five on. */
  const duty = () => {
    const n = session().duty
    const row = $('.st-duty')
    row.hidden = !n
    row.querySelector('dt')!.textContent = getLang() === 'en' ? 'On duty now' : 'De plantão agora'
    row.querySelector('dd')!.textContent = n ? String(n).padStart(2, '0') : ''
  }
  const announce = $('.announce')
  const stage = $('.stage')
  const stageSection = $('.mon-stage')
  const log = $('.log')
  const alertBox = $('.alert')
  const markerHit = $<HTMLButtonElement>('.marker-hit')
  const ping = $('.ping')
  const leader = $('.leader polyline')
  const ringRot = $<SVGElement>('[data-turn]')
  const rotB = $<HTMLButtonElement>('.rot-b')
  const lock = $('.lock')
  const tunnel = $('.tunnel')
  const frame = $('.alarm-frame')
  let diving = false
  const tip = $('.site-tip')
  let hot: string | null = null
  let fx: ReturnType<typeof mountGlobeFx> | null = null
  let lit: Live | null = null
  let W = world()
  let stopTyping: (() => void) | null = null
  let globe: GlobeCtl | null = null
  let alertOn = false
  /** The visitor is on another page: whatever was still moving here must not bring them back, or make a sound. */
  let gone = false
  let signals = 0
  const started = Date.now()
  const timers: number[] = []
  const later = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms))
  let stampSeal: (() => void) | null = null
  /** He has said it: he walks off and does not come back for the same file. */
  let going = false
  const leave = () => {
    if (!guide || going) return
    going = true
    // nobody has seen him yet while the gatehouse is in front or the tab is behind another
    void whenEntered().then(() => {
      if (!root.isConnected) return
      if (!document.hidden) return away()
      const back = () => {
        if (document.hidden) return
        document.removeEventListener('visibilitychange', back)
        if (root.isConnected) away()
      }
      document.addEventListener('visibilitychange', back)
    })
  }
  const away = () => {
    later(3000, () => setNote('first.said', [...getNote<string[]>('first.said', []).filter((k) => k !== topic), topic]))
    later(10500, () => {
      root.classList.add('is-alone')
      later(900, () => {
        guide = false
        root.querySelectorAll('.mon-new, .mon-say').forEach((e) => e.remove())
      })
    })
  }
  /** What the intern has to say now. */
  const intern = () => {
    const L = getLang()
    const s = fresh && !lastId ? (root.classList.contains('is-alert') ? GLOBE.came : GLOBE.first)[L] : bye ? GLOBE.bye[L] : lastId ? backFrom(lastId, L) : GLOBE.first[L]
    root.querySelectorAll('.mon-out').forEach((a) => (a.textContent = L === 'en' ? 'End the day' : 'Encerrar o expediente'))
    root.querySelectorAll('.mon-q').forEach((q) => { if (q.textContent !== s) q.textContent = s })
    // on the first day he waits for the signal, so that he can point at it
    if (topic !== 'start' || root.classList.contains('is-alert')) leave()
  }

  // ---------------------------------------------------------------- sites list
  const queue = alertQueue()
  const lead = fresh ? (door.to ?? '173') : stop
  const leadAt = lead ? queue.findIndex((s) => s.id === lead) : -1
  if (leadAt >= 0) queue.unshift(...queue.splice(leadAt, 1))
  /** The first signal was opened or put aside: from here on the room is whole. */
  const settled = () => {
    if (!fresh) return
    fresh = false
    setNote('trail.now', { id: door.id, to: door.to, stops: door.stops, day: 1 })
  }
  const news = () => (alertScp as Sighting).news as Sighting['news'] | undefined
  let turn = 0
  let alertScp = queue[0]
  let ALERT_CLASS: ObjClass = PREVIEW ?? alertScp.cls
  /** Where the alert is, when that is not the file's own place (the Site that went silent). */
  let spot: Site | null = null
  const targetId = () => spot?.id ?? alertScp.site ?? SIGNAL
  const targetPos = (): [number, number] => {
    if (spot) return [spot.lat, spot.lon]
    const s = sites.find((x) => x.id === alertScp.site)
    return s ? [s.lat, s.lon] : (alertScp.loc ?? [20, -30])
  }
  /** "Signal at Site-19", or what the file says when it names no Sítio. */
  const placeText = () => (alertScp.site ? fill(t().alert.signalAt, { site: siteName(alertScp.site) }) : (alertScp.place?.[getLang()] ?? t().alert.noPlace))
  const markerLabel = () => (news() ? `${news()!.title[getLang()]}. ${news()!.kind[getLang()]}` : fill(t().alert.markerLabel, { id: alertScp.id, place: placeText() }))
  const dressAlert = () => {
    ALERT_CLASS = PREVIEW ?? alertScp.cls
    const SEAL_ID = PREVIEW ?? sealOf(alertScp)
    const n = news()
    alertBox.classList.toggle('is-wiki', !!n)
    const seal = root.querySelector('.alert-seal')!
    seal.className = `alert-seal seal-${SEAL_ID}${seal.classList.contains('is-in') && alertOn && !alertBox.hidden ? ' is-in' : ''}`
    seal.innerHTML = sealSvg(SEAL_ID)
    const m = root.querySelector('.marker-hit')!
    m.className = `marker-hit seal-${SEAL_ID}`
    m.querySelector('.marker-seal')!.innerHTML = sealSvg(SEAL_ID)
    // the picture clipped to the paper: only a place of ours has one
    const pic = root.querySelector<HTMLImageElement>('.alert-pic')!
    const thumb = /^\/scp\/[\w-]+$/.test(alertScp.route ?? '') ? `${import.meta.env.BASE_URL}thumbs/scp-${alertScp.route!.split('/').pop()}.webp` : ''
    pic.hidden = !thumb
    if (thumb) pic.src = thumb
    pic.onerror = () => (pic.hidden = true)
    const f = root.querySelector<HTMLElement>('.alert-found')!
    f.dataset.i18n = n ? 'alert.wikiFound' : FOUND[ALERT_CLASS]
    root.querySelector<HTMLElement>('.alert-open span')!.dataset.i18n = n && !alertScp.route!.startsWith('/') ? 'alert.wikiOpen' : 'alert.open'
    applyI18n(alertBox)
    applyI18n(f.parentElement!)
    if (W.found && !n) f.textContent = W.found[getLang()]
    root.querySelector('.alert-item')!.textContent = n ? n.title[getLang()] : `SCP-${alertScp.id}`
    root.querySelector('.alert-class')!.textContent = n ? n.kind[getLang()] : PREVIEW ? CLASS_NAME[PREVIEW] : className(alertScp)
    root.querySelector('.alert-dismiss')!.textContent = n ? t().alert.dismiss : T.jot[getLang()]
    root.querySelector('.alert-send')!.textContent = T.send[getLang()]
    root.querySelector('.alert-send')!.toggleAttribute('hidden', !!n)
    root.querySelector('.wiki-day')!.textContent = (alertScp.id === 'today' ? yuleNow() : new Date(`${CHECKED}T12:00`)).toLocaleDateString(getLang())
  }
  const siteName = (id: string) => sites.find((s) => s.id === id)!.name[getLang()]
  let group: Site['group'] = getLang() === 'pt-BR' ? 'lus' : 'main'
  let openId: string | null = null
  const hubLink = (L: Lang) => `<a href="${W.hub}" target="_blank" rel="noopener noreferrer">${fill(t().monitor.hubLink, { c: W.name[L] })}<span class="sr-only">${t().common.newTab}</span></a>`
  const renderSites = () => {
    const L = getLang()
    const m = t().monitor
    $('#sites-h').textContent = W.sitesH?.[L] ?? m.sites
    $('.fac-code').textContent = `FAC·${pad(W.places?.length ?? sites.length, 2)}`
    $('.st-k').textContent = W.stat?.[0][L] ?? m.sites
    duty()
    $('.st-v').textContent = W.stat?.[1][L] ?? pad(sites.length + (taleOf('light').c[4] === 0 ? 1 : 0), 2)
    root.querySelector('.fac-seg')?.toggleAttribute('hidden', !!W.places)
    if (W.places) {
      $('.sites').innerHTML = W.places.map((p, i) => `<li class="plc"><button type="button" class="plc-b" data-place="${i}" ${p.at ? '' : 'disabled'}><b>${p.name[L]}</b><span>${p.where[L]}</span></button><p>${p.about[L]}</p></li>`).join('')
      $('.sites-note').innerHTML = `${W.note![L]} ${hubLink(L)}`
      return
    }
    const insOf = (s: Site) => insignias.find((i) => i.id === s.insignia)
    $('.sites').innerHTML = sites
      .filter((s) => FAC === 'b' || s.group === group)
      .map(
        (s) => `<li><button type="button" class="site-b${s.insignia ? ' has-ins' : ''}" data-site="${s.id}" ${s.about ? `aria-expanded="${openId === s.id}"` : ''} aria-label="${fill(s.about ? m.details : m.focusSite, { site: s.name[L] })}">
          ${s.insignia ? `<span class="site-i" aria-hidden="true"><img src="${galleryUrl(insOf(s)!)}" alt="" width="34" height="34" decoding="async" /></span>` : ''}
          <span class="site-n">${s.name[L]}</span>
          <span class="site-c">${fmtLat(s.lat)} ${fmtLon(s.lon)}</span>
          <span class="site-w">${s.wiki ? s.wiki[L] : m.undisclosed}</span>
          ${s.about ? '' : `<span class="site-tag">${m.placedByUs}</span>`}
        </button>${s.about ? `<p class="site-about"${openId === s.id ? '' : ' hidden'}>${s.front ? `<b>${W.front?.[L] ?? m.front}</b> ${s.front[L]}. ` : ''}${s.about[L]}${s.plan ? ` <a href="${s.plan}">${m.plan}</a>` : ''}${s.alt ? ` ${reduced ? m.bothNote : m.blinkNote}` : ''}</p>` : ''}</li>`,
      )
      .join('')
    if (W.note) {
      $('.sites-note').innerHTML = `${W.note[L]} ${hubLink(L)}`
    }
    const lusShown = FAC === 'b' || group === 'lus'
    if (!W.note) $('.sites-note').innerHTML = lusShown
      ? `${m.lusNote} <a href="${LUS_PAGE}" target="_blank" rel="noopener noreferrer">${m.lusLink}<span class="sr-only">${t().common.newTab}</span></a>`
      : `${m.sitesNote} <a href="${MAIN_PAGE}" target="_blank" rel="noopener noreferrer">${m.mainLink}<span class="sr-only">${t().common.newTab}</span></a>`
    root.querySelectorAll<HTMLButtonElement>('.fac-seg .seg-b').forEach((b) => {
      const on = b.dataset.group === group
      b.classList.toggle('is-on', on)
      b.setAttribute('aria-pressed', String(on))
    })
    const fac = root.querySelector<HTMLElement>('.fac-seg')
    if (fac) syncSeg(fac)
    globe?.setLus(FAC === 'a' ? group === 'lus' : L === 'pt-BR')
  }
  /** Open one facility's summary in the list (and its tab), or close it with null. */
  const openSite = (id: string | null) => {
    const s = id ? sites.find((x) => x.id === id)! : null
    openId = s?.about ? s.id : null
    if (s && FAC === 'a' && s.group !== group) {
      group = s.group
      renderSites()
    }
    root.querySelectorAll<HTMLElement>('.site-b[aria-expanded]').forEach((b) => {
      const on = b.dataset.site === openId
      b.setAttribute('aria-expanded', String(on))
      ;(b.nextElementSibling as HTMLElement).hidden = !on
    })
    if (s) {
      // scroll inside the list only: the page must not jump on a phone
      const list = $('.sites')
      const li = list.querySelector<HTMLElement>(`[data-site="${s.id}"]`)?.parentElement
      if (li) {
        const d = li.getBoundingClientRect()
        const l = list.getBoundingClientRect()
        if (d.top < l.top) list.scrollTop += d.top - l.top
        else if (d.bottom > l.bottom) list.scrollTop += Math.min(d.bottom - l.bottom, d.top - l.top)
      }
    }
  }

  // ---------------------------------------------------------------- feed
  /** `at`: the line becomes a button that takes the globe there; `file`: and leads to the file it was about. */
  const pushLine = (text: string, kind: 'n' | 'alert' = 'n', o: { at?: [number, number]; file?: { id: string; href: string }; when?: Date } = {}) => {
    const li = document.createElement('li')
    li.className = `ln ln-${kind}`
    li.innerHTML = `<time>${o.when ? o.when.toLocaleDateString(getLang(), { day: '2-digit', month: '2-digit' }) : utc()}</time><span class="ln-c"><${o.at ? 'button type="button"' : 'span'} class="ln-t"></${o.at ? 'button' : 'span'}></span>`
    const span = li.querySelector('.ln-t') as HTMLElement
    if (o.at) {
      span.setAttribute('aria-label', fill(T.go[getLang()], { t: text }))
      span.addEventListener('click', () => goLook(o.at!, text))
    }
    // a case may come from a file somebody made: only an address of this site becomes a link
    if (o.file && String(o.file.href).startsWith('/')) {
      const a = document.createElement('a')
      a.className = 'ln-f'
      a.href = o.file.href
      a.textContent = fill(T.open[getLang()], { t: `SCP-${o.file.id}` })
      li.querySelector('.ln-c')!.append(' ', a)
    }
    log.append(li)
    // somebody pointing at the log is choosing a line: it holds still for them
    const busy = log.matches(':hover') && finePointer || log.contains(document.activeElement)
    const follow = () => void (!busy && (log.scrollTop = log.scrollHeight))
    while (!busy && log.children.length > 40) log.firstElementChild!.remove()
    signals++
    $('.st-signals').textContent = pad(signals, 4)
    if (reduced) {
      span.textContent = text
    } else {
      let i = 0
      const step = () => {
        i = Math.min(text.length, i + 2)
        span.textContent = text.slice(0, i)
        follow()
        if (i < text.length) timers.push(window.setTimeout(step, 16))
      }
      step()
    }
    follow()
    tick(kind === 'alert' ? 0.6 : 1)
  }
  const oneOf = <V,>(a: readonly V[]): V => a[Math.floor(Math.random() * a.length)]
  const randomLine = (): [string, 'n', { at?: [number, number] }] => {
    const tpl = W.feed?.[getLang()] ?? (isLate() && Math.random() < 0.4 ? LATE.map((l) => l[getLang()]) : t().feed.routine)
    const s = oneOf(tpl)
    const site = oneOf(sites)
    // every line of our own world has a place: the Site it names, or the relay that heard it
    const at: [number, number] | undefined = s.includes('{site}') ? [site.lat, site.lon] : W.feed ? undefined : oneOf(relays)
    return [fill(s, { site: site.name[getLang()], mtf: oneOf(MTFS), n: pad(Math.floor(Math.random() * 90) + 10, 2) }), 'n', { at }]
  }
  /** P15: a crate leaves one Site and lights the way to another. */
  const transfer = () => {
    if (!lit || W.id !== 'ours') return
    const a = oneOf(sites)
    const b = oneOf(sites.filter((s) => s !== a && apart([a.lat, a.lon], [s.lat, s.lon]) > 12))
    const [A, B]: [number, number][] = [[a.lat, a.lon], [b.lat, b.lon]]
    pushLine(fill(oneOf(CARGO)[getLang()], { a: a.name[getLang()], b: b.name[getLang()] }), 'n', { at: B })
    lit.trip(A, B, { ms: 5200 + apart(A, B) * 45, done: () => !alertOn && Math.random() < 0.5 && pushLine(fill(ARRIVED[getLang()], { b: b.name[getLang()] }), 'n', { at: B }) })
  }
  let beats = 0
  const feedLoop = () => {
    if (!alertOn) {
      if (++beats % 4 === 1) transfer()
      else pushLine(...randomLine())
    }
    later((W.every?.[0] ?? 2200) + Math.random() * (W.every?.[1] ?? 2800), feedLoop)
  }

  // ---------------------------------------------------------------- alert
  const wideMq = matchMedia('(min-width: 721px)')
  let floorT = 110
  const placeAlertUi = () => {
    if (!globe) return
    if (!alertOn) {
      if (!markerHit.hidden || lock.classList.contains('is-on')) {
        lock.classList.remove('is-on', 'is-locked')
        markerHit.hidden = true
        ping.classList.remove('is-on')
        leader.setAttribute('points', '')
      }
      return
    }
    const a = globe.anchor(targetId())
    if (!a) return
    const sr = stage.getBoundingClientRect()
    const host = stageSection.getBoundingClientRect()
    const mx = a.x * sr.width
    const my = a.y * sr.height
    const show = a.visible
    ping.style.transform = `translate(${mx}px, ${my}px)`
    ping.classList.toggle('is-on', show)
    lock.style.left = `${mx}px`
    lock.style.top = `${my}px`
    lock.classList.toggle('is-off', !show)
    lock.classList.toggle('is-flip', mx < 150)
    markerHit.hidden = !show || !markerHit.hasAttribute('aria-label')
    markerHit.style.transform = `translate(${sr.left - host.left + mx}px, ${sr.top - host.top + my}px)`
    if (show && !alertBox.hidden && !diving) {
      // Desktop: the card rides level with the marker, so it reads as coming out of it.
      if (wideMq.matches) {
        const markerTop = sr.top - host.top + my
        const h = alertBox.offsetHeight
        // the name of the place stays readable above it
        const top = Math.max(12, Math.min(host.height - h - 12, Math.max(floorT, markerTop - 64)))
        alertBox.style.top = top.toFixed(0) + "px"
      } else {
        alertBox.style.top = ""
      }
      const br = alertBox.getBoundingClientRect()
      const bx = br.left - sr.left
      const by = br.top - sr.top
      const right = bx > mx
      const tx = right ? bx : bx + br.width
      const ty = Math.max(by + 20, Math.min(by + br.height - 20, my))
      const elbow = mx + (tx - mx) * 0.55
      leader.setAttribute('points', `${mx},${my} ${elbow},${ty} ${tx},${ty}`)
    } else {
      leader.setAttribute('points', '')
    }
  }

  // M8: once the monitor knows something about the visitor, the profile deals the signals
  let brain: typeof import('../data/profile') | null = null
  if (getMine().fav.length || Object.keys(getMine().seen).length || getNote<string[]>('taste.order', []).length)
    void import('../data/profile').then((m) => m.ready().then(() => (brain = m)), () => {})
  const real = queue.filter((q) => (q as Sighting).news)
  const nextSignal = (): Scp => {
    const p = NAMED && !turn ? null : brain?.next()
    if (p && p !== 'wiki') return p
    if (p === 'wiki') {
      const born = queue.find((q) => q.id === 'today' && !real.includes(q))
      if (born) return real.push(born), born
      if (real.length) {
        real.push(real.shift()!)
        return real[real.length - 1]
      }
    }
    return queue[turn++ % queue.length]
  }
  const showWhy = () => {
    const w = (alertScp as Pick).why
    const el = $('.alert-why')
    el.hidden = !w
    el.textContent = w?.[getLang()] ?? ''
    $('.alert-no').hidden = !w
  }

  // ---- what comes next, and when
  let kit: typeof import('./monitor-kinds') | null = null
  let nextT = 0
  let fired = 0
  /** Sets the clock for the next alert by the visitor's own setting. */
  const schedule = (ms = wait(!fired)) => {
    clearTimeout(nextT)
    if (ms !== null) nextT = window.setTimeout(() => void fireAlert(), ms)
  }
  interface Plan { kind: Kind; scp: Scp; tale?: { id: TaleId; n: number }; past?: Case }
  const plan = (): Plan => {
    const k = kit!
    const ours = W.id === 'ours'
    /** A file for a story or a kind that needs an object, never a piece of news. */
    const file = (ok: (s: Scp) => boolean = () => true): Scp => {
      for (let i = 0; i < 8; i++) {
        const s = nextSignal()
        if (!(s as Sighting).news && ok(s)) return s
      }
      const any = live.filter((s) => ok(s) && s.id !== '4666')
      const fresh = any.filter((s) => !lately().includes(s.id))
      return oneOf(fresh.length ? fresh : any)
    }
    const told = (s: Scp) => live.some((l) => l.id === s.id) || !!brain?.told(s.id)
    const can = (kind: Kind) => (s: Scp) => k.can(kind, s, told(s))
    const asked = FORCED.scp ? (live.find((s) => s.id === FORCED.scp) ?? brain?.cardOf(FORCED.scp)) : null
    if (!fired) {
      if (FORCED.tale) return story(FORCED.tale, Math.min(k.TALE[FORCED.tale].pages.length, FORCED.beat) - 1)
      if (FORCED.later && cases()[0]) return news4(cases()[0])!
      if (FORCED.kind) return { kind: FORCED.kind, scp: asked ?? file(can(FORCED.kind)) }
      const first = lead && !FIRST && (live.find((s) => s.id === lead) ?? brain?.cardOf(lead))
      if (first) {
        if (leadAt >= 0) turn = 1
        return { kind: 'found', scp: first }
      }
      if (FIRST || fresh) return { kind: 'found', scp: nextSignal() }
    }
    if (green) return { kind: 'found', scp: file() }
    function story(id: TaleId, n: number): Plan {
      const page = k.TALE[id].pages[n](taleOf(id).c)
      return { kind: page.kind, scp: asked && !fired ? asked : file(can(page.kind)), tale: { id, n } }
    }
    /** The answer to an old decision comes by fax, about the same file. */
    function news4(c: Case): Plan | null {
      const s = live.find((l) => l.id === c.id) ?? brain?.cardOf(c.id)
      return s ? { kind: 'fax', scp: s, past: c } : null
    }
    const calls = getNote('mon.count', 0)
    if (ours) {
      const c = calls % 3 === 0 ? dueCase() : undefined
      const back = c && news4(c)
      if (back) return back
      const due = dueTale()
      if (due) return story(due.id, due.n)
    }
    const scp = nextSignal()
    // the other canons have no phone to this room: only what a machine can send
    return { kind: dealKind((q) => (ours || q === 'found' || q === 'cam' || q === 'fax') && can(q)(scp), calls), scp }
  }

  const fireAlert = async () => {
    if (alertOn || !globe) return
    // nobody at the desk: it waits for them
    if (document.hidden) return schedule(4000)
    alertOn = true
    try {
      kit ??= await import('./monitor-kinds')
    } catch {
      // offline: the card on the globe still works
    }
    if (!globe) return
    const p: Plan = kit ? plan() : { kind: 'found', scp: nextSignal() }
    counted()
    fired++
    alertScp = p.scp
    shown(p.scp)
    spot = null
    if (p.kind !== 'found') return void fireKind(p)
    root.classList.add('is-alert')
    intern()
    dressAlert()
    const site = alertScp.site ? siteName(alertScp.site) : ''
    pushLine(alertScp.id === '173' ? fill(t().feed.alert, { site }) : (alertScp.signal?.[getLang()] ?? t().feed.alertAny), 'alert', { at: targetPos() })
    root.dataset.objclass = ALERT_CLASS
    alertSound()
    pulseFrame()
    alertBrand(true)
    const [lat, lon] = targetPos()
    globe.setAlert(alertScp.site, ALERT_CLASS === 'safe' ? [0.35, 0.75, 0.54] : ALERT_CLASS === 'keter' ? [1, 0.16, 0.1] : undefined, alertScp.site ? undefined : [lat, lon])
    $('.st-word').dataset.i18n = 'alert.found'
    applyI18n($('.mon-foot'))
    // Desktop keeps the marker left of centre so the card at the right does not cover it.
    const wide = matchMedia('(min-width: 721px)').matches
    // hold the globe still while the alert is up, or the marker drifts under the card (dismissing resumes it)
    globe.setAuto(false)
    syncRot()
    lockOn(2.2)
    await globe.focus(lat, lon + (wide ? 34 : 0), 2.2)
    if (!alertOn) return
    pushLine(news() ? t().feed.wikiFollow : fill(t().feed.alertFollow, { id: alertScp.id, cls: className(alertScp) }), 'alert', news() ? {} : { at: targetPos(), file: { id: alertScp.id, href: alertScp.route! } })
    $('.alert-time').textContent = `${utc()} ${t().monitor.utc}`
    $('.alert-at').textContent = placeText()
    setTeaser()
    showWhy()
    markerHit.setAttribute('aria-label', markerLabel())
    alertBox.hidden = false
    const seal = alertBox.querySelector<HTMLElement>('.alert-seal')!
    seal.classList.remove('is-in')
    stampSeal = () => stampIn(seal, { glitch: ALERT_CLASS === 'keter', shake: alertBox })
    if (reduced) stampSeal()
    else if (TELEX === 'c') later(450, () => stampSeal?.())
    if (!reduced) {
      if (TELEX === 'c') {
        gsap.fromTo(alertBox, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'expo.out', clearProps: 'clipPath' })
        gsap.fromTo(
          alertBox.querySelectorAll('.alert-body > *'),
          { opacity: 0, y: 6 },
          { opacity: 1, y: 0, duration: 0.5, stagger: 0.05, delay: 0.25, ease: 'expo.out' },
        )
      } else telex()
    }
    announce.textContent = news() ? `${t().alert.wikiFound}: ${news()!.title[getLang()]}` : fill(t().alert.announce, { id: alertScp.id, place: placeText() })
  }

  /** Keter rises instead of shouting: a low chord that takes two seconds to arrive. The siren is for the first alert of a visit. */
  const alertSound = () => {
    const calm = reduced ? 0.45 : 1
    if (ALERT_CLASS === 'safe') return chime()
    if (ALERT_CLASS === 'keter') {
      ;[73.4, 110, 155.6, 220].forEach((f, i) => note({ f, to: f * 1.06, type: i ? 'triangle' : 'sine', dur: 2.6, attack: 1.9, at: i * 0.22, vol: (0.05 - i * 0.008) * calm }))
      return hush({ f: 140, to: 520, q: 0.8, type: 'lowpass', dur: 2.4, attack: 1.8, vol: 0.07 * calm })
    }
    if (fired < 2) return siren(SIREN)
    ;[392, 311.1].forEach((f, i) => note({ f, type: 'triangle', dur: 0.7, attack: 0.03, at: i * 0.34, vol: 0.05 * calm }))
  }

  // ---- the other five kinds (monitor-kinds.ts)
  const sig = $('.sig')
  let running: Running | null = null
  let kindNow: Exclude<Kind, 'found'> | null = null
  const fireKind = async (p: Plan) => {
    const k = kit!
    const kind = (kindNow = p.kind as Exclude<Kind, 'found'>)
    if (kind === 'silence') {
      // somebody has to go quiet: the file's own Site, or one with a story to it
      const from = sites.filter((s) => s.group === (getLang() === 'pt-BR' && Math.random() < 0.4 ? 'lus' : 'main') && s.about && !s.alt)
      spot = sites.find((s) => s.id === alertScp.site) ?? oneOf(from)
    }
    dressAlert()
    root.classList.add('is-sig')
    root.dataset.kind = kind
    root.dataset.objclass = ALERT_CLASS
    alertBrand(true)
    setWord(kind)
    showTip(null)
    globe!.setAuto(false)
    syncRot()
    const at = targetPos()
    if (kind !== 'silence') globe!.setAlert(null)
    void globe!.focus(at[0] - (wideMq.matches ? (kind === 'silence' ? 14 : 0) : kind === 'silence' ? 0 : 26), at[1] + (wideMq.matches && (kind === 'cam' || kind === 'fax') ? 34 : 0), 2)
    const mine: number[] = []
    const tale = p.tale ? { ...p.tale, page: k.TALE[p.tale.id].pages[p.tale.n](taleOf(p.tale.id).c) } : null
    let told = false
    /** The chapter counts as read once the visitor got to the end of it. */
    const turned = (choice: number) => {
      if (!tale || told) return
      told = true
      turnPage(tale.id, tale.n, choice)
      showTales()
    }
    if (p.past) tellCase(p.past.id)
    const ctx: Sig = {
      scp: alertScp, host: sig, reduced, globe: globe!, live: lit!, at, site: spot, tale, past: p.past ?? null,
      later: (ms, fn) => void mine.push(window.setTimeout(fn, ms)),
      say: (x) => (announce.textContent = x[getLang()]),
      log: (x) => pushLine(x[getLang()], 'alert', { at }),
      reveal: () => {
        dressAlert()
        const to = targetPos()
        if (kind !== 'silence') globe!.setAlert(alertScp.site, ALERT_CLASS === 'safe' ? [0.35, 0.75, 0.54] : ALERT_CLASS === 'keter' ? [1, 0.16, 0.1] : [1, 0.71, 0.28], alertScp.site ? undefined : to)
        root.classList.add('is-known')
        if (!news()) { $('.st-word').textContent = `SCP-${alertScp.id}` }
        markerHit.setAttribute('aria-label', markerLabel())
        lockOn(0.9)
        pushLine(news() ? news()!.title[getLang()] : fill(t().feed.alertFollow, { id: alertScp.id, cls: className(alertScp) }), 'alert', { at: to, file: news() ? undefined : { id: alertScp.id, href: alertScp.route! } })
        // chapters with nothing to choose are over here; the others wait for the choice
        if (tale && !tale.page.ask && !tale.page.order) turned(-1)
        if (tale?.id === 'cat' && tale.n === 3) turned(-1)
      },
      open: () => void openFile(),
      leave: (by) => dismissAlert(by),
      refuse: () => (brain?.refuse(alertScp as Pick), dismissAlert()),
      decide: (tone, label, silent) => {
        if (tale) {
          const all = tale.page.order ? tale.page.order.opts.map((o) => o.do.en) : (tale.page.you ?? []).map((y) => y.en)
          turned(Math.max(0, all.findIndex((w) => label.en.toLowerCase().endsWith(`“${w.toLowerCase()}”`) || label.en.toLowerCase().endsWith(w.toLowerCase()))))
        } else mark(tone, label, silent)
      },
    }
    sig.hidden = false
    sig.dataset.kind = kind
    sig.setAttribute('aria-label', T.kind[kind][getLang()])
    running = kind === 'team' ? k.team(ctx, brain?.orderOf(alertScp.id) ?? null) : k[kind](ctx)
    const stop = running.stop
    running.stop = () => (mine.forEach(clearTimeout), stop())
    if (!reduced && kind !== 'silence') {
      const from = { call: { yPercent: 40 }, cam: { scaleY: 0.02 }, fax: { yPercent: 12 }, team: { yPercent: 60 } }[kind]
      gsap.fromTo(sig.firstElementChild!, { ...from, opacity: 0 }, { yPercent: 0, scaleY: 1, opacity: 1, duration: 0.55, ease: 'expo.out', clearProps: 'transform,opacity' })
    }
  }
  const setWord = (k: Exclude<Kind, 'found'>) => {
    delete $('.st-word').dataset.i18n
    $('.st-word').textContent = T.st[k][getLang()]
  }
  /** P14: what was decided stays on the globe, and comes back. */
  const mark = (tone: Tone, label: Text, silent = false) => {
    addCase({ id: alertScp.id, route: alertScp.route!, at: targetPos(), tone, label, told: silent })
    showMarks()
  }
  const starAt = (): Mark[] => {
    const s = taleOf('light')
    if (!s.n || !kit) return []
    return [{ id: 'star', at: kit.LIGHT_AT[Math.min(s.n, 5) - 1], tone: 'star', label: s.c[2] === 0 ? T.fly : T.star }]
  }
  const showMarks = () => lit?.marks(W.id === 'ours' ? [...cases().map((c) => ({ id: c.id, at: c.at, tone: c.tone, label: caseText(c) })), ...starAt()] : [])
  const caseText = (c: Case): Text => ({ en: `SCP-${c.id}. ${c.label.en}`, 'pt-BR': `SCP-${c.id}. ${c.label['pt-BR']}` })
  /** What the stories leave in the room: the light on the globe, one more facility, and the cat. */
  const showTales = () => {
    showMarks()
    const c = taleOf('cat')
    const b = $<HTMLButtonElement>('.mon-cat')
    b.hidden = c.n < 4 || W.id !== 'ours'
    b.dataset.how = ['fed', 'badge', 'free'][c.c[2]] ?? 'free'
    b.setAttribute('aria-label', T.cat[getLang()])
    if (!W.stat) $('.st-v').textContent = pad(sites.length + (taleOf('light').c[4] === 0 ? 1 : 0), 2)
  }
  /** Found card: a team leaves the nearest Site, crosses the globe and stays there. */
  const sendTeam = () => {
    const tm = kit && (kit.TEAM[kit.ORDERS[alertScp.id]?.team] ?? oneOf(Object.values(kit.TEAM)))
    if (!tm || !lit) return dismissAlert()
    const at = targetPos()
    const b = kit!.baseOf(at)
    const id = alertScp.id
    const f = (x: Text): Text => ({ en: fill(x.en, { mtf: tm.code, id }), 'pt-BR': fill(x['pt-BR'], { mtf: tm.code, id }) })
    mark('in', f(T.you))
    lit.marks(cases().filter((c) => c.id !== id).map((c) => ({ id: c.id, at: c.at, tone: c.tone, label: caseText(c) })).concat(starAt()))
    pushLine(f(T.sent)[getLang()], 'n', { at })
    announce.textContent = f(T.sent)[getLang()]
    dismissAlert(true, false)
    globe?.setAuto(false)
    syncRot()
    lit.trip([b.lat, b.lon], at, { ms: 3600, tone: 'in', big: true, done: () => {
      showMarks()
      pushLine(f(T.there)[getLang()], 'n', { at })
      later(1600, () => { if (!alertOn && !reduced && !root.classList.contains('is-flat')) (globe?.setAuto(true), syncRot()) })
    } })
  }

  // ---- P15: a line of the log, or a mark on the globe, shows where it was
  let lookAt: { at: [number, number]; until: number } | null = null
  const look = $('.mon-look')
  const showLook = (at: [number, number], text: string) => {
    lookAt = { at, until: performance.now() + 7000 }
    look.textContent = text
    look.hidden = false
    lit?.ring(at, { far: 7 })
  }
  const goLook = (at: [number, number], text: string) => {
    if (diving) return
    playUi('click')
    globe?.setAuto(false)
    syncRot()
    void globe?.focus(at[0], at[1], 1.3)
    showLook(at, text)
    // on a phone the globe is further up the page
    if (!wideMq.matches) stage.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
  }
  const placeLook = () => {
    if (!lookAt || !globe) return
    if (performance.now() > lookAt.until) return void ((look.hidden = true), (lookAt = null))
    const p = globe.project(...lookAt.at)
    look.classList.toggle('is-off', !p.visible)
    const w = stage.clientWidth
    const x = Math.max(8, Math.min(w - look.offsetWidth - 8, p.x * w - look.offsetWidth / 2))
    look.style.transform = `translate(${x.toFixed(1)}px, ${(p.y * stage.clientHeight + 20).toFixed(1)}px)`
  }

  // Item 15: the whole room flashes red three times, then a dim frame stays while the alert is on.
  // 1.25 flashes a second, well under the 3-a-second limit.
  // 13: Safe gets no flashing, only a dim frame; Keter swells once, slowly, and stays brighter than the rest.
  const pulseFrame = () => {
    frame.classList.add('is-on')
    if (reduced || ALERT_CLASS === 'safe') return void gsap.to(frame, { opacity: ALERT_CLASS === 'safe' ? 0.35 : 0.6, duration: 0.6 })
    const keter = ALERT_CLASS === 'keter'
    gsap.fromTo(
      frame,
      { opacity: 0 },
      { opacity: 1, duration: keter ? 2.2 : 0.4, ease: 'sine.inOut', yoyo: true, repeat: keter ? 1 : 5, onComplete: () => void gsap.to(frame, { opacity: keter ? 0.6 : 0.45, duration: 0.6 }) },
    )
  }

  // Item 11: corner brackets close in on the signal and lock.
  const lockOn = (dur: number) => {
    if (LOCK === 'c') return
    const big = Math.min(stage.clientWidth, stage.clientHeight) * 0.9
    lock.classList.remove('is-locked')
    lock.classList.add('is-on')
    if (reduced) {
      lock.style.setProperty('--s', '64px')
      lock.classList.add('is-locked')
      return
    }
    gsap.killTweensOf(lock)
    gsap
      .timeline()
      .fromTo(lock, { '--s': `${big}px`, opacity: 0 }, { '--s': '150px', opacity: 1, duration: dur * 0.55, ease: 'power2.out' })
      .to(lock, { '--s': '92px', duration: 0.35, ease: 'steps(3)' })
      .to(lock, { '--s': '64px', duration: dur * 0.3, ease: 'expo.out' })
      .add(() => {
        lock.classList.add('is-locked')
        if (!gone) tick(0.5)
      })
  }

  const setTeaser = () => ($('.alert-teaser').textContent = HOOK === 'a' || alertScp.id !== '173' ? alertScp.hook[getLang()] : t().alert.teaserOld)

  // Item 14: the alert arrives on the teleprinter, a character at a time.
  const telex = () => {
    stopTyping?.()
    const els = [...alertBox.querySelectorAll<HTMLElement>('.alert-item, .alert-class, .alert-at, .alert-teaser')]
    const full = els.map((e) => e.textContent ?? '')
    const actions = alertBox.querySelector<HTMLElement>('.alert-actions')!
    els.forEach((e) => (e.textContent = ''))
    alertBox.classList.add('is-typing')
    gsap.set(actions, { opacity: 0 })
    if (TELEX === 'b') gsap.fromTo(alertBox, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.6, ease: 'steps(14)', clearProps: 'clipPath' })
    let i = 0
    let c = 0
    let timer = 0
    const done = () => {
      clearTimeout(timer)
      if (!alertBox.querySelector('.alert-seal.is-in')) stampSeal?.()
      els.forEach((e, k) => (e.textContent = full[k]))
      alertBox.classList.remove('is-typing')
      gsap.to(actions, { opacity: 1, duration: 0.3 })
      stopTyping = null
    }
    const step = () => {
      if (i >= els.length) return done()
      c = Math.min(full[i].length, c + 1)
      els[i].textContent = full[i].slice(0, c)
      if (c % 2 === 0 && full[i][c - 1] !== ' ') telexTick()
      if (c >= full[i].length) {
        if (els[i].classList.contains('alert-class')) stampSeal?.()
        i++
        c = 0
        timer = window.setTimeout(step, 110)
      } else timer = window.setTimeout(step, els[i].classList.contains('alert-item') ? 45 : 14)
    }
    stopTyping = done
    step()
  }

  // N1: open the file by falling into the globe, onto the signal.
  const openFile = async () => {
    if (diving) return
    settled()
    // the standard file opens with the signal that led to it
    if (alertScp.route!.startsWith('/file/')) tab.set('scpverse.sig', JSON.stringify({ id: alertScp.id, at: utc(), pos: targetPos(), why: (alertScp as Pick).why }))
    playUi('open')
    if (!alertScp.route!.startsWith('/')) return void window.open(alertScp.route!, '_blank', 'noopener')
    if (reduced || DIVE === 'c' || !globe) return blinkTo(alertScp.route!)
    diving = true
    stopTyping?.()
    const [lat, lon] = targetPos()
    const flat = root.classList.contains('is-flat')
    running?.stop()
    gsap.to([alertBox, sig], { opacity: 0, x: 12, duration: 0.25, ease: 'power2.in' })
    leader.setAttribute('points', '')
    gsap.to(root.querySelectorAll('.panel, .stage-ui, .mon-foot, .topbar'), { opacity: 0.12, duration: 0.6, ease: 'power2.in' })
    gsap.to($('.ring-wrap'), { scale: 2.6, opacity: 0, duration: 1.6, ease: 'power3.in', delay: 0.4 })
    diveSound(1.9)
    gsap.set(tunnel, { '--r': '160%', opacity: 1 })
    gsap.to(tunnel, { '--r': '0%', duration: 1.25, ease: 'power3.in', delay: 0.75 })
    if (flat) {
      // The flat map has no depth: zoom the picture around the marker instead.
      const a = globe.anchor(targetId())
      const ox = (a?.x ?? 0.5) * 100
      const oy = (a?.y ?? 0.5) * 100
      gsap.fromTo(stage.querySelector('.globe-wrap') ?? stage, { scale: 1, transformOrigin: `${ox}% ${oy}%` }, { scale: 7, duration: 1.9, ease: 'power3.in' })
      await new Promise((r) => setTimeout(r, 1950))
    } else {
      await globe.dive(lat, lon, 1.45)
    }
    if (gone) return
    if (DIVE === 'b') return channelTo(alertScp.route!, 'b')
    // a: land in the dark, then the cell lights up.
    const land = document.createElement('div')
    land.className = 'landing'
    land.setAttribute('aria-hidden', 'true')
    document.body.append(land)
    goPage(alertScp.route!)
    gsap.to(land, { opacity: 0, duration: 0.7, delay: 0.05, ease: 'power2.out', onComplete: () => land.remove() })
  }

  const dismissAlert = (by = true, turnOn = true) => {
    if (by) playUi('back')
    alertOn = false
    running?.stop()
    running = kindNow = null
    spot = null
    const had = by || sig.contains(document.activeElement)
    sig.hidden = true
    sig.replaceChildren()
    root.classList.remove('is-alert', 'is-sig', 'is-known')
    delete root.dataset.kind
    markerHit.removeAttribute('aria-label')
    alertBox.hidden = true
    stopTyping?.()
    gsap.killTweensOf(frame)
    gsap.to(frame, { opacity: 0, duration: 0.4, onComplete: () => frame.classList.remove('is-on') })
    lock.classList.remove('is-on', 'is-locked')
    globe?.setAlert(null)
    alertBrand(false)
    $('.st-word').dataset.i18n = 'monitor.waiting'
    applyI18n($('.mon-foot'))
    stWord()
    if (!reduced && turnOn && !root.classList.contains('is-flat')) globe?.setAuto(true)
    syncRot()
    settled()
    if (root.classList.contains('is-first')) {
      root.classList.remove('is-first')
      const p = $('.mon-t p')
      p.dataset.i18n = 'monitor.roof'
      applyI18n($('.mon-t'))
      window.dispatchEvent(new Event('resize'))
      furnish()
      if (!reduced) gsap.fromTo(root.querySelectorAll('.stage-ui, .roof'), { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'expo.out', clearProps: 'transform,opacity' })
    }
    if (had) rotB.focus({ preventScroll: true })
    schedule()
  }

  // ---------------------------------------------------------------- 3: hover and click on the Sites
  const finePointer = matchMedia('(pointer: fine)').matches
  const showTip = (id: string | null, fromGlobe = false) => {
    if (id === hot) return
    hot = id
    globe?.setHover(id)
    root.querySelectorAll('.site-b').forEach((b) => b.classList.toggle('is-hot', (b as HTMLElement).dataset.site === id))
    stage.classList.toggle('is-over-site', !!id && finePointer)
    if (!id) {
      tip.hidden = true
      return
    }
    const site = sites.find((x) => x.id === id)!
    const where = site.wiki ? site.wiki[getLang()] : t().monitor.undisclosed
    const pos = globe?.where(id) ?? [site.lat, site.lon]
    tip.innerHTML =
      TIP === 'a'
        ? `<b>${site.name[getLang()]}</b><span class="tip-c">${fmtLat(pos[0])} · ${fmtLon(pos[1])}</span><span>${where}</span>`
        : `<b>${site.name[getLang()]}</b>`
    tip.hidden = false
    if (fromGlobe) playUi('hover')
  }
  const placeTip = () => {
    if (!hot || !globe) return
    const a = globe.anchor(hot)
    if (!a || !a.visible) return void (tip.hidden = true)
    tip.hidden = false
    const w = stage.clientWidth
    const x = a.x * w
    const tw = tip.offsetWidth
    const left = x + 18 + tw > w && x - 18 - tw >= 0
    tip.classList.toggle('is-left', left)
    // on a phone neither side may fit: keep the whole tag on screen, below the marker
    const over = left ? 0 : Math.max(0, x + 18 + tw - w)
    tip.style.transform = `translate(${x - over}px, ${a.y * stage.clientHeight + (over ? 30 : 0)}px)`
    // Site-PT1 changes city under the pointer: its coordinates follow
    const c = tip.querySelector('.tip-c')
    const pos = globe.where(hot)
    const text = `${fmtLat(pos[0])} · ${fmtLon(pos[1])}`
    if (c && c.textContent !== text) c.textContent = text
  }
  const siteAt = (cx: number, cy: number): string | null => {
    if (!globe) return null
    const r = stage.getBoundingClientRect()
    let best: string | null = null
    let bestD = 22
    for (const s of sites) {
      const a = globe.anchor(s.id)
      if (!a?.visible) continue
      const d = Math.hypot(a.x * r.width + r.left - cx, a.y * r.height + r.top - cy)
      if (d < bestD) {
        bestD = d
        best = s.id
      }
    }
    return best
  }
  const focusSite = (id: string) => {
    const s = sites.find((x) => x.id === id)!
    globe?.setAuto(false)
    syncRot()
    const [la, lo] = globe?.where(id) ?? [s.lat, s.lon]
    void globe?.focus(la, lo, 1.4)
    playUi('click')
    pushLine(fill(t().feed.focus, { site: s.name[getLang()] }))
  }
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || stage.classList.contains('is-dragging') || diving) return
    showTip(siteAt(e.clientX, e.clientY), true)
  })
  stage.addEventListener('pointerleave', () => showTip(null))
  stage.addEventListener('click', (e) => {
    if (globe?.wasDrag() || diving) return
    const id = siteAt(e.clientX, e.clientY)
    const r = stage.getBoundingClientRect()
    const m = lit?.hit(e.clientX - r.left, e.clientY - r.top)
    if (m) showLook(m.at, m.label[getLang()])
    else if (id) {
      focusSite(id)
      openSite(id)
    }
  })
  root.addEventListener('pointerover', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.site-b')
    if (b) showTip(b.dataset.site!)
  })
  root.addEventListener('pointerout', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.site-b')
    if (b && !b.contains(e.relatedTarget as Node)) showTip(null)
  })
  root.addEventListener('focusin', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('.site-b')
    if (b) showTip(b.dataset.site!)
  })
  root.addEventListener('focusout', (e) => {
    if ((e.target as HTMLElement).closest('.site-b')) showTip(null)
  })

  // ---------------------------------------------------------------- controls
  const oftenB = $<HTMLButtonElement>('.often-b')
  let oftenT = 0
  const syncOften = () => {
    const f = freq()
    const L = getLang()
    if (!oftenB.firstElementChild) oftenB.innerHTML = `${KNOB}<span></span>`
    oftenB.querySelector('span')!.innerHTML = `${T.often[L]} <b>${T[f][L]}</b>`
    oftenB.querySelector<SVGElement>('.kn-n')!.style.rotate = `${[-105, -36, 36, 105][FREQ.indexOf(f)]}deg`
    oftenB.title = T.oftenTip[L]
    oftenB.setAttribute('aria-label', `${T.often[L]} ${T[f][L]}. ${T.oftenTip[L]}`)
  }
  const syncRot = () => {
    const on = globe?.isAuto() ?? false
    rotB.innerHTML = `${on ? icons.pause : icons.play}<span>${on ? t().monitor.rotationPause : t().monitor.rotationResume}</span>`
  }

  root.addEventListener('click', (e) => {
    const el = (e.target as HTMLElement).closest('button')
    if (!el) return
    if (el.matches('.fac-seg .seg-b')) {
      group = el.dataset.group as Site['group']
      openId = null
      renderSites()
      $('.sites').scrollTop = 0
      playUi('toggle')
    } else if (el.matches('.seg-b')) {
      const flat = el.dataset.view === 'flat'
      root.querySelectorAll<HTMLButtonElement>('.stage-ui .seg-b').forEach((b) => {
        const on = b === el
        b.classList.toggle('is-on', on)
        b.setAttribute('aria-pressed', String(on))
      })
      root.classList.toggle('is-flat', flat)
      syncSeg($('.stage-ui .seg'))
      globe?.setFlat(flat)
      // A flat map does not spin; rotation comes back with the globe.
      if (flat) globe?.setAuto(false)
      else if (!reduced) globe?.setAuto(true)
      rotB.hidden = flat
      syncRot()
      playUi('toggle')
    } else if (el.matches('.often-b')) {
      setFreq(FREQ[(FREQ.indexOf(freq()) + 1) % FREQ.length])
      syncOften()
      announce.textContent = `${T.often[getLang()]} ${T[freq()][getLang()]}`
      // the first press also says, for a while, what the button is for
      const say = $('.often-p')
      say.textContent = T.oftenTip[getLang()]
      say.hidden = false
      window.clearTimeout(oftenT)
      oftenT = window.setTimeout(() => (say.hidden = true), 5000)
      timers.push(oftenT)
      playUi('toggle')
      if (!alertOn) schedule()
    } else if (el.matches('.mon-cat')) {
      el.classList.add('is-up')
      later(2600, () => el.classList.remove('is-up'))
      cap(T.purr)
      purrFor(2.6, 0.5)
    } else if (el.matches('.alert-send')) {
      sendTeam()
    } else if (el.matches('.rot-b')) {
      globe?.setAuto(!globe.isAuto())
      syncRot()
      playUi('click')
    } else if (el.matches('.wld-b')) {
      openWorlds(wld.hidden)
      playUi('toggle')
    } else if (el.matches('.wld-o')) {
      goWorld(worlds.find((w) => w.id === el.dataset.world)!)
    } else if (el.matches('.plc-b')) {
      const at = W.places![Number(el.dataset.place)].at!
      globe?.setAuto(false)
      syncRot()
      void globe?.focus(at[0], at[1], 1.4)
      playUi('click')
    } else if (el.matches('.site-b')) {
      const id = el.dataset.site!
      const close = openId === id
      openSite(close ? null : id)
      if (!close) focusSite(id)
    } else if (el.matches('.alert-open, .marker-hit')) {
      void openFile()
    } else if (el.matches('.alert-no')) {
      brain?.refuse(alertScp as Pick)
      dismissAlert()
    } else if (el.matches('.alert-dismiss')) {
      if (!news()) mark('log', T.jotted, true)
      dismissAlert()
    }
  })
  // Hover sounds for the monitor's buttons: only in the first slice's mode (micro c); see src/ui/micro.ts.
  if (MICRO === 'c')
    root.addEventListener('pointerover', (e) => {
      const b = (e.target as HTMLElement).closest('button')
      if (b && !b.contains(e.relatedTarget as Node)) playUi('hover')
    })

  // ---------------------------------------------------------------- S28: the same room in another canon
  const stWord = () => { if (!alertOn && W.waiting) $('.st-word').textContent = W.waiting[getLang()] }
  const wldB = $<HTMLButtonElement>('.wld-b')
  const wld = $('.wld')
  const drawWorlds = () => {
    const L = getLang()
    const m = t().monitor
    wldB.innerHTML = `${m.reality} <b>${W.name[L]}</b>`
    wld.innerHTML = `<h2 id="wld-h">${m.realityH}</h2><p>${m.realityP}</p><ul>${worlds.map((w) => `<li><button type="button" class="wld-o wld-${w.id}" data-world="${w.id}" aria-pressed="${w === W}"><b>${w.name[L][0].toUpperCase()}${w.name[L].slice(1)}</b><span>${w.line[L]}</span></button></li>`).join('')}</ul><p class="wld-c">${m.realityC}</p>`
  }
  const openWorlds = (on: boolean) => {
    wld.hidden = !on
    wldB.setAttribute('aria-expanded', String(on))
    if (on) wld.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus({ preventScroll: true })
  }
  const dressWorld = () => {
    root.dataset.world = W.id
    globe?.setWorld(W)
    fx?.setWorld(W)
    lit?.setWorld(W)
    showTales()
    openId = null
    renderSites()
    drawWorlds()
    stWord()
  }
  const goWorld = (w: World) => {
    openWorlds(false)
    wldB.focus({ preventScroll: true })
    if (w === W) return
    if (alertOn) dismissAlert()
    const turnTo = () => {
      W = w
      setWorld(w.id)
      log.innerHTML = ''
      dressWorld()
      for (let i = 0; i < 3; i++) later(500 + i * 420, () => pushLine(...randomLine()))
      announce.textContent = `${W.name[getLang()]}. ${W.line[getLang()]}`
    }
    if (reduced) return turnTo()
    // the lights go out from the edges in, and come back on as another world
    const lid = document.createElement('div')
    lid.className = 'wld-lid'
    lid.setAttribute('aria-hidden', 'true')
    document.body.append(lid)
    unmountHooks.push(() => lid.remove())
    diveSound(0.9)
    gsap.timeline({ onComplete: () => lid.remove() })
      .fromTo(lid, { '--r': '120%' }, { '--r': '0%', duration: 0.6, ease: 'power3.in' })
      .add(turnTo)
      .to(lid, { '--r': '120%', duration: 1.1, ease: 'power2.out' }, '+=0.18')
  }
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !wld.hidden) {
      openWorlds(false)
      wldB.focus({ preventScroll: true })
    }
  })

  /** The signs of the rooms under the roof; the drawings come once, when the globe is already turning. */
  const signs = () => root.querySelectorAll<HTMLElement>('[data-under]').forEach((a) => (a.querySelector('span')!.textContent = rooms.find((r) => r.href === a.getAttribute('href'))?.name[getLang()] ?? ''))
  const furnish = () => void import('./site-art-ops').then(({ OPS }) => {
    if (!gone) root.querySelectorAll<HTMLElement>('[data-under]').forEach((a) => {
      if (!a.clientHeight || a.querySelector('svg')) return
      const [w, h] = [Math.max(180, a.clientWidth), a.clientHeight - 32]
      a.insertAdjacentHTML('afterbegin', `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${OPS[a.dataset.under!](w, h, getLang())}</svg>`)
    })
  }, () => {})

  const refreshText = () => {
    intern()
    stopTyping?.()
    applyI18n(root)
    signs()
    drawWorlds()
    stWord()
    requestAnimationFrame(() => root.querySelectorAll<HTMLElement>('.seg').forEach((s) => syncSeg(s)))
    renderSites()
    syncRot()
    syncOften()
    showTales()
    running?.lang()
    if (kindNow) { if (!root.classList.contains('is-known')) setWord(kindNow) }
    else if (alertOn) {
      $('.alert-at').textContent = placeText()
      setTeaser()
      showWhy()
      dressAlert()
      markerHit.setAttribute('aria-label', markerLabel())
    }
  }

  let offLang: () => void = () => {}
  let offTop: () => void = () => {}
  let clock = 0
  const unmountHooks: (() => void)[] = []

  return {
    el: root,
    title: () => t().meta.titleMonitor,
    mount() {
      refreshText()
      later(500, furnish)
      offLang = onLang(() => {
        // the list follows the language: the Lusophone facilities lead in Portuguese
        group = getLang() === 'pt-BR' ? 'lus' : 'main'
        openId = null
        refreshText()
      })
      offTop = bindTopbar(root)
      globe = mountGlobe(stage, reduced)
      globe.setLus(FAC === 'a' ? group === 'lus' : getLang() === 'pt-BR')
      fx = mountGlobeFx(stage, globe, reduced)
      lit = mountGlobeLive(stage, globe, reduced)
      const lights = () => {
        globe?.setLight(lightNow())
        fx?.setLight()
        // the sky and the bar change with it; the list of marks is painted at every frame
        showMarks()
      }
      lights()
      unmountHooks.push(onLight(lights))
      dressWorld()
      syncRot()
      const latEl = $('.c-lat')
      const lonEl = $('.c-lon')
      const put = (el: HTMLElement, s: string) => void (el.textContent !== s && (el.textContent = s))
      // on a phone the numbers are at the foot of the page: they are only written while somebody can read them
      let read = true
      const io = new IntersectionObserver((e) => (read = e[e.length - 1].isIntersecting))
      io.observe(latEl.closest('.mon-foot') ?? latEl)
      unmountHooks.push(() => io.disconnect())
      globe.onFrame(() => {
        const c = globe!.center()
        // what has to be measured is measured before anything is written, so the page is laid out once and not twice
        placeAlertUi()
        if (read) {
          put(latEl, fmtLat(c.lat))
          put(lonEl, fmtLon(c.lon))
        }
        ringRot.style.transform = `rotate(${(((-c.lon % 360) + 360) % 360).toFixed(2)}deg)`
        placeTip()
        placeLook()
      })
      const tickClock = () => {
        const now = new Date()
        root.querySelectorAll('.clock').forEach((el) => (el.textContent = utc(now)))
        const up = (Date.now() - started) / 1000
        $('.st-uptime').textContent = `${pad(up / 3600)}:${pad((up / 60) % 60)}:${pad(up % 60)}`
      }
      tickClock()
      clock = window.setInterval(tickClock, 1000)
      // M22: SCP-096 on the scope, closer to the middle every second
      const onHunt = (e: Event) => {
        const d = (e as CustomEvent<{ left: number; total: number } | null>).detail
        const b = $('.blip')
        b.hidden = !d
        if (!d) return
        const r = 6 + 40 * Math.min(1, d.left / d.total)
        b.style.left = `${50 + Math.cos(-0.9) * r}%`
        b.style.top = `${50 + Math.sin(-0.9) * r}%`
      }
      window.addEventListener('scpverse:096', onHunt)
      unmountHooks.push(() => window.removeEventListener('scpverse:096', onHunt))
      let alive = true
      unmountHooks.push(() => (alive = false))
      unmountHooks.push(onSession(duty))
      const onResize = () => root.querySelectorAll<HTMLElement>('.seg').forEach((s) => syncSeg(s))
      window.addEventListener('resize', onResize)
      // the buttons get their width after the fonts arrive: the yellow mark is measured again then
      const wide = new ResizeObserver(onResize)
      root.querySelectorAll('.seg').forEach((s) => wide.observe(s))
      unmountHooks.push(() => wide.disconnect())
      unmountHooks.push(() => window.removeEventListener('resize', onResize))
      void whenEntered().then(() => {
        if (!alive) return
        setScene('monitor')
        boot()
      })
    },
    unmount() {
      gone = true
      // in this order: closing the teletype would stamp the seal, and the globe answers a focus when it stops
      alertOn = false
      stampSeal = null
      stopTyping?.()
      alertBrand(false)
      unmountHooks.forEach((fn) => fn())
      offLang()
      offTop()
      timers.forEach(clearTimeout)
      clearTimeout(nextT)
      running?.stop()
      lit?.destroy()
      lit = null
      clearInterval(clock)
      fx?.destroy()
      globe?.destroy()
      globe = null
    },
  }

  // A2: files born on this day, from public/data/today.json; one of them joins the queue
  async function bornToday() {
    try {
      const d = yuleNow()
      const all = (await (await fetch(`${import.meta.env.BASE_URL}data/today.json`)).json()) as Record<string, [string, string, string | 0, number][]>
      const list = all[`${pad(d.getMonth() + 1)}-${pad(d.getDate())}`]
      if (!list?.length) return
      const [id, title, pt, year] = list[Math.floor(Math.random() * list.length)]
      const n = d.getFullYear() - year
      const te = `SCP-${id}`
      const born = { en: `Born on this day in ${year}`, 'pt-BR': `Nascida neste dia, em ${year}` }
      const card: Sighting = {
        ...sightings[0], id: 'today', route: hrefOf(id), loc: [Math.random() * 90 - 30, Math.random() * 300 - 150], author: '', name: { en: title, 'pt-BR': pt || title },
        hook: { en: `${n === 1 ? 'One year' : `${n} years`} ago today, somebody posted “${title}”.`, 'pt-BR': `Há ${n === 1 ? 'um ano' : `${n} anos`}, neste mesmo dia, alguém publicou “${pt || title}”.` },
        signal: { en: `FROM THE WIKI: an anniversary, ${te}`, 'pt-BR': `DA WIKI: aniversário, ${te}` },
        news: { title: { en: te, 'pt-BR': te }, kind: born },
      }
      // it never opens the show, and never waits longer than the third signal
      queue.splice(FIRST === 'today' ? 0 : Math.max(1, turn), 0, card)
    } catch {
      // no list, no anniversary
    }
  }

  function boot() {
      if (!reduced) {
        gsap.fromTo(
          root.querySelectorAll('.panel, .stage-ui, .mon-foot, .topbar'),
          { clipPath: 'inset(0 0 100% 0)' },
          { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.out', stagger: 0.07, clearProps: 'clipPath' },
        )
        gsap.fromTo(stage, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 1.8, ease: 'expo.out', clearProps: 'transform' })
      }
      for (let i = 0; i < 5; i++) later(300 + i * 260, () => pushLine(...randomLine()))
      // what was left open comes first in the log, with its day
      const open = W.id === 'ours' ? cases().filter((c) => !c.told || c.tone !== 'log').slice(-3) : []
      open.forEach((c, i) => later(120 + i * 90, () => pushLine(`${T.old[getLang()]}: ${caseText(c)[getLang()]}`, 'n', { at: c.at, when: new Date(c.when), file: { id: c.id, href: c.route } })))
      later(3200, feedLoop)
      schedule(opts.alertNow ? 1600 : fresh ? 2600 : wait(true))
      // the light of a story needs to know where it stands
      if (taleOf('light').n || cases().some((c) => c.tone === 'star')) void import('./monitor-kinds').then((m) => ((kit = m), showMarks()), () => {})
      if (!green) void bornToday()
  }
}
