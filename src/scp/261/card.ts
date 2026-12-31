// SCP-261: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '261', contain: 'safe', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('The worst item it ever sold hurt several people in the room, and went no further.', 'O pior produto que já vendeu feriu várias pessoas na sala, e não passou dali.'),
      risk: x('It is nearly always just a snack, but one can exploded and killed two researchers.', 'Quase sempre é só um lanche, mas uma lata explodiu e matou dois pesquisadores.'),
    },
  },
  button: 'f:M4 1.500h16v21H4z;h:M6.500 4.500H14v10H6.500zM16 5h2v2h-2zM16 8.500h2v2h-2zM7 17h10v3H7z;c#ff5a93:8.700,7,1.200;c#ffd24a:11.800,7,1.200;c#6fd0c0:8.700,11.500,1.200;c#ff5a93:11.800,11.500,1.200',
  ink: '#c2185b',
}
