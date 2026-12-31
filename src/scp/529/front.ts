import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A small grey tabby called Josie. Her body ends at the ribs, in a straight black cut, and she walks and purrs as if the other half were there.', 'Uma gata pequena, cinza e tigrada, que chamam de Josie. O corpo dela acaba nas costelas, num corte preto e reto, e ela anda e ronrona como se a outra metade estivesse ali.'),
  lay: 'side',
  at: '90% 50%',
}
