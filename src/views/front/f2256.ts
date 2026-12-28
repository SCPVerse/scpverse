import './f2256.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('Animals more than a kilometre tall that walked on the surface of the sea. Almost nobody could see one, or remember it later.', 'Animais com mais de um quilômetro de altura que andavam em cima do mar. Quase ninguém conseguia ver um deles, nem lembrar depois.'),
  lay: 'left',
  at: '40% 20%',
}
