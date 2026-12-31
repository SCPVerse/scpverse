import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A clockwork machine, with no electronics. What goes into one booth comes out changed in the other: cut up, traded for something alike or improved, by the setting chosen.', 'Uma máquina de relojoaria, sem nada eletrônico. O que entra numa cabine sai mudado na outra: em pedaços, trocado por algo parecido ou melhorado, conforme o ajuste.'),
  lay: 'left',
  ours: x('The picture is from our game: the drawing of the machine and its colours are SCPVerse creations. The gears, the two booths, the knob for the setting and the winding key are in the original.', 'A imagem é do nosso jogo: o desenho da máquina e as cores são criação do SCPVerse. As engrenagens, as duas cabines, o botão de ajuste e a chave de corda estão no original.'),
}
