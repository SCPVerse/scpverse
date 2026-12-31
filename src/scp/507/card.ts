// SCP-507: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '507', contain: 'safe', disrupt: 'dark', risk: 'warning', origin: 'ours',
    why: {
      disrupt: x('Only he disappears, along with anybody holding on to him.', 'Só ele some, junto com quem estiver segurando nele.'),
      risk: x('Being near him is safe, but an agent who was touching him went along and did not come back.', 'Ficar perto dele é seguro, mas um agente que encostava nele foi junto e não voltou.'),
    },
  },
  button: 'c:12,4,2.800;s:M12 7v8M12 15l-4 7.500M7 11.500h5;s#b49be8:M14.500 11.500h2.500M12 15l1.200 2.300M14.600 20l1.200 2.300;c#b49be8:20,8,1.200;c#b49be8:21,14,1.200',
  ink: '#8a6fc4',
}
