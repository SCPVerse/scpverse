// SCP-018: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '018', contain: 'euclid', disrupt: 'keneq', risk: 'warning', origin: 'ours', why: { disrupt: x('Loose, it crossed one city for several days, breaking things as it went.', 'Solta, passou vários dias por uma cidade, quebrando coisas pelo caminho.'), risk: x('At rest it is a rubber ball. At over 100 km/h it hurt five people.', 'Parada, é uma bola de borracha. A mais de 100 km/h, feriu cinco pessoas.') } },
  button: 's:M2 21q1.500-8 6-8t4 8;c#f0301f:16,7,5',
  ink: '#f0301f',
}
