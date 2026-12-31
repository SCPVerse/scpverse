// SCP-860: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '860', contain: 'safe', disrupt: 'dark', risk: 'critical', origin: 'ours', why: { disrupt: x('Without a door the key does nothing, and only whoever goes through is affected.', 'Sem uma porta a chave não faz nada, e só é afetado quem entra.'), risk: x('Of the four people sent in, two never came out, and one came out very old.', 'Das quatro pessoas enviadas, duas nunca saíram e uma saiu muito velha.') } },
  button: 's#7ea6f5:M7 7.500a5 5 0 1 0 .1 0zM12 12.500h11M18 12.500v4.500M22 12.500v3.500;c#7ea6f5:7,12.500,1.600',
  ink: '#2b62c4',
}
