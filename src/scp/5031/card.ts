// SCP-5031: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '5031', contain: 'keter', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It only goes after what is in the same place as it is.', 'Só vai atrás do que está no mesmo lugar que ele.'),
      risk: x('Its tail cuts like a blade, but it stops existing while a person looks straight at it.', 'A cauda corta como uma lâmina, mas ele deixa de existir enquanto olham direto para ele.'),
    },
  },
  button: 'f:M2.500 2.500h19v19h-19z;h:M6 21.500q-1-8 1-12L5.500 5l4 2.500h5l4-2.500L17 9.500q2 4 1 12z',
  ink: '#2f8f7a',
}
