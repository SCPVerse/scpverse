// SCP-1845: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1845', contain: 'safe', origin: 'ours',
    why: {
      disrupt: x('Today, only inside the closed forest. Before they were caught, their war spread over a huge area and into the region of two cities.', 'Hoje, só dentro da floresta fechada. Antes da captura, a guerra deles tomou uma área enorme e entrou na região de duas cidades.'),
      risk: x('When they were free, they attacked people, and there were deaths. When the fox gave a cry, they all surrendered.', 'Soltos, atacaram pessoas, e houve mortes. Quando a raposa deu um grito, todos se renderam.'),
    },
  },
  button: 'f#f3b53f:M2 20V6l5.500 5.500L12 3l4.500 8.500L22 6v14z',
  ink: '#c0481f',
}
