// SCP-055: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '055', contain: 'keter', disrupt: 'keneq', origin: 'ours',
    why: {
      disrupt: x('A whole Site works around it, and the people there will tell you it does not exist.', 'Um Sítio inteiro trabalha em volta dele, e as pessoas de lá dizem que ele não existe.'),
      risk: x('Whoever goes in sees everything and forgets it soon after. The confusion wears off. If something worse happens, nobody will know.', 'Quem entra vê tudo e logo esquece. A confusão passa com o tempo. Se acontecer coisa pior, ninguém vai saber.'),
    },
  },
  ink: '#8a9097',
}
