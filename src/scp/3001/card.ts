// SCP-3001: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  // The file is open to staff of any level, but gives no number.
  acs: {
    id: '3001', contain: 'euclid', disrupt: 'dark', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It reached one man, in an accident, and new safeguards now prevent another.', 'Alcançou um homem só, num acidente, e novas travas agora evitam outro.'),
      risk: x('Inside it the body comes apart very slowly, and there is no known way to bring a person back.', 'Lá dentro o corpo se desfaz muito devagar, e não se sabe como trazer uma pessoa de volta.'),
    },
  },
  button: 'c:12,12,2.600;s:M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.300 1.300M17.700 17.700L19 19M5 19l1.300-1.300M17.700 6.300L19 5',
  ink: '#2c3566',
}
