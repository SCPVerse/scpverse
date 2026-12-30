import './f1032.css'
import type { Front } from '../../ui/front'
const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })
export const front: Front = {
  what: x('An alarm clock with 26 hands, and none of them tells the time. Each one has a tiny sentence about something in the world, and reaches the top when that thing ends. It has never been wrong.', 'Um despertador com 26 ponteiros, e nenhum mostra as horas. Cada um tem uma frase minúscula sobre alguma coisa do mundo e chega ao alto quando ela acaba. Nunca errou.'),
  ours: x('The guard, her things and many of the lines on the hands are SCPVerse creations. Other lines come from the article. The hours are real: they come from the calendar and from what this browser remembers.', 'A guarda, as coisas dela e muitas das frases dos ponteiros são criação do SCPVerse. Outras frases vêm da ficha. As horas são de verdade: vêm do calendário e do que este navegador lembra.'),
  lay: 'card',
  at: '31% 50%',
}
