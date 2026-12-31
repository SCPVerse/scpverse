// SCP-169: in the lists of the site. This file comes with the first visit of everybody: only what the lists need.
import type { Data } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const data: Data = {
  scp: { id: '169', name: { en: 'The Leviathan', 'pt-BR': 'O Leviatã' }, link: { id: '3000', why: { en: 'Another one in the sea that is far longer than anybody has seen.', 'pt-BR': 'Outro que vive no mar e é bem mais comprido do que já se viu.' } }, cls: 'keter', author: 'Unknown Author', route: '/scp/169', site: null, loc: [-56.4, -44.6], place: { en: 'some islands in the South Atlantic', 'pt-BR': 'umas ilhas no Atlântico Sul' }, signal: { en: 'SIGNAL: a tremor every three months, and islands that are not where the map says', 'pt-BR': 'SINAL: um tremor a cada três meses, e ilhas fora do lugar do mapa' }, hook: { en: 'There is a crack in the rock under your feet. Follow it and see how far it goes.', 'pt-BR': 'Tem uma fenda na pedra embaixo do seu pé. Siga e veja até onde ela vai.' } },
  room: { floor: 'far', act: x('Follow the crack with chalk', 'Siga a fenda com giz'), line: x('Islands that move, because they are part of an animal', 'Ilhas que andam, porque são parte de um bicho') },
  care: { line: ['deep'] },
}
