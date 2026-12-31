// SCP-2295: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '2295', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It wakes for one patient at a time, less than two metres away.', 'Acorda para um paciente por vez, a menos de dois metros.'),
      risk: x('It only heals.', 'Tudo o que faz é curar.'),
    },
  },
  button: 'c:5.500,5.500,3.400;c:18.500,5.500,3.400;c:12,13,9;f#e98bb0:M13 6.500h6v6h-6z;d:8.500,11.500,1.300;l:M8.500 16.500q3.500 3.500 7 0',
  ink: '#c2577f',
}
