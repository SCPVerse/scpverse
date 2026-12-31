import './front.css'
import type { Front } from '../../ui/front'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An iron door under the Tower of London. Behind it is a city with only four colours, where whoever goes in gets a mask that only comes off on the way out.', 'Uma porta de ferro debaixo da Torre de Londres. Atrás dela há uma cidade de só quatro cores, onde quem entra ganha uma máscara que só sai na hora de ir embora.'),
  ours: x('Nilce, the people, what they say, the city as you see it and the ending are SCPVerse creations. The harshest parts of the file were left out.', 'Nilce, as pessoas, as falas, a cidade como aparece aqui e o fim são criação do SCPVerse. As partes mais pesadas da ficha ficaram de fora.'),
  lay: 'side',
  at: '50% 0%',
}
