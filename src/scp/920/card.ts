// SCP-920: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '920', contain: 'euclid', disrupt: 'keneq', risk: 'caution', origin: 'ours', why: { disrupt: x('Only whoever goes along with him gets lost, but he crosses whole deserts and oceans, and once a complete Site was lost around him.', 'Só se perde quem vai junto, mas ele atravessa desertos e oceanos inteiros, e uma vez um Sítio completo se perdeu em volta dele.'), risk: x('He hurts nobody. The people who tried to bring him back went missing on the way, and the search was called off.', 'Ele não machuca ninguém. Quem tentou trazê-lo de volta sumiu no caminho, e a busca foi encerrada.') } },
  button: 'f:M11 1.500h2.500v21H11zM13.500 3.500H20l3 2.700-3 2.800h-6.500zM11 10.500H4.500l-3 2.700 3 2.800H11z',
  ink: '#4f9b37',
}
