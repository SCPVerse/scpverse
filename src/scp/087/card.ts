// SCP-087: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '087', contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('Several people on the campus heard the knocking, and padding on the door put an end to it.', 'Várias pessoas do campus ouviram as batidas, e um forro na porta resolveu.'),
      risk: x('One of the people sent down came back in shock and has not recovered.', 'Uma das pessoas que desceram voltou em choque e não se recuperou.'),
    },
  },
  button: 's:M2 4h5v5h5v5h5v5h5',
  ink: '#4d5b46',
}
