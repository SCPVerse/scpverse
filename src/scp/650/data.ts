// SCP-650: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '650', name: { en: 'Startling Statue', 'pt-BR': 'A Estátua que Dá Susto' }, link: { id: '173', why: { en: 'Another statue that only moves while nobody looks. That one does mean harm.', 'pt-BR': 'Outra estátua que só se mexe quando ninguém olha. Aquela quer machucar.' } }, cls: 'euclid', author: 'Dr Talson', route: '/scp/650', site: null, loc: [45.5, -73.6], signal: { en: 'SIGNAL: a shadow with its arms up, and not a sound', 'pt-BR': 'SINAL: uma sombra de braços erguidos, e nenhum barulho' }, hook: { en: 'A faceless statue that turns up right behind you while nobody looks.', 'pt-BR': 'Uma estátua sem rosto que aparece atrás de você quando ninguém olha.' } },
  room: { floor: 'near', act: x('Turn your back on it', 'Dê as costas para ela'), line: x('A black statue with no face that has a new pose for you every time you look again', 'Uma estátua preta sem rosto que tem uma pose nova cada vez que você olha de novo') },
  care: { stop: ['dolls'] },
}
