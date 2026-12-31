// SCP-106: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '106',
    name: { en: 'The Old Man', 'pt-BR': 'O Velho' },
    link: { id: '096', why: { en: 'Another one that no door stops.', 'pt-BR': 'Outro que porta nenhuma segura.' } },
    cls: 'keter',
    author: 'Dr Gears',
    route: '/scp/106',
    site: null,
    loc: [50.4, 30.5],
    signal: { en: 'SIGNAL: rust spreading on a wall that was painted today', 'pt-BR': 'SINAL: ferrugem se espalhando numa parede pintada hoje' },
    hook: { en: 'He walks through walls and leaves rust behind.', 'pt-BR': 'Ele atravessa paredes e deixa ferrugem por onde passa.' },
  },
  room: { floor: 'keter', act: x('Clean the wall', 'Limpe a parede'), line: x('The page rusts where you touch it, and there is somewhere underneath', 'A página enferruja onde você encosta, e existe um lugar embaixo dela') },
  care: { stop: ['horror', 'chase', 'dark', 'flashes'], line: ['death'] },
}
