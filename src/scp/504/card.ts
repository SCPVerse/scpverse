// SCP-504: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '504', contain: 'safe', disrupt: 'dark', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It only flies at wherever the joke came from.', 'Só voa para o lugar de onde saiu a piada.'),
      risk: x('One bad joke cost a broken nose, and another cost a life.', 'Uma piada ruim custou um nariz quebrado, e outra custou uma vida.'),
    },
  },
  button: 'c#e0492f:12,14,8.500;f#7fc05a:M12 8L6 6l4.500-1L11 1.500h2L13.500 5 18 6z',
  ink: '#c8452e',
}
