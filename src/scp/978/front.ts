import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A red and black instant camera. The photo shows whoever was in front of the lens doing what they wanted to be doing at that moment.', 'Uma câmera instantânea vermelha e preta. A foto mostra quem estava na frente da lente fazendo o que queria estar fazendo naquela hora.'),
  ours: x('Teresa and the people waiting, what they wish for, what happens with their photos and the ending are SCPVerse creations. Some details of the photos come from the file.', 'Teresa e as pessoas na espera, o que elas desejam, o que acontece com as fotos e o fim são criação do SCPVerse. Alguns detalhes das fotos vêm da ficha.'),
  lay: 'wide',
  at: '50% 74%',
}
