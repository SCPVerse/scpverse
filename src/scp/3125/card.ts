// SCP-3125: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '3125', contain: 'keter', origin: 'ours',
    why: {
      disrupt: x('Once it fully arrives, it needs four to twelve hours to take over what everyone thinks.', 'Quando chegar inteira, leva de quatro a doze horas para tomar o pensamento de todo mundo.'),
      risk: x('Whoever understands all of it dies, along with those who think alike, and the world forgets that it happened.', 'Quem a entende por inteiro morre, junto com quem pensa parecido, e o mundo esquece que isso aconteceu.'),
    },
  },
  button: 'f:M2 5l9-2 2 15-9 2z;f:M13 5l9 2-2 15-9-2z;l:M4 11l5-3 3 5M14 11l4 2 3-3M18 13l-1 5',
}
