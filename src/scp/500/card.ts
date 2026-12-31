// SCP-500: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '500', contain: 'safe', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('A pill only acts on the person who swallows it.', 'O comprimido só age em quem engole.'), risk: x('It cures whoever takes it, and the file records no harm to anybody.', 'Cura quem toma, e a ficha não registra mal a ninguém.') } },
  button: 'f#ff5468:M3.600 20.400a5 5 0 0 1 0-7l5.100-5.100 7 7-5.100 5.100a5 5 0 0 1-7 0z;f:M9.700 7.300l3.700-3.700a5 5 0 0 1 7 7l-3.700 3.700z',
  ink: '#ff5468',
}
