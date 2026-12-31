// SCP-184: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '184', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It changes one closed place at a time, and only on the inside.', 'Muda um lugar fechado por vez, e só do lado de dentro.'),
      risk: x('It does not hurt anyone, but whoever goes in may not find the way out.', 'Não machuca, mas quem entra pode não achar a saída.'),
    },
  },
  button: 'f:M12 1.500l10 7.500-3.800 12.500H5.800L2 9z;l:M12 1.500V7l5.500 4-2 6h-7l-2-6L12 7M17.500 11L22 9M15.500 17l2.700 4.500M8.500 17l-2.700 4.500M6.500 11L2 9',
  ink: '#a9d8a0',
}
