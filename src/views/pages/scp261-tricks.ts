// SCP-261: how it answers people who try to be clever. All of these are in Experiment Log 261 Ad De.
import { C, dk, E, G, K, P, R, S, W, X } from './scp261-art'
import { snd, x, type Good } from './scp261-kit'

const plate = (w = 150, y = 352) => E(200, y + 6, w, 20, '#5b1236').replace('/>', ' opacity=".2"/>') + E(200, y, w, 19, '#fffdf6') + E(200, y - 2, w * 0.78, 12, '#e9e2d3')
const PAPERS = ['#ff4f8b', '#ffd23e', '#35b6a6', '#6f8bff', '#ff8a2a', '#ffffff']
export type Trick = 'kernel' | 'voucher' | 'half' | 'confetti'
export const TRICKS: Record<Trick, Good> = {
  kernel: {
    id: 'kernel', src: 'log', tier: 1, name: x('One piece of popcorn', 'Uma pipoca'),
    is: x('One yen, one piece of popcorn. It is fair.', 'Um iene, uma pipoca. É justo.'), verb: [x('Eat it', 'Comer')], wow: [x('Sweet and salty. It is over.', 'Doce e salgada. Acabou.')],
    inside: () => plate(150) + K('g-pop', C(-20, 6, 26, '#fff0c8') + C(20, 10, 24, '#fff8e2') + C(0, -18, 28, '#fffdf4') + C(4, 8, 11, '#efb544') + S('M-28 -4q6 -8 14 -6M8 -30q8 0 12 8', '#ecd9a0', 4), 'translate(200 318)'),
    act: (e) => { e.tl().to(e.$('.g-pop'), { y: -120, duration: 0.45 }).to(e.$('.g-pop'), { scale: 0, duration: 0.12 }); snd.crunch(0.5) },
  },
  voucher: {
    id: 'voucher', src: 'log', tier: 1, name: x('Meal voucher', 'Vale-refeição'),
    is: x('Too many keys at once. It shook, it complained, and it printed this: a meal voucher.', 'Teclas demais de uma vez. Ela tremeu, reclamou e soltou isto: um vale-refeição.'), verb: [x('Turn it over', 'Virar o papel')], wow: [x('It apologises for the inconvenience.', 'Ela pede desculpas pelo transtorno.')],
    inside: (L) => plate(168) + K('g-front', R(-140, -88, 280, 176, '#fff3cd', 6) + R(-128, -76, 256, 152, 'none', 4).replace('/>', ' stroke="#c4452e" stroke-width="5" stroke-dasharray="12 8"/>') + W(0, 4, L === 'en' ? 'MEAL VOUCHER' : 'VALE-REFEIÇÃO', 43, '#c4452e') + W(0, 44, L === 'en' ? 'good for one' : 'vale para um', 27, '#7a2f1c'), 'translate(200 240) rotate(-4)') + K('g-back', R(-140, -88, 280, 176, '#fffaf0', 6) + W(0, -10, L === 'en' ? 'WE APOLOGIZE FOR' : 'PEDIMOS DESCULPAS', 35, '#2a1020') + W(0, 30, L === 'en' ? 'THE INCONVENIENCE' : 'PELO TRANSTORNO', 35, '#2a1020'), 'translate(200 240) rotate(3)'),
    hide: '.g-back',
    act: (e) => { e.tl().to(e.$('.g-front'), { scaleX: 0, duration: 0.22, ease: 'power2.in' }).set(e.$('.g-front'), { opacity: 0 }).fromTo(e.$('.g-back'), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: 0.3, ease: 'back.out(1.6)' }); snd.sfx('papel', { vol: 0.5 }) },
  },
  half: {
    id: 'half', src: 'log', tier: 2, name: x('“Make up your damn mind”', '“Decida logo, caramba”'),
    is: x('You put in more money after it had started. Half of a can comes out, cut from top to bottom, with a frown printed on it.', 'Você pôs mais dinheiro depois que ela já tinha começado. Sai meia lata, cortada de cima a baixo, com uma cara feia estampada.'), verb: [x('Tip it over', 'Virar a lata')], wow: [x('The lemonade stays where it is. Gravity was in the other half.', 'A limonada não sai do lugar. A gravidade ficou na outra metade.')],
    inside: (L) => plate(130) + K('g-can', P('M-6 -112L70 -104V96Q40 112 -6 110z', '#d9dfe8') + P('M-6 -96L70 -90V84Q40 100 -6 98z', '#1a1420') + W(33, -30, L === 'en' ? 'MAKE UP' : 'DECIDA', 25, '#fff') + W(33, -4, L === 'en' ? 'YOUR DAMN' : 'LOGO,', 25, '#fff') + W(33, 22, L === 'en' ? 'MIND' : 'CARAMBA', L === 'en' ? 25 : 22, '#fff') + S('M20 52v6M46 52v6M20 78q13 -14 26 0', '#fff', 5) + `<g class="g-lem">${P('M-6 -84Q-42 -88 -50 -60Q-58 -10 -50 44Q-46 88 -6 92z', '#ffe66b').replace('/>', ' opacity=".9"/>') + C(-26, -30, 5, '#fff8c4') + C(-36, 20, 7, '#fff8c4') + C(-20, 56, 4, '#fff8c4')}</g>`, 'translate(196 240)'),
    act: (e) => { e.tl().to(e.$('.g-can'), { rotation: -96, duration: 0.9, ease: 'back.out(1.3)' }).to(e.$('.g-lem'), { keyframes: [{ x: -7 }, { x: 0 }], duration: 0.5, repeat: 2 }); snd.whoosh(0.5); snd.note({ f: 240, to: 520, dur: 0.6, vol: 0.05, at: 0.6 }) },
  },
  confetti: {
    id: 'confetti', src: 'log', tier: 2, name: x('A grenade, more or less', 'Uma granada, mais ou menos'),
    is: x('You pulled your coin back out by the string. It thought about that for five seconds. This is ticking, and it smells of mint.', 'Você puxou a moeda de volta pelo barbante. Ela pensou nisso por cinco segundos. Isto faz tique-taque e cheira a hortelã.'), verb: [x('Hold it at arm’s length', 'Segurar bem longe')], wow: [x('Confetti, a party horn, and peppermint in everybody’s mouth.', 'Confete, uma língua de sogra, e gosto de hortelã na boca de todo mundo.')],
    inside: () => plate(130) + K('g-nade', R(-48, -58, 96, 132, '#2f8f78', 40) + S('M-46 -14H46M-47 20H47M-18 -56V72M18 -56V72', dk('#2f8f78', 0.3), 5) + R(-22, -84, 44, 30, '#cfd6de', 5) + S('M18 -76Q66 -70 58 -10', '#cfd6de', 10) + C(-40, -78, 15, 'none').replace('/>', ' stroke="#ffd23e" stroke-width="6"/>') + W(0, 22, ':)', 40, '#d9fff2'), 'translate(200 270)'),
    act: (e) => {
      e.tl().to(e.$('.g-nade'), { keyframes: [{ rotation: 5 }, { rotation: -5 }, { rotation: 0 }], duration: 0.3, repeat: 3 }).to(e.$('.g-nade'), { scale: 1.12, duration: 0.2 }).to(e.$('.g-nade'), { scale: 0.7, opacity: 0, duration: 0.14 })
      ;[0, 0.3, 0.6, 0.9].forEach((a) => snd.note({ f: 1500, dur: 0.03, vol: 0.05, at: a }))
      e.after(1.42, () => X(34, (i) => (e.room.air('paper', G(`translate(20 20) rotate(${i * 47})`, i % 3 ? R(-9, -5, 18, 10, PAPERS[i % 6], 1) : S('M-14 0q7 -9 14 0t14 0', PAPERS[i % 6], 5)), [200, 240]), '')))
      snd.hush({ f: 1200, to: 3400, q: 0.6, dur: 0.24, vol: 0.13, at: 1.42, attack: 0.02 }); snd.note({ f: 330, to: 470, dur: 0.7, vol: 0.05, type: 'sawtooth', at: 1.5, attack: 0.03 }); snd.sfx('asas-papel', { at: 1.6, vol: 0.4 })
    },
  },
}
