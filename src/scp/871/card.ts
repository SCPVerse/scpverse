// SCP-871: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '871', contain: 'keter', disrupt: 'ekhi', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('One cake left uneaten would multiply until the Earth was uninhabitable, in about 80 days.', 'Um bolo esquecido se multiplicaria até deixar a Terra inabitável, em uns 80 dias.'),
      risk: x('Eating it does what any cake does.', 'Comer dele faz o que qualquer bolo faz.'),
    },
  },
  button: 'f:M2 11.500L21 5v6.500zM2 13.500h19V22H2z;f#e58ba0:M2 16.500h19V19H2z;c#d8344a:13,4,2.300',
  ink: '#e58ba0',
}
