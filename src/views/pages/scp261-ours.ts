// SCP-261: what it could also sell. Everything here is ours: five places that do not exist, each with its own writing,
// so that a visitor starts to recognise where a wrapper comes from.
import { gsap } from 'gsap'
import { C, dk, E, G, hand, K, lt, P, R, S, W, write, X } from './scp261-art'
import { PLACES, snd, x, type Good, type PlaceId } from './scp261-kit'

const plate = (w = 150, y = 352) => E(200, y + 6, w, 20, '#5b1236').replace('/>', ' opacity=".2"/>') + E(200, y, w, 19, '#fffdf6') + E(200, y - 2, w * 0.78, 12, '#e9e2d3')
const name = (p: PlaceId, seed: number, n: number, h: number, c: string, w = 2.6) => write(PLACES[p].script, seed, n, h, c, w)
const bird = (c: string) => `<g class="g-wing">${P('M-6 -2Q-14 -34 -44 -40Q-26 -22 18 2z', dk(c, 0.2))}</g>` + P('M-46 4Q-14 -22 26 -8Q38 -20 50 -10L60 -7L50 -2Q44 18 8 20Q-20 20 -46 4z', c) + `<g class="g-wing2">${P('M-10 0Q-6 -36 -30 -50Q14 -38 20 4z', lt(c, 0.18))}</g>` + C(43, -10, 2.8, '#3a1a08') + X(5, (i) => C(-18 + i * 10, 8 - (i % 2) * 8, 1.8, dk(c, 0.45)))
const moon = (k: number) => {
  // k bites: how much of the cheese is left, as the moon does it
  const r = 104
  return k === 0 ? C(0, 0, r, '#ffe08a') : k >= 4 ? '' : P(`M0 ${-r}A${r} ${r} 0 0 0 0 ${r}A${[0, 58, 0.1, 74][k]} ${r} 0 0 ${k === 3 ? 1 : 0} 0 ${-r}z`, '#ffe08a')
}
const cake = P('M-86 74V-10H86V74Q0 90 -86 74z', '#ffe6b0') + R(-86, 26, 172, 14, '#ff7f9f') + P('M-94 -4Q-98 -50 0 -54Q98 -50 94 -4Q94 14 78 14T58 4T34 14T10 4T-14 14T-38 4T-62 14T-80 10Q-94 8 -94 -4z', '#ff9fb8') + C(0, -62, 15, '#e2263c') + S('M2 -76q4 -16 18 -18', '#5a8a3c', 4) + C(-5, -67, 4, '#ffffff')
const sandwich = P('M-20 6L0 -20L20 6z', '#f4d08e') + S('M-19 8H19', '#5fae4b', 4) + S('M-19 12H19', '#e8574a', 4) + P('M-20 14H20L18 20H-18z', '#d9a65c')
const NOTES: [string, string][] = [
  ['Never lend a ladder on a Thirteenth hour.', 'Nunca empreste escada na hora treze.'],
  ['The uncle who arrives before the rain is not your uncle.', 'O tio que chega antes da chuva não é seu tio.'],
  ['Good day to apologise to the chair.', 'Bom dia para pedir desculpas à cadeira.'],
  ['You will find it where you have already looked twice.', 'Vai estar onde você já olhou duas vezes.'],
  ['Someone in your street has the other half of this biscuit.', 'Alguém na sua rua tem a outra metade deste biscoito.'],
  ['Keep the wrapper. They will ask for it.', 'Guarde a embalagem. Vão pedir.'],
]
let told = Math.floor(Math.random() * NOTES.length)

export const OURS: Good[] = [
  {
    id: 'tide', src: 'ours', place: 'tide', tier: 1, name: x('Tide Crackers', 'Bolacha de Maré'),
    pack: { form: 'box', c: ['#137f8c', '#fdf3d3', '#ff8f6b'], art: C(0, -12, 46, '#ff8f6b') + P('M-66 6q16 -16 33 0t33 0t33 0t33 0V44H-66z', '#fdf3d3') + P('M-66 24q16 -16 33 0t33 0t33 0t33 0V46H-66z', '#7fd0cf'), word: name('tide', 3, 6, 25, '#fdf3d3') },
    is: x('A plate of dry crackers. If you put your ear to it, it is far away and loud.', 'Um prato de bolachas secas. Encostando o ouvido, é longe e é alto.'),
    verb: [x('Wait for the tide', 'Esperar a maré')],
    wow: [x('It comes in, lifts the crackers like little boats, and goes out again. That is how they salt them.', 'Ela sobe, levanta as bolachas como barquinhos e vai embora. É assim que elas ganham sal.')],
    inside: () => plate(168) + '<clipPath id="vk-tide"><path d="M36 60H364V350Q200 376 36 350z"/></clipPath>' + X(5, (i) => K(`g-k g-k${i}`, R(-31, -31, 62, 62, '#c98f45', 9) + R(-31, -34, 62, 62, '#f2cd86', 9) + X(9, (d) => C(-17 + (d % 3) * 17, -20 + Math.floor(d / 3) * 17, 2.6, '#a86f2e')), `translate(${76 + i * 62} ${322 - (i % 2) * 10}) rotate(${[-8, 5, -3, 9, -6][i]})`)) + `<g clip-path="url(#vk-tide)">${K('g-sea', P('M-260 0q22 -22 43 0t43 0t43 0t43 0t43 0t43 0t43 0t43 0t43 0t43 0V220H-260z', '#2ea3ad').replace('/>', ' opacity=".78"/>') + S('M-260 0q22 -22 43 0t43 0t43 0t43 0t43 0t43 0t43 0t43 0t43 0t43 0', '#e6fbf6', 7), 'translate(200 380)')}</g>`,
    act: (e) => {
      const t = e.tl()
      t.to(e.$('.g-sea'), { y: -170, x: 50, duration: 2.6, ease: 'sine.inOut' }).to(e.$('.g-sea'), { y: 20, x: -40, duration: 2.8, ease: 'sine.inOut' }, 3.4)
      e.all('.g-k').forEach((k, i) => t.to(k, { y: -118 - i * 7, rotation: i % 2 ? 9 : -9, duration: 2.2, ease: 'sine.inOut' }, 0.5).to(k, { rotation: i % 2 ? -7 : 7, duration: 0.8, ease: 'sine.inOut' }).to(k, { y: 0, rotation: 0, duration: 2.5, ease: 'sine.inOut' }, 3.6))
      snd.hush({ f: 420, to: 1500, q: 0.4, dur: 2.6, vol: 0.2, attack: 1.4 }); snd.hush({ f: 1600, to: 360, q: 0.4, dur: 3, vol: 0.18, at: 3.2, attack: 0.5 })
      ;[2.2, 2.9].forEach((a, i) => snd.note({ f: 1500 - i * 120, to: 1150, dur: 0.3, vol: 0.02, at: a, type: 'triangle' }))
    },
  },
  {
    id: 'echo', src: 'ours', place: 'inside', tier: 1, name: x('Tinned Echo', 'Eco em Conserva'),
    pack: { form: 'can', c: ['#f3cf45', '#2b2a6b', '#e94f64'], art: X(4, (i) => C(0, 0, 50 - i * 13, i % 2 ? '#f3cf45' : i ? '#2b2a6b' : '#e94f64')), word: name('inside', 12, 6, 25, '#2b2a6b') },
    is: x('Empty. Or almost: it is holding its breath.', 'Vazia. Ou quase: ela está prendendo a respiração.'),
    verb: [x('Say nothing and listen', 'Ficar quieto e escutar')],
    wow: [x('It is your coin going in. Three times, further away each time.', 'É a sua moeda entrando na máquina. Três vezes, cada vez mais longe.')],
    inside: () => plate(110) + P('M116 150H284V338Q200 364 116 338z', '#f3cf45') + P('M116 206H284V282H116z', '#e94f64') + E(200, 150, 84, 21, '#d9dfe8') + E(200, 151, 73, 16, '#1c1a3f') + X(3, (i) => K(`g-r g-r${i}`, E(0, 0, 60, 16, 'none').replace('/>', ' stroke="#2b2a6b" stroke-width="7"/>'), 'translate(200 148)')) + S('M150 244q12 -20 24 0t24 0t24 0t24 0', '#fff3c4', 7),
    hide: '.g-r',
    act: (e) => {
      const t = e.tl()
      e.all('.g-r').forEach((r, i) => t.fromTo(r, { scale: 0.7, opacity: 1, y: 0 }, { scale: 2.1, y: -100, opacity: 0, duration: 1.3 }, i * 0.8))
      for (let i = 0; i < 3; i++) e.room.last().forEach((f, k) => snd.note({ f, dur: 0.4, vol: 0.06 / (1 + i * 1.6), at: i * 0.8 + k * 0.09, attack: 0.002, pan: [-0.2, 0.5, -0.8][i] }))
    },
  },
  {
    id: 'unpop', src: 'ours', place: 'hour', tier: 1, name: x('Popcorn, Back Again', 'Pipoca de Volta'),
    pack: { form: 'bag', c: ['#e8483a', '#fff2cf', '#ffd45c'], art: X(6, (i) => R(-66 + i * 24, -50, 12, 92, '#fff2cf')) + G('translate(0 -4)', C(0, 0, 44, '#e8483a') + C(-14, 4, 17, '#fff8e6') + C(12, 6, 19, '#fff8e6') + C(0, -14, 18, '#fff8e6') + C(4, 0, 5, '#ffd45c')), word: name('hour', 5, 6, 27, '#fff2cf') },
    is: x('Popcorn, warm, already popped. The picture on the bag shows arrows going the other way.', 'Pipoca quentinha, já estourada. No desenho do saco, as setas vão ao contrário.'),
    verb: [x('Hold one near your ear', 'Pôr uma perto do ouvido')],
    wow: [x('They un-pop, one by one, until there is only corn. You feel a little less full than before.', 'Vão desestourando, uma por uma, até sobrar só milho. Você fica com um pouco mais de fome do que antes.')],
    inside: () => plate(166) + X(15, (i) => { const px = 86 + ((i * 61) % 232); const py = 330 - Math.floor(i / 5) * 40 + (i % 2) * 6; return G(`translate(${px} ${py})`, `<g class="g-n${i}" >${P('M0 -11Q10 -4 7 8Q0 14 -7 8Q-10 -4 0 -11z', '#e99a1e') + E(-1, 5, 4, 3, '#ffd98a')}</g><g class="g-w" >${C(-11, 3, 15, '#fff4d8') + C(11, 5, 14, '#fffaf0') + C(0, -10, 16, '#fffdf6') + C(3, 4, 6, '#f0b94a')}</g>`) }),
    act: (e) => {
      const t = e.tl()
      const all = e.all('.g-w')
      all.forEach((w, i) => {
        const at = 0.2 + i * 0.16 + (i % 4) * 0.05
        t.to(w, { scale: 1.3, duration: 0.09 }, at).to(w, { scale: 0, duration: 0.07, ease: 'power3.in' }, at + 0.1).to(e.$(`.g-n${i}`), { y: Math.floor(i / 5) * 40 - (i % 2) * 6, duration: 0.16, ease: 'power2.in' }, at + 0.17)
        snd.note({ f: 1500 + (i % 4) * 160, dur: 0.03, vol: 0.03, at: at + 0.33 })
        snd.hush({ f: 900, to: 2600, q: 1, dur: 0.07, vol: 0.13, at: at + 0.06, attack: 0.05 }); snd.note({ f: 420 + (i % 5) * 60, to: 190, dur: 0.06, vol: 0.06, at: at + 0.12 })
      })
    },
  },
  {
    id: 'jelly', src: 'ours', place: 'inside', tier: 1, name: x('Shy Jelly', 'Gelatina Tímida'),
    pack: { form: 'cup', c: ['#ffd9e8', '#8a2d6a', '#c86ad0'], art: P('M-42 32Q-46 -34 0 -38Q46 -34 42 32z', '#c86ad0') + C(-13, 0, 5, '#5a1650') + C(13, 0, 5, '#5a1650') + S('M-24 14l-8 4M24 14l8 4', '#ff9fc0', 6), word: name('inside', 31, 5, 24, '#8a2d6a') },
    is: x('Grape. It was fine until you looked.', 'De uva. Estava tudo bem até você olhar.'),
    verb: [x('Bring the spoon closer', 'Chegar com a colher'), x('Put the spoon down', 'Largar a colher')],
    wow: [x('It goes see-through. All that is left is the blush.', 'Ela fica transparente. Só sobra o rosto corado.'), x('There it is again. It has moved a little closer to you.', 'Olha ela de novo. E chegou um pouquinho mais perto de você.')],
    inside: () => plate(150) + K('g-j', `<g class="g-jelly">${P('M-88 78Q-104 -52 -44 -70Q0 -84 44 -70Q104 -52 88 78Q0 98 -88 78z', '#c86ad0') + P('M-88 78Q-93 40 -90 10Q0 38 90 10Q93 40 88 78Q0 98 -88 78z', '#a94bb5') + P('M-66 -20Q-62 -52 -34 -58Q-44 -40 -46 -10z', '#ffffff').replace('/>', ' opacity=".55"/>') + C(-26, 0, 8, '#4a1244') + C(26, 0, 8, '#4a1244') + C(-28, -3, 2.6, '#fff') + C(24, -3, 2.6, '#fff') + S('M-9 16q9 7 18 0', '#4a1244', 4)}</g><g class="g-blush">${E(-50, 18, 15, 8, '#ff6f9f') + E(50, 18, 15, 8, '#ff6f9f')}</g>`, 'translate(200 268)') + K('g-spoon', S('M0 0L96 -92', '#c3cad4', 12) + E(-10, 8, 25, 17, '#e6ebf0', -42) + E(-12, 5, 16, 9, '#b9c2cc', -42), 'translate(330 210)'),
    act: (e) => {
      if (!e.n) {
        e.tl().to(e.$('.g-spoon'), { x: -34, y: 8, duration: 0.6 }, 0).to(e.$('.g-j'), { x: -36, scaleX: 0.84, scaleY: 1.08, duration: 0.35, ease: 'back.out(3)' }, 0.35).to(e.$('.g-jelly'), { opacity: 0.09, duration: 0.7 }, 0.5).to(e.$('.g-j'), { keyframes: [{ rotation: 2 }, { rotation: -2 }, { rotation: 0 }], duration: 0.22, repeat: 5 }, 0.8)
        snd.note({ f: 880, to: 1320, dur: 0.12, vol: 0.05, at: 0.35 }); snd.hush({ f: 700, to: 2400, q: 1.4, dur: 0.6, vol: 0.06, at: 0.5 })
        return
      }
      e.tl().to(e.$('.g-spoon'), { x: 60, y: 130, rotation: 50, duration: 0.5 }, 0).to(e.$('.g-jelly'), { opacity: 1, duration: 1.1 }, 0.9).to(e.$('.g-j'), { x: 34, scale: 1.12, scaleX: 1.12, scaleY: 1.12, duration: 1, ease: 'elastic.out(1,.5)' }, 1.5)
      snd.sfx('metal', { at: 0.4, vol: 0.3 }); snd.tune([0, 0, 0, 0, 0, 0, 0, 523, 0, 659, 784], 0.14, 0.04, 'sine')
    },
  },
  {
    id: 'firefly', src: 'ours', place: 'cloud', tier: 1, name: x('Firefly Soda', 'Refri de Vaga-lume'),
    pack: { form: 'bottle', c: ['#1d2f63', '#ffe45c', '#121d42'], clear: '#3b5aa8', art: X(7, (i) => C(-52 + i * 17, -16 + ((i * 29) % 44), 5 + (i % 3) * 2.5, '#ffe45c')), word: name('cloud', 7, 6, 22, '#ffe45c') },
    is: x('The bubbles are lit. They bump against the glass.', 'As bolhas estão acesas. Elas batem no vidro.'),
    verb: [x('Let them out', 'Deixar sair')],
    wow: [x('The room goes dark so they can find each other. They stay up there for a while, and nobody turns the light on.', 'A sala escurece para elas se acharem. Ficam lá em cima um tempo, e ninguém acende a luz.')],
    inside: () => plate(110) + P('M126 150H274L260 344H140z', '#3b5aa8').replace('/>', ' opacity=".55"/>') + P('M131 196H269L260 340H140z', '#28408c') + S('M126 150H274', '#ffffff', 7) + X(14, (i) => `<g class="g-bub">${C(150 + ((i * 41) % 104), 322 - ((i * 27) % 118), 9, '#ffe45c').replace('/>', ' opacity=".35"/>') + C(150 + ((i * 41) % 104), 322 - ((i * 27) % 118), 4.500, '#fff7b8')}</g>`),
    act: (e) => {
      e.room.veil('#0c1230', 0.74, 9)
      e.all('.g-bub').forEach((b, i) => {
        e.room.air('bubble', C(20, 20, 18, '#ffe45c').replace('/>', ' opacity=".3"/>') + C(20, 20, 8, '#fff7b8'), [150 + ((i * 41) % 104), 322 - ((i * 27) % 118)])
        gsap.set(b, { opacity: 0 })
      })
      snd.fizz(1.6)
      ;[784, 988, 1175, 1568, 1318, 1760, 1175, 1976].forEach((f, i) => snd.note({ f, dur: 1.2, vol: 0.02, at: 0.4 + i * 0.7 + (i % 3) * 0.13, attack: 0.04 }))
    },
  },
  {
    id: 'moon', src: 'ours', place: 'yard', tier: 1, name: x('Waning Cheese', 'Queijo Minguante'),
    pack: { form: 'box', c: ['#2c3f86', '#ffe08a', '#ffffff'], art: C(-6, -4, 46, '#ffe08a') + C(18, -14, 40, '#2c3f86') + X(4, (i) => C([34, 52, 26, 46][i], [-36, -10, 16, 32][i], 3.5, '#ffffff')), word: name('yard', 4, 6, 25, '#ffe08a') },
    is: x('A round cheese, cold and rather bright.', 'Um queijo redondo, frio e um tanto luminoso.'),
    verb: [x('Take a bite', 'Dar uma mordida'), x('Another', 'Mais uma'), x('Another', 'Mais uma'), x('Finish it', 'Acabar com ele')],
    wow: [x('The bite does not look like teeth.', 'A marca da mordida não parece de dente.'), x('It is a quarter, exactly.', 'Agora está em quarto, certinho.'), x('A thin one. In their sky, somebody has just noticed.', 'Fininho. No céu deles, alguém acabou de reparar.'), x('New moon. Give it a moment: it comes back whole.', 'Lua nova. Espere um pouco: ele volta inteiro.')],
    inside: () => plate(150) + [0, 1, 2, 3].map((k) => G('translate(200 222)', `<g class="g-m g-m${k}">${moon(k) + (k < 3 ? C(-52, -26, 13, '#f0c560') + C(-66, 30, 9, '#f0c560') + (k < 2 ? C(-18, 50, 16, '#f0c560') + (k < 1 ? C(38, -34, 17, '#f0c560') + C(46, 34, 8, '#f0c560') : '') : '') : '')}</g>`)).join('') + G('translate(200 222)', C(0, 0, 104, 'none').replace('/>', ' stroke="#2c3f86" stroke-width="2.500" stroke-dasharray="4 9"/>')),
    hide: '.g-m1, .g-m2, .g-m3',
    act: (e) => {
      const t = e.tl().set(e.$(`.g-m${e.n}`), { opacity: 0 }, 0.05)
      if (e.n < 3) t.set(e.$(`.g-m${e.n + 1}`), { opacity: 1 }, 0.05).fromTo(e.$(`.g-m${e.n + 1}`), { scale: 1.06 }, { scale: 1, duration: 0.4 }, 0.05)
      else { e.room.veil('#101a40', 0.6, 3.4); [3, 2, 1, 0].forEach((k, i) => t.set(e.all('.g-m'), { opacity: 0 }, 1.6 + i * 0.5).set(e.$(`.g-m${k}`), { opacity: 1 }, 1.6 + i * 0.5)); snd.tune([0, 0, 0, 0, 0, 0, 0, 0, 392, 0, 494, 0, 587, 0, 784], 0.2, 0.045, 'sine') }
      snd.hush({ f: 1000, q: 0.8, dur: 0.07, vol: 0.17 }); snd.note({ f: [784, 659, 523, 392][e.n], dur: 0.8, vol: 0.05, at: 0.08 })
    },
  },
  {
    id: 'lolly', src: 'ours', place: 'cloud', tier: 1, name: x('Lollipop, Wall Flavour', 'Pirulito Sabor Parede'),
    pack: { form: 'wrap', c: ['#8f6be8', '#ffffff', '#5fd0b0'], art: C(0, -4, 34, '#ffffff') + S('M0 -4m-22 0a22 22 0 0 1 44 0a16 16 0 0 1 -32 0a10 10 0 0 1 20 0', '#5fd0b0', 8), word: name('cloud', 15, 7, 24, '#ffffff') },
    is: x('Striped in three colours that your room does not have.', 'Listrado em três cores que a sua sala não tem.'),
    verb: [x('Lick the green stripe', 'Lamber a listra verde'), x('Lick the yellow', 'Lamber a amarela'), x('Lick the blue', 'Lamber a azul')],
    wow: [x('The wall behind you changes too. It is the same paint.', 'A parede também muda. É a mesma tinta.'), x('Somebody will have to explain this to Maintenance.', 'Alguém vai ter que explicar isso à Manutenção.'), x('It stays like this. The label has a phone number, with too many digits.', 'E fica assim. O rótulo tem um telefone, com números demais.')],
    inside: () => plate(110) + S('M200 226V348', '#fffaf0', 13) + S('M205 226V348', '#e3dccb', 4) + K('g-pop', C(0, 0, 92, '#8f6be8') + '<clipPath id="vk-pop"><circle r="90"/></clipPath><g clip-path="url(#vk-pop)">' + [['#69cfa9', -52], ['#ffd75e', 0], ['#7db9f0', 52]].map(([c, y], i) => `<g class="g-st${i}">${S(`M-110 ${Number(y) + 18}Q-40 ${Number(y) - 30} 20 ${Number(y) + 6}T120 ${Number(y) - 14}`, c as string, 30)}</g>`).join('') + '</g>' + P('M-66 -30Q-54 -68 -16 -76Q-40 -56 -48 -20z', '#ffffff').replace('/>', ' opacity=".6"/>'), 'translate(200 172)'),
    act: (e) => {
      e.room.wall(['#7fd9b6', '#ffd977', '#8fc4f5'][e.n])
      e.tl().to(e.$('.g-pop'), { rotation: (e.n + 1) * 24, duration: 0.6, ease: 'back.out(2)' }).to(e.$(`.g-st${e.n}`), { opacity: 0.25, duration: 0.8 }, 0.1)
      snd.hush({ f: 500, to: 1900, q: 1.6, dur: 0.35, vol: 0.12 }); snd.tune([[523, 784], [587, 880], [659, 988]][e.n], 0.16, 0.05)
    },
  },
  {
    id: 'hushmint', src: 'ours', place: 'tide', tier: 1, name: x('Quiet Mints', 'Bala de Silêncio'),
    pack: { form: 'tube', c: ['#e9f4f1', '#1f5b63', '#1f5b63'], art: C(0, -6, 40, '#1f5b63') + S('M-18 -6H18', '#e9f4f1', 9), word: name('tide', 22, 4, 24, '#1f5b63') },
    is: x('Three white mints. You did not hear them fall.', 'Três balas brancas. Você não ouviu elas caírem.'),
    verb: [x('Put one on your tongue', 'Pôr uma na boca')],
    wow: [x('Everything goes quiet. The lamp, the machine, your own steps. About ten seconds: the city uses these at bedtime.', 'Tudo fica quieto. A lâmpada, a máquina, os seus passos. Uns dez segundos: lá, a cidade usa isto na hora de dormir.')],
    inside: () => plate(130) + X(3, (i) => K(`g-t${i}`, E(0, 9, 36, 20, '#bcd3cf') + E(0, 0, 36, 20, '#ffffff') + E(0, 0, 24, 12, '#eef6f4') + S('M-11 0H11', '#9dbfba', 4), `translate(${136 + i * 64} ${318 + (i % 2) * 12})`)) + X(3, (i) => K(`g-q g-q${i}`, C(0, 0, 60, 'none').replace('/>', ' stroke="#1f5b63" stroke-width="3"/>'), 'translate(200 200)')),
    hide: '.g-q',
    act: (e) => {
      const t = e.tl().to(e.$('.g-t1'), { y: -120, scale: 1.3, duration: 0.6 }).to(e.$('.g-t1'), { opacity: 0, duration: 0.3 })
      e.all('.g-q').forEach((q, i) => t.fromTo(q, { scale: 3, opacity: 0 }, { scale: 0.05, opacity: 0.8, duration: 1.4, ease: 'power2.in' }, 0.5 + i * 0.22).set(q, { opacity: 0 }))
      snd.hush({ f: 1800, to: 200, q: 0.8, dur: 1, vol: 0.12, attack: 0.02, at: 0.5 })
      e.room.mute(10)
    },
  },
  {
    id: 'fortune', src: 'ours', place: 'hour', tier: 1, name: x('Advice Biscuit', 'Biscoito de Conselho'),
    pack: { form: 'wrap', c: ['#f4a63a', '#7a1f1f', '#fff3d6'], art: P('M-44 6Q-40 -34 0 -30Q40 -34 44 6Q24 -4 12 12Q0 26 -12 12Q-24 -4 -44 6z', '#fff3d6') + S('M4 -8h34', '#7a1f1f', 5), word: name('hour', 40, 7, 25, '#7a1f1f') },
    is: x('A folded biscuit. A corner of paper is showing.', 'Um biscoito dobrado. Tem uma ponta de papel para fora.'),
    verb: [x('Break it', 'Quebrar')],
    wow: [x('Good advice, surely, for somebody who lives there.', 'Um bom conselho, com certeza, para quem mora lá.')],
    inside: (L) => { told = (told + 1) % NOTES.length; const t = NOTES[told][L === 'en' ? 0 : 1].split(' '); const cut = Math.ceil(t.length / 2); return plate(150) + K('g-note', R(-150, -42, 300, 84, '#fffdf4', 2) + R(-150, 34, 300, 8, '#ece3c9') + W(0, -6, t.slice(0, cut).join(' '), 29, '#7a1f1f') + W(0, 24, t.slice(cut).join(' '), 29, '#7a1f1f'), 'translate(200 150) rotate(-3)') + K('g-h0', P('M0 -50Q-84 -62 -96 26Q-52 0 -26 30Q-12 46 0 40z', '#e0a24a') + P('M-8 -40Q-66 -46 -82 2Q-46 -26 -8 -14z', '#f3c57c'), 'translate(200 290)') + K('g-h1', P('M0 -50Q84 -62 96 26Q52 0 26 30Q12 46 0 40z', '#d08f38') + P('M8 -40Q66 -46 82 2Q46 -26 8 -14z', '#eab765'), 'translate(200 290)') },
    hide: '.g-note',
    act: (e) => {
      e.tl().to(e.$('.g-h0'), { x: -56, y: 26, rotation: -24, duration: 0.4, ease: 'back.out(2)' }, 0).to(e.$('.g-h1'), { x: 56, y: 26, rotation: 24, duration: 0.4, ease: 'back.out(2)' }, 0).fromTo(e.$('.g-note'), { y: 130, scaleX: 0.1, opacity: 1 }, { y: 0, scaleX: 1, duration: 0.7, ease: 'back.out(1.4)' }, 0.2)
      snd.crunch(); snd.sfx('papel', { at: 0.3, vol: 0.4 })
    },
  },
  {
    id: 'saturn', src: 'ours', place: 'yard', tier: 1, name: x('Orbit Rings', 'Rosquinhas de Órbita'),
    pack: { form: 'bag', c: ['#ef6f3c', '#fff0cf', '#25305f'], art: C(0, 0, 32, '#fff0cf') + S('M-58 16Q-70 -2 -30 -10M34 -14Q74 -20 60 0Q40 26 -58 16', '#25305f', 9), word: name('yard', 17, 6, 27, '#fff0cf') },
    is: x('Crisp rings, and one round thing in the middle that is not for eating.', 'Rosquinhas crocantes e uma bola no meio, que não é de comer.'),
    verb: [x('Throw one more in', 'Jogar mais uma'), x('Take one out', 'Tirar uma')],
    wow: [x('It finds its place among the others and starts going round.', 'Ela acha o lugar dela entre as outras e começa a girar.'), x('The rest slow down to cover the gap. The round thing seems hurt.', 'As outras vão mais devagar para tapar o buraco. A bola parece magoada.')],
    inside: () => plate(130) + `<g class="g-orb g-back">${X(5, (i) => `<g class="g-ring" style="--i:${i}">${E(0, 0, 25, 11, 'none').replace('/>', ' stroke="#b8531f" stroke-width="12"/>') + E(0, -3, 25, 11, 'none').replace('/>', ' stroke="#f6a45c" stroke-width="9"/>')}</g>`)}</g>` + G('translate(200 196)', C(0, 0, 54, '#25305f') + P('M-54 0A54 54 0 0 1 20 -50Q-20 -30 -22 0T0 54A54 54 0 0 1 -54 0z', '#3f4d8f') + S('M-44 -8Q0 10 48 -14M-38 24Q0 38 42 20', '#ffcf7a', 5)) + `<g class="g-orb g-front">${X(5, (i) => `<g class="g-ring" style="--i:${i}">${E(0, 0, 25, 11, 'none').replace('/>', ' stroke="#b8531f" stroke-width="12"/>') + E(0, -3, 25, 11, 'none').replace('/>', ' stroke="#f6a45c" stroke-width="9"/>')}</g>`)}</g>` + K('g-new', E(0, 0, 25, 11, 'none').replace('/>', ' stroke="#ffd98a" stroke-width="12"/>'), 'translate(200 196)'),
    hide: '.g-new',
    act: (e) => {
      const svg = e.$('.g-front').ownerSVGElement!
      if (!e.n) { e.tl().fromTo(e.$('.g-new'), { x: 170, y: 150, opacity: 1 }, { x: 128, y: 6, duration: 0.5, ease: 'power2.in' }).to(e.$('.g-new'), { x: -128, y: 14, duration: 1.1, ease: 'sine.inOut' }).to(e.$('.g-new'), { opacity: 0, duration: 0.2 }); svg.style.setProperty('--spin', '2.6s'); snd.whoosh(0.5); snd.tune([392, 494, 587, 740], 0.18, 0.045, 'sine') } else { e.tl().to(e.all('.g-ring:last-child'), { opacity: 0, duration: 0.2 }); svg.style.setProperty('--spin', '9s'); snd.note({ f: 494, to: 330, dur: 0.9, vol: 0.06 }); snd.crunch(0.1) }
    },
  },

  // ---------------------------------------------------------------- bizarre
  {
    id: 'hour13', src: 'ours', place: 'hour', tier: 2, name: x('Thirteenth-Hour Gum', 'Chiclete da Hora Treze'),
    pack: { form: 'wrap', c: ['#7b2d8e', '#ffe36b', '#ff7fa8'], art: C(0, -2, 34, '#ffe36b') + S('M0 -2V-24M0 -2L16 8', '#7b2d8e', 6) + W(46, -14, '13', 28, '#ff7fa8'), word: name('hour', 63, 7, 27, '#ffe36b') },
    is: x('One stick of gum. It is ticking.', 'Um chiclete só. Está fazendo tique-taque.'),
    verb: [x('Chew', 'Mascar')],
    wow: [x('Look at the clock on the wall. You have just been given an hour. Nobody else in the building got one.', 'Olhe o relógio da parede. Você acaba de ganhar uma hora. Ninguém mais no prédio ganhou.')],
    inside: () => plate(130) + K('g-gum', R(-84, -26, 168, 56, '#d9567f', 9) + R(-84, -32, 168, 56, '#ff93b4', 9) + X(8, (i) => S(`M${-68 + i * 19} -32V24`, '#f27a9f', 3)) + W(0, 8, '13', 46, '#ffffff'), 'translate(200 300) rotate(-5)') + K('g-bub', C(0, 0, 70, '#ff93b4').replace('/>', ' opacity=".85"/>') + P('M-44 -22Q-34 -52 -4 -56Q-26 -36 -28 -8z', '#ffffff').replace('/>', ' opacity=".7"/>') + X(13, (i) => S(`M${(Math.sin((i / 13) * 6.283) * 50).toFixed(1)} ${(-Math.cos((i / 13) * 6.283) * 50).toFixed(1)}l${(Math.sin((i / 13) * 6.283) * 9).toFixed(1)} ${(-Math.cos((i / 13) * 6.283) * 9).toFixed(1)}`, '#7b2d8e', 5)) + S('M0 0V-40M0 0L22 14', '#7b2d8e', 6), 'translate(200 178)'),
    hide: '.g-bub',
    act: (e) => {
      e.tl().to(e.$('.g-gum'), { scaleX: 0.4, duration: 0.3 }).to(e.$('.g-gum'), { scaleX: 1, opacity: 0, duration: 0.3 }).fromTo(e.$('.g-bub'), { scale: 0.1, opacity: 1 }, { scale: 1.25, duration: 1.8, ease: 'sine.inOut' }, 0.5)
      e.room.hour()
      for (let i = 0; i < 13; i++) snd.note({ f: i === 12 ? 1320 : 880, dur: i === 12 ? 1.6 : 0.04, vol: i === 12 ? 0.07 : 0.05, at: 0.4 + i * 0.15 })
    },
  },
  {
    id: 'birds', src: 'ours', place: 'cloud', tier: 2, name: x('Migrating Biscuits', 'Bolacha de Arribação'),
    pack: { form: 'box', c: ['#f6c945', '#1c4f6b', '#3fa7c9'], art: X(3, (i) => G(`translate(${[-30, 26, 4][i]} ${[-22, -34, 20][i]}) scale(.7)`, S('M-34 -8Q-16 -26 0 0Q16 -26 34 -8', '#1c4f6b', 11))), word: name('cloud', 28, 6, 25, '#1c4f6b') },
    is: x('Bird-shaped biscuits, all of them facing the same way.', 'Bolachas em forma de passarinho, todas viradas para o mesmo lado.'),
    verb: [x('Open the window for them', 'Abrir caminho')],
    wow: [x('It is that time of year, over there. They leave in a line, and they leave the crumbs.', 'Lá é a época. Elas saem em fila e deixam os farelos.')],
    inside: () => plate(168) + X(5, (i) => K(`g-bd g-bd${i}`, bird(['#e2a04c', '#d98f3a', '#eab364'][i % 3]), `translate(${[104, 200, 296, 152, 250][i]} ${[318, 326, 318, 268, 268][i]}) scale(.92)`)) + X(12, (i) => C(80 + ((i * 71) % 246), 344 + (i % 3) * 5, 2.4, '#c98a3a')),
    act: (e) => {
      const t = e.tl()
      e.all('.g-bd').forEach((b, i) => { t.to(b, { y: -20, duration: 0.25 }, i * 0.22).to(b, { opacity: 0, duration: 0.05 }, 0.3 + i * 0.22); e.after(0.3 + i * 0.22, () => e.room.air('bird', G('translate(60 60)', bird(['#e2a04c', '#d98f3a', '#eab364'][i % 3])), [[104, 200, 296, 152, 250][i], [298, 306, 298, 248, 248][i]])) })
      for (let i = 0; i < 12; i++) snd.hush({ f: 700 + (i % 3) * 200, q: 1, dur: 0.08, vol: 0.1, at: 0.2 + i * 0.14 })
      ;[1568, 1760, 1397, 1760].forEach((f, i) => snd.note({ f, to: f * 1.2, dur: 0.09, vol: 0.035, at: 0.5 + i * 0.4 }))
    },
  },
  {
    id: 'snore', src: 'ours', place: 'inside', tier: 2, name: x('Rice Ball, Do Not Wake', 'Bolinho de Arroz, Não Acordar'),
    pack: { form: 'cup', c: ['#26545e', '#f7f1df', '#f7f1df'], art: P('M0 -46Q12 -46 46 22Q50 38 30 38H-30Q-50 38 -46 22Q-12 -46 0 -46z', '#f7f1df') + R(-17, 6, 34, 32, '#26545e', 3) + S('M-20 -6q6 5 12 0M8 -6q6 5 12 0', '#26545e', 4), word: name('inside', 44, 5, 24, '#f7f1df') },
    is: x('It is asleep. The blanket is seaweed.', 'Ele está dormindo. O cobertor é de alga.'),
    verb: [x('Touch it with one finger', 'Encostar um dedo'), x('Whisper good morning', 'Sussurrar bom dia')],
    wow: [x('It turns over and takes the whole blanket.', 'Ele vira para o outro lado e puxa o cobertor todo.'), x('One eye. It sees the hour, and decides against it.', 'Abre um olho. Vê a hora e desiste.')],
    inside: () => plate(150) + K('g-rice', `<g class="g-breathe">${P('M0 -104Q26 -104 100 46Q112 82 70 84H-70Q-112 82 -100 46Q-26 -104 0 -104z', '#fdfaf0') + X(16, (i) => E(-58 + ((i * 43) % 118), -44 + ((i * 31) % 112), 8, 4, '#eae2cd', i * 37)) + `<g class="g-shut">${S('M-34 -6q10 8 20 0M14 -6q10 8 20 0', '#4a3a33', 5)}</g><g class="g-eye" opacity="0">${C(-24, -6, 8, '#4a3a33') + C(-26, -8, 2.500, '#fff') + S('M14 -6q10 8 20 0', '#4a3a33', 5)}</g>` + E(0, 12, 6, 4, '#4a3a33') + E(-44, 10, 11, 6, '#ffb3a0') + E(44, 10, 11, 6, '#ffb3a0')}</g>` + `<g class="g-nori">${P('M-52 34Q0 24 52 34L58 86H-58z', '#1f4a3a') + P('M-52 34Q0 24 52 34L53 42Q0 32 -53 42z', '#35705a')}</g>`, 'translate(200 262)') + `<g class="g-z">${W(300, 150, 'z', 40, '#26545e') + W(326, 112, 'z', 54, '#26545e')}</g>`,
    act: (e) => {
      if (!e.n) { e.tl().to(e.$('.g-rice'), { rotation: -11, x: -14, duration: 0.5, ease: 'back.out(1.6)' }).to(e.$('.g-nori'), { y: -44, x: -8, scaleX: 1.16, duration: 0.6 }, 0.35); snd.sfx('tecido', { vol: 0.5 }); snd.note({ f: 150, to: 96, dur: 0.9, vol: 0.1, type: 'triangle', attack: 0.2, at: 0.3 }); return }
      e.tl().set(e.$('.g-eye'), { opacity: 1 }, 0.4).set(e.$('.g-shut'), { opacity: 0 }, 0.4).set(e.$('.g-z'), { opacity: 0 }, 0.3).set(e.$('.g-eye'), { opacity: 0 }, 2.1).set(e.$('.g-shut'), { opacity: 1 }, 2.1).set(e.$('.g-z'), { opacity: 1 }, 2.6)
      snd.note({ f: 660, dur: 0.05, vol: 0.05, at: 0.4 }); snd.note({ f: 120, to: 84, dur: 1.3, vol: 0.1, type: 'triangle', attack: 0.3, at: 2.2 })
    },
  },
  {
    id: 'tea', src: 'ours', place: 'yard', tier: 2, name: x('Tea for Someone Else', 'Chá para Outra Pessoa'),
    pack: { form: 'box', c: ['#c9e3d0', '#205443', '#e2714c'], art: P('M-40 -18H28Q26 34 -6 36Q-38 34 -40 -18z', '#205443') + S('M30 -8q22 0 16 18q-6 12 -20 8', '#205443', 7) + S('M-18 -30q-6 -10 0 -20M4 -30q-6 -10 0 -20', '#e2714c', 5), word: name('yard', 52, 6, 25, '#205443') },
    is: x('The tea is ready, in a good cup. It is not for you.', 'O chá vem pronto, numa xícara boa. Não é para você.'),
    verb: [x('Leave it on the other side', 'Deixar do outro lado')],
    wow: [x('Three sips. Then the saucer, very carefully. There is a warm coin under it.', 'Três goles. Depois o pires, com todo o cuidado. Embaixo tem uma moeda morna.')],
    inside: () => plate(160) + K('g-coin', E(0, 4, 21, 8, '#8f7a32') + E(0, 0, 21, 8, '#d8bd62'), 'translate(286 346)') + K('g-saucer', E(0, 0, 118, 20, '#205443') + E(0, -4, 112, 17, '#fdfbf3') + E(0, -6, 50, 8, '#d9e8dd'), 'translate(200 338)') + K('g-cup', P('M-84 -110H84Q80 14 22 20H-22Q-80 14 -84 -110z', '#fdfbf3') + S('M84 -84q56 -6 44 44q-10 34 -58 30', '#fdfbf3', 15) + S('M-78 -76Q0 -60 78 -76', '#e2714c', 5) + E(0, -110, 84, 17, '#e9efe6') + `<g class="g-tea">${E(0, -108, 74, 13, '#a5561c')}</g>` + P('M-62 -90Q-58 -24 -34 2Q-46 -40 -48 -90z', '#dfe8dc'), 'translate(196 316)') + K('g-steam', steam2(), ''),
    hide: '.g-coin',
    act: (e) => {
      const t = e.tl()
      t.to(e.$('.g-cup'), { x: 34, duration: 0.7 }, 0).to(e.$('.g-saucer'), { x: 34, duration: 0.7 }, 0).set(e.$('.g-coin'), { opacity: 1 }, 5.2)
      ;[1.1, 2.3, 3.5].forEach((a, i) => t.to(e.$('.g-cup'), { y: -52, rotation: 22 + i * 7, duration: 0.45 }, a).to(e.$('.g-tea'), { scaleX: 0.8 - i * 0.28, scaleY: 0.8 - i * 0.28, y: 24 + i * 26, duration: 0.3 }, a + 0.35).to(e.$('.g-cup'), { y: 0, rotation: 0, duration: 0.4 }, a + 0.72))
      t.to(e.$('.g-tea'), { opacity: 0, duration: 0.1 }, 4.4).to(e.$('.g-steam'), { opacity: 0, duration: 0.4 }, 1.1).to([e.$('.g-saucer'), e.$('.g-cup')], { x: -26, duration: 0.7 }, 4.9)
      ;[1.5, 2.7, 3.9].forEach((a) => { snd.hush({ f: 900, to: 2200, q: 2, dur: 0.32, vol: 0.07, at: a, attack: 0.15 }); snd.note({ f: 240, to: 150, dur: 0.1, vol: 0.07, at: a + 0.36 }); snd.sfx('copo', { at: a + 0.4, vol: 0.3 }) })
      snd.sfx('moeda', { at: 5.3, vol: 0.4 })
    },
  },
  {
    id: 'magnet', src: 'ours', place: 'tide', tier: 2, name: x('Magnetic Liquorice', 'Alcaçuz de Ímã'),
    pack: { form: 'bag', c: ['#2a2436', '#f4f0ff', '#e2314f'], art: P('M-40 -44H-14V8Q-14 22 0 22Q14 22 14 8V-44H40V10Q40 50 0 50Q-40 50 -40 10z', '#e2314f') + R(-40, -44, 26, 22, '#f4f0ff') + R(14, -44, 26, 22, '#f4f0ff'), word: name('tide', 57, 6, 25, '#f4f0ff') },
    is: x('Black liquorice, heavy for its size. Your belt has noticed it.', 'Alcaçuz preto, pesado para o tamanho. A fivela do seu cinto já reparou.'),
    verb: [x('Unroll it', 'Desenrolar')],
    wow: [x('All your change comes running. It lets go when it gets bored.', 'Todo o seu troco vem correndo. Ele solta quando se cansa.')],
    inside: () => plate(140) + K('g-roll', X(5, (i) => C(0, 0, 92 - i * 18, i % 2 ? '#443a57' : '#1c1826')) + C(0, 0, 7, '#443a57') + S('M88 20Q104 70 150 66', '#1c1826', 19) + P('M-64 -36Q-46 -66 -12 -72', 'none').replace('/>', ' stroke="#6a5e82" stroke-width="6" stroke-linecap="round"/>'), 'translate(190 244)') + X(3, (i) => K(`g-q g-q${i}`, S(`M${-60 - i * 26} -90Q${-120 - i * 34} 0 ${-60 - i * 26} 90`, '#e2314f', 5) + S(`M${60 + i * 26} -90Q${120 + i * 34} 0 ${60 + i * 26} 90`, '#e2314f', 5), 'translate(196 236)')),
    hide: '.g-q',
    act: (e) => {
      const t = e.tl().to(e.$('.g-roll'), { rotation: -40, duration: 0.8, ease: 'back.out(1.6)' })
      e.all('.g-q').forEach((q, i) => t.fromTo(q, { opacity: 0, scale: 1.15 }, { opacity: 0.8, scale: 0.9, duration: 0.5, repeat: 5, yoyo: true }, 0.2 + i * 0.15).to(q, { opacity: 0, duration: 0.3 }, 4))
      e.room.coins(4)
      snd.note({ f: 58, to: 74, dur: 3.6, vol: 0.11, type: 'triangle', attack: 0.5 })
      for (let i = 0; i < 7; i++) snd.sfx('moeda', { at: 0.6 + i * 0.09, vol: 0.35 })
    },
  },
  {
    id: 'seed', src: 'ours', place: 'yard', tier: 2, name: x('Lunch Seed', 'Semente de Almoço'),
    pack: { form: 'jar', c: ['#5fae4b', '#fffbe6', '#3d7a35'], clear: '#e3f3da', art: E(0, 4, 26, 34, '#8a5a2c') + P('M0 -30Q-4 -52 -26 -54Q-24 -34 0 -30Q4 -56 28 -58Q26 -36 0 -30z', '#5fae4b') + S('M-9 -8Q-14 8 -8 22', '#b98650', 5), word: name('yard', 71, 6, 24, '#3d7a35') },
    is: x('A single seed in a jar of earth. The label says to wait until noon.', 'Uma semente só, num pote de terra. O rótulo manda esperar até o meio-dia.'),
    verb: [x('Water it', 'Regar')],
    wow: [x('Cheese and tomato. In that place nobody makes a sandwich: they pick it.', 'Queijo e tomate. Lá ninguém faz sanduíche: colhe.')],
    inside: () => plate(130) + P('M132 282H268L252 350H148z', '#e2714c') + R(124, 270, 152, 20, '#f08a62', 5) + E(200, 274, 66, 9, '#5a3420') + S('M200 274C190 230 214 200 198 150C190 122 200 96 200 80', '#4d8f3c', 11, 'pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100" class="g-stem"') + X(4, (i) => K('g-leaf', P('M0 0Q30 -34 66 -14Q42 18 0 0z', i % 2 ? '#6fbf55' : '#5aa845') + S('M4 -1Q30 -10 56 -12', '#3d7a35', 3), `translate(${[202, 202, 198, 200][i]} ${[222, 186, 150, 110][i]}) scale(${i % 2 ? -1 : 1} 1)`)) + X(4, (i) => K('g-fr', S('M0 -34V-18', '#4d8f3c', 5) + G('scale(1.25)', sandwich), `translate(${[262, 142, 258, 150][i]} ${[230, 206, 156, 122][i]})`)) + K('g-can', P('M-44 -26H30V34H-44z', '#3f8fc0') + S('M30 6L74 -26', '#3f8fc0', 13) + S('M-44 -14q-32 22 0 40', '#3f8fc0', 9) + C(76, -28, 10, '#2f77a3'), 'translate(70 130)') + X(6, (i) => K('g-dr', P('M0 -9Q8 2 0 7Q-8 2 0 -9z', '#7cc7ea'), `translate(${160 + i * 9} ${120 + (i % 3) * 12})`)),
    hide: '.g-leaf, .g-fr, .g-dr',
    act: (e) => {
      const t = e.tl().to(e.$('.g-can'), { rotation: 28, x: 20, duration: 0.5 })
      e.all('.g-dr').forEach((d, i) => t.fromTo(d, { y: 0, opacity: 1 }, { y: 140, opacity: 0, duration: 0.6, ease: 'power1.in' }, 0.4 + i * 0.12))
      t.to(e.$('.g-can'), { x: -190, rotation: 0, duration: 0.5 }, 1.4).to(e.$('.g-stem'), { attr: { 'stroke-dashoffset': 0 }, duration: 1.8, ease: 'sine.inOut' }, 1.5)
      e.all('.g-leaf').forEach((l, i) => t.fromTo(l, { scale: 0, opacity: 1 }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, 2 + i * 0.32))
      e.all('.g-fr').forEach((l, i) => t.fromTo(l, { scale: 0, opacity: 1 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1,.5)' }, 3.1 + i * 0.2))
      snd.sfx('despeja', { at: 0.4, vol: 0.4 }); snd.tune([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 262, 294, 330, 392, 440, 523, 587, 659, 0, 0, 0, 784, 880, 988, 1047], 0.15, 0.035, 'sine')
    },
  },
  {
    id: 'ceiling', src: 'ours', place: 'cloud', tier: 2, name: x('Ceiling Cake', 'Bolo de Teto'),
    pack: { form: 'box', c: ['#ff9fb8', '#7a1f45', '#fff5e2'], art: G('scale(1 -1)', P('M-40 34Q-44 -4 -34 -8H34Q44 -4 40 34z', '#fff5e2') + P('M-40 14q10 12 20 0t20 0t20 0t20 0V36H-40z', '#7a1f45') + C(0, 44, 8, '#e2263c')) + S('M52 30V-30M42 -18L52 -32L62 -18', '#7a1f45', 6), word: name('cloud', 49, 6, 25, '#7a1f45') },
    is: x('A slice of cake, tied to the plate with a ribbon.', 'Uma fatia de bolo, amarrada ao prato com uma fita.'),
    verb: [x('Untie the ribbon', 'Soltar a fita')],
    wow: [x('It goes up, slowly, and stays there. Over in that place, the table is up there too.', 'Ele sobe devagar e fica lá. No lugar de onde veio, a mesa também fica em cima.')],
    inside: () => plate(140) + K('g-cake', cake, 'translate(200 268)') + K('g-rib', S('M-96 74Q-100 -10 0 -74Q100 -10 96 74', '#e2263c', 9) + S('M0 -74q-34 -30 -36 -4q4 18 36 4q34 -30 36 -4q-4 18 -36 4', '#e2263c', 8), 'translate(200 268)'),
    act: (e) => {
      e.tl().to(e.$('.g-rib'), { scale: 1.3, rotation: 20, opacity: 0, duration: 0.6 }, 0).to(e.$('.g-cake'), { opacity: 0, duration: 0.05 }, 0.55)
      e.after(0.56, () => e.room.air('cake', G('translate(110 110)', cake), [200, 268]))
      snd.sfx('tecido', { vol: 0.4 }); snd.note({ f: 196, to: 784, dur: 2.6, vol: 0.04, at: 0.6, attack: 0.3 }); snd.note({ f: 110, dur: 0.14, vol: 0.12, at: 3.1 })
    },
  },
  {
    id: 'peach', src: 'ours', place: 'yard', tier: 2, name: x('Peach, Occupied', 'Pêssego com Morador'),
    pack: { form: 'jar', c: ['#ffb27a', '#7a2f1c', '#e2714c'], clear: '#ffe3c4', art: C(-2, 2, 42, '#ff9c63') + P('M-2 -40Q-20 0 -2 44', 'none').replace('/>', ' stroke="#d96b3c" stroke-width="5"/>') + P('M4 -40Q24 -64 46 -50Q34 -30 4 -40z', '#5fae4b') + R(8, -4, 18, 20, '#fff3b8', 2) + S('M17 -4V16M8 6H26', '#7a2f1c', 3), word: name('yard', 88, 5, 24, '#7a2f1c') },
    is: x('Half a peach. In the stone there is a window, and the light is on.', 'Meio pêssego. No caroço tem uma janela, e a luz está acesa.'),
    verb: [x('Look inside', 'Espiar'), x('Say sorry', 'Pedir desculpa')],
    wow: [x('The light goes out at once.', 'A luz se apaga na hora.'), x('A small hand pulls the curtain. You put the peach back in the jar.', 'Uma mãozinha fecha a cortina. Você devolve o pêssego ao pote.')],
    inside: () => plate(150) + C(200, 224, 118, '#e2714c') + C(200, 220, 114, '#ffc07f') + C(200, 220, 100, '#ffd49c') + P('M200 150Q258 176 252 232Q246 288 200 298Q154 288 148 232Q142 176 200 150z', '#8a4428') + S('M168 190q-10 30 0 70M232 186q12 34 2 74M186 170q-6 14 -4 24M214 284q8 -6 14 -16', '#6b311c', 5) + '<clipPath id="vk-win"><rect x="178" y="196" width="44" height="54" rx="4"/></clipPath>' + R(173, 191, 54, 64, '#4a1f12', 6) + `<g clip-path="url(#vk-win)">${R(178, 196, 44, 54, '#20131a')}<g class="g-lit">${R(178, 196, 44, 54, '#ffe48a') + R(186, 228, 14, 22, '#b9793a') + C(210, 214, 6, '#ff8f5a') + S('M210 196V208', '#7a4a1c', 2)}</g>${K('g-cur', R(0, 0, 46, 56, '#c23b4e') + X(5, (i) => R(4 + i * 9, 0, 3, 56, '#99283a')), 'translate(130 195)')}${K('g-hand', C(0, 0, 7, '#f2c39a') + S('M0 0L16 5', '#f2c39a', 6), 'translate(236 226)')}</g>` + S('M200 196V250M178 222H222', '#4a1f12', 4) + R(170, 253, 60, 7, '#c98a52', 2),
    act: (e) => {
      if (!e.n) { e.tl().to(e.$('.g-lit'), { opacity: 0, duration: 0.04 }, 0.4); snd.sfx('botao', { at: 0.38, vol: 0.35 }); snd.note({ f: 1900, dur: 0.03, vol: 0.04, at: 0.4 }); return }
      e.tl().to(e.$('.g-hand'), { x: -46, duration: 0.5 }, 0.3).to(e.$('.g-hand'), { x: 6, duration: 0.9 }, 0.85).to(e.$('.g-cur'), { x: 48, duration: 0.9 }, 0.85)
      snd.hush({ f: 3000, to: 2200, q: 1.6, dur: 0.6, vol: 0.07, at: 0.85 })
    },
  },

  // ---------------------------------------------------------------- better left closed
  {
    id: 'storm', src: 'ours', place: 'tide', tier: 3, name: x('Preserved Squall', 'Temporal em Calda'),
    pack: { form: 'jar', c: ['#33506b', '#ffffff', '#d1321f'], clear: '#6f8ea6', art: G('translate(0 -4)', C(-24, 0, 24, '#33506b') + C(6, -14, 30, '#33506b') + C(32, 4, 20, '#33506b') + R(-44, 0, 92, 22, '#33506b', 11)) + P('M4 14L-14 42H0L-8 66L20 34H6L16 14z', '#ffe45c'), word: name('tide', 90, 6, 25, '#ffffff') },
    is: x('The jar is empty before you finish turning the lid.', 'O pote fica vazio antes de você acabar de girar a tampa.'),
    verb: [x('Hold on to something', 'Segurar em alguma coisa')],
    wow: [x('Every wrapper you had on the counter is gone. The label, now that you can read the back of it, shows an umbrella crossed out.', 'Todas as embalagens do balcão foram embora. Atrás do rótulo, agora dá para ver: um guarda-chuva riscado.')],
    inside: () => plate(120) + R(120, 190, 160, 158, '#b9d3df', 26).replace('/>', ' opacity=".75"/>') + R(128, 172, 144, 24, '#d7e5ec', 8) + K('g-tw', X(5, (i) => S(`M${-22 - i * 17} ${10 - i * 32}Q0 ${26 - i * 32} ${22 + i * 17} ${10 - i * 32}Q${6 + i * 8} ${-2 - i * 32} ${-14 - i * 12} ${-4 - i * 32}`, i % 2 ? '#33506b' : '#6f8ea6', 11)), 'translate(200 200)'),
    act: (e) => {
      e.tl().fromTo(e.$('.g-tw'), { scale: 0.4 }, { scale: 1.9, rotation: 14, duration: 1.2, ease: 'power2.in' }).to(e.$('.g-tw'), { keyframes: [{ x: 60, rotation: -12 }, { x: -70, rotation: 10 }, { x: 0, rotation: 0 }], duration: 2 }).to(e.$('.g-tw'), { opacity: 0, y: -160, duration: 0.8 })
      e.room.veil('#22384a', 0.45, 4)
      e.room.gust()
      snd.hush({ f: 300, to: 1700, q: 0.5, dur: 3.6, vol: 0.28, attack: 1 }); snd.hush({ f: 160, to: 90, q: 0.7, dur: 1.6, vol: 0.24, at: 2, attack: 0.3 })
    },
  },
  {
    id: 'truffle', src: 'ours', place: 'inside', tier: 3, name: x('Very Dense Truffle', 'Trufa Muito Densa'),
    pack: { form: 'wrap', c: ['#111018', '#e8c767', '#e8c767'], art: C(0, -2, 26, '#e8c767') + C(0, -2, 20, '#111018') + S('M-52 -2Q0 -30 52 -2Q0 26 -52 -2', '#e8c767', 5), word: name('inside', 77, 7, 25, '#e8c767') },
    is: x('One chocolate the size of a marble. The wrapper says “serves nine hundred”.', 'Um bombom do tamanho de uma bolinha de gude. Na embalagem: “serve novecentos”.'),
    verb: [x('Try to pick it up', 'Tentar pegar')],
    wow: [x('The counter gives first. You decide, quite freely, to leave it where it is.', 'O balcão cede primeiro. Você resolve, por vontade própria, deixar onde está.')],
    inside: () => plate(150) + E(200, 354, 60, 10, '#cfc6b2') + X(3, (i) => K(`g-q g-q${i}`, E(0, 0, 150, 40, 'none').replace('/>', ' stroke="#111018" stroke-width="5"/>'), 'translate(200 330)')) + K('g-tr', C(0, 0, 21, '#1a0d08') + C(-3, -4, 15, '#3a2114') + C(-8, -9, 4, '#b08a63'), 'translate(200 328)') + K('g-hand', hand(), 'translate(200 180)'),
    hide: '.g-q',
    act: (e) => {
      const t = e.tl().to(e.$('.g-hand'), { y: 112, duration: 0.5 }).to(e.$('.g-hand'), { keyframes: [{ x: -3 }, { x: 3 }], duration: 0.1, repeat: 12 }, 0.6).to(e.$('.g-tr'), { y: 13, duration: 1.4 }, 0.6).to(e.$('.g-hand'), { x: 0, y: 0, duration: 0.6 }, 2.2)
      e.all('.g-q').forEach((q, i) => t.fromTo(q, { scale: 1.4, opacity: 0 }, { scale: 0.1, opacity: 0.5, duration: 0.9, ease: 'power2.in' }, 0.5 + i * 0.4).set(q, { opacity: 0 }))
      e.room.heavy(true)
      snd.note({ f: 44, to: 36, dur: 3, vol: 0.2, type: 'triangle', attack: 0.4 }); snd.hush({ f: 180, to: 120, q: 2.6, dur: 1.2, vol: 0.2, at: 0.8, attack: 0.2 }); snd.sfx('porta-madeira', { at: 1, vol: 0.3, rate: 0.6 })
    },
  },
]
function steam2() { return `<g class="k-steam">${[160, 206].map((v, i) => S(`M${v} 184q-14 -18 0 -36t0 -36`, '#ffffff', 7, `opacity=".7" style="animation-delay:-${i * 0.9}s"`)).join('')}</g>` }
