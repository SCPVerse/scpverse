// SCP-1762: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1762', contain: 'neutralized', struck: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('The dragons stayed near the box and went back into it on their own after two or three hours.', 'Os dragões ficavam perto da caixa e voltavam sozinhos depois de duas ou três horas.'),
      risk: x('They were made of paper, and all they wanted was to play.', 'Eram de papel, e só queriam brincar.'),
    },
  },
  button: 'f:M1.500 5l8.500 7.500L13 2l4 9.500 5.500-3-2.500 6-6.500 7.500-6-5z;l:M10 12.500l7-1M10 12.500l3.500 9',
  ink: '#6f5aa8',
}
