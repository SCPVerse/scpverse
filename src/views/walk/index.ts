// P11: a floor of the Site on foot. The visitor is one small person in a long corridor. Lights come on where they
// walk, a door's window opens on its room when they stop, guards remark on what they have been up to, and two
// corridors have a gate. Nobody has to walk: the building seen in cross-section (src/views/rooms) opens every door at once.
import { goPage } from '../../address'
import '../rooms/rooms.css'
import './walk.css'
import { applyI18n, getLang, onLang, type Lang } from '../../i18n'
import type { View } from '../../router'
import { bindTopbar, topbar } from '../../ui/topbar'
import { getMine, getNote, setNote } from '../../store'
import { icons } from '../../ui/icons'
import { knocking, rusting } from '../../data/traces'
import { yuleNow } from '../../data/yule'
import { reducedMotion } from '../../ui/calm'
import { setHere } from '../../ui/here'
import { loop, sfx } from '../../audio/samples'
import { FLOOR_ORDER, isScp } from '../rooms/plan'
import { man, plant, R, S, C, walker, dk } from '../rooms/art'
import { siteRooms, type SiteRoom } from '../rooms/art-index'
import { OWN } from '../rooms/art-more'
import { corridorEvent } from './events'
import { badge, GATE, GUARDS, NOTE, remarks, type Text, type Walked } from './lines'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const FL: Record<Walked, { n: string; name: Text; wall: string; dado: string; floor: string; step: string; air: string }> = {
  ops: { n: '0', name: x('Operations', 'Operações'), wall: '#d9b98a', dado: '#a8593c', floor: '#7a4631', step: 'passo-madeira', air: 'escritorio' },
  files: { n: '−1', name: x('Records', 'Arquivo'), wall: '#b9cbb4', dado: '#3b6e5a', floor: '#6b4a2e', step: 'passo-madeira', air: 'ventilacao' },
  teams: { n: '−2', name: x('Teams and neighbours', 'Equipes e vizinhos'), wall: '#c3bf9a', dado: '#59663c', floor: '#4a4a3a', step: 'passo-concreto', air: 'ventilacao' },
  near: { n: '−3', name: x('You may come close', 'Pode chegar perto'), wall: '#e9d3b0', dado: '#d07a3c', floor: '#8a5a3c', step: 'passo-concreto', air: 'maquina' },
  far: { n: '−4', name: x('Keep your distance', 'Mantenha distância'), wall: '#8fa3ad', dado: '#48606e', floor: '#36444d', step: 'passo-concreto', air: 'lampada' },
  keter: { n: '−5', name: x('Keter containment', 'Contenção Keter'), wall: '#8a6a62', dado: '#5a2f2c', floor: '#33211f', step: 'passo-metal', air: 'goteira' },
}
const T = {
  en: { cut: 'See the whole building', lift: 'Lift', to: 'Go to floor', left: 'Walk left', right: 'Walk right', go: 'Go in', talk: 'Talk to', stairs: 'Stairs', down: 'Stairs down to', up: 'Stairs up to', stop: 'Gate', shut: 'My gate opens with {n} containment rooms on the badge. Yours has {h}. In a hurry? The plan of the building opens every door.', one: 'My gate opens with {n} containment rooms on the badge. You are one short. In a hurry? The plan of the building opens every door.', open: 'That is enough stamps. Mind your head.', with: 'I will walk with you.', what: 'Which door?', hint: 'Arrow keys, the wheel, or hold where you want to go', finger: 'Tap where you want to go. Hold to keep walking.' },
  'pt-BR': { cut: 'Ver o prédio inteiro', lift: 'Elevador', to: 'Ir para o andar', left: 'Andar para a esquerda', right: 'Andar para a direita', go: 'Entrar', talk: 'Falar com', stairs: 'Escada', down: 'Escada que desce para', up: 'Escada que sobe para', stop: 'Grade', shut: 'Minha grade abre com {n} salas de contenção no crachá. O seu tem {h}. Está com pressa? A planta do prédio abre todas as portas.', one: 'Minha grade abre com {n} salas de contenção no crachá. Falta uma. Está com pressa? A planta do prédio abre todas as portas.', open: 'Já tem carimbo que chega. Cuidado com a cabeça.', with: 'Eu vou com você.', what: 'Que porta?', hint: 'Use as setas, a roda do mouse, ou segure para onde quer ir', finger: 'Toque onde quer ir. Segure para continuar andando.' },
}
/** In corridor units: the person is 150 tall. */
const STEP = 330
const LIFT = 170
const FIRST = 640
const SPEED = 330
const DOOR = { w: 150, h: 246 }
const ART = { w: 300, h: 206 }
const been = (k: string, href: string) => k !== '055' && (!!getNote<Record<string, number>>('been', {})[href] || !!getMine().seen[k])
const YOU = { coat: '#ffb547', open: '#fdf6e4', s: 3, hr: 0, hair: 'short' as const, legs: '#2a3550' }

/** Things that stand between the doors. */
const PROPS: ((c: string) => string)[] = [
  (c) => plant(0, 0) + R(-30, -4, 0, 0, c),
  () => R(-34, -34, 68, 7, '#7a4a2c', 2) + S('M-28 -28V-2M28 -28V-2', '#4a2c1a', 5),
  () => R(-9, -92, 18, 40, '#c2281a', 5) + R(-5, -99, 10, 9, '#1d1512', 2) + S('M5 -94q14 4 10 20', '#1d1512', 3),
  () => R(-17, -72, 34, 72, '#e9efe9', 3) + R(-13, -112, 26, 42, '#9cc9d6', 6) + R(-6, -60, 5, 7, '#c2412d') + R(3, -60, 5, 7, '#33549c'),
  () => R(-30, -52, 60, 40, '#c9d0cc', 3) + C(-20, -6, 6, '#1d1512') + C(20, -6, 6, '#1d1512') + R(-24, -64, 22, 12, '#fdf6e4') + R(2, -60, 24, 8, '#a83a26') + S('M30 -48h12v-20', '#5a6266', 4),
]
/** On the walls. Ours, in the voice of the house. */
const POSTER: Text[] = [
  x('If you do not remember signing in, sign in again.', 'Se não lembra de ter assinado a entrada, assine de novo.'), x('Count your team. Count again.', 'Conte a sua equipe. Conte de novo.'),
  x('Lost property: 4 umbrellas, 1 shadow.', 'Achados e perdidos: 4 guarda-chuvas, 1 sombra.'), x('This wall was not here on Friday. Report it.', 'Esta parede não estava aqui na sexta. Avise.'),
  x('Blink one at a time.', 'Um pisca de cada vez.'), x('Days without an incident: please stop asking.', 'Dias sem incidente: parem de perguntar.'),
  x('Do not feed what asks politely.', 'Não alimente o que pede com educação.'), x('Tired? Tell someone. Not something.', 'Cansaço? Conte a alguém. Não a alguma coisa.'),
]
const SLIME = '<svg viewBox="-32 -40 64 46" aria-hidden="true"><ellipse cy="1" rx="24" ry="4" fill="#0d0806" opacity=".3"/><g class="wj"><path d="M-24 0Q-28 -10 -18 -13Q-16 -36 0 -36Q16 -36 18 -13Q28 -10 24 0z" fill="#f58a1f"/><path d="M-13 -15Q-12 -30 -2 -32Q-8 -24 -8 -15z" fill="#ffc27a"/></g></svg>'

export function walkView(which = 'near'): View {
  const floor = (FLOOR_ORDER as string[]).includes(which) ? (which as Walked) : 'near'
  const f = FL[floor]
  const root = document.createElement('div')
  root.className = `st wlk f-${floor}`
  let stop: (() => void)[] = []
  let offL = () => {}
  let place = 0
  // whoever has only a finger is told what a finger does
  const touch = matchMedia('(hover: none)').matches
  setHere(touch ? x('Tap the screen where you want to go, or hold your finger there to keep walking. The two big buttons do the same. Stop at a door to see inside, then go in. When a dark button shows up in the middle, something is happening: press it to do what it says.', 'Toque na tela onde quer ir, ou segure o dedo ali para continuar andando. Os dois botões grandes também servem. Pare numa porta para ver lá dentro e depois entre. Quando aparecer um botão escuro no meio, é porque está acontecendo alguma coisa: aperte para fazer o que ele diz.') : x('Walk with the arrow keys, the mouse wheel, the two big buttons, or hold the screen on the side you want to go to. Stop at a door to see inside, then go in. When a dark button shows up in the middle, something is happening: press it to do what it says.', 'Ande com as setas, com a roda do mouse, com os dois botões grandes ou segurando a tela do lado para onde quer ir. Pare numa porta para ver lá dentro e depois entre. Quando aparecer um botão escuro no meio, é porque está acontecendo alguma coisa: aperte para fazer o que ele diz.'))

  const draw = () => {
    stop.forEach((g) => g())
    stop = []
    const L = getLang() as Lang
    const t = T[L]
    const calm = reducedMotion()
    const hour = yuleNow().getHours()
    const doors = siteRooms().filter((r) => r.floor === floor)
    const gate = GATE[floor]
    const gates = getNote<Record<string, number>>('walk.gates', {})
    const shut = () => !!gate && !getNote<Record<string, number>>('walk.gates', {})[floor]
    const gap = 190
    const at = (i: number) => FIRST + i * STEP + (gate && i >= gate.after ? gap : 0)
    const gateX = gate ? at(gate.after - 1) + STEP / 2 + gap / 2 : Infinity
    const guardX = gate ? gateX - 96 : at(Math.min(2, doors.length - 1)) + 245
    const end = at(doors.length - 1) + 420
    const W = end + 190
    const i0 = FLOOR_ORDER.indexOf(floor)
    const next = (FLOOR_ORDER[i0 + 1] ?? null) as Walked | null
    const prev = (FLOOR_ORDER[i0 - 1] ?? null) as Walked | null
    const G = GUARDS[floor]
    // one lamp for each door, one for the lift, one for the gate, one for the stairs
    const lit: [number, number][] = [[0, at(0) - 14]]
    doors.forEach((_, i) => { const a = lit[lit.length - 1][1]; const b = at(i) - 14; if (b > a) lit.push([a, b]); lit.push([b, b + STEP]) })
    lit.push([lit[lit.length - 1][1], W])
    const u = (n: number) => `calc(${Math.round(n)} * var(--v))`

    const door = (r: SiteRoom, i: number) => {
      const scp = isScp(r.key)
      const mute = r.key === '2521'
      const name = mute ? '●●|●●●●●|●●|●' : r.key === '055' ? '' : r.key === '426' ? (L === 'en' ? 'Me, SCP-426' : 'Eu, SCP-426') : scp ? `SCP-${r.key}` : r.room.name[L]
      const note = mute ? '' : scp ? (NOTE[r.key] ?? OWN[r.key]?.note)?.[L] ?? '' : r.room.act[L]
      const weld = r.key === '096'
      const c = scp ? '#aab4b2' : r.accent
      const lit = been(r.key, r.href)
      return `<a class="wa-d${scp ? ' is-scp' : ''}${lit ? ' is-lit' : ''}${weld ? ' is-weld' : ''}${r.key === '106' && rusting() ? ' is-rust' : ''}${r.key === '087' && knocking() ? ' is-knock' : ''}" data-i="${i}" data-k="${r.key}" href="${r.href}" draggable="false" style="left:${u(at(i))}">
        <span class="wa-lamp" aria-hidden="true"></span>
        <span class="wa-slab" aria-hidden="true"><svg viewBox="0 0 150 246">${R(0, 0, 150, 246, dk(c, 0.42), 5)}${R(8, 8, 134, 238, c, 3)}${R(8, 150, 134, 5, dk(c, 0.18))}${R(8, 226, 134, 20, dk(c, 0.26))}${scp ? S('M20 170L56 206M44 170L80 206M68 170L104 206M92 170L128 206', '#ffcf5a', 9) + R(8, 162, 134, 6, c) + R(8, 206, 134, 7, c) : R(22, 168, 106, 46, dk(c, 0.1), 3)}${R(120, 136, 12, 26, dk(c, 0.5), 5)}</svg></span>
        <span class="wa-win" aria-hidden="true">${weld ? `<svg viewBox="0 0 300 206">${R(0, 0, 300, 206, '#59646b')}${S('M98 52L202 154M202 52L98 154', '#39434a', 7)}${[96, 204].map((a) => [50, 156].map((b) => C(a, b, 7, '#2a3237')).join('')).join('')}</svg>` : r.svg(ART.w, ART.h, L)}</span>
        <span class="wa-pl"><b>${name}</b>${note ? `<i>${note}</i>` : ''}</span></a>`
    }
    root.innerHTML = `${topbar('rooms')}<main id="main" tabindex="-1" class="wa"><div class="wa-stage bld-w${hour < 6 || hour >= 22 ? ' is-late' : ''}" style="--wall:${f.wall};--dado:${f.dado};--floor:${f.floor}">
      <div class="wa-world is-in" style="width:${u(W)}">
        <div class="wa-back" aria-hidden="true"><i class="wa-pipe"></i><i class="wa-dado"></i><i class="wa-ground"></i></div>
        ${lit.map(([a, b]) => `<i class="wa-zone" data-a="${a}" data-b="${b}" style="left:${u(a)};width:${u(b - a + 1)}" aria-hidden="true"></i>`).join('')}
        ${doors.map((_, i) => (i % 2 ? '' : `<p class="wa-post p${(i / 2) % 3}" aria-hidden="true" style="left:${u(i ? at(i) - 90 - (gate && i === gate.after ? gap : 0) : at(0) - 100)}">${i ? POSTER[(i / 2 - 1 + i0 * 2) % POSTER.length][L] : `<b>${f.n}</b>`}</p>`)).join('')}
        <section class="wa-lift" style="left:${u(LIFT)}" aria-label="${t.lift}"><b class="wa-no" aria-hidden="true">${f.n}</b><span class="wa-cab" aria-hidden="true"><i></i><i></i></span><nav>${(FLOOR_ORDER as Walked[]).map((k) => `<a href="/rooms/${k}" ${k === floor ? 'aria-current="page"' : ''} aria-label="${t.to} ${FL[k].n}, ${FL[k].name[L]}">${FL[k].n}</a>`).join('')}</nav></section>
        ${doors.map((r, i) => (i === (gate?.after ?? -1) ? `<div class="wa-gate" style="left:${u(gateX)}" aria-hidden="true"><i></i></div>` : '') + door(r, i) + (i % 2 && i < doors.length - 1 && Math.abs(at(i) + 240 - guardX) > 120 ? `<svg class="wa-prop" style="left:${u(at(i) + 240)}" viewBox="-60 -140 120 146" aria-hidden="true">${PROPS[(i + i0) % PROPS.length](f.dado)}</svg>` : '')).join('')}
        ${next || prev ? `<a class="wa-st" data-i="${doors.length}" href="/rooms/${next ?? 'ops'}" draggable="false" style="left:${u(end)}"><svg viewBox="0 0 220 290" aria-hidden="true">${R(0, 0, 220, 290, dk(f.wall, 0.55), 4)}${R(10, 10, 200, 280, '#1a1412')}${next ? Array.from({ length: 8 }, (_, i) => R(10 + i * 24, 92 + i * 25, 200 - i * 24, 25, dk(f.dado, i * 0.09))).join('') : Array.from({ length: 8 }, (_, i) => R(10 + i * 24, 265 - i * 25, 200 - i * 24, 25, dk(f.dado, 0.1 + i * 0.07))).join('')}</svg><b>${next ? t.down : t.up} ${FL[next ?? 'ops'].name[L]}</b></a>` : ''}
        <span class="wa-npc" aria-hidden="true"></span>
        <button type="button" class="wa-g" style="left:${u(guardX)}" aria-label="${t.talk} ${G.name}"><svg viewBox="-34 -112 68 120" aria-hidden="true">${man(0, 0, { h: 100, coat: G.coat, hat: G.hat, s: G.s, hr: G.hr, hair: G.hair, a: 14, b: 4, f: -1, hold: floor === 'files' ? R(-5, -6, 21, 16, '#e0a13a', 1) : R(0, -3, 13, 6, '#1d1512', 2) })}</svg></button>
        <p class="wa-say" role="status"></p>
        <span class="wa-pal" aria-hidden="true" hidden>${SLIME}</span>
        <span class="wa-you" aria-hidden="true">${walker(YOU)}</span>
      </div>
      <header class="wa-h"><h1><small>${f.n}</small> ${f.name[L]}</h1><a href="/rooms">${icons.back}<span>${t.cut}</span></a></header>
      <div class="wa-pad"><button type="button" data-dir="-1" aria-label="${t.left}">${icons.back}</button><div class="wa-mid"><p class="wa-tip">${touch ? t.finger : t.hint}</p><button type="button" class="wa-act" hidden></button><button type="button" class="wa-in" hidden>${t.go}</button></div><button type="button" data-dir="1" aria-label="${t.right}">${icons.back}</button></div>
    </div></main>`
    applyI18n(root)
    stop.push(bindTopbar(root))

    const q = <E extends Element = HTMLElement>(s: string) => root.querySelector<E>(s)!
    const stage = q('.wa-stage'), world = q('.wa-world'), you = q('.wa-you'), say = q('.wa-say'), guard = q('.wa-g'), inn = q<HTMLButtonElement>('.wa-in'), pal = q('.wa-pal'), npc = q('.wa-npc'), tip = q('.wa-tip'), act = q<HTMLButtonElement>('.wa-act')
    const all = [...root.querySelectorAll<HTMLAnchorElement>('[data-i]')]
    const zones = [...root.querySelectorAll<HTMLElement>('.wa-zone')]
    const spot = (el: HTMLElement) => (+el.dataset.i! === doors.length ? end + 110 : at(+el.dataset.i!) + DOOR.w / 2)
    const locks = () => all.forEach((d) => (d.inert = shut() && spot(d) > gateX))
    locks()

    let v = 1
    let sw = 0
    let pos = place || LIFT + 110
    let goal: number | null = null
    let dir = 0
    /** Speed now, in units a second: it takes a moment to start and to stop. */
    let vel = 0
    /** For how long somebody has been walking without a pause: after a while the visitor breaks into a jog. */
    let long = 0
    let held = false
    let quick = false
    const steps = new Set<() => void>()
    let cam = -1
    let near: HTMLAnchorElement | null = null
    let going = false
    let gx = guardX
    let palX = 0
    let walked = 0
    const size = () => {
      const h = stage.clientHeight
      sw = stage.clientWidth
      v = Math.min(h / 560, sw / 335)
      stage.style.setProperty('--v', `${v.toFixed(3)}px`)
      cam = -1
      paint(0)
    }
    const paint = (dt: number) => {
      const want = Math.max(0, Math.min(W * v - sw, pos * v - sw / 2 + (dir || 0) * 40))
      cam = cam < 0 || calm || !dt ? want : cam + (want - cam) * Math.min(1, dt * 4.5)
      world.style.transform = `translate3d(${(-cam).toFixed(1)}px,0,0)`
      you.style.transform = `translate3d(${(pos * v).toFixed(1)}px,0,0)`
      guard.style.transform = `translate3d(${((gx - guardX) * v).toFixed(1)}px,0,0)`
      if (say.classList.contains('is-up')) {
        // the balloon stays on the screen; its tail stays on the guard
        const half = say.offsetWidth / 2
        const on = Math.max(half + 10, Math.min(sw - half - 10, gx * v - cam))
        say.style.transform = `translate3d(${(on + cam - half).toFixed(1)}px,0,0)`
        say.style.setProperty('--tail', `${Math.max(14, Math.min(half * 2 - 14, gx * v - cam - on + half)).toFixed(0)}px`)
      }
      if (!pal.hidden) pal.style.transform = `translate3d(${(palX * v).toFixed(1)}px,0,0)`
      steps.forEach((g) => g())
      return Math.abs(want - cam) > 0.6
    }
    // ---- what the visitor is close to
    const look = () => {
      zones.forEach((z) => z.classList.toggle('is-on', pos > +z.dataset.a! - 190 && pos < +z.dataset.b! + 190))
      const hit = all.find((d) => !d.inert && Math.abs(spot(d) - pos) < 74) ?? null
      if (hit !== near) {
        if (near) {
          near.classList.remove('is-on')
          // the statue is somewhere else every time nobody is at its window
          if (near.dataset.k === '173') near.style.setProperty('--mv', `${[-30, 20, 38, -16, 0][Math.floor(pos) % 5]}px`)
        }
        near = hit
        near?.classList.add('is-on')
        inn.hidden = !near || !act.hidden
        tip.hidden = !!near || !act.hidden || walked > 500
        const k = near?.dataset.k
        if (k === '682') sfx('impacto', { vol: 0.16, rate: 0.7 })
        else if (k === '087') knocking() && sfx('batida-porta', { vol: 0.2 })
        else if (k) sfx('trinco', { vol: 0.08 })
        if (k === '999' && getMine().seen['999'] && pal.hidden) {
          pal.hidden = false
          palX = pos + 60
          sfx('agua', { vol: 0.1, rate: 1.4 })
        }
      }
      const close = Math.abs(gx - pos) < 120
      if (close && !guard.classList.contains('is-by')) { guard.classList.add('is-by'); /* what is happening on the floor comes before small talk; the gate still answers */ if (shut() || !stage.classList.contains('is-ev')) speak() }
      if (!close && Math.abs(gx - pos) > 230) { guard.classList.remove('is-by'); say.classList.remove('is-up') }
      guard.classList.toggle('is-r', pos > gx)
    }
    // ---- what the guard says
    let turn = 0
    const put = (s: string) => { say.textContent = ''; const b = document.createElement('b'); b.textContent = G.name; say.append(b, ` ${s}`); say.classList.add('is-up'); paint(0.001) }
    const speak = () => {
      if (shut()) {
        const h = badge()
        if (h < gate!.need) return put((gate!.need - h === 1 ? t.one : t.shut).replace('{n}', String(gate!.need)).replace('{h}', String(h)))
        setNote('walk.gates', { ...gates, [floor]: 1 })
        locks()
        q('.wa-gate').classList.add('is-open')
        sfx('porta-pesada', { vol: 0.35 })
        return put(floor === 'keter' ? `${t.open} ${t.with}` : t.open)
      }
      const said = getNote<string[]>('walk.said', [])
      const fresh = remarks(floor, hour).filter(([k]) => !said.includes(k))
      const pick = turn++ % 2 === 0 && fresh[0]
      if (pick) setNote('walk.said', [pick[0], ...said].slice(0, 8))
      put(pick ? pick[1][L] : G.talk[(Math.floor(Date.now() / 60_000) + turn) % G.talk.length][L])
    }
    if (gate && !shut()) q('.wa-gate').classList.add('is-open')
    /** Tab goes from door to door: the visitor hurries there and the corridor goes along. */
    const reach = (to: number) => { if (held0) return; if (calm) { pos = to; goal = null; look(); return paint(0) } goal = to; quick = true; run() }
    guard.addEventListener('click', () => { if (held0) return; goal = gx + (pos < gx ? -84 : 84); run(); speak() })

    // ---- walking
    let raf = 0
    let then = 0
    let foot = 0
    const run = () => { if (!raf) { then = performance.now(); raf = requestAnimationFrame(tick) } }
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - then) / 1000))
      then = now
      // a finger or a mouse that stays down keeps pointing at the same place of the screen while the corridor goes by
      if (press && held) goal = (press.x - stage.getBoundingClientRect().left + cam) / v
      const far = goal === null ? Infinity : Math.abs(goal - pos)
      const d = held0 ? 0 : dir || (far < (held ? 14 : 2) || far === Infinity ? 0 : Math.sign(goal! - pos))
      long = d ? long + dt : 0
      const most = SPEED * (quick ? 2.8 : dir ? 1 + Math.min(0.7, Math.max(0, long - 0.8) * 0.7) : 1 + Math.min(0.8, Math.max(0, far - 420) / 500))
      const want = going ? 0 : d * (dir ? most : Math.min(most, far * 7 + 24))
      vel = calm && !d ? 0 : vel + (want - vel) * Math.min(1, dt * (d ? 11 : 16))
      const old = pos
      const lo = LIFT - 10
      const hi = shut() ? gateX - 40 : W - 90
      if (!dir && goal !== null && d && Math.abs(vel * dt) >= far) { pos = goal; vel = 0 } else pos += vel * dt
      if (pos <= lo || pos >= hi) { if (goal !== null && !held && (pos <= lo ? goal <= lo : goal >= hi)) goal = null; pos = Math.max(lo, Math.min(hi, pos)); vel = 0 }
      const moving = Math.abs(pos - old) > 0.05
      if (!d && !moving && !held) { goal = null; quick = false; vel = 0 }
      walked += Math.abs(pos - old)
      you.classList.toggle('is-walk', moving)
      if (moving) you.classList.toggle('is-back', pos < old)
      you.style.setProperty('--gait', `${(620 / Math.max(0.8, Math.abs(vel) / SPEED * 1.25)).toFixed(0)}ms`)
      if (moving && (foot -= dt * Math.max(0.7, Math.abs(vel) / SPEED)) < 0) { foot = 0.36; sfx(f.step, { vol: 0.1 }) }
      // Rosa does not let anybody go past the gate alone
      const trail = floor === 'keter' && !shut() && pos > gateX - 20
      const gw = trail ? pos - 120 : guardX
      const gs = Math.abs(gw - gx) > 4 && (trail || pos < gateX) ? Math.sign(gw - gx) * Math.min(Math.abs(gw - gx), SPEED * 0.94 * dt) : 0
      gx += gs
      guard.classList.toggle('is-step', !!gs)
      if (!pal.hidden) palX += (pos + (you.classList.contains('is-back') ? 62 : -62) - palX) * Math.min(1, dt * 2)
      look()
      const pan = paint(dt)
      place = pos
      raf = moving || (goal !== null && !held0) || pan || gs || (dir && !held0) || held || Math.abs(vel) > 1 || (!pal.hidden && Math.abs(palX - pos) > 70) ? requestAnimationFrame(tick) : 0
    }
    let press: { x: number; y: number; id: number; t: number } | null = null
    let held0 = false
    const enter = (el: HTMLAnchorElement) => {
      if (going || held0) return
      going = true
      sfx(+el.dataset.i! === doors.length ? f.step : 'porta-metal', { vol: 0.35 })
      setNote('walk.from', { p: el.getAttribute('href')!.slice(1) })
      const go = () => goPage(el.getAttribute('href')!)
      if (calm) return go()
      el.classList.add('is-go')
      you.classList.add('is-gone')
      const id = window.setTimeout(go, 420)
      stop.push(() => clearTimeout(id))
    }
    inn.addEventListener('click', () => near && enter(near))
    all.forEach((d) => {
      d.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
        e.preventDefault()
        e.stopPropagation()
        // the first tap walks there; the second goes in. Whoever presses Enter on a door wants to go in.
        if (near === d || !e.detail) return enter(d)
        goal = spot(d)
        run()
      })
      d.addEventListener('focus', () => { stage.scrollLeft = 0; if (d.matches(':focus-visible')) reach(spot(d)) })
    })
    guard.addEventListener('focus', () => { stage.scrollLeft = 0; if (guard.matches(':focus-visible')) reach(gx - 84) })
    q('.wa-lift').addEventListener('focusin', () => { stage.scrollLeft = 0; if (q('.wa-lift').querySelector(':focus-visible')) reach(LIFT + 110) })
    root.querySelectorAll('.wa-lift a').forEach((a) => a.addEventListener('click', () => { sfx('elevador-sino', { vol: 0.2 }); sfx('elevador-porta', { vol: 0.25, at: 0.3 }) }))
    stage.addEventListener('scroll', () => (stage.scrollLeft = 0))
    // ---- mouse and finger: a tap goes there; held down, the visitor keeps walking towards it. It may start on a door.
    let dragged = false
    let wait = 0
    const grab = () => { if (!press || held) return; held = true; dragged = true; quick = false; run() }
    stage.addEventListener('pointerdown', (e) => {
      dragged = false
      if (press || (e.pointerType === 'mouse' && e.button) || (e.target as Element).closest('button, nav, .wa-h, .wa-pad')) return
      press = { x: e.clientX, y: e.clientY, id: e.pointerId, t: performance.now() }
      clearTimeout(wait)
      if ((e.target as Element).closest('a')) { wait = window.setTimeout(grab, 280); return }
      goal = (e.clientX - stage.getBoundingClientRect().left + cam) / v
      quick = false
      run()
      wait = window.setTimeout(grab, 180)
    })
    const move = (e: PointerEvent) => {
      if (press?.id !== e.pointerId) return
      if (!held && Math.abs(e.clientX - press.x) > 14) grab()
      press.x = e.clientX
      if (held) run()
    }
    const drop = (e: PointerEvent) => {
      if (press?.id !== e.pointerId) return
      clearTimeout(wait)
      press = null
      // after holding, letting go stops; after a tap, the visitor still arrives
      if (held) { held = false; goal = null }
    }
    addEventListener('pointermove', move)
    addEventListener('pointerup', drop)
    addEventListener('pointercancel', drop)
    // letting go over a door after a walk is not a tap on it
    stage.addEventListener('click', (e) => { if (dragged) { dragged = false; e.preventDefault(); e.stopPropagation() } }, true)
    stage.addEventListener('wheel', (e) => {
      if (e.ctrlKey) return
      e.preventDefault()
      const by = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 30 : 1)
      goal = Math.max(LIFT - 10, Math.min(W - 90, (goal ?? pos) + by * 1.25))
      quick = false
      run()
    }, { passive: false })
    root.querySelectorAll<HTMLElement>('[data-dir]').forEach((b) => {
      const on = (e: PointerEvent) => { b.setPointerCapture(e.pointerId); goal = null; dir = +b.dataset.dir!; run() }
      const off = () => (dir = 0)
      b.addEventListener('pointerdown', on)
      ;(['pointerup', 'pointercancel', 'lostpointercapture'] as const).forEach((n) => b.addEventListener(n, off))
      // a press from the keyboard goes one door along; a press from a finger does not keep the keyboard for itself
      b.addEventListener('click', (e) => { if (e.detail) b.blur(); else { goal = pos + +b.dataset.dir! * STEP; run() } })
      b.addEventListener('contextmenu', (e) => e.preventDefault())
    })
    // ---- keyboard: with two arrows down the last one counts, and letting it go returns to the other
    const KEY: Record<string, number> = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }
    const keys: string[] = []
    const steer = () => { const to = KEY[keys[keys.length - 1]] ?? 0; if (to && to !== dir) { goal = null; quick = false; long = 0 } dir = to; run() }
    const free = (e: KeyboardEvent) => { const el = e.target as Element; return !el.closest?.('a, button, input, select, textarea') || !!el.closest('.wa-pad') }
    const down = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || (e.target as Element).closest?.('input, textarea, select, dialog, [role=dialog]') || document.querySelector('dialog[open]')) return
      if (KEY[e.code]) { e.preventDefault(); if (!keys.includes(e.code)) { keys.push(e.code); steer() } return }
      if (e.repeat) return
      // what is happening comes first; without anything happening, the same keys open the door
      const space = e.key === ' ' || e.key === 'Enter'
      const pad = (e.target as Element).closest?.('.wa-pad')
      if (e.code === 'KeyE' || e.key === 'ArrowUp' || e.code === 'KeyW' || (space && free(e) && !pad)) {
        if (!act.hidden && e.key !== 'ArrowUp' && e.code !== 'KeyW') { e.preventDefault(); act.click() } else if (near) { e.preventDefault(); enter(near) } else if (!act.hidden) { e.preventDefault(); act.click() }
      }
    }
    const up = (e: KeyboardEvent) => { const i = keys.indexOf(e.code); if (i >= 0) { keys.splice(i, 1); steer() } }
    const idle = () => { dir = 0; keys.length = 0; held = false; press = null; goal = null }
    addEventListener('keydown', down)
    addEventListener('keyup', up)
    addEventListener('blur', idle)
    const ro = new ResizeObserver(size)
    ro.observe(stage)
    stop.push(() => removeEventListener('keydown', down), () => removeEventListener('keyup', up), () => removeEventListener('blur', idle), () => removeEventListener('pointermove', move), () => removeEventListener('pointerup', drop), () => removeEventListener('pointercancel', drop), () => clearTimeout(wait), () => ro.disconnect(), () => cancelAnimationFrame(raf))

    // ---- somebody else is also working
    if (!calm) {
      const crew = [{ coat: '#f3e6cb', open: '#c2412d', s: 0, hair: 'curly' as const }, { coat: '#fdfbf2', open: '#2f7f77', s: 4, hr: 1, hair: 'bob' as const }, { coat: '#e0a13a', s: 2, hair: 'bun' as const }]
      npc.innerHTML = walker(crew[i0 % 3])
      npc.classList.add('is-walk')
      let a = at(1)
      const lim = gate ? gateX - 200 : at(Math.max(2, doors.length - 2))
      const trip = () => {
        const b = at(Math.floor(Math.random() * 3)) + (Math.random() > 0.5 ? STEP * 1.5 : 0)
        const to = Math.min(lim, b === a ? b + STEP : b)
        const ms = (Math.abs(to - a) / 120) * 1000
        npc.classList.toggle('is-back', to < a)
        npc.classList.add('is-walk')
        npc.style.transition = 'none'
        npc.style.left = u(a)
        void npc.offsetWidth
        npc.style.transition = `left ${ms}ms linear`
        npc.style.left = u(to)
        a = to
        id = window.setTimeout(() => { npc.classList.remove('is-walk'); id = window.setTimeout(trip, 2500 + Math.random() * 5000) }, ms)
      }
      let id = window.setTimeout(trip, 800)
      stop.push(() => clearTimeout(id))
    }
    const air = loop(f.air, 0.12)
    stop.push(() => air.stop())
    // back from a room: at its door
    const from = getNote<{ p: string } | null>('walk.from', null)
    if (!place && from) { const d = all.find((a) => a.getAttribute('href') === from.p && !a.inert); if (d) pos = spot(d) }
    size()
    look()
    paint(0)
    // ---- and something happens on this floor: events.ts
    let doing: (() => void) | undefined
    act.addEventListener('click', () => { const g = doing; if (document.activeElement === act) act.blur(); g?.() })
    if (doors.length > 1) stop.push(corridorEvent({
      floor, L, calm, stage, world, you, x: at(0) + 240, guardX, W, lift: LIFT, doors: doors.map((_, i) => at(i) + DOOR.w / 2),
      pos: () => pos, facing: () => (you.classList.contains('is-back') ? -1 : 1), seen: () => [cam / v, (cam + sw) / v],
      onStep: (g) => { steps.add(g); return () => steps.delete(g) },
      go: (to, fast) => { goal = to; quick = !!fast; run() },
      hold: (on) => { held0 = on; inn.hidden = on || !near || !act.hidden; if (on) { goal = null; vel = 0; you.classList.remove('is-walk') } else run() },
      act: (label, g) => { doing = g; act.hidden = !label; if (label) act.textContent = label; /* one thing at a time: the door itself still opens */ inn.hidden = !!label || !near || held0; tip.hidden = !!label || !!near || walked > 500 },
      dress: (o) => { you.innerHTML = walker(o ?? YOU) },
    }))
  }
  return {
    el: root,
    title: () => `${FL[floor].name[getLang()]} · SCPVerse`,
    mount() { draw(); offL = onLang(draw) },
    unmount() { offL(); stop.forEach((g) => g()); stop = [] },
  }
}
