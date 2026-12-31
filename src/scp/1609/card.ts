// SCP-1609: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '1609', contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours', why: { disrupt: x('It can go anywhere in an instant, but it only reacts to the people near it, and it always comes back to its flower bed.', 'Pode ir a qualquer lugar num instante, mas só reage a quem está perto e sempre volta para o canteiro.'), risk: x('Whoever is calm near it is safe. Reactions have been rare, and the people who set one off died.', 'Quem fica calmo perto dele está seguro. As reações foram raras, e quem provocou uma morreu.') } },
  button: 's:M6 9v13M6 14h9v8;f:M10 3l5 1.500-1.500 3L9 6zM17 7l4-1.500v3.500l-4 1.500zM4 2.500l4-1-1 3.500zM17 13l4 1-2 2.500z',
  ink: '#8a5a34',
}
