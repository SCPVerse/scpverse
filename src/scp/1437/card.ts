// SCP-1437: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1437', contain: 'safe', disrupt: 'dark', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('What comes out of the hole lands right beside it, in the desert.', 'O que sai do buraco cai ali mesmo, no deserto.'),
      risk: x('Everybody who crossed it arrived dead.', 'Todas as pessoas que atravessaram chegaram mortas.'),
    },
  },
  button: 'f:M1.500 16.500q10.500-7 21 0-10.500 8-21 0z;h:M5 16.500q7-4 14 0-7 4.500-14 0z;s:M12 16V3M8 6.500L12 2.500l4 4',
  ink: '#2f8f86',
}
