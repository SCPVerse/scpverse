// SCP-4000: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '4000', contain: 'keter', disrupt: 'ekhi', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('A repeated description does harm wherever it is said, and people have been taken who were nowhere near a fireplace.', 'Uma descrição repetida faz mal onde quer que seja dita, e já levaram gente que nem estava perto de uma lareira.'),
      risk: x('Anyone who strays is out of contact at once, and anyone who says too much may lose their own name.', 'Quem se desvia some do contato na hora, e quem fala demais pode perder o próprio nome.'),
    },
  },
  button: 'f#e8813a:M12 1q9 8.500 8 15a8 7 0 0 1-16 0q0-4.500 3.500-8 0 3.500 2 4.500Q11.500 7 12 1z;f:M12 12.500q4.500 4 3.500 7.500a3.500 3 0 0 1-7 0q0-3.500 3.500-7.500z',
  ink: '#eadfc6',
}
