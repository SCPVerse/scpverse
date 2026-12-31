// SCP-2952: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '2952', contain: 'safe', disrupt: 'ekhi', risk: 'caution', origin: 'ours', why: { disrupt: x('He runs from Portland to Japan, through a good part of the world.', 'Ele vai de Portland ao Japão e passa por boa parte do mundo.'), risk: x('The dog hurts nobody. When the doors along his sides were buried, though, the director was turned into a mole.', 'O cachorro não machuca ninguém. Mas, quando enterraram as portas dos lados dele, o diretor virou uma toupeira.') } },
  button: 'f#e6a35c:M3 2l6 4.500h6L21 2v10q-2 10-9 10T3 12z;f:M10 7h4l1.500 9q0 6-3.500 6t-3.500-6z;d:8,11.500,1.300;d:16,11.500,1.300;h:M10 15.500h4L12 18z',
  ink: '#7ed0b0',
}
