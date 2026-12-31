// SCP-1440: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1440', name: { en: 'The Old Man from Nowhere', 'pt-BR': 'O Velho de Lugar Nenhum' }, link: { id: '1437', why: { en: 'Another place where things from very far away end up.', 'pt-BR': 'Outro lugar aonde chegam coisas de muito longe.' } }, cls: 'keter', author: 'Dmatix', route: '/scp/1440', site: null, signal: { en: 'SIGNAL: a bus station at night, two people playing cards', 'pt-BR': 'SINAL: uma rodoviária de madrugada, duas pessoas jogando cartas' }, hook: { en: 'An old man who once won at cards. Everything people make breaks around him, except what he carries.', 'pt-BR': 'Um velho que um dia ganhou no baralho. Tudo o que é feito por gente quebra perto dele, menos o que ele carrega.' } },
  room: { floor: 'far', act: x('Play cards with the old man', 'Jogue cartas com o velho'), line: x('Three cards each, at a bus station counter, against somebody who cheats', 'Três cartas para cada um, no balcão da rodoviária, contra alguém que rouba') },
  care: { line: ['sad'] },
}
