// SCP-1342: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1342', name: { en: 'To the Makers of Music', 'pt-BR': 'Aos que fazem música' }, link: { id: '5000', why: { en: 'Another recording from people who already know how it ends.', 'pt-BR': 'Outra gravação de quem já sabe como termina.' } }, cls: 'euclid', author: 'FlameShirt', route: '/scp/1342', site: 's15', signal: { en: 'SIGNAL: a hum on a gold record, and a star that stays quiet', 'pt-BR': 'SINAL: um zumbido num disco de ouro e uma estrela que não responde' }, hook: { en: 'We sent a golden record to the stars. Another one came in reply.', 'pt-BR': 'Mandamos um disco de ouro para as estrelas. Recebemos outro de resposta.' } },
  room: { floor: 'far', act: x('Turn the record slowly', 'Gire o disco devagar'), line: x('A copy of one of our probes, sent back by those who heard it', 'Uma cópia de uma sonda nossa, mandada de volta por quem a escutou') },
  care: { stop: ['genocide'], hush: true, line: ['war', 'sad'] },
}
