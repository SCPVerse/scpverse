// SCP-330: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '330', contain: 'safe', disrupt: 'vlam', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('When an officer emptied the bowl, everybody present was hit.', 'Quando um policial esvaziou a tigela, todos os que estavam ali foram atingidos.'),
      risk: x('Going against what the note asks costs dearly.', 'Contrariar o pedido do bilhete custa caro.'),
    },
  },
  button: 'c#e7596f:12,12,5.500;f:M7 12L.5 6v12zM17 12l6.500-6v12z',
  ink: '#0f7a52',
}
