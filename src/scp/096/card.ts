// SCP-096: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '096', contain: 'euclid', disrupt: 'ekhi', risk: 'critical', origin: 'ours',
    why: {
      disrupt: x('A photograph of its face is enough, wherever in the world the person may be.', 'Basta uma foto do rosto dele, em qualquer lugar do mundo em que a pessoa esteja.'),
      risk: x('In every known case, nothing was left of the person who saw its face.', 'Em todos os casos conhecidos, não sobrou nada de quem viu o rosto dele.'),
    },
  },
  button: 's:M1.500 12q10.500-12 21 0-10.500 12-21 0zM4 21.500L20 2.500',
  ink: '#8fa3ad',
}
