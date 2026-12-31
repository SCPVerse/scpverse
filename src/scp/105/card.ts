// SCP-105: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '105', contain: 'safe', disrupt: 'vlam', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('Her hand only reaches what is close to where the photograph was taken.', 'A mão dela só alcança o que está perto do lugar onde a foto foi tirada.'),
      risk: x('Being near her does nothing to anybody.', 'Ficar perto dela não causa nada.'),
    },
  },
  button: 's:M3 7h18v13H3z;o:12,13.500,3.600;f:M6 3.500h5V7H6z',
  ink: '#2e6a86',
}
