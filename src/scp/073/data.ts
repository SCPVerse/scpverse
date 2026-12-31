// SCP-073: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '073', name: { en: '“Cain”', 'pt-BR': '“Caim”' }, link: { id: '105', why: { en: 'She lives at the same Site, and there is also something she may not hold.', 'pt-BR': 'Ela mora no mesmo Sítio, e também tem uma coisa que não pode segurar.' } }, cls: 'euclid', author: 'Kain Pathos Crow', route: '/scp/073', site: null, loc: [40.7, -74.0], signal: { en: 'SIGNAL: a dry flower bed, and a man apologising to the gardener', 'pt-BR': 'SINAL: um canteiro seco, e um homem pedindo desculpas ao jardineiro' }, hook: { en: 'Paper turns to dust in his hand. He remembers every word that was on it.', 'pt-BR': 'O papel vira pó na mão dele. Ele se lembra de cada palavra.' } },
  room: { floor: 'near', act: x('Hand him a note', 'Entregue um bilhete a ele'), line: x('Paper turns to dust in his hand, and he remembers every word', 'O papel vira pó na mão dele, e ele lembra de cada palavra') },
  care: {},
}
