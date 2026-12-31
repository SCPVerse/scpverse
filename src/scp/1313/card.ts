// SCP-1313: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '1313', contain: 'keter', disrupt: 'ekhi', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('It has happened 1,724 times since 1967, in schools far apart, and nothing stops the next one.', 'Já aconteceu 1.724 vezes desde 1967, em escolas distantes umas das outras, e nada impede a próxima.'),
      risk: x('The cases add up to about 1,600 dead and 900 injured.', 'Os casos somam cerca de 1.600 mortos e 900 feridos.'),
    },
  },
  button: 'c:5.500,6,3.200;c:18.500,6,3.200;c:12,13,8.800;d:8.500,11.500,1.300;d:15.500,11.500,1.300;h:M9.500 15h5L12 18z',
  ink: '#8a4a1e',
}
