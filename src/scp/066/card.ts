// SCP-066: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '066', contain: 'euclid', struck: 'safe', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It stays in one box in one room, and what it does reaches whoever is near.', 'Fica numa caixa, numa sala, e o que faz só alcança quem está perto.'),
      risk: x('It has left people deaf, and six seconds are enough for it to start.', 'Já deixou pessoas surdas, e seis segundos bastam para começar.'),
    },
  },
  button: 'o:11,11,8.500;s:M4.500 6q9 1 10.500 12.500M9 3q8.500 3.500 9.500 11M3 13q6 1 8.500 6M18 18q2 3 4.500 2',
  ink: '#7a4aa0',
}
