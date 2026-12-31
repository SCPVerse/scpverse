// SCP-038: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '038', name: { en: 'The Everything Tree', 'pt-BR': 'A Árvore de Tudo' }, link: { id: '500', why: { en: 'The tree can copy its pills, and the copies cure three times in ten.', 'pt-BR': 'A árvore copia os comprimidos dele, e as cópias curam três vezes em dez.' } }, cls: 'safe', author: 'Unknown Author', route: '/scp/038', site: null, place: { en: 'Site-23', 'pt-BR': 'Site-23' }, signal: { en: 'SIGNAL: wood creaking, and something ripe letting go', 'pt-BR': 'SINAL: madeira rangendo, e alguma coisa madura se soltando' }, hook: { en: 'It looks like an apple tree. Hold something against the bark and it grows another one.', 'pt-BR': 'Parece uma macieira. Encoste uma coisa na casca e ela dá outra igual.' } },
  room: { floor: 'near', act: x('Hold something against the bark', 'Encoste alguma coisa na casca'), line: x('A tree that grows another of whatever touches it. Water it with gloves on', 'Uma árvore que dá outro de tudo o que encosta nela. Para regar, só de luva') },
  care: {},
}
