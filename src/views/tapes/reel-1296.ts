// The tape of SCP-1296: a parking lot camera that keeps one frame a second, and a car that is not there and then is.
// From the article: the prices, the customer who moves after calling, and "yours is the grey one, in the back".
import { hush, note } from '../../audio/sound'
import { car, INK, llama, PALE, phone, scene, YEL, type Place } from '../pages/scp1296-art'
import { dark, ease, fill, mix, span, TX, type Reel, type Shot } from './kit'

const kept = new Map<string, HTMLImageElement>()
/** The page's own drawings, turned into pictures once. The first frame or two may come without one. */
const pic = (key: string, w: number, h: number, box: string, inner: () => string) => {
  let i = kept.get(key)
  if (!i) {
    i = new Image(w, h)
    i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${box}">${inner()}</svg>`)}`
    kept.set(key, i)
  }
  return i
}
const put = ({ g }: Shot, i: HTMLImageElement, x: number, y: number, w: number) => { if (i.complete && i.naturalWidth) g.drawImage(i, x, y, w, (w * i.height) / i.width) }
const BOX = '-10 -232 390 250'
const sedan = (d: number, n: number, L: string, grey: 0 | 1 | 2 = 0) => pic(`car${d}${n}${L}${grey}`, 1170, 750, BOX, () => car({ d, n, brand: L === 'en' ? 'DIAL-A-LLAMA' : 'DISQUE-LHAMA', ad: L === 'en' ? 'WHEREVER YOU GO' : 'AONDE VOCÊ FOR', grey })
  // a picture cannot use the fonts of the page: the one it gets is taller, and has to clear the door handle
  .replace('y="-41" font-size="25"', 'y="-42" font-size="20"'))
/** A place, big enough to fill the picture. */
const at = (s: Shot, p: Place) => {
  const [W, H] = [1200, 900]
  const k = Math.max(s.w / W, s.h / H)
  put(s, pic(p, W, H, `0 0 ${W} ${H}`, () => scene(p, W, H, 640, '80 cm')), (s.w - W * k) / 2, (s.h - H * k) / 2, W * k)
  return (y: number) => (s.h - H * k) / 2 + y * k
}
const drive = (s: Shot, y: number, d: number, n: number, x = 0.5) => { const w = Math.min(s.w * 0.86, s.h * 1.02); put(s, sedan(d, n, s.L), s.w * x - w / 2, y - (w * 232) / 390, w) }
const words = (s: Shot, t: string, x: number, y: number, size: number, c = INK, how: CanvasTextAlign = 'left') => {
  s.g.fillStyle = c
  s.g.textAlign = how
  s.g.textBaseline = 'alphabetic'
  s.g.font = `800 ${size}px 'Sofia Sans Extra Condensed', Archivo, sans-serif`
  s.g.fillText(t, x, y)
}
/** The clock of the camera: one frame a second, so the picture only changes when it does. */
const clock = (s: Shot, sec: number) => {
  const u = s.h * 0.052
  s.g.fillStyle = 'rgb(20 22 26 / 0.8)'
  s.g.fillRect(s.w * 0.04, s.h * 0.05, u * 4.6, u * 1.5)
  words(s, `08:14:${String(sec).padStart(2, '0')}`, s.w * 0.04 + u * 0.5, s.h * 0.05 + u * 1.1, u, '#f4f0dc')
}
const slip = (s: Shot, x: number, y: number, u: number, turn: number, what: string, sum: string) => {
  const { g } = s
  g.save()
  g.translate(x, y)
  g.rotate(turn)
  g.fillStyle = 'rgb(35 38 44 / 0.35)'
  g.fillRect(-u * 2.4, -u * 1.4, u * 5, u * 3)
  g.fillStyle = '#fbe3da'
  g.strokeStyle = INK
  g.lineWidth = u * 0.09
  g.fillRect(-u * 2.5, -u * 1.5, u * 5, u * 3)
  g.strokeRect(-u * 2.5, -u * 1.5, u * 5, u * 3)
  words(s, what, -u * 2.2, -u * 0.55, u * 0.86)
  words(s, sum, u * 2.2, u * 1.05, u * 1.5, '#a62c18', 'right')
  g.restore()
}
/** The head of the grey one in the last picture, 0 to 1. */
const last = (s: Pick<Shot, 'w' | 'h'>) => { const w = Math.min(s.w * 0.94, s.h * 1.2); return { w, x: (s.w - w) / 2, y: s.h * 0.86 - (w * 232) / 390 } }

export const reel1296: Reel = {
  id: '1296',
  cls: 'Anomalous Phenomenon',
  route: '#/scp/1296',
  ink: '#7fc4e8',
  say: [
    [TX('The parking lot of the Site. This camera keeps one picture a second.', 'O estacionamento do Sítio. Esta câmera guarda uma imagem por segundo.'), TX('No gate opened. The guards saw nothing come in.', 'Nenhum portão abriu. Os guardas não viram nada entrar.')],
    [TX('Somebody in there had ordered a llama by telephone.', 'Alguém ali dentro tinha encomendado uma lhama por telefone.'), TX('The car takes up to two hours. It never gets the place wrong.', 'O carro leva até duas horas. O lugar ele nunca erra.')],
    [TX('Three llamas cost 33 dollars. One cost 45.', 'Três lhamas custaram 33 dólares. Uma custou 45.'), TX('The researcher asked for the manager. The salesman said no.', 'O pesquisador pediu para falar com o gerente. O atendente disse que não.')],
    [TX('Customers may move after they call. It makes no difference.', 'O cliente pode mudar de lugar depois de ligar. Não faz diferença.'), TX('All the car needs is room to stop.', 'O carro só precisa de espaço para parar.')],
  ],
  ask: TX('Yours is the grey one, in the back. Find her.', 'A sua é a cinza, lá atrás. Encontre.'),
  way: 'find',
  spot: [0.81, 0.51],
  draw(s) {
    const { g, w, h, b, k, L } = s
    if (b === 0) {
      const y = at(s, 'booth')
      const sec = 41 + Math.floor(k * 6)
      if (k * 6 >= 3) drive(s, y(650), 1, 6)
      clock(s, sec)
      return dark(s, w * 0.5, h * 0.5, w * 0.86, 0.55)
    }
    if (b === 2) {
      fill(s, '#c98749')
      g.fillStyle = '#a96c35'
      for (let i = 0; i < 6; i++) g.fillRect(w * (0.1 + i * 0.17), 0, w * 0.004, h)
      const u = Math.min(w * 0.074, h * 0.1)
      put(s, pic(k > 0.86 ? 'tel1' : 'tel0', 460, 420, '0 -20 230 210', () => phone(k <= 0.86)), w * 0.6, h * 0.36, Math.min(w * 0.36, h * 0.5))
      if (k > 0.06) slip(s, w * 0.28, h * 0.3 - (1 - span(k, 0.06, 0.12)) * h * 0.5, u, -0.05, L === 'en' ? '3 LLAMAS' : '3 LHAMAS', L === 'en' ? '33.00' : '33,00')
      if (k > 0.26) slip(s, w * 0.31, h * 0.66 + (1 - span(k, 0.26, 0.32)) * h * 0.6, u, 0.04, L === 'en' ? '1 LLAMA' : '1 LHAMA', L === 'en' ? '45.00' : '45,00')
      return dark(s, w * 0.5, h * 0.5, w * 0.86, 0.5)
    }
    if (b === 3) {
      // three places, and each time the car is simply there
      const i = Math.min(2, Math.floor(k * 3))
      const q = k * 3 - i
      const y = at(s, (['booth', 'roof', 'base'] as const)[i])
      if (q > 0.45) drive(s, y(655), i + 1, 4 + i * 2)
      return dark(s, w * 0.5, h * 0.5, w * 0.86, 0.5)
    }
    // the car, close, in the dark: a torch, and one of them is grey
    fill(s, YEL)
    g.fillStyle = '#8d979c'
    g.fillRect(0, h * 0.72, w, h)
    g.fillStyle = PALE
    for (let i = 0; i < 5; i++) g.fillRect(w * (0.06 + i * 0.22), h * 0.92, w * 0.1, h * 0.012)
    const c = last(s)
    put(s, sedan(2, 8, L, ease(s.p) > 0.96 ? 2 : 1), c.x, c.y, c.w)
    const up = ease(s.p)
    if (up > 0.96) put(s, pic('her', 360, 420, '-90 -204 180 210', () => llama({ s: 0 })), w * 0.02, h * 0.98 - h * 0.62, h * 0.53)
    dark(s, mix(s.hx * w, w * 0.5, up), mix(s.hy * h, h * 0.5, up), mix(h * 0.3, w * 1.4, up), mix(0.95, 0.35, up))
  },
  hit: (b) => {
    const horn = (at: number) => { for (const f of [392, 494]) note({ f, type: 'triangle', dur: 0.16, vol: 0.05, at, attack: 0.03 }), note({ f, type: 'triangle', dur: 0.34, vol: 0.05, at: at + 0.26, attack: 0.03 }) }
    if (b === 0) hush({ f: 180, q: 0.7, dur: 2.6, vol: 0.05, attack: 1 }), horn(3.1)
    if (b === 2) hush({ f: 1800, q: 0.8, dur: 0.2, vol: 0.08, at: 0.6 }), hush({ f: 1700, q: 0.8, dur: 0.2, vol: 0.08, at: 2.5 }), note({ f: 190, to: 80, dur: 0.08, vol: 0.14, at: 7.8 })
    if (b === 3) horn(1.2)
    if (b === 4) note({ f: 300, to: 350, type: 'triangle', dur: 0.34, vol: 0.05, attack: 0.1 })
  },
  work: () => note({ f: 280 + Math.random() * 60, to: 330, type: 'triangle', dur: 0.12, vol: 0.012, attack: 0.04 }),
}
