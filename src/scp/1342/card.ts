// SCP-1342: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1342', contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('The probe is broken, and a metal cage holds back its signal.', 'A sonda está quebrada, e uma gaiola de metal segura o sinal dela.'),
      risk: x('It does nothing to whoever is near.', 'Não faz nada com quem está perto.'),
    },
  },
  button: 'c#e9c04a:12,12,10;l:M12 5a7 7 0 1 0 7 7;d:12,12,2.200',
  ink: '#f3dc7a',
}
