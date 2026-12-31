// SCP-895: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '895', contain: 'euclid', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It only disturbs cameras less than 50 metres away.', 'Só interfere em câmeras a menos de 50 metros.'),
      risk: x('Standing next to it does nothing, but footage taken from close by leaves severe trauma in whoever watches it.', 'Ficar ao lado dele não faz nada, mas a imagem gravada de perto deixa trauma grave em quem assiste.'),
    },
  },
  button: 'f:M8 1.500h8L20.500 9 17 22.500H7L3.500 9z;l:M12 5.500V16M8.500 9h7',
  ink: '#3e6b4f',
}
