// SCP-109: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '109', name: { en: 'Infinite Canteen', 'pt-BR': 'Cantil Infinito' }, link: { id: '294', why: { en: 'The other place in the Site where nobody goes thirsty.', 'pt-BR': 'O outro lugar do Sítio onde não se passa sede.' } }, cls: 'euclid', author: 'Proxtown', route: '/scp/109', site: 's19', signal: { en: 'SIGNAL: water falling into a bucket, for hours', 'pt-BR': 'SINAL: água caindo num balde, há horas' }, hook: { en: 'An old army canteen that stays nearly full, however long it is held upside down.', 'pt-BR': 'Um cantil antigo do exército que continua quase cheio, por mais tempo que fique virado.' } },
  room: { floor: 'near', act: x('Turn it over and see who gives up first', 'Vire o cantil e veja quem cansa primeiro'), line: x('An old canteen, two guards who bet you can’t empty it, and a drain', 'Um cantil antigo, dois guardas que duvidam que você esvazie e um ralo') },
  care: {},
}
