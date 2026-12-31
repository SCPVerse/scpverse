// SCP-120: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '120', name: { en: 'Teleporting Paddling Pool', 'pt-BR': 'Piscina de plástico que teletransporta' }, link: { id: '1437', why: { en: 'Another opening in the floor with somewhere else underneath.', 'pt-BR': 'Outra abertura no chão com outro lugar embaixo.' } }, cls: 'safe', author: 'Unknown author', route: '/scp/120', site: null, loc: [39.5, -98.4], place: { en: 'a guarded building beside a Command site', 'pt-BR': 'um prédio vigiado ao lado de um Comando' }, signal: { en: 'SIGNAL: a pink paddling pool, glowing blue', 'pt-BR': 'SINAL: uma piscina de plástico rosa, com um brilho azul' }, hook: { en: 'Eleven destinations in a fixed order. Five of them have no way back.', 'pt-BR': 'Onze destinos em ordem fixa. De cinco deles não há volta.' } },
  room: { floor: 'near', act: x('Step in with both feet', 'Pise com os dois pés'), line: x('A pink paddling pool that takes one person at a time to the next of eleven places', 'Uma piscina de plástico rosa que leva uma pessoa por vez ao próximo de onze lugares') },
  care: { line: ['death'] },
}
