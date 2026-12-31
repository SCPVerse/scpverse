// SCP-348: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '348', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It is one bowl, and it stays where it is put.', 'É uma tigela só, e fica onde foi posta.'),
      risk: x('It gives soup to whoever has a cold or a scrape.', 'Dá sopa a quem está resfriado ou se ralou.'),
    },
  },
  button: 'f:M1.500 12h21q-1 10.500-10.500 10.500T1.500 12z;s:M8 8.500q-2-3 0-6M12 8.500q-2-3 0-6M16 8.500q-2-3 0-6',
  ink: '#5f8fc4',
}
