// SCP-063: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '063', name: { en: 'The World’s Best TothBrush', 'pt-BR': 'A Melhor Escova de Dete do Mundo' }, link: { id: '106', why: { en: 'An old man who goes through walls with no brush, and leaves a stain.', 'pt-BR': 'Um velho que atravessa parede sem escova nenhuma, e deixa mancha.' } }, cls: 'safe', author: 'Kain Pathos Crow', route: '/scp/063', site: 's19', signal: { en: 'SIGNAL: bristles on tile, and nothing falling', 'pt-BR': 'SINAL: cerdas no azulejo, e nada caindo' }, hook: { en: 'A toothbrush that wipes out anything not alive. Walls included.', 'pt-BR': 'Uma escova de dentes que apaga o que não está vivo. Parede também.' } },
  room: { floor: 'near', act: x('Brush through the bathroom wall', 'Escove a parede do banheiro'), line: x('A doctor stuck outside, and a toothbrush that has to be used every day', 'Um doutor preso do lado de fora e uma escova que precisa ser usada todo dia') },
  care: {},
}
