// /scp/2295: SCP-2295 with an end of its own. Whoever looks after the locker writes to Tommy, the boy who never got
// the bear, and writes on cloth: the file says cloth has to be left near the bear, because its own does not grow back.
// The corner missing from the yellow piece of the letter is the belly the bear is wearing. Words in T, facts from the file.
import { view as page } from './game'
import './end.css' // after the page's own sheet: the end is worn on top of it
import { cross, drawBear, fabric, sheet, type Bear, type Fab } from './art'
import type { Lang } from '../../i18n'
import { pieces, say, trial, type Two } from '../../ui/end-kit'

const T = {
  h: [['TOMMY,', 'YOUR BEAR', 'IS HERE'], ['TOMMY,', 'O SEU URSO', 'ESTÁ AQUI']] as [string[], string[]],
  hs: ['Tommy, your bear is here', 'Tommy, o seu urso está aqui'] as Two,
  open: ['He is a stuffed bear who mends badly hurt people: he sews them new organs out of cloth. I look after the locker he lives in. The mail van bringing him to you crashed, and he was found inside it with your grandmother’s get-well card taped to him. The card calls him Kairos the Bear. I work for the Foundation, which keeps things nobody can explain, and here his number is SCP-2295.', 'Ele é um urso de pelúcia que conserta gente muito ferida: costura órgãos novos, de pano. Eu cuido do armário onde ele mora. O carro dos correios que levava o urso até você bateu, e ele foi achado lá dentro, com o cartão de melhoras da sua avó preso com fita. No cartão ele se chama Kairos, o Urso. Eu trabalho na Fundação, que guarda coisas sem explicação, e aqui o número dele é SCP-2295.'] as Two,
  p: [
    { k: 'is-how', fab: 'tartan', h: ['What he looks like', 'Como ele é'], t: [['A stuffed bear, 46 centimetres tall, sewn from patches that do not match. He has a bow at his neck and, on the left of his chest, a pin in the shape of a real heart.', 'Um urso de pelúcia de 46 centímetros, costurado com retalhos que não combinam. Tem um laço no pescoço e, do lado esquerdo do peito, um broche com a forma de um coração de verdade.']] },
    { k: 'is-does', fab: 'gingham', h: ['What he does', 'O que ele faz'], t: [['Most of the time he sits still, like any stuffed bear. But when somebody with a badly hurt organ is within two metres, he gets up. He takes scissors, white thread and a needle out of his mouth and sews a copy of that organ, in cloth.', 'Quase o tempo todo ele fica parado, como qualquer bicho de pelúcia. Mas, quando alguém com um órgão muito ferido está a menos de dois metros, ele se levanta. Tira da boca tesoura, linha branca e agulha, e costura uma cópia daquele órgão, em pano.'], ['The person falls asleep, and the cloth one takes the place of the hurt one. It works. He has made lungs, skin for burns, and a crocheted heart that beats. If two people are hurt, he goes to the younger one.', 'A pessoa dorme, e o órgão de pano toma o lugar do ferido. Funciona. Ele já fez pulmões, pele para queimaduras e um coração de crochê que bate. Se houver duas pessoas feridas, ele vai até a mais nova.']] },
    { k: 'is-out', fab: 'calico', h: ['When there is no cloth', 'Quando falta pano'], t: [['He cuts it from himself. His stuffing comes back, one gram a day. His cloth never does. So I write this letter on patches and leave it beside him, in case he needs one. He has already cut a piece out of this yellow one. It is on his belly now.', 'Ele corta de si mesmo. O enchimento volta, um grama por dia. O pano não volta nunca. Por isso escrevo esta carta em retalhos e deixo do lado dele, para o caso de ele precisar. Deste amarelo ele já cortou um pedaço, que agora está na barriga dele.']] },
    { k: 'is-not', fab: 'plum', h: ['The one he could not mend', 'Quem ele não conseguiu remendar'], t: [['Somebody who was 18 came in bleeding inside the head. He grabbed at every cloth around him for a minute and found nothing that would do. So he gave them chocolate, held on to their leg and cried. The record stops there.', 'Uma pessoa de 18 anos chegou com sangramento dentro da cabeça. Ele passou um minuto agarrando todos os panos em volta e não achou nenhum que servisse. Então deu chocolate a ela, abraçou a perna dela e chorou. O registro termina aí.']] },
    { k: 'is-where', fab: 'ticking', h: ['Where he is kept', 'Onde ele fica guardado'], t: [['In an ordinary locker, in Storage Wing 25 of Site-37. That is enough, because he only moves when somebody near him is badly hurt. Whoever wants to test what he does needs level 3 clearance and has to fill in the forms.', 'Num armário comum, na Ala de Depósito 25 do Sítio-37. É o bastante, porque ele só se mexe quando alguém perto dele está muito ferido. Quem quiser testar o que ele faz precisa ter acesso nível 3 e preencher os formulários.']] },
  ] as { k: string; fab: Fab; h: Two; t: Two[] }[],
  bye: ['On the card, your grandmother says that a wound needs time.', 'No cartão, sua avó diz que ferida precisa de tempo.'] as Two,
  sign: ['Whoever keeps the locker, Wing 25', 'Quem cuida do armário, Ala 25'] as Two,
  bar: ['How they class him here', 'Como ele é classificado aqui'] as Two,
  ours: ['The person who looks after the locker, this letter to Tommy and the piece cut out of it are SCPVerse creations too.', 'Quem cuida do armário, esta carta para o Tommy e o pedaço recortado dela também são criação do SCPVerse.'] as Two,
}

// ------------------------------------------------------------------ letters in cross-stitch: the ward's alphabet has no Y, Q or comma
const F: Record<string, string> = { A: '0E11111F111111', B: '1E11111E11111E', E: '1F10101E10101F', H: '1111111F111111', I: '0E04040404040E', M: '111B1515111111', O: '0E11111111110E', Q: '0E11111115120D', R: '1E11111E141211', S: '0F10100E01011E', T: '1F040404040404', U: '1111111111110E', Y: '11110A04040404', ',': '00000000060408' }
function sew(c: HTMLCanvasElement, lines: string[]) {
  const w = c.parentElement!.clientWidth
  if (!w) return
  const cols = Math.max(...lines.map((l) => l.length)) * 6
  const u = Math.min(9, w / cols)
  const k = Math.min(devicePixelRatio || 1, 2)
  const h = lines.length * u * 11.6 + u * 2
  c.width = w * k
  c.height = h * k
  c.style.height = `${h}px`
  const g = c.getContext('2d')!
  g.scale(k, k)
  lines.forEach((l, i) => [...l].forEach((ch, j) => {
    const [a, mark] = ch.normalize('NFD')
    const rows = (F[a]?.match(/../g) ?? []).map((q, r) => [r, parseInt(q, 16)])
    if (mark) rows.push([-3, 0x02], [-2, 0x04])
    const [p, q] = i ? ['#fff3df', '#d9b88a'] : ['#ff8d78', '#c2443c']
    for (const [r, bits] of rows) for (let b = 0; b < 5; b++) if (bits & (16 >> b)) cross(g, (j * 6 + b) * u, u * 3.4 + i * u * 11.6 + r * u, u, p, q)
  }))
}
const bear = (c: HTMLCanvasElement) => {
  const s = 1.28
  const [w, h] = [310, 330]
  const k = 2
  c.width = w * k
  c.height = h * k
  const g = c.getContext('2d')!
  g.scale(k, k)
  const b: Bear = { x: w / 2, y: h - 22, sit: 1, tilt: -0.1, nod: 0.25, eye: 1, mouth: 0, armL: 0.3, armR: 0.3, lean: 0, step: 0, walk: 0, climb: 0, sag: 0, cry: 0, own: ['calico', 'teal', 'moss'], tool: 'needle', cloth: 'calico', snip: 0 }
  drawBear(g, b, s, 0, null, 0, true)
}
const tile = new Map<Fab, string>()
const cloth = (k: Fab) => {
  if (!tile.has(k)) {
    const [c, g] = sheet(72, 72)
    g.drawImage(fabric(k), 0, 0, 72, 72)
    tile.set(k, `url(${c.toDataURL()})`)
  }
  return tile.get(k)!
}

/** Also worn by the cover of this SCP, at /scp/NNN (front.ts beside it). */
export const dress = (root: HTMLElement, L: Lang) => {
  const { old, bar, credit, ours, links } = pieces(root)
  const el = document.createElement('section')
  el.className = 'ur'
  el.setAttribute('aria-labelledby', 'ur-h')
  el.innerHTML = `
    <div class="ur-q">
      <header class="ur-top"><h2 id="ur-h"><span class="sr-only">${say(T.hs, L)}</span><canvas aria-hidden="true"></canvas></h2><p>${say(T.open, L)}</p></header>
      <div class="ur-bear" aria-hidden="true"><canvas></canvas></div>
      ${T.p.map((p) => `<div class="ur-p ${p.k}" data-fab="${p.fab}"><div class="ur-in"><h3>${say(p.h, L)}</h3>${p.t.map((t) => `<p>${say(t, L)}</p>`).join('')}</div></div>`).join('')}
      <div class="ur-bye"><p>${say(T.bye, L)}</p><p class="ur-sign">${say(T.sign, L)}</p></div>
      <div class="ur-bar"><h3>${say(T.bar, L)}</h3></div>
    </div>
    <footer class="ur-tag"></footer>`
  el.querySelectorAll<HTMLElement>('[data-fab]').forEach((p) => p.style.setProperty('--cloth', cloth(p.dataset.fab as Fab)))
  el.querySelector('.ur-bar')!.append(bar)
  const mine = document.createElement('p')
  mine.textContent = say(T.ours, L)
  el.querySelector('.ur-tag')!.append(credit, ours, mine, ...links)
  old.replaceWith(el)
  const h = el.querySelector<HTMLCanvasElement>('h2 canvas')!
  const lines = T.h[L === 'en' ? 0 : 1]
  const ro = new ResizeObserver(() => sew(h, lines))
  ro.observe(h.parentElement!)
  bear(el.querySelector<HTMLCanvasElement>('.ur-bear canvas')!)
  return { el, off: () => ro.disconnect() }
}
export const view = () => trial(page(), 'fimurso', dress)
