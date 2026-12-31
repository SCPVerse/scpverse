// SCP-978: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '978', name: { en: 'Desire Camera', 'pt-BR': 'Câmera dos Desejos' }, link: { id: '105', why: { en: 'Another photograph that shows more than the person who took it expected.', 'pt-BR': 'Outra foto que mostra mais do que esperava quem fotografou.' } }, cls: 'safe', author: 'agatharights', route: '/scp/978', site: null, loc: [52.2, 5.3], place: { en: 'Site-17', 'pt-BR': 'Site-17' }, signal: { en: 'SIGNAL: a click, a small motor, and four people holding a smile', 'pt-BR': 'SINAL: um clique, um motorzinho e quatro pessoas segurando o sorriso' }, hook: { en: 'You photograph them smiling. The picture shows what they wanted to be doing.', 'pt-BR': 'Você fotografa todos sorrindo. A foto mostra o que eles queriam estar fazendo.' } },
  room: { floor: 'near', act: x('Take their picture', 'Tire a foto deles'), line: x('Everyone smiles for the camera. The photo shows what they would rather be doing', 'Todos sorriem para a câmera. A foto mostra o que eles queriam estar fazendo') },
  care: { line: ['sad'] },
}
