// SCP-002: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '002', contain: 'euclid', origin: 'ours',
    why: {
      disrupt: x('From about twenty metres, it can already confuse what a person perceives.', 'A uns vinte metros, já pode confundir o que a pessoa percebe.'),
      risk: x('Whoever goes in may vanish, and then the room has new furniture.', 'Quem entra pode sumir, e depois a sala tem móveis novos.'),
    },
  },
  button: 's:M3 4h18v16H3z;f:M6 11h2.4v3h7.2v-3H18v6.5H6z',
  ink: '#b4655a',
}
