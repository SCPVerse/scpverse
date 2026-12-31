// SCP-529: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '529', name: { en: 'Josie the Half-Cat', 'pt-BR': 'Josie, a Meia Gata' }, link: { id: '999', why: { en: 'Another one that only wants company.', 'pt-BR': 'Outro que só quer companhia.' } }, cls: 'safe', author: 'Unknown Author', route: '/scp/529', site: null, loc: [44.1, -92.5], signal: { en: 'SIGNAL: purring in a corridor, two paws on the floor sensor', 'pt-BR': 'SINAL: ronronar num corredor, duas patas no sensor do piso' }, hook: { en: 'A cat that ends at the ribs and is doing very well.', 'pt-BR': 'Uma gata que acaba nas costelas e passa muito bem.' } },
  room: { floor: 'near', act: x('Stroke her', 'Faça carinho nela'), line: x('A grey cat with no back half. She has not noticed', 'Uma gata cinza sem a metade de trás. Ela não reparou') },
  care: {},
}
