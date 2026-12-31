// SCP-1032: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1032', contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only says when things end. It does not make them end.', 'Ele só diz quando as coisas acabam. Não faz nada acabar.'),
      risk: x('It does nothing to whoever is near.', 'Não faz nada com quem está perto.'),
    },
  },
  button: 'o:12,12,9.500;s:M12 12V5M12 12l5.500-4M12 12l6 2.500M12 12l2 6M12 12l-4.500 4.500M12 12H5.500M12 12L8 6.500',
  ink: '#b9bec6',
}
