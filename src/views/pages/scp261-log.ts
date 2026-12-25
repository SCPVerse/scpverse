// SCP-261: what it really sold, retold and drawn by us. `file`: the test list in the article. `log`: Experiment Log 261 Ad De.
// Nobody is hurt here, and the drawings carry no real brand.
import { gsap } from 'gsap'
import { C, dk, E, G, hand, K, lt, P, R, S, W, write, X } from './scp261-art'
import { snd, x, type Good } from './scp261-kit'

const plate = (w = 150, y = 352) => E(200, y + 6, w, 20, '#5b1236').replace('/>', ' opacity=".2"/>') + E(200, y, w, 19, '#fffdf6') + E(200, y - 2, w * 0.78, 12, '#e9e2d3')
const steam = (xs: number[], y: number, c = '#ffffff') => `<g class="k-steam">${xs.map((v, i) => S(`M${v} ${y}q-14 -18 0 -36t0 -36`, c, 7, `opacity=".7" style="animation-delay:-${i * 0.9}s"`)).join('')}</g>`

// a round tin-robot family of sweets, and the clams, are made from these
const clam = (i: number, s = 1) => {
  const a = ['#8fa7b8', '#a08db5', '#7fb0a4'][i % 3]
  return G(`scale(${s})`, P('M-34 0Q0 26 34 0Q24 22 0 23Q-24 22 -34 0z', dk(a, 0.18)) + E(0, 2, 22, 7, '#fff1d6') + `<g class="g-pearl">${E(0, 0, 12, 7, '#ffb48a')}</g>` + `<g class="g-shell">${P('M-34 2Q-30 -32 0 -34Q30 -32 34 2Q0 16 -34 2z', a) + S('M0 -32V6M-14 -29L-20 5M14 -29L20 5', dk(a, 0.25), 3) + S('M-24 -14Q0 -30 24 -14', lt(a, 0.4), 3)}</g>`)
}
const BITES: [string, string, string, () => void][] = [
  ['CROC', 'CRUNCH', '#d9803f', () => snd.crunch()],
  ['BOING', 'BOING', '#e2a24a', () => (snd.note({ f: 180, to: 620, dur: 0.35, vol: 0.09, type: 'triangle' }), snd.note({ f: 560, to: 240, dur: 0.4, vol: 0.06, at: 0.3, type: 'triangle' }))],
  ['PLIM', 'DING', '#e8bb62', () => [1, 2.76, 5.4].forEach((m) => snd.note({ f: 1180 * m, dur: 1.3 / m, vol: 0.05 / m, attack: 0.002 }))],
  ['MUUU', 'MOOO', '#c56f38', () => (snd.note({ f: 128, to: 176, dur: 0.5, vol: 0.09, type: 'sawtooth', attack: 0.1 }), snd.note({ f: 172, to: 118, dur: 0.8, vol: 0.08, type: 'sawtooth', at: 0.42, attack: 0.05 }))],
]
const bot = (c: string, a: string, legs = '#5b2a80') => `<g class="g-legs">${R(-15, 34, 11, 26, legs, 4) + R(4, 34, 11, 26, legs, 4)}</g>` + R(-24, -8, 48, 46, c, 12) + C(-7, 14, 6, a) + C(9, 20, 5, lt(c, 0.5)) + S('M-24 6l-16 12M24 6l16 -10', legs, 8) + `<g class="g-head">${C(0, -28, 20, a) + C(-7, -30, 4, '#2a1020') + C(8, -30, 4, '#2a1020') + S('M0 -48V-60', legs, 5) + C(0, -62, 6, c)}</g>`
const LENS: [string, [string, string]][] = [['#e2263c', ['cherry', 'cereja']], ['#ff8a1f', ['orange', 'laranja']], ['#ffd92e', ['banana', 'banana']], ['#4dbb3a', ['lime', 'limão']], ['#3767e0', ['blueberry', 'mirtilo']], ['#7a35b5', ['grape', 'uva']]]
const mini = (s: number) => G(`scale(${s})`, R(-60, -200, 120, 200, '#4a2413', 7) + R(-54, -194, 108, 188, '#6e3a20', 5) + R(-46, -184, 62, 128, '#5b2e18', 4) + X(9, (k) => R(-42, -179 + k * 13.5, 54, 8, '#7d4526', 3)) + R(22, -170, 26, 18, '#3a1a0c', 2) + X(9, (k) => R(23 + (k % 3) * 9, -144 + Math.floor(k / 3) * 10, 7, 8, '#8a5030', 1)) + `<g class="g-mouth">${R(-46, -46, 62, 32, '#2a1007', 3)}</g>`)
const flake = (r: number, d: number): string => (d ? X(6, (i) => G(`rotate(${i * 60}) translate(0 ${-r}) scale(.36)`, flake(r, d - 1))) : '') + S(X(6, (i) => { const a = (i * Math.PI) / 3; const q = (k: number, o: number) => `${(Math.sin(a + o) * r * k).toFixed(1)} ${(-Math.cos(a + o) * r * k).toFixed(1)}`; return `M0 0L${q(1, 0)}M${q(0.55, 0)}L${q(0.8, 0.3)}M${q(0.55, 0)}L${q(0.8, -0.3)}` }), '#a35a12', 3)

export const LOG: Good[] = [
  {
    id: 'loaf', src: 'file', tier: 1, name: x('The Little Bakery: 7 Grain', 'The Little Bakery: 7 Grain'),
    pack: { form: 'tube', c: ['#e8b45a', '#5a2a12', '#2f9d5b'], art: P('M-44 20Q-50 -34 0 -38Q50 -34 44 20z', '#a65a24') + S('M-22 -22l10 24M2 -28l8 26M24 -20l6 20', '#f6d79b', 7), word: W(0, 6, '7 GRAIN', 27, '#5a2a12') },
    is: x('A lump of raw dough the size of a walnut. It is already moving.', 'Um tico de massa crua, do tamanho de uma noz. Já está se mexendo.'),
    verb: [x('Let the air reach it', 'Deixar pegar ar')],
    wow: [x('It rises and bakes by itself, on air alone. A round loaf, 250 grams. The tester found it good, and a little chewy.', 'Cresce e assa sozinho, só com o ar. Um pão redondo de 250 gramas. Quem provou achou bom, meio borrachudo.')],
    inside: () => plate() + K('g-steam', steam([150, 200, 250], 190), 'translate(0 0)') + K('g-dough', E(0, 0, 40, 26, '#f3dfb4') + E(-10, -9, 16, 8, '#fff3d6'), 'translate(200 330)') + K('g-loaf', P('M-112 22Q-124 -78 0 -90Q124 -78 112 22Q0 48 -112 22z', '#b8692b') + P('M-98 4Q-96 -66 0 -78Q60 -74 86 -44Q20 -64 -40 -40Q-80 -22 -98 4z', '#dc9548') + S('M-54 -52Q-40 -30 -44 2M-6 -64Q8 -40 4 0M44 -56Q58 -34 52 -2', '#f7dfae', 13) + X(18, (i) => E(-80 + ((i * 47) % 164), -46 + ((i * 29) % 60), 5, 3, i % 2 ? '#5f3413' : '#f8e3b2', i * 40)), 'translate(200 328)'),
    hide: '.g-loaf, .g-steam',
    act: (e) => {
      e.tl().set('.g-loaf', { scale: 0.2, opacity: 1 }).to(e.$('.g-dough'), { scale: 1.9, duration: 1.1, ease: 'sine.inOut' }, 0).to(e.$('.g-loaf'), { scale: 1, duration: 1.8, ease: 'elastic.out(1, .6)' }, 0.9).to(e.$('.g-dough'), { opacity: 0, duration: 0.2 }, 1).to(e.$('.g-steam'), { opacity: 1, duration: 0.6 }, 1.9)
      snd.hush({ f: 240, to: 700, q: 0.7, dur: 1.3, vol: 0.1, attack: 0.5 })
      ;[1.1, 1.35, 1.5, 1.8, 2.2].forEach((t, i) => snd.hush({ f: 3200 + i * 300, q: 2, dur: 0.03, vol: 0.12, at: t }))
    },
  },
  {
    id: 'clams', src: 'file', tier: 1, name: x('Lemon Clams', 'Lemon Clams'),
    pack: { form: 'bag', c: ['#2f7fc1', '#fff6d8', '#ffd84a'], art: G('translate(-24 6)', clam(0, 1.05)) + G('translate(30 26) rotate(12)', clam(2, 0.9)) + G('translate(26 -34)', C(0, 0, 24, '#ffd84a') + C(0, 0, 18, '#fff3a8') + S('M0 -17V17M-15 -8L15 8M-15 8L15 -8', '#ffd84a', 4)), word: W(0, 6, 'CITROENMOSSELS', 30, '#fff6d8') },
    is: x('Twelve clams in water, and a little tube down the side. The drawing on the back says to snap it.', 'Doze mariscos na água e um tubinho na lateral. O desenho atrás manda quebrar.'),
    verb: [x('Snap the tube', 'Quebrar o tubinho')],
    wow: [x('The water jumps to steam. Thirty-eight seconds later they are cooked, with a touch of lemon. No book has this species.', 'A água vira vapor de uma vez. Trinta e oito segundos e estão prontos, com um toque de limão. Nenhum livro tem esse bicho.')],
    inside: () => plate(164) + R(70, 214, 260, 132, '#9fd8ee', 34).replace('/>', ' class="g-water" opacity=".75"/>') + X(12, (i) => K(`g-c g-c${i}`, clam(i, 0.88), `translate(${98 + (i % 4) * 68 + (Math.floor(i / 4) % 2) * 10} ${250 + Math.floor(i / 4) * 38})`)) + K('g-steam', steam([110, 170, 230, 290], 230), '') + K('g-tube', R(-7, -58, 14, 116, '#fff27a', 7) + R(-7, -58, 14, 30, '#ffffff', 7).replace('/>', ' opacity=".5"/>'), 'translate(344 284) rotate(8)'),
    hide: '.g-steam',
    act: (e) => {
      const t = e.tl().to(e.$('.g-tube'), { rotation: 24, duration: 0.12, yoyo: true, repeat: 1 }, 0).to(e.$('.g-water'), { opacity: 0, duration: 0.7 }, 0.3).to(e.$('.g-steam'), { opacity: 1, duration: 0.4 }, 0.3)
      e.all('.g-shell').forEach((s, i) => t.to(s, { rotation: -10, y: -17, scaleY: 0.52, duration: 0.5, ease: 'back.out(2.5)' }, 1.1 + i * 0.09))
      snd.sfx('gelo', { vol: 0.4 }); snd.sfx('vapor', { at: 0.3, vol: 0.5 })
      snd.hush({ f: 5200, to: 2400, q: 0.6, dur: 1.6, vol: 0.12, at: 0.25, attack: 0.1 })
      X(12, (i) => (snd.pop(420 + (i % 5) * 70, 1.1 + i * 0.09, 0.05), ''))
    },
  },
  {
    id: 'pyramids', src: 'file', tier: 1, name: x('Untitled, in no known language', 'Sem nome, em língua desconhecida'),
    pack: { form: 'net', c: ['#c2417a', '#2b8a86', '#fff0d8'], art: X(13, (i) => G(`translate(${-70 + ((i * 53) % 146)} ${-54 + ((i * 37) % 118)}) rotate(${i * 31})`, P('M-19 14L0 -20L19 14z', ['#e2553b', '#2f8f9d', '#f0b429', '#7a56b3'][i % 4]) + P('M0 -20L19 14H4z', '#00000022'))), word: write('else', 5, 5, 19, '#2b1020', 2.6) },
    is: x('Tiny pyramids, as hard and as tasty as chalk. The drawing shows a cup of hot water.', 'Pirâmides minúsculas, duras e com gosto de giz. O desenho mostra uma xícara de água quente.'),
    verb: [x('Drop the red one in', 'Pôr a vermelha na água'), x('Now the yellow', 'Agora a amarela'), x('And the blue', 'E a azul')],
    wow: [x('It opens into threads, and the threads become colour.', 'Ela se abre em fios, e os fios viram cor.'), x('The water changes its mind.', 'A água muda de ideia.'), x('It tastes of water. In that cup there is everything a grown person needs to eat in a day.', 'Tem gosto de água. Naquela xícara está tudo o que um adulto precisa comer num dia.')],
    inside: () => plate(150) + steam([170, 230], 150) + P('M92 190H308Q304 338 252 342H148Q96 338 92 190z', '#ffffff') + P('M306 214Q360 214 344 262Q334 296 292 290', 'none').replace('/>', ' stroke="#ffffff" stroke-width="16" stroke-linecap="round"/>') + `<g class="g-w">${E(200, 196, 100, 17, '#d8eef3')}</g>` + X(3, (i) => `<g class="g-w${i}" opacity="0">${E(200, 196, 100, 17, ['#ea7a63', '#f0a43c', '#6f8f5a'][i])}</g>`) + E(200, 190, 108, 20, 'none').replace('/>', ' stroke="#e6ecef" stroke-width="7"/>') + X(3, (i) => K(`g-s${i}`, S('M-30 0q10 -16 20 0t20 0t20 0M-22 9q10 12 20 0t24 2', ['#c22f1d', '#e08a00', '#24707c'][i], 5), 'translate(200 192)')) + X(3, (i) => K(`g-p g-p${i}`, P('M-24 18L0 -26L24 18z', ['#e2553b', '#f0b429', '#2f8f9d'][i]) + P('M0 -26L24 18H5z', '#00000026'), `translate(${120 + i * 80} 90)`)),
    hide: '.g-s0, .g-s1, .g-s2',
    act: (e) => {
      const i = e.n
      e.tl().to(e.$(`.g-p${i}`), { x: 80 - i * 80, y: 100, rotation: 200, duration: 0.55, ease: 'power2.in' }).to(e.$(`.g-p${i}`), { scale: 0, duration: 0.2 }).fromTo(e.$(`.g-s${i}`), { scale: 0.1, opacity: 1 }, { scale: 2.1, rotation: 150, opacity: 0, duration: 1.7, ease: 'power1.out' }).to(e.$(`.g-w${i}`), { opacity: 1, duration: 1.4 }, '<.1')
      snd.sfx('agua', { at: 0.5, vol: 0.5 }); snd.note({ f: 700, to: 260, dur: 0.18, vol: 0.07, at: 0.53 }); snd.fizz(1.4, 0.7)
    },
  },
  {
    id: 'darkside', src: 'file', tier: 1, name: x('Darkside Cola', 'Darkside Cola'),
    pack: { form: 'can', c: ['#2b2540', '#ffffff', '#ff4f8b'], clear: '#dff3f2', art: C(0, 0, 46, '#2b2540') + P('M0 -46A46 46 0 0 1 0 46A23 23 0 0 0 0 0A23 23 0 0 1 0 -46', '#ff4f8b') + C(0, -23, 7, '#2b2540') + C(0, 23, 7, '#ff4f8b'), word: W(0, 8, 'ダークサイド', 27, '#2b2540', 'style="font-weight:800"') },
    is: x('The can is clear, and so is the cola. It has only just met the air.', 'A lata é transparente e a bebida também. Ela acabou de encontrar o ar.'),
    verb: [x('Watch it turn', 'Olhar a virada')],
    wow: [x('It goes black in a few seconds, like smoke rolling in, and there is no way back. Tastes of cola with something hot in it.', 'Em segundos fica preta, como fumaça chegando, e não volta mais. Gosto de cola com alguma coisa picante.')],
    inside: () => plate(110) + '<clipPath id="vk-dark"><path d="M112 96Q200 122 288 96V336Q200 364 112 336z"/></clipPath>' + P('M112 96Q200 122 288 96V336Q200 364 112 336z', '#def2f1') + `<g clip-path="url(#vk-dark)">${X(9, (i) => K(`g-puff g-puff${i}`, C(0, 0, 58, i % 2 ? '#17121f' : '#2c2438') + C(-16, -14, 26, '#43394f'), `translate(${126 + (i % 3) * 74} ${70 + Math.floor(i / 3) * 6})`)) + K('g-black', R(-100, -150, 200, 300, '#120d18'), 'translate(200 224)')}</g>` + P('M112 96Q200 122 288 96V124Q200 150 112 124zM112 306Q200 334 288 306V336Q200 364 112 336z', '#2b2540') + E(200, 94, 88, 20, '#d9dfe8') + E(200, 93, 72, 14, '#8d95a5') + R(126, 130, 14, 176, '#ffffff', 7).replace('/>', ' opacity=".6"/>') + C(170, 200, 4, '#ffffff') + C(222, 256, 5, '#ffffff') + C(196, 290, 3, '#ffffff'),
    hide: '.g-puff, .g-black',
    act: (e) => {
      const t = e.tl()
      e.all('.g-puff').forEach((p, i) => t.fromTo(p, { y: -60, scale: 0.6, opacity: 1 }, { y: 70 + (i % 3) * 66, scale: 1.9, x: (i % 2 ? 1 : -1) * 16, duration: 2.6, ease: 'sine.inOut' }, i * 0.16))
      t.to(e.$('.g-black'), { opacity: 1, duration: 1.2 }, 2.4)
      snd.fizz(2.6); snd.note({ f: 130, to: 62, dur: 2.8, vol: 0.09, attack: 0.6 })
    },
  },
  {
    id: 'bites', src: 'log', tier: 1, name: x('Sound Bites', 'Sound Bites'),
    pack: { form: 'box', c: ['#ffcf3f', '#3a1230', '#e2263c'], art: P('M-62 10L-48 -14L-66 -34L-34 -30L-22 -54L-4 -32L24 -52L26 -26L62 -30L46 -6L64 16L34 18L26 42L2 22L-22 42L-30 18z', '#e2263c') + W(0, 8, 'CROC!', 40, '#ffffff'), word: W(0, 8, 'SOUND BITES', 32, '#3a1230') },
    is: x('Biscuits in the shape of noises.', 'Biscoitos em forma de barulho.'),
    verb: [x('Break the first', 'Quebrar o primeiro'), x('Break the second', 'Quebrar o segundo'), x('Break the third', 'Quebrar o terceiro'), x('Break the last', 'Quebrar o último')],
    wow: [x('It says what it is. The noise comes from the biscuit, not from your teeth.', 'Ele diz o que é. O barulho sai do biscoito, e não dos seus dentes.'), x('That one had been waiting for years to be bitten.', 'Este esperava uma mordida fazia anos.'), x('Clean and long. Somebody down the corridor thinks the lift has come.', 'Limpo e comprido. No corredor, alguém achou que o elevador tinha chegado.'), x('Nobody warned the people in the next room.', 'Ninguém avisou o pessoal da sala ao lado.')],
    inside: (L) => plate(168) + BITES.map(([pt, en, c], i) => {
      const w = L === 'en' ? en : pt
      const u = 58 - Math.max(0, w.length - 4) * 6
      const word = (dy: number, f: string) => W(0, 20 + dy, w, u, f, `stroke="${f}" stroke-width="13" stroke-linejoin="round"`)
      const half = (k: number) => `<clipPath id="vk-b${i}${k}"><path d="${k ? 'M2 -60L-8 -20L8 0L-6 24L4 60H130V-60z' : 'M2 -60L-8 -20L8 0L-6 24L4 60H-130V-60z'}"/></clipPath><g class="g-h${i}${k}"><g clip-path="url(#vk-b${i}${k})">${word(7, dk(c, 0.36))}${word(0, c)}${W(0, 20, w, u, dk(c, 0.55))}${X(5, (d) => C(-52 + d * 26, d % 2 ? -14 : 26, 2.6, lt(c, 0.5)))}</g></g>`
      return G(`translate(${i % 2 ? 288 : 112} ${i > 1 ? 296 : 188}) rotate(${[-7, 5, 4, -6][i]})`, half(0) + half(1))
    }).join(''),
    act: (e) => {
      const i = e.n
      BITES[i][3]()
      e.tl().to(e.$(`.g-h${i}0`), { x: -13, y: 5, rotation: -11, duration: 0.3, ease: 'back.out(3)' }, 0).to(e.$(`.g-h${i}1`), { x: 13, y: 7, rotation: 10, duration: 0.3, ease: 'back.out(3)' }, 0)
    },
  },
  {
    id: 'fish', src: 'log', tier: 1, name: x('Mint Fish', 'Mint Fish'),
    pack: { form: 'bag', c: ['#efe2c6', '#2c6a55', '#9fe0bd'], art: P('M-52 0Q-18 -34 30 0Q-18 34 -52 0z', '#7fd0a8') + P('M26 0L56 -22V22z', '#7fd0a8') + C(-28, -5, 4, '#1c3b30') + S('M-6 -16q8 16 0 32', '#4fa57e', 4), word: W(0, 6, 'МЯТНАЯ РЫБА', 30, '#2c6a55') },
    is: x('A pale green powder in a plain envelope, in Russian on one side and Navajo on the other. And a bowl of cold water.', 'Um pó verde-claro num envelope simples, em russo de um lado e navajo do outro. E uma tigela de água fria.'),
    verb: [x('Pour the powder in', 'Virar o pó na água'), x('Catch it', 'Pegar o peixe'), x('Try again', 'Tentar de novo')],
    wow: [x('The powder holds still for a second, and then it is a fish.', 'O pó fica quieto um segundo, e então é um peixe.'), x('Your hand arrives late.', 'A mão chega atrasada.'), x('Late again. In the test a guard had to help, and it was not even good.', 'Atrasada de novo. No teste um guarda teve que ajudar, e nem era gostoso.')],
    inside: () => plate(168) + '<clipPath id="vk-bowl"><path d="M50 196H350Q338 340 200 344Q62 340 50 196z"/></clipPath>' + P('M50 196H350Q338 340 200 344Q62 340 50 196z', '#c9ecf5') + `<g clip-path="url(#vk-bowl)">${R(40, 216, 320, 140, '#7cc7de')}${S('M60 238q20 -10 40 0t40 0t40 0t40 0t40 0t40 0t40 0', '#b9e6f2', 5)}${K('g-dust', X(34, (i) => C(-52 + ((i * 37) % 104), -30 + ((i * 23) % 60), 3.5, i % 2 ? '#8fdcb4' : '#c9f5dd')), 'translate(200 286)')}${K('g-fish', `<g class="g-swim">${P('M-46 0Q-14 -32 32 0Q-14 32 -46 0z', '#79d3a4') + P('M28 0Q48 -8 58 -24Q62 0 58 24Q48 8 28 0z', '#58b98a') + P('M-14 -17Q4 -34 18 -12z', '#58b98a') + C(-27, -5, 5, '#fff') + C(-28, -5, 2.6, '#143529') + S('M-8 -11q6 11 0 22M6 -9q5 9 0 18', '#4fa57e', 3)}</g>`, 'translate(200 284)')}</g>` + E(200, 196, 150, 19, 'none').replace('/>', ' stroke="#ffffff" stroke-width="8"/>') + P('M72 220Q82 300 130 328Q96 270 92 218z', '#ffffff').replace('/>', ' opacity=".5"/>') + K('g-hand', hand(), 'translate(200 120)'),
    hide: '.g-dust, .g-fish, .g-hand',
    act: (e) => {
      if (!e.n) {
        const t = e.tl()
        t.fromTo(e.$('.g-dust'), { y: -170, opacity: 1 }, { y: 0, duration: 0.8, ease: 'power1.in' }).to(e.$('.g-dust'), { scale: 0.35, duration: 0.8, ease: 'power2.in' }).to(e.$('.g-dust'), { opacity: 0, duration: 0.05 }).fromTo(e.$('.g-fish'), { scale: 0.3, opacity: 1 }, { scale: 1, duration: 0.6, ease: 'back.out(2.4)' }, '<').to(e.$('.g-fish'), { x: -70, rotation: 6, duration: 1.1, ease: 'sine.inOut' })
        snd.sfx('papel', { vol: 0.4 }); snd.hush({ f: 5000, q: 0.6, dur: 0.8, vol: 0.06 }); snd.sfx('agua', { at: 0.8, vol: 0.4 }); snd.tune([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 784, 988, 1175], 0.12, 0.03, 'sine')
        return
      }
      const to = e.n % 2 ? 86 : -88
      const from = -to
      e.tl().set(e.$('.g-hand'), { x: from * 0.9, opacity: 1, y: -90 }).to(e.$('.g-hand'), { y: 132, duration: 0.42, ease: 'power2.in' }).to(e.$('.g-fish'), { x: to, scaleX: e.n % 2 ? -1 : 1, y: -10, duration: 0.3, ease: 'power3.out' }, 0.3).to(e.$('.g-hand'), { y: -140, duration: 0.6 }, 0.95).to(e.$('.g-hand'), { opacity: 0, duration: 0.2 }, 1.4)
      snd.whoosh(0.3); snd.sfx('agua', { at: 0.36, vol: 0.6 }); snd.note({ f: 900, to: 1500, dur: 0.1, vol: 0.05, at: 0.42 })
    },
  },
  {
    id: 'clouds', src: 'log', tier: 1, name: x('Cloudy-Puffs', 'Cloudy-Puffs'),
    pack: { form: 'wrap', c: ['#7bbbe8', '#ffffff', '#ffd23e'], art: C(-34, -4, 22, '#ffd23e') + G('translate(24 4)', C(-20, 4, 16, '#ffffff') + C(0, -8, 22, '#ffffff') + C(22, 4, 16, '#ffffff') + R(-34, 4, 70, 17, '#ffffff', 8)), word: W(0, 6, 'Cloudy-Puffs', 32, '#17406b') },
    is: x('Two little cakes, one dark and one light. The wrapper, in French, asks you to eat both.', 'Dois bolinhos, um escuro e um claro. A embalagem, em francês, pede para comer os dois.'),
    verb: [x('Bite the dark one', 'Morder o escuro'), x('Quick, the light one', 'Rápido, o claro')],
    wow: [x('You are crying. There is no reason, and you cannot say what it is about.', 'Você está chorando. Não há motivo, e você não sabe dizer por quê.'), x('And now nothing has ever been so good. It lasts some seconds, and then you are just you, holding a wrapper.', 'E agora nada nunca foi tão bom. Dura uns segundos, e depois é só você, segurando um papel.')],
    inside: () => plate(166) + ['#4b2a24', '#fff4d4'].map((c, i) => K(`g-k${i}`, P('M-58 40Q-62 4 -58 -6H58Q62 4 58 40Q0 54 -58 40z', i ? '#e9c27c' : '#2f1814') + P('M-66 0Q-70 -40 -34 -42Q-20 -70 10 -58Q44 -62 48 -34Q74 -26 64 2Q56 16 44 4Q34 18 22 4Q8 20 -6 4Q-20 18 -32 4Q-52 16 -66 0z', c) + P('M-46 -18Q-40 -34 -24 -32', 'none').replace('/>', ` stroke="${lt(c, 0.5)}" stroke-width="6" stroke-linecap="round"/>`) + (i ? C(4, -58, 20, '#ffcf2e') + X(8, (r) => S(`M${(4 + Math.cos(r * 0.785) * 25).toFixed(1)} ${(-58 + Math.sin(r * 0.785) * 25).toFixed(1)}l${(Math.cos(r * 0.785) * 8).toFixed(1)} ${(Math.sin(r * 0.785) * 8).toFixed(1)}`, '#ffcf2e', 5)) + C(-3, -61, 2.5, '#7a3b00') + C(11, -61, 2.5, '#7a3b00') + S('M-4 -52q8 7 16 0', '#7a3b00', 2.5) : '') + `<g class="g-bite${i}" opacity="0">${C(62, -20, 24, '#fffdf6') + C(46, -44, 17, '#fffdf6') + C(70, 6, 17, '#fffdf6')}</g>`, `translate(${i ? 286 : 122} 306)`)).join(''),
    act: (e) => {
      const i = e.n
      e.tl().to(e.$(`.g-k${i}`), { y: -46, scale: 1.12, duration: 0.3 }).to(e.$(`.g-bite${i}`), { opacity: 1, duration: 0.02 }).to(e.$(`.g-k${i}`), { y: 0, scale: 1, duration: 0.5, ease: 'bounce.out' })
      snd.hush({ f: 900, q: 0.7, dur: 0.08, vol: 0.16, at: 0.28 })
      if (i) { e.room.rain(false); e.room.veil('#ffe27a', 0.34, 4); snd.tune([523, 659, 784, 1047, 1319, 1568], 0.1, 0.045) } else { e.room.rain(true); snd.tune([392, 0, 370, 0, 311, 0, 262], 0.26, 0.04, 'sine') }
    },
  },

  // ---------------------------------------------------------------- bizarre
  {
    id: 'bots', src: 'log', tier: 2, name: x('Build-Your-Own Candybots', 'Build-Your-Own Candybots'),
    pack: { form: 'bag', c: ['#6b3fa0', '#fff2c8', '#ffb52e'], art: G('scale(.86)', bot('#ff7a4d', '#ffd23e', '#2a1040')) + X(5, (i) => C([-58, -52, 56, 60, 48][i], [-40, 30, -36, 10, 48][i], 7, ['#7fe0c4', '#ff7a4d', '#ffd23e', '#7fe0c4', '#ff9fc0'][i])), word: write('else', 21, 6, 24, '#fff2c8', 2.8) },
    is: x('Loose heads, bodies and legs, made of boiled sugar.', 'Cabeças, corpos e pernas soltos, feitos de açúcar.'),
    verb: [x('Put them together', 'Montar'), x('Let go', 'Soltar')],
    wow: [x('They click into place. One of them blinks at you.', 'As peças encaixam. Um deles pisca para você.'), x('Off they go, nowhere in particular, bumping into everything. It lasts about two minutes. Then they are only sweets.', 'Saem andando para lugar nenhum e batendo em tudo. Dura uns dois minutos. Depois são só balas.')],
    inside: () => plate(168) + [['#ff7a4d', '#ffd23e'], ['#4cc2a8', '#ff9fc0'], ['#ffd23e', '#6fb6ff']].map(([c, a], i) => K(`g-b g-b${i}`, bot(c, a), `translate(${104 + i * 98} ${276 + (i % 2) * 16})`)).join(''),
    set: (e) => {
      const far: [number, number, number][] = [[-30, 24, -40], [16, 36, 60], [34, 14, 26]]
      far.forEach(([a, b, r], i) => (gsap.set(e.$(`.g-b${i} .g-head`), { x: a, y: b + 40, rotation: r, svgOrigin: '0 0' }), gsap.set(e.$(`.g-b${i} .g-legs`), { x: -a * 0.8, y: 12, rotation: -r * 0.7, svgOrigin: '0 0' })))
    },
    act: (e) => {
      if (!e.n) {
        const t = e.tl()
        e.all('.g-b').forEach((_, i) => t.to(e.$(`.g-b${i} .g-head`), { x: 0, y: 0, rotation: 0, duration: 0.45, ease: 'back.out(2)' }, i * 0.3).to(e.$(`.g-b${i} .g-legs`), { x: 0, y: 0, rotation: 0, duration: 0.45, ease: 'back.out(2)' }, i * 0.3 + 0.12))
        ;[0, 1, 2].forEach((i) => (snd.note({ f: 1500, dur: 0.05, vol: 0.06, at: i * 0.3 + 0.3 }), snd.note({ f: 980, dur: 0.05, vol: 0.06, at: i * 0.3 + 0.44 })))
        return
      }
      const t = e.tl()
      const by = [[-46, 30, -78, 12], [40, -60, 22, 70], [58, 6, 84, -20]]
      e.all('.g-b').forEach((b, i) => {
        by[i].forEach((v, k) => t.to(b, { x: v, duration: 1.1, ease: 'none' }, k * 1.25))
        t.to(b, { keyframes: [{ rotation: 7, y: -5 }, { rotation: -7, y: 0 }], duration: 0.42, repeat: 11, ease: 'sine.inOut' }, 0)
        t.to(b, { rotation: i === 1 ? 84 : 0, y: i === 1 ? 26 : 0, duration: 0.3, ease: 'power2.in' }, 5.1)
      })
      for (let k = 0; k < 20; k++) snd.note({ f: k % 2 ? 1250 : 990, dur: 0.03, vol: 0.035, at: k * 0.24 })
      ;[1.2, 2.5, 3.8].forEach((a) => snd.note({ f: 260, to: 180, dur: 0.1, vol: 0.08, at: a }))
    },
  },
  {
    id: 'record', src: 'log', tier: 2, name: x('A record made of sugar', 'Um disco feito de açúcar'),
    pack: { form: 'wrap', c: ['#1f8f63', '#eafff0', '#c9f27a'], art: C(-34, 0, 34, '#0f4a34') + C(-34, 0, 12, '#c9f27a') + S('M20 -26V16M20 -26L48 -32V8', '#eafff0', 6) + E(13, 18, 9, 7, '#eafff0') + E(41, 10, 9, 7, '#eafff0'), word: W(0, 7, 'DUET PËR VIOLONÇEL', 25, '#eafff0') },
    is: x('A whole LP, green and see-through, wrapped in Albanian. On the picture, a cello and a piano.', 'Um LP inteiro, verde e transparente, embrulhado em albanês. Na foto, um violoncelo e um piano.'),
    verb: [x('Lower the needle', 'Baixar a agulha')],
    wow: [x('Nobody knows this piece. The record unwinds behind the needle as it plays. When it was over, the audience ate it: lime.', 'Ninguém conhece esta música. O disco se desenrola atrás da agulha enquanto toca. No fim, a plateia comeu: limão.')],
    inside: () => R(52, 246, 296, 108, '#7a4526', 10) + R(52, 246, 296, 20, '#9a5c34', 8) + E(190, 252, 130, 38, '#3a1d10') + K('g-lp', E(0, 0, 124, 34, '#3fbf7c') + E(0, -3, 124, 34, '#7fe39a') + X(6, (i) => E(0, -3, 112 - i * 15, 31 - i * 4, 'none').replace('/>', ' stroke="#3fae74" stroke-width="2"/>')) + E(0, -3, 26, 8, '#f4ffd8') + E(0, -3, 4, 2, '#3a1d10') + P('M-90 -18Q-30 -36 30 -34L10 -10Q-40 -12 -70 -4z', '#ffffff').replace('/>', ' opacity=".5"/>'), 'translate(190 248)') + `<g class="g-curl">${S('M312 246C372 232 384 180 340 168C296 158 300 118 344 112C386 106 380 70 336 74C290 78 286 40 322 30', '#62d68c', 9, 'pathLength="100" stroke-dasharray="100 100" stroke-dashoffset="100" class="g-strand"')}</g>` + K('g-arm', S('M0 0L-84 30', '#d9dfe8', 8) + R(-98, 22, 24, 17, '#ff6b4a', 3), 'translate(334 206)') + C(334, 206, 15, '#c3cad4') + C(334, 206, 7, '#7d8694') + X(3, (i) => C(82 + i * 24, 330, 6, '#f1d9a6')),
    set: (e) => void gsap.set(e.$('.g-arm'), { rotation: -28, svgOrigin: '0 0' }),
    act: (e) => {
      const t = e.tl()
      t.to(e.$('.g-arm'), { rotation: 0, duration: 0.6, ease: 'sine.inOut' }).to(e.$('.g-lp'), { scale: 0.14, duration: 7.4, ease: 'none' }, 0.7).to(e.$('.g-arm'), { rotation: 20, duration: 7.4, ease: 'none' }, 0.7).to(e.$('.g-strand'), { attr: { 'stroke-dashoffset': 0 }, duration: 7.4, ease: 'none' }, 0.7)
      snd.sfx('fita-entra', { vol: 0.3 })
      const cello = [131, 165, 196, 220, 196, 175, 165, 131]
      cello.forEach((f, i) => snd.note({ f, type: 'sawtooth', dur: 0.86, vol: 0.026, at: 0.8 + i * 0.9, attack: 0.16 }))
      ;[523, 659, 784, 0, 698, 659, 0, 587, 523, 494, 0, 440, 523, 587, 659, 523].forEach((f, i) => f && snd.note({ f, type: 'triangle', dur: 0.6, vol: 0.035, at: 0.8 + i * 0.45, attack: 0.003 }))
      for (let i = 0; i < 9; i++) snd.hush({ f: 5400, q: 3, dur: 0.02, vol: 0.03, at: 0.7 + i * 0.83 })
    },
  },
  {
    id: 'torch', src: 'log', tier: 2, name: x('A torch and six lenses', 'Uma lanterna e seis lentes'),
    pack: { form: 'box', c: ['#f4f0e6', '#33262e', '#ff6b4a'], art: R(-54, -13, 66, 26, '#33262e', 6) + P('M12 -20H28V20H12z', '#33262e') + P('M30 -16L62 -34V34L30 16z', '#ffd92e'), word: X(6, (i) => C(-50 + i * 20, 0, 8, LENS[i][0])) },
    is: x('A cheap plastic torch and six coloured lenses. It took them an hour to find out what it was for.', 'Uma lanterna barata de plástico e seis lentes coloridas. Levaram uma hora para descobrir para que servia.'),
    verb: [x('Shine the red one on your face', 'Apontar a vermelha para o rosto'), x('Orange lens', 'Lente laranja'), x('Yellow lens', 'Lente amarela'), x('Green lens', 'Lente verde'), x('Blue lens', 'Lente azul'), x('Purple lens', 'Lente roxa')],
    wow: LENS.map(([, [en, pt]], i) => (i === 5 ? x('Grape. They took it all apart: ordinary plastic, through and through.', 'Uva. Desmontaram tudo: plástico comum, de ponta a ponta.') : i ? x(`${en[0].toUpperCase()}${en.slice(1)}.`, `${pt[0].toUpperCase()}${pt.slice(1)}.`) : x('Cherry. The light has a taste. You can feel it on the tongue.', 'Cereja. A luz tem gosto. Dá para sentir na língua.'))),
    inside: () => plate(168) + LENS.map(([c], i) => K(`g-l g-l${i}`, C(0, 0, 21, dk(c, 0.3)) + C(0, -2, 18, c) + P('M-11 -8Q-4 -18 8 -14', 'none').replace('/>', ' stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity=".7"/>'), `translate(${84 + i * 46} 336)`)).join('') + K('g-ray', P('M0 -26L-250 -150V130L0 26z', '#ffffff'), 'translate(216 206)') + K('g-body', R(0, -26, 128, 52, '#33262e', 9) + X(5, (i) => R(40 + i * 14, -26, 5, 52, '#5c4a55')) + P('M4 -26L-26 -40V40L4 26z', '#4a3a44') + R(58, -36, 30, 13, '#ff6b4a', 5) + `<g class="g-glass">${E(-27, 0, 8, 38, '#fff6cf')}</g>`, 'translate(232 206)'),
    hide: '.g-ray',
    act: (e) => {
      const c = LENS[e.n][0]
      const t = e.tl()
      if (e.n) t.to(e.$(`.g-l${e.n - 1}`), { y: 0, x: 0, scale: 1, scaleX: 1, duration: 0.3 }, 0)
      t.to(e.$(`.g-l${e.n}`), { x: 205 - (84 + e.n * 46), y: -130, scale: 1.75, scaleX: 0.42, duration: 0.45, ease: 'power2.inOut' }, 0).to(e.$('.g-ray'), { opacity: 0, duration: 0.1 }, 0).set(e.$('.g-ray path'), { attr: { fill: c } }, 0.4).to(e.$('.g-ray'), { opacity: 0.62, duration: 0.2 }, 0.46)
      e.room.veil(c, 0.3, 2.4)
      snd.sfx('botao', { at: 0.4, vol: 0.4 }); snd.note({ f: [523, 587, 659, 784, 880, 1047][e.n], dur: 0.5, vol: 0.05, at: 0.46, type: 'triangle' })
    },
  },
  {
    id: 'mini', src: 'log', tier: 2, name: x('A copy of itself, in milk chocolate', 'Uma cópia dela mesma, em chocolate'),
    pack: { form: 'box', c: ['#5b2a18', '#ffe9c4', '#e0a13a'], art: G('translate(0 60) scale(.62)', mini(1)), word: W(0, 6, '261', 34, '#ffe9c4') },
    is: x('Fifty-seven centimetres of milk chocolate, with keys that press. It hums.', 'Cinquenta e sete centímetros de chocolate ao leite, com teclas que apertam. E ela zumbe.'),
    verb: [x('Buy something from it', 'Comprar nela'), x('And from that one', 'E naquela'), x('And from that', 'E naquela outra'), x('Again', 'De novo'), x('The last one', 'A última')],
    wow: [x('It sells a smaller one.', 'Ela vende uma menor.'), x('Which sells one smaller still.', 'Que vende outra menor ainda.'), x('It never asks for money.', 'E nem cobra.'), x('You need tweezers now.', 'Agora só com pinça.'), x('The fifth sells a single green sweet. They ate all five machines.', 'A quinta vende uma única bala verde. Comeram as cinco máquinas.')],
    inside: () => plate(170) + K('g-m0', mini(1.12), 'translate(94 350)') + K('g-m1', mini(0.66), 'translate(204 350)') + K('g-m2', mini(0.4), 'translate(276 350)') + K('g-m3', mini(0.24), 'translate(322 350)') + K('g-m4', mini(0.14), 'translate(350 350)') + K('g-m5', C(0, -7, 7, '#3faa3a') + C(-2, -10, 2, '#c5f5b8'), 'translate(369 352)'),
    hide: '.g-m1, .g-m2, .g-m3, .g-m4, .g-m5',
    act: (e) => {
      const from = [94, 204, 276, 322, 350, 369]
      const i = e.n
      e.tl().to(e.$(`.g-m${i}`), { keyframes: [{ rotation: 2.4 }, { rotation: -2.4 }], duration: 0.14, repeat: 4 }, 0).to(e.$(`.g-m${i}`), { rotation: 0, duration: 0.05 }).fromTo(e.$(`.g-m${i + 1}`), { x: from[i] - from[i + 1], scale: 0.3, opacity: 1 }, { x: 0, scale: 1, duration: 0.6, ease: 'back.out(1.8)' })
      const f = 1 + i * 0.42
      ;[0, 0.1, 0.2].forEach((a, k) => snd.note({ f: (620 + k * 90) * f, dur: 0.06, vol: 0.045, at: a }))
      snd.hush({ f: 220 * f, q: 1, dur: 0.12, vol: 0.18 / f, at: 0.62 }); snd.note({ f: 95 * f, to: 60 * f, dur: 0.14, vol: 0.12 / f, at: 0.62 })
    },
  },
  {
    id: 'food', src: 'log', tier: 2, name: x('FOOD', 'FOOD'),
    pack: { form: 'can', c: ['#fbfaf6', '#111111', '#111111'], art: W(0, 26, 'FOOD', 62, '#111111'), word: '' },
    is: x('A thick grey paste. No smell. The label has one word, and nothing else is written anywhere.', 'Uma pasta grossa e cinza. Sem cheiro. O rótulo tem uma palavra, e mais nada escrito em lugar nenhum.'),
    verb: [x('One spoonful', 'Uma colherada')],
    wow: [x('It tastes of nothing. For a while, so does everything else.', 'Não tem gosto de nada. Por um tempo, o resto também não.')],
    inside: () => plate(130) + P('M100 214H300V320Q200 352 100 320z', '#f6f5f0') + W(200, 300, 'FOOD', 74, '#161616') + E(200, 214, 100, 24, '#c9ced4') + E(200, 214, 90, 19, '#8f8f8c') + E(186, 210, 48, 9, '#a5a5a1') + K('g-spoon', S('M0 0L56 -108', '#c3cad4', 12) + E(-6, 12, 22, 14, '#dfe5ea', -20) + `<g class="g-lump" opacity="0">${E(-6, 4, 21, 13, '#9c9c98', -14)}</g>`, 'translate(210 200)'),
    act: (e) => {
      e.tl().to(e.$('.g-spoon'), { y: 16, rotation: -12, duration: 0.4 }).set(e.$('.g-lump'), { opacity: 1 }).to(e.$('.g-spoon'), { y: -110, x: -20, rotation: 14, duration: 0.8 }).to(e.$('.g-lump'), { opacity: 0, duration: 0.1 }, '+=.1').to(e.$('.g-spoon'), { y: 0, x: 0, rotation: 0, duration: 0.7 })
      e.room.grey(9)
      snd.sfx('metal', { vol: 0.25 }); snd.hush({ f: 200, q: 0.8, dur: 0.24, vol: 0.12, at: 0.3 }); snd.note({ f: 220, dur: 2.4, vol: 0.03, at: 1.2, attack: 0.4 })
    },
  },
  {
    id: 'notsay', src: 'log', tier: 2, name: x('Not Gonna Say', 'Not Gonna Say'),
    pack: { form: 'can', c: ['#ff7f50', '#2a1020', '#ffe7c2'], art: C(0, -6, 48, '#ffe7c2') + C(-17, -16, 6, '#2a1020') + C(17, -16, 6, '#2a1020') + S('M-24 14H24M-20 6l8 16M-6 6l8 16M8 6l8 16', '#2a1020', 6), word: W(0, 6, 'NOT GONNA SAY', 28, '#2a1020') },
    is: x('Not gonna say.', 'Prefiro não dizer.'),
    verb: [x('Drink it', 'Beber')],
    wow: [x('And how was it? Not gonna say.', 'E como era? Prefiro não dizer.')],
    inside: () => plate(110) + K('g-can', P('M132 128Q200 148 268 128V334Q200 360 132 334z', '#ff7f50') + E(200, 128, 68, 16, '#d9dfe8') + E(204, 128, 26, 7, '#2a1020') + C(200, 232, 50, '#ffe7c2') + `<g class="g-eyes">${C(182, 222, 6, '#2a1020') + C(218, 222, 6, '#2a1020')}</g>` + S('M174 252H226M178 244l8 16M194 244l8 16M210 244l8 16', '#2a1020', 6) + R(144, 156, 11, 160, '#ffffff', 5).replace('/>', ' opacity=".45"/>'), 'translate(0 0)'),
    act: (e) => {
      e.tl().to(e.$('.g-eyes'), { x: 9, duration: 0.2 }).to(e.$('.g-eyes'), { x: -9, duration: 0.24 }, '+=.5').to(e.$('.g-eyes'), { x: 0, duration: 0.2 }, '+=.5')
      snd.fizz(0.7); snd.note({ f: 210, to: 190, dur: 0.18, vol: 0.06, at: 0.8, type: 'triangle' }); snd.note({ f: 180, to: 150, dur: 0.26, vol: 0.06, at: 1.02, type: 'triangle' })
    },
  },
  {
    id: 'fractal', src: 'log', tier: 2, name: x('Fractal Flakes', 'Fractal Flakes'),
    pack: { form: 'box', c: ['#1f6fb0', '#fff3c9', '#ff8a2a'], art: G('scale(.62)', C(0, 0, 72, '#f2b34a') + flake(62, 1)), word: W(0, 8, 'FRACTAL FLAKES', 31, '#fff3c9') },
    is: x('Corn flakes with a pattern pressed into each one. A small note asks you to eat only one.', 'Flocos de milho com um desenho gravado em cada um. Um bilhete pede para comer só um.'),
    verb: [x('Drop one in water', 'Pôr um na água')],
    wow: [x('It grows until it is as big as a stomach. Whoever ate one stayed full for eight hours.', 'Ele cresce até ficar do tamanho de um estômago. Quem comeu um passou oito horas estufado.')],
    inside: () => plate(150) + P('M118 180H282L270 340H130z', '#d8f0f6') + P('M122 220H278L270 340H130z', '#93d2e6') + S('M118 180H282', '#ffffff', 7) + K('g-flake', C(0, 0, 72, '#d98f2b') + C(-3, -4, 68, '#f7bf5a') + flake(60, 2), 'translate(200 262)'),
    hide: '.g-flake',
    act: (e) => {
      e.tl().fromTo(e.$('.g-flake'), { y: -190, scale: 0.16, opacity: 1 }, { y: 0, duration: 0.6, ease: 'power2.in' }).to(e.$('.g-flake'), { scale: 2.1, rotation: 60, duration: 3, ease: 'steps(9)' }).to(e.$('.g-flake'), { scale: 1.95, duration: 0.4, ease: 'elastic.out(1,.5)' })
      snd.sfx('agua', { at: 0.55, vol: 0.4 })
      for (let i = 0; i < 9; i++) (snd.note({ f: 180 * 1.18 ** i, dur: 0.18, vol: 0.05, at: 0.7 + i * 0.33, type: 'triangle' }), snd.hush({ f: 1800, q: 1, dur: 0.05, vol: 0.1, at: 0.7 + i * 0.33 }))
    },
  },

  // ---------------------------------------------------------------- better left closed
  {
    id: 'cookie', src: 'log', tier: 3, name: x('Conceptual Cookie', 'Conceptual Cookie'),
    pack: { form: 'box', c: ['#e9f0f4', '#3a4a57', '#cfdbe3'], art: R(-46, -34, 92, 68, 'none', 8).replace('/>', ' stroke="#9fb1bf" stroke-width="4" stroke-dasharray="10 9"/>') + W(0, 14, '?', 52, '#b9c8d3'), word: S('M-46 0H46', '#b9c8d3', 6, 'stroke-dasharray="14 9"') },
    is: x('A plastic box with no way in. There is a button on it. There is no button on it. You know exactly where it is.', 'Uma caixa de plástico sem abertura. Tem um botão. Não tem botão nenhum. Você sabe exatamente onde ele está.'),
    verb: [x('Think of pressing it', 'Pensar em apertar')],
    wow: [x('There is a cookie. Where, nobody agrees: each camera shows it being eaten at a different time.', 'Existe um biscoito. Onde, ninguém concorda: cada câmera mostra ele sendo comido em outra hora.')],
    inside: () => plate(150) + R(92, 176, 216, 164, '#dfeaf1', 14) + P('M92 190Q92 176 106 176H190L92 300z', '#ffffff').replace('/>', ' opacity=".7"/>') + R(92, 176, 216, 164, 'none', 14).replace('/>', ' stroke="#a9bac7" stroke-width="5"/>') + `<g class="g-idea">${R(168, 226, 64, 11, 'none', 5).replace('/>', ' stroke="#8ea3b3" stroke-width="3" stroke-dasharray="6 6"/>') + C(200, 282, 22, 'none').replace('/>', ' stroke="#8ea3b3" stroke-width="3" stroke-dasharray="6 6"/>')}</g>` + X(4, (i) => K(`g-ck g-ck${i}`, C(0, 0, 40, '#b8743a') + C(-2, -3, 37, '#dba05e') + X(6, (k) => C(-20 + ((k * 23) % 42), -20 + ((k * 17) % 40), 5, '#4a2413')) + (i % 2 ? C(38, -14, 17, '#f59ac0') + C(24, -36, 12, '#f59ac0') : ''), `translate(${[118, 288, 90, 200][i]} ${[96, 112, 240, 250][i]})`)),
    hide: '.g-ck',
    act: (e) => {
      const t = e.tl().to(e.$('.g-idea'), { opacity: 0.2, duration: 0.3 })
      e.all('.g-ck').forEach((c, i) => t.fromTo(c, { opacity: 0, scale: 0.8 }, { opacity: 0.85, scale: 1, duration: 0.5 }, 0.4 + i * 0.5).to(c, { opacity: i === 3 ? 0.5 : 0.14, duration: 0.8 }, 1.2 + i * 0.5))
      ;[660, 660, 660, 660].forEach((f, i) => snd.note({ f, dur: 0.6, vol: 0.035, at: 0.4 + i * 0.5, attack: 0.2 }))
      snd.crunch(2.6)
    },
  },
  {
    id: 'other-air', src: 'file', tier: 3, name: x('A tall thin can', 'Uma lata alta e fina'),
    pack: { form: 'tube', c: ['#ff7a1a', '#fff4d6', '#d9dfe8'], art: C(0, -8, 38, '#fff4d6') + S('M-20 -28L20 12M20 -28L-20 12', '#d1321f', 10) + S('M-12 44q12 -12 24 0', '#fff4d6', 6), word: write('else', 9, 4, 21, '#fff4d6', 2.8) },
    is: x('It was never meant to meet this air.', 'Nunca foi feita para encontrar este ar.'),
    verb: [x('Step back', 'Dar um passo para trás')], wow: [x('', '')],
    inside: () => '', act: () => {},
  },
]
