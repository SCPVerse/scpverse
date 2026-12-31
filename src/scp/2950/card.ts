// SCP-2950: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  // Safe is what the file says to everybody. The other two are only drawn after the page tells the truth: before that, use acsOpen().
  acs: {
    id: '2950', contain: 'safe', disrupt: 'ekhi', risk: 'caution', origin: 'ours',
    why: {
      disrupt: x('It becomes what most people believe it is, and it was once believed able to end the world.', 'Vira o que a maioria acredita que ele é, e já acreditaram que podia acabar com o mundo.'),
      risk: x('For now most people believe in a chair, and the worst it does is not let go of whoever sits down.', 'Por enquanto a maioria acredita numa cadeira, e o pior que ela faz é não largar quem senta.'),
    },
  },
  button: 's:M6 2.500h10l-1.500 9H7zM5 13h13M7 13l9 9.500M16 13L6 22.500',
  ink: '#8a7a55',
}
