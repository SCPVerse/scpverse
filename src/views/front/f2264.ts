import './f2264.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An iron door under the Tower of London. Behind it is a city with only four colours, where whoever goes in gets a mask that only comes off on the way out.', 'Uma porta de ferro debaixo da Torre de Londres. Atrás dela há uma cidade de só quatro cores, onde quem entra ganha uma máscara que só sai na hora de ir embora.'),
  lay: 'side',
  at: '50% 0%',
}
