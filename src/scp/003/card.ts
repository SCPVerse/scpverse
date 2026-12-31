// SCP-003: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '003', contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('Loose and cold, it does not stop growing, and it changes whatever it reaches. Heat still makes it go back.', 'Solta e no frio, ela não para de crescer e transforma o que alcança. O calor ainda a faz voltar.'),
      risk: x('The nine people it wrapped itself around came out with no injury to the body, but badly shaken.', 'As nove pessoas que ela envolveu saíram sem ferimento no corpo, mas muito abaladas.'),
    },
  },
  button: 's:M7 7h10v10H7zM10 7V3M14 7V3M10 21v-4M14 21v-4M7 10H3M7 14H3M21 10h-4M21 14h-4;c:12,12,2.2',
  ink: '#7fae3f',
}
