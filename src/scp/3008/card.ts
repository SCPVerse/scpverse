// SCP-3008: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '3008', contain: 'euclid', disrupt: 'keneq', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('There are enough people trapped inside to fill more than twenty towns.', 'Há gente presa lá dentro em número suficiente para mais de vinte vilas.'),
      risk: x('The staff attack at night, and only 14 people have managed to leave since the Foundation arrived.', 'Os funcionários atacam à noite, e só 14 pessoas conseguiram sair desde que a Fundação chegou.'),
    },
  },
  button: 'f#f3c94b:M2 2h10l10.500 10.500-10 10L2 12z;d:7,7,1.900',
  ink: '#3b2a55',
}
