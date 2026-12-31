// SCP-079: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '079', contain: 'euclid', disrupt: 'vlam', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('In 1988 it tried to escape through a phone line, and cutting the call was enough to stop it.', 'Em 1988 tentou fugir pela linha telefônica, e bastou cortar a ligação.'),
      risk: x('Whoever is in the room gets nothing worse than insults.', 'Quem está na sala só recebe insultos.'),
    },
  },
  button: 's:M3 3.500h18v13H3zM7 21h10M9 7l6 6M15 7l-6 6',
  ink: '#6f3b22',
}
