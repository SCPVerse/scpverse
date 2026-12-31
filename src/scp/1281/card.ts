// SCP-1281: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1281', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: { disrupt: x('It is stranded and broken, and all it does is answer the radio.', 'Está encalhada e quebrada, e só o que faz é responder ao rádio.'), risk: x('It never harmed anyone who came near.', 'Nunca fez mal a quem chegou perto.') },
  },
  button: 'c:12,12,4.200;s:M12 8V1.500M8 12H1.500M16 12h6.500M9 15l-4.500 6M15 15l4.500 6',
  ink: '#9fd0e6',
}
