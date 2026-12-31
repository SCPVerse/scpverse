// SCP-1281: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '1281', name: { en: 'The Harbinger', 'pt-BR': 'O Arauto' }, link: { id: '1342', why: { en: 'Another message from people who knew they were ending.', 'pt-BR': 'Outro recado de um povo que sabia que ia acabar.' } }, cls: 'safe', author: 'DrEverettMann', route: '/scp/1281', site: null, loc: [68.4, -133.7], place: { en: 'beyond the planets, in the Kuiper belt', 'pt-BR': 'depois dos planetas, no Cinturão de Kuiper' }, signal: { en: 'SIGNAL: faint lights out past the planets, and they answer to radio', 'pt-BR': 'SINAL: luzes fracas depois dos planetas, e elas respondem a rádio' }, hook: { en: 'It is broken, very far from home, and has a message to give.', 'pt-BR': 'Está quebrada, muito longe de casa, e tem um recado para dar.' } },
  room: { floor: 'far', act: x('Let go of the button and wait', 'Solte o botão e espere'), line: x('Somebody very far from home has a message to give', 'Alguém muito longe de casa tem um recado para dar') },
  care: { line: ['sad', 'death'] },
}
