// P10: the Site. A living cutaway of the building, from the roof to the deep: every room is drawn as itself and is a
// door. People cross the halls and take the lift, the light stays on where the visitor has been, the hour and the
// weather change it. Places: rooms-plan.ts. Drawings: site-art*.ts (site-art-index.ts describes them for other views).
import { goPage } from '../address'
import { labelOf } from '../data/label'
import './rooms.css'
import { applyI18n, getLang, onLang, type Lang } from '../i18n'
import { lightPick, onLight } from '../ui/light'
import type { View } from '../router'
import { bindTopbar, foot, topbar } from '../ui/topbar'
import type { Floor, Room } from '../data/rooms'
import { scps } from '../data/scps'
import { getMine, getNote } from '../store'
import { esc, type Text } from '../ui/scp-page'
import { icons } from '../ui/icons'
import { knocking, rusting } from '../data/traces'
import { yuleNight, yuleNow } from '../data/yule'
import { reducedMotion } from '../ui/calm'
import { setHere } from '../ui/here'
import { loop, sfx, type Layer } from '../audio/samples'
import { FLOOR_ORDER, isScp, plan, type Placed, type Plan } from './rooms-plan'
import { C, E, K, P, R, S, walker, type Man } from './site-art'
import { cloud, ground, hills } from './site-art-ground'
import { drawOf, shapeOf, works } from './site-art-index'
import { OWN } from './site-art-more'
import { openWorks, worksAt } from './rooms-works'
import { intercom, type Car } from './rooms-calls'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  en: { h: 'The Site', up: 'R', roof: 'Roof', p: 'Every room is a door. The lights stay on where you have been.', find: 'Find a room', findL: 'Name or number', none: 'No door with that name in this building.', close: 'Close', walk: 'Walk this floor', ours: 'This building was drawn by SCPVerse. It is not one of the Sites on the wiki. The people on the intercom are ours too; what each SCP does comes from its file.', been: 'You have been here', lift: 'Lift', works: 'Being built', down: 'The stairs go on. The drawing does not.', lib: 'The library', libP: 'Here we step out of the story: these rooms are about the SCP Wiki', floor: 'Floor' },
  'pt-BR': { h: 'O Sítio', up: 'T', roof: 'Telhado', p: 'Cada sala é uma porta. A luz fica acesa por onde você já passou.', find: 'Procurar uma sala', findL: 'Nome ou número', none: 'Neste prédio não tem porta com esse nome.', close: 'Fechar', walk: 'Andar por aqui', ours: 'Este prédio foi desenhado pelo SCPVerse. Ele não é um dos Sítios da wiki. Quem chama no interfone também é nosso; o que cada SCP faz vem da ficha dele.', been: 'Você já esteve aqui', lift: 'Elevador', works: 'Em obras', down: 'A escada continua. O desenho, não.', lib: 'A biblioteca', libP: 'Aqui a gente sai da história: estas salas falam da SCP Wiki', floor: 'Andar' },
}
const FLOORS: Record<Exclude<Floor, 'library'>, { n: string; name: Text; tip: Text }> = {
  ops: { n: '0', name: x('Operations', 'Operações'), tip: x('Where the shift happens', 'Onde o turno acontece') },
  files: { n: '−1', name: x('Records', 'Arquivo'), tip: x('Paper, tape and thread', 'Papel, fita e fio') },
  teams: { n: '−2', name: x('Teams and neighbours', 'Equipes e vizinhos'), tip: x('Who works with us, and who does not', 'Quem está do nosso lado, e quem não está') },
  near: { n: '−3', name: x('Containment', 'Contenção'), tip: x('You may come close', 'Pode chegar perto') },
  far: { n: '−4', name: x('Containment', 'Contenção'), tip: x('Keep your distance', 'Mantenha distância') },
  keter: { n: '−5', name: x('Keter containment', 'Contenção Keter'), tip: x('Nobody comes down here alone', 'Ninguém desce aqui sozinho') },
}
/** What the lift's panel has engraved beside a button, on a phone. Two floors are called Containment, so there it says how near. */
const SHORT: Partial<Record<Floor, Text>> = { teams: x('Teams', 'Equipes'), near: x('Up close', 'De perto'), far: x('From afar', 'De longe'), keter: x('Keter', 'Keter') }
/** One room calls at a time; it changes every hour. */
const CALLS: [string, Text][] = [
  ['dispatch', x('The phone is ringing', 'O telefone está tocando')], ['079', x('It switched itself on', 'Ele acendeu a tela sozinho')], ['tapes', x('Somebody left a tape running', 'Deixaram uma fita rodando')], ['294', x('There is a full cup in it', 'Tem um copo cheio nela')],
  ['cameras', x('Camera 5 is flickering', 'A câmera 5 está falhando')], ['1171', x('The window has fogged up', 'A janela embaçou')], ['board', x('There is a new note on it', 'Prenderam um bilhete novo')], ['999', x('It wants company', 'Ele quer companhia')],
]
/** What you hear when you come near a door. */
const HEAR: Record<string, string> = { dispatch: 'telefone', '914': 'engrenagem', '079': 'monitor', '087': 'batida-porta', '662': 'sino-mao', '426': 'torradeira', '294': 'cafe', tapes: 'fita-entra', files: 'gaveta', '3000': 'agua', '173': 'vassoura', '2295': 'tesoura', '1762': 'asas-papel', '1230': 'livro', seized: 'carimbo', mtf: 'porta-metal', '2317': 'porta-madeira', '106': 'metal', '330': 'papel', create: 'papel', 'site-43': 'corrente', '049': 'caneta', '5031': 'copo', '895': 'monitor', cameras: 'monitor', years: 'papel', '939': 'porta-pesada' }
const AIR: Record<Floor, string> = { ops: 'escritorio', files: 'ventilacao', teams: 'ventilacao', near: 'maquina', far: 'lampada', keter: 'goteira', library: 'relogio' }

/** Nobody remembers having been to SCP-055, the lights included. */
const been = (r: Room, key: string) => key !== '055' && (!!getNote<Record<string, number>>('been', {})[r.href] || !!getMine().seen[key])
function call(): [string, Text] {
  const hour = yuleNow().getHours()
  // now and then, not all day: one hour in four
  if (knocking() && hour % 4 === new Date(getNote('trace.087', 0)).getHours() % 4) return ['087', x('Somebody is knocking', 'Alguém está batendo')]
  if (Object.keys(getNote('been', {})).length < 2 && !getNote('first.step', 0)) return ['cleaning', x('Start with this one', 'Comece por esta')]
  if (!(new Date().toLocaleDateString('sv') in getNote<Record<string, number>>('daily.log', {}))) return ['daily', x('A new envelope came', 'Chegou um envelope novo')]
  return CALLS[hour % CALLS.length]
}
export type Light = 'dawn' | 'day' | 'dusk' | 'night'
export const lightOf = (h: number): Light => (h < 6 || h >= 20 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'dusk')
type Sky = 'clear' | 'cloud' | 'rain' | 'snow' | 'wind'
/** The weather over the Site: ours, the same for everybody on the same day. */
const weather = (d: Date): Sky => {
  const n = (d.getFullYear() * 372 + d.getMonth() * 31 + d.getDate()) * 7 % 10
  if (d.getMonth() === 11 || d.getMonth() < 2) return n < 7 ? 'snow' : n < 8 ? 'clear' : 'cloud'
  return n < 3 ? 'clear' : n < 6 ? 'cloud' : n < 8 ? 'rain' : 'wind'
}

const names = (r: Room, key: string, L: Lang): [string, string] => {
  if (!isScp(key)) return [r.name[L], '']
  if (key === '2521') return ['●●|●●●●●|●●|●', '']
  if (key === '055') return ['SCP-055', '']
  const nick = r.name[L].replace(/^SCP-\d+, /, '')
  return key === '426' ? [L === 'en' ? 'Me, SCP-426' : 'Eu, SCP-426', ''] : [labelOf(key, L), nick]
}
const px = (n: number) => +n.toFixed(1)
const place = (s: { x: number; y: number; w: number; h: number }) => `--x:${px(s.x)};--y:${px(s.y)};--w:${px(s.w)};--h:${px(s.h)}`

function door({ room: r, key, slot }: Placed, L: Lang, on: [string, Text], kind: Plan['kind']): string {
  const plate = kind === 'wide' ? 24 : 40
  const art = (d: ReturnType<typeof drawOf>) => `<span class="rm-f"><svg viewBox="0 0 ${px(slot.w)} ${px(slot.h - plate)}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${d(slot.w, slot.h - plate, L)}</svg></span>`
  const shape = `s-${shapeOf(key)}`
  if (!r) return `<div class="rm is-works ${shape} k-${isScp(key) ? 'scp' : 'room'}" style="${place(slot)}">${art(works)}<span class="rm-n"><b>${isScp(key) ? `SCP-${key}` : ''}</b> <i>${T[L].works}</i></span></div>`
  const [name, nick] = names(r, key, L)
  const lit = been(r, key)
  const now = on[0] === key
  const k = r.floor === 'library' ? 'lib' : isScp(key) ? 'scp' : 'room'
  const act = key === '2521' ? '' : r.act[L]
  // at 1440 a letter is about 8 units; a second name that does not fit is left for when the visitor comes near
  const fits = kind === 'tall' || name.length * 8.7 + nick.length * 7.1 + 26 + (lit ? 18 : 0) < slot.w
  const small = slot.w < (kind === 'wide' ? 165 : 170)
  return `<a class="rm k-${k} ${shape}${lit ? ' is-lit' : ''}${now ? ' is-now' : ''}${key === '087' && now ? ' is-knock' : ''}${small ? ' is-small' : ''}${k === 'room' && act.length * 7 + 18 > slot.w ? ' is-long' : ''}${key === 'site-43' ? ' is-two' : ''}" href="${r.href}" data-k="${key}" style="${place(slot)}">${art(drawOf(key))}${now ? `<em${slot.x + slot.w > (kind === 'wide' ? 1380 : 370) && slot.w < 300 ? ' class="to-r"' : ''}>${on[1][L]}</em>` : ''}<span class="rm-n"><b>${esc(name)}</b>${nick ? ` <i${fits ? '' : ' class="xt"'}>${esc(nick)}</i>` : ''}${act ? `<span class="rm-a"><span class="sr-only">. </span>${act}</span>` : ''}${lit ? `<span class="sr-only">. ${T[L].been}</span>` : ''}</span></a>`
}

const BOX = `<g transform="translate(-2 0)">${R(-6, -8, 26, 20, '#a9713c')}${S('M-6 2h26', '#7a4e26', 2)}</g>`
const FOLDERS = R(-5, -6, 21, 5, '#c2412d', 1) + R(-3, -1, 21, 5, '#fdf6e4', 1) + R(-5, 4, 21, 5, '#e0a13a', 1)
const CUP = R(2, -5, 9, 12, '#fffaf0', 1) + R(2, -5, 9, 3, '#c2281a')
const PLANT = S('M8 -6q-8-12-12-10M8 -6q0-16 3-18M8 -6q8-10 12-8', '#2f6b4d', 4) + P('M0 -5h16l-3 14h-10z', '#c2603a')
const TORCH = `<g class="tch">${P('M10 0L92 -16V26z', '#fff3c4', '', 0, 'opacity=".32"')}</g>${R(0, -3, 13, 6, K, 2)}`
type Who = Man & { carry?: string }
const CREW: Record<Exclude<Floor, 'library'>, Who[]> = {
  ops: [{ coat: '#f3e6cb', open: '#c2412d', s: 0, hair: 'curly', carry: FOLDERS }, { coat: '#33549c', hat: 'cap', s: 1 }, { coat: '#7a5a9a', s: 4, hr: 2, hair: 'bob', carry: CUP }, { coat: '#e0a13a', s: 2, hair: 'bun' }],
  files: [{ coat: '#1f6d68', s: 1, hr: 3, hair: 'bun', carry: BOX }, { coat: '#f3e6cb', open: '#1f6d68', s: 2, carry: FOLDERS }, { coat: '#a83a26', s: 4, hr: 1, hair: 'bob' }, { coat: '#5a6a9a', s: 3, carry: CUP }],
  teams: [{ coat: '#23301f', hat: 'cap', s: 2, legs: '#1c2417' }, { coat: '#23301f', s: 1, hr: 1, hair: 'bun', legs: '#1c2417', carry: BOX }, { coat: '#f3e6cb', open: '#5a8fa8', s: 0, hair: 'curly' }, { coat: '#c2412d', s: 3, carry: PLANT }],
  near: [{ coat: '#fdfbf2', open: '#2f7f77', s: 0, carry: CUP }, { coat: '#e0702c', s: 1, hr: 2 }, { coat: '#fdfbf2', open: '#7a5a9a', s: 4, hr: 1, hair: 'bob', carry: FOLDERS }, { coat: '#e0a13a', s: 2, hair: 'curly', carry: PLANT }],
  far: [{ coat: '#e0702c', hat: 'cap', s: 2, carry: BOX }, { coat: '#2a3a4a', hat: 'cap', s: 0 }, { coat: '#fdfbf2', open: '#5a8fa8', s: 3, hair: 'bun' }],
  keter: [{ coat: '#2a3a4a', hat: 'cap', s: 1 }, { coat: '#e0a13a', hat: 'hood', s: 0, carry: BOX }, { coat: '#2a3a4a', hat: 'cap', s: 4, hr: 2 }],
}
const GUARD: Who = { coat: '#33416b', hat: 'cap', s: 3, carry: TORCH }
/** SCP-999 is let out now and then; it leaves the hall cleaner than the people do. */
const SLIME = `<svg viewBox="-32 -106 64 112" aria-hidden="true">${E(0, 1, 24, 4, '#0d0806', 'opacity=".3"')}<g class="wj">${P('M-24 0Q-28 -10 -18 -13Q-16 -36 0 -36Q16 -36 18 -13Q28 -10 24 0z', '#f58a1f')}${P('M-13 -15Q-12 -30 -2 -32Q-8 -24 -8 -15z', '#ffc27a')}${C(3, -19, 2.6, K)}${C(13, -19, 2.6, K)}${S('M4 -12q5 4 9 0', K, 2)}</g></svg>`

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function roomsView(): View {
  const root = document.createElement('div')
  root.className = 'st'
  root.innerHTML = `${topbar('rooms')}<main id="main" tabindex="-1"></main>${foot()}`
  const main = root.querySelector('main')!
  const small = matchMedia('(max-width: 1199px)')
  /** A4: on a phone the lift's panel lies across the top of the screen, over the building, and has a button for the roof. */
  const lying = matchMedia('(max-width: 720px)')
  let off: (() => void)[] = []
  let stop: (() => void)[] = []
  let air: { name: string; l: Layer } | null = null
  setHere(x('Tap a room to go in. The lift buttons take you to a floor, and "Find a room" lists every door.', 'Toque numa sala para entrar. Os botões do elevador levam a cada andar, e "Procurar uma sala" lista todas as portas.'))

  const draw = () => {
    stop.forEach((f) => f())
    stop = []
    const L = getLang()
    const t = T[L]
    const calm = reducedMotion()
    const p = plan(small.matches ? 'tall' : 'wide')
    const on = call()
    const when = yuleNow()
    const light: Light = lightPick() === 'auto' ? lightOf(when.getHours()) : lightPick() === 'dark' ? 'night' : 'day'
    const sky = weather(when)
    const winter = when.getMonth() === 11 || when.getMonth() < 2
    const list = (f: Floor) => p.list.filter((r) => r.floor === f)
    const floors = FLOOR_ORDER as Exclude<Floor, 'library'>[]
    const heads = [...floors, 'library' as const].map((f) => ({ id: f, n: f === 'library' ? '' : FLOORS[f].n, name: f === 'library' ? t.lib : FLOORS[f].name[L], tip: f === 'library' ? t.libP : FLOORS[f].tip[L] }))
    const bits = (n: number, cls: string) => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="left:${(i * 61.8) % 100}%;--t:${cls === 'drop' ? 0.7 + (i % 5) * 0.09 : 7 + (i % 6) * 1.4}s;--l:-${((i * 0.77) % 9).toFixed(1)}s;--s:${1 + (i % 3) * 0.45}"></i>`).join('')
    main.innerHTML = `<div class="st-w is-${p.kind} l-${light} w-${sky}${winter ? ' is-winter' : ''}${yuleNight(when) ? ' is-yule' : ''}" style="--W:${p.W};--H:${p.H};--g:${p.ground}">
      <header class="st-h"><h1>${t.h}</h1><p>${t.p}</p><button type="button" class="st-find">${icons.find}<span>${t.find}</span></button></header>
      <div class="bld"><div class="sky" aria-hidden="true"><i class="orb"></i>${light === 'night' || light === 'dusk' ? `<svg class="stars" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMin slice">${Array.from({ length: 90 }, (_, i) => [(i * 137.5) % 1000, (i * 83.3) % 380, i % 3]).filter(([a, b]) => a > 640 || b < 105 || b > 178).map(([a, b, c]) => C(a, b, 0.5 + c * 0.35, '#fff')).join('')}</svg>` : ''}${sky !== 'clear' ? [0.9, 1.3, 0.7].map((s, i) => `<span class="cl" style="--i:${i}">${cloud(s)}</span>`).join('') : `<span class="cl" style="--i:1">${cloud(0.8)}</span>`}${hills(p)}</div>
        <div class="rail"><nav class="btns" aria-label="${t.lift}">${[{ id: 'library' as const, n: t.up, name: t.roof }, ...heads.slice(0, 6)].map((f) => `<button type="button" data-go="${f.id}"${f.id === 'library' ? ' class="is-up"' : ''} aria-label="${f.id === 'library' ? '' : `${t.floor} ${f.n}, `}${f.name}${f.id === 'near' || f.id === 'far' ? `. ${SHORT[f.id]![L]}` : ''}"><b>${f.n}</b><span>${SHORT[f.id]?.[L] ?? f.name}</span></button>`).join('')}<button type="button" class="st-find" aria-label="${t.find}">${icons.find}</button></nav></div>
        ${ground(p, L)}
        <div class="wx" aria-hidden="true">${calm ? '' : sky === 'snow' ? bits(small.matches ? 16 : 34, 'flake') : sky === 'rain' ? bits(small.matches ? 18 : 40, 'drop') : ''}</div>
        ${worksAt(p, L)}
        <div class="shaft" style="--x:${p.shaft.x};--w:${p.shaft.w};--y:${p.ground - (p.kind === 'wide' ? 140 : 86)}" aria-hidden="true"><div class="car"><svg viewBox="0 0 70 96" preserveAspectRatio="none">${R(0, 0, 70, 96, '#e0a13a', 4)}${R(6, 9, 58, 80, '#fff0b8')}${R(0, 0, 70, 6, '#ffcf5a', 3)}${P('M6 89L20 78H50L64 89z', '#c98a3a')}</svg><span class="you">${walker({ coat: '#2f7f77', s: 3, hair: 'short' })}</span></div></div>
        ${heads.map((f) => { const h = f.id === 'library' ? { ...p.lib, y: p.lib.y } : p.halls.find((v) => v.floor === f.id)!; return `<section class="fl" data-f="${f.id}" aria-labelledby="fl-${f.id}"><h2 id="fl-${f.id}" tabindex="-1" style="${place(h)}"${f.id === 'library' ? ' class="is-lib"' : ''}>${f.n ? `<span class="sr-only">${t.floor} </span><b>${f.n}</b> ` : ''}<span class="fl-w">${f.name}</span><span class="sr-only">. </span><span class="fl-t">${f.tip}</span></h2>${f.id === 'library' ? '' : `<a class="on-foot" href="/rooms/${f.id}" style="${place(h)}">${icons.walk}<span>${t.walk}</span><span class="sr-only"> (${f.name})</span></a>`}${list(f.id).map((r) => door(r, L, on, p.kind)).join('')}</section>` }).join('')}
        <div class="ppl" aria-hidden="true">${p.halls.map((h) => `<div class="hall" data-f="${h.floor}" style="${place(h)}"></div>`).join('')}</div>
        <p class="deep">${t.down}</p>
      </div>
      <p class="st-o">${t.ours}</p></div>
      <dialog class="idx" aria-label="${t.find}"><form method="dialog"><label><span>${t.findL}</span><input type="search" autocomplete="off" enterkeyhint="go" placeholder="173, ${L === 'en' ? 'phone, coffee' : 'telefone, café'}"></label><button value="x">${t.close}</button></form><div class="idx-l">${heads.map((f) => `<section><h3>${f.n ? `<b>${f.n}</b> ` : ''}${f.name}${f.id === 'near' || f.id === 'far' ? `: ${f.tip.toLowerCase()}` : ''}</h3><ul>${list(f.id).filter((r) => r.room).map((r) => { const s = scps.find((v) => v.id === r.key); const [n, nick] = names(r.room!, r.key, L); return `<li data-s="${esc(plain(`${r.key} scp-${r.key} scp ${r.key} ${r.room!.name[L]} ${r.room!.act[L]} ${r.room!.line[L]} ${s ? s.name.en : ''}`))}"><a class="k-${f.id === 'library' ? 'lib' : isScp(r.key) ? 'scp' : 'room'}" href="${r.room!.href}"><b>${esc(r.key === '2521' ? 'SCP-2521' : n)}</b>${nick ? ` <i>${esc(nick)}</i>` : ''}<span>${r.key === '2521' ? '' : r.room!.act[L]}</span></a></li>` }).join('')}</ul></section>`).join('')}<p class="idx-0" hidden role="status">${t.none}</p></div></dialog>`

    const w = main.querySelector<HTMLElement>('.st-w')!
    const bld = main.querySelector<HTMLElement>('.bld')!
    const rms = [...main.querySelectorAll<HTMLAnchorElement>('a.rm')]
    // a name that does not fit gets a second line on its plate, never three dots
    const fit = () => rms.forEach((r) => { const n = r.querySelector<HTMLElement>('.rm-n'); if (n && p.kind === 'wide' && n.scrollWidth > n.clientWidth + 1) r.classList.add('is-two') })
    fit()
    void document.fonts.ready.then(() => main.isConnected && fit())
    const get = (k: string) => rms.find((r) => r.dataset.k === k)
    if (rusting()) get('106')?.classList.add('is-rust')

    // ---- only what is on screen moves
    let slip = 0
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      const el = e.target as HTMLElement
      const was = el.classList.contains('is-in')
      el.classList.toggle('is-in', e.isIntersecting)
      // the statue moves when nobody is looking at it, and only then
      if (el.dataset.k === '173' && was && !e.isIntersecting) moved()
    }), { rootMargin: '40px 0px' })
    const moved = () => get('173')?.style.setProperty('--mv', `${[0, -16, -30, 20, 38, 8][++slip % 6]}px`)
    const hid = () => document.hidden && moved()
    document.addEventListener('visibilitychange', hid)
    ;[...rms, ...main.querySelectorAll('.hall, .sky, .wx')].forEach((r) => seen.observe(r))
    stop.push(() => seen.disconnect(), () => document.removeEventListener('visibilitychange', hid))

    // ---- a room notices whoever comes near: the pointer, the focus or, on a phone, the middle of the screen
    let heard = 0
    const wake = (r: HTMLElement | null, loud = true) => {
      rms.forEach((o) => o.classList.toggle('is-on', o === r))
      const s = r && (HEAR[r.dataset.k!] ?? OWN[r.dataset.k!]?.hear)
      if (s && loud && Date.now() - heard > 900) {
        heard = Date.now()
        sfx(s, { vol: 0.22, pan: Math.max(-0.7, Math.min(0.7, (r.getBoundingClientRect().left / innerWidth) * 2 - 0.8)) })
      }
    }
    rms.forEach((r) => {
      r.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && wake(r))
      r.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && wake(null))
      r.addEventListener('focus', () => r.matches(':focus-visible') && wake(r))
      r.addEventListener('blur', () => r.classList.remove('is-on'))
      r.addEventListener('click', (e) => enter(e, r))
    })
    if (matchMedia('(hover: none)').matches) {
      const mid = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-on', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' })
      rms.forEach((r) => mid.observe(r))
      stop.push(() => mid.disconnect())
    }
    let raf = 0
    const eyes = (e: PointerEvent) => {
      if (raf || e.pointerType !== 'mouse') return
      raf = requestAnimationFrame(() => {
        raf = 0
        rms.forEach((r) => {
          if (!r.classList.contains('is-in') || !r.querySelector('.eye')) return
          const b = r.getBoundingClientRect()
          const dx = e.clientX - b.left - b.width / 2
          const dy = e.clientY - b.top - b.height / 2
          const d = Math.max(60, Math.hypot(dx, dy))
          r.style.setProperty('--ex', `${((dx / d) * 3).toFixed(1)}px`)
          r.style.setProperty('--ey', `${((dy / d) * 2.4).toFixed(1)}px`)
        })
      })
    }
    if (!calm) bld.addEventListener('pointermove', eyes)

    // ---- going in: the room comes closer, then the page changes
    let going = false
    const enter = (e: MouseEvent, r: HTMLAnchorElement) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button || e.defaultPrevented) return
      e.preventDefault()
      e.stopPropagation()
      if (going) return
      going = true
      sfx('porta-metal', { vol: 0.35 })
      const go = () => goPage(r.getAttribute('href')!)
      if (calm) return go()
      const b = r.getBoundingClientRect()
      const k = Math.min(2.1, Math.max(1.25, Math.min((innerWidth * 0.8) / b.width, (innerHeight * 0.7) / b.height)))
      w.classList.add('is-going')
      r.classList.add('is-go', 'is-on')
      r.style.transform = `translate(${((innerWidth / 2 - b.left - b.width / 2) * 0.55).toFixed(0)}px, ${((innerHeight / 2 - b.top - b.height / 2) * 0.55).toFixed(0)}px) scale(${k.toFixed(2)})`
      const id = window.setTimeout(go, 460)
      stop.push(() => clearTimeout(id))
    }

    // ---- the lift follows the visitor; its buttons take the visitor
    const cab: Car = { el: main.querySelector<HTMLElement>('.car')!, you: main.querySelector<HTMLElement>('.you')!, busy: false }
    const car = cab.el
    const btns = [...main.querySelectorAll<HTMLButtonElement>('[data-go]')]
    const halls = [...main.querySelectorAll<HTMLElement>('.hall')]
    const panel = main.querySelector<HTMLElement>('.btns')!
    let floor = ''
    let lamp = ''
    /** Lights the button of where the visitor is and, on a panel that slides, brings it to the middle. */
    const lampTo = (f: Floor) => {
      if (f === lamp) return
      lamp = f
      const b = btns.find((o) => o.dataset.go === f)
      btns.forEach((o) => (o === b ? o.setAttribute('aria-current', 'true') : o.removeAttribute('aria-current')))
      if (b && lying.matches) panel.scrollTo({ left: b.offsetLeft - (panel.clientWidth - 50 - b.offsetWidth) / 2, behavior: calm ? 'instant' : 'smooth' })
    }
    const lift = () => {
      const eye = innerHeight * 0.42
      let at = 0
      halls.forEach((h, i) => { if (h.getBoundingClientRect().top < eye) at = i })
      const f = p.halls[at].floor
      if (cab.busy) return void (floor = '?')
      lampTo(lying.matches && halls[0].getBoundingClientRect().top >= eye ? 'library' : f)
      if (f === floor) return
      const first = !floor
      floor = f
      car.style.setProperty('--y', String(p.halls[at].y + p.halls[at].h - p.ground + (p.kind === 'wide' ? 140 : 86)))
      if (!first) sfx('elevador-sino', { vol: 0.16 })
      if (AIR[f] !== air?.name) {
        air?.l.stop()
        air = { name: AIR[f], l: loop(AIR[f], 0.12) }
      }
    }
    addEventListener('scroll', lift, { passive: true })
    addEventListener('resize', lift)
    stop.push(() => removeEventListener('scroll', lift), () => removeEventListener('resize', lift))
    lift()
    btns.forEach((b) => b.addEventListener('click', () => {
      const h2 = main.querySelector<HTMLElement>(`#fl-${b.dataset.go}`)!
      const over = lying.matches ? panel.offsetHeight + 6 : root.querySelector<HTMLElement>('.topbar')!.offsetHeight + 14
      scrollTo({ top: b.dataset.go === (lying.matches ? 'library' : 'ops') ? 0 : scrollY + h2.getBoundingClientRect().top - over, behavior: calm ? 'instant' : 'smooth' })
      h2.focus({ preventScroll: true })
    }))

    // ---- the list of doors
    const dlg = main.querySelector('dialog')!
    const box = dlg.querySelector('input')!
    const items = [...dlg.querySelectorAll<HTMLElement>('li')]
    const sift = () => {
      const q = plain(box.value).trim().replace(/^scp[\s-]*(?=\d)/, '')
      let n = 0
      items.forEach((i) => { i.hidden = !q.split(/\s+/).every((v) => i.dataset.s!.includes(v)); if (!i.hidden) n++ })
      dlg.querySelectorAll('section').forEach((s) => (s.hidden = !s.querySelector('li:not([hidden])')))
      dlg.querySelector<HTMLElement>('.idx-0')!.hidden = n > 0
    }
    box.addEventListener('input', sift)
    dlg.querySelector('form')!.addEventListener('submit', (e) => {
      if ((e.submitter as HTMLButtonElement | null)?.matches(':focus')) return
      // Enter in the field opens the first door left
      e.preventDefault()
      const a = box.value.trim() && dlg.querySelector<HTMLAnchorElement>('li:not([hidden]) a')
      if (a) a.click()
    })
    dlg.querySelector('button')!.addEventListener('click', (e) => (e.detail || document.activeElement === e.currentTarget) && dlg.close())
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close() })
    main.querySelectorAll('.st-find').forEach((b) => b.addEventListener('click', () => { dlg.showModal(); box.focus(); sfx('gaveta', { vol: 0.25 }) }))

    main.querySelector<HTMLElement>('.wks')?.addEventListener('click', (e) => { sfx('martelo', { vol: 0.2 }); openWorks(e.currentTarget as HTMLElement) })

    // ---- now and then a floor calls: rooms-calls.ts
    stop.push(intercom({ main, bld, plan: p, L, calm, car: cab, quiet: on[0] === 'cleaning' }))

    // ---- the people in the halls
    if (!calm) {
      const late = when.getHours() >= 22 || when.getHours() < 6
      halls.forEach((h) => stop.push(crowd(h, p, late)))
    }
  }

  /** People walk along a hall, go through a door or take the lift, and somebody else comes back. */
  const crowd = (hall: HTMLElement, p: Plan, late: boolean): (() => void) => {
    const f = hall.dataset.f as Exclude<Floor, 'library'>
    const crew = CREW[f]
    const plan0 = p.halls.find((h) => h.floor === f)!
    const n = late ? 1 : p.kind === 'wide' ? (f === 'keter' ? 2 : 3) : 2
    let dead = false
    const waits = new Set<() => void>()
    const wait = (ms: number) => new Promise<void>((r) => { const id = window.setTimeout(() => { waits.delete(end); r() }, ms); const end = () => (clearTimeout(id), r()); waits.add(end) })
    const live = async (i: number) => {
      const el = document.createElement('span')
      el.className = 'wk'
      hall.append(el)
      const doors = p.kind === 'wide' ? [0.33, 0.455, 0.58, 0.705, 0.83, 0.955] : [0.65, 0.89]
      // where the lift opens, a little before the hall begins
      const liftAt = -((plan0.x - p.shaft.x - p.shaft.w / 2) / plan0.w)
      // nobody stops in front of the floor's name
      const name = main.querySelector<HTMLElement>(`#fl-${f}`)
      const clear = name ? (name.offsetLeft + name.offsetWidth - hall.offsetLeft) / hall.offsetWidth + 0.02 : 0
      const free = doors.filter((d) => d > clear)
      const stops = [liftAt, ...(free.length > 1 ? free : doors.slice(-2))]
      let at = stops[1 + ((i * 2 + 1 + FLOOR_ORDER.indexOf(f) * (late ? 2 : 0)) % (stops.length - 1))]
      let k = i
      el.style.transform = `translateX(${at * hall.clientWidth}px)`
      while (!dead) {
        const slime = f === 'near' && !late && k % 7 === 5
        el.innerHTML = slime ? SLIME : walker(late ? GUARD : crew[k % crew.length])
        k += n
        const legs = 1 + (k % 3)
        el.style.opacity = '1'
        for (let l = 0; l < legs && !dead; l++) {
          while (!dead && (!hall.classList.contains('is-in') || document.hidden)) await wait(700)
          let to = stops[Math.floor(Math.random() * stops.length)]
          if (to === at) to = stops[(stops.indexOf(to) + 2) % stops.length]
          const W = hall.clientWidth
          el.classList.toggle('is-back', to < at)
          el.classList.add('is-walk')
          const ms = (Math.abs(to - at) * plan0.w * 1000) / (slime ? 30 : late ? 34 : 42 + ((i * 13) % 17))
          const move = el.animate([{ transform: `translateX(${at * W}px)` }, { transform: `translateX(${to * W}px)` }], { duration: ms, fill: 'forwards' })
          const end = () => move.finish()
          waits.add(end)
          await move.finished.catch(() => {})
          waits.delete(end)
          el.classList.remove('is-walk')
          at = to
          if (at === liftAt) break
          if (l < legs - 1) await wait(900 + Math.random() * 2600)
        }
        if (dead) break
        el.style.opacity = '0'
        await wait(1400 + Math.random() * 4200)
        // whoever took the lift comes back by it
      }
      el.remove()
    }
    for (let i = 0; i < n; i++) void live(i)
    return () => {
      dead = true
      waits.forEach((f2) => f2())
    }
  }
  return {
    el: root,
    title: () => `${T[getLang()].h} · SCPVerse`,
    mount() {
      applyI18n(root)
      draw()
      small.addEventListener('change', draw)
      off = [bindTopbar(root), onLang(draw), onLight(draw), () => small.removeEventListener('change', draw)]
    },
    unmount() {
      stop.forEach((f) => f())
      off.forEach((f) => f())
      air?.l.stop()
      air = null
    },
  }
}
