import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A sea animal thousands of kilometres long. A group of islands in the South Atlantic is only the part of its back that stays above the water.', 'Um animal marinho com milhares de quilômetros de comprimento. Um grupo de ilhas no Atlântico Sul é só a parte das costas dele que fica fora da água.'),
  ours: x('The chalk, Nair, the place and the shapes you see are SCPVerse creations. The article never describes the whole animal.', 'O giz, a Nair, o lugar e as formas que você vê são criação do SCPVerse. A ficha nunca descreve o animal inteiro.'),
  lay: 'full',
  at: '50% 50%',
}
