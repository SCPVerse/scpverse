// SCP-4000: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import { ABOUT4000, HOOK4000 } from './about'
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '4000', name: ABOUT4000, link: { id: '2521', why: { en: 'Another file that minds what is said about it. That one prefers drawings.', 'pt-BR': 'Outra ficha que se importa com o que dizem dela. Aquela prefere desenhos.' } }, cls: 'keter', author: 'PeppersGhost', route: '/scp/4000', site: null, loc: [41.8, -72.7], signal: { en: 'SIGNAL: a fireplace asking questions in an empty house', 'pt-BR': 'SINAL: uma lareira fazendo perguntas numa casa vazia' }, hook: HOOK4000 },
  room: { floor: 'far', act: x('Answer the fire', 'Responda ao fogo'), line: ABOUT4000 },
  care: { stop: ['horror'], line: ['death', 'sad'] },
}
