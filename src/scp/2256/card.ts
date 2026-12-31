// SCP-2256: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '2256', contain: 'euclid', disrupt: 'dark', risk: 'notice', origin: 'ours', why: { disrupt: x('The species is extinct. What is left only fades from the records about it.', 'A espécie está extinta. O que sobrou só apaga os registros sobre ela.'), risk: x('The file records no attack. The ones who got hurt were the animals.', 'A ficha não registra nenhum ataque. Quem se machucou foram os animais.') } },
  button: 's:M8 23L9.500 8M16 23L14.500 8;f:M7.500 5.500h9V10h-9z;s:M15.500 6l3-4.500',
  ink: '#8fb0c4',
}
