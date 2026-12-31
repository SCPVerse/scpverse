// SCP-109: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '109', contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('It only wets the place where somebody tips it.', 'Só molha o lugar onde alguém o vira.'), risk: x('People drank it, bathed in it and felt well, and nobody has to watch it.', 'Quem bebeu e tomou banho com ela ficou bem, e ninguém precisa vigiar o cantil.') } },
  button: 'c:12,14,8.500;f:M9.500 1.500h5V6h-5z;d:12,14,5;c:12,14,2',
  ink: '#7f9fb0',
}
