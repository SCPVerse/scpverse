// SCP-1057: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1057', contain: 'safe', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It bites whoever is in the same water, and the panic around it killed five more.', 'Morde quem está na mesma água, e o pânico em volta matou mais cinco.'),
      risk: x('In one swimming pool it killed two people and mutilated a lifeguard.', 'Numa piscina, matou duas pessoas e mutilou um salva-vidas.'),
    },
  },
  button: 'f:M4 16Q8 4 18 2.500q-4 7 2 13.500z;s:M1.500 20.500q2.600-2.500 5.200 0t5.200 0 5.200 0 5.200 0',
  ink: '#8e3fd0',
}
