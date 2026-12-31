// SCP-895: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: {
    id: '895',
    name: { en: 'Camera Disruption', 'pt-BR': 'Interferência nas Câmeras' },
    link: { id: '173', why: { en: 'Another one that cameras cannot be trusted with.', 'pt-BR': 'Outro em que não dá para confiar na câmera.' } },
    cls: 'euclid',
    author: 'Aelanna',
    route: '/scp/895',
    site: null,
    loc: [51.6, 10.2],
    signal: { en: 'SIGNAL: a camera showing a room that is not there', 'pt-BR': 'SINAL: câmera mostrando uma sala que não existe' },
    hook: {
      en: 'The coffin is empty. Only the camera disagrees.',
      'pt-BR': 'O caixão está vazio. Só a câmera discorda.',
    },
  },
  room: { floor: 'far', act: x('Look through the glass', 'Olhe pelo vidro'), line: x('A closed coffin. Through the glass there is nothing wrong with it', 'Um caixão fechado. Pelo vidro, não há nada de errado com ele') },
  care: { stop: ['horror'], line: ['death'] },
}
