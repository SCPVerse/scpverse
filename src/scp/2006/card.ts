// SCP-2006: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '2006', contain: 'keter', disrupt: 'ekhi', risk: 'notice', origin: 'ours',
    why: {
      disrupt: x('It wants to frighten as many people as it can, and no limit to what it can turn into is known.', 'Quer assustar o maior número possível de pessoas, e não se conhece limite para o que ele pode virar.'),
      risk: x('So far the worst it has done is frighten people.', 'Até agora, o pior que fez foi dar susto.'),
    },
  },
  button: 'f:M3.500 22V10a8.500 8.500 0 0 1 17 0v12l-3-3-2.700 3-2.800-3-2.800 3-2.700-3z;d:9,10,1.800;d:15,10,1.800;h:M9.500 14.500h5L12 17z',
  ink: '#d9a400',
}
