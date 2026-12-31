import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A cardboard box painted silver, empty for whoever lifts the lid. Sometimes it opened by itself, and hundreds of paper dragons flew out to play.', 'Uma caixa de papelão pintada de prata, vazia para quem levanta a tampa. Às vezes ela se abria sozinha, e centenas de dragões de papel saíam voando para brincar.'),
  ours: x('The bright room, what happens with the box here and the ending are SCPVerse creations. The messages are told in our words, and the harsher parts of the file are softened.', 'A sala clara, o que acontece com a caixa aqui e o fim são criação do SCPVerse. Os recados estão contados com as nossas palavras, e as partes mais duras da ficha foram suavizadas.'),
  lay: 'side',
  at: '82% 60%',
}
