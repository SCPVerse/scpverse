// SCP-005: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '005', name: { en: 'Skeleton Key', 'pt-BR': 'Chave Mestra' }, link: { id: '914', why: { en: 'Another machine-made thing that does more than it should.', 'pt-BR': 'Outra coisa de metal que faz mais do que devia.' } }, cls: 'safe', author: 'Unknown Author', route: '/scp/005', site: null, signal: { en: 'SIGNAL: something small and brass, turning over by itself on a tray', 'pt-BR': 'SINAL: uma coisa pequena de latão, virando sozinha numa bandeja' }, hook: { en: 'Opens nearly any lock. A disguised one beats it half the time.', 'pt-BR': 'Abre quase qualquer fechadura. Disfarçada, a fechadura vence metade das vezes.' } },
  room: { floor: 'near', act: x('Find what is a lock in here', 'Ache o que é fechadura aqui'), line: x('A key that opens anything, once the hand holding it knows what to open', 'Uma chave que abre qualquer coisa, quando a mão que a segura sabe o que abrir') },
  care: {},
}
