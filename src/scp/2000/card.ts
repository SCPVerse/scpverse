// SCP-2000: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '2000', clear: 4, contain: 'thaumiel', disrupt: 'amida', risk: 'caution', origin: 'ours', why: { disrupt: x('One use of it rewrites the history, the memory and the calendar of all mankind.', 'Um único uso reescreve a história, a memória e o calendário da humanidade inteira.'), risk: x('Whoever is transferred out has their memory of the place erased and a false one put in.', 'Quem é transferido tem a memória do lugar apagada e recebe outra, falsa.') } },
  button: 'f:M12 1l6.500 8H15l5.500 8h-7v6h-3v-6h-7L9 9H5.500z',
  ink: '#c4851a',
}
