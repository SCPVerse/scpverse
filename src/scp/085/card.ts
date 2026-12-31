// SCP-085: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '085', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('She can only move to a sheet of paper that touches hers.', 'Só consegue passar para uma folha que encoste na dela.'),
      risk: x('She is a drawing, and she is friendly to the people who visit her.', 'É um desenho, e trata bem quem a visita.'),
    },
  },
  button: 'o:12,5,3;s:M12 8v6M6.500 11h11;f:M12 12l5 7H7z;s:M10 19v3.500M14 19v3.500',
  ink: '#b5402c',
}
