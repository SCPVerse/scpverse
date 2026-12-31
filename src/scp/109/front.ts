import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('A US Army canteen from about 1899. However much water comes out, it stays almost full and always weighs the same 3.16 kilos.', 'Um cantil do exército americano, de cerca de 1899. Por mais água que saia, ele continua quase cheio e pesa sempre os mesmos 3,16 quilos.'),
  lay: 'left',
  at: '50% 50%',
}
