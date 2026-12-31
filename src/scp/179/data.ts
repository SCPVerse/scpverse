// SCP-179: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '179', name: { en: 'Sauelsuesor', 'pt-BR': 'Sauelsuesor' }, link: { id: '1342', why: { en: 'Another good night sent into space, with nobody sure that it was heard.', 'pt-BR': 'Outro recado mandado ao espaço, sem saber se alguém ouviu.' } }, cls: 'safe', label: 'Thaumiel', author: 'Dr Reach', route: '/scp/179', site: null, signal: { en: 'SIGNAL: an arm that has not come down since the 1940s', 'pt-BR': 'SINAL: um braço que não baixa desde os anos 1940' }, hook: { en: 'She stands near the Sun and points at whatever is coming.', 'pt-BR': 'Ela fica perto do Sol e aponta para o que vem vindo.' } },
  room: { floor: 'far', act: x('Follow her arm', 'Siga o braço dela'), line: x('She stands near the Sun and points at whatever is coming', 'Ela fica perto do Sol e aponta para o que vem vindo') },
  care: {},
}
