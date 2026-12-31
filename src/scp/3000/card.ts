// SCP-3000: what its cover and its page show of it: the class, the button, the colour.
import type { Card } from '../kinds'

const x = (en: string, pt: string) => ({ en, 'pt-BR': pt })

export const card: Card = {
  acs: {
    id: '3000', clear: 5, contain: 'thaumiel', disrupt: 'keneq', risk: 'danger', origin: 'ours',
    why: {
      disrupt: x('A stretch of sea about 300 kilometres wide is patrolled because of it.', 'Um trecho de mar com uns 300 quilômetros de largura é patrulhado por causa dela.'),
      risk: x('Whoever gets close feels panic and loses memories, and there is no known cure.', 'Quem chega perto sente pânico e perde memórias, e não há cura conhecida.'),
    },
  },
  button: 's:M1.500 6q7-5 10 2t8.500 3.500q5 7-5 9.500-6 1-10-3;c:20,11.500,2',
  ink: '#2b7f7a',
}
