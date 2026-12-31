// Who comes and what for. Mr. Lost (920), Josie (529), the cake (871) and the rust (106), each with its own errand.
import { pageAt } from '../../address'
import { tr } from '../../ui/room'
import type { Text } from '../../ui/scp-page'
import { getLang } from '../../i18n'
import type { Guest, Host } from '../../ui/visitor'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { sfx, voice } from '../../audio/samples'
import { isNear, LINES, PAPER, type LineId } from '../lost/920-lines'
import { drawMan, STAND as MAN, STRIDE, type Pose } from '../lost/920-man'
import { drawCat, gait, PER, SIT, STAND as CAT } from '../../scp/529/cat'
import { makePurr } from '../../scp/529/sound'


// ------------------------------------------------------------------ 920
/** What he makes of each room. */
const ROOM: Record<string, Text> = {
  '/': tr('So many little lights. Is one of them my address?', 'Quanta luzinha. Alguma delas é o meu endereço?'),
  '/cameras': tr('Look, I’m over there. So it isn’t here.', 'Olha, eu estou ali. Então não é aqui.'),
  '/files': tr('Nearly ten thousand files, and none of them says where it is.', 'Quase dez mil fichas, e nenhuma diz onde fica.'),
  '/board': tr('I followed the string to the end. There was a pin.', 'Segui o fio até o fim. Tinha um alfinete.'),
  '/trails': tr('A trail! Now I’ll get there. Which way does it start?', 'Uma trilha! Agora eu chego. Para que lado ela começa?'),
  '/tapes': tr('I’ve seen this film. I don’t get there in the end either.', 'Este filme eu já vi. No final eu também não chego.'),
  '/mtf': tr('I asked the task force for directions. They were looking for somebody too.', 'Pedi ajuda à força-tarefa. Eles também estavam procurando alguém.'),
  '/factions': tr('I knocked on all ten doors. It wasn’t any of them.', 'Bati nas dez portas. Não era nenhuma.'),
  '/site/43': tr('I came down a kilometre. There’s no lift on my paper.', 'Desci um quilômetro. No meu papel não tem elevador.'),
  '/timeline': tr('I came in at 2007. Has it been long?', 'Eu entrei em 2007. Faz muito tempo?'),
  '/years': tr('Is it still this year?', 'Ainda é este ano?'),
  '/compare': tr('Lovely house. Not the one on my paper.', 'Que casa bonita. Não é a do meu papel.'),
  '/depot': tr('I asked for myself at the lost and found. They hadn’t found me.', 'Perguntei por mim nos achados e perdidos. Não tinham me achado.'),
  '/night': tr('Everything here is in order by number. I got lost at 1.', 'Aqui está tudo em ordem de número. Eu me perdi no 1.'),
  '/daily': tr('Did somebody get out? I’m trying to get in.', 'Alguém fugiu? Eu estou tentando entrar.'),
  '/archive': tr('All these stamps, and my paper came without one.', 'Tanto selo, e o meu papel veio sem nenhum.'),
  '/second': tr('I could tell it too, but I missed that part.', 'Eu também podia contar, mas perdi essa parte.'),
}
const ANY: [string, Text][] = [
  ['a', tr('End of the corridor, they told me. Which corridor?', 'Me disseram que era no fim do corredor. Qual corredor?')],
  ['b', tr('I was on my way to the kitchen. That was in spring.', 'Eu estava indo até a cozinha. Isso foi na primavera.')],
  ['c', tr('Are you from here? I’m not.', 'Você é daqui? Eu não sou.')],
  ['d', tr('I came by here yesterday. Or that was tomorrow.', 'Passei por aqui ontem. Ou foi amanhã.')],
]
const TOLD: Record<string, Text> = {
  left: tr('I went left, like you said. It comes out here.', 'Fui para a esquerda, como você falou. Sai aqui.'),
  right: tr('I went right, like you said. It comes out here.', 'Fui para a direita, como você falou. Sai aqui.'),
}
const FIST = (flip: boolean) => `<svg viewBox="0 0 52 34" width="34" height="22" aria-hidden="true"${flip ? ' style="transform:scaleX(-1)"' : ''}><path d="M2 8h9v18H2z" fill="currentColor"/><path d="M12 10q6-4 12-4h23a3.600 3.600 0 0 1 0 7H33q3 2 1 5 1 3-2 5 0 4-4 4H20q-5 0-8-2z" fill="currentColor"/></svg>`

export function lost(): Guest {
  const told = TOLD[getNote('920.told', '')]
  const heard = getNote<string[]>('920.heard', [])
  const here = pageAt()
  // the room itself is the best reason; the second time in the same room he remembers what he was told, and after that
  // he says the general line he has not said for the longest time
  const any = ANY.map(([k, t]) => [k, t, heard.lastIndexOf(k)] as const).sort((a, b) => a[2] - b[2])[0]
  const own = ROOM[here] && !heard.includes(here)
  // the first time he only says who he is
  const met = getNote('920.met', false)
  const line = !met ? LINES.name : own ? ROOM[here] : told ?? any[1]
  const wrong = getNote<string[]>('920.paths', []).filter((p) => typeof p === 'string' && !isNear(p)).at(-1)
  const P: Pose = { ...MAN }
  const K = 0.8
  let [x, ph, foot, to, chat, thanked, together] = [NaN, 0, 0, 0, met ? 0 : 1, false, false]
  const speak = (h: Host, id: LineId, bye = false) => { void voice(`920.${id}`); bye ? h.leave(LINES[id][h.L]) : h.say(LINES[id][h.L]) }
  return {
    id: '920', name: tr('SCP-920, Mr. Lost', 'SCP-920, Sr. Perdido'), size: [112, 178],
    // the last wrong address the visitor typed is on his paper too, crossed out by somebody who knew no better
    card: { head: tr('On his paper', 'No papel dele'), body: PAPER[getLang() === 'en' ? 'en' : 'pt-BR'], was: wrong },
    seen() {
      if (!met) return setNote('920.met', true)
      if (!own && told) setNote('920.told', '')
      else setNote('920.heard', [...heard, own ? here : any[0]].slice(-10))
    },
    first(h) { h.say(line[h.L]); h.acts([['left', `${FIST(true)}<span>${h.L === 'en' ? 'That way' : 'Por ali'}</span>`], ['right', `<span>${h.L === 'en' ? 'That way' : 'Por ali'}</span>${FIST(false)}`], ['join', h.L === 'en' ? 'Go with him' : 'Ir com ele']]); h.el.querySelectorAll('[data-v]:not([data-v="join"])').forEach((b) => b.setAttribute('aria-label', (b as HTMLElement).dataset.v === 'left' ? tr('Point left', 'Apontar para a esquerda')[h.L] : tr('Point right', 'Apontar para a direita')[h.L])) },
    act(id, h) {
      if (id === 'join') { together = true; to = Math.random() < 0.5 ? -1 : 1; return speak(h, 'join', true) }
      to = id === 'left' ? -1 : 1; thanked = true; setNote('920.told', id); setNote('920.side', id); speak(h, id as 'left' | 'right', true)
    },
    // whoever goes with him gets lost with him
    gone() { if (together) void import('../lost/920-walk').then((m) => m.goAlong(null)) },
    touch: { label: tr('Ask him who he is', 'Perguntar quem ele é'), go(h) { speak(h, (['chat1', 'chat5', 'chat2', 'chat3', 'chat4'] as const)[chat++ % 5]) } },
    idle(h) { h.leave(tr('It isn’t here either.', 'Também não é aqui.')[h.L]) },
    sent(h) { speak(h, 'going', true) },
    draw(g, s) {
      const outer = s.side > 0 ? s.w + 60 : -60
      if (Number.isNaN(x)) x = s.still ? s.x : outer
      if (s.mood === 'out' && !to) to = s.side
      const goal = s.mood === 'out' ? (to > 0 ? s.w + 60 : -60) : s.x
      const go = !s.still && Math.abs(goal - x) > 1
      const dir = Math.sign(goal - x)
      // the paper is up while he waits; every few seconds he looks at it himself, then around
      const beat = s.t % 7
      const pose: Partial<Pose> = go ? { h: 62 * dir, go: 1, nod: 0, turn: 0, sl: 1, brow: 0, front: 0 }
        : thanked ? { h: 24 * to, go: 0, nod: 0.15, sl: 1, turn: 30 * to, brow: 1, front: 0 }
        : beat < 1.5 ? { h: -14 * s.side, go: 0, nod: 0.8, sl: 0, la: 0.25, lb: 2.35, turn: 0, front: 0, brow: 0 }
        : { h: -14 * s.side, go: 0, nod: 0, sl: 0, la: -0.35, lb: 2.55, turn: beat > 5 ? 34 * s.side : 0, front: 1, brow: 1 }
      for (const [a, v] of Object.entries(pose) as [keyof Pose, number][]) P[a] += (v - P[a]) * (s.still ? 1 : 1 - Math.exp(-9 * s.dt))
      if (go) {
        const d = Math.min(Math.abs(goal - x), 118 * K * s.dt * Math.max(0, 1 - Math.abs(P.h - 62 * dir) / 60))
        x += dir * d
        ph += d / (STRIDE * K * 0.88)
        if (Math.floor(ph * 2) !== foot) { foot = Math.floor(ph * 2); sfx('passo-concreto', { vol: 0.07, pan: s.side * 0.6 }) }
      }
      P.lid = !s.still && s.t % 3.7 < 0.13 ? 1 : 0
      P.say = s.talking && s.mood === 'stay' && !s.still ? Math.abs(Math.sin(s.t * 9)) * 0.8 : 0
      // he fades before the inner edge: past it there are words
      const inner = s.edge ? (s.side > 0 ? x : s.w - x) : Math.min(x, s.w - x)
      const soft = s.mood === 'out' || !s.edge
      g.globalAlpha = soft && go ? Math.max(0, Math.min(1, (inner - 20) / 36)) : 1
      g.beginPath(); g.ellipse(x, s.h - 5, 27 * K, 4.5 * K, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.2)'; g.fill()
      g.translate(x, s.h - 6)
      g.scale(K, K)
      drawMan(g, P, ph, null)
      g.globalAlpha = 1
      return s.mood === 'out' ? s.still || !go || (inner < 20 && s.since > 0.6) : !go
    },
  }
}

// ------------------------------------------------------------------ 529
export function josie(): Guest {
  const p = { ...CAT }
  let [walked, last, cheese, pet, turn] = [0, 0, 0, 0, 1]
  let x = NaN
  let purr: ReturnType<typeof makePurr> = null
  const did = new Set<string>()
  const left = (h: Host) => h.acts((['pet', 'cheese'] as const).filter((k) => !did.has(k)).map((k) => [k, k === 'pet' ? tr('Stroke her', 'Fazer carinho')[h.L] : tr('Give her cheese', 'Dar queijo')[h.L]]))
  return {
    id: '529', name: tr('SCP-529, Josie', 'SCP-529, a Josie'), size: [178, 152],
    first(h) { h.say(tr('Josie is half a cat, and she is fine. She came to see if you would stroke her.', 'A Josie é meia gata e passa muito bem. Veio ver se ganha carinho.')[h.L]); left(h) },
    act(id, h) {
      did.add(id)
      left(h)
      if (id === 'pet') {
        pet = 1
        purr ??= makePurr()
        purr?.set(0.7)
        h.say(tr('She purrs. After the ribs your hand goes through empty air.', 'Ela ronrona. Depois da costela, a sua mão passa no vazio.')[h.L])
      } else {
        cheese = 1
        pet = 0
        purr?.set(0)
        h.say(tr('She ate it. Now she only looks at your hand.', 'Ela comeu. Agora só olha para a sua mão.')[h.L])
      }
      if (did.size > 1) h.leave(h.el.querySelector('.vst-s')!.textContent!, 5.5)
    },
    idle(h) { purr?.stop(); purr = null; h.leave(did.size ? undefined : tr('No strokes here. She goes to ask somebody else.', 'Aqui não teve carinho. Ela vai pedir a outra pessoa.')[h.L]) },
    sent(h) { purr?.stop(); purr = null; h.leave() },
    draw(g, s) {
      const u = 146 / 330
      const outer = s.side > 0 ? s.w + 90 : -90
      const inX = s.x - 6 * s.side
      if (Number.isNaN(x)) x = s.still ? inX : outer
      const goal = s.mood === 'out' ? outer : inX
      const go = !s.still && Math.abs(goal - x) > 1
      if (s.mood === 'out') { purr?.stop(); purr = null }
      const d = go ? Math.min(Math.abs(goal - x), 72 * s.dt) : 0
      x += Math.sign(goal - x) * d
      walked += d / u
      last += (Number(go) - last) * (1 - Math.exp(-7 * s.dt))
      if (cheese > 0) cheese = Math.max(0, cheese - s.dt / 2.6)
      const sit = { ...SIT, yaw: 0, lid: pet ? 0.86 : s.t % 3.9 < 0.14 ? 1 : 0.15, pitch: cheese > 0 ? 0.5 + Math.sin(s.t * 13) * 0.08 : pet ? -0.22 : 0, roll: pet ? Math.sin(s.t * 1.6) * 0.09 : 0 }
      const move = gait({ ...CAT, yaw: -0.8, gx: -0.5 }, walked * PER)
      for (const k of Object.keys(p) as (keyof typeof p)[]) {
        const v = (sit[k] as number) * (1 - last) + (move[k] as number) * last
        ;(p as Record<string, number>)[k] = v
      }
      // she faces left in the drawing: coming from the left she is mirrored, and she turns round to go
      const face = s.mood === 'out' ? -s.side : s.side
      turn += Math.sign(face - turn) * Math.min(Math.abs(face - turn), s.still ? 2 : 9 * s.dt)
      if (!s.edge && go) g.globalAlpha = Math.max(0, Math.min(1, (Math.min(x, s.w - x) - 10) / 50))
      g.translate(x, s.h - 5)
      if (cheese > 0) { g.beginPath(); g.moveTo(-52 * s.side, 0); g.lineTo((-52 - 26 * cheese) * s.side, 0); g.lineTo((-52 - 26 * cheese) * s.side, -15 * cheese); g.closePath(); g.fillStyle = '#f0b429'; g.fill() }
      g.scale(u * (Math.abs(turn) < 0.12 ? 0.12 * Math.sign(turn || 1) : turn), u)
      drawCat(g, p, { t: s.t, purr: pet ? 0.7 : 0, calm: !pet })
      g.globalAlpha = 1
      return s.mood === 'out' ? s.still || !go : !go
    },
  }
}

// ------------------------------------------------------------------ 871
const slice = (n: number, x = 0) => {
  const w = [84, 60, 34, 0][n]
  return `<g transform="translate(${x} 0)"><ellipse cx="66" cy="100" rx="60" ry="8" fill="#c3c7c9"/><ellipse cx="66" cy="97" rx="50" ry="5.500" fill="#eef0f0"/>${w ? `<path d="M24 48h${w}v44q-${w / 2} 8-${w} 0z" fill="#fff3e0"/><path d="M24 66h${w}v7h-${w}z" fill="#b8405a"/><path d="M24 48h${w}v12q-5 8-10 0-5 8-11 0${n < 2 ? '-6 9-13 0-6 8-12 0' : ''}${n < 1 ? '-6 9-13 0-6 8-12 0' : ''}L24 60z" fill="#f29bb0"/><ellipse cx="${24 + w / 2}" cy="48" rx="${w / 2}" ry="8" fill="#f7b5c4"/><circle cx="${24 + w / 2}" cy="39" r="7" fill="#c22a3a"/><path d="M${24 + w / 2} 33q3-9 9-10" stroke="#4b7a2c" stroke-width="2.500" fill="none"/>` : '<path d="M40 95l5-3 4 3zM70 97l6-3 3 3zM88 95l4-2 3 2z" fill="#d9a673"/>'}</g>`
}
export function cake(): Guest {
  let eaten = 0
  const art = (n: number, two = false) => `<svg viewBox="0 0 132 112" width="132" height="112" aria-hidden="true">${two ? `<g transform="translate(46 34) scale(.66)">${slice(0)}</g><g transform="translate(-4 40) scale(.66)">${slice(n)}</g>` : slice(n)}</svg>`
  const put = (h: Host, two = false) => { h.el.querySelector('.vst-m')!.innerHTML = art(eaten, two) }
  return {
    id: '871', name: tr('SCP-871, the cakes', 'SCP-871, os bolos'), size: [132, 112], art: () => art(0),
    first(h) { h.say(tr('This cake is not from this page. If it is left over, tomorrow there are two.', 'Este bolo não é desta página. Se sobrar, amanhã são dois.')[h.L]); h.acts([['eat', tr('Eat a slice', 'Comer um pedaço')[h.L]], ['leave', tr('Leave it', 'Deixar aí')[h.L]]]) },
    act(id, h) {
      if (id === 'leave') { put(h, true); return h.leave(tr('It stays. And tomorrow the two of them do the same.', 'Ficou. E amanhã os dois fazem a mesma coisa.')[h.L], 4.5) }
      eaten++
      hush({ f: 2300, dur: 0.12, vol: 0.05 })
      put(h)
      if (eaten < 3) h.say([tr('Good cake. There is still a lot of it.', 'Bolo bom. Ainda tem bastante.'), tr('There is a bit left. A bit is enough to make another.', 'Sobrou um pedaço. Um pedaço já basta para fazer outro.')][eaten - 1][h.L])
      else h.leave(tr('You ate it all. Another one comes in about 24 hours, somewhere near here.', 'Você comeu tudo. Outro chega em umas 24 horas, em algum lugar aqui perto.')[h.L], 5.5)
    },
    idle(h) { put(h, true); h.leave(tr('Nobody ate it. Tomorrow there are two.', 'Ninguém comeu. Amanhã são dois.')[h.L], 4) },
  }
}

// ------------------------------------------------------------------ 106
/** A hand that leaned here: long fingers, uneven, each pass of the visitor's nail takes some of it off. */
const hand = (n: number) => {
  const f = ['M34 92Q20 66 14 40', 'M46 84Q42 48 40 16', 'M60 82Q64 46 68 12', 'M74 88Q84 58 92 30', 'M82 112Q102 98 116 84']
  const keep = [5, 3, 1][n]
  return `<svg viewBox="0 0 126 168" width="126" height="168" aria-hidden="true"><g fill="none" stroke-linecap="round">${f.slice(0, keep).map((d) => `<path d="${d}" stroke="#9c5423" stroke-width="17" opacity=".5"/><path d="${d}" stroke="#6b3412" stroke-width="12"/><path d="${d}" stroke="#2a1408" stroke-width="5" stroke-dasharray="9 6 3 8"/>`).join('')}</g>${n < 2 ? '<path d="M28 98Q50 74 84 92Q96 118 78 138Q48 150 32 130Q22 114 28 98z" fill="#6b3412"/><path d="M38 104Q54 88 76 100Q84 116 72 128Q50 136 40 124z" fill="#2a1408" opacity=".8"/>' : '<path d="M34 100Q44 88 58 94Q60 112 48 118z" fill="#6b3412"/>'}<path d="M40 138q2 14 0 24M60 142q-2 10 1 18M74 134q3 12 1 20" stroke="#8a4a1f" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`
}
export function rust(): Guest {
  let n = 0
  return {
    id: '106', name: tr('SCP-106, the Old Man', 'SCP-106, o Velho'), size: [126, 168], only: 'left', art: () => hand(0),
    first(h) { h.say(tr('This rust came with you from SCP-106. He eats away whatever he leans on.', 'Esta ferrugem veio com você, do SCP-106. Onde ele encosta, corrói.')[h.L]); h.acts([['scrape', tr('Scrape it off', 'Raspar')[h.L]]]) },
    act(_, h) {
      n++
      sfx('papel', { vol: 0.35, rate: 0.6 })
      h.el.querySelector('.vst-m')!.innerHTML = hand(Math.min(2, n))
      if (n === 1) h.say(tr('Two fingers came off. The page is soft underneath.', 'Saíram dois dedos. Embaixo, a página está mole.')[h.L])
      else { note({ f: 70, dur: 0.7, vol: 0.06, type: 'triangle' }); h.leave(tr('That is as far as it goes. The rest fades by itself in about six hours.', 'Daqui não passa. O resto some sozinho em umas seis horas.')[h.L], 5) }
    },
    idle(h) { h.leave(tr('It stays on the edge of the page. It fades in about six hours.', 'Ela fica na beirada da página. Some em umas seis horas.')[h.L], 4) },
  }
}
export const WHO: Record<string, () => Guest> = { '920': lost, '529': josie, '871': cake, '106': rust }
