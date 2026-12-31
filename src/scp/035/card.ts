// SCP-035: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '035', contain: 'keter', disrupt: 'vlam', risk: 'critical', origin: 'ours', why: { disrupt: x('It reaches whoever is near, sees it or talks to it. That was enough to win over several of the staff.', 'Alcança quem está perto, quem a vê ou quem conversa com ela. Isso bastou para convencer vários funcionários.'), risk: x('Being near it brings the wish to put it on, and whoever does loses their mind for good.', 'Ficar perto dá vontade de colocá-la, e quem coloca perde a mente para sempre.') } },
  button: 'f:M4 4q8-3 16 0v8q-2 8-8 10-6-2-8-10z;h:M7 9.500q2.200-2.500 4.400 0zM12.600 9.500q2.200-2.500 4.400 0zM8.500 14q3.500 4.500 7 0z',
  ink: '#8a2444',
}
