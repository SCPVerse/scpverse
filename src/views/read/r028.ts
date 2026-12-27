// SCP-028 to read: whoever tells it learned, in a few seconds, how to look after mole-rats, and was given a colony. The page is
// the earth behind its glass: one tunnel to go down, and each chamber named after a subject that somebody brought from the spot.
// Kept for the other side of the glass, and never hinted at before: why he has so much time for them. So the name, the h1, the
// hook, the reasons of the class and the hidden words say nothing of it; `ours` does, and stands after it.
// Left out: whatever the file blacks out, what SCP-1995 and 2669 are, and any fact about the animal (the file teaches none).
import './r028.css'
import { hush, note } from '../../audio/sound'
import { esc, type Text } from '../../ui/scp-page'
import { readPage } from '../../ui/read-page'
import { dig, type Box } from './r028-dig'
import { bindGlass, tank } from './r028-glass'
import { bolt, book, breath, cell, engine, family, fresh, front, heap, ice, keys, niches, roomArt, side } from './r028-rats'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  h: [x('I know', 'Eu sei'), x('all about', 'tudo sobre'), x('them', 'eles')],
  what: x('SCP-028 is an invisible spot in an abandoned yard in northern Michigan. Whoever steps into it knows everything about one subject within 3 to 6 seconds. The subject is picked at random.', 'O SCP-028 é um ponto invisível num pátio abandonado, no norte de Michigan. Quem entra nele passa a saber tudo sobre um assunto, em 3 a 6 segundos. O assunto é sorteado.'),
  me: [
    x('I work for the SCP Foundation, which looks after that spot. I stepped in and came out knowing how to take care of mole-rats. They got me a colony. Here it is.', 'Trabalho na Fundação SCP, que toma conta desse ponto. Entrei e saí sabendo cuidar de ratos-toupeira. Arranjaram uma colônia para mim. É esta.'),
    x('I named each chamber after a subject somebody brought back from there. Come down slowly. You can put your finger on the glass: they come to look.', 'Dei a cada câmara o nome de um assunto que alguém trouxe de lá. Desça com calma. Pode encostar o dedo no vidro: eles vêm ver.'),
  ],
}
interface Ch { k: string; h: Text; t: Text[]; art: () => string }
const CH: Ch[] = [
  { k: 'book', art: book, h: x('The phone book', 'A lista telefônica'), t: [
    x('Somebody came out with the New York phone book for 1998 in their head. All of it, from the first line to the last.', 'Uma pessoa saiu com a lista telefônica de Nova York de 1998 na cabeça. Inteira, da primeira à última linha.'),
    x('This is where the fat one sleeps, the roundest rat in the colony. She gets up when she feels like it.', 'Aqui dorme a gorda, a rata mais redonda da colônia. Ela levanta quando quer.')] },
  { k: 'keys', art: keys, h: x('The keys', 'As chaves'), t: [
    x('Another learned where the keys to a Buick LeSabre were.', 'Outra soube onde estavam as chaves de um Buick LeSabre.'),
    x('They did not write down where, or whose car it was. I hope they told the owner.', 'Não anotaram onde era, nem de quem era o carro. Espero que tenham avisado o dono.')] },
  { k: 'engine', art: engine, h: x('The engine', 'O motor'), t: [
    x('One learned to make an ordinary engine run on human blood, using only the parts it already has. They do not stay long in this chamber. Neither do I.', 'Uma aprendeu a fazer um motor comum funcionar com sangue humano, só com as peças que ele já tem. Eles não ficam muito nesta câmara. Eu também não.')] },
  { k: 'family', art: family, h: x('The Blackthorns', 'Os Blackthorn'), t: [
    x('The history of the Blackthorn family, of London. The report only says that much.', 'A história da família Blackthorn, de Londres. O relatório só diz isso.'),
    x('I had to fill the frames with what I had here.', 'Tive de encher as molduras com o que eu tinha aqui.')] },
  { k: 'niches', art: niches, h: x('Twelve objects', 'Doze objetos'), t: [
    x('An SCP object is any impossible thing the Foundation keeps locked up. One person came out knowing the origin and the history of twelve of them.', 'Objeto SCP é cada coisa impossível que a Fundação guarda. Uma pessoa saiu sabendo a origem e a história de doze.'),
    x('The note beside it has been cut, so I do not know which twelve. I left them covered.', 'A nota ao lado foi cortada, e eu não sei quais são. Deixei cobertos.')] },
  { k: 'ice', art: ice, h: x('Under Greenland', 'Debaixo da Groenlândia'), t: [
    x('Another brought back what there is under the ground in Greenland. There are several unknown caves down there, and one more thing, which was cut from the report.', 'Outra trouxe o que há debaixo da terra na Groenlândia. São várias cavernas desconhecidas e mais uma coisa, que cortaram do relatório.'),
    x('I asked what it was. They changed the subject.', 'Perguntei o que era. Mudaram de assunto.')] },
  { k: 'heap', art: heap, h: x('The mole-rats', 'Os ratos-toupeira'), t: [
    x('And this one was mine. The right way to look after a colony of mole-rats, whole, in my head, before I understood what was going on.', 'E este foi o meu. O jeito certo de cuidar de uma colônia de ratos-toupeira, inteiro, na minha cabeça, antes de eu entender o que estava acontecendo.'),
    x('I know each of them by the walk. The fat one always pushes. The crooked one only goes backwards. The little one falls asleep under everybody and wakes up on top.', 'Reconheço cada um pelo jeito de andar. A gorda sempre empurra. O torto só anda de ré. A miúda dorme embaixo de todo mundo e acorda em cima.')] },
  { k: 'bolt', art: bolt, h: x('The reactor', 'O reator'), t: [
    x('Next to the yard there is a copper mine. One of the miners sent the patent office the design of a cold fusion reactor. He said the idea had hit him like lightning.', 'Ao lado do pátio há uma mina de cobre. Um dos mineiros mandou ao escritório de patentes o projeto de um reator de fusão a frio. Disse que a ideia tinha caído como um raio.'),
    x('That is how the spot was found. The Foundation kept the design and used it.', 'Foi assim que acharam o ponto. A Fundação ficou com o projeto e usou.')] },
  { k: 'breath', art: breath, h: x('The breath', 'O fôlego'), t: [
    x('One man learned to recycle the carbon dioxide inside his own body. Others tried to learn it from him, and could not.', 'Um homem aprendeu a reciclar o gás carbônico dentro do próprio corpo. Outras pessoas tentaram aprender com ele, e não deu.'),
    x('Later the Foundation executed him, opened the body and looked for an organ that was different. There was none. The researcher wrote: “Seriously, how the hell did he do that?”', 'Depois a Fundação o executou e procurou nele algum órgão diferente. Não havia. O pesquisador anotou: “Sério, como diabos ele fazia isso?”')] },
  { k: 'bare', art: () => '', h: x('This one has no name', 'Esta não tem nome'), t: [
    x('One came out crying and gave no answer for days. Then came the words “this is not life”, and death soon after. They wrote down shock. What the subject was, nobody knows.', 'Um saiu chorando e ficou dias sem responder. Depois disse que isto não é vida, e morreu pouco depois. Anotaram: choque. O assunto, ninguém sabe qual foi.'),
    x('An agent went in by accident, came out knowing secrets of the Foundation itself, and killed two colleagues.', 'Um agente entrou sem querer, saiu sabendo segredos da própria Fundação e matou dois colegas.'),
    x('You can go in again. After the second time come the migraine and the dizziness, worse each time.', 'Dá para entrar de novo. Depois da segunda vez vêm a enxaqueca e a tontura, cada vez mais fortes.')] },
  { k: 'cell', art: cell, h: x('The room around it', 'A sala em volta'), t: [
    x('So the Foundation built a concrete room around the spot, 6 metres by 6, with a single door. Two armed guards stand outside it. Nobody goes in without permission.', 'Por isso a Fundação construiu uma sala de concreto em volta do ponto, de 6 por 6 metros, com uma porta só. Dois guardas armados ficam do lado de fora. Para entrar, é preciso ter autorização.')] },
]
const END = {
  touch: x('Put your finger on the glass', 'Encostar o dedo no vidro'),
  came: x('They came to look.', 'Eles vieram ver.'),
  h: x('On my side of the glass', 'Do lado de cá do vidro'),
  a: [
    x('There is one more rule. An employee who steps into the spot is detained indefinitely.', 'Existe mais uma regra. O funcionário que entra no ponto fica detido, sem data para sair.'),
    x('I am an employee.', 'Eu sou funcionário.'),
  ],
  b: [
    x('I told them everything I knew in the first interview. It was about mole-rats. They wrote it down, thanked me and locked the door.', 'Contei tudo o que eu sabia na primeira entrevista. Era sobre ratos-toupeira. Anotaram, agradeceram e trancaram a porta.'),
    x('I asked for the colony later, and that they did let me have. The fat one has just pushed the little one off the heap.', 'A colônia eu pedi depois, e isso deixaram. A gorda acabou de empurrar a miúda do monte.'),
    x('When the light goes out in the corridor, I put my finger on the glass. They come to look.', 'Quando apagam a luz do corredor, encosto o dedo no vidro. Eles vêm ver.'),
  ],
}

const nook = (k: string, inner: string) => `<i class="t-nook is-${k}" aria-hidden="true">${inner}</i>`
/** Side burrows, where there is earth to spare. */
const NOOKS: Record<string, [string, () => string][]> = {
  book: [['a', () => front({ hue: 2 })]],
  niches: [['b', () => side({ shut: true, hue: 1, cls: 't-doze' })]],
  bare: [['d', () => side({ shut: true, hue: 2, cls: 't-doze' })]],
}

export const view = () => readPage({
  id: '028',
  name: x('Knowledge', 'Conhecimento'),
  hook: x('An invisible spot teaches whoever steps in everything about one random subject. The person telling it learned to look after mole-rats, and this page goes down through their tunnels.', 'Um ponto invisível ensina, a quem entra, tudo sobre um assunto sorteado. Quem conta aprendeu a cuidar de ratos-toupeira, e esta página desce pelos túneis deles.'),
  author: 'Dr Gears',
  acs: {
    contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('Only the space of a 2.1-metre cube, which has never grown or moved.', 'Só o espaço de um cubo de 2,1 metros, que nunca cresceu nem saiu do lugar.'),
      risk: x('From outside, no effect has been recorded. Whoever steps in learns everything about a subject in seconds, and some cannot bear what they now know.', 'Do lado de fora, não há efeito registrado. Quem entra aprende tudo sobre um assunto em segundos, e há quem não suporte o que ficou sabendo.'),
    },
  },
  ours: x('The narrator, his being an employee, the mole-rat colony, his room, the first interview, the names of the chambers, what he says between one subject and the next, and his knowing about the other cases are SCPVerse creations. So is saying who learned what: the file lists the subjects, not the people. The subjects themselves, the miner, the man with the breath, the two deaths caused by the agent, the concrete room and the rule that detains employees are in the file. How the animals behave here is only his way of talking, and is no guide to keeping them.', 'O narrador, ele ser funcionário, a colônia de ratos-toupeira, a sala dele, a primeira entrevista, os nomes das câmaras, o que ele comenta e ele saber dos outros casos são criação do SCPVerse. Dizer quem aprendeu o quê também é: a ficha lista os assuntos, sem as pessoas. Os assuntos, o mineiro, o homem do fôlego, as duas mortes causadas pelo agente, a sala de concreto e a regra que detém os funcionários estão na ficha. O comportamento dos bichos aqui é só o jeito dele de falar e não serve de guia de criação.'),
  next: { id: '5031', name: x('Yet Another Murder Monster', 'Só Mais Um Monstro Assassino'), why: x('Another locked room, and somebody who began to look after whoever is inside.', 'Outra sala trancada, e alguém que começou a cuidar de quem está dentro.') },
  body: (L, p) => {
    const t = (k: Text) => esc(k[L])
    const ps = (a: Text[]) => a.map((q) => `<p>${t(q)}</p>`).join('')
    return `
    <div class="t-dig">
      <div class="t-earth" aria-hidden="true"></div>
      <div class="t-air" aria-hidden="true">${side({ hue: 2, cls: 'is-air1' })}${side({ fat: 1.3, cls: 'is-air2' })}</div>
      <header class="t-top"><h1>${T.h.map((w) => `<span>${t(w)}</span>`).join(' ')}</h1><i class="t-hole is-h1" aria-hidden="true">${front()}</i></header>
      <section class="t-ch is-first" data-b><div class="t-say"><p class="t-what">${t(T.what)}</p>${ps(T.me)}</div></section>
      ${CH.map((c) => `<section class="t-ch is-${c.k}" data-b><div class="t-say"><h2>${t(c.h)}</h2>${ps(c.t)}</div>${c.art() ? `<div class="t-pic">${c.art()}</div>` : ''}${c.k === 'cell' ? p.bar : ''}${(NOOKS[c.k] ?? []).map(([k, d]) => nook(k, d())).join('')}</section>`).join('')}
      <div class="t-floor" aria-hidden="true"></div>
      <div class="t-live" aria-hidden="true"></div>
    </div>
    <section class="t-room"><div class="t-sill" aria-hidden="true"></div>
      <div class="t-out"><h2>${t(END.h)}</h2>${ps(END.a)}</div>
      <div class="t-see">${roomArt(tank())}<button class="t-pane-b" type="button" aria-label="${t(END.touch)}"></button><span class="sr-only" role="status"></span></div>
      <div class="t-out is-b">${ps(END.b)}</div></section>
    <footer class="t-foot"><div class="t-card">${p.next}</div><div class="t-small"><p>${p.credit}</p><p>${p.ours}</p><p class="t-li">${p.source}${p.licence}</p></div></footer>`
  },
  mount: ({ root, L, reduced, onEnd, later }) => {
    const all = root.querySelector<HTMLElement>('.t-dig')!
    const earth = root.querySelector<HTMLElement>('.t-earth')!
    const live = root.querySelector<HTMLElement>('.t-live')!
    const h1 = root.querySelector<HTMLElement>('h1')!
    const words = [...all.querySelectorAll<HTMLElement>('.t-say > *, .acx, h1 span')]
    interface Runner { el: HTMLElement; path: SVGPathElement; y: number; len: number; from: number; end: number; at: number }
    let runners: Runner[] = []
    let was = ''
    const holes: HTMLElement[] = []

    /** The words line by line: the end of a short line is free. */
    const lined = () => words.flatMap((w) => { const g = document.createRange(); g.selectNodeContents(w); return [...g.getClientRects()] })

    const cut = () => {
      const o = all.getBoundingClientRect()
      const key = `${Math.round(o.width)}x${Math.round(o.height)}`
      if (key === was || !o.width) return
      was = key
      const small = o.width < 861 // the one-column layout of r028.css
      const boxes: Box[] = []
      // the last letters of the title are the mouth of the first tunnel
      const m = h1.lastElementChild!.getBoundingClientRect()
      boxes.push({ x: m.x - o.x + m.width - 100, y: m.y - o.y + m.height * 0.62, w: 90, h: 40, n: 2.4, from: -1 })
      let last = 0
      all.querySelectorAll<HTMLElement>('[data-b]').forEach((e) => {
        const b = e.getBoundingClientRect()
        const me = boxes.push({ x: b.x - o.x, y: b.y - o.y, w: b.width, h: b.height, n: small ? 7 : Number(getComputedStyle(e).getPropertyValue('--n')) || 5.5, lump: small ? 7 : 24, from: last, hard: e.classList.contains('is-cell') }) - 1
        last = me
        e.querySelectorAll<HTMLElement>('.t-nook').forEach((q) => {
          const c = q.getBoundingClientRect()
          if (c.width) boxes.push({ x: c.x - o.x, y: c.y - o.y, w: c.width, h: c.height, n: 2.6, from: me, wide: 54 })
        })
      })
      const top = parseFloat(getComputedStyle(all).getPropertyValue('--sky'))
      const d = dig(o.width, o.height, top, boxes, o.width < 600 ? 62 : 88)
      earth.innerHTML = d.svg
      holes.length = 0
      live.innerHTML = d.walks.map((_, i) => `<i class="t-run" style="--s:${small ? 0.72 : 1}">${side({ hue: i % 3, fat: i % 4 === 1 ? 1.24 : 1 })}</i>`).join('')
      const text = lined()
      runners = d.walks.map((w, i) => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path')
        path.setAttribute('d', w.d)
        // nobody stops on top of a line of text, at either end of the walk
        const len = path.getTotalLength()
        const clear = (s: number) => {
          const q = path.getPointAtLength(s * len)
          const [px, py] = [q.x + o.x, q.y + o.y]
          return !text.some((l) => Math.hypot(Math.max(l.left - px, 0, px - l.right), Math.max(l.top - py, 0, py - l.bottom)) < (small ? 40 : 56))
        }
        let from = 0.1
        let end = w.end
        while (from < 0.45 && !clear(from)) from += 0.03
        while (end > 0.55 && !clear(end)) end -= 0.03
        return { el: live.children[i] as HTMLElement, path, y: w.y, len, from, end, at: -1 }
      })
      walk()
    }

    // each stretch of tunnel has its own runner, who goes down as you do
    const place = (r: Runner, s: number, look?: [number, number]) => {
      const a = r.path.getPointAtLength(Math.max(0, s - 14))
      const b = r.path.getPointAtLength(Math.min(r.len, s + 14))
      const c = r.path.getPointAtLength(s)
      const [dx, dy] = [b.x - a.x, b.y - a.y]
      const back = look && (look[0] - c.x) * dx + (look[1] - c.y) * dy < 0
      r.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px) rotate(${((Math.atan2(dy, dx) * 180) / Math.PI).toFixed(1)}deg) scale(calc(var(--s) * ${back ? -1 : 1}), calc(var(--s) * ${dx < 0 ? -1 : 1}))`
      r.el.classList.add('is-go')
    }
    let raf = 0
    let still = 0
    const walk = () => {
      raf = 0
      const o = all.getBoundingClientRect().top
      for (const r of runners) {
        const seen = o + r.y
        if (!reduced && r.at >= 0 && (seen < -500 || seen > innerHeight + 300)) continue
        const k = reduced ? 0.5 : Math.min(1, Math.max(0, (innerHeight * 0.86 - seen) / (innerHeight * 0.52)))
        if (Math.abs(k - r.at) < 0.002) continue
        r.el.style.transition = r.at < 0 ? 'none' : '' // the first time, it is simply there
        r.at = k
        r.el.classList.remove('is-called')
        place(r, r.len * (r.from + k * (r.end - r.from)))
      }
      clearTimeout(still)
      still = later(260, () => runners.forEach((r) => r.el.classList.remove('is-go')))
    }
    const ask = () => { raf ||= requestAnimationFrame(walk) }

    // a finger on the glass: one of them digs through right there, or as near as the words allow. With no room for that, the one
    // in the nearest tunnel comes along it and turns to the finger; with no tunnel in sight, one puts its head in at the wall.
    const keep = (h: HTMLElement) => {
      live.append(h)
      holes.push(h)
      if (holes.length > 6) holes.shift()!.remove()
    }
    const touch = (e: MouseEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return
      const [fx, fy] = [e.clientX, e.clientY]
      const o = all.getBoundingClientRect()
      const small = o.width < 861
      const R = small ? 44 : 69 // half the width of .t-come
      const sky = o.top + parseFloat(getComputedStyle(all).getPropertyValue('--sky'))
      const folk = [...all.querySelectorAll<SVGElement>('.t-r, .t-art, .t-nic')]
      const lines = lined()
      const taken = [...lines, ...[...folk, ...holes, ...all.querySelectorAll('.acx, .t-hole')].map((q) => q.getBoundingClientRect())].filter((q) => q.width && q.bottom > -200 && q.top < innerHeight + 200)
      const free = (x: number, y: number) => x > o.left + R + 2 && x < o.right - R - 2 && y > Math.max(sky, 0) + R && y < Math.min(o.bottom, innerHeight) - R
        && !taken.some((q) => x > q.left - R && x < q.right + R && y > q.top - R * 0.92 && y < q.bottom + R * 0.8)
      let spot: [number, number] | null = null
      for (let d = 0; d <= (small ? 72 : 96) && !spot; d += 6) {
        for (let k = 0; k < (d ? 24 : 1) && !spot; k++) {
          const x = fx + Math.cos((k * Math.PI) / 12) * d
          const y = fy + Math.sin((k * Math.PI) / 12) * d
          if (free(x, y)) spot = [x, y]
        }
      }
      note({ f: 1500 + Math.random() * 500, to: 2300, type: 'sine', dur: 0.07, vol: 0.05 })
      folk.forEach((s) => {
        const q = s.getBoundingClientRect()
        if (s.closest('.t-run') || fx < q.left - 90 || fx > q.right + 90 || fy < q.top - 90 || fy > q.bottom + 90) return
        s.classList.remove('is-hop')
        void s.getBoundingClientRect()
        s.classList.add('is-hop')
      })
      const h = document.createElement('i')
      if (spot) {
        hush({ f: 500, to: 260, dur: 0.22, vol: 0.09 })
        h.className = 't-come'
        h.style.cssText = `left:${spot[0] - o.left}px;top:${spot[1] - o.top}px`
        h.innerHTML = fresh(holes.length % 3)
        return keep(h)
      }
      const room = (e.target as HTMLElement).closest('[data-b]')?.getBoundingClientRect()
      const reach = Math.max(330, room ? Math.min(fx - room.left, room.right - fx) : 9999) // or the wall is nearer
      let best: { r: Runner; s: number; d: number } | null = null
      for (const r of runners) {
        for (let s = r.len * r.from; s <= r.len * r.end; s += 8) {
          const q = r.path.getPointAtLength(s)
          const d = Math.hypot(q.x + o.left - fx, q.y + o.top - fy)
          if (q.y + o.top > 30 && q.y + o.top < innerHeight - 30 && d < (best?.d ?? reach)) best = { r, s, d }
        }
      }
      if (best) {
        best.r.el.classList.add('is-called')
        place(best.r, best.s, [fx - o.left, fy - o.top])
        const el = best.r.el
        later(640, () => el.classList.remove('is-called', 'is-go'))
        return
      }
      if (!room) return
      const right = fx > (room.left + room.right) / 2
      const y = Math.min(room.bottom - 60, Math.max(room.top + 60, fy))
      const level = [...lines, ...[...all.querySelectorAll('.t-art, .t-nic, .acx')].map((q) => q.getBoundingClientRect())].filter((q) => q.width && q.left < room.right && q.right > room.left).filter((q) => q.bottom > y - 42 && q.top < y + 42)
      const edge = right ? room.right - Math.max(room.left, ...level.map((q) => q.right)) : Math.min(room.right, ...level.map((q) => q.left)) - room.left
      h.className = `t-wall${right ? ' is-right' : ''}`
      const wide = Math.min(small ? 60 : 110, edge - 4)
      h.style.cssText = `left:${(right ? room.right - wide : room.left) - o.left}px;top:${y - o.top}px;width:${wide}px`
      h.innerHTML = side({ hue: holes.length % 3 })
      keep(h)
    }

    if (!reduced) root.classList.add('is-alive')
    cut()
    const ro = new ResizeObserver(cut)
    ro.observe(all)
    all.addEventListener('click', touch)
    if (!reduced) addEventListener('scroll', ask, { passive: true })
    addEventListener('resize', ask)
    onEnd(bindGlass(root.querySelector<HTMLElement>('.t-see')!, reduced, END.came[L]))
    onEnd(() => {
      ro.disconnect()
      cancelAnimationFrame(raf)
      all.removeEventListener('click', touch)
      removeEventListener('scroll', ask)
      removeEventListener('resize', ask)
    })
  },
})
