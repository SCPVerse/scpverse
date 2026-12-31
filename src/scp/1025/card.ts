// SCP-1025: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1025', contain: 'safe', struck: 'keter', disrupt: 'vlam', risk: 'caution', origin: 'ours',
    why: {
      disrupt: x('It affected the readers and the small team that watched them.', 'Afetou os leitores e a pequena equipe que os observava.'),
      risk: x('The people who read it coughed and felt mild aches.', 'Quem leu tossiu e sentiu dores leves.'),
    },
  },
  button: 'f:M4 2h16v20H4z;h:M10.500 6.500h3v3.500H17v3h-3.500v3.500h-3V13H7v-3h3.500z',
  ink: '#2e7559',
}
