import './front.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An empty space in the shape of a five-metre tiger shark. Reach into it and there is nothing there, but it pushes the water, bites, and makes fifteen kilos of food disappear a day.', 'Um vazio com a forma de um tubarão-tigre de cinco metros. Quem põe a mão ali não acha nada, mas ele empurra a água, morde e faz sumir quinze quilos de comida por dia.'),
  lay: 'wide',
  at: '50% 80%',
}
