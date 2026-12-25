// SCP-294 (S17, J9, M14): type on the machine's own keyboard, and it pours. Obvious solids are out of range;
// anything it does not know comes in a mysterious cup. The display does the teaching. What it pours can be drunk, and
// the page feels it; what nobody should drink is taken away by the guard (scp294-sip.ts). Used cups stay on the counter,
// and whoever was missing that cup writes a note. There is no ending: after fifty cups it stops, and comes back alone.
import './scp294.css'
import { gsap } from 'gsap'
import { scpPage, type PageCtx, type Text } from '../../ui/scp-page'
import { getNote, setNote } from '../../store'
import { hush, note } from '../../audio/sound'
import { hasSfx, sfx } from '../../audio/samples'
import type { Lang } from '../../i18n'
import { record } from '../../ui/game'
import { setHere, stuck } from '../../ui/here'
import { cap } from '../../ui/captions'
import { IDEAS, KINDS, plain, serve, type Kind, type Look, type More } from './scp294-list'
import { effects, later, noteOf, sip, SIP, story, TOOK } from './scp294-sip'

const x = (en: string, pt: string): Text => ({ en, 'pt-BR': pt })
const T = {
  en: {
    lead: 'If it can be a liquid, this machine pours it. Fifty cents a cup.', lab: 'What do you want in the cup?', ready: 'TYPE A LIQUID', go: 'Pour', del: 'Erase', hum: 'ONE MOMENT', served: 'TAKE YOUR CUP', oor: 'OUT OF RANGE', idea: 'Asked for most, says the sticker:',
    read: (a: string, b: string) => `You wrote “${a}”, it read “${b}”. `, start: 'The cup comes with the machine. The rest is up to you.', cup: 'Paper cup, seen from above', used: 'Used cups on the counter', of: 'Cup of', left: 'nobody drank it', drink: 'Drink it', wall: 'Note on the wall', water: 'water', tea: 'tea', stay: 'STAY A WHILE', want: (w: string) => `${w}?`, again: 'You have not had one yet. It hums, politely.',
    tryIt: (w: string) => `TRY: ${w}`, how: (w: string) => `HOW ABOUT ${w}?`,
    stock: (h: string) => `RESTOCKING\nBACK AT ${h}`, dry: 'It stopped by itself. Bottles are knocking about in there, and there is nobody behind it.', full: 'It is full again. Nobody saw who filled it.',
  },
  'pt-BR': {
    lead: 'Se pode ser líquido, esta máquina serve. Cinquenta centavos o copo.', lab: 'O que você quer no copo?', ready: 'DIGITE UM LÍQUIDO', go: 'Servir', del: 'Apagar', hum: 'UM MOMENTO', served: 'RETIRE SEU COPO', oor: 'FORA DE ALCANCE', idea: 'Os mais pedidos, diz o adesivo:',
    read: (a: string, b: string) => `Você escreveu “${a}”, ela leu “${b}”. `, start: 'O copo fica por conta da máquina. O resto é com você.', cup: 'Copo de papel, visto de cima', used: 'Copos usados no balcão', of: 'Copo de', left: 'ninguém bebeu', drink: 'Beber', wall: 'Bilhete na parede', water: 'água', tea: 'chá', stay: 'FIQUE UM POUCO', want: (w: string) => `${w}?`, again: 'Você ainda não pediu nenhum. Ela zumbe, com educação.',
    tryIt: (w: string) => `EXPERIMENTE: ${w}`, how: (w: string) => `QUE TAL ${w}?`,
    stock: (h: string) => `REABASTECENDO\nVOLTO ÀS ${h}`, dry: 'Ela parou sozinha. Dá para ouvir garrafa batendo lá dentro, e não tem ninguém atrás.', full: 'Ela está cheia de novo. Ninguém viu quem abasteceu.',
  },
}
interface Drink extends More { q: string; c: string; look: Look; say: string; k: Kind; /** What this very cup does to you, or what the guard does about it. */ after?: string }
/** A cup somebody finished: what was ordered, its colour, and how it behaves when left alone. */
type Used = [q: string, c: string, look: Look | 'none', untouched?: 1]
const LEFT: Record<Used[2], Text> = {
  hot: x('a ring at the bottom, already cold', 'sobrou um anel no fundo, já frio'),
  still: x('one sip left', 'sobrou um gole'),
  fizz: x('a little left, gone flat', 'sobrou um dedo, já sem gás'),
  foam: x('only foam left', 'sobrou só a espuma'),
  glow: x('it set hard and scorched the paper', 'endureceu e chamuscou o papel'),
  cold: x('frost on the outside, a puddle inside', 'gelo por fora, uma poça por dentro'),
  metal: x('a hard lump stuck to the bottom', 'sobrou um pedaço duro, grudado no fundo'),
  thick: x('half of it is still running down the side', 'metade ainda está escorrendo pela borda'),
  odd: x('what is left is still turning', 'o que sobrou ainda está girando'),
  none: x('empty, the way it came', 'vazio, do jeito que veio'),
}
const HERE = [
  x('Type any liquid and press “Pour”.', 'Digite qualquer líquido e aperte “Servir”.'),
  x('Use the machine’s keys or your own keyboard.', 'Use as teclas da máquina ou o seu teclado.'),
  x('Drinks are only the beginning. Ask for a metal, for what you feel, for something that cannot exist.', 'Bebida é só o começo. Peça um metal, o que você sente, algo que não existe.'),
  x('When the cup is full, press “Drink it”. Each drink does something to this room. What is bad for you, the guard takes away.', 'Com o copo cheio, aperte “Beber”. Cada bebida mexe com esta copa. O que faz mal, o guarda leva embora.'),
  x('It takes every drink from somewhere. Sometimes the owner leaves a note on the wall.', 'Ela tira cada bebida de algum lugar. Às vezes o dono deixa um bilhete na parede.'),
  x('Solids are out of range, and so is what does not exist in this universe. There is no end.', 'Sólido fica fora de alcance, e o que não existe neste universo também. Não tem fim.'),
  x('After about fifty cups it stops for an hour and a half, then comes back by itself.', 'Depois de uns cinquenta copos ela para por uma hora e meia e volta sozinha.'),
]
const isEmpty = (d: More) => d.fill === 0
const N = 720
function cupArt(cv: HTMLCanvasElement, reduced: boolean) {
  const g = cv.getContext('2d')!
  cv.width = cv.height = N
  const s = { fill: 0, pour: 0, x: 0, y: 0, d: null as Drink | null, t: 0, /** Seconds since the pour ended. */ rest: 0, /** Lifted to be drunk. */ lift: 0, /** The guard's arm, from away to holding. */ hand: 0 }
  const cx = N / 2
  const top = 330
  const bot = 660
  const RX = 214
  const RY = 74
  const at = (k: number) => ({ y: bot - 26 - (bot - 26 - top) * k, rx: 146 + (RX - 146) * k, ry: 46 + (RY - 46) * k })
  const el = (y: number, rx: number, ry: number, a = 0, b = Math.PI * 2, r = false) => g.ellipse(cx, y, rx, ry, 0, a, b, r)
  const soft = (px: number, py: number, r: number, c: string, a: number) => {
    const q = g.createRadialGradient(px, py, 0, px, py, r)
    q.addColorStop(0, c)
    q.addColorStop(1, 'rgb(255 255 255 / 0)')
    g.globalAlpha = a
    g.fillStyle = q
    g.fillRect(px - r, py - r, r * 2, r * 2)
    g.globalAlpha = 1
  }
  const spout = () => {
    g.fillStyle = '#5d101b'
    g.fillRect(cx - 62, 0, 124, 30)
    g.fillStyle = '#d5dadb'
    g.fillRect(cx - 30, 30, 60, 26)
    g.fillStyle = '#8d9899'
    g.fillRect(cx + 8, 30, 22, 26)
  }
  /** One of the two guards. A sleeve, a cuff, a glove round the cup. */
  const arm = () => {
    const ax = cx + RX - 34 + (1 - s.hand) * 460 + s.x
    const ay = top + 176
    g.fillStyle = '#1b2733'
    g.beginPath()
    g.moveTo(ax + 118, ay - 52)
    g.lineTo(N + 760, ay - 108)
    g.lineTo(N + 760, ay + 118)
    g.lineTo(ax + 118, ay + 60)
    g.fill()
    g.fillStyle = '#2b3b4b'
    g.fillRect(ax + 100, ay - 58, 34, 124)
    g.fillStyle = '#3d3a36'
    g.beginPath()
    g.roundRect(ax - 4, ay - 50, 118, 104, 34)
    g.fill()
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? '#47433e' : '#3d3a36'
      g.beginPath()
      g.roundRect(ax - 78 + Math.abs(i - 1.4) * 9, ay - 50 + i * 26, 112, 24, 12)
      g.fill()
    }
    g.fillStyle = 'rgb(255 255 255 / 0.12)'
    g.beginPath()
    g.roundRect(ax + 12, ay - 42, 78, 14, 7)
    g.fill()
  }
  const draw = () => {
    const { d, t } = s
    const hotc = d?.look === 'glow'
    const cold = d?.look === 'cold'
    g.clearRect(0, 0, N, N)
    if (d && s.fill > 0.05 && (hotc || d.k === 'feeling') && !s.x) {
      // what shines, shines on the counter
      g.globalCompositeOperation = 'lighter'
      g.save()
      g.translate(0, bot + 6)
      g.scale(1, 0.2)
      soft(cx, 0, 340, d.c, (hotc ? 0.75 : 0.35) * s.fill)
      g.restore()
      g.globalCompositeOperation = 'source-over'
    }
    if (s.lift) spout()
    g.save()
    g.translate(s.x, s.y)
    if (s.lift) {
      g.translate(cx, bot)
      g.rotate(-0.34 * s.lift)
      g.scale(1 + 0.14 * s.lift, 1 + 0.14 * s.lift)
      g.translate(-cx, -bot - 40 * s.lift)
    }
    // shadow, body
    g.fillStyle = 'rgb(10 30 34 / 0.34)'
    g.beginPath()
    g.ellipse(cx + 40, bot + 10, 200, 36, 0, 0, 7)
    g.fill()
    const p = g.createLinearGradient(cx - RX, 0, cx + RX, 0)
    ;['#e6dccb', '#fffaf0', '#f1e8d8', '#b9ab95'].forEach((c, i) => p.addColorStop([0, 0.3, 0.62, 1][i], c))
    const body = () => {
      g.beginPath()
      g.moveTo(cx - RX, top)
      g.lineTo(cx - 146, bot)
      el(bot, 146, 40, Math.PI, 0, true)
      g.lineTo(cx + RX, top)
      el(top, RX, RY, 0, Math.PI)
    }
    body()
    g.fillStyle = p
    g.fill()
    // a printed band: steam and beans, ours
    g.save()
    body()
    g.clip()
    g.strokeStyle = '#8c1c2b'
    g.lineWidth = 58
    g.beginPath()
    el(top + 168, 190, 62, 0, Math.PI)
    g.stroke()
    g.strokeStyle = '#fffaf0'
    g.lineWidth = 7
    for (let i = -3; i <= 3; i++) {
      const bx = cx + Math.sin(i * 0.42) * 178
      const by = top + 168 + Math.cos(i * 0.42) * 62
      g.beginPath()
      g.moveTo(bx - 5, by + 18)
      g.bezierCurveTo(bx - 20, by + 4, bx + 12, by - 4, bx - 3, by - 18)
      g.stroke()
    }
    if (d && /cassy|085/i.test(d.q)) {
      // printed in ink: a soda fountain glass, for somebody who lives on paper
      g.save()
      g.translate(cx + 6, top + 168)
      g.fillStyle = '#fffaf0'
      g.beginPath()
      g.ellipse(0, 16, 84, 96, 0, 0, 7)
      g.fill()
      g.strokeStyle = '#2a1c16'
      g.lineWidth = 5
      g.lineJoin = 'round'
      g.fillStyle = '#7a4a2c'
      g.beginPath()
      g.moveTo(-34, -22)
      g.lineTo(-18, 56)
      g.lineTo(18, 56)
      g.lineTo(34, -22)
      g.closePath()
      g.fill()
      g.stroke()
      g.fillStyle = '#fff'
      g.beginPath()
      for (const [px, py, pr] of [[-20, -30, 19], [18, -30, 19], [0, -48, 20]]) {
        g.moveTo(px + pr, py)
        g.arc(px, py, pr, 0, 7)
      }
      g.stroke()
      g.fill()
      g.beginPath()
      g.moveTo(0, 56)
      g.lineTo(0, 78)
      g.moveTo(-24, 80)
      g.lineTo(24, 80)
      g.moveTo(12, -58)
      g.lineTo(34, -92)
      g.stroke()
      g.fillStyle = '#b3202c'
      g.beginPath()
      g.arc(-4, -72, 9, 0, 7)
      g.fill()
      g.restore()
    }
    if (cold && s.fill > 0.08) {
      // frost climbs the paper as the cup fills
      const k = at(s.fill)
      const f = g.createLinearGradient(0, k.y + 20, 0, bot + 30)
      f.addColorStop(0, 'rgb(236 250 255 / 0)')
      f.addColorStop(0.35, 'rgb(236 250 255 / 0.72)')
      f.addColorStop(1, 'rgb(214 240 250 / 0.9)')
      g.fillStyle = f
      g.fillRect(0, k.y, N, bot)
      g.strokeStyle = 'rgb(255 255 255 / 0.95)'
      g.lineWidth = 3
      for (let i = 0; i < 26; i++) {
        const a = i * 2.39
        const fx = cx + Math.sin(a) * 168
        const fy = k.y + 90 + ((i * 53) % Math.max(40, bot - k.y - 60))
        g.beginPath()
        for (let j = 0; j < 3; j++) {
          const o = a + (j * Math.PI) / 3
          g.moveTo(fx - Math.cos(o) * 13, fy - Math.sin(o) * 13)
          g.lineTo(fx + Math.cos(o) * 13, fy + Math.sin(o) * 13)
        }
        g.stroke()
      }
    }
    if (hotc && s.fill > 0.05) {
      const k = at(s.fill)
      g.globalCompositeOperation = 'multiply'
      const q = g.createLinearGradient(0, k.y, 0, bot)
      q.addColorStop(0, '#ffb067')
      q.addColorStop(1, '#ffe6c4')
      g.fillStyle = q
      g.fillRect(0, k.y + 40, N, bot)
      g.globalCompositeOperation = 'source-over'
    }
    g.restore()
    // inside
    g.save()
    g.beginPath()
    el(top, RX - 9, RY - 6)
    g.clip()
    const q = g.createLinearGradient(0, top - RY, 0, top + RY)
    q.addColorStop(0, '#a99b86')
    q.addColorStop(1, '#efe6d6')
    g.fillStyle = q
    g.fillRect(0, 0, N, N)
    if (d && s.fill > 0) {
      const k = at(s.fill * 0.9)
      const w = reduced ? 0 : Math.sin(t * 5) * 2 * s.pour
      g.fillStyle = d.c
      g.beginPath()
      el(k.y + w, k.rx, k.ry)
      g.fill()
      g.save()
      g.clip()
      if (d.c2) {
        // two liquids that keep to themselves: two arms turning round each other
        const lv = reduced ? 1 : t * 0.35
        g.fillStyle = d.c2
        g.beginPath()
        for (const z of [0, Math.PI]) {
          for (let a = 0; a <= 1.001; a += 0.05) g.lineTo(cx + Math.cos(lv + z + a * 2.6) * k.rx * a * 1.05, k.y + Math.sin(lv + z + a * 2.6) * k.ry * a * 1.05)
          for (let a = 1; a >= 0; a -= 0.05) g.lineTo(cx + Math.cos(lv + z + 1.5 + a * 2.6) * k.rx * a * 1.05, k.y + Math.sin(lv + z + 1.5 + a * 2.6) * k.ry * a * 1.05)
        }
        g.fill()
      }
      const sh = g.createLinearGradient(cx - k.rx, k.y - k.ry, cx + k.rx, k.y + k.ry)
      if (d.look === 'metal') ['#fff', '#6f7c82', '#f4f8fa', '#5a666b', '#e8eef0'].forEach((c, i) => sh.addColorStop(i / 4, c))
      else {
        sh.addColorStop(0, 'rgb(255 255 255 / 0.5)')
        sh.addColorStop(0.3, 'rgb(255 255 255 / 0.04)')
        sh.addColorStop(1, 'rgb(0 0 0 / 0.3)')
      }
      g.fillStyle = sh
      g.fillRect(0, 0, N, N)
      const lv = reduced ? 1 : t
      if (d.look === 'glow') for (let i = 0; i < 6; i++) soft(cx + Math.sin(lv * 0.3 + i * 2) * k.rx * 0.6, k.y + Math.cos(lv * 0.24 + i * 1.7) * k.ry * 0.5, 90, '#fff3b8', 0.6)
      if (d.look === 'thick') {
        // it lands in folds, and they take their time to lie down
        const still = s.pour > 0 ? 1 : Math.max(0, 1 - s.rest * 0.22)
        if (still > 0.02) for (let i = 0; i < 6; i++) {
          const a = (reduced ? 1 : t) * 5 + i * 1.05
          const o = 1 - i / 7
          g.strokeStyle = i % 2 ? `rgb(255 255 255 / ${0.26 * still})` : `rgb(0 0 0 / ${0.2 * still})`
          g.lineWidth = 9 * o + 3
          g.beginPath()
          g.ellipse(cx + Math.cos(a) * 9 * o, k.y - (6 - i) * 2.4 * still, 22 + i * 17, (22 + i * 17) * 0.36, 0, 0, 7)
          g.stroke()
        }
      }
      if (d.look === 'odd') {
        g.strokeStyle = 'rgb(255 255 255 / 0.45)'
        g.lineWidth = 7
        for (let i = 0; i < 4; i++) {
          g.beginPath()
          for (let a = 0; a < 5; a += 0.2) g.lineTo(cx + Math.cos(a + i * 1.6 + lv * 0.5) * k.rx * (0.12 + a * 0.16), k.y + Math.sin(a + i * 1.6 + lv * 0.5) * k.ry * (0.12 + a * 0.16))
          g.stroke()
        }
      }
      if (d.look === 'foam' || d.look === 'fizz') {
        const fo = d.look === 'foam'
        for (let i = 0; i < (fo ? 170 : 54); i++) {
          const a = i * 2.4
          const r = Math.sqrt((i + 0.5) / (fo ? 170 : 54))
          const b = reduced ? 0.8 : fo ? 1 : (Math.sin(lv * (2 + (i % 5) * 0.6) + i) + 1) / 2
          g.fillStyle = fo ? (i % 3 ? '#fff9ea' : '#f1e3c6') : `rgb(255 255 255 / ${0.25 + b * 0.5})`
          g.beginPath()
          g.ellipse(cx + Math.cos(a) * r * k.rx * 0.97, k.y + Math.sin(a) * r * k.ry * 0.95, fo ? 22 : 3 + b * 5, fo ? 12 : 2 + b * 3, 0, 0, 7)
          g.fill()
        }
      }
      g.restore()
      if (s.pour > 0) {
        g.fillStyle = 'rgb(255 255 255 / 0.4)'
        g.beginPath()
        g.ellipse(cx, k.y, 34, 11, 0, 0, 7)
        g.fill()
      }
    }
    g.restore()
    if (d && s.pour > 0) {
      // the stream, down to the surface
      const k = at(s.fill * 0.9)
      g.save()
      g.beginPath()
      g.rect(0, 0, N, top - RY * 0.2)
      el(top, RX - 9, RY - 6)
      g.clip()
      const w = (d.look === 'thick' ? 9 : 15) * s.pour
      const q = g.createLinearGradient(cx - w, 0, cx + w, 0)
      q.addColorStop(0, d.c)
      q.addColorStop(0.35, d.look === 'glow' ? '#fff0b0' : d.c)
      q.addColorStop(1, d.c)
      g.fillStyle = q
      g.beginPath()
      g.moveTo(cx - w * 1.2, -40)
      for (let y = -40; y < k.y; y += 30) g.lineTo(cx - w + (reduced ? 0 : Math.sin(y * 0.05 - t * 22) * 2), y)
      for (let y = k.y; y > -40; y -= 30) g.lineTo(cx + w + (reduced ? 0 : Math.sin(y * 0.05 - t * 22 + 1) * 2), y)
      g.fill()
      g.fillStyle = 'rgb(255 255 255 / 0.3)'
      g.fillRect(cx - w * 0.5, -40, w * 0.3, k.y + 34)
      g.restore()
    }
    // front lip over everything
    g.strokeStyle = '#fffaf0'
    g.lineWidth = 15
    g.beginPath()
    el(top, RX - 3, RY - 2)
    g.stroke()
    g.strokeStyle = 'rgb(120 100 70 / 0.4)'
    g.lineWidth = 2
    g.beginPath()
    el(top + 6, RX + 3, RY + 3, 0, Math.PI)
    g.stroke()
    g.restore()
    if (!s.lift) spout()
    if (d && s.fill > 0.4 && !s.lift && !s.x) {
      const a = (s.fill - 0.4) / 0.6
      const lv = reduced ? 3 : t
      if (d.look === 'hot' || d.look === 'glow')
        for (let i = 0; i < 16; i++) {
          const k = (lv * 0.13 + i / 16) % 1
          soft(cx + Math.sin(i * 5 + k * 4) * (60 + k * 70), top - 20 - k * 290, 46 + k * 60, d.look === 'glow' ? '#ffce8a' : '#ffffff', a * 0.3 * Math.sin(k * Math.PI))
        }
      if (d.look === 'cold')
        for (let i = 0; i < 26; i++) {
          const k = (lv * 0.16 + i / 26) % 1
          const z = i % 2 ? 1 : -1
          soft(cx + z * (RX * (0.4 + Math.min(1, k * 2) * 0.72) + k * 40), top - 16 + Math.max(0, k - 0.3) * 460, 70 + k * 50, '#ffffff', a * 0.6 * Math.sin(k * Math.PI))
        }
      if (d.look === 'glow') {
        g.globalCompositeOperation = 'lighter'
        soft(cx, top, 300, d.c, 0.32 * a)
        g.globalCompositeOperation = 'source-over'
      }
      if (d.look === 'fizz')
        // what jumps out of the glass when you put your nose near it
        for (let i = 0; i < 22; i++) {
          const k = (lv * (0.5 + (i % 5) * 0.12) + i * 0.37) % 1
          g.fillStyle = `rgb(255 255 255 / ${0.85 * a * (1 - k)})`
          g.beginPath()
          g.arc(cx + Math.sin(i * 2.4) * RX * 0.72 + Math.sin(i) * k * 26, top - 10 - Math.sin(k * Math.PI * 0.8) * (34 + (i % 4) * 16), 2.4 + (i % 3), 0, 7)
          g.fill()
        }
    }
    if (s.hand > 0) {
      arm()
      // the sleeve ends softly, not in a straight cut, and what he takes away is gone before it gets to the edge
      g.globalCompositeOperation = 'destination-out'
      const q = g.createLinearGradient(N - 60, 0, N, 0)
      q.addColorStop(0, 'rgb(0 0 0 / 0)')
      q.addColorStop(1, 'rgb(0 0 0 / 1)')
      g.fillStyle = q
      g.fillRect(N - 60, 0, 60, N)
      g.fillStyle = `rgb(0 0 0 / ${Math.max(0, Math.min(1, (s.x - 20) / 190))})`
      g.fillRect(0, 0, N, N)
      g.globalCompositeOperation = 'source-over'
    }
  }
  return { s, draw }
}

const ROWS = ['1234567890', 'QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM']
/** A used cup from slightly above, with what stayed in it. */
const usedSvg = (c: string, look: Used[2], full = false) => {
  const pool = (rx: number, ry: number, extra = '') => `<ellipse cx="22" cy="13.500" rx="${rx}" ry="${ry}" fill="${c}"${extra}/>`
  const drip = (px: number, to: number, w = 2.6) => `<path d="M${px} 14V${to}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`
  const burnt = look === 'glow'
  const inside: Record<Used[2], string> = {
    none: '',
    hot: `<ellipse cx="22" cy="12" rx="14.500" ry="5.200" fill="none" stroke="${c}" stroke-width="1.600" opacity="0.75"/>${pool(7, 2.2)}`,
    still: pool(10, 3.2),
    fizz: `${pool(12, 3.8)}<g fill="#fff" opacity="0.8"><circle cx="17" cy="13" r="0.900"/><circle cx="25" cy="14.500" r="0.700"/></g>`,
    foam: `${pool(12, 3.8)}<g fill="#fffdf4" stroke="#d9c9a4" stroke-width="0.500">${[12, 17, 23, 29, 32].map((a, i) => `<ellipse cx="${a}" cy="${12.5 + (i % 2) * 2}" rx="3.600" ry="2"/>`).join('')}</g>`,
    glow: `${pool(13, 4.4)}<path d="M13 13l6-2 5 3 8-2" stroke="#5b2a0c" fill="none" stroke-width="1.200"/>`,
    cold: pool(11, 3.4),
    metal: `<path d="M11 14l5-4 9-1 8 4-6 4-11 0z" fill="${c}"/><path d="M16 10l9-1-4 4z" fill="#fff" opacity="0.7"/>`,
    thick: pool(13, 4.2),
    odd: `${pool(13, 4.2)}<path d="M22 13.500c2-1.500 5 0 3 1.500s-8 1-8-1.500 5-3.400 9-2.700" stroke="#fff" fill="none" opacity="0.75"/>`,
  }
  const out: Partial<Record<Used[2], string>> = {
    thick: drip(12, 33, 3.4) + drip(18, 24),
    glow: '<path d="M8 40c5-7 9-2 14-5s9 1 13-3l-2 18H10z" fill="#3b2110" opacity="0.72"/>',
    cold: '<g fill="#eafaff" stroke="#9cc9d8" stroke-width="0.400"><path d="M6 14l32 0-2 9-4-3-4 5-4-4-5 6-4-6-4 3z"/></g>',
    hot: drip(30, 22, 1.8),
    foam: '<ellipse cx="10" cy="17" rx="3" ry="4" fill="#fffdf4" stroke="#d9c9a4" stroke-width="0.500"/>',
  }
  return `<svg viewBox="0 0 44 56" aria-hidden="true"><ellipse cx="25" cy="51" rx="17" ry="3.500" fill="rgb(30 20 8 / 0.35)"/><path d="M4 12h36l-6 36c-3 3.600-21 3.600-24 0z" fill="${burnt ? '#c9a77c' : '#f3e8d2'}"/><path d="M4 12h12l-1 38c-2-.4-4-1-5-2z" fill="#fff" opacity="0.4"/><path d="M6.300 26c8 4.600 23.500 4.600 31.400 0l-1.500 9.500c-7 3.800-21.500 3.800-28.400 0z" fill="#8c1c2b"/>${look === 'glow' && !full ? out.glow : ''}<ellipse cx="22" cy="12" rx="18" ry="7.400" fill="#fffaf0"/><ellipse cx="22" cy="12.500" rx="16" ry="6" fill="${burnt ? '#5a3a1e' : '#c4b59c'}"/>${full ? `<ellipse cx="22" cy="12.300" rx="15.400" ry="5.500" fill="${c}"/><path d="M10 10.500c4-3 10-4 15-3.600" stroke="#fff" stroke-width="1.200" fill="none" opacity="0.55"/>` : inside[look]}${look === 'glow' || full ? '' : (out[look] ?? '')}</svg>`
}

function mount(ctx: PageCtx) {
  const { main, L, reduced } = ctx
  const s = T[L]
  const $ = <E extends HTMLElement>(q: string) => main.querySelector<E>(q)!
  const inp = $<HTMLInputElement>('.v-f input')
  const led = $('.v-led span')
  const say = $('.v-s')
  const art = cupArt($<HTMLCanvasElement>('.v-cup canvas'), reduced)
  let busy = false
  // ---- the counter: the last few cups, each where it was put down
  const desk: Used[] = []
  const room = matchMedia('(max-width: 860px)').matches ? 4 : 6
  let slot = 0
  let cups: Used[] = []
  const put = (u: Used, fresh: boolean) => {
    const i = slot++ % room
    desk[i] = u
    let li = $(`.v-u li[data-i="${i}"]`) as HTMLElement | null
    if (!li) {
      li = document.createElement('li')
      li.dataset.i = String(i)
      $('.v-u').append(li)
    }
    const name = `${s.of} ${u[0]}: ${u[3] ? s.left : LEFT[u[2]][L]}.`
    li.innerHTML = `<button type="button">${usedSvg(u[1], u[2], !!u[3])}</button>`
    li.firstElementChild!.setAttribute('aria-label', name)
    li.classList.toggle('is-new', false)
    if (fresh && !reduced) {
      void li.offsetWidth
      li.classList.add('is-new')
    }
    $('.v-u').hidden = false
  }
  try {
    // cups from before the counter existed did not say how they behave: ask the list
    cups = (JSON.parse(getNote('294.cups', '[]')) as [string, string, Used[2]?, 1?][]).slice(0, 9).map(([q, c, look, full]) => {
      const d = serve(q, L)
      // the colour goes straight into the drawing: only a colour gets in
      if (!/^#[0-9a-f]{3,8}$/i.test(c)) c = '#6b4226'
      return [q, c, look ?? (d.ok ? (isEmpty(d) ? 'none' : d.look) : 'still'), ...(full ? [1] : [])] as Used
    })
  } catch {
    cups = []
  }
  cups.slice(0, room).reverse().forEach((u) => put(u, false))
  $('.v-u').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (b) say.textContent = b.getAttribute('aria-label')
  })
  // the visitor's folder counts the kinds; this page never does
  let kinds = getNote<Kind[]>('294.kinds', [])
  if (!kinds.length && cups.length) setNote('294.kinds', (kinds = [...new Set(cups.map(([q]) => serve(q, L)).flatMap((d) => (d.ok ? [d.k] : [])))]))
  const keep = (k: Kind) => {
    if (!kinds.includes(k)) setNote('294.kinds', (kinds = [...kinds, k]))
    record('scp-294', kinds.length)
  }
  let idle = 0
  let run: gsap.core.Timeline | null = null // the cup on its way: whoever leaves does not take the noise along
  let gentle = false // it has just refused something serious: no ideas on the display until the next order
  let offer = '' // what the display is suggesting, so that “Pour” alone accepts it
  const led_ = (t: string, run = false) => {
    clearTimeout(idle)
    offer = ''
    led.classList.remove('is-run')
    led.textContent = t
    if (run && !reduced) {
      void led.offsetWidth
      led.classList.add('is-run')
    }
  }
  const rest = (ms: number) => (idle = ctx.later(ms, () => off || busy || inp.value || led_(s.ready)))
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]
  const key = (ch = '') => {
    if (fx.now !== 'music') return hasSfx('botao') ? sfx('botao', { vol: 0.35 }) : note({ f: 1180, type: 'square', dur: 0.05, vol: 0.035 })
    // a cup of music: every row of keys is five notes that cannot clash
    const y = Math.max(0, ROWS.findIndex((o) => o.includes(ch.toUpperCase())))
    const at = Math.max(0, ROWS[y].indexOf(ch.toUpperCase()))
    note({ f: 220 * 2 ** ((3 - y) / 2 - ((3 - y) % 2) / 2) * 2 ** (SCALE[at] / 12), type: 'triangle', dur: 0.7, vol: 0.09 })
    note({ f: 440 * 2 ** (SCALE[at] / 12), type: 'sine', dur: 0.9, vol: 0.025 })
  }
  const typed = () => led_(inp.value ? inp.value.toUpperCase() : s.ready)
  // ---- it runs dry after fifty cups, stops on its own and needs an hour and a half
  let off = false
  const back = () => Number(getNote('294.n', '0|0').split('|')[1]) + 90 * 60000
  /** 'on', 'dry', or 'full' the first time anybody looks after the restocking. */
  const stock = () => {
    if (Number(getNote('294.n', '0|0').split('|')[0]) < 50) return 'on'
    if (Date.now() < back()) return 'dry'
    setNote('294.n', '0|0')
    return 'full'
  }
  const clink = () => {
    if (!off) return
    ;[0, 0.17, 0.42].forEach((at, i) => note({ f: [2350, 2900, 2050][i], dur: 0.13, vol: 0.018, type: 'triangle', at }))
    cap(x('bottles knocking inside the machine', 'garrafas batendo dentro da máquina'))
    ctx.later(14000, clink)
  }
  const stop = () => {
    off = true
    inp.value = ''
    inp.readOnly = true
    $('.v').classList.add('is-dry')
    led_(s.stock(new Date(back()).toLocaleTimeString(L, { hour: '2-digit', minute: '2-digit' })))
    say.textContent = s.dry
    note({ f: 104, to: 28, dur: 2.2, vol: 0.07, type: 'sawtooth' })
    hush({ f: 320, to: 90, dur: 0.22, vol: 0.4, q: 1.4, at: 2 })
    ctx.later(4200, clink)
  }
  const wake = () => {
    off = false
    inp.readOnly = false
    $('.v').classList.remove('is-dry')
    led_(s.ready)
    say.textContent = s.full
    note({ f: 40, to: 104, dur: 1.8, vol: 0.06, type: 'sawtooth', attack: 0.4 })
  }
  const dry = () => {
    const st = stock()
    if (st === 'dry') {
      if (!off) stop()
      else hush({ f: 260, to: 120, dur: 0.09, vol: 0.3, q: 1.2 }) // a dead key
      return true
    }
    if (st === 'full') wake()
    return false
  }
  const watch = window.setInterval(() => off && stock() === 'full' && wake(), 5000)
  ctx.onEnd(() => clearInterval(watch))
  const fx = effects(ctx.root, $<HTMLCanvasElement>('.v-fx'), reduced)
  let raf = 0
  let last = performance.now()
  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000)
    art.s.t += dt * (fx.now === 'wake' ? 3 : fx.now === 'slow' ? 0.25 : 1)
    art.s.rest += dt
    last = now
    art.draw()
    raf = requestAnimationFrame(loop)
  }
  if (reduced) art.draw()
  else raf = requestAnimationFrame(loop)
  ctx.onEnd(() => {
    cancelAnimationFrame(raf)
    run?.kill()
    gsap.killTweensOf(art.s)
    fx.clear()
  })
  let on: Used | null = null // the cup under the spout
  // ---- drinking it
  let full: Drink | null = null // served, and nobody touched it yet
  const sipB = $<HTMLButtonElement>('.v-d')
  const offerSip = (d: Drink | null) => {
    full = d
    sipB.hidden = !d
    $('.v-cup canvas').classList.toggle('is-full', !!d)
  }
  /** The display asks for something, and “Pour” alone accepts. */
  const suggest = (w: string) => {
    if (gentle) return
    led_(s.want(w.toUpperCase()))
    offer = w
  }
  /** An empty cup is an empty cup, unless what is in it only looks like nothing. */
  const effect = (d: Drink) => {
    if (d.fx) return d.fx
    const f = sip(d.q, d.k, d.look)
    return isEmpty(d) && f !== 'paper' && f !== 'float' ? 'hush' : f
  }
  const feel = (d: Drink) => {
    const f = effect(d)
    const o = SIP[f]
    say.textContent = d.after ? d.after : f === 'life' ? story(L, cups.map((c) => c[0])) : f === 'guard' ? (TOOK[d.k] ?? o.say)[L] : o.say[L]
    if (o.led) {
      led_(o.led[L])
      rest(5000)
    } else led_(s.ready)
    fx.play(f, d.c, () => {
      if (off || busy) return
      if (f === 'forget') $('.v-u').classList.remove('is-gone')
      if (!inp.value && !full) led_(s.ready)
    })
    if (f === 'forget') $('.v-u').classList.add('is-gone')
    if (f === 'salt') ctx.later(1800, () => busy || inp.value || suggest(s.water))
    if (f === 'sleep') note({ f: 180, to: 90, dur: 2.4, vol: 0.05, type: 'sine', attack: 0.6 })
    if (f === 'fizz') ctx.later(1300, () => note({ f: 92, to: 58, dur: 0.42, vol: 0.09, type: 'sawtooth' }))
    if (f === 'burst') hush({ f: 5200, to: 900, q: 0.5, dur: 3, vol: 0.5, attack: 0.02 })
    if (f === 'glow') [523, 659, 784].forEach((q, i) => note({ f: q, dur: 0.9, vol: 0.03, type: 'sine', at: i * 0.16 }))
    if (f === 'cold') hush({ f: 7200, to: 5200, q: 6, dur: 1.6, vol: 0.1 })
    if (f === 'music') [0, 0.3, 0.6, 0.75, 1.05].forEach((at, i) => note({ f: [220, 277, 330, 440, 554][i], dur: 0.5, vol: 0.06, type: 'triangle', at }))
  }
  const gulp = (at: number) => {
    hush({ f: 420, to: 210, q: 5, dur: 0.12, vol: 0.3, at })
    note({ f: 170, to: 105, dur: 0.1, vol: 0.06, type: 'sine', at: at + 0.04 })
  }
  const drink = () => {
    const d = full
    if (!d || busy) return
    const f = effect(d)
    const a = art.s
    const kept = document.activeElement === sipB
    offerSip(null)
    if (kept && !matchMedia('(pointer: coarse)').matches) inp.focus({ preventScroll: true })
    if (f === 'paper') return void (say.textContent = SIP.paper.say[L])
    busy = true
    const over = () => {
      busy = false
      feel(d)
    }
    if (f === 'guard') {
      // it goes away with them, and never reaches the counter
      on = null
      const gone = () => {
        Object.assign(a, { d: null, fill: 0, x: 0, hand: 0 })
        over()
      }
      if (reduced) {
        gone()
        art.draw()
        return
      }
      run = gsap.timeline({ onComplete: gone })
        .to(a, { hand: 1, duration: 0.55, ease: 'power3.out' })
        .call(() => hush({ f: 500, to: 260, q: 2, dur: 0.12, vol: 0.3 }))
        .to(a, { x: 900, duration: 0.8, ease: 'power2.in' }, '+=0.25')
      return
    }
    if (on) on = [on[0], on[1], on[2]]
    if (f === 'burst') {
      on = null
      if (reduced) {
        Object.assign(a, { d: null, fill: 0 })
        art.draw()
        return over()
      }
      run = gsap.timeline({ onComplete: over }).to(a, { x: 14, duration: 0.05, yoyo: true, repeat: 5 }).set(a, { d: null, fill: 0, x: 0 })
      return
    }
    if (reduced) {
      a.fill = isEmpty(d) ? 0 : 0.1
      art.draw()
      gulp(0)
      return over()
    }
    if (hasSfx('copo')) sfx('copo', { vol: 0.4 })
    ;[0.45, 0.95, 1.45].forEach(gulp)
    run = gsap.timeline({ onComplete: over })
      .to(a, { lift: 1, duration: 0.45, ease: 'power2.out' })
      .to(a, { fill: isEmpty(d) ? 0 : 0.1, duration: 1.3, ease: 'none' })
      .to(a, { lift: 0, duration: 0.4, ease: 'power2.inOut' })
  }
  sipB.addEventListener('click', drink)
  $('.v-cup canvas').addEventListener('click', drink)
  // ---- the wall: whoever was going to drink that
  type Due = [id: string, cups: number, at: number]
  const total = () => getNote('294.total', 0)
  const wall = $<HTMLButtonElement>('.v-n')
  const pin = (fresh: boolean) => {
    const due = getNote<Due[]>('294.later', []).find(([id, n, at]) => noteOf(id) && (total() >= n || Date.now() >= at))
    if (!due) return void (wall.hidden = true)
    if (!wall.hidden && wall.dataset.id === due[0]) return
    wall.dataset.id = due[0]
    wall.lastElementChild!.textContent = noteOf(due[0])!.t[L]
    wall.hidden = false
    if (!fresh) return
    if (!reduced) {
      wall.classList.remove('is-new')
      void wall.offsetWidth
      wall.classList.add('is-new')
    }
    if (hasSfx('papel')) sfx('papel', { vol: 0.5 })
    else hush({ f: 3800, to: 2400, q: 0.8, dur: 0.22, vol: 0.16 })
  }
  const owe = (q: string) => {
    const n = later(q)
    const list = getNote<Due[]>('294.later', [])
    if (!n || list.some(([id]) => id === n.id) || getNote<string[]>('294.told', []).includes(n.id)) return
    setNote('294.later', [...list, [n.id, total() + n.cups, Date.now() + n.min * 60000] satisfies Due])
  }
  // read once, folded, gone
  wall.addEventListener('click', () => {
    const id = wall.dataset.id!
    say.textContent = noteOf(id)!.t[L]
    setNote('294.told', [...new Set([...getNote<string[]>('294.told', []), id])])
    setNote('294.later', getNote<Due[]>('294.later', []).filter(([o]) => o !== id))
    wall.hidden = true
    wall.dataset.id = ''
    if (id === 'blood') fx.play('float', '#7b0f10')
    if (!matchMedia('(pointer: coarse)').matches) inp.focus({ preventScroll: true })
    ctx.later(9000, () => pin(true))
  })
  pin(false)
  /** In 2005 it got out at the very second of the order. It happens on the other side of the wall. */
  const breach = () => {
    ctx.root.classList.add('is-breach')
    ;[0, 0.9, 1.8, 2.7].forEach((at) => note({ f: 392, to: 311, dur: 0.8, vol: 0.05, type: 'triangle', at }))
    cap(x('an alarm, far down the corridor', 'um alarme, lá no fim do corredor'))
    ctx.later(6500, () => ctx.root.classList.remove('is-breach'))
  }
  const taken = () => getNote<Record<string, number>>('294.once', {})
  const pour = (d: Drink) => {
    const a = art.s
    // the coin, the hum, the cup, and then the pour
    if (hasSfx('moeda')) sfx('moeda', { vol: 0.5 })
    note({ f: 2300, dur: 0.12, vol: 0.05, type: 'triangle' })
    note({ f: 3100, dur: 0.2, vol: 0.04, type: 'triangle', at: 0.08 })
    note({ f: 98, to: 104, dur: 1.6, vol: 0.06, type: 'sawtooth', at: 0.2, attack: 0.2 })
    const done = () => {
      busy = false
      led_(d.led ?? s.served, (d.led?.length ?? 0) > 24)
      rest(7000)
      keep(d.k)
      help.ok()
      say.textContent = d.say
      a.rest = 0
      on = [d.q, d.c, empty ? 'none' : d.look, ...(empty ? [] : [1])] as Used
      offerSip(d)
      // the empty cup with a note in it has a question
      if (/\?”/.test(d.say) && d.k === 'impossible') ctx.later(1500, () => busy || inp.value || suggest(s.tea))
      cups = [on, ...cups].slice(0, 9)
      setNote('294.cups', JSON.stringify(cups))
      setNote('294.total', total() + 1)
      owe(d.q)
      if (d.once) setNote('294.once', { ...taken(), [d.once.id]: Date.now() })
      ctx.later(2600, () => pin(true))
      if (/\b075\b/.test(d.q)) breach()
      const n = Number(getNote('294.n', '0|0').split('|')[0]) + 1
      setNote('294.n', `${n}|${Date.now()}`)
      if (n >= 50) ctx.later(reduced ? 1500 : 5200, () => off || busy || dry())
      note({ f: 880, dur: 0.14, vol: 0.05, type: 'square' })
    }
    const empty = isEmpty(d)
    // seen from this side, a third of a cup would hide behind the rim: it is drawn a little higher
    const level = d.fill === undefined ? 1 : d.fill && 0.6 + 0.4 * d.fill
    offerSip(null)
    fx.clear()
    // “surprise me”, left alone: it only waits for somebody to move the cup, and the machine is about to
    const boils = !!on?.[3] && sip(on[0], 'danger', 'still') === 'burst'
    if (boils) {
      on = null
      Object.assign(a, { d: null, fill: 0 })
      if (reduced) art.draw()
      say.textContent = SIP.boil.say[L]
      hush({ f: 5200, to: 900, q: 0.5, dur: 3, vol: 0.5, attack: 0.02 })
      cap(x('a cup turns to steam all at once', 'um copo vira vapor de uma vez'))
      fx.play('boil', d.c)
    }
    if (d.shake) {
      // the file: it hummed and shook hard before it gave in
      note({ f: 62, to: 88, dur: 2.2, vol: 0.09, type: 'sawtooth', attack: 0.3 })
      cap(x('the machine shakes and hums', 'a máquina treme e zumbe'))
      if (!reduced) $('.v-f').classList.add('is-shake')
      ctx.later(2200, () => $('.v-f').classList.remove('is-shake'))
    }
    const wait = (boils ? 3 : 0) + (d.shake ? 2.2 : 0)
    const aside = () => {
      if (on) put(on, true)
      on = null
    }
    if (reduced) {
      aside()
      if (boils) return void ctx.later(3000, () => (Object.assign(a, { d, fill: level, pour: 0, x: 0, y: 0, lift: 0, hand: 0 }), art.draw(), done()))
      Object.assign(a, { d, fill: level, pour: 0, x: 0, y: 0, lift: 0, hand: 0 })
      art.draw()
      return done()
    }
    run = gsap.timeline({ onComplete: done, delay: wait })
      .to(a, { x: -620, duration: 0.42, ease: 'power2.in' }, 0.2)
      .call(aside)
      .call(() => void Object.assign(a, { d, fill: 0, x: 0, y: -760, lift: 0, hand: 0 }))
      .call(() => hush({ f: 900, to: 260, dur: 0.12, vol: 0.4, q: 1.5, at: 0.36 }))
      .to(a, { y: 0, duration: 0.5, ease: 'bounce.out' })
      .call(() => {
        if (empty) return
        const thick = d.look === 'thick'
        if (hasSfx('despeja')) return sfx('despeja', { vol: 0.6, rate: thick ? 0.75 : 1 })
        hush({ f: thick ? 360 : 700, to: thick ? 620 : 1900, q: 2.4, dur: 2.5, vol: 0.32, attack: 0.1 })
        if (d.look === 'fizz' || d.look === 'cold') hush({ f: 6800, q: 0.7, dur: 4, vol: 0.12, at: 1, attack: 0.6 })
        if (d.look === 'glow') hush({ f: 3000, to: 900, q: 0.5, dur: 3.6, vol: 0.3, attack: 0.3 })
      })
      .to(a, { pour: empty ? 0 : 1, duration: 0.14 })
      .to(a, { fill: level, duration: 0.5 + 1.8 * level, ease: 'sine.out' })
      .to(a, { pour: 0, duration: 0.3 }, '-=0.25')
  }
  const send = () => {
    if (busy || dry()) return
    if (!inp.value.trim()) {
      if (!offer) {
        led_(s.ready)
        miss()
        return
      }
      inp.value = offer
    }
    // "the usual", "another one": it keeps count
    if (/^(o de sempre|o mesmo( de sempre)?|a mesma coisa|mais um|outro|outra|de novo|repete|the usual|same again|the same|another( one)?|one more|again)$/.test(plain(inp.value))) {
      if (cups[0]) inp.value = cups[0][0]
      else {
        inp.value = ''
        led_(s.ready)
        return void (say.textContent = s.again)
      }
    }
    busy = true
    led_(s.hum)
    say.textContent = ''
    let d = serve(inp.value, L)
    inp.value = '' // the next order can be typed while this one pours
    gentle = !d.ok && !!d.care
    // it took all there was; fifteen days later, says the file, there is some again
    if (d.ok && d.once && Date.now() - (taken()[d.once.id] ?? 0) < 15 * 86_400_000) d = { ok: false, q: d.q, say: L === 'en' ? d.once.en : d.once.pt }
    if (d.ok) return pour({ ...d, say: (d.read ? s.read(d.q, d.read) : '') + d.say })
    if (d.care) {
      // somebody may be asking about themselves: no buzzer, no jokes on the display, and the words stay there
      busy = false
      led_(s.stay)
      // the number can be pressed, and it is on the screen without looking for it
      const link: Record<string, string> = { '188': 'tel:188', '988': 'tel:988', 'cvv.org.br': 'https://cvv.org.br', 'findahelpline.com': 'https://findahelpline.com' }
      say.innerHTML = d.say.replace(/\b(188|988|cvv\.org\.br|findahelpline\.com)\b/g, (k) => `<a class="v-care" href="${link[k]}"${link[k].startsWith('http') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${k}</a>`)
      say.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' })
      inp.value = ''
      return
    }
    const no = (d.read ? s.read(d.q, d.read) : '') + d.say
    note({ f: 98, to: 90, dur: 0.8, vol: 0.07, type: 'sawtooth', attack: 0.1 })
    ctx.later(reduced ? 200 : 900, () => {
      busy = false
      led_(s.oor)
      rest(6000)
      ctx.later(2600, () => inp.value || busy || miss())
      say.textContent = no
      ;[0, 0.2].forEach((at) => note({ f: 190, dur: 0.15, vol: 0.06, type: 'square', at }))
    })
  }
  // ---- nobody types, or it said no twice: the display has ideas
  let said = 0
  let alone = 0 // ideas nobody asked for: a few, then it lets you be
  let asked = false
  const miss = () => {
    if (gentle) return
    asked = true
    help.miss()
    asked = false
  }
  const help = stuck(
    () => {
      const words = IDEAS[L].slice(0, 4)
      const hints = KINDS.filter((k) => k.id !== 'mystery' && !kinds.includes(k.id))
      if (!asked) alone++
      const n = said++
      const h = hints.length ? hints[(n >> 1) % hints.length].hint[L] : ''
      const w = words[(n >> 1) % words.length]
      led_(n % 2 && h ? s.how(h.toUpperCase()) : s.tryIt(w.toUpperCase()), true)
      if (!(n % 2 && h)) offer = w
      rest(11000)
    },
    { times: 40, when: () => alone < 4 && !gentle && !busy && !off && !inp.value },
  )
  ctx.onEnd(help.stop)
  inp.addEventListener('input', () => {
    key(inp.value.slice(-1))
    typed()
  })
  $('.v-f').addEventListener('submit', (e) => {
    e.preventDefault()
    send()
  })
  $('.v-k').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-k]')
    if (!b || busy || (off && dry())) return
    const k = b.dataset.k!
    if (k === '<') inp.value = inp.value.slice(0, -1)
    else if (inp.value.length < 60) inp.value += k.toLowerCase()
    key(k)
    typed()
  })
  $('.v-i').addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest('button')
    if (!b || busy || (off && dry())) return
    inp.value = b.textContent!
    typed()
    send()
  })
  led_(s.ready)
  void ctx.entered.then(() => ctx.later(300, dry))
}
const body = (L: Lang) => {
  const s = T[L]
  return `<section class="v" aria-labelledby="v-h"><div class="v-l"><h1 id="v-h">SCP-294</h1><p class="v-p">${s.lead}</p><div class="v-cup"><canvas role="img" aria-label="${s.cup}"></canvas><ul class="v-u" aria-label="${s.used}" hidden></ul><button type="button" class="v-n" hidden><span class="sr-only">${s.wall}: </span><span></span></button><button type="button" class="v-d" hidden>${s.drink}</button></div><p class="v-s" role="status">${s.start}</p></div>
    <form class="v-f"><div class="v-led" aria-live="polite"><span></span></div><label class="v-in"><span>${s.lab}</span><input maxlength="60" autocomplete="off" autocapitalize="off" spellcheck="false" /></label>
      <div class="v-k">${ROWS.map((r) => `<div>${[...r].map((k) => `<button type="button" data-k="${k}" tabindex="-1">${k}</button>`).join('')}</div>`).join('')}<div><button type="button" class="is-w" data-k=" " tabindex="-1" aria-label="${L === 'en' ? 'Space' : 'Espaço'}"></button><button type="button" class="is-d" data-k="<" tabindex="-1">${s.del}</button></div></div>
      <button class="v-go">${s.go}</button><div class="v-i"><p>${s.idea}</p>${IDEAS[L].map((i) => `<button type="button">${i}</button>`).join('')}</div></form></section><canvas class="v-fx" aria-hidden="true" hidden></canvas>`
}
export const view = () => {
  setHere(...HERE)
  return scpPage({
    id: '294',
    body,
    mount,
    scene: (c, out) => {
      // a fridge, a tube light, an empty room
      const o = c.createOscillator()
      const g = c.createGain()
      const p = c.createOscillator()
      const q = c.createGain()
      o.type = 'triangle'
      o.frequency.value = 58
      g.gain.value = 0.05
      p.type = 'sawtooth'
      p.frequency.value = 116.5
      q.gain.value = 0.006
      o.connect(g).connect(out)
      p.connect(q).connect(out)
      o.start()
      p.start()
      return { nodes: [o, p] }
    },
    file: {
      about: [
        x('It looks like an office coffee machine, with a keyboard where the buttons should be. Fifty cents, type the name of a liquid, and it fills a paper cup.', 'Parece uma máquina de café de escritório, com um teclado no lugar dos botões. Cinquenta centavos, o nome de um líquido, e ela enche um copo de papel.'),
        x('Any liquid, even things that are not liquid in daily life: iron, glass, nitrogen. It takes them from somewhere: the lab locked a mixture of its own 25 metres away, and a cup of it went missing.', 'Qualquer líquido, até o que não é líquido no dia a dia: ferro, vidro, nitrogênio. Ela tira de algum lugar: o laboratório trancou uma mistura só dele a 25 metros, e sumiu um copo.'),
        x('It has limits. A solid gives “out of range”, and so does what is not in this universe, like anti-water. The blood of extinct animals was refused too, but it did pour spinal fluid from a rodent gone for eight million years.', 'Ela tem limites. Sólido dá “fora de alcance”, e o que não é deste universo, como antiágua, também. Sangue de bicho extinto ela recusou. Mas serviu o líquor de um roedor sumido há oito milhões de anos.'),
        x('After about fifty cups it stops, and comes back restocked an hour and a half later. Nobody restocks it.', 'Depois de uns cinquenta copos ela para, e volta abastecida uma hora e meia depois. Ninguém abastece.'),
      ],
      contain: [
        x('It is in the second-floor break room. It was meant to save money on coffee.', 'Fica na copa do segundo andar. Era para economizar no café.'),
        x('Since the accident with Agent Joseph, two guards watch it and only level 2 staff or higher may use it.', 'Desde o acidente com o agente Joseph, dois guardas vigiam a máquina e só usa quem tem nível 2 ou mais.'),
      ],
    },
    ours: x('The list of drinks, what each one does to this room, the notes on the wall and the display’s suggestions were written by SCPVerse. The cups of Joe, gold, carbon, music, “surprise me”, “my life story”, the superconductor, SCP-075, the wolf, the horse and the koala in Latin, the extinct rodent, the leukemia of D-151839, the lab’s own mixture, the blood of Christ and the drink for SCP-085 come from tests in the original file. The breach at the moment of the SCP-075 order is in it too. What SCP-006, SCP-009, SCP-198, SCP-348, SCP-447 and SCP-3000 have in the cup follows their own files.', 'A lista de bebidas, o que cada uma faz com esta copa, os bilhetes na parede e as sugestões do visor são do SCPVerse. O copo de Joe, o ouro, o carbono, a música, o “surpreenda-me”, a “minha vida”, o supercondutor, o SCP-075, o lobo, o cavalo e o coala em latim, o roedor extinto, a leucemia do D-151839, a mistura do laboratório, o sangue de Cristo e a bebida da SCP-085 vêm de testes da ficha original. A quebra de contenção na hora do pedido do SCP-075 também está lá. O que vem no copo de SCP-006, SCP-009, SCP-198, SCP-348, SCP-447 e SCP-3000 segue a ficha de cada um.'),
  })
}
