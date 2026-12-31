// SCP-507: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '507', name: { en: 'Reluctant Dimension Hopper', 'pt-BR': 'Saltador de Dimensões Relutante' }, link: { id: '1437', why: { en: 'A hole that receives what other worlds drop. He is what they send back.', 'pt-BR': 'Um buraco que recebe o que outros mundos deixam cair. Ele é o que os mundos devolvem.' } }, cls: 'safe', author: 'PennywiseTheClown', route: '/scp/507', site: null, loc: [39.1, -94.6], signal: { en: 'SIGNAL: half a sentence, and an empty chair', 'pt-BR': 'SINAL: meia frase, e uma cadeira vazia' }, hook: { en: 'He vanishes in the middle of a word and comes back to finish it.', 'pt-BR': 'Ele some no meio de uma palavra e volta para terminar.' } },
  room: { floor: 'near', act: x('Fasten something to him', 'Prenda alguma coisa nele'), line: x('Lunch with a man who may vanish before dessert', 'Almoço com um homem que pode sumir antes da sobremesa') },
  care: {},
}
