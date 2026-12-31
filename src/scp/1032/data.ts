// SCP-1032: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1032', name: { en: 'The Prediction Clock', 'pt-BR': 'O Relógio das Previsões' }, link: { id: '871', why: { en: 'Another thing that always arrives on time. This one can be eaten.', 'pt-BR': 'Outra coisa que sempre chega na hora. Esta dá para comer.' } }, cls: 'euclid', author: 'MrAesthetics, rewritten by Photosynthetic', route: '/scp/1032', site: null, loc: [50.1, 14.4], signal: { en: 'SIGNAL: twenty-six ticks that never agree, and one that stops', 'pt-BR': 'SINAL: vinte e seis tiques que nunca se acertam, e um que para' }, hook: { en: 'An alarm clock with 26 hands. One of them may be about something of yours.', 'pt-BR': 'Um despertador com 26 ponteiros. Um deles pode falar de algo seu.' } },
  room: { floor: 'near', act: x('Put the lens on a hand', 'Encoste a lupa num ponteiro'), line: x('An alarm clock with 26 hands. None of them tells the time', 'Um despertador com 26 ponteiros. Nenhum mostra as horas') },
  care: {},
}
