// SCP-1313: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1313', name: { en: 'Solve for Bear', 'pt-BR': 'Resolva para Urso' }, link: { id: '055', why: { en: 'Another one that nobody is allowed to know all of.', 'pt-BR': 'Mais uma coisa que ninguém pode saber inteira.' } }, cls: 'keter', author: 'MaliceAforethought', route: '/scp/1313', site: null, loc: [52.06, -2.72], signal: { en: 'SIGNAL: a brown bear beside a finished sum, very far from any woods', 'pt-BR': 'SINAL: uma ursa-parda ao lado de uma conta pronta, muito longe do mato' }, hook: { en: 'A sum in elementary algebra. The answer is one live brown bear.', 'pt-BR': 'Uma conta de álgebra elementar. A resposta é uma ursa-parda viva.' } },
  room: { floor: 'near', act: x('Leave the line blank', 'Deixe a linha em branco'), line: x('A sum in algebra. The answer has fur', 'Uma conta de álgebra. A resposta tem pelo') },
  care: {},
}
