// SCP-2337: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: { id: '2337', contain: 'euclid', disrupt: 'vlam', risk: 'warning', origin: 'ours', why: { disrupt: x('His voice only reaches whoever is near, and a soundproof room is enough to hold it.', 'A voz dele só alcança quem está perto, e uma sala à prova de som basta para segurá-la.'), risk: x('He is friendly, but nothing he says comes out below 90 decibels. His hello hurt the ears of three agents.', 'Ele é simpático, mas nada do que diz sai abaixo de 90 decibéis. Um olá dele machucou os ouvidos de três agentes.') } },
  button: 'f#f0923f:M1.500 14Q5 5 13 6q1-4.500 5.500-3.500L23 5l-4.500 2q.5 12-9 12-5.500 0-8-5z;s:M9 19v3.500M13 18.500v4;d:17,5.600,1',
  ink: '#ee7d22',
}
