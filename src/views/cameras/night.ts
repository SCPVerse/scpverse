// P26. The rules of a night on the camera wall. Things wander from one camera to the next, on their own clock, and
// every quarter of a second is written down: that is what the tape rewinds. No drawing here (stage.ts draws).
// Everything that happens is an SCPVerse creation; what each thing is like comes from its file.
import { yuleNight } from '../../data/yule'
import type { Text } from '../../ui/scp-page'
const tr = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })

export const LENGTH = 232
/** Quarter seconds: how finely the recorders write. */
const Q = 4
/** Seconds the person on the round takes to get anywhere. */
export const WALK = 6
export const STAY = 4

export interface Chain {
  id: string
  /** Its own clock when it has gone too far. */
  len: number
  /** The camera it is on at each moment of its own clock; -1 between two doors. */
  where(ct: number): number
  /** Which camera to send somebody to, when it is not the one that shows it. */
  fix?: number
  /** It does not move on while somebody is looking at it. */
  shy?: boolean
  hint: Text
  got: Text
  lost: Text
  /** The photograph on the sheet: camera and moment. */
  shot: [number, number]
}
const legs = (...l: [number, number, number][]) => (ct: number) => l.find(([, a, b]) => ct >= a && ct < b)?.[0] ?? -1
export const CHAINS: Chain[] = [
  { id: 'ball', len: 44, where: legs([4, 0, 5], [6, 7, 21], [3, 22, 99]), shot: [6, 14],
    hint: tr('SCP-999 is whimpering on camera 5. It is missing something. Rewind the tape and see where it went.', 'O SCP-999 está choramingando na câmera 5. Sumiu alguma coisa dele. Volte a fita e veja para onde foi.'),
    got: tr('Got the ball. It was on its way to SCP-914. SCP-999 thanked me on the leg.', 'Peguei a bola. Ela ia para o SCP-914. O SCP-999 me agradeceu na perna.'),
    lost: tr('The ball went into SCP-914 and two came out. One of them has not stopped bouncing.', 'A bola entrou no SCP-914 e saíram duas. Uma delas não parou mais de quicar.') },
  { id: 'broom', len: 50, where: legs([7, 0, 9], [6, 11, 32], [5, 33, 99]), shot: [6, 27],
    hint: tr('The cleaner is new here and asked where the broom cupboard is. Door 6 looks a lot like one.', 'A pessoa da limpeza é nova e perguntou onde fica o armário das vassouras. A porta 6 parece muito com um.'),
    got: tr('I told them in time. Door 6 is not a broom cupboard. The real one is next to the coffee.', 'Avisei a tempo. A porta 6 não é armário de vassoura. O de verdade fica do lado do café.'),
    lost: tr('The cleaner went down behind door 6 with the bucket. They came back at breakfast and would not say what they had heard.', 'A pessoa da limpeza desceu pela porta 6 com o balde. Voltou no café da manhã e não quis contar o que ouviu.') },
  { id: 'statue', len: 44, shy: true, where: legs([0, 0, 5], [6, 6, 27], [4, 28, 99]), shot: [6, 15],
    hint: tr('Bad light on camera 1, and I heard stone. If you see it anywhere, keep it on your big screen until we arrive. For this one I take two more people.', 'Luz ruim na câmera 1, e eu ouvi pedra. Se você achar ela em algum lugar, deixe na tela grande até a gente chegar. Para essa eu levo mais duas pessoas.'),
    got: tr('Three of us went. Two kept their eyes on it and said it out loud before blinking. SCP-173 is behind its door.', 'Fomos em três. Dois não tiraram os olhos dela e avisaram antes de piscar. O SCP-173 está atrás da porta.'),
    lost: tr('SCP-173 reached SCP-999’s pen. SCP-999 has been hugging it since. Nobody knows what to do with this.', 'O SCP-173 chegou ao cercado do SCP-999. O SCP-999 está abraçado nele desde então. Ninguém sabe o que fazer com isso.') },
  { id: 'coffin', len: 46, fix: 1, where: () => 1, shot: [6, 24],
    hint: tr('Are you seeing a coffin on every screen? I am standing here and there is none. It comes in through the cable of camera 2.', 'Está aparecendo caixão nas suas telas? Eu estou aqui e não tem nenhum. Isso entra pelo cabo da câmera 2.'),
    got: tr('Cable pulled out. Camera 2 stays dark until morning. Standing next to it I see only a coffin: it gets whoever looks through a screen.', 'Puxei o cabo. A câmera 2 fica apagada até de manhã. Do lado dele eu só vejo um caixão: isso pega quem olha pela tela.'),
    lost: tr('For a while, every screen in the building showed the coffin. Two people have asked for a holiday.', 'Por um tempo, todas as telas do prédio mostraram o caixão. Duas pessoas pediram férias.') },
  { id: 'slime', len: 46, where: legs([4, 0, 7], [6, 9, 23], [7, 24, 99]), shot: [7, 34],
    hint: tr('Camera 5 is very quiet. SCP-999 is never quiet. And there is a cake in the canteen.', 'A câmera 5 está muito quieta. O SCP-999 nunca fica quieto. E tem um bolo no refeitório.'),
    got: tr('Found SCP-999 in time. It walked back holding my hand. It does not have hands, but that is what happened.', 'Achei o SCP-999 a tempo. Ele voltou de mão dada comigo. Ele não tem mão, mas foi isso que aconteceu.'),
    lost: tr('SCP-999 ate the cake and drank all the coffee. There are orange marks on the canteen ceiling.', 'O SCP-999 comeu o bolo e bebeu o café todo. Tem marcas laranja no teto do refeitório.') },
  { id: 'farm', len: 48, where: () => 2, shot: [2, 32],
    hint: tr('The people at the farm sleep early. If anything is closer to that fence than it should be, call them.', 'O pessoal da fazenda dorme cedo. Se tiver alguma coisa mais perto da cerca do que devia, ligue para lá.'),
    got: tr('They got everybody into the inner room and shut the house. Whoever was by the fence is not there any more.', 'Juntaram todo mundo no quarto de dentro e fecharam a casa. Quem estava perto da cerca não está mais.'),
    lost: tr('Nobody warned the farm. In the morning there were footprints all around the house, and none leading away.', 'Ninguém avisou a fazenda. De manhã havia pegadas em volta da casa toda, e nenhuma indo embora.') },
]
/** What the round finds when there is nothing to find, by camera. */
export const QUIET: Text[] = [
  tr('Camera 1. The door is locked. I only go in with two more people.', 'Câmera 1. A porta está trancada. Lá dentro eu só entro com mais duas pessoas.'),
  tr('Camera 2. The lid is shut. From here, it is only a coffin.', 'Câmera 2. A tampa está fechada. Daqui, é só um caixão.'),
  tr('The farm says it is fine, and could we not ring at this hour.', 'A fazenda disse que está tudo bem, e que não é hora de ligar.'),
  tr('Camera 4. The machine is stopped and I am keeping my hands in my pockets.', 'Câmera 4. A máquina está parada e eu estou com as mãos no bolso.'),
  tr('Camera 5. Everything fine. I got a hug.', 'Câmera 5. Tudo certo. Ganhei um abraço.'),
  tr('Camera 6. The door is locked. I will not stay to listen.', 'Câmera 6. A porta está trancada. Não vou ficar para ouvir.'),
  tr('Camera 7. Empty corridor. Only me, waving at you.', 'Câmera 7. Corredor vazio. Só eu, acenando para você.'),
  tr('Camera 8. Nobody in the canteen. The cake is whole. I checked.', 'Câmera 8. Ninguém no refeitório. O bolo está inteiro. Eu conferi.'),
]
export const NOCOFFIN = tr('I am here and there is no coffin. Is there one on your screen? Then it is the picture that is wrong.', 'Estou aqui e não tem caixão nenhum. Tem um na sua tela? Então quem está errada é a imagem.')
/** The same places while something that belongs there is on its way: what the picture shows and what is said agree. */
const LATER: Record<string, [number, Text]> = {
  ball: [4, tr('Camera 5. SCP-999 is all right, only sad. The ball is not here.', 'Câmera 5. O SCP-999 está bem, só triste. A bola não está aqui.')],
  slime: [4, tr('Camera 5. The pen is empty. It smells of cake out in the corridor.', 'Câmera 5. O cercado está vazio. Do corredor vem cheiro de bolo.')],
  broom: [5, tr('Camera 6. Nobody has come down this far. I will not stay to listen.', 'Câmera 6. Até aqui não desceu ninguém. Não vou ficar para ouvir.')],
  statue: [0, tr('Camera 1. The cell is empty and the door is open. It is out there.', 'Câmera 1. A cela está vazia e a porta está aberta. Ela está solta por aí.')],
}
export const HELLO = tr('Good evening. I walk, you watch. If you see something out of place, send me there.', 'Boa noite. Eu ando, você olha. Se vir alguma coisa fora do lugar, me mande para lá.')
export const HELD = tr('You never took your eyes off SCP-173. It is still waiting for you to do it.', 'Você não tirou os olhos do SCP-173. Ele ainda está esperando você tirar.')
/** The screens the coffin takes over, and when. */
export const LEAK: [number, number][] = [[0, 4], [3, 12], [6, 20], [7, 27], [4, 34], [5, 34], [2, 36]]

export interface Run { c: Chain; start: number; ct: number; over: '' | 'got' | 'lost'; at: number; log: number[]; told: boolean; late: number }
export interface Trip { cam: number; from: number; found: string }
export interface Said { key: string; text: Text }
/** How one thing stood at one moment of the night. */
export interface Then { id: string; ct: number; over: '' | 'got' | 'lost'; since: number }
export interface Night {
  t: number
  runs: Run[]
  trips: Trip[]
  over: boolean
  /** watched: the camera on the big screen, live; -1 when the visitor is looking at the past. Returns what comes over the radio. */
  step(dt: number, watched: number, calm: boolean): Said | null
  send(cam: number): boolean
  busy(): boolean
  at(t: number): Then[]
  /** Stretches of the night, in seconds, when something moved on this camera. */
  marks(cam: number, t: number): [number, number][]
}
const mulberry = (a: number) => () => {
  a = (a + 0x6d2b79f5) | 0
  let x = Math.imul(a ^ (a >>> 15), 1 | a)
  x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296
}
/** The ball comes first: it is harmless and it teaches. Then three of the others, in the order of the seed. */
export function makeNight(seed: number, not: string[] = [], only?: string[]): Night {
  const r = mulberry(seed)
  const mix = (a: Chain[]) => a.map((v) => [r(), v] as const).sort((p, q) => p[0] - q[0]).map((p) => p[1])
  // the file keeps the twelve nights to those days: on the others the farm sleeps
  const rest = CHAINS.slice(1).filter((c) => c.id !== 'farm' || yuleNight() > 0)
  const pick = only ? only.map((id) => CHAINS.find((c) => c.id === id)!) : [CHAINS[0], ...[...mix(rest.filter((c) => !not.includes(c.id))), ...mix(rest.filter((c) => not.includes(c.id)))].slice(0, 3)]
  // the shy one needs the wall to itself for a while: never last
  if (pick[3]?.shy) pick.splice(1, 0, pick.pop()!)
  const runs: Run[] = pick.map((c, i) => ({ c, start: [7, 60, 106, 164][i] + r() * 5, ct: -1, over: '', at: 0, log: [], told: false, late: 0 }))
  const trips: Trip[] = []
  const n: Night = {
    t: 0, runs, trips, over: false,
    busy: () => !!trips.length && n.t < trips[trips.length - 1].from + WALK + STAY,
    send(cam) {
      if (n.busy() || n.over) return false
      trips.push({ cam, from: n.t, found: '' })
      return true
    },
    step(dt, watched, calm) {
      if (n.over) return null
      let said: Said | null = null
      n.t += dt
      const trip = trips[trips.length - 1]
      for (const x of runs) {
        if (!x.over && n.t >= x.start) {
          if (x.ct < 0) x.ct = 0
          const here = x.c.where(x.ct)
          if (!(x.c.shy && watched === here && here >= 0)) x.ct += dt * (calm ? 0.75 : 1)
          x.late += dt
          if (!x.told && x.late > 9) {
            x.told = true
            said ??= { key: `${x.c.id}.hint`, text: x.c.hint }
          }
          if (x.ct >= x.c.len) {
            x.over = 'lost'
            x.at = n.t
            said = { key: `${x.c.id}.lost`, text: x.c.lost }
          }
        }
        for (let k = x.log.length; k <= n.t * Q; k++) x.log.push(x.ct)
      }
      if (trip && !trip.found && n.t >= trip.from + WALK) {
        const hit = runs.find((x) => !x.over && x.ct >= 0 && (x.c.fix ?? x.c.where(x.ct)) === trip.cam)
        if (hit) {
          hit.over = 'got'
          hit.at = n.t
          trip.found = hit.c.id
          said = { key: `${hit.c.id}.got`, text: hit.c.got }
        } else {
          trip.found = '-'
          const leak = runs.find((x) => x.c.id === 'coffin' && !x.over && LEAK.some(([cam, at]) => cam === trip.cam && x.ct >= at))
          const on = runs.find((x) => !x.over && x.ct >= 0 && LATER[x.c.id]?.[0] === trip.cam)
          said = leak ? { key: 'nocoffin', text: NOCOFFIN } : on ? { key: `later.${on.c.id}`, text: LATER[on.c.id][1] } : { key: `quiet.${trip.cam + 1}`, text: QUIET[trip.cam] }
        }
      }
      if (n.t >= LENGTH) {
        n.over = true
        for (const x of runs) if (!x.over) (x.over = x.c.shy ? 'got' : 'lost'), (x.at = n.t)
      }
      return said
    },
    at: (t) => runs.map((x) => {
      const over = x.over && t >= x.at ? x.over : ''
      return { id: x.c.id, ct: t < x.start ? -1 : (x.log[Math.min(x.log.length - 1, Math.floor(t * Q))] ?? -1), over, since: over ? t - x.at : 0 }
    }),
    marks(cam, t) {
      const out: [number, number][] = []
      const end = Math.floor(t * Q)
      for (const x of runs)
        for (let k = Math.floor(x.start * Q); k <= Math.min(end, x.log.length - 1); k++) {
          const ct = x.log[k]
          const seen = ct >= 0 && !(x.over && k / Q > x.at + 1) && (x.c.where(ct) === cam || (x.c.id === 'coffin' && LEAK.some(([c, a]) => c === cam && ct >= a)))
          if (!seen) continue
          const l = out[out.length - 1]
          if (l && k / Q - l[1] < 0.6) l[1] = k / Q
          else out.push([k / Q, k / Q])
        }
      return out
    },
  }
  return n
}
