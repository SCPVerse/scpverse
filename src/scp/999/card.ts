// SCP-999: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '999', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It only affects the person who touches it.', 'Só afeta quem encosta nele.'),
      risk: x('Touching it brings a mild joy that lasts a long time.', 'Encostar nele dá uma alegria leve, que dura um bom tempo.'),
    },
  },
  button: 'f#f0862a:M2 12.500C2 6 7 4.500 10 7c3-4.500 11.500-3 11.500 3.500 4 1.500 3.500 9.500-1.500 9.500-2 3.500-8 3.500-10.500 1C5 22 2 18 2 12.500z;d:9,12.500,1.600;d:15.500,12.500,1.600;l:M9.700 16.300q2.600 2.600 5.200 0',
  ink: '#e07a10',
}
