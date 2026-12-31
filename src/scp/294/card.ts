// SCP-294: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '294', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('It fills the cup with what it finds nearby, even if that is inside a person or in a sealed jar 25 metres away.', 'Enche o copo com o que encontra por perto, mesmo dentro de uma pessoa ou de um pote fechado a 25 metros.'),
      risk: x('It is usually just a drink, but one agent lost a cupful of his own fluids and took four weeks to recover.', 'Quase sempre é só uma bebida, mas um agente perdeu um copo dos próprios fluidos e levou quatro semanas para se recuperar.'),
    },
  },
  button: 'f:M4 4h16l-2.500 18.500h-11z;f#d0344a:M5 9.500h14l-1 7H6z',
  ink: '#8c1c2b',
}
