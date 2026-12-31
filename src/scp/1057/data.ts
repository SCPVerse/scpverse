// SCP-1057: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1057', name: { en: 'Absence of Shark', 'pt-BR': 'Ausência de Tubarão' }, link: { id: '1867', why: { en: 'Another tank. In that one there is somebody to talk to.', 'pt-BR': 'Outro tanque. Naquele há com quem conversar.' } }, cls: 'safe', author: 'SiriExMachina & Voct', route: '/scp/1057', site: null, loc: [43.4, -8.4], signal: { en: 'SIGNAL: bubbles that stop halfway up', 'pt-BR': 'SINAL: bolhas que param no meio do caminho' }, hook: { en: 'The tank is empty, and it is time for its dinner.', 'pt-BR': 'O tanque está vazio, e está na hora do jantar dele.' } },
  room: { floor: 'near', act: x('Give him his dinner', 'Dê o jantar dele'), line: x('An empty tank that eats fifteen kilos of meat and fish a day', 'Um tanque vazio que come quinze quilos de carne e peixe por dia') },
  care: { stop: ['deep'], line: ['needles', 'death'] },
}
