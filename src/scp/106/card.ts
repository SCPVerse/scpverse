// SCP-106: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '106', contain: 'keter', disrupt: 'keneq', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('Walls do not stop it, and it has already escaped several times.', 'Paredes não o seguram, e ele já escapou várias vezes.'),
      risk: x('Its touch rots the body, and an agent it gave back lived for only an hour.', 'O toque dele apodrece o corpo, e um agente que ele devolveu só viveu uma hora.'),
    },
  },
  button: 'f:M3 3h18v18H3z;h:M8 7q6-3 8.500 1.500Q18 15 14 17.500q-6 1.500-7-3.500 0-4 1-7z;c#a9672f:17.500,18.500,1.500;c#a9672f:6,5.500,1.200',
  ink: '#4a3a2c',
}
