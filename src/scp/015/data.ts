// SCP-015: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '015', name: { en: 'Pipe Nightmare', 'pt-BR': 'Pesadelo de Canos' }, link: { id: '184', why: { en: 'Another thing that makes a building grow from the inside.', 'pt-BR': 'Outra coisa que faz um prédio crescer por dentro.' } }, cls: 'euclid', author: 'Dr Gears', route: '/scp/015', site: null, loc: [40.4, -80], signal: { en: 'SIGNAL: three knocks inside a wall, in a building with no plumbing', 'pt-BR': 'SINAL: três batidas dentro da parede, num prédio sem encanamento' }, hook: { en: 'A warehouse full of pipes that seem to grow while no one is looking.', 'pt-BR': 'Um galpão cheio de canos que parecem crescer quando ninguém olha.' } },
  room: { floor: 'far', act: x('Put your hand on a pipe and listen', 'Encoste a mão num cano e escute'), line: x('A warehouse full of pipes that seem to grow while no one is looking', 'Um galpão cheio de canos que parecem crescer quando ninguém olha') },
  care: { line: ['rats', 'insects', 'death', 'closed'] },
}
