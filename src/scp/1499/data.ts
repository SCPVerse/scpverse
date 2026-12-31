// SCP-1499: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1499', name: { en: 'The Gas Mask', 'pt-BR': 'A máscara de gás' }, link: { id: '093', why: { en: 'Another object that opens onto another land. In that one, the colour chooses which.', 'pt-BR': 'Outro objeto que abre para outra terra. Naquele, é a cor que escolhe qual.' } }, cls: 'safe', author: 'Trasknari', route: '/scp/1499', site: null, loc: [56.9, 24.1], signal: { en: 'SIGNAL: somebody breathing through rubber, on an open radio', 'pt-BR': 'SINAL: alguém respirando dentro da borracha, num rádio aberto' }, hook: { en: 'Seal the mask, count to one, and you are not here any more.', 'pt-BR': 'Vede a máscara, conte até um, e você não está mais aqui.' } },
  room: { floor: 'far', act: x('Put on the mask', 'Ponha a máscara'), line: x('Behind it there are black towers, and the path waits for you', 'Do outro lado dela há torres pretas, e o caminho espera por você') },
  care: { stop: ['horror'], line: ['death'] },
}
